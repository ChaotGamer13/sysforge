export type JwtValidityStatus = 'valid' | 'expired' | 'not_yet_valid' | 'no_expiry';

export interface JwtClaimTimestamp {
  claim: 'iat' | 'nbf' | 'exp';
  label: string;
  epochSeconds: number;
  isoUtc: string;
}

export interface JwtDecodeResult {
  validFormat: true;
  algorithm: string;
  tokenType: string;
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signaturePresent: boolean;
  signatureBase64Url: string;
  validityStatus: JwtValidityStatus;
  timestamps: JwtClaimTimestamp[];
}

export function decodeBase64UrlToUtf8(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLen);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function decodeJwt(
  token: string,
  nowMs: number = Date.now(),
): JwtDecodeResult | { validFormat: false; error: string } {
  const trimmed = token.trim();
  if (!trimmed) {
    return { validFormat: false, error: 'Bitte einen JWT-String eingeben.' };
  }

  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    return {
      validFormat: false,
      error: `Ungültiges JWT-Format: Erwartet 3 Segmente (Header.Payload.Signature), erhalten ${parts.length}.`,
    };
  }

  const [rawHeader, rawPayload, rawSignature] = parts as [string, string, string];
  if (!rawHeader || !rawPayload) {
    return { validFormat: false, error: 'Header oder Payload dürfen nicht leer sein.' };
  }

  let header: unknown;
  let payload: unknown;

  try {
    header = JSON.parse(decodeBase64UrlToUtf8(rawHeader));
  } catch {
    return { validFormat: false, error: 'Header ist kein gültiges Base64URL-JSON.' };
  }

  try {
    payload = JSON.parse(decodeBase64UrlToUtf8(rawPayload));
  } catch {
    return { validFormat: false, error: 'Payload ist kein gültiges Base64URL-JSON.' };
  }

  if (!header || typeof header !== 'object' || Array.isArray(header)) {
    return { validFormat: false, error: 'JWT-Header muss ein JSON-Objekt sein.' };
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { validFormat: false, error: 'JWT-Payload muss ein JSON-Objekt sein.' };
  }

  const headerObj = header as Record<string, unknown>;
  const payloadObj = payload as Record<string, unknown>;

  const algorithm = typeof headerObj.alg === 'string' ? headerObj.alg : 'unbekannt';
  const tokenType = typeof headerObj.typ === 'string' ? headerObj.typ : 'JWT';

  const nowSec = Math.floor(nowMs / 1000);
  const exp = typeof payloadObj.exp === 'number' ? payloadObj.exp : null;
  const nbf = typeof payloadObj.nbf === 'number' ? payloadObj.nbf : null;
  const iat = typeof payloadObj.iat === 'number' ? payloadObj.iat : null;

  let validityStatus: JwtValidityStatus = 'no_expiry';
  if (nbf !== null && nowSec < nbf) {
    validityStatus = 'not_yet_valid';
  } else if (exp !== null) {
    validityStatus = nowSec >= exp ? 'expired' : 'valid';
  }

  const timestamps: JwtClaimTimestamp[] = [];
  const pushTs = (claim: 'iat' | 'nbf' | 'exp', label: string, val: number | null) => {
    if (val === null || !Number.isFinite(val)) return;
    const d = new Date(val * 1000);
    if (Number.isNaN(d.getTime())) return;
    timestamps.push({
      claim,
      label,
      epochSeconds: val,
      isoUtc: d.toISOString(),
    });
  };

  pushTs('iat', 'Ausgestellt (iat)', iat);
  pushTs('nbf', 'Gültig ab (nbf)', nbf);
  pushTs('exp', 'Läuft ab (exp)', exp);

  return {
    validFormat: true,
    algorithm,
    tokenType,
    header: headerObj,
    payload: payloadObj,
    signaturePresent: rawSignature.length > 0,
    signatureBase64Url: rawSignature,
    validityStatus,
    timestamps,
  };
}
