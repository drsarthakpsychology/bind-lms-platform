import { describe, expect, it } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";
import {
  BUILT_IN_TASK_DEFAULT,
  TASK_DEFAULT_KEY,
  cleanTaskSetup,
  formatDueIST,
  fromIstInput,
  istInputValue,
  lectureIsOpen,
  resolveDue,
  loadTaskDefault,
  saveTaskDefault,
  setupFromDefault,
  takesWords,
  taskDefaultFrom,
} from "./task-default";
import { DEFAULT_TASK_INSTRUCTIONS, TASK_KINDS } from "./task";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const asDb = (db: ReturnType<typeof makeTestDb>) => db as any;

describe("the built-in default", () => {
  it("is on, LinkedIn, 72 hours, late allowed, must do, no lock", () => {
    expect(BUILT_IN_TASK_DEFAULT).toMatchObject({ on: true, kind: "linkedin", dueHours: 72, allowLate: true, required: true, lockWatched: false });
    expect(BUILT_IN_TASK_DEFAULT.instructions).toBe(DEFAULT_TASK_INSTRUCTIONS.linkedin);
  });
  it("odd saved values fall back field by field", () => {
    expect(taskDefaultFrom(null)).toEqual(BUILT_IN_TASK_DEFAULT);
    expect(taskDefaultFrom("x")).toEqual(BUILT_IN_TASK_DEFAULT);
    const d = taskDefaultFrom({ on: false, kind: "quiz", dueHours: -4, allowLate: "yes" });
    expect(d.on).toBe(false);
    expect(d.kind).toBe("linkedin"); // a quiz can't be the default
    expect(d.dueHours).toBeNull();
    expect(d.allowLate).toBe(true);
  });
  it("keeps a saved text default with its own instructions", () => {
    const d = taskDefaultFrom({ kind: "text", instructions: "  Write it.  ", dueHours: 48 });
    expect(d).toMatchObject({ kind: "text", instructions: "Write it.", dueHours: 48 });
    expect(taskDefaultFrom({ kind: "file" }).instructions).toBe(DEFAULT_TASK_INSTRUCTIONS.file);
  });
});

describe("load and save the default", () => {
  it("no row: the built-in default", async () => {
    expect(await loadTaskDefault(asDb(makeTestDb({ admin_settings: [] })))).toEqual(BUILT_IN_TASK_DEFAULT);
  });
  it("no table: the built-in default", async () => {
    expect(await loadTaskDefault(asDb(makeTestDb({}, ["admin_settings"])))).toEqual(BUILT_IN_TASK_DEFAULT);
  });
  it("saves, then loads what was saved", async () => {
    const db = makeTestDb({ admin_settings: [] });
    const r = await saveTaskDefault(asDb(db), { on: true, kind: "custom", parts: ["link", "file"], dueHours: 24, allowLate: false, required: false, lockWatched: true, instructions: "Do it." }, "me");
    expect(r.error).toBeNull();
    expect(db.tables.admin_settings[0]).toMatchObject({ key: TASK_DEFAULT_KEY, updated_by: "me" });
    const back = await loadTaskDefault(asDb(db));
    expect(back).toMatchObject({ kind: "custom", parts: ["link", "file"], dueHours: 24, allowLate: false, required: false, lockWatched: true });
  });
  it("a custom default with nothing ticked is refused", async () => {
    const db = makeTestDb({ admin_settings: [] });
    const r = await saveTaskDefault(asDb(db), { kind: "custom", parts: [] }, "me");
    expect(r.error).toMatch(/Tick/);
    expect(db.tables.admin_settings).toHaveLength(0);
  });
  it("no table on save: a plain sentence", async () => {
    const r = await saveTaskDefault(asDb(makeTestDb({}, ["admin_settings"])), BUILT_IN_TASK_DEFAULT, "me");
    expect(r.error).toBe("Couldn't save the default. Try again.");
  });
});

describe("cleanTaskSetup", () => {
  const base = () => ({ ...setupFromDefault(BUILT_IN_TASK_DEFAULT) });
  it("each kind is accepted with its defaults", () => {
    for (const kind of TASK_KINDS) {
      const s = { ...base(), kind, instructions: DEFAULT_TASK_INSTRUCTIONS[kind], parts: ["text" as const], quiz: kind === "quiz" ? [{ id: "a", q: "Q?", options: ["x", "y"], answer: 1, why: "" }] : [] };
      const r = cleanTaskSetup(s);
      expect(r.ok, kind).toBe(true);
    }
  });
  it("off needs nothing and never locks watching", () => {
    const r = cleanTaskSetup({ ...base(), on: false, instructions: "", lockWatched: true });
    expect(r).toMatchObject({ ok: true, task: { on: false, lockWatched: false } });
  });
  it("instructions are needed when on", () => {
    expect(cleanTaskSetup({ ...base(), instructions: "  " })).toEqual({ ok: false, error: "Add instructions for the task, or choose No task." });
  });
  it("custom needs a tick", () => {
    expect(cleanTaskSetup({ ...base(), kind: "custom", parts: [] })).toMatchObject({ ok: false });
  });
  it("word limits only for text kinds, and min not above max", () => {
    expect(cleanTaskSetup({ ...base(), kind: "text", minWords: 300, maxWords: 100 })).toMatchObject({ ok: false });
    expect(cleanTaskSetup({ ...base(), kind: "text", minWords: 1.5 })).toMatchObject({ ok: false });
    const li = cleanTaskSetup({ ...base(), minWords: 100 });
    expect(li.ok && li.task.minWords).toBeNull();
    expect(takesWords("custom", ["text"])).toBe(true);
    expect(takesWords("custom", ["link"])).toBe(false);
  });
  it("marks 1 to 1000 or empty", () => {
    expect(cleanTaskSetup({ ...base(), maxMarks: 0 })).toMatchObject({ ok: false });
    expect(cleanTaskSetup({ ...base(), maxMarks: 1001 })).toMatchObject({ ok: false });
    const r = cleanTaskSetup({ ...base(), maxMarks: 10 });
    expect(r.ok && r.task.maxMarks).toBe(10);
  });
  it("a quiz with an unpicked answer names the question", () => {
    const r = cleanTaskSetup({ ...base(), kind: "quiz", quiz: [{ id: "a", q: "Q?", options: ["x", "y"], answer: null, why: "" }] });
    expect(r).toEqual({ ok: false, error: "Pick the right option for question 1." });
    expect(cleanTaskSetup({ ...base(), kind: "quiz", quiz: [] })).toEqual({ ok: false, error: "Add at least one question." });
  });
  it("a moved due time is kept, a bad one refused, a cleared one is no due time", () => {
    const ok = cleanTaskSetup({ ...base(), dueMoved: true, dueAt: "2026-12-20T10:00:00.000Z" });
    expect(ok.ok && ok.task.dueAt).toBe("2026-12-20T10:00:00.000Z");
    expect(cleanTaskSetup({ ...base(), dueMoved: true, dueAt: "soon" })).toMatchObject({ ok: false });
    const none = cleanTaskSetup({ ...base(), dueMoved: true, dueAt: null });
    expect(none.ok && none.task.dueAt).toBeNull();
  });
  it("prompts are trimmed and empties dropped", () => {
    const r = cleanTaskSetup({ ...base(), prompts: [" One ", "", "Two"] });
    expect(r.ok && r.task.prompts).toEqual(["One", "Two"]);
  });
});

describe("India time", () => {
  it("formats and round-trips the datetime box", () => {
    const iso = "2026-12-17T10:00:00.000Z"; // 3:30 pm in India
    expect(formatDueIST(iso)).toBe("Thu 17 Dec, 3:30 pm");
    expect(istInputValue(iso)).toBe("2026-12-17T15:30");
    expect(fromIstInput("2026-12-17T15:30")).toBe(iso);
    expect(fromIstInput("nope")).toBeNull();
  });
});

describe("resolveDue", () => {
  const NOW = Date.parse("2026-12-14T04:30:00.000Z");
  const base = { moved: false, dueAt: null, hours: 72, lectureOpen: true, goingLive: true, existingDue: null, hadPending: false, now: NOW };
  it("open lecture going live: now plus hours", () => {
    expect(resolveDue(base)).toEqual({ dueAt: "2026-12-17T04:30:00.000Z", pendingHours: null });
  });
  it("locked lecture: no date, hours wait", () => {
    expect(resolveDue({ ...base, lectureOpen: false })).toEqual({ dueAt: null, pendingHours: 72 });
  });
  it("moved by hand wins", () => {
    expect(resolveDue({ ...base, lectureOpen: false, moved: true, dueAt: "2026-12-30T00:00:00.000Z" })).toEqual({ dueAt: "2026-12-30T00:00:00.000Z", pendingHours: null });
  });
  it("already live keeps its date; a clock that never started starts now", () => {
    expect(resolveDue({ ...base, goingLive: false, existingDue: "2026-12-20T00:00:00.000Z" }).dueAt).toBe("2026-12-20T00:00:00.000Z");
    expect(resolveDue({ ...base, goingLive: false, hadPending: true }).dueAt).toBe("2026-12-17T04:30:00.000Z");
  });
  it("open means not hidden and not Yet to be live", () => {
    expect([lectureIsOpen("unlocked"), lectureIsOpen(null), lectureIsOpen("live"), lectureIsOpen("hidden")]).toEqual([true, true, false, false]);
  });
});
