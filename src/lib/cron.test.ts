import { describe, expect, it } from 'vitest';
import { parseCronExpression } from './cron';

describe('parseCronExpression', () => {
  const fixedNow = new Date(2026, 0, 1, 10, 0, 0); // 2026-01-01 10:00:00 local

  it('computes next runs for */15 * * * *', () => {
    const res = parseCronExpression('*/15 * * * *', 4, fixedNow);
    expect(res.valid).toBe(true);
    expect(res.nextRuns).toHaveLength(4);
    expect(res.nextRuns[0]?.getMinutes()).toBe(15);
    expect(res.nextRuns[1]?.getMinutes()).toBe(30);
    expect(res.nextRuns[2]?.getMinutes()).toBe(45);
    expect(res.nextRuns[3]?.getHours()).toBe(11);
    expect(res.nextRuns[3]?.getMinutes()).toBe(0);
  });

  it('supports @daily alias', () => {
    const res = parseCronExpression('@daily', 2, fixedNow);
    expect(res.valid).toBe(true);
    expect(res.normalizedExpression).toBe('0 0 * * *');
    expect(res.nextRuns).toHaveLength(2);
    expect(res.nextRuns[0]?.getDate()).toBe(2);
    expect(res.nextRuns[0]?.getHours()).toBe(0);
    expect(res.nextRuns[1]?.getDate()).toBe(3);
  });

  it('supports weekday ranges and names', () => {
    const res = parseCronExpression('30 8 * * MON-FRI', 3, fixedNow);
    expect(res.valid).toBe(true);
    expect(res.nextRuns).toHaveLength(3);
    for (const run of res.nextRuns) {
      expect(run.getDay()).toBeGreaterThanOrEqual(1);
      expect(run.getDay()).toBeLessThanOrEqual(5);
      expect(run.getHours()).toBe(8);
      expect(run.getMinutes()).toBe(30);
    }
  });

  it('returns clear errors on malformed cron expressions', () => {
    expect(parseCronExpression('* * *').valid).toBe(false);
    expect(parseCronExpression('65 * * * *').valid).toBe(false);
    expect(parseCronExpression('* * * 13 *').valid).toBe(false);
  });
});
