import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { STATIC_ENTRIES, visibleEntries } from "@/lib/search/palette";
import { ADMIN_BAR_ITEMS, ADMIN_PAGES, ADMIN_PLACE_ITEMS, ADMIN_PLACES, adminMoreGroups, adminPlaceOf, adminPlaceTabs } from "./admin-places";
import { activeNavHref } from "./sections";

const ADMIN_DIR = path.resolve(import.meta.dirname, "../../app/(dashboard)/admin");
const source = (href: string) => fs.readFileSync(path.join(ADMIN_DIR, "..", href, "page.tsx"), "utf8");
/** Every admin page with something on it, as an address. Pages of one record ([id]) and pages that only redirect are left out. */
function pages(dir = ADMIN_DIR, at = "/admin"): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return e.name.startsWith("_") || e.name.startsWith("[") ? [] : pages(path.join(dir, e.name), `${at}/${e.name}`);
    return e.name === "page.tsx" && !redirects(at) ? [at] : [];
  });
}
function redirects(href: string): boolean {
  const src = source(href).replace(/^import.*$/gm, "");
  return /redirect\(/.test(src) && !/return \(?\s*</.test(src);
}

describe("admin places", () => {
  it("six places; the phone bar is the app's five tabs", () => {
    expect(ADMIN_PLACE_ITEMS.map((i) => i.label)).toEqual(["Today", "Students", "OPD", "Teaching", "Messages", "More"]);
    expect(ADMIN_BAR_ITEMS.map((i) => i.label)).toEqual(["Today", "Students", "OPD", "Teaching", "Messages"]);
  });

  it("every page stands in exactly one place", () => {
    const all = ADMIN_PLACES.flatMap((p) => p.groups.flatMap((g) => g.tabs.flatMap((t) => [t.href, ...(t.sub ?? []).map((x) => x.href), ...(t.inside ?? []).map((x) => x.href), ...(t.prefixes ?? [])])));
    expect(new Set(all).size).toBe(all.length);
  });

  it("no admin page is left without a place, and search finds each of them", () => {
    // More is the list itself. AI cases and Mark online open from their own pages; they light their place.
    const byAddress = ["/admin/more", "/admin/ai-cases", "/admin/clinic/online", "/admin/courses/new", "/admin/forms/new", "/admin/website/photos", "/admin/lab/experiments"];
    const listed = new Set(ADMIN_PAGES.map((p) => p.href));
    expect(pages().filter((h) => !listed.has(h) && !byAddress.includes(h))).toEqual([]);
    expect(byAddress.filter((h) => !adminPlaceOf(h))).toEqual([]);
    const found = new Set(visibleEntries(STATIC_ENTRIES, { isAdmin: true }).map((e) => e.href));
    expect([...listed].filter((h) => !found.has(h))).toEqual([]);
  });

  it("no row opens a page that only sends on", () => {
    expect(ADMIN_PAGES.filter((p) => redirects(p.href)).map((p) => p.href)).toEqual([]);
  });

  it("a View Admin is never offered a Super Admin page: tabs, More, search", () => {
    const hrefs = (v: boolean) => adminMoreGroups(v).flatMap((g) => g.rows.map((r) => r.href));
    expect(hrefs(false)).toContain("/admin/management");
    expect(hrefs(true)).not.toContain("/admin/management");
    expect(adminPlaceTabs("/admin/infra", true)!.tabs.map((t) => t.href)).not.toContain("/admin/management");
    const search = (viewOnly: boolean) => visibleEntries(STATIC_ENTRIES, { isAdmin: true, viewOnly }).map((e) => e.href);
    expect(search(false)).toContain("/admin/management");
    expect(search(true)).not.toContain("/admin/management");
  });

  it("a row of tabs holds five at most before the three dots", () => {
    for (const p of ADMIN_PLACES) for (const g of p.groups) expect(g.tabs.filter((t) => !t.rare).length, `${p.label} ${g.title ?? ""}`).toBeLessThanOrEqual(5);
  });

  it.each([
    ["/admin", "/admin", null],
    ["/admin/students/123", "/admin/students", "Students"],
    ["/admin/pulse", "/admin/students", "Activity"],
    ["/admin/clinic/schedule", "/admin/clinic/opd-board", "OPD"],
    ["/admin/clinic/opd-day", "/admin/clinic/opd-board", "OPD"],
    ["/admin/clinic/session/9", "/admin/clinic/opd-board", "Clinic"],
    ["/admin/clinic/online", "/admin/clinic/opd-board", "Requests"],
    ["/admin/clinic/timetable", "/admin/clinic/timetable", "Sessions"],
    ["/admin/clinic/attendance", "/admin/clinic/timetable", "Attendance"],
    ["/admin/courses/4", "/admin/clinic/timetable", "Courses"],
    ["/admin/sim-review", "/admin/clinic/timetable", "Work to check"],
    ["/admin/ai-cases", "/admin/clinic/timetable", "Work to check"],
    ["/admin/forms/4", "/admin/emails", "Forms"],
    ["/admin/doubts/4", "/admin/emails", "Doubts"],
    ["/admin/people/4", "/admin/more", "Enquiries"],
    ["/admin/credentials", "/admin/more", "Give a certificate"],
    ["/admin/credentials/settings", "/admin/more", "Certificate settings"],
    ["/admin/website/photos", "/admin/more", "Your website"],
    ["/settings", "/admin/more", "My settings"],
  ])("%s lights %s and the tab %s", (p, place, tab) => {
    expect(activeNavHref(ADMIN_PLACE_ITEMS, p)).toBe(place);
    expect((adminPlaceTabs(p)?.tabs ?? []).filter((t) => t.current).map((t) => t.label)).toEqual(tab ? [tab] : []);
  });

  it("the tabs of a page in More are those of its heading only", () => {
    expect(adminPlaceTabs("/admin/requests")!.tabs.map((t) => t.label)).toEqual(["Enquiries", "Colleges", "This week", "Where people stop"]);
  });
});
