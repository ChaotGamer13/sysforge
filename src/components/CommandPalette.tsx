import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Pin, Search, X } from 'lucide-react';
import type { ToolCategory, ToolCategoryId, ToolDefinition } from '../types/tools';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  tools: ToolDefinition[];
  categories: ToolCategory[];
  pinnedToolIds: string[];
  onSelectTool: (toolId: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  tools,
  categories,
  pinnedToolIds,
  onSelectTool,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<ToolCategoryId, ToolCategory>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const pinnedSet = useMemo(() => new Set(pinnedToolIds), [pinnedToolIds]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show pinned tools first when query is empty
      return [...tools].sort((a, b) => {
        const aPin = pinnedSet.has(a.id) ? 0 : 1;
        const bPin = pinnedSet.has(b.id) ? 0 : 1;
        return aPin - bPin;
      });
    }
    return tools.filter((tool) => {
      const catName = categoryMap.get(tool.category)?.name.toLowerCase() ?? '';
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        catName.includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [query, tools, categoryMap, pinnedSet]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length === 0 ? 0 : (prev - 1 + results.length) % results.length,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[selectedIndex];
      if (target) {
        onSelectTool(target.id);
        onClose();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-[12vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-[8px] border border-[var(--sf-border-strong)] bg-[var(--sf-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--sf-border)] px-3.5 py-3">
          <Search className="h-4 w-4 text-[var(--sf-text-subtle)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tool, Kategorie oder Stichwort suchen (z. B. CIDR, chmod, SHA-256, Cron)…"
            className="flex-1 bg-transparent text-sm text-[var(--sf-text)] placeholder:text-[var(--sf-text-subtle)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded text-[var(--sf-text-subtle)] hover:bg-[var(--sf-surface-2)] hover:text-[var(--sf-text)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[var(--sf-text-muted)]">
              Kein passendes Tool gefunden für „{query}“.
            </div>
          ) : (
            results.map((tool, index) => {
              const Icon = tool.icon;
              const category = categoryMap.get(tool.category);
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(index)}
                  onClick={() => {
                    onSelectTool(tool.id);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-[6px] px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--sf-accent-soft)] text-[var(--sf-text)]'
                      : 'text-[var(--sf-text)] hover:bg-[var(--sf-surface-2)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[var(--sf-accent)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium">{tool.name}</span>
                        {pinnedSet.has(tool.id) && (
                          <Pin className="h-3 w-3 shrink-0 text-[var(--sf-accent)]" />
                        )}
                      </div>
                      <div className="truncate text-xs text-[var(--sf-text-muted)]">
                        {tool.shortDescription}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {category && (
                      <span className="rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-1.5 py-0.5 text-[10px] text-[var(--sf-text-muted)]">
                        {category.shortName}
                      </span>
                    )}
                    {isSelected && <CornerDownLeft className="h-3.5 w-3.5 text-[var(--sf-accent)]" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--sf-border)] bg-[var(--sf-bg)] px-3.5 py-2 text-[11px] text-[var(--sf-text-subtle)]">
          <span>↑↓ Navigieren · Enter Öffnen</span>
          <span>Esc Schließen</span>
        </div>
      </div>
    </div>
  );
}
