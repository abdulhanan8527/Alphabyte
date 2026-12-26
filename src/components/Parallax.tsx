"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface ParallaxProps {
  children: ReactNode;
  /** Start offset in px (at section entry). */
  from?: number;
  /** End offset in px (at section exit). */
  to?: number;
  axis?: "x" | "y";
  className?: string;
}

/**
 * Scroll-linked parallax drift. Mirrors the reference site's `plx` / `plx-x`
 * effects but driven by framer-motion so it works in every browser.
 */
export default function Parallax({
  children,
  from = -60,
  to = 60,
  axis = "y",
  className,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const distance = useTransform(scrollYProgress, [0, 1], [from, to]);
  const style = axis === "y" ? { y: distance } : { x: distance };

  return (
    <motion.div ref={ref} style={style} className={className}>
      {children}
    </motion.div>
  );
}
