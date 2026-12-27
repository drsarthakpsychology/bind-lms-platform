import { readFileSync } from "node:fs";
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

const LIVE_BY_HAND = "if: github.event_name == 'workflow_dispatch' && inputs.api_mode == 'live'";

describe("app-android.yml", () => {
  it("publishes only from a live build run by hand", () => {
    const publish = job("publish");
    expect(publish).toContain(`    ${LIVE_BY_HAND}`);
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

  it("never sends the new app (look = next) to the website", () => {
    const publish = job("publish");
    expect(publish).toContain(`    ${LIVE_BY_HAND} && inputs.look != 'next'\n`);
    // Its file has another name, so the publish job could not even find it.
    expect(publish).not.toContain("FILE_NAME");
    expect(file).toContain("FILE_NAME: ${{ github.event_name == 'workflow_dispatch' && inputs.look == 'next' && 'vibha-new' || 'vibha-psychology' }}");
  });

  it("only a run by hand can choose the new app, and the APK is checked before it is kept", () => {
    expect(file).toContain("VIBHA_LOOK: ${{ github.event_name == 'workflow_dispatch' && inputs.look == 'next' && 'next' || '' }}");
    const build = job("build");
    expect(build.indexOf("android-look-check.sh")).toBeGreaterThan(build.indexOf("assembleRelease"));
    expect(build.indexOf("android-look-check.sh")).toBeLessThan(build.indexOf("upload-artifact"));
  });
});
