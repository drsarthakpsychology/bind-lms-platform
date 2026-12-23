import { describe, expect, it } from "vitest";
import { ADMIN_SECTIONS } from "./nav-config";
import { ADMIN_MORE_GROUPS, ADMIN_MORE_MATCH, ADMIN_V2_TABS, adminV2SidebarItems } from "./v2-config";
import { activeNavHref } from "./sections";

describe("admin navigation, new design", () => {
  it("phone tabs: Home, Students, Activity, Messages, More", () => {
    expect(ADMIN_V2_TABS.map((t) => t.label)).toEqual(["Home", "Students", "Activity", "Messages", "More"]);
    expect(ADMIN_V2_TABS.at(-1)?.href).toBe("/admin/more");
  });

  it("More lists every admin page, grouped in the phone app's order", () => {
    expect(ADMIN_MORE_GROUPS.map((g) => g.title)).toEqual(["Today", "Teaching", "Students", "Clinic and OPD", "Certificates", "Settings", "More"]);
    const hrefs = new Set(ADMIN_MORE_GROUPS.flatMap((g) => g.rows.map((r) => r.href)));
    // Nothing removed: every place the old More screen and the old tabs offered is still listed.
    // Leave and Online classes are one page now: Requests.
    const before = ["/admin/doubts", "/admin/cohorts", "/admin/clinic", "/admin/people", "/admin/requests", "/admin/remove", "/admin/triage", "/admin/courses", "/admin/forms", "/admin/credentials/types", "/admin/infra", "/settings"];
    const tabs = ADMIN_SECTIONS.flatMap((s) => s.tabs.filter((t) => !t.hidden).map((t) => t.href));
    expect([...before, ...tabs].filter((h) => !hrefs.has(h) && !["/admin/credentials", "/admin/clinic/leave", "/admin/clinic/online"].includes(h))).toEqual([]);
  });

  it("pages reached from More light the More tab; tab pages light their own tab", () => {
    const tabs = ADMIN_V2_TABS.map((t) => ({ ...t }));
    expect(activeNavHref(tabs, "/admin/courses/abc", null)).toBe("/admin/more");
    expect(activeNavHref(tabs, "/admin/credentials/issued", null)).toBe("/admin/more");
    expect(activeNavHref(tabs, "/admin/students/123", null)).toBe("/admin/students");
    expect(activeNavHref(tabs, "/admin/pulse", null)).toBe("/admin/activity");
    expect(activeNavHref(tabs, "/admin", null)).toBe("/admin");
    expect(ADMIN_MORE_MATCH).not.toContain("/admin/students");
  });

  it("desktop sidebar: Home, then the app's groups, every section once, then More", () => {
    const items = adminV2SidebarItems(ADMIN_SECTIONS);
    expect(items[0]).toMatchObject({ href: "/admin", exact: true });
    expect([...new Set(items.slice(1).map((i) => i.section))]).toEqual(["Today", "Teaching", "Students", "Clinic and OPD", "Certificates", "Settings", "More"]);
    const hrefs = items.map((i) => i.href);
    for (const s of ADMIN_SECTIONS) expect(hrefs.filter((h) => h === s.href)).toHaveLength(1);
    expect(hrefs).toEqual(expect.arrayContaining(["/admin/clinic/opd-board", "/admin/clinic/requests", "/admin/more"]));
  });

  it("OPD and Requests light up on their own pages; the rest of the clinic lights Clinic today", () => {
    const items = adminV2SidebarItems(ADMIN_SECTIONS);
    expect(activeNavHref(items, "/admin/clinic/opd-board/papers", null)).toBe("/admin/clinic/opd-board");
    expect(activeNavHref(items, "/admin/clinic/schedule", null)).toBe("/admin/clinic/opd-board");
    expect(activeNavHref(items, "/admin/clinic/requests", null)).toBe("/admin/clinic/requests");
    expect(activeNavHref(items, "/admin/clinic/attendance", null)).toBe("/admin/clinic");
    expect(activeNavHref(items, "/admin/more", null)).toBe("/admin/more");
  });
});
