/**
 * Clinic detective, case files: a full investigation. The student starts
 * with the referral, opens a limited number of documents (patient file,
 * nurse notes, a family call, an old prescription slip, a school report or
 * work letter, lab results, interviews), keeps a working list of
 * hypotheses, then names the diagnosis and the evidence that supports it.
 * The debrief walks the evidence chain.
 *
 * This file holds only shapes and numbers, so the browser and the app can
 * import it without carrying any case data. The cases live in
 * `./cases-*.ts` and are read on the server only.
 */

export type DocKind = "referral" | "opd" | "nurse" | "family" | "rx" | "school" | "work" | "lab" | "interview" | "scale" | "old-notes" | "police";

/** One document in a case file. `key`: a document the case turns on. */
export type CaseDoc = { id: string; kind: DocKind; title: string; from: string; lines: string[]; key?: boolean };

/** A finding the student may cite. `ok`: it supports the diagnosis. */
export type CaseClaim = { id: string; text: string; ok: boolean; doc: string; why: string };

export type CaseOption = { id: string; label: string; why: string };

export type CaseFile = {
  /** Stable id: answer history and progress are keyed on it. */
  id: string;
  /** Too close to another case: no longer dealt, but an open or past attempt still works. */
  retired?: boolean;
  title: string;
  patient: string;
  setting: string;
  /** Free at the start: who referred, why, and the complaint in their words. */
  opening: string[];
  docs: CaseDoc[];
  /** How many documents the student may open. */
  moves: number;
  options: CaseOption[];
  answer: string;
  claims: CaseClaim[];
  /** The evidence chain shown in the debrief, in reasoning order. */
  chain: { doc: string; finding: string; meaning: string }[];
  risk: string;
  formulation: string[];
  plan: string[];
  errors: string[];
  topic: string;
  level: 1 | 2 | 3 | 4 | 5;
};

/** What the browser gets at the start: no document text, no answer, no claims. */
export type CaseFileView = {
  id: string;
  title: string;
  patient: string;
  setting: string;
  opening: string[];
  docs: { id: string; kind: DocKind; title: string; from: string }[];
  moves: number;
  options: { id: string; label: string }[];
};

/** Claims as the browser sees them before grading. */
export type ClaimView = { id: string; text: string; doc: string };

export type CaseFileResult = {
  score: number;
  right: boolean;
  answer: string;
  parts: { diagnosis: number; evidence: number; files: number };
  options: CaseOption[];
  claims: (CaseClaim & { picked: boolean })[];
  chain: CaseFile["chain"];
  docs: CaseDoc[];
  opened: string[];
  hypotheses: string[];
  risk: string;
  formulation: string[];
  plan: string[];
  errors: string[];
};

export const CF_DX_POINTS = 50;
export const CF_CLAIM_POINTS = 10;
export const CF_MAX_CLAIMS = 4;
export const CF_KEY_POINTS = 5;
export const CF_MAX_HYPOTHESES = 3;
export const CF_MAX_SCORE = CF_DX_POINTS + CF_CLAIM_POINTS * CF_MAX_CLAIMS + CF_KEY_POINTS * 2;

/** Plain names for each kind of document. */
export const DOC_KIND_LABEL: Record<DocKind, string> = {
  referral: "Referral",
  opd: "Patient file",
  nurse: "Nurse notes",
  family: "Family call",
  rx: "Prescription slip",
  school: "School report",
  work: "Work letter",
  lab: "Lab results",
  interview: "Interview",
  scale: "Rating scale",
  "old-notes": "Old notes",
  police: "Police memo",
};
