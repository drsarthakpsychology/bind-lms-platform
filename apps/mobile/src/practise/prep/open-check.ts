import { checkPoints, type PointCheck } from "./key-words";
import type { SelfCheck, WrittenTry } from "./written";

export const firstCheck = (checks: PointCheck[] | null, total: number): SelfCheck => ({ ticks: checks?.flatMap((c, i) => (c.state === "seen" ? [i] : [])) ?? [], said: [], total, done: false });

/** The website's openCheck: looks again when the text changed, and keeps what the student said they wrote. */
export function openCheck(t: WrittenTry, points: readonly string[]): SelfCheck | null {
  const text = t.body?.v ?? "";
  const had = t.check;
  if (had && (had.v.done || !text.trim() || (t.body?.at ?? 0) <= had.at)) return null;
  const first = firstCheck(text.trim() ? checkPoints(points, text) : null, points.length);
  const said = had?.v.said ?? [];
  return { ...first, ticks: [...new Set([...first.ticks, ...said])].sort((a, b) => a - b), said: said.filter((i) => !first.ticks.includes(i)) };
}
