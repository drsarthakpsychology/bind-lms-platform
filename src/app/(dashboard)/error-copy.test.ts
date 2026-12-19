import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * An error the server sends back means the request arrived, so it must never
 * tell the student to check their internet. Only the browser, when a request
 * got no answer at all, may say that.
 */
const ROOT = path.join(process.cwd(), "src/app/(dashboard)");

function serverFiles(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "admin") serverFiles(p, out);
    } else if (/\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) {
      if (/^\s*["']use server["']/.test(fs.readFileSync(p, "utf8"))) out.push(p);
    }
  }
  return out;
}

describe("error messages sent by the server", () => {
  const files = serverFiles(ROOT);
  it("finds the student server actions", () => {
    expect(files.length).toBeGreaterThan(20);
  });
  it("never blame the student's connection", () => {
    const bad = files.filter((f) => /Check your (internet|connection)/i.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f));
    expect(bad).toEqual([]);
  });
  it("keep the words the app's play route reads to pick an error code out of load failures", () => {
    // src/app/api/app/v1/play/[game]/[action]/route.ts: "sign in" means signed out, "not open" / "not available" means forbidden.
    const hit = files.filter((f) => /const FAIL = "[^"]*(sign in|not (available|open)|isn't open)[^"]*"/i.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f));
    expect(hit).toEqual([]);
  });
});
