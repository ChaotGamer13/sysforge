import { useMemo, useState } from 'react';
import { CopyButton, ErrorBanner } from '../../components/ui';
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
        <div className="grid grid-cols-1 gap-3 min-[860px]:grid-cols-3">
          <div className="min-[860px]:col-span-2">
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
        <ErrorBanner message={result.error} />
      ) : (
        <div className="space-y-3">
          <div className="sf-result-zone divide-y divide-[var(--sf-border)]">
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
              { label: 'Bereichs-Klassifizierung', value: result.scope },
              { label: 'IP (Binär)', value: result.ipBinary },
              { label: 'Maske (Binär)', value: result.maskBinary },
            ].map((item) => (
              <div
                key={item.label}
                className="group flex items-center justify-between gap-3 px-3 py-1.5 text-xs hover:bg-[var(--sf-surface-2)]/50"
              >
                <span className="text-[var(--sf-text-muted)]">{item.label}</span>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="sf-tabular truncate font-mono font-semibold text-[var(--sf-text)]">
                    {item.value}
                  </span>
                  <span className="opacity-0 transition-opacity group-hover:opacity-100">
                    <CopyButton value={item.value} label="" className="px-1.5 py-0.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
