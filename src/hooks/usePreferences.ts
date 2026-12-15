import { useCallback, useEffect, useState } from 'react';
import { normalizeZoom, ZOOM_AUTO } from '../lib/viewportScale';
import type { FrontpageLayout, ThemeMode, UiPreferences } from '../types/preferences';

const STORAGE_KEY = 'sysforge.ui.preferences.v1';

const ZOOM_PRESETS = [1.0, 0.9, 1.1, 1.2] as const;

const DEFAULT_PREFERENCES: UiPreferences = {
  theme: 'dark',
  frontpageLayout: 'categories',
  pinnedToolIds: [],
  sidebarCollapsed: false,
  uiZoom: ZOOM_AUTO,
};

function loadPreferences(validToolIds: Set<string>): UiPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PREFERENCES;
    const rec = parsed as Record<string, unknown>;

    const theme: ThemeMode = rec.theme === 'light' ? 'light' : 'dark';
    const frontpageLayout: FrontpageLayout =
      rec.frontpageLayout === 'all-tools' || rec.frontpageLayout === 'pinned'
        ? rec.frontpageLayout
        : 'categories';
    const sidebarCollapsed = typeof rec.sidebarCollapsed === 'boolean' ? rec.sidebarCollapsed : false;
    const uiZoom = typeof rec.uiZoom === 'number' ? normalizeZoom(rec.uiZoom) : ZOOM_AUTO;

    const rawPins = Array.isArray(rec.pinnedToolIds) ? rec.pinnedToolIds : [];
    const seen = new Set<string>();
    const pinnedToolIds: string[] = [];
    for (const item of rawPins) {
      if (typeof item === 'string' && validToolIds.has(item) && !seen.has(item)) {
        seen.add(item);
        pinnedToolIds.push(item);
      }
    }

    return {
      theme,
      frontpageLayout,
      pinnedToolIds,
      sidebarCollapsed,
      uiZoom,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function usePreferences(validToolIds: Set<string>) {
  const [preferences, setPreferences] = useState<UiPreferences>(() => loadPreferences(validToolIds));

  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences.theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota / privacy mode failures gracefully
    }
  }, [preferences]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPreferences((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setFrontpageLayout = useCallback((frontpageLayout: FrontpageLayout) => {
    setPreferences((prev) => ({ ...prev, frontpageLayout }));
  }, []);

  const toggleSidebar = useCallback(() => {
    setPreferences((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));
  }, []);

  const setUiZoom = useCallback((zoom: number) => {
    setPreferences((prev) => ({ ...prev, uiZoom: normalizeZoom(zoom) }));
  }, []);

  const stepUiZoom = useCallback((delta: number) => {
    setPreferences((prev) => ({ ...prev, uiZoom: normalizeZoom(prev.uiZoom + delta) }));
  }, []);

  const resetUiZoom = useCallback(() => {
    setPreferences((prev) => ({ ...prev, uiZoom: ZOOM_AUTO }));
  }, []);

  const cycleUiZoom = useCallback(() => {
    setPreferences((prev) => {
      const idx = ZOOM_PRESETS.findIndex((p) => Math.abs(p - prev.uiZoom) < 0.001);
      const next = idx === -1 ? ZOOM_AUTO : (ZOOM_PRESETS[(idx + 1) % ZOOM_PRESETS.length] ?? ZOOM_AUTO);
      return { ...prev, uiZoom: next };
    });
  }, []);

  const togglePin = useCallback((toolId: string) => {
    setPreferences((prev) => {
      const exists = prev.pinnedToolIds.includes(toolId);
      const pinnedToolIds = exists
        ? prev.pinnedToolIds.filter((id) => id !== toolId)
        : [...prev.pinnedToolIds, toolId];
      return { ...prev, pinnedToolIds };
    });
  }, []);

  const movePin = useCallback((toolId: string, direction: 'up' | 'down') => {
    setPreferences((prev) => {
      const index = prev.pinnedToolIds.indexOf(toolId);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.pinnedToolIds.length) return prev;
      const next = [...prev.pinnedToolIds];
      const [moved] = next.splice(index, 1);
      if (moved === undefined) return prev;
      next.splice(targetIndex, 0, moved);
      return { ...prev, pinnedToolIds: next };
    });
  }, []);

  const reorderPins = useCallback((fromIndex: number, toIndex: number) => {
    setPreferences((prev) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.pinnedToolIds.length ||
        toIndex >= prev.pinnedToolIds.length
      ) {
        return prev;
      }
      const next = [...prev.pinnedToolIds];
      const [moved] = next.splice(fromIndex, 1);
      if (moved === undefined) return prev;
      next.splice(toIndex, 0, moved);
      return { ...prev, pinnedToolIds: next };
    });
  }, []);

  return {
    preferences,
    setTheme,
    toggleTheme,
    setFrontpageLayout,
    toggleSidebar,
    setUiZoom,
    stepUiZoom,
    resetUiZoom,
    cycleUiZoom,
    togglePin,
    movePin,
    reorderPins,
  };
}
