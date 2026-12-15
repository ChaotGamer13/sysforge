import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import {
  ChevronRight,
  FolderKanban,
  LayoutGrid,
  Maximize2,
  Pin,
  Plus,
} from 'lucide-react';
import type { FrontpageLayout } from '../types/preferences';
import type { ToolCategory, ToolCategoryId, ToolDefinition } from '../types/tools';
import { ToolCard } from './ToolCard';

interface FrontpageProps {
  layout: FrontpageLayout;
  onChangeLayout: (layout: FrontpageLayout) => void;
  categories: ToolCategory[];
  tools: ToolDefinition[];
  pinnedToolIds: string[];
  onOpenCategory: (categoryId: ToolCategoryId) => void;
  onOpenTool: (toolId: string) => void;
  onTogglePin: (toolId: string) => void;
  onMovePin: (toolId: string, direction: 'up' | 'down') => void;
  onReorderPins: (fromIndex: number, toIndex: number) => void;
}

const LAYOUT_OPTIONS: { id: FrontpageLayout; label: string; icon: typeof FolderKanban }[] = [
  { id: 'categories', label: 'Kategorien', icon: FolderKanban },
  { id: 'all-tools', label: 'Alle Tools', icon: LayoutGrid },
  { id: 'pinned', label: 'Pinned-Dashboard', icon: Pin },
];

export function Frontpage({
  layout,
  onChangeLayout,
  categories,
  tools,
  pinnedToolIds,
  onOpenCategory,
  onOpenTool,
  onTogglePin,
  onMovePin,
  onReorderPins,
}: FrontpageProps) {
  const dragIndexRef = useRef<number | null>(null);
  const [quickStartToolId, setQuickStartToolId] = useState<string | null>(null);

  const toolMap = new Map(tools.map((t) => [t.id, t]));
  const pinnedTools = pinnedToolIds
    .map((id) => toolMap.get(id))
    .filter((t): t is ToolDefinition => Boolean(t));
  const pinnedSet = new Set(pinnedToolIds);

  // Active quick-start tool in Layout 3 (Pinned-Dashboard)
  const activeQuickTool =
    (quickStartToolId && pinnedSet.has(quickStartToolId) ? toolMap.get(quickStartToolId) : undefined) ??
    pinnedTools[0] ??
    null;

  const handleDragStart = (index: number) => {
    dragIndexRef.current = index;
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (targetIndex: number) => {
    if (dragIndexRef.current !== null && dragIndexRef.current !== targetIndex) {
      onReorderPins(dragIndexRef.current, targetIndex);
    }
    dragIndexRef.current = null;
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Bar: Title + Frontpage Layout Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--sf-border)] pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--sf-text)]">SysForge</h1>
          <p className="mt-0.5 text-xs text-[var(--sf-text-muted)]">
            Lokale Offline-Toolbox für Sysadmin, Networking, Coding &amp; Desktop
          </p>
        </div>

        {/* 3 Switchable Frontpage Layouts */}
        <div
          className="inline-flex items-center rounded-[7px] border border-[var(--sf-border)] bg-[var(--sf-surface)] p-1"
          role="tablist"
          aria-label="Startseiten-Layout"
        >
          {LAYOUT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = layout === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeLayout(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--sf-accent)] text-white'
                    : 'text-[var(--sf-text-muted)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* LAYOUT 1: Categories View (Default) */}
      {layout === 'categories' && (
        <div className="space-y-6">
          {/* Optional Pinned Tools on top */}
          {pinnedTools.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
                  <Pin className="h-3.5 w-3.5 text-[var(--sf-accent)]" />
                  Angepinnte Favoriten
                </h2>
                <span className="text-[11px] text-[var(--sf-text-subtle)]">
                  Per Pfeil oder Drag &amp; Drop sortierbar
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pinnedTools.map((tool, index) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    isPinned={true}
                    onOpen={onOpenTool}
                    onTogglePin={onTogglePin}
                    reorder={{
                      index,
                      total: pinnedTools.length,
                      onMoveUp: () => onMovePin(tool.id, 'up'),
                      onMoveDown: () => onMovePin(tool.id, 'down'),
                      onDragStart: handleDragStart,
                      onDragOver: handleDragOver,
                      onDrop: handleDrop,
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* 4 Main Category Cards */}
          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
              Kategorien
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const catTools = tools.filter((t) => t.category === cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onOpenCategory(cat.id)}
                    className="group flex flex-col justify-between rounded-[8px] border border-[var(--sf-border)] bg-[var(--sf-surface)] p-5 text-left transition-colors hover:border-[var(--sf-border-strong)] hover:bg-[var(--sf-surface-2)] cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[var(--sf-accent)] group-hover:border-[var(--sf-accent)]/40">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-[var(--sf-text)]">
                            {cat.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-[var(--sf-text-muted)]">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[var(--sf-text-subtle)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--sf-text)]" />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[var(--sf-border)] pt-3">
                      {catTools.map((t) => (
                        <span
                          key={t.id}
                          className="rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2 py-0.5 text-[11px] text-[var(--sf-text-muted)]"
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* LAYOUT 2: All Tools Grouped Directly Visible */}
      {layout === 'all-tools' && (
        <div className="space-y-6">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const catTools = tools.filter((t) => t.category === cat.id);
            return (
              <section key={cat.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-[var(--sf-accent)]" />
                    <h2 className="text-sm font-semibold text-[var(--sf-text)]">{cat.name}</h2>
                    <span className="sf-tabular rounded bg-[var(--sf-surface-2)] px-1.5 py-0.5 text-[10px] text-[var(--sf-text-subtle)]">
                      {catTools.length}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {catTools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      isPinned={pinnedSet.has(tool.id)}
                      onOpen={onOpenTool}
                      onTogglePin={onTogglePin}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* LAYOUT 3: Pinned-Dashboard + Compact Quick-Start Inline Workspace */}
      {layout === 'pinned' && (
        <div className="space-y-6">
          {pinnedTools.length === 0 ? (
            <div className="sf-card p-6 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[var(--sf-accent)]">
                <Pin className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-sm font-semibold text-[var(--sf-text)]">
                Noch keine Tools angepinnt
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-[var(--sf-text-muted)]">
                Pinne deine wichtigsten Tools an, um sie hier als persönliches Schnellzugriff-Dashboard
                direkt auf der Startseite zu nutzen.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {tools.slice(0, 6).map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      onTogglePin(tool.id);
                      setQuickStartToolId(tool.id);
                    }}
                    className="sf-btn text-xs"
                  >
                    <Plus className="h-3.5 w-3.5 text-[var(--sf-accent)]" />
                    <span>{tool.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
                    <Pin className="h-3.5 w-3.5 text-[var(--sf-accent)]" />
                    Favoriten-Schnellzugriff ({pinnedTools.length})
                  </h2>
                  <span className="text-[11px] text-[var(--sf-text-subtle)]">
                    Klicken für Schnellstart · Pfeile / Drag &amp; Drop zum Sortieren
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {pinnedTools.map((tool, index) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      isPinned={true}
                      isActive={activeQuickTool?.id === tool.id}
                      compact={true}
                      onOpen={(id) => setQuickStartToolId(id)}
                      onTogglePin={onTogglePin}
                      reorder={{
                        index,
                        total: pinnedTools.length,
                        onMoveUp: () => onMovePin(tool.id, 'up'),
                        onMoveDown: () => onMovePin(tool.id, 'down'),
                        onDragStart: handleDragStart,
                        onDragOver: handleDragOver,
                        onDrop: handleDrop,
                      }}
                    />
                  ))}
                </div>
              </section>

              {/* Inline Quick-Start Panel */}
              {activeQuickTool && (
                <section className="sf-card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <activeQuickTool.icon className="h-4 w-4 text-[var(--sf-accent)]" />
                      <span className="text-xs font-semibold text-[var(--sf-text)]">
                        Schnellstart: {activeQuickTool.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTool(activeQuickTool.id)}
                      className="sf-btn py-1 text-xs"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>Vollansicht öffnen</span>
                    </button>
                  </div>
                  <div className="p-4">
                    <activeQuickTool.component key={activeQuickTool.id} />
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
