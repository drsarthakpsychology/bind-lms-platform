/**
 * No link in the menus, the phone bar, search, the hubs, Back buttons or the
 * source points to a missing page. Pages are read from src/app; an old
 * address counts when next.config.ts redirects it. Old addresses that moved
 * (/games/daily, /games/detective, /learn/...) must not be linked any more.
 */
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import { ADMIN_ITEMS, ADMIN_SECTIONS, LECTURE_ONLY_ITEMS, STUDENT_ITEMS } from "./nav-config";
import { ADMIN_MENU_ROWS } from "./admin-menu";
import { ADMIN_TABS, LECTURE_ONLY_TABS, STUDENT_TABS, STUDENT_TABS_NO_STUDY } from "./bottom-tab-bar";
import { backTarget, defaultBack } from "./sections";
import { STATIC_ENTRIES } from "@/lib/search/palette";
import { BOARDS } from "@/lib/standing/boards";
import { MORE, PLACES as GAME_PLACES, PRACTICAL } from "@/lib/practise/places";
import { OLD_GAMES, OLD_TOOLS } from "@/lib/practise/tools";
import { pickContinue } from "@/app/(dashboard)/dashboard/next-step";
import { APP_LINK_PATHS } from "@/lib/app-links";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const APP = path.join(ROOT, "src/app");

/** Every page and route handler, as path segments ("(group)" folders dropped). */
function routes(): string[][] {
  const out: string[][] = [];
  const walk = (dir: string, segs: string[]) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (e.name.startsWith("_")) continue;
        walk(path.join(dir, e.name), /^\(.*\)$/.test(e.name) ? segs : [...segs, e.name]);
      } else if (/^(page\.tsx|route\.ts)$/.test(e.name)) out.push(segs);
    }
  };
  walk(APP, []);
  return out;
}

const ROUTES = routes();
let REDIRECTS: RegExp[] = [];

function isPage(p: string): boolean {
  const parts = p.split("/").filter(Boolean);
  return ROUTES.some((r) => {
    const last = r[r.length - 1] ?? "";
    if (/^\[\[?\.\.\./.test(last)) return parts.length >= r.length - 1 && r.slice(0, -1).every((s, i) => s.startsWith("[") || s === parts[i]);
    return r.length === parts.length && r.every((s, i) => s.startsWith("[") || s === parts[i]);
  });
}

/** A link resolves when a page answers it, or next.config redirects it. */
function resolves(href: string): boolean {
  const p = href.split(/[?#]/)[0].replace(/(.)\/$/, "$1") || "/";
  return isPage(p) || REDIRECTS.some((re) => re.test(p));
}

beforeAll(async () => {
  const rules = (await nextConfig.redirects?.()) ?? [];
  REDIRECTS = rules.map((r) => new RegExp(`^${r.source.replace(/:(\w+)\(([^)]+)\)/g, "($2)").replace(/:\w+[*+]/g, ".*").replace(/:\w+/g, "[^/]+")}$`));
});

const missing = (hrefs: string[]) => hrefs.filter((h) => h.startsWith("/") && !resolves(h));

describe("every menu link opens a page", () => {
  it("student menu, lecture-only menu and phone bars", () => {
    expect(missing(STUDENT_ITEMS.map((i) => i.href))).toEqual([]);
    expect(missing(LECTURE_ONLY_ITEMS.map((i) => i.href))).toEqual([]);
    expect(missing([...STUDENT_TABS, ...STUDENT_TABS_NO_STUDY, ...LECTURE_ONLY_TABS, ...ADMIN_TABS].map((t) => t.href))).toEqual([]);
  });

  it("admin places and their visible tabs", () => {
    expect(missing(ADMIN_SECTIONS.flatMap((s) => [s.href, ...s.tabs.filter((t) => !t.hidden).map((t) => t.href)]))).toEqual([]);
  });

  it("every admin menu page (More screen, sidebar, search) opens a page", () => {
    expect(missing([...ADMIN_MENU_ROWS.map((r) => r.href), ...ADMIN_ITEMS.map((i) => i.href)])).toEqual([]);
  });

  it("search entries, leaderboards, Practise and what older apps list", () => {
    expect(missing(STATIC_ENTRIES.map((e) => e.href))).toEqual([]);
    expect(missing(Object.values(BOARDS).map((b) => b.href))).toEqual([]);
    expect(missing([...GAME_PLACES, ...PRACTICAL, ...Object.values(MORE).flatMap((m) => m.choices), ...OLD_TOOLS, ...OLD_GAMES].map((t) => t.href))).toEqual([]);
  });

  it("every Home Continue card", () => {
    const study = { kind: "read", label: "Read 1.1", href: "/study/depression/1-1", module: "Depression", resumed: true };
    const cards = [
      pickContinue({ lecture: null, study: null, weakest: null, dailyCase: true }),
      pickContinue({ lecture: null, study: null, weakest: null, dailyCase: false }),
      pickContinue({ lecture: null, study, weakest: null, dailyCase: false }),
    ];
    expect(missing(cards.map((c) => c.href))).toEqual([]);
  });
});

describe("every Back button opens a page", () => {
  it("the default Back of every student page", () => {
    const student = ROUTES.map((r) => `/${r.join("/")}`).filter((p) => /^\/(study|prep|practice|games|progress|doubts|achievements|leaderboard|journey|wall|reflect|courses|tools|passport|record|notifications|settings)\b/.test(p));
    expect(student.length).toBeGreaterThan(40);
    const bad = student.map((p) => [p, defaultBack(p.replace(/\[[^\]]+\]/g, "x"))]).filter(([, b]) => !resolves(b));
    expect(bad).toEqual([]);
  });

  it("a ?from= Back goes to a real page", () => {
    for (const from of ["/dashboard", "/study/depression", "/revise", "/practice/weak-spots", "/progress"]) {
      expect(resolves(backTarget("/practice/daily", from).href), from).toBe(true);
    }
  });
});

/* ------------------------------------------------------------ the source */

const SRC = path.join(ROOT, "src");
function sourceFiles(dir = SRC, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) sourceFiles(f, out);
    else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(f);
  }
  return out;
}
// App server routes and their helpers hold API paths for the phone app, not links a person follows.
const API_DIRS = [path.join("src", "app", "api"), path.join("src", "lib", "app-api")];
// App Links are address prefixes the phone app claims, not links: checked on their own below.
const PREFIX_FILES = [path.join("src", "lib", "app-links.ts")];
const FILES = sourceFiles()
  .map((f) => ({ f: path.relative(ROOT, f), text: fs.readFileSync(f, "utf8") }))
  .filter(({ f }) => !API_DIRS.some((d) => f.startsWith(d)) && !PREFIX_FILES.includes(f));
// Search results carry the phone app's own address in an `app:` field: those are app screens, not website pages.
const APP_FIELD = /\bapp:\s*$/;
/** The phone app's screens (apps/mobile/app, expo-router: "(group)" folders dropped, index is its folder). */
const APP_SCREENS: string[][] = (() => {
  const out: string[][] = [];
  const walk = (dir: string, segs: string[]) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) walk(path.join(dir, e.name), /^\(.*\)$/.test(e.name) ? segs : [...segs, e.name]);
      else if (/\.tsx$/.test(e.name) && !/^(_layout|\+)/.test(e.name)) {
        const base = e.name.replace(/\.tsx$/, "");
        out.push(base === "index" ? segs : [...segs, base]);
      }
    }
  };
  walk(path.join(ROOT, "apps/mobile/app"), []);
  return out;
})();
function isAppScreen(p: string): boolean {
  const parts = p.split(/[?#]/)[0].split("/").filter(Boolean);
  return APP_SCREENS.some((r) => r.length === parts.length && r.every((s, i) => s.startsWith("[") || s === parts[i]));
}
// The cards of admin Today name the phone app's own server doors (under /api/app/v1): each must exist there.
const DOOR_DIR = path.join("src", "lib", "today");
function isAppDoor(p: string): boolean {
  const walk = (dir: string, left: string[]): boolean => {
    if (!fs.existsSync(dir)) return false;
    // A door, or the front part of some (`${path}/accept`).
    if (!left.length) return fs.readdirSync(dir).length > 0;
    return fs.readdirSync(dir, { withFileTypes: true }).some((e) => e.isDirectory() && (e.name === left[0] || /^\[.*\]$/.test(e.name)) && walk(path.join(dir, e.name), left.slice(1)));
  };
  return walk(path.join(ROOT, "src/app/api/app/v1"), p.split(/[?#]/)[0].split("/").filter(Boolean));
}
const PLACES = "dashboard|study|courses|practice|practise|revise|prep|games|progress|doubts|achievements|leaderboard|reflect|wall|journey|today|record|passport|tools|notifications|settings|learn|admin";

describe("no link in the source points to a missing page", () => {
  it("plain links", () => {
    const re = new RegExp(`["'\`](/(?:${PLACES})(?:/[a-z0-9-]+)*)/?(?:[?#][^"'\`]*)?["'\`]`, "g");
    const bad: string[] = [];
    for (const { f, text } of FILES) for (const m of text.matchAll(re)) if (!resolves(m[1]) && !(f.startsWith(DOOR_DIR) && isAppDoor(m[1]))) bad.push(`${f}: ${m[1]}`);
    // Admin tabs that only mark a place (hidden) are prefixes, not links.
    const hidden = new Set(ADMIN_SECTIONS.flatMap((s) => s.tabs.filter((t) => t.hidden).map((t) => t.href)));
    expect(bad.filter((b) => !hidden.has(b.split(": ")[1]))).toEqual([]);
  });

  it("links built from a value (`/study/${id}`)", () => {
    const re = /`(\/[a-z][a-z0-9/-]*\/)\$\{[^}]+\}((?:\/[a-z0-9-]+|\/\$\{[^}]+\})*)(?:[?#][^`]*)?`/g;
    const bad: string[] = [];
    for (const { f, text } of FILES) {
      for (const m of text.matchAll(re)) {
        if (m[1].startsWith("/api/")) continue;
        if (APP_FIELD.test(text.slice(Math.max(0, (m.index ?? 0) - 12), m.index))) {
          const ap = `${m[1]}x${m[2].replace(/\$\{[^}]+\}/g, "x")}`;
          if (!isAppScreen(ap)) bad.push(`${f}: app ${m[0]}`);
          continue;
        }
        const p = `${m[1]}x${m[2].replace(/\$\{[^}]+\}/g, "x")}`;
        if (!resolves(p) && !(f.startsWith(DOOR_DIR) && isAppDoor(p))) bad.push(`${f}: ${m[0]}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("every App Link prefix has website pages under it", () => {
    const bad = APP_LINK_PATHS.filter((p) => !resolves(p) && !ROUTES.some((r) => `/${r.join("/")}`.startsWith(`${p}/`)));
    expect(bad).toEqual([]);
  });

  it("no link to an address that moved or became part of a game", () => {
    // "/learn" itself is the Learn hub again (new design); only the old /learn/... pages moved.
    const moved = /["'`]\/(?:games\/(?:daily|detective|scenarios|terms|coach|play|quizzes|revise|rx|sort|comorbid)["'`?]|practice\/(?:terms|ethics|landmark|out-of-depth|two-minute-clinic)["'`?]|prep\/(?:wrong|review|smart\/(?:coach|quizzes|revise))["'`?]|learn\/|practice\/learn|study\/(?:activities|progress|coach|play|detective|scenarios|terms)["'`/?]|practice\/notes)/;
    // Not links: names that People, Access and the feature switches go by, and the rows older app builds list by their own screens.
    const keys = /\bpath: "\/practice\/(?:ethics|two-minute-clinic)"/g;
    const own = new Set(["src/lib/practise/tools.ts", "src/lib/practice/tools.ts"]);
    expect(FILES.filter(({ f, text }) => !own.has(f) && moved.test(text.replace(keys, ""))).map(({ f }) => f)).toEqual([]);
  });
});
