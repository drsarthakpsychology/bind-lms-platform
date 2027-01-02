import type { CameFrom, LostReason, Step } from "@/api/contract-crm";
import type { AdminAlertKind, AdminPushKind } from "@/api/contract";
/**
 * The shapes the admin screens read. The server's own types are in
 * ./contract.ts (copied from src/lib/app-api/contract-practise-admin.ts);
 * ./safe.ts turns each answer into these, filling anything missing, so a
 * screen never reads raw server JSON. Every route the screens call is built
 * (docs/app/API_CONTRACT_PRACTISE_ADMIN.md, section 4).
 */

/* ------------------------------------------------------------- login link */

export type LoginLinkResult = { sent: boolean; emailed?: boolean; /** The link, so an admin can paste it into WhatsApp (the server does not send it yet). */ url?: string | null; expiresAt?: string | null };

/* ------------------------------------------------------------------ inbox */

export type InboxKind = "email" | "enquiry" | "doubt" | "concern";
export type InboxItem = { id: string; kind: InboxKind; from: string; email: string; subject: string; preview: string; at: string; unread: boolean; studentId: string | null; /** The screen a tap opens. */ href?: string };
export type InboxList = { items: InboxItem[]; unread: number };
export type InboxMessage = { id: string; from: string; mine: boolean; body: string; at: string };
export type InboxThread = { id: string; kind: InboxKind; subject: string; from: string; email: string; phone: string | null; studentId: string | null; messages: InboxMessage[] };
export type InboxReplyBody = { text: string };

/* ----------------------------------------------------------------- review */

export type Submission = {
  id: string;
  studentId: string;
  studentName: string;
  assignment: string;
  course: string;
  submittedAt: string;
  /** Waiting for a reviewer, or decided (approved, returned, do it again, not accepted). */
  status: "pending" | "graded";
  /** What the reviewer did with it: approved as is, returned with feedback (old), do it again, or not accepted. */
  reviewed?: "approved" | "returned" | "redo" | "rejected" | null;
  /** The task words (new servers): sent, redo, accepted, rejected or returned. */
  state?: "sent" | "redo" | "accepted" | "rejected" | "returned";
  /** A link task's checked link, and the LinkedIn name in it. */
  link?: { url: string; handle: string | null } | null;
  grade: number | null;
  maxGrade: number;
  feedback: string | null;
  /** The student's text answer, or a file name. */
  answer: string;
  file: string | null;
  files?: { id: string; name: string; format: string | null }[];
  hasAudio?: boolean;
  late?: boolean;
  lesson?: string | null;
};
export type SubmissionList = { items: Submission[]; pending: number; canWrite?: boolean };
/** A roster row as the app reads it: an unknown state word from a newer server reads as "unknown" (shown, never decided on). */
export type TaskRow = Omit<import("./contract").AdminTaskRow, "state"> & { state: import("./contract").AdminTaskRow["state"] | "unknown" };
export type LectureReview = Omit<import("./contract").AdminLectureReview, "items"> & { items: TaskRow[] };
/** One lecture with a task, and its counts (from GET /admin/submissions/courses/:courseId). */
export type TaskLecture = { lessonId: string; title: string; courseId: string; courseTitle: string; task: import("./contract").AdminLectureTask; stats: import("./contract").AdminTaskStats };
/** POST /admin/submissions/:id/grade (the website's Return feedback; the score is optional). */
export type GradeBody = { feedback: string; score: number | null };

export type SignOff = { id: string; studentId: string; studentName: string; studentEmail: string; activity: string; hours: number; date: string; supervisor: string | null; competency: string | null; status: "requested" | "signed" | "rejected" };
export type SignOffList = { items: SignOff[]; canWrite: boolean };
export type SignOffBody = { decision: "signed" | "rejected" };

/* ---------------------------------------------------------------- cohorts */

export type CohortStatus = "upcoming" | "active" | "ended";
export type CohortRow = { id: string; name: string; status: CohortStatus; course: string | null; members: number; lectures: number; /** Share of lectures finished, all members. */ pct: number; activeWeek: number; behind: number; never: number; starts: string | null; ends: string | null };
export type CohortList = { items: CohortRow[] };
export type CohortMember = { id: string; name: string; rollNumber: string | null; account: string; presence: "now" | "today" | "week" | "quiet" | "never"; lastSeen: string | null; done: number; available: number };
export type CohortDetail = CohortRow & { people: CohortMember[]; messages: { batchId: string; title: string; sentAt: string; total: number; opened: number }[]; hoursWeek: number; sessions: { title: string; at: string }[]; /** When it was marked completed; null when not; undefined from older servers. */ completedAt?: string | null };

/* ----------------------------------------------------------------- people */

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

export type PersonRow = {
  key: string;
  name: string;
  email: string;
  phone: string | null;
  stage: StageId;
  followUpAt: string | null;
  enquiredAt: string | null;
  source: string | null;
  /** Has a student account and has signed in. */
  isStudent: boolean;
  lastTouch: string | null;
  /** The invitation (login) email went out. */
  invitedAt: string | null;
  paid: boolean;
  /** From the server's People list (GET /admin/people). */
  college?: string | null;
  cohorts?: { id: string; name: string }[];
  message?: string | null;
  whatsappUrl?: string | null;
  paidAt?: string | null;
  paidAmount?: number | null;
  studentId?: string | null;
  /** The six steps, where they came from, why they were lost (contract-crm.ts). Undefined from an older server. */
  step?: Step;
  from?: CameFrom;
  lost?: LostReason | null;
  fresh?: boolean;
};

/** The quick views of the pipeline (the website's People views on agent/admincert). */
export const PEOPLE_VIEWS = [
  { id: "all", label: "Everyone" },
  { id: "not_paid", label: "Not paid yet" },
  { id: "invited", label: "Invited, not joined" },
  { id: "not_converted", label: "Enquired, not converted" },
  { id: "quiet", label: "Went quiet" },
  { id: "joined", label: "Joined" },
] as const;
export type PeopleView = (typeof PEOPLE_VIEWS)[number]["id"];
export type NoteBody = { text: string };
export type PaidBody = { paid: boolean };
export type BulkContactBody = { keys: string[]; subject: string; text: string };
export type BulkContactResult = { sent: number; failed: number; /** Over today's allowance: goes out with Send waiting emails. */ queued?: number; noEmail?: number; /** Already had this email: not sent again. */ alreadySent?: number };
export type PeopleList = {
  items: PersonRow[];
  /** How many each quick view holds (from the server); counted here when missing. */
  counts?: Partial<Record<PeopleView, number>>;
  total?: number;
  paymentReady?: boolean;
  followUpsDue?: number;
  /** The database step for the source, Visit or trial and the reason is in. */
  crmReady?: boolean;
  waiting?: number;
  allowance?: { configured: boolean; limit: number; left: number };
  mergeFields?: { key: string; label: string }[];
  canWrite?: boolean;
};
export type PersonEvent = { title: string; body: string | null; at: string; tone: "ok" | "info" | "warn" | "quiet" };
export type PersonDetail = PersonRow & { facts: { label: string; value: string }[]; timeline: PersonEvent[]; studentId: string | null };
export type MoveStageBody = { stage: StageId; followUpAt?: string | null; note?: string };

export type Enquiry = { id: string; personKey: string; name: string; email: string; phone: string | null; message: string; at: string; answered: boolean; source: string | null };
export type EnquiryList = { items: Enquiry[] };

/* ----------------------------------------------------------- certificates */

export const CERT_KINDS = ["completion", "provisional", "recognition", "custom"] as const;
export type CertKind = (typeof CERT_KINDS)[number];
/** The website's KIND_DEFAULTS (src/lib/certificates/kinds.ts). */
export const KIND_DEFAULTS: Record<CertKind, { label: string; heading: string; lead: string; connector: string; titleHint: string; needsExpiry: boolean; about: string }> = {
  completion: { label: "Completion", heading: "Certificate of Completion", lead: "This is to certify that", connector: "has successfully completed", titleHint: "Foundations of Clinical Psychology", needsExpiry: false, about: "For finishing a course or module." },
  provisional: { label: "Provisional", heading: "Provisional Certificate", lead: "This is to certify that", connector: "has provisionally completed", titleHint: "Foundations of Clinical Psychology", needsExpiry: true, about: "Until the final one is ready. Runs out on a date you pick." },
  recognition: { label: "Special recognition", heading: "Special Recognition", lead: "This recognises", connector: "for", titleHint: "Outstanding contribution to the batch", needsExpiry: false, about: "For something a student did well." },
  custom: { label: "Custom", heading: "Certificate", lead: "This is presented to", connector: "for", titleHint: "Certificate title", needsExpiry: false, about: "Your own wording." },
};

export type CertStatus = "valid" | "provisional" | "expired" | "revoked" | "not_issued" | "draft";
export type CertRow = { credentialId: string; title: string; kind: CertKind | "badge"; replacedBy?: string | null; recipient: string; recipientId: string; issuedAt: string; expiresAt: string | null; status: CertStatus; emailStatus: "sent" | "queued" | "failed" | "not_sent"; revokedAt: string | null; revokeReason: string | null;
  /** From the server's Issued list (GET /admin/certificates/issued). */
  statusLine?: string | null;
  typeLabel?: string | null;
  verifyUrl?: string | null;
  canCorrect?: boolean;
  isDraft?: boolean;
  hasPdf?: boolean;
  email?: string | null;
  roll?: string | null;
};
export type CertificateList = {
  items: CertRow[];
  ready: boolean;
  total?: number;
  nextCursor?: string | null;
  /** Certificate emails waiting for tomorrow's allowance. */
  waiting?: number;
  emailOn?: boolean;
  canWrite?: boolean;
  counts?: { certificate: number; badge: number };
  cohorts?: { id: string; name: string }[];
};

export type StudioSignatory = { name: string; role: string; signatureFrom?: string | null };
/** online: the certificate says "Joined online". Not set on a correction: stays as it was. */
export type StudioRecipient = { userId: string; name: string; online?: boolean };
/** The website's StudioIssueInput (src/lib/certificates/issue-input.ts). */
export type StudioIssueInput = {
  kind: CertKind;
  title: string;
  heading?: string;
  lead?: string;
  connector?: string;
  citation?: string;
  courseId?: string | null;
  courseLabel?: string;
  moduleLabel?: string;
  /** yyyy-mm-dd */
  issuedOn: string;
  /** yyyy-mm-dd; required for provisional. */
  expiresOn?: string | null;
  signatories: StudioSignatory[];
  recipients: StudioRecipient[];
  cohortId?: string | null;
  email: boolean;
  /** A correction: the certificate this one replaces (the old one is revoked and points here). */
  replaces?: string | null;
};
export type StudioOptions = { signatories: StudioSignatory[]; signatures: SignatureImage[]; emailReady: boolean; emailLeft?: number | null; ready?: boolean; today?: string | null; courses?: { id: string; title: string }[] };
export type IssueResult = { issued: number; emailed: number; queued: number; ids: string[]; skipped?: number };
/** GET /admin/badges, as the screens show it. */
export type BadgeRow = { id: string; title: string; about: string; enabled: boolean; issued: number; automatic: boolean };
export type BadgeList = { items: BadgeRow[]; canWrite: boolean; maxRecipients: number };
export type RevokeBody = { reason: string };
/** A rule the type form can edit (the website's AchievementRequirement). */
export type TypeRule =
  | { kind: "module_complete"; module: string }
  | { kind: "sections_read"; module: string; count: number }
  | { kind: "xp"; min: number }
  | { kind: "watch_seconds"; min: number }
  | { kind: "course_complete"; course_id: string }
  | { kind: "module_tests_passed" };
export type RuleKind = TypeRule["kind"];
/** GET /admin/certificates/types, one row. */
export type CertType = { id: string; type: "badge" | "certificate"; title: string; description: string | null; tone: string; enabled: boolean; issued: number; ruleText: string; rule: TypeRule | null; madeForYou: boolean; hasSignature: boolean; signatureLabel: string | null };
export type CertTypeList = { items: CertType[]; rules: { id: RuleKind; label: string }[]; tones: string[]; modules: { id: string; title: string }[]; courses: { id: string; title: string }[]; canWrite: boolean };
export type CertTypeBody = { type: "badge" | "certificate"; title: string; description?: string; tone?: string; rule: TypeRule };
export type SignatureImage = { id: string; label: string; url: string | null };
/** GET /admin/certificates/settings */
export type StudioSettings = { signatories: StudioSignatory[]; signatures: SignatureImage[]; email: { configured: boolean; limit: number; sentToday: number; waiting: number }; canWrite: boolean };
/** A certificate for someone without an account. */
export type AnyoneInput = { name: string; email: string; phone?: string | null; title: string; paragraph: string; heading?: string; lead?: string; issuedOn?: string; signatureFrom?: string | null; online?: boolean; emailIt?: boolean };
export type AnyoneResult = { credentialId: string; verifyUrl: string; linkedStudent: string | null; emailNote: string | null };

/* ------------------------------------------------------------------ forms */

export type FormRow = { id: string; title: string; responses: number; open: boolean; updatedAt: string; url?: string | null };
export type FormList = { items: FormRow[] };
export type FormResponse = { id: string; name: string; email: string; phone?: string | null; at: string; when?: string | null; answers: { q: string; a: string }[]; emailed: boolean; emailWaiting?: number; studentId: string | null };
export type FormDetail = FormRow & {
  questions: string[];
  respondents: FormResponse[];
  nextCursor?: string | null;
  /** Emails from this form waiting for tomorrow's allowance. */
  waiting?: number;
  allowance?: { configured: boolean; limit: number; left: number };
  /** {first_name}, {name}, {email}, {form} */
  mergeFields?: { key: string; label: string }[];
  canWrite?: boolean;
};
export type EmailPreview = { to: string; subject: string; text: string; unknownFields: string[] };
/** Email the respondents one by one: `ids` picks some, "all" everyone who answered. */
export type FormEmailBody = { ids: string[] | "all"; subject: string; text: string };
export type ResendResult = { sent: boolean };

/* ------------------------------------------------------- student extras */

/** GET /admin/students/:id/messages: an email to them, their reply, or a bell notice. */
export type StudentMessage = { id: string; title: string; at: string; opened: boolean; from: "email" | "reply" | "bell"; state: string; failed: boolean };

/* ------------------------------------------------------------------ push */

// One copy of these, in the app's contract (src/api/contract.ts), the same as the server's.
export type { AdminAlertKind, AdminPushKind };
/** Extra field on PushData for admin notices. */
export type AdminPushData = { admin: AdminPushKind | AdminAlertKind; id?: string | null };
export type AdminPushPrefs = { newDoubt: boolean; newEnquiry: boolean; fallingBehind: boolean; requests: boolean; casePdfs: boolean; work: boolean };

/* ----------------------------------------------------------------- system */

/** A named support key, as the website's System page lists it (never the key itself). */
export type SupportKeyView = { id: string; label: string; last4: string; createdAt: string; createdByEmail: string | null; revokedAt: string | null; revokedByEmail: string | null; lastUsedAt: string | null };
/** GET /admin/system (planned): support keys and a few usage lines. */
export type SystemData = { ready: boolean; canWrite: boolean; legacyKeyOn: boolean; maxLive: number; keys: SupportKeyView[]; uses: { email: string; at: string }[]; usage: { label: string; value: string; pct: number | null }[] };
/** POST /admin/system/support-keys and /:id/rotate answer the full key ONCE. */
export type NewSupportKey = { plain: string; last4: string };

/* ------------------------------------------------- certificate attendance */

/** Each student's attendance in percent (null: none yet) and what their batch needs, by user id. `cases`: saved against asked (missing on an older server). */
export type CertAttendance = { min: Record<string, number>; percent: Record<string, number | null>; cases?: Record<string, { done: number; needed: number } | null> };
