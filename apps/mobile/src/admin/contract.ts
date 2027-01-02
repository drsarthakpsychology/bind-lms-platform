/**
 * The admin part of the server contract, copied word for word from the
 * server's src/lib/app-api/contract-practise-admin.ts (branch agent/appapi2,
 * branch agent/adminfull, 16 November, section "Admin"). Do not edit the copied part by hand:
 * copy it again when the server changes. Below it are the older names the
 * screens still use, and the shapes of the website loaders the server passes
 * through as they are.
 *
 * Every field can still arrive missing or null from an older server, so the
 * screens read these through the normalisers in ./safe.ts, never raw.
 */
import type { AppTarget, CourseVideoState, Page, Scope } from "@/api/contract";
import type { CameFrom, LostReason, Step } from "@/api/contract-crm";

export type {
  AdminCohortLectures,
  AdminCohortLecturesBody,
  AdminHeldLecture,
  AdminLectureItem,
  AdminLectureState,
  AdminPersonLectures,
  AdminPersonLecturesBody,
  CourseCohortChoices,
  CourseCreateBody,
  CourseCreateResult,
  CourseEditBody,
  CourseMaterialBody,
  CourseMaterialRow,
  CourseMaterialsData,
  CourseMembershipKept,
  CoursePeopleBody,
  CoursePeopleCohort,
  CoursePeopleData,
  CoursePeopleResult,
  CoursePersonRow,
  CourseVideoState,
  LectureUploadBody,
  LectureUploadStart,
  LessonCreateBody,
  LessonCreateResult,
  LessonDetailsBody,
  LessonOpens,
  LessonDetailsResult,
  LessonOrderBody,
  LessonTaskEditor,
  LessonTaskKind,
  LessonTaskPart,
  LessonTaskQuestion,
  LessonTaskResubmit,
  LessonTaskSaveResult,
  LessonTaskSetup,
  TaskDefaultData,
  TaskDefaultSetup,
} from "@/api/contract";

// ---------------------------------------------------------------- copied part


export type AttentionFlag = "login" | "no-mobile" | "quiet" | "never-seen" | "behind" | "email-failing" | "no-details";

/** One row of the Students table (the website's roster row). */
export type AdminStudentRow = {
  id: string;
  name: string;
  email: string;
  rollNumber: string | null;
  mobileNumber: string | null;
  scope: Scope;
  blocked: boolean;
  expiresAt: string | null;
  account: string;
  presence: "now" | "today" | "week" | "quiet" | "never";
  lastSeen: string | null;
  /** The first day, when it is still ahead (YYYY-MM-DD). */
  joinsOn?: string | null;
  cohorts: { id: string; name: string }[];
  minutes7: number;
  activeDays30: number;
  lecturesDone: number;
  lecturesAvailable: number;
  xp: number;
  /** Has a number, but has not seen the page that says who sees it. Absent before that database step and from older servers. */
  numberUnseen?: boolean;
  flags: AttentionFlag[];
  /** The app's mock fields. */
  status: "active" | "paused" | "ended";
  progressPct: number;
  lecturesOnly: boolean;
  cohort: string | null;
};

/** A thing to do on admin Home, as the website's Home lists them. */
export type AdminTodo = { id: string; label: string; count: number; detail: string; target: AppTarget; urgent: boolean };
/** A student who needs a look (the app's mock AdminAttention, plus the flags). */
export type AdminAttention = { id: string; studentId: string; name: string; reason: string; since: string | null; flags: AttentionFlag[] };

/** GET /admin/home */
export type AdminHomeData = {
  v: 1;
  /** "Mon, 16 Nov" in India time. */
  dateLine: string;
  /** Things to do, only those with a count, in the website's order. */
  todo: AdminTodo[];
  totalToDo: number;
  /** Students that need a look, most flags first (at most 20), as table rows. */
  needsLook: AdminStudentRow[];
  /** The same students as the app's mock attention rows (reason in words). */
  attention: AdminAttention[];
  live: { userId: string; name: string; meta: string; where: string | null; lessonId: string | null; since: string | null; watching: boolean }[];
  cohorts: { id: string; name: string; members: number; week: number; behind: number; pct: number }[];
  counts: { students: number; activeThisWeek: number; onNow: number; neverIn: number; needsLook: number; locked: number; openComplaints: number; dbPct: number };
  /** The app's mock line. */
  today: { active: number; total: number; lecturesWatched: number | null; doubtsOpen: number; submissionsToGrade: number };
  canWrite: boolean;
};

/** GET /admin/students?search=&q=&cohort=&flag= (paged, default 50, max 200) */
export type AdminStudentList = Page<AdminStudentRow> & { total: number; cohorts: { id: string; name: string }[]; /** First page only: running batches not ticked in "Batches I see", and who is left out because of them. Absent on older servers. */ hidden?: AdminHiddenBatches };
export type AdminHiddenBatches = { batches: { id: string; name: string }[]; students: number; people: { id: string; name: string; email: string; roll: string | null; mobile: string | null; batch: string }[] };

/** GET /admin/students/:id */
export type AdminStudent = AdminStudentRow & {
  /** The first version's shape: the same row, and `detail` below. */
  row: AdminStudentRow;
  /** The phone signed in to the app, and the changes used this month. */
  phone: { name: string; platform: string; changesUsed: number; limit: number; nextChangeAt: string | null } | null;
  lectures: { done: number; total: number };
  /** The website's loadStudentDetail answer (visits, lectures and study for 30 days). */
  detail: Record<string, unknown> | null;
  recent: { at: string; what: string }[];
  canWrite: boolean;
  /** Lecture tasks on lectures they can watch now, and "Sent x of y must-do tasks" (new builds; absent when it could not be read). */
  tasks?: {
    items: { lessonId: string; lectureTitle: string; courseTitle: string; kindLabel: string; required: boolean; state: string; late: boolean; link: string | null; score: number | null; maxMarks: number | null; sentAt: string | null }[];
    mustDo: { sent: number; total: number };
  };
};

/** GET /admin/students/:id/details : the personal details an admin can change for a student. */
export type AdminDetailsValues = { full_name: string; phone: string; city: string; state: string; country: string; qualification: string; institution: string; occupation: string };
export type AdminStudentDetails = {
  /** Sent back with a save: 409 when somebody saved in between. */
  rev?: string;
  v: 1;
  /** The sign-in email. It changes through /sign-in, not here. */
  email: string;
  /** Missing on an older server: then neither can be changed from the app. */
  rollNumber?: string | null;
  values: AdminDetailsValues;
  hasDetails: boolean;
  lastChange: { at: string; by: string; fields: string[] } | null;
  canWrite: boolean;
  choices: { states: string[]; qualifications: string[]; occupations: string[] };
  /** What the OPD team sees of the number (POST /admin/students/:id/team-number { hidden }). `ready` false: not switched on yet. Absent from older servers. */
  teamNumber?: { ready: boolean; hidden: boolean; told: boolean; /** Their message with a reason (a doubt id) waits for a decision. */ asked?: string | null };
};
/** POST /admin/students/:id/details (body: AdminDetailsValues). */
export type AdminStudentDetailsSaved = AdminStudentDetails & { changed: string[]; logged: boolean };

/** POST /admin/students/:id/sign-in : one change at a time. `note`: changed, but something needs doing (a login link did not go out). */
export type AdminSignInBody = { email: string } | { rollNumber: string };
export type AdminSignInSaved = { changed: boolean; logged: boolean; note: string | null };

/** POST /admin/students/:id/lock, /unlock */
export type LockBody = { reason?: string };
export type LockResult = { blocked: boolean };
/** POST /admin/students/:id/login-link : emails a fresh login link (the website's sendLoginLink). */
export type LoginLinkResult = { sent: true };

/**
 * POST /admin/messages. The first version's body (`{ userIds, title, text, alsoEmail? }`)
 * is still accepted and is the same as `{ to: "students", userIds, title, body: text }`.
 */
export type AdminSendBody = {
  to: "everyone" | "cohort" | "course" | "student" | "students" | "team" | "opd_day";
  /** The cohort, course, student or team id. For "opd_day": the cohort. */
  toId?: string;
  /** "opd_day": the day, and one time of day (absent: both). */
  date?: string;
  batch?: "morning" | "evening";
  when?: "now" | "tomorrow_9";
  askRead?: boolean;
  /** For "students": the picked student ids. */
  userIds?: string[];
  title: string;
  /** Plain text; paragraphs split by blank lines. */
  body: string;
  alsoEmail?: boolean;
};
export type AdminSendResult = { sent: number; created: number; emailed: number; emailFailed: number; /** Over today's allowance: they go tomorrow morning. */ emailQueued?: number; batchId: string | null; /** Kept for tomorrow at 9 instead of sent. */ scheduled?: { id: string; at: string } | null };
/** GET /admin/messages : recent sends with how many opened them, and who can be messaged. */
export type AdminMessages = {
  v: 1;
  batches: { batchId: string; title: string; sentAt: string; total: number; opened: number; type: string }[];
  ready: boolean;
  /** The app's mock list (one row per recent send). */
  items: { id: string; to: string; title: string; preview: string; at: string; unread: boolean }[];
  cohorts: { id: string; name: string; status: string; members: number }[];
  courses: { id: string; title: string; members: number }[];
  students: number;
};

/** GET /admin/inbox : everything waiting on a reply, oldest first (the website's loadInbox). */
export type AdminInbox = {
  v: 1;
  ready: boolean;
  threads: { id: string; reason: "concern" | "unanswered" | "student-replied"; [k: string]: unknown }[];
  emails: { id: string; fromEmail: string; fromName: string | null; subject: string; body: string; receivedAt: string }[];
  canWrite: boolean;
};
/** POST /admin/doubts/:id/reply and POST /admin/inbox/emails/:id/reply */
export type AdminReplyBody = { text: string };
export type AdminReplyResult = { sent: true };
/** POST /admin/doubts/:id/draft : an AI draft for the reply box (never posted). */
export type AdminDraftResult = { text: string };

/** GET /admin/activity?view=live|behind|cohorts|all */
export type AdminActivity = {
  v: 1;
  /** The first version's shape: kind "admin.activity", data = loadActivity()'s answer plus `live` (filled for view "all"). */
  kind: "admin.activity";
  data: Record<string, unknown> | null;
  view: "live" | "behind" | "cohorts" | "all";
  live: AdminHomeData["live"];
  /** Falling behind: active accounts under the expected lectures, quietest first. */
  behind: AdminStudentRow[];
  cohorts: AdminHomeData["cohorts"];
  /** The website's loadActivity rows (per student minutes, places and lectures over 30 days), test accounts left out. */
  rows: Record<string, unknown>[];
  /** The app's mock feed. */
  items: { id: string; at: string; who: string; what: string; kind: "lecture" | "study" | "doubt" | "submission" | "sign_in" }[];
};

/** GET /admin/submissions?status=pending|graded&course=&assignment= */
export type AdminSubmission = {
  id: string;
  studentId: string;
  studentEmail: string | null;
  /** Their full name (the email's first part when no name is saved). */
  studentName: string;
  assignmentId: string;
  assignmentTitle: string;
  lessonTitle: string;
  courseId: string | null;
  courseTitle: string;
  status: string;
  submittedAt: string;
  late: boolean;
  text: string | null;
  hasAudio: boolean;
  files: { id: string; name: string; format: string | null }[];
  score: number | null;
  feedback: string | null;
  note: string | null;
  /** Task words (new builds): not_done | sent | redo | accepted | rejected | returned. */
  state?: string;
  /** The checked post link of a link task (also in `text`). */
  linkUrl?: string | null;
  /** The LinkedIn name in the link, when the link carries one. */
  linkHandle?: string | null;
  redoCount?: number;
  reviewedAt?: string | null;
  /** The lecture, for GET /admin/submissions/lessons/:lessonId. */
  lessonId?: string | null;
};
export type AdminSubmissions = Page<AdminSubmission> & { v: 1; pending: number; courses: { id: string; title: string }[]; assignments: { id: string; title: string; courseId: string | null }[]; canWrite: boolean };
/** POST /admin/submissions/:id/grade */
export type GradeBody = { feedback: string; score: number | null };
/** POST /admin/submissions/:id/approve, /grade */
export type ReviewResult = { status: "approved" | "returned" };
/* ------------------------------------------------------- lecture tasks --- */

/** The statistics strip of a lecture's (or a course's) task. */
export type AdminTaskStats = {
  /** Students who can watch the lecture now (a course: distinct students). */
  roster: number;
  sent: number;
  toCheck: number;
  accepted: number;
  redo: number;
  rejected: number;
  notSent: number;
  onTime: number;
  late: number;
  /** Null when no marks are given yet or the task has no marks. */
  averageMarks: number | null;
};
export type AdminTaskTab = "check" | "redo" | "accepted" | "rejected" | "notsent" | "all";
export type AdminTaskFlag = { kind: "same_link_other_lecture" | "same_post_other_student" | "handle_differs" | "name_not_in_link" | "link_not_checked" | "off_roster"; text: string };
export type AdminLectureTask = { id: string; title: string | null; kind: string; kindLabel: string; dueAt: string | null; allowLate: boolean; published: boolean; required: boolean; maxMarks: number | null };
/** One student on the lecture's roster, with their hand-in or none (state "not_done"). */
export type AdminTaskRow = {
  studentId: string;
  name: string;
  email: string | null;
  rollNumber: string | null;
  cohorts: string[];
  /** False: sent work but can no longer watch the lecture (still reviewable). */
  onRoster: boolean;
  submissionId: string | null;
  state: "not_done" | "sent" | "redo" | "accepted" | "rejected" | "returned";
  sentAt: string | null;
  late: boolean;
  /** Open with the phone's browser (the reviewer's own LinkedIn sign-in). */
  link: { url: string; handle: string | null } | null;
  text: string | null;
  note: string | null;
  hasAudio: boolean;
  files: { id: string; name: string; format: string | null }[];
  quiz: { right: number; total: number } | null;
  score: number | null;
  feedback: string | null;
  redoCount: number;
  reviewedAt: string | null;
  flags: AdminTaskFlag[];
  /** Sent before "Do it again": to look at, opened like the others. */
  earlierFiles?: { id: string; name: string; format: string | null }[];
  /** Decisions before the one that stands, newest first. */
  earlier?: { at: string; decision: "accepted" | "redo" | "rejected" | "returned" | "reopened" | "taken_back"; note: string | null }[];
};
/** GET /admin/submissions/lessons/:lessonId?tab&q&cohort&page&pageSize */
export type AdminLectureReview = {
  v: 1;
  lecture: { id: string; title: string; courseId: string; courseTitle: string };
  /** Null: the lecture has no task (items empty). */
  task: AdminLectureTask | null;
  stats: AdminTaskStats;
  counts: Record<AdminTaskTab, number>;
  tab: AdminTaskTab;
  items: AdminTaskRow[];
  total: number;
  /** 1-based. */
  page: number;
  pageSize: number;
  pages: number;
  cohorts: string[];
  /** False until the database step is pasted: redo, reject and reopen answer 503 with details.missingStep. */
  ready: boolean;
  canWrite: boolean;
  /** The one-tap notes for Ask to redo. */
  redoNotes: string[];
};
/** GET /admin/submissions/courses/:courseId */
export type AdminCourseTasks = {
  v: 1;
  course: { id: string; title: string };
  totals: AdminTaskStats;
  lectures: { lessonId: string; title: string; task: AdminLectureTask; stats: AdminTaskStats }[];
  canWrite: boolean;
};
/** GET /admin/submissions/roster?lesson=&page&pageSize : who the task is for. */
export type AdminTaskRoster = { v: 1; students: { id: string; name: string | null; email: string | null; rollNumber: string | null; cohorts: string[] }[]; total: number; page: number; pageSize: number };
/** POST /admin/submissions/:id/accept (marks 0 to max when the task has marks). */
export type AcceptBody = { marks?: number | null; feedback?: string | null };
/** POST /admin/submissions/:id/redo, /reject, /reopen (a note is required). */
export type TaskNoteBody = { note: string };
export type TaskReviewResult = { status: "approved" | "redo" | "rejected" };
/** POST /admin/submissions/accept-many */
export type AcceptManyBody = { ids: string[] };
export type AcceptManyResult = { accepted: number; changed: number };
/** POST /admin/submissions/remind : "Remind those who have not sent", once a day per lecture. */
export type RemindBody = { lessonId: string };
export type RemindResult = { sent: number; already: boolean };

/** GET /admin/submissions/:id/files/:fileId and /audio : a 15 minute address. */
export type AdminFileLink = { url: string; expiresInSeconds: number };

/** GET /admin/certificates/studio : what the studio needs to start. */
export type StudioSetup = {
  v: 1;
  canWrite: boolean;
  ready: boolean;
  today: string;
  kinds: { id: string; label: string; [k: string]: unknown }[];
  students: { id: string; name: string; email: string; roll: string | null; cohortIds: string[] }[];
  cohorts: { id: string; name: string; count: number }[];
  courses: { id: string; title: string }[];
  signatures: { id: string; label: string; url: string | null; [k: string]: unknown }[];
  email: { configured: boolean; remaining: number; limit: number };
  /** Who signs by default (Certificates, Settings), so the studio starts with them. */
  signatories: DefaultSignatory[];
};
/** The studio form, the same as the website's StudioIssueInput. */
export type StudioIssueBody = {
  kind: string;
  title: string;
  heading?: string;
  lead?: string;
  connector?: string;
  citation?: string;
  courseId?: string | null;
  courseLabel?: string;
  moduleLabel?: string;
  issuedOn: string;
  expiresOn?: string | null;
  signatories: { name: string; role: string; signatureFrom?: string | null }[];
  /** online: the certificate says "Joined online". Left out on a correction: stays as it was. */
  recipients: { userId: string; name: string; online?: boolean }[];
  cohortId?: string | null;
  email: boolean;
  /** Re-issue: the certificate this one corrects. */
  replaces?: string | null;
};
/**
 * POST /admin/certificates/preview { ...StudioIssueBody, showing? } : the
 * certificate as the student will see it, as drawing operations in a
 * `width` by `height` box (rect, line, path, stroke, image, text), the same
 * layout the website draws and prints. Images are keys into `images` (signed
 * addresses, or null).
 */
export type StudioPreview = { v: 1; width: number; height: number; /** The person shown joined online. */ online?: boolean; ops: Record<string, unknown>[]; images: Record<string, string | null>; problems: string[] };
export type StudioIssueResult = { issued: { credentialId: string; userId: string; name: string }[]; skipped: Record<string, unknown>[]; batchId: string | null; delivery: Record<string, unknown> | null };
/**
 * GET /admin/certificates/issued?q=&type=&status=&cohort=&student=&limit&cursor
 * Certificates, Issued: every certificate AND every badge in one list, newest
 * first (the website's Issued page). `type` is certificate, badge, completion,
 * provisional, recognition or custom; `status` valid, provisional, expired,
 * revoked or draft.
 */
export type IssuedStatusId = "valid" | "provisional" | "expired" | "revoked" | "draft";
export type IssuedCertificate = {
  credentialId: string;
  userId: string | null;
  type: "certificate" | "badge";
  /** completion, provisional, recognition, custom, or "badge". */
  kind: string;
  /** "Course completion", "Badge" ... */
  typeLabel: string;
  name: string;
  title: string;
  /** The status the list shows. */
  status: IssuedStatusId;
  /** In words: "Valid", "Provisional until 31 Dec 2026", "Revoked on 2 Nov 2026". */
  statusLine: string;
  /** The stored status (draft, approved, issued, revoked). */
  recordStatus: string;
  issuedAt: string | null;
  /** "15 Nov 2026" or "Not issued". */
  issuedDay: string;
  expiresAt: string | null;
  revokedAt: string | null;
  revokeReason: string | null;
  email: string | null;
  roll: string | null;
  /** Certificate email: queued, sent, failed ... or null. */
  emailStatus: string | null;
  cohortIds: string[];
  /** Made in the studio, so "Correct and reissue" works (POST /admin/certificates/issue with replaces). */
  canCorrect: boolean;
  /** A draft course certificate: POST /admin/certificates/:id/issue-draft. */
  isDraft: boolean;
  /** A PDF exists: GET /admin/certificates/:id/pdf. */
  hasPdf: boolean;
  /** The public verify page. */
  verifyUrl: string;
};
export type IssuedCertificates = Page<IssuedCertificate> & {
  v: 1;
  /** How many match the filters. */
  total: number;
  /** How many of each type, before the type filter (for the chips). */
  counts: Record<"certificate" | "badge" | "completion" | "provisional" | "recognition" | "custom", number>;
  types: { id: string; label: string }[];
  statuses: { id: IssuedStatusId; label: string }[];
  cohorts: { id: string; name: string }[];
  /** Certificate emails waiting for tomorrow's allowance. */
  waiting: number;
  emailOn: boolean;
  canWrite: boolean;
  /** When ?student= names a person: their name for the heading. */
  person: { id: string; name: string } | null;
};
/** POST /admin/certificates/:id/issue-draft : a course certificate draft is issued (its rule is checked again). */
export type IssueDraftResult = { issued: true };
/** POST /admin/certificates/send-waiting : waiting certificate emails, up to today's allowance. */
export type SendWaitingResult = { sent: number; failed: number; left: number };

/** GET /admin/badges : the badges that can be given by hand. */
export type AdminBadge = { id: string; title: string; description: string | null; icon: string | null; tone: string; enabled: boolean; issuedCount: number; automatic: boolean };
export type AdminBadges = { v: 1; badges: AdminBadge[]; canWrite: boolean; maxRecipients: number };
/** POST /admin/badges/:id/award { userIds } : already-holders are skipped. */
export type AwardBadgeBody = { userIds: string[] };
export type AwardBadgeResult = { awarded: { userId: string; name: string; credentialId: string }[]; skipped: { name: string; reason: string }[] };
/** POST /admin/badges/award-all : every badge earned so far, given now. */
export type AwardAllResult = { awarded: number; skipped: number };

/* Forms: email the people who filled a form ------------------------------ */

/** GET /admin/forms */
export type AdminFormRow = { id: string; title: string; open: boolean; answers: number; lastAnswerAt: string | null; url: string };
export type AdminForms = { v: 1; forms: AdminFormRow[]; total: number; open: number; canWrite: boolean };
/** One question of a form, as it is built. `showIf`: ask it only after one of these answers to an earlier question. */
export type AdminFormField = { key: string; type: string; label: string; required: boolean; options?: string[]; section?: string; help?: string; showIf?: { key: string; is: string[] } };
/** POST /admin/forms (make one) and PUT /admin/forms/:id/edit. */
export type AdminFormDraft = { title: string; description: string; isActive: boolean; fields: AdminFormField[] };
export type AdminFormSaved = { id: string };
/** GET /admin/forms/:id/edit. `usedKeys`: keys already used by answers; a new question must not take one. */
export type AdminFormEdit = AdminFormDraft & { v: 1; id: string; usedKeys: string[]; answers: number; url: string };
/** POST /admin/forms/:id/change { action: open | close | copy | remove }. A form with answers is closed, never deleted. */
export type AdminFormChanged = { id: string; outcome: "opened" | "closed" | "copied" | "deleted" };
/** What every email screen needs: today's allowance and the merge fields. */
export type EmailAllowance = { configured: boolean; limit: number; left: number };
export type MergeField = { key: string; label: string };
export type EmailedMark = { lastSentAt: string | null; sent: number; waiting: number; failed: number };
/** GET /admin/forms/:id?q=&emailed=yes|no&limit&cursor : the answers, newest first. */
export type AdminFormAnswer = {
  id: string;
  at: string;
  /** "15 Nov 2026, 4:05 pm" in India time. */
  when: string;
  name: string;
  email: string;
  phone: string;
  /** The answers in the form's question order (identity questions left out). */
  answers: { key: string; label: string; text: string }[];
  /** Emails sent from this form to this address, or null when never. */
  emailed: EmailedMark | null;
};
export type AdminFormAnswers = Page<AdminFormAnswer> & {
  v: 1;
  form: { id: string; title: string; open: boolean; url: string };
  total: number;
  /** Emails from this form waiting for tomorrow's allowance. */
  waiting: number;
  allowance: EmailAllowance;
  mergeFields: MergeField[];
  limits: { subject: number; body: number; recipients: number };
  canWrite: boolean;
};
/** POST /admin/forms/:id/email : everyone ("all"), a picked few, or one. Addresses come from the saved answers, never from the app. */
export type FormEmailBody = { submissionIds: string[] | "all"; subject: string; body: string };
/** The shared sender's report: who got it now, who waits, who had no address. Names, not addresses. */
export type PersonalEmailReport = {
  sent: string[];
  queued: string[];
  failed: { name: string; reason: string }[];
  noEmail: string[];
  duplicates: number;
  remainingToday: number;
  queueFailed: boolean;
  /** Not sent again: this email already reached them (newer servers only). */
  skipped?: { name: string; reason: string }[];
};
/** POST /admin/forms/:id/email/preview { submissionId, subject, body } : what that person will get. */
export type FormEmailPreviewBody = { submissionId: string; subject: string; body: string };
export type EmailPreview = { to: string; subject: string; text: string; unknownFields: string[] };
/** POST /admin/forms/:id/email/send-waiting */
export type FormSendWaitingResult = SendWaitingResult;

/** POST /admin/certificates/:id/revoke */
export type RevokeBody = { reason: string };
/** POST /admin/certificates/:id/resend */
export type ResendBody = { email: boolean };
export type ResendResult = { notified: boolean; delivery: Record<string, unknown> | null };


/* People: Pipeline and Enquiries ----------------------------------------- */

/** A person is named in addresses by `key` (their email, base64url), never by the email itself. */
export type PeopleView = "all" | "not_paid" | "invited" | "not_converted" | "quiet" | "joined";
export type AdminPerson = {
  key: string;
  name: string;
  email: string;
  phone: string | null;
  college: string | null;
  stage: string;
  stageLabel: string;
  /** "website", "instagram", "Added as a student" ... */
  source: string;
  isStudent: boolean;
  isEnquiry: boolean;
  /** Has an account and has set it up or signed in. */
  joined: boolean;
  studentId: string | null;
  cohorts: { id: string; name: string }[];
  /** Enquiry, else invite, ISO; null when neither is known. */
  firstSeenAt: string | null;
  lastContactAt: string | null;
  /** week, month, older, never */
  lastContact: "week" | "month" | "older" | "never";
  lastSeenAt: string | null;
  followUpAt: string | null;
  inviteSentAt: string | null;
  paidAt: string | null;
  paidAmount: number | null;
  /** The latest enquiry message. */
  message: string | null;
  /** One of the six steps (contract-crm.ts): new, talked, visit, price, paid, lost. Absent on older servers, as the next three. */
  step?: Step;
  from?: CameFrom;
  lost?: LostReason | null;
  /** They asked and nobody has answered yet. */
  fresh?: boolean;
  /** wa.me link, or null when the number is unusable. */
  whatsapp: string | null;
};
/**
 * GET /admin/people?view=&quiet=7|14|30&q=&stage=&cohort=&source=&from=YYYY-MM-DD&to=&last=week|month|older|never&enquiries=1&limit&cursor
 * The website's Pipeline (and, with enquiries=1, Enquiries: people who enquired).
 */
export type AdminPeople = Page<AdminPerson> & {
  v: 1;
  total: number;
  view: PeopleView;
  /** How many each quick view holds under the other filters. */
  counts: Record<PeopleView, number>;
  views: { id: PeopleView; label: string }[];
  quietDays: number;
  quietChoices: number[];
  stages: { id: string; label: string }[];
  lastContactChoices: { id: "week" | "month" | "older" | "never"; label: string }[];
  cohorts: { id: string; name: string }[];
  sources: string[];
  /** False until 2026_11_15_people_payment.sql is in: Mark paid answers 503 until then. */
  paymentReady: boolean;
  /** 2027_01_02_crm.sql is in: the source, the step Visit or trial and the reason can be saved (absent on older servers). */
  crmReady?: boolean;
  /** Follow-ups due by this time tomorrow (over everyone). */
  followUpsDue: number;
  /** Pipeline emails waiting for tomorrow's allowance. */
  waiting: number;
  allowance: EmailAllowance;
  mergeFields: MergeField[];
  canWrite: boolean;
};
/** POST /admin/people/:key/paid */
export type MarkPaidBody = { paid: boolean; amount?: number | null; note?: string | null };
export type MarkPaidResult = { paid: boolean };
/** POST /admin/people/:key/invite { name? } : the login link (makes the account first for an enquiry). */
export type InviteBody = { name?: string };
export type InviteResult = { sent: boolean; reason: string | null };
/** POST /admin/people/:key/stage { stage } */
export type StageBody = { stage: string };
/** POST /admin/people/:key/activity { kind, text } : note, call, whatsapp, email, meeting. */
export type ActivityBody = { kind: "note" | "call" | "whatsapp" | "email" | "meeting"; text: string };
/** POST /admin/people/:key/follow-up { date } : YYYY-MM-DD, or "" to clear. */
export type FollowUpBody = { date: string };
export type PersonSaved = { saved: true };
/** POST /admin/people/:key/add-email { email } : for somebody who gave only a phone number. `key` is where they are now. "conflict" when another person has it, with details.openKey (null when that record is not in People). */
export type AddEmailBody = { email: string };
export type AddEmailSaved = { saved: true; key: string };
/** POST /admin/people/email { keys, subject, body } : only people in the pipeline are emailed. */
export type PeopleEmailBody = { keys: string[]; subject: string; body: string };
/** POST /admin/people/whatsapp { keys, text } : logs the contact and gives each person's link with {first_name} filled. */
export type PeopleWhatsAppBody = { keys: string[]; text: string };
export type PeopleWhatsAppResult = { links: { key: string; name: string; url: string | null }[] };
/** POST /admin/people/email/send-waiting */
export type PeopleSendWaitingResult = SendWaitingResult;

/* Admin, round two: cohorts, settings, types, no-account certificates, system, sign-offs, push ---- */

export type CohortStatus = "upcoming" | "active" | "ended";
/** GET /admin/cohorts : every cohort with its numbers (the website's Cohorts page). */
export type AdminCohortRow = {
  id: string;
  name: string;
  status: CohortStatus;
  /** The course it is for, or null. */
  course: string | null;
  members: number;
  /** Lectures shared with it. */
  lectures: number;
  /** Share of their lectures finished, all members. */
  pct: number;
  activeWeek: number;
  behind: number;
  /** Members who have not signed in yet. */
  never: number;
  /** Share of members who filled in their details. */
  detailsPct: number;
  /** yyyy-mm-dd */
  starts: string | null;
  ends: string | null;
};
export type AdminCohorts = { v: 1; items: AdminCohortRow[]; /** Students in no cohort. */ unassigned: number; /** False before the cohort tables exist. */ ready: boolean; canWrite: boolean };
export type AdminCohortMember = {
  id: string;
  name: string;
  email: string;
  rollNumber: string | null;
  account: string;
  accountLabel: string;
  presence: "now" | "today" | "week" | "quiet" | "never";
  lastSeen: string | null;
  done: number;
  available: number;
  minutes7: number;
  scope: "full" | "lectures_only";
  detailsDone: boolean;
};
/** GET /admin/cohorts/:id : one cohort (the website's cohort workspace). `people` in the Members order; the Progress order is least finished first. */
export type AdminCohortDetail = AdminCohortRow & {
  v: 1;
  people: AdminCohortMember[];
  /** Bell messages that reached this cohort's members, newest first. */
  messages: { batchId: string; title: string; sentAt: string; total: number; opened: number }[];
  /** Hours on VIBHA in the last 7 days, all members. */
  hoursWeek: number;
  /** Planned sessions (none sent yet: the website keeps them in its calendar). */
  sessions: { title: string; at: string }[];
  canWrite: boolean;
  /** When it was marked completed (view only), or null. Missing from older servers and before the OPD database step. */
  completedAt?: string | null;
};

/** A saved signature image (a short-lived address to draw it). */
export type SignatureImage = { id: string; label: string; url: string | null };
export type DefaultSignatory = { name: string; role: string; signatureFrom: string | null };
/** GET /admin/certificates/settings : who signs by default, the signature images, and email. */
export type CertificateSettings = {
  v: 1;
  /** Up to three; the owner's default list until one is saved. */
  signatories: DefaultSignatory[];
  signatures: SignatureImage[];
  email: { configured: boolean; limit: number; sentToday: number; waiting: number };
  canWrite: boolean;
};
/** PUT /admin/certificates/settings (super admin) : the default signatories. Answers CertificateSettings. */
export type CertificateSettingsBody = { signatories: { name: string; role: string; signatureFrom?: string | null }[] };
/** POST /admin/certificates/signatures (super admin) : a PNG or JPEG data URL, up to 2 MB. Answers CertificateSettings. */
export type SignatureUploadBody = { label: string; dataUrl: string };

/** POST /admin/certificates/anyone/preview and /anyone : a certificate for someone without an account (a volunteer, a guest speaker). */
export type AnyoneCertificateBody = {
  name: string;
  email: string;
  phone?: string | null;
  title: string;
  /** A few lines about what they did (up to 600 characters). */
  paragraph: string;
  heading?: string;
  lead?: string;
  /** yyyy-mm-dd, today when missing. */
  issuedOn?: string;
  /** A saved signature image's id. */
  signatureFrom?: string | null;
  /** They joined online: the certificate and its check page say so. */
  online?: boolean;
  /** Email it with the PDF (issue only). */
  emailIt?: boolean;
};
/** The PDF, as the website's preview makes it (nothing saved or sent). */
export type AnyonePreview = { pdfBase64: string; fileName: string };
export type AnyoneIssueResult = { credentialId: string; verifyUrl: string; /** The student the email belongs to, when it is one. */ linkedStudent: string | null; /** Why the email did not go, when it did not. */ emailNote: string | null };

/** GET /admin/certificates/types : badge and certificate types with their rules (Certificates, Types). */
export type RuleKind = "module_complete" | "sections_read" | "xp" | "watch_seconds" | "course_complete" | "module_tests_passed";
export type TypeRule =
  | { kind: "module_complete"; module: string }
  | { kind: "sections_read"; module: string; count: number }
  | { kind: "xp"; min: number }
  | { kind: "watch_seconds"; min: number }
  | { kind: "course_complete"; course_id: string }
  | { kind: "module_tests_passed" };
export type AdminCertType = {
  id: string;
  type: "badge" | "certificate";
  title: string;
  description: string | null;
  tone: string;
  icon: string | null;
  enabled: boolean;
  issued: number;
  /** The rule in words. */
  ruleText: string;
  /** The rule, when it is one the form can edit; null for hand-given and milestone types. */
  rule: TypeRule | null;
  moduleId: string | null;
  courseId: string | null;
  /** Made by the studio, the monthly merit or the signature store: not edited here. */
  madeForYou: boolean;
  signatureLabel: string | null;
  hasSignature: boolean;
};
export type AdminCertTypes = {
  v: 1;
  items: AdminCertType[];
  rules: { id: RuleKind; label: string }[];
  tones: string[];
  modules: { id: string; title: string }[];
  courses: { id: string; title: string }[];
  canWrite: boolean;
};
/** POST /admin/certificates/types (new) and PUT /admin/certificates/types/:id (super admin). Answers `{ id }`. */
export type CertTypeBody = { type: "badge" | "certificate"; title: string; description?: string; tone?: string; icon?: string | null; moduleId?: string | null; courseId?: string | null; rule: TypeRule };
/** POST /admin/certificates/types/:id/enabled { enabled } */
export type CertTypeEnabledBody = { enabled: boolean };
/** GET /admin/certificates/types/:id/eligible (super admin) : students without this certificate, those who have done everything first, each with what they have done. */
export type CertEligible = { items: { id: string; name: string; reason: string }[] };
/** POST /admin/certificates/types/:id/drafts { userIds } (super admin) : drafts to issue from Issued. */
export type CertDraftsBody = { userIds: string[] };
export type CertDraftsResult = { made: { userId: string; credentialId: string }[]; failed: { userId: string; reason: string }[] };

/** GET /admin/system : support keys (views only: never the key itself) and how full things are. */
export type SupportKeyView = { id: string; label: string; last4: string; createdAt: string; createdByEmail: string | null; revokedAt: string | null; revokedByEmail: string | null; lastUsedAt: string | null };
export type AdminSystem = {
  v: 1;
  ready: boolean;
  canWrite: boolean;
  /** The older single shared key still works. */
  legacyKeyOn: boolean;
  maxLive: number;
  keys: SupportKeyView[];
  /** The last sign-ins with a key. */
  uses: { email: string; at: string }[];
  usage: { label: string; value: string; pct: number | null }[];
};
/** POST /admin/system/support-keys { label } and /:id/rotate : the full key, shown ONCE. */
export type NewSupportKey = { plain: string; last4: string };

/** GET /admin/students/:id/messages : what was sent to one student and what came back, newest first. */
export type StudentMessage = {
  id: string;
  /** email: an email to them; reply: their email reply; bell: a notification in VIBHA. */
  from: "email" | "reply" | "bell";
  title: string;
  at: string;
  opened: boolean;
  /** "Sent", "Opened", "Failed", "Not opened", "Reply". */
  state: string;
  failed: boolean;
};
export type StudentMessages = { v: 1; items: StudentMessage[] };

/** GET /admin/review/signoffs : supervision entries students asked to be signed. */
export type SignOff = { id: string; studentId: string; studentName: string; studentEmail: string; activity: string; hours: number; date: string; supervisor: string | null; competency: string | null; status: "requested" | "signed" | "rejected" };
export type SignOffList = { v: 1; items: SignOff[]; canWrite: boolean };
/** POST /admin/review/signoffs/:id (super admin) */
export type SignOffBody = { decision: "signed" | "rejected" };
export type SignOffResult = { id: string; status: "signed" | "rejected" };

/** GET and PUT /admin/push-preferences : this admin's own phone notices. */
export type AdminPushPrefs = { newDoubt: boolean; newEnquiry: boolean; fallingBehind: boolean; requests: boolean; casePdfs: boolean; work: boolean };

/** GET /admin/people/:key : one person's record with the whole history, newest first. */
export type AdminPersonEvent = { at: string; kind: string; title: string; body: string | null; tone: "ok" | "info" | "warn" | "quiet" };
export type AdminPersonDetail = AdminPerson & { v: 1; facts: { label: string; value: string }[]; timeline: AdminPersonEvent[]; paymentReady: boolean; canWrite: boolean };


// ------------------------------------------------------------- older names

/** POST /play/:game/:action answers this; GET /admin/activity keeps its kind and data. */
export type PlayResult<T = unknown> = { kind: string; v: 1; data: T };
export type AdminHome = AdminHomeData;
export type AdminStudentProfile = AdminStudent;
export type SendMessageBody = AdminSendBody;
export type SendMessageResult = AdminSendResult;
export type MessageBatches = AdminMessages;
/** POST /admin/doubts/:id/hide */
export type HideBody = { hidden: boolean };
export type LiveRow = AdminHomeData["live"][number];
export type HomeCohort = AdminHomeData["cohorts"][number];

/* ------------------------------------------------------------------------ */
/* Shapes of the website loaders the contract passes through as-is.         */
/* Typed here from their source so the screens can read them.               */
/* ------------------------------------------------------------------------ */

/** `detail` of GET /admin/students/:id: loadStudentDetail (src/lib/analytics/activity.ts). */
export type StudentDetail = {
  profile: { id: string; name: string | null; email: string | null; status: string; created_at: string; mobile_number: string | null; display: string };
  /** Thirty days, oldest first, India days. */
  daily: { day: string; min: number }[];
  lectures: { id: string; title: string; week: number | null; watchedMin: number; done: boolean; at: string | null }[];
  recent: { at: string; what: string; min: number }[];
  learn: { xp: number; level: { title: string }; streak: number; best: number; accuracy: number | null; answered: number; badges: number; mastery: number; confusions: string[]; lessons: number } | null;
  /** Points this week, all points and days in a row, as the student sees them. Not sent by older servers. */
  points?: { week: number; all: number; streak: number };
  sims: { id: string; status: string; started_at: string; ended_at: string | null }[];
  totals: { min30: number; activeDays: number };
};

/** One row of loadActivity (src/lib/analytics/activity.ts). */
export type StudentActivity = {
  id: string;
  name: string;
  email: string;
  status: string;
  min7: number;
  min30: number;
  activeDays30: number;
  lastSeen: string | null;
  lecturesDone: number;
  lecturesStarted: number;
  watchMin: number;
  xp: number;
  level: string;
  streak: number;
  accuracy: number | null;
  mastery: number;
  practice: number;
  score: number;
};

/** `data` of GET /admin/activity (kind "admin.activity"): loadActivity() plus `live`. */
export type ActivityData = {
  rows: StudentActivity[];
  /** Weekday (Monday first) by India hour, minutes. */
  heat: number[][];
  pages: { label: string; min: number }[];
  totals: { students: number; active7: number; activeNow: number; hours30: number; lecturesDone: number };
  live: LiveRow[];
};

// ------------------------------------------- round 12: admin on the phone
// The shapes of the round 12 routes (src/lib/app-api/admin-ops.ts,
// admin-devices.ts and src/lib/ops/pending-steps.ts). Read through ./ops.ts.

/** POST /admin/cohorts/create. */
export type CohortCreateBody = { name: string; startsOn?: string | null; status?: "upcoming" | "active" | "ended"; courseId?: string | null };
/** PATCH /admin/cohorts/:id/settings: only the fields that change. */
export type CohortEditBody = { name?: string; status?: "upcoming" | "active" | "ended"; startsOn?: string | null; endsOn?: string | null };

export type LessonStatus = "hidden" | "live" | "unlocked";
/** The fields after `hasVideo` come from the course builder (Dec 2026); an older server leaves them out. */
export type AdminLessonRow = {
  id: string;
  title: string;
  week: number | null;
  status: LessonStatus;
  hasVideo: boolean;
  /** Its number in the course (students play by this). */
  order?: number;
  description?: string;
  video?: CourseVideoState;
  /** The lecture's task, when it has one: shown to students or hidden. */
  task?: { live: boolean } | null;
  /** It opens by itself at this time (ISO). Left out when no time is set. */
  opensAt?: string;
  /** A video on its way to its qualities. `new`: the lecture's own. `next`: a new one while the old one plays. `late`: it failed or takes too long, so the admin may decide. */
  prep?: { kind: "new" | "next"; ready: boolean; late: boolean; failed: boolean };
};
export type AdminLessonCourse = { id: string; title: string; published: boolean; lessons: AdminLessonRow[] };
/** GET /admin/lessons. statusReady=false: the go-live step is not pasted, every lesson is open. */
export type AdminLessons = { courses: AdminLessonCourse[]; statusReady: boolean; canWrite: boolean };
/** PATCH /admin/lessons/:id. */
export type LessonEditBody = { status?: LessonStatus; title?: string };
/** PATCH /admin/lessons/:id answer. `notice`: a plain line to show (for example the task's due time could not be set). */
export type LessonEditResult = { id: string; status?: LessonStatus; title?: string; notice?: string };

/** GET /admin/devices/mine. */
export type MyDeviceLine = { kind: "browser" | "phone"; id: string; name: string; detail: string; current: boolean };
export type MyDevicesData = { lines: MyDeviceLine[]; browsersReady: boolean; phonesReady: boolean };
/** POST /admin/devices/mine/sign-out. */
export type SignOutDeviceBody = { kind: "browser" | "phone"; id: string };

/** GET /admin/database-steps. `file` comes for a Super Admin only. */
/** canCheck=false: nothing safe to read shows it (always "unknown"); `note` is a plain line for the owner. */
export type DatabaseStep = { id: string; title: string; turnsOn: string; state: "applied" | "waiting" | "unknown"; canCheck: boolean; note?: string; file?: string };
export type DatabaseSteps = { checkedAt: string; steps: DatabaseStep[]; waiting: number };

/** GET /admin/need-help: students of running batches who need help, and why. Admins only. */
export type NeedHelpReason = "attendance" | "quiet" | "cases" | "assignments";
export type AdminNeedHelpStudent = {
  id: string;
  name: string;
  email: string;
  rollNumber: string | null;
  /** Running batches only. */
  cohorts: string[];
  reasons: { key: NeedHelpReason; label: string }[];
  /** An admin wrote to them in the last days: "Messaged yesterday". They come last until then (absent: nobody did, or an older server). */
  messaged?: string;
  /** A first draft of the message, which the admin can change (absent from older servers). */
  draft?: NeedHelpDraft;
};
export type NeedHelpDraft = { title: string; text: string };
export type AdminNeedHelp = {
  students: AdminNeedHelpStudent[];
  /** Drafts for several students at once: one for each reason, and `mixed` for different reasons (absent from older servers). */
  drafts?: Record<NeedHelpReason | "mixed", NeedHelpDraft>;
  /** Reasons that could not be checked just now. */
  unchecked: NeedHelpReason[];
};

/** GET /admin/this-week?back=0 : how the week went, for the running batches this admin sees. Six lines, each with the names behind it. `back`: 1 is last week. */
export type ThisWeekPerson = { userId: string; name: string; note: string };
export type ThisWeekLine = {
  key: "class" | "opd" | "cases" | "work" | "help" | "waiting";
  label: string;
  /** "82%", "21 of 24", "38". "None" when nothing of the kind was due. */
  value: string;
  /** The week before, in words: "Last week 78%" (absent when it had nothing). */
  was?: string;
  people: ThisWeekPerson[];
};
export type ThisWeek = {
  back: number;
  /** Monday and Sunday, YYYY-MM-DD, India. */
  from: string;
  to: string;
  lines: ThisWeekLine[];
  /** Lines that could not be counted just now. */
  failed: string[];
};
