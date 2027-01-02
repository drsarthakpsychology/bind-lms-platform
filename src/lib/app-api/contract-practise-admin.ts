/**
 * VIBHA app API contract, part two: Practise, Library and Admin.
 *
 * The same rules as contract.ts (plain file, types only, the app copies it
 * next to contract.ts as is). It imports only from "./contract". The route
 * table, which routes are built, and the changes from the app's mock shapes
 * are in docs/app/API_CONTRACT_PRACTISE_ADMIN.md. Where a type here has the
 * same name as one in contract.ts, this file is the one that is current.
 */
import type { AppTarget, Inline, Page, Scope } from "./contract";
import type { CameFrom, LostReason, Step } from "./contract-crm";

// ===========================================================================
// Library
// ===========================================================================

/** GET /library/medicines?q=&group= : one row per medicine. */
export type MedicineRow = {
  id: string;
  name: string;
  /** Drug class ("SSRI"). */
  cls: string;
  /** The same as `cls` (the app's mock name). */
  className: string;
  group: string;
  brands: string[];
  uses: string[];
  /** What it is for, in one line: shown under the name in the list. */
  line: string;
  /** The usual dose. Older app builds show it in the list. */
  dose: string;
  /** The same as `dose` (the app's mock name). */
  keyDose: string;
};
export type MedicineList = {
  v: 1;
  /** The groups to filter by, in the website's order. */
  groups: string[];
  /** The same as `groups` (the app's mock name). */
  classes: string[];
  /** Every medicine, or the matches when `q` or `group` is set (the website's searchMeds rule). */
  rows: MedicineRow[];
  /** The family pages. */
  families?: { id: string; name: string; line: string; group: string }[];
};

/** A medicine page section id, in page order. */
export type MedSectionId = "uses" | "warnings" | "notice" | "timeline" | "tell" | "different" | "monitoring" | "interactions" | "groups" | "stopping" | "how-it-works" | "doses";

export type MedDose = {
  amount: string;
  label: string;
  use: string;
  student: string;
  clinician: string;
  watch?: string[];
};

/** One "How it works" picture, drawn natively. The same plan the website draws (src/lib/meds/diagrams.ts). */
export type MedDiagram =
  | { kind: "note"; text: string }
  | { kind: "target"; medName: string; target: string; action: string; effect: string }
  | { kind: "receptor"; medName: string; receptor: string; pick: "Full agonist" | "Partial agonist" | "Antagonist" | "Inverse agonist"; note: string }
  | { kind: "messenger"; messenger: string; receptor: string; note: string }
  | { kind: "journey"; medName: string; target: string; routes: ("oral" | "iv" | "nasal" | "depot" | "sublingual")[]; notes: Record<string, string> | null; line?: string }
  | { kind: "synapse"; medName: string; action: "reuptake" | "gaba" | "calcium" | "enzyme" | "nmda" | "glutamate"; transmitter: string; title: string; caption: string | null; also?: string }
  | { kind: "halfLife"; title: string; hl: string; meaning: string; h?: number; every?: number }
  | { kind: "dose"; title: string; shape: "window" | "targets" | "ceiling"; caption: string | null }
  | { kind: "pathways"; medName: string; caption: string | null; atypical: boolean; partial?: boolean; focus: "nigrostriatal" | null }
  | { kind: "compare"; title: string; a: { label: string; points: string[]; summary: string }; b: { label: string; points: string[]; summary: string } }
  | { kind: "neuron"; medName: string; title: string; caption: string | null }
  | { kind: "nervous"; medName: string; title: string; caption: string | null }
  | { kind: "brainmap"; title: string; focus: string[]; notes: Record<string, string>; caption: string | null }
  | { kind: "hypnogram"; title: string; caption: string | null }
  | { kind: "figure"; id: string; title: string | null };

/** Every section: its lines as plain text (`points`, enough for an older app build), and whether it is always open or folded with one line (`brief`) showing. */
type MedSectionBase = { title: string; points: string[]; open: boolean; brief: string };
/** Danger signs sorted by how fast to act. */
export type MedDangerPart = { key: "now" | "sameDay" | "slow"; title: string; points: string[] };
export type MedTimeStep = { when: string; what: string };
export type MedSection =
  | (MedSectionBase & { id: "uses"; uses: string[]; standout: string[] })
  /** The one coloured band on the page. */
  | (MedSectionBase & { id: "warnings"; tone: "alert"; parts: MedDangerPart[] })
  | (MedSectionBase & { id: "notice" | "tell" | "different" | "interactions" | "stopping" })
  | (MedSectionBase & { id: "timeline"; steps: MedTimeStep[] })
  | (MedSectionBase & { id: "monitoring"; diagrams: MedDiagram[] })
  | (MedSectionBase & { id: "groups"; facts: { label: string; text: string }[] })
  /** One sentence and one picture. `targets` is empty (kept for older builds). */
  | (MedSectionBase & { id: "how-it-works"; plain: string | null; clinician: string; targets: { target: string; action: string; effect: string }[]; diagrams: MedDiagram[] })
  /** Always last: for reading a prescription. `take` is empty (kept for older builds). */
  | (MedSectionBase & { id: "doses"; doses: MedDose[]; defaultDose: number; take: string[]; forms: string; brands: string[]; note: string });

/** GET /library/medicines/:medId : everything the website's medicine page shows, in the same order (src/lib/meds/page.ts). */
export type MedicinePage = MedicineRow & {
  v: 1;
  /** Two short summaries, for older app builds. */
  summary: { student: string; clinician: string };
  sections: MedSection[];
  /** The family page it belongs to. */
  family?: { id: string; name: string } | null;
  /** "Compare with" (other medicine pages). */
  related: { id: string; name: string; cls: string }[];
  /** "Learn it in Study". */
  study: { moduleId: string; title: string; target: AppTarget } | null;
  /** The website's own objects, as the first version of this route sent them (types in src/lib/meds). */
  med: Record<string, unknown> & { id: string; name: string; cls: string; group: string };
  mechanism: Record<string, unknown> | null;
  visuals: Record<string, unknown>[] | null;
  halfLife: { hl: string; meaning: string } | null;
};

/** GET /library/medicines/classes/:classId : one family of medicines (src/lib/meds/classes.ts). */
export type MedicineClassPage = {
  v: 1;
  id: string;
  name: string;
  line: string;
  group: string;
  danger: MedDangerPart[];
  notice: string[];
  /** The comparison table; each row opens that medicine. */
  rows: { id: string; name: string; best: string; problem: string; check: string }[];
  how: string;
  diagrams: MedDiagram[];
  time: MedTimeStep[];
  stopping: string[];
  folds: { id: "pregnancy" | "tests" | "myths"; title: string; brief: string; points: string[]; facts: { label: string; text: string }[] }[];
};

/** GET /library/reference : the full psychopharmacology reference (every medicine in the knowledge base), grouped by receptor too. */
export type ReferenceHome = {
  v: 1;
  drugs: { slug: string; name: string }[];
  byMechanism: { tag: string; drugs: { slug: string; name: string; qualifier: string | null }[] }[];
  notice: string;
};

/** GET /library/reference/search?q= */
export type ReferenceSearch = { items: { slug: string; name: string; cls: string | null; line: string | null; verified: boolean }[] };

/** A block of the reviewed medicine document (the website's MedBlock, sources and review fields left out). */
export type ReferenceBlock = { id: string; type: string; value: string; data: Record<string, unknown> | null };

/**
 * GET /library/reference/:slug : one medicine of the reference. `document`
 * is the reviewed document when one is published (the website shows it
 * instead of the curated view); otherwise draw `detail` and its dose bands.
 */
export type ReferenceDrug = {
  v: 1;
  slug: string;
  name: string;
  cls: string | null;
  verified: boolean;
  document: { sections: { id: string; title: string; blocks: ReferenceBlock[] }[] } | null;
  /** The curated view (the website's DrugDetail without its source fields). */
  detail: Record<string, unknown>;
  notice: string;
};

/** GET /library/reference/compare?drugs=a,b,c : 2 to 5 medicines, one field at a time. */
export type ReferenceCompare = {
  v: 1;
  fields: { key: string; label: string }[];
  drugs: { slug: string; name: string; values: Record<string, string | null> }[];
  notice: string;
};

// ===========================================================================
// Practise
// ===========================================================================

/** A row of the Practise tab. `play` says how the app opens it. */
export type PractiseRow = {
  id: string;
  title: string;
  meta: string | null;
  kind: "case" | "game" | "prep" | "board";
  target: AppTarget;
  /** "In progress", "Done today", "Due", or null. */
  trailing: string | null;
  /** Shown, but "coming soon" (flag is live, not unlocked). */
  locked: boolean;
  /**
   * "native": the app has the data (GET /practise/tools/:id, moves through /play).
   * "web": needs something the app does not have yet (voice, AI patient, live peers); open on the website.
   */
  play: "native" | "web";
};

/** One of the five games, Revise today or Exam practice. `state`: "Done today", "Half way", "12 due", or null. */
export type PractisePlace = { id: string; title: string; line: string; state: string | null; target: AppTarget; /** What its "Change topic" sheet offers; the first is the mix. */ topics?: PlaceTopic[]; /** Other ways to play it, under the topics. */ more?: { title: string; choices: (PlaceTopic & { target: AppTarget })[] } };
export type PlaceTopic = { id: string; label: string; line: string };

/** GET /practise */
export type PractiseHubData = {
  v: 1;
  /** What Practise shows now, in order (absent from an older server). The rows below are for older apps. */
  places?: PractisePlace[];
  /** Practical exam tools, only those switched on. */
  practical?: Pick<PractisePlace, "id" | "title" | "line" | "target">[];
  /** Practice tools on real cases (Daily case, MSE, Formulation, Clinic detective...). */
  cases: PractiseRow[];
  games: PractiseRow[];
  /** Exam Prep and its parts. */
  prep: PractiseRow[];
  boards: PractiseRow[];
  /** "120+ new cases", or null when it would be a small number. */
  newCases: { practice: string | null; games: string | null };
  /** The last practice tool used. */
  resume: { title: string; target: AppTarget } | null;
};

/** Done, New, This week, half-way: one case of a case library (src/lib/cases/fresh.ts). */
export type CaseMark = "started" | "week" | "new" | "done";
/**
 * The case order and marks for one library, best next first (the website's
 * arrangeCases), with the saved half-way steps. Save a step with
 * POST /play/cases/mark { args: [tool, item, state] }.
 */
export type CaseLibrary = {
  items: { id: string; mark: CaseMark }[];
  /** Every case is done: the order is the replay order. */
  recycled: boolean;
  /** How many have never been done. */
  fresh: number;
  /** The student's saved half-way state per case (the website's progress rows). */
  progress: { item: string; state: unknown; at: number }[];
  /** Shown once every case is done. */
  recycleLine: string | null;
};

/** The tool ids GET /practise/tools/:tool knows. */
export type PractiseToolId =
  | "blitz" | "sort" | "rx" | "mse-lab" | "ward" | "escape" | "duel" | "comorbid"
  | "daily" | "detective" | "two-minute" | "wwyd" | "terms" | "judgment" | "ethics" | "out-of-depth"
  | "landmark" | "osce" | "mse" | "formulation" | "weak-spots";

/**
 * GET /practise/tools/:tool : the first screen of one game or practice tool,
 * the same plain data the website page gives its game (see the table in the
 * contract page for each tool's `data`). `moves` lists the POST /play kinds
 * the tool uses; `records` the POST /practise/records kinds.
 */
export type PractiseTool = {
  v: 1;
  tool: PractiseToolId;
  title: string;
  /** The how-to lines, shown once and closed when play starts. */
  howTo: string[];
  data: Record<string, unknown>;
  cases: CaseLibrary | null;
  moves: string[];
  records: PractiseRecordKind[];
};

/**
 * POST /practise/records/:kind : saves a finished practice attempt through the
 * website's own route for it. The body is the same JSON the website sends;
 * the answer is the website route's JSON. Scores in these records are the
 * student's own self-check (OSCE checklist, MSE and formulation compare), as
 * on the website; they never pay XP. Judgment calls are scored on the server.
 */
export type PractiseRecordKind = "judgment" | "osce" | "mse" | "formulation" | "clinic" | "quiz" | "competency";
export type PractiseRecordResult = Record<string, unknown>;

/** GET /leaderboards/:board (league, quiz, overall) and GET /leaderboards/games/:game */
export type LeaderboardRow = { rank: number; name: string; points: number; me: boolean; title: string | null; extra: Record<string, unknown> | null };
/**
 * GET /leaderboards/shop : the XP shop (the website's /leaderboard/shop).
 * Buying is POST /play/league/buy { item } and wearing POST /play/league/wear
 * { kind, id }; spending never lowers the level or this week's league points.
 */
export type XpShop = {
  v: 1;
  /** False until the shop's database step is in: show the items, buying off. */
  ready: boolean;
  balance: number;
  streak: { count: number; alive: boolean };
  /** Whether a streak repair works this week, in words. */
  repair: { ok: boolean; text: string };
  /** Things to buy: streak_repair, hints_3, bonus_case. `ready: false` shows "Coming soon". */
  items: { id: string; label: string; cost: number; text: string; ready: boolean }[];
  /** Name frames and titles. */
  looks: { id: string; label: string; kind: "frame" | "title"; cost: number; owned: boolean; worn: boolean }[];
  note: string;
};

export type Leaderboard = {
  v: 1;
  board: string;
  label: string;
  /** "This week", "All time". */
  period: string;
  explainer: string;
  /** "Cohort Two only. First name and initial." */
  scope: string | null;
  rows: LeaderboardRow[];
  me: { rank: number | null; total: number };
  /** The website's own answer for this board (league tiers, zones, the shop and so on). */
  raw: Record<string, unknown>;
  /** Only for admins: the board is every student, one page of it. `title` on each row is the cohort names. */
  admin?: LeaderboardAdmin;
};

/** One line of the leaderboard. `rank` is null in the lower half: no place is shown there. */
export type PointsRow = { rank: number | null; name: string; points: number; me: boolean; note?: string; gap?: boolean; look?: string };

/**
 * GET /leaderboards/points : the one leaderboard (this week, most improved,
 * OPD teams), my two numbers and my days in a row, for the student's own
 * current batch. PUT /leaderboards/points { hideName } answers the same.
 * Never a count of students, never a last place.
 */
export type PointsBoard = {
  v: 1;
  /** "New week in 3 days". */
  weekLine: string;
  /** "Cohort 2". Null: no running batch, so only my own numbers show. */
  batch: string | null;
  me: {
    week: number;
    weekMax: number;
    allTime: number;
    /** The points table with my numbers this week, for the "How points work" sheet. */
    parts: { key: string; title: string; line: string; points: number; max: number }[];
    /** How others see me, and whether I can change it yet. */
    hidden: boolean;
    canHide: boolean;
  };
  notes: string[];
  streak: { days: number; todayDone: boolean; restLeft: boolean; week: { day: string; state: "done" | "rest" | "missed" | "today" | "later" }[] };
  /** `line`: one sentence for me under the list. `empty`: what to say when there are no rows. */
  boards: { id: "week" | "improved" | "teams"; name: string; about: string; rows: PointsRow[]; line: string | null; empty: string }[];
  /** Last week's winners, by board. */
  winners: { id: "week" | "improved" | "teams"; label: string; names: string[] }[];
};

/** The admin board's page and its query (send back as ?q=&cohort=&sort=&dir=&page=). */
export type LeaderboardAdmin = {
  page: number;
  pages: number;
  size: number;
  /** Students in the chosen cohort (or all). */
  total: number;
  /** Students left after the search. */
  matched: number;
  q: string;
  cohort: string | null;
  sort: "rank" | "name" | "cohort";
  dir: "asc" | "desc";
  cohorts: { id: string; name: string }[];
};

// ---------------------------------------------------------------- Exam Prep

export type PrepStats = { total: number; answered: number; right: number };

/** GET /prep */
export type PrepHome = {
  v: 1;
  /** Staff preview: answers are not saved. */
  preview: boolean;
  resume: { subject: string; topic: string; subjectTitle: string; topicTitle: string; set: number; sets: number; index: number; target: AppTarget } | null;
  subjects: PrepSubject[];
  saved: number;
  wrong: number;
  canSave: boolean;
  more: PractiseRow[];
};
export type PrepSubject = {
  id: string;
  title: string;
  optional: boolean;
  /** The app's mock fields. */
  questions: number;
  done: number;
  /** Per cent right of those answered, or null. */
  best: number | null;
  stats: PrepStats;
};

/** GET /prep/subjects/:subject */
export type PrepSubjectDetail = { v: 1; id: string; title: string; stats: PrepStats; topics: { id: string; title: string; stats: PrepStats }[]; long: number };

/** A question as the app shows it before answering: no answer, no explanation. */
export type PrepQuestion = { id: string; [k: string]: unknown };

/**
 * GET /prep/subjects/:subject/topics/:topic?set=N (N from 1), GET /prep/smart,
 * GET /prep/lists/:list (saved, wrong). Answer each question with
 * POST /play/prep/check { args: [{ id, choice, ms }] }: the server grades it
 * and answers the right option and the explanation.
 */
export type PrepSet = {
  v: 1;
  id: string;
  title: string;
  /** For a topic: every set of the topic, the current one, and where to start inside it. */
  sets: { n: number; stats: PrepStats }[];
  set: number;
  start: number;
  questions: PrepQuestion[];
  /** Earlier answers in this set: question id to right (true) or wrong. */
  prior: Record<string, boolean>;
  saved: string[];
  canSave: boolean;
  preview: boolean;
  next: { label: string; target: AppTarget } | null;
  /** For a list: the page and how many pages. */
  page?: { page: number; pages: number; total: number };
};

/** GET /prep/mock : timed papers. Start with POST /play/prep/mockStart, hand in with POST /play/prep/mockSubmit. */
export type PrepMocks = { v: 1; specs: { id: string; title: string; minutes: number; questions: number; [k: string]: unknown }[]; history: Record<string, unknown>[] };

/** GET /prep/mock/result/:id : one of the student's own saved mocks. `result` is the website's MockResultView (score, sections, subjects, every question with its answer and why), null when it was never handed in. */
export type PrepMockResult = { v: 1; id: string; specId: string; title: string; result: Record<string, unknown> | null };

/** GET /prep/long, /prep/long/:subject, /prep/long/:subject/:topic, /prep/long/:subject/:topic/:id : long answers (written answers, read and compared). */
/** GET /prep/interview: a five-question panel (the website's pickPanel). The rubric and model answer come only after answering (POST /play/prep/interviewReveal). */
export type PrepInterview = { v: 1; questions: { id: string; category: string; question: string; followUp: string | null }[];
  /** The interview not finished yet, on any device, and the ids of the last finished ones. Older servers send neither. */
  resume?: { sessionId: string; at: number; questions: { id: string; category: string; question: string; followUp: string | null }[]; items: { id: string; answer: string; covered: string[]; flags: string[]; feedback: string | null; pct: number; open?: boolean }[]; topped?: boolean } | null;
  ended?: string[];
  saving: boolean };
export type PrepLong = { v: 1; level: "home" | "subject" | "topic" | "question"; data: Record<string, unknown> };

// ===========================================================================
// Admin
// ===========================================================================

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
  v: 1;
  /** The sign-in email. It changes through /sign-in, not here. */
  email: string;
  /** Missing on an older server: then neither can be changed from the app. */
  rollNumber?: string | null;
  values: AdminDetailsValues;
  /** Sent back with a save: 409 when somebody saved in between. */
  rev?: string;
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
  to: "everyone" | "cohort" | "course" | "student" | "students";
  /** The cohort, course or student id. */
  toId?: string;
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
export type PersonalEmailReport = { sent: string[]; queued: string[]; failed: { name: string; reason: string }[]; noEmail: string[]; duplicates: number; remainingToday: number; queueFailed: boolean; /** Not sent on purpose (already sent, already waiting, being sent): not failures. */ skipped?: { name: string; reason: string }[] };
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

/** Inline is the study text format (bold, italic, term). Re-exported for the Practise data that uses it. */
export type { Inline };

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
  /** The first time they asked, ISO; null when they never did. Absent on older servers. (firstSeenAt follows the latest time.) */
  firstEnquiredAt?: string | null;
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
export type AdminPersonDetail = AdminPerson & { v: 1; facts: { label: string; value: string }[]; timeline: AdminPersonEvent[]; paymentReady: boolean; crmReady?: boolean; canWrite: boolean };

/** POST /admin/certificates/attendance { userIds }: attendance in percent (null: none yet) and what each student's batch needs (`min`, set by the admin, 80 by default). It only warns. */
export type CertAttendance = { min: Record<string, number>; percent: Record<string, number | null>; /** Cases saved, any category, against the number asked (null: none asked). */ cases?: Record<string, { done: number; needed: number } | null> };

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

/** GET and POST /admin/doubts/:id/notes: what the admins wrote for themselves on a private concern. No student answer ever holds it. `ready` false: no box. */
export type ConcernNotes = { v: 1; ready: boolean; canWrite: boolean; notes: { id: string; body: string; author: string; createdAt: string }[] };
