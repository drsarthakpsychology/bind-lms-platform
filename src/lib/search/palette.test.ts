import { describe, expect, it } from "vitest";
import { groupEntries, medicinePaletteEntries, mergeResults, modulePaletteEntries, searchPalette, serverEntries, startEntries, STATIC_ENTRIES, scoreEntry, visibleEntries } from "./palette";
import { MODULES } from "@/lib/study";
import { lectureOnlyAllowed } from "@/lib/auth/scope";
import { MEDS } from "@/lib/meds";

describe("command palette search", () => {
  it("exact label match ranks highest", () => {
    const hits = searchPalette(STATIC_ENTRIES, "ethics");
    expect(hits[0].id).toBe("ethics");
  });

  it("keyword match finds a tool by its alias", () => {
    const hits = searchPalette(STATIC_ENTRIES, "sim");
    expect(hits.map((h) => h.id)).toContain("cr");
  });

  it("finds both leaderboards, each by its own name", () => {
    const hits = searchPalette(STATIC_ENTRIES, "leaderboard").map((h) => h.id);
    expect(hits).toEqual(expect.arrayContaining(["leaderboard"]));
    expect(searchPalette(STATIC_ENTRIES, "leaderboard")[0].id).toBe("leaderboard");
    expect(searchPalette(STATIC_ENTRIES, "rankings")[0].id).toBe("leaderboard");
  });

  it("admin jobs: reply to doubts, message, add people", () => {
    expect(searchPalette(STATIC_ENTRIES, "reply to doubts")[0].id).toBe("ad-inbox");
    expect(searchPalette(STATIC_ENTRIES, "message")[0].id).toBe("ad-message");
    expect(searchPalette(STATIC_ENTRIES, "add people")[0].href).toBe("?add=people");
  });

  it("the name a game had before still finds it, and its topic", () => {
    const top = (q: string) => searchPalette(STATIC_ENTRIES, q)[0]?.href;
    expect(top("what would you do")).toBe("/practice/scenarios");
    expect(top("say it clinically")).toBe("/games/quiz?topic=words");
    expect(top("mse lab")).toBe("/games/mse");
    expect(top("ward week")).toBe("/games/ward");
    expect(top("landmark")).toBe("/games/quiz?topic=famous");
    expect(top("two minute clinic")).toBe("/practice/detective");
  });

  it("hides tools whose switch is off, admin screens from students, and blocked sections", () => {
    const ids = (flags: Record<string, string>, isAdmin = false, blocked: string[] = []) =>
      visibleEntries(STATIC_ENTRIES, { flags, isAdmin, blocked: (h) => blocked.some((b) => h === b || h.startsWith(`${b}/`)) }).map((e) => e.id);
    const off = ids({ learn: "unlocked" });
    expect(off).not.toContain("reflect");
    expect(off).not.toContain("cr");
    expect(off).not.toContain("ad-students");
    expect(off).toContain("daily");
    expect(ids({ learn: "unlocked", journal: "unlocked" })).toContain("reflect");
    expect(ids({ learn: "live" })).not.toContain("study");
    // Tools that never opened are not in search, whatever their switch says.
    for (const flag of ["consulting_room", "judgment", "supervision", "checkin", "skills_passport", "peer_roleplay", "case_library"]) expect(ids({ [flag]: "unlocked" })).toEqual(ids({}));
    expect(ids({}, true)).toContain("ad-students");
    expect(ids({ learn: "unlocked" }, false, ["/practice"])).not.toContain("daily");
  });

  it("empty query returns nothing", () => {
    expect(searchPalette(STATIC_ENTRIES, "")).toEqual([]);
  });

  it("case-insensitive", () => {
    const hits = searchPalette(STATIC_ENTRIES, "OSCE");
    expect(hits[0].id).toBe("osce");
  });

  it("partial word matches", () => {
    const hits = searchPalette(STATIC_ENTRIES, "consult");
    expect(hits[0].id).toBe("cr");
  });

  it("score is higher for label than hint", () => {
    const ethics = STATIC_ENTRIES.find((e) => e.id === "ethics")!;
    expect(scoreEntry(ethics, "ethics")).toBeGreaterThan(scoreEntry(ethics, "pocso"));
  });

  it("has no Case library entry (it stays off)", () => {
    expect(STATIC_ENTRIES.some((e) => e.href.startsWith("/practice/library"))).toBe(false);
  });
});

describe("search keeps the top bar's promise: lectures, topics, medicines", () => {
  const all = [...STATIC_ENTRIES, ...modulePaletteEntries(MODULES), ...medicinePaletteEntries(MEDS)];
  const open = visibleEntries(all, { flags: { learn: "unlocked" } });

  it("finds a Study module by its name and by a section inside it", () => {
    expect(searchPalette(open, "antipsychotics").some((h) => h.href === "/study/antipsychotics")).toBe(true);
    expect(searchPalette(open, "clozapine").some((h) => h.href === "/study/antipsychotics")).toBe(true);
  });

  it("finds a medicine by name and by brand", () => {
    expect(searchPalette(open, "lithium").some((h) => h.href === "/practice/medicines/lithium")).toBe(true);
    const brand = MEDS.find((m) => m.brands.length)!;
    expect(searchPalette(open, brand.brands[0]).some((h) => h.href === `/practice/medicines/${brand.id}`)).toBe(true);
  });

  it("finds Lectures, saved questions and bookmarks again", () => {
    expect(searchPalette(open, "lectures")[0].href).toBe("/courses");
    expect(searchPalette(open, "bookmarks")[0].href).toBe("/study#marks");
    expect(searchPalette(open, "saved questions")[0].href).toBe("/prep/saved");
  });

  it("Study modules hide with Study switched off or blocked", () => {
    expect(visibleEntries(all, { flags: {} }).some((e) => e.group === "Study")).toBe(false);
    expect(visibleEntries(all, { flags: { learn: "unlocked" }, blocked: (h) => h === "/study" || h.startsWith("/study/") }).some((e) => e.href.startsWith("/study"))).toBe(false);
  });

  it("before typing, it offers the menu's places in menu order", () => {
    const first = startEntries(open).map((e) => e.label);
    expect(first.slice(0, 7)).toEqual(["Home", "Study", "Lectures", "Medicines", "Exam practice", "Revise today", "Practise"]);
  });

  it("labels match Practise, with no small counts", () => {
    const label = (id: string) => STATIC_ENTRIES.find((e) => e.id === id)?.label;
    expect(label("cr")).toBe("AI patient interview");
    expect(label("ethics")).toBe("Law and ethics");
    expect(label("osce")).toBe("Practical exam");
    for (const e of STATIC_ENTRIES) expect(`${e.label} ${e.hint ?? ""}`, e.id).not.toMatch(/\b\d{1,2} (questions|seconds|minutes|cards)\b/);
  });

  it("no fixed course link (each student sees their own courses in Lectures)", () => {
    expect(STATIC_ENTRIES.some((e) => e.href.startsWith("/courses/"))).toBe(false);
  });

  it("a keyword inside a longer word is not a match", () => {
    // "net" (Exam practice) is not in "internet".
    expect(searchPalette(STATIC_ENTRIES, "internet").map((h) => h.id)).not.toContain("prep");
  });

  it("a lecture-only account is offered only what it can open", () => {
    const ids = visibleEntries(STATIC_ENTRIES, { flags: { learn: "unlocked" }, allowed: lectureOnlyAllowed }).map((e) => e.id);
    expect(ids).toEqual(expect.arrayContaining(["home", "lectures", "doubts"]));
    for (const id of ["practise", "medicines", "study", "wall", "daily", "leaderboard"]) expect(ids, id).not.toContain(id);
  });
});

describe("typo tolerance and the server's rows", () => {
  const open = visibleEntries([...STATIC_ENTRIES, ...modulePaletteEntries(MODULES), ...medicinePaletteEntries(MEDS)], { flags: { learn: "unlocked" } });

  it("finds a medicine or tool spelt a letter or two off", () => {
    expect(searchPalette(open, "lithum").some((h) => h.href === "/practice/medicines/lithium")).toBe(true);
    expect(searchPalette(open, "detectve").some((h) => h.id === "detective")).toBe(true);
  });

  it("exact matches still come first", () => {
    expect(searchPalette(open, "lithium")[0]!.href).toBe("/practice/medicines/lithium");
  });

  it("merges the server's rows once per page, in a fixed group order", () => {
    const local = searchPalette(open, "lithium");
    const server = serverEntries([
      { id: "medicine:lithium", type: "medicine", title: "Lithium", meta: "Mood stabiliser", href: "/practice/medicines/lithium" },
      { id: "lecture:l1", type: "lecture", title: "Lithium in practice", meta: "Lecture 4", href: "/courses/c/lessons/l1" },
    ]);
    const merged = mergeResults(local, server);
    expect(merged.filter((e) => e.href === "/practice/medicines/lithium")).toHaveLength(1);
    expect(groupEntries(merged)[0]!.group).toBe("Lectures");
  });
});

describe("admin search", () => {
  const adminOpen = visibleEntries(STATIC_ENTRIES, { isAdmin: true, flags: {} });

  it("finds every page of the admin menu", async () => {
    const { ADMIN_MENU_ROWS } = await import("@/components/navigation/admin-menu");
    const hrefs = new Set(adminOpen.map((e) => e.href));
    expect(ADMIN_MENU_ROWS.filter((r) => !hrefs.has(r.href)).map((r) => r.href)).toEqual([]);
  });

  it("before typing, an admin is offered the daily admin pages, not the student menu", () => {
    const first = startEntries(adminOpen, true);
    expect(first.length).toBeGreaterThan(5);
    expect(first.every((e) => e.group === "Admin")).toBe(true);
    expect(first.map((e) => e.href)).toEqual(expect.arrayContaining(["/admin/clinic", "/admin/clinic/requests", "/admin/students", "/admin/submissions"]));
  });

  it("plain words find the right admin page", () => {
    expect(searchPalette(adminOpen, "leave")[0]?.href).toBe("/admin/clinic/requests");
    expect(searchPalette(adminOpen, "opd").map((e) => e.href)).toContain("/admin/clinic/opd-board");
    expect(searchPalette(adminOpen, "certificate").map((e) => e.href)).toContain("/admin/credentials/studio");
  });

  it("a student is never offered an admin page", () => {
    const student = visibleEntries(STATIC_ENTRIES, { isAdmin: false, flags: {} });
    expect(student.some((e) => e.href.startsWith("/admin"))).toBe(false);
  });
});
