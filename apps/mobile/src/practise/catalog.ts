/**
 * What Practise holds on the phone: the five games, the other ways to play
 * them, and the practical tools that show once their switch is on. The names
 * and lines on the Practise tab come from the server (src/lib/practise/places.ts);
 * these are for search, for the icons and for a screen's own title.
 */
import type { ProgressTool, ToolId } from "./types";

export type Icon = "timer" | "scan" | "hospital" | "swords" | "door" | "sun" | "search" | "chat" | "gauge" | "wand" | "target" | "brain" | "book" | "trophy" | "list" | "again";

export type Entry = { id: string; title: string; line: string; href: string; icon: Icon; tool?: ProgressTool };

/** The five games, in the order Practise shows them, then Revise today and Exam practice. */
export const PLACES: Entry[] = [
  { id: "daily", title: "Daily case", line: "Work out the diagnosis", href: "/case/daily", icon: "sun" },
  { id: "clues", title: "Guess from clues", line: "Recognise it", href: "/case/detective", icon: "search", tool: "detective" },
  { id: "decisions", title: "Patient decisions", line: "Choose what to do", href: "/case/wwyd", icon: "chat", tool: "wwyd" },
  { id: "quiz", title: "Quick quiz", line: "Test your facts", href: "/game/quiz", icon: "target" },
  { id: "mse", title: "Mental state exam", line: "Name what you see", href: "/game/mse", icon: "scan" },
  { id: "revise", title: "Revise today", line: "Everything due again", href: "/game/revise", icon: "again" },
  { id: "exam", title: "Exam practice", line: "Questions, mock tests, interview", href: "/prep", icon: "list" },
];

/** Other ways to play, from a game's "Change topic" sheet. */
export const MORE_GAMES: Entry[] = [
  { id: "blitz", title: "Against the clock", line: "One minute. Beat your best.", href: "/game/blitz", icon: "timer" },
  { id: "duel", title: "Play a classmate", line: "Patients that look alike, at the same time.", href: "/game/duel", icon: "swords" },
  { id: "ward", title: "One patient, a whole week", line: "Your choices change the ending.", href: "/game/ward", icon: "hospital", tool: "ward" },
  { id: "escape", title: "Solve a case together", line: "With your team, or alone.", href: "/game/escape", icon: "door", tool: "escape" },
];

/** The case tools, by the id the case screen takes (/case/:id). The ones after the games wait behind their own switch on the server. */
export const CASE_TOOLS: (Entry & { kind: "daily" | "detective" | "tool"; toolId?: ToolId })[] = [
  { id: "daily", title: "Daily case", line: "Work out the diagnosis", href: "/case/daily", icon: "sun", kind: "daily" },
  { id: "detective", title: "Guess from clues", line: "Recognise it", href: "/case/detective", icon: "search", kind: "detective", tool: "detective" },
  { id: "wwyd", title: "Patient decisions", line: "Choose what to do", href: "/case/wwyd", icon: "chat", kind: "tool", toolId: "wwyd", tool: "wwyd" },
  { id: "judgment", title: "Judgment calls", line: "New facts change the odds.", href: "/case/judgment", icon: "gauge", kind: "tool", toolId: "judgment" },
  { id: "osce", title: "Practical exam", line: "One task, out loud, against the clock.", href: "/case/osce", icon: "timer", kind: "tool", toolId: "osce", tool: "osce" },
  { id: "mse-trainer", title: "Write the mental state exam", line: "Describe what you see before you label it.", href: "/case/mse-trainer", icon: "brain", kind: "tool", toolId: "mse-trainer", tool: "mse-small" },
  { id: "formulation", title: "Write the formulation", line: "Sort the 5 Ps, then the story of the case.", href: "/case/formulation", icon: "wand", kind: "tool", toolId: "formulation", tool: "formulation" },
  { id: "weak-spots", title: "Weak spots", line: "A short drill on what you miss most.", href: "/case/weak-spots", icon: "target", kind: "tool", toolId: "weak-spots" },
];

const ALL_ENTRIES: Entry[] = [...PLACES, ...MORE_GAMES, ...CASE_TOOLS];
/** A game's icon by the title its screen shows. */
export const iconOf = (title: string): Icon | undefined => ALL_ENTRIES.find((e) => e.title === title)?.icon;
export const caseTool = (id: string) => CASE_TOOLS.find((e) => e.id === id);
