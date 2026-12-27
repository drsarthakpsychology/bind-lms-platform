import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { behindFor, cameFrom, isOneThing, NAMED_PLACES, placeName, wayBack } from "./way-back";

const clinic = { href: "/admin/clinic?cohort=a", label: "Clinic" };

describe("Back goes where the person came from", () => {
  it("the parent as it was left: same batch, day and filter", () => {
    expect(wayBack(["/admin", "/admin/clinic?cohort=a&date=2026-12-20"], "/admin/clinic/session/1", clinic)).toEqual({ href: "/admin/clinic?cohort=a&date=2026-12-20", label: "Clinic", step: true });
  });
  it("another page than the parent is named, and it goes there", () => {
    expect(wayBack(["/admin"], "/admin/clinic/session/1", clinic)).toEqual({ href: "/admin", label: "Today", step: true });
    expect(wayBack(["/admin/students/9?tab=clinic"], "/admin/clinic/session/1", clinic)).toMatchObject({ href: "/admin/students/9?tab=clinic", label: "The student" });
  });
  it("Show code, Who is in, Back: the clinic, never the code again or Today", () => {
    const seen = ["/admin", "/admin/clinic?cohort=a", "/admin/clinic/session/1/code?cohort=a"];
    expect(wayBack(seen, "/admin/clinic/session/1", clinic)).toMatchObject({ href: "/admin/clinic?cohort=a", label: "Clinic" });
  });
  it("opened from an email or in a new tab: the parent", () => {
    expect(wayBack([], "/admin/clinic/session/1", clinic)).toEqual({ ...clinic, step: false });
    expect(wayBack(["/login"], "/admin/clinic/session/1", clinic)).toEqual({ ...clinic, step: false });
  });
  it("another batch is another place", () => {
    expect(behindFor(["/admin/clinic?cohort=b"], "/admin/clinic?cohort=a")).toBeNull();
    expect(behindFor(["/admin/clinic"], "/admin/clinic?cohort=a")).toBe("/admin/clinic");
  });
  it("the list with one open is not the list", () => {
    expect(behindFor(["/admin/emails?folder=inbox&q=asha", "/admin/emails?folder=inbox&q=asha&id=4", "/admin/emails?folder=inbox&q=asha&id=5"], "/admin/emails?folder=inbox")).toBe("/admin/emails?folder=inbox&q=asha");
  });
  it("tabs of this page, pages inside it and the one before in a queue are not where he came from", () => {
    expect(cameFrom(["/admin/doubts?view=wrong", "/admin/doubts/1?view=wrong"], "/admin/doubts/2")).toBe("/admin/doubts?view=wrong");
    expect(cameFrom(["/admin", "/admin/students?q=as", "/admin/students/3"], "/admin/students")).toBe("/admin");
  });
  it("a part of the same page goes up to the whole page, or out when it was opened straight", () => {
    const opd = { href: "/opd", label: "My OPD days" };
    expect(wayBack(["/clinic", "/opd"], "/opd", opd)).toEqual({ ...opd, step: true });
    expect(wayBack(["/clinic"], "/opd", opd)).toMatchObject({ href: "/clinic", label: "Clinic" });
    expect(wayBack([], "/opd", opd)).toEqual({ ...opd, step: false });
  });
  it("a medicine goes back to its group, or to the list with the search kept", () => {
    const list = { href: "/practice/medicines", label: "Medicines" };
    expect(wayBack(["/practice/medicines?q=lith", "/practice/medicines/class/mood"], "/practice/medicines/lithium", list)).toEqual({ href: "/practice/medicines/class/mood", label: "The medicine group", step: true });
    expect(wayBack(["/practice/medicines?q=lith"], "/practice/medicines/lithium", list)).toEqual({ ...list, href: "/practice/medicines?q=lith", step: true });
    expect(wayBack(["/study/m2"], "/study/notes/sleep", { href: "/study/notes", label: "Quick Notes" })).toMatchObject({ href: "/study/m2", label: "The module" });
  });
  it("a form being filled or a game is never offered", () => {
    for (const p of ["/admin/forms/new", "/admin/forms/7/edit", "/admin/students/add", "/practice/daily", "/login"]) expect(placeName(p), p).toBeNull();
    expect(isOneThing("/admin/students/3")).toBe(true);
    expect(isOneThing("/admin/students")).toBe(false);
  });
  it("every named place is a real page", () => {
    const app = path.resolve(import.meta.dirname, "../../app/(dashboard)");
    expect(NAMED_PLACES.filter((p) => !fs.existsSync(path.join(app, p, "page.tsx")))).toEqual([]);
  });
});
