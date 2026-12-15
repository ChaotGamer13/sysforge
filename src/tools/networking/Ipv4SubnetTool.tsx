import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { calculateSubnet } from '../../lib/subnet';

const PRESETS = ['192.168.1.10/24', '10.0.0.1/8', '172.16.40.5/20', '192.168.100.1/30', '10.10.10.1/31'];

export function Ipv4SubnetTool() {
  const [ipInput, setIpInput] = useState('192.168.1.10');
  const [cidr, setCidr] = useState(24);

  const result = useMemo(() => {
    if (ipInput.includes('/')) {
      return calculateSubnet(ipInput);
    }
    return calculateSubnet(ipInput, cidr);
  }, [ipInput, cidr]);

  const applyPreset = (preset: string) => {
    const [ip, prefix] = preset.split('/');
    if (ip) setIpInput(ip);
    if (prefix) setCidr(Number(prefix));
  };

  return (
    <div className="space-y-4">
      <div className="sf-card p-4 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[var(--sf-text-muted)]">
              IPv4-Adresse (optional mit /CIDR)
            </label>
            <input
              type="text"
              value={ipInput}
              onChange={(e) => {
                const val = e.target.value;
                setIpInput(val);
                if (val.includes('/')) {
                  const maybePrefix = Number(val.split('/')[1]);
                  if (Number.isInteger(maybePrefix) && maybePrefix >= 0 && maybePrefix <= 32) {
                    setCidr(maybePrefix);
                  }
                }
              }}
              placeholder="192.168.1.10 oder 192.168.1.10/24"
              className="sf-input sf-tabular w-full font-mono"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[var(--sf-text-muted)]">
              <label htmlFor="cidr-range">Präfixlänge</label>
              <span className="sf-tabular font-mono text-[var(--sf-accent)]">/{cidr}</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="cidr-range"
                type="range"
                min={0}
                max={32}
                value={cidr}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setCidr(next);
                  if (ipInput.includes('/')) {
                    setIpInput(`${ipInput.split('/')[0] ?? ''}/${next}`);
                  }
                }}
                className="flex-1 accent-[var(--sf-accent)]"
              />
              <input
                type="number"
                min={0}
                max={32}
                value={cidr}
                onChange={(e) => {
                  const next = Math.max(0, Math.min(32, Number(e.target.value) || 0));
                  setCidr(next);
                  if (ipInput.includes('/')) {
                    setIpInput(`${ipInput.split('/')[0] ?? ''}/${next}`);
                  }
                }}
                className="sf-input sf-tabular w-16 text-center font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[var(--sf-text-subtle)]">Beispiele:</span>
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyPreset(preset)}
              className="sf-tabular rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--sf-text-muted)] hover:border-[var(--sf-border-strong)] hover:text-[var(--sf-text)] cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {'error' in result ? (
        <div className="rounded-[8px] border border-[var(--sf-danger)]/40 bg-[var(--sf-danger-soft)] p-3.5 text-xs text-[var(--sf-danger)]">
          {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'Netzwerkadresse', value: `${result.networkAddress}/${result.cidr}` },
              { label: 'Broadcast-Adresse', value: result.broadcastAddress },
              { label: 'Subnetzmaske', value: result.subnetMask },
              { label: 'Wildcard-Maske', value: result.wildcardMask },
              { label: 'Host-Bereich', value: `${result.firstHost} – ${result.lastHost}` },
              {
                label: 'Nutzbare Hosts / Gesamt',
                value: `${result.usableHosts.toLocaleString('de-DE')} / ${result.totalAddresses.toLocaleString('de-DE')}`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="sf-card flex items-start justify-between gap-2 p-3.5"
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-[var(--sf-text-subtle)]">{item.label}</div>
                  <div className="sf-tabular mt-1 truncate font-mono text-sm font-semibold text-[var(--sf-text)]">
                    {item.value}
                  </div>
                </div>
                <CopyButton value={item.value} label="" className="px-2 py-1" />
              </div>
            ))}
          </div>

          <div className="sf-card p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--sf-text-muted)]">
                Bereichs-Klassifizierung
              </span>
              <span className="rounded border border-[var(--sf-border)] bg-[var(--sf-surface-2)] px-2 py-0.5 text-xs text-[var(--sf-text)]">
                {result.scope}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 border-t border-[var(--sf-border)] pt-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[var(--sf-text-subtle)]">IP (Binär)</span>
                <code className="sf-tabular font-mono text-[var(--sf-text)]">{result.ipBinary}</code>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[var(--sf-text-subtle)]">Maske (Binär)</span>
                <code className="sf-tabular font-mono text-[var(--sf-text)]">{result.maskBinary}</code>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
