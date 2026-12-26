"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

export interface ProcessStepView {
  step: number;
  title: string;
  description: string;
  outcomes: string[];
  /** Pre-rendered icon element (components can't cross the server/client boundary). */
  icon: ReactNode;
}

/**
 * Pinned horizontal-scroll process rail: the section pins to the viewport and
 * the step track translates sideways as you scroll vertically, with a progress
 * bar and step counter — matching the reference site's "How we work" section.
 */
export default function HorizontalProcess({
  steps,
}: {
  steps: ProcessStepView[];
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxShift, setMaxShift] = useState(0);
  const [active, setActive] = useState(1);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setMaxShift(
        Math.max(0, trackRef.current.scrollWidth - window.innerWidth + 48),
      );
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [steps.length]);

  const x = useTransform(scrollYProgress, [0, 1], [0, -maxShift]);
  const sx = useSpring(x, { stiffness: 140, damping: 30, mass: 0.6 });
  const barX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(
      Math.min(steps.length, Math.max(1, Math.round(v * (steps.length - 1)) + 1)),
    );
  });

  return (
    <div
      ref={sectionRef}
      className="relative"
      style={{ height: `${steps.length * 55 + 45}vh` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-8 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <p className="micro-label !text-brand-light">How we work</p>
            <p className="font-mono text-sm text-mist">
              {String(active).padStart(2, "0")} /{" "}
              {String(steps.length).padStart(2, "0")}
            </p>
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/8">
            <motion.div
              className="h-full origin-left rounded-full bg-gradient-to-r from-burgundy to-brand"
              style={{ scaleX: barX }}
            />
          </div>
        </div>

        <motion.div
          ref={trackRef}
          style={{ x: sx }}
          className="flex w-max gap-6 px-4 sm:px-6 lg:px-8"
        >
          {steps.map((step) => (
            <article
              key={step.step}
              className="glass flex h-[22rem] w-[85vw] shrink-0 flex-col justify-between rounded-3xl p-8 sm:w-[26rem] lg:w-[30rem]"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand">
                  {step.icon}
                </span>
                <span className="text-4xl font-bold text-white/10">
                  {String(step.step).padStart(2, "0")}
                </span>
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-mist">
                  {step.description}
                </p>
                <ul className="mt-4 space-y-1.5">
                  {step.outcomes.map((outcome) => (
                    <li
                      key={outcome}
                      className="flex items-center gap-2 text-xs text-white/70"
                    >
                      <span className="size-1.5 rounded-full bg-brand" />
                      {outcome}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </motion.div>

        <p className="mx-auto mt-8 w-full max-w-7xl px-4 text-sm text-fog sm:px-6 lg:px-8">
          Scroll to move through every step →
        </p>
      </div>
    </div>
  );
}
