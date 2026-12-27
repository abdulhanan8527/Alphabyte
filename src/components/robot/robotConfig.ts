import { MathUtils } from "three";

/**
 * Tunable motion limits and timing for the Alphabyte mascot rig.
 *
 * Tracking math is ported from BrandBot's `robot-core` (MIT, © 2026 Aidan
 * Zarski) — see public/models/ROBOT-LICENSE.md. Limits are clamped to this
 * brief's ranges, then deliberately widened and sped up: the head has to snap
 * to the cursor instead of drifting after it, so the damping is ~2× BrandBot's
 * and the limits sit between the brief's values and the upstream demo's.
 */
export const ROBOT_MOTION = {
  maxYaw: MathUtils.degToRad(40),
  maxPitch: MathUtils.degToRad(24),
  /* BrandBot's aim curve: tanh saturation toward the screen edges */
  aimGainYaw: 4.5,
  aimGainPitch: 3.8,
  aimScaleYaw: 1,
  aimScalePitch: 0.58,
  /* s⁻¹ — exponential damping coefficients, delta-time based */
  headDamping: 30,
  waistDamping: 20,
  armDamping: 1.2,
  /* rad/s — per-frame cap so a cursor jump never teleports the head */
  maxHeadSpeed: 26,
  /* irregular blink window and duration in seconds */
  blinkMin: 2.5,
  blinkMax: 7,
  blinkDuration: 0.22,
  /* arm gesture drift: retarget every 5–11 s */
  gestureMin: 5,
  gestureMax: 11,
} as const;

/** Alphabyte branding applied to the NEXBOT shell (configurator-verified). */
export const ROBOT_LOOK = {
  primary: "#0e1011",
  accent: "#a30d50",
  visor: "#b0b0b8",
  hands: "#77777e",
  eyes: "#55b900",
  /* >1 scalar on the eye decal so the lime reads through Bloom */
  eyeGain: 1.7,
  logoText: "ALPHABYTE",
  logoColor: "#f0f8e8",
} as const;

/**
 * Desk-local placement inside the hero's DevDesk group. The chair slot is the
 * only composition position visible across all three walk-in stops; the mascot
 * is turned ~45° toward the visiting camera so the visor and eyes stay readable
 * instead of being seen from behind.
 */
export const ROBOT_PLACEMENT = {
  position: [-0.42, 0.34, 0.66] as [number, number, number],
  rotation: [0.04, 1.03, 0] as [number, number, number],
  /* model is normalised to unit height, so this is the seated body height */
  scale: 1.25,
} as const;

export const ROBOT_MODEL_URL = "/models/alphabyte-robot.glb";

/**
 * Portrait phones see a ~19° horizontal FOV, so the landscape chair slot lands
 * off the left edge. There the bot is re-centred on the closing camera's aim
 * point and scaled down a notch so the whole silhouette stays in frame.
 */
export const ROBOT_PLACEMENT_PORTRAIT = {
  position: [-0.16, 0.34, 0.5] as [number, number, number],
  rotation: [0.04, 1.03, 0] as [number, number, number],
  scale: 1,
} as const;
