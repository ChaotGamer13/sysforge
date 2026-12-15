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
  ramResetKey: number;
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
  ramResetKey,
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
    <div className="mx-auto max-w-5xl space-y-4">
      {/* Slim 40px Desktop Toolbar */}
      <div
        data-tauri-drag-region
        className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-[var(--sf-border)] pb-2"
      >
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--sf-text)]">Übersicht</span>
          <span className="text-[var(--sf-text-subtle)]">/</span>
          <span className="sf-tabular text-[var(--sf-text-muted)]">
            {tools.length} Tools in {categories.length} Kategorien
          </span>
        </div>

        {/* 3 Switchable Frontpage Layouts */}
        <div
          className="inline-flex items-center rounded-[5px] border border-[var(--sf-border)] bg-[var(--sf-surface)] p-0.5"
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
                className={`inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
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
        <div className="space-y-4">
          {pinnedTools.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[var(--sf-text-subtle)]">
                <span className="font-semibold uppercase tracking-wider">
                  Angepinnt ({pinnedTools.length})
                </span>
                <span>Pfeile oder Drag &amp; Drop zum Sortieren</span>
              </div>
              <div className="grid grid-cols-1 gap-2 min-[860px]:grid-cols-2 lg:grid-cols-3">
                {pinnedTools.map((tool, index) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    variant="tile"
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

          {/* 4 Main Category Rows / Compact Grid */}
          <section className="sf-panel divide-y divide-[var(--sf-border)]">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const catTools = tools.filter((t) => t.category === cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenCategory(cat.id)}
                  className="group flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[var(--sf-surface-2)] cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4.5 w-4.5 shrink-0 text-[var(--sf-text-muted)] group-hover:text-[var(--sf-text)]" />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-[var(--sf-text)]">
                          {cat.name}
                        </span>
                        <span className="sf-tabular text-[11px] text-[var(--sf-text-subtle)]">
                          {catTools.length} Tools
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[var(--sf-text-muted)]">
                        {catTools.map((t) => t.name).join(' · ')}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--sf-text-subtle)] group-hover:text-[var(--sf-text)]" />
                </button>
              );
            })}
          </section>
        </div>
      )}

      {/* LAYOUT 2: All Tools Grouped as Compact Explorer Lists */}
      {layout === 'all-tools' && (
        <div className="space-y-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const catTools = tools.filter((t) => t.category === cat.id);
            return (
              <section key={cat.id} className="sf-panel">
                <div className="flex items-center justify-between border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-[var(--sf-text-muted)]" />
                    <h2 className="text-xs font-semibold text-[var(--sf-text)]">{cat.name}</h2>
                  </div>
                  <span className="sf-tabular font-mono text-[11px] text-[var(--sf-text-subtle)]">
                    {catTools.length}
                  </span>
                </div>
                <div className="divide-y divide-[var(--sf-border)]">
                  {catTools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      variant="row"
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
        <div className="space-y-4">
          {pinnedTools.length === 0 ? (
            <div className="sf-panel p-6 text-center">
              <Pin className="mx-auto h-5 w-5 text-[var(--sf-text-muted)]" />
              <h2 className="mt-2.5 text-sm font-semibold text-[var(--sf-text)]">
                Noch keine Tools angepinnt
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-[var(--sf-text-muted)]">
                Pinne häufig genutzte Tools an, um sie hier direkt im Schnellzugriff zu öffnen.
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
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
                    <Plus className="h-3.5 w-3.5 text-[var(--sf-text-muted)]" />
                    <span>{tool.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <section className="grid grid-cols-1 gap-2 min-[860px]:grid-cols-2 lg:grid-cols-3">
                {pinnedTools.map((tool, index) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    variant="tile"
                    isPinned={true}
                    isActive={activeQuickTool?.id === tool.id}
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
              </section>

              {activeQuickTool && (
                <section className="sf-panel">
                  <div className="flex items-center justify-between border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-3 py-1.5">
                    <div className="flex items-center gap-2">
                      <activeQuickTool.icon className="h-3.5 w-3.5 text-[var(--sf-text-muted)]" />
                      <span className="text-xs font-semibold text-[var(--sf-text)]">
                        {activeQuickTool.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTool(activeQuickTool.id)}
                      className="sf-btn py-1 text-[11px]"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>Vollansicht</span>
                    </button>
                  </div>
                  <div className="p-3.5">
                    <activeQuickTool.component key={`${activeQuickTool.id}-${ramResetKey}`} />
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
