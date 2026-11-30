import type { ProcessStep } from "@/lib/process";
import Reveal from "./Reveal";

/**
 * Centred vertical timeline: numbered nodes on a spine with alternating
 * glass cards, pulsing node rings and staggered scroll reveals.
 */
export default function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  return (
    <div className="relative mx-auto max-w-5xl">
      {/* spine */}
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-6 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/15 to-transparent md:left-1/2"
      />

      <ol className="space-y-10 md:space-y-16">
        {steps.map((step, i) => {
          const left = i % 2 === 0;
          return (
            <li key={step.title} className="relative pl-14 sm:pl-16 md:pl-0">
              {/* node — pinned to the spine on every breakpoint */}
              <span
                aria-hidden="true"
                className="absolute top-0 left-6 z-10 flex size-12 -translate-x-1/2 items-center justify-center rounded-full border border-white/15 bg-charcoal font-semibold text-white md:left-1/2"
              >
                <span className="absolute inset-0 rounded-full border border-burgundy/70 animate-pulse-ring" />
                {String(step.step).padStart(2, "0")}
              </span>

              {/* card */}
              <Reveal
                className={`glass rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-burgundy-light/40 hover:shadow-lift md:w-[calc(50%-2.5rem)] ${
                  left ? "md:mr-auto" : "md:ml-auto"
                }`}
                delay={i * 0.06}
              >
                <div className="flex items-center gap-3">
                  <step.icon className="size-5 shrink-0 text-brand" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-white">{step.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-mist md:text-base">
                  {step.description}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {step.outcomes.map((o) => (
                    <li
                      key={o}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/75"
                    >
                      {o}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
