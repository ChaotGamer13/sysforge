import { describe, expect, it } from 'vitest';
import { calculateTransferTime, formatDuration } from './bandwidth';

describe('bandwidth calculator', () => {
  it('calculates exact transfer time for 1 GB at 1 Gbps with 0% overhead', () => {
    const res = calculateTransferTime(1, 'GB', 1, 'Gbps', 0);
    expect(res).not.toBeNull();
    if (!res) return;

    expect(res.seconds).toBeCloseTo(8, 6);
    expect(res.effectiveMegabytesPerSecond).toBeCloseTo(125, 6);
  });

  it('accounts for protocol overhead correctly', () => {
    const res = calculateTransferTime(100, 'MB', 100, 'Mbps', 20);
    expect(res).not.toBeNull();
    if (!res) return;

    // 100 MB = 800 Mbit; 100 Mbps * 0.8 = 80 Mbps -> 10 seconds
    expect(res.seconds).toBeCloseTo(10, 6);
  });

  it('formats multi-unit durations cleanly', () => {
    expect(formatDuration(3665)).toBe('1 h 1 min 5 s');
    expect(formatDuration(90061)).toBe('1 d 1 h 1 min 1 s');
  });
});
