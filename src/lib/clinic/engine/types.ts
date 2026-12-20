/**
 * Types of the OPD planning engine.
 *
 * The engine is pure: no database, no network, no clock. Today's date, every
 * setting and every fact about the cohort come in as `EngineInput`; the plan
 * comes back as `EngineOutput`. The same input always gives the same output.
 *
 * Days are planned per student. Teams are discussion groups only: `teamId` is
 * used to seat team mates together when that costs nobody anything.
 * `pairId` links students who travel together (set by an admin, never by a
 * student): the planner prefers putting them on the same session (see plan.ts)
 * and says why when it cannot (`pairSplits`).
 */

export type Shift = "morning" | "evening";
export type ShiftChoice = Shift | "both";
export type Priority = "high" | "normal" | "low";
export type StudentStatus = "active" | "on_hold" | "finished_by_admin" | "withdrawn" | "needs_details";

/** Per-cohort settings. All of them are input; the engine has no defaults of its own. */
export type EngineRules = {
  /** Days from today to today + holdDays are never moved or removed (see the exceptions in plan.ts). */
  holdDays: number;
  /** A new day is only given on dates at or after today + noticeDays. */
  noticeDays: number;
  /** Most automatic moves of one student's days in 7 days. */
  changeBudget: number;
  /** A day only moves earlier when it gains at least this many days (never less than 1). */
  minGainDays: number;
  /**
   * How many cases a student is expected to take in one visit. Not a fixed
   * rule: the student states the real count after each visit. The engine plans
   * visits as cases still needed divided by this, and re-plans from the real
   * counts on the next run. May be a fraction (for example 1.5).
   */
  expectedCasesPerVisit: number;
  /** Most OPD days one student may have in one Monday to Saturday week. */
  maxPerWeek: number;
  /** "high_only": a High priority student may take a seat from a lower one (see plan.ts). */
  bump: "off" | "high_only";
  /** Last OPD date of the cohort, if set. Nobody is planned after it. */
  cohortEnd?: string | null;
};

/**
 * One OPD session. The list must cover the whole planning range (today to the
 * last OPD date). A date and shift that is not in the list has no OPD.
 * Holidays and cancelled sessions are either left out or sent with open false.
 * Sundays are never used, whatever is sent.
 */
export type EngineSession = {
  date: string;
  batch: Shift;
  seats: number;
  open: boolean;
  closedReason?: "holiday" | "cancelled";
};

export type EngineStudent = {
  userId: string;
  status: StudentStatus;
  priority: Priority;
  shift: ShiftChoice;
  /** First date the student may have OPD (start rule, override and joining date already combined by the caller). */
  startDate: string;
  /** Internship end. No day is ever planned after it. Null when unknown. */
  endDate: string | null;
  /** Dates the student cannot come: their own dates away and admin blocks. */
  away: readonly string[];
  /** Approved leave dates. Treated like dates away, with their own reason. */
  leave?: readonly string[];
  /** Cases the student must do (base plus extras). */
  required: number;
  /** Cases done and counted (OPD and offline). */
  done: number;
  /** Cases expected from visits attended but not logged yet (the caller's estimate). */
  inFlight: number;
  /** This student's own expected cases per visit, for example their real average. Falls back to the cohort value. */
  expectedCasesPerVisit?: number | null;
  teamId: string | null;
  /**
   * Students who travel together share one id (set by an admin only). The planner puts them on the
   * same session whenever that breaks no rule and costs nobody at risk or of higher priority a seat.
   * A preference only: the checker does not enforce it.
   */
  pairId?: string | null;
  /** Automatic moves of this student's days in the last 7 days (from the history). */
  recentAutoMoves: number;
  /** Dates freed for this student in the last 48 hours. The engine does not give these back. */
  recentlyFreed: readonly string[];
};

/** One published OPD day of the cohort. Past days may be sent; only today onwards is planned. */
export type EngineDay = {
  id: string;
  userId: string;
  date: string;
  batch: Shift;
  /** Pinned by an admin. Never moved or removed. A day with origin "admin" (added or edited by hand) is treated the same. */
  pinned: boolean;
  /** The student has logged this visit: its cases are already in `done`. */
  logged: boolean;
  /** Attended but not logged yet: its cases are in `inFlight`. */
  attended?: boolean;
  origin?: "legacy" | "round" | "engine" | "admin";
};

export type EngineInput = {
  today: string;
  /** Stored per cohort; decides ties. Changed only on purpose. */
  seed: number;
  rules: EngineRules;
  sessions: readonly EngineSession[];
  /** Holiday dates: no OPD in either time of day. */
  holidays?: readonly string[];
  /** Sessions cancelled by the admin. */
  cancelled?: readonly SeatRef[];
  students: readonly EngineStudent[];
  current: readonly EngineDay[];
};

/* ------------------------------------------------------------ output */

/** Why a student was ranked where they were. Smaller wins, in this order. */
export type RankFacts = {
  /** True when the student has no spare days before their internship ends. */
  atRisk: boolean;
  /** 0 High, 1 Normal, 2 Lower. */
  tier: 0 | 1 | 2;
  /** Dates the student could still use, minus the new days they still need. */
  slack: number;
  /** Share of required cases done, 0 to 1. */
  progress: number;
  /** Days since the student's OPD start date. */
  waitedDays: number;
  /** Stable tie breaker from the cohort seed. */
  tie: number;
  /** Visits still needed in all. */
  need: number;
  /** Dates the student could still use. */
  usableDates: number;
};

export type DecidedBy = "at_risk" | "priority" | "pair" | "slack" | "progress" | "waited" | "team" | "tie";

export type AddCode = "added_need";
export type MoveCode = "pulled_forward" | "bumped_by_priority";
export type RemoveCode =
  | "released_done"
  | "released_surplus"
  | "removed_away"
  | "removed_leave"
  | "removed_holiday"
  | "removed_cancelled"
  | "removed_closed"
  | "removed_seats_cut"
  | "removed_shift"
  | "removed_before_start"
  | "removed_after_end"
  | "removed_withdrawn"
  | "removed_on_hold"
  | "removed_duplicate";
export type ChangeCode = AddCode | MoveCode | RemoveCode;

export type SeatRef = { date: string; batch: Shift };

/** Whose change opened the seat that was used. */
export type OpenedBy = { userId: string; code: ChangeCode };

export type ChangeFacts = {
  /** For moves: calendar days gained (negative when the day moved later). */
  gainDays?: number;
  /** The change that opened the seat, followed back to where the chain began. */
  openedBy?: OpenedBy | null;
  /** The High priority student this day made room for. */
  bumpedFor?: string;
  /** The student whose seat was taken (they were given another day). */
  tookSeatFrom?: string;
  /** For a seat taken by High priority: true only when the plan checked that the student who gave it up still has every visit they need planned. */
  otherCanFinish?: boolean;
  /** Visits the student still needed when this was decided. */
  need?: number;
  /** The student's ranking facts when this was decided. */
  rank?: RankFacts;
  /** Up to three students who could also have had the seat, and what decided it. */
  runnersUp?: { userId: string; decidedBy: DecidedBy }[];
};

export type EngineChange = {
  kind: "added" | "removed" | "moved";
  userId: string;
  code: ChangeCode;
  /** The existing day that goes away (removed and moved). */
  from: (SeatRef & { id: string }) | null;
  /** The new day (added and moved). */
  to: SeatRef | null;
  /** True when a rule left no choice (away, session closed, seats cut, made room for High priority). */
  forced: boolean;
  /** True when this uses one of the student's automatic moves for the week. */
  countsToBudget: boolean;
  /** Plain words for the admin "why" screen. No names. */
  reason: string;
  facts: ChangeFacts;
};

export type PlannedDay = {
  /** The existing row's id; null for a day the engine added or moved here. */
  id: string | null;
  userId: string;
  date: string;
  batch: Shift;
  pinned: boolean;
  /** Logged or attended: its cases are already counted. */
  used: boolean;
  state: "kept" | "added" | "moved";
  /** For a moved day: the row it replaces. */
  movedFromId?: string;
};

export type WaitingCode =
  | "on_hold"
  | "needs_details"
  | "before_start"
  | "no_sessions"
  | "away_all"
  | "shift_closed"
  | "shift_full"
  | "no_free_seat"
  | "week_limit"
  | "recently_freed";

/** A student who still needs days the plan could not give. */
export type Waiting = { userId: string; code: WaitingCode; visitsShort: number; text: string };

export type CannotFinishCode = "not_enough_days" | "no_free_seat" | "internship_over";

/** A student who, as things stand, will not finish their cases before their last possible date. */
export type CannotFinish = {
  userId: string;
  code: CannotFinishCode;
  /** The last date they can have OPD (internship end or cohort end). */
  lastDate: string | null;
  visitsNeeded: number;
  visitsPlanned: number;
  visitsShort: number;
  /** About how many cases that leaves undone. */
  casesShort: number;
  reason: string;
};

export type CannotPlanCode = "required_missing";

/** A student whose numbers are missing or broken. The engine leaves every day of theirs untouched. */
export type CannotPlan = { userId: string; code: CannotPlanCode; reason: string };

/**
 * Why a seat stayed free:
 *   too_close        closer than the notice days, so it is not filled by itself
 *   held_back        someone who still needs days could come, but a rule holds them back
 *                    (most days in a week, a date freed for them lately, change limit, smallest gain)
 *   nobody_needs     students could come that day, but none of them needs another day
 *   nobody_eligible  no student who is still planned can come that day at all
 */
export type FreeSeatCode = "too_close" | "held_back" | "nobody_needs" | "nobody_eligible";
export type FreeSeat = SeatRef & { free: number; code: FreeSeatCode; text: string };

export type ProblemCode = "overfull" | "held_before_start" | "held_wrong_shift" | "not_settled" | "cases_per_visit_limited" | "cohort_cases_per_visit_limited";

/** Things the engine saw and left for the admin (it never fixes these by itself). */
export type Problem = { code: ProblemCode; userId?: string; date?: string; batch?: Shift; text: string };

/** Why a linked student is not on a session another student of their pair is on. */
export type PairSplitCode =
  | "away"
  | "leave"
  | "on_hold"
  | "needs_details"
  | "before_start"
  | "after_end"
  | "time_of_day"
  | "other_time"
  | "done"
  | "enough_days"
  | "too_close"
  | "closed"
  | "full"
  | "recently_freed"
  | "week_limit"
  | "kept";

/**
 * A session where students linked as travelling together are split: `together` have a day there,
 * `apart` do not, each with the reason. No names (the admin board adds them).
 */
export type PairSplit = SeatRef & { pairId: string; together: string[]; apart: { userId: string; code: PairSplitCode; text: string }[] };

export type DayWhy = { userId: string; date: string; batch: Shift; code: ChangeCode; facts: ChangeFacts };

export type EngineOutput = {
  /** A stable fingerprint of the input. A caller may skip a run whose hash equals the last applied one. */
  inputHash: string;
  today: string;
  /** Every OPD day from today on, after the plan. */
  schedule: PlannedDay[];
  changes: EngineChange[];
  /** What to write: rows to delete and rows to insert (moves are a delete plus an insert). */
  apply: { deleteIds: string[]; inserts: { userId: string; date: string; batch: Shift }[] };
  waiting: Waiting[];
  cannotFinish: CannotFinish[];
  /** Students the engine could not plan at all (their days are left exactly as they are). */
  cannotPlan: CannotPlan[];
  free: FreeSeat[];
  problems: Problem[];
  /** Why each added or moved day went to that student. Key: `${userId}|${date}|${batch}`. */
  why: Record<string, DayWhy>;
  /** Ranking facts for every active student who still needs visits. */
  ranks: Record<string, RankFacts>;
  /** Automatic moves counted against each student's weekly limit by this plan. */
  budgetUsed: Record<string, number>;
  /** Sessions from today on where students linked as travelling together are split, with why (dates in order). */
  pairSplits: PairSplit[];
  stats: { students: number; added: number; removed: number; moved: number; passes: number; settled: boolean };
};

/** One broken rule found by `checkPlan`. */
export type Violation = { rule: string; userId?: string; date?: string; batch?: Shift; text: string };
