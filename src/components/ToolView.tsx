import { ArrowLeft, Pin, PinOff } from 'lucide-react';
import type { ToolCategory, ToolDefinition } from '../types/tools';

interface ToolViewProps {
  tool: ToolDefinition;
  category: ToolCategory | undefined;
  isPinned: boolean;
  onBack: () => void;
  onSelectCategory: (categoryId: ToolCategory['id']) => void;
  onTogglePin: (toolId: string) => void;
}

export function ToolView({
  tool,
  category,
  isPinned,
  onBack,
  onSelectCategory,
  onTogglePin,
}: ToolViewProps) {
  const Icon = tool.icon;
  const ToolComponent = tool.component;

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {/* Slim 40px Tool Header Bar */}
      <div className="flex h-10 items-center justify-between gap-3 border-b border-[var(--sf-border)] pb-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="sf-btn py-1 text-xs"
            title="Zurück zur Übersicht (Esc)"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Zurück</span>
          </button>

          <div className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--sf-text-subtle)]">
            {category && (
              <>
                <button
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  className="hidden hover:text-[var(--sf-text)] sm:inline cursor-pointer"
                >
                  {category.shortName}
                </button>
                <span className="hidden sm:inline">/</span>
              </>
            )}
            <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--sf-text-muted)]" />
            <h1 className="truncate text-sm font-semibold text-[var(--sf-text)]">{tool.name}</h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onTogglePin(tool.id)}
          className={`sf-btn py-1 text-xs ${
            isPinned
              ? 'border-[var(--sf-accent)]/50 bg-[var(--sf-accent-soft)] text-[var(--sf-accent)]'
              : ''
          }`}
        >
          {isPinned ? (
            <>
              <PinOff className="h-3.5 w-3.5" />
              <span>Angepinnt</span>
            </>
          ) : (
            <>
              <Pin className="h-3.5 w-3.5" />
              <span>Anpinnen</span>
            </>
          )}
        </button>
      </div>

      <div>
        <ToolComponent />
      </div>
    </div>
  );
}
