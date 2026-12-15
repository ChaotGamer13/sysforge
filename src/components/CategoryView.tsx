import { ArrowLeft } from 'lucide-react';
import type { ToolCategory, ToolDefinition } from '../types/tools';
import { ToolCard } from './ToolCard';

interface CategoryViewProps {
  category: ToolCategory;
  tools: ToolDefinition[];
  pinnedToolIds: string[];
  onBack: () => void;
  onOpenTool: (toolId: string) => void;
  onTogglePin: (toolId: string) => void;
}

export function CategoryView({
  category,
  tools,
  pinnedToolIds,
  onBack,
  onOpenTool,
  onTogglePin,
}: CategoryViewProps) {
  const Icon = category.icon;
  const pinnedSet = new Set(pinnedToolIds);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--sf-border)] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="sf-btn"
            title="Zurück zur Übersicht (Esc)"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Übersicht</span>
          </button>
          <div className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[var(--sf-accent)]">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-[var(--sf-text)]">{category.name}</h1>
            <p className="text-xs text-[var(--sf-text-muted)]">{category.description}</p>
          </div>
        </div>
        <span className="sf-tabular rounded border border-[var(--sf-border)] bg-[var(--sf-surface)] px-2.5 py-1 text-xs text-[var(--sf-text-muted)]">
          {tools.length} Tools
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            isPinned={pinnedSet.has(tool.id)}
            onOpen={onOpenTool}
            onTogglePin={onTogglePin}
          />
        ))}
      </div>
    </div>
  );
}
