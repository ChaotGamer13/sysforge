import {
  Home,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Search,
  Sun,
  Terminal,
} from 'lucide-react';
import type { ThemeMode } from '../types/preferences';
import type { ToolCategory, ToolCategoryId, ToolDefinition } from '../types/tools';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  categories: ToolCategory[];
  pinnedTools: ToolDefinition[];
  toolCountByCategory: Record<ToolCategoryId, number>;
  activeView:
    | { type: 'frontpage' }
    | { type: 'category'; categoryId: ToolCategoryId }
    | { type: 'tool'; toolId: string };
  onGoHome: () => void;
  onSelectCategory: (categoryId: ToolCategoryId) => void;
  onSelectTool: (toolId: string) => void;
  onOpenCommandPalette: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  theme,
  onToggleTheme,
  categories,
  pinnedTools,
  toolCountByCategory,
  activeView,
  onGoHome,
  onSelectCategory,
  onSelectTool,
  onOpenCommandPalette,
}: SidebarProps) {
  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-[var(--sf-border)] bg-[var(--sf-surface)] transition-[width] duration-150 ${
        collapsed ? 'w-[3.375rem]' : 'w-[14.25rem]'
      }`}
    >
      {/* Slim 40px Brand Header */}
      <div
        data-tauri-drag-region
        className="flex h-10 items-center justify-between border-b border-[var(--sf-border)] px-2.5"
      >
        {!collapsed && (
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 text-left cursor-pointer"
          >
            <Terminal className="h-4 w-4 text-[var(--sf-text-muted)]" />
            <span className="text-[0.8125rem] font-semibold tracking-tight text-[var(--sf-text)]">
              SysForge
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Sidebar ausklappen' : 'Sidebar einklappen'}
          aria-label={collapsed ? 'Sidebar ausklappen' : 'Sidebar einklappen'}
          className={`flex h-7 w-7 items-center justify-center rounded text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)] cursor-pointer ${
            collapsed ? 'mx-auto' : ''
          }`}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Quick Search Trigger */}
      <div className="p-2">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Command Palette öffnen (Strg+K)"
          className={`flex w-full items-center rounded-[5px] border border-[var(--sf-border)] bg-[var(--sf-bg)] text-xs text-[var(--sf-text-muted)] hover:border-[var(--sf-border-strong)] hover:text-[var(--sf-text)] cursor-pointer ${
            collapsed ? 'h-7 justify-center px-0' : 'h-7 justify-between px-2'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5" />
            {!collapsed && <span>Suchen…</span>}
          </span>
          {!collapsed && (
            <kbd className="font-mono text-[0.625rem] text-[var(--sf-text-subtle)]">Strg+K</kbd>
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-3 overflow-y-auto px-1.5 pb-2">
        <div>
          <button
            type="button"
            onClick={onGoHome}
            title="Übersicht"
            className={`flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeView.type === 'frontpage'
                ? 'bg-[var(--sf-accent-soft)] text-[var(--sf-accent)]'
                : 'text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)]'
            } ${collapsed ? 'justify-center px-0' : ''}`}
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Übersicht</span>}
          </button>
        </div>

        <div>
          {!collapsed && (
            <div className="mb-1 px-2 text-[0.625rem] font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
              Kategorien
            </div>
          )}
          <div className="space-y-0.5">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive =
                activeView.type === 'category' && activeView.categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  title={cat.name}
                  className={`flex w-full items-center justify-between rounded-[5px] px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--sf-accent-soft)] text-[var(--sf-accent)]'
                      : 'text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)]'
                  } ${collapsed ? 'justify-center px-0' : ''}`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    {!collapsed && <span className="truncate">{cat.shortName}</span>}
                  </span>
                  {!collapsed && (
                    <span className="sf-tabular font-mono text-[0.625rem] text-[var(--sf-text-subtle)]">
                      {toolCountByCategory[cat.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {!collapsed && (
            <div className="mb-1 flex items-center justify-between px-2 text-[0.625rem] font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
              <span className="inline-flex items-center gap-1">
                <Pin className="h-2.5 w-2.5" />
                Angepinnt
              </span>
              <span className="sf-tabular font-mono">{pinnedTools.length}</span>
            </div>
          )}
          {pinnedTools.length === 0 ? (
            !collapsed && (
              <div className="px-2 py-1 text-[0.6875rem] text-[var(--sf-text-subtle)]">
                Keine Favoriten
              </div>
            )
          ) : (
            <div className="space-y-0.5">
              {pinnedTools.map((tool) => {
                const Icon = tool.icon;
                const isActive = activeView.type === 'tool' && activeView.toolId === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onSelectTool(tool.id)}
                    title={tool.name}
                    className={`flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--sf-accent-soft)] text-[var(--sf-accent)]'
                        : 'text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)]'
                    } ${collapsed ? 'justify-center px-0' : ''}`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    {!collapsed && <span className="truncate">{tool.name}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Theme Toggle */}
      <div className="border-t border-[var(--sf-border)] p-1.5">
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Zum hellen Theme wechseln' : 'Zum dunklen Theme wechseln'}
          className={`flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-xs text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)] cursor-pointer ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          {!collapsed && <span>{theme === 'dark' ? 'Helles Theme' : 'Dunkles Theme'}</span>}
        </button>
      </div>
    </aside>
  );
}
