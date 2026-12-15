import { useMemo, useState } from 'react';
import { parseCronExpression } from '../../lib/cron';

const CRON_PRESETS = [
  { expr: '*/5 * * * *', label: 'Alle 5 Min.' },
  { expr: '0 * * * *', label: 'Stündlich' },
  { expr: '0 3 * * *', label: 'Täglich 03:00' },
  { expr: '30 8 * * 1-5', label: 'Werktags 08:30' },
  { expr: '0 0 1 * *', label: 'Monatlich (1.)' },
  { expr: '@weekly', label: '@weekly' },
];

const DATE_FORMATTER = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export function CronParserTool() {
  const [expression, setExpression] = useState('*/15 * * * 1-5');
  const [runCount, setRunCount] = useState(5);

  const result = useMemo(
    () => parseCronExpression(expression, runCount),
    [expression, runCount],
  );

  return (
    <div className="space-y-4">
      <div className="sf-card p-4 space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[240px]">
            <label className="mb-1.5 block text-xs font-medium text-[var(--sf-text-muted)]">
              Cron-Ausdruck (5 Felder: Minute Stunde Tag Monat Wochentag oder @Alias)
            </label>
            <input
              type="text"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              placeholder="*/15 * * * 1-5"
              className="sf-input sf-tabular w-full font-mono text-base"
            />
          </div>

          <div className="w-32">
            <label className="mb-1.5 block text-xs font-medium text-[var(--sf-text-muted)]">
              Nächste Läufe
            </label>
            <select
              value={runCount}
              onChange={(e) => setRunCount(Number(e.target.value))}
              className="sf-input sf-tabular w-full font-mono"
            >
              {[5, 10, 15, 20].map((n) => (
                <option key={n} value={n}>
                  {n} Termine
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-2 text-center font-mono text-[11px] text-[var(--sf-text-subtle)]">
          <div>Minute (0–59)</div>
          <div>Stunde (0–23)</div>
          <div>Tag (1–31)</div>
          <div>Monat (1–12)</div>
          <div>Wochentag (0–6)</div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[var(--sf-text-subtle)]">Beispiele:</span>
          {CRON_PRESETS.map((p) => (
            <button
              key={p.expr}
              type="button"
              onClick={() => setExpression(p.expr)}
              className="rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2 py-0.5 text-[11px] text-[var(--sf-text-muted)] hover:border-[var(--sf-border-strong)] hover:text-[var(--sf-text)] cursor-pointer"
            >
              <span className="font-mono text-[var(--sf-text)]">{p.expr}</span> · {p.label}
            </button>
          ))}
        </div>
      </div>

      {!result.valid ? (
        <div className="rounded-[8px] border border-[var(--sf-danger)]/40 bg-[var(--sf-danger-soft)] p-3.5 text-xs text-[var(--sf-danger)]">
          {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="sf-card p-4">
            <div className="text-[11px] uppercase tracking-wider text-[var(--sf-text-subtle)]">
              Klartext-Beschreibung
            </div>
            <div className="mt-1 text-base font-semibold text-[var(--sf-text)]">
              {result.description}
            </div>
            {result.normalizedExpression && result.normalizedExpression !== expression.trim() && (
              <div className="mt-1 font-mono text-xs text-[var(--sf-text-muted)]">
                Normalisiert: {result.normalizedExpression}
              </div>
            )}
          </div>

          <div className="sf-card overflow-hidden">
            <div className="border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-4 py-2 text-xs font-semibold text-[var(--sf-text)]">
              Nächste {result.nextRuns.length} Ausführungszeiten (Lokalzeit)
            </div>
            <ul className="divide-y divide-[var(--sf-border)]">
              {result.nextRuns.map((date, idx) => (
                <li
                  key={date.toISOString()}
                  className="sf-tabular flex items-center justify-between px-4 py-2.5 text-xs"
                >
                  <span className="font-mono text-[var(--sf-text-subtle)]">#{idx + 1}</span>
                  <span className="font-mono font-medium text-[var(--sf-text)]">
                    {DATE_FORMATTER.format(date)}
                  </span>
                  <span className="hidden font-mono text-[11px] text-[var(--sf-text-muted)] sm:inline">
                    {date.toISOString()}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
