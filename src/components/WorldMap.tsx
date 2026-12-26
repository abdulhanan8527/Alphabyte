"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import worldData from "world-atlas/countries-110m.json";

/* Real geographic world map (Natural Earth projection) rendered from
   world-atlas TopoJSON via d3-geo — actual country shapes, not a backdrop. */
const topo: any = worldData;
const countries: any = feature(topo, topo.objects.countries);
const projection = geoNaturalEarth1().fitSize([960, 480], countries);
const pathGen = geoPath(projection);

interface Market {
  lon: number;
  lat: number;
  label: string;
  worldName?: string;
  dx?: number;
  dy?: number;
}

const HQ = { lon: 67.0, lat: 24.86, label: "Pakistan (HQ)" };

const MARKETS: Market[] = [
  { lon: 54.0, lat: 24.0, label: "UAE", worldName: "United Arab Emirates", dx: 10, dy: 18 },
  { lon: 45.0, lat: 24.0, label: "Saudi Arabia", worldName: "Saudi Arabia", dx: -14, dy: 30 },
  { lon: 51.2, lat: 25.3, label: "Qatar", worldName: "Qatar", dx: 14, dy: -2 },
  { lon: 50.6, lat: 26.0, label: "Bahrain", worldName: "Bahrain", dx: -40, dy: -8 },
  { lon: -1.5, lat: 52.5, label: "United Kingdom", worldName: "United Kingdom", dx: -78, dy: -2 },
  { lon: 15.0, lat: 50.0, label: "Europe", dx: 26, dy: -26 },
  { lon: -98.0, lat: 39.0, label: "United States", worldName: "United States of America", dx: -22, dy: 22 },
  { lon: -106.0, lat: 56.0, label: "Canada", worldName: "Canada", dx: -12, dy: -10 },
  { lon: 34.9, lat: -6.4, label: "Tanzania", worldName: "Tanzania", dx: 12, dy: 16 },
  { lon: 134.0, lat: -25.0, label: "Australia", worldName: "Australia", dx: -12, dy: 20 },
  { lon: 172.0, lat: -41.0, label: "New Zealand", worldName: "New Zealand", dx: -26, dy: 18 },
];

const HIGHLIGHT = new Set(
  MARKETS.map((m) => m.worldName).filter(Boolean) as string[],
);

const pt = (lon: number, lat: number) =>
  projection([lon, lat]) as [number, number];
const hq = pt(HQ.lon, HQ.lat);

function arcPath(lon: number, lat: number) {
  const [x2, y2] = pt(lon, lat);
  const mx = (hq[0] + x2) / 2;
  const my = (hq[1] + y2) / 2 - Math.hypot(x2 - hq[0], y2 - hq[1]) * 0.22;
  return `M${hq[0]},${hq[1]} Q${mx},${my} ${x2},${y2}`;
}

/**
 * Global-presence section: a real, dynamic world map with visible country
 * shapes and names, animated arcs radiating from the Lahore HQ, pulsing
 * market markers and country chips.
 */
export default function WorldMap() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });

  return (
    <div>
      <svg
        ref={ref}
        viewBox="0 0 960 480"
        className="w-full"
        role="img"
        aria-label="World map showing the countries Alphabyte serves from Lahore, Pakistan"
      >
        <defs>
          <linearGradient id="arcgrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a30d50" />
            <stop offset="100%" stopColor="#55b900" />
          </linearGradient>
        </defs>

        {/* country shapes */}
        {countries.features.map((f: any, i: number) => (
          <path
            key={i}
            d={pathGen(f) || ""}
            fill={
              HIGHLIGHT.has(f.properties.name || "")
                ? "rgba(85,185,0,0.32)"
                : "#171a12"
            }
            stroke="rgba(255,255,255,0.10)"
            strokeWidth={0.6}
          />
        ))}

        {/* arcs from HQ */}
        {MARKETS.map((m, i) => (
          <motion.path
            key={m.label}
            d={arcPath(m.lon, m.lat)}
            fill="none"
            stroke="url(#arcgrad)"
            strokeWidth={1.2}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={inView ? { pathLength: 1, opacity: 0.9 } : {}}
            transition={{ duration: 1.1, delay: 0.2 + i * 0.1, ease: "easeOut" }}
          />
        ))}

        {/* market markers + names */}
        {MARKETS.map((m, i) => {
          const [x, y] = pt(m.lon, m.lat);
          return (
            <g key={m.label}>
              <motion.circle
                cx={x}
                cy={y}
                r={4}
                fill="#55b900"
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                animate={{ scale: [1, 2.6], opacity: [0.55, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 2.2,
                  delay: i * 0.18,
                  ease: "easeOut",
                }}
              />
              <circle cx={x} cy={y} r={3.4} fill="#55b900" />
              <text
                x={x + (m.dx ?? 8)}
                y={y + (m.dy ?? -8)}
                fontSize={12}
                fontWeight={600}
                fill="#c8d2cc"
                paintOrder="stroke"
                stroke="#0e1011"
                strokeWidth={3}
              >
                {m.label}
              </text>
            </g>
          );
        })}

        {/* HQ marker + name */}
        <motion.circle
          cx={hq[0]}
          cy={hq[1]}
          r={6}
          fill="#a30d50"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
        />
        <circle cx={hq[0]} cy={hq[1]} r={5} fill="#a30d50" />
        <text
          x={hq[0] + 10}
          y={hq[1] - 8}
          fontSize={13}
          fontWeight={700}
          fill="#ffffff"
          paintOrder="stroke"
          stroke="#0e1011"
          strokeWidth={3}
        >
          {HQ.label}
        </text>
      </svg>

      {/* country chips */}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <span className="rounded-full border border-burgundy/40 bg-burgundy/15 px-4 py-1.5 text-xs font-semibold text-white">
          {HQ.label}
        </span>
        {MARKETS.map((m) => (
          <Link
            key={m.label}
            href="/contact"
            className="rounded-full border border-white/12 bg-white/4 px-4 py-1.5 text-xs font-semibold text-white/75 transition-colors duration-300 hover:border-brand/50 hover:text-white"
          >
            {m.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
