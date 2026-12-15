import { useEffect, useMemo, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { CopyButton, ErrorBanner, FileDropZone } from '../../components/ui';
import { computeDerSha256, parseX509Pem } from '../../lib/x509';

const DATE_FMT = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'medium',
  timeStyle: 'medium',
});

export function X509InspectorTool() {
  const [pemInput, setPemInput] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fingerprint, setFingerprint] = useState<string>('');

  const parsed = useMemo(() => {
    if (!pemInput.trim()) return null;
    return parseX509Pem(pemInput);
  }, [pemInput]);

  useEffect(() => {
    let cancelled = false;
    if (!parsed || 'error' in parsed) {
      setFingerprint('');
      return;
    }
    void computeDerSha256(parsed.derBytes).then((fp) => {
      if (!cancelled) setFingerprint(fp);
    });
    return () => {
      cancelled = true;
    };
  }, [parsed]);

  const handleFile = async (file: File) => {
    const text = await file.text();
    setFileName(file.name);
    setPemInput(text);
  };

  return (
    <div className="space-y-3">
      <FileDropZone onFileDrop={(file) => void handleFile(file)} className="p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[var(--sf-text-muted)]">
            <Upload className="h-3.5 w-3.5" />
            <span>
              PEM / CRT einfügen oder Datei hierher ziehen
              {fileName ? ` · Geladen: ${fileName}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <label className="sf-btn py-1 text-xs cursor-pointer">
              <span>Datei wählen</span>
              <input
                type="file"
                accept=".pem,.crt,.cer,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setPemInput('');
                setFileName(null);
              }}
              className="sf-btn py-1 text-xs"
            >
              <Trash2 className="h-3 w-3" />
              <span>Leeren</span>
            </button>
          </div>
        </div>

        <textarea
          value={pemInput}
          onChange={(e) => {
            setPemInput(e.target.value);
            setFileName(null);
          }}
          rows={6}
          spellCheck={false}
          placeholder="-----BEGIN CERTIFICATE-----&#10;MII...&#10;-----END CERTIFICATE-----"
          className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-2.5 font-mono text-xs text-[var(--sf-text)] focus:border-[var(--sf-accent)] focus:outline-none"
        />
      </FileDropZone>

      {parsed && 'error' in parsed && <ErrorBanner message={parsed.error} />}

      {parsed && !('error' in parsed) && (
        <div className="sf-result-zone divide-y divide-[var(--sf-border)]">
          <div className="flex items-center justify-between bg-[var(--sf-surface-2)] px-3 py-1.5 text-xs">
            <span className="font-semibold text-[var(--sf-text)]">
              X.509 v{parsed.info.version} Zertifikat ({parsed.info.derByteLength} Bytes DER)
            </span>
            <span
              className="rounded px-2 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: parsed.info.isValidNow
                  ? 'var(--sf-success-soft)'
                  : 'var(--sf-danger-soft)',
                color: parsed.info.isValidNow ? 'var(--sf-success)' : 'var(--sf-danger)',
              }}
            >
              {parsed.info.isValidNow ? 'Aktuell gültig' : 'Abgelaufen / Noch nicht gültig'}
            </span>
          </div>

          {[
            { label: 'Subject', value: parsed.info.subject || '—' },
            { label: 'Issuer', value: parsed.info.issuer || '—' },
            { label: 'Gültig ab', value: DATE_FMT.format(parsed.info.notBefore) },
            { label: 'Gültig bis', value: DATE_FMT.format(parsed.info.notAfter) },
            { label: 'Signatur-Algorithmus', value: parsed.info.signatureAlgorithm },
            { label: 'Public-Key-Algorithmus', value: parsed.info.publicKeyAlgorithm },
            { label: 'Seriennummer', value: parsed.info.serialNumber },
            { label: 'SHA-256 Fingerprint', value: fingerprint || 'Berechne…' },
          ].map((row) => (
            <div
              key={row.label}
              className="group flex items-center justify-between gap-3 px-3 py-1.5 text-xs hover:bg-[var(--sf-surface-2)]/50"
            >
              <span className="shrink-0 text-[var(--sf-text-muted)]">{row.label}</span>
              <div className="flex min-w-0 items-center gap-2">
                <span className="sf-tabular truncate font-mono font-medium text-[var(--sf-text)]">
                  {row.value}
                </span>
                <span className="opacity-0 transition-opacity group-hover:opacity-100">
                  <CopyButton value={row.value} label="" className="px-1.5 py-0.5" />
                </span>
              </div>
            </div>
          ))}

          <div className="px-3 py-2 text-xs">
            <div className="mb-1 text-[var(--sf-text-muted)]">
              Subject Alternative Names (SANs · {parsed.info.sans.length})
            </div>
            {parsed.info.sans.length === 0 ? (
              <span className="text-[var(--sf-text-subtle)]">Keine SANs enthalten</span>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {parsed.info.sans.map((san) => (
                  <span
                    key={san}
                    className="rounded border border-[var(--sf-border)] bg-[var(--sf-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--sf-text)]"
                  >
                    {san}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
