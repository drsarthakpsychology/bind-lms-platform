import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ADMIN_MENU_ROWS } from "./admin-menu";
import { ADMIN_PLACES, BLOCKS_ADMIN_ITEMS, BLOCKS_ADMIN_TABS, adminPlaceTabs, blocksMeGroups, blocksMoreGroups, blocksStudentItems, medicinesOpen } from "./blocks-config";
import { activeNavHref } from "./sections";

const full = { scope: "full" as const, showStudy: true, blocked: [] as string[], flags: { journal: "unlocked" } };
const names = (a: Parameters<typeof blocksStudentItems>[0]) => blocksStudentItems(a).map((i) => i.label);

describe("Blocks, student places", () => {
  it("five places; an ended batch and lectures only get places that suit them", () => {
    expect(names(full)).toEqual(["Today", "Learn", "Practise", "Clinic", "Me"]);
    expect(names({ ...full, clinic: false })).toEqual(["Today", "Learn", "Practise", "Doubts", "Me"]);
    expect(names({ scope: "lectures_only" })).toEqual(["Today", "Lectures", "Doubts", "Me"]);
    expect(names({ scope: "lectures_only", blocked: ["doubts"] })).toEqual(["Today", "Lectures", "Me"]);
  });
  it.each([
    ["/dashboard", "/dashboard"],
    ["/courses/abc/lessons/x", "/learn"],
    ["/assignments", "/learn"],
    ["/study/m1/s1", "/learn"],
    ["/practice/medicines/lithium", "/learn"],
    ["/tools/psychopharm/lithium", "/learn"],
    ["/practice/osce", "/practise"],
    ["/games/blitz", "/practise"],
    ["/prep/mock", "/practise"],
    ["/clinic", "/clinic"],
    ["/schedule", "/clinic"],
    ["/attendance/scan", "/clinic"],
    ["/leave", "/clinic"],
    ["/opd", "/clinic"],
    ["/team", "/clinic"],
    ["/progress", "/me"],
    ["/study/map", "/me"],
    ["/doubts", "/me"],
    ["/wall", "/me"],
    ["/leaderboard", "/me"],
  ])("%s lights %s", (p, tab) => {
    expect(activeNavHref(blocksStudentItems(full), p)).toBe(tab);
  });
  it("after the batch has ended: clinic history is in Me, Doubts has its own place", () => {
    const a = { ...full, clinic: false };
    const me = blocksMeGroups(a).flatMap((g) => g.rows.map((r) => r.href));
    expect(me).toEqual(expect.arrayContaining(["/attendance", "/schedule", "/achievements"]));
    expect(me).not.toContain("/doubts");
    expect(activeNavHref(blocksStudentItems(a), "/attendance")).toBe("/me");
    expect(activeNavHref(blocksStudentItems(a), "/wall")).toBe("/doubts");
  });
  it("Me lists no page twice and no clinic page; medicines follow the per student switch", () => {
    const me = blocksMeGroups(full).flatMap((g) => g.rows.map((r) => r.href.split("#")[0]));
    expect(new Set(me).size).toBe(me.length);
    expect(me).not.toContain("/clinic");
    expect(medicinesOpen(full)).toBe(true);
    expect(medicinesOpen({ ...full, blocked: ["medicines"] })).toBe(false);
  });
});

describe("Blocks, admin places", () => {
  it("seven places; the phone bar holds four and More", () => {
    expect(BLOCKS_ADMIN_ITEMS.map((i) => i.label)).toEqual(["Today", "Students", "Clinic", "Teaching", "Messages", "Admissions", "Settings"]);
    expect(BLOCKS_ADMIN_TABS.map((i) => i.label)).toEqual(["Today", "Students", "Clinic", "Teaching", "More"]);
  });
  it("every admin page is in exactly one place, and every row is a real menu row", () => {
    const all = ADMIN_PLACES.flatMap((p) => p.tabs.flatMap((t) => [t.href, ...(t.sub ?? []), ...(t.inside ?? [])]));
    expect(new Set(all).size).toBe(all.length);
    expect(ADMIN_MENU_ROWS.map((r) => r.href).filter((h) => !all.includes(h))).toEqual([]);
    const rows = new Set(ADMIN_MENU_ROWS.map((r) => r.href));
    expect(ADMIN_PLACES.flatMap((p) => p.tabs.flatMap((t) => [t.href, ...(t.sub ?? [])])).filter((h) => !rows.has(h))).toEqual([]);
  });
  it("no menu row is a page that only redirects", () => {
    const app = path.resolve(import.meta.dirname, "../../app/(dashboard)");
    const bad = ADMIN_MENU_ROWS.filter((r) => {
      const src = fs.readFileSync(path.join(app, r.href, "page.tsx"), "utf8");
      return !/</.test(src.replace(/^import.*$/gm, "")) && /redirect\(/.test(src);
    });
    expect(bad.map((r) => r.href)).toEqual([]);
  });
  it("More lists only what is not on the bar, once each; a View Admin does not see Admins", () => {
    expect(blocksMoreGroups(false).map((g) => g.title)).toEqual(["Messages", "Admissions", "Settings"]);
    const hrefs = blocksMoreGroups(false).flatMap((g) => g.rows.map((r) => r.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toContain("/admin/management");
    expect(blocksMoreGroups(true).flatMap((g) => g.rows.map((r) => r.href))).not.toContain("/admin/management");
  });
  it.each([
    ["/admin", "/admin", null],
    ["/admin/students/123", "/admin/students", "Students"],
    ["/admin/pulse", "/admin/students", "Activity"],
    ["/admin/credentials/issued", "/admin/students", "Certificates"],
    ["/admin/clinic/schedule", "/admin/clinic", "OPD"],
    ["/admin/clinic/session/9", "/admin/clinic", "Clinic"],
    ["/admin/clinic/allowances", "/admin/clinic", "Leaves allowed"],
    ["/admin/clinic/online", "/admin/clinic", "Requests"],
    ["/admin/sim-review", "/admin/courses", "Submitted work"],
    ["/admin/psychopharm/editor/x", "/admin/courses", "Medicines"],
    ["/admin/credentials/settings", "/admin/flags", "Certificate settings"],
    ["/admin/doubts/4", "/admin/emails", "Doubts and concerns"],
  ])("%s lights %s and the tab %s", (p, place, tab) => {
    expect(activeNavHref(BLOCKS_ADMIN_ITEMS, p)).toBe(place);
    const cur = adminPlaceTabs(p)?.tabs.filter((t) => t.current) ?? [];
    expect(cur.map((t) => t.label)).toEqual(tab ? [tab] : []);
  });
  it("a tab with several pages shows them in one second row", () => {
    const t = adminPlaceTabs("/admin/learning")!;
    expect(t.sub.map((x) => x.label)).toEqual(["Activity", "Students who need help", "Learning insights", "Wellbeing check-ins"]);
    expect(t.sub.filter((x) => x.current).map((x) => x.label)).toEqual(["Learning insights"]);
  });
});
