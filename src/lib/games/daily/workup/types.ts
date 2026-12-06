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
  /** What it costs the family in rupees and how many days until the result. Defaults by kind and name (investigate.ts). */
  cost?: { rs: number; days: number };
  /** How much it adds to the thinking here: 2 high, 1 some, 0 low. Defaults to `need`. */
  yield?: 0 | 1 | 2;
  /** Set when leaving this test out is unsafe here; the text says why. */
  unsafeSkip?: string;
};

/** Someone to ask or something to read beyond the patient: an informant or a document. */
export type CollateralSource = {
  id: string;
  kind: "person" | "doc";
  /** Who it is or where it comes from ("His wife, Sana", "School report, Class 8"). */
  who: string;
  /** What the student asks or reads, as shown before it is opened. */
  label: string;
  /** What they learn. */
  text: string;
  /** Minutes it takes. */
  cost: number;
  /** 2 changes the picture, 1 adds something, 0 adds little. */
  yield: 0 | 1 | 2;
  why: string;
};

export type Collateral = { budget: number; sources: CollateralSource[] };

/** A differential as a clinician would hold it at one point: top three and rough confidence (they need not add to 100). */
export type IdealSnap = { ids: string[]; conf: number[]; why: string };

/** The consultant's path through the case, step by step, with why each step matters. */
export type Ideal = {
  /** The key history questions (area ids or follow-up ids), in a sensible order. */
  ask: { id: string; why: string }[];
  mse: { id: MseDomainId; why: string }[];
  /** Test ids worth ordering, most important first. */
  tests: { id: string; why: string }[];
  /** The differential expected after history (h), after the mental state (m) and after tests (t). */
  ddx: { h: IdealSnap; m: IdealSnap; t: IdealSnap };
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
  /** The ideal path (optional; cases without one keep the plain debrief). */
  ideal?: Ideal;
  /** Informants and documents to choose from, on their own time budget (optional). */
  collateral?: Collateral;
  /** Rupees the family can spend on tests (optional; worked out from the tests when missing). */
  testBudget?: number;
  /** No rupee budget or prices shown (a case set outside India). */
  noBudget?: boolean;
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
