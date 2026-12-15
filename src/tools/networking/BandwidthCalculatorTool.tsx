import { useMemo, useState } from 'react';
import {
  calculateTransferTime,
  type DataSizeUnit,
  type SpeedUnit,
} from '../../lib/bandwidth';

const SIZE_UNITS: DataSizeUnit[] = ['KB', 'MB', 'GB', 'TB', 'KiB', 'MiB', 'GiB', 'TiB'];
const SPEED_UNITS: SpeedUnit[] = ['Kbps', 'Mbps', 'Gbps', 'KB/s', 'MB/s', 'GB/s'];

const SPEED_PRESETS: { label: string; value: number; unit: SpeedUnit }[] = [
  { label: '50 Mbit/s', value: 50, unit: 'Mbps' },
  { label: '100 Mbit/s', value: 100, unit: 'Mbps' },
  { label: '1 Gbit/s', value: 1, unit: 'Gbps' },
  { label: '2.5 Gbit/s', value: 2.5, unit: 'Gbps' },
  { label: '10 Gbit/s', value: 10, unit: 'Gbps' },
];

export function BandwidthCalculatorTool() {
  const [sizeValue, setSizeValue] = useState('10');
  const [sizeUnit, setSizeUnit] = useState<DataSizeUnit>('GiB');
  const [speedValue, setSpeedValue] = useState('1');
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('Gbps');
  const [overhead, setOverhead] = useState(5);

  const result = useMemo(
    () =>
      calculateTransferTime(
        Number(sizeValue),
        sizeUnit,
        Number(speedValue),
        speedUnit,
        overhead,
      ),
    [sizeValue, sizeUnit, speedValue, speedUnit, overhead],
  );

  return (
    <div className="space-y-4">
      <div className="sf-card p-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 min-[860px]:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--sf-text-muted)]">
              Dateigröße / Datenvolumen
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                step="any"
                value={sizeValue}
                onChange={(e) => setSizeValue(e.target.value)}
                className="sf-input sf-tabular flex-1 font-mono"
              />
              <select
                value={sizeUnit}
                onChange={(e) => setSizeUnit(e.target.value as DataSizeUnit)}
                className="sf-input w-24 font-mono"
              >
                {SIZE_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--sf-text-muted)]">
              Leitungsgeschwindigkeit
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                step="any"
                value={speedValue}
                onChange={(e) => setSpeedValue(e.target.value)}
                className="sf-input sf-tabular flex-1 font-mono"
              />
              <select
                value={speedUnit}
                onChange={(e) => setSpeedUnit(e.target.value as SpeedUnit)}
                className="sf-input w-28 font-mono"
              >
                {SPEED_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--sf-border)] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--sf-text-subtle)]">Presets:</span>
            {SPEED_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSpeedValue(String(p.value));
                  setSpeedUnit(p.unit);
                }}
                className="sf-tabular rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2 py-0.5 text-[11px] text-[var(--sf-text-muted)] hover:border-[var(--sf-border-strong)] hover:text-[var(--sf-text)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--sf-text-muted)]">
            <label htmlFor="overhead-range">Protokoll-Overhead:</label>
            <input
              id="overhead-range"
              type="range"
              min={0}
              max={30}
              value={overhead}
              onChange={(e) => setOverhead(Number(e.target.value))}
              className="w-24 accent-[var(--sf-accent)]"
            />
            <span className="sf-tabular w-8 text-right font-mono text-[var(--sf-text)]">
              {overhead}%
            </span>
          </div>
        </div>
      </div>

      {result ? (
        <div className="grid grid-cols-1 gap-3 min-[860px]:grid-cols-3">
          <div className="sf-card p-4">
            <div className="text-[11px] text-[var(--sf-text-subtle)]">Geschätzte Übertragungsdauer</div>
            <div className="sf-tabular mt-1.5 font-mono text-2xl font-semibold text-[var(--sf-accent)]">
              {result.formattedDuration}
            </div>
            <div className="sf-tabular mt-1 font-mono text-[11px] text-[var(--sf-text-muted)]">
              {result.seconds.toFixed(2)} Sekunden gesamt
            </div>
          </div>

          <div className="sf-card p-4">
            <div className="text-[11px] text-[var(--sf-text-subtle)]">Effektiver Durchsatz</div>
            <div className="sf-tabular mt-1.5 font-mono text-lg font-semibold text-[var(--sf-text)]">
              {result.effectiveMegabytesPerSecond.toFixed(2)} MB/s
            </div>
            <div className="sf-tabular mt-1 font-mono text-xs text-[var(--sf-text-muted)]">
              {result.effectiveMebibytesPerSecond.toFixed(2)} MiB/s
            </div>
          </div>

          <div className="sf-card p-4">
            <div className="text-[11px] text-[var(--sf-text-subtle)]">Gesamtgröße in Bytes</div>
            <div className="sf-tabular mt-1.5 truncate font-mono text-lg font-semibold text-[var(--sf-text)]">
              {Math.round(result.totalBytes).toLocaleString('de-DE')} B
            </div>
            <div className="mt-1 text-xs text-[var(--sf-text-muted)]">
              inkl. {overhead}% Overhead-Abzug
            </div>
          </div>
        </div>
      ) : (
        <div className="sf-card p-4 text-xs text-[var(--sf-text-muted)]">
          Bitte gültige positive Werte für Dateigröße und Geschwindigkeit eingeben.
        </div>
      )}
    </div>
  );
}
