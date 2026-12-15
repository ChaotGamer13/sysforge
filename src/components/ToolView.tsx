import { ArrowLeft, Pin, PinOff, Shield } from 'lucide-react';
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
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Tool Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sf-border)] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="sf-btn"
            title="Zurück zur Übersicht (Esc)"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Zurück</span>
          </button>

          <div className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[var(--sf-accent)]">
            <Icon className="h-4.5 w-4.5" />
          </div>

          <div>
            <div className="flex items-center gap-2 text-[11px] text-[var(--sf-text-subtle)]">
              <button
                type="button"
                onClick={onBack}
                className="hover:text-[var(--sf-text)] cursor-pointer"
              >
                Startseite
              </button>
              {category && (
                <>
                  <span>/</span>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    className="hover:text-[var(--sf-text)] cursor-pointer"
                  >
                    {category.name}
                  </button>
                </>
              )}
            </div>
            <h1 className="text-base font-semibold text-[var(--sf-text)]">{tool.name}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="hidden items-center gap-1.5 rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-surface)] px-2.5 py-1 text-[11px] text-[var(--sf-text-muted)] sm:inline-flex"
            title="Eingaben bleiben ausschließlich im flüchtigen RAM-State und werden nie gespeichert."
          >
            <Shield className="h-3 w-3 text-[var(--sf-success)]" />
            <span>RAM-only</span>
          </span>

          <button
            type="button"
            onClick={() => onTogglePin(tool.id)}
            className={`sf-btn ${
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
      </div>

      {/* Tool Workspace */}
      <div>
        <ToolComponent />
      </div>
    </div>
  );
}
