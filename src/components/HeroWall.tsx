"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export interface HeroWallCard {
  title: string;
  tag?: string;
  /** Pre-rendered icon element (components can't cross the server/client boundary). */
  icon?: ReactNode;
}

const RADIUS = 320;

/**
 * The reference site's "LED wall" hero, recreated as a live 3D scene: a vivid
 * lit-room background (brand glows + perspective floor grid + drifting
 * particles) with a slowly ROTATING cylinder of glowing service cards, so the
 * cards continuously move along a curved wall — plus a floor reflection feel
 * and a scroll-driven zoom. Built with CSS 3D + framer-motion (no proprietary
 * artwork reused).
 */
export default function HeroWall({ cards }: { cards: HeroWallCard[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.22]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -70]);

  // Duplicate the set so the rotating ring is densely packed with cards.
  const wall = [...cards, ...cards];
  const step = 360 / wall.length;

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {/* lit-room background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(1100px 620px at 74% 32%, rgba(85,185,0,0.30), transparent 62%), radial-gradient(900px 520px at 18% 82%, rgba(163,13,80,0.24), transparent 62%), linear-gradient(180deg, #0b0f07 0%, #0e1011 62%)",
        }}
      />
      {/* perspective floor grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          backgroundImage:
            "linear-gradient(rgba(85,185,0,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(85,185,0,0.16) 1px, transparent 1px)",
          backgroundSize: "64px 44px",
          transform: "perspective(620px) rotateX(58deg)",
          transformOrigin: "top",
          maskImage: "linear-gradient(to bottom, black, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, black, transparent)",
        }}
      />
      {/* drifting particles */}
      {[
        { top: "22%", left: "62%", d: "0s" },
        { top: "38%", left: "78%", d: "1.2s" },
        { top: "58%", left: "68%", d: "2.1s" },
        { top: "30%", left: "88%", d: "0.6s" },
        { top: "66%", left: "84%", d: "1.7s" },
      ].map((p, i) => (
        <span
          key={i}
          className="floaty absolute size-1.5 rounded-full bg-brand/70"
          style={{ top: p.top, left: p.left, animationDelay: p.d }}
        />
      ))}

      {/* rotating 3D card cylinder */}
      <motion.div
        style={{ scale, y }}
        className="absolute inset-0 flex items-center justify-end"
      >
        <div
          className="relative mr-[-7rem] h-[24rem] w-[24rem] sm:mr-[-1rem] sm:h-[30rem] sm:w-[30rem]"
          style={{ perspective: "1600px" }}
        >
          <div className="cyl absolute inset-0">
            {wall.map((card, i) => (
              <div
                key={`${card.title}-${i}`}
                className="cardglow glass absolute inset-0 m-auto flex h-56 w-36 flex-col justify-between overflow-hidden rounded-2xl p-4 sm:h-64 sm:w-40"
                style={{
                  transform: `rotateY(${i * step}deg) translateZ(${RADIUS}px)`,
                  backfaceVisibility: "hidden",
                  background:
                    "linear-gradient(160deg, rgba(85,185,0,0.30), rgba(163,13,80,0.18) 60%, rgba(255,255,255,0.04))",
                }}
              >
                {card.icon && (
                  <span className="text-brand">{card.icon}</span>
                )}
                <div>
                  {card.tag && (
                    <p className="micro-label !text-brand-light/70">
                      {card.tag}
                    </p>
                  )}
                  <p className="text-sm font-semibold text-white">
                    {card.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* left scrim keeps hero copy readable while wall stays vivid on the right */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, #0e1011 0%, rgba(14,16,17,0.88) 34%, rgba(14,16,17,0) 68%)",
        }}
      />

      {/* fade into page background at the bottom */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />
    </div>
  );
}
