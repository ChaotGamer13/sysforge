import { describe, expect, it } from 'vitest';
import { convertStorageValue } from './storageUnits';

describe('convertStorageValue', () => {
  it('converts 1 GiB accurately to Bytes, MiB, and decimal GB', () => {
    const res = convertStorageValue(1, 'GiB');
    expect(res).not.toBeNull();
    if (!res) return;

    expect(res.B).toBe(1073741824);
    expect(res.MiB).toBe(1024);
    expect(res.KiB).toBe(1048576);
    expect(res.GB).toBeCloseTo(1.073741824, 9);
    expect(res.b).toBe(1073741824 * 8);
  });

  it('converts 1 TB (decimal) accurately to GB and TiB', () => {
    const res = convertStorageValue(1, 'TB');
    expect(res).not.toBeNull();
    if (!res) return;

    expect(res.GB).toBe(1000);
    expect(res.MB).toBe(1_000_000);
    expect(res.TiB).toBeCloseTo(1e12 / 1024 ** 4, 9);
  });

  it('returns null for negative or non-finite values', () => {
    expect(convertStorageValue(-5, 'MB')).toBeNull();
    expect(convertStorageValue(Number.NaN, 'MB')).toBeNull();
  });
});
