"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Kinetic line-mask reveal: each word rises out of its own overflow-hidden
 * slot as the heading enters the viewport (IntersectionObserver, once).
 * Pure CSS transitions — no animation library needed.
 */
export default function KineticWords({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [text]);

  return (
    <span ref={ref} className={className}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom"
        >
          <span
            data-word
            className="inline-block transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.33,1,0.68,1)]"
            style={{
              transform: shown ? "translateY(0)" : "translateY(115%)",
              opacity: shown ? 1 : 0,
              transitionDelay: `${i * 55}ms`,
            }}
          >
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </span>
  );
}
