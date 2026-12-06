import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => {
    throw new Error("no database in tests");
  },
}));

import { STROOP } from "./practicals/stroop";
import { classTotals, cleanProgress, cleanRun, cleanTrials, DAILY_SAVES, KEEP_RUNS, saveProgress, saveProgressIn, saveRun, saveRunIn, type RunStore } from "./runs-server";
import { clipBytes, clippedSections, REPORT_SECTION_BYTES } from "./report";

const ID = "3f2b8c1e-5d4a-4f6b-9a7c-1e2d3c4b5a69";
const trials = STROOP.sampleRows(4);
const run = { id: ID, exp: "stroop", mode: "timed", variant: "colour", input: "touch", device: "phone", trials, summary: { diff: 99999, usable: true } };

describe("lab runs: what the server accepts", () => {
  it("works the summary out again from the trials, ignoring the one the browser sent", () => {
    const clean = cleanRun(run)!;
    expect(clean.summary).toEqual(STROOP.summarise(trials, "timed", "colour"));
    expect(clean.summary.diff).not.toBe(99999);
    expect(clean).toMatchObject({ id: ID, exp: "stroop", mode: "timed", variant: "colour", input: "touch", device: "phone" });
  });

  it("refuses a run that is not a practical, has a bad id, a bad mode or no trials", () => {
    expect(cleanRun({ ...run, exp: "digit-span" })).toBeNull();
    expect(cleanRun({ ...run, id: "1" })).toBeNull();
    expect(cleanRun({ ...run, mode: "fast" })).toBeNull();
    expect(cleanRun({ ...run, trials: [] })).toBeNull();
    expect(cleanRun(null)).toBeNull();
  });

  it("falls back to safe values for unknown device, input and variant", () => {
    expect(cleanRun({ ...run, device: "fridge", input: "mind", variant: "x" })).toMatchObject({ device: "desktop", input: "none", variant: null });
  });

  it("keeps only the fields a trial may have, and caps how many", () => {
    const rows = cleanTrials([{ c: "match", b: 0, rt: 512.4, ok: true, evil: "<script>", s: "red/red", r: "red" }, { c: 5, b: 0 }, "x", { c: "clash", b: 1e9, rt: -5, v: 12 }]);
    expect(rows).toEqual([{ c: "match", b: 0, rt: 512, ok: true, s: "red/red", r: "red" }, { c: "clash", b: 99, v: 12 }]);
    expect(cleanTrials(Array.from({ length: 5000 }, () => ({ c: "match", b: 0, rt: 500, ok: true }))).length).toBeLessThanOrEqual(400);
    expect(cleanTrials("nope")).toEqual([]);
  });

  it("stage scores are whole numbers in range and report text is cut to size", () => {
    const p = cleanProgress({ design: { right: 3.7, total: 5 }, stats: { right: -2, total: 10, hints: 400 }, report: { met: 6, total: 7, text: { aim: "a".repeat(9000), other: "x" } }, diff: 5 });
    expect(p.design).toEqual({ right: 3, total: 5 });
    expect(p.stats).toEqual({ right: 0, total: 10, hints: 0 });
    expect(p.report?.text?.aim).toHaveLength(REPORT_SECTION_BYTES);
    expect(Object.keys(p.report?.text ?? {})).toEqual(["aim", "method", "results", "discussion"]);
    expect(p).not.toHaveProperty("diff");
  });
});

describe("lab runs: before the table exists", () => {
  it("every call fails open: nothing stored, no class totals, no error", async () => {
    await expect(saveRun("u1", run)).resolves.toEqual({ stored: false });
    await expect(saveProgress("u1", ID, { design: { right: 1, total: 5 } })).resolves.toEqual({ stored: false });
    await expect(classTotals("u1", "stroop")).resolves.toBeNull();
  });
});

/** A small in-memory lab_runs. */
function fakeStore() {
  const rows: { id: string; user: string; exp: string; at: number; summary: Record<string, unknown> }[] = [];
  let clock = 1_000_000;
  const db: RunStore = {
    ownerOf: async (id) => rows.find((r) => r.id === id)?.user ?? null,
    savedSince: async (user, since) => rows.filter((r) => r.user === user && r.at >= Date.parse(since)).length,
    cohortOf: async () => null,
    insert: async (row) => void rows.push({ id: row.id as string, user: row.user_id as string, exp: row.exp_id as string, at: clock++, summary: row.summary as Record<string, unknown> }),
    idsNewestFirst: async (user, exp) => rows.filter((r) => r.user === user && r.exp === exp).sort((a, b) => b.at - a.at).map((r) => r.id),
    remove: async (user, ids) => {
      for (const id of ids) {
        const i = rows.findIndex((r) => r.id === id && r.user === user);
        if (i >= 0) rows.splice(i, 1);
      }
    },
    summaryOf: async (user, id) => rows.find((r) => r.id === id && r.user === user)?.summary ?? null,
    setSummary: async (user, id, summary) => {
      const r = rows.find((x) => x.id === id && x.user === user);
      if (r) r.summary = summary;
    },
    classTotals: async () => null,
  };
  return { db, rows, now: () => clock };
}
const idFor = (n: number) => `3f2b8c1e-5d4a-4f6b-9a7c-${String(n).padStart(12, "0")}`;

describe("lab runs: storage is bounded", () => {
  it("keeps only the latest runs of each practical for each student", async () => {
    const { db, rows, now } = fakeStore();
    for (let i = 1; i <= KEEP_RUNS + 3; i++) expect(await saveRunIn(db, "u1", { ...run, id: idFor(i) }, now())).toEqual({ stored: true });
    await saveRunIn(db, "u2", { ...run, id: idFor(90) }, now());
    await saveRunIn(db, "u1", { ...run, id: idFor(91), exp: "muller-lyer", variant: undefined, trials: [{ c: "asc", b: 1, v: 170 }] }, now());
    const mine = rows.filter((r) => r.user === "u1" && r.exp === "stroop").map((r) => r.id);
    expect(mine).toEqual([4, 5, 6, 7, 8].map(idFor));
    expect(rows.filter((r) => r.user === "u2")).toHaveLength(1);
    expect(rows.filter((r) => r.exp === "muller-lyer")).toHaveLength(1);
  });

  it("stops saving at the daily cap, and saves again the next day", async () => {
    const { db, rows } = fakeStore();
    const t0 = 5_000_000;
    for (let i = 0; i < DAILY_SAVES; i++) rows.push({ id: idFor(1000 + i), user: "u1", exp: i % 2 ? "stroop" : "reaction-time", at: t0, summary: {} });
    expect(await saveRunIn(db, "u1", { ...run, id: idFor(1) }, t0 + 1000)).toEqual({ stored: false });
    expect(await saveRunIn(db, "u2", { ...run, id: idFor(2) }, t0 + 1000)).toEqual({ stored: true });
    expect(await saveRunIn(db, "u1", { ...run, id: idFor(3) }, t0 + 25 * 60 * 60 * 1000)).toEqual({ stored: true });
  });

  it("never touches another student's run, and saving the same run twice makes one row", async () => {
    const { db, rows, now } = fakeStore();
    await saveRunIn(db, "u1", run, now());
    expect(await saveRunIn(db, "u1", run, now())).toEqual({ stored: true });
    expect(await saveRunIn(db, "u2", run, now())).toEqual({ stored: false });
    expect(rows).toHaveLength(1);
    expect(await saveProgressIn(db, "u2", ID, { design: { right: 5, total: 5 } })).toEqual({ stored: false });
    expect(await saveProgressIn(db, "u1", ID, { design: { right: 4, total: 5 }, diff: 1 })).toEqual({ stored: true });
    expect(rows[0].summary).toMatchObject({ design: { right: 4, total: 5 }, usable: true });
    expect(rows[0].summary.diff).toBe(STROOP.summarise(trials, "timed", "colour").diff);
  });

  it("a failing database never throws at the student", async () => {
    const { db } = fakeStore();
    const broken: RunStore = { ...db, insert: async () => Promise.reject(new Error("down")) };
    await expect(saveRunIn(broken, "u1", run)).resolves.toEqual({ stored: false });
  });
});

describe("lab runs: report text is cut by bytes, so Gujarati and Hindi reports still fit", () => {
  const gujarati = "\u0aae\u0aa8\u0acb\u0ab5\u0abf\u0a9c\u0acd\u0a9e\u0abe\u0aa8 ".repeat(1200);

  it("never splits a letter and stays under the limit", () => {
    const cut = clipBytes(gujarati, REPORT_SECTION_BYTES);
    expect(new TextEncoder().encode(cut).length).toBeLessThanOrEqual(REPORT_SECTION_BYTES);
    expect(gujarati.startsWith(cut)).toBe(true);
    expect(cut.length).toBeGreaterThan(1000);
    expect(clipBytes("short", 100)).toBe("short");
    expect(clipBytes("\ud83d\ude00\ud83d\ude00", 5)).toBe("\ud83d\ude00");
  });

  it("four full sections fit inside the summary column, and the screen is told which were cut", () => {
    const p = cleanProgress({ report: { met: 1, total: 7, text: { aim: gujarati, method: gujarati, results: gujarati, discussion: gujarati } } });
    expect(new TextEncoder().encode(JSON.stringify(p)).length).toBeLessThan(24576 - 2000);
    expect(clippedSections({ aim: gujarati, method: "ok", results: "", discussion: "fine" })).toEqual(["aim"]);
  });
});

describe("lab_runs.sql", () => {
  const sql = readFileSync("supabase/migrations_pending/2026_12_06_lab_runs.sql", "utf8");

  it("students can read their own rows and cannot write", () => {
    expect(sql).toContain("revoke all on public.lab_runs from authenticated, anon;");
    expect(sql).toContain("grant select on public.lab_runs to authenticated;");
    expect(sql).not.toMatch(/grant[^;]*(insert|update|delete)[^;]*lab_runs/i);
    expect(sql).not.toMatch(/create policy[^;]*for (insert|update|delete|all)/i);
    expect(sql).toContain('drop policy if exists "lab_runs_own_insert"');
    expect(sql).toContain('drop policy if exists "lab_runs_own_update"');
  });

  it("class totals need ten students and are rounded", () => {
    expect(sql).toContain("having count(*) >= 10;");
    expect(sql).not.toMatch(/>= 5\b/);
    expect(sql).toMatch(/round\(avg\(l\.diff\) \/ step\) \* step/);
  });

  it("is safe to run twice", () => {
    expect(sql).toContain("create table if not exists public.lab_runs");
    expect(sql).toContain("create or replace function public.lab_class_totals");
    for (const m of sql.matchAll(/create policy "([^"]+)"/g)) expect(sql).toContain(`drop policy if exists "${m[1]}"`);
    expect(sql).toMatch(/create index if not exists/);
    expect(sql).not.toMatch(/create index (?!if not exists)/);
  });
});
