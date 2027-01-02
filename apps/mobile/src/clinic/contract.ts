/**
 * Schedule, attendance, leave and OPD cases: the shapes the clinic SCREENS
 * read. The server's own shapes are the `Clinic*` types in
 * src/api/contract.ts (a copy of the website's src/lib/app-api/contract.ts,
 * docs/app/API_CONTRACT_CLINIC.md); src/clinic/safe.ts turns every answer
 * into these, so a missing or extra field never breaks a screen, and
 * src/clinic/api.ts sends the server's bodies.
 *
 * Dates are "YYYY-MM-DD" in India time, clock times "HH:MM" (24 hour),
 * moments ISO 8601.
 */
import type { ClinicKind, ClinicMyLeaveDaysOff, ClinicMyOpdPlan, ClinicTodayOpdPlanFields } from "@/api/contract";

export type SessionKind = ClinicKind;
export type Batch = "morning" | "evening";
export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
/** The server counts weekdays from Sunday (0) to Saturday (6). */
export const weekdayNumber = (w: Weekday): number => (WEEKDAYS.indexOf(w) + 1) % 7;
export const weekdayFrom = (n: number): Weekday => WEEKDAYS[(((n % 7) + 7) % 7 + 6) % 7] ?? "mon";

/** Where one student stands for one session. */
export type AttendState =
  /** Not open yet. */
  | "upcoming"
  /** Open now for scanning (30 min before start to 60 min after end), not scanned. */
  | "open"
  /** Scanned in, not out yet. */
  | "in"
  /** Scanned in and out. */
  | "done"
  /** Scanned in, never out: kept as "no scan out", not invented. */
  | "no_out"
  /** Came, and left early with approved leave: never lowers the percent. */
  | "left_early"
  /** Required, over, no scan and no approved leave. */
  | "missed"
  /** Approved leave: left out of the percent. */
  | "leave"
  | "cancelled";

export type ClinicSession = {
  id: string;
  /** After adding or changing it: how many students really got a notice (absent on an older server). */
  told?: number;
  date: string;
  start: string;
  end: string;
  kind: SessionKind;
  /** The admin's own name ("Case conference"); empty means the kind's name. */
  title: string;
  place: string | null;
  link: string | null;
  /** The lecture that is its recording, when one is linked. */
  recording?: string;
  compulsory: boolean;
  /** This student had to come: not for an optional class or one before their first day. Absent from older servers. */
  required?: boolean;
  status: "scheduled" | "moved" | "cancelled";
  /** The admin's note to students ("Moved to 11 because of the holiday"). */
  note: string | null;
  cohortIds: string[];
  /** OPD sessions: which batch. */
  batch: Batch | null;
  /** Made by a weekly slot that still repeats (its id), or null for a one day session. */
  slotId?: string | null;
  /** Round 15: the admin stopped check-in or ended the session; the plain line to show. Absent from older servers. */
  checkIn?: string | null;
  /** Scanning is accepted now, for any student of the cohort (also an optional class, or one they are on leave for). */
  open?: boolean;
  /** For a student, when it is theirs (a compulsory class or an OPD day they are assigned to): their state. */
  mine: { state: AttendState; inAt: string | null; outAt: string | null; late: boolean; leaveAt: string | null; /** They pressed Leave: until then they can take it back. */ leaveUndoUntil?: string; /** On leave because an assigned OPD day was missed. */ missedOpd?: boolean; /** An OPD day the admin has not marked yet: in no count. */ notMarked?: boolean; /** Its case PDF is with the admin: waiting for approval. */ casesSent?: boolean; /** Present online (watched the recording): full present. */ online?: boolean; /** Online present given, added once the class is over (an in person scan wins). */ onlineHeld?: boolean } | null;
};

/* ------------------------------------------------------------ student */

export type ClinicToday = {
  date: string;
  note: string | null;
  sessions: ClinicSession[];
  /** Today's OPD visit when this student is assigned. */
  opd: { batch: Batch; start: string; end: string; place: string | null; sessionId: string | null } | null;
  /** Past OPD days still waiting for a case log. */
  logsDue: number;
  leavesLeft: number | null;
  /** Offer Scan today, over all their cohorts (absent from older servers: worked out from `sessions`). */
  scan?: boolean;
  /** Adaptive OPD: my next planned day, cases and papers to upload (absent on older servers and before the database update). */
  opdPlan?: ClinicTodayOpdPlanFields["opdPlan"];
};

export type ClinicWeek = {
  from: string;
  to: string;
  days: { date: string; note: string | null; sessions: ClinicSession[] }[];
  /** My OPD days in the range. */
  opdDays: { date: string; batch: Batch; start: string; end: string }[];
};

export type ScanResult = {
  direction: "in" | "out";
  at: string;
  session: { id: string; title: string };
  /** In after start + the late minutes. */
  late: boolean;
  /** Minutes present (an OUT scan). */
  minutes: number | null;
};

/** What a scanned code turned out to be: the session, where I stand in it, and which of IN and OUT I can mark now. */
export type ScanStep = {
  ticket: string;
  /** How long the ticket lasts from the moment the server answered. */
  ticketMs: number;
  session: { id: string; title: string; date: string; start: string; end: string; place: string | null };
  state: "none" | "in" | "out";
  inAt: string | null;
  outAt: string | null;
  in: { allowed: boolean; reason: string | null };
  out: { allowed: boolean; reason: string | null };
};
/** A mark as recorded. `already`: it was there before this press; nothing changed. */
export type MarkResult = ScanResult & { already: boolean; message: string };

export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";
export type LeaveRequest = {
  id: string;
  /** leave: whole sessions (one leave each). early: leaves one session early (no leave used). missed: an OPD day missed with no leave (counted as one). */
  kind: "leave" | "early" | "missed";
  sessions: { id: string; title: string; date: string; start: string }[];
  reason: string;
  /** For "early": the clock time ("17:00"). */
  leaveAt: string | null;
  status: LeaveStatus;
  /** Asked with no leaves left: the admin decides. */
  overLimit: boolean;
  /** Leaves it uses. */
  cost: number;
  adminNote: string | null;
  createdAt: string;
  decidedAt: string | null;
};

export type LeavePage = { allowance: number; used: number; pending: number; left: number; requests: LeaveRequest[]; /** My sessions from today on that a leave can be asked for. */ upcoming: ClinicSession[]; /** Days off OPD from the same screen; absent for a student with no OPD yet, and from older servers. */ daysOff?: ClinicMyLeaveDaysOff };

export type OpdVisitStatus =
  | "upcoming"
  | "today"
  /** Over, no log yet. */
  | "to_log"
  | "unmarked" // over, the admin has not marked it: no leave used
  /** The cases and PDF are with the admin. */
  | "sent"
  | "logged"
  /** Marked Absent by the admin, or "I was absent": lowers the attendance, uses no leave. */
  | "absent"
  | "leave";
export type OpdVisit = { id: string; date: string; batch: Batch; start: string; end: string; status: OpdVisitStatus; cases: number | null; note: string | null };

export type OpdPage = {
  batch: Batch | null;
  /** Chosen once; after that only the admin changes it. */
  batchLocked: boolean;
  /** Cases to do, extras included. */
  total: number;
  /** Extra cases the admin gave, inside `total`. */
  extras: number;
  done: number;
  casesPerVisit: number;
  visits: OpdVisit[];
  /** Adaptive OPD: my planned days, cases, papers and availability (absent on older servers and before the database update). */
  plan?: ClinicMyOpdPlan;
};

export type MyAttendance = {
  /** came / counted (sessions on leave are in neither); null before the first. */
  pct: number | null;
  /** The percent a certificate needs in this batch (the admin sets it; 75 by default). */
  needed: number;
  /** Came on time. */
  present: number;
  /** Came and left early with approved leave. */
  leftEarly: number;
  /** The top number of the percent: sessions that count which the student came to. */
  came: number;
  /** The bottom number: required sessions that are over, leave left out. */
  counted: number;
  late: number;
  missed: number;
  onLeave: number;
  noOut: number;
  total: number;
  minutes: number;
  /** `start`/`end`: the session's planned times ("08:20"). */
  rows: { sessionId: string; date: string; title: string; kind: SessionKind; state: AttendState; inAt: string | null; outAt: string | null; late: boolean; missedOpd?: boolean; notMarked?: boolean; casesSent?: boolean; start?: string; end?: string; online?: boolean; onlineHeld?: boolean; recording?: string; required?: boolean }[];
  /** Of the sessions came to, the ones present online (already in `came` and `present`). Absent from older servers. */
  online?: number;
};

/* -------------------------------------------------------------- admin */

/** `ended`: the batch was marked ended (pickers hide it unless asked). Absent on running batches and from older servers. */
export type Ref = { id: string; name: string; ended?: boolean };
export type SessionCounts = { expected: number; in: number; out: number; missing: number; late: number; leave: number };
/**
 * The admin's Start tracking for a session. `ready` is false until the
 * server's database step runs: then the old window applies and no Start.
 */
/** `ended`: End session was pressed (no scans until Reopen). `endedAt`, `canEnd`, `canReopen`: false or null from an older server. */
export type Tracking = { ready: boolean; state: "legacy" | "not_started" | "tracking" | "stopped" | "ended" | "closed" | "cancelled"; startedAt: string | null; stoppedAt: string | null; line: string; onTimeUntil: string | null; canStart: boolean; endedAt?: string | null; canEnd?: boolean; canReopen?: boolean };
/** `removable`: nobody has a mark or a leave request on it, so it can be removed (an older server: false, Cancel only). */
/** `removeKeeps`: Remove keeps it in the list as Cancelled ("open": students can scan for it right now; "repeats": its weekly slot would make it again). */
export type AdminSession = ClinicSession & { counts: SessionCounts; tracking: Tracking | null; removable?: boolean; removeKeeps?: "open" | "repeats" | null };

/** `date`: the day shown (today unless the admin picked another); `today`: today in India; `sessionDays`: days near it with sessions (calendar dots). */
/** `lastSession`: the cohort's last session that is on, which "Add next session" copies (null from an older server or when there is none). */
export type AdminClinicToday = { cohorts: Ref[]; /** Ended or hidden batches: only to look at. */ older?: Ref[]; cohortId: string | null; date: string; today: string; sessionDays: string[]; note: string | null; sessions: AdminSession[]; pendingLeaves: number; logsDue: number; /** OPD sessions that are over and not fully marked, oldest first. */ toMark?: { sessionId: string; label: string; waiting: number }[]; /** Students whose OPD day was taken off and who have no other yet. */ needsDay?: { userId: string; name: string | null; dates: string[] }[]; canWrite: boolean; lastSession: ClinicSession | null };

export type RosterState = "in" | "out" | "missing" | "leave" | "no_out" | "left_early";
export type SessionVisit = { state: "to_send" | "waiting" | "sent_back" | "accepted"; cases: number | null; paperId: string | null; note: string | null; files: { paperId: string; name: string | null; caseNo?: number | null }[]; /** The same PDF came before. */ same?: string; /** Went and saw no patient: 0 cases, no PDF. */ noCase?: { note: string | null } };
export type RosterRow = {
  studentId: string;
  name: string;
  /** The roll number, so the finder can match it (null from an older saved copy). */
  roll?: string | null;
  state: RosterState;
  inAt: string | null;
  outAt: string | null;
  late: boolean;
  manual: boolean;
  /** Scanned the code, or typed it. */
  how?: "scanned" | "typed";
  /** Pressed Leave and came back within 5 minutes. */
  backs?: { left: string; back: string }[];
  note: string | null;
  leaveAt: string | null;
  /** Counted on time by the admin: by whom (a name) and when. */
  onTime?: boolean;
  onTimeBy?: string | null;
  onTimeAt?: string | null;
  /** Present online (watched the recording), counted as present. */
  online?: boolean;
  /** Online present given, counted once the class is over. */
  onlineHeld?: boolean;
  /** OPD: the admin marked them absent. */
  markedAbsent?: boolean;
  /** On leave only because the OPD day was missed. */
  missedOpd?: boolean;
  /** OPD: the day's cases. Sending them asks for attendance; Approve gives it (absent from an older server). */
  visit?: SessionVisit;
};
export type AdminSessionDetail = {
  session: AdminSession;
  roster: RosterRow[];
  /** Scanning is open now. */
  open: boolean;
  lateMinutes: number;
  tracking: Tracking | null;
  /** The server's counts for Check everyone out and Give full attendance (null from an older server). */
  endCounts: { checkOut: number; checkedIn: number; expected: number } | null;
  /** OPD: this person may approve cases (null: the server did not say). */
  canApprove?: boolean | null;
};
/** One action for the students picked (the server's ClinicBulkMarkBody). */
export type BulkAction = "in" | "out" | "clear" | "clear_out" | "on_time" | "late_rule";
/** Attendance by session: each by its own title, newest first. */
export type SessionListItem = AdminSession;
export type SessionList = { from: string; to: string; sessions: SessionListItem[] };
/** Mark by hand: present (in), left (out), or clear the scans. */
export type MarkState = "in" | "out" | "missing";

/** The code for this 30 second window: `qr` in the picture, `code` (6 characters) under it. */
export type ShowCode = { qr: string; code: string; validUntil: string; /** When to ask again, by the server's clock. */ refreshInMs: number };

export type AdminLeave = LeaveRequest & { studentId: string; name: string; left: number; allowance: number; /** For the finder (absent from older servers). */ roll?: string | null };

/** One student's clinic numbers: allowances, OPD quota and the trackers. */
export type ClinicStudent = {
  studentId: string;
  name: string;
  /** The roll number, so the finder can match it. */
  roll?: string | null;
  batch: Batch | null;
  leaveAllowance: number;
  leavesUsed: number;
  leavesLeft: number;
  /** Cases to do, extras included. */
  opdTotal: number;
  extras: number;
  /** Each gift of extra cases, to take away again (no id from older servers: then it is only shown). */
  extraList?: { id: string | null; count: number; note: string | null }[];
  casesDone: number;
  visits: number;
  /** OPD days marked or logged absent. */
  absences: number;
  attendancePct: number | null;
  /** OPD visits over with no case log. */
  unsubmitted: number;
  /** False: not on the OPD list, so no cases are asked of them. */
  opd?: false;
};
/** `attendanceMin`: the attendance a certificate needs in this batch, percent (80 from older servers). */
export type ClinicStudents = { cohortId: string | null; items: ClinicStudent[]; attendanceMin: number };

/** `validFrom`/`validTo`: the first and last day it repeats (null: no limit). Kept as they are when the slot is changed. */
export type Slot = { id: string; weekday: Weekday; kind: SessionKind; title: string; start: string; end: string; place: string | null; link: string | null; cohortIds: string[]; compulsory: boolean; validFrom?: string | null; validTo?: string | null };
export type SlotDraft = Omit<Slot, "id">;
export type Timetable = { slots: Slot[]; upcoming: AdminSession[] };
/** `repeatUntil`: "Repeat every week" on the date's weekday until this day; absent for one day. */
export type OneOffDraft = { date: string; start: string; end: string; kind: SessionKind; title: string; place: string | null; link: string | null; cohortIds: string[]; compulsory: boolean; note: string | null; repeatUntil?: string };
export type StopRepeat = { removed: number; /** OPD sessions with students, kept as cancelled. */ cancelled: number; kept: number; endsOn: string | null };

export type OpdSettings = {
  from: string;
  to: string;
  casesPerVisit: number;
  seats: Record<Weekday, Record<Batch, number>>;
  /** Kept as the server sent them. */
  lateMinutes: number;
  holidays: string[];
  freezeDays: number;
};
export type PlanSeat = { assignmentId: string; studentId: string; name: string; /** A past day: it never changes. */ fixed: boolean; source: "kept" | "new" | "moved" };
export type PlanDay = { date: string; morning: PlanSeat[]; evening: PlanSeat[]; seats: Record<Batch, number> };
export type OpdPlan = {
  status: "none" | "draft" | "published";
  days: PlanDay[];
  /** Students the seats could not cover, with the visits still needed. */
  short: { studentId: string; name: string; visits: number }[];
  /** Students with no batch yet (left out). */
  noBatch: { studentId: string; name: string }[];
};
export type OpdAdmin = { cohortId: string | null; settings: OpdSettings; plan: OpdPlan };
