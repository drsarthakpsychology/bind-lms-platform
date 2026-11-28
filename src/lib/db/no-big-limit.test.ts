import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The Supabase API returns at most 1000 rows per read, whatever `.limit()`
 * asks for, so `.limit(5000)` silently stops at 1000. Reads that need every
 * row use `allRows` / `allRowsIn` (src/lib/db/all-rows.ts) or `pageAll`
 * (src/lib/db/counts.ts). This test fails on any new `.limit(N)` with N above
 * 1000 in app code.
 *
 * ALLOWED lists the few places that may keep one, with the reason. Files
 * owned by another work stream are listed so they can be fixed there; remove
 * a line when its file is fixed.
 */
const ALLOWED: Record<string, string> = {
  // Owned by other work this round (see the perf report, LEFT).
  "src/app/(dashboard)/admin/emails/actions.ts": "admin emails area, fixed separately",
  "src/app/(dashboard)/admin/emails/retry-actions.ts": "admin emails area, fixed separately",
  "src/app/(dashboard)/admin/emails/page.tsx": "admin emails area, fixed separately",
  "src/lib/email/failed.ts": "email area, fixed separately",
  "src/lib/leagues/jobs.ts": "league jobs, fixed separately",
  "src/lib/people/removal.ts": "removal, fixed separately",
};

const ROOT = join(__dirname, "..", "..", "..");
const BIG = /\.limit\(\s*([0-9][0-9_]*)\s*\)/g;

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

describe("no read asks for more than 1000 rows at once", () => {
  it("app code has no .limit() above 1000 outside the allow list", () => {
    const bad: string[] = [];
    for (const f of files(join(ROOT, "src"))) {
      const rel = relative(ROOT, f).split("\\").join("/");
      if (ALLOWED[rel]) continue;
      const text = readFileSync(f, "utf8");
      for (const m of text.matchAll(BIG)) {
        if (Number(m[1].replace(/_/g, "")) > 1000) {
          const line = text.slice(0, m.index).split("\n").length;
          bad.push(`${rel}:${line} ${m[0]}`);
        }
      }
    }
    expect(bad, "Use allRows/allRowsIn from src/lib/db/all-rows.ts (the API caps every read at 1000 rows)").toEqual([]);
  });
  it("every allowed file still exists", () => {
    for (const f of Object.keys(ALLOWED)) expect(() => statSync(join(ROOT, f)), f).not.toThrow();
  });
});
