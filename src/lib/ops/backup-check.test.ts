import { describe, expect, it } from "vitest";
import { MIN_BACKUP_BYTES, backupDay, backupsToDelete, judgeRestore, newestBackup } from "./backup-check";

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

describe("judgeRestore", () => {
  it("fails when profiles has 0 rows", () => {
    const r = judgeRestore({ "public.profiles": 0, "auth.users": 10 });
    expect(r.pass).toBe(false);
    expect(r.reasons[0]).toMatch(/0 rows/);
  });
  it("fails when profiles is missing", () => {
    expect(judgeRestore({ "public.profiles": null }).pass).toBe(false);
  });
  it("fails when auth.users restored empty", () => {
    expect(judgeRestore({ "public.profiles": 5, "auth.users": 0 }).pass).toBe(false);
  });
  it("passes with accounts present", () => {
    expect(judgeRestore({ "public.profiles": 120, "auth.users": 118, "public.courses": null }).pass).toBe(true);
  });
});
