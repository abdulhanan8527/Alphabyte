import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import {
  ROBOT_LOOK,
  ROBOT_MOTION,
  ROBOT_MODEL_URL,
  ROBOT_PLACEMENT,
  ROBOT_PLACEMENT_PORTRAIT,
} from "./robotConfig";
import type { PointerState } from "./useRobotPointer";

/*
 * Alphabyte mascot — the NEXBOT character (CC0 1.0) bundled with the MIT
 * `brandbot` package, converted to a 220 KB meshopt .glb and re-rigged here.
 *
 * The pivot construction, arm calibration, cursor aim curve and blink timing
 * are a port of BrandBot's `robot-core` (MIT, © 2026 Aidan Zarski) so the
 * motion feels identical to the upstream demo — but it runs inside the hero's
 * existing R3F frame loop instead of starting a second WebGL renderer and a
 * second requestAnimationFrame loop. See public/models/ROBOT-LICENSE.md.
 */

/* Reused scratch objects — zero allocations in the frame loop */
const _v = new THREE.Vector3();
const _c = new THREE.Vector3();
const _headNdc = new THREE.Vector3();
const _axis = new THREE.Vector3();

type ArmRig = {
  shoulder: THREE.Group;
  elbow: THREE.Group | null;
  twist: THREE.Group | null;
  handRef: THREE.Object3D;
  side: number;
  raiseSign: number;
  outSign: number;
  bendSign: number;
  splaySign: number;
};

type Built = {
  root: THREE.Object3D;
  headPivot: THREE.Group | null;
  waistPivot: THREE.Group | null;
  armRigs: ArmRig[];
  eyeCanvas: HTMLCanvasElement;
  eyeTexture: THREE.CanvasTexture;
  owned: (THREE.Material | THREE.BufferGeometry | THREE.Texture)[];
  env: THREE.WebGLRenderTarget | null;
  pmrem: THREE.PMREMGenerator;
};

/* ── BrandBot rig helpers (ported) ────────────────────────────── */
const bboxOf = (n: THREE.Object3D) => new THREE.Box3().setFromObject(n);
const centerOf = (n: THREE.Object3D) =>
  bboxOf(n).getCenter(new THREE.Vector3());
const topOf = (n: THREE.Object3D) => {
  const b = bboxOf(n);
  return new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2);
};
const bottomOf = (n: THREE.Object3D) => {
  const b = bboxOf(n);
  return new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2);
};
/** First `Hand` mesh in a subtree (the pronation pivot needs a real mesh). */
const findMesh = (root: THREE.Object3D): THREE.Object3D | null => {
  let found: THREE.Object3D | null = null;
  root.traverse((o) => {
    if (!found && (o as THREE.Mesh).isMesh && /^Hand(_\d+)?$/.test(o.name)) found = o;
  });
  return found;
};

/** Re-parent `node` under a neutral Group placed at a world point. */
function pivotAt(node: THREE.Object3D, getPoint: () => THREE.Vector3) {
  const parent = node.parent!;
  parent.updateWorldMatrix(true, true);
  const pivot = new THREE.Group();
  parent.add(pivot);
  pivot.position.copy(parent.worldToLocal(getPoint().clone()));
  pivot.updateWorldMatrix(true, false);
  pivot.attach(node);
  return pivot;
}

/** Pivot whose local Y is aligned to a world direction (forearm pronation). */
function axialPivotAt(
  node: THREE.Object3D,
  getPoint: () => THREE.Vector3,
  getAxis: () => THREE.Vector3,
) {
  const parent = node.parent!;
  parent.updateWorldMatrix(true, true);
  const point = getPoint();
  const align = new THREE.Group();
  parent.add(align);
  align.position.copy(parent.worldToLocal(point.clone()));
  const inv = new THREE.Matrix4().copy(parent.matrixWorld).invert();
  const axisLocal = getAxis().clone().transformDirection(inv);
  align.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axisLocal);
  align.updateWorldMatrix(true, false);
  const pivot = new THREE.Group();
  align.add(pivot);
  pivot.updateWorldMatrix(true, false);
  pivot.attach(node);
  return pivot;
}

/** One arm is a mirrored instance, so probe each axis once for its sign. */
function calibrateRig(rig: ArmRig) {
  const probe = (setup?: () => void) => {
    rig.shoulder.rotation.set(0, 0, 0);
    rig.elbow?.rotation.set(0, 0, 0);
    setup?.();
    rig.shoulder.updateWorldMatrix(true, true);
    const c = bboxOf(rig.handRef).getCenter(new THREE.Vector3());
    rig.shoulder.rotation.set(0, 0, 0);
    rig.elbow?.rotation.set(0, 0, 0);
    rig.shoulder.updateWorldMatrix(true, true);
    return c;
  };
  const base = probe();
  const out = probe(() => {
    rig.shoulder.rotation.z = 0.4;
  });
  rig.outSign = (out.x - base.x) * rig.side > 0 ? 1 : -1;
  const raise = probe(() => {
    rig.shoulder.rotation.x = -0.4;
  });
  rig.raiseSign = raise.z - base.z + (raise.y - base.y) > 0 ? -1 : 1;
  if (rig.elbow) {
    const bend = probe(() => {
      rig.elbow!.rotation.x = -0.6;
    });
    rig.bendSign = bend.z - base.z + (bend.y - base.y) > 0 ? -1 : 1;
    const bent = probe(() => {
      rig.elbow!.rotation.x = rig.bendSign * 0.9;
    });
    const splay = probe(() => {
      rig.elbow!.rotation.x = rig.bendSign * 0.9;
      rig.elbow!.rotation.y = 0.4;
    });
    rig.splaySign = (splay.x - bent.x) * rig.side > 0 ? 1 : -1;
  }
}

/**
 * Largest mesh inside a node. `Body` is an empty group in this model (its
 * chest shell is the child mesh `mesh_17`), and DecalGeometry dereferences
 * `target.geometry.attributes` — handing it the empty node is what threw at
 * mount and took the whole hero Canvas down to the 2D fallback.
 */
function largestMesh(node: THREE.Object3D | null | undefined): THREE.Mesh | null {
  if (!node) return null;
  if ((node as THREE.Mesh).isMesh) return node as THREE.Mesh;
  let best: THREE.Mesh | null = null;
  let bestVol = 0;
  node.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const s = bboxOf(m).getSize(_v);
    const vol = s.x * s.y * s.z;
    if (vol > bestVol) {
      bestVol = vol;
      best = m;
    }
  });
  return best as THREE.Mesh | null;
}

/* ── LED dot-matrix eyes (ported drawEyes) ────────────────────── */
function drawEyes(canvas: HTMLCanvasElement, texture: THREE.CanvasTexture, squash = 0) {
  const g = canvas.getContext("2d");
  if (!g) return;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = ROBOT_LOOK.eyes;
  /* squash 0..1 collapses the dot rows — that is the blink */
  for (const cx of [102, 410]) {
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 7; col++) {
        if (((col - 3) / 3.4) ** 2 + ((row - 2) / 2.6) ** 2 > 1) continue;
        const x = cx + (col - 3) * 16;
        const y = 126 + (row - 2) * 16 * (1 - squash);
        g.beginPath();
        g.arc(x, y, 6.5 * (1 - squash * 0.35), 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  texture.needsUpdate = true;
}

function drawLogo(canvas: HTMLCanvasElement, texture: THREE.CanvasTexture) {
  const g = canvas.getContext("2d");
  if (!g) return;
  const size = canvas.width;
  g.clearRect(0, 0, size, size);
  g.fillStyle = ROBOT_LOOK.logoColor;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const words = ROBOT_LOOK.logoText.toUpperCase().split(/\s+/).slice(0, 3);
  let px = 110;
  do {
    g.font = `700 ${px}px Inter, -apple-system, sans-serif`;
    px -= 6;
  } while (words.some((w) => g.measureText(w).width > size * 0.86) && px > 30);
  const lh = px * 1.25;
  const y0 = size / 2 - ((words.length - 1) * lh) / 2;
  words.forEach((w, i) => g.fillText(w, size / 2, y0 + i * lh));
  texture.needsUpdate = true;
}

/* ── Desk-appropriate gesture pool (BrandBot pose shape, tuned) ── */
const GESTURES = [
  { raise: 0, out: 0.12, bend: 0.25, splay: 0.1, twist: 0.2 }, // hands forward, low (home)
  { raise: 0.04, out: 0.22, bend: 0.78, splay: 0.12, twist: 0.15 }, // hands raised, typing
  { raise: 0.02, out: 0.26, bend: 0.5, splay: 0.22, twist: 0.35 }, // open wide
];

/**
 * Build the rig once: clone the cached glTF (never mutate the loader cache),
 * normalise it to unit height, apply branded materials, add the eye/logo
 * decals, then attach head/waist/arm pivots.
 */
function buildRig(gltfScene: THREE.Object3D, gl: THREE.WebGLRenderer): Built {
  const owned: (THREE.Material | THREE.BufferGeometry | THREE.Texture)[] = [];
  const root = gltfScene.clone(true);

  /* Studio reflection environment: softbox strips on black (ported). Without
     it the metalness-1 visor renders as a black hole in this dark hero. */
  const pmrem = new THREE.PMREMGenerator(gl);
  let env: THREE.WebGLRenderTarget | null = null;
  {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(0x000000);
    const stripGeo = new THREE.PlaneGeometry(1, 1);
    const strips: [number, number, number, number, number, number][] = [
      [7, 7, 12, 0, 9, 2],
      [3, 9, 5, -8, 3, 0.5],
      [3, 9, 4, 8, 3, 0],
      [1.6, 7, 3.5, -5, 3, -6],
      [1.6, 7, 3.5, 6, 3, -6],
    ];
    const stripMats: THREE.MeshBasicMaterial[] = [];
    for (const [w, h, intensity, x, y, z] of strips) {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setScalar(intensity),
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(stripGeo, mat);
      m.scale.set(w, h, 1);
      m.position.set(x, y, z);
      m.lookAt(0, 1, 0);
      studio.add(m);
      stripMats.push(mat);
    }
    env = pmrem.fromScene(studio, 0.3);
    stripMats.forEach((m) => m.dispose());
    stripGeo.dispose();
  }

  /* Standard PBR, not MeshPhysical: the clearcoat lobe roughly doubles the
     fragment cost of every shell pixel, which mattered on software GL and
     low-end mobile GPUs. In this dark hero the sheen reads the same. */
  const materials = {
    primary: new THREE.MeshStandardMaterial({
      color: ROBOT_LOOK.primary,
      roughness: 0.34,
      metalness: 0.4,
      envMapIntensity: 1.15,
    }),
    joint: new THREE.MeshStandardMaterial({
      color: ROBOT_LOOK.accent,
      roughness: 0.35,
      metalness: 0.85,
      envMapIntensity: 1.2,
    }),
    visor: new THREE.MeshStandardMaterial({
      color: ROBOT_LOOK.visor,
      roughness: 0.07,
      metalness: 1,
      envMapIntensity: 1.6,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: ROBOT_LOOK.hands,
      roughness: 0.18,
      metalness: 1,
      envMapIntensity: 1.1,
    }),
  };
  for (const m of Object.values(materials)) {
    m.envMap = env.texture;
    owned.push(m);
  }

  /* ── normalise: unit height, centred in x/z, pelvis at y = 0 ── */
  const bot = root.getObjectByName("Bot") ?? root;
  const junk: THREE.Object3D[] = [];
  root.traverse((o) => {
    if ((o as THREE.Light).isLight || (o as THREE.Camera).isCamera) junk.push(o);
  });
  junk.forEach((o) => o.removeFromParent());

  let box = bboxOf(bot);
  bot.scale.multiplyScalar(1 / box.getSize(_v).y);
  bot.updateMatrixWorld(true);
  box = bboxOf(bot);
  _c.copy(box.getCenter(_v));
  bot.position.x -= _c.x;
  bot.position.z -= _c.z;
  bot.position.y -= box.min.y;
  bot.updateMatrixWorld(true);

  /* ── branded shell: joints in burgundy, face plate in chrome ── */
  bot.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.material = /Cylinder|Cube/.test(m.name) ? materials.joint : materials.primary;
  });
  const headMesh = bot.getObjectByName("Head_2") as THREE.Mesh | null;
  if (headMesh) headMesh.material = materials.visor;
  const bodyMesh = largestMesh(bot.getObjectByName("Body"));
  if (bodyMesh) bodyMesh.material = materials.primary;

  /* ── pivots ── */
  const headNode = bot.getObjectByName("Head") ?? headMesh;
  const headPivot = headNode ? pivotAt(headNode, () => centerOf(headNode)) : null;
  const topPart = bot.getObjectByName("Top_part");
  const waistPivot = topPart ? pivotAt(topPart, () => bottomOf(topPart)) : null;

  /* ── arms: roots are the `Hand LEFT` assemblies (loader dedupes names) ── */
  /* Annotated return type: TS control-flow analysis cannot see assignments
     made inside a traverse callback and would otherwise collapse these to
     `null`/`never`. */
  const findByName = (
    root: THREE.Object3D,
    re: RegExp,
    meshOnly = false,
  ): THREE.Object3D | null => {
    let found: THREE.Object3D | null = null;
    root.traverse((o) => {
      if (found) return;
      if (meshOnly && !(o as THREE.Mesh).isMesh) return;
      if (re.test(o.name)) found = o;
    });
    return found;
  };

  const armRigs: ArmRig[] = [];
  const armRoots: THREE.Object3D[] = [];
  bot.traverse((o) => {
    if (/^Hand_LEFT(_\d+)?$/.test(o.name)) armRoots.push(o);
  });
  for (const rootNode of armRoots) {
    const armNode = findByName(rootNode, /^arm(_\d+)?$/);
    const forearmNode = findByName(rootNode, /^forearm(_\d+)?$/);
    const elbowNode = findByName(rootNode, /^elbow(_\d+)?$/);
    if (!armNode) continue;
    const shoulderJoint = findByName(armNode, /^Cube_2(_\d+)?$/);
    const elbowRing = elbowNode?.children.find((ch) => /^Group(_\d+)?$/.test(ch.name));
    const shoulder = pivotAt(armNode, () =>
      shoulderJoint ? centerOf(shoulderJoint) : topOf(armNode),
    );
    const elbow = forearmNode
      ? pivotAt(forearmNode, () => (elbowRing ? centerOf(elbowRing) : topOf(forearmNode)))
      : null;
    const side = Math.sign(shoulder.getWorldPosition(_v).x) || 1;
    let twist: THREE.Group | null = null;
    const handMesh = findMesh(forearmNode ?? rootNode);
    if (forearmNode && handMesh) {
      const hand = handMesh;
      const elbowPoint = () => (elbowRing ? centerOf(elbowRing) : topOf(forearmNode));
      twist = axialPivotAt(forearmNode, elbowPoint, () =>
        _axis.copy(centerOf(hand)).sub(elbowPoint()).normalize(),
      );
    }
    const rig: ArmRig = {
      shoulder,
      elbow,
      twist,
      handRef: forearmNode ?? armNode,
      side,
      raiseSign: -1,
      outSign: 1,
      bendSign: -1,
      splaySign: 1,
    };
    calibrateRig(rig);
    armRigs.push(rig);
    rootNode.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (/^Hand(_\d+)?$/.test(m.name)) m.material = materials.chrome;
    });
  }

  /* ── decals: lime LED eyes on the visor, ALPHABYTE on the chest ── */
  const addDecal = (
    target: THREE.Mesh,
    position: THREE.Vector3,
    size: THREE.Vector3,
    material: THREE.Material,
  ) => {
    target.updateWorldMatrix(true, false);
    const geo = new DecalGeometry(target, position, new THREE.Euler(), size);
    geo.applyMatrix4(new THREE.Matrix4().copy(target.matrixWorld).invert());
    const decal = new THREE.Mesh(geo, material);
    decal.renderOrder = 1;
    target.add(decal);
    owned.push(geo, material);
    return decal;
  };

  const eyeCanvas = document.createElement("canvas");
  eyeCanvas.width = 512;
  eyeCanvas.height = 256;
  const eyeTexture = new THREE.CanvasTexture(eyeCanvas);
  eyeTexture.colorSpace = THREE.SRGBColorSpace;
  owned.push(eyeTexture);
  drawEyes(eyeCanvas, eyeTexture);

  if (headMesh) {
    const hb = bboxOf(headMesh);
    const hc = hb.getCenter(new THREE.Vector3());
    const hs = hb.getSize(new THREE.Vector3());
    addDecal(
      headMesh,
      new THREE.Vector3(hc.x, hc.y + hs.y * 0.06, hb.max.z),
      new THREE.Vector3(hs.x * 0.8, hs.x * 0.4, hs.z * 0.45),
      new THREE.MeshBasicMaterial({
        map: eyeTexture,
        /* >1 gain so the lime eyes survive Bloom's luminance threshold */
        color: new THREE.Color().setScalar(ROBOT_LOOK.eyeGain),
        transparent: true,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        depthWrite: false,
      }),
    );
  }

  if (bodyMesh) {
    const logoCanvas = document.createElement("canvas");
    logoCanvas.width = 512;
    logoCanvas.height = 512;
    const logoTexture = new THREE.CanvasTexture(logoCanvas);
    logoTexture.colorSpace = THREE.SRGBColorSpace;
    logoTexture.anisotropy = 8;
    owned.push(logoTexture);
    drawLogo(logoCanvas, logoTexture);
    const bb = bboxOf(bodyMesh);
    const bc = bb.getCenter(new THREE.Vector3());
    const bs = bb.getSize(new THREE.Vector3());
    addDecal(
      bodyMesh,
      new THREE.Vector3(bc.x, bc.y + bs.y * 0.12, bb.max.z),
      new THREE.Vector3(bs.x * 0.55, bs.x * 0.55, bs.z * 0.5),
      new THREE.MeshStandardMaterial({
        map: logoTexture,
        transparent: true,
        roughness: 0.5,
        metalness: 0.1,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        depthWrite: false,
      }),
    );
  }

  return { root, headPivot, waistPivot, armRigs, eyeCanvas, eyeTexture, owned, env, pmrem };
}

export default function RobotModel({
  pointer,
  onReady,
}: {
  pointer: RefObject<PointerState>;
  onReady?: () => void;
}) {
  const gl = useThree((s) => s.gl);
  /* Portrait phones get the re-centred, slightly smaller placement. */
  const narrow = useThree((s) => s.size.width < 700);
  const placement = narrow ? ROBOT_PLACEMENT_PORTRAIT : ROBOT_PLACEMENT;
  const gltf = useLoader(GLTFLoader, ROBOT_MODEL_URL, (loader) =>
    loader.setMeshoptDecoder(MeshoptDecoder),
  );

  /* One clone per component instance: the loader cache is never mutated, so
     remounts (Strict Mode, route changes) always rig a pristine graph. */
  const built = useMemo(() => buildRig(gltf.scene, gl), [gltf, gl]);
  /* The frame loop reads the rig through a ref: the React Compiler treats a
     useMemo value captured by a callback as render-scoped and then flags every
     three.js mutation below. Aliasing it per frame keeps the imperative R3F
     code intact without a lint suppression. */
  const rigRef = useRef<Built | null>(null);
  useEffect(() => {
    rigRef.current = built;
  }, [built]);

  useEffect(
    () => () => {
      built.owned.forEach((r) => r.dispose());
      built.env?.dispose();
      built.pmrem.dispose();
    },
    [built],
  );

  const reduced = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      reduced.current = mq.matches;
      if (mq.matches) drawEyes(built.eyeCanvas, built.eyeTexture, 0);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [built]);

  /* Hybrid devices keep a real mouse; pure touch never force-tracks */
  const coarse = useMemo(() => window.matchMedia("(pointer: coarse)").matches, []);

  /* Canvas rect is read at most twice a second, not every frame */
  const rect = useRef({ left: 0, top: 0, width: 1, height: 1, at: -1 });
  const state = useRef({ gesture: GESTURES[0], next: 4, blinkAt: 3, blinkT0: -1, waist: 0 });
  const readyFrames = useRef(0);

  useFrame((frame, delta) => {
    const built = rigRef.current;
    if (!built) return;
    /* Signal "first frames on screen" so the hero veil lifts once the robot
       is actually visible, not merely when the chunk mounted. */
    if (onReady && readyFrames.current < 3) {
      readyFrames.current += 1;
      if (readyFrames.current === 3) onReady();
    }
    const dt = Math.min(delta, 0.05);
    const t = frame.clock.getElapsedTime();
    const M = ROBOT_MOTION;
    const s = state.current;
    const head = built.headPivot;

    if (reduced.current) {
      /* static neutral pose: no tracking, blink, drift or gesture cycling */
      if (head) {
        head.rotation.y = THREE.MathUtils.damp(head.rotation.y, 0, M.headDamping, dt);
        head.rotation.x = THREE.MathUtils.damp(head.rotation.x, 0, M.headDamping, dt);
      }
      if (built.waistPivot) built.waistPivot.rotation.set(0, 0, 0);
      return;
    }

    /* ── cursor → canvas NDC (bounds cached, refreshed 2×/s) ── */
    const p = pointer.current;
    let px = 0;
    let py = 0;
    let active = false;
    if (p?.valid && !coarse) {
      const r = rect.current;
      if (t - r.at > 0.5) {
        const b = frame.gl.domElement.getBoundingClientRect();
        r.left = b.left;
        r.top = b.top;
        r.width = b.width || 1;
        r.height = b.height || 1;
        r.at = t;
      }
      px = ((p.x - r.left) / r.width) * 2 - 1;
      py = ((p.y - r.top) / r.height) * 2 - 1;
      active = true;
    }

    /* ── head aim: relative to the head's own screen position ── */
    let pitch = 0;
    if (head) {
      let yaw: number;
      if (active) {
        head.getWorldPosition(_headNdc).project(frame.camera);
        const hx = _headNdc.x;
        const hy = -_headNdc.y;
        yaw = Math.tanh((px - hx) * M.aimGainYaw) * M.aimScaleYaw;
        pitch = Math.tanh((py - hy) * M.aimGainPitch) * M.aimScalePitch;
      } else {
        /* no cursor: slow, bounded idle gaze */
        yaw = Math.sin(t * 0.5) * 0.14;
        pitch = Math.sin(t * 0.8) * 0.05;
      }
      yaw = THREE.MathUtils.clamp(yaw, -M.maxYaw, M.maxYaw);
      pitch = THREE.MathUtils.clamp(pitch, -M.maxPitch, M.maxPitch);
      const cap = M.maxHeadSpeed * dt;
      const step = (cur: number, target: number) => {
        const next = THREE.MathUtils.damp(cur, target, M.headDamping, dt);
        return cur + THREE.MathUtils.clamp(next - cur, -cap, cap);
      };
      head.rotation.y = step(head.rotation.y, yaw);
      head.rotation.x = step(head.rotation.x, pitch);
    }

    /* ── waist: planted, follows the gaze by a hair ── */
    const waist = built.waistPivot;
    if (waist) {
      s.waist = THREE.MathUtils.damp(s.waist, active ? px * 0.025 : 0, M.waistDamping, dt);
      waist.rotation.y =
        s.waist + Math.sin(t * 0.45) * 0.018 + Math.sin(t * 0.21 + 1.3) * 0.01;
      waist.rotation.z = Math.sin(t * 0.6 + 0.7) * 0.008;
      waist.rotation.x = pitch * 0.12;
    }

    /* ── blink: dot rows collapse over ~0.22 s, every 2.5–7 s ── */
    if (s.blinkT0 < 0 && t >= s.blinkAt) s.blinkT0 = t;
    if (s.blinkT0 >= 0) {
      const phase = (t - s.blinkT0) / M.blinkDuration;
      if (phase >= 1) {
        s.blinkT0 = -1;
        s.blinkAt = t + M.blinkMin + Math.random() * (M.blinkMax - M.blinkMin);
        drawEyes(built.eyeCanvas, built.eyeTexture, 0);
      } else {
        drawEyes(built.eyeCanvas, built.eyeTexture, Math.sin(Math.PI * phase));
      }
    }

    /* ── arms: slow drift between desk poses + a light typing sway ── */
    if (built.armRigs.length) {
      s.next -= dt;
      if (s.next <= 0) {
        s.next = M.gestureMin + Math.random() * (M.gestureMax - M.gestureMin);
        const pool = GESTURES.filter((g) => g !== s.gesture);
        s.gesture = pool[Math.floor(Math.random() * pool.length)];
      }
      const g = s.gesture;
      const swayRaise = Math.sin(t * 0.5) * 0.03;
      const swayOut = Math.sin(t * 0.4 + 1) * 0.02;
      const swayBend = Math.sin(t * 0.7 + 0.6) * 0.05;
      const type = Math.sin(t * 7.5) * 0.035;
      built.armRigs.forEach((rig, i) => {
        const d = (cur: number, target: number) =>
          THREE.MathUtils.damp(cur, target, M.armDamping, dt);
        rig.shoulder.rotation.x = d(
          rig.shoulder.rotation.x,
          rig.raiseSign * (g.raise + swayRaise + pitch * 0.22),
        );
        rig.shoulder.rotation.y = d(rig.shoulder.rotation.y, 0);
        rig.shoulder.rotation.z = d(rig.shoulder.rotation.z, rig.outSign * (g.out + swayOut));
        if (rig.elbow) {
          rig.elbow.rotation.x = d(
            rig.elbow.rotation.x,
            rig.bendSign * (g.bend + swayBend + (i % 2 ? type : -type)),
          );
          rig.elbow.rotation.y = d(rig.elbow.rotation.y, rig.splaySign * g.splay);
        }
        if (rig.twist) {
          const tw = g.twist + Math.sin(t * 0.45 + 1.7) * 0.1 + Math.sin(t * 1.1 + 0.4) * 0.05;
          rig.twist.rotation.y = THREE.MathUtils.damp(rig.twist.rotation.y, tw, M.armDamping, dt);
        }
      });
    }
  });

  return (
    <group
      position={placement.position}
      rotation={placement.rotation}
      scale={placement.scale}
    >
      {/* hides the leg-less cut where the pelvis meets the chair seat */}
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.19, 0.23, 0.13, 20]} />
        <meshStandardMaterial color="#0b0d0e" roughness={0.55} metalness={0.5} />
      </mesh>
      <primitive object={built.root} />
    </group>
  );
}
