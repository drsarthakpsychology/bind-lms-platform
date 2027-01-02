import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The Android build must publish to the website only when run by hand with
 * api_mode = live. Push builds (sample data) must never become a release, and
 * only the publish job may write to the repository. Read as text: the repo has
 * no YAML parser of its own.
 */
const file = readFileSync(path.resolve(process.cwd(), ".github/workflows/app-android.yml"), "utf8");

/** The text of one job: from "  <name>:" to the next job or the end. */
function job(name: string): string {
  const lines = file.split("\n");
  const start = lines.findIndex((l) => l === `  ${name}:`);
  expect(start, `job ${name}`).toBeGreaterThan(-1);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^ {2}[a-z][\w-]*:\s*$/.test(l));
  return [lines[start], ...(end === -1 ? rest : rest.slice(0, end))].join("\n");
}

/** One step of a job by its name: its text, and the script it runs. */
function step(name: string, from = file): { text: string; run: string } {
  const lines = from.split("\n");
  const start = lines.indexOf(`      - name: ${name}`);
  expect(start, `step ${name}`).toBeGreaterThan(-1);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^ {0,6}\S/.test(l));
  const body = end === -1 ? rest : rest.slice(0, end);
  const run = body.findIndex((l) => l.trim() === "run: |");
  return { text: body.join("\n"), run: body.slice(run + 1).map((l) => l.slice(10)).join("\n") };
}
/** Runs a step's script the way GitHub does (bash -e), with only these settings. */
const sh = (script: string, env: Record<string, string>) => spawnSync("bash", ["-e", "-c", script], { env: { PATH: process.env.PATH ?? "", NODE_ENV: "test", ...env }, encoding: "utf8" });

const LIVE_BY_HAND = "if: github.event_name == 'workflow_dispatch' && inputs.api_mode == 'live'";
const TO_WEBSITE = "if: github.event_name == 'workflow_dispatch' && inputs.to_website == 'yes' && inputs.api_mode == 'live'";

describe("app-android.yml", () => {
  it("publishes only from a live build run by hand", () => {
    const publish = job("publish");
    expect(publish).toContain(`    ${TO_WEBSITE} && (inputs.look != 'next' || inputs.place == 'instead')\n`);
    expect(publish).toContain("needs: [build, opens]");
    expect(publish).toMatch(/gh release (create|upload) "\$tag"/);
    expect(publish).toContain('apk="out/vibha-psychology-live-${GITHUB_RUN_NUMBER}.apk"');
    expect(publish).toContain("android-latest.json");
  });

  it("lets only the publish job write to the repository", () => {
    const top = file.slice(0, file.indexOf("\njobs:"));
    expect(top).toMatch(/permissions:\n {2}contents: read/);
    expect(job("publish")).toMatch(/ {4}permissions:\n {6}contents: write/);
    expect(job("build")).not.toContain("contents: write");
    expect(file.match(/contents: write/g)).toHaveLength(1);
  });

  it("the build job never makes a release itself", () => {
    expect(job("build")).not.toMatch(/gh release/);
  });

  it("raises the version code only for the live build run by hand", () => {
    const build = job("build");
    const i = build.indexOf("APP_BUILD_NUMBER=${GITHUB_RUN_NUMBER}");
    expect(i).toBeGreaterThan(-1);
    expect(build.slice(Math.max(0, i - 400), i)).toContain(LIVE_BY_HAND);
  });

  it("never sends the new app (look = next) to the website before the owner's word", () => {
    const publish = job("publish");
    expect(publish).toContain('NEW_APP_MAY_GO_LIVE: "yes"');
    const run = step("The new app waits for the owner's word");
    expect(run.text).toContain("if: inputs.look == 'next'");
    expect(sh(run.run, { NEW_APP_MAY_GO_LIVE: "no" }).status).toBe(1);
    expect(sh(run.run, {}).status).toBe(1);
    expect(sh(run.run, { NEW_APP_MAY_GO_LIVE: "yes" }).status).toBe(0);
    // It stops before anything is fetched or published.
    expect(publish.indexOf("The new app waits")).toBeLessThan(publish.indexOf("download-artifact"));
    // Beside today's app its file has another name, so the publish job could not even find it.
    expect(publish).not.toContain("vibha-new");
    expect(file).toContain("inputs.look == 'next' && (inputs.place == 'instead' && 'vibha-psychology-new' || 'vibha-new') || 'vibha-psychology' }}");
  });

  it("publishes only from main, before anything else is done", () => {
    const { run } = step("Only from the main branch");
    expect(sh(run, { GITHUB_REF: "refs/heads/main" }).status).toBe(0);
    for (const ref of ["refs/heads/agent/x", "refs/heads/main2", "refs/tags/main", ""]) expect(sh(run, { GITHUB_REF: ref }).status).toBe(1);
    const publish = job("publish");
    expect(publish.indexOf("Only from the main branch")).toBe(publish.indexOf("- name:") + "- name: ".length);
  });

  it("publishes only a file signed with the key of the app students have", () => {
    const { run } = step("Signed with the key of the app students have");
    const live = /LIVE_CERT_SHA256: "([0-9A-F:]+)"/.exec(file)![1]!;
    expect(live.split(":")).toHaveLength(32);
    const home = mkdtempSync(path.join(tmpdir(), "vibha-cert-"));
    try {
      mkdirSync(path.join(home, "build-tools/36.0.0"), { recursive: true });
      const signedWith = (lines: string, exit = 0) => {
        writeFileSync(path.join(home, "build-tools/36.0.0/apksigner"), `#!/bin/sh\ncat <<'E'\n${lines}\nE\nexit ${exit}\n`, { mode: 0o755 });
        return sh(run, { ANDROID_HOME: home, GITHUB_RUN_NUMBER: "1", LIVE_CERT_SHA256: live }).status;
      };
      const line = (hex: string, n = 1) => `Signer #${n} certificate DN: CN=x\nSigner #${n} certificate SHA-256 digest: ${hex}\nSigner #${n} certificate SHA-1 digest: 00`;
      const hex = live.replace(/:/g, "").toLowerCase();
      expect(signedWith(line(hex))).toBe(0);
      expect(signedWith(line("ab".repeat(32)))).toBe(1);
      expect(signedWith(`${line(hex)}\n${line("ab".repeat(32), 2)}`)).toBe(1);
      expect(signedWith("")).toBe(1);
      expect(signedWith(line(hex), 1)).not.toBe(0);
    } finally {
      rmSync(home, { recursive: true });
    }
    const publish = job("publish");
    expect(publish.indexOf("Signed with the key")).toBeLessThan(publish.indexOf("gh release create"));
  });

  it("the new app stands beside today's unless a run by hand says instead, and sample data never gets a number that installs over the live app", () => {
    expect(file).toMatch(/place:\n[^]*?default: "beside"\n[^]*?options: \["beside", "instead"\]/);
    expect(file).toContain("VIBHA_PLACE: ${{ github.event_name == 'workflow_dispatch' && inputs.look == 'next' && inputs.place == 'instead' && 'instead' || '' }}");
    expect(job("build")).toContain("|| env.VIBHA_LOOK == 'next' && env.VIBHA_PLACE != 'instead'");
  });

  it("only a run by hand can choose the new app, and the APK is checked before it is kept", () => {
    expect(file).toContain("VIBHA_LOOK: ${{ github.event_name == 'workflow_dispatch' && inputs.look == 'next' && 'next' || '' }}");
    const build = job("build");
    expect(build.indexOf("android-look-check.sh")).toBeGreaterThan(build.indexOf("assembleRelease"));
    expect(build.indexOf("android-look-check.sh")).toBeLessThan(build.indexOf("upload-artifact"));
  });
});

describe("app-android-release.yml (Google Play)", () => {
  const play = readFileSync(path.resolve(process.cwd(), ".github/workflows/app-android-release.yml"), "utf8");
  it("numbers its builds from 10000 up by itself, and stops at a number outside the range", () => {
    const { run } = step("Work out the build number", play);
    const number = (runNumber: string, OFFSET = "0") => {
      const r = sh(run, { GITHUB_RUN_NUMBER: runNumber, OFFSET, GITHUB_ENV: "/dev/null", GITHUB_OUTPUT: "/dev/null" });
      return r.status === 0 ? r.stdout.trim().split(" ").pop() : "stopped";
    };
    expect(number("1")).toBe("10001");
    expect(number("37", "100")).toBe("10137");
    expect(number("37", "0100")).toBe("10137");
    for (const bad of ["-200", "abc", "1.5", "999999999", "99999999999"]) expect(number("1", bad)).toBe("stopped");
    expect(run).toContain('echo "APP_BUILD_NUMBER=$n" >> "$GITHUB_ENV"');
    expect(play).toContain("OFFSET: ${{ vars.APP_BUILD_OFFSET || '0' }}");
  });
  it("website builds stay below 10000", () => {
    const { run } = step("Work out the build number (live builds run by hand, and the new app)");
    expect(sh(run, { GITHUB_RUN_NUMBER: "9999", GITHUB_ENV: "/dev/null" }).status).toBe(0);
    expect(sh(run, { GITHUB_RUN_NUMBER: "10000", GITHUB_ENV: "/dev/null" }).status).toBe(1);
  });
  it("never makes a bundle with sample data", () => {
    expect(play).toContain("EXPO_PUBLIC_API_MODE: live\n");
    expect(play).not.toMatch(/mock/);
  });
  it("checks which app it is, and opens it as the test build does", () => {
    expect(play).toContain("android-look-check.sh android/app/build/outputs/apk/release/app-release.apk");
    expect(play).toMatch(/\n {2}opens:\n[^]*needs: release\n[^]*bash scripts\/app-smoke\.sh/);
  });
});
