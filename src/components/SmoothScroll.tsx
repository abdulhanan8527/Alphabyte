"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/** Exposed so buttons can scroll through Lenis instead of fighting it. */
export const lenisRef: { current: Lenis | null } = { current: null };

/**
 * Kinetic scroll base for the whole site: Lenis glides the native scrollbar
 * (wheel + touch) driven by a single RAF loop. Skipped entirely under
 * prefers-reduced-motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.15,
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.2,
      touchMultiplier: 1.6,
    });
    lenisRef.current = lenis;
    let frame = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);
  return null;
}
