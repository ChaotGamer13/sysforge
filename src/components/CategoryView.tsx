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
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex h-10 items-center justify-between gap-3 border-b border-[var(--sf-border)] pb-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="sf-btn py-1 text-xs"
            title="Zurück zur Übersicht (Esc)"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Übersicht</span>
          </button>
          <Icon className="h-4 w-4 text-[var(--sf-text-muted)]" />
          <h1 className="text-sm font-semibold text-[var(--sf-text)]">{category.name}</h1>
          <span className="hidden text-xs text-[var(--sf-text-subtle)] sm:inline">
            — {category.description}
          </span>
        </div>
        <span className="sf-tabular font-mono text-xs text-[var(--sf-text-subtle)]">
          {tools.length} Tools
        </span>
      </div>

      <div className="sf-panel divide-y divide-[var(--sf-border)]">
        {tools.map((tool) => (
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
    </div>
  );
}
