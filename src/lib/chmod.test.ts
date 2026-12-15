import { describe, expect, it } from 'vitest';
import {
  chmodToOctal,
  chmodToSymbolic,
  parseOctalToChmod,
  parseSymbolicToChmod,
} from './chmod';

describe('chmod calculator', () => {
  it('converts 0755 between octal and symbolic', () => {
    const state = parseOctalToChmod('0755');
    expect(state).not.toBeNull();
    if (!state) return;

    expect(chmodToOctal(state)).toBe('0755');
    expect(chmodToSymbolic(state)).toBe('rwxr-xr-x');
  });

  it('supports 3-digit octal shorthand and special bits', () => {
    const sticky = parseOctalToChmod('1777');
    expect(sticky).not.toBeNull();
    if (!sticky) return;
    expect(chmodToSymbolic(sticky)).toBe('rwxrwxrwt');

    const suid = parseOctalToChmod('4755');
    expect(suid).not.toBeNull();
    if (!suid) return;
    expect(chmodToSymbolic(suid)).toBe('rwsr-xr-x');

    const short = parseOctalToChmod('644');
    expect(short).not.toBeNull();
    if (!short) return;
    expect(chmodToOctal(short)).toBe('0644');
    expect(chmodToSymbolic(short)).toBe('rw-r--r--');
  });

  it('parses symbolic strings with or without leading file type char', () => {
    const parsed = parseSymbolicToChmod('-rwxr-xr-x');
    expect(parsed).not.toBeNull();
    if (!parsed) return;
    expect(chmodToOctal(parsed)).toBe('0755');

    const parsedSpecial = parseSymbolicToChmod('rwsr-sr-t');
    expect(parsedSpecial).not.toBeNull();
    if (!parsedSpecial) return;
    expect(chmodToOctal(parsedSpecial)).toBe('7755');
  });

  it('rejects invalid octal and symbolic inputs', () => {
    expect(parseOctalToChmod('0899')).toBeNull();
    expect(parseOctalToChmod('75')).toBeNull();
    expect(parseSymbolicToChmod('invalid')).toBeNull();
  });
});
