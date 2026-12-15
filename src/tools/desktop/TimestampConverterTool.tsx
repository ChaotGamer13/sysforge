import { useEffect, useMemo, useState } from 'react';
import { Clock, Pause, Play } from 'lucide-react';
import { CopyButton } from '../../components/ui';

const LOCAL_FORMATTER = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'full',
  timeStyle: 'medium',
});

function toDateTimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function TimestampConverterTool() {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [livePaused, setLivePaused] = useState(false);

  const [unixInput, setUnixInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [isoInput, setIsoInput] = useState(() => new Date().toISOString());

  useEffect(() => {
    if (livePaused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [livePaused]);

  const parsedFromUnix = useMemo(() => {
    const trimmed = unixInput.trim();
    if (!/^-?\d+$/.test(trimmed)) return null;
    const raw = Number(trimmed);
    if (!Number.isFinite(raw)) return null;
    // Heuristic: >= 1e12 treated as milliseconds, otherwise seconds
    const isMs = Math.abs(raw) >= 1e12;
    const date = new Date(isMs ? raw : raw * 1000);
    if (Number.isNaN(date.getTime())) return null;
    return { date, detectedUnit: isMs ? 'Millisekunden' : 'Sekunden' };
  }, [unixInput]);

  const parsedFromIso = useMemo(() => {
    const date = new Date(isoInput.trim());
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }, [isoInput]);

  const setToNow = () => {
    const current = new Date();
    setUnixInput(String(Math.floor(current.getTime() / 1000)));
    setIsoInput(current.toISOString());
  };

  return (
    <div className="space-y-4">
      {/* Live Clock */}
      <div className="sf-card flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[var(--sf-accent)]">
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[var(--sf-text-subtle)]">
              Aktuelle Unix-Zeit (Live)
            </div>
            <div className="sf-tabular mt-0.5 flex flex-wrap items-baseline gap-3 font-mono">
              <span className="text-xl font-semibold text-[var(--sf-text)]">
                {Math.floor(nowMs / 1000)}
              </span>
              <span className="text-xs text-[var(--sf-text-muted)]">
                {new Date(nowMs).toISOString()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CopyButton value={String(Math.floor(nowMs / 1000))} label="Sekunden" />
          <button
            type="button"
            onClick={() => setLivePaused((p) => !p)}
            className="sf-btn"
          >
            {livePaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{livePaused ? 'Fortsetzen' : 'Pause'}</span>
          </button>
          <button type="button" onClick={setToNow} className="sf-btn sf-btn-primary">
            Jetzt übernehmen
          </button>
        </div>
      </div>

      {/* Unix -> Human */}
      <div className="sf-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[var(--sf-text)]">
            Unix-Timestamp → UTC &amp; Lokalzeit
          </label>
          {parsedFromUnix && (
            <span className="rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2 py-0.5 text-[11px] text-[var(--sf-text-muted)]">
              Erkannt: {parsedFromUnix.detectedUnit}
            </span>
          )}
        </div>
        <input
          type="text"
          value={unixInput}
          onChange={(e) => setUnixInput(e.target.value)}
          placeholder="z. B. 1765800000 oder 1765800000000"
          className="sf-input sf-tabular w-full font-mono"
        />

        {parsedFromUnix ? (
          <div className="grid grid-cols-1 gap-2.5 min-[860px]:grid-cols-2">
            <div className="rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-3">
              <div className="flex items-center justify-between text-[11px] text-[var(--sf-text-subtle)]">
                <span>ISO-8601 (UTC)</span>
                <CopyButton value={parsedFromUnix.date.toISOString()} label="" className="px-1.5 py-0.5" />
              </div>
              <div className="sf-tabular mt-1 font-mono text-xs font-semibold text-[var(--sf-text)]">
                {parsedFromUnix.date.toISOString()}
              </div>
            </div>
            <div className="rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-3">
              <div className="text-[11px] text-[var(--sf-text-subtle)]">Lokalzeit</div>
              <div className="sf-tabular mt-1 font-mono text-xs font-semibold text-[var(--sf-text)]">
                {LOCAL_FORMATTER.format(parsedFromUnix.date)}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-[var(--sf-danger)]">Ungültiger Unix-Timestamp.</div>
        )}
      </div>

      {/* ISO-8601 / Date -> Unix */}
      <div className="sf-card p-4 space-y-3">
        <label className="block text-xs font-semibold text-[var(--sf-text)]">
          ISO-8601 / Datum → Unix-Timestamp
        </label>
        <div className="grid grid-cols-1 gap-2.5 min-[860px]:grid-cols-2">
          <input
            type="text"
            value={isoInput}
            onChange={(e) => setIsoInput(e.target.value)}
            placeholder="2026-12-15T12:00:00.000Z"
            className="sf-input sf-tabular font-mono"
          />
          <input
            type="datetime-local"
            step={1}
            value={parsedFromIso ? toDateTimeLocalValue(parsedFromIso) : ''}
            onChange={(e) => {
              const d = new Date(e.target.value);
              if (!Number.isNaN(d.getTime())) setIsoInput(d.toISOString());
            }}
            className="sf-input sf-tabular font-mono"
          />
        </div>

        {parsedFromIso ? (
          <div className="grid grid-cols-1 gap-2.5 min-[860px]:grid-cols-2">
            <div className="flex items-center justify-between rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-3">
              <div>
                <div className="text-[11px] text-[var(--sf-text-subtle)]">Unix (Sekunden)</div>
                <div className="sf-tabular mt-0.5 font-mono text-sm font-semibold text-[var(--sf-accent)]">
                  {Math.floor(parsedFromIso.getTime() / 1000)}
                </div>
              </div>
              <CopyButton value={String(Math.floor(parsedFromIso.getTime() / 1000))} label="" className="px-2 py-1" />
            </div>

            <div className="flex items-center justify-between rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-3">
              <div>
                <div className="text-[11px] text-[var(--sf-text-subtle)]">Unix (Millisekunden)</div>
                <div className="sf-tabular mt-0.5 font-mono text-sm font-semibold text-[var(--sf-text)]">
                  {parsedFromIso.getTime()}
                </div>
              </div>
              <CopyButton value={String(parsedFromIso.getTime())} label="" className="px-2 py-1" />
            </div>
          </div>
        ) : (
          <div className="text-xs text-[var(--sf-danger)]">Ungültiges Datums- oder ISO-8601-Format.</div>
        )}
      </div>
    </div>
  );
}
