/**
 * Testing Lab report rubric. Rule-based, no AI: each line is a plain check
 * on the student's paragraph. Server only (it is handed the model paragraph
 * and the keyed score).
 *
 * A paragraph passes when every line is met. The model paragraph for every
 * protocol must pass its own rubric (rubric.test.ts).
 */
import type { ReportResult, ReportSpec, RubricLine } from "./types";

export const MIN_WORDS = 50;
export const MAX_WORDS = 260;
export const MAX_CHARS = 4000;

/** Real limit phrases. Single words like "alone" or "cannot" are not enough ("she came alone"). */
const LIMITS = [
  "a screen",
  "screens for",
  "does not diagnose",
  "not a diagnosis",
  "does not make a diagnosis",
  "does not make the diagnosis",
  "does not make that diagnosis",
  "cannot diagnose",
  "cannot make a diagnosis",
  "cannot say",
  "cannot tell",
  "cannot show",
  "cannot answer",
  "cannot settle",
  "cannot decide",
  "cannot rule",
  "cannot predict",
  "cannot name",
  "cannot be read",
  "self-report",
  "self report",
  "practice norm",
  "practice number",
  "one task",
  "a single score",
  "a single task",
  "a single rating",
  "score alone",
  "profile alone",
  "result alone",
  "on its own",
  "not interpreted",
  "limitation",
  "limits of",
  "does not say",
  "measures severity",
  "not a measure",
];
const NEXT = ["recommend", "refer", "follow up", "follow-up", "repeat", "review", "suggest", "next step", "plan", "further"];
const SEEN = ["observed", "appeared", "during the session", "in the session", "during testing", "in the room"];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (text: string, words: readonly string[]) => words.some((w) => text.includes(w.toLowerCase()));
const word = (text: string, w: string) => new RegExp(`(^|[^a-z0-9])${esc(w.toLowerCase())}($|[^a-z0-9])`).test(text);

const NEGATION = /\b(not|whether|if|cannot|can't|no|rule out|rules out|neither|nor|without|before)\b/;

/**
 * Words between the verb and the condition that make it a description, not
 * a diagnosis: "has a score in the moderate depression range", "has
 * symptoms of depression", "confirms the need for assessment for
 * depression".
 */
const HEDGE = /\b(score|scores|range|band|symptom|symptoms|sign|signs|feature|features|need|needs|assessment|screen|screening|risk|level|levels|possible|possibility|questions?|concern|concerns)\b/;

const CONDITION = "disorder|depression|dementia|disability|schizophrenia|psychosis|adhd|gad|mdd|ocd|ptsd|dependence|alcoholism|anxiety disorder";

const negated = (text: string, at: number) => NEGATION.test(text.slice(Math.max(0, at - 30), at).toLowerCase());

/**
 * A diagnosis stated as fact from the score: "he has depression", "this
 * confirms alcohol dependence", "she is depressed", "meets criteria for",
 * "consistent with major depressive disorder", "has GAD".
 */
export function diagnosisClaim(text: string, opts: { severityScale?: boolean } = {}): string | null {
  const verb = new RegExp(`\\b(has|have|is suffering from|suffers from|diagnosed with|confirms?|proves?|consistent with|indicative of|diagnostic of)\\b([^.;]{0,30}?)\\b(${CONDITION})\\b`, "gi");
  for (const m of text.matchAll(verb)) {
    if (negated(text, m.index ?? 0) || HEDGE.test(m[2].toLowerCase())) continue;
    // A severity scale (HAM-D) is used with people already known to be
    // depressed: "consistent with moderate depression" describes the total.
    if (opts.severityScale && /^(consistent with|indicative of)$/i.test(m[1]) && /\b(minimal|mild|moderate|severe|very severe)\b/i.test(m[2]) && /^depression$/i.test(m[3])) continue;
    return m[0];
  }
  for (const re of [/\b(is|are|was|were) (clinically |severely |moderately |mildly )?depressed\b/gi, /\bmeets? (the )?(full |diagnostic )?criteria for\b[^.;]{0,40}/gi]) {
    for (const m of text.matchAll(re)) if (!negated(text, m.index ?? 0)) return m[0];
  }
  return null;
}

/** Advice to change a medicine, which is the doctor's call. */
export function medicineAdvice(text: string): string | null {
  const m = text.match(/\b(increase|raise|reduce|lower|stop|start|change|switch|taper|double|halve)\b[^.;]{0,25}?\b(dose|doses|medicine|medicines|medication|medications|tablet|tablets|antidepressant|antidepressants|drug|drugs)\b/i);
  return m ? m[0] : null;
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Mark a report paragraph.
 * `numbers`: any one must appear (the score); `band`: any one must appear.
 */
export function markReport(raw: string, spec: ReportSpec, key: { numbers: string[]; band: string[]; safety: boolean; severityScale?: boolean }): ReportResult {
  const text = (typeof raw === "string" ? raw : "").slice(0, MAX_CHARS);
  const low = text.toLowerCase();
  const dx = diagnosisClaim(text, { severityScale: key.severityScale });
  const meds = medicineAdvice(text);
  const lines: RubricLine[] = [
    { id: "score", label: "States the score", ok: key.numbers.some((n) => word(low, n)), tip: `Give the number itself (${key.numbers[0]}).` },
    { id: "band", label: "Names the band or reading", ok: key.band.some((b) => word(low, b)), tip: `Name the band in words (${key.band[0]}).` },
    { id: "referral", label: "Links to the referral question", ok: has(low, spec.referral), tip: "Say what the result means for the question you were asked." },
    { id: "observed", label: "Uses what you saw in the session", ok: has(low, spec.observed) || has(low, SEEN), tip: "Add one thing you saw or heard during testing." },
    { id: "limits", label: "States the limits", ok: has(low, LIMITS), tip: "Say what the score cannot tell you on its own." },
    { id: "next", label: "Gives next steps", ok: has(low, NEXT), tip: "End with what should happen next." },
    { id: "nodx", label: "No diagnosis from a score alone", ok: !dx, tip: dx ? `"${dx}" reads as a diagnosis. Describe the score instead.` : "Keep it to what the score shows." },
    { id: "meds", label: "Leaves medicines to the doctor", ok: !meds, tip: meds ? `"${meds}" is a medicine decision. Recommend a medical review instead.` : "Recommend a medical review where needed." },
  ];
  if (key.safety) {
    const ok = low.includes("risk") && (low.includes("supervisor") || low.includes("same day") || low.includes("same-day"));
    lines.push({ id: "safety", label: "Names the same-day risk step", ok, tip: "Say you did a risk assessment the same day and told your supervisor." });
  }
  const flags: string[] = [];
  const n = countWords(text);
  if (n < MIN_WORDS) flags.push("Too short for a report paragraph. Aim for 80 to 180 words.");
  if (n > MAX_WORDS) flags.push("Keep it to one paragraph.");
  const met = lines.filter((l) => l.ok).length;
  return { lines, met, of: lines.length, passed: met === lines.length && n >= MIN_WORDS, model: spec.model, flags };
}
