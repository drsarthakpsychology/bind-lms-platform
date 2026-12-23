import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, normalize, sep } from "node:path";
import { stripComments } from "./strip-comments";

/**
 * Instant back-navigation (`experimental.staleTimes.dynamic` in next.config.ts)
 * lets the browser reuse a page it showed a moment ago without asking the
 * server. That is only safe when every save tells the browser its kept pages
 * are out of date: a server action that calls revalidatePath / revalidateTag /
 * updateTag or writes a cookie, or a screen that calls router.refresh() (or
 * uses RefreshOnSave) after the save. A save that does neither would leave the
 * old page on screen for up to 30 seconds.
 *
 * This test lists every student-side save that does neither:
 *  - "use server" files outside the admin area that never revalidate and never
 *    write a cookie, unless every screen that calls them refreshes;
 *  - client files outside the admin area that send a POST, PUT, PATCH or DELETE
 *    (or a beacon) and never refresh.
 *
 * The list on 19 Dec 2026 is KNOWN below. Rules:
 *  1. The list may only shrink. A new save must refresh, or be added to KNOWN
 *     with a reason in the commit.
 *  2. staleTimes may be turned on only when the list is empty.
 */

const SRC = join(process.cwd(), "src");

const REVALIDATES = /\brevalidatePath\(|\brevalidateTag\(|\bupdateTag\(|\bcookieStore\.(?:set|delete)\(|\bcookies\(\)\)?\.(?:set|delete)\(/;
const REFRESHES = /\brouter\.refresh\(|\bRefreshOnSave\b/;
const SENDS_WRITE = /method:\s*["'](?:POST|PUT|PATCH|DELETE)["']|\bsendBeacon\(/;

/** Admin screens, API routes and public pages are not part of the student's signed-in site. */
const outside = (rel: string) => /(^|\/)admin(\/|-|\.)/.test(rel) || rel.startsWith("lib/admin") || rel.startsWith("components/admin") || rel.startsWith("app/api/") || (rel.startsWith("app/") && !rel.startsWith("app/(dashboard)/"));

export function savesThatNeverRefresh(root: string = SRC): string[] {
  const files: string[] = [];
  (function walk(dir: string) {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.tsx?$/.test(name) && !/\.(test|spec)\.|\.d\.ts$/.test(name)) files.push(p);
    }
  })(root);
  // Comments do not count: a `router.refresh(` in a note refreshes nothing.
  const text = new Map(files.map((f) => [f, stripComments(readFileSync(f, "utf8"))]));
  const rel = (f: string) => f.slice(root.length + 1).split(sep).join("/");
  const directive = (f: string) => /^\s*["']use (client|server)["']/.exec(text.get(f)!)?.[1] ?? "";
  const resolve = (from: string, spec: string) => {
    const base = spec.startsWith("@/") ? join(root, spec.slice(2)) : spec.startsWith(".") ? normalize(join(dirname(from), spec)) : null;
    if (!base) return null;
    return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")].find((c) => text.has(c)) ?? null;
  };
  const importers = new Map<string, string[]>();
  for (const f of files) {
    for (const m of text.get(f)!.matchAll(/from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
      const target = resolve(f, m[1] ?? m[2]);
      if (target) importers.set(target, [...(importers.get(target) ?? []), f]);
    }
  }

  const out: string[] = [];
  for (const f of files) {
    const r = rel(f);
    if (outside(r)) continue;
    const src = text.get(f)!;
    if (directive(f) === "server") {
      if (REVALIDATES.test(src)) continue;
      const screens = (importers.get(f) ?? []).filter((u) => !outside(rel(u)) && directive(u) === "client");
      // Covered only when there are calling screens and each one refreshes.
      if (screens.length && screens.every((u) => REFRESHES.test(text.get(u)!))) continue;
      out.push(`action ${r}`);
    } else if (/\bfetch\(|\bsendBeacon\(/.test(src) && SENDS_WRITE.test(src) && !REFRESHES.test(src)) {
      out.push(`fetch ${r}`);
    }
  }
  return out.sort();
}

/** 19 Dec 2026. Delete a line when its file refreshes after the save. */
const KNOWN: string[] = [
  "action app/(dashboard)/_clinic/bridge.ts",
  "action app/(dashboard)/_clinic/team-bridge.ts",
  "action app/(dashboard)/_clinic/tracking-bridge.ts",
  "action app/(dashboard)/achievements/actions.ts",
  "action app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions.ts",
  "action app/(dashboard)/courses/[courseId]/lessons/[lessonId]/attention-actions.ts",
  "action app/(dashboard)/games/blitz/actions.ts",
  "action app/(dashboard)/games/comorbid/actions.ts",
  "action app/(dashboard)/games/escape/actions.ts",
  "action app/(dashboard)/games/lab/actions.ts",
  // The screen that plays it (components/play/quick-round.tsx) refreshes at the end of a round; it is handed the action by the page.
  "action app/(dashboard)/games/quiz/actions.ts",
  // Played only by older app builds now (the website asks these in Quick quiz).
  "action app/(dashboard)/games/rx/actions.ts",
  "action app/(dashboard)/games/sort/actions.ts",
  "action app/(dashboard)/games/ward/actions.ts",
  "action app/(dashboard)/practice/daily/actions.ts",
  "action app/(dashboard)/practice/detective/actions.ts",
  "action app/(dashboard)/practice/detective/casefile-actions.ts",
  "action app/(dashboard)/practice/osce/actions.ts",
  "action app/(dashboard)/practice/scenarios/actions.ts",
  "action app/(dashboard)/practice/testing/actions.ts",
  "action app/(dashboard)/practice/two-minute-clinic/actions.ts",
  "action app/(dashboard)/prep/long/actions.ts",
  "action app/(dashboard)/settings/reminder-actions.ts",
  "action app/(dashboard)/study/actions.ts",
  "action app/(dashboard)/study/placement/actions.ts",
  "action app/(dashboard)/wall/conduct-actions.ts",
  "action lib/cases/progress-actions.ts",
  "action lib/clinic/actions.ts",
  "action lib/clinic/round-actions.ts",
  "action lib/clinic/team-actions.ts",
  // The answer of every save is the whole new page (team updates) or the new row (requests), and the screen shows it at once.
  "action lib/clinic/team-update-actions.ts",
  "action lib/clinic/tracking-actions.ts",
  "action lib/course-end/actions.ts",
  "action lib/history/actions.ts",
  "action lib/study/marks-actions.ts",
  "action lib/tips/actions.ts",
  "fetch app/(dashboard)/courses/[courseId]/lessons/[lessonId]/video-player.tsx",
  "fetch app/(dashboard)/games/duel/duel-game.tsx",
  "fetch app/(dashboard)/practice/check-in/checkin-form.tsx",
  "fetch app/(dashboard)/practice/consulting-room/case-picker.tsx",
  "fetch app/(dashboard)/practice/consulting-room/session/[sessionId]/debrief-view.tsx",
  "fetch app/(dashboard)/practice/consulting-room/session/[sessionId]/graded-view.tsx",
  "fetch app/(dashboard)/practice/consulting-room/session/[sessionId]/session-view.tsx",
  "fetch app/(dashboard)/practice/formulation/forge.tsx",
  "fetch app/(dashboard)/practice/formulation/peer-wall.tsx",
  "fetch app/(dashboard)/practice/judgment/judgment-arena.tsx",
  "fetch app/(dashboard)/practice/library/library-list.tsx",
  "fetch app/(dashboard)/practice/mse/level-domain.tsx",
  "fetch app/(dashboard)/practice/mse/level-full-mse.tsx",
  "fetch app/(dashboard)/practice/mse/level-live-mse.tsx",
  "fetch app/(dashboard)/practice/mse/level-observe.tsx",
  "fetch app/(dashboard)/practice/osce/osce-station.tsx",
  "fetch app/(dashboard)/practice/role-play/role-play-lobby.tsx",
  "fetch app/(dashboard)/practice/role-play/role-play-room.tsx",
  "fetch app/(dashboard)/reflect/journal-view.tsx",
  "fetch app/(dashboard)/wall/wall-view.tsx",
  "fetch components/analytics/visit-tracker.tsx",
  "fetch components/practice/quiz-check.tsx",
  // Loads the page again, or swaps the picture everywhere (photo-index).
  "fetch components/profile-photo/save.ts",
  "fetch components/psychopharm/editor-pane.tsx",
  "fetch lib/ai/client.ts",
  "fetch lib/ai/diagnostics.ts",
  "fetch lib/auth/roster.ts",
  "fetch lib/funnel/client.ts",
  "fetch lib/learn/track.ts",
  "fetch lib/practice/competency-client.ts",
  "fetch lib/save/client.ts",
  "fetch lib/sim/llm-gateway.ts",
  "fetch lib/voice/stt.ts",
  "fetch lib/voice/synthesize.ts",
  "fetch lib/voice/use-livekit-session.ts",
];

describe("saves that do not tell the browser its kept pages are out of date", () => {
  const found = savesThatNeverRefresh();

  it("the list has not grown or changed (fix the save, or delete a fixed line from KNOWN)", () => {
    expect(found).toEqual(KNOWN);
  });

  it("instant back-navigation stays off until the list is empty", () => {
    const config = readFileSync(join(process.cwd(), "next.config.ts"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const on = /staleTimes\s*:\s*\{[^}]*dynamic\s*:\s*[1-9]/.test(config);
    if (on) expect(found, "staleTimes.dynamic is on while these saves never refresh").toEqual([]);
    expect(on && found.length > 0).toBe(false);
  });
});

describe("the scan itself", () => {
  function tree(files: Record<string, string>): string {
    const root = mkdtempSync(join(tmpdir(), "stale-writes-"));
    for (const [name, body] of Object.entries(files)) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), body);
    }
    return root;
  }
  const ACTION = `"use server";\nexport async function save() {}\n`;

  it("a router.refresh( inside a comment does not count; a real one does", () => {
    const root = tree({
      "app/(dashboard)/a/actions.ts": ACTION,
      "app/(dashboard)/a/form.tsx": `"use client";\nimport { save } from "./actions";\n// later: router.refresh()\n/* router.refresh() */\nexport const Form = () => save;\n`,
      "app/(dashboard)/b/actions.ts": ACTION,
      "app/(dashboard)/b/form.tsx": `"use client";\nimport { save } from "./actions";\nexport const Form = ({ router }: { router: { refresh(): void } }) => () => save().then(() => router.refresh());\n`,
      "app/(dashboard)/c/actions.ts": `"use server";\nimport { revalidatePath } from "next/cache";\nexport async function save() { revalidatePath("/c"); }\n`,
      "app/(dashboard)/d/box.tsx": `"use client";\n// router.refresh()\nexport const send = () => fetch("/api/x", { method: "POST" });\n`,
      "app/(dashboard)/e/box.tsx": `"use client";\n// fetch("/api/x", { method: "POST" })\nexport const nothing = 1;\n`,
      "app/(dashboard)/admin/x/actions.ts": ACTION,
    });
    try {
      expect(savesThatNeverRefresh(root)).toEqual(["action app/(dashboard)/a/actions.ts", "fetch app/(dashboard)/d/box.tsx"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
