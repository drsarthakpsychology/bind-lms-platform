import { describe, expect, it } from "vitest";
import { allowsFor, canSend, dueFrom, isClosed, kindOf, legacyStatus, quizAttempts, resubmitOf, rowStatus, SEND_MESSAGES, stateOf, submissionTypeFor, wireSubmissionType, type TaskKind } from "./task";
import { countWords, wordProblem } from "./words";

const NOW = Date.parse("2026-12-13T10:00:00Z");
const PAST = "2026-12-12T10:00:00Z";
const FUTURE = "2026-12-14T10:00:00Z";
const task = (over: Partial<{ kind: TaskKind; resubmit: "until_accepted" | "once" | "never"; dueAt: string | null; allowLate: boolean }> = {}) => ({ kind: "linkedin" as TaskKind, resubmit: "until_accepted" as const, dueAt: null, allowLate: true, ...over });

describe("kindOf and submissionTypeFor", () => {
  it("reads every kind token", () => {
    for (const k of ["linkedin", "link", "text", "file", "quiz"] as const) expect(kindOf(k).kind).toBe(k);
  });
  it("old and unknown values are file tasks", () => {
    expect(kindOf("pdf,docx").kind).toBe("file");
    expect(kindOf("text,file").kind).toBe("file");
    expect(kindOf("audio").kind).toBe("file");
    expect(kindOf(null).kind).toBe("file");
    expect(kindOf("").kind).toBe("file");
    expect(kindOf("poster").kind).toBe("file");
  });
  it("custom keeps its ticked parts, text when none", () => {
    expect(kindOf("custom,link,file")).toEqual({ kind: "custom", parts: ["link", "file"] });
    expect(kindOf("custom")).toEqual({ kind: "custom", parts: ["text"] });
    expect(submissionTypeFor("custom", ["file", "text"])).toBe("custom,text,file");
    expect(submissionTypeFor("custom", [])).toBe("custom,text");
    expect(submissionTypeFor("linkedin")).toBe("linkedin");
  });
  it("stored values fit the live check", () => {
    for (const v of [submissionTypeFor("custom", ["text", "link", "file"]), submissionTypeFor("quiz")]) expect(v).toMatch(/^[a-z]+(,[a-z]+)*$/);
  });
  it("allows", () => {
    expect(allowsFor("linkedin", [])).toEqual(["link"]);
    expect(allowsFor("quiz", [])).toEqual([]);
    expect(allowsFor("custom", ["file", "link"])).toEqual(["link", "file"]);
  });
  it("older app builds see text for link kinds", () => {
    expect(wireSubmissionType("linkedin", ["link"], "linkedin")).toBe("text");
    expect(wireSubmissionType("link", ["link"], "link")).toBe("text");
    expect(wireSubmissionType("custom", ["file"], "custom,file")).toBe("file");
    expect(wireSubmissionType("custom", ["link", "file"], "custom,link,file")).toBe("text");
    expect(wireSubmissionType("file", ["file"], "audio")).toBe("audio");
    expect(wireSubmissionType("file", ["file"], "pdf,docx")).toBe("file");
  });
});

describe("states, one per status row", () => {
  const rows: [status: string | null, state: string, legacy: string | null, row: string][] = [
    [null, "not_done", null, "not_started"],
    ["pending_review", "sent", "pending_review", "submitted"],
    ["redo", "redo", "returned", "not_started"],
    ["approved", "accepted", "approved", "graded"],
    ["returned", "returned", "returned", "graded"],
    ["rejected", "rejected", "returned", "graded"],
  ];
  it.each(rows)("%s", (status, state, legacy, row) => {
    const s = stateOf(status);
    expect(s).toBe(state);
    if (s !== "not_done") expect(legacyStatus(s)).toBe(legacy);
    expect(rowStatus(s)).toBe(row);
  });
});

describe("canSend", () => {
  it("first send: open, or closed after the due time when late is not taken", () => {
    expect(canSend(task(), null, NOW)).toEqual({ ok: true, late: false });
    expect(canSend(task({ dueAt: PAST }), null, NOW)).toEqual({ ok: true, late: true });
    expect(canSend(task({ dueAt: PAST, allowLate: false }), null, NOW)).toMatchObject({ ok: false, message: SEND_MESSAGES.closed });
    expect(canSend(task({ dueAt: FUTURE, allowLate: false }), null, NOW)).toEqual({ ok: true, late: false });
  });
  it("sent: change until accepted, once, or never", () => {
    expect(canSend(task(), { status: "pending_review" }, NOW).ok).toBe(true);
    expect(canSend(task({ resubmit: "once" }), { status: "pending_review", resends: 0 }, NOW).ok).toBe(true);
    expect(canSend(task({ resubmit: "once" }), { status: "pending_review", resends: 1 }, NOW)).toMatchObject({ ok: false, message: SEND_MESSAGES.once });
    expect(canSend(task({ resubmit: "never" }), { status: "pending_review" }, NOW)).toMatchObject({ ok: false, message: SEND_MESSAGES.never });
  });
  it("redo always reopens, even after the due time", () => {
    expect(canSend(task({ resubmit: "never", dueAt: PAST, allowLate: false }), { status: "redo", resends: 3 }, NOW)).toEqual({ ok: true, late: true });
  });
  it("accepted, rejected and returned are locked", () => {
    expect(canSend(task(), { status: "approved" }, NOW)).toMatchObject({ ok: false, message: SEND_MESSAGES.accepted });
    expect(canSend(task(), { status: "rejected" }, NOW)).toMatchObject({ ok: false, message: SEND_MESSAGES.rejected });
    expect(canSend(task(), { status: "returned" }, NOW)).toMatchObject({ ok: false, message: SEND_MESSAGES.returned });
  });
  it("quiz: one attempt, two with once", () => {
    expect(quizAttempts("until_accepted")).toBe(1);
    expect(canSend(task({ kind: "quiz" }), { status: "approved", resends: 0 }, NOW)).toMatchObject({ ok: false, message: SEND_MESSAGES.quizDone });
    expect(canSend(task({ kind: "quiz", resubmit: "once" }), { status: "approved", resends: 0 }, NOW).ok).toBe(true);
    expect(canSend(task({ kind: "quiz", resubmit: "once" }), { status: "approved", resends: 1 }, NOW).ok).toBe(false);
    expect(canSend(task({ kind: "quiz" }), { status: "redo" }, NOW).ok).toBe(true);
  });
  it("locked messages read as conflicts for the app (submitError)", () => {
    for (const m of [SEND_MESSAGES.accepted, SEND_MESSAGES.rejected, SEND_MESSAGES.returned, SEND_MESSAGES.never, SEND_MESSAGES.once, SEND_MESSAGES.quizDone]) expect(m).toMatch(/can't be edited/);
  });
  it("student text has no dashes", () => {
    for (const m of Object.values(SEND_MESSAGES)) expect(m).not.toMatch(/[–—]/);
  });
});

describe("time", () => {
  it("dueFrom", () => {
    expect(dueFrom(NOW, 72)).toBe("2026-12-16T10:00:00.000Z");
    expect(dueFrom(NOW, null)).toBeNull();
    expect(dueFrom(NOW, 0)).toBeNull();
    expect(dueFrom(new Date(NOW), 1.5)).toBe("2026-12-13T11:30:00.000Z");
  });
  it("isClosed", () => {
    expect(isClosed({ dueAt: PAST, allowLate: false }, NOW)).toBe(true);
    expect(isClosed({ dueAt: PAST, allowLate: true }, NOW)).toBe(false);
    expect(isClosed({ dueAt: null, allowLate: false }, NOW)).toBe(false);
  });
  it("resubmitOf defaults", () => {
    expect(resubmitOf("once")).toBe("once");
    expect(resubmitOf("sometimes")).toBe("until_accepted");
    expect(resubmitOf(undefined)).toBe("until_accepted");
  });
});

describe("words", () => {
  it("counts words in any script, keeps joined words whole", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("  Hello,   world!  ")).toBe(2);
    expect(countWords("It's a well-known fact.")).toBe(4);
    expect(countWords("मनोविज्ञान एक विज्ञान है")).toBe(4);
    expect(countWords("2026 was good")).toBe(3);
  });
  it("limits", () => {
    expect(wordProblem("one two three", { minWords: 5 })).toMatch(/Write a little more/);
    expect(wordProblem("one two three", { maxWords: 2 })).toMatch(/too long/);
    expect(wordProblem("one two three", { minWords: 3, maxWords: 3 })).toBeNull();
    expect(wordProblem("x", {})).toBeNull();
  });
});
