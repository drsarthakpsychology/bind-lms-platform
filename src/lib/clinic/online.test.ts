import { describe, expect, it } from "vitest";
import { summarize } from "./attendance";
import { askUntil, checkAsk, markDue, onlineAttendance, pairKey, planAssign, ruleProblem, sessionsForRule } from "./online";
import type { SessionRow } from "./types";

const C = "c1";
const row = (id: string, date: string, over: Partial<SessionRow> = {}): SessionRow => ({
  id, cohort_ids: [C], slot_id: null, date, start_time: "10:00:00", end_time: "12:00:00", kind: "class", title: `Class ${id}`,
  place: null, online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null, ...over,
});
const at = (iso: string) => Date.parse(iso);
const none = new Set<string>();

describe("online attendance rules", () => {
  it("a student may ask until exactly 2 days after the class ends", () => {
    const s = row("a", "2026-11-14");
    expect(new Date(askUntil(s)).toISOString()).toBe("2026-11-16T06:30:00.000Z");
    const ask = (now: number) => checkAsk({ ids: ["a"], sessions: new Map([["a", s]]), cohortId: C, now, asked: none, declined: none, marked: none, attended: none, onLeave: none });
    expect(ask(at("2026-11-16T06:30:00.000Z")).ok).toBe(true);
    expect(ask(at("2026-11-16T06:30:01.000Z"))).toMatchObject({ ok: false, message: expect.stringMatching(/more than 2 days/) });
  });

  it("refuses OPD, optional, cancelled, attended, on leave, asked or declined classes, each in words", () => {
    const base = { cohortId: C, now: at("2026-11-14T00:00:00Z"), asked: none, declined: none, marked: none, attended: none, onLeave: none };
    const one = (s: SessionRow, extra: Partial<typeof base> = {}) => checkAsk({ ...base, ...extra, ids: [s.id], sessions: new Map([[s.id, s]]) });
    expect(one(row("o", "2026-11-14", { kind: "opd_morning" }))).toMatchObject({ ok: false, message: expect.stringMatching(/not an in-person class/) });
    expect(one(row("p", "2026-11-14", { compulsory: false }))).toMatchObject({ ok: false, message: expect.stringMatching(/optional/) });
    expect(one(row("c", "2026-11-14", { status: "cancelled" }))).toMatchObject({ ok: false, message: expect.stringMatching(/cancelled/) });
    expect(one(row("x", "2026-11-14"), { attended: new Set(["x"]) })).toMatchObject({ ok: false, message: expect.stringMatching(/present in person/) });
    expect(one(row("x", "2026-11-14"), { onLeave: new Set(["x"]) })).toMatchObject({ ok: false, message: expect.stringMatching(/leave/) });
    expect(one(row("x", "2026-11-14"), { asked: new Set(["x"]) })).toMatchObject({ ok: false, message: expect.stringMatching(/already asked/) });
    expect(one(row("x", "2026-11-14"), { declined: new Set(["x"]) })).toMatchObject({ ok: false, message: expect.stringMatching(/declined/) });
    expect(one(row("x", "2026-11-14", { cohort_ids: ["other"] }))).toMatchObject({ ok: false });
  });

  it("a held mark waits until scanning for the class has closed (60 minutes after the end), never for a cancelled class", () => {
    const s = row("a", "2026-11-17");
    expect(markDue(s, at("2026-11-17T06:30:00Z"))).toBe(false); // the end
    expect(markDue(s, at("2026-11-17T07:29:59Z"))).toBe(false);
    expect(markDue(s, at("2026-11-17T07:30:00Z"))).toBe(true);
    expect(markDue({ ...s, status: "cancelled" }, at("2026-12-01T00:00:00Z"))).toBe(false);
  });

  it("the online row: in at the start, out at the end, online, by who gave it", () => {
    expect(onlineAttendance({ id: "m", session_id: "a", user_id: "u", granted_by: "admin" }, row("a", "2026-11-17"), "now")).toMatchObject({
      in_at: "2026-11-17T04:30:00.000Z", out_at: "2026-11-17T06:30:00.000Z", mode: "online", online_mark_id: "m", marked_by: "admin", in_method: "manual",
    });
  });

  it("a weekday rule picks in-person classes on those days only, between both dates", () => {
    const list = [row("mon", "2026-11-16"), row("tue", "2026-11-17"), row("tue2", "2026-11-24"), row("tueOpd", "2026-11-24", { kind: "opd_morning" }), row("tueGone", "2026-12-01", { status: "cancelled" }), row("tue4", "2026-12-08")];
    expect(sessionsForRule(list, C, { weekdays: [2], from: "2026-11-16", to: "2026-12-01" }).map((s) => s.id)).toEqual(["tue", "tue2"]);
    expect(ruleProblem({ weekdays: [], from: "2026-11-16", to: "2026-11-17" })).toMatch(/weekday/);
    expect(ruleProblem({ weekdays: [1], from: "2026-11-17", to: "2026-11-16" })).toMatch(/before/);
    expect(ruleProblem({ weekdays: [1], from: "2026-01-01", to: "2026-12-31" })).toMatch(/six months/);
  });

  it("planning an assign skips pairs already online, attended in person or on leave", () => {
    const s = [row("a", "2026-11-17"), row("b", "2026-11-24")];
    const p = planAssign({ userIds: ["u", "v"], sessions: s, marked: new Set([pairKey("a", "u")]), attended: new Set([pairKey("a", "v")]), onLeave: new Set([pairKey("b", "v")]) });
    expect(p).toMatchObject({ already: 1, inPerson: 1, onLeave: 1 });
    expect(p.make.map((m) => `${m.session.id}|${m.userId}`)).toEqual(["b|u"]);
  });

  it("online present is full present in the percentage, and only adds the online count", () => {
    const plain = summarize([{ status: "present", required: true, minutes: 120 }, { status: "absent", required: true, minutes: null }]);
    const online = summarize([{ status: "present", required: true, minutes: 120, online: true }, { status: "absent", required: true, minutes: null }]);
    expect(online.percent).toBe(plain.percent);
    expect(online).toEqual({ ...plain, online: 1 });
    expect("online" in plain).toBe(false);
  });
});
