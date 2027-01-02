import { describe, expect, it } from "vitest";
import { blocksMeGroups, blocksStudentItems, medicinesOpen } from "./blocks-config";
import { activeNavHref } from "./sections";
import { LEARN_GROUPS } from "./v2-config";

const full = { scope: "full" as const, showStudy: true, blocked: [] as string[], flags: { journal: "unlocked" } };
const names = (a: Parameters<typeof blocksStudentItems>[0]) => blocksStudentItems(a).map((i) => i.label);

describe("Blocks, student places", () => {
  it("five places; an ended batch and lectures only get places that suit them", () => {
    expect(names(full)).toEqual(["Today", "Learn", "Practise", "Clinic", "Me"]);
    expect(names({ ...full, clinic: false })).toEqual(["Today", "Learn", "Practise", "Doubts", "Me"]);
    expect(names({ scope: "lectures_only" })).toEqual(["Today", "Lectures", "Doubts", "Me"]);
    expect(names({ scope: "lectures_only", blocked: ["doubts"] })).toEqual(["Today", "Lectures", "Me"]);
  });
  it("has the pictures and words of the app: the stethoscope is Clinic; Tasks and Help", () => {
    const icon = Object.fromEntries(blocksStudentItems(full).map((i) => [i.label, i.icon]));
    expect(icon).toMatchObject({ Clinic: "stethoscope", Practise: "gamepad", Learn: "bookOpen" });
    expect(blocksMeGroups(full).flatMap((g) => g.rows.map((r) => r.label))).toContain("Help");
    expect(LEARN_GROUPS.flatMap((g) => g.rows.map((r) => r.label))).toContain("Tasks");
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
  });
  it("Me lists no page twice and no clinic page; medicines follow the per student switch", () => {
    const me = blocksMeGroups(full).flatMap((g) => g.rows.map((r) => r.href.split("#")[0]));
    expect(new Set(me).size).toBe(me.length);
    expect(me).not.toContain("/clinic");
    expect(medicinesOpen(full)).toBe(true);
    expect(medicinesOpen({ ...full, blocked: ["medicines"] })).toBe(false);
  });
});
