import * as Device from "expo-device";
import { Platform } from "react-native";

export type MotionTier = {
  /** True on a low-end Android phone (about 2GB RAM or less, or Android 10 or older). */
  low: boolean;
  /** Multiply particle counts by this (bursts, confetti): 0.5 on low-end. */
  particles: number;
  /** Whether a sheet may scale the page behind it (Vaul's step back). Off on low-end. */
  pageBehind: boolean;
};

const GB = 1024 * 1024 * 1024;

/** At or under this much memory a phone counts as low-end (2GB phones report a little under or over 2GB). */
export const LOW_MEMORY = 2.2 * GB;
/** Android 10 is API level 29: this and older count as low-end. */
export const LOW_ANDROID = 29;

/**
 * The low-end rule (owner decision, round 12): only memory and Android
 * version decide. Screen density does not: an ordinary 720p phone gets the
 * full motion (slides, cards that open, content that settles in).
 * iPhones and the web are never low-end.
 */
export function isLowEnd({ os, mem, version }: { os: string; mem: number | null; version: number | string | undefined }): boolean {
  if (os !== "android") return false;
  const v = typeof version === "number" ? version : Number(version);
  return (mem !== null && Number.isFinite(mem) && mem > 0 && mem <= LOW_MEMORY) || (Number.isFinite(v) && v > 0 && v <= LOW_ANDROID);
}

/** The tier for a phone that is (or is not) low-end. */
export function tierFor(low: boolean): MotionTier {
  return { low, particles: low ? 0.5 : 1, pageBehind: !low };
}

function detect(): MotionTier {
  let mem: number | null = null;
  try {
    mem = Device.totalMemory ?? null;
  } catch {
    mem = null;
  }
  return tierFor(isLowEnd({ os: Platform.OS, mem, version: Platform.Version }));
}

let cached: MotionTier | undefined;

/**
 * How much motion this phone can carry (motion budget rule 8). Worked out
 * once per launch. Low-end: half the particles, no page-behind scale, no blur,
 * plain fades between screens; everything else stays. Reduce Motion is
 * separate (`useReducedMotion`).
 *
 *   const tier = useMotionTier();
 *   <Confetti count={Math.round(36 * tier.particles)} />
 */
export function useMotionTier(): MotionTier {
  if (!cached) cached = detect();
  return cached;
}

/** A particle count scaled for the tier, never below 1. */
export function scaled(n: number, tier: MotionTier): number {
  return Math.max(1, Math.round(n * tier.particles));
}
