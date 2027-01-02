/**
 * VIBHA app API contract: every request and response type of /api/app/v1.
 *
 * PLAIN FILE ON PURPOSE: no imports, no runtime code except a few constants,
 * so the mobile app can copy it as is (apps/mobile copies this file; it must
 * never import from the website). The human-readable version, with the route
 * table and which routes are built, is docs/app/API_CONTRACT.md.
 *
 * The website keeps these types honest in src/lib/app-api/contract-check.ts
 * (compile-time checks against the real types in src/lib).
 */

export const APP_API_VERSION = "v1";
export const APP_API_BASE = "/api/app/v1";
/** Version of the study content JSON (blocks, widgets, figures). Bumped only on a breaking change. */
export const CONTENT_SCHEMA_VERSION = 1;

/** Headers the app sends on every request. */
export const APP_HEADERS = {
  /** `Bearer <accessToken>` on every signed-in route. */
  authorization: "Authorization",
  /** The id the app made for this install (stored in secure storage). Required on signed-in routes. */
  deviceId: "X-App-Device-Id",
  /** App version, e.g. "1.0.3". Used for the minimum-version check. */
  appVersion: "X-App-Version",
  /** The build number (Android versionCode, iPhone buildNumber), which goes up on every upload. Builds up to 304 do not send it. */
  appBuild: "X-App-Build",
  /** "android" | "ios". */
  platform: "X-App-Platform",
  /** What this build can show, comma separated ("photo": the profile photo step, "number": the page about the number). Older builds send nothing. */
  can: "X-App-Can",
} as const;

// ---------------------------------------------------------------------------
// Envelope and errors
// ---------------------------------------------------------------------------

/** Every 2xx answer. */
export type ApiOk<T> = { ok: true; data: T };

/**
 * Every non-2xx answer. `code` is stable and is what the app switches on;
 * `message` is plain English that can be shown to the student.
 */
export type ApiError = { ok: false; error: { code: ApiErrorCode; message: string; details?: Record<string, unknown> } };

export type ApiResponse<T> = ApiOk<T> | ApiError;

export type ApiErrorCode =
  /** 400: the body or query is wrong. `details.fields` may name the bad fields. */
  | "bad_request"
  /** 401: wrong email or password. */
  | "invalid_credentials"
  /** 401: no token, or the token is not valid. Sign in again. */
  | "unauthenticated"
  /** 401: the access token ran out. Call /auth/refresh, then repeat the request. */
  | "token_expired"
  /** 401: "Signed out: opened on another device". Clear tokens and show the sign-in screen with this line. */
  | "device_replaced"
  /** 401: the X-App-Device-Id header is missing or does not look like a device id. */
  | "device_required"
  /** 403: the account is paused. Keep the tokens, show the paused screen; it lifts by itself when unpaused. */
  | "account_blocked"
  /** 403: access has ended. Clear tokens. */
  | "account_expired"
  /** 403: lectures-only account asking for something outside lectures. */
  | "scope"
  /** 403: this section is switched off for this student. */
  | "access_block"
  /** 403: the feature is shown as coming soon. */
  | "feature_locked"
  /** 403: the feature is off. */
  | "feature_off"
  /** 403: a profile photo is needed first. Only sent to builds whose X-App-Can says "photo". Show the photo step. */
  | "photo_needed"
  /** 403: the page about their number comes first. Only sent to builds whose X-App-Can says "number". `details` is Me["numberAsk"]. */
  | "number_needed"
  /** 403: anything else the caller may not do (not enrolled, not the owner, not an admin). */
  | "forbidden"
  /** 403: the phone was changed too many times this month. `details.nextChangeAt` says when it frees up. */
  | "device_limit"
  /** 403: video refused (for example the app reported a rooted phone). */
  | "video_refused"
  /** 404 */
  | "not_found"
  /** 409: the request clashes with the stored state (already graded, saves of another account). */
  | "conflict"
  /** 413 */
  | "too_large"
  /** 426: this app version is too old. `details.minVersion`, `details.storeUrl`. */
  | "upgrade_required"
  /** 429: slow down. `details.retryAfterSeconds` when known. */
  | "rate_limited"
  /** 500 */
  | "server_error"
  /** 503: a needed part is not set up on the server yet (for example a database step not run). */
  | "unavailable";

/** Lists that can grow: pass `?limit=` (default 30, max 100) and `?cursor=` from the last answer. */
export type Page<T> = { items: T[]; nextCursor: string | null };

/**
 * Where a row or button leads inside the app. The server turns the website's
 * paths into these so the app never parses web addresses. `web` is the website
 * path it came from (for logging, or a screen the app does not have yet).
 */
export type AppTarget =
  | { screen: "home"; web: string }
  | { screen: "courses"; web: string }
  | { screen: "course"; courseId: string; web: string }
  | { screen: "lecture"; courseId: string; lessonId: string; tab?: "assignment" | "materials"; web: string }
  | { screen: "material"; courseId: string; materialId: string; web: string }
  | { screen: "study"; web: string }
  | { screen: "studyModule"; moduleId: string; web: string }
  | { screen: "studySection"; moduleId: string; sectionId: string; web: string }
  | { screen: "studyCheckpoint"; moduleId: string; n: number; web: string }
  | { screen: "studyNote"; noteId: string; web: string }
  | { screen: "doubts"; web: string }
  | { screen: "doubt"; doubtId: string; web: string }
  | { screen: "notifications"; web: string }
  | { screen: "notification"; notificationId: string; web: string }
  | { screen: "achievements"; web: string }
  | { screen: "certificate"; credentialId: string; web: string }
  | { screen: "progress"; web: string }
  | { screen: "settings"; web: string }
  | { screen: "practice"; tool: string | null; web: string }
  | { screen: "game"; game: string | null; web: string }
  /** No app screen for this path yet. */
  | { screen: "unknown"; web: string };

// ---------------------------------------------------------------------------
// Public: config and request an invitation
// ---------------------------------------------------------------------------

/** GET /config */
export type AppConfig = {
  apiVersion: "v1";
  /** Oldest app version the server still talks to. Below it every route answers 426. */
  minSupportedVersion: string;
  /** Newest released version, for a soft "update available" line. */
  latestVersion: string;
  storeUrl: { android: string; ios: string | null };
  /** A newer build this phone can download now, or null. Sent only to builds that send X-App-Build; absent from older servers. */
  update?: { build: number; url: string } | null;
  /** One-line notice for every user (maintenance and the like), or null. */
  notice: string | null;
  /** Closed for repairs: what students read. Null or absent: open. */
  closed?: AppClosed | null;
  /** The line under something a student wrote to us: "Kavya replies between 11 and 5", or when he is back. */
  replyLine?: string;
  /** Rules the app enforces on the device. Kept here so they change without a release. */
  security: {
    pinLength: number;
    pinMaxTries: number;
    lockAfterBackgroundSeconds: number;
    blockScreenCapture: boolean;
    refuseVideoOnRootedDevice: boolean;
  };
  device: { onePhoneAtATime: boolean; changesPerMonth: number };
  support: { whatsapp: string; email: string };
  legal: { termsUrl: string; privacyUrl: string; policyVersion: string };
  contentSchemaVersion: number;
  /** Writes this server keeps once for each key, beyond those it always did: the app may send them again after a restart. */
  writesOnce?: string[];
  /** Server time (ISO), for clock checks. */
  now: string;
  /** The line the Welcome screen shows ("Cohort Two · by invitation · starts December 2026"), or null to show none. */
  cohortLine?: string | null;
};

/**
 * GET /public/home : the website homepage's key information, in its own
 * words, for the Welcome screen. Public and cached (an hour); the same for
 * everyone. Which cohort is running is never in it. Every list is always an
 * array (never null); `redFlag` is the only field that can be null.
 */
export type HomeHead = { tag: string; title: string; accent: string };
export type HomeTitleText = { title: string; text: string };
export type PublicHome = {
  v: 1;
  brand: { name: string; shortName: string; tagline: string; description: string; parent: string; lead: string };
  hero: {
    /** The three lines of the big title. */
    title: string[];
    lede: string;
    /** Short tags ("Real patients", "MSE in depth"). */
    highlights: string[];
    /** `section` is the key in `sections` that answers it. */
    quickAnswers: { q: string; a: string; section: string }[];
  };
  sections: {
    programme: { head: HomeHead; stats: { n: string; text: string }[]; included: string[]; beyond: HomeTitleText[]; assessment: HomeTitleText[]; certificate: string; manifesto: string };
    patients: { head: HomeHead; steps: HomeTitleText[]; facts: { k: string; v: string }[] };
    different: { head: HomeHead; rows: { college: string; vibha: string }[] };
    disorders: {
      head: HomeHead;
      journey: { disorder: string; patient: string; steps: { k: string; title: string; text: string }[]; foot: string };
      /** Labels for the disorder fields, in order. */
      fields: { key: "looks" | "ask" | "mse" | "ruleOut" | "meds" | "therapy"; label: string }[];
      list: { name: string; module: string; says: string; looks: string; ask: string; mse: string; ruleOut: string; meds: string; therapy: string; redFlag: string | null }[];
      foot: string;
      mixer: { who: string; age: string; plan: { when: string; what: string }[] }[];
      mixerNote: string;
    };
    week: {
      head: HomeHead;
      weekday: { tag: string; title: string; sub: string; steps: string[] };
      weekend: { tag: string; title: string; sub: string; steps: string[] };
      days: { d: string; kind: "patient" | "live"; time: string | null }[];
      timeline: { weeks: string; text: string }[];
    };
    scenarios: { head: HomeHead; list: { when: string; learn: string[] }[] };
    faculty: { head: HomeHead; lead: { initials: string; role: string; name: string; text: string }; faculty: { initials: string; name: string; role: string }[]; leadership: { name: string; role: string }[] };
    fees: { head: HomeHead; dependsOn: string[]; pay: string[]; note: string; joinSteps: HomeTitleText[]; whoFor: HomeTitleText[]; colleges: { gets: string[]; partnering: string[] } };
    curriculum: {
      head: HomeHead;
      disciplines: { name: string; text: string }[];
      modules: { n: string; title: string; text: string }[];
      interview: { title: string; items: string[] }[];
      mse: HomeTitleText[];
      caseSheet: { learn: { title: string; items: string[] }; rows: { k: string; v: string }[] };
      medicines: { group: string; names: string; watch: string }[];
      ruleOut: HomeTitleText[];
      sideOrSymptom: { q: string; a: string }[];
      redFlags: string;
      therapies: { name: string; text: string }[];
      mixExample: { patient: string; plan: { when: string; what: { name: string; why: string }[] }[] };
      defences: HomeTitleText[];
      psychometric: { group: string; tests: string[] }[];
      psychometricNote: string;
    };
    faq: { head: HomeHead; list: { q: string; a: string }[] };
    closing: { title: string[] };
  };
  contact: { person: string; role: string; roleNote: string; phone: string; phoneHref: string; whatsappHref: string; email: string; address: string[] };
  /** `requestInvitation` is the app route; `policies` are website paths (open in the browser). */
  links: { requestInvitation: string; policies: { label: string; path: string }[] };
};

/** POST /public/request-invitation */
export type RequestInvitationBody = {
  name: string;
  email: string;
  phone?: string;
  status: "student" | "early_career" | "practitioner" | "other";
  message?: string;
  /** Must be true: the visitor ticked the policy box. */
  policyAccepted: true;
};
/** The same address, "Ask for a call": a name and a number, the email only if they like. No terms are accepted here. Older servers ask for the body above. */
export type AskCallBody = { name: string; phone: string; email?: string };
export type RequestInvitationResult = { received: true };

/** GET /public/certificates/:certificateId */
export type CertificateVerification = {
  found: boolean;
  certificateId: string;
  /** The same words as the website's verify page. `unknown` when no such id. */
  status: "valid" | "provisional" | "expired" | "revoked" | "not_issued" | "unknown";
  /** "Certificate", "Provisional certificate", "Special recognition" or "Badge". */
  what: string | null;
  recipientName: string | null;
  title: string | null;
  /** The certificate's own paragraph, when it has one. */
  paragraph: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  /** The id of the certificate that replaced this one. */
  replacedBy: string | null;
  issuer: string;
  verifyUrl: string;
};

// ---------------------------------------------------------------------------
// Auth and devices
// ---------------------------------------------------------------------------

export type Role = "admin" | "view_admin" | "student" | "alumni";
export type Scope = "full" | "lectures_only";

export type DeviceInfo = {
  /** Made once by the app and kept in secure storage. 16 to 80 characters: letters, digits, dot, dash, underscore. */
  id: string;
  /** What the student sees in "Your phone", e.g. "Pixel 8". */
  name: string;
  platform: "android" | "ios";
  appVersion?: string;
  osVersion?: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  /** Seconds until the access token runs out. */
  expiresIn: number;
  /** ISO time the access token runs out. */
  expiresAt: string;
};

/** POST /auth/sign-in */
export type SignInBody = { email: string; password: string; device: DeviceInfo };
export type SignInResult = { tokens: AuthTokens; me: Me; device: DeviceState };

/** POST /auth/refresh */
export type RefreshBody = { refreshToken: string };
/**
 * `problem` (newer servers): the tokens were renewed but the account is paused
 * ("account_blocked") or the account check could not be read ("server_error").
 * Save the tokens either way: the old refresh token is already used up.
 */
export type RefreshResult = { tokens: AuthTokens; problem?: "account_blocked" | "server_error" };

/** POST /auth/sign-out (bearer). Body is empty. */
export type SignOutResult = { signedOut: true };

/** POST /auth/setup/check: is this setup link still good? Does not use it up. */
export type SetupCheckBody = { token: string };
export type SetupCheckResult = { valid: boolean; email: string | null; reason: "used" | "expired" | "unknown" | null };

/** POST /auth/setup/complete: set the first password from a setup link. Then call /auth/sign-in. */
export type SetupCompleteBody = { token: string; password: string };
export type SetupCompleteResult = { email: string };

/** What the server knows about this phone and the phone-change allowance. */
export type DeviceState = {
  /** False until the owner runs the app_devices database step: the one-phone rule is then not enforced. */
  enforced: boolean;
  current: { id: string; name: string; platform: "android" | "ios"; lastSeenAt: string | null; pushEnabled: boolean } | null;
  /** Phone changes used in the last 30 days, and the allowance. Admins: `limit` is null. */
  changesUsed: number;
  limit: number | null;
  /** When the next change frees up (ISO), if the allowance is used up. */
  nextChangeAt: string | null;
};

/** PUT /devices/current: rename the phone, set or clear the push token. */
export type UpdateDeviceBody = {
  name?: string;
  /** Expo push token ("ExponentPushToken[...]"), or null to stop push on this phone. */
  pushToken?: string | null;
  appVersion?: string;
  osVersion?: string;
};

/** POST /admin/devices/allow-change (super admin): lets a student change phone again now. */
export type AllowDeviceChangeBody = { userId: string };
export type AllowDeviceChangeResult = { allowed: true };

// ---------------------------------------------------------------------------
// Me and access
// ---------------------------------------------------------------------------

export type StudentTab = "home" | "learn" | "practise" | "library" | "me" | "lectures" | "doubts";
export type AdminTab = "home" | "students" | "activity" | "messages" | "more";

/** What this account may open. The server enforces all of it; this only saves the app from drawing dead buttons. */
export type Access = {
  /** Tabs in order. Lectures-only: home, lectures, doubts, me. */
  tabs: (StudentTab | AdminTab)[];
  lecturesOnly: boolean;
  /** When set, a lectures-only account that may watch only this one lecture. */
  singleLessonId: string | null;
  /** Section keys the admin switched off for this student (see FEATURES on the website: notes, games, practice, medicines, rankings, doubts, journey, wall, journal, tool:<flag>). */
  blocks: string[];
  /** Feature flags: off = hidden, live = shown as coming soon, unlocked = open. */
  flags: Record<string, "off" | "live" | "unlocked">;
  /** The answer for the main sections, already combining scope, blocks and flags. */
  can: {
    lectures: boolean;
    study: boolean;
    doubts: boolean;
    practice: boolean;
    games: boolean;
    medicines: boolean;
    leaderboard: boolean;
    journey: boolean;
    achievements: boolean;
    notifications: boolean;
  };
};

/** GET /me */
export type Me = {
  id: string;
  email: string | null;
  name: string | null;
  role: Role;
  scope: Scope;
  status: "active" | "blocked";
  rollNumber: string | null;
  mobileNumber: string | null;
  /** True when Home should ask for the WhatsApp number (not given, not skipped). */
  askMobileNumber: boolean;
  /** ISO time access ends, or null. Alumni never end. */
  expiresAt: string | null;
  cohorts: { id: string; name: string }[];
  access: Access;
  /** Text for the moving video watermark. */
  watermark: Watermark;
  unreadNotifications: number;
  /**
   * Test mode: "admin" for an admin with test mode on, "student" for the
   * admin's hidden test student. Absent or null for everyone else.
   */
  testMode?: { as: "admin" | "student" } | null;
  /**
   * True when every batch of this student has ended ("Mark batch ended"):
   * lectures, resources and certificates stay open, new asks (leave, online
   * attendance) are closed. Older servers leave it out (read as false).
   */
  batchEnded?: boolean;
  /** The student must add a profile photo now ("first"), or the admin asked for a clearer one. Null or absent: nothing to do. */
  photoAsk?: "first" | "clearer" | null;
  /** The page about the number comes first (POST /me/number { number, team: the page said that the team sees it }). missing: no usable number. told: they have not seen yet that their team sees it. */
  numberAsk?: { why: "missing" | "told"; /** The admin hid it from the team. */ hidden: boolean } | null;
  /** The student has not given their first details yet (GET /me/details). Missing on older servers: nobody is asked. */
  detailsAsk?: boolean;
  /** Added ahead: the student's first day, while it is still to come. Nothing counts before it. Null or missing: they have started. */
  startsOn?: string | null;
};

/** GET /me/details: the first details after joining. POST the same values with `confirmed: true`; a refused one answers bad_request with `details.errors` per field. */
export type MyDetails = { v: 1; needed: boolean; values: { full_name: string; phone: string; city: string; state: string; country: string; qualification: string; institution: string; occupation: string } | null };

/** GET /people/photos: every profile photo this account may see, person id to version (part of the picture's address). */
export type PeoplePhotos = { photos: Record<string, string> };

// ---------------------------------------------------------------------------
// Test mode (admins): a hidden test student per admin
// ---------------------------------------------------------------------------

/** GET /test-mode. `ready` is false until the database step ran. */
export type TestModeState = { ready: boolean; as: "admin" | "student" | null; active: boolean; hasTestStudent: boolean };
/** PUT /test-mode: switch it on (makes the test student the first time) or off. Any admin. */
export type TestModeBody = { on: boolean; mirrorCohortId?: string | null };
/** POST /test-mode/session: tokens for the admin's test student on this phone (test mode must be on). */
export type TestModeSessionBody = { device: DeviceInfo };
export type TestModeSessionResult = SignInResult;
/** POST /test-mode/reset: wipe the test student's progress and everything made in test mode. */
export type TestModeResetResult = { reset: true; cleared: number };

/** PATCH /me */
export type UpdateMeBody = {
  /** 10-digit Indian mobile, or null with `skipMobilePrompt` to choose Later. */
  mobileNumber?: string;
  skipMobilePrompt?: boolean;
};

/** POST /me/deletion-request: ask the school to delete the account. A person checks it; nothing is deleted automatically. */
export type DeletionRequestBody = { reason?: string };
export type DeletionRequestResult = { received: true; /** ISO time the request was logged. The first one's, when one is open already. */ at: string };
/** GET /me/deletion-request. */
export type DeletionRequestState = { /** ISO time of the request nobody answered yet, or null. */ askedAt: string | null };

export type Watermark = { name: string; rollNumber: string | null; /** Ready-made line: "Name · VIBHA-000123". */ text: string };

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------

export type ContinueKind = "retest" | "lecture" | "assignment" | "study" | "weak" | "daily" | "lectures";

export type ContinueStep = {
  kind: ContinueKind;
  eyebrow: string;
  title: string;
  meta: string | null;
  cta: string;
  target: AppTarget;
};

export type UpNextRow = { kind: "lecture" | "study" | "weak" | "daily"; title: string; meta: string | null; target: AppTarget };

/** GET /home */
export type Home = {
  /** "Mon, 16 Nov" in India time. */
  dateLine: string;
  welcomeBack: boolean;
  /** The one Continue card. */
  step: ContinueStep;
  /** The thin progress line under it, or null. */
  progress: { pct: number; label: string } | null;
  allDone: boolean;
  /** Today's points goal and streak (null when Study is closed for this account). */
  goal: { points: number; goal: number; streak: number } | null;
  upNext: UpNextRow[];
  strengths: Strengths | null;
  courses: CourseSummary[];
  unreadNotifications: number;
  supportWhatsapp: string;
  /** Today's three quests (the Today line opens them), or null when Study is closed or quests are not set up. */
  quests?: QuestCard | null;
};

export type Quest = { id: string; label: string; done: boolean; /** "1 of 3", or null. */ progress: string | null; target: AppTarget };
/** Points: `xpEach` per quest done, `xpBonus` once all are done. `spareBonus` is the spare-hint reward the website names. */
export type QuestCard = { done: boolean; xpEach: number; xpBonus: number; spareBonus: number; quests: Quest[] };

// ---------------------------------------------------------------------------
// Courses and lectures
// ---------------------------------------------------------------------------

export type LessonState = "next" | "done" | "started" | "open" | "live" | "later";
export type WeekStatus = "complete" | "in-progress" | "upcoming" | "not-started";

export type CourseSummary = {
  id: string;
  title: string;
  completedCount: number;
  totalLessons: number;
  started: boolean;
  next: { title: string; week: number; kind: "lesson" | "assignment"; number: number | null; midway: boolean; target: AppTarget } | null;
};

/** GET /courses */
export type CourseList = { courses: CourseSummary[] };

export type CourseLesson = {
  id: string;
  title: string;
  /** Lecture number across the course, from 1. */
  number: number;
  state: LessonState;
  /** False for "live" (not open yet) and "later" (a future week). */
  openable: boolean;
  hasVideo: boolean;
  cohorts?: { id: string; name: string }[];
};

export type CourseWeek = {
  num: number;
  status: WeekStatus;
  isCurrent: boolean;
  isFuture: boolean;
  done: number;
  total: number;
  lessons: CourseLesson[];
  materials: { id: string; title: string; meta: string; openable: boolean }[];
  assignments: { id: string; lessonId: string | null; title: string; lessonTitle: string; status: "not_started" | "submitted" | "graded"; isNext: boolean; openable: boolean }[];
};

/** GET /courses/:courseId */
export type CourseDetail = CourseSummary & {
  weeks: CourseWeek[];
  empty: boolean;
  myCohorts: { id: string; name: string }[];
};

export type MaterialKind = "pdf" | "audio" | "image" | "video" | "doc" | "link" | string;

export type Material = {
  id: string;
  title: string;
  kind: MaterialKind;
  /** File extension without the dot, when it is a file. */
  format: string | null;
  sizeBytes: number | null;
  lessonId: string | null;
  /** The course it belongs to, for its page on the website (/courses/<courseId>/materials/<id>). */
  courseId: string | null;
  week: number | null;
  /** For kind "link": the outside address. */
  url: string | null;
  /** For files: GET this path with the bearer token to stream the file. */
  filePath: string | null;
};

/** Kept for older builds: "redo" and "rejected" hand-ins read as "returned" here; see `TaskState`. */
export type SubmissionStatus = "pending_review" | "returned" | "approved";

/** Lecture task kinds (`Assignment.kind`). Unknown future values: treat as "file". */
export type TaskKind = "linkedin" | "link" | "text" | "file" | "quiz" | "custom";
/** What a student may send for a task. */
export type TaskPart = "text" | "link" | "file";
/** Resubmission rule: change until accepted (default), change once, or never change once sent. A reviewer's "Do it again" always reopens. */
export type ResubmitRule = "until_accepted" | "once" | "never";
/**
 * A hand-in in task words. not_done: nothing sent. sent: waiting for a person
 * (never "verified"). redo: the reviewer asked to do it again (can send).
 * accepted. rejected: final, with a note. returned: the old graded state.
 */
export type TaskState = "not_done" | "sent" | "redo" | "accepted" | "rejected" | "returned";
/** A quiz question as the student sees it before sending (no answer key). */
export type TaskQuizQuestion = { id: string; q: string; options: string[] };
/** After the last attempt only: the right answer and its explanation. */
export type TaskQuizReview = { id: string; picked: number | null; answer: number; correct: boolean; why: string | null };

export type SubmissionFile = {
  id: string;
  name: string;
  format: string | null;
  sizeBytes: number | null;
  status: "ready" | "failed" | string;
  /** GET this with the bearer token: it answers a `SubmissionFileLink`. */
  filePath: string;
};

/** GET /submissions/files/:fileId: a short-lived address of the file (15 minutes). */
export type SubmissionFileLink = { url: string; expiresIn: number };

export type TaskDecision = { at: string; decision: "accepted" | "redo" | "rejected" | "returned" | "reopened" | "taken_back"; note: string | null };
export type Submission = {
  id: string;
  status: SubmissionStatus;
  submittedAt: string | null;
  isLate: boolean;
  text: string | null;
  note: string | null;
  hasAudio: boolean;
  /** The files of the newest try. */
  files: SubmissionFile[];
  /** Files from before a "Do it again": to look at, not part of what is checked now. */
  earlierFiles?: SubmissionFile[];
  /** Decisions before the one that stands, newest first. */
  earlier?: TaskDecision[];
  score: number | null;
  feedback: string | null;
  /** False once graded: the student can no longer change it. */
  editable: boolean;
  // New in r12 (lecture tasks); all optional, older servers send none.
  /** The real state ("redo" and "rejected" read as status "returned" above). */
  state?: Exclude<TaskState, "not_done">;
  /** The checked post link, for link tasks (also in `text`). */
  linkUrl?: string | null;
  /** The LinkedIn name inside the link, when the link carries one. */
  linkHandle?: string | null;
  /** Times the reviewer asked to do it again. */
  redoCount?: number;
  /** Times a sent hand-in was changed by the student. */
  resends?: number;
  reviewedAt?: string | null;
  /** Quiz result. `review` holds the right answers only once no attempt is left. */
  quiz?: { right: number; total: number; picks: (number | null)[]; review: TaskQuizReview[] | null } | null;
};

export type Assignment = {
  id: string;
  lessonId: string;
  courseId: string;
  title: string;
  /** Plain text. */
  instructions: string | null;
  submissionType: "text" | "file" | "audio" | string;
  dueAt: string | null;
  /** False: nothing can be handed in after `dueAt`. */
  allowLate: boolean;
  maxFiles: number;
  maxFileMb: number;
  /** Format groups the admin allows ("pdf", "docx", "image"...). Empty means the default set. */
  acceptedFormats: string[];
  submission: Submission | null;
  // New in r12 (lecture tasks); all optional. `submissionType` stays "text" for link kinds so older builds show a text box.
  kind?: TaskKind;
  /** What the student may send (empty for a quiz). */
  allows?: TaskPart[];
  /** Must do (reminders, "not sent" counts). */
  required?: boolean;
  objectives?: string | null;
  /** Suggested topics or reflection questions. */
  prompts?: string[];
  guidelines?: string | null;
  /** Word limits for written work (counted on the server too). */
  minWords?: number | null;
  maxWords?: number | null;
  rubric?: string | null;
  /** Null: no marks. Marks come back in `submission.score`. */
  maxMarks?: number | null;
  resubmit?: ResubmitRule;
  /** Quiz questions without the key (kind "quiz"). */
  quiz?: TaskQuizQuestion[] | null;
  /** Past the due time and late work is not taken. */
  closed?: boolean;
  /** The student may send (or change) work now. */
  canSend?: boolean;
};

/** GET /lectures/:lessonId */
export type LectureDetail = {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  /** Plain text description (the website's "About this lecture"). */
  description: string | null;
  week: number;
  number: number | null;
  hasVideo: boolean;
  /** Seconds, when the server knows the length. */
  durationSeconds: number | null;
  progress: { watchedSeconds: number; completed: boolean };
  /** A lecture that needs its assignment handed in before "Complete and continue". */
  requiresAssignment: boolean;
  assignment: Assignment | null;
  materials: Material[];
  prev: { id: string; title: string } | null;
  next: { id: string; title: string } | null;
};

/** POST /lectures/:lessonId/progress (also possible through POST /save, kind "progress"). */
export type ProgressPingBody = { watchedSeconds: number; durationSeconds: number };
export type ProgressPingResult = { saved: true; /** True the first time the lecture crosses the watched line. */ completed: boolean };

/** POST /lectures/:lessonId/complete */
export type CompleteLectureResult = { completed: true; next: { id: string; title: string } | null };

// ---------------------------------------------------------------------------
// The save outbox (same shapes as the website's /api/save)
// ---------------------------------------------------------------------------

export type SaveKind = "progress" | "complete" | "learn" | "history" | "events" | "practice" | "written";

export type SaveItem =
  | { id: string; kind: "progress"; payload: { lessonId: string; watched: number; duration: number; /** Where they really stopped, when that is before `watched` (they went back). */ place?: number; /** When it was made, by the phone's clock (kept on the phone). */ at?: number; /** How old it was when sent (ms), worked out from `at`. */ age?: number } }
  | { id: string; kind: "complete"; payload: { lessonId: string } }
  | { id: string; kind: "learn"; payload: { state: LearnState } }
  | { id: string; kind: "history"; payload: { tool: string; answers: { item: string; correct: boolean | null; pick?: number | null }[] } }
  | { id: string; kind: "written"; payload: { try: Record<string, unknown> } }
  | { id: string; kind: "events"; payload: Record<string, unknown> };

/** POST /save: up to 25 items, 256 KB. Keep an item until its status is "ok" or "drop". */
export type SaveBody = { items: SaveItem[] };
export type SaveResult = { results: { id: string; status: "ok" | "retry" | "drop"; data?: { completed?: boolean; clamped?: boolean } }[] };

// ---------------------------------------------------------------------------
// Video
// ---------------------------------------------------------------------------

/** POST /lectures/:lessonId/stream */
export type StreamAccessBody = {
  /** The app's root or jailbreak check. `true` is refused (video_refused) when the server rule is on. */
  deviceCompromised?: boolean;
  /**
   * Default true: the player must send the X-App-Device-Id header on every
   * video request (playlist, key, chunks). Send false only if the player
   * cannot add headers to key or chunk requests.
   */
  bindHeader?: boolean;
};

export type StreamAccess = {
  /** Absolute address of the HLS master playlist (or the MP4), token included. Give it to the player as is. */
  url: string;
  mediaType: "hls" | "mp4";
  /** Headers the player must send on every request for this stream. */
  headers: Record<string, string>;
  /** Seconds the address keeps working. Ask again before it runs out (or when playback fails with 401). */
  expiresIn: number;
  expiresAt: string;
  resumeSeconds: number;
  durationSeconds: number | null;
  watermark: Watermark;
  /** Seconds between progress saves while playing. */
  progressEverySeconds: number;
};

// ---------------------------------------------------------------------------
// Assignments
// ---------------------------------------------------------------------------

/** GET /assignments (paged). Every published assignment the student can see. */
export type AssignmentRow = {
  id: string;
  lessonId: string;
  courseId: string;
  title: string;
  lessonTitle: string;
  week: number;
  dueAt: string | null;
  status: "not_started" | "submitted" | "graded";
  score: number | null;
  // New in r12; optional. A "redo" hand-in has status "not_started" above.
  kind?: TaskKind;
  state?: TaskState;
  required?: boolean;
  maxMarks?: number | null;
  isLate?: boolean;
  /** The reviewer's words and when it was checked; closed: nothing can be sent any more. */
  feedback?: string | null;
  checkedAt?: string | null;
  closed?: boolean;
};

/** POST /assignments/:id/text (for a link task the text is the link: older builds) */
export type SubmitTextBody = { text: string; falseAlarm?: true };
/** POST /assignments/:id/link */
export type SubmitLinkBody = { link: string };
/** POST /assignments/:id/quiz: one pick per question, in order (option index, or null for blank). */
export type SubmitQuizBody = { answers: (number | null)[] };
/** POST /assignments/:id/quiz answers the saved hand-in and the marking. */
export type SubmitQuizResult = { submission: Submission; result: { right: number; total: number; marks: number | null } };
/** POST /assignments/:id/uploads: ask for a place to upload one file. */
export type PrepareUploadBody = { fileName: string };
export type PrepareUploadResult = {
  /** Keep this and send it back in SubmitFilesBody. */
  path: string;
  /** PUT the raw file bytes here (not multipart), with `headers`. Works once, for this path. */
  uploadUrl: string;
  /** Header the upload needs. */
  headers: Record<string, string>;
};
/** POST /assignments/:id/files */
export type SubmitFilesBody = { note?: string; files: { path: string; name: string }[] };
/** POST /assignments/:id/audio */
export type SubmitAudioBody = { path: string };
export type SubmitResult = { submission: Submission };
/** DELETE /assignments/:id/submission */
export type UnsubmitResult = { removed: true };

// ---------------------------------------------------------------------------
// Study content: blocks, widgets, figures (structured JSON, never HTML)
// ---------------------------------------------------------------------------

/** Text with a tiny inline markup: **bold**, *italic*, `term`. Nothing else. */
export type Inline = string;

export type ListItem = { text: Inline; children?: ListItem[] };

export type BoxKind = "define" | "word" | "trap" | "mnemonic" | "example" | "sounds" | "analogy" | "note" | "safety";

export type Mcq = { q: Inline; options: Inline[]; answer: number; why?: Inline };
export type Card = { q: Inline; a: Inline };

export type Level = "starting" | "beginner" | "advanced";

export type Block =
  | { t: "h3"; text: Inline }
  | { t: "p"; text: Inline }
  | { t: "ul"; items: ListItem[] }
  | { t: "ol"; items: ListItem[] }
  /** `look`: how a phone draws it. compare = side by side, lists = two separate lists, rows = one block a row. */
  | { t: "table"; head: Inline[]; rows: Inline[][]; look?: "compare" | "lists" | "rows" }
  | { t: "box"; kind: BoxKind; title?: Inline; blocks: Block[] }
  | { t: "recall"; items: Card[] }
  | { t: "mcq"; items: Mcq[] }
  | { t: "viva"; items: Card[] }
  /** "clinician" is a closed "Go deeper" line, `title` says what is inside; "student" is ordinary text. */
  | { t: "view"; view: "student" | "clinician"; title?: Inline; blocks: Block[] }
  /** An interactive piece. `v` is the version of this kind's data shape. */
  | WidgetBlock
  /** A question with a fully developed answer. */
  | { t: "qa"; q: Inline; level?: Level; blocks: Block[] };

export type WidgetKind =
  | "guess" | "decide" | "sort" | "build" | "moodline" | "worked" | "synapse" | "reveal" | "flow" | "curve" | "layers" | "brainmap"
  | "journey" | "neuron" | "pathways" | "receptor" | "conditioning" | "memoryflow" | "stress" | "timeline" | "compare" | "attention"
  | "dissonance" | "conservation" | "experiment" | "release" | "thoughtrecord" | "hypnogram" | "strange" | "illusion" | "nervoussystem"
  | "brainexplorer" | "actionpotential" | "synapse3d" | "genogram" | "hpaloop" | "brainslicer" | "amesroom" | "figure" | "link";

export type GuessData = { prompt: Inline; min: number; max: number; step?: number; unit: string; answer: [number, number]; reveal: Inline; clinician?: Inline };
export type DecideData = { scene: Inline; ask: Inline; choices: { label: Inline; verdict: "best" | "ok" | "harm"; outcome: Inline; why: Inline }[] };
export type SortData = { prompt: Inline; buckets: Inline[]; items: { text: Inline; bucket: number; why?: Inline }[] };
export type BuildData = { vignette: Inline; rule: Inline; symptoms: { label: Inline; present: boolean; core?: boolean; why?: Inline }[]; need: number; needCore: boolean; verdict: Inline };
export type MoodlineData = { prompt: Inline; series: number[]; labels?: string[]; options: Inline[]; answer: number; why: Inline };
export type WorkedData = { title: Inline; steps: { q: Inline; a: Inline }[]; yourTurn?: { q: Inline; a: Inline }[] };
export type SynapseData = { drug: "ssri" | "snri" | "maoi" | "none"; caption?: Inline };
export type RevealData = { prompt: Inline; answer: Inline };
export type FlowData = { title?: Inline; layout: "chain" | "cycle" | "tree"; nodes: { id: string; label: Inline; detail?: Inline; parent?: string }[]; edgeLabels?: Record<string, Inline>; caption?: Inline };
export type CurveData = {
  kind: "normal" | "sdt" | "forgetting" | "inverted-u" | "dose-response" | "half-life";
  title?: Inline;
  caption?: Inline;
  /** normal: a sample-size slider (the curve of sample means gets narrower). */
  sample?: boolean;
  /** normal: a second curve this many standard deviations to the right (an effect size). */
  second?: number;
  /** sdt: per cent of people who have the condition; adds a "how common" slider and counts per 1,000. */
  common?: number;
  /** sdt: a LOW score means the condition is present (memory tests), so "yes" is on the left. */
  low?: boolean;
  /** sdt: names for the two groups, for example "well" and "has dementia". */
  groups?: [string, string];
  /** dose-response: what the picture opens on. */
  show?: "potency" | "partial" | "antagonist" | "harm";
  /** half-life: hours for the level to halve, hours between doses, and what the picture opens on. */
  halfLife?: number;
  every?: number;
  plan?: "steady" | "miss" | "stop" | "load";
};
export type LayersData = { title?: Inline; shape: "pyramid" | "rings" | "stack" | "iceberg"; layers: { label: Inline; detail: Inline }[]; caption?: Inline };
export type BrainMapData = { title?: Inline; focus?: string[]; notes?: Record<string, Inline>; caption?: Inline };
export type JourneyData = { drug: string; target: string; route?: "oral" | "iv" | "nasal" | "depot" | "sublingual"; routes?: ("oral" | "iv" | "nasal" | "depot" | "sublingual")[]; notes?: Record<string, Inline>; title?: Inline; caption?: Inline };
export type NeuronData = { title?: Inline; myelinated?: boolean; caption?: Inline };
export type PathwaysData = { system: "dopamine"; title?: Inline; caption?: Inline; start?: "none" | "d2" | "d2-2a" | "partial" };
export type ReceptorData = { receptor?: string; title?: Inline; caption?: Inline };
export type ConditioningData = { kind: "classical" | "operant" | "relief"; cue?: string; event?: string; response?: string; title?: Inline; caption?: Inline };
export type MemoryFlowData = { title?: Inline; caption?: Inline };
export type StressData = { title?: Inline; caption?: Inline };
export type TimelineData = { prompt: Inline; events: { label: Inline; when?: string }[]; why?: Inline };
export type CompareData = { title?: Inline; a: { label: Inline; points: Inline[]; summary: Inline }; b: { label: Inline; points: Inline[]; summary: Inline }; caption?: Inline };
export type AttentionData = { title?: Inline; caption?: Inline };
export type DissonanceData = { belief?: Inline; behaviour?: Inline; title?: Inline; caption?: Inline };
export type ConservationData = { kind?: "liquid" | "number"; title?: Inline; caption?: Inline };
export type ExperimentData = { title: Inline; question: Inline; unit: string; conditions: { label: Inline; value: number; note?: Inline }[]; why?: Inline; max?: number };
export type ReleaseData = { transmitter?: string; title?: Inline; caption?: Inline };
export type ThoughtRecordData = { situation: Inline; thought: Inline; emotion: string; traps: { label: Inline; right?: boolean; why: Inline }[]; forEvidence: Inline[]; againstEvidence: Inline[]; balanced: Inline };
export type HypnogramData = { title?: Inline; caption?: Inline };
export type StrangeData = { title?: Inline; caption?: Inline };
export type IllusionData = { kind: "muller-lyer" | "ponzo" | "ebbinghaus" | "figure-ground"; title?: Inline; caption?: Inline };
export type NervousSystemData = { title?: Inline; caption?: Inline; start?: "signal" | "auto" | "map" };
export type BrainExplorerData = { title?: Inline; caption?: Inline; focus?: string[] };
export type ActionPotentialData = { title?: Inline; caption?: Inline; myelinated?: boolean };
export type Synapse3dData = { title?: Inline; caption?: Inline; transmitter?: string };
export type GenogramData = { title?: Inline; caption?: Inline; condition?: string; start?: "example" | "blank" };
export type HpaLoopData = { title?: Inline; caption?: Inline; start?: "day" | "chronic" };
export type BrainSlicerData = { title?: Inline; caption?: Inline; start?: "slice" | "tms" | "ect" };
export type AmesRoomData = { title?: Inline; caption?: Inline };
/** `id` names a figure of the figure library: fetch it with GET /study/figures/:id. */
export type FigureData = { id: string; title?: string; caption?: string; focus?: string[]; quiz?: boolean };
/** The same picture as its home copy, as one closed line that opens in place. Give `figure`, or `home` with `kind`. `pic` is filled in when the course is built. */
export type LinkData = { figure?: string; home?: string; kind?: WidgetKind; n?: number; title?: string; note?: Inline; with?: Record<string, unknown>; pic?: { kind: WidgetKind; data: unknown } };

/** Each widget kind with its data type. */
export type WidgetDataByKind = {
  guess: GuessData; decide: DecideData; sort: SortData; build: BuildData; moodline: MoodlineData; worked: WorkedData; synapse: SynapseData;
  reveal: RevealData; flow: FlowData; curve: CurveData; layers: LayersData; brainmap: BrainMapData; journey: JourneyData; neuron: NeuronData;
  pathways: PathwaysData; receptor: ReceptorData; conditioning: ConditioningData; memoryflow: MemoryFlowData; stress: StressData;
  timeline: TimelineData; compare: CompareData; attention: AttentionData; dissonance: DissonanceData; conservation: ConservationData;
  experiment: ExperimentData; release: ReleaseData; thoughtrecord: ThoughtRecordData; hypnogram: HypnogramData; strange: StrangeData;
  illusion: IllusionData; nervoussystem: NervousSystemData; brainexplorer: BrainExplorerData; actionpotential: ActionPotentialData;
  synapse3d: Synapse3dData; genogram: GenogramData; hpaloop: HpaLoopData; brainslicer: BrainSlicerData; amesroom: AmesRoomData; figure: FigureData; link: LinkData;
};

export type WidgetBlock = { [K in WidgetKind]: { t: "widget"; kind: K; v: 1; data: WidgetDataByKind[K] } }[WidgetKind];

/** One labelled point of a figure. x and y are inside the viewBox. */
/** `n`: the label's number as the website shows it (left column top to bottom, then right). Optional: older servers do not send it. */
export type FigureLabel = { id: string; name: string; x: number; y: number; about: string; n?: number };

/** GET /study/figures/:id: a labelled drawing as data. */
export type Figure = {
  v: 1;
  id: string;
  title: string;
  summary: string;
  /** "minX minY width height". */
  viewBox: string;
  labels: FigureLabel[];
  /**
   * Where the numbers go on a phone: the drawing with room beside it for the
   * numbers (`viewBox`), the inner edge of each margin, the size of one screen
   * pixel, and each number's height. Its line runs to the label's own x and y.
   */
  margin?: { viewBox: [number, number, number, number]; left: number; right: number; px: number; at: { id: string; n: number; side: "left" | "right"; y: number }[] };
  /**
   * The drawing as standalone SVG documents (colours already resolved, no CSS
   * needed), for react-native-svg. Shapes carry data-part="<label id>" and
   * lines data-line="<label id>" so the app can light up the tapped part.
   */
  svg: { light: string; dark: string };
};

// ---------------------------------------------------------------------------
// Study: modules, sections, state, checkpoints, tests, notes
// ---------------------------------------------------------------------------

export type StudyActivity = { id: string; title: string; why: string; kind: "coach" | "lesson" | "detective" | "scenarios" | "terms" | "consult" | "notes"; target: AppTarget };

export type ModuleStatus = {
  readDone: number;
  readTotal: number;
  written: boolean;
  actsDone: number;
  actsTotal: number;
  tested: boolean;
  best: number | null;
  total: number | null;
  pct: number;
  complete: boolean;
  seconds: number;
};

export type StudyNext =
  | { kind: "read" | "test" | "retest"; moduleId: string; sectionId: string; label: string; due?: string; target: AppTarget }
  | { kind: "checkpoint" | "write"; moduleId: string; label: string; target: AppTarget }
  | { kind: "practise"; moduleId: string; activityId: string; label: string; target: AppTarget }
  | { kind: "done"; label: string; target: AppTarget };

export type ModuleSummary = {
  id: string;
  num: number;
  title: string;
  emoji: string;
  tagline: string;
  when: string;
  minutes: number;
  status: ModuleStatus;
};

/** GET /study/modules */
export type StudyHome = {
  modules: ModuleSummary[];
  next: StudyNext;
  goal: { points: number; goal: number; streak: number };
  courseMinutes: number;
};

export type SectionToc = {
  id: string;
  num: string;
  title: string;
  part: string | null;
  tag: "core" | "extra" | null;
  level: Level | null;
  levelCheck: Level | null;
  isTest: boolean;
  words: number;
  /** Day (YYYY-MM-DD, India) the student finished it, or null. */
  doneOn: string | null;
};

export type CheckpointStatus = "early" | "waiting" | "ready" | "done";
export type CheckpointSummary = { n: number; key: string; title: string; sectionIds: string[]; status: CheckpointStatus; best: number | null; total: number | null };

/** GET /study/modules/:moduleId */
export type ModuleDetail = ModuleSummary & {
  outcomes: string[];
  writeTask: string;
  noteId: string | null;
  activities: (StudyActivity & { doneOn: string | null })[];
  sections: SectionToc[];
  checkpoints: CheckpointSummary[];
  next: StudyNext;
  nextModule: { id: string; num: number; title: string } | null;
  /** Day the next re-test is due, or null. */
  retestDue: string | null;
};

/** A short part of a section (the reader shows one at a time). */
/**
 * One part of a section. `title` is its one heading (not repeated in blocks).
 * `quiet`: do not print the title as a heading (it is the section's own title,
 * or the first block prints it). `under`: the earlier heading this part carries on.
 */
export type SectionChunk = { title: string; words: number; blocks: Block[]; tag?: "core" | "extra"; under?: string; quiet?: boolean };

/**
 * A question of a server-graded test. No answer is sent. `key` is what the
 * app sends back with the pick.
 */
export type TestQuestion = { key: string; q: Inline; options: Inline[] };

/** GET /study/modules/:moduleId/sections/:sectionId */
export type SectionContent = {
  contentSchemaVersion: number;
  moduleId: string;
  moduleNum: number;
  moduleTitle: string;
  section: SectionToc;
  chunks: SectionChunk[];
  /** Short meanings of the key words marked in the text (drawn as `word`). */
  words?: { word: string; means: string }[];
  /** Links to other sections: the words are drawn as *words* in the text; the app makes them tappable. */
  links?: { word: string; moduleId: string; sectionId: string }[];
  /** Say-it-out-loud cards, shown after the reading. */
  recall: Card[];
  viva: Card[];
  /** Practice questions with answers (not a test). Empty for the module test. */
  mcq: Mcq[];
  /** Only for the module test section: questions without answers; submit to POST /study/modules/:id/test. */
  test: { questions: TestQuestion[] } | null;
  prev: { sectionId: string; title: string } | null;
  next: { sectionId: string; title: string } | null;
  /** Checkpoints of this module, to offer one when finishing this section opens it. */
  checkpoints: { n: number; key: string; sectionIds: string[]; later: string[] }[];
};

/** The student's whole learn record (one JSON document). Unknown fields must be sent back untouched. */
export type LearnState = {
  v: 1;
  xp: number;
  streak: { count: number; best: number; lastDay: string | null; freezes: number };
  daily: { day: string | null; xp: number; goalHit: boolean };
  dailyGoal: number;
  lessons: Record<string, { stars: 0 | 1 | 2 | 3; best: number; plays: number }>;
  srs: Record<string, { box: number; due: string }>;
  badges: string[];
  bestCombo: number;
  answered: number;
  correct: number;
  chests: number;
  blitzBest: number;
  coach: { concepts: Record<string, unknown>; confusions: Record<string, number> };
  history: Record<string, number>;
  detectiveBest: number;
  notesRead: Record<string, string>;
  study: StudyProgress;
  lab: Record<string, unknown>;
};

export type StudyProgress = {
  /** "module/section" to the day it was finished. */
  done: Record<string, string>;
  secs: Record<string, number>;
  tests: Record<string, { best: number; total: number; day: string; tries: number; days?: number }>;
  written: Record<string, string>;
  acts: Record<string, Record<string, string>>;
  last: { module: string; section: string } | null;
};

/** GET /study/state */
export type LearnStateResult = { state: LearnState; /** India date today, YYYY-MM-DD: use it for every "day" written into the state. */ today: string };

/** PUT /study/state: send the app's copy; the server merges it with the stored copy and answers the result. */
export type SaveLearnStateBody = { state: LearnState };
export type SaveLearnStateResult = {
  /** The merged, stored state. Replace the app's copy with it. */
  state: LearnState;
  /** True when the server cut down points it did not believe. */
  clamped: boolean;
};

/** GET /study/modules/:moduleId/checkpoints/:n */
export type CheckpointContent = {
  n: number;
  key: string;
  title: string;
  status: CheckpointStatus;
  /** This sitting's questions (never-seen first, then missed; none already right). Answers are not sent. */
  questions: TestQuestion[];
  /** Recall cards for the same sections. */
  recall: Card[];
  /** How many of the checkpoint's questions are right now, out of all. */
  known: { right: number; total: number };
};

/** POST /study/modules/:moduleId/checkpoints/:n/answers and POST /study/modules/:moduleId/test */
export type SubmitPicksBody = { /** question key to the chosen option index. */ picks: Record<string, number> };

export type QuestionReview = { key: string; picked: number | null; answer: number; correct: boolean; why: Inline | null };

export type CheckpointResult = {
  /** This sitting. */
  right: number;
  asked: number;
  /** Across the whole checkpoint after this sitting. */
  known: { right: number; total: number };
  review: QuestionReview[];
  state: LearnState;
};

export type ModuleTestResult = {
  right: number;
  total: number;
  best: number;
  tries: number;
  review: QuestionReview[];
  state: LearnState;
};

/** Bookmarks and personal notes, keyed "moduleId/sectionId". `at` is epoch milliseconds. */
export type Marks = {
  v: 1;
  bookmarks: Record<string, { on: boolean; at: number }>;
  notes: Record<string, { text: string; at: number }>;
};

/** GET /study/marks */
export type MarksResult = { marks: Marks; /** False until the notes database step is run: keep marks on the phone only. */ synced: boolean };
/** PUT /study/marks: send only what changed. */
export type SaveMarksBody = { changes: Marks };
export type SaveMarksResult = { marks: Marks; synced: boolean };

export type RevisionNoteBullet = string | [student: string, clinician: string];
export type RevisionNoteSummary = { id: string; block: number; blockTitle: string; title: string; emoji: string; tagline: string; readOn: string | null };
/** GET /study/notes */
export type RevisionNoteList = { blocks: string[]; notes: RevisionNoteSummary[] };
/** GET /study/notes/:noteId */
export type RevisionNote = RevisionNoteSummary & {
  tldr: RevisionNoteBullet;
  sections: { title: string; tone?: "lime" | "blue" | "ink" | "white"; style?: "list" | "chips" | "steps" | "alert"; points: RevisionNoteBullet[] }[];
  terms: [lay: string, clinical: string][];
  figures: { id: string; focus?: string[]; quiz?: boolean; caption?: string }[];
};

// ---------------------------------------------------------------------------
// Notifications and push
// ---------------------------------------------------------------------------

export type NotificationRow = {
  id: string;
  type: "message" | "nudge" | "achievement" | "certificate" | string;
  title: string;
  /** Plain text, up to 500 characters. */
  body: string;
  createdAt: string;
  readAt: string | null;
  target: AppTarget;
  /** For an admin: what it is about and how that stands now. */
  about?: import("./contract-today").NoticeAbout;
};

/** GET /notifications (paged) */
export type NotificationList = Page<NotificationRow> & { unread: number };

/** GET /notifications/:id (marks it read) */
export type NotificationDetail = NotificationRow & {
  /** "From the VIBHA team", or the batchmate who answered a doubt. */
  from: string;
  /** The message as blocks (paragraphs, lists, links), never HTML. */
  content: MessageBlock[];
  /** Links found in the message, in order. */
  links: { label: string; target: AppTarget | null; url: string | null }[];
  /** "I have read it": asked for, and when it was tapped (POST /notifications/:id/have-read). Absent: not asked. */
  haveRead?: { asked: true; at: string | null };
};

export type MessageBlock =
  | { t: "p"; spans: MessageSpan[] }
  | { t: "h"; spans: MessageSpan[] }
  | { t: "ul" | "ol"; items: MessageSpan[][] };
export type MessageSpan = { text: string; bold?: boolean; italic?: boolean; link?: { target: AppTarget | null; url: string | null } };

/** POST /notifications/read-all */
export type ReadAllResult = { unread: 0 };

/** GET /notifications/preferences, PUT the same shape (any subset). */
export type NotificationPrefs = {
  /** Master switch for push on this account. */
  push: boolean;
  messages: boolean;
  doubtReplies: boolean;
  achievements: boolean;
  /** A daily study reminder made on the phone (local notification). */
  studyReminder: boolean;
  /** "HH:MM" India time. */
  studyReminderTime: string;
  /**
   * Who makes the study reminder. "server": sent once a day at most, not on a
   * day already done. "phone" (or missing): the phone makes it itself, as
   * older apps and an older server do. An app that can leave it to the server
   * sends "server" with its own changes.
   */
  studyReminderBy?: "phone" | "server";
  /** False until the app database step is run: preferences are then kept on the phone only. */
  synced: boolean;
  /** Clinic reminders, each on or off (missing from older servers: all on). */
  reminders?: ReminderPrefs;
};

/** Smart reminders a student can turn off one by one (Settings, app and website). */
export type ReminderPrefs = {
  /** Morning of an OPD day: "OPD today, evening 5 to 8". */
  opdDay: boolean;
  /** 30 minutes before a session they must attend. */
  sessionSoon: boolean;
  /** Scanned in but not out, shortly after the session ends. */
  scanOut: boolean;
  /** The evening after an OPD visit with no case log. */
  caseLog: boolean;
  /** When leaves left drop to 1. */
  leaveLow: boolean;
};

/** The `data` object of every push the server sends. */
export type PushData = {
  notificationId: string;
  type: string;
  target: AppTarget;
  /** Admin notices only: which one, and the doubt id, person key or student id a tap opens. */
  admin?: AdminPushKind | AdminAlertKind;
  id?: string | null;
};
/** The admin phone notices (GET/PUT /admin/push-preferences turns each on or off). The last two are grouped ("3 requests waiting"); their `id` is the batch. */
export type AdminPushKind = "new_doubt" | "new_enquiry" | "falling_behind" | "requests_waiting" | "case_pdfs" | "work_sent";
/** Admin phone notices with no switch of their own (a safety net, always sent): a session started and nobody pressed Start tracking; `id` is the session. */
export type AdminAlertKind = "session_not_tracked";

// ---------------------------------------------------------------------------
// Doubts
// ---------------------------------------------------------------------------

export type DoubtRow = {
  id: string;
  title: string;
  topic: string | null;
  kind: "doubt" | "complaint";
  status: "open" | "solved" | "hidden";
  cohortId: string | null;
  author: string;
  mine: boolean;
  replies: number;
  /** Who answered last: the VIBHA team ("faculty") or a student; null with no answers. Missing on older servers. */
  lastReplyBy?: "student" | "faculty" | null;
  createdAt: string;
  /** Asked from a page or a question with the Ask button. Missing on older servers. */
  place?: DoubtPlace;
  /** With ?spots=1: the answer, to show at the place it was asked. */
  answer?: { body: string; by: "student" | "faculty" | null };
  /** The first words of my own private message, to tell one from another. Only in ?mine=1; missing on older servers. */
  start?: string;
};

/**
 * The posting rules (plain words from the code of conduct). Shown before a
 * student's first post in Doubts or on the wall, with I agree. `accepted`
 * stays false until the agreement can be stored, so the rules show before
 * every post then; posting is never refused for it.
 */
export type Conduct = { accepted: boolean; title: string; rules: string[]; /** The full code of conduct, a website path. */ link: string };

/** GET /doubts?cohort=&mine=1 (paged) */
export type DoubtList = Page<DoubtRow> & { cohorts: { id: string; name: string }[]; ready: boolean; /** The class wall is open for you (the website links it from Doubts). Missing on older servers. */ wall?: boolean; /** The posting rules. Missing on older servers (no rules step). */ conduct?: Conduct };

export type DoubtReply = { id: string; author: string; mine: boolean; body: string; votes: number; youVoted: boolean; isSolution: boolean; createdAt: string };

/** GET /doubts/:id */
export type DoubtThread = Omit<DoubtRow, "replies"> & { body: string; replies: DoubtReply[]; /** For the admin only: a reason why the team should not have their number. Decide with POST /admin/doubts/:id/number { keep }. */ numberAsk?: true; /** A private concern closed without a reply, with the line for the student. */ closed?: { reason: string | null; at: string } };

/** Where a doubt was asked from (src/lib/doubts/place.ts). */
export type DoubtPlace = {
  at: "notes" | "quiz" | "lecture" | "case" | "medicine";
  page: string;
  part?: string;
  path: string;
  q?: { key: string; text: string; right?: string; pick?: string };
  wrong?: boolean;
};

/** POST /doubts */
export type AskDoubtBody = {
  /** Asked from a page or a question. Older servers ignore it. */
  place?: DoubtPlace;
  title: string;
  body: string;
  topic?: string;
  cohortId?: string | null;
  markAs?: "doubt" | "complaint";
  /** The same id on every try of one doubt: a Try again after a lost answer does not post it twice. */
  clientId?: string;
  /** The student pressed I agree on the posting rules just now. */
  acceptConduct?: boolean;
  /** Seen the patient details warning and says it is wrong. */
  falseAlarm?: true;
};
export type AskDoubtResult = { id: string };
/**
 * Doubts, answers, typed assignments and case PDFs that seem to name a patient are refused
 * (bad_request) with `details.patientDetails`: what was found, never the words. Sent again with
 * `falseAlarm: true` they go through, and the admin sees a mark.
 */
export type PatientDetailKind = "phone" | "email" | "id" | "name";
/** POST /doubts/:id/replies */
export type ReplyBody = { body: string };
/** POST /doubts/:id/replies/:replyId/vote */
export type VoteBody = { on: boolean };
/** POST /doubts/:id/solved */
export type SolvedBody = { replyId: string | null };
export type DoubtActionResult = { thread: DoubtThread };
/** POST /doubts/reports: report a doubt (no replyId), an answer (replyId), or the person who wrote it (about: "person"). New in 2026-12; older servers answer not found. */
export type DoubtReportBody = { doubtId: string; replyId?: string | null; about?: "content" | "person"; reason?: string };
export type DoubtReportResult = { reported: true };

// ---------------------------------------------------------------------------
// Progress, achievements, certificates, settings
// ---------------------------------------------------------------------------

export type TopicScore = {
  id: string;
  title: string;
  kind: "topic" | "subject" | "skill";
  /** Chance of a right answer on a medium question, 0 to 1. */
  p: number;
  n: number;
  studyTarget: AppTarget | null;
  practiceTarget: AppTarget;
};

export type Strengths = { strongest: TopicScore[]; weakest: TopicScore[]; all: TopicScore[]; hasData: boolean };

/** GET /progress */
export type Progress = {
  lectures: { courseId: string; title: string; completed: number; total: number }[];
  study: { modulesDone: number; modulesTotal: number; sectionsDone: number; sectionsTotal: number; seconds: number; xp: number; streak: number; bestStreak: number } | null;
  /** Points per day for the last 14 days, oldest first. */
  days: { day: string; xp: number }[];
  strengths: Strengths | null;
};

export type Credential = {
  credentialId: string;
  type: "badge" | "certificate";
  status: "draft" | "approved" | "issued" | "revoked";
  title: string;
  description: string | null;
  icon: string | null;
  tone: string;
  issuedAt: string | null;
  revokedAt: string | null;
  revokeReason: string | null;
  kind: string | null;
  expiresAt: string | null;
  /** Public page that proves the certificate (certificates only). */
  verifyUrl: string | null;
};

export type BadgeProgress = { id: string; type: "badge" | "certificate"; title: string; description: string | null; icon: string | null; tone: string; earned: boolean; status: string; progress: string };

/** GET /achievements */
export type Achievements = { earned: Credential[]; progress: BadgeProgress[] };

/** GET /journey: My journey, the website's /journey numbers. `levelPct` is 0 to 1; `points` and `rank` are null off the leaderboard. */
export type JourneyStat = { key: "online" | "lectures" | "finished" | "streak" | "points" | "practice"; label: string; value: string; sub?: string };
export type Journey = { level: number; title: string; levelPct: number; points: number | null; week?: number | null; rank: number | null; streak: number; stats: JourneyStat[] };

/** GET /achievements/:credentialId/pdf: a short-lived address of the PDF. */
export type CertificatePdfLink = { url: string; expiresIn: number };

/** GET /settings */
export type Settings = {
  account: { email: string | null; name: string | null; roleLabel: string; rollNumber: string | null; mobileNumber: string | null };
  device: DeviceState;
  notifications: NotificationPrefs;
  support: { whatsapp: string; email: string };
  legal: { termsUrl: string; privacyUrl: string };
  app: { minSupportedVersion: string; latestVersion: string };
};

// ---------------------------------------------------------------------------
// Learning map (/study/map) and class wall (/wall)
// ---------------------------------------------------------------------------

/** How well a skill is known. `label` words come with each answer (MapState.label). */
export type MapStateKey = "new" | "learning" | "shaky" | "mastered" | "decaying";
export type MapState = { key: MapStateKey; label: string };
export type MapCell = { skill: string; label: string; state: MapStateKey; hasItems: boolean; /** Chance of a right answer, 0 to 1, once calibrated; else null. */ p: number | null };
export type MapTopic = { id: string; title: string; studyTarget: AppTarget | null; cells: MapCell[] };
export type MapWeak = { skill: string; topic: string; label: string; state: MapStateKey; studyTarget: AppTarget | null };
export type MapMixUp = { a: string; b: string; n: number; topic: string | null; topicTitle: string | null };

/** GET /study/map: the website's /study/map (loadStudentMap). Staff accounts get `learner: false` and an empty map. */
export type StudyMap = {
  learner: boolean;
  /** Reviews due, mixed into the next practice round. */
  due: number;
  calibrated: boolean;
  /** Answers still needed before chances show (0 once calibrated). */
  answersToCalibrate: number;
  states: MapState[];
  /** Column names, in the order of each topic's cells. */
  skills: string[];
  weak: MapWeak[];
  mixUps: MapMixUp[];
  topics: MapTopic[];
};

export type MapQuestion =
  | { id: string; kind: "mcq"; topic: string; label: string; text: string; vignette?: string; options: string[]; answer: number; student: string; clinician: string }
  | { id: string; kind: "tf"; topic: string; label: string; text: string; answer: boolean; student: string; clinician: string };
/** GET /study/map/practice?topic= : a round picked for this student (the website's /study/map/practice). Without a topic it is mixed practice. */
export type MapPractice = { title: string; topic: string | null; round: string; saving: boolean; questions: MapQuestion[] };
/** POST /study/map/practice/answers : one answer, graded on the server and fed to the map. */
export type MapAnswerBody = { item: string; choice: number | boolean | "skip"; ms?: number };
export type MapAnswerResult = { ok: boolean; saved: boolean };

export type WallReactionKey = "heart" | "insight" | "question" | "applause" | "worry";
/** Authors are never sent: posts are "Faculty", "Anonymous" or "Cohort member". `mine` is the reactions you gave. */
export type WallReplyItem = { id: string; content: string; isAnonymous: boolean; isFaculty: boolean; createdAt: string; reactions: Partial<Record<WallReactionKey, number>>; mine: WallReactionKey[] };
export type WallPostItem = WallReplyItem & { isPinned: boolean; replies: WallReplyItem[] };
/** GET /wall: the newest 50 posts, pinned first. */
export type WallFeed = { posts: WallPostItem[]; /** The posting rules. Missing on older servers (no rules step). */ conduct?: Conduct };
/** POST /wall/posts and POST /wall/posts/:postId/replies */
export type WallWriteBody = { content: string; isAnonymous?: boolean; /** POST /wall/posts: the student pressed I agree on the posting rules just now. */ acceptConduct?: boolean };
export type WallWriteResult = { id: string };
/** POST /wall/reactions : the same reaction again takes it back. */
export type WallReactBody = { postId?: string; replyId?: string; reaction: WallReactionKey };
export type WallReactResult = { added: boolean };
/** POST /wall/reports */
export type WallReportBody = { postId?: string; replyId?: string; reason?: string };

// ---------------------------------------------------------------------------
// Practise and Library
// (Current types for these routes: contract-practise-admin.ts. These stay for
// the routes' first version, which still answers with these fields.)
// ---------------------------------------------------------------------------

/**
 * POST /play/:game/:action { args } answers this. `kind` is "<game>.<action>"
 * and `data` is the website action's own answer for that kind (see the table
 * in docs/app/API_CONTRACT.md, section 2.12, for each kind's data type and
 * where it is defined). `v` is the version of that data shape.
 */
export type PlayBody = { args: unknown[] };
export type PlayResult<T = unknown> = { kind: string; v: 1; data: T };

/** GET /library/medicines */
export type MedicineRow = { id: string; name: string; cls: string; group: string; brands: string[]; uses: string[]; line: string; dose: string };
export type MedicineList = { v: 1; groups: string[]; rows: MedicineRow[] };

/**
 * GET /library/medicines/:medId. `med`, `mechanism`, `visuals` and `halfLife`
 * are the website's own objects (types `Med` in src/lib/meds/types.ts,
 * `mechanismOf`, `medVisuals` and `halfLifeOf` in src/lib/meds); copy those
 * types into the app with this file.
 */
export type MedicinePage = {
  v: 1;
  med: Record<string, unknown> & { id: string; name: string; cls: string; group: string };
  related: { id: string; name: string; cls: string }[];
  mechanism: Record<string, unknown> | null;
  visuals: Record<string, unknown>[] | null;
  halfLife: Record<string, unknown> | null;
  study: { moduleId: string; title: string; target: AppTarget } | null;
};

// ---------------------------------------------------------------------------
// Admin (admin and view admin read; only the super admin writes)
// (Current types for these routes: contract-practise-admin.ts.)
// ---------------------------------------------------------------------------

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
  /** "locked" | "expired" | "active" | the invite states of src/lib/people/account-status.ts */
  account: string;
  presence: "now" | "today" | "week" | "quiet" | "never";
  lastSeen: string | null;
  cohorts: { id: string; name: string }[];
  minutes7: number;
  activeDays30: number;
  lecturesDone: number;
  lecturesAvailable: number;
  xp: number;
  flags: AttentionFlag[];
  /** Added ahead: the day they start, while it is still to come. */
  joinsOn?: string | null;
};

/** GET /admin/home */
export type AdminHome = {
  v: 1;
  counts: { students: number; activeThisWeek: number; onNow: number; needsLook: number; locked: number; openComplaints: number };
  /** Students that need a look, most flags first (at most 20). */
  needsLook: AdminStudentRow[];
  live: { userId: string; name: string | null; where: string; lessonId: string | null; since: string; watching: boolean }[];
};

/** GET /admin/students?search=&cohort=&flag= (paged) */
export type AdminStudentList = Page<AdminStudentRow> & { total: number; cohorts: { id: string; name: string }[] };

/**
 * GET /admin/students/:id. `detail` is the website's loadStudentDetail answer
 * (src/lib/analytics/activity.ts): visits, lectures and study for 30 days.
 */
export type AdminStudentProfile = { row: AdminStudentRow | null; detail: Record<string, unknown> | null };

/** POST /admin/students/:id/lock */
export type LockBody = { reason?: string };
export type LockResult = { blocked: boolean };

/** POST /admin/messages: a bell notice (and push) to students, optional email. */
export type SendMessageBody = { userIds: string[]; title: string; /** Plain text; paragraphs split by blank lines. */ text: string; alsoEmail?: boolean };
export type SendMessageResult = { created: number; emailed: number; emailFailed: number; batchId: string | null };
/** GET /admin/messages: recent sends with how many opened them. */
export type MessageBatches = { batches: { batchId: string; title: string; sentAt: string; total: number; opened: number; type: string }[]; ready: boolean };

/** POST /admin/doubts/:id/hide */
export type HideBody = { hidden: boolean };

/* =====================================================================
 * Clinic: schedule, QR attendance, leave, OPD cases (docs/app/API_CONTRACT_CLINIC.md)
 * Dates are "YYYY-MM-DD" and times "HH:MM", clinic local time (India, UTC+05:30).
 * Instants (scan times, decisions) are ISO strings.
 * ===================================================================== */

export type ClinicKind = "opd_morning" | "opd_evening" | "class" | "online_class" | "early_class" | "other";
export type ClinicBatch = "morning" | "evening";
export type ClinicDirection = "in" | "out";

/** One student's place in a session. */
export type ClinicMyStatus =
  | "upcoming" // not started (or open and not scanned yet)
  | "in" // scanned in, not out yet
  | "present" // scanned in and out
  | "late" // scanned in after start + late minutes
  | "no_scan_out" // scanned in, session over, never scanned out (flagged, not invented)
  | "on_leave" // approved leave
  | "absent" // required, over, no scan, no leave
  | "cancelled"
  | "not_required"; // OPD day the student is not assigned to

export type ClinicSession = {
  id: string;
  cohortIds: string[];
  date: string;
  start: string;
  end: string;
  kind: ClinicKind;
  title: string;
  place: string | null;
  onlineLink: string | null;
  compulsory: boolean;
  status: "scheduled" | "cancelled";
  origin: "timetable" | "one_off";
  note: string | null;
  /** "2026-11-18 08:00" when the admin moved it. */
  movedFrom: string | null;
  /** OPD sessions only. */
  batch: ClinicBatch | null;
  /** The admin's Start tracking (admin answers only; absent in older ones). */
  tracking?: ClinicTracking;
  /** The weekly slot that made it: null for a one day session (absent in older answers). */
  slotId?: string | null;
  sort?: ClinicSort;
  /** The lecture that is the recording of this session, when one is linked. Absent otherwise and from older servers. */
  recordingLessonId?: string;
  /** The course of that lecture, for the website's address of it. Only in a student's own answers, beside `recordingLessonId`. */
  recordingCourseId?: string;
};

/** A session as one student sees it. */
export type ClinicMySession = ClinicSession & {
  /** Required for this student: compulsory classes, and OPD days they are assigned to. */
  required: boolean;
  /** OPD session on one of this student's published OPD days. */
  assigned: boolean;
  /** Scanning is accepted now (30 minutes before start to 60 minutes after end). */
  open: boolean;
  /** Round 15, optional: the admin stopped check-in or ended the session. `line` is the plain words to show. Absent otherwise and from older servers. */
  checkIn?: { state: "stopped" | "ended"; at: string; line: string };
  my: {
    status: ClinicMyStatus;
    inAt: string | null;
    outAt: string | null;
    late: boolean;
    minutes: number | null;
    leaveId: string | null;
    earlyLeaveAt: string | null;
    /** How it counts (Present, Late, On leave, Absent, Left early (approved)); null when it does not count. */
    mark?: "present" | "late" | "on_leave" | "absent" | "left_early" | null;
    /** Always false since 23 Dec 2026: a day marked Absent is absent, not a leave (older servers: missed, counted as a leave). */
    missedOpd?: boolean;
    /** An OPD day that is over and the admin has not marked: "Not marked yet", in no count. `status` is "upcoming" (older apps). */
    notMarked?: true;
    /** The day's case PDF is with the admin: waiting for approval, in no count until decided. */
    casesSent?: true;
    /** Present online (watched the recording): counts as full present. Absent from older servers. */
    online?: boolean;
    /** Online present is given for this class and is added once it is over (an in person scan wins). */
    onlineHeld?: boolean;
    /** They pressed Leave: until then they can take it back (POST /clinic/sessions/:id/leave/undo). */
    leaveUndoUntil?: string;
  };
};

export type ClinicDay = { date: string; note: string | null; sessions: ClinicMySession[] };

/** GET /clinic/today */
export type ClinicToday = {
  v: 1;
  date: string;
  cohortId: string | null;
  note: string | null;
  sessions: ClinicMySession[];
  /** Today is one of my OPD days. */
  opd: { batch: ClinicBatch; start: string | null; end: string | null; sessionId: string | null; assignmentId: string } | null;
  leavesLeft: number | null;
  /** Past OPD days with no case log yet. */
  logsDue: number;
  /** Offer Scan today: false only when every session of all their cohorts today is OPD (or there is none). Absent from older servers. */
  scan?: boolean;
};

/** GET /clinic/week?start=YYYY-MM-DD (start defaults to this Monday; 7 days). */
export type ClinicWeek = { v: 1; from: string; to: string; cohortId: string | null; days: ClinicDay[] };

/** POST /clinic/scan. Send `token` (from the QR) or `code` (6 characters). */
export type ClinicScanBody = { token?: string; code?: string; direction?: ClinicDirection };
export type ClinicScanResult = { sessionId: string; title: string; direction: ClinicDirection; at: string; late: boolean; minutes: number | null };

/**
 * Marking attendance in two steps (the screens ask before anything is saved):
 *   1. POST /clinic/scan/identify { token | code }: which session this is and
 *      where the student stands in it. Saves nothing. Answers a `ticket` that
 *      is good for about 2 minutes, for this student and this session only,
 *      so the changing QR can rotate while the student reads the screen.
 *   2. POST /clinic/scan/confirm { ticket, direction, attemptId }: saves IN
 *      or OUT. `direction` is always sent. `attemptId` is made once per
 *      Confirm press and sent again on a retry, so a double tap or a retry
 *      never saves twice. A mark that is already there is answered with
 *      `already: true` and its first time; it is never moved.
 * A refusal carries `error.details.reason` (ClinicScanReason).
 */
export type ClinicScanReason =
  | "not_a_code" // not one of our codes, or the wrong 6 characters
  | "code_expired" // an older code: scan the one on the screen now
  | "wrong_cohort" // the session is for another group
  | "not_open_yet" // more than 30 minutes before the start
  | "closed" // more than 60 minutes after the end
  | "cancelled"
  | "ticket_expired" // too long between scan and Confirm: scan again
  | "out_before_in"
  | "opd_manual"; // OPD attendance is marked by the admin, never scanned
export type ClinicScanIdentifyBody = { token?: string; code?: string };
/** One of the two buttons: `reason` says in one line why it is off. */
export type ClinicScanChoice = { allowed: boolean; reason: string | null };
export type ClinicScanIdentify = {
  ticket: string;
  ticketExpiresAt: string;
  /** The server's clock when it answered (to count the ticket down without trusting the phone's clock). */
  now: string;
  session: { id: string; title: string; kind: ClinicKind; date: string; start: string; end: string; place: string | null };
  /** none: not marked yet. in: marked IN, not OUT. out: marked IN and OUT. */
  state: "none" | "in" | "out";
  inAt: string | null;
  outAt: string | null;
  in: ClinicScanChoice;
  out: ClinicScanChoice;
};
export type ClinicScanConfirmBody = { ticket: string; direction: ClinicDirection; attemptId: string };
export type ClinicScanConfirm = {
  sessionId: string;
  title: string;
  direction: ClinicDirection;
  /** When the mark was recorded (the first time, when `already`). */
  at: string;
  /** This mark was already there; nothing changed. */
  already: boolean;
  /** One plain line: "Marked IN at 9:02 am." or "Already marked IN at 9:02 am. Nothing was changed." */
  message: string;
  late: boolean;
  minutes: number | null;
};

/** GET /clinic/attendance */
export type ClinicAttendanceSummary = {
  required: number;
  attended: number;
  late: number;
  onLeave: number;
  absent: number;
  noScanOut: number;
  /**
   * countedPresent / counted, 0 to 100; null when nothing counted yet. Sessions on
   * approved leave are in neither number.
   * Approved early leave counts as came. `attended` also counts sessions joined that were not required.
   */
  percent: number | null;
  minutes: number;
  /** The bottom number of the percentage: required sessions that are over, leave left out. */
  counted: number;
  /** The top number: of those, the ones the student came to (present, late, left early). */
  countedPresent: number;
  /** Came on time (not late, not left early). */
  present: number;
  /** Came and left early with approved leave. */
  leftEarly: number;
  /** Of the sessions came to, the ones present online (already in attended and present). Absent from older servers. */
  online?: number;
};
export type ClinicMyAttendance = { v: 1; cohortId: string | null; summary: ClinicAttendanceSummary; sessions: ClinicMySession[] };

export type ClinicLeaveStatus = "pending" | "approved" | "rejected" | "cancelled";
export type ClinicLeaveRequest = {
  id: string;
  userId: string;
  cohortId: string;
  kind: "leave" | "early" | "missed";
  sessions: { id: string; date: string; start: string; title: string }[];
  leaveAt: string | null;
  reason: string | null;
  status: ClinicLeaveStatus;
  overLimit: boolean;
  /** Sessions this request uses as leaves (early leave uses none). */
  cost: number;
  decidedAt: string | null;
  decisionNote: string | null;
  createdAt: string;
  /** Admin decision only: the student's bell/push notice could not be written. */
  notifyFailed?: boolean;
  /** Only on an approval just taken back: OPD days that could not be put back (give the student a day), and new days that stay because they came. */
  daysBack?: { missing: string[]; kept: string[] };
};
export type ClinicLeaveBalance = { allowance: number; used: number; pending: number; left: number };

/** GET /clinic/leave */
export type ClinicMyLeave = {
  v: 1;
  cohortId: string | null;
  balance: ClinicLeaveBalance;
  requests: ClinicLeaveRequest[];
  /** Since 23 Dec 2026: every class and OPD day from today until the batch ends, to ask leave for. Absent on older servers (read the weeks instead). */
  upcoming?: ClinicMySession[];
};
/**
 * GET /clinic/leave, optional (absent on older servers, and for a student with no OPD yet): days off OPD
 * asked from the Leave screen. `ranges` are my stretches (newest first), the same ones as on the OPD page.
 * A stretch starting before `editableFrom` (but not before today) goes to the admin as waiting.
 */
export type ClinicMyLeaveDaysOff = { ranges: ClinicOpdAwayRange[]; editableFrom: string; today: string; maxDays: number; reasonMax: number };
export type ClinicMyLeaveDaysOffFields = { daysOff?: ClinicMyLeaveDaysOff };
/** POST /clinic/leave */
export type ClinicLeaveBody = {
  sessionIds: string[];
  reason: string;
  /** Round 15, optional: one id per filled form (8 to 64 letters, digits, - or _), the same on Try again. A repeat answers the request already stored instead of making a second one. Older servers ignore it. */
  clientId?: string;
};
/** POST /clinic/leave/early */
export type ClinicEarlyLeaveBody = {
  sessionId: string;
  leaveAt: string;
  reason: string;
  /** Round 15, optional: as on ClinicLeaveBody (one per filled form, the same on Try again). Older servers ignore it. */
  clientId?: string;
};

export type ClinicQuota = { base: number; extras: { /** Sent since 23 Dec 2026: lets the admin take it away again. */ id?: string; count: number; note: string | null; at: string }[]; total: number; done: number; pending: number };
export type ClinicVisit = {
  assignmentId: string;
  date: string;
  batch: ClinicBatch;
  start: string | null;
  end: string | null;
  sessionId: string | null;
  /** done: case log sent; due: past and no log yet; upcoming; absent: the admin marked Absent (lowers attendance, uses no leave); missed: older servers only. */
  state: "upcoming" | "today" | "due" | "done" | "absent" | "missed" | "on_leave";
  log: { cases: number; absent: boolean; note: string | null } | null;
  /** The day's case PDF is with the admin: nothing more to send now. */
  sent?: true;
  /** The admin sent the day's PDF back: fix it and send again. */
  back?: true;
  /** Why it was sent back, in the admin's words. */
  backNote?: string;
  /** What was sent for this day is "I didn't get a case", not PDFs. */
  noCase?: true;
  /** The OPD of that day is cancelled. Missing: it is on, or an older server. */
  cancelled?: true;
  /** The day is over and the admin has not marked it: never missed, no leave used. `state` is "due" (older apps). */
  notMarked?: true;
  /** True when this is a voluntary extra day (never part of the required total unless the admin counts it). */
  extra?: boolean;
};

/** GET /clinic/opd */
export type ClinicMyOpd = {
  v: 1;
  cohortId: string | null;
  batch: ClinicBatch | null;
  /** The student picks once; after that only the admin changes it. */
  canChooseBatch: boolean;
  casesPerVisit: number;
  quota: ClinicQuota;
  visits: ClinicVisit[];
};
/** PUT /clinic/opd/batch */
export type ClinicBatchBody = { batch: ClinicBatch };
/** POST /clinic/opd/logs */
export type ClinicCaseLogBody = { assignmentId: string; cases: number; absent?: boolean; note?: string };

/* ----------------------------- admin ----------------------------- */

/** `ended`: the batch was marked ended (pickers hide it unless asked). Absent on running batches and from older servers. */
export type ClinicCohortRef = { id: string; name: string; ended?: boolean };

/** GET /clinic/admin/overview?cohort=&date= (date: any day, default today, India time) */
/** One OPD session with work for the admin. `waiting`: cases sent, to approve; `left`: the day is over, nothing sent and not marked; `count`: both. `label`: "Approve OPD: Tue evening, 2 students", "Mark OPD: Tue evening, 3 students". */
export type ClinicOpdToMark = { sessionId: string; date: string; batch: ClinicBatch; count: number; waiting: number; left: number; label: string };
export type ClinicAdminOverview = {
  v: 1;
  cohorts: ClinicCohortRef[];
  /** Batches that ended or are not among "Batches I see": their OPD days can be read (absent when there are none, and in older answers). */
  older?: { id: string; name: string }[];
  cohortId: string | null;
  today: string;
  /** The day shown (absent in older answers: today). */
  date?: string;
  /** Days near `date` that have a session that is on, for the calendar dots (absent in older answers). */
  sessionDays?: string[];
  /** `removable`: nobody has an attendance mark or a leave request on it, so "Remove this session" works (absent in older answers). */
  sessions: (ClinicSession & { counts: { expected: number; in: number; out: number; late: number; onLeave: number }; removable?: boolean; /** Remove keeps it as Cancelled ("open": students can scan for it right now; "repeats": before the database step). */ removeKeeps?: "open" | "repeats" })[];
  /** Every request waiting (leave, OPD leave, online): the Requests page's one count. */
  pendingLeave: number;
  logsDue: number;
  /** OPD sessions with cases to approve or students not marked, oldest first (absent when there are none, and in older answers). */
  toMark?: ClinicOpdToMark[];
  /** Students who need an OPD day (as on the Requests page). */
  needsDay?: ClinicNeedsDay[];
  canWrite: boolean;
  /** The cohort's last session that is on (not OPD, one day first): "Add next session" copies it (absent in older answers or when there is none). */
  lastSession?: ClinicSession;
};

export type ClinicSlot = {
  id: string;
  cohortIds: string[];
  weekday: number;
  start: string;
  end: string;
  kind: ClinicKind;
  title: string;
  place: string | null;
  onlineLink: string | null;
  compulsory: boolean;
  validFrom: string | null;
  validTo: string | null;
  active: boolean;
};
/** POST /clinic/admin/timetable and PUT /clinic/admin/timetable/:id */
export type ClinicSlotBody = Omit<ClinicSlot, "id" | "active" | "place" | "onlineLink" | "validFrom" | "validTo"> & {
  place?: string | null;
  onlineLink?: string | null;
  validFrom?: string | null;
  validTo?: string | null;
  active?: boolean;
  /** True: validFrom and validTo are set by this request. Absent (older apps): a change keeps the stored first and last day. */
  datesSet?: boolean;
};
/** POST /clinic/admin/timetable/apply: make sessions from the timetable for a date range (adds only what is missing). */
export type ClinicApplyBody = { cohortId: string; from: string; to: string };
export type ClinicApplyResult = { created: number; skipped: number };

/** One session the weekly pattern would make that clashes with a session already on the calendar. */
export type ClinicPreviewConflict = { date: string; start: string; end: string; title: string; withTitle: string; withStart: string; withEnd: string };
/** POST /clinic/admin/timetable/preview: what applying the weekly pattern for a range would make (nothing is saved). */
export type ClinicPreviewBody = { cohortId: string; from: string; to: string };
export type ClinicPreviewResult = { created: number; skipped: number; conflicts: ClinicPreviewConflict[] };

/** POST /clinic/admin/sessions: a one-off session. */
export type ClinicSessionBody = {
  cohortIds: string[];
  date: string;
  start: string;
  end: string;
  kind: ClinicKind;
  sort?: ClinicSort;
  title: string;
  place?: string | null;
  onlineLink?: string | null;
  compulsory?: boolean;
  note?: string | null;
  notify?: boolean;
  /** True: refuse (409, reason "overlap", the message names the sessions) when another session of the same cohort is on that day at the same time. Send again without it to add anyway. */
  checkOverlap?: boolean;
  /** "Repeat every week" until this day (included): makes a weekly slot on the date's weekday and its sessions. Absent: one session on `date` only. */
  repeatUntil?: string;
};
/** PATCH /clinic/admin/sessions/:id: move, edit, cancel or restore, note. */
/** `cohortIds` (2026-12, optional): move the session to other cohorts. An older server ignores it (the answer's cohortIds show what was kept). */
export type ClinicSessionPatch = Partial<Omit<ClinicSessionBody, "checkOverlap" | "repeatUntil">> & { status?: "scheduled" | "cancelled"; /** The same change goes to every coming week: students get one notice with the day, time and place from now on. */ weekly?: boolean };
/** What adding or changing a session answers. `told`: how many students really got a notice (absent on an older server). */
export type ClinicSessionSaved = ClinicSession & { told?: number };
/** POST /clinic/admin/sessions/:id/series with a ClinicSessionPatch: "this and all coming ones". `session` is the first one that changed, `from` its day, `told` how many students got the one notice. One that is over or cancelled never changes. */
export type ClinicSeriesResult = { session: ClinicSession; from: string; changed: number; told: number };
/** DELETE /clinic/admin/sessions/:id: remove a mistaken session nobody has a mark on (409 otherwise: cancel it instead). */
/** `cancelled`: kept in the list as Cancelled instead ("open": students can scan for it right now; "repeats": its weekly slot would make it again before the database step). */
export type ClinicRemoveSessionResult = { removed: boolean; cancelled?: boolean; keptBecause?: "open" | "repeats"; notified: number };
/** POST /clinic/admin/timetable/:id/stop: end a weekly slot and remove its future sessions nobody has a mark on. `cancelled`: OPD sessions students are given to, kept as Cancelled. dryRun: only count. */
export type ClinicStopRepeatBody = { dryRun?: boolean };
export type ClinicStopRepeatResult = { dryRun: boolean; removed: number; cancelled?: number; kept: number; endsOn: string | null; told?: number };

/** PUT /clinic/admin/notes */
export type ClinicDayNoteBody = { cohortId: string; date: string; note: string };

/** GET /clinic/admin/sessions/:id/code: the QR text and the 6-character code for this 30-second window. */
export type ClinicShowCode = { sessionId: string; qr: string; code: string; window: number; validUntil: string; refreshInMs: number };

export type ClinicAttendanceRow = {
  userId: string;
  name: string | null;
  roll: string | null;
  status: ClinicMyStatus;
  inAt: string | null;
  outAt: string | null;
  late: boolean;
  minutes: number | null;
  manual: boolean;
  note: string | null;
  earlyLeaveAt: string | null;
  /** How it counts: Present, Late, On leave, Absent, Left early (approved); null when it does not count. */
  mark?: "present" | "late" | "on_leave" | "absent" | "left_early" | null;
  /** Always false since 23 Dec 2026: a day marked Absent is absent, not a leave (older servers: missed, counted as a leave). */
  missedOpd?: boolean;
  /** The admin counted this IN as on time, who (name) and when. */
  onTime?: boolean;
  onTimeBy?: string | null;
  onTimeAt?: string | null;
  /** Present online (watched the recording), counted as present. */
  online?: boolean;
  /** Online present waiting for this class to end. */
  onlineHeld?: boolean;
  /** OPD: the admin marked them absent (no mark at all is "not marked yet"). */
  markedAbsent?: boolean;
  /** OPD: the day's cases. Sending them asks for attendance; Approve (POST /clinic/admin/opd/visits/:paperId) gives it. Absent before the papers database step and from older servers. */
  visit?: ClinicSessionVisit;
  /** How they came in, for the admin only: scanned the code or typed it. Absent: by hand, online, OPD, or not in. */
  how?: "scanned" | "typed";
  /** Pressed Leave and took it back within 5 minutes, each time in this session. Only on the list of one session. */
  backs?: ClinicLeaveBack[];
};
export type ClinicLeaveBack = { left: string; back: string };
export type ClinicSessionVisit = Pick<ClinicVisitCase, "state" | "cases" | "paperId" | "sentAt" | "note" | "noCase"> & { files: ClinicCaseFile[]; /** The same file came before (ClinicPaperCheck). */ same?: string };
/** GET /clinic/admin/sessions/:id/attendance */
export type ClinicLiveAttendance = {
  v: 1;
  session: ClinicSession;
  open: boolean;
  lateMinutes: number;
  /** OPD: this person may approve cases (staff with that permission too). Only on the first read; absent from older servers. */
  canApprove?: boolean;
  /** Only on the first read: what each student tapped. Absent from older servers. */
  life?: ClinicLiveDayFields;
  /** Notices of a started session, and the names. Absent for an OPD and from older servers. */
  steps?: ClinicSessionSteps;
  rows: ClinicAttendanceRow[];
  counts: { expected: number; in: number; out: number; late: number; onLeave: number; missing: number };
  tracking?: ClinicTracking;
  /** How many students Check everyone out and Give full attendance would act on now. */
  endCounts?: { checkOut: number; checkedIn: number; expected: number };
  /** Only on the reply to a mark by hand: this mark CREATED the check-in or check-out (so Undo may remove it). False when a time was already there and was kept or changed. */
  madeMark?: boolean;
};
/** POST /clinic/admin/sessions/:id/attendance: mark by hand. `at` defaults to now (or session start for "in" after it ended). */
export type ClinicManualMarkBody = { userId: string; direction: ClinicDirection | "clear"; at?: string; note?: string };

/** GET /clinic/admin/leave?cohort=&status= */
export type ClinicLeaveQueue = { v: 1; requests: (ClinicLeaveRequest & { name: string | null; roll: string | null; balance: ClinicLeaveBalance; overLimitNow: boolean })[] };
/** POST /clinic/admin/leave/:id */
export type ClinicLeaveDecisionBody = { decision: "approve" | "reject"; note?: string; /** Round 12: change a decision already made; a note is needed and the student is told. Older servers refuse it as already decided. */ change?: boolean };
/** POST /clinic/admin/leave/bulk: decide several requests at once. "undo" puts back to waiting a decision you made in the last 15 minutes. */
export type ClinicLeaveBulkBody = { ids: string[]; decision: "approve" | "reject" | "undo"; note?: string };
/** Each request decided on its own: the ones done, and the ones that could not be with the reason in plain words. */
export type ClinicLeaveBulkResult = { done: ClinicLeaveRequest[]; failed: { id: string; message: string }[] };
/** A days off OPD request in the leave queue (a stretch a student made; the admin approves or declines it with PATCH /clinic/admin/opd/away-ranges/:id). */
export type ClinicLeaveQueueDaysOff = ClinicOpdAwayRange & { userId: string; cohortId: string; name: string | null; roll: string | null };
/** GET /clinic/admin/leave, optional (absent on older servers): the students' days off OPD with the same status filter (rejected = declined). */
export type ClinicLeaveQueueDaysOffFields = { daysOff?: ClinicLeaveQueueDaysOff[] };

export type ClinicAllowanceRow = { userId: string; name: string | null; roll: string | null; balance: ClinicLeaveBalance; log: { old: number | null; new: number; note: string | null; at: string }[] };
/** GET /clinic/admin/allowances?cohort= */
export type ClinicAllowances = { v: 1; cohortId: string; rows: ClinicAllowanceRow[] };
/** PUT /clinic/admin/allowances: set (or add to) the allowance for the whole cohort (no userIds) or the students listed. */
export type ClinicAllowanceBody = { cohortId: string; userIds?: string[]; set?: number; add?: number; note?: string };
export type ClinicAllowanceResult = { changed: number };

/** seats["1"].morning = seats on Mondays in the morning batch. Weekday 0 is Sunday. */
export type ClinicSeats = Record<string, { morning?: number; evening?: number }>;
/** GET/PUT /clinic/admin/opd/settings?cohort= */
export type ClinicOpdSettings = {
  cohortId: string;
  seats: ClinicSeats;
  casesPerVisit: number;
  startDate: string | null;
  endDate: string | null;
  lateMinutes: number;
  holidays: string[];
  freezeDays: number;
};

export type ClinicQuotaRow = { userId: string; name: string | null; roll: string | null; batch: ClinicBatch | null; quota: ClinicQuota; visitsPlanned: number };
/** GET /clinic/admin/opd/quotas?cohort= */
export type ClinicQuotas = { v: 1; cohortId: string; casesPerVisit: number; rows: ClinicQuotaRow[] };
/** PUT /clinic/admin/opd/quotas: base cases for the whole cohort (no userIds) or the students listed. */
export type ClinicQuotaBody = { cohortId: string; userIds?: string[]; base: number };
/** POST /clinic/admin/opd/extras: "Add cases: N, note 'paid 12 Nov'". */
export type ClinicExtraBody = { cohortId: string; userId: string; count: number; note?: string };
/** PUT /clinic/admin/opd/batch: the admin changes a student's batch. */
export type ClinicAdminBatchBody = { cohortId: string; userId: string; batch: ClinicBatch };

export type ClinicPlanEntry = { assignmentId: string; userId: string; name: string | null; source: "kept" | "new" | "moved" };
export type ClinicPlanDay = { date: string; weekday: number; morning: { seats: number; people: ClinicPlanEntry[] }; evening: { seats: number; people: ClinicPlanEntry[] } };
/** GET /clinic/admin/opd/plan?cohort=&state=draft|published (state defaults to draft when one exists). */
export type ClinicPlan = {
  v: 1;
  cohortId: string;
  state: "draft" | "published";
  hasDraft: boolean;
  from: string | null;
  to: string | null;
  days: ClinicPlanDay[];
  /** Students the seats could not fit (visits still needed). */
  short: { userId: string; name: string | null; visits: number }[];
  /** Students with no batch yet (left out of the plan). */
  noBatch: { userId: string; name: string | null }[];
  /** Round 12: true when this cohort plans OPD by teams (the case-based plan is retired; open OPD teams). Absent on older servers. */
  byTeams?: boolean;
};
/** POST /clinic/admin/opd/generate: make a draft from today on (keeps published days). */
export type ClinicGenerateBody = { cohortId: string };
/** POST /clinic/admin/opd/move: move one draft (or published) visit. `force` allows a full day. */
export type ClinicMoveBody = { assignmentId: string; date: string; batch: ClinicBatch; force?: boolean };
/** POST /clinic/admin/opd/publish */
export type ClinicPublishBody = { cohortId: string; notify?: boolean };
export type ClinicPublishResult = { published: number; removed: number; notified: number; notifyFailed: number };

export type ClinicTrackerRow = {
  userId: string;
  name: string | null;
  roll: string | null;
  batch: ClinicBatch | null;
  attendance: ClinicAttendanceSummary;
  leave: ClinicLeaveBalance;
  cases: ClinicQuota;
  visits: { planned: number; done: number; absent: number; missed: number; due: number };
  /** False: not on the OPD list, so no cases are asked of them (left out of the case totals). Absent: does OPD. */
  opd?: boolean;
};
/** GET /clinic/admin/trackers?cohort= */
export type ClinicTrackers = { v: 1; cohortId: string; rows: ClinicTrackerRow[]; /** Attendance a certificate needs in this batch, in percent (80 when absent: older servers). Set with PUT /clinic/admin/attendance-min. */ attendanceMin?: number };
/** GET /clinic/admin/students/:id?cohort= */
export type ClinicStudentDetail = {
  v: 1;
  cohortId: string;
  row: ClinicTrackerRow;
  sessions: ClinicMySession[];
  leave: ClinicLeaveRequest[];
  visits: ClinicVisit[];
  allowanceLog: { old: number | null; new: number; note: string | null; at: string }[];
};
/** POST /clinic/admin/opd/remind: a notice to everyone with a case log due. */
export type ClinicRemindResult = { notified: number; /** Still owe cases, and were reminded about these days before: not told again. */ already?: number };

/* ---------------------------------------- attendance tracking (12/2026) */
/**
 * The admin's Start tracking. Every field is optional on older answers; a
 * build that does not know it keeps working. `ready` is false until the
 * database step runs (then the old 30/60 minute window applies and there is
 * no Start button).
 */
/** "ended": End session was pressed (no scans until Reopen). Older builds read an unknown state as "legacy". */
export type ClinicTrackingState = "legacy" | "not_started" | "tracking" | "stopped" | "ended" | "closed" | "cancelled";
export type ClinicTracking = {
  ready: boolean;
  state: ClinicTrackingState;
  startedAt: string | null;
  stoppedAt: string | null;
  /** "Tracking since 8:12 am", "Not started", "Ended". */
  line: string;
  /** The last IN moment that is still on time, when it is known. */
  onTimeUntil: string | null;
  /** The Start button makes sense now (the session's day, not over, not cancelled, not started). */
  canStart: boolean;
  /** End session was pressed at this moment (absent from an older server). */
  endedAt?: string | null;
  /** The End session button makes sense now (tracking started, not ended, not over). */
  canEnd?: boolean;
  /** The Reopen button makes sense now (ended, still the session's day). */
  canReopen?: boolean;
};
/**
 * POST /clinic/admin/sessions/:id/tracking: start (or start again after a stop), stop check-ins.
 * end: End session (stop tracking and sign out everyone still signed in, now, by hand).
 * reopen: undo End the same day (tracking resumes; the sign-outs End made are cleared).
 */
export type ClinicTrackingBody = { action: "start" | "stop" | "resume" | "end" | "reopen" | "undo_start"; /** end only: the time it really ended (not later than now). Send end again with another time to correct it. */ at?: string };
/**
 * POST /clinic/admin/sessions/:id/attendance/bulk: one action for the students picked.
 * in/out: mark by hand at `at` (default now); onTime true counts IN as on time, false uses the late rule.
 * on_time / late_rule: change only how IN counts. clear: remove the marks. clear_out: remove only a check-out added by hand.
 */
/** In or out with no `at` never replaces a time already there. clear_out with `note` (even empty) also sets the note back to it. */
/** present: fills the planned check-in and check-out where they are missing (a scanned time stays). absent: OPD only (marked by the admin, never scanned). For OPD, present counts on time; absent keeps a row that says who marked it. clear takes either back. */
export type ClinicBulkMarkBody = { userIds: string[]; action: "in" | "out" | "clear" | "clear_out" | "on_time" | "late_rule" | "present" | "absent"; at?: string; /** present on a class: the check-out time (default the planned end). `at` is then the check-in. */ outAt?: string; note?: string; onTime?: boolean; /** present / absent for ONE student on approved leave, chosen on purpose. Without it students on approved leave or days off are skipped (`onLeave`). */ overrideLeave?: boolean };
/** Takes one OPD Present, Absent or Everyone came back, from the server's own record (`undoId` from its answer). Marks made or changed since stay. */
export type ClinicBulkUndoBody = { action: "undo"; undoId: string };
/** POST /clinic/admin/sessions/:id/attendance/on-time: everyone who checked in, or everyone expected, present and on time. */
export type ClinicOnTimeAllBody = { scope: "checked_in" | "expected"; note?: string };
/** `onTimeSaved` (give full attendance only): false before the database step, when the times were filled but "on time" could not be saved yet. */
/** `outLater` (give full attendance only): the session is still running, so no check-outs were written. */
/** `made` (marks for the students picked): the students whose check-in or check-out this call CREATED (so Undo may remove it). */
export type ClinicBulkMarkResult = { changed: number; skipped: number; live: ClinicLiveAttendance; onTimeSaved?: boolean; outLater?: boolean; made?: string[]; /** present / absent: skipped, on approved leave or days off. */ onLeave?: string[]; /** present / absent: what Undo sends back; absent when nothing changed. */ undoId?: string };
/** POST /clinic/admin/sessions/:id/attendance/check-out-all: everyone checked in with no check-out, out at `at` (default the planned end, or now while running). */
export type ClinicCheckOutAllBody = { at?: string; note?: string };
/** POST /clinic/admin/sessions/:id/attendance/full: in at the planned start and out at the planned end where missing, counted on time. Body: ClinicOnTimeAllBody. */
/** GET /clinic/admin/attendance/sessions?cohort=&from=&to=&q=&kind=: attendance by session, by the title the admin gave it. */
export type ClinicSessionAttendanceRow = ClinicSession & { tracking?: ClinicTracking; counts: { expected: number; in: number; out: number; late: number; onLeave: number; missing: number } };
export type ClinicSessionAttendanceList = { v: 1; cohorts: ClinicCohortRef[]; cohortId: string | null; from: string; to: string; sessions: ClinicSessionAttendanceRow[] };
/** GET /clinic/admin/sessions/:id/attendance/csv */
export type ClinicAttendanceCsv = { filename: string; csv: string };
/** GET /clinic/admin/attendance/csv?cohort=&from=&to= (round 12, Super Admin): every session between two dates in one spreadsheet, oldest first. At most 186 days. */
export type ClinicAttendanceRangeCsv = ClinicAttendanceCsv & { sessions: number };

/* ---------------------------------------------------------------------------
 * OPD by teams (docs/app/API_CONTRACT_CLINIC.md, "OPD teams"). Every field is
 * new; older apps never ask for these routes. `ready: false` means the
 * database step for teams is not run yet: students see nothing new, the
 * admin sees "not ready yet".
 * ------------------------------------------------------------------------- */

/** Clock times of each time of day ("HH:MM", 24 hour). */
export type ClinicBatchTimes = { morning: { start: string; end: string }; evening: { start: string; end: string } };
export type ClinicDayRequestStatus = "pending" | "approved" | "rejected" | "withdrawn";
/** A fixed weekday request ("I can only come on Tuesdays"). weekday: 0 Sunday to 6 Saturday. */
export type ClinicDayRequest = {
  id: string;
  weekday: number;
  reason: string | null;
  status: ClinicDayRequestStatus;
  decisionNote: string | null;
  createdAt: string;
  decidedAt: string | null;
};
export type ClinicTeamPerson = { userId: string; name: string | null; lead: boolean };
/** GET /clinic/opd/team: my time of day (with its times), my team and my fixed weekday request. */
export type ClinicMyTeam = {
  v: 1;
  ready: boolean;
  cohortId: string | null;
  batch: ClinicBatch | null;
  times: ClinicBatchTimes;
  team: { id: string; name: string; batch: ClinicBatch; lead: { userId: string; name: string | null } | null; members: ClinicTeamPerson[] } | null;
  /** The newest request (waiting, approved, or the last one decided). */
  request: ClinicDayRequest | null;
  /** False while a request is waiting or approved. */
  canRequest: boolean;
};
/** POST /clinic/opd/day-request */
export type ClinicDayRequestBody = { weekday: number; reason: string; cohortId?: string };

export type ClinicTeamMember = { userId: string; name: string | null; roll: string | null; lead: boolean; fixedWeekday: number | null; batchMismatch: boolean };
export type ClinicTeam = { id: string; name: string; batch: ClinicBatch; position: number; leadId: string | null; members: ClinicTeamMember[]; days: number; small: boolean; big: boolean };
export type ClinicTeamStudent = { userId: string; name: string | null; roll: string | null; batch: ClinicBatch | null; teamId: string | null };
/** GET /clinic/admin/opd/teams?cohort= */
export type ClinicTeamsView = {
  v: 1;
  ready: boolean;
  cohortId: string;
  times: ClinicBatchTimes;
  rule: { min: number; target: number; max: number };
  teams: ClinicTeam[];
  /** Every student of the cohort, with their time of day and team. */
  students: ClinicTeamStudent[];
  /** Per time of day: students not in a team yet, and the leads suggested for them. */
  waiting: { batch: ClinicBatch; count: number; suggestedLeads: number; leadsNeeded: number; hasTeams: boolean }[];
  /** Students not on the OPD list: not in `students` or `waiting` (absent from older servers). */
  notDoing?: { userId: string; name: string | null; roll: string | null }[];
};
/** POST /clinic/admin/opd/teams: make teams from the students of one time of day not in a team yet. */
export type ClinicBuildTeamsBody = { cohortId: string; batch: ClinicBatch; leadIds: string[] };
/** PATCH /clinic/admin/opd/teams: one change by hand. */
export type ClinicTeamEditBody =
  | { cohortId: string; action: "move"; userId: string; teamId: string }
  | { cohortId: string; action: "lead"; teamId: string; userId: string }
  | { cohortId: string; action: "rename"; teamId: string; name: string }
  /** Take a student out of the team (round 12). They wait under "not in a team"; their OPD days stay until they join one. */
  | { cohortId: string; action: "remove"; teamId: string; userId: string }
  /** Delete a team with nobody in it (round 12). */
  | { cohortId: string; action: "delete"; teamId: string };
export type ClinicTeamsResult = { view: ClinicTeamsView; sync: ClinicScheduleSync | null };
/** PUT /clinic/admin/opd/times */
export type ClinicTimesBody = { cohortId: string; times: ClinicBatchTimes };

/** GET /clinic/admin/opd/day-requests?cohort=&status= */
export type ClinicDayRequestQueue = { v: 1; ready: boolean; requests: (ClinicDayRequest & { userId: string; name: string | null; roll: string | null; batch: ClinicBatch | null; teamName: string | null; warning: string | null })[] };
/** POST /clinic/admin/opd/day-requests/:id */
export type ClinicDayDecisionBody = { decision: "approve" | "reject"; note?: string; /** Round 12: change a decision already made (approved to not approved, or back). Older servers refuse it as already decided. */ change?: boolean };

export type ClinicScheduleDay = {
  date: string;
  weekday: number;
  batch: ClinicBatch;
  seats: number;
  team: { id: string; name: string } | null;
  /** Inside the freeze window: changes by hand only. */
  frozen: boolean;
  people: { userId: string; name: string | null; teamName: string | null; extra: boolean }[];
};
export type ClinicScheduleChange = { userId: string; name: string | null; added: string[]; removed: string[] };
/** GET /clinic/admin/opd/schedule?cohort= */
export type ClinicTeamSchedule = {
  v: 1;
  ready: boolean;
  cohortId: string;
  /** True once the cohort has teams (OPD is planned by teams). */
  teamsOn: boolean;
  today: string;
  freezeUntil: string;
  days: ClinicScheduleDay[];
  /** What "Update schedule" would change now (days after the freeze window, and empty days in it). */
  pending: ClinicScheduleChange[];
  overflow: { date: string; batch: ClinicBatch; seats: number; people: number }[];
  short: { userId: string; name: string | null; missing: number }[];
  /** Students in a time of day with teams but not in a team yet: "Update schedule" puts them in a new team. */
  unplaced: number;
};
/** POST /clinic/admin/opd/schedule { cohortId, notify? }: apply the changes. */
export type ClinicScheduleSync = { added: number; removed: number; moved: number; notified: number; newTeams: string[] };

/* ---------------------------------------------------------------------------
 * OPD preference rounds (round 13; docs/app/API_CONTRACT_CLINIC.md, "OPD
 * preference rounds"). Every route here is new; older apps never ask for
 * them. `ready: false` means the database step for rounds is not run yet:
 * students see nothing new, the admin sees one "not switched on yet" line,
 * writes answer 503 `unavailable`.
 *
 * Extra fields on older answers are listed as separate `...RoundFields` types
 * below (every one optional): an answer is the old type `&` its fields.
 * ------------------------------------------------------------------------- */

/** Morning, evening, or either is fine. */
export type ClinicTimePref = "morning" | "evening" | "either";
/** What a student sees: open (answers taken), closed (waiting for the schedule), published. */
export type ClinicRoundStatus = "open" | "closed" | "published";
export type ClinicChangeKind = "date" | "batch" | "other";
/** A change request after publish (stored with the fixed weekday requests). */
export type ClinicChangeRequest = ClinicDayRequest & { kind: ClinicChangeKind; fromDate: string | null; toBatch: ClinicBatch | null };

/** One of my OPD days in the published schedule. `start`/`end` "HH:MM": the session's own times when one exists, else the time of day's. */
export type ClinicRoundDay = { assignmentId: string; date: string; batch: ClinicBatch; start: string; end: string; /** A make-up day with another team: that team's name. */ withTeam: string | null; /** The names of teammates on the same session (absent on older servers). */ teamMateNames?: string[]; /** True when this is a voluntary extra day. */ extra?: boolean };

/** GET /clinic/opd/round?cohort= */
export type ClinicMyRound = {
  v: 1;
  ready: boolean;
  cohortId: string | null;
  /** The newest round that is not cancelled; null when there is none (old flow: show what shows today). */
  round: {
    id: string;
    status: ClinicRoundStatus;
    /** ISO instant answers close. */
    closesAt: string;
    startDate: string;
    endDate: string;
    /** OPD weekdays (0 Sunday to 6 Saturday) in the round: the only days to offer as ticks. */
    weekdays: number[];
    /** Every OPD date in the round: the only dates that can be marked away. */
    openDates: string[];
    maxUnavailable: number;
    /** Fewest days to tick: 2 when OPD runs on three or more weekdays, else 1 (0 with no OPD weekday). */
    minWeekdays: number;
    times: ClinicBatchTimes;
  } | null;
  pref: { timePref: ClinicTimePref; weekdays: number[]; unavailable: string[]; submittedAt: string; updatedAt: string } | null;
  /** The form can be sent now (open, before the closing time on the server clock, invited, and not locked). False when `locked`. */
  canEdit: boolean;
  /** False: this round has an invite list and this student is not on it. Then `round` and `pref` are null; `schedule`/`change` still come from the newest published round. Absent on older servers (everyone is invited). */
  invited?: boolean;
  /** True: the student saved once and cannot change it (only the admin can, or after "Let them change it"). Show the saved answer read only. */
  locked?: boolean;
  /** After publish only. */
  schedule: {
    team: { id: string; name: string; batch: ClinicBatch; lead: { userId: string; name: string | null } | null; members: ClinicTeamPerson[]; chatLink: string | null; iAmLead: boolean; /** Lead only: each member's upcoming OPD days (absent for members and older servers). */ memberDays?: { userId: string; name: string | null; days: { date: string; batch: ClinicBatch }[] }[] } | null;
    days: ClinicRoundDay[];
    /** False: did not get the time of day asked for. Null: asked for either, or did not answer. */
    gotTimePref: boolean | null;
    /** A plain line to show as is, or null. */
    note: string | null;
  } | null;
  /** The newest change request (waiting, or the last one decided). */
  change: ClinicChangeRequest | null;
  canAskChange: boolean;
};
/** PUT /clinic/opd/round/pref: answers ClinicMyRound. */
export type ClinicRoundPrefBody = { roundId: string; timePref: ClinicTimePref; weekdays: number[]; unavailable: string[] };
/** POST /clinic/opd/change-request: answers ClinicMyRound. `fromDate` for kind "date"; `toBatch` for kind "batch". */
export type ClinicChangeRequestBody = { kind: ClinicChangeKind; fromDate?: string; toBatch?: ClinicBatch; reason: string; cohortId?: string };
/** PUT /clinic/opd/team/chat-link (the team's lead only; https:// only, 300 characters): answers ClinicMyRound. */
export type ClinicChatLinkBody = { link: string | null; cohortId?: string };

/* Extra optional fields on older answers (absent on older servers). */
/** GET /clinic/today */
export type ClinicTodayRoundFields = {
  /** Sent only to invited students while answers are open. */
  prefDue?: { closesAt: string; filled: boolean } | null;
  nextOpd?: { date: string; batch: ClinicBatch; start: string | null; end: string | null; teamName: string | null } | null;
};
/** GET /clinic/opd */
export type ClinicMyOpdRoundFields = { round?: { status: ClinicRoundStatus; filled: boolean; closesAt: string } | null };
/** Each of ClinicMyOpd.visits */
export type ClinicVisitRoundFields = { teamName?: string | null; guest?: boolean; /** The names of teammates on the same session (absent on older servers). */ teamMateNames?: string[]; /** Who I travel with that day (the admin links them); absent when nobody. */ travelsWith?: string[] };
/** GET /clinic/opd/team (`?mode=round` keeps `batch` in round mode; without it `batch` is null in round mode so older apps hide "Same day every week"). */
export type ClinicMyTeamRoundFields = { mode?: "rotation" | "round"; chatLink?: string | null };
/** Rows of GET /clinic/admin/opd/day-requests (`?kinds=all` adds change requests; default fixed weekday rows only). */
export type ClinicDayRequestRoundFields = { kind?: "weekday" | ClinicChangeKind; fromDate?: string | null; toBatch?: ClinicBatch | null; replacements?: ClinicMakeupOption[] };
/** POST /clinic/admin/opd/day-requests/:id: for change requests, what to apply on approve. `toDate: null` = no replacement. */
export type ClinicPartnerChoice = "together";
export type ClinicDayDecisionRoundFields = { apply?: { /** Needed when the student travels with someone this would part them from: they move together. */ partners?: ClinicPartnerChoice; toDate?: string | null; /** The time of day the admin picked for the replacement date. */ toBatch?: ClinicBatch; toTeamId?: string } };
/** GET /clinic/admin/opd/teams and /schedule */
export type ClinicTeamsModeFields = { mode?: "rotation" | "round" };

/* ---------------------------------------------------------------------------
 * OPD extra / voluntary days. Extra days are additional exposure, written by
 * the admin only. Students say they are interested; the admin alone writes the
 * actual day. `ready: false` means the database step is not run yet.
 * ------------------------------------------------------------------------- */

export type ClinicOpdExtraStatus = "draft" | "open" | "closed";
export type ClinicOpdInterestStatus = "interested" | "accepted" | "declined" | "withdrawn";

export type ClinicOpdExtraSlot = { date: string; batch: ClinicBatch; capacity: number };
export type ClinicOpdExtraSlotView = ClinicOpdExtraSlot & { used: number };

export type ClinicOpdExtra = {
  id: string;
  cohortId: string;
  title: string;
  note: string | null;
  status: ClinicOpdExtraStatus;
  createdAt: string;
  publishedAt: string | null;
  closedAt: string | null;
  createdBy: string | null;
};

/** One extra with its slots (used + capacity), interest counts and the days written. */
export type ClinicOpdExtraWithView = ClinicOpdExtra & {
  slots: ClinicOpdExtraSlotView[];
  interests: { interested: number; accepted: number; declined: number; withdrawn: number };
  allocations: { extraId: string; userId: string; assignmentId: string; date: string; batch: ClinicBatch }[];
};

/** GET /clinic/admin/opd/extras?cohort= */
export type ClinicOpdExtrasView = {
  v: 1;
  ready: boolean;
  cohortId: string | null;
  canWrite: boolean;
  extras: ClinicOpdExtraWithView[];
  /** The cohort's students, for the Allocate picker. */
  students: { userId: string; name: string | null; roll: string | null }[];
};

/** POST /clinic/admin/opd/extras (the body has `slots`, unlike the older paid-cases body). */
export type ClinicOpdExtraCreateBody = { cohortId: string; title: string; note?: string; slots: ClinicOpdExtraSlot[] };
/** PATCH /clinic/admin/opd/extras/:id */
export type ClinicOpdExtraPatchBody =
  | { action: "open" }
  | { action: "close" }
  | { action: "edit"; title?: string; note?: string; slots?: ClinicOpdExtraSlot[] };
/** POST /clinic/admin/opd/extras/:id/allocate */
export type ClinicOpdAllocateBody = { userId: string; date: string; batch: ClinicBatch };
/** POST /clinic/admin/opd/extras/:id/release */
export type ClinicOpdReleaseBody = { assignmentId: string };
/** POST /clinic/admin/opd/extras/:id/decide */
export type ClinicOpdDecideBody = { userId: string; decision: "accept" | "decline" };

/** GET /clinic/opd/extras */
export type ClinicMyOpdExtras = {
  v: 1;
  ready: boolean;
  cohortId: string | null;
  opportunities: {
    id: string;
    title: string;
    note: string | null;
    status: ClinicOpdExtraStatus;
    myInterest: ClinicOpdInterestStatus | null;
    slots: ClinicOpdExtraSlotView[];
    /** The extra days already written for me. */
    myDays: { assignmentId: string; date: string; batch: ClinicBatch }[];
  }[];
};
/** PUT /clinic/opd/extras/:id/interest */
export type ClinicMyOpdExtraInterestBody = { interested: boolean };
/** Optional field on GET /clinic/opd (absent on older servers). */
export type ClinicMyOpdExtraFields = { extras?: ClinicMyOpdExtras };

/* --------------------------------- admin --------------------------------- */

/** Full status as the admin sees it. */
export type ClinicRoundAdminStatus = "collecting" | "closed" | "draft" | "publishing" | "published" | "cancelled";
export type ClinicRoundPerson = {
  userId: string;
  name: string | null;
  roll: string | null;
  answered: boolean;
  timePref: ClinicTimePref | null;
  weekdays: number[];
  /** Number of dates away. */
  away: number;
  awayDates: string[];
  submittedAt: string | null;
  /** An admin filled it. */
  filledByAdmin: boolean;
  lead: boolean;
  /** form: answered; old: time of day from the earlier pick only; none: nothing. */
  source: "form" | "old" | "none";
  inSchedule: boolean;
  /** On the OPD list (or the invite list) for this round: only these students are placed and counted. Absent on older servers (read as true). */
  taking?: boolean;
  /** On the invite list (true for everyone when the list is off). */
  invited?: boolean;
  /** Saved and locked: the student cannot change it until "Let them change it". */
  locked?: boolean;
  /** Admin only: the student's email. */
  email?: string | null;
};
/** GET /clinic/admin/opd/round?cohort= */
export type ClinicRoundAdmin = {
  v: 1;
  ready: boolean;
  cohortId: string | null;
  canWrite: boolean;
  /** round: the newest round is published (the old team rotation is off). */
  mode: "rotation" | "round";
  times: ClinicBatchTimes;
  round: {
    id: string;
    status: ClinicRoundAdminStatus;
    closesAt: string;
    startDate: string;
    endDate: string;
    maxUnavailable: number;
    leadIds: string[];
    edits: number;
    madeAt: string | null;
    publishedAt: string | null;
    /** Answers are taken now (collecting, before the closing time). */
    open: boolean;
  } | null;
  answered: { count: number; total: number };
  counts: { morning: number; evening: number; either: number; none: number };
  people: ClinicRoundPerson[];
  leads: { suggested: { morning: number; evening: number; total: number }; needed: number; picked: { morning: number; evening: number; either: number } };
  /** `seatChanges`: different numbers for some dates (absent from older servers). */
  defaults: { startDate: string | null; endDate: string | null; weekdays: number[]; seatsPerSession: number; caseTarget: number; casesPerVisit: number; seatChanges?: ClinicSeatChange[]; /** One team per session is on for this round (absent from older servers). */ oneTeam?: boolean };
  liveTeams: number;
  history: { id: string; startDate: string; endDate: string; publishedAt: string | null }[];
  /**
   * The invite list. `on` (same as `mode: "list"`): invite only, so only invited students take part (`answered.total`, `counts` and `people` cover them; people not invited are still listed with `invited: false`). In invite only mode an empty list means NOBODY sees the form. `mode: "everyone"`: every student of the cohort. `count`: invite rows in list mode, 0 in everyone mode.
   * While no round is going (none yet, or the newest is published), it describes what the next open would copy. Absent before the invite database step; `mode` absent on servers before it existed (read `on`).
   */
  invite?: {
    on: boolean;
    count: number;
    mode?: "list" | "everyone";
    /** Everyone mode only, on the round being worked on: invite rows kept from before "Let every student answer". Adding students switches back to invite only with these students too. Absent when 0. */
    kept?: number;
  };
  /** Only on the answer to an "invite" action (or an open with `emails`). Emails are shown as typed, lower case. */
  inviteResult?: { added: number; already: number; notFound: string[]; notInCohort: string[] };
  /** Only on the answer to opening a round: how many invites were copied from the cohort's previous round's list (given no emails). 0 or absent: nothing copied. */
  inviteCopied?: number;
};
/** POST /clinic/admin/opd/round: open a round. Closing time: `closesAt` (ISO instant), or `closesOn` + `closesTime` (India date and "HH:MM"); default 5 days from now, 9 pm India time. `copyFromRoundId`: copy those answers and close at once. */
export type ClinicRoundOpenBody = { cohortId: string; startDate: string; endDate: string; closesAt?: string; closesOn?: string; closesTime?: string; maxUnavailable?: number; copyFromRoundId?: string; notify?: boolean; /** Make the schedule from the OPD list answers: the round starts closed, nobody is asked or told. */ fromList?: boolean; /** Optional invite list: emails, each string may hold many (lines, commas, spaces or semicolons). */ emails?: string[] };
/** PATCH /clinic/admin/opd/round/:id */
export type ClinicRoundPatchBody =
  | { action: "close" }
  | { action: "reopen" | "extend"; closesAt?: string; closesOn?: string; closesTime?: string }
  | { action: "cancel" }
  | { action: "leads"; leadIds: string[] }
  | { action: "pref"; userId: string; pref: { timePref: ClinicTimePref; weekdays: number[]; unavailable: string[] } }
  /** Add students by email (each string may hold many, split by lines, commas, spaces or semicolons). Answers ClinicRoundAdmin with `inviteResult`. 503 before the invite database step. */
  | { action: "invite"; emails: string[] }
  /** Take students off the list. Their saved answer is kept but they drop out of the list and the schedule. Removing the last one keeps the round invite only (nobody sees the form). */
  | { action: "uninvite"; userIds: string[] }
  /** Empty the list. The round stays invite only: nobody sees the form until students are invited. */
  | { action: "clearInvites" }
  /** Switch the round to every student of the cohort. The list rows are kept but unused (`invite.on` false, `count` 0). */
  | { action: "inviteAll" }
  /** Let one student save once more (then it locks again). */
  | { action: "unlock"; userId: string }
  /** Take a publish back within a few minutes (undoUntil): the schedule returns to review and the held notices are never sent. */
  | { action: "undoPublish" };
/** POST /clinic/admin/opd/round/:id/make. Every field optional (defaults from the round and the OPD settings). */
export type ClinicRoundMakeBody = {
  startDate?: string;
  endDate?: string;
  weekdays?: number[];
  /** One number for every OPD session. */
  seatsPerSession?: number;
  /** Different numbers for morning and evening (wins over seatsPerSession). */
  seats?: { morning?: number; evening?: number };
  /** Different numbers for a day, a week or any dates (the last one covering a date wins). Sending it replaces the list. */
  seatChanges?: ClinicSeatChange[];
  caseTarget?: number;
  casesPerVisit?: number;
  holidays?: string[];
  keepTeams?: boolean;
  /** A new shuffle (new seed). */
  reroll?: boolean;
  /** With reroll: keep students moved by hand where they are. */
  keepHandMoves?: boolean;
  /** "Make anyway": with too few leads, teams grow past the most per team, evenly. Kept on the round once sent; false turns it off. */
  allowBigTeams?: boolean;
  /** One team per session, 3 of its students each time, a 4th only when the dates need it. On unless sent false; kept on the round. */
  oneTeam?: boolean;
};
/**
 * Students per day for some dates only: from and to inclusive (one day: the
 * same date). A side left null keeps the usual number; 0 means no OPD then.
 */
export type ClinicSeatChange = { from: string; to: string; morning: number | null; evening: number | null };
export type ClinicPlanReason = "time_full" | "no_answer" | "guest_day" | "short" | "joined_late" | "moved_by_hand";
export type ClinicPlanStats = {
  time: { asked: number; got: number };
  days: { visits: number; onTicked: number; all: number; most: number; none: number };
  awayClashes: number;
  cases: { visits: number; min: number; max: number; below: string[] };
  sizes: Record<ClinicBatch, { teams: number; min: number; max: number }>;
  noAnswer: number;
  guests: number;
};
export type ClinicMakeupOption = { date: string; batch: ClinicBatch; teamKey: string; teamName: string | null; freeSeats: number; ticked: boolean };
/** GET/PATCH /clinic/admin/opd/round/:id/preview, POST .../make, PATCH .../live */
export type ClinicRoundPreview = {
  v: 1;
  roundId: string;
  status: ClinicRoundAdminStatus;
  /** False: no schedule made yet (everything below is empty). */
  made: boolean;
  seed: number | null;
  edits: number;
  visitsEach: number;
  teams: {
    key: string;
    teamId: string | null;
    name: string;
    batch: ClinicBatch;
    leadId: string | null;
    leadName: string | null;
    members: { userId: string; name: string | null; lead: boolean; locked: boolean; gotTime: boolean | null; onTickedDay: number; visits: number; reasons: ClinicPlanReason[] }[];
    days: string[];
  }[];
  days: { date: string; weekday: number; batch: ClinicBatch; seats: number; used: number; teams: string[]; guests: string[] }[];
  stats: ClinicPlanStats | null;
  room: Record<ClinicBatch, { need: number; have: number }> | null;
  /** Problems with the draft. `hard` ones make Publish refuse; the others are warnings to show. */
  problems: { code: string; hard?: boolean; userId?: string; date?: string; text: string }[];
  /** Plain lines: what changed since the preview was made. */
  stale: string[];
  /** OPD dates with no session in the timetable yet. */
  noSession: string[];
  /** Lead changes made by hand in this draft. "Shuffle teams again" does not keep them: say so in its confirm when above 0. */
  handLeads?: number;
  /** Answer to "Give days again": whether any day changed, and how many students were told. */
  regive?: {
    changed: boolean;
    notified: number;
    /** With `check`: the first OPD days after the kept ones, with everyone who comes or no longer comes, to call them. */
    soon?: { date: string; batch: ClinicBatch; people: { userId: string; name: string | null; phone: string | null; state: "new" | "same" | "off" }[] }[];
    /** With `check`: students who would get fewer visits than they need. */
    short?: { userId: string; name: string | null; missing: number }[];
  };
  /** How the sessions came out: sessions by how many students come, and how many have more than one team. Absent on older servers. */
  rule?: { oneTeam: boolean; sessions: number; mixed: number; sizes: Record<ClinicBatch, Record<number, number>> };
  /** After a change by hand: one line for the admin, such as travel partners who moved along. Absent when there is nothing to say. */
  told?: string;
  /** Published only: cohort students with no team. */
  notInSchedule?: { userId: string; name: string | null }[];
};
/** PATCH /clinic/admin/opd/round/:id/preview */
export type ClinicRoundPreviewEdit =
  | { action: "move"; userId: string; toTeamKey: string }
  | { action: "lead"; teamKey: string; userId: string }
  | { action: "swapLead"; a: string; b: string }
  | { action: "visit"; userId: string; fromDate: string; toDate: string; /** The time of day the admin picked. */ toBatch?: ClinicBatch }
  | { action: "discard" };
/** POST /clinic/admin/opd/round/:id/publish */
export type ClinicRoundPublishBody = { notify?: boolean; /** Hold the notices a few minutes so Undo can take the publish back (newer servers; older ones send at once). */ holdNotices?: boolean };
export type ClinicRoundPublishResult = { published: number; removed: number; notified: number; teams: number; archived: number; already: boolean; /** Undo works until this instant (absent: no Undo, older servers). */ undoUntil?: string };
/** PATCH /clinic/admin/opd/round/:id/live: a change to the published schedule. Only the students whose team or days change are told (unless notify is false). */
export type ClinicRoundLiveEdit =
  | { action: "move"; userId: string; toTeamId: string; notify?: boolean }
  | { action: "lead"; teamId: string; userId: string; notify?: boolean }
  /** Round 15: two teams' leads trade teams (team ids). Older servers answer 400. */
  | { action: "swapLead"; a: string; b: string; notify?: boolean }
  | { action: "visit"; userId: string; fromDate: string; toDate: string; /** The time of day the admin picked. */ toBatch?: ClinicBatch; notify?: boolean }
  | { action: "add"; userId: string; toTeamId?: string; notify?: boolean }
  | { action: "remove"; userId: string; notify?: boolean }
  /**
   * "Give days again, same teams": teams, leads and members stay. Days on or before `keepUntil` (default and earliest:
   * today) stay and count; later days are worked out again, one team per session (at most 4 students) unless `oneTeam`
   * is false, then with `seats` per session. Every student is told their days still to come once (notice and email).
   */
  | { action: "regive"; seats?: number; keepUntil?: string; oneTeam?: boolean; notify?: boolean; /** Only work it out and answer `regive` (who changes on the first days): nothing is saved, nobody is told. */ check?: boolean }
  /** The team's group chat link (https:// only, 300 characters), or null to clear it. Nobody is told. */
  | { action: "chatLink"; teamId: string; link: string | null };

// Put a student on an open OPD day by hand (owner, 23 Dec 2026). New: an older server answers 404 and the app hides it.
/** One open OPD session that has not started, up to the last day of the published schedule, also with nobody in it. */
export type ClinicPlaceSession = { date: string; batch: ClinicBatch; seats: number; people: { userId: string; name: string | null; /** An extra visit given by hand, which can be taken off here. */ off?: true }[] };
export type ClinicPlacePerson = {
  userId: string;
  name: string | null;
  roll: string | null;
  /** What the student asked for; null: never answered. */
  timePref: ClinicTimePref | null;
  joinedOn: string | null;
  /** False: not on the OPD list of this schedule. */
  onList: boolean;
  /** Every published OPD day in this schedule's period, earliest first. */
  days: { date: string; batch: ClinicBatch }[];
  /** Coming days of the schedule that another day can replace. */
  movable: string[];
  /** Dates away or on leave. */
  away: string[];
  /** Travel partners. */
  partners: string[];
  /** With the days planned now they do not reach the cases they need. */
  behind: boolean;
};
/** GET /clinic/admin/opd/round/:id/place */
export type ClinicPlaceBoard = { v: 1; roundId: string; /** Today. */ from: string; sessions: ClinicPlaceSession[]; people: ClinicPlacePerson[] };
/** `fourth`: more than the 3 students a session aims for (4 is the most). */
export type ClinicPlaceWarning = "time" | "partner" | "list" | "fourth";
/** POST /clinic/admin/opd/round/:id/place. `instead`: the day of a student it takes the place of; a student not in it gets an extra visit. */
export type ClinicPlaceBody =
  | { action: "add"; userIds: string[]; date: string; batch: ClinicBatch; instead?: Record<string, string>; /** The warnings the admin said yes to. */ ok?: ClinicPlaceWarning[] }
  | { action: "off"; userIds: string[]; date: string };
/** `undo`: send these one after another to put everything back. */
export type ClinicPlaceResult = { board: ClinicPlaceBoard; told: string; undo: ClinicPlaceBody[] };

// ===========================================================================
// Round 15: admin Lab work and Smart practice parts. Every type below is new
// and optional for the app: an older server answers 404 and the app hides the part.
// ===========================================================================

/** One student and one Lab practical, as the website's /admin/lab lists it. */
export type AdminLabRow = {
  userId: string;
  name: string;
  cohortId: string | null;
  cohort: string;
  exp: string;
  expTitle: string;
  at: string;
  mode: string;
  modeLabel: string;
  /** false: not enough clean trials. */
  usable: boolean;
  /** The key number with its unit ("42 ms"), or null. */
  key: string | null;
  runs: number;
  report: { met: number; total: number; hasText: boolean } | null;
  /** The start of their results (or aim), or null. */
  snippet: string | null;
};
/** GET /admin/lab?q=&cohort=&exp=&cursor= : who has done each practical (any admin, view-only too), 200 rows a page. "not_ready": the Lab runs table is not in the database yet. */
export type AdminLabList = {
  v: 1;
  status: "ok" | "not_ready";
  practicals: { id: string; title: string }[];
  cohorts: { id: string; name: string }[];
  /** Students in the chosen cohort (all students when none is chosen). */
  inScope: number;
  /** Rows in this view by practical id, over every page. */
  counts: Record<string, number>;
  /** Rows in this view over every page. */
  total: number;
  rows: AdminLabRow[];
  /** Pass as ?cursor= for the next page; null on the last page. */
  next: string | null;
};
/** GET /admin/lab/experiments (any admin); POST { id, hidden?, checked? } answers the one item (Super Admin). hidden: students do not see it. checked: a teacher has checked it (admins only). */
export type AdminLabMarks = { v: 1; canWrite: boolean; items: { id: string; title: string; hidden: boolean; checked: boolean }[] };
export type AdminLabTable = { caption: string; head: string[]; rows: (string | number)[][]; note?: string };
export type AdminLabChart =
  | { kind: "bars"; label: string; unit: string; items: { label: string; value: number; highlight?: boolean }[] }
  | { kind: "line"; label: string; yLabel: string; xLabel: string; max?: number; labels: string[]; series: { name: string; values: number[]; dashed?: boolean }[] };
/** GET /admin/lab/:userId/:exp?run= : one student's practical, read only. 404 only for an unknown practical. */
export type AdminLabRecord =
  | { v: 1; status: "not_ready" }
  /** The student has no run of this practical (or there is no such student). */
  | { v: 1; status: "none" }
  | {
      v: 1;
      status: "ok";
      userId: string;
      name: string;
      cohort: string;
      exp: string;
      expTitle: string;
      /** The run shown. */
      run: string;
      runs: { id: string; at: string; modeLabel: string }[];
      /** Null when the numbers of this run could not be read. */
      numbers: { facts: { label: string; value: string }[]; tables: AdminLabTable[]; chart: AdminLabChart | null; exclusions: string[]; reading: string | null } | null;
      /** sections null: the text was not kept for this run. */
      report: { met: number; total: number; sections: { title: string; text: string }[] | null; checks: { label: string; met: boolean; feedback: string }[] } | null;
    };

/** GET /prep/smart/more : the Smart practice parts beyond the mixed set (coach, quiz path, revise). */
export type SmartMore = {
  v: 1;
  /** Things to revise today (0 when clear). */
  revise: number;
  /** How well the student knows the coach terms, 0 to 100. */
  coachPct: number;
  /** The next quiz lesson not yet passed, or null when every lesson has a star. */
  nextLesson: { id: string; title: string } | null;
};

/** GET /prep/smart/quizzes : the quiz path, badges and daily goal. PUT { dailyGoal } changes the goal. */
export type SmartQuizzes = {
  v: 1;
  units: { id: string; title: string; tone: "lime" | "blue" | "ink"; stars: number; max: number; lessons: { id: string; title: string; stars: number }[] }[];
  next: string | null;
  badges: { id: string; title: string; text: string; icon: string; has: boolean }[];
  dailyGoal: number;
  goals: number[];
};

/**
 * One question of a quiz lesson as shown before answering. No key: every
 * option id is a position the server can map back, and never says which is right.
 */
export type SmartItem =
  | { id: string; kind: "mcq"; prompt: string; vignette?: string; options: { id: number; text: string }[] }
  | { id: string; kind: "tf"; statement: string }
  | { id: string; kind: "match"; prompt: string; left: { id: number; text: string }[]; right: { id: number; text: string }[] }
  | { id: string; kind: "order"; prompt: string; steps: { id: number; text: string }[] }
  | { id: string; kind: "sort"; prompt: string; buckets: [string, string]; items: { id: number; text: string }[] };
/** What the student sends for one item. match: left id to right id. order: step ids in their order. sort: item id to bucket 0 or 1. */
export type SmartAnswer =
  | { kind: "mcq"; option: number }
  | { kind: "tf"; value: boolean }
  | { kind: "match"; pairs: Record<string, number> }
  | { kind: "order"; order: number[] }
  | { kind: "sort"; placed: Record<string, 0 | 1> };

/** GET /prep/smart/play/:lesson (a lesson id, or "review" for the questions due again). `run`: send it back with every check and with finish. */
export type SmartPlay = { v: 1; id: string; title: string; mode: "lesson" | "review"; items: SmartItem[]; run: string };
/** POST /prep/smart/play/:lesson/check { run, item, answer } : the server grades. Only the first check of an item in a run counts. `receipt` goes back with finish. */
/** `groups`: sorting questions only, the right group of each line by its id, so each one can be marked. */
export type SmartCheck = { correct: boolean; answer: string; student: string; clinician: string; receipt: string; groups?: Record<string, 0 | 1> };
/** What a finished lesson or coach session pays. */
export type SmartPayout = {
  stars: 0 | 1 | 2 | 3;
  xp: number;
  lines: { label: string; xp: number }[];
  chest: boolean;
  levelUp: { to: number; title: string } | null;
  newBadges: { id: string; title: string; icon: string }[];
  streak: { count: number; usedFreeze: boolean };
  goalHit: boolean;
  level: { level: number; title: string; toNext: number | null; nextTitle: string | null };
};
/** POST /prep/smart/play/:lesson/finish { run, receipts } : every receipt of the run. Each question of the run must have its first check; a run is paid once (409 after). */
export type SmartFinish = { payout: SmartPayout };

/** One step of a coach session. A teach card shows the term; an ask never names the right option. */
export type SmartCoachStep =
  | { kind: "teach"; reason: string; domain: string; term: string; meaning: string; clinician: string; hook: string | null; mixed: boolean; near: { term: string; meaning: string }[] }
  | { kind: "ask"; reason: string; format: "pick-term" | "pick-meaning" | "tf" | "type"; prompt: string; question: string; options: { id: string; text: string }[]; ticket: string };
/** GET /prep/smart/coach?domain= : the intro numbers and a session of steps. */
export type SmartCoach = {
  v: 1;
  domain: string;
  title: string;
  domains: { id: string; title: string }[];
  mastery: { pct: number; seen: number; total: number; mastered: number };
  mixups: { a: string; b: string; times: number }[];
  steps: SmartCoachStep[];
  /** Send back with finish. */
  run: string;
};
/** POST /prep/smart/coach/check { ticket, pick?, typed? } : each ticket once (409 after). */
export type SmartCoachCheck = {
  correct: boolean;
  term: string;
  meaning: string;
  clinician: string;
  level: number;
  /** When wrong: the one they picked, side by side. */
  picked: { term: string; meaning: string } | null;
  /** When wrong: teach again and ask again a little later (put these two steps in, a few steps on). */
  again: SmartCoachStep[];
  receipt: string;
};
/** POST /prep/smart/coach/finish { domain, run, receipts } : the first ask of every concept in the session must be there; a session is paid once (409 after). */
export type SmartCoachFinish = { payout: SmartPayout; changed: { term: string; before: number; after: number }[] };

/** One thing to revise. `open` says which app screen: review and coach are Smart practice; others use `target`. */
export type SmartReviseItem = { id: string; kind: "review" | "retest" | "coach" | "lab" | "weak-test" | "refresh"; title: string; why: string; minutes: number; open: { screen: "review" } | { screen: "coach"; domain: string } | { screen: "target"; target: AppTarget } };
/** GET /prep/smart/revise */
export type SmartRevise = {
  v: 1;
  status: "new" | "clear" | "ready";
  today: SmartReviseItem[];
  minutes: number;
  later: (SmartReviseItem & { when: string })[];
  week: { days: { day: string; active: boolean }[]; modules: number };
};

/* ---------------------------------------------------------------------------
 * Clinic: adaptive OPD (Phase 3). Days planned per student, case records,
 * case papers (PDF), reminder emails. docs/app/API_CONTRACT_CLINIC.md, "Adaptive OPD".
 * Every field on an older answer is optional; older app builds keep reading
 * batch, quota, visits and round exactly as before.
 * ------------------------------------------------------------------------- */

/** Morning, evening, or either. */
export type ClinicOpdShift = "morning" | "evening" | "both";
/** Internship length: 1, 2 or 3 months, or other (then weeks). */
export type ClinicOpdDurationKey = "1m" | "2m" | "3m" | "other";
export type ClinicOpdPriority = "high" | "normal" | "low";
/** Set by the admin. needs_details is worked out: length or time of day missing. */
export type ClinicOpdStudentStatus = "active" | "on_hold" | "finished_by_admin" | "withdrawn" | "needs_details";
/** What the student's OPD card says. */
export type ClinicOpdPlanStatus = "needs_details" | "not_started" | "waiting" | "scheduled" | "finished" | "on_hold";
/** A paper per case and kind: pending (not due yet), overdue, then the uploaded states. */
export type ClinicOpdPaperState = "pending" | "overdue" | "submitted" | "under_review" | "approved" | "changes_requested" | "rejected";
export type ClinicOpdPaperKind = "case" | "mmcq" | "other";
/** opd: from a visit's stated count; offline: entered by an admin; admin: a missing case added by an admin. */
export type ClinicOpdCaseSource = "opd" | "offline" | "admin";
/** verified: offline, checked by an admin. void: marked not done (does not count). */
export type ClinicOpdCaseCompletion = "completed" | "verified" | "void";
export type ClinicOpdSeat = { date: string; batch: ClinicBatch };

/** One upcoming OPD day of mine. Tentative: it can change as others finish. */
export type ClinicOpdPlanDay = {
  assignmentId: string;
  date: string;
  batch: ClinicBatch;
  /** "HH:MM": the session's own times when one exists, else the time of day's. */
  start: string;
  end: string;
  /** Fixed by the admin: the planner never moves it. */
  pinned: boolean;
  /** How many from my discussion team are on the same session. */
  teamMates: number;
  /** The names of the teammates on the same session (absent on older servers). */
  teamMateNames?: string[];
};

/** A change to my days, newest first. `text` is ready to show (no dashes). */
export type ClinicOpdUpdate = { id: string; at: string; text: string; was?: ClinicOpdSeat | null; now?: ClinicOpdSeat | null };

/** A stretch of OPD days away, from and to both included (a week, a month). */
export type ClinicOpdAwayRangeStatus = "approved" | "pending" | "declined";
export type ClinicOpdAwayRange = {
  id: string;
  from: string;
  to: string;
  /** Calendar days in it, both ends included. */
  days: number;
  /** approved: the planner keeps the student off these dates. pending: waits for an admin (longer than the most a student may set). declined: not used. */
  status: ClinicOpdAwayRangeStatus;
  reason: string | null;
  /** Set or changed by an admin. */
  byAdmin: boolean;
  createdAt: string;
};
/** My availability form. */
export type ClinicOpdAvailability = {
  shift: ClinicOpdShift | null;
  durationKey: ClinicOpdDurationKey | null;
  durationWeeks: number | null;
  /** Dates I said I cannot come. */
  away: string[];
  /** Dates the admin blocked (read only). */
  blocked: string[];
  /** Dates away can be added or removed now. */
  canEdit: boolean;
  /** Time of day can still be set or changed (until the admin's last day; older servers: only before the first save). */
  canEditDetails: boolean;
  /** The first date that can still be changed (today plus the notice days). */
  editableFrom: string;
  /** Every OPD date that can be marked (Monday to Saturday with OPD). */
  openDates: string[];
  /** My stretches of days away (newest first). Absent on older servers and before the update. */
  ranges?: ClinicOpdAwayRange[];
  /** The longest stretch I can set without the admin (31). */
  maxRangeDays?: number;
  /** The admin's "students can change choices until" date has passed: read only, ask the admin. Absent on older servers. */
  locked?: boolean;
  /** False until the admin sets the OPD start and end dates: nothing to fill yet (openDates is empty). Absent on older servers (read as true). */
  datesSet?: boolean;
};

/** GET /clinic/opd: the new plan block. */
export type ClinicMyOpdPlan = {
  status: ClinicOpdPlanStatus;
  tentative: true;
  duration: { key: ClinicOpdDurationKey; weeks: number | null; label: string } | null;
  startDate: string | null;
  endDate: string | null;
  shift: ClinicOpdShift | null;
  upcoming: ClinicOpdPlanDay[];
  /** done counts OPD and offline cases; remaining is required minus done, never below 0. */
  /** `extra`: extra cases the admin gave, inside `required` (shown "8 + 2 extra"). Absent on older servers. */
  cases: { done: number; offline: number; required: number; remaining: number; extra?: number };
  papers: { due: number; overdue: number; changes: number };
  updates: ClinicOpdUpdate[];
  availability: ClinicOpdAvailability;
  /** Every published OPD day of mine, past ones too (done: the visit is logged). Absent on older servers. */
  schedule?: { date: string; batch: ClinicBatch; done: boolean }[];
};
/** One answer the OPD planner needs from a student: internship length, weeks (for "other"), time of day. */
export type ClinicOpdPrefField = "durationKey" | "durationWeeks" | "shift";
/**
 * GET /clinic/opd/prefs-check: must this student fill their OPD preferences now?
 * mustFill only for a student on the cohort's OPD list, in a cohort with OPD
 * that is not completed, whose status is active, who can still set them, and
 * with a required answer missing.
 * Older servers answer 404: then no pop-up.
 */
export type ClinicOpdPrefsCheck = { mustFill: boolean; cohortId: string | null; missing: ClinicOpdPrefField[] };
/** GET /clinic/admin/opd/prefs-clear?cohort=: what a clear would touch (for the confirm step). */
export type ClinicOpdPrefsSummary = {
  cohortId: string;
  cohortName: string;
  students: number;
  onList: number;
  filled: number;
  waiting: number;
  /** The cohort's OPD dates (students are asked only once both are set) and the last day students can change. Absent on older servers. */
  startDate?: string | null;
  endDate?: string | null;
  lockOn?: string | null;
  lockAt?: string | null;
};
/** POST /clinic/admin/opd/list (Super Admin): put students on the OPD list or take them off, by id or by email. */
export type ClinicOpdListBody = { cohortId: string; onList: boolean; userIds?: string[]; emails?: string[] };
/** The answer: who changed, emails with no account, emails of someone who is not a student of the cohort, and the new counts. */
export type ClinicOpdListResult = { changed: number; notFound: string[]; notInCohort: string[]; summary: ClinicOpdPrefsSummary };
/** POST /clinic/admin/opd/prefs-clear (Super Admin): delete every student's OPD preferences of the cohort and ask them to fill them again. confirmName must match the cohort's name. */
export type ClinicOpdPrefsClearBody = { cohortId: string; confirmName: string };
/** The answer: how many students were cleared and how many got the notice (0 now: the notice waits until undoUntil), days away and stretches cleared. */
export type ClinicOpdPrefsClearResult = { cleared: number; notified: number; awayCleared?: number; undoUntil?: string; summary: ClinicOpdPrefsSummary };
/** POST /clinic/admin/opd/prefs-clear/undo (Super Admin): within 5 minutes of a clear, put every answer and day away back. Older servers answer 404. */
export type ClinicOpdPrefsUndoBody = { cohortId: string };
export type ClinicOpdPrefsUndoResult = { restored: number; summary: ClinicOpdPrefsSummary };
/** GET /clinic/opd (absent on older servers and before the database update). */
export type ClinicMyOpdPlanFields = { plan?: ClinicMyOpdPlan | null };
/** GET /clinic/today */
export type ClinicTodayOpdPlanFields = {
  opdPlan?: { status: ClinicOpdPlanStatus; next: (ClinicOpdSeat & { start: string; end: string }) | null; casesDone: number; casesRequired: number; /** Extra cases inside casesRequired. */ casesExtra?: number; papersDue: number } | null;
};
/** POST /clinic/opd/away-ranges: a stretch of days I cannot come. Up to maxRangeDays is used at once; longer waits for the admin. */
export type ClinicOpdAwayRangeBody = {
  cohortId?: string;
  from: string;
  to: string;
  reason?: string;
  /** Sent from the Leave screen (newer servers): a reason is needed, and a stretch starting before editableFrom (today or later) goes to the admin as waiting instead of being refused. Older servers refuse the field. */
  ask?: boolean;
};
/** POST and DELETE /clinic/opd/away-ranges answer: the stretch (null when saved as single dates before the update) and my plan card. */
export type ClinicOpdAwayRangeResult = { range: ClinicOpdAwayRange | null; plan: ClinicMyOpdPlan };
/** POST /clinic/admin/opd/away-ranges: add a stretch for a student (any length; approved unless a status is given). */
export type ClinicOpdAdminAwayRangeBody = { cohortId: string; userId: string; from: string; to: string; status?: ClinicOpdAwayRangeStatus; reason?: string };
/** PATCH /clinic/admin/opd/away-ranges/:id: change the dates or approve / decline. */
export type ClinicOpdAdminAwayRangePatch = { cohortId: string; from?: string; to?: string; status?: ClinicOpdAwayRangeStatus; reason?: string | null };
/** The admin answers (DELETE answers the stretch that was removed, to put it back with POST). */
export type ClinicOpdAdminAwayRangeResult = { range: ClinicOpdAwayRange & { userId: string } };
/** PUT /clinic/opd/availability: answers ClinicMyOpd & ClinicMyOpdPlanFields. shift and duration only while canEditDetails. */
export type ClinicOpdAvailabilityBody = {
  cohortId?: string;
  shift?: ClinicOpdShift;
  durationKey?: ClinicOpdDurationKey;
  durationWeeks?: number | null;
  /** The full list of dates away from editableFrom on (earlier dates are kept as they are). */
  away?: string[];
};

/** One uploaded version of a paper. */
export type ClinicOpdPaper = {
  id: string;
  kind: ClinicOpdPaperKind;
  version: number;
  status: "uploading" | "submitted" | "under_review" | "approved" | "changes_requested" | "rejected" | "superseded" | "abandoned";
  bytes: number | null;
  name: string | null;
  uploadedAt: string | null;
  late: boolean;
  reviewedAt: string | null;
  /** Shown with changes_requested and rejected. */
  reviewNote: string | null;
};
/** One case: a visit's stated case or an offline case entered by the admin. */
export type ClinicOpdCase = {
  id: string;
  source: ClinicOpdCaseSource;
  completion: ClinicOpdCaseCompletion;
  date: string;
  label: string | null;
  assignmentId: string | null;
  /** Due by the end of this day (India time). */
  paperDueOn: string | null;
  /** One per kind the cohort needs (case, and mmcq when asked for). */
  papers: { kind: ClinicOpdPaperKind; state: ClinicOpdPaperState; current: ClinicOpdPaper | null }[];
  /** Every version, newest first. */
  history: ClinicOpdPaper[];
  /** Decisions before the one that stands, newest first. */
  earlier?: ClinicPaperDecision[];
};
/** GET /clinic/opd/cases?cohort= */
export type ClinicMyOpdCases = { v: 1; cohortId: string | null; maxBytes: number; kinds: ClinicOpdPaperKind[]; cases: ClinicOpdCase[] };
/** POST /clinic/opd/cases/:id/papers/upload. The same clientId on a retry gives the same paper. */
export type ClinicOpdPaperUploadBody = { kind: ClinicOpdPaperKind; clientId: string; bytes: number; name?: string };
/** A short-lived private upload place (send the file with this method and these headers). */
export type ClinicOpdPaperUpload = { paperId: string; uploadUrl: string; method: "PUT"; headers: Record<string, string>; expiresAt: string; maxBytes: number; /** When uploadUrl cannot be reached: PUT the file to this path of the website in pieces of `partBytes`, with &part=0&of=n added. */ backup?: { path: string; partBytes: number } };
/** POST /clinic/opd/papers/:id/done: the server checks the file (PDF, size) and answers the case. */
export type ClinicOpdPaperDone = { paper: ClinicOpdPaper; case: ClinicOpdCase };
/** GET /clinic/opd/papers/:id/file and the admin one: a short-lived private address. */
export type ClinicOpdFileLink = { url: string; expiresAt: string };
/** POST /clinic/opd/logs answer (added): the cases this log made, and how many papers they still need. */
export type ClinicVisitPlanFields = { caseIds?: string[]; papersDue?: number };

/* ------------------------------- admin ------------------------------- */

/** off: never runs; review: makes a proposal to Apply or Discard; auto: writes by itself. */
export type ClinicOpdEngineMode = "off" | "review" | "auto";
export type ClinicOpdRunTrigger = "weekly" | "manual" | "finish" | "missed" | "dirty" | "fill";
export type ClinicOpdRunStatus = "running" | "applied" | "proposed" | "noop" | "refused" | "failed" | "discarded" | "stale";
/** The planner rules of one cohort. */
export type ClinicOpdRules = {
  mode: ClinicOpdEngineMode;
  holdDays: number;
  noticeDays: number;
  changeBudget: number;
  minGainDays: number;
  maxPerWeek: number;
  bump: "off" | "high_only";
  expectedCasesPerVisit: number;
  /** 0 Sunday to 6 Saturday, and "HH:MM", India time. */
  weeklyRunDay: number;
  weeklyRunTime: string;
  autoTopUps: boolean;
  docGraceDays: number;
  offlineDocDays: number;
  paperMaxMb: number;
  docKinds: ("case" | "mmcq")[];
  /** Students can change their OPD choices until this date (India), then only the admin. Null: no lock. Absent on older servers. */
  choicesLockOn?: string | null;
  /** The exact moment (ISO instant, shown in India time) students can change until. Absent before the lock-time database step; then only the date above applies. */
  choicesLockAt?: string | null;
  /** The cohort's OPD start and end dates. Absent on older servers. */
  startDate?: string | null;
  endDate?: string | null;
  startRules: { durationKey: ClinicOpdDurationKey; startDate: string }[];
  /** Goes up on every schedule write; send it back with every change. */
  version: number;
};
/** PATCH /clinic/admin/opd/engine?cohort= : any of the rules (not version). Answers ClinicOpdRules. */
export type ClinicOpdRulesBody = Partial<Omit<ClinicOpdRules, "version" | "startRules">> & { cohortId: string };
/** PUT /clinic/admin/opd/start-rules */
export type ClinicOpdStartRulesBody = { cohortId: string; rules: { durationKey: ClinicOpdDurationKey; startDate: string | null }[] };
/** A broken rule found by the checker; the plan was not written. */
export type ClinicOpdViolation = { rule: string; userId: string | null; name: string | null; date: string | null; batch: ClinicBatch | null; text: string };
export type ClinicOpdRun = {
  id: string;
  trigger: ClinicOpdRunTrigger;
  status: ClinicOpdRunStatus;
  startedAt: string;
  finishedAt: string | null;
  counts: { added: number; moved: number; removed: number; students: number };
  violations: ClinicOpdViolation[];
  /** A plain line for failed runs. */
  error: string | null;
  by: string | null;
};
/** POST /clinic/admin/opd/engine/run { cohortId, version } and .../runs/:id/apply | discard. */
export type ClinicOpdRunBody = { cohortId: string; version: number };

export type ClinicOpdBoardList = "to_schedule" | "waiting" | "cases_left" | "papers_upload" | "papers_review" | "finished" | "not_started" | "changed_week";
export type ClinicOpdBoardRow = {
  userId: string;
  name: string | null;
  roll: string | null;
  status: ClinicOpdStudentStatus;
  priority: ClinicOpdPriority;
  duration: { key: ClinicOpdDurationKey; weeks: number | null; label: string } | null;
  shift: ClinicOpdShift | null;
  startDate: string | null;
  endDate: string | null;
  /** `extra`: extra cases the admin gave, inside `required` (shown "8 + 2 extra"). Absent on older servers. */
  cases: { done: number; offline: number; required: number; remaining: number; extra?: number };
  next: ClinicOpdSeat | null;
  papers: { due: number; overdue: number; toReview: number };
  lists: ClinicOpdBoardList[];
  /** Plain words when the student waits or cannot finish in time. */
  note: string | null;
  /** The staff-only note on this student (admins only; never in a student answer). Absent on older servers. */
  staffNote?: string | null;
  /** Every stretch of days away of this student that is not removed (counted, waiting, not approved), newest first (admins only; never in a student answer). Absent on older servers and before the update. */
  ranges?: ClinicOpdAwayRange[];
  /** The students this student travels with, linked by an admin (admins only; never in a student answer). Absent on older servers and before the update. */
  travelsWith?: ClinicOpdPairMember[];
  /** OPD preferences (length and time of day): filled, or waiting for the student. Absent on older servers. */
  prefs?: "filled" | "waiting";
  /** On the OPD list: true on it, false taken off by an admin, null not decided. Absent on older servers. */
  onList?: boolean | null;
};
/** GET /clinic/admin/opd/board?cohort=&list=&q=&sort= */
export type ClinicOpdBoard = {
  v: 1;
  cohortId: string;
  cohorts: (ClinicCohortRef & { completed: boolean })[];
  /** A completed cohort is view only. */
  readOnly: boolean;
  canWrite: boolean;
  counts: Record<ClinicOpdBoardList, number>;
  rows: ClinicOpdBoardRow[];
  free: (ClinicOpdSeat & { free: number; text: string })[];
  /** Days kept that can no longer happen (leave approved, session cancelled, after internship end): fix by hand. */
  needsFix: (ClinicOpdSeat & { userId: string; name: string | null; text: string })[];
  rules: ClinicOpdRules;
  lastRun: ClinicOpdRun | null;
  /** Review mode: the waiting proposal. */
  proposal: (ClinicOpdRun & { changes: { userId: string; name: string | null; text: string }[] }) | null;
  /** Marked for re-planning, and why. */
  dirty: { since: string; reasons: string[] } | null;
  /** Stretches of days away waiting for approval. Absent on older servers and before the update. */
  awayRequests?: (ClinicOpdAwayRange & { userId: string; name: string | null })[];
  /** Sessions where students who travel together are apart, with why, a few per group (admins only). Absent on older servers. */
  pairSplits?: ClinicOpdPairSplitView[];
  /** How many students have filled their OPD preferences, and how many the planner still waits for. Absent on older servers. */
  prefsCount?: { filled: number; waiting: number; onList: number };
};
/** A student linked as travelling together (admins only). */
export type ClinicOpdPairMember = { userId: string; name: string | null; roll: string | null };
/** One session where linked students are apart: "Asha and Ravi split on Tue 5 Jan, morning: Ravi is away that day." date null: the "and more" line. */
export type ClinicOpdPairSplitView = { pairId: string; date: string | null; batch: ClinicBatch | null; userIds: string[]; text: string };
/** POST /clinic/admin/opd/pairs: link two to four students who travel together, by id or roll number. One already in a group: the others join it. */
export type ClinicOpdPairBody = { cohortId: string; userIds?: string[]; rolls?: string[] };
/** The group after linking, or as it was before an unlink (DELETE /clinic/admin/opd/pairs/:userId?cohort=), so linking them again is the Undo. */
export type ClinicOpdPairResult = { pairId: string; members: ClinicOpdPairMember[] };
/** PATCH /clinic/admin/opd/students/:userId (any of these, plus a reason). */
export type ClinicOpdStudentPatch = {
  cohortId: string;
  priority?: ClinicOpdPriority;
  status?: Exclude<ClinicOpdStudentStatus, "needs_details">;
  shift?: ClinicOpdShift | null;
  durationKey?: ClinicOpdDurationKey | null;
  durationWeeks?: number | null;
  startOverride?: string | null;
  endOverride?: string | null;
  casesPerVisit?: number | null;
  away?: string[];
  blocked?: string[];
  note?: string | null;
  /** Let the student set length and time of day again. */
  unlockDetails?: boolean;
  reason?: string;
  /** Super Admin: on the OPD list (asked to fill OPD preferences, planned), taken off it (never asked, not planned), or null not decided (Undo). Older servers refuse the field. */
  onList?: boolean | null;
  /** Super Admin: delete this student's OPD preferences (length, weeks, time of day) so they fill them again. Older servers refuse the field. */
  clearPrefs?: true;
};
/** POST /clinic/admin/opd/days */
/** What a remove answers so it can be undone exactly: the day's pin and origin, the block it made and the student's own away mark that block replaced. */
export type ClinicOpdDayUndo = {
  userId: string;
  date: string;
  batch: ClinicBatch;
  pinned: boolean;
  origin: "legacy" | "round" | "engine" | "admin";
  /** The remove made a "do not give this date again" block (the undo takes it away). */
  unblock: boolean;
  /** The student's own away mark that block replaced (the undo puts it back). */
  awayBefore: { reason: string | null; createdBy: string | null } | null;
};
export type ClinicOpdDayActionBody = {
  cohortId: string;
  action: "add" | "remove" | "move" | "pin" | "unpin" | "fill" | "restore";
  userId: string;
  date: string;
  batch: ClinicBatch;
  /** move: the new date and time of day. */
  toDate?: string;
  toBatch?: ClinicBatch;
  /** remove: do not give this date to the student again (adds a blocked date). */
  blockDate?: boolean;
  /** After "This session is full" was confirmed. */
  allowOver?: boolean;
  version: number;
  reason?: string;
  /** restore: the undo a remove answered (puts the day back exactly). */
  restore?: ClinicOpdDayUndo;
};
/** Why a day change was refused (409 or 422, in error.details). */
export type ClinicOpdApplyRefusal = {
  status: "stale" | "refused" | "conflict" | "over_seats" | "completed" | "no_settings" | "engine_off";
  /** refused: each row and why (past, logged, attended, has_cases, protected, sunday, holiday, not_member). */
  rows?: { id?: string; userId?: string; date?: string; batch?: ClinicBatch; why: string }[];
  /** over_seats: the full sessions. */
  sessions?: (ClinicOpdSeat & { used: number; seats: number })[];
  version?: number;
};
/** POST /clinic/admin/opd/days answer: the new schedule version (send it with the next change) and the student's row. */
export type ClinicOpdDayActionResult = { version: number; row: ClinicOpdBoardRow | null; /** remove: send this back as action "restore" to undo it exactly. Absent when no exact undo exists. */ undo?: ClinicOpdDayUndo | null; /** restore: a plain line when a follow-up step did not work (the day itself is back). */ note?: string };
/** GET /clinic/admin/opd/why?cohort=&user=&date=&batch= */
export type ClinicOpdWhy = { why: string[]; others: string[]; rules: string[] };
export type ClinicOpdHistoryItem = {
  id: string;
  at: string;
  userId: string | null;
  name: string | null;
  action: string;
  code: string | null;
  auto: boolean;
  by: string | null;
  was: ClinicOpdSeat | null;
  now: ClinicOpdSeat | null;
  text: string;
  reason: string | null;
};
/** GET /clinic/admin/opd/history?cohort=&user=&entity=&cursor= */
export type ClinicOpdHistory = { v: 1; items: ClinicOpdHistoryItem[]; cursor: string | null };
/** POST /clinic/admin/opd/cases: offline cases. Either a count, or one row per case. */
export type ClinicOpdOfflineCasesBody = {
  cohortId: string;
  userId: string;
  count?: number;
  cases?: { date: string; label?: string; remarks?: string }[];
  /** Mark them checked (completion verified). */
  verified?: boolean;
  remarks?: string;
  reason?: string;
  /** The same key on a retry adds the cases once (the server answers the first result). */
  clientId?: string;
};
/** PATCH /clinic/admin/opd/cases/:id */
export type ClinicOpdCaseCorrectBody = { date?: string; label?: string | null; remarks?: string | null; verified?: boolean; void?: boolean; reason?: string };
/** PATCH /clinic/admin/opd/case-logs/:assignmentId: an admin corrects a stated count. */
export type ClinicOpdCaseLogCorrectBody = { cases: number; absent?: boolean; /** The student was there: mark them present that day too. */ present?: true; reason: string };
export type ClinicOpdAdminPaper = ClinicOpdPaper & {
  /** Missing for PDFs from before the check. */
  check?: ClinicPaperCheck;
  caseId: string;
  userId: string;
  name: string | null;
  roll: string | null;
  caseDate: string;
  caseSource: ClinicOpdCaseSource;
  dueOn: string | null;
  reviewer: string | null;
};
/** Quick filters of the papers list: missing (due date passed, nothing uploaded), late (uploaded after the due date), waiting (to review), accepted, redo (asked for changes or not accepted). */
export type ClinicOpdPaperFilter = "missing" | "late" | "waiting" | "accepted" | "redo";
/** A paper a case still needs (no file yet). */
export type ClinicOpdMissingPaper = {
  caseId: string;
  userId: string;
  name: string | null;
  roll: string | null;
  caseDate: string;
  caseSource: ClinicOpdCaseSource;
  kind: ClinicOpdPaperKind;
  dueOn: string | null;
  state: ClinicOpdPaperState;
};
/** GET /clinic/admin/opd/papers?cohort=&student=&q=&from=&to=&state=&kind=&cursor= (state: a ClinicOpdPaperFilter). */
export type ClinicOpdAdminPapers = {
  v: 1;
  cohortId: string;
  canReview: boolean;
  papers: ClinicOpdAdminPaper[];
  cursor: string | null;
  /** Cases whose paper is missing (with no state filter, or state=missing). Absent on older servers. */
  missing?: ClinicOpdMissingPaper[];
  /** How many in each quick filter (before the search and date filters). Absent on older servers. */
  counts?: Record<ClinicOpdPaperFilter, number>;
};
/** POST /clinic/admin/opd/papers/:id/review (a note is needed for changes and reject). */
export type ClinicOpdPaperReviewBody = { /** take_back: the decision is undone, the paper waits again. */ decision: "approve" | "changes" | "reject" | "take_back"; note?: string };
/** POST /clinic/admin/opd/papers/:id/relink */
export type ClinicOpdPaperRelinkBody = { caseId: string; reason?: string };
/** GET|PUT /clinic/admin/opd/email-reminders?cohort= . Fields in subject and body: {name} {next_day} {cases_left} {link}. */
export type ClinicOpdEmailReminders = {
  cohortId: string;
  enabled: boolean;
  everyDays: number;
  /** "HH:MM", India time. */
  sendTime: string;
  /** active: students still doing OPD (default); papers: only those with papers needing attention; all: every student in the cohort. */
  audience: "active" | "papers" | "all";
  subject: string;
  body: string;
  lastRunOn: string | null;
  /** When the next reminder email goes out (ISO), null when switched off. Absent on older servers. */
  nextSendAt?: string | null;
  /** "Your OPD days changed" email when a day is newly given or taken away for the next 2 days. Off unless switched on. Absent on older servers. */
  changeEmails?: boolean;
  /** False before the database update that allows the changed days email. Absent on older servers. */
  changeEmailsReady?: boolean;
};
/**
 * PUT body: any of the fields. `test: true` sends a test (it saves first): `testKind` picks the email
 * (the schedule email by default, or the changed days email), `testAs` fills it with that student's
 * real days, and `testTo` "student" sends it to that student instead of me (test accounts only).
 */
export type ClinicOpdEmailRemindersBody = Partial<Omit<ClinicOpdEmailReminders, "cohortId" | "lastRunOn" | "nextSendAt" | "changeEmailsReady">> & {
  cohortId: string;
  test?: boolean;
  testKind?: "schedule" | "change";
  testAs?: string | null;
  testTo?: "me" | "student";
};
/** GET /clinic/admin/opd/papers/remove-old?cohort= (Super Admin): papers that may be removed (cohort completed more than 3 years ago). */
export type ClinicOpdOldPapers = {
  cohortId: string;
  completedAt: string | null;
  /** The first day papers may be removed (3 years after completion), null while the cohort runs. */
  removableFrom: string | null;
  eligible: boolean;
  /** Papers still stored (shown in the confirm). */
  count: number;
  bytes: number;
};
/** POST /clinic/admin/opd/papers/remove-old : confirmCount must equal the count shown (409 with the new count otherwise). */
export type ClinicOpdRemoveOldPapersBody = { cohortId: string; confirmCount: number };
export type ClinicOpdRemoveOldPapersResult = { removed: number; failed: number; left: number };
/** PATCH /admin/cohorts/:id (added): mark completed or reopen. */
export type CohortCompleteBody = { complete?: true; reopen?: true; reason?: string };

/* ---------------------------------------------------------------------------
 * Online attendance for in-person classes (20 Dec 2026, docs/app/ONLINE_ATTENDANCE.md).
 * Every type and route is new; older apps never ask for them. `ready: false`
 * means the database step is not pasted yet: show nothing new (students) or
 * "Not switched on yet" (admin).
 * ------------------------------------------------------------------------- */

export type ClinicOnlineStatus = "pending" | "approved" | "declined" | "withdrawn";
/** One class a request or mark is for. */
export type ClinicOnlineSession = { id: string; date: string; start: string; end: string; title: string; kind: ClinicKind };
export type ClinicOnlineRequest = {
  id: string;
  userId: string;
  cohortId: string;
  session: ClinicOnlineSession;
  reason: string | null;
  status: ClinicOnlineStatus;
  decidedAt: string | null;
  decisionNote: string | null;
  createdAt: string;
  /** The student may still withdraw it (waiting). */
  canWithdraw: boolean;
};
/** A class the student may ask for now: in person, required for them, not cancelled, until 2 days after it ends. `askUntil` is that last moment. */
export type ClinicOnlineChoice = ClinicOnlineSession & { askUntil: string; past: boolean };
/** GET /clinic/online?cohort= */
export type ClinicMyOnline = { v: 1; ready: boolean; cohortId: string | null; choices: ClinicOnlineChoice[]; requests: ClinicOnlineRequest[] };
/** POST /clinic/online: one request per class picked. `clientId` (optional): the same on Try again, so nothing is stored twice. */
export type ClinicOnlineRequestBody = { sessionIds: string[]; reason?: string; cohortId?: string; clientId?: string };
export type ClinicOnlineRequestResult = { requests: ClinicOnlineRequest[] };
/** DELETE /clinic/online/:id : withdraw a waiting request. */
export type ClinicOnlineWithdrawResult = { withdrawn: true };

/** `over`: the class has ended (worked out on the server). */
export type ClinicOnlineQueueRow = ClinicOnlineRequest & { name: string | null; roll: string | null; over: boolean };
/** GET /clinic/admin/online?cohort=&status=pending|approved|declined|all (any admin). Waiting: oldest first; others newest first. */
export type ClinicOnlineQueue = {
  v: 1;
  ready: boolean;
  cohorts: ClinicCohortRef[];
  cohortId: string | null;
  status: "pending" | "approved" | "declined" | "all";
  counts: { pending: number; approved: number; declined: number };
  requests: ClinicOnlineQueueRow[];
};
/** POST /clinic/admin/online/decide (Super Admin): approve or decline one or many. A decided one can be turned the other way. */
export type ClinicOnlineDecideBody = { ids: string[]; decision: "approve" | "decline"; note?: string };
/** `batchId`: pass to /clinic/admin/online/undo to put every request back as it was. Null when nothing changed. */
export type ClinicOnlineDecideResult = { changed: number; skipped: number; batchId: string | null; requests: ClinicOnlineQueueRow[] };

/** Which classes an assign covers: listed ones, or every in-person class on the weekdays (0 Sunday to 6 Saturday) between two dates. */
export type ClinicOnlineAssignBody = {
  cohortId: string;
  userIds: string[];
  sessionIds?: string[];
  rule?: { weekdays: number[]; from: string; to: string };
  reason?: string;
  /** Count only: say what would happen, change nothing. */
  dryRun?: boolean;
};
/**
 * POST /clinic/admin/online/assign (Super Admin). `marked`: online present now (the class is over).
 * `held`: waiting for a class still to come (applied after it; an in person scan wins).
 * Skipped: `already` online already, `inPerson` came in person, `onLeave` on approved leave.
 */
export type ClinicOnlineAssignResult = {
  batchId: string | null;
  sessions: ClinicOnlineSession[];
  students: number;
  marked: number;
  held: number;
  skipped: { already: number; inPerson: number; onLeave: number };
};
export type ClinicOnlineBatch = { id: string; kind: "assign" | "decide"; at: string; by: string | null; students: number; sessions: number; reason: string | null; undone: boolean };
/** GET /clinic/admin/online/assign?cohort=&from=&to= (any admin): students, the in-person classes in the dates (default today to 30 days on), recent actions. */
export type ClinicOnlineAssignOptions = {
  v: 1;
  ready: boolean;
  cohorts: ClinicCohortRef[];
  cohortId: string | null;
  from: string;
  to: string;
  students: { userId: string; name: string | null; roll: string | null }[];
  sessions: ClinicOnlineSession[];
  batches: ClinicOnlineBatch[];
};
/** POST /clinic/admin/online/undo { batchId } (Super Admin): exactly reverses that action. */
export type ClinicOnlineUndoBody = { batchId: string };
export type ClinicOnlineUndoResult = { undone: number };

// ------------------------------------------ course builder on the phone (admin)
// The website's course builder (src/app/(dashboard)/admin/courses) through
// /api/app/v1/admin. Super Admin writes; a View Admin reads only.

/** Where a lecture's video stands. "getting-ready": uploaded, the 1080p, 720p, 480p and 240p copies are still being made (it already plays as the uploaded file). */
export type CourseVideoState = "none" | "getting-ready" | "ready" | "failed";
/** POST /admin/courses { title, published }. */
export type CourseCreateBody = { title: string; published?: boolean };
export type CourseCreateResult = { id: string; title: string; published: boolean };
/** PATCH /admin/courses/:id: only the fields that change. */
export type CourseEditBody = { title?: string; published?: boolean };
export type CourseEditResult = { id: string; title?: string; published?: boolean };
/** PUT /admin/courses/:id/order: only the lectures that moved. `order` is the number in the course (1 and up). */
export type LessonOrderBody = { items: { id: string; week: number; order: number }[] };
/** When students can watch a new lecture: at once, shown with a lock, hidden, or by itself at `opensAt` (hidden until then). */
export type LessonOpens = "now" | "soon" | "hidden" | "at";
/** POST /admin/lessons/:id/opens: the lecture opens by itself at this time (ISO). */
export type LessonOpensBody = { at: string };
/** POST /admin/courses/:id/lessons: a new lecture with a video already uploaded (`videoKey` from the upload steps). `shareWith`: a cohort id, "all", or left out. */
export type LessonCreateBody = { title: string; description?: string; week: number; videoKey: string; shareWith?: string; opens?: LessonOpens; opensAt?: string };
/** GET /admin/courses/:id/cohorts: who a new recording is for, as the website offers it. `cohorts`: the running ones (empty = nothing to pick). `choice`: picked at the start, or null when the admin must pick. `all`: the value for "All cohorts" (two or more running), else null. */
export type CourseCohortChoices = { cohorts: { id: string; name: string }[]; choice: string | null; all: string | null };
export type LessonCreateResult = { id: string; notice: string | null; status: "hidden" | "live" | "unlocked" | null; opensAt?: string };
/** PUT /admin/lessons/:id/details. */
export type LessonDetailsBody = { title: string; description: string; week: number; /** What the page showed before the change: 409 when somebody saved in between. */ seen?: { title: string; description: string | null; week: number | null } };
export type LessonDetailsResult = { id: string; notice: string | null };
/** POST /admin/lessons/:id/video: put a newly uploaded video on the lecture (Replace video). */
export type LessonVideoBody = { videoKey: string };
/** POST /admin/lessons/:id/task: show or hide the lecture's task (it must already exist). */
export type LessonTaskBody = { live: boolean };
/** A lecture task's kind, as the website's "Task for students" block offers it. */
export type LessonTaskKind = "linkedin" | "link" | "text" | "file" | "quiz" | "custom";
/** What a student may send for a custom task. */
export type LessonTaskPart = "text" | "link" | "file";
export type LessonTaskResubmit = "until_accepted" | "once" | "never";
/** One quiz question as the editor holds it. `answer`: the right option (0 based), null until picked. 2 to 5 options. */
export type LessonTaskQuestion = { id: string; q: string; options: string[]; answer: number | null; why: string };
/**
 * The website's "Task for students" block (TaskSetup in src/lib/course/task-default.ts), field for field.
 * `on: false` hides the task and keeps every hand-in. `dueMoved: false`: due `dueHours` after students can
 * watch the lecture; `dueMoved: true`: due at `dueAt` (null: no due time).
 */
export type LessonTaskSetup = {
  on: boolean;
  kind: LessonTaskKind;
  parts: LessonTaskPart[];
  instructions: string;
  dueHours: number | null;
  dueMoved: boolean;
  dueAt: string | null;
  allowLate: boolean;
  required: boolean;
  lockWatched: boolean;
  objectives: string;
  prompts: string[];
  guidelines: string;
  minWords: number | null;
  maxWords: number | null;
  rubric: string;
  maxMarks: number | null;
  resubmit: LessonTaskResubmit;
  quiz: LessonTaskQuestion[];
};
/** GET /admin/lessons/:id/task (Super Admin): the task editor's starting values, quiz answers included. `exists`: a task row is there (shown or hidden). `hasHandIns`: the kind is locked. `lectureOpen`: students can watch the lecture now (the due clock runs from then). */
export type LessonTaskEditor = { id: string; setup: LessonTaskSetup; exists: boolean; live: boolean; hasHandIns: boolean; needsDbStep: boolean; lectureOpen: boolean; /** Sent back with a save: 409 when somebody saved in between. */ rev?: string };
/** PUT /admin/lessons/:id/task (Super Admin): save the block, as the website's lecture page does (saveLessonTask). */
export type LessonTaskSaveBody = { setup: LessonTaskSetup; rev?: string };
/** `notice`: one plain line when something saved only in part. `task`: the task as it now stands, null when it could not be read again. */
export type LessonTaskSaveResult = { id: string; notice: string | null; needsDbStep: boolean; wentLive: boolean; task: LessonTaskEditor | null };
/** The "Default task" every new lecture starts with (a quiz cannot be the default). Lectures already uploaded do not change. */
export type TaskDefaultSetup = { on: boolean; kind: Exclude<LessonTaskKind, "quiz">; parts: LessonTaskPart[]; dueHours: number | null; allowLate: boolean; required: boolean; lockWatched: boolean; instructions: string };
/** GET /admin/task-default (any admin). */
export type TaskDefaultData = { value: TaskDefaultSetup; canWrite: boolean };
/** PUT /admin/task-default (Super Admin). */
export type TaskDefaultSaveBody = { value: TaskDefaultSetup };
/** POST /admin/courses/:id/upload. The phone sends the bytes straight to video storage through the links these steps sign; the file never passes through the website. */
export type LectureUploadBody =
  | { step: "start"; fileName: string; size: number; contentType: string }
  | { step: "sign"; key: string; uploadId: string; parts: number[] }
  | { step: "list"; key: string; uploadId: string }
  | { step: "finish"; key: string; uploadId: string; partCount: number }
  | { step: "exists"; key: string }
  | { step: "cancel"; key: string; uploadId: string };
export type LectureUploadStart =
  | { mode: "single"; url: string; key: string }
  | { mode: "parts"; key: string; uploadId: string; partSize: number; partCount: number };
export type LectureUploadSigned = { urls: Record<string, string> };
export type LectureUploadParts = { parts: number[] };
export type LectureUploadExists = { exists: boolean };

// ------------------------------------------------- lecture sharing (admin)

/** Whether students can open a lecture right now, and if not, why. */
export type AdminLectureState = "open" | "locked" | "hidden" | "empty" | "course_hidden";
/** One lecture, as the admin sharing screens list it (teaching order). */
export type AdminLectureItem = { id: string; title: string; courseId: string; courseTitle: string; week: number | null; state: AdminLectureState };
/** GET/POST /admin/cohorts/:id/lectures: every lecture, ticked when shared with this cohort. */
export type AdminCohortLectures = { v: 1; cohortId: string; cohortName: string; canWrite: boolean; sharedCount: number; items: (AdminLectureItem & { shared: boolean })[] };
/** POST /admin/cohorts/:id/lectures: share (true) or stop sharing (false). Saved at once; answers the list as saved. */
export type AdminCohortLecturesBody = { lessonIds: string[]; shared: boolean };
/** A lecture one person holds right now, and where it comes from. */
export type AdminHeldLecture = AdminLectureItem & { fromCohorts: { id: string; name: string }[]; given: boolean };
/** GET/POST /admin/students/:id/lectures: exactly which lectures this person has now (openCount counts the ones they can open), and the rest that can be given. */
export type AdminPersonLectures = { v: 1; userId: string; canWrite: boolean; cohorts: { id: string; name: string }[]; openCount: number; held: AdminHeldLecture[]; others: AdminLectureItem[] };
/** POST /admin/students/:id/lectures: give (true) or take back (false). Saved at once; answers the list as saved. */
export type AdminPersonLecturesBody = { lessonIds: string[]; give: boolean };

// ------------------------------------ course people and materials on the phone (admin)
// The website's course page (People and Materials) through /api/app/v1/admin.
// Older servers answer these routes with not found: the app hides the section.

/** One student on a course's People list. `enrolled`: in the course (or in one of its cohorts). */
export type CoursePersonRow = { id: string; email: string; name: string | null; cohortIds: string[]; enrolled: boolean };
/** One cohort of the course, with how many students are in it. */
export type CoursePeopleCohort = { id: string; name: string; status: string; members: number };
/** GET /admin/courses/:id/people. `cohortsReady`: false until the cohorts database step is in. */
export type CoursePeopleData = { people: CoursePersonRow[]; cohorts: CoursePeopleCohort[]; cohortsReady: boolean };
/** What one batch held when a student was taken out of it: sent back on "add" so Undo keeps their first day and join date. */
export type CourseMembershipKept = { addedAt: string; addedBy: string | null; firstDay?: string };
/** POST /admin/courses/:id/people (Super Admin). `move`: out of `from` (if any) and into `to`. `newCohort`: a new cohort for this course. */
export type CoursePeopleBody =
  | { action: "enroll"; userIds: string[]; cohortId?: string | null }
  | { action: "unenroll"; userId: string }
  | { action: "cohort"; userId: string; cohortId: string; op: "add" | "remove"; was?: CourseMembershipKept }
  | { action: "move"; userId: string; from: string | null; to: string }
  | { action: "newCohort"; name: string; shareExisting?: boolean };
/** `added`: how many were enrolled. `cohortIds`: the cohorts an unenrolled student was taken out of (for Undo). `was`: what each batch they left held (for Undo). `id`: the new cohort. */
export type CoursePeopleResult = { done: true; added?: number; cohortIds?: string[]; was?: ({ cohortId: string } & CourseMembershipKept)[]; id?: string };

/** One course material (not under a lecture). `status`: "pending" while a file is still on its way, "failed" when it never arrived. */
export type CourseMaterialRow = {
  id: string;
  title: string;
  kind: "document" | "slides" | "audio" | "image" | "link";
  format: string | null;
  sizeBytes: number | null;
  url: string | null;
  status: "ready" | "pending" | "failed";
};
/** GET /admin/courses/:id/materials. `accept`: file endings the website takes (pdf, mp3 and so on). `maxBytes`: the size limit. */
export type CourseMaterialsData = { items: CourseMaterialRow[]; accept: string[]; maxBytes: number };
/**
 * POST /admin/courses/:id/materials (Super Admin), one body per step, the
 * website's own material actions. A file goes from the phone straight to
 * storage through the signed link `prepare` or `replace` answers, never
 * through the website. `previous` is the old file `replace` answered.
 */
export type CourseMaterialBody =
  | { step: "prepare"; fileName: string; size: number }
  | { step: "confirm"; materialId: string }
  | { step: "link"; title: string; url: string }
  | { step: "rename"; materialId: string; title: string }
  | { step: "order"; ids: string[] }
  | { step: "replace"; materialId: string; fileName: string; size: number }
  | { step: "replaceDone"; materialId: string; previous: string | null }
  | { step: "replaceFailed"; materialId: string; previous: string | null }
  | { step: "remove"; materialId: string };
/** The answer to `prepare` and `replace`: PUT the file's bytes to `url` with exactly these `headers`. */
export type CourseMaterialUpload = { materialId: string; url: string; headers: Record<string, string>; previous?: string | null };
export type CourseMaterialResult = { done: true; id?: string };

/* ------------------------------------------------ requests, one page (23 Dec 2026) */

/** The three parts of the admin's Requests page. */
export type ClinicRequestSection = "leave" | "opd" | "online";
/** Where a request is kept: a leave, days off OPD, an older OPD change request, or online attendance. */
export type ClinicRequestSource = "leave" | "range" | "change" | "online";
export type ClinicRequestItem = {
  id: string;
  section: ClinicRequestSection;
  source: ClinicRequestSource;
  userId: string;
  name: string | null;
  roll: string | null;
  /** What is asked, in plain words: "Case discussion, Sat 26 Dec, 10:00". */
  what: string;
  reason: string | null;
  status: "waiting" | "approved" | "declined";
  note: string | null;
  createdAt: string;
  decidedAt: string | null;
  /** Travels with someone it would part from: Approve then needs `partners` (they all move together). `note`: what the others asked for. */
  partners?: { names: string; note: string | null };
  /** Leaves it uses and how many the student has left (null: it uses none). */
  leaves: { uses: number; left: number; over: boolean } | null;
};
export type ClinicRequests = {
  v: 1;
  cohorts: ClinicCohortRef[];
  cohortId: string | null;
  canWrite: boolean;
  sections: Record<ClinicRequestSection, { waiting: ClinicRequestItem[]; decided: ClinicRequestItem[] }>;
  /** Students whose OPD day was taken off and who have no other yet: they stay until one is given (absent when nobody, and from older servers). */
  needsDay?: ClinicNeedsDay[];
};
/** `dates`: the days they lost. `cancelled`: those of them whose OPD was cancelled. `suggested`: a free day to offer; nobody is moved until the admin gives it. */
export type ClinicNeedsDay = { userId: string; name: string | null; dates: string[]; cancelled?: string[]; suggested?: { date: string; batch: ClinicBatch } };
export type ClinicRequestDecideBody = { source: ClinicRequestSource; id: string; decision: "approve" | "decline" | "take_back"; note?: string; /** The admin saw that their travel partners move too. */ partners?: ClinicPartnerChoice };
/** `giveDay`: OPD days the student still needs (they could not be put back, or no other day was given). */
export type ClinicRequestDecideResult = { ok: true; status: ClinicRequestItem["status"]; message: string; giveDay?: { userId: string; dates: string[] } };

/* ------------------------------------- one case PDF for one OPD day (23 Dec 2026) */

/** to_send: nothing sent; waiting: with the admin; sent_back: to fix and send again; accepted: counted. */
export type ClinicVisitCaseState = "to_send" | "waiting" | "sent_back" | "accepted";
export type ClinicVisitCase = {
  assignmentId: string;
  date: string;
  batch: ClinicBatch;
  start: string | null;
  end: string | null;
  state: ClinicVisitCaseState;
  /** Cases written by the student (or counted). */
  cases: number | null;
  paperId: string | null;
  fileName: string | null;
  sentAt: string | null;
  /** Why it was sent back. */
  note: string | null;
  canSend: boolean;
  /** The last date to send this day's cases. After it they can still be sent. */
  lastDate?: string;
  /** One PDF for each case, case 1 first (absent from older servers). */
  files?: ClinicCaseFile[];
  /** Decisions before the one that stands, newest first. */
  earlier?: ClinicPaperDecision[];
  /** They went and saw no patient: no PDF and 0 cases. `paperId` is then empty for the student, and the OPD day's own id for the admin (the door to decide it). */
  noCase?: ClinicNoCase;
  /** The student may send "I didn't get a case" for this day now. Missing: not now, or an older server. */
  canNoCase?: true;
};
/** "I didn't get a case". `note`: what happened, in the student's words. `reachedAt`: they tapped "I have reached" that day (only for the admin; null: not tapped). */
export type ClinicNoCase = { note: string | null; reachedAt?: string | null };
/** POST /clinic/opd/visits/:assignmentId/no-case (DELETE takes it back while it waits). Both answer the day. */
export type ClinicNoCaseBody = { note?: string };
/** One case's PDF. `caseNo`: which case of the day it is. */
export type ClinicCaseFile = { paperId: string; name: string | null; caseNo?: number | null; /** On a day that was sent back: this is a PDF to change, with the reason. `fix` false: this one was fine. Missing from older servers. */ fix?: boolean; note?: string | null };
/** One decision about a case paper that no longer stands. `caseNos`: the cases of that day it was about. */
export type ClinicPaperDecision = { at: string; decision: "accepted" | "sent_back" | "not_accepted" | "taken_back" | "asked_again"; reason: string | null; caseNos?: number[] };
/** GET /clinic/opd/visits */
export type ClinicMyVisitCases = { v: 1; ready: boolean; cohortId: string | null; maxBytes: number; visits: ClinicVisitCase[] };
/** POST /clinic/opd/visits/:assignmentId/upload: a place for the PDF (then PUT the file, then send). */
/** `caseNo`: the case this PDF is of (1 when missing). */
export type ClinicVisitUploadBody = { clientId: string; bytes: number; name?: string; caseNo?: number };
/** POST /clinic/opd/visits/:assignmentId/send: the count and one PDF for each case, together. */
/** `detailsRemoved`: the student ticked that the patient's name, phone and address are not in the PDF. Refused without it. */
export type ClinicVisitSendBody = { /** The PDF of case 1, case 2 and so on. */ paperIds?: string[]; /** Older apps: one PDF, for one case only. */ paperId?: string; cases: number; detailsRemoved: true; falseAlarm?: true };
/** What the server saw inside a case PDF. `scan`: some pages are pictures, so a person has to look. `found`: sent on as a false alarm. */
/** `same`: the same file came before, in words ("The same file as on 3 December"). Only ever in answers for the admin. */
export type ClinicPaperCheck = { scan: boolean; found: PatientDetailKind[]; same?: string };
export type ClinicAdminVisitCase = ClinicVisitCase & {
  userId: string;
  name: string | null;
  roll: string | null;
  /** The attendance on that day now. */
  attendance: "none" | "present" | "absent";
  /** The OPD session of that day, where it is approved (null: none was made). */
  sessionId?: string | null;
  /** Missing for PDFs from before the check. */
  check?: ClinicPaperCheck;
};
/** One OPD session in the list of sessions. `left`: nothing sent, not marked, not on leave. */
export type ClinicOpdSessionLine = { sessionId: string; date: string; batch: ClinicBatch; start: string | null; end: string | null; expected: number; present: number; absent: number; waiting: number; left: number };
/** GET /clinic/admin/opd/visits */
export type ClinicAdminVisitCases = {
  v: 1;
  ready: boolean;
  cohorts: ClinicCohortRef[];
  cohortId: string | null;
  waiting: ClinicAdminVisitCase[];
  sentBack: ClinicAdminVisitCase[];
  accepted: ClinicAdminVisitCase[];
  /** Came to OPD, nothing sent yet. */
  notSent: ClinicAdminVisitCase[];
  /** The OPD sessions up to today, newest first (absent from older servers). */
  sessions?: ClinicOpdSessionLine[];
};
/** POST /clinic/admin/opd/visits/:paperId */
/** `cases`: the number on the admin's screen. Accept needs it, and is refused when the student changed it since. */
/** `present`: the admin marked this student Absent and now approves anyway: the mark becomes Present. `absent`: takes approved cases back and marks the student Absent. */
export type ClinicVisitDecideBody = { /** ask_again: the PDFs go and the student sends the day again (also after an approval). */ decision: "accept" | "send_back" | "take_back" | "absent" | "ask_again"; note?: string; cases?: number; present?: true; /** Send back: only these PDFs have to be changed, and the note is about them. Missing: all of them. */ wrong?: string[]; /** Accept: the PDFs on the screen. Refused when the student changed one since. */ papers?: string[] };
export type ClinicVisitDecideResult = { state: ClinicVisitCaseState; message: string };

/* ------------------------------------------------------------ OPD team: numbers and lead updates */

/** One teammate. `phone` is sent only when that student said yes to showing it. */
export type ClinicTeamMate = { userId: string; name: string | null; lead: boolean; me: boolean; phone: string | null; /** Why there is no number: not seen the page yet, an app too old to show it, or hidden. Absent when it is shown, for oneself, before the database step and from older servers. */ number?: "waiting" | "older" | "hidden" };
export type ClinicTeamReply = {
  id: string;
  authorName: string | null;
  from: "member" | "lead" | "admin";
  /** Whose conversation this is; null when the admin wrote to the whole team. */
  memberId: string | null;
  memberName: string | null;
  mine: boolean;
  text: string;
  at: string;
  /** Only the admin ever receives removed messages. */
  removed: boolean;
};
export type ClinicTeamUpdate = {
  id: string;
  teamId: string | null;
  teamName: string;
  authorName: string | null;
  text: string;
  at: string;
  edited: boolean;
  canEdit: boolean;
  canDelete: boolean;
  removed: boolean;
  replies: ClinicTeamReply[];
};
/** GET /clinic/team: my team with names (lead first), shared numbers and my lead's updates. Every team write answers this too. */
export type ClinicTeamPage = {
  v: 1;
  /** False before OPD teams are switched on. */
  ready: boolean;
  /** False before the team updates database step: no numbers, no updates. */
  updatesReady: boolean;
  cohortId: string | null;
  team: { id: string; name: string; batch: ClinicBatch; time: string } | null;
  members: ClinicTeamMate[];
  /** My team sees my number. (Older apps drew a Yes or No from it.) */
  share: boolean | null;
  /** The school has a number for me. */
  hasNumber: boolean;
  /** I am the lead of this team. */
  canPost: boolean;
  updates: ClinicTeamUpdate[];
};
/** PUT /clinic/team/share: only older apps. It answers that the team always sees it now. */
export type ClinicTeamShareBody = { share: boolean };
/** POST /clinic/team/updates and PATCH /clinic/team/updates/[id] */
export type ClinicTeamPostBody = { text: string };
/** POST /clinic/team/updates/[id]/replies (memberId: the lead or admin answering one student) and the admin's POST /clinic/admin/team-updates/[id]/replies */
export type ClinicTeamReplyBody = { text: string; memberId?: string };
/** GET /clinic/admin/team-updates?team=&q=&cohort= */
export type ClinicTeamUpdatesAdmin = { v: 1; ready: boolean; teams: { id: string; name: string; cohortName: string }[]; updates: ClinicTeamUpdate[] };

// ---------------------------------------------------------------------------
// End of the course: one page record, and letter, certificate and data requests
// ---------------------------------------------------------------------------

/** GET /me/record, GET /admin/students/:id/record. Only saved numbers: a part with nothing saved is null or empty. Never a patient's detail. */
export type CourseRecord = {
  v: 1;
  name: string;
  roll: string | null;
  batch: string | null;
  /** yyyy-mm-dd. `to` is null while the batch still runs. */
  from: string | null;
  to: string | null;
  /** OPD cases: saved so far, the number asked of everyone, and the extra ones given on top. */
  cases: { done: number; base: number; extra: number } | null;
  /** Percent of the sessions that count, as on the attendance page. */
  attendance: { percent: number; came: number; counted: number } | null;
  assignments: { sent: number; accepted: number } | null;
  /** Module tests passed at the course's pass mark. */
  tests: { passed: string[]; total: number; passMark: number } | null;
  /** Skills with saved evidence, most first. */
  skills: { name: string; times: number }[];
  /** yyyy-mm-dd, India. */
  madeOn: string;
};
/** GET /me/record/pdf, GET /me/requests/:id/file, GET /admin/students/:id/record/pdf, GET /admin/course-requests/:id/letter/pdf */
export type CourseFile = { fileName: string; mimeType: string; base64: string };

export type CourseRequestKind = "letter" | "certificate" | "data";
export type CourseRequestStatus = "waiting" | "preparing" | "ready" | "declined" | "withdrawn";
/** A printed certificate only: how far it has come. */
export type CourseRequestStep = "printed" | "posted" | "collected";
export type CourseRequest = {
  id: string;
  kind: CourseRequestKind;
  status: CourseRequestStatus;
  step: CourseRequestStep | null;
  purpose: string | null;
  addressedTo: string | null;
  neededBy: string | null;
  about: string | null;
  delivery: "post" | "collect" | null;
  /** The reason it was declined, or a note from the admin. */
  note: string | null;
  /** A data copy: when the download closes (ISO). */
  readyUntil: string | null;
  /** A data copy: the student can download it now. */
  canDownload: boolean;
  createdAt: string;
  updatedAt: string;
};
/** GET /me/requests. `ready` false: not switched on yet. `certificate`: the student has a certificate that can be printed. */
/** What is done towards the certificate: cases of any category, and attendance against what the batch needs. It decides nothing: a student may ask at any time, only the admin gives it. */
export type CertStanding = { cases: { done: number; needed: number } | null; attendance: { percent: number; needed: number } | null; ready: boolean; /** Only while the certificate waits for reflections: accepted cases and those with one. `ready` is false until they are the same. */ reflections?: { done: number; needed: number } };
/** `certificate`: the student may ask (always true now; older servers: only once it was given). `given`: it has been given already. */
export type MyCourseRequests = { v: 1; ready: boolean; certificate: boolean; given?: boolean; standing?: CertStanding | null; /** My own number from my details, so it is not typed again. */ phone?: string | null; items: CourseRequest[] };
/** POST /me/requests. `clientId`: the same one on a second try, so a form is never stored twice. */
export type CourseRequestBody =
  | { kind: "letter"; purpose: string; addressedTo: string; neededBy?: string | null; about: string; clientId: string }
  | { kind: "certificate"; delivery: "post"; address: string; phone: string; clientId: string }
  | { kind: "certificate"; delivery: "collect"; clientId: string }
  | { kind: "data"; clientId: string };

/** One request on the admin's list. `address` only for a certificate to post, and only for the Super Admin. */
export type AdminCourseRequest = CourseRequest & {
  userId: string;
  name: string | null;
  roll: string | null;
  address: { address: string; phone: string } | null;
  /** The certificate to print (its number). */
  credentialId: string | null;
  letterSaved: boolean;
  /** A certificate request only: what the student has done so far. Null when it could not be read. */
  standing?: CertStanding | null;
};
/** GET /admin/course-requests: waiting, being worked on, and finished (newest first). */
export type AdminCourseRequests = { v: 1; ready: boolean; canWrite: boolean; waiting: AdminCourseRequest[]; working: AdminCourseRequest[]; done: AdminCourseRequest[] };
export type CourseRequestDecision = "approve" | "decline" | "ready" | "printed" | "posted" | "collected" | "take_back";
/** POST /admin/course-requests/decide. `note` is the reason, needed to decline. */
export type CourseRequestDecideBody = { id: string; decision: CourseRequestDecision; note?: string };
export type CourseRequestDecideResult = { status: CourseRequestStatus; step: CourseRequestStep | null; message: string };
/** GET and PUT /admin/course-requests/:id/letter. `saved` false: the draft made from the student's record, not saved yet. */
export type CourseLetter = { id: string; name: string; purpose: string; addressedTo: string; neededBy: string | null; about: string; body: string; saved: boolean; /** The two letters made from saved facts, to pick from. Absent from older servers. */ drafts?: { internship: string; recommendation: string } };

/* ------------------------------------------------- calls with the admin (25 Dec 2026) */

export type CallTopic = "study" | "opd" | "attendance" | "app" | "personal" | "other";
/** booked: coming up. over: its time passed and nobody wrote how it went. */
export type CallStatus = "booked" | "over" | "done" | "missed" | "cancelled";
export type MyCall = { id: string; startsAt: string; minutes: number; topic: CallTopic; reason: string; phone: string; status: CallStatus; cancelledBy: "student" | "admin" | null; cancelReason: string | null; canCancel: boolean };
/** The free times of one day (a day without any is left out). */
export type CallDay = { date: string; times: { startsAt: string; time: string }[] };
/** GET /me/calls. `ready` false: not switched on yet. `open` false: the admin takes no calls now. */
export type MyCalls = { v: 1; ready: boolean; open: boolean; minutes: number; noticeHours: number; phone: string | null; days: CallDay[]; next: MyCall | null; past: MyCall[]; replyLine?: string };
/** POST /me/calls. `clientId`: the same one on a second try, so a call is never booked twice. DELETE /me/calls/:id cancels. */
export type CallBookBody = { startsAt: string; topic: CallTopic; reason: string; phone: string; clientId: string };
export type AdminCall = MyCall & { userId: string; name: string | null; roll: string | null; /** Only for admins, never for the student. */ note: string | null };
/** 0 is Sunday. Times are "16:00". */
export type CallHours = { weekday: number; start: string; end: string };
export type CallSetup = { minutes: number; noticeHours: number; daysAhead: number; paused: boolean; hours: CallHours[]; daysOff: string[] };
/** GET /admin/calls. toMark: over, and not written down yet. */
export type AdminCalls = { v: 1; ready: boolean; canWrite: boolean; today: string; setup: CallSetup; upcoming: AdminCall[]; toMark: AdminCall[]; past: AdminCall[] };
/** PUT /admin/calls takes a CallSetup. POST /admin/calls/decide takes this; `text` is the reason of a cancel (the student sees it) or the private note. */
export type CallDecideBody = { id: string; action: "done" | "missed" | "undo" | "cancel" | "note"; text?: string };
export type CallResult = { message: string };

/* ------------------------------------------------- one nudge page (25 Dec 2026) */

export type NudgeKind = "pdf" | "assignments" | "attendance" | "quiet" | "any";
/** GET /admin/nudge: every running student, with what they owe in plain words. */
export type AdminNudge = { v: 1; canSend: boolean; students: { id: string; name: string; roll: string | null; owes: { key: Exclude<NudgeKind, "any">; label: string }[] }[]; texts: Record<NudgeKind, { title: string; text: string }> };
/** POST /admin/nudge. For "pdf" each student's own OPD days and last dates are added to the text. */
export type NudgeBody = { kind: NudgeKind; userIds: string[]; title: string; text: string; alsoEmail: boolean };

/* ------------------------------------------------- the OPD day and leaving a class (26 Dec 2026) */

/** One tap: when the student tapped, when the server got it (later without internet), and until when the student may take it back (null: only the admin can now). */
export type ClinicDayTap = { at: string; arrivedAt: string; undoUntil: string | null };
/** `newTime` is "17:40". `minutes` null: said as "held up" in an older app version, which cannot be taken back here. */
export type ClinicDayLate = { minutes: 10 | 20 | 30 | null; newTime: string; at: string; undoUntil: string | null };
/** Who I travel with, on this same OPD day and time. `phone` only when they are in my team and said yes to sharing. */
export type ClinicDayPartner = { name: string; reachedAt: string | null; late: { newTime: string; at: string } | null; phone: string | null };
/** "When did you leave?" Show it when `answer` is null. It can be changed until `until`. */
export type ClinicDayQuestion = { key: "left_when"; text: string; until: string; choices: { time: string; label: string }[]; canSayNotThere: boolean; answer: { leftAt: string | null; notThere: boolean } | null };
export type ClinicOpdDayLife = {
  date: string;
  batch: ClinicBatch;
  start: string;
  end: string;
  sessionId: string | null;
  cancelled: boolean;
  reached: ClinicDayTap | null;
  /** `later`: said in the evening. */
  left: (ClinicDayTap & { later: boolean }) | null;
  notThere: boolean;
  /** Gone once they reached. */
  late: ClinicDayLate | null;
  question: ClinicDayQuestion | null;
  partners: ClinicDayPartner[];
};
/** GET /clinic/opd/day, and the answer of both POSTs. Information only: nothing here is attendance. `day` null: no OPD today. `ready` false: not switched on yet. */
export type ClinicOpdDayAnswer = { v: 1; ready: boolean; today: string; day: ClinicOpdDayLife | null };
/** POST /clinic/opd/day. `clientId`: one for each tap, the same on every try. `tappedAt`: when it was tapped. "late" is never kept for later: it must arrive within 10 minutes. */
export type ClinicOpdDayTapBody = { date: string; clientId: string; tappedAt?: string } & ({ action: "reached" | "left" } | { action: "late"; minutes: 10 | 20 | 30 } | { action: "undo"; what: "reached" | "left" | "late" });
/** POST /clinic/opd/day/left-when: a time ("19:30") or "I did not go". */
export type ClinicLeftWhenBody = { date: string; clientId: string; tappedAt?: string } & ({ leftAt: string } | { notThere: true });
/** One student's OPD day for the admin. Never a present mark. */
export type ClinicAdminDayTaps = { reached: { at: string; arrivedAt: string; /** An admin marked it, not the student. Absent otherwise, and before the database step. */ byAdmin?: true } | null; left: { at: string; arrivedAt: string; later: boolean } | null; notThere: boolean; late: { minutes: 10 | 20 | 30 | null; newTime: string; reason: string | null; at: string } | null };
/** One OPD session with everybody on it, one word each: Coming, Reached 9:10 am, Came, Did not come, On leave, Moved, Cancelled, Not marked. */
export type ClinicOpdDayRow = { sessionId: string | null; date: string; batch: ClinicBatch; start: string; end: string; cancelled: boolean; note: string | null; people: { userId: string; name: string | null; kind: "coming" | "reached" | "came" | "absent" | "leave" | "moved" | "cancelled" | "open"; word: string; /** The times, or the new day. */ line: string | null }[] };
/** GET /clinic/admin/opd/all-days?cohort=: every OPD day of a batch, also an ended or hidden one. Reading only. */
export type ClinicOpdDays = { cohortId: string; today: string; days: ClinicOpdDayRow[] };
/** POST /clinic/admin/opd/day/reached: an admin says that a student is there, on the day itself. Never attendance. Take it back with /day/undo. */
export type ClinicAdminDayReachedBody = { cohortId: string; userId: string; date: string };
/** POST /clinic/admin/opd/day/undo: takes a tap back at any time. */
export type ClinicAdminDayUndoBody = { cohortId: string; userId: string; date: string; what: "reached" | "left" | "late" };
export type ClinicAdminDayUndoResult = { day: ClinicAdminDayTaps };

export type ClinicLeavingDecision = "fine" | "left_early" | "absent";
/** GET /clinic/sessions/:id/leave. `freeFrom`: from this moment no reason is needed. */
export type ClinicLeaveInfo = { v: 1; ready: boolean; sessionId: string; inAt: string | null; outAt: string | null; canLeave: boolean; freeFrom: string; reasonNeeded: boolean; reasons: string[]; /** Left by mistake: until then it can be undone (POST .../leave/undo). */ undoUntil?: string | null };
/** POST /clinic/sessions/:id/leave: leave without a code. `reason` is needed before `freeFrom` (details.reason "reason_needed" when it is missing). */
export type ClinicLeaveSessionBody = { attemptId: string; reason?: string; tappedAt?: string };
export type ClinicLeaveSessionResult = { sessionId: string; title: string; at: string; already: boolean; early: boolean; reason: string | null; minutes: number | null; message: string; undoUntil?: string | null };
/** POST /clinic/sessions/:id/leave/undo, for 5 minutes after the press. The student is in again since their check-in. */
export type ClinicLeaveUndoResult = { sessionId: string; inAt: string; outAt: string | null; message: string };
/** How a student left, for the admin. */
export type ClinicLeaving = { at: string; arrivedAt: string; early: boolean; reason: string | null; decision: ClinicLeavingDecision | null };
/** POST /clinic/admin/sessions/:id/leaving. "absent": the class counts as missed; any other decision gives the times back. */
export type ClinicLeavingDecisionBody = { userId: string; decision: ClinicLeavingDecision; note?: string };
export type ClinicLeavingDecisionResult = { leaving: ClinicLeaving; message: string };
/** Extra on GET /clinic/admin/sessions/:id/attendance: each row's OPD day (OPD) or leaving (class). `papersFirst`: OPD present needs accepted papers or 0 cases. */
export type ClinicLiveDayFields = { dayReady: boolean; papersFirst: boolean; /** An admin cannot mark "has reached" yet: its database step is missing. */ reachedOff?: true; people: Record<string, { assignmentId?: string; day?: ClinicAdminDayTaps; leaving?: ClinicLeaving }>; /** OPD of today, past or cancelled: who was planned and is not on it any more. `to`: the new day. */ gone?: { userId: string; name: string | null; to: { date: string; batch: ClinicBatch | null } | null }[] };
/** GET ?cohort= and PUT /clinic/admin/opd/papers-first. Off until turned on. `ready` false: not switched on yet. */
export type ClinicPapersFirst = { cohortId: string; ready: boolean; on: boolean };

/* ------------------------------------------------- at once, sessions, messages, settings (27 Dec 2026) */

/** GET /live (website: /api/live). `n` is only compared: when it moved, fetch what the screen shows. `every`: seconds until the next question. */
export type LiveNumber = { v: 1; ready: boolean; n: string; every: number; closed: boolean };

/** What a session is called. Absent: not chosen (`kind` stays for older apps). */
export type ClinicSort = "discussion" | "class" | "role_play";
/** On the answers of POST /clinic/admin/sessions/:id/tracking and GET .../attendance. `undoUntil`: until then nobody was told, so Start can be taken back. `notIn`: not in yet, and after End who did not come. */
export type ClinicSessionSteps = { on: boolean; undoUntil: string | null; told: number; reminded: number; asked: number; notIn: { userId: string; name: string | null }[] };
/** GET /clinic/sessions/:id/online, and the answer of its POST. `joinedAt`: opened the link, never attendance. `open`: the code is taken now. */
export type ClinicOnlineInfo = { v: 1; ready: boolean; sessionId: string; title: string; link: string | null; joinedAt: string | null; inAt: string | null; outAt: string | null; open: boolean };
/** POST /clinic/sessions/:id/online. Join without a code only keeps when the link was opened. Leave needs the code here; without one use .../leave. */
export type ClinicOnlineBody = { action: "join" | "leave"; attemptId: string; code?: string; token?: string };

/** GET /admin/messages/scheduled. DELETE /admin/messages/scheduled/:id takes one back. */
export type AdminScheduledMessage = { id: string; title: string; text: string; to: string; at: string; alsoEmail: boolean; askRead: boolean; error: string | null };
export type AdminScheduledMessages = { v: 1; ready: boolean; items: AdminScheduledMessage[] };
/** GET /admin/messages/:batchId: who opened it, not opened first. `quiet`: two days old and someone has not opened it. */
export type AdminSentPerson = { userId: string; name: string | null; openedAt: string | null; readAt: string | null; email: "sent" | "arrived" | "opened" | "came_back" | "failed" | "waiting" | null };
export type AdminSentMessage = { v: 1; batchId: string; title: string; text: string; sentAt: string; askRead: boolean; total: number; opened: number; read: number; quiet: boolean; people: AdminSentPerson[] };
/** POST /admin/doubts/reply-many. */
export type AdminReplyManyResult = { sent: string[]; failed: { id: string; message: string }[] };
/** One ready part of a designed email. {{name}} and {{first_name}} are filled for each person. */
export type EmailPart = { kind: "heading"; text: string } | { kind: "text"; text: string } | { kind: "picture"; url: string; alt?: string } | { kind: "button"; label: string; url: string };
/** POST /admin/emails/designed: check, test and send. */
export type DesignedCheck = { html: string; problems: string[]; people: number; leftToday: number };
export type DesignedTest = { sent: boolean; message: string };
export type DesignedSent = { sent: number; waiting: number; failed: number; alreadySent: number };
/** GET /admin/lessons/:id/delete and /admin/courses/:id/delete. POST { confirm: the title, handIns: the number shown }. */
export type AdminDeleteWarning = { title: string; watched: number; handIns: number; tasks: number; lectures: number; allowed: boolean; instead: "hide" | "draft"; lines: string[] };
/** POST /admin/admins. */
export type AdminAddBody = { email: string; role: "admin" | "view_admin"; studentToo?: boolean };
export type AdminAddResult = { added: boolean; setupUrl?: string };

/** What students read while the app is closed for repairs. */
export type AppClosed = { message: string; backAt: string | null };
/** GET and PUT /admin/closed. */
export type AdminClosed = { v: 1; closed: boolean; message: string; backAt: string | null; since: string | null; students: number; usingNow: number; warnings: string[] };
export type AdminClosedBody = { closed: false } | { closed: true; message: string; backAt?: string | null; anyway?: boolean };
/** GET /admin/changes?before=: what admins changed, newest first. */
export type AdminChange = { id: string; at: string; who: string; me: boolean; line: string };
export type AdminChanges = { v: 1; items: AdminChange[]; next: string | null };
/** GET and PUT /admin/app-switches. All off at first. */
export type AppSwitchKey = "session_notices" | "attendance_sessions_only" | "points_v2";
export type AppSwitches = { v: 1; switches: { key: AppSwitchKey; on: boolean; name: string; ready: boolean }[] };
/** GET /admin/compare?what=points|attendance&cohort=: old and new side by side. `value` of attendance is percent, null when nothing counted. */
export type AdminCompareSide = { value: number | null; place: number | null; below?: boolean };
export type AdminCompare = { v: 1; what: "points" | "attendance"; week: string | null; needed: number | null; exact: boolean; note: string | null; rows: { userId: string; name: string | null; before: AdminCompareSide; after: AdminCompareSide }[] };
