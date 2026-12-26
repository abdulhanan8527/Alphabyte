"use client";

import { useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import type { HeroSceneCard } from "./HeroCanvas";

/* three.js lives in its own chunk and mounts after first paint,
   so the hero copy is readable immediately and the 3D fades in. */
const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

export type { HeroSceneCard };

/* ── Walk-in hero: 320vh scrub, sticky 3D stage, 3 copy stops ── */
export default function HeroScene({
  cards,
  stops,
}: {
  cards: HeroSceneCard[];
  stops: [ReactNode, ReactNode, ReactNode];
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const eased = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 26,
    restDelta: 0.001,
  });
  const isReduced = useReducedMotion() ?? false;
  const p = isReduced ? scrollYProgress : eased;

  const [stop, setStop] = useState(0);
  useMotionValueEvent(p, "change", (v) =>
    setStop(v < 0.34 ? 0 : v < 0.68 ? 1 : 2),
  );

  const op0 = useTransform(p, [0, 0.26, 0.38], [1, 1, 0]);
  const op1 = useTransform(p, [0.34, 0.44, 0.58, 0.68], [0, 1, 1, 0]);
  const op2 = useTransform(p, [0.72, 0.82], [0, 1]);
  const y0 = useTransform(p, [0, 0.38], [0, -60]);
  const y1 = useTransform(p, [0.34, 0.68], [40, -40]);
  const y2 = useTransform(p, [0.72, 1], [40, 0]);

  return (
    <section ref={ref} className="relative h-[320vh] bg-night">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* poster-grade backdrop: never a black screen */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 45% at 70% 32%, rgba(85,185,0,0.26), transparent 70%), radial-gradient(45% 40% at 16% 82%, rgba(163,13,80,0.20), transparent 70%), linear-gradient(180deg, #0e1011 0%, #12140e 55%, #0e1011 100%)",
          }}
        />
        <div className="bg-grid-pattern absolute inset-0 opacity-60" aria-hidden />

        <div className="canvas-fade absolute inset-0">
          <HeroCanvas cards={cards} progress={p} />
        </div>

        {/* readability scrim over the 3D stage */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(14,16,17,0.94) 0%, rgba(14,16,17,0.72) 32%, rgba(14,16,17,0.12) 62%, rgba(14,16,17,0) 78%)",
          }}
        />

        {/* stop 0 — outside */}
        <motion.div
          style={{ opacity: op0, y: y0 }}
          className="pointer-events-none absolute inset-0 flex items-center"
        >
          <div
            className="mx-auto w-full max-w-7xl px-4 pt-24 sm:px-6 lg:px-8"
            style={{ pointerEvents: stop === 0 ? "auto" : "none" }}
          >
            {stops[0]}
          </div>
        </motion.div>

        {/* stop 1 — through the cards */}
        <motion.div
          style={{ opacity: op1, y: y1 }}
          className="pointer-events-none absolute inset-0 flex items-center"
        >
          <div
            className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
            style={{ pointerEvents: stop === 1 ? "auto" : "none" }}
          >
            {stops[1]}
          </div>
        </motion.div>

        {/* stop 2 — at the desk */}
        <motion.div
          style={{ opacity: op2, y: y2 }}
          className="pointer-events-none absolute inset-0 flex items-end pb-24"
        >
          <div
            className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
            style={{ pointerEvents: stop === 2 ? "auto" : "none" }}
          >
            {stops[2]}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
