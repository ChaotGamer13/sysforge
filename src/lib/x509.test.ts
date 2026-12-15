import { describe, expect, it } from 'vitest';
import { parseX509Pem } from './x509';

// Minimal valid DER-encoded X.509 v3 certificate constructed for unit testing
function derLen(len: number): number[] {
  if (len < 0x80) return [len];
  if (len <= 0xff) return [0x81, len];
  return [0x82, (len >> 8) & 0xff, len & 0xff];
}

function derTlv(tag: number, content: number[]): number[] {
  return [tag, ...derLen(content.length), ...content];
}

function buildTestCertPem(): string {
  // OID 2.5.4.3 (CN) = 55 04 03
  const cnOid = derTlv(0x06, [0x55, 0x04, 0x03]);
  const cnVal = derTlv(0x0c, Array.from(Buffer.from('sysforge.local', 'utf-8')));
  const rdn = derTlv(0x31, derTlv(0x30, [...cnOid, ...cnVal]));
  const name = derTlv(0x30, rdn);

  // Version [0] EXPLICIT INTEGER 2 (v3)
  const version = derTlv(0xa0, derTlv(0x02, [0x02]));
  const serial = derTlv(0x02, [0x01, 0x2a]);
  // sha256WithRSAEncryption: 1.2.840.113549.1.1.11
  const sigAlg = derTlv(0x30, derTlv(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b]));
  const notBefore = derTlv(0x17, Array.from(Buffer.from('250101000000Z', 'ascii')));
  const notAfter = derTlv(0x17, Array.from(Buffer.from('300101000000Z', 'ascii')));
  const validity = derTlv(0x30, [...notBefore, ...notAfter]);
  const spki = derTlv(0x30, [
    ...derTlv(0x30, derTlv(0x06, [0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01])),
    ...derTlv(0x03, [0x00]),
  ]);

  // SAN extension 2.5.29.17 -> 55 1d 11
  const sanOid = derTlv(0x06, [0x55, 0x1d, 0x11]);
  const sanDns = derTlv(0x82, Array.from(Buffer.from('api.sysforge.local', 'ascii')));
  const sanSeq = derTlv(0x30, sanDns);
  const sanExt = derTlv(0x30, [...sanOid, ...derTlv(0x04, sanSeq)]);
  const exts = derTlv(0xa3, derTlv(0x30, sanExt));

  const tbs = derTlv(0x30, [...version, ...serial, ...sigAlg, ...name, ...validity, ...name, ...spki, ...exts]);
  const cert = derTlv(0x30, [...tbs, ...sigAlg, ...derTlv(0x03, [0x00])]);
  const b64 = Buffer.from(cert).toString('base64');
  return `-----BEGIN CERTIFICATE-----\n${b64}\n-----END CERTIFICATE-----`;
}

describe('parseX509Pem', () => {
  it('parses X.509 v3 subject, issuer, validity, algorithms, and SANs', () => {
    const pem = buildTestCertPem();
    const res = parseX509Pem(pem, Date.UTC(2026, 5, 1));
    expect('error' in res).toBe(false);
    if ('error' in res) return;

    expect(res.info.version).toBe(3);
    expect(res.info.serialNumber).toBe('01:2A');
    expect(res.info.subject).toBe('CN=sysforge.local');
    expect(res.info.issuer).toBe('CN=sysforge.local');
    expect(res.info.signatureAlgorithm).toBe('SHA256withRSA');
    expect(res.info.publicKeyAlgorithm).toBe('RSA');
    expect(res.info.isValidNow).toBe(true);
    expect(res.info.sans).toEqual(['DNS:api.sysforge.local']);
  });

  it('returns an error for invalid PEM input', () => {
    const res = parseX509Pem('not-a-cert');
    expect('error' in res).toBe(true);
  });
});
