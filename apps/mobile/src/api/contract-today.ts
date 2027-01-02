/**
 * VIBHA app API contract, part three: Kavya's Today.
 *
 * The same rules as contract.ts (plain file, types only, the app copies it next to contract.ts as
 * is). It imports only from "./contract" and "./contract-day". Example answers and what the phone must do:
 * docs/plans-next/api-today.md.
 */
import type { CallTopic, CertStanding, ClinicBatch, ClinicLeavingDecision, ClinicPaperCheck, ClinicPlaceWarning, ClinicRequestSource, ClinicTracking, CourseRequestDecision } from "./contract";
import type { CancelledPerson, SeatSuggestion } from "./contract-day";

/** Every kind of card, in the order of the plan. */
export type TodayKind =
  | "sessionStart" // its time has come and nobody pressed Start
  | "concern" // private: no name and no words before it is opened
  | "leave" // class or OPD, also days off OPD and leaving early (asked before)
  | "dayChange"
  | "online"
  | "call" // within 30 minutes
  | "callAfter" // over: how did it go?
  | "freeSeat"
  | "paper"
  | "opdDay" // over, and students without papers or a mark
  | "cancelledOpd" // cancelled, and its students have no new day
  | "needsDay"
  | "doubtReport"
  | "leftEarly"
  | "letter" // letter, printed certificate or data copy
  | "task"
  | "written"
  | "emails" // one card for all
  | "deletion";

export type TodayPerson = { userId: string; name: string | null; roll: string | null };
export type TodayBatch = { id: string; name: string; /** Ended, and here only because papers still wait. Accepting may need the batch reopened: the answer says so. */ ended?: true };
export type TodayDay = { date: string; batch: ClinicBatch };
export type TodayAsk = "note" | "day" | "ticks" | "name" | "email" | "text" | "days" | "person" | "picks";

/**
 * One button. Send `body` with what `asks` names filled in: note (`note` or, for a call, `text`),
 * day (`day` or `date` and `batch`), ticks and `comment`, `confirmName`, `email`, days (a number),
 * person (`userId`), picks (the card's own picks may be changed: `picks`).
 * `undo`: "hold" the answer carries `undo` and the student hears nothing for 10 seconds;
 * "silent" sending `undoBody` to the same address takes it back and nobody is told; "none" there is no way back.
 */
export type TodayAction = {
  key: "start" | "read" | "approve" | "decline" | "together" | "callDone" | "callMissed" | "callNote" | "callCancel" | "accept" | "sendBack" | "askAgain" | "give" | "otherDay" | "hide" | "leaveIt" | "redo" | "refuse" | "mark" | "sendAgain" | "correct" | "clear" | "delete" | "keep" | "remind" | "moreDays" | "absent" | "noPatient" | "leaveEmpty" | "fine" | "confirm";
  main?: true;
  method: "GET" | "POST" | "PATCH";
  /** After /api/app/v1. */
  path: string;
  body?: Record<string, unknown>;
  asks?: TodayAsk[];
  undo: "hold" | "silent" | "none";
  undoBody?: Record<string, unknown>;
};

export type TodayLaterChoice = "hour" | "evening" | "tomorrow";

type Base<K extends TodayKind, D> = {
  /** The same as long as the thing waits: "paper:<id>". */
  key: string;
  kind: K;
  /** The place in the plan's order (1 first), after a long wait has lifted it. */
  place: number;
  /** Null for a private concern, the emails card and a session. */
  who: TodayPerson | null;
  batch: TodayBatch | null;
  /** Waiting since. Null when nothing says when it began. */
  since: string | null;
  /** Must be answered by. Null: no date of its own. */
  by: string | null;
  /** He put it off and its time has come: "You asked for this now". */
  back?: true;
  /** In `later` only: when it comes back. */
  until?: string;
  /** What Later may offer now. A choice after `by` is left out. */
  later: { choice: TodayLaterChoice; at: string }[];
  /** Files to open once before the main yes. */
  readFirst: { path: string; name: string | null; caseNo: number | null }[];
  /** The main yes may be a swipe. */
  swipe: boolean;
  /** Empty for an admin who only looks. */
  actions: TodayAction[];
  about: D;
};

export type TodayCall = { callId: string; startsAt: string; minutes: number; topic: CallTopic; reason: string; phone: string; note: string | null };

export type TodayCard =
  | Base<"sessionStart", { sessionId: string; title: string; start: string; end: string; place: string | null; expected: number }>
  | Base<"concern", { doubtId: string; again: boolean }>
  | Base<"leave", { source: "leave" | "range"; what: string; reason: string | null; date: string | null; early: boolean; opd: boolean; /** Null: it uses none, or it could not be read. */ leaves: { uses: number; used: number; allowance: number; over: boolean } | null; /** Travel partners who come on the same day and would come alone. Null: could not be read. */ partners: string[] | null }>
  | Base<"dayChange", { what: string; reason: string | null; from: TodayDay | null; toBatch: ClinicBatch | null; /** Free days, best first. Null: could not be read, or no date was named. */ free: (TodayDay & { seats: number })[] | null; partners: { names: string; note: string | null } | null }>
  | Base<"online", { what: string; reason: string | null; date: string | null; start: string | null }>
  | Base<"call", TodayCall>
  | Base<"callAfter", TodayCall>
  | Base<"freeSeat", { day: TodayDay; seats: number; free: number; coming: TodayPerson[]; /** Best first. He chooses. */ suggest: SeatSuggestion[] }>
  | Base<"paper", { source: "visit" | "offline"; date: string; batch: ClinicBatch | null; sessionId: string | null; sentAt: string | null; /** The number to send back with Accept. */ cases: number; progress: { done: number; total: number } | null; check: ClinicPaperCheck | null; /** What they told us, never attendance. Null: nothing. */ reached: { reachedAt: string | null; leftAt: string | null } | null; /** Went and saw no patient: 0 cases and nothing to read. */ noCase?: { note: string | null } }>
  | Base<"opdDay", { sessionId: string; day: TodayDay; /** `actions` here are for this one student. */ people: (TodayPerson & { assignmentId: string | null; reachedAt: string | null; leftAt: string | null; /** Said in the evening that they were not there. */ notThere: boolean; remindedAt: string | null; actions: TodayAction[] })[] }>
  | Base<"cancelledOpd", { sessionId: string; title: string; day: TodayDay; /** Why no day can be given here. */ blocked: string | null; people: CancelledPerson[] }>
  | Base<"needsDay", { dates: string[]; /** Null: could not be read. */ free: (TodayDay & { seats: number })[] | null }>
  | Base<"doubtReport", { reportId: string; doubtId: string | null; reason: string; about: "content" | "person"; isAnswer: boolean; title: string | null; text: string }>
  | Base<"leftEarly", { sessionId: string; title: string; end: string; inAt: string | null; leftAt: string; reason: string | null; /** Absent works once the session is over. */ over: boolean }>
  | Base<"letter", { requestId: string; type: "letter" | "certificate" | "data"; purpose: string | null; addressedTo: string | null; neededBy: string | null; words: string | null; delivery: "post" | "collect" | null; standing: CertStanding | null }>
  | Base<"task", { submissionId: string; task: string; lecture: string; course: string; lessonId: string | null; late: boolean; text: string | null; note: string | null; link: string | null; audio: string | null; files: { path: string; name: string; format: string | null }[]; redoCount: number; /** How many wait for the same lecture, this one too. */ sameLecture: number }>
  | Base<"written", { answerId: string; question: string; points: string[]; marks: number[]; answer: string; ownTicks: number[]; /** Open the answer (`read`) to see them. */ photos: number; sentAt: string }>
  | Base<"emails", { count: number; items: { id: string; to: string; name: string | null; userId: string | null; subject: string; why: string; canSendAgain: boolean }[] }>
  | Base<"deletion", { requestId: string; reason: string | null; certificates: number; confirmWord: string }>;

/** The card on top of Today: running, next, or over today. */
export type TodayLive = {
  id: string;
  type: "opd" | "session";
  state: "now" | "next" | "over";
  title: string;
  date: string;
  start: string;
  end: string;
  place: string | null;
  onlineLink: string | null;
  opdBatch: ClinicBatch | null;
  batches: TodayBatch[];
  /** OPD: nothing to start, attendance comes with the papers. */
  tracking: ClinicTracking | null;
  counts: { expected: number; in: number; out: number; late: number; onLeave: number; missing: number };
  /** `state`: "in" is there now, "out" was there and left, "wait" not seen yet, "off" not theirs. */
  people: (TodayPerson & { state: "in" | "out" | "leave" | "wait" | "absent" | "off"; inAt: string | null; outAt: string | null; late: boolean; /** What they tapped on an OPD day. Never attendance. */ reachedAt: string | null; leftAt: string | null })[];
  /** Said today that they are late. */
  heldUp: (TodayPerson & { reachesAt: string; reason: string | null; note: string | null; at: string })[];
  /** OPD: cases sent and waiting, and students without papers or a mark. */
  papers: { waiting: number; left: number } | null;
};

export type TodayDone = { key: string; kind: TodayKind; who: TodayPerson | null; at: string; yes: boolean; /** Tells the student, unless `undo` is "silent". Null: it cannot be taken back here. */ takeBack: { path: string; body: Record<string, unknown>; tells: boolean } | null };

/** A part that could not be read. Never a zero: "Papers could not be read". */
export type TodayMissing = { part: TodayKind | "live" | "later" | "done" | "enquiries" | "batches"; batch: TodayBatch | null; /** It took too long (true) or failed (false). */ slow: boolean };

/** GET /admin/today?cohort= */
export type AdminTodayData = {
  v: 1;
  now: string;
  today: string;
  /** False: this admin only looks. */
  canWrite: boolean;
  /** Later works (its database step is in). */
  laterReady: boolean;
  /** Running batches the admin sees. */
  batches: TodayBatch[];
  /** The filter in use. */
  cohortId: string | null;
  /** Running batches left out because only MAX_BATCHES are read at once: ask for each with ?cohort=. */
  notRead: TodayBatch[];
  live: TodayLive[];
  /** In order. The first is the one waiting card on Today. */
  cards: TodayCard[];
  /** Waiting things past the most one answer carries. */
  cut: number;
  /** Put off, first to come back first. */
  later: TodayCard[];
  done: { count: number; items: TodayDone[] };
  counts: {
    /** Every waiting thing, those put off left out. */
    waiting: number;
    byKind: Partial<Record<TodayKind, number>>;
    /** With a last moment still to come today: "2 things need you before 5". Null: none. */
    dueToday: { count: number; first: string; last: string } | null;
    /** Put off until later today, and until tomorrow or after ("2 wait for tomorrow"). */
    laterToday: number;
    laterTomorrow: number;
    /** People to call today: new ones, and those whose day has come. Null: could not be read. */
    enquiries: number | null;
    /** Colleges to call today (absent on an older server). Null: could not be read. */
    colleges?: number | null;
  };
  missing: TodayMissing[];
  /** Kinds this admin may not see (papers without the permission). */
  closed: TodayKind[];
  /** Kinds the server cannot make yet. */
  notYet: TodayKind[];
  /** Waiting things of students whose batches have all ended, left out of `cards`. Calls, letters, deletion requests and unread papers are never left out. */
  endedHidden: Partial<Record<TodayKind, number>>;
};

/** POST /admin/today/later. `choice` null takes it back into the queue. "leave": a free seat stays empty and is not asked about again. */
export type TodayLaterBody = { key: string; choice: TodayLaterChoice | "leave" | null };
export type TodayLaterResult = { key: string; until: string | null };

/** POST /admin/today/decide: the same decisions as the pages of each kind, with ten seconds of Undo. */
export type TodayDecideBody =
  | { door: "request"; source: ClinicRequestSource; id: string; decision: "approve" | "decline" | "take_back"; note?: string; partners?: "together"; /** A day change: the free day he picked. */ day?: TodayDay }
  | { door: "paper"; paperId: string; decision: "accept" | "send_back" | "take_back" | "ask_again"; note?: string; /** The number on the card: refused when the student changed it. */ cases?: number }
  | { door: "course"; id: string; decision: CourseRequestDecision; note?: string }
  | { door: "place"; cohortId: string; roundId: string; userId: string; date: string; batch: ClinicBatch; ok?: ClinicPlaceWarning[] }
  /** A case done outside an OPD day. */
  | { door: "offline"; paperId: string; decision: "approve" | "changes" | "reject"; note?: string }
  | { door: "task"; id: string; decision: "accept" | "redo" | "reject"; note?: string; marks?: number | null }
  | { door: "written"; id: string; ticks: number[]; comment: string; sentAt?: string }
  /** The account stays. The student gets his reason, in the app and by email. */
  | { door: "keep"; requestId: string; note: string }
  | { door: "leaving"; sessionId: string; userId: string; decision: ClinicLeavingDecision; note?: string }
  | { door: "absent"; sessionId: string; userIds: string[]; note?: string }
  /** The same reminder as the nudge page: send your OPD cases. */
  | { door: "remind"; sessionId: string; userIds: string[] }
  | { door: "seat"; cohortId: string; date: string; batch: ClinicBatch; userId: string; /** The day they give up for it. */ instead?: string; /** Who comes with them on the same day. */ others?: string[]; /** The day each of them gives up. */ swaps?: Record<string, string> }
  | { door: "cancelled"; cohortId: string; sessionId: string; picks: { userId: string; date: string; batch: ClinicBatch }[] }
  | { door: "moreDays"; assignmentId: string; days: number };
export type TodayDecideResult = {
  key: string;
  message: string;
  /** Null: nobody can undo it here. The student was told at once (a take back, no exact way back, or before the database step). */
  undo: { id: string; seconds: number } | null;
  /** OPD days the student has now and did not have before. */
  newDays: TodayDay[];
  /** OPD days that are still owed: "No free day found. Give one now?" */
  stillOwed: string[];
};

/** POST /admin/today/undo. 409 `conflict` with details.told: the ten seconds are over. */
export type TodayUndoBody = { id: string };
export type TodayUndoResult = { key: string; message: string };

/** What he put off in Messages. `key`: doubt:<id>, email:<id>, team:<id>. `at`: the newest word he had seen; anything newer brings it back at once. */
export type TalkLater = { key: string; until: string; at: string };
/** GET /admin/messages/later. ready false: the database step is not in, the phone keeps it alone. */
export type TalkLaterList = { v: 1; ready: boolean; items: TalkLater[] };
/** POST /admin/messages/later. until null: it is back now. */
export type TalkLaterBody = { key: string; until: string | null; at: string };

/* ----------------------------------------- what was decided, and what a notice is about */

/** waiting: still open. yes and no: decided. gone: taken back by the student, replaced by something newer, or deleted. */
export type TodayRecordState = "waiting" | "yes" | "no" | "gone";
/**
 * One thing a student asked or sent, open or decided long ago. GET /admin/today/record?key= (one) or ?notice= (all
 * that a notice is about), and GET /admin/today/done (the last 30 days, newest first, decided by any admin).
 * `line` is one plain sentence without the time: "You accepted this." The time is `at`.
 */
export type TodayRecord = {
  /** The same key as the card on Today. A doubt or a concern: "doubt:<id>". */
  key: string;
  kind: TodayKind | "doubt";
  /** Null for a private concern, and when the record is deleted. */
  who: TodayPerson | null;
  /** "Riya Shah asked for OPD leave" */
  title: string;
  /** What it is about, in one line. */
  what: string | null;
  /** The student's own words. */
  words: string | null;
  askedAt: string | null;
  state: TodayRecordState;
  /** One or two words for the right side of a list: "Accepted". */
  word: string;
  line: string | null;
  at: string | null;
  /** What the admin wrote with the answer. */
  note: string | null;
  /** Papers that can still be read. */
  files: { path: string; name: string | null; caseNo: number | null }[];
  /** Only when it can really be taken back now: it then waits again. */
  change: TodayDone["takeBack"];
  /** The website page where it is answered. */
  web: string | null;
};
export type TodayRecords = { v: 1; records: TodayRecord[] };

/** On a row of the bell, for an admin: the things it is about and how they stand. Empty `items`: nothing of it is there any more. */
export type NoticeAbout = { /** Replaces a count that is old by now. */ title: string | null; sub: string | null; items: Pick<TodayRecord, "key" | "kind" | "state" | "word">[] };
