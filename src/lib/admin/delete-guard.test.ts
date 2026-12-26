import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { countStudentWork, countWatched, guardedDelete, keptWorkLine } from "./delete-guard";
import { watchedLine } from "./watched-line";

type Row = Record<string, unknown>;

/** A small database stand-in: select (with count), in, eq, order, range, maybeSingle, insert, delete. */
function fake(tables: Record<string, Row[]>, opts: { failRead?: string; deleteError?: { code: string } } = {}) {
  const inserted: Record<string, Row[]> = {};
  const db = {
    tables,
    inserted,
    from(table: string) {
      const filters: Array<(r: Row) => boolean> = [];
      let op: "select" | "delete" | "insert" = "select";
      let head = false;
      let one = false;
      let range: [number, number] | null = null;
      let payload: Row | null = null;
      const q = {
        select(_c?: string, o: { head?: boolean } = {}) {
          if (op === "select") head = Boolean(o.head);
          return q;
        },
        eq(c: string, v: unknown) {
          filters.push((r) => r[c] === v);
          return q;
        },
        in(c: string, vs: unknown[]) {
          filters.push((r) => vs.includes(r[c]));
          return q;
        },
        order() {
          return q;
        },
        range(a: number, b: number) {
          range = [a, b];
          return q;
        },
        maybeSingle() {
          one = true;
          return q;
        },
        delete() {
          op = "delete";
          return q;
        },
        insert(p: Row) {
          op = "insert";
          payload = p;
          return q;
        },
        then(ok: (v: unknown) => unknown) {
          const rows = (tables[table] ??= []);
          const run = () => {
            if (opts.failRead === table && op === "select") return { data: null, error: { message: "down" }, count: null };
            if (op === "insert") {
              (inserted[table] ??= []).push(payload!);
              return { data: null, error: null };
            }
            const hit = rows.filter((r) => filters.every((f) => f(r)));
            if (op === "delete") {
              if (opts.deleteError) return { data: null, error: opts.deleteError };
              tables[table] = rows.filter((r) => !hit.includes(r));
              return { data: hit, error: null };
            }
            if (head) return { data: null, error: null, count: hit.length };
            if (one) return { data: hit[0] ?? null, error: null };
            return { data: range ? hit.slice(range[0], range[1] + 1) : hit, error: null };
          };
          return Promise.resolve(run()).then(ok);
        },
      };
      return q;
    },
  };
  return db;
}

const me = { id: "admin-1", email: "a@x.co" };
let tables: Record<string, Row[]>;

beforeEach(() => {
  tables = {
    courses: [{ id: "c1", title: "Psychopathology" }, { id: "c2", title: "Empty" }],
    lessons: [
      { id: "l1", course_id: "c1", title: "Memory" },
      { id: "l2", course_id: "c1", title: "Mood" },
      { id: "l3", course_id: "c2", title: "Nothing yet" },
    ],
    assignments: [
      { id: "a1", lesson_id: "l1", title: "Reflect" },
      { id: "a2", lesson_id: "l2", title: "Essay" },
      { id: "a3", lesson_id: "l3", title: "Draft" },
    ],
    submissions: [
      { id: "s1", assignment_id: "a1", user_id: "u1" },
      { id: "s2", assignment_id: "a1", user_id: "u2" },
      { id: "s3", assignment_id: "a2", user_id: "u1" },
    ],
  };
});

describe("countStudentWork", () => {
  it("counts hand-ins under a course, a lecture and a task", async () => {
    const db = fake(tables);
    expect(await countStudentWork(db, "course", "c1")).toEqual({ ok: true, handIns: 3, tasks: 2, lectures: 2 });
    expect(await countStudentWork(db, "lecture", "l2")).toEqual({ ok: true, handIns: 1, tasks: 1, lectures: 1 });
    expect(await countStudentWork(db, "task", "a1")).toEqual({ ok: true, handIns: 2, tasks: 1, lectures: 0 });
    expect(await countStudentWork(db, "course", "c2")).toEqual({ ok: true, handIns: 0, tasks: 1, lectures: 1 });
  });

  it("says it could not check when a read fails", async () => {
    expect(await countStudentWork(fake(tables, { failRead: "submissions" }), "task", "a1")).toEqual({ ok: false });
    expect(await countStudentWork(fake(tables, { failRead: "lessons" }), "course", "c1")).toEqual({ ok: false });
  });
});

describe("guardedDelete", () => {
  it("refuses a course, lecture or task with hand-ins, deletes nothing and names the safe choice", async () => {
    const db = fake(tables);
    const course = await guardedDelete(db, "course", "c1", { failed: "x", actor: me });
    expect(course.error).toBe("Students have sent 3 hand-ins in this course, so it was not deleted. To keep their work, set the course to draft instead.");
    const lecture = await guardedDelete(db, "lecture", "l2", { failed: "x", actor: me });
    expect(lecture.error).toBe("Students have sent 1 hand-in in this lecture, so it was not deleted. To keep their work, set the lecture to Hidden instead.");
    const task = await guardedDelete(db, "task", "a1", { failed: "x", actor: me });
    expect(task.error).toContain("choose No task instead");
    expect(tables.courses).toHaveLength(2);
    expect(tables.lessons).toHaveLength(3);
    expect(tables.assignments).toHaveLength(3);
    expect(db.inserted.admin_audit_log).toBeUndefined();
  });

  it("deletes when no student work exists and writes one history row", async () => {
    const db = fake(tables);
    const r = await guardedDelete(db, "course", "c2", { failed: "x", actor: me });
    expect(r.error).toBeNull();
    expect(tables.courses.map((c) => c.id)).toEqual(["c1"]);
    expect(db.inserted.admin_audit_log).toEqual([
      {
        actor_id: "admin-1",
        actor_email: "a@x.co",
        action: "course.deleted",
        target_type: "courses",
        target_id: "c2",
        details: { title: "Empty", lectures: 1, tasks: 1, handIns: 0 },
      },
    ]);
  });

  it("a watched lecture: refused until the admin was told how many watched it, then deleted and written down", async () => {
    const watched = () => ({ ...tables, progress: [
        { user_id: "u1", lesson_id: "l3", watched_seconds: 40, is_completed: false },
        { user_id: "u2", lesson_id: "l3", watched_seconds: 0, is_completed: true },
        // Opened it only, an admin, and a test account: not students who watched it.
        { user_id: "u3", lesson_id: "l3", watched_seconds: 0, is_completed: false },
        { user_id: "boss", lesson_id: "l3", watched_seconds: 90, is_completed: true },
        { user_id: "bot", lesson_id: "l3", watched_seconds: 90, is_completed: true },
        { user_id: "u1", lesson_id: "l1", watched_seconds: 9, is_completed: false },
      ],
      profiles: [{ id: "u1", role: "student" }, { id: "u2", role: "alumni" }, { id: "u3", role: "student" }, { id: "boss", role: "view_admin" }, { id: "bot", role: "student", is_test: true }],
    });
    const db = fake(watched());
    expect(await countWatched(db, "l3")).toBe(2);
    const silent = await guardedDelete(db, "lecture", "l3", { failed: "x", actor: me });
    expect(silent).toEqual({ error: "2 students have watched this lecture. Their watch record is deleted too. Nothing was deleted yet.", watched: 2 });
    // One more watched it since he was told: he is told again.
    expect((await guardedDelete(db, "lecture", "l3", { failed: "x", actor: me, toldWatched: 1 })).watched).toBe(2);
    expect(db.tables.lessons.some((l) => l.id === "l3")).toBe(true);
    expect((await guardedDelete(db, "lecture", "l3", { failed: "x", actor: me, toldWatched: 2 })).error).toBeNull();
    expect(db.inserted.admin_audit_log![0]).toMatchObject({ action: "lecture.deleted", details: { watched: 2 } });
  });

  it("a count that cannot be read deletes nothing", async () => {
    const db = fake(tables, { failRead: "progress" });
    expect(await countWatched(db, "l3")).toBeNull();
    expect((await guardedDelete(db, "lecture", "l3", { failed: "x", actor: me, toldWatched: 9 })).error).toMatch(/Could not check/);
    expect(tables.lessons).toHaveLength(3);
  });

  it("says who watched it in plain words", () => {
    expect(watchedLine(0)).toBe("No student has watched it.");
    expect(watchedLine(1)).toBe("1 student has watched it. The record that they watched it is deleted too.");
    expect(watchedLine(12)).toBe("12 students have watched it. The record that they watched it is deleted too.");
  });

  it("deletes nothing when the check cannot be read", async () => {
    const db = fake(tables, { failRead: "submissions" });
    const r = await guardedDelete(db, "task", "a3", { failed: "x", actor: me });
    expect(r.error).toBe("Could not check this task for student work, so nothing was deleted. Press Try again.");
    expect(tables.assignments).toHaveLength(3);
  });

  it("shows the same plain line when the database rule refuses (after keep_student_work.sql)", async () => {
    const db = fake(tables, { deleteError: { code: "23503" } });
    const r = await guardedDelete(db, "task", "a3", { failed: "x", actor: me });
    expect(r.error).toBe(keptWorkLine("task", null));
    expect(r.error).not.toMatch(/[–—]/);
  });

  it("uses the caller's line for any other failure", async () => {
    const db = fake(tables, { deleteError: { code: "XX000" } });
    expect((await guardedDelete(db, "lecture", "l3", { failed: "Could not delete the lesson.", actor: me })).error).toBe("Could not delete the lesson.");
  });
});
