/**
 * The Daily case as a full work-up, like discussing a real OPD case with the
 * consultant: referral and first look, history taking on a time budget, the
 * mental state examination, risk, tests, differentials, a 5 Ps formulation
 * and a plan within the psychologist's scope, then a debrief.
 *
 * A case carries this as an optional `workup` next to its classic clue
 * fields, so older app builds keep playing the clue game on the same ids.
 */

export const HISTORY_AREAS = ["complaint", "past", "medical", "family", "personal", "substance", "premorbid", "social", "collateral"] as const;
export type HistoryAreaId = (typeof HISTORY_AREAS)[number];

export const MSE_DOMAINS = ["appearance", "behaviour", "speech", "mood", "affect", "form", "content", "perception", "cognition", "insight"] as const;
export type MseDomainId = (typeof MSE_DOMAINS)[number];

export const RISK_AREAS = ["suicide", "others", "neglect", "vulnerability"] as const;
export type RiskAreaId = (typeof RISK_AREAS)[number];

export const RISK_LEVELS = ["low", "moderate", "high"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const FIVE_PS = ["presenting", "predisposing", "precipitating", "perpetuating", "protective"] as const;
export type FiveP = (typeof FIVE_PS)[number];

/** A question that only opens once its history area has been asked. `flag`: a red flag or deciding detail. */
export type FollowUp = { id: string; ask: string; text: string; flag?: boolean };

/** `yield`: 2 must ask in this case, 1 useful, 0 adds little here. */
export type HistoryArea = { text: string; yield: 0 | 1 | 2; follow?: FollowUp[] };

export type MseFinding = { text: string; abnormal: boolean };

export type Graded = { text: string; grade: "best" | "ok" | "unsafe"; why: string };

export type TestItem = {
  id: string;
  kind: "scale" | "lab" | "imaging" | "other";
  label: string;
  result: string;
  /** 2 needed here, 1 reasonable, 0 not needed now. */
  need: 0 | 1 | 2;
  why: string;
};

export type Factor = { id: string; text: string; p: FiveP };

export type PlanItem = { id: string; text: string; grade: "core" | "ok" | "avoid"; why: string };

export type GenoPerson = {
  id: string;
  label: string;
  sex: "m" | "f" | "x";
  /** 0 grandparents, 1 parents, 2 the patient's generation, 3 children. */
  gen: 0 | 1 | 2 | 3;
  patient?: boolean;
  dead?: boolean;
  /** A mental health or relevant medical history. */
  affected?: boolean;
};

/** `couple`: two ids; `kids`: their children (either parent may be missing from the drawing). */
export type GenoLink = { couple: [string, string]; kids: string[] };

export type Workup = {
  referral: {
    /** Who sent them ("Her family doctor in Maninagar"). */
    from: string;
    /** What the referral note asks. */
    reason: string;
    /** Why they came now. */
    whyNow: string;
    /** The patient walking in: appearance and behaviour as anyone in the room would see it. Paragraphs. */
    arrive: string[];
  };
  history: Record<HistoryAreaId, HistoryArea>;
  mse: Record<MseDomainId, MseFinding>;
  risk: {
    ask: Record<RiskAreaId, string>;
    level: RiskLevel;
    levelWhy: string;
    actions: Graded[];
  };
  tests: TestItem[];
  ddx: {
    /** Diagnosis ids offered for ranking; the answer and its look-alikes are always among them. */
    pool: string[];
    /** The look-alikes that should make the top three next to the answer. */
    key: string[];
    /** Why each pool item is or is not it (the case's differentials are used when missing here). */
    why: Record<string, string>;
  };
  factors: Factor[];
  plan: PlanItem[];
  debrief: {
    walk: string[];
    errors: string[];
    learn: string[];
    timeline: { when: string; what: string }[];
    genogram: { people: GenoPerson[]; links: GenoLink[] };
  };
};

/** Minutes for history taking, and what each question takes. */
export const HISTORY_BUDGET = 30;
export const AREA_COST: Record<HistoryAreaId, number> = { complaint: 6, past: 4, medical: 4, family: 4, personal: 4, substance: 4, premorbid: 4, social: 4, collateral: 6 };
export const FOLLOW_COST = 2;
/** MSE domains the student may examine, and tests they may order. */
export const MSE_PICKS = 6;
export const TEST_PICKS = 3;
