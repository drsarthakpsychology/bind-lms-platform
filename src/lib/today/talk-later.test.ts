import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { Db } from "@/lib/clinic/data";
import { laterLine, putOffTalk, readTalkLater, talkLaterSchema, talkUntil } from "./later";

const ME = "aaaaaaaa-0000-4000-8000-000000000001";
const OTHER = "aaaaaaaa-0000-4000-8000-000000000002";
const NOW = Date.parse("2026-12-28T05:30:00Z");
const SIX = "2026-12-28T12:30:00.000Z";
const SEEN = "2026-12-28T05:00:00.000Z";

describe("Later in Messages", () => {
  it("is known on every phone of this admin, and to nobody else", async () => {
    const db = makeTestDb({ admin_today_later: [] }) as unknown as Db;
    await putOffTalk(db, ME, { key: "doubt:d1", until: SIX, at: SEEN }, NOW);
    expect((await readTalkLater(db, ME, NOW)).items).toEqual([{ key: "doubt:d1", until: SIX, at: SEEN }]);
    expect((await readTalkLater(db, OTHER, NOW)).items).toEqual([]);
    expect((await readTalkLater(db, ME, Date.parse(SIX) + 1)).items).toEqual([]);
    await putOffTalk(db, ME, { key: "doubt:d1", until: null, at: SEEN }, NOW);
    expect((await readTalkLater(db, ME, NOW)).items).toEqual([]);
  });

  it("sent hours later by a phone without internet: a newer word still brings it back, and a time that is over changes nothing", async () => {
    const db = makeTestDb({ admin_today_later: [] }) as unknown as Db;
    await putOffTalk(db, ME, { key: "doubt:d1", until: SIX, at: SEEN }, NOW + 3 * 3_600_000);
    const { items } = await readTalkLater(db, ME, NOW + 3 * 3_600_000);
    expect(talkUntil(items, "doubt:d1", SEEN)).toBe(SIX);
    expect(talkUntil(items, "doubt:d1", "2026-12-28T06:00:00Z")).toBeUndefined();
    await putOffTalk(db, ME, { key: "email:e1", until: SEEN, at: SEEN }, NOW);
    expect((await readTalkLater(db, ME, NOW)).items.map((x) => x.key)).toEqual(["doubt:d1"]);
  });

  it("takes only talks, says it in words, and before the database step the phone keeps it alone", async () => {
    expect(talkLaterSchema.safeParse({ key: "concern:c1", until: SIX, at: SEEN }).success).toBe(false);
    expect(laterLine(SIX, NOW)).toBe("Later, back today, 6 pm");
    expect((await readTalkLater(makeTestDb({}, ["admin_today_later"]) as unknown as Db, ME, NOW)).ready).toBe(false);
  });
});
