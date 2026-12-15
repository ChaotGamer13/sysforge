import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';
import {
  buildCharset,
  calculateEntropyBits,
  classifyEntropy,
  generateSecureHexToken,
  generateSecurePassword,
  type PasswordOptions,
} from '../../lib/password';

type GeneratorMode = 'password' | 'hex-token';

export function PasswordGeneratorTool() {
  const [mode, setMode] = useState<GeneratorMode>('password');
  const [options, setOptions] = useState<PasswordOptions>({
    length: 24,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });
  const [tokenBytes, setTokenBytes] = useState(32);
  const [output, setOutput] = useState('');

  const regenerate = useCallback(() => {
    if (mode === 'password') {
      setOutput(generateSecurePassword(options));
    } else {
      setOutput(generateSecureHexToken(tokenBytes));
    }
  }, [mode, options, tokenBytes]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const poolSize = mode === 'password' ? buildCharset(options).length : 16;
  const entropyBits =
    mode === 'password'
      ? calculateEntropyBits(options.length, poolSize)
      : tokenBytes * 8;
  const strength = classifyEntropy(entropyBits);

  return (
    <div className="space-y-4">
      {/* Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-surface)] p-1">
          {(
            [
              { id: 'password', label: 'Passwort' },
              { id: 'hex-token', label: 'Hex-Token / API-Key' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-[5px] px-3 py-1 text-xs font-medium cursor-pointer ${
                mode === item.id
                  ? 'bg-[var(--sf-accent)] text-white'
                  : 'text-[var(--sf-text-muted)] hover:text-[var(--sf-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] text-[var(--sf-text-subtle)]">
          Quelle: Web Crypto API (<code className="font-mono">crypto.getRandomValues</code>) · Kein Speicher-Log
        </span>
      </div>

      {/* Generated Output */}
      <div className="sf-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="sf-tabular min-w-0 flex-1 overflow-x-auto rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] px-3.5 py-3 font-mono text-base font-semibold text-[var(--sf-text)] select-all">
            {output || 'Mindestens einen Zeichensatz wählen'}
          </div>
          <button type="button" onClick={regenerate} className="sf-btn sf-btn-primary py-2.5">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Neu generieren</span>
          </button>
          <CopyButton value={output} className="py-2.5" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[var(--sf-text-muted)]">Entropie:</span>
            <span className="sf-tabular font-mono font-semibold text-[var(--sf-text)]">
              {entropyBits.toFixed(1)} Bit
            </span>
            <span
              className="rounded px-2 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: `var(--sf-${strength.tone}-soft)`,
                color: `var(--sf-${strength.tone})`,
              }}
            >
              {strength.label}
            </span>
          </div>
          <span className="sf-tabular text-[11px] text-[var(--sf-text-subtle)]">
            {mode === 'password'
              ? `Zeichenpool: ${poolSize} Zeichen`
              : `${tokenBytes} Bytes (${tokenBytes * 2} Hex-Zeichen)`}
          </span>
        </div>
      </div>

      {/* Options */}
      <div className="sf-card p-4 space-y-4">
        {mode === 'password' ? (
          <>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="pw-length" className="font-medium text-[var(--sf-text-muted)]">
                  Länge
                </label>
                <span className="sf-tabular font-mono font-semibold text-[var(--sf-accent)]">
                  {options.length} Zeichen
                </span>
              </div>
              <input
                id="pw-length"
                type="range"
                min={8}
                max={128}
                value={options.length}
                onChange={(e) =>
                  setOptions((prev) => ({ ...prev, length: Number(e.target.value) }))
                }
                className="w-full accent-[var(--sf-accent)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(
                [
                  { key: 'uppercase', label: 'Großbuchstaben (A–Z)' },
                  { key: 'lowercase', label: 'Kleinbuchstaben (a–z)' },
                  { key: 'numbers', label: 'Ziffern (0–9)' },
                  { key: 'symbols', label: 'Sonderzeichen (!@#$…)' },
                  { key: 'excludeAmbiguous', label: 'Verwechselbare ausschließen (0, O, 1, l, I)' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2 rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] px-3 py-2 text-xs text-[var(--sf-text)] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={options[item.key]}
                    onChange={() =>
                      setOptions((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className="h-3.5 w-3.5 accent-[var(--sf-accent)]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </>
        ) : (
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="token-bytes" className="font-medium text-[var(--sf-text-muted)]">
                Token-Größe (Bytes)
              </label>
              <span className="sf-tabular font-mono font-semibold text-[var(--sf-accent)]">
                {tokenBytes} Bytes ({tokenBytes * 8} Bit)
              </span>
            </div>
            <input
              id="token-bytes"
              type="range"
              min={8}
              max={64}
              step={4}
              value={tokenBytes}
              onChange={(e) => setTokenBytes(Number(e.target.value))}
              className="w-full accent-[var(--sf-accent)]"
            />
          </div>
        )}
      </div>
    </div>
  );
}
