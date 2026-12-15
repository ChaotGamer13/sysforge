import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { CopyButton, ErrorBanner, ToolSection } from '../../components/ui';
import { decodeJwt } from '../../lib/jwt';

const SAMPLE_JWT =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbkBzeXNmb3JnZS5sb2NhbCIsInJvbGUiOiJzeXNhZG1pbiIsImlhdCI6MTc2NTgwMDAwMCwiZXhwIjoxODk5OTk5OTk5fQ.signature_placeholder';

const LOCAL_DATE_FORMAT = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'medium',
  timeStyle: 'medium',
});

export function JwtDecoderTool() {
  const [token, setToken] = useState(SAMPLE_JWT);

  const result = useMemo(() => decodeJwt(token), [token]);

  const statusBadge = useMemo(() => {
    if (!result.validFormat) return null;
    switch (result.validityStatus) {
      case 'valid':
        return { label: 'Gültig', tone: 'success' as const };
      case 'expired':
        return { label: 'Abgelaufen', tone: 'danger' as const };
      case 'not_yet_valid':
        return { label: 'Noch nicht gültig', tone: 'warning' as const };
      case 'no_expiry':
        return { label: 'Kein Ablaufdatum (exp)', tone: 'neutral' as const };
    }
  }, [result]);

  return (
    <div className="space-y-3">
      <div className="sf-input-zone p-3 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-[var(--sf-text-muted)]">
            JWT-Token (nur Base64URL-Dekodierung im RAM · keine Signaturprüfung gegen Server)
          </label>
          <button type="button" onClick={() => setToken('')} className="sf-btn py-1 text-xs">
            <Trash2 className="h-3 w-3" />
            <span>Leeren</span>
          </button>
        </div>
        <textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          className="w-full resize-y rounded-[6px] border border-[var(--sf-border)] bg-[var(--sf-bg)] p-2.5 font-mono text-xs text-[var(--sf-text)] focus:border-[var(--sf-accent)] focus:outline-none"
        />
      </div>

      {!result.validFormat ? (
        <ErrorBanner message={result.error} />
      ) : (
        <div className="space-y-3">
          {/* Metadata Strip */}
          <div className="sf-result-zone flex flex-wrap items-center justify-between gap-3 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                <span className="text-[var(--sf-text-subtle)]">Alg: </span>
                <code className="font-mono font-semibold text-[var(--sf-text)]">
                  {result.algorithm}
                </code>
              </span>
              <span>
                <span className="text-[var(--sf-text-subtle)]">Typ: </span>
                <code className="font-mono text-[var(--sf-text)]">{result.tokenType}</code>
              </span>
              <span>
                <span className="text-[var(--sf-text-subtle)]">Signatur: </span>
                <span className="text-[var(--sf-text)]">
                  {result.signaturePresent ? 'vorhanden' : 'leer'}
                </span>
              </span>
            </div>

            {statusBadge && (
              <span
                className="rounded px-2 py-0.5 text-[11px] font-medium"
                style={
                  statusBadge.tone === 'neutral'
                    ? {
                        backgroundColor: 'var(--sf-surface-2)',
                        color: 'var(--sf-text-muted)',
                      }
                    : {
                        backgroundColor: `var(--sf-${statusBadge.tone}-soft)`,
                        color: `var(--sf-${statusBadge.tone})`,
                      }
                }
              >
                {statusBadge.label}
              </span>
            )}
          </div>

          {/* Timestamp Claims */}
          {result.timestamps.length > 0 && (
            <div className="sf-result-zone divide-y divide-[var(--sf-border)]">
              <div className="bg-[var(--sf-surface-2)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--sf-text-subtle)]">
                Zeitstempel
              </div>
              {result.timestamps.map((ts) => (
                <div
                  key={ts.claim}
                  className="sf-tabular flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-xs"
                >
                  <span className="text-[var(--sf-text-muted)]">{ts.label}</span>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="font-semibold text-[var(--sf-text)]">
                      {LOCAL_DATE_FORMAT.format(new Date(ts.epochSeconds * 1000))}
                    </span>
                    <span className="hidden text-[11px] text-[var(--sf-text-subtle)] sm:inline">
                      {ts.isoUtc}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Header & Payload JSON */}
          <div className="grid grid-cols-1 gap-3 min-[860px]:grid-cols-2">
            <ToolSection
              title="Header"
              right={
                <CopyButton
                  value={JSON.stringify(result.header, null, 2)}
                  label=""
                  className="px-1.5 py-0.5"
                />
              }
            >
              <pre className="m-0 overflow-auto p-3 font-mono text-xs text-[var(--sf-text)]">
                {JSON.stringify(result.header, null, 2)}
              </pre>
            </ToolSection>

            <ToolSection
              title="Payload"
              right={
                <CopyButton
                  value={JSON.stringify(result.payload, null, 2)}
                  label=""
                  className="px-1.5 py-0.5"
                />
              }
            >
              <pre className="m-0 overflow-auto p-3 font-mono text-xs text-[var(--sf-text)]">
                {JSON.stringify(result.payload, null, 2)}
              </pre>
            </ToolSection>
          </div>
        </div>
      )}
    </div>
  );
}
