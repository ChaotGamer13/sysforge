import { useMemo, useState } from 'react';
import { ArrowDownUp, Trash2 } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';

type CodecKind = 'base64' | 'url';
type Direction = 'encode' | 'decode';

function encodeBase64Utf8(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  const b64 = btoa(binary);
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

function decodeBase64Utf8(encoded: string): string {
  let normalized = encoded.trim().replace(/-/g, '+').replace(/_/g, '/');
  while (normalized.length % 4 !== 0) normalized += '=';
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function Base64UrlTool() {
  const [codec, setCodec] = useState<CodecKind>('base64');
  const [direction, setDirection] = useState<Direction>('encode');
  const [urlSafeBase64, setUrlSafeBase64] = useState(false);
  const [input, setInput] = useState('SysForge — Offline Toolbox');

  const result = useMemo<{ value: string; error?: string }>(() => {
    if (!input) return { value: '' };
    try {
      if (codec === 'base64') {
        return {
          value:
            direction === 'encode'
              ? encodeBase64Utf8(input, urlSafeBase64)
              : decodeBase64Utf8(input),
        };
      }
      return {
        value: direction === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input),
      };
    } catch (err) {
      return {
        value: '',
        error: err instanceof Error ? err.message : 'Ungültige Eingabe zum Dekodieren.',
      };
    }
  }, [codec, direction, urlSafeBase64, input]);

  const handleSwap = () => {
    if (result.error) return;
    setInput(result.value);
    setDirection((prev) => (prev === 'encode' ? 'decode' : 'encode'));
  };

  return (
    <div className="space-y-4">
      <div className="sf-card flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-0.5">
            {(
              [
                { id: 'base64', label: 'Base64' },
                { id: 'url', label: 'URL-Encoding' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCodec(item.id)}
                className={`rounded-[5px] px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  codec === item.id
                    ? 'bg-[var(--sf-accent)] text-white'
                    : 'text-[var(--sf-text-muted)] hover:text-[var(--sf-text)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-0.5">
            {(
              [
                { id: 'encode', label: 'Encode' },
                { id: 'decode', label: 'Decode' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDirection(item.id)}
                className={`rounded-[5px] px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  direction === item.id
                    ? 'bg-[var(--sf-surface-2)] text-[var(--sf-text)]'
                    : 'text-[var(--sf-text-muted)] hover:text-[var(--sf-text)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {codec === 'base64' && direction === 'encode' && (
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--sf-text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={urlSafeBase64}
                onChange={(e) => setUrlSafeBase64(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--sf-accent)]"
              />
              <span>URL-safe (RFC 4648)</span>
            </label>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={handleSwap} className="sf-btn" disabled={Boolean(result.error)}>
            <ArrowDownUp className="h-3.5 w-3.5" />
            <span>Tauschen</span>
          </button>
          <button type="button" onClick={() => setInput('')} className="sf-btn" title="Leeren">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="sf-card p-3.5 space-y-2">
          <div className="text-xs font-medium text-[var(--sf-text-muted)]">Eingabe</div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            spellCheck={false}
            className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-3 font-mono text-xs text-[var(--sf-text)] focus:border-[var(--sf-accent)] focus:outline-none"
          />
        </div>

        <div className="sf-card p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--sf-text-muted)]">Ergebnis</span>
            <CopyButton value={result.value} disabled={Boolean(result.error)} />
          </div>
          {result.error ? (
            <div className="rounded-[6px] border border-[var(--sf-danger)]/40 bg-[var(--sf-danger-soft)] p-3 font-mono text-xs text-[var(--sf-danger)]">
              {result.error}
            </div>
          ) : (
            <textarea
              readOnly
              value={result.value}
              rows={10}
              spellCheck={false}
              className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-3 font-mono text-xs text-[var(--sf-text)] focus:outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
