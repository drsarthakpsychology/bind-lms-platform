import type { ClinicOpdListResult, ClinicOpdPrefsSummary } from "@/lib/app-api/contract";

/**
 * The OPD list and preferences words (website admin). The app keeps the same
 * rules in apps/mobile/src/clinic/opd-list.ts.
 */

/** Emails pasted one per line, or with commas, semicolons or spaces between them. Lower case, no repeats. */
export function parseEmails(text: string): { emails: string[]; bad: string[] } {
  const parts = [...new Set(text.split(/[\s,;]+/).map((x) => x.trim().replace(/^<|>$/g, "").toLowerCase()).filter(Boolean))];
  const ok = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  return { emails: parts.filter(ok), bad: parts.filter((e) => !ok(e)) };
}

/** "Added 23. Not found: a@b.com (no account). Not in this cohort: c@d.com." */
export function listResultLine(r: Pick<ClinicOpdListResult, "changed" | "notFound" | "notInCohort">, onList: boolean, bad: readonly string[] = []): string {
  const parts = [`${onList ? "Added" : "Taken off"} ${r.changed}.`];
  if (r.notFound.length) parts.push(`Not found: ${r.notFound.map((e) => `${e} (no account)`).join(", ")}.`);
  if (r.notInCohort?.length) parts.push(`Not in this cohort: ${r.notInCohort.join(", ")}.`);
  if (bad.length) parts.push(`Not an email: ${bad.join(", ")}.`);
  return parts.join(" ");
}

/** "On the OPD list: 23. Filled: 5. Waiting: 18." */
export function prefsSummaryLine(s: Pick<ClinicOpdPrefsSummary, "onList" | "filled" | "waiting">): string {
  return `On the OPD list: ${s.onList}. Filled: ${s.filled}. Waiting: ${s.waiting}.`;
}

/** The typed name must match the cohort's name (spacing and case do not count). Same rule as the server. */
export const nameMatches = (typed: string, name: string) => typed.trim().replace(/\s+/g, " ").toLowerCase() === name.trim().replace(/\s+/g, " ").toLowerCase();

export const CLEAR_WORDS = {
  title: "Clear OPD preferences and ask students to fill them again",
  open: "Clear OPD preferences",
  warn: (n: number, cohort: string) => `This deletes how long and which time for all ${n} ${n === 1 ? "student" : "students"} of ${cohort}. Students on the OPD list get a notice and an email to fill them again; others are not told. There is no Undo.`,
  type: (cohort: string) => `Type ${cohort} to confirm`,
  go: "Delete and ask again",
  done: (n: number, sent: number) => `Cleared for ${n} ${n === 1 ? "student" : "students"}. Notice sent to ${sent}.`,
};
