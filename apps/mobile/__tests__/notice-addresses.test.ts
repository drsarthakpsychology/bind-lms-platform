/**
 * Every address our notices use opens a real screen of the app, never the
 * website and never the wrong page. The addresses are read out of the server
 * code that writes the notices, so a new one is checked the day it is added.
 */
import fs from "node:fs";
import path from "node:path";

import { hrefFor, pathFromLink } from "@/nav/targets";
import { toAppTarget } from "../../../src/lib/app-api/target";

const ROOT = path.join(__dirname, "../../..");
const APP = path.join(__dirname, "../app");
const SENDS = /sendNotifications|notifyClinic|queuePush|queueAdminPush|BellRow|notifyAdmins|type Reminder\b|SCHEDULE_LINK|sessionPath/;

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return files(p);
    return /\.ts$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [p] : [];
  });
}

/** `/courses/${l.courseId}/lessons/${l.id}?tab=x` to `/courses/x1/lessons/x1?tab=x`. A last part that is only sometimes there (`${c ? ...`) is left out. */
const filled = (s: string) => s.replace(/^\$\{(appUrl\(\)|site)\}/, "").replace(/written\/\$\{[^}]*\}/, "written/long").replace(/\$\{(?:[^{}]|\{[^}]*\})*\}/g, "x1").replace(/\$\{.*$/, "");

function addresses(): Map<string, string> {
  const out = new Map<string, string>();
  for (const f of files(path.join(ROOT, "src/lib"))) {
    const src = fs.readFileSync(f, "utf8");
    if (!SENDS.test(src) || /app-api\/(target|contract)|\/search\/|\/email\//.test(f)) continue;
    const found = [
      ...src.matchAll(/\b(?:link|href):[^,;\n]*?["`]((?:\$\{appUrl\(\)\})?\/[^"`]*)["`]/g),
      ...src.matchAll(/\b[A-Za-z_]*(?:LINK|Link|Path) = (?:\([^)]*\) => )?["`](\/[^"`]*)["`]/g),
      ...src.matchAll(/<a href="((?:\$\{appUrl\(\)\})?\/[^"]*)"/g),
    ];
    for (const m of found) out.set(filled(m[1]!), path.relative(ROOT, f));
  }
  return out;
}

/** True when a file under app/ answers this address. */
function isScreen(href: string): boolean {
  const seg = href.split("?")[0]!.split("/").filter(Boolean);
  const walk = (dir: string, left: string[]): boolean => {
    const here = fs.readdirSync(dir, { withFileTypes: true });
    const groups = here.filter((e) => e.isDirectory() && /^\(.*\)$/.test(e.name));
    if (groups.some((g) => walk(path.join(dir, g.name), left))) return true;
    const [first, ...rest] = left;
    if (first === undefined) return here.some((e) => e.name === "index.tsx");
    for (const e of here) {
      const name = e.name.replace(/\.tsx$/, "");
      if (name !== first && !/^\[.*\]$/.test(name)) continue;
      if (e.isDirectory() ? walk(path.join(dir, e.name), rest) : !rest.length) return true;
    }
    return false;
  };
  return walk(APP, seg);
}

describe("every address our notices use", () => {
  const all = [...addresses()];
  it("finds the addresses in the server code", () => {
    const list = all.map(([a]) => a);
    for (const a of ["/opd", "/leave", "/clinic", "/team", "/leaderboard", "/me/requests", "/admin/credentials/requests", "/admin/clinic/session/x1", "/notifications/x1", "/courses/x1/lessons/x1?tab=assignment"]) expect(list).toContain(a);
  });
  it.each(all)("%s opens a screen of the app (%s)", (web) => {
    const href = hrefFor(toAppTarget(web));
    expect([web, href, !!href && isScreen(href)]).toEqual([web, href, true]);
    // A link tapped in an email and a tapped notice go to the same place.
    if (!web.startsWith("/courses/")) expect(pathFromLink(`https://vibhapsychology.com${web}`)).toBe(href);
  });
  it("the right screen, not just any screen", () => {
    const at = (web: string) => hrefFor(toAppTarget(web));
    expect(at("/me/requests")).toBe("/requests");
    expect(at("/me/record")).toBe("/record");
    expect(at("/settings")).toBe("/settings");
    expect(at("/admin/credentials/requests")).toBe("/admin/course-requests");
    expect(at("/admin/clinic/requests")).toBe("/admin/clinic/requests");
    expect(at("/admin/clinic/opd-board/papers")).toBe("/admin/clinic/papers");
    expect(at("/admin/clinic/opd-board?cohort=c1")).toBe("/admin/clinic/board");
    expect(at("/admin/clinic/session/s1")).toBe("/admin/clinic/session/s1");
    expect(at("/admin/people/k1")).toBe("/admin/person/k1");
    expect(at("/opd?view=papers")).toBe("/clinic/papers");
    expect(at("/team")).toBe("/clinic/team");
    // What an older server sent for the same notice.
    expect(hrefFor({ screen: "settings", web: "/me/requests" })).toBe("/requests");
    // No app screen: the website, as before.
    expect(at("/admin/credentials/studio")).toBeNull();
  });
});
