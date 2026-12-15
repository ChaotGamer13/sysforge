import { useEffect, useRef, useState } from 'react';
import { computeEffectiveRootFontSizePx } from '../lib/viewportScale';

/**
 * Dynamically updates documentElement's root font-size based on window/viewport
 * dimensions (via ResizeObserver + window resize, throttled with rAF) and the
 * optional user zoom multiplier.
 */
export function useAdaptiveViewportScale(userZoom: number): number {
  const [effectiveFontPx, setEffectiveFontPx] = useState<number>(() =>
    typeof window !== 'undefined'
      ? computeEffectiveRootFontSizePx(window.innerWidth, window.innerHeight, userZoom)
      : 14,
  );
  const lastAppliedRef = useRef<number | null>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const applyScale = () => {
      rafId = null;
      const nextPx = computeEffectiveRootFontSizePx(
        window.innerWidth,
        window.innerHeight,
        userZoom,
      );
      if (lastAppliedRef.current !== nextPx) {
        lastAppliedRef.current = nextPx;
        document.documentElement.style.fontSize = `${nextPx}px`;
        setEffectiveFontPx(nextPx);
      }
    };

    const scheduleScale = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(applyScale);
    };

    // Apply immediately on mount / zoom change without waiting for next resize
    applyScale();

    window.addEventListener('resize', scheduleScale, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(scheduleScale);
      observer.observe(document.documentElement);
    }

    return () => {
      window.removeEventListener('resize', scheduleScale);
      observer?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [userZoom]);

  return effectiveFontPx;
}
