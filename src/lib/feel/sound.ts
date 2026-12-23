/**
 * Small soft sounds, made on the fly (Web Audio), so nothing is downloaded.
 * Only ever in answer to something the person just did, and only when the
 * sound switch is on (lib/feel/prefs).
 */
import { readFeel } from "./prefs";

export type Sound = "tap" | "pulse" | "good" | "bad" | "zap" | "whoosh";
let ctx: AudioContext | null = null;

function tone(c: AudioContext, t: number, freq: number, to: number, dur: number, type: OscillatorType, vol: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(c: AudioContext, t: number, dur: number, from: number, to: number, vol: number) {
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(c.destination);
  s.start(t);
}

/** Play a short sound, if sounds are switched on. */
export function playSound(kind: Sound): void {
  if (typeof window === "undefined" || !readFeel("sound")) return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime + 0.01;
    if (kind === "tap") tone(ctx, t, 720, 980, 0.06, "sine", 0.035);
    else if (kind === "pulse") tone(ctx, t, 420, 300, 0.16, "triangle", 0.07);
    else if (kind === "good") {
      tone(ctx, t, 660, 660, 0.12, "sine", 0.06);
      tone(ctx, t + 0.09, 990, 990, 0.18, "sine", 0.06);
    } else if (kind === "bad") tone(ctx, t, 220, 150, 0.22, "triangle", 0.06);
    else if (kind === "zap") {
      tone(ctx, t, 1400, 180, 0.12, "square", 0.025);
      noise(ctx, t, 0.12, 3000, 800, 0.05);
    } else noise(ctx, t, 0.35, 400, 2400, 0.06);
  } catch {
    /* audio is a nicety; never let it break a page */
  }
}
