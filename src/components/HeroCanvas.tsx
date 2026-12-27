"use client";

import { Suspense, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import RobotModel from "./robot/RobotModel";
import type { PointerState } from "./robot/useRobotPointer";

export type HeroSceneCard = { title: string; tag?: string; icon?: ReactNode };

/* Evaluated once — never inside the render loop */
let reducedCache: boolean | null = null;
function prefersReduced() {
  if (reducedCache === null)
    reducedCache = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
  return reducedCache;
}

/* ── Mascot stage: hover pad + robot ────────────────────────── */
function RobotStage({
  pointer,
  onReady,
}: {
  pointer: RefObject<PointerState>;
  onReady?: () => void;
}) {
  return (
    <group position={[1.9, -0.55, 0]} rotation={[0, -0.55, 0]}>
      {/* hover pad: anchors the leg-less bust and reads as a holo projector */}
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.62, 0.74, 0.08, 40]} />
        <meshStandardMaterial color="#101309" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.67, 48]} />
        <meshBasicMaterial color="#5ee600" toneMapped={false} />
      </mesh>
      <pointLight
        position={[0, 0.6, 0.5]}
        intensity={6}
        distance={3.4}
        decay={2}
        color="#5ee600"
      />

      {/* Alphabyte mascot, standing on the pad and tracking the cursor */}
      <RobotModel pointer={pointer} onReady={onReady} />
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

  useFrame(({ clock }) => {
    if (!ring.current) return;
    const reduced = prefersReduced();
    const idle = reduced ? 0 : clock.getElapsedTime() * 0.05;
    ring.current.rotation.y = progress.get() * 1.6 + idle;
    if (reduced) return;
    const t = clock.getElapsedTime();
    panels.current.forEach((p, i) => {
      if (p) p.position.y = Math.sin(t * 0.7 + i * 1.1) * 0.14;
    });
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
    if (ref.current && !prefersReduced())
      ref.current.rotation.y += delta * 0.015;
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
        new THREE.Vector3(3.15, 1.05, 3.7),
      ]),
    [],
  );
  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.6, 0.2, 0),
        new THREE.Vector3(1.9, 0.15, 0),
        new THREE.Vector3(1.9, 0.6, 0),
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

/* ── The WebGL stage: lazy chunk, cheap on mobile ───────────── */
export default function HeroCanvas({
  cards,
  progress,
  pointer,
  onReady,
}: {
  cards: HeroSceneCard[];
  progress: MotionValue<number>;
  pointer: RefObject<PointerState>;
  onReady?: () => void;
}) {
  /* Full postprocessing only on fine-pointer, motion-allowed devices */
  const [heavy] = useState(
    () =>
      !window.matchMedia("(pointer: coarse)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0.1, 0.6, 8.4], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#0e1011", 8, 18]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 3, 2]} intensity={26} decay={2} color="#5ee600" />
      <pointLight position={[-3, 2, -3]} intensity={30} decay={2} color="#a30d50" />
      <Suspense fallback={null}>
        <RobotStage pointer={pointer} onReady={onReady} />
        <HoloRing cards={cards} progress={progress} />
        <Dust />
      </Suspense>
      <Rig progress={progress} />
      {heavy && (
        <EffectComposer>
          <Bloom intensity={0.7} luminanceThreshold={0.3} mipmapBlur />
          <Vignette offset={0.3} darkness={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
