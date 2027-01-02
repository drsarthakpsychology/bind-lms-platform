import type { ClinicBatch, ClinicKind, ClinicSession, ClinicSlot } from "@/lib/app-api/contract";
import { dateRange, hhmm, weekday } from "./time";
import type { SessionRow, SlotRow } from "./types";

/** The OPD batch a session kind belongs to (null for classes). */
export function batchOfKind(kind: ClinicKind): ClinicBatch | null {
  return kind === "opd_morning" ? "morning" : kind === "opd_evening" ? "evening" : null;
}

export function isOpd(kind: ClinicKind): boolean {
  return batchOfKind(kind) !== null;
}

export function toSlot(r: SlotRow): ClinicSlot {
  return {
    id: r.id,
    cohortIds: r.cohort_ids,
    weekday: r.weekday,
    start: hhmm(r.start_time),
    end: hhmm(r.end_time),
    kind: r.kind,
    title: r.title,
    place: r.place,
    onlineLink: r.online_link,
    compulsory: r.compulsory,
    validFrom: r.valid_from,
    validTo: r.valid_to,
    active: r.active,
  };
}

export function toSession(r: SessionRow): ClinicSession {
  return {
    id: r.id,
    cohortIds: r.cohort_ids,
    date: r.date,
    start: hhmm(r.start_time),
    end: hhmm(r.end_time),
    kind: r.kind,
    title: r.title,
    place: r.place,
    onlineLink: r.online_link,
    compulsory: r.compulsory,
    status: r.status,
    origin: r.origin,
    note: r.note,
    movedFrom: r.moved_from,
    batch: batchOfKind(r.kind),
    slotId: r.slot_id ?? null,
    ...(r.sort ? { sort: r.sort } : {}),
    ...(r.recording_lesson_id ? { recordingLessonId: r.recording_lesson_id } : {}),
  };
}

export type NewSession = Omit<SessionRow, "id">;

/**
 * The sessions the weekly timetable makes between two dates, leaving out the
 * ones already made (one per slot per day, even if the admin moved or
 * cancelled it since). Only active slots, inside their own valid dates, never on a skipped (removed) day.
 */
export function expandTimetable(slots: readonly SlotRow[], from: string, to: string, existing: readonly { slot_id: string | null; date: string }[]): { sessions: NewSession[]; skipped: number } {
  const made = new Set(existing.filter((e) => e.slot_id).map((e) => `${e.slot_id}|${e.date}`));
  const sessions: NewSession[] = [];
  let skipped = 0;
  for (const date of dateRange(from, to)) {
    const wd = weekday(date);
    for (const s of slots) {
      if (!s.active || s.weekday !== wd) continue;
      if (s.valid_from && date < s.valid_from) continue;
      if (s.valid_to && date > s.valid_to) continue;
      // A day the admin removed is never made again.
      if (s.skip_dates?.includes(date)) continue;
      if (made.has(`${s.id}|${date}`)) {
        skipped++;
        continue;
      }
      sessions.push({
        cohort_ids: [...s.cohort_ids],
        slot_id: s.id,
        date,
        start_time: hhmm(s.start_time),
        end_time: hhmm(s.end_time),
        kind: s.kind,
        title: s.title,
        place: s.place,
        online_link: s.online_link,
        compulsory: s.compulsory,
        status: "scheduled",
        origin: "timetable",
        note: null,
        moved_from: null,
        ...(s.sort ? { sort: s.sort } : {}),
      });
    }
  }
  sessions.sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time));
  return { sessions, skipped };
}

/** Sessions sorted by date then start. */
export function bySchedule<T extends { date: string; start: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}

export type TimetableConflict = { date: string; start: string; end: string; title: string; withTitle: string; withStart: string; withEnd: string };

/**
 * The sessions about to be made that clash with a session already on the
 * calendar (a one-off, or one made from another weekly slot) on the same day
 * at an overlapping time. Cancelled sessions never clash, and a slot's own
 * already-made session was left out of `generated` by expandTimetable.
 */
export function timetableConflicts(generated: readonly NewSession[], existing: readonly SessionRow[]): TimetableConflict[] {
  const byDate = new Map<string, SessionRow[]>();
  for (const e of existing) {
    if (e.status !== "scheduled") continue;
    const day = byDate.get(e.date);
    if (day) day.push(e);
    else byDate.set(e.date, [e]);
  }
  const out: TimetableConflict[] = [];
  for (const g of generated) {
    const onDay = byDate.get(g.date);
    if (!onDay) continue;
    for (const e of onDay) {
      if (e.slot_id === g.slot_id) continue;
      if (hhmm(e.start_time) < hhmm(g.end_time) && hhmm(g.start_time) < hhmm(e.end_time)) {
        out.push({ date: g.date, start: hhmm(g.start_time), end: hhmm(g.end_time), title: g.title, withTitle: e.title, withStart: hhmm(e.start_time), withEnd: hhmm(e.end_time) });
      }
    }
  }
  return out;
}
