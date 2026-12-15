import { bytesToHex } from '../utils/bytes';

export interface X509CertificateInfo {
  version: number;
  serialNumber: string;
  signatureAlgorithm: string;
  publicKeyAlgorithm: string;
  issuer: string;
  subject: string;
  notBefore: Date;
  notAfter: Date;
  isValidNow: boolean;
  sans: string[];
  derByteLength: number;
}

interface Asn1Node {
  tag: number;
  constructed: boolean;
  headerLength: number;
  length: number;
  valueStart: number;
  valueEnd: number;
  children: Asn1Node[];
}

const OID_NAMES: Record<string, string> = {
  '2.5.4.3': 'CN',
  '2.5.4.6': 'C',
  '2.5.4.7': 'L',
  '2.5.4.8': 'ST',
  '2.5.4.10': 'O',
  '2.5.4.11': 'OU',
  '1.2.840.113549.1.9.1': 'E',
  '1.2.840.113549.1.1.1': 'RSA',
  '1.2.840.113549.1.1.5': 'SHA1withRSA',
  '1.2.840.113549.1.1.11': 'SHA256withRSA',
  '1.2.840.113549.1.1.12': 'SHA384withRSA',
  '1.2.840.113549.1.1.13': 'SHA512withRSA',
  '1.2.840.10045.2.1': 'EC (Elliptic Curve)',
  '1.2.840.10045.4.3.2': 'ECDSAwithSHA256',
  '1.2.840.10045.4.3.3': 'ECDSAwithSHA384',
  '1.2.840.10045.4.3.4': 'ECDSAwithSHA512',
  '1.3.101.112': 'Ed25519',
  '2.5.29.17': 'SubjectAltName',
};

function readAsn1(bytes: Uint8Array, offset: number, limit: number): Asn1Node {
  if (offset >= limit) throw new Error('Unerwartetes Ende der ASN.1-Daten.');
  const tag = bytes[offset] ?? 0;
  const constructed = (tag & 0x20) !== 0;
  let pos = offset + 1;
  if (pos >= limit) throw new Error('Ungültige ASN.1-Längenangabe.');

  const firstLen = bytes[pos++] ?? 0;
  let length = 0;
  if ((firstLen & 0x80) === 0) {
    length = firstLen;
  } else {
    const numOctets = firstLen & 0x7f;
    if (numOctets === 0 || numOctets > 4 || pos + numOctets > limit) {
      throw new Error('Ungültige ASN.1-Längenkodierung.');
    }
    for (let i = 0; i < numOctets; i++) {
      length = (length << 8) | (bytes[pos++] ?? 0);
    }
  }

  const valueStart = pos;
  const valueEnd = valueStart + length;
  if (valueEnd > limit) {
    throw new Error('ASN.1-Element überschreitet Zertifikatsgrenze.');
  }

  const children: Asn1Node[] = [];
  if (constructed) {
    let childOffset = valueStart;
    while (childOffset < valueEnd) {
      const child = readAsn1(bytes, childOffset, valueEnd);
      children.push(child);
      childOffset = child.valueEnd;
    }
  }

  return {
    tag,
    constructed,
    headerLength: valueStart - offset,
    length,
    valueStart,
    valueEnd,
    children,
  };
}

function decodeOid(bytes: Uint8Array, start: number, end: number): string {
  if (start >= end) return '';
  const first = bytes[start] ?? 0;
  const parts = [Math.floor(first / 40), first % 40];
  let value = 0;
  for (let i = start + 1; i < end; i++) {
    const b = bytes[i] ?? 0;
    value = (value << 7) | (b & 0x7f);
    if ((b & 0x80) === 0) {
      parts.push(value);
      value = 0;
    }
  }
  return parts.join('.');
}

function decodeString(bytes: Uint8Array, start: number, end: number): string {
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(start, end));
}

function toHex(bytes: Uint8Array, start: number, end: number, sep = ':'): string {
  return bytesToHex(bytes.subarray(start, end), sep, true);
}

function parseAsn1Time(bytes: Uint8Array, node: Asn1Node): Date {
  const raw = decodeString(bytes, node.valueStart, node.valueEnd);
  if (node.tag === 0x17) {
    // UTCTime: YYMMDDHHMMSSZ
    const m = /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/.exec(raw);
    if (!m) throw new Error(`Ungültiges UTCTime-Format: ${raw}`);
    const yy = Number(m[1]);
    const year = yy >= 50 ? 1900 + yy : 2000 + yy;
    return new Date(
      Date.UTC(year, Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6])),
    );
  }
  if (node.tag === 0x18) {
    // GeneralizedTime: YYYYMMDDHHMMSSZ
    const m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/.exec(raw);
    if (!m) throw new Error(`Ungültiges GeneralizedTime-Format: ${raw}`);
    return new Date(
      Date.UTC(
        Number(m[1]),
        Number(m[2]) - 1,
        Number(m[3]),
        Number(m[4]),
        Number(m[5]),
        Number(m[6]),
      ),
    );
  }
  throw new Error('Unbekanntes ASN.1-Zeitformat.');
}

function parseDistinguishedName(bytes: Uint8Array, nameNode: Asn1Node): string {
  const parts: string[] = [];
  for (const rdnSet of nameNode.children) {
    for (const attrSeq of rdnSet.children) {
      const oidNode = attrSeq.children[0];
      const valNode = attrSeq.children[1];
      if (!oidNode || !valNode) continue;
      const oid = decodeOid(bytes, oidNode.valueStart, oidNode.valueEnd);
      const label = OID_NAMES[oid] ?? oid;
      const value = decodeString(bytes, valNode.valueStart, valNode.valueEnd);
      parts.push(`${label}=${value}`);
    }
  }
  return parts.join(', ');
}

function parseSanExtension(bytes: Uint8Array, extValueOctet: Asn1Node): string[] {
  const seq = readAsn1(bytes, extValueOctet.valueStart, extValueOctet.valueEnd);
  const sans: string[] = [];
  for (const entry of seq.children) {
    if (entry.tag === 0x82) {
      sans.push(`DNS:${decodeString(bytes, entry.valueStart, entry.valueEnd)}`);
    } else if (entry.tag === 0x81) {
      sans.push(`Email:${decodeString(bytes, entry.valueStart, entry.valueEnd)}`);
    } else if (entry.tag === 0x86) {
      sans.push(`URI:${decodeString(bytes, entry.valueStart, entry.valueEnd)}`);
    } else if (entry.tag === 0x87) {
      const len = entry.valueEnd - entry.valueStart;
      if (len === 4) {
        const ip = Array.from(bytes.subarray(entry.valueStart, entry.valueEnd)).join('.');
        sans.push(`IP:${ip}`);
      } else {
        sans.push(`IP:${toHex(bytes, entry.valueStart, entry.valueEnd)}`);
      }
    }
  }
  return sans;
}

export function pemToDerBytes(pemInput: string): Uint8Array {
  const match = /-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/.exec(pemInput);
  const base64Body = (match ? match[1] ?? '' : pemInput).replace(/\s+/g, '');
  if (!base64Body) {
    throw new Error('Kein PEM-Zertifikat oder Base64-Inhalt gefunden.');
  }
  const binary = atob(base64Body);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

export function parseX509Pem(
  pemInput: string,
  nowMs: number = Date.now(),
): { info: X509CertificateInfo; derBytes: Uint8Array } | { error: string } {
  try {
    const derBytes = pemToDerBytes(pemInput);
    const root = readAsn1(derBytes, 0, derBytes.length);
    const tbs = root.children[0];
    if (!tbs || tbs.children.length < 6) {
      return { error: 'Ungültige X.509-TBSCertificate-Struktur.' };
    }

    let idx = 0;
    let version = 1;
    const maybeVersion = tbs.children[0];
    if (maybeVersion && maybeVersion.tag === 0xa0 && maybeVersion.children[0]) {
      const vNode = maybeVersion.children[0];
      const vByte = derBytes[vNode.valueStart] ?? 0;
      version = vByte + 1;
      idx = 1;
    }

    const serialNode = tbs.children[idx++];
    const sigAlgNode = tbs.children[idx++];
    const issuerNode = tbs.children[idx++];
    const validityNode = tbs.children[idx++];
    const subjectNode = tbs.children[idx++];
    const spkiNode = tbs.children[idx++];

    if (!serialNode || !sigAlgNode || !issuerNode || !validityNode || !subjectNode || !spkiNode) {
      return { error: 'Zertifikatsfelder sind unvollständig.' };
    }

    const serialNumber = toHex(derBytes, serialNode.valueStart, serialNode.valueEnd);
    const sigOidNode = sigAlgNode.children[0];
    const sigOid = sigOidNode ? decodeOid(derBytes, sigOidNode.valueStart, sigOidNode.valueEnd) : '';
    const signatureAlgorithm = OID_NAMES[sigOid] ?? sigOid;

    const spkiAlgOidNode = spkiNode.children[0]?.children[0];
    const spkiOid = spkiAlgOidNode
      ? decodeOid(derBytes, spkiAlgOidNode.valueStart, spkiAlgOidNode.valueEnd)
      : '';
    const publicKeyAlgorithm = OID_NAMES[spkiOid] ?? spkiOid;

    const issuer = parseDistinguishedName(derBytes, issuerNode);
    const subject = parseDistinguishedName(derBytes, subjectNode);

    const notBeforeNode = validityNode.children[0];
    const notAfterNode = validityNode.children[1];
    if (!notBeforeNode || !notAfterNode) {
      return { error: 'Gültigkeitszeitraum (Validity) fehlt.' };
    }
    const notBefore = parseAsn1Time(derBytes, notBeforeNode);
    const notAfter = parseAsn1Time(derBytes, notAfterNode);
    const isValidNow = nowMs >= notBefore.getTime() && nowMs <= notAfter.getTime();

    const sans: string[] = [];
    for (let i = idx; i < tbs.children.length; i++) {
      const extWrapper = tbs.children[i];
      if (extWrapper && extWrapper.tag === 0xa3 && extWrapper.children[0]) {
        const extSeq = extWrapper.children[0];
        for (const ext of extSeq.children) {
          const extOidNode = ext.children[0];
          if (!extOidNode) continue;
          const extOid = decodeOid(derBytes, extOidNode.valueStart, extOidNode.valueEnd);
          if (extOid === '2.5.29.17') {
            const octNode = ext.children[ext.children.length - 1];
            if (octNode && octNode.tag === 0x04) {
              sans.push(...parseSanExtension(derBytes, octNode));
            }
          }
        }
      }
    }

    return {
      derBytes,
      info: {
        version,
        serialNumber,
        signatureAlgorithm,
        publicKeyAlgorithm,
        issuer,
        subject,
        notBefore,
        notAfter,
        isValidNow,
        sans,
        derByteLength: derBytes.length,
      },
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Fehler beim Parsen des PEM-Zertifikats.',
    };
  }
}

export async function computeDerSha256(derBytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(derBytes.byteLength);
  copy.set(derBytes);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  return bytesToHex(new Uint8Array(digest), ':', true);
}
