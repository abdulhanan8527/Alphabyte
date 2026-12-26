"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import StickyStack, { type StackItem } from "./StickyStack";

/**
 * Progressive portfolio stack: the first case studies ship in the initial
 * HTML, the rest mount on demand — keeps the homepage payload small without
 * hiding any work behind another page.
 */
export default function PortfolioStack({
  items,
  initialCount = 5,
}: {
  items: StackItem[];
  initialCount?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, initialCount);
  const remaining = items.length - shown.length;

  return (
    <>
      <StickyStack items={shown} />
      {remaining > 0 && (
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:border-brand hover:bg-brand/10"
          >
            Load {remaining} more case studies
            <ChevronDown className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </>
  );
}
