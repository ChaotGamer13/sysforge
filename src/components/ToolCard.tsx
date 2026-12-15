import type { DragEvent } from 'react';
import { ArrowLeft, ArrowRight, GripVertical, Pin, PinOff } from 'lucide-react';
import type { ToolDefinition } from '../types/tools';

interface ToolCardProps {
  tool: ToolDefinition;
  isPinned: boolean;
  onOpen: (toolId: string) => void;
  onTogglePin: (toolId: string) => void;
  /** Optional ordering controls for pinned tool lists */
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
  compact?: boolean;
}

export function ToolCard({
  tool,
  isPinned,
  onOpen,
  onTogglePin,
  reorder,
  isActive = false,
  compact = false,
}: ToolCardProps) {
  const Icon = tool.icon;

  return (
    <div
      draggable={Boolean(reorder)}
      onDragStart={() => reorder?.onDragStart(reorder.index)}
      onDragOver={(e) => reorder?.onDragOver(e)}
      onDrop={() => reorder?.onDrop(reorder.index)}
      className={`group relative flex flex-col justify-between rounded-[8px] border transition-colors ${
        isActive
          ? 'border-[var(--sf-accent)] bg-[var(--sf-accent-soft)]'
          : 'border-[var(--sf-border)] bg-[var(--sf-surface)] hover:border-[var(--sf-border-strong)] hover:bg-[var(--sf-surface-2)]'
      } ${compact ? 'p-3' : 'p-4'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpen(tool.id)}
          className="flex flex-1 items-start gap-3 text-left cursor-pointer"
        >
          <div
            className={`mt-0.5 flex shrink-0 items-center justify-center rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[var(--sf-accent)] ${
              compact ? 'h-8 w-8' : 'h-9 w-9'
            }`}
          >
            <Icon className={compact ? 'h-4 w-4' : 'h-4.5 w-4.5'} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-[var(--sf-text)]">{tool.name}</h3>
            {!compact && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--sf-text-muted)]">
                {tool.shortDescription}
              </p>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(tool.id);
          }}
          title={isPinned ? 'Aus Favoriten entfernen' : 'An Startseite anpinnen'}
          aria-label={isPinned ? `${tool.name} entpinnen` : `${tool.name} anpinnen`}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border transition-colors cursor-pointer ${
            isPinned
              ? 'border-[var(--sf-accent)]/40 bg-[var(--sf-accent-soft)] text-[var(--sf-accent)]'
              : 'border-transparent text-[var(--sf-text-subtle)] opacity-70 hover:border-[var(--sf-border)] hover:bg-[var(--sf-surface-hover)] hover:text-[var(--sf-text)] hover:opacity-100'
          }`}
        >
          {isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
        </button>
      </div>

      {reorder && (
        <div className="mt-3 flex items-center justify-between border-t border-[var(--sf-border)] pt-2 text-[11px] text-[var(--sf-text-subtle)]">
          <span className="inline-flex items-center gap-1 select-none" title="Ziehen zum Sortieren">
            <GripVertical className="h-3.5 w-3.5" />
            <span>#{reorder.index + 1}</span>
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={reorder.onMoveUp}
              disabled={reorder.index === 0}
              title="Nach links / oben verschieben"
              className="flex h-6 w-6 items-center justify-center rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] text-[var(--sf-text-muted)] hover:text-[var(--sf-text)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={reorder.onMoveDown}
              disabled={reorder.index === reorder.total - 1}
              title="Nach rechts / unten verschieben"
              className="flex h-6 w-6 items-center justify-center rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] text-[var(--sf-text-muted)] hover:text-[var(--sf-text)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
