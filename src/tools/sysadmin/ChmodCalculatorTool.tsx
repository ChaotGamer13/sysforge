import { useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import {
  chmodToOctal,
  chmodToSymbolic,
  parseOctalToChmod,
  parseSymbolicToChmod,
  type ChmodState,
  type PermissionTriad,
} from '../../lib/chmod';

const INITIAL_CHMOD: ChmodState = {
  owner: { read: true, write: true, execute: true },
  group: { read: true, write: false, execute: true },
  others: { read: true, write: false, execute: true },
  setuid: false,
  setgid: false,
  sticky: false,
};

const PRESETS: { label: string; octal: string; note: string }[] = [
  { label: '0600', octal: '0600', note: 'SSH-Key / privat' },
  { label: '0644', octal: '0644', note: 'Standard-Datei' },
  { label: '0700', octal: '0700', note: 'Privates Verzeichnis' },
  { label: '0755', octal: '0755', note: 'Skript / Verzeichnis' },
  { label: '1777', octal: '1777', note: '/tmp (Sticky Bit)' },
];

export function ChmodCalculatorTool() {
  const [state, setState] = useState<ChmodState>(INITIAL_CHMOD);
  const [octalDraft, setOctalDraft] = useState('0755');
  const [symbolicDraft, setSymbolicDraft] = useState('rwxr-xr-x');

  const syncFromState = (next: ChmodState) => {
    setState(next);
    setOctalDraft(chmodToOctal(next));
    setSymbolicDraft(chmodToSymbolic(next));
  };

  const togglePerm = (role: 'owner' | 'group' | 'others', key: keyof PermissionTriad) => {
    const next: ChmodState = {
      ...state,
      [role]: { ...state[role], [key]: !state[role][key] },
    };
    syncFromState(next);
  };

  const toggleSpecial = (key: 'setuid' | 'setgid' | 'sticky') => {
    syncFromState({ ...state, [key]: !state[key] });
  };

  const handleOctalChange = (val: string) => {
    setOctalDraft(val);
    const parsed = parseOctalToChmod(val);
    if (parsed) {
      setState(parsed);
      setSymbolicDraft(chmodToSymbolic(parsed));
    }
  };

  const handleSymbolicChange = (val: string) => {
    setSymbolicDraft(val);
    const parsed = parseSymbolicToChmod(val);
    if (parsed) {
      setState(parsed);
      setOctalDraft(chmodToOctal(parsed));
    }
  };

  const octal = chmodToOctal(state);
  const symbolic = chmodToSymbolic(state);
  const command = `chmod ${octal} <datei>`;

  return (
    <div className="space-y-4">
      {/* Outputs & Direct Inputs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sf-card p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[11px] font-medium text-[var(--sf-text-subtle)]">Oktal</label>
            <CopyButton value={octal} label="" className="px-2 py-0.5" />
          </div>
          <input
            type="text"
            value={octalDraft}
            onChange={(e) => handleOctalChange(e.target.value)}
            maxLength={4}
            className="sf-input sf-tabular w-full font-mono text-base font-semibold"
          />
        </div>

        <div className="sf-card p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[11px] font-medium text-[var(--sf-text-subtle)]">Symbolisch</label>
            <CopyButton value={symbolic} label="" className="px-2 py-0.5" />
          </div>
          <input
            type="text"
            value={symbolicDraft}
            onChange={(e) => handleSymbolicChange(e.target.value)}
            maxLength={10}
            className="sf-input sf-tabular w-full font-mono text-base font-semibold"
          />
        </div>

        <div className="sf-card p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[var(--sf-text-subtle)]">Befehl</span>
            <CopyButton value={command} label="Kopieren" className="px-2 py-0.5" />
          </div>
          <div className="sf-tabular rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] px-3 py-2 font-mono text-sm text-[var(--sf-accent)]">
            {command}
          </div>
        </div>
      </div>

      {/* Interactive Matrix */}
      <div className="sf-card overflow-hidden">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--sf-border)] bg-[var(--sf-surface-2)] text-[11px] uppercase tracking-wider text-[var(--sf-text-subtle)]">
              <th className="px-4 py-2.5">Ebene</th>
              <th className="px-4 py-2.5 text-center">Read (4)</th>
              <th className="px-4 py-2.5 text-center">Write (2)</th>
              <th className="px-4 py-2.5 text-center">Execute (1)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--sf-border)]">
            {(
              [
                { key: 'owner', label: 'Owner (Benutzer)' },
                { key: 'group', label: 'Group (Gruppe)' },
                { key: 'others', label: 'Others (Andere)' },
              ] as const
            ).map((row) => (
              <tr key={row.key}>
                <td className="px-4 py-3 font-medium text-[var(--sf-text)]">{row.label}</td>
                {(['read', 'write', 'execute'] as const).map((perm) => (
                  <td key={perm} className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={state[row.key][perm]}
                      onChange={() => togglePerm(row.key, perm)}
                      className="h-4 w-4 accent-[var(--sf-accent)] cursor-pointer"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Special Bits & Presets */}
      <div className="sf-card flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="font-medium text-[var(--sf-text-muted)]">Spezial-Bits:</span>
          {(
            [
              { key: 'setuid', label: 'Setuid (4)' },
              { key: 'setgid', label: 'Setgid (2)' },
              { key: 'sticky', label: 'Sticky Bit (1)' },
            ] as const
          ).map((item) => (
            <label key={item.key} className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={state[item.key]}
                onChange={() => toggleSpecial(item.key)}
                className="h-3.5 w-3.5 accent-[var(--sf-accent)]"
              />
              <span className="text-[var(--sf-text)]">{item.label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.octal}
              type="button"
              onClick={() => handleOctalChange(p.octal)}
              title={p.note}
              className="sf-tabular rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2 py-1 font-mono text-[11px] text-[var(--sf-text-muted)] hover:border-[var(--sf-border-strong)] hover:text-[var(--sf-text)] cursor-pointer"
            >
              {p.label} · {p.note}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
