export type ThemeMode = 'dark' | 'light';

export type FrontpageLayout = 'categories' | 'all-tools' | 'pinned';

/**
 * Only non-sensitive UI preferences are stored locally.
 * Tool inputs (passwords, keys, configs, diffs) are NEVER persisted.
 */
export interface UiPreferences {
  theme: ThemeMode;
  frontpageLayout: FrontpageLayout;
  pinnedToolIds: string[];
  sidebarCollapsed: boolean;
  /** Optional user zoom multiplier (0.85..1.25, 1.0 = Auto) */
  uiZoom: number;
}
