"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
import { useRobotPointer } from "./robot/useRobotPointer";
import RobotErrorBoundary from "./robot/RobotErrorBoundary";
import { ROBOT_MODEL_URL } from "./robot/robotConfig";

/* three.js lives in its own chunk; the stage veil at the bottom of this file
   holds the reveal until the robot's first frame, so copy and 3D land as one
   composed scene instead of popping in over a flat gradient. */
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
  const stageRef = useRef<HTMLDivElement>(null);
  const pointer = useRobotPointer(stageRef);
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
  /* The stage stays under a loading veil until the robot has drawn its first
     frame, so the hero never visibly swaps from a flat gradient to the 3D
     scene. The .glb download is kicked off here so it races the JS chunk
     instead of queueing behind it; a 5 s failsafe and any WebGL failure also
     lift the veil so a slow or broken GPU can never strand the visitor. */
  const [stageReady, setStageReady] = useState(false);
  useEffect(() => {
    fetch(ROBOT_MODEL_URL).catch(() => {});
    const failsafe = setTimeout(() => setStageReady(true), 5000);
    return () => clearTimeout(failsafe);
  }, []);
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
      <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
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
          <RobotErrorBoundary onError={() => setStageReady(true)}>
            <HeroCanvas
              cards={cards}
              progress={p}
              pointer={pointer}
              onReady={() => setStageReady(true)}
            />
          </RobotErrorBoundary>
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

        {/* Loading veil: same backdrop as the stage, lifted only when the 3D
            scene is actually on screen — copy and robot reveal as one. */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-700 ${
            stageReady ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          style={{
            background:
              "radial-gradient(55% 45% at 70% 32%, rgba(85,185,0,0.26), transparent 70%), radial-gradient(45% 40% at 16% 82%, rgba(163,13,80,0.20), transparent 70%), linear-gradient(180deg, #0e1011 0%, #12140e 55%, #0e1011 100%)",
          }}
        >
          <div className="flex flex-col items-center gap-4">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-brand" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-white/40">
              Preparing the studio
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
