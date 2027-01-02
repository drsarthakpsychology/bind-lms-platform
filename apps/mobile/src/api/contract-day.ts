/**
 * VIBHA app API contract: reflections, OPD info, cancelled OPDs and free seats, travel partners,
 * missing papers, the question after a session, and ending a batch (26 Dec 2026).
 *
 * The same rules as contract.ts: plain file, types only. The app's copy is
 * apps/mobile/src/api/contract-day.ts, word for word (src/lib/clinic/server-day.test.ts compares them).
 * Example answers: docs/plans-next/api-server-day.md.
 */
import type { ClinicBatch } from "./contract";

/** A person in an admin answer. */
export type DayPerson = { userId: string; name: string | null; roll: string | null };
/** One OPD: a date and a time of day. */
export type DaySlot = { date: string; batch: ClinicBatch };

/* ------------------------------------------------------- settings */

/** GET ?cohort= and PUT /clinic/admin/opd/day-settings. Every switch starts off. `ready` false: the database step is not in. */
export type OpdDaySettings = {
  v: 1;
  ready: boolean;
  cohortId: string;
  /** Students are asked for reflections. */
  reflections: boolean;
  /** Days after the OPD day, 1 to 14. */
  reflectionDays: number;
  /** OPD days before this are "old cases": asked for too, never late. Null while it was never on. */
  reflectionsFrom: string | null;
  /** The certificate waits for missing reflections. */
  certificateWaits: boolean;
  /** Papers: the message on `papersMessageDay`, the card on `papersCardDay`, by themselves. */
  papersAuto: boolean;
  papersMessageDay: number;
  papersCardDay: number;
  /** The batch's own last date for papers; the two numbers above follow it until he sets them. */
  papersLastDay: number;
  papersFrom: string | null;
  /** Leave for one of a travel pair: the other is asked. Off: both move at once, as before. */
  askPartner: boolean;
  /** Students in one OPD session, 1 to 12. */
  seats: number;
};
/** Send only what changes. `papersMessageDay` and `papersCardDay` null: follow the last date again. */
export type OpdDaySettingsBody = { cohortId: string; reflections?: boolean; reflectionDays?: number; certificateWaits?: boolean; papersAuto?: boolean; papersMessageDay?: number | null; papersCardDay?: number | null; askPartner?: boolean; seats?: number };

/* ---------------------------------------------------- reflections */

export type ReflectionKey = "surprised" | "differently" | "hard";
export type ReflectionQuestion = { key: ReflectionKey; text: string };
export type ReflectionAnswers = Record<ReflectionKey, string>;
export type ReflectionWritten = { answers: ReflectionAnswers; at: string; changedAt: string | null; late: boolean };
/** todo: can be written, in time. late: still possible. old: from before reflections began, never late. */
export type ReflectionState = "todo" | "late" | "old" | "written";
export type ReflectionCase = {
  caseId: string;
  /** Null for a case that was not on an OPD day of the schedule. */
  assignmentId: string | null;
  date: string;
  batch: ClinicBatch | null;
  /** Case 1, 2 of that day. */
  caseNo: number | null;
  /** The case is accepted, so it counts. */
  accepted: boolean;
  state: ReflectionState;
  /** The last moment to be in time. Null for old cases. */
  dueAt: string | null;
  canEdit: boolean;
  written: ReflectionWritten | null;
};
/** Two numbers, never one. `accepted` is the number the planner and the certificate use. */
export type ReflectionCounts = { accepted: number; complete: number; missing: number };
/** GET /clinic/reflections?cohort=. `ready` false: not switched on, show nothing. Cases to write come first. */
export type MyReflections = { v: 1; ready: boolean; cohortId: string | null; days: number; questions: ReflectionQuestion[]; maxLength: number; counts: ReflectionCounts; cases: ReflectionCase[] };
/** PUT /clinic/reflections. `clientId`: one for each save, the same on every try. `writtenAt`: when it was sent on the phone. */
export type ReflectionBody = { caseId: string; answers: ReflectionAnswers; clientId: string; writtenAt?: string; falseAlarm?: true };
export type ReflectionSaved = { case: ReflectionCase; counts: ReflectionCounts };

export type AdminReflection = DayPerson & Omit<ReflectionCase, "canEdit"> & { /** The student sent it although it looked like a patient's detail. */ falseAlarm: boolean };
export type AdminReflectionPerson = DayPerson & ReflectionCounts & { late: number };
/** GET /clinic/admin/reflections?cohort=&user=&date=. Reading only. Without `user` or `date` the newest 100. */
export type AdminReflections = { v: 1; ready: boolean; on: boolean; cohortId: string | null; questions: ReflectionQuestion[]; people: AdminReflectionPerson[]; items: AdminReflection[]; more: boolean };

/* ------------------------------------------------------- OPD info */

export type OpdStep = { id: string; text: string; photo: { id: string; url: string } | null };
/** GET /clinic/opd/info?date=. Without a date: my next OPD. `bring` and `steps` empty: show nothing. Photo links work for an hour; cache by `photo.id`. */
export type MyOpdInfo = {
  v: 1;
  ready: boolean;
  slot: DaySlot | null;
  bring: string[];
  /** Lines of `bring` that are only for this day. */
  onlyThisDay: string[];
  steps: OpdStep[];
  /** `show`: open it now, once. After that it is only found by search. */
  first: { text: string; show: boolean } | null;
};
/** POST /clinic/opd/info/first-seen answers { seen: true }. */
export type FirstSeen = { seen: true };

/** GET /clinic/admin/opd/info. One text for every batch. */
export type AdminOpdInfo = { v: 1; ready: boolean; bring: string[]; first: string | null; steps: OpdStep[]; stepsOn: boolean; /** Students see the steps now. */ stepsShown: boolean; updatedAt: string | null; /** Days with their own list, from today. */ days: (DaySlot & { cohortId: string; bring: string[] })[] };
/** PUT /clinic/admin/opd/info. Send only what changes. `photoId` comes from the photos route. */
export type AdminOpdInfoBody = { bring?: string[]; first?: string | null; steps?: { id: string; text: string; photoId: string | null }[]; stepsOn?: boolean };
/** PUT /clinic/admin/opd/info/day. `bring` null: back to the one list. */
export type AdminOpdInfoDayBody = DaySlot & { cohortId: string; bring: string[] | null; /** Tell the students of that OPD (only said when something was added). */ tell?: boolean };
export type AdminOpdInfoDayResult = { bring: string[]; onlyThisDay: string[]; own: boolean; told: number };
/** POST /clinic/admin/opd/info/photos, then PUT the file to `url` with these headers, then use `photoId` in a step. */
export type StepPhotoBody = { contentType: "image/jpeg" | "image/png" | "image/webp"; bytes: number; noPatient: true };
export type StepPhotoUpload = { photoId: string; url: string; headers: Record<string, string>; expiresAt: string };

/* ------------------------------------- cancelled OPD, free seats */

export type SeatChoice = DaySlot & { free: number; /** The other time of day than they asked for. */ otherTime?: true };
export type CancelledPerson = DayPerson & { suggest: SeatChoice | null; others: SeatChoice[]; /** Travels with these, on the same cancelled OPD. */ partners: string[]; /** Why there is no suggestion. */ why: string | null };
/** GET /clinic/admin/opd/cancelled?cohort=. OPDs that were cancelled and still hold students. Empty when nobody waits for a day. */
export type CancelledOpds = { v: 1; cohortId: string | null; canWrite: boolean; /** Why no days can be suggested, or null. */ blocked: string | null; items: (DaySlot & { sessionId: string; title: string; people: CancelledPerson[] })[] };
/** POST /clinic/admin/opd/cancelled/confirm. All of them, or nothing. Someone left out keeps waiting. */
export type CancelledConfirmBody = { cohortId: string; sessionId: string; picks: ({ userId: string } & DaySlot)[] };
export type CancelledConfirmResult = { message: string; moved: ({ userId: string } & DaySlot)[]; undoId: string; next: CancelledOpds };
/** POST /clinic/admin/opd/cancelled/undo */
export type CancelledUndoBody = { cohortId: string; undoId: string };
export type CancelledUndoResult = { message: string; next: CancelledOpds };

export type SeatSuggestion = DayPerson & { /** "2 of 8 cases. No OPD day ahead." */ why: string; cases: { done: number; total: number }; nextDay: string | null; /** They missed an OPD, or lost a day: first in the order. */ owed: boolean; partners: string[] };
export type FreeSeat = DaySlot & { seats: number; /** Seats set for this one session. */ ownSeats: boolean; free: number; people: DayPerson[]; /** Somebody left this seat: worth a card. */ freed: boolean; /** Until when names are suggested. */ suggestUntil: string; suggestions: SeatSuggestion[] };
/** GET /clinic/admin/opd/free-seats?cohort=&days=14. Seats that became free come first. */
export type FreeSeats = { v: 1; cohortId: string | null; canWrite: boolean; blocked: string | null; items: FreeSeat[] };
/** POST /clinic/admin/opd/free-seats/give. `instead`: the day a student gives up, by student. Without it the day is an extra one. */
export type FreeSeatGiveBody = DaySlot & { cohortId: string; userIds: string[]; instead?: Record<string, string> };
export type FreeSeatUndo = { action: "off"; userIds: string[]; date: string } | { action: "add"; userIds: string[]; date: string; batch: ClinicBatch; instead: Record<string, string> };
export type FreeSeatGiveResult = { message: string; undo: FreeSeatUndo[]; next: FreeSeats };
/** POST /clinic/admin/opd/free-seats/undo */
export type FreeSeatUndoBody = { cohortId: string; undo: FreeSeatUndo[] };
/** PUT /clinic/admin/opd/free-seats/seats: seats of one session. Null: the batch's number again. */
export type SessionSeatsBody = DaySlot & { cohortId: string; seats: number | null };

/* ------------------------------------------------ travel partner */

export type PartnerAnswer = "alone" | "move";
export type PartnerAsk = {
  id: string;
  /** The day my partner does not come. */
  slot: DaySlot;
  partner: string;
  /** The day the partner has now. Null: none yet. */
  partnerDay: DaySlot | null;
  text: string;
  /** Move can be tapped: there is a new day with a place for me. Else "move" asks the admin. */
  canMove: boolean;
  until: string;
};
/** GET /clinic/opd/partner-asks: what I am asked now. Nothing answered means: I come alone. */
export type PartnerAsks = { v: 1; ready: boolean; asks: PartnerAsk[] };
/** POST /clinic/opd/partner-asks/:id { answer } */
export type PartnerAnswerResult = { answer: PartnerAnswer; /** asked: the admin decides, there was no place on the partner's day. */ result: "stays" | "moved" | "asked"; day: DaySlot | null; message: string };
/** GET /clinic/admin/opd/partner-asks?cohort= */
export type AdminPartnerAsks = { v: 1; ready: boolean; items: { id: string; who: DayPerson; partner: DayPerson; slot: DaySlot; partnerDay: DaySlot | null; answer: PartnerAnswer | null; result: PartnerAnswerResult["result"] | null; askedAt: string; answeredAt: string | null }[] };

/* ------------------------------------------------- papers missing */

export type PapersMissing = DaySlot & DayPerson & {
  assignmentId: string;
  sessionId: string | null;
  /** Whole days since the OPD day. */
  daysAgo: number;
  /** When the student was reminded by itself. */
  remindedAt: string | null;
  /** More days he gave before. */
  moreUntil: string | null;
  /** What they tapped that day. Information only. */
  reachedAt: string | null;
  leftAt: string | null;
};
/** GET /clinic/admin/opd/papers-missing?cohort=. Stays until he decides or the papers come. */
export type PapersMissingList = { v: 1; ready: boolean; on: boolean; canWrite: boolean; cohortId: string | null; items: PapersMissing[] };
/** POST /clinic/admin/opd/papers-missing. more_days: the card comes back after them. leave_it: no papers will come. undo: as before. */
export type PapersMissingBody = { assignmentId: string } & ({ action: "more_days"; days: number } | { action: "leave_it" | "undo" });
export type PapersMissingResult = { message: string; next: PapersMissingList };

/* ---------------------------------------- question after a session */

/** GET and POST /clinic/sessions/:id/question. `question` null: there is none for me now. */
export type MySessionQuestion = { v: 1; ready: boolean; sessionId: string; title: string; question: string | null; until: string | null; canAnswer: boolean; answer: string | null; skipped: boolean };
/** Can be changed until `until`. Skip: it is not asked again. */
export type MySessionAnswerBody = { clientId: string } & ({ answer: string } | { skip: true });
/** GET /clinic/question: the one question for my Today, or null. */
export type OpenSessionQuestion = { v: 1; open: { sessionId: string; title: string; question: string; until: string } | null };
/** GET /clinic/admin/sessions/:id/question */
export type AdminSessionQuestion = { v: 1; ready: boolean; canWrite: boolean; sessionId: string; question: string | null; /** Nothing was written: ask him once, now. */ askNow: boolean; /** He can still change the words (nobody answered yet). */ canChange: boolean; present: number; skipped: number; answers: (DayPerson & { answer: string; at: string })[] };
/** PUT. Null: no question for this session, and he is not asked again. */
export type AdminSessionQuestionBody = { question: string | null };
/** One lecture to choose. `only`: a session of several batches, and only these can open it. */
export type AdminRecordingLecture = { id: string; title: string; week: number | null; courseTitle: string; only?: string[] };
/** GET /clinic/admin/sessions/:id/recording. `ready` false: nothing to show (before the database step, an OPD, or a session that is not over). `closed`: students can not open it now and see "All lectures". */
export type AdminSessionRecording = { v: 1; ready: boolean; canWrite: boolean; sessionId: string; linked: (Omit<AdminRecordingLecture, "week" | "courseTitle"> & { closed?: true }) | null; /** Newest first. */ lectures: AdminRecordingLecture[] };
/** PUT /clinic/admin/sessions/:id/recording. Null takes the link away. */
export type AdminSessionRecordingBody = { lessonId: string | null };

/* ------------------------------------------------ batch and people */

/** GET /admin/cohorts/:id/end-check */
export type BatchEndCheck = { v: 1; canEnd: boolean; papersWaiting: number; people: (DayPerson & { papers: number })[]; /** Also still open. They do not stop him. */ open: { leave: number; dayChanges: number; daysAhead: number }; message: string | null };
/** GET /clinic/admin/opd/paused-days?cohort=: OPD days of paused students in the next 3 days. */
export type PausedDays = { v: 1; cohortId: string | null; items: (DayPerson & DaySlot & { inDays: number })[] };
