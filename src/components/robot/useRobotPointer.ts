import { useEffect, useRef, type RefObject } from "react";

export type PointerState = { x: number; y: number; valid: boolean };

/**
 * Passive mouse/pen tracking for the mascot. Stores client coordinates in a
 * mutable ref (no React re-renders); the target resets when the pointer
 * leaves the document, the window blurs, the tab hides, or the hero region
 * scrolls out of view. Touch pointers are ignored so scrolling never fights
 * the tracker.
 */
export function useRobotPointer(regionRef: RefObject<HTMLElement | null>) {
  const pointer = useRef<PointerState>({ x: 0, y: 0, valid: false });

  useEffect(() => {
    const state = pointer.current;
    let regionVisible = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        regionVisible = entry.isIntersecting;
        if (!regionVisible) state.valid = false;
      },
      { threshold: 0.05 },
    );
    if (regionRef.current) io.observe(regionRef.current);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (!regionVisible || document.hidden) return;
      state.x = e.clientX;
      state.y = e.clientY;
      state.valid = true;
    };
    const reset = () => {
      state.valid = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [regionRef]);

  return pointer;
}
