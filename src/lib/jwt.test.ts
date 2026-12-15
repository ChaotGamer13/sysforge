import { describe, expect, it } from 'vitest';
import { decodeJwt } from './jwt';

function toBase64Url(obj: object): string {
  const json = JSON.stringify(obj);
  return Buffer.from(json, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

describe('decodeJwt', () => {
  it('decodes header, payload, algorithm, and valid status', () => {
    const nowSec = 1_700_000_000;
    const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
    const payload = toBase64Url({ sub: 'admin', iat: nowSec - 60, exp: nowSec + 3600 });
    const res = decodeJwt(`${header}.${payload}.sig`, nowSec * 1000);

    expect(res.validFormat).toBe(true);
    if (!res.validFormat) return;
    expect(res.algorithm).toBe('HS256');
    expect(res.validityStatus).toBe('valid');
    expect(res.timestamps).toHaveLength(2);
    expect(res.payload.sub).toBe('admin');
  });

  it('detects expired and not-yet-valid tokens', () => {
    const nowSec = 1_700_000_000;
    const header = toBase64Url({ alg: 'RS256' });
    const expiredPayload = toBase64Url({ exp: nowSec - 10 });
    const resExpired = decodeJwt(`${header}.${expiredPayload}.sig`, nowSec * 1000);
    expect(resExpired.validFormat).toBe(true);
    if (resExpired.validFormat) {
      expect(resExpired.validityStatus).toBe('expired');
    }

    const futurePayload = toBase64Url({ nbf: nowSec + 120, exp: nowSec + 3600 });
    const resFuture = decodeJwt(`${header}.${futurePayload}.sig`, nowSec * 1000);
    expect(resFuture.validFormat).toBe(true);
    if (resFuture.validFormat) {
      expect(resFuture.validityStatus).toBe('not_yet_valid');
    }
  });

  it('rejects malformed JWT strings', () => {
    expect(decodeJwt('abc.def').validFormat).toBe(false);
    expect(decodeJwt('!!!.@@@.sig').validFormat).toBe(false);
  });
});
