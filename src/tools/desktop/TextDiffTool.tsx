import { useMemo, useState } from 'react';
import { diffLines } from 'diff';
import { ArrowLeftRight, Trash2 } from 'lucide-react';

interface SideBySideRow {
  leftNumber: number | null;
  leftText: string;
  leftType: 'equal' | 'removed' | 'empty';
  rightNumber: number | null;
  rightText: string;
  rightType: 'equal' | 'added' | 'empty';
}

const SAMPLE_LEFT = `server {
  listen 80;
  server_name app.internal;
  keepalive_timeout 65;
  client_max_body_size 10M;
}`;

const SAMPLE_RIGHT = `server {
  listen 443 ssl http2;
  server_name app.internal;
  keepalive_timeout 65;
  client_max_body_size 50M;
  ssl_protocols TLSv1.3;
}`;

export function TextDiffTool() {
  const [leftText, setLeftText] = useState(SAMPLE_LEFT);
  const [rightText, setRightText] = useState(SAMPLE_RIGHT);

  const { rows, addedCount, removedCount } = useMemo(() => {
    const changes = diffLines(leftText, rightText);
    const out: SideBySideRow[] = [];
    let leftLine = 1;
    let rightLine = 1;
    let added = 0;
    let removed = 0;

    const splitLines = (value: string): string[] => {
      const lines = value.split('\n');
      if (lines.length > 0 && lines[lines.length - 1] === '') {
        lines.pop();
      }
      return lines;
    };

    for (let i = 0; i < changes.length; i++) {
      const part = changes[i];
      if (!part) continue;

      // Pair adjacent removed + added blocks side-by-side
      const next = changes[i + 1];
      if (part.removed && next && next.added) {
        const remLines = splitLines(part.value);
        const addLines = splitLines(next.value);
        const maxLen = Math.max(remLines.length, addLines.length);
        for (let j = 0; j < maxLen; j++) {
          const l = remLines[j];
          const r = addLines[j];
          if (l !== undefined) removed++;
          if (r !== undefined) added++;
          out.push({
            leftNumber: l !== undefined ? leftLine++ : null,
            leftText: l ?? '',
            leftType: l !== undefined ? 'removed' : 'empty',
            rightNumber: r !== undefined ? rightLine++ : null,
            rightText: r ?? '',
            rightType: r !== undefined ? 'added' : 'empty',
          });
        }
        i++;
        continue;
      }

      const lines = splitLines(part.value);
      for (const line of lines) {
        if (part.added) {
          added++;
          out.push({
            leftNumber: null,
            leftText: '',
            leftType: 'empty',
            rightNumber: rightLine++,
            rightText: line,
            rightType: 'added',
          });
        } else if (part.removed) {
          removed++;
          out.push({
            leftNumber: leftLine++,
            leftText: line,
            leftType: 'removed',
            rightNumber: null,
            rightText: '',
            rightType: 'empty',
          });
        } else {
          out.push({
            leftNumber: leftLine++,
            leftText: line,
            leftType: 'equal',
            rightNumber: rightLine++,
            rightText: line,
            rightType: 'equal',
          });
        }
      }
    }

    return { rows: out, addedCount: added, removedCount: removed };
  }, [leftText, rightText]);

  return (
    <div className="space-y-4">
      <div className="sf-card flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="sf-tabular flex items-center gap-3 text-xs">
          <span className="rounded bg-[var(--sf-success-soft)] px-2 py-0.5 font-mono font-medium text-[var(--sf-success)]">
            +{addedCount} hinzugefügt
          </span>
          <span className="rounded bg-[var(--sf-danger-soft)] px-2 py-0.5 font-mono font-medium text-[var(--sf-danger)]">
            -{removedCount} entfernt
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setLeftText(rightText);
              setRightText(leftText);
            }}
            className="sf-btn"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>Tauschen</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setLeftText('');
              setRightText('');
            }}
            className="sf-btn"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Leeren</span>
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="sf-card p-3 space-y-1.5">
          <label className="block text-xs font-medium text-[var(--sf-text-muted)]">
            Original (Links)
          </label>
          <textarea
            value={leftText}
            onChange={(e) => setLeftText(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-2.5 font-mono text-xs text-[var(--sf-text)] focus:border-[var(--sf-accent)] focus:outline-none"
          />
        </div>
        <div className="sf-card p-3 space-y-1.5">
          <label className="block text-xs font-medium text-[var(--sf-text-muted)]">
            Geändert (Rechts)
          </label>
          <textarea
            value={rightText}
            onChange={(e) => setRightText(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-2.5 font-mono text-xs text-[var(--sf-text)] focus:border-[var(--sf-accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* Side-by-Side Diff Output */}
      <div className="sf-card overflow-hidden">
        <div className="grid grid-cols-2 border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[11px] font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
          <div className="border-r border-[var(--sf-border)] px-3 py-2">Original</div>
          <div className="px-3 py-2">Geändert</div>
        </div>
        <div className="max-h-[420px] overflow-auto font-mono text-xs">
          {rows.length === 0 ? (
            <div className="px-4 py-8 text-center text-[var(--sf-text-muted)]">
              Beide Felder sind leer.
            </div>
          ) : (
            rows.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 border-b border-[var(--sf-border)]/50 last:border-b-0"
              >
                <div
                  className={`flex border-r border-[var(--sf-border)] ${
                    row.leftType === 'removed'
                      ? 'bg-[var(--sf-danger-soft)]'
                      : row.leftType === 'empty'
                        ? 'bg-[var(--sf-bg)]/60'
                        : ''
                  }`}
                >
                  <span className="sf-tabular w-10 shrink-0 select-none border-r border-[var(--sf-border)]/60 px-2 py-1 text-right text-[11px] text-[var(--sf-text-subtle)]">
                    {row.leftNumber ?? ''}
                  </span>
                  <span className="w-5 shrink-0 select-none py-1 text-center text-[var(--sf-danger)]">
                    {row.leftType === 'removed' ? '−' : ''}
                  </span>
                  <pre className="m-0 flex-1 whitespace-pre-wrap break-all py-1 pr-2 text-[var(--sf-text)]">
                    {row.leftText}
                  </pre>
                </div>

                <div
                  className={`flex ${
                    row.rightType === 'added'
                      ? 'bg-[var(--sf-success-soft)]'
                      : row.rightType === 'empty'
                        ? 'bg-[var(--sf-bg)]/60'
                        : ''
                  }`}
                >
                  <span className="sf-tabular w-10 shrink-0 select-none border-r border-[var(--sf-border)]/60 px-2 py-1 text-right text-[11px] text-[var(--sf-text-subtle)]">
                    {row.rightNumber ?? ''}
                  </span>
                  <span className="w-5 shrink-0 select-none py-1 text-center text-[var(--sf-success)]">
                    {row.rightType === 'added' ? '+' : ''}
                  </span>
                  <pre className="m-0 flex-1 whitespace-pre-wrap break-all py-1 pr-2 text-[var(--sf-text)]">
                    {row.rightText}
                  </pre>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
