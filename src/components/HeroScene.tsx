"use client";

import { Suspense, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  Vignette,
  DepthOfField,
} from "@react-three/postprocessing";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import * as THREE from "three";

export type HeroSceneCard = { title: string; tag?: string; icon?: ReactNode };

function prefersReduced() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/* ── Live scrolling code on the laptop screen ───────────────── */
function CodeScreen() {
  const { ctx, texture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext("2d")!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { ctx, texture };
  }, []);
  const lines = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        indent: (i * 7) % 4,
        w: 40 + ((i * 37) % 150),
        kind: i % 5,
      })),
    [],
  );
  const last = useRef(-1);

  useFrame(({ clock }) => {
    const t = prefersReduced() ? 0 : Math.floor(clock.getElapsedTime() * 8);
    if (t === last.current) return;
    last.current = t;
    ctx.fillStyle = "#0b0f08";
    ctx.fillRect(0, 0, 256, 160);
    for (let r = 0; r < 20; r++) {
      const line = lines[(r + t) % lines.length];
      ctx.fillStyle =
        line.kind === 0
          ? "#55b900"
          : line.kind === 1
            ? "#d4608a"
            : line.kind === 2
              ? "#a2d973"
              : "#3d4a33";
      ctx.fillRect(8 + line.indent * 10, r * 8 + 4, line.w, 3);
    }
    texture.needsUpdate = true;
  });

  return (
    <mesh position={[0, 0.3, -0.26]} rotation={[-0.2, 0, 0]}>
      <planeGeometry args={[0.72, 0.46]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/* ── Desk, laptop and developer ─────────────────────────────── */
function DevDesk() {
  const forearms = useRef<(THREE.Group | null)[]>([]);
  const hands = useRef<(THREE.Mesh | null)[]>([]);
  const head = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (prefersReduced()) return;
    const t = clock.getElapsedTime();
    forearms.current.forEach((arm, i) => {
      if (arm) arm.rotation.x = -1.77 + Math.sin(t * 9 + i * 1.7) * 0.07;
    });
    hands.current.forEach((hand, i) => {
      if (hand)
        hand.position.y = 0.1 + Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.015;
    });
    if (head.current) head.current.rotation.x = Math.sin(t * 1.4) * 0.04;
  });

  const sleeve = { color: "#1a2015", roughness: 0.85 };
  const skin = "#d9a066";

  return (
    <group position={[1.9, -0.55, 0]} rotation={[0, -0.55, 0]}>
      {/* desk */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3.2, 0.07, 1.4]} />
        <meshStandardMaterial color="#161a11" roughness={0.5} metalness={0.3} />
      </mesh>
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, -0.38, 0]}>
          <boxGeometry args={[0.06, 0.7, 1.2]} />
          <meshStandardMaterial color="#11140c" roughness={0.6} metalness={0.4} />
        </mesh>
      ))}
      {/* LED strip on the back edge */}
      <mesh position={[0, 0.05, -0.65]}>
        <boxGeometry args={[3.0, 0.03, 0.03]} />
        <meshBasicMaterial color="#64d600" toneMapped={false} />
      </mesh>
      {/* mug */}
      <mesh position={[0.95, 0.09, 0.35]}>
        <cylinderGeometry args={[0.05, 0.045, 0.11, 16]} />
        <meshStandardMaterial color="#a30d50" roughness={0.4} />
      </mesh>

      {/* laptop */}
      <mesh position={[0, 0.06, 0.05]}>
        <boxGeometry args={[0.78, 0.03, 0.52]} />
        <meshStandardMaterial color="#1d2117" roughness={0.35} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.3, -0.28]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[0.76, 0.5, 0.02]} />
        <meshStandardMaterial color="#1d2117" roughness={0.35} metalness={0.6} />
      </mesh>
      <CodeScreen />
      <pointLight
        position={[0, 0.45, 0.2]}
        intensity={3}
        distance={3.2}
        decay={2}
        color="#c3e6a6"
      />

      {/* chair */}
      <mesh position={[0, 0.35, 0.62]}>
        <boxGeometry args={[0.62, 0.08, 0.5]} />
        <meshStandardMaterial color="#12150d" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.75, 0.86]}>
        <boxGeometry args={[0.62, 0.72, 0.08]} />
        <meshStandardMaterial color="#12150d" roughness={0.8} />
      </mesh>

      {/* developer */}
      <mesh position={[0, 0.62, 0.55]} rotation={[0.1, 0, 0]}>
        <capsuleGeometry args={[0.24, 0.42, 8, 16]} />
        <meshStandardMaterial {...sleeve} />
      </mesh>
      <mesh ref={head} position={[0, 1.04, 0.52]}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.12, 0.5]}>
        <sphereGeometry args={[0.165, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#a30d50" roughness={0.9} />
      </mesh>
      {[-1, 1].map((side, i) => (
        <group
          key={side}
          position={[side * 0.26, 0.82, 0.5]}
          rotation={[-2.0, 0, side * 0.18]}
        >
          <mesh position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.06, 0.26, 6, 12]} />
            <meshStandardMaterial {...sleeve} />
          </mesh>
          <group
            ref={(el) => {
              forearms.current[i] = el;
            }}
            position={[0, -0.32, 0]}
            rotation={[0.23, 0, 0]}
          >
            <mesh position={[0, -0.14, 0]}>
              <capsuleGeometry args={[0.05, 0.22, 6, 12]} />
              <meshStandardMaterial {...sleeve} />
            </mesh>
          </group>
        </group>
      ))}
      {[-0.16, 0.16].map((x, i) => (
        <mesh
          key={x}
          ref={(el) => {
            hands.current[i] = el;
          }}
          position={[x, 0.1, 0.12]}
        >
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Live looping "video" viz per service, drawn on canvas ──── */
const VIZ_LIME = "#55b900";
const VIZ_LIME_SOFT = "#a2d973";
const VIZ_BURG = "#a30d50";
const VIZ_BURG_SOFT = "#d4608a";
const VIZ_MIST = "#5b6570";

function drawViz(ctx: CanvasRenderingContext2D, kind: number, f: number) {
  const W = 192;
  const H = 256;
  ctx.fillStyle = "#0b0f08";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#141a10";
  ctx.fillRect(0, 0, W, 24);
  [VIZ_BURG, VIZ_MIST, VIZ_LIME].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(12 + i * 12, 12, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "#20281b";
  ctx.fillRect(56, 8, 96, 8);
  ctx.strokeStyle = "rgba(85,185,0,0.06)";
  ctx.lineWidth = 1;
  for (let x = 16; x < W; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  if (kind === 0) {
    /* web: scrolling code lines */
    for (let r = 0; r < 13; r++) {
      const seed = (r * 37 + Math.floor(f / 2)) % 13;
      const w = 40 + ((seed * 53) % 110);
      ctx.fillStyle =
        seed % 5 === 0
          ? VIZ_LIME
          : seed % 5 === 2
            ? VIZ_BURG_SOFT
            : seed % 2
              ? "#3d4a33"
              : VIZ_LIME_SOFT;
      ctx.fillRect(14 + (seed % 3) * 10, 36 + r * 16, w, 5);
    }
  } else if (kind === 1) {
    /* mobile: phone frame, sliding rows, tap pulse */
    ctx.strokeStyle = VIZ_LIME_SOFT;
    ctx.lineWidth = 2;
    ctx.strokeRect(66, 40, 60, 190);
    for (let r = 0; r < 6; r++) {
      const y = 56 + ((r * 26 + f * 1.5) % 150);
      ctx.fillStyle =
        r % 3 === 0 ? "rgba(85,185,0,0.5)" : "rgba(255,255,255,0.14)";
      ctx.fillRect(74, y, 44, 12);
    }
    const pulse = (f % 12) / 12;
    ctx.strokeStyle = `rgba(163,13,80,${1 - pulse})`;
    ctx.beginPath();
    ctx.arc(96, 210, 4 + pulse * 10, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 2) {
    /* commerce: product grid, active tile, cart counter */
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const active = idx === Math.floor(f / 10) % 9;
        ctx.fillStyle = active
          ? "rgba(85,185,0,0.35)"
          : "rgba(255,255,255,0.07)";
        ctx.fillRect(18 + c * 54, 38 + r * 58, 46, 46);
        if (active) {
          ctx.strokeStyle = VIZ_LIME;
          ctx.strokeRect(18 + c * 54, 38 + r * 58, 46, 46);
        }
      }
    ctx.fillStyle = VIZ_LIME;
    ctx.fillRect(18, 218, 120, 18);
    ctx.fillStyle = "#0b0f08";
    ctx.font = "bold 11px monospace";
    ctx.fillText(`CART ${Math.floor(f / 10) % 9}`, 26, 231);
  } else if (kind === 3) {
    /* ERP: hub + spokes with travelling pulses */
    const hub = [96, 140];
    const nodes = [
      [36, 64],
      [156, 64],
      [36, 212],
      [156, 212],
    ];
    nodes.forEach(([x, y], i) => {
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.beginPath();
      ctx.moveTo(hub[0], hub[1]);
      ctx.lineTo(x, y);
      ctx.stroke();
      const q = (f / 16 + i * 0.25) % 1;
      ctx.fillStyle = VIZ_LIME;
      ctx.beginPath();
      ctx.arc(
        hub[0] + (x - hub[0]) * q,
        hub[1] + (y - hub[1]) * q,
        3,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.strokeStyle = VIZ_BURG_SOFT;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.strokeStyle = VIZ_LIME;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hub[0], hub[1], 15 + Math.sin(f * 0.2) * 2, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 4) {
    /* automation: 3-stage pipeline, moving token, done checks */
    const q = (f / 22) % 3;
    [0, 1, 2].forEach((i) => {
      const x = 20 + i * 56;
      ctx.strokeStyle = q > i + 0.5 ? VIZ_LIME : "rgba(255,255,255,0.18)";
      ctx.strokeRect(x, 60, 40, 120);
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      ctx.fillRect(x + 6, 72, 28, 6);
      ctx.fillRect(x + 6, 86, 20, 6);
      if (q > i + 0.5) {
        ctx.strokeStyle = VIZ_LIME;
        ctx.beginPath();
        ctx.moveTo(x + 12, 150);
        ctx.lineTo(x + 18, 158);
        ctx.lineTo(x + 30, 140);
        ctx.stroke();
      }
      if (i < 2) {
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.beginPath();
        ctx.moveTo(x + 40, 120);
        ctx.lineTo(x + 56, 120);
        ctx.stroke();
      }
    });
    const tx = 20 + Math.min(q, 2.999) * 56 + 20;
    ctx.fillStyle = VIZ_BURG_SOFT;
    ctx.beginPath();
    ctx.arc(tx, 120, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = VIZ_LIME;
    ctx.fillRect(20, 210, 152 * ((q + 0.001) / 3), 8);
  } else {
    /* 3D & AR: rotating wireframe cube */
    const a = f * 0.07;
    const b = f * 0.045;
    const pts: [number, number][] = [];
    for (let v = 0; v < 8; v++) {
      const x = v & 1 ? 1 : -1;
      const y = v & 2 ? 1 : -1;
      const z = v & 4 ? 1 : -1;
      const rx = x * Math.cos(a) - z * Math.sin(a);
      const rz = x * Math.sin(a) + z * Math.cos(a);
      const ry = y * Math.cos(b) - rz * Math.sin(b);
      const rz2 = y * Math.sin(b) + rz * Math.cos(b);
      const s = 74 / (3.2 + rz2);
      pts.push([96 + rx * s, 140 + ry * s]);
    }
    const edges = [
      [0, 1], [2, 3], [4, 5], [6, 7],
      [0, 2], [1, 3], [4, 6], [5, 7],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    ctx.strokeStyle = VIZ_LIME;
    ctx.lineWidth = 1.5;
    edges.forEach(([m, n]) => {
      ctx.beginPath();
      ctx.moveTo(pts[m][0], pts[m][1]);
      ctx.lineTo(pts[n][0], pts[n][1]);
      ctx.stroke();
    });
    pts.forEach(([x, y]) => {
      ctx.fillStyle = VIZ_BURG_SOFT;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

/* One orbiting panel: live viz texture + accent halo behind it */
function HoloPanel({ kind, accent }: { kind: number; accent: string }) {
  const last = useRef(-1);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = 256;
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }, []);
  useFrame(({ clock }) => {
    const frame = prefersReduced()
      ? 0
      : Math.floor(clock.getElapsedTime() * 10);
    if (frame === last.current) return;
    last.current = frame;
    const ctx = (texture.image as HTMLCanvasElement).getContext("2d");
    if (!ctx) return;
    drawViz(ctx, kind, frame);
    texture.needsUpdate = true;
  });
  return (
    <>
      <mesh>
        <planeGeometry args={[0.95, 1.25]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={0.94}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.03, 1.33]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

/* ── Service cards as orbiting holographic panels ───────────── */
function HoloRing({
  cards,
  progress,
}: {
  cards: HeroSceneCard[];
  progress: MotionValue<number>;
}) {
  const ring = useRef<THREE.Group>(null);
  const panels = useRef<(THREE.Group | null)[]>([]);
  const step = (Math.PI * 2) / cards.length;

  useFrame(({ clock }, delta) => {
    if (!ring.current) return;
    const idle = prefersReduced() ? 0 : clock.getElapsedTime() * 0.05;
    ring.current.rotation.y = progress.get() * 1.6 + idle;
    if (prefersReduced()) return;
    const t = clock.getElapsedTime();
    panels.current.forEach((p, i) => {
      if (p) p.position.y = Math.sin(t * 0.7 + i * 1.1) * 0.14;
    });
    void delta;
  });

  return (
    <group ref={ring} position={[1.9, 0.45, 0]}>
      {cards.map((card, i) => {
        const accent = i % 2 === 0 ? "#55b900" : "#a30d50";
        return (
          <group key={card.title} rotation={[0, i * step, 0]}>
            <group
              ref={(el) => {
                panels.current[i] = el;
              }}
              position={[0, 0, 3.1]}
            >
              <HoloPanel kind={i % 6} accent={accent} />
            </group>
          </group>
        );
      })}
    </group>
  );
}

/* ── Dust motes in the light ────────────────────────────────── */
function Dust({ count = 260 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 7;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current && !prefersReduced()) ref.current.rotation.y += delta * 0.015;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.025}
        color="#b0dc7e"
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/* ── Scroll-scrubbed camera walk (one time value drives it) ─── */
function Rig({ progress }: { progress: MotionValue<number> }) {
  const posCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.1, 0.6, 8.4),
        new THREE.Vector3(1.0, 0.5, 5.6),
        new THREE.Vector3(2.35, 0.62, 2.5),
      ]),
    [],
  );
  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.6, 0.2, 0),
        new THREE.Vector3(1.9, 0.15, 0),
        new THREE.Vector3(1.8, 0.35, -0.15),
      ]),
    [],
  );

  useFrame((state) => {
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1);
    const pos = posCurve.getPointAt(p);
    const look = lookCurve.getPointAt(p);
    const { pointer, camera, clock } = state;
    const idle = prefersReduced() ? 0 : clock.getElapsedTime();
    camera.position.set(
      pos.x + pointer.x * 0.25 + Math.sin(idle * 0.1) * 0.1,
      pos.y - pointer.y * 0.15 + Math.cos(idle * 0.13) * 0.05,
      pos.z,
    );
    camera.lookAt(look);
  });
  return null;
}

/* ── Walk-in hero: 320vh scrub, sticky 3D stage, 3 copy stops ── */
export default function HeroScene({
  cards,
  stops,
}: {
  cards: HeroSceneCard[];
  stops: [ReactNode, ReactNode, ReactNode];
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const eased = useSpring(scrollYProgress, {
    stiffness: 55,
    damping: 22,
    restDelta: 0.001,
  });
  const isReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const p = isReduced ? scrollYProgress : eased;

  const [stop, setStop] = useState(0);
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
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* poster-grade backdrop: never a black screen */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 45% at 70% 32%, rgba(85,185,0,0.26), transparent 70%), radial-gradient(45% 40% at 16% 82%, rgba(163,13,80,0.20), transparent 70%), linear-gradient(180deg, #0e1011 0%, #12140e 55%, #0e1011 100%)",
          }}
        />
        <div className="bg-grid-pattern absolute inset-0 opacity-60" aria-hidden />

        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0.1, 0.6, 8.4], fov: 40 }}
          gl={{ antialias: true, alpha: true }}
        >
          <fog attach="fog" args={["#0e1011", 8, 18]} />
          <ambientLight intensity={0.35} />
          <pointLight position={[4, 3, 2]} intensity={26} decay={2} color="#55b900" />
          <pointLight position={[-3, 2, -3]} intensity={30} decay={2} color="#a30d50" />
          <Suspense fallback={null}>
            <DevDesk />
            <HoloRing cards={cards} progress={p} />
            <Dust />
          </Suspense>
          <Rig progress={p} />
          <EffectComposer>
            <DepthOfField target={[1.9, 0.3, 0]} focalLength={0.04} bokehScale={2.6} />
            <Bloom intensity={0.85} luminanceThreshold={0.22} mipmapBlur />
            <Vignette offset={0.28} darkness={0.78} />
          </EffectComposer>
        </Canvas>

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
      </div>
    </section>
  );
}
