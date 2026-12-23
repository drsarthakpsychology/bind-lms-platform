import { beforeEach, describe, expect, it, vi } from "vitest";
import { editTry, emptyTry, improveTry, joinTries, joinTry, pointMarks, readTry, rowOf, scoreOf, summarise, verdictOf, type WrittenTry } from "./written";

/* A small stand-in for the table: one row per key, updates only when `rev` still matches. */
const h = vi.hoisted(() => ({ rows: new Map<string, { data: unknown; rev: number }>(), before: null as null | (() => void), missing: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/notify/send", () => ({ sendNotifications: async () => ({}) }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => {
      const keyOf = (k: Record<string, unknown>) => [k.user_id, k.kind, k.item, k.n].join("|");
      const gone = { data: null, error: { code: "42P01", message: "relation does not exist" } };
      return {
        select: () => ({ match: (k: Record<string, unknown>) => ({ maybeSingle: async () => (h.missing ? gone : { data: structuredClone(h.rows.get(keyOf(k)) ?? null), error: null }) }) }),
        insert: async (v: Record<string, unknown>) => {
          h.before?.();
          if (h.rows.has(keyOf(v))) return { error: { code: "23505" } };
          h.rows.set(keyOf(v), { data: structuredClone(v.data), rev: 1 });
          return { error: null };
        },
        update: (v: Record<string, unknown>) => ({
          match: (k: Record<string, unknown>) => ({
            select: async () => {
              h.before?.();
              const row = h.rows.get(keyOf(k));
              if (!row || row.rev !== k.rev) return { data: [], error: null };
              h.rows.set(keyOf(k), { data: structuredClone(v.data), rev: v.rev as number });
              return { data: [{ rev: v.rev }], error: null };
            },
          }),
        }),
      };
    },
  }),
}));
import { saveTry } from "./written-server";

const type = (t: WrittenTry, body: string, by: string, now: number) => editTry(t, { body }, by, now);
const start = emptyTry("long", "q1");

describe("one answer on two devices", () => {
  it("goes on where the other device stopped, with nothing kept twice", () => {
    const phone = type(start, "Serotonin", "phone", 100);
    const laptop = type(phone, "Serotonin and noradrenaline", "laptop", 200);
    const joined = joinTry(phone, laptop);
    expect(joined.body?.v).toBe("Serotonin and noradrenaline");
    expect(joined.kept).toEqual([]);
  });

  it("shows the newer text and keeps the other when both wrote apart", () => {
    const base = type(start, "Start.", "phone", 100);
    const phone = type(base, "Start. From the bus.", "phone", 300);
    const laptop = type(base, "Start. From the desk.", "laptop", 200);
    for (const j of [joinTry(phone, laptop), joinTry(laptop, phone)]) {
      expect(j.body?.v).toBe("Start. From the bus.");
      expect(j.kept.map((k) => k.text)).toEqual(["Start. From the desk."]);
    }
  });

  it("does not keep a sentence the student deleted on the same device", () => {
    const a = type(start, "One. Two.", "phone", 100);
    expect(joinTry(a, type(a, "One.", "phone", 200))).toMatchObject({ body: { v: "One." }, kept: [] });
  });

  it("an older copy that arrives late changes nothing", () => {
    const a = type(start, "One", "phone", 100);
    const b = type(a, "One two", "phone", 200);
    expect(joinTry(b, a)).toEqual(b);
  });

  it("a plan on the phone and an answer on the laptop both stay", () => {
    const phone = editTry(start, { plan: ["Define"] }, "phone", 100);
    const laptop = type(start, "Text", "laptop", 90);
    expect(joinTry(laptop, phone)).toMatchObject({ plan: { v: ["Define"] }, body: { v: "Text" }, kept: [] });
  });

  it("photos taken on both are all kept", () => {
    const a = editTry(start, { photos: ["u/1.jpg"] }, "phone", 100);
    const b = editTry(start, { photos: ["u/2.jpg"] }, "laptop", 200);
    expect(joinTry(a, b).photos?.v).toEqual(["u/2.jpg", "u/1.jpg"]);
  });

  it("a clock set back never loses a later edit on the same device", () => {
    const a = type(start, "One", "phone", 1000);
    const b = type(a, "One two", "phone", 5);
    expect(joinTry(a, b).body?.v).toBe("One two");
  });
});

describe("tries and marks", () => {
  const marked = editTry(type(start, "First", "a", 1), { check: { ticks: [0], said: [], total: 4, done: true } }, "a", 2);
  it("Improve it keeps the first try and starts from its text", () => {
    const second = improveTry([marked], "a", 3)!;
    expect(second).toMatchObject({ n: 2, body: { v: "First" } });
    expect(second.check).toBeUndefined();
    expect(joinTries([marked], [type(second, "Better", "a", 4)]).map((t) => t.body?.v)).toEqual(["First", "Better"]);
    expect(improveTry([start], "a", 3)).toBeNull();
  });
  it("shares marks in halves that add up", () => {
    for (const [m, n] of [[10, 7], [5, 8], [15, 6], [20, 8], [2, 1]]) {
      const s = pointMarks(m, n);
      expect(s).toHaveLength(n);
      expect(s.reduce((a, b) => a + b, 0)).toBe(m);
    }
    // Points that only name a part of the answer never carry the marks.
    expect(pointMarks(15, 4, [3])).toEqual([5, 4.5, 4.5, 1]);
    expect(pointMarks(5, 8, [0, 7]).reduce((a, b) => a + b, 0)).toBe(5);
    expect(pointMarks(10, 2, [0, 1])).toEqual([5, 5]);
    expect(scoreOf([2, 1.5, 1.5], [0, 2, 2, 9])).toBe(3.5);
  });
  it("a weak mark is due again, a good one is not, an unmarked one says nothing", () => {
    expect(verdictOf(marked)).toBe(false);
    expect(verdictOf(editTry(marked, { check: { ticks: [0, 1, 2], said: [], total: 4, done: true } }, "a", 9))).toBe(true);
    expect(verdictOf(start)).toBeNull();
  });
  it("notes quietly that the full answer was opened first, but not after marking", () => {
    expect(editTry(start, { peek: true }, "a", 7).peek).toBe(7);
    expect(editTry(marked, { peek: true }, "a", 7).peek).toBeUndefined();
  });
  it("summaries show first and latest marks", () => {
    const second = editTry(improveTry([marked], "a", 3)!, { check: { ticks: [0, 1, 2], said: [], total: 4, done: true } }, "a", 5);
    expect(summarise([marked, second].map(rowOf))[0]).toMatchObject({ tries: 2, first: { covered: 1 }, last: { covered: 3 }, writing: false });
  });
  it("reads only what is well formed", () => {
    expect(readTry({ kind: "long", item: "../x", n: 1 })).toBeNull();
    expect(readTry({ kind: "long", item: "q", n: 1, body: { v: 5, at: 1, by: "a" }, plan: { v: ["x"], at: 1, by: "a" }, kept: "no" })).toEqual({ kind: "long", item: "q", n: 1, plan: { v: ["x"], at: 1, by: "a", base: 0 }, kept: [] });
  });
});

describe("saving on the server", () => {
  beforeEach(() => {
    h.rows.clear();
    h.before = null;
    h.missing = false;
  });
  const stored = () => h.rows.get("u1|long|q1|1")!;

  it("saves, resumes and is safe to send twice", async () => {
    const t = type(start, "Hello", "phone", 100);
    expect((await saveTry("u1", t)).status).toBe("ok");
    expect((await saveTry("u1", t)).status).toBe("ok");
    expect(stored().rev).toBe(1);
    expect(readTry(stored().data)?.body?.v).toBe("Hello");
  });

  it("two devices saving at the same moment both land", async () => {
    const laptop = type(start, "From the laptop", "laptop", 100);
    h.before = () => {
      h.before = null;
      h.rows.set("u1|long|q1|1", { data: laptop, rev: 1 });
    };
    const r = await saveTry("u1", type(start, "From the phone", "phone", 200));
    expect(r.status).toBe("ok");
    expect(readTry(stored().data)).toMatchObject({ body: { v: "From the phone" }, kept: [{ text: "From the laptop" }] });
  });

  it("never stores another student's photo", async () => {
    await saveTry("u1", editTry(start, { photos: ["u1/a.jpg", "u2/b.jpg"] }, "phone", 1));
    expect(readTry(stored().data)?.photos?.v).toEqual(["u1/a.jpg"]);
  });

  it("before the table exists, says it is on the device only", async () => {
    h.missing = true;
    expect(await saveTry("u1", type(start, "x", "a", 1))).toMatchObject({ status: "drop", unavailable: true });
  });
});
