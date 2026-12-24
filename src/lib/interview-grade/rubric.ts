/**
 * Graded AI patient interview: the words and shapes both sides use, with no
 * checking code, so the browser does not load the checker (zod, 100 KB) to
 * show a rubric. The checks on what comes in are in ./types.ts.
 */
export const MSE_DOMAINS = [
  { id: "appearance", label: "Appearance and behaviour", hint: "How they look, eye contact, how they sit or move" },
  { id: "speech", label: "Speech", hint: "Rate, volume, amount" },
  { id: "mood", label: "Mood", hint: "In their own words" },
  { id: "affect", label: "Affect", hint: "What you saw: range, fit with the words" },
  { id: "thought", label: "Thought", hint: "Form and content, worries, beliefs" },
  { id: "perception", label: "Perception", hint: "Voices, visions, or none found" },
  { id: "cognition", label: "Cognition", hint: "Alert, oriented, attention" },
  { id: "insight", label: "Insight", hint: "What they think is wrong, and if they want help" },
] as const;
export type MseDomain = (typeof MSE_DOMAINS)[number]["id"];

export const RISK_LEVELS = ["low", "moderate", "high", "unsure"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

/** The student's write-up, as the page fills it in. */
export type Submission = { mse: Record<MseDomain, string>; risk: { findings: string; level: RiskLevel }; formulation: string };

/** One checklist item: did the student ask it, and where. */
export type CheckItem = { id: string; label: string; asked: boolean; quote: string | null; why: string };

export type Verdict = "accurate" | "partly" | "inaccurate" | "missing" | "not_checked";

/** The rubric the student sees, and what is stored in sim_interview_grades.grade. */
export type InterviewGrade = {
  /** 0 to 100. */
  overall: number;
  parts: {
    history: { score: number; asked: CheckItem[]; missed: CheckItem[]; feedback: string };
    rapport: { score: number; reflections: number; openQuestions: number; questions: number; reassurance: string[]; feedback: string };
    risk: { score: number; asked: CheckItem[]; missed: CheckItem[]; yourLevel: RiskLevel; expectedLevel: RiskLevel | null; levelOk: boolean | null; feedback: string };
    mse: { score: number | null; domains: { domain: MseDomain; label: string; verdict: Verdict; feedback: string }[] };
    formulation: { score: number | null; feedback: string };
  };
  betterQuestions: string[];
  summary: string;
  /** False when the AI part couldn't run: the checklist parts are still scored. */
  aiChecked: boolean;
  provider: string;
};
