import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Rocket,
  Smartphone,
  Boxes,
  Box,
} from "lucide-react";
import Marquee from "@/components/Marquee";
import Reveal from "@/components/Reveal";
import ButtonLink from "@/components/ButtonLink";
import SectionHeading from "@/components/SectionHeading";
import PortfolioStack from "@/components/PortfolioStack";
import TiltCard from "@/components/TiltCard";
import Accordion from "@/components/Accordion";
import ProjectVisual from "@/components/ProjectVisual";
import HeroScene from "@/components/HeroScene";
import Counter from "@/components/Counter";
import Parallax from "@/components/Parallax";
import HorizontalProcess from "@/components/HorizontalProcess";
/* 106KB of TopoJSON + d3-geo stay out of the initial bundle */
const WorldMap = dynamic(() => import("@/components/WorldMap"), {
  loading: () => <div className="min-h-[300px] sm:min-h-[420px]" aria-hidden />,
});
import { services } from "@/lib/services";
import { processSteps } from "@/lib/process";
import { industries } from "@/lib/industries";
import { projects } from "@/lib/projects";
import { faqs } from "@/lib/faq";
import { site, whatsappLink } from "@/lib/site";

const TECH_MARQUEE = [
  "Next.js",
  "React",
  "Node.js",
  "TypeScript",
  "PostgreSQL",
  "React Native",
  "Flutter",
  "Three.js",
  "Tailwind CSS",
  "REST APIs",
  "WebGL",
  "Vercel",
];

const START_POINTS = [
  {
    icon: Rocket,
    tag: "For new ventures",
    title: "Launch an MVP",
    desc: "Turn an idea into a working product users can try, scoped and shipped in focused sprints.",
    href: "/services#web-development",
  },
  {
    icon: Smartphone,
    tag: "For growing brands",
    title: "Ship a mobile app",
    desc: "Native-quality iOS and Android apps that put your business in your customers' pockets.",
    href: "/services#mobile-app-development",
  },
  {
    icon: Boxes,
    tag: "For operations",
    title: "Unify with ERP & CRM",
    desc: "Replace scattered spreadsheets with one system for inventory, finance, sales and people.",
    href: "/services#erp-solutions",
  },
  {
    icon: Box,
    tag: "For standout retail",
    title: "Add 3D & AR",
    desc: "Let customers explore your products in immersive 3D before they buy, right in the browser.",
    href: "/services#3d-ar-experiences",
  },
];

export default function Home() {
  return (
    <>
      {/* ── Hero: walk-in 3D studio, scroll-scrubbed ─────────── */}
      <HeroScene
        cards={services.map((s) => ({
          title: s.title,
          icon: <s.icon className="size-6" aria-hidden />,
        }))}
        stops={[
          <div key="stop-outside">
            <p className="micro-label !text-brand-light">
              {site.name} — Software &amp; Digital Solutions
            </p>
            <h1 className="mt-5 max-w-2xl text-4xl font-bold tracking-tight text-balance text-white sm:text-6xl lg:text-7xl lg:leading-[1.05]">
              Complex challenges.{" "}
              <span className="text-brand [text-shadow:0_0_28px_rgba(94,230,0,0.45)]">
                Simple solutions.
              </span>
            </h1>
            <div className="accent-bar mt-7 w-40 sm:w-56" aria-hidden />
            <p className="mt-7 max-w-xl text-base leading-relaxed text-pretty text-mist sm:text-lg">
              From a first MVP to a full enterprise platform, we bring the team
              that gets you live — websites, apps, ERP &amp; CRM, and immersive
              3D &amp; AR.
            </p>
            <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <ButtonLink href="/services" className="px-8 py-3.5">
                Explore Our Services
                <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <ButtonLink
                href="/contact"
                variant="secondary"
                className="px-8 py-3.5"
              >
                Start a Project
              </ButtonLink>
            </div>

            {/* factual counters */}
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4">
              {[
                { to: services.length, label: "Core services" },
                { to: industries.length, label: "Industries served" },
                { to: projects.length, label: "Projects shipped" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="glass rounded-2xl px-4 py-4 text-center"
                >
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-2xl font-bold text-white sm:text-3xl">
                    <Counter to={stat.to} suffix="+" />
                  </dd>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-mist">
                    {stat.label}
                  </p>
                </div>
              ))}
            </dl>
            <ChevronDown
              className="absolute bottom-6 left-1/2 hidden size-6 -translate-x-1/2 animate-bounce text-white/40 md:block"
              aria-hidden
            />
          </div>,
          <div key="stop-inside" className="w-full">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
              <div className="max-w-xl">
                <p className="micro-label !text-brand-light">Inside the studio</p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  Six disciplines. One team. Zero hand-offs.
                </h2>
                <p className="mt-5 text-base leading-relaxed text-mist sm:text-lg">
                  Strategy, design, web, mobile, commerce and immersive 3D —
                  the panels drifting around you are the desks you are walking
                  past.
                </p>
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4">
                {services.map((service, i) => (
                  <li
                    key={service.slug}
                    className="service-card glass relative overflow-hidden rounded-2xl p-4 sm:p-5"
                  >
                    <span
                      className="service-sheen"
                      style={{ animationDelay: `${i * 0.7}s` }}
                      aria-hidden
                    />
                    <div className="relative flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand">
                        <service.icon className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="micro-label !text-brand-light/60">
                          {`0${i + 1}`}
                        </p>
                        <h3 className="line-clamp-3 text-xs font-semibold leading-snug text-white sm:line-clamp-none sm:text-base sm:leading-normal">
                          {service.title}
                        </h3>
                      </div>
                    </div>
                    <p className="relative mt-3 hidden text-xs leading-relaxed text-mist sm:line-clamp-2 sm:block">
                      {service.summary}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>,
          <div key="stop-desk" className="glass max-w-xl rounded-3xl p-8 sm:p-10">
            <p className="micro-label !text-brand-light">Meet the machine</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Walk in with an idea. Leave with a product.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-mist">
              No stock hero, no template — a character we modelled, rigged and
              coded ourselves, watching you back. That is the craft we ship
              every week.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/contact" className="px-8 py-3.5">
                Start a Project
                <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <ButtonLink
                href="/portfolio"
                variant="secondary"
                className="px-8 py-3.5"
              >
                See the portfolio
              </ButtonLink>
            </div>
          </div>,
        ]}
      />

      {/* ── Industries marquee (tech stack closes services) ──── */}
      <section
        aria-label="Industries we serve"
        className="border-y border-white/8 bg-night-soft py-6"
      >
        <p className="micro-label mb-4 text-center">Industries we serve</p>
        <Marquee slow>
          {industries.map((industry) => (
            <span
              key={industry.slug}
              className="mx-3 flex h-12 items-center rounded-full border border-burgundy/25 bg-burgundy/8 px-5 text-sm font-semibold text-white/60"
            >
              {industry.name}
            </span>
          ))}
        </Marquee>
      </section>

      {/* ── Start here: 4 entry points ───────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Start here"
          title="Where should we begin?"
          description="Four common starting points. Pick yours and we take it from the first call to a live product."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {START_POINTS.map((point, i) => (
            <Reveal key={point.title} delay={i * 0.08}>
              <TiltCard className="h-full">
                <Link
                  href={point.href}
                  className="group glass flex h-full flex-col rounded-2xl p-7 transition-colors duration-300 hover:border-brand/40"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                    <point.icon className="size-6" aria-hidden />
                  </span>
                  <p className="micro-label mt-5 !text-brand-light/70">
                    {point.tag}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-white">
                    {point.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">
                    {point.desc}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    Plan this
                    <ArrowRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── About: asymmetric two-column with parallax ───────── */}
      <section className="border-y border-white/8 bg-night-soft py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow={`About ${site.name}`}
              title="What does Alphabyte do?"
              description={site.description}
            />
            <dl className="mt-10 grid grid-cols-2 gap-6">
              {[
                { k: "Headquarters", v: site.location },
                { k: "Focus", v: "Build · Automate · Grow" },
                { k: "Delivery", v: "Agile, milestone-based" },
                { k: "Engagement", v: "Fixed-scope or dedicated" },
              ].map((row) => (
                <div key={row.k}>
                  <dt className="micro-label">{row.k}</dt>
                  <dd className="mt-1 text-sm font-semibold text-white">
                    {row.v}
                  </dd>
                </div>
              ))}
            </dl>
            <ButtonLink href="/about" variant="secondary" className="mt-10">
              More about {site.name}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </Reveal>
          <Parallax from={-40} to={40} className="relative">
            <div className="glass relative overflow-hidden rounded-3xl p-8 sm:p-10">
              <div className="glow-brand absolute -top-20 -right-20 h-64 w-64" aria-hidden />
              <p className="relative text-6xl font-bold text-white sm:text-7xl">
                <Counter to={projects.length} suffix="+" />
              </p>
              <p className="relative mt-3 max-w-sm text-sm leading-relaxed text-mist">
                projects taken from idea to live product — across web, mobile,
                commerce, enterprise systems and immersive 3D.
              </p>
              <ul className="relative mt-8 space-y-3">
                {[
                  "Modern, maintainable stacks",
                  "Transparent milestone delivery",
                  "Support that continues after launch",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-white/80"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-brand"
                      aria-hidden
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Parallax>
        </div>
      </section>

      {/* ── Services grid ────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="What we do"
          title="One partner for software, AI and connected systems."
          description="From company websites to full ERP systems, we deliver practical solutions that move your business forward."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={service.slug} delay={i * 0.07}>
              <TiltCard className="h-full">
                <Link
                  href={`/services#${service.slug}`}
                  className="group glass flex h-full flex-col rounded-2xl p-7 transition-colors duration-300 hover:border-burgundy-light/40"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                    <service.icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-white">
                    {service.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">
                    {service.summary}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    Learn more
                    <ArrowRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden
                    />
                  </span>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Tech stack marquee: the tools behind the services ── */}
      <section
        aria-label="Tech stack"
        className="border-t border-white/8 bg-night-soft py-6"
      >
        <p className="micro-label mb-4 text-center">Tech stack</p>
        <Marquee>
          {TECH_MARQUEE.map((tech) => (
            <span
              key={tech}
              className="mx-3 flex h-14 items-center rounded-xl border border-white/8 bg-white/4 px-6 text-sm font-semibold text-white/55 transition-colors duration-300 hover:text-white"
            >
              {tech}
            </span>
          ))}
        </Marquee>
      </section>

      {/* ── Portfolio: sticky stack, every project ───────────── */}
      <section className="border-y border-white/8 bg-night-soft py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Portfolio"
            title="Work we've actually shipped."
            description="Real projects for real businesses — from government platforms and e-commerce stores to enterprise SaaS tools. Each case study pins and stacks over the previous one as you scroll."
          />
          <div className="mt-16">
            <PortfolioStack
              items={projects.map((project) => ({
                eyebrow: `${project.category} — ${project.industry}`,
                title: project.title,
                description: project.overview,
                card: (
                  <Link
                    href={`/portfolio/${project.slug}`}
                    className="group block"
                    aria-label={`View case study: ${project.title}`}
                  >
                    <TiltCard className="glass overflow-hidden rounded-3xl p-5 transition-shadow duration-300 group-hover:shadow-lift sm:p-7">
                      <ProjectVisual kind={project.visual} label={project.title} />
                      <div className="flex flex-wrap items-center justify-between gap-4 px-1 pt-5 pb-1">
                        <ul className="flex flex-wrap gap-2">
                          {project.technologies.slice(0, 5).map((tech) => (
                            <li
                              key={tech}
                              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/75"
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                          View case study
                          <ArrowRight
                            className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden
                          />
                        </span>
                      </div>
                    </TiltCard>
                  </Link>
                ),
              }))}
            />
          </div>
          <Reveal className="mt-12 text-center">
            <ButtonLink href="/portfolio" variant="secondary">
              View all project details
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* ── Results / impact with giant outline text ─────────── */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <Parallax axis="x" from={120} to={-120} className="pointer-events-none">
          <p
            className="whitespace-nowrap text-[16vw] font-bold leading-none text-transparent select-none"
            style={{ WebkitTextStroke: "1px rgba(255,255,255,0.07)" }}
            aria-hidden
          >
            RESULTS · IMPACT
          </p>
        </Parallax>
        <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Project results"
            title="What our projects changed."
            description="Every engagement is measured against the outcome it was hired to deliver."
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { to: projects.length, suffix: "+", label: "Projects delivered" },
              { to: services.length, suffix: "", label: "Service lines" },
              { to: industries.length, suffix: "+", label: "Industries" },
              { to: processSteps.length, suffix: "", label: "Delivery stages" },
            ].map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.08}>
                <div className="glass rounded-2xl p-7 text-center">
                  <p className="text-4xl font-bold text-white">
                    <Counter to={stat.to} suffix={stat.suffix} />
                  </p>
                  <p className="mt-2 text-sm text-mist">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Process: pinned horizontal scroll ────────────────── */}
      <section className="border-y border-white/8 bg-night-soft">
        <HorizontalProcess
          steps={processSteps.map((s) => ({
            ...s,
            icon: <s.icon className="size-6" aria-hidden />,
          }))}
        />
      </section>

      {/* ── Global presence: world map ───────────────────────── */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <div className="glow-burgundy absolute top-0 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 opacity-50" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Global presence"
            title="Built in Lahore, trusted across borders."
            description="One delivery team in Pakistan, working with clients remotely across the Middle East, Europe, the Americas, Africa and Oceania."
          />
          <Reveal className="mt-14">
            <WorldMap />
          </Reveal>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section className="border-t border-white/8 bg-night-soft py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-20 lg:px-8">
          <div>
            <SectionHeading
              eyebrow="FAQ"
              title="Common questions."
              description="Everything you need to know before we start working together."
            />
            <Reveal className="mt-8">
              <ButtonLink href="/contact">
                Book a discovery call
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <Accordion items={faqs} previewCount={4} />
          </Reveal>
        </div>
      </section>

      {/* ── Contact band ─────────────────────────────────────── */}
      <section className="relative overflow-hidden border-t border-white/8 bg-night-soft">
        <div className="bg-triangles absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <Reveal>
            <p className="micro-label">Let&apos;s talk</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">
              Let&apos;s start with your challenge.
            </h2>
            <div className="accent-bar mt-6 w-24" aria-hidden />
            <p className="mt-6 max-w-md text-base leading-relaxed text-mist">
              Send us a message or reach out on WhatsApp. We&apos;ll get back
              to you within one business day.
            </p>
            <ul className="mt-8 space-y-3">
              {[
                "Identify what's worth building (and what isn't)",
                "Discuss your current bottlenecks",
                "Get a clear roadmap for next steps",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-white/80"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-brand"
                    aria-hidden
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="glass-strong flex h-full flex-col justify-center gap-4 rounded-3xl p-8 sm:p-10">
              <h3 className="text-xl font-semibold text-white">
                Prefer a quick chat?
              </h3>
              <p className="text-sm leading-relaxed text-mist">
                No pitch, no pressure — describe your idea and we&apos;ll map
                out the options together.
              </p>
              <div className="mt-4 flex flex-col gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-3.5 text-sm font-semibold text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-dark"
                >
                  Start a Project
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-brand hover:text-brand"
                >
                  <MessageCircle className="size-4" aria-hidden />
                  WhatsApp {site.whatsappDisplay}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
