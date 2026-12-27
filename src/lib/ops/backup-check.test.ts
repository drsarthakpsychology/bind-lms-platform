import { describe, expect, it } from "vitest";
import { CHECKED_TABLES, MIN_BACKUP_BYTES, backupDay, backupsToDelete, dumpRowCounter, judgeRestore, newestBackup, type RestoreCounts } from "./backup-check";

describe("backup keys", () => {
  it("reads the day from new and old keys", () => {
    expect(backupDay("db/2026-11-28.dump.gz")).toBe("2026-11-28");
    expect(backupDay("db/2026-11-28.dump")).toBe("2026-11-28");
    expect(backupDay("ops/uptime-failcount")).toBeNull();
  });
  it("picks the newest", () => {
    expect(newestBackup(["db/2026-11-01.dump", "db/2026-11-28.dump.gz", "db/2026-11-27.dump.gz", "ops/x"])).toBe("db/2026-11-28.dump.gz");
    expect(newestBackup([])).toBeNull();
  });
  it("keeps 30 dailies and 12 monthlies", () => {
    const keys: string[] = [];
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) keys.push(`db/2026-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}.dump.gz`);
    const del = new Set(backupsToDelete(keys));
    const kept = keys.filter((k) => !del.has(k));
    expect(kept).toContain("db/2026-12-28.dump.gz");
    expect(kept).toContain("db/2026-01-01.dump.gz");
    expect(kept.length).toBe(30 + 11); // 12-01 is both daily and monthly
    expect(del.has("ops/x")).toBe(false);
  });
  it("a tiny backup is broken", () => {
    expect(MIN_BACKUP_BYTES).toBe(1_000_000);
  });
});

describe("dumpRowCounter", () => {
  it("counts rows between COPY and the end mark, table by table", () => {
    const c = dumpRowCounter();
    const text = [
      "SET statement_timeout = 0;",
      "COPY public.profiles (id, name) FROM stdin;",
      "1\tAsha",
      "2\tCOPY public.lessons (id) FROM stdin;",
      "",
      "\\.",
      "",
      "COPY auth.users (id) FROM stdin;",
      "\\.",
      'COPY public."lessons" (id, "order") FROM stdin;',
      "9\t1",
      "\\.",
    ];
    for (const l of text) c.line(l);
    expect(c.counts).toEqual({ "public.profiles": 3, "auth.users": 0, "public.lessons": 1 });
  });
});

describe("judgeRestore", () => {
  const all = (n: number): RestoreCounts => Object.fromEntries(CHECKED_TABLES.map((t) => [t.table, n]));
  const wrong = (restored: RestoreCounts, inDump: RestoreCounts, vector = true) => {
    const r = judgeRestore(restored, inDump, { vector });
    expect(r.pass).toBe(!r.tables.some((t) => t.verdict === "wrong"));
    return r.tables.filter((t) => t.verdict === "wrong").map((t) => t.table);
  };

  it("passes when every table has the rows of the dump", () => {
    expect(wrong(all(7), all(7))).toEqual([]);
  });
  it("fails on a table that was not restored, is short, or is missing from the dump", () => {
    expect(wrong({ ...all(7), "public.lessons": null }, all(7))).toEqual(["public.lessons"]);
    expect(wrong({ ...all(7), "public.submissions": 6 }, all(7))).toEqual(["public.submissions"]);
    expect(wrong({ ...all(7), "auth.users": null }, { ...all(7), "auth.users": null })).toEqual(["auth.users"]);
  });
  it("fails when a table that always has rows is empty, and allows it for the others", () => {
    expect(wrong({ ...all(7), "public.profiles": 0 }, { ...all(7), "public.profiles": 0 })).toEqual(["public.profiles"]);
    expect(wrong({ ...all(7), "public.notifications": 0 }, { ...all(7), "public.notifications": 0 })).toEqual([]);
  });
  it("without pgvector its table is named as not checked", () => {
    const restored = { ...all(7), "public.corpus_chunks": null };
    expect(wrong(restored, all(7), false)).toEqual([]);
    expect(judgeRestore(restored, all(7), { vector: false }).tables.find((t) => t.table === "public.corpus_chunks")?.verdict).toBe("not checked");
    expect(wrong(restored, all(7), true)).toEqual(["public.corpus_chunks"]);
  });
  it("never says a number", () => {
    const words = JSON.stringify(judgeRestore({ ...all(4321), "public.lessons": 12 }, all(4321), { vector: true }));
    expect(words).not.toMatch(/\d/);
  });
});
