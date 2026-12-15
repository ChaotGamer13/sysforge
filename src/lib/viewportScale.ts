export const SCALE_REF_WIDTH = 1280;
export const SCALE_REF_HEIGHT = 800;
export const SCALE_BASE_PX = 14;
export const SCALE_MIN_PX = 12.5;
export const SCALE_MAX_PX = 16.5;

export const ZOOM_MIN = 0.85;
export const ZOOM_MAX = 1.25;
export const ZOOM_STEP = 0.05;
export const ZOOM_AUTO = 1.0;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return ZOOM_AUTO;
  const clamped = clamp(zoom, ZOOM_MIN, ZOOM_MAX);
  return Math.round(clamped * 100) / 100;
}

/**
 * Computes the ergonomic base root font-size (in px) from viewport dimensions.
 * Reference: 14px at 1280x800, clamped strictly to [12.5px, 16.5px].
 */
export function computeAutoRootFontSizePx(width: number, height: number): number {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return SCALE_BASE_PX;
  }
  const factor = Math.min(width / SCALE_REF_WIDTH, height / SCALE_REF_HEIGHT);
  const rawPx = SCALE_BASE_PX * factor;
  const clamped = clamp(rawPx, SCALE_MIN_PX, SCALE_MAX_PX);
  return Math.round(clamped * 100) / 100;
}

/**
 * Applies the optional user zoom multiplier (0.85..1.25) to the adaptive base size.
 */
export function computeEffectiveRootFontSizePx(
  width: number,
  height: number,
  userZoom: number = ZOOM_AUTO,
): number {
  const autoPx = computeAutoRootFontSizePx(width, height);
  const zoom = normalizeZoom(userZoom);
  return Math.round(autoPx * zoom * 100) / 100;
}

export function formatZoomLabel(userZoom: number): string {
  const normalized = normalizeZoom(userZoom);
  if (Math.abs(normalized - ZOOM_AUTO) < 0.001) {
    return 'Scale: Auto';
  }
  return `Scale: ${Math.round(normalized * 100)}%`;
}
