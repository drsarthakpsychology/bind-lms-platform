/**
 * The Two-minute clinic patients as clue cases for Guess from clues: the same
 * case bank (src/lib/practice/clinic.ts), clue by clue, then the student says
 * what they would put first. The wrong answers are the other names on the
 * expert's own list, so each is a fair thought, and the answer card shows the
 * whole list, the next question to ask and the lesson. Server only.
 */
import { CLINICS, type ClinicPrompt } from "@/lib/practice/clinic";
import type { Case } from "./detective";

/** An expert's short note in brackets ("Alcohol dependence (morning shakes)") would give the answer away. */
export const plainName = (s: string) => s.replace(/\s*\([^()]*\)\s*$/, "").trim() || s;

export type ClinicCase = Omit<Case, "family" | "wrong"> & { family: "patient"; item: string; options: string[]; reveal: { list: string[]; next: string; lesson: string } };

function clinicCase(c: ClinicPrompt): ClinicCase | null {
  const options = c.expertDifferential.map(plainName).filter((x, i, a) => a.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
  if (options.length < 2 || c.clues.length < 3) return null;
  // Older cases have three clues: the fourth is the whole picture.
  const [a, b, d, e] = c.clues;
  return { item: `clinic:${c.id}`, answer: options[0]!, family: "patient", clues: [a!, b!, d!, e ?? c.line], options, reveal: { list: [...c.expertDifferential], next: c.expertNext, lesson: c.lesson } };
}

export const CLINIC_CASES: ClinicCase[] = CLINICS.map(clinicCase).filter((x): x is ClinicCase => !!x);
const BY_ITEM = new Map(CLINIC_CASES.map((c) => [c.item, c]));
export const clinicCaseBy = (item: string) => BY_ITEM.get(item);
