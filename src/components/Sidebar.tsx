import {
  Home,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Search,
  ShieldCheck,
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
        collapsed ? 'w-[60px]' : 'w-[244px]'
      }`}
    >
      {/* Header / Brand */}
      <div className="flex h-13 items-center justify-between border-b border-[var(--sf-border)] px-3">
        {!collapsed && (
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 text-left cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--sf-border-strong)] bg-[var(--sf-surface-2)] text-[var(--sf-accent)]">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-[var(--sf-text)]">
                SysForge
              </div>
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Sidebar ausklappen' : 'Sidebar einklappen'}
          aria-label={collapsed ? 'Sidebar ausklappen' : 'Sidebar einklappen'}
          className={`flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)] cursor-pointer ${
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
      <div className="p-2.5">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Command Palette öffnen (Strg+K)"
          className={`flex w-full items-center rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] text-xs text-[var(--sf-text-muted)] hover:border-[var(--sf-border-strong)] hover:text-[var(--sf-text)] cursor-pointer ${
            collapsed ? 'h-8 justify-center px-0' : 'h-8 justify-between px-2.5'
          }`}
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            {!collapsed && <span>Tool suchen…</span>}
          </span>
          {!collapsed && (
            <kbd className="rounded border border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--sf-text-subtle)]">
              Strg+K
            </kbd>
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-2 pb-3">
        {/* Main */}
        <div>
          <button
            type="button"
            onClick={onGoHome}
            title="Startseite"
            className={`flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              activeView.type === 'frontpage'
                ? 'bg-[var(--sf-accent-soft)] text-[var(--sf-accent)]'
                : 'text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)]'
            } ${collapsed ? 'justify-center px-0' : ''}`}
          >
            <Home className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Startseite</span>}
          </button>
        </div>

        {/* Categories */}
        <div>
          {!collapsed && (
            <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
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
                  className={`flex w-full items-center justify-between rounded-[6px] px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--sf-accent-soft)] text-[var(--sf-accent)]'
                      : 'text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)]'
                  } ${collapsed ? 'justify-center px-0' : ''}`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{cat.shortName}</span>}
                  </span>
                  {!collapsed && (
                    <span className="sf-tabular rounded bg-[var(--sf-surface-2)] px-1.5 py-0.5 text-[10px] text-[var(--sf-text-subtle)]">
                      {toolCountByCategory[cat.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pinned Favorites */}
        <div>
          {!collapsed && (
            <div className="mb-1.5 flex items-center justify-between px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
              <span className="inline-flex items-center gap-1">
                <Pin className="h-3 w-3" />
                Angepinnt
              </span>
              <span className="sf-tabular">{pinnedTools.length}</span>
            </div>
          )}
          {pinnedTools.length === 0 ? (
            !collapsed && (
              <div className="px-2.5 py-1.5 text-[11px] text-[var(--sf-text-subtle)]">
                Noch keine Favoriten angepinnt.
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
                    className={`flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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

      {/* Footer: Offline Status + Theme Switch */}
      <div className="border-t border-[var(--sf-border)] p-2.5">
        {!collapsed && (
          <div className="mb-2 flex items-center gap-1.5 rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2.5 py-1.5 text-[11px] text-[var(--sf-text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--sf-success)]" />
            <span className="truncate">100 % Offline · RAM-only</span>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Zum hellen Theme wechseln' : 'Zum dunklen Theme wechseln'}
          className={`flex w-full items-center gap-2 rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--sf-text)] hover:bg-[var(--sf-surface-hover)] cursor-pointer ${
            collapsed ? 'justify-center px-0' : 'justify-between'
          }`}
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {!collapsed && <span>{theme === 'dark' ? 'Helles Theme' : 'Dunkles Theme'}</span>}
          </span>
        </button>
      </div>
    </aside>
  );
}
