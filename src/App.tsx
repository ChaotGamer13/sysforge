import { useEffect, useMemo, useState } from 'react';
import { Eraser, ShieldCheck } from 'lucide-react';
import { CategoryView } from './components/CategoryView';
import { CommandPalette } from './components/CommandPalette';
import { Frontpage } from './components/Frontpage';
import { Sidebar } from './components/Sidebar';
import { ToolView } from './components/ToolView';
import { useAdaptiveViewportScale } from './hooks/useAdaptiveViewportScale';
import { usePreferences } from './hooks/usePreferences';
import { formatZoomLabel, ZOOM_STEP } from './lib/viewportScale';
import {
  getCategoryById,
  getToolById,
  getToolsByCategory,
  TOOL_CATEGORIES,
  TOOLS,
  VALID_TOOL_IDS,
} from './tools/registry';
import type { ToolCategoryId } from './types/tools';

type ActiveView =
  | { type: 'frontpage' }
  | { type: 'category'; categoryId: ToolCategoryId }
  | { type: 'tool'; toolId: string };

export function App() {
  const {
    preferences,
    toggleTheme,
    setFrontpageLayout,
    toggleSidebar,
    stepUiZoom,
    resetUiZoom,
    cycleUiZoom,
    togglePin,
    movePin,
    reorderPins,
  } = usePreferences(VALID_TOOL_IDS);

  const effectiveFontPx = useAdaptiveViewportScale(preferences.uiZoom);

  const [activeView, setActiveView] = useState<ActiveView>({ type: 'frontpage' });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [ramResetKey, setRamResetKey] = useState(0);

  const toolCountByCategory = useMemo(() => {
    return {
      networking: getToolsByCategory('networking').length,
      sysadmin: getToolsByCategory('sysadmin').length,
      coding: getToolsByCategory('coding').length,
      desktop: getToolsByCategory('desktop').length,
    };
  }, []);

  const pinnedTools = useMemo(() => {
    return preferences.pinnedToolIds
      .map((id) => getToolById(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [preferences.pinnedToolIds]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;

      if (mod && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen((open) => !open);
        return;
      }

      // Manual zoom shortcuts: Ctrl/Cmd + (+/=), (-), (0)
      if (mod && (event.key === '+' || event.key === '=' || event.code === 'NumpadAdd')) {
        event.preventDefault();
        stepUiZoom(ZOOM_STEP);
        return;
      }
      if (mod && (event.key === '-' || event.code === 'NumpadSubtract')) {
        event.preventDefault();
        stepUiZoom(-ZOOM_STEP);
        return;
      }
      if (mod && (event.key === '0' || event.code === 'Numpad0')) {
        event.preventDefault();
        resetUiZoom();
        return;
      }

      // Clear volatile RAM inputs: Ctrl/Cmd + Shift + Delete
      if (mod && event.shiftKey && event.key === 'Delete') {
        event.preventDefault();
        setRamResetKey((k) => k + 1);
        return;
      }

      if (event.key === 'Escape') {
        if (commandPaletteOpen) {
          setCommandPaletteOpen(false);
          return;
        }
        if (activeView.type !== 'frontpage') {
          setActiveView({ type: 'frontpage' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, activeView.type, stepUiZoom, resetUiZoom]);

  const activeCategory =
    activeView.type === 'category' ? getCategoryById(activeView.categoryId) : undefined;
  const activeTool = activeView.type === 'tool' ? getToolById(activeView.toolId) : undefined;

  const handleClearRam = () => {
    setRamResetKey((k) => k + 1);
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--sf-bg)] text-[var(--sf-text)]">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          collapsed={preferences.sidebarCollapsed}
          onToggleCollapse={toggleSidebar}
          theme={preferences.theme}
          onToggleTheme={toggleTheme}
          categories={TOOL_CATEGORIES}
          pinnedTools={pinnedTools}
          toolCountByCategory={toolCountByCategory}
          activeView={activeView}
          onGoHome={() => setActiveView({ type: 'frontpage' })}
          onSelectCategory={(categoryId) => setActiveView({ type: 'category', categoryId })}
          onSelectTool={(toolId) => setActiveView({ type: 'tool', toolId })}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        />

        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-3.5 min-[860px]:px-6">
          {activeView.type === 'frontpage' && (
            <Frontpage
              layout={preferences.frontpageLayout}
              onChangeLayout={setFrontpageLayout}
              categories={TOOL_CATEGORIES}
              tools={TOOLS}
              pinnedToolIds={preferences.pinnedToolIds}
              ramResetKey={ramResetKey}
              onOpenCategory={(categoryId) => setActiveView({ type: 'category', categoryId })}
              onOpenTool={(toolId) => setActiveView({ type: 'tool', toolId })}
              onTogglePin={togglePin}
              onMovePin={movePin}
              onReorderPins={reorderPins}
            />
          )}

          {activeView.type === 'category' && activeCategory && (
            <CategoryView
              category={activeCategory}
              tools={getToolsByCategory(activeCategory.id)}
              pinnedToolIds={preferences.pinnedToolIds}
              onBack={() => setActiveView({ type: 'frontpage' })}
              onOpenTool={(toolId) => setActiveView({ type: 'tool', toolId })}
              onTogglePin={togglePin}
            />
          )}

          {activeView.type === 'tool' && activeTool && (
            <ToolView
              key={`${activeTool.id}-${ramResetKey}`}
              tool={activeTool}
              category={getCategoryById(activeTool.category)}
              isPinned={preferences.pinnedToolIds.includes(activeTool.id)}
              onBack={() => setActiveView({ type: 'frontpage' })}
              onSelectCategory={(categoryId) => setActiveView({ type: 'category', categoryId })}
              onTogglePin={togglePin}
            />
          )}
        </main>
      </div>

      {/* Classic rem-scaled Desktop Statusbar (1.5rem ≈ 21-25px) */}
      <footer className="flex h-6 shrink-0 items-center justify-between gap-2 border-t border-[var(--sf-border)] bg-[var(--sf-surface)] px-3 text-[0.6875rem] text-[var(--sf-text-subtle)] select-none">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--sf-text-muted)]">
            <ShieldCheck className="h-3 w-3 text-[var(--sf-success)]" />
            <span>Offline · RAM-only</span>
          </span>
          <span className="hidden truncate text-[var(--sf-text-subtle)] sm:inline">
            {activeTool
              ? activeTool.name
              : activeCategory
                ? activeCategory.name
                : 'Übersicht'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="hidden font-mono text-[0.625rem] min-[860px]:inline">Strg+K Suche</span>
          <span className="hidden font-mono text-[0.625rem] min-[860px]:inline">Esc Übersicht</span>

          <button
            type="button"
            onClick={cycleUiZoom}
            onContextMenu={(e) => {
              e.preventDefault();
              resetUiZoom();
            }}
            title={`Aktuelle Basis: ${effectiveFontPx.toFixed(1)}px · Klicken: Auto/90%/110%/120% · Strg+ / Strg- / Strg+0`}
            className="sf-tabular rounded px-1.5 py-0.5 font-mono text-[0.6875rem] text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)] cursor-pointer"
          >
            {formatZoomLabel(preferences.uiZoom)}
          </button>

          <button
            type="button"
            onClick={handleClearRam}
            title="Alle flüchtigen Tool-Eingaben im RAM zurücksetzen (Strg+Shift+Entf)"
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[0.6875rem] text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)] cursor-pointer"
          >
            <Eraser className="h-3 w-3" />
            <span>RAM leeren</span>
          </button>
        </div>
      </footer>

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        tools={TOOLS}
        categories={TOOL_CATEGORIES}
        pinnedToolIds={preferences.pinnedToolIds}
        onSelectTool={(toolId) => setActiveView({ type: 'tool', toolId })}
      />
    </div>
  );
}
