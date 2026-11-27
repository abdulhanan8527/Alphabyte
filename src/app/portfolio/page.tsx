import type { Metadata } from "next";
import CtaBanner from "@/components/CtaBanner";
import PageHero from "@/components/PageHero";
import ProjectCard from "@/components/ProjectCard";
import Reveal from "@/components/Reveal";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Our Portfolio — Case Studies & Project Work",
  description:
    "Explore Alphabyte's real project portfolio: government platforms, e-commerce stores, community apps, transit systems, SaaS tools and enterprise collaboration platforms.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return (
    <>
      <PageHero
        eyebrow="Our portfolio"
        title="Real projects, real businesses"
        description="From government citizen-services platforms to e-commerce stores and enterprise SaaS — every project below is real work with a live reference."
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <Reveal key={project.slug} delay={(i % 3) * 0.08}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12">
          <p className="mx-auto max-w-2xl text-center text-sm leading-relaxed text-mist">
            Projects marked <span className="font-semibold text-brand">LIVE</span> can be
            visited directly. Portfolio entries present confirmed information only —
            detailed case studies are expanded as client approvals allow.
          </p>
        </Reveal>
      </section>

      <CtaBanner
        title="Your project could be the next case study"
        description="Tell us what you're building — we'll tell you honestly whether we're the right team for it."
      />
    </>
  );
}
