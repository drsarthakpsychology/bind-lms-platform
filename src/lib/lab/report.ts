/**
 * The lab report check. Rule-based on purpose, and honest about it: it can
 * see whether the parts of a report are there, whether the numbers match the
 * student's own results, and whether a conclusion and a limitation are
 * stated. It cannot judge how good the argument is, and the screen says so.
 * No AI calls.
 */
import type { ReportSection, ReportSpec, ReportText, RunSummary } from "./practical";

export const SECTIONS: { id: ReportSection; title: string; minWords: number }[] = [
  { id: "aim", title: "Aim", minWords: 8 },
  { id: "method", title: "Method", minWords: 25 },
  { id: "results", title: "Results", minWords: 15 },
  { id: "discussion", title: "Discussion", minWords: 25 },
];

/** How much of each section is kept with the run, in bytes (not letters: Gujarati and Hindi letters take three bytes each). */
export const REPORT_SECTION_BYTES = 4500;

/** Cut a text to at most `max` bytes of UTF-8 without splitting a letter. */
export function clipBytes(text: string, max: number): string {
  const enc = new TextEncoder();
  if (enc.encode(text).length <= max) return text;
  let out = "";
  let used = 0;
  for (const ch of text) {
    const size = enc.encode(ch).length;
    if (used + size > max) break;
    out += ch;
    used += size;
  }
  return out;
}

/** Sections too long to be kept whole with the run. */
export function clippedSections(text: ReportText): ReportSection[] {
  return SECTIONS.map((s) => s.id).filter((id) => clipBytes(text[id], REPORT_SECTION_BYTES) !== text[id]);
}

export const EMPTY_REPORT: ReportText = { aim: "", method: "", results: "", discussion: "" };

export type RubricGroup = "Structure" | "Numbers" | "Conclusion";

/** The rubric, shown before the student writes. */
export const RUBRIC: { id: string; group: RubricGroup; label: string }[] = [
  { id: "sections", group: "Structure", label: "All four sections are written" },
  { id: "aim", group: "Structure", label: "The aim names what was changed and what was measured" },
  { id: "method", group: "Structure", label: "The method gives the design, the trials and a control" },
  { id: "values", group: "Numbers", label: "The results give your numbers correctly" },
  { id: "stat", group: "Numbers", label: "The results name the statistic" },
  { id: "conclusion", group: "Conclusion", label: "The discussion says if the hypothesis was supported, and that fits your own data" },
  { id: "limit", group: "Conclusion", label: "The discussion gives a limitation" },
];

/** The section each rubric line is about ("sections" is about the whole report). */
export const RUBRIC_SECTION: Record<string, ReportSection | undefined> = { aim: "aim", method: "method", values: "results", stat: "results", conclusion: "discussion", limit: "discussion" };

/** The unit of a results number, from its label. Empty when it has none (t, df, d prime) or the label already says it. */
export function unitOf(label: string): string {
  return /^Mean for /.test(label) ? " ms" : /^Span /.test(label) ? " digits" : "";
}

/** Said on the screen, next to the result. */
export const REPORT_LIMITS = "This check looks for the parts of a report and for your own numbers. It cannot judge how well you explain or argue. Show the report to your teacher for that.";

export type RubricResult = { id: string; group: RubricGroup; label: string; met: boolean; feedback: string };
export type ReportGrade = { items: RubricResult[]; met: number; total: number };

export function wordCount(text: string): number {
  return (text.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'.-]*/gu) ?? []).length;
}

const lower = (t: string) => t.toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[\u2032\u2019']/g, "'");

/** True when the text holds any of the words (whole words, or phrases). */
export function mentions(text: string, words: readonly string[]): boolean {
  const t = ` ${lower(text).replace(/[^\p{L}\p{N}'%-]+/gu, " ")} `;
  return words.some((w) => {
    const k = lower(w).trim();
    return k.endsWith("*") ? new RegExp(`\\s${k.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(t) : t.includes(` ${k} `) || t.includes(` ${k}s `);
  });
}

/** Every number written in a text ("712 ms", "t(7) = 3.21", "-0.4", "1,250"). */
export function numbersIn(text: string): number[] {
  const t = lower(text).replace(/(\d),(\d{3})(?!\d)/g, "$1$2");
  return [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0])).filter((n) => Number.isFinite(n));
}

/**
 * Is this value reported? Right when a written number is within half a unit
 * of the last place, or 0.5%. The sign is not checked ("a drop of 33" and
 * "-33" both count), because students word differences both ways.
 */
export function reports(found: readonly number[], value: number, dp: number): boolean {
  const tol = Math.max(0.51 * 10 ** -dp, Math.abs(value) * 0.005);
  return found.some((n) => Math.abs(Math.abs(n) - Math.abs(value)) <= tol);
}

export type Stance = "for" | "against" | "none";

/** Does the text say the hypothesis was supported, not supported, or neither? */
export function stance(text: string): Stance {
  const t = lower(text);
  if (/(fail(ed|s)? to reject|retain(ed|s)?|accept(ed|s)?|cannot reject|could not reject|did not reject)\s+(the\s+)?null/.test(t)) return "against";
  if (/reject(ed|s)?\s+(the\s+)?null/.test(t)) return "for";
  if (/\b(not|no|never|n't|neither|fail(ed|s)? to)\s+(\w+\s+){0,3}(support|consistent|confirm|reliabl|significan|as predicted|in line)/.test(t)) return "against";
  if (/unsupported|against the hypothesis|contradict|no (clear |reliable |real |significant )?(effect|difference)|reject(ed|s)?\s+(the|my|our)\s+hypothesis/.test(t)) return "against";
  if (/support|consistent with|as predicted|confirm|in line with|reliabl|significan/.test(t)) return "for";
  return "none";
}

const LIMIT_WORDS = [
  "limit*", "weakness*", "small sample", "sample size", "only one", "one participant", "few trials", "more trials", "practice effect*", "order effect*", "fatigue", "tired", "device*", "screen", "phone", "distract*", "generalis*", "generaliz*", "confound*", "ceiling", "floor effect", "not controlled", "could not control", "uncontrolled", "noisy", "lighting", "touch", "internet", "larger sample", "bigger sample", "replicat*",
];

export function gradeReport(text: ReportText, spec: ReportSpec, s: RunSummary): ReportGrade {
  const items: RubricResult[] = [];
  const add = (id: string, met: boolean, feedback: string) => {
    const r = RUBRIC.find((x) => x.id === id)!;
    items.push({ ...r, met, feedback });
  };

  const short = SECTIONS.filter((sec) => wordCount(text[sec.id]) < sec.minWords);
  add("sections", short.length === 0, short.length ? `Too short: ${short.map((x) => `${x.title} (${wordCount(text[x.id])} words, write ${x.minWords} or more)`).join(", ")}.` : "All four sections are there.");

  const aimIv = mentions(text.aim, spec.ivWords);
  const aimDv = mentions(text.aim, spec.dvWords);
  add("aim", aimIv && aimDv, aimIv && aimDv ? "The aim names both." : !aimIv && !aimDv ? "Say what you changed between conditions and what you measured." : !aimIv ? "Say what was changed between the conditions." : "Say what was measured.");

  const missingMethod = spec.methodWords.filter((g) => !mentions(text.method, g.words)).map((g) => g.label);
  add("method", missingMethod.length === 0, missingMethod.length ? `Not found in the method: ${missingMethod.join(", ")}.` : "Design, trials and a control are all there.");

  const found = numbersIn(text.results);
  const need = spec.numbers(s);
  const missing = need.filter((n) => !reports(found, n.value, n.dp) && !(n.alt !== undefined && reports(found, n.alt, 0)));
  add("values", need.length > 0 && missing.length === 0, missing.length ? `Not found, or not matching your data: ${missing.map((n) => `${n.label} (yours is ${n.value.toFixed(n.dp)})`).join(", ")}.` : "Every number matches your data.");

  add("stat", mentions(text.results, spec.statWords), mentions(text.results, spec.statWords) ? "The statistic is named." : `Name the statistic you worked out (${spec.statWords[0]}).`);

  const want: Stance = spec.supported(s) ? "for" : "against";
  const got = stance(text.discussion);
  add(
    "conclusion",
    got === want,
    got === "none"
      ? "Say plainly if your results supported the hypothesis or not."
      : got === want
        ? "Your conclusion fits your data."
        : want === "for"
          ? `Your own numbers went the predicted way, but your discussion reads as not supported. ${spec.basis}`
          : `Your own numbers did not clearly support the hypothesis, but your discussion reads as supported. ${spec.basis}`,
  );

  add("limit", mentions(text.discussion, LIMIT_WORDS), mentions(text.discussion, LIMIT_WORDS) ? "A limitation is given." : "Add one thing that limits what this run can tell you (for example the number of trials, the device, or practice).");

  return { items, met: items.filter((i) => i.met).length, total: items.length };
}

/** The report as plain text, for copying to a teacher. */
export function reportAsText(title: string, text: ReportText): string {
  return [`Lab report: ${title}`, ...SECTIONS.map((sec) => `${sec.title}\n${text[sec.id].trim()}`)].join("\n\n");
}
