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
  { id: "clues", href: "/practice/detective", title: "Guess from clues", skill: "Recognise it", kind: "game", icon: "search" },
  { id: "decisions", href: "/practice/scenarios", title: "Patient decisions", skill: "Choose what to do", kind: "game", icon: "route" },
  { id: "quiz", href: "/games/quiz", title: "Quick quiz", skill: "Test your facts", kind: "game", icon: "target" },
  { id: "mse", href: "/games/mse", title: "Mental state exam", skill: "Name what you see", kind: "game", icon: "stethoscope" },
  { id: "revise", href: "/revise", title: "Revise today", skill: "Everything due again", kind: "revise", icon: "sparkles" },
  { id: "exam", href: "/prep", title: "Exam practice", skill: "Questions, mock tests, interview", kind: "exam", icon: "clipboardCheck" },
];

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
