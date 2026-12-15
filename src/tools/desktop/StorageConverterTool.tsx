import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import {
  convertStorageValue,
  formatStorageNumber,
  STORAGE_UNITS,
  type StorageUnitId,
} from '../../lib/storageUnits';

export function StorageConverterTool() {
  const [value, setValue] = useState('1');
  const [unit, setUnit] = useState<StorageUnitId>('GiB');

  const converted = useMemo(() => convertStorageValue(Number(value), unit), [value, unit]);

  const baseUnits = STORAGE_UNITS.filter((u) => u.group === 'base');
  const decimalUnits = STORAGE_UNITS.filter((u) => u.group === 'decimal');
  const binaryUnits = STORAGE_UNITS.filter((u) => u.group === 'binary');

  const renderGroup = (title: string, subtitle: string, units: typeof STORAGE_UNITS) => (
    <div className="sf-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-4 py-2">
        <span className="text-xs font-semibold text-[var(--sf-text)]">{title}</span>
        <span className="text-[11px] text-[var(--sf-text-subtle)]">{subtitle}</span>
      </div>
      <div className="divide-y divide-[var(--sf-border)]">
        {units.map((u) => {
          const val = converted ? formatStorageNumber(converted[u.id]) : '—';
          const isSource = u.id === unit;
          return (
            <div
              key={u.id}
              className={`flex items-center justify-between gap-3 px-4 py-2.5 text-xs ${
                isSource ? 'bg-[var(--sf-accent-soft)]' : ''
              }`}
            >
              <span className="text-[var(--sf-text-muted)]">{u.label}</span>
              <div className="flex items-center gap-2">
                <span className="sf-tabular font-mono font-semibold text-[var(--sf-text)]">
                  {val}
                </span>
                <CopyButton value={converted ? String(converted[u.id]) : ''} label="" className="px-1.5 py-1" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="sf-card p-4">
        <label className="mb-1.5 block text-xs font-medium text-[var(--sf-text-muted)]">
          Eingabewert &amp; Ausgangseinheit
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            type="number"
            min={0}
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="sf-input sf-tabular flex-1 min-w-[180px] font-mono text-base"
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as StorageUnitId)}
            className="sf-input w-56 font-mono"
          >
            {STORAGE_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {renderGroup('Basis', 'Bit & Byte', baseUnits)}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {renderGroup('Dezimal (SI)', 'Basis 1000 (Festplatten, Netzwerk)', decimalUnits)}
        {renderGroup('Binär (IEC)', 'Basis 1024 (RAM, Betriebssysteme)', binaryUnits)}
      </div>
    </div>
  );
}
