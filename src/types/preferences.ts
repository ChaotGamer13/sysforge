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
}
