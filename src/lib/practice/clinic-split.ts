import type { ClinicPrompt } from "./clinic";

/**
 * A Two-minute clinic case in two parts, the way OSCE stations are split
 * (osce-split.ts): what the student sees while the clock runs (the one-liner)
 * and what is shown only after they compare (the expert's list, the next
 * question, the lesson). Pure. The website page and newer app builds
 * (?split=1) get only the first part; the second comes from the server once
 * the student compares or the clock runs out. Older app builds still get
 * whole cases from GET /practise/tools/two-minute.
 */
export type ClinicLine = Pick<ClinicPrompt, "id" | "line">;
/** The app's case list also shows the topic and the objective. */
export type ClinicStart = Pick<ClinicPrompt, "id" | "topic" | "objective" | "line">;
export type ClinicExpert = Pick<ClinicPrompt, "id" | "expertDifferential" | "expertNext" | "lesson">;

export function clinicLineOf(c: ClinicPrompt): ClinicLine {
  return { id: c.id, line: c.line };
}

export function clinicStartOf(c: ClinicPrompt): ClinicStart {
  return { id: c.id, topic: c.topic, objective: c.objective, line: c.line };
}

export function clinicExpertOf(c: ClinicPrompt): ClinicExpert {
  return { id: c.id, expertDifferential: [...c.expertDifferential], expertNext: c.expertNext, lesson: c.lesson };
}
