import { topicOfDomain } from "@/lib/quick/types";
import type { Domain } from "@/lib/learn/concepts/types";
import type { Activity } from "./types";

/** Builders for the activities a module links to (each opens an existing game/drill). */
export const act = {
  lesson: (lessonId: string, title: string, why: string): Activity => ({ id: `lesson-${lessonId}`, title, why, href: `/prep/smart/play?lesson=${lessonId}`, kind: "lesson" }),
  /** The Coach's questions are asked in Quick quiz now, so that is the name shown. */
  coach: (domain: Domain, was: string, why: string): Activity => ({ id: `coach-${domain}`, title: was.replace(/^Coach: /, "Quick quiz: "), why: why.replace(/^Chai repeats /, "Brings back "), href: `/games/quiz?topic=${topicOfDomain(domain)}`, kind: "coach" }),
  /** The game's own name now, whatever the page called it. */
  detective: (_was: string, why: string): Activity => ({ id: "detective", title: "Guess from clues", why, href: "/practice/detective", kind: "detective" }),
  scenarios: (noteId: string, title: string, why: string): Activity => ({ id: `cases-${noteId}`, title, why, href: `/practice/scenarios?note=${noteId}`, kind: "scenarios" }),
  terms: (_was: string, why: string): Activity => ({ id: "terms", title: "Clinical words", why, href: "/games/quiz?topic=words", kind: "terms" }),
  notes: (noteId: string, title: string, why: string): Activity => ({ id: `note-${noteId}`, title, why, href: `/study/notes/${noteId}`, kind: "notes" }),
};
