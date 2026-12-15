import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';

type HashAlgo = 'SHA-1' | 'SHA-256' | 'SHA-512';

const ALGORITHMS: HashAlgo[] = ['SHA-1', 'SHA-256', 'SHA-512'];

async function computeDigestHex(algorithm: HashAlgo, text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest(algorithm, bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function HashGeneratorTool() {
  const [input, setInput] = useState('');
  const [uppercase, setUppercase] = useState(false);
  const [expectedHash, setExpectedHash] = useState('');
  const [hashes, setHashes] = useState<Record<HashAlgo, string>>({
    'SHA-1': '',
    'SHA-256': '',
    'SHA-512': '',
  });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const results = await Promise.all(
        ALGORITHMS.map(async (algo) => [algo, await computeDigestHex(algo, input)] as const),
      );
      if (cancelled) return;
      const next = { 'SHA-1': '', 'SHA-256': '', 'SHA-512': '' };
      for (const [algo, hex] of results) {
        next[algo] = hex;
      }
      setHashes(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [input]);

  const normalizedExpected = expectedHash.trim().toLowerCase();
  const matchedAlgo = normalizedExpected
    ? ALGORITHMS.find((algo) => hashes[algo].toLowerCase() === normalizedExpected) ?? null
    : null;

  const formatHash = (hex: string) => (uppercase ? hex.toUpperCase() : hex);

  return (
    <div className="space-y-4">
      <div className="sf-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-medium text-[var(--sf-text-muted)]">
            Eingabetext (UTF-8 · Berechnung lokal per Web Crypto API)
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-[var(--sf-text-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--sf-accent)]"
            />
            <span>Großbuchstaben (HEX)</span>
          </label>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={5}
          spellCheck={false}
          placeholder="Text eingeben, um SHA-1, SHA-256 und SHA-512 Hashes in Echtzeit zu berechnen…"
          className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-3 font-mono text-xs text-[var(--sf-text)] focus:border-[var(--sf-accent)] focus:outline-none"
        />
      </div>

      {/* Computed Hashes */}
      <div className="space-y-2.5">
        {ALGORITHMS.map((algo) => {
          const val = formatHash(hashes[algo]);
          const isMatch = matchedAlgo === algo;
          return (
            <div
              key={algo}
              className={`sf-card p-3.5 ${
                isMatch ? 'border-[var(--sf-success)] bg-[var(--sf-success-soft)]' : ''
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--sf-accent)]">
                    {algo}
                  </span>
                  {isMatch && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--sf-success)]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Stimmt überein
                    </span>
                  )}
                </div>
                <CopyButton value={val} />
              </div>
              <div className="sf-tabular break-all rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] px-3 py-2 font-mono text-xs text-[var(--sf-text)] select-all">
                {val}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expected Checksum Verification */}
      <div className="sf-card p-4 space-y-2.5">
        <label className="block text-xs font-medium text-[var(--sf-text-muted)]">
          Soll-Hash vergleichen (SHA-1 / SHA-256 / SHA-512)
        </label>
        <input
          type="text"
          value={expectedHash}
          onChange={(e) => setExpectedHash(e.target.value)}
          spellCheck={false}
          placeholder="Erwarteten Hex-Hash hier einfügen…"
          className="sf-input sf-tabular w-full font-mono text-xs"
        />
        {normalizedExpected && (
          <div
            className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-xs font-medium"
            style={{
              backgroundColor: matchedAlgo ? 'var(--sf-success-soft)' : 'var(--sf-danger-soft)',
              color: matchedAlgo ? 'var(--sf-success)' : 'var(--sf-danger)',
            }}
          >
            {matchedAlgo ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Übereinstimmung bestätigt ({matchedAlgo}).</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 shrink-0" />
                <span>Keine Übereinstimmung mit SHA-1, SHA-256 oder SHA-512.</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
