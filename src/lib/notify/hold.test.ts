import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { Db } from "@/lib/clinic/data";
import { keepNotice, type HeldNotice } from "./capture";
import { HOLD_MS, askedLong, holdDecision, sendDueHeld, sendHeld, undoHeld } from "./hold";

const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
const RIYA = "11111111-1111-4111-8111-111111111111";
const DEV = "11111111-1111-4111-8111-111111111112";
const NOW = Date.parse("2026-12-30T08:50:00Z");
const note = (userIds: string[], title: string): HeldNotice => ({ via: "clinic", input: { userIds, title, text: title, sentBy: ADMIN } });

let sent: string[];
const send = async (n: HeldNotice) => void sent.push(`${n.input.title}: ${[...n.input.userIds].map((u) => (u === RIYA ? "Riya" : "Dev")).join(" ")}`);
beforeEach(() => void (sent = []));

function world(missing: string[] = []) {
  const db = makeTestDb({ notice_holds: [] }, missing);
  const decide = () => holdDecision(db as unknown as Db, { adminId: ADMIN, itemKey: "leave:1", userId: () => RIYA, undo: () => ({ back: 1 }) }, async () => (keepNotice(note([RIYA], "Approved")), keepNotice(note([DEV], "Your day changed")), "ok"), NOW, { send, schedule: () => undefined });
  return { db: db as unknown as Db, rows: () => db.tables.notice_holds!, decide };
}

describe("ten seconds before anybody is told", () => {
  it("waits longer when the phone shows Undo for thirty seconds", async () => {
    const w = world();
    const r = await holdDecision(w.db, { adminId: "a", itemKey: "k", userId: () => "u", undo: () => ({}) }, async () => "ok", NOW, { schedule: () => undefined, long: true });
    expect(r.hold).toMatchObject({ seconds: 30 });
    expect(Date.parse(String(w.rows()[0]!.send_after)) - NOW).toBe(32_000);
    expect(askedLong(new Request("https://x.test/decide?undo=30"))).toBe(true);
    expect(askedLong(new Request("https://x.test/decide"))).toBe(false);
  });

  it("nothing goes out at once; it goes out once, and the words are not kept", async () => {
    const w = world();
    const r = await w.decide();
    expect(r).toMatchObject({ result: "ok", hold: { seconds: 10 } });
    expect(sent).toEqual([]);
    expect(w.rows()[0]!.send_after).toBe(new Date(NOW + HOLD_MS).toISOString());
    expect(await Promise.all([sendHeld(w.db, r.hold!.id, send), sendHeld(w.db, r.hold!.id, send)])).toEqual([true, false]);
    expect(sent).toEqual(["Approved: Riya", "Your day changed: Dev"]);
    expect(w.rows()[0]).toMatchObject({ state: "sent", notices: [] });
  });

  it("Undo: the student never hears, someone whose day really changed still does", async () => {
    const w = world();
    const { hold } = await w.decide();
    const r = await undoHeld(w.db, ADMIN, hold!.id, async (u) => (keepNotice(note([RIYA], "Waiting again")), { result: u, everyone: false }), send);
    expect(r).toEqual({ result: { back: 1 }, itemKey: "leave:1" });
    expect(sent).toEqual(["Your day changed: Dev"]);
    expect(await sendHeld(w.db, hold!.id, send)).toBe(false);
  });

  it("Undo that puts everybody back tells nobody", async () => {
    const w = world();
    const { hold } = await w.decide();
    await undoHeld(w.db, ADMIN, hold!.id, async () => ({ result: 1, everyone: true }), send);
    expect(sent).toEqual([]);
  });

  it("too late, or another admin: refused, and nothing is taken back", async () => {
    const w = world();
    const { hold } = await w.decide();
    const back = vi.fn();
    await expect(undoHeld(w.db, DEV, hold!.id, back, send)).rejects.toMatchObject({ code: "conflict" });
    await sendHeld(w.db, hold!.id, send);
    await expect(undoHeld(w.db, ADMIN, hold!.id, back, send)).rejects.toMatchObject({ code: "conflict", details: { told: true } });
    expect(back).not.toHaveBeenCalled();
  });

  it("an Undo that cannot be done leaves the decision, so the student is told", async () => {
    const w = world();
    const { hold } = await w.decide();
    await expect(undoHeld(w.db, ADMIN, hold!.id, async () => Promise.reject(new Error("no seat")), send)).rejects.toThrow("no seat");
    expect(sent).toEqual(["Approved: Riya", "Your day changed: Dev"]);
  });

  it("before the database step they are told at once and there is no Undo", async () => {
    const w = world(["notice_holds"]);
    expect((await w.decide()).hold).toBeNull();
    expect(sent).toHaveLength(2);
    expect(await sendDueHeld(w.db, NOW + 60_000, send)).toBe(0);
  });

  it("a decision that stops half way still says what it had to say", async () => {
    const w = world();
    await expect(holdDecision(w.db, { adminId: ADMIN, itemKey: "leave:1", userId: () => RIYA, undo: () => null }, async () => (keepNotice(note([RIYA], "Approved")), Promise.reject(new Error("schedule"))), NOW, { send })).rejects.toThrow("schedule");
    expect(sent).toEqual(["Approved: Riya"]);
  });

  it("what a stopped server left behind is sent by the next look, not earlier", async () => {
    const w = world();
    await w.decide();
    expect(await sendDueHeld(w.db, NOW + HOLD_MS + 1000, send)).toBe(0);
    expect(await sendDueHeld(w.db, NOW + HOLD_MS + 9000, send)).toBe(1);
    expect(sent).toHaveLength(2);
  });
});
