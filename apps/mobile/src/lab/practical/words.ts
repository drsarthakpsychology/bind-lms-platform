import type { ReportGrade, ReportSection, StepCheck } from "./types";

export const wordCount = (text: string): number => (text.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'.-]*/gu) ?? []).length;
/** The section each rubric line is about, and the unit of a results number: as on the website (src/lib/lab/report.ts). */
export const RUBRIC_SECTION: Record<string, ReportSection | undefined> = { aim: "aim", method: "method", values: "results", stat: "results", conclusion: "discussion", limit: "discussion" };
export const unitOf = (label: string) => (/^Mean for /.test(label) ? " ms" : /^Span /.test(label) ? " digits" : "");
export const metIn = (g: ReportGrade, id: string) => g.items.find((i) => i.id === id)?.met === true;

/** What a wrong sum is told. */
export const SAID: Record<Exclude<StepCheck, "right">, (choice: boolean) => string> = {
  unreadable: () => "Type a number, like 12.5.",
  sign: () => "Right size, wrong sign. Check which number you took from which.",
  wrong: (choice) => (choice ? "Not that one. Look again, or open a hint." : "Not yet. Check your working, or open a hint."),
};
