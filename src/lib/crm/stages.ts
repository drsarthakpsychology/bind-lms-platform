/** The pipeline's stages and the shape of one person: safe in the browser (./people reads the database and is for the server). */

/** Pipeline stages, in order. Students are "joined" and beyond. */
export const STAGES = [
  { id: "new", label: "New enquiry" },
  { id: "contacted", label: "Contacted" },
  { id: "call_done", label: "Call done" },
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
  enquiredAt: string | null;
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
};

/** Current time in ms (a plain function so render code stays lint-pure). */
export function nowMs(): number {
  return Date.now();
}
