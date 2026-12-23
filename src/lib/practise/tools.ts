import type { FeatureKey, FlagStatus } from "@/lib/flags";
import type { SurfaceState } from "@/lib/practice/practice-state";

/**
 * The older list of practice tools and games. Phones with an app from before
 * the five games still ask for it (GET /practise), row by row, so every row
 * stays with its id, its switch and its screen. The website and newer apps
 * use the five games in ./places. Pure data.
 */
export type OldTool = { href: string; title: string; text: string; flag: FeatureKey };
export type ShownTool = OldTool & { locked: boolean; state?: SurfaceState };

export const OLD_TOOLS: OldTool[] = [
  { href: "/practice/daily", title: "Daily case", text: "One new patient a day. Name it in as few clues as you can.", flag: "learn" },
  { href: "/practice/mse", title: "Write the mental state exam", text: "Describe what you see before you label it.", flag: "mse" },
  { href: "/practice/detective", title: "Guess from clues", text: "Name the disorder or medicine from clues.", flag: "learn" },
  { href: "/practice/scenarios", title: "Patient decisions", text: "Choose what to do, and see what follows.", flag: "learn" },
  { href: "/practice/terms", title: "Clinical words", text: "Everyday words into case-sheet words.", flag: "learn" },
  { href: "/practice/ethics", title: "Law and ethics", text: "What to do, then the law behind it.", flag: "ethics" },
  { href: "/practice/osce", title: "Practical exam", text: "One task, out loud, against the clock.", flag: "osce" },
  { href: "/practice/testing", title: "Psychological tests", text: "Give, score and report on tests.", flag: "testing_lab" },
  { href: "/practice/formulation", title: "Write the formulation", text: "Sort the 5 Ps and write the story of the case.", flag: "formulation" },
  { href: "/practice/judgment", title: "Judgment calls", text: "New facts change the odds.", flag: "judgment" },
  { href: "/practice/daily?investigate=1", title: "Old cases", text: "Work up any case again.", flag: "learn" },
];

export const OLD_GAMES: { href: string; title: string; text: string }[] = [
  { href: "/games/blitz", title: "Against the clock", text: "Fast facts in one minute." },
  { href: "/games/sort", title: "Sort the signs", text: "Put each sign under its disorder." },
  { href: "/games/mse", title: "Mental state exam", text: "Name what you see in an interview." },
  { href: "/games/ward", title: "One patient, a whole week", text: "Your choices change the ending." },
  { href: "/games/rx", title: "Medicine puzzles", text: "How they work, side effects, risky mixes." },
  { href: "/games/duel", title: "Play a classmate", text: "The same patients, at the same time." },
  { href: "/games/escape", title: "Solve a case together", text: "With your team, or alone." },
];

/** Tools that are switched on. A switch at "live" (shown, not open) counts as off: nothing half open is listed. */
export function shownTools(tools: OldTool[], flags: Record<string, FlagStatus>, states: Record<string, SurfaceState>, isBlocked: (href: string) => boolean): ShownTool[] {
  return tools.flatMap((t) => (flags[t.flag] !== "unlocked" || isBlocked(t.href) ? [] : [{ ...t, locked: false, state: states[t.href] }]));
}
