import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));
const notice = vi.hoisted(() => ({ sent: vi.fn(async (_i: { userIds: string[]; title: string; text: string; link?: string }) => 1) }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: notice.sent }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ hiddenCohorts: new Set() }) }));

import { seedOpd, COHORT, sid } from "@/lib/clinic/engine/server-testkit";
import { adminTravel, getMyTravel, heldUpToday, saveHeldUp, saveTravel } from "@/lib/clinic/travel";
import type { Db } from "@/lib/clinic/data";
import { instant } from "@/lib/clinic/time";

const NOW = instant("2026-12-14", "09:00");
const TODAY = "2026-12-14";

const day = (user: string, date: string) => ({ id: `${user}-${date}`, cohort_id: COHORT, user_id: user, date, batch: "morning", state: "published" });
const seeded = (extra: Record<string, Record<string, unknown>[]> = {}) => seedOpd({ extra: { clinic_opd_assignments: [day(sid(0), TODAY), day(sid(0), "2026-12-16"), day(sid(1), "2026-12-17")], clinic_travel: [], clinic_opd_pairs: [], ...extra } } as never) as unknown as Db & { tables: Record<string, Record<string, unknown>[]> };
const body = (date: string) => ({ date, partner: null, returnOn: null, returnTime: null, guests: 1, note: null });

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => undefined));
afterEach(() => vi.restoreAllMocks());

describe("travel", () => {
  it("a student sees only their own days, and only those can be filled in", async () => {
    const db = seeded();
    const mine = await getMyTravel(db, sid(0), null, NOW);
    expect(mine.days.filter((d) => d.title.includes("OPD")).map((d) => d.date)).toEqual([TODAY, "2026-12-16"]);
    await expect(saveTravel(db, sid(0), body("2026-12-17"), NOW)).rejects.toThrow(/not on your schedule/);
    await expect(saveTravel(db, sid(0), { ...body(TODAY), returnOn: "2026-12-01" }, NOW)).rejects.toThrow(/before the day/);
  });

  it("travel and held up live side by side; held up is for today only", async () => {
    const db = seeded();
    await saveTravel(db, sid(0), body(TODAY), NOW);
    const r = await saveHeldUp(db, sid(0), { date: TODAY, reason: "Traffic", newTime: "10:15", note: null }, NOW);
    expect(r.items).toHaveLength(1);
    expect(r.items[0]).toMatchObject({ filled: true, guests: 1, held: { reason: "Traffic", newTime: "10:15" } });
    await expect(saveHeldUp(db, sid(0), { date: "2026-12-16", reason: "Traffic", newTime: "10:15", note: null }, NOW)).rejects.toThrow(/day itself/);
  });

  it("held up tells the admins once, and counts on admin Today", async () => {
    const db = seeded();
    (db.tables.profiles as Record<string, unknown>[]).push({ id: "boss", name: "Boss", role: "admin", status: "active" });
    notice.sent.mockClear();
    const b = { date: TODAY, reason: "Traffic", newTime: "10:15", note: null };
    expect(await heldUpToday(db, COHORT, NOW)).toBe(0);
    await saveHeldUp(db, sid(0), b, NOW);
    await saveHeldUp(db, sid(0), b, NOW);
    expect(notice.sent).toHaveBeenCalledTimes(1);
    expect(notice.sent.mock.calls[0][0]).toMatchObject({ link: `/admin/clinic/travel?cohort=${COHORT}` });
    expect(notice.sent.mock.calls[0][0].userIds).toContain("boss");
    expect(notice.sent.mock.calls[0][0].text).toContain("10:15");
    await saveHeldUp(db, sid(0), { ...b, newTime: "11:00" }, NOW);
    expect(notice.sent).toHaveBeenCalledTimes(2);
    expect(await heldUpToday(db, COHORT, NOW)).toBe(1);
  });

  it("the admin sees held up first, and a written partner the planner does not know yet", async () => {
    const db = seeded();
    const other = (db.tables.profiles as { id: string; name: string }[]).find((p) => p.id === sid(1))!;
    await saveTravel(db, sid(0), { ...body(TODAY), partner: other.name }, NOW);
    let a = await adminTravel(db, COHORT, true, NOW);
    expect(a.items[0].match.map((m) => m.userId)).toEqual([sid(1)]);
    db.tables.clinic_opd_pairs.push({ cohort_id: COHORT, user_id: sid(0), pair_id: "p" }, { cohort_id: COHORT, user_id: sid(1), pair_id: "p" });
    a = await adminTravel(db, COHORT, true, NOW);
    expect(a.items[0].match).toEqual([]);
    expect(a.items[0].linked.map((m) => m.userId)).toEqual([sid(1)]);
    // The student reads the same partner, so a typed name can never say something else.
    const mine = await getMyTravel(db, sid(0), null, NOW);
    expect(mine.linked).toEqual(a.items[0].linked.map((m) => m.name));
  });
});
