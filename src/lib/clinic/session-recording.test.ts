import { beforeEach, describe, expect, it, vi } from "vitest";

const shared = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => shared.db, createClient: async () => shared.db }));

import type { Db } from "./data";
import { ADMIN, COHORT, opdSettings, seedOpd, sid } from "./engine/server-testkit";
import { onlyOpenRecordings, sessionRecording, writeSessionRecording } from "./session-recording";
import { getMyAttendance } from "./student";
import { instant } from "./time";

const OTHER = "c0c0c0c0-0000-4000-8000-000000000002";
const SES = "5e5e5e5e-0000-4000-8000-0000000000c1";
const DAY = "2026-12-16";
const NOW = instant("2026-12-17", "10:00");
const les = (n: number) => `1e551e55-0000-4000-8000-00000000000${n}`;
type Row = Record<string, unknown>;
type World = Db & { tables: Record<string, Row[]>; missing: Set<string> };

function world(session: Row = {}, column = true): World {
  const lesson = (n: number, over: Row = {}) => ({ id: les(n), title: `Lecture ${n}`, week: 1, order_index: n, status: "unlocked", course_id: "k", video_storage_path: "v", courses: { title: "Foundations", is_published: true }, ...over });
  const db = seedOpd({
    settings: opdSettings({ engine_mode: "off" }),
    missing: ["clinic_opd_rounds", "clinic_online_marks"],
    extra: {
      cohorts: [{ id: COHORT, name: "Batch 1", status: "active" }, { id: OTHER, name: "Batch 2", status: "active" }],
      clinic_sessions: [{ id: SES, title: "Mood", date: DAY, cohort_ids: [COHORT], status: "scheduled", compulsory: true, kind: "class", start_time: "11:00:00", end_time: "13:00:00", online_link: null, place: null, note: null, moved_from: null, origin: "one_off", slot_id: null, ...(column ? { recording_lesson_id: null } : {}), ...session }],
      clinic_attendance: [],
      // 1 to 3 are open, 4 is hidden, 5 has no video, 6 sits in a closed course, 7 belongs to the other batch only.
      lessons: [lesson(1), lesson(2), lesson(3), lesson(4, { status: "hidden" }), lesson(5, { video_storage_path: null }), lesson(6, { courses: { title: "Draft", is_published: false } }), lesson(7)],
      lesson_cohorts: [...[1, 2, 3, 4, 5, 6].map((n) => ({ lesson_id: les(n), cohort_id: COHORT })), { lesson_id: les(1), cohort_id: OTHER }, { lesson_id: les(7), cohort_id: OTHER }],
      lesson_grants: [],
      media_assets: [{ lesson_id: les(1), created_at: "2026-12-16T15:00:00Z" }, { lesson_id: les(2), created_at: "2026-12-01T15:00:00Z" }],
    },
  }) as unknown as World;
  shared.db = db;
  return db;
}
const mine = async (db: World, user = sid(0)) => (await getMyAttendance(db, user, null, NOW)).sessions.find((s) => s.id === SES);

describe("the recording of a class", () => {
  beforeEach(() => void (shared.db = null));

  it("offers the open lectures of the batch, newest first, saves one, and takes it away again", async () => {
    const db = world();
    const page = await sessionRecording(db, SES, true, NOW);
    expect(page).toMatchObject({ ready: true, linked: null });
    expect(page.lectures.map((l) => l.id)).toEqual([les(1), les(2), les(3)]);
    expect((await mine(db))).not.toHaveProperty("recordingLessonId");
    expect((await writeSessionRecording(db, SES, les(2), NOW)).linked).toEqual({ id: les(2), title: "Lecture 2" });
    expect((await mine(db))?.recordingLessonId).toBe(les(2));
    expect((await writeSessionRecording(db, SES, null, NOW)).linked).toBeNull();
    expect(await mine(db)).not.toHaveProperty("recordingLessonId");
  });

  it("refuses a lecture that is not there, closed, or of another batch", async () => {
    const db = world();
    for (const n of [4, 5, 6, 7, 9]) await expect(writeSessionRecording(db, SES, les(n), NOW)).rejects.toMatchObject({ code: "conflict", details: { reason: "not_open" } });
    expect(db.tables.clinic_sessions![0]!.recording_lesson_id).toBeNull();
  });

  it("several batches: says who can open it, and the others get no link", async () => {
    const db = world({ cohort_ids: [COHORT, OTHER] });
    db.tables.cohort_members!.find((m) => m.user_id === sid(1))!.cohort_id = OTHER;
    const page = await writeSessionRecording(db, SES, les(2), NOW);
    expect(page.linked).toMatchObject({ id: les(2), only: ["Batch 1"] });
    expect(page.lectures.find((l) => l.id === les(1))).not.toHaveProperty("only");
    expect(page.lectures.find((l) => l.id === les(7))?.only).toEqual(["Batch 2"]);
    const row = [{ id: SES, recordingLessonId: les(2) }];
    expect(await onlyOpenRecordings(db, sid(0), row)).toEqual(row);
    expect(await onlyOpenRecordings(db, sid(1), row)).toEqual([{ id: SES }]);
  });

  it("hidden or deleted later, or not readable: no dead link for a student, and the admin reads why", async () => {
    const db = world({ recording_lesson_id: les(2) });
    expect((await mine(db))?.recordingLessonId).toBe(les(2));
    db.tables.lessons!.find((l) => l.id === les(2))!.status = "hidden";
    expect(await mine(db)).not.toHaveProperty("recordingLessonId");
    expect((await sessionRecording(db, SES, false, NOW)).linked).toEqual({ id: les(2), title: "Lecture 2", closed: true });
    db.tables.lessons = db.tables.lessons!.filter((l) => l.id !== les(2));
    expect(await mine(db)).not.toHaveProperty("recordingLessonId");
    expect((await sessionRecording(db, SES, false, NOW)).linked).toBeNull();
    db.missing.add("lessons");
    expect(await mine(db)).toBeTruthy();
    expect(await mine(db)).not.toHaveProperty("recordingLessonId");
  });

  it("shows nothing before the database step, for an OPD, a cancelled session, or one that is not over", async () => {
    const shown = async (db: World, now = NOW) => (await sessionRecording(db, SES, true, now)).ready;
    expect(await shown(world({}, false))).toBe(false);
    await expect(writeSessionRecording(world({}, false), SES, les(1), NOW)).rejects.toMatchObject({ code: "unavailable" });
    expect(await shown(world({ kind: "opd_morning" }))).toBe(false);
    await expect(writeSessionRecording(world({ kind: "opd_morning" }), SES, les(1), NOW)).rejects.toMatchObject({ code: "conflict" });
    expect(await shown(world({ status: "cancelled" }))).toBe(false);
    expect(await shown(world(), instant(DAY, "12:00"))).toBe(false);
    await expect(writeSessionRecording(world(), SES, les(1), instant(DAY, "12:00"))).rejects.toMatchObject({ code: "conflict" });
    // Ended earlier by hand: it is over.
    expect(await shown(world({ tracking_started_at: new Date(instant(DAY, "11:00")).toISOString(), tracking_started_by: ADMIN, tracking_stopped_at: null, tracking_ended_at: new Date(instant(DAY, "11:50")).toISOString() }), instant(DAY, "12:00"))).toBe(true);
  });
});
