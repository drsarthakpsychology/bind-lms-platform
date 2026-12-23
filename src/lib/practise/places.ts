import { blockedBy } from "@/lib/access/features";
import type { Access } from "@/components/navigation/v2-config";

/**
 * Practise: five games, Revise today and Exam practice (owner, 23 Dec 2026).
 * One list for the website, the menus and the phone app. `skill` says what
 * the game trains; it is the line under the name. Pure data.
 */
export type PlaceId = "daily" | "clues" | "decisions" | "quiz" | "mse" | "revise" | "exam";
export type Place = { id: PlaceId; href: string; title: string; skill: string; kind: "game" | "revise" | "exam"; /** Key into HUB_ICONS and NAV_ICONS. */ icon: string };

export const PLACES: readonly Place[] = [
  { id: "daily", href: "/practice/daily", title: "Daily case", skill: "Work out the diagnosis", kind: "game", icon: "sun" },
  { id: "clues", href: "/practice/detective", title: "Guess from clues", skill: "Recognise it", kind: "game", icon: "scan" },
  { id: "decisions", href: "/practice/scenarios", title: "Patient decisions", skill: "Choose what to do", kind: "game", icon: "route" },
  { id: "quiz", href: "/games/quiz", title: "Quick quiz", skill: "Test your facts", kind: "game", icon: "target" },
  { id: "mse", href: "/games/mse", title: "Mental state exam", skill: "Name what you see", kind: "game", icon: "stethoscope" },
  { id: "revise", href: "/revise", title: "Revise today", skill: "Everything due again", kind: "revise", icon: "sparkles" },
  { id: "exam", href: "/prep", title: "Exam practice", skill: "Questions, mock tests, interview", kind: "exam", icon: "clipboardCheck" },
];

/** Other ways to play one game, in its "Change topic" sheet. `needs`: a switch of its own. */
export type More = { id: string; label: string; line: string; href: string; needs?: string };
export const MORE: Partial<Record<PlaceId, { title: string; choices: readonly More[] }>> = {
  quiz: {
    title: "Other ways to play",
    choices: [
      { id: "clock", label: "Against the clock", line: "One minute. Beat your best.", href: "/games/blitz" },
      { id: "classmate", label: "Play a classmate", line: "The same patients, at the same time.", href: "/games/duel" },
    ],
  },
  decisions: {
    title: "Longer cases",
    choices: [
      { id: "week", label: "One patient, a whole week", line: "Your choices change the ending.", href: "/games/ward" },
      { id: "together", label: "Solve a case together", line: "With your team, or alone.", href: "/games/escape" },
    ],
  },
  // Writing the findings in your own words waits until its marking is checked.
  mse: { title: "Other ways to play", choices: [{ id: "write", label: "Write it yourself", line: "Describe what you see, then compare.", href: "/practice/mse", needs: "mse" }] },
};

/** The other ways this account may open for one game, or null. */
export function openMore(id: PlaceId, { blocked = [], flags = {} }: Access): { title: string; choices: More[] } | null {
  const m = MORE[id];
  const choices = m?.choices.filter((x) => (!x.needs || flags[x.needs] === "unlocked") && !blockedBy(x.href, blocked)) ?? [];
  return m && choices.length ? { title: m.title, choices } : null;
}

/** The places this account may open. All of them come with Study; lectures-only accounts have none. */
export function openPlaces({ scope = "full", showStudy = false, blocked = [] }: Access): Place[] {
  if (scope === "lectures_only" || !showStudy) return [];
  return PLACES.filter((p) => !blockedBy(p.href, blocked));
}

/**
 * Practical exam tools that wait for a clinician's check. Each stays out of
 * sight until its own switch is on; then it is a row in Exam practice.
 */
export const PRACTICAL: readonly { id: string; href: string; title: string; line: string; flag: string }[] = [
  { id: "osce", href: "/practice/osce", title: "Practical exam", line: "One task, out loud, against the clock", flag: "osce" },
  { id: "testing", href: "/practice/testing", title: "Psychological tests", line: "Give, score and report on a test", flag: "testing_lab" },
  { id: "formulation", href: "/practice/formulation", title: "Write the formulation", line: "Sort the 5 Ps, then the story of the case", flag: "formulation" },
  { id: "judgment", href: "/practice/judgment", title: "Judgment calls", line: "New facts change the odds", flag: "judgment" },
];
export function openPractical({ blocked = [], flags = {} }: Access): (typeof PRACTICAL)[number][] {
  return PRACTICAL.filter((p) => flags[p.flag] === "unlocked" && !blockedBy(p.href, blocked));
}
