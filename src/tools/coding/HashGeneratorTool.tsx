import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, Trash2, Upload, XCircle } from 'lucide-react';
import { CopyButton, FileDropZone } from '../../components/ui';
import { bytesToHex } from '../../utils/bytes';

type HashAlgo = 'SHA-1' | 'SHA-256' | 'SHA-512';

const ALGORITHMS: HashAlgo[] = ['SHA-1', 'SHA-256', 'SHA-512'];

async function computeBufferDigestHex(algorithm: HashAlgo, data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest(algorithm, data);
  return bytesToHex(new Uint8Array(digest));
}

export function HashGeneratorTool() {
  const [input, setInput] = useState('');
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number; buffer: ArrayBuffer } | null>(
    null,
  );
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
      const sourceBuffer = fileInfo
        ? fileInfo.buffer
        : new TextEncoder().encode(input).buffer;

      const results = await Promise.all(
        ALGORITHMS.map(async (algo) => [algo, await computeBufferDigestHex(algo, sourceBuffer)] as const),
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
  }, [input, fileInfo]);

  const handleFile = async (file: File) => {
    const buffer = await file.arrayBuffer();
    setFileInfo({ name: file.name, size: file.size, buffer });
  };

  const normalizedExpected = expectedHash.trim().toLowerCase();
  const matchedAlgo = normalizedExpected
    ? ALGORITHMS.find((algo) => hashes[algo].toLowerCase() === normalizedExpected) ?? null
    : null;

  const formatHash = (hex: string) => (uppercase ? hex.toUpperCase() : hex);

  return (
    <div className="space-y-3">
      <FileDropZone onFileDrop={(file) => void handleFile(file)} className="p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[var(--sf-text-muted)]">
            <Upload className="h-3.5 w-3.5" />
            <span>Text eingeben oder Datei per Drag &amp; Drop lokal im RAM hashen</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--sf-text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--sf-accent)]"
              />
              <span>HEX Groß</span>
            </label>
            <label className="sf-btn py-1 text-xs cursor-pointer">
              <span>Datei wählen</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                }}
              />
            </label>
            {(fileInfo || input) && (
              <button
                type="button"
                onClick={() => {
                  setFileInfo(null);
                  setInput('');
                }}
                className="sf-btn py-1 text-xs"
              >
                <Trash2 className="h-3 w-3" />
                <span>Leeren</span>
              </button>
            )}
          </div>
        </div>

        {fileInfo ? (
          <div className="flex items-center justify-between rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--sf-text-muted)]" />
              <span className="font-mono font-medium text-[var(--sf-text)]">{fileInfo.name}</span>
              <span className="sf-tabular text-[var(--sf-text-subtle)]">
                ({fileInfo.size.toLocaleString('de-DE')} Bytes im RAM)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFileInfo(null)}
              className="text-xs text-[var(--sf-text-muted)] hover:text-[var(--sf-text)] cursor-pointer"
            >
              Zurück zu Text
            </button>
          </div>
        ) : (
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            spellCheck={false}
            placeholder="Text eingeben oder beliebige Datei (z. B. ISO, Config, Binary) hierher ziehen…"
            className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-2.5 font-mono text-xs text-[var(--sf-text)] focus:border-[var(--sf-accent)] focus:outline-none"
          />
        )}
      </FileDropZone>

      {/* Computed Hashes */}
      <div className="sf-result-zone divide-y divide-[var(--sf-border)]">
        {ALGORITHMS.map((algo) => {
          const val = formatHash(hashes[algo]);
          const isMatch = matchedAlgo === algo;
          return (
            <div
              key={algo}
              className={`group flex flex-wrap items-center justify-between gap-2 px-3 py-2 ${
                isMatch ? 'bg-[var(--sf-success-soft)]' : 'hover:bg-[var(--sf-surface-2)]/50'
              }`}
            >
              <div className="flex items-center gap-2 w-24 shrink-0">
                <span className="font-mono text-xs font-semibold text-[var(--sf-text-muted)]">
                  {algo}
                </span>
                {isMatch && <CheckCircle2 className="h-3.5 w-3.5 text-[var(--sf-success)]" />}
              </div>
              <div className="sf-tabular min-w-0 flex-1 break-all font-mono text-xs text-[var(--sf-text)] select-all">
                {val}
              </div>
              <CopyButton value={val} label="" className="px-1.5 py-0.5" />
            </div>
          );
        })}
      </div>

      {/* Expected Checksum Verification */}
      <div className="sf-card p-3 space-y-2">
        <label className="block text-xs font-medium text-[var(--sf-text-muted)]">
          Soll-Hash vergleichen (SHA-1 / SHA-256 / SHA-512)
        </label>
        <input
          type="text"
          value={expectedHash}
          onChange={(e) => setExpectedHash(e.target.value)}
          spellCheck={false}
          placeholder="Erwarteten Hex-Hash hier einfügen…"
          className="sf-input sf-tabular w-full py-1.5 font-mono text-xs"
        />
        {normalizedExpected && (
          <div
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: matchedAlgo ? 'var(--sf-success-soft)' : 'var(--sf-danger-soft)',
              color: matchedAlgo ? 'var(--sf-success)' : 'var(--sf-danger)',
            }}
          >
            {matchedAlgo ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Übereinstimmung bestätigt ({matchedAlgo}).</span>
              </>
            ) : (
              <>
                <XCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Keine Übereinstimmung mit SHA-1, SHA-256 oder SHA-512.</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
