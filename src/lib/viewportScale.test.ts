import { describe, expect, it } from 'vitest';
import {
  computeAutoRootFontSizePx,
  computeEffectiveRootFontSizePx,
  formatZoomLabel,
  normalizeZoom,
} from './viewportScale';

describe('viewportScale', () => {
  it('returns 14px at standard 1280x800 reference window', () => {
    expect(computeAutoRootFontSizePx(1280, 800)).toBe(14);
  });

  it('clamps to 12.5px on small or low-height viewports', () => {
    expect(computeAutoRootFontSizePx(680, 720)).toBe(12.5);
    expect(computeAutoRootFontSizePx(1600, 600)).toBe(12.5);
  });

  it('clamps to 16.5px on large 27"/4K monitors', () => {
    expect(computeAutoRootFontSizePx(2560, 1440)).toBe(16.5);
    expect(computeAutoRootFontSizePx(3840, 2160)).toBe(16.5);
  });

  it('scales proportionally between bounds', () => {
    // 1440/1280 = 1.125, 900/800 = 1.125 -> 14 * 1.125 = 15.75
    expect(computeAutoRootFontSizePx(1440, 900)).toBe(15.75);
  });

  it('applies and clamps manual user zoom multiplier', () => {
    expect(normalizeZoom(0.5)).toBe(0.85);
    expect(normalizeZoom(1.5)).toBe(1.25);
    expect(computeEffectiveRootFontSizePx(1280, 800, 1.1)).toBe(15.4);
    expect(formatZoomLabel(1.0)).toBe('Scale: Auto');
    expect(formatZoomLabel(1.1)).toBe('Scale: 110%');
    expect(formatZoomLabel(0.9)).toBe('Scale: 90%');
  });
});
