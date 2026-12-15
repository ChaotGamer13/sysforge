import type { DragEvent } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, GripVertical, Pin, PinOff } from 'lucide-react';
import type { ToolDefinition } from '../types/tools';

interface ToolCardProps {
  tool: ToolDefinition;
  isPinned: boolean;
  onOpen: (toolId: string) => void;
  onTogglePin: (toolId: string) => void;
  variant?: 'row' | 'tile';
  reorder?: {
    index: number;
    total: number;
    onMoveUp: () => void;
    onMoveDown: () => void;
    onDragStart: (index: number) => void;
    onDragOver: (event: DragEvent<HTMLDivElement>) => void;
    onDrop: (targetIndex: number) => void;
  };
  isActive?: boolean;
}

export function ToolCard({
  tool,
  isPinned,
  onOpen,
  onTogglePin,
  variant = 'row',
  reorder,
  isActive = false,
}: ToolCardProps) {
  const Icon = tool.icon;

  if (variant === 'row') {
    return (
      <div
        draggable={Boolean(reorder)}
        onDragStart={() => reorder?.onDragStart(reorder.index)}
        onDragOver={(e) => reorder?.onDragOver(e)}
        onDrop={() => reorder?.onDrop(reorder.index)}
        className={`group flex items-center justify-between gap-3 px-3 py-2 transition-colors ${
          isActive
            ? 'bg-[var(--sf-accent-soft)]'
            : 'hover:bg-[var(--sf-surface-2)]'
        }`}
      >
        <button
          type="button"
          onClick={() => onOpen(tool.id)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
        >
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive ? 'text-[var(--sf-accent)]' : 'text-[var(--sf-text-muted)]'
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <span className="truncate text-[0.8125rem] font-medium text-[var(--sf-text)]">
                {tool.name}
              </span>
              <span className="hidden truncate text-xs text-[var(--sf-text-subtle)] sm:inline">
                {tool.shortDescription}
              </span>
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(tool.id);
            }}
            title={isPinned ? 'Aus Favoriten entfernen' : 'An Startseite anpinnen'}
            aria-label={isPinned ? `${tool.name} entpinnen` : `${tool.name} anpinnen`}
            className={`flex h-6 w-6 items-center justify-center rounded transition-colors cursor-pointer ${
              isPinned
                ? 'text-[var(--sf-accent)] hover:bg-[var(--sf-surface-hover)]'
                : 'text-[var(--sf-text-subtle)] opacity-0 group-hover:opacity-100 hover:bg-[var(--sf-surface-hover)] hover:text-[var(--sf-text)]'
            }`}
          >
            {isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onOpen(tool.id)}
            aria-label={`${tool.name} öffnen`}
            className="flex h-6 w-6 items-center justify-center rounded text-[var(--sf-text-subtle)] group-hover:text-[var(--sf-text)] cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Compact pinned tile (used in Pinned-Dashboard & Categories pinned strip)
  return (
    <div
      draggable={Boolean(reorder)}
      onDragStart={() => reorder?.onDragStart(reorder.index)}
      onDragOver={(e) => reorder?.onDragOver(e)}
      onDrop={() => reorder?.onDrop(reorder.index)}
      className={`group flex flex-col justify-between rounded-[6px] border px-3 py-2.5 transition-colors ${
        isActive
          ? 'border-[var(--sf-accent)] bg-[var(--sf-accent-soft)]'
          : 'border-[var(--sf-border)] bg-[var(--sf-surface)] hover:border-[var(--sf-border-strong)] hover:bg-[var(--sf-surface-2)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpen(tool.id)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
        >
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive ? 'text-[var(--sf-accent)]' : 'text-[var(--sf-text-muted)]'
            }`}
          />
          <span className="truncate text-[0.8125rem] font-medium text-[var(--sf-text)]">
            {tool.name}
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(tool.id);
          }}
          title={isPinned ? 'Aus Favoriten entfernen' : 'An Startseite anpinnen'}
          aria-label={isPinned ? `${tool.name} entpinnen` : `${tool.name} anpinnen`}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[var(--sf-accent)] hover:bg-[var(--sf-surface-hover)] cursor-pointer"
        >
          {isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
        </button>
      </div>

      {reorder && (
        <div className="mt-2 flex items-center justify-between border-t border-[var(--sf-border)] pt-1.5 text-[0.6875rem] text-[var(--sf-text-subtle)]">
          <span className="inline-flex items-center gap-1 select-none" title="Ziehen zum Sortieren">
            <GripVertical className="h-3 w-3" />
            <span className="sf-tabular">#{reorder.index + 1}</span>
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={reorder.onMoveUp}
              disabled={reorder.index === 0}
              title="Nach links verschieben"
              className="flex h-5 w-5 items-center justify-center rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] text-[var(--sf-text-muted)] hover:text-[var(--sf-text)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={reorder.onMoveDown}
              disabled={reorder.index === reorder.total - 1}
              title="Nach rechts verschieben"
              className="flex h-5 w-5 items-center justify-center rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] text-[var(--sf-text-muted)] hover:text-[var(--sf-text)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
