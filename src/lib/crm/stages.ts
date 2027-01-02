/** The pipeline's stages and the shape of one person: safe in the browser (./people reads the database and is for the server). */

import { cameFromOf, crmDay, isDueDay, lostOf, stepOf, type CameFrom, type LostReason, type Step } from "@/lib/app-api/contract-crm";

/**
 * The stages as they are saved, in order. Students are "joined" and beyond. What an admin sees are the six steps of
 * contract-crm.ts (stepOf): nothing saved before is changed. "visit" needs 2027_01_02_crm.sql.
 */
export const STAGES = [
  { id: "new", label: "New enquiry" },
  { id: "contacted", label: "Contacted" },
  { id: "call_done", label: "Call done" },
  { id: "visit", label: "Visit or trial" },
  { id: "fee_shared", label: "Fee shared" },
  { id: "joined", label: "Joined" },
  { id: "no_reply", label: "No reply" },
  { id: "not_interested", label: "Not interested" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];
export const STAGE_LABEL = Object.fromEntries(STAGES.map((s) => [s.id, s.label])) as Record<StageId, string>;
export function isStage(v: string): v is StageId {
  return STAGES.some((s) => s.id === v);
}

export type Person = {
  key: string;
  email: string;
  name: string;
  phone: string | null;
  isStudent: boolean;
  isEnquiry: boolean;
  /** They asked (or asked again) and nobody has dealt with it yet, whatever the stage says (./new-enquiries). */
  newEnquiry?: boolean;
  stage: StageId;
  followUpAt: string | null;
  /** The latest time they asked. */
  enquiredAt: string | null;
  /** The first time they asked. */
  firstEnquiredAt?: string | null;
  source: string | null;
  /** Student account facts */
  studentId: string | null;
  signedIn: boolean;
  locked: boolean;
  setupDone: boolean;
  inviteSentAt: string | null;
  /** Contact facts */
  emailsSent: number;
  opened: boolean;
  replied: boolean;
  lastContactAt: string | null;
  contacted: boolean;
  /** Last moment on VIBHA (students): page time, lectures. */
  lastSeen: string | null;
  /** Marked paid (Pipeline, Mark paid). Null until then, or before the database step. */
  paidAt: string | null;
  paidAmount: number | null;
  /** Cohorts a student is in. */
  cohorts: Array<{ id: string; name: string }>;
  college: string | null;
  /** The latest enquiry message. */
  message: string | null;
  /** Chosen by an admin (2027_01_02_crm.sql). Left out: read from the source. */
  cameFrom?: string | null;
  lostReason?: string | null;
  lostAt?: string | null;
};

/** A saved stage for each step a person can be moved to. Paid comes with Mark paid. */
export const STAGE_OF_STEP = { new: "new", talked: "call_done", visit: "visit", price: "fee_shared", lost: "not_interested" } as const satisfies Record<Exclude<Step, "paid">, StageId>;
export const personStep = (p: Person): Step => stepOf({ stage: p.stage, paid: Boolean(p.paidAt), student: p.isStudent });
export const personFrom = (p: Person): CameFrom => cameFromOf(p.cameFrom, p.source);
export const personLost = (p: Person): LostReason | null => (personStep(p) === "lost" ? lostOf(p.stage, p.lostReason) : null);
/** The next day to call, YYYY-MM-DD in India. */
export const personNext = (p: Person): string | null => (p.followUpAt ? crmDay(p.followUpAt) : null);
/** Waits today: the day is today or over, or they asked and nobody has answered. */
export const waitsToday = (p: Person, today: string): boolean => Boolean(p.newEnquiry) || isDueDay(personNext(p), today);

/** Current time in ms (a plain function so render code stays lint-pure). */
export function nowMs(): number {
  return Date.now();
}
