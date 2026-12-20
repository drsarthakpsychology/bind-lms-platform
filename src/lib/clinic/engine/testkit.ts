/**
 * Builders for the engine tests (examples, random cohorts, simulation).
 * Not used by app code.
 */
import { mulberry32 } from "../round-plan";
import { addDays, weekday } from "../time";
import type { EngineDay, EngineInput, EngineRules, EngineSession, EngineStudent, Priority, Shift, ShiftChoice } from "./types";

export const RULES: EngineRules = {
  holdDays: 2,
  noticeDays: 2,
  changeBudget: 2,
  minGainDays: 2,
  expectedCasesPerVisit: 1,
  maxPerWeek: 6,
  bump: "high_only",
};

/** Monday to Saturday sessions from `from` for `days` days. */
export function sessionsFor(from: string, days: number, seats: { morning?: number; evening?: number }): EngineSession[] {
  const out: EngineSession[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    if (weekday(date) === 0) continue;
    if (seats.morning !== undefined) out.push({ date, batch: "morning", seats: seats.morning, open: true });
    if (seats.evening !== undefined) out.push({ date, batch: "evening", seats: seats.evening, open: true });
  }
  return out;
}

export function student(userId: string, over: Partial<EngineStudent> = {}): EngineStudent {
  return {
    userId,
    status: "active",
    priority: "normal",
    shift: "morning",
    startDate: "2000-01-01",
    endDate: null,
    away: [],
    required: 7,
    done: 0,
    inFlight: 0,
    teamId: null,
    recentAutoMoves: 0,
    recentlyFreed: [],
    ...over,
  };
}

export function day(id: string, userId: string, date: string, batch: Shift = "morning", over: Partial<EngineDay> = {}): EngineDay {
  return { id, userId, date, batch, pinned: false, logged: false, ...over };
}

/** Days of each student in the plan, as "date" (morning) or "date evening". */
export function daysOf(schedule: readonly { userId: string; date: string; batch: Shift }[], userId: string): string[] {
  return schedule
    .filter((d) => d.userId === userId)
    .map((d) => (d.batch === "morning" ? d.date : `${d.date} evening`))
    .sort();
}

/**
 * A random cohort for property tests. Everything comes from the seed.
 * `tight`: 0 to 2 seats a session, up to 120 students, about 30 percent of days
 * pinned, more leave and holidays (the crowded case where seats are fought over).
 */
export function randomCohort(seed: number, opts: { maxStudents?: number; weeks?: number; tight?: boolean } = {}): EngineInput {
  const tight = !!opts.tight;
  const rng = mulberry32(seed);
  const int = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)]!;
  const today = addDays("2027-01-04", int(0, 6));
  const weeks = opts.weeks ?? int(2, 10);
  const horizon = weeks * 7;
  const sessions: EngineSession[] = [];
  for (let i = 0; i < horizon; i++) {
    const date = addDays(today, i);
    for (const batch of ["morning", "evening"] as const) {
      if (rng() < 0.15) continue;
      // Sunday seats are sent on purpose sometimes: the engine must ignore them.
      sessions.push({ date, batch, seats: tight ? int(0, 2) : int(0, 8), open: rng() > 0.05 });
    }
  }
  const holidays = tight ? Array.from({ length: int(1, 4) }, () => addDays(today, int(0, horizon))) : rng() < 0.4 ? [addDays(today, int(0, horizon))] : [];
  const cancelled = rng() < 0.4 ? [{ date: addDays(today, int(0, horizon)), batch: pick(["morning", "evening"] as const) }] : [];
  const n = int(3, opts.maxStudents ?? (tight ? 120 : 40));
  const teams = ["t1", "t2", "t3", null];
  const statuses = ["active", "active", "active", "active", "on_hold", "finished_by_admin", "withdrawn", "needs_details"] as const;
  const students: EngineStudent[] = [];
  const current: EngineDay[] = [];
  let rowId = 0;
  for (let i = 0; i < n; i++) {
    const id = `s${String(i).padStart(3, "0")}`;
    const required = int(1, 10);
    const startDate = addDays(today, int(-20, 20));
    const away: string[] = [];
    for (let k = int(0, 5); k > 0; k--) away.push(addDays(today, int(0, horizon)));
    const st = student(id, {
      status: pick(statuses),
      priority: pick(["high", "normal", "low"] as Priority[]),
      shift: pick(["morning", "evening", "both"] as ShiftChoice[]),
      startDate,
      endDate: rng() < 0.85 ? addDays(startDate, int(10, 90)) : null,
      away,
      leave: rng() < (tight ? 0.5 : 0.2) ? Array.from({ length: tight ? int(1, 4) : 1 }, () => addDays(today, int(0, 14))) : [],
      required,
      done: int(0, required),
      inFlight: rng() < 0.2 ? 1 : 0,
      expectedCasesPerVisit: rng() < 0.2 ? pick([1, 1.5, 2, 3]) : null,
      teamId: pick(teams),
      recentAutoMoves: int(0, 3),
      recentlyFreed: rng() < 0.2 ? [addDays(today, int(0, 10))] : [],
    });
    students.push(st);
    // Some existing days, including pinned, admin, logged, past and duplicates.
    for (let k = int(0, 6); k > 0; k--) {
      const date = addDays(today, int(-7, horizon));
      if (weekday(date) === 0) continue;
      current.push(
        day(`r${rowId++}`, id, date, pick(["morning", "evening"] as const), {
          pinned: rng() < (tight ? 0.3 : 0.1),
          logged: date < today ? rng() < 0.7 : false,
          origin: rng() < 0.05 ? "admin" : pick(["legacy", "round", "engine"] as const),
        }),
      );
    }
  }
  // A day for someone who is not on the list (it must be kept and counted).
  if (rng() < 0.3) current.push(day(`r${rowId++}`, "ghost", addDays(today, int(0, horizon)), "morning"));
  return {
    today,
    seed: int(1, 2 ** 31),
    rules: {
      holdDays: int(0, 4),
      noticeDays: int(0, 4),
      changeBudget: int(0, 3),
      minGainDays: int(1, 4),
      expectedCasesPerVisit: pick([1, 1, 2, 1.5]),
      maxPerWeek: int(2, 6),
      bump: pick(["off", "high_only"] as const),
      cohortEnd: rng() < 0.3 ? addDays(today, int(14, horizon)) : null,
    },
    sessions,
    holidays,
    cancelled,
    students,
    current,
  };
}

/** The same input with every list in a different order. */
export function shuffled(input: EngineInput, seed: number): EngineInput {
  const rng = mulberry32(seed);
  const mix = <T>(xs: readonly T[]): T[] => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  };
  return { ...input, sessions: mix(input.sessions), students: mix(input.students).map((s) => ({ ...s, away: mix(s.away) })), current: mix(input.current) };
}

/**
 * An overbooked pile-up: the crowded cohort, but every student holds up to 5
 * existing days, often both times of day on one date, about 30 percent pinned,
 * on sessions of 0 to 2 seats. Many sessions start over their seats.
 */
export function pileUpCohort(seed: number): EngineInput {
  const input = randomCohort(seed, { tight: true });
  const rng = mulberry32((seed * 2654435761) >>> 0);
  const int = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  const dates = [...new Set(input.sessions.map((s) => s.date))].sort();
  const current: EngineDay[] = input.current.filter((d) => d.date < input.today);
  let rowId = 0;
  for (const s of input.students) {
    for (let k = int(0, 5); k > 0; k--) {
      const date = dates[int(0, Math.max(0, Math.min(dates.length - 1, 20)))];
      if (!date || weekday(date) === 0) continue;
      const pinned = rng() < 0.3;
      const batch = rng() < 0.5 ? "morning" : "evening";
      current.push(day(`p${rowId++}`, s.userId, date, batch, { pinned, origin: rng() < 0.05 ? "admin" : "engine" }));
      // A same-date pair: the other time of day too.
      if (rng() < 0.35 && k > 1) {
        current.push(day(`p${rowId++}`, s.userId, date, batch === "morning" ? "evening" : "morning", { pinned: rng() < 0.3 }));
        k--;
      }
    }
  }
  return { ...input, current };
}

/**
 * The same cohort with some students linked as travelling together (pairs and
 * groups of three), from its own random numbers so the cohort itself does not
 * change.
 */
export function withPairs(input: EngineInput, seed: number): EngineInput {
  const rng = mulberry32((seed * 40503 + 17) >>> 0);
  const ids = [...input.students].map((s) => s.userId).sort();
  const pairOf = new Map<string, string>();
  let g = 0;
  for (let i = 0; i + 1 < ids.length; i++) {
    if (rng() > 0.35) continue;
    const size = rng() < 0.25 && i + 2 < ids.length ? 3 : 2;
    for (let k = 0; k < size; k++) pairOf.set(ids[i + k]!, `g${g}`);
    g++;
    i += size - 1;
  }
  return { ...input, students: input.students.map((s) => (pairOf.has(s.userId) ? { ...s, pairId: pairOf.get(s.userId)! } : s)) };
}
