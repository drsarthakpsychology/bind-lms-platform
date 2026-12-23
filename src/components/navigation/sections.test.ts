import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import { ADMIN_ITEMS, STUDENT_ITEMS } from "./nav-config";
import { activeNavHref, backTarget, isFocusPath, isRunPath, safeFrom, sectionOf } from "./sections";
import { studentItems } from "./nav-config";

const lit = (path: string, from?: string) => activeNavHref(STUDENT_ITEMS, path, from);

describe("which menu item lights up", () => {
  it("every game, Revise today and a lesson's quiz light Practise", () => {
    for (const p of ["/practise", "/practice/daily", "/practice/detective", "/practice/scenarios", "/practice/mse", "/practice/judgment", "/practice/osce", "/games/quiz", "/games/mse", "/games/duel", "/games/blitz", "/games/ward", "/games/escape", "/revise", "/prep/smart/play"]) {
      expect(lit(p), p).toBe("/practise");
    }
    for (const p of ["/prep", "/prep/saved", "/prep/mock/cuet"]) expect(lit(p), p).toBe("/prep");
  });

  it("Medicines wins over Practice, and its old library address too", () => {
    expect(lit("/practice/medicines")).toBe("/practice/medicines");
    expect(lit("/practice/medicines/abc")).toBe("/practice/medicines");
    expect(lit("/tools/psychopharm/x")).toBe("/practice/medicines");
  });

  it("the section the student came from wins", () => {
    expect(lit("/prep/smart/play", "/study/mood")).toBe("/study");
    expect(lit("/prep/smart/play", "/practice/weak-spots")).toBe("/practise");
    expect(lit("/prep/smart/play", "/prep/statistics")).toBe("/prep");
    expect(lit("/practice/daily", "/dashboard")).toBe("/dashboard");
    expect(lit("/practice/scenarios", "/study/notes/dsm-psychosis")).toBe("/study");
  });

  it("ignores unsafe from values", () => {
    expect(lit("/practice/daily", "https://evil.test")).toBe("/practise");
    expect(lit("/practice/daily", "//evil.test")).toBe("/practise");
    expect(lit("/practice/daily", "/admin/students")).toBe("/practise");
  });

  it("Home only for /dashboard itself; More items by prefix", () => {
    expect(lit("/dashboard")).toBe("/dashboard");
    expect(lit("/progress")).toBe("/progress");
    expect(lit("/practice/leaderboard")).toBe("/leaderboard");
    expect(lit("/settings")).toBeNull();
  });

  it("exactly one item is active", () => {
    const n = STUDENT_ITEMS.filter((i) => i.href === lit("/practice/daily")).length;
    expect(n).toBe(1);
  });

  it("admin places still follow their tabs (longest wins)", () => {
    expect(activeNavHref(ADMIN_ITEMS, "/admin")).toBe("/admin");
    expect(activeNavHref(ADMIN_ITEMS, "/admin/students/logins")).toBe("/admin/students");
    expect(activeNavHref(ADMIN_ITEMS, "/admin/pulse")).toBe("/admin/activity");
    expect(activeNavHref(ADMIN_ITEMS, "/admin/psychopharm/editor/x")).toBe("/admin/courses");
  });
});

describe("where Back goes", () => {
  it("games go back to Practise", () => {
    for (const p of ["/practice/daily", "/practice/detective", "/practice/scenarios", "/games/quiz", "/games/mse", "/games/duel", "/games/ward", "/revise", "/prep/smart/play"]) expect(backTarget(p, null), p).toEqual({ href: "/practise", label: "Back to Practise" });
  });

  it("from wins: module, note, Home, another game", () => {
    expect(backTarget("/prep/smart/play", "/study/mood")).toEqual({ href: "/study/mood", label: "Back to the module" });
    expect(backTarget("/practice/scenarios", "/study/notes/dsm-psychosis")).toEqual({ href: "/study/notes/dsm-psychosis", label: "Back to the note" });
    expect(backTarget("/practice/daily", "/dashboard")).toEqual({ href: "/dashboard", label: "Back to Today" });
    expect(backTarget("/practice/scenarios", "/revise")).toEqual({ href: "/revise", label: "Back to Revise today" });
    expect(backTarget("/prep/smart/play", "/practice/weak-spots")).toEqual({ href: "/practice/weak-spots", label: "Back to the game" });
  });

  it("an explicit fallback is used when there is no from", () => {
    expect(backTarget("/games/duel", null, "/games/quiz")).toEqual({ href: "/games/quiz", label: "Back to the game" });
  });

  it("never goes off site or to itself", () => {
    expect(safeFrom("https://x.test")).toBeNull();
    expect(safeFrom("/practice/daily", "/practice/daily")).toBeNull();
    expect(safeFrom("/study/mood?x=1")).toBeNull();
    expect(backTarget("/practice/daily", "javascript:alert(1)").href).toBe("/practise");
  });

  it("section of a page", () => {
    expect(sectionOf("/practice/daily")).toBe("/practise");
    expect(sectionOf("/prep/mock")).toBe("/prep");
    expect(sectionOf("/games/duel")).toBe("/practise");
    expect(sectionOf("/games/lab/stroop")).toBe("/learn");
  });
});

describe("old addresses keep working", () => {
  it("everything that became part of a game opens that game, in one hop", async () => {
    const rules = await nextConfig.redirects!();
    const to = (source: string): string | undefined => {
      for (const r of rules) {
        const m = new RegExp(`^${r.source.replace(/:(\w+)\(([^)]+)\)/g, "(?<$1>$2)").replace(/:(\w+)(?!\w)/g, "(?<$1>[^/]+)")}$`).exec(source);
        if (m && !r.has) return r.destination.replace(/:(\w+)/g, (_, k: string) => m.groups?.[k] ?? "");
      }
      return undefined;
    };
    const want: Record<string, string> = {
      "/practice": "/practise",
      "/games": "/practise",
      "/games/rx": "/games/quiz?topic=medicines",
      "/games/sort": "/games/quiz?topic=apart",
      "/games/comorbid": "/games/quiz?topic=apart",
      "/practice/terms": "/games/quiz?topic=words",
      "/games/terms": "/games/quiz?topic=words",
      "/study/terms": "/games/quiz?topic=words",
      "/practice/landmark": "/games/quiz?topic=famous",
      "/practice/ethics": "/practice/scenarios?topic=law",
      "/practice/out-of-depth": "/practice/scenarios?topic=refer",
      "/practice/two-minute-clinic": "/practice/detective?topic=patient",
      "/prep/smart": "/revise",
      "/prep/smart/revise": "/revise",
      "/prep/wrong": "/revise",
      "/prep/review": "/revise",
      "/prep/smart/coach": "/games/quiz",
      "/prep/smart/quizzes": "/games/quiz",
      "/games/daily": "/practice/daily",
      "/games/detective": "/practice/detective",
      "/study/scenarios": "/practice/scenarios",
      "/practice/learn/detective": "/practice/detective",
      "/games/play": "/prep/smart/play",
    };
    for (const [from, dest] of Object.entries(want)) {
      expect([from, to(from)]).toEqual([from, dest]);
      // Where it lands is a page, not another old address.
      expect(to(dest.split("?")[0]!), dest).toBeUndefined();
    }
  });
});

describe("focus pages fold the sidebar to icons", () => {
  it("questions, reading and games are focus pages", () => {
    for (const p of [
      "/prep/psychopathology",
      "/prep/psychopathology/anxiety",
      "/prep/practice/psychopathology",
      "/prep/saved",
      "/revise",
      "/prep/mock/cuet-pg",
      "/study/mood/1-2",
      "/study/mood/checkpoint/1",
      "/study/notes",
      "/study/notes/dsm-psychosis",
      "/study/reference",
      "/study/reference/lithium",
      "/games/duel",
      "/games/blitz",
      "/prep/smart/play",
      "/games/lab/stroop",
      "/practice/daily",
      "/practice/detective",
    ]) {
      expect(isFocusPath(p), p).toBe(true);
    }
  });

  it("hubs and lists keep the full sidebar", () => {
    for (const p of ["/dashboard", "/prep", "/prep/goal", "/prep/mock", "/prep/mock/result/abc", "/study", "/study/mood", "/study/map", "/study/placement", "/practise", "/games/leaderboard", "/games/lab", "/games/lab/cases", "/practice/medicines", "/courses", "/admin/students"]) {
      expect(isFocusPath(p), p).toBe(false);
    }
  });
});

describe("runs hide the phone bottom bar", () => {
  it("answering, reading one text, playing", () => {
    for (const p of ["/prep/psychopathology/anxiety", "/revise", "/prep/smart/play", "/prep/saved", "/prep/mock/cuet-pg", "/prep/interview", "/study/mood/1-2", "/study/mood/checkpoint/1", "/study/notes/dsm-psychosis", "/study/reference/lithium", "/study/map/practice", "/games/duel", "/games/quiz", "/games/lab/stroop", "/practice/daily", "/practice/mse", "/practice/consulting-room"]) {
      expect(isRunPath(p), p).toBe(true);
    }
  });

  it("hubs, lists and tools without their own Back keep it", () => {
    for (const p of ["/dashboard", "/prep", "/prep/psychopathology", "/prep/mock", "/prep/mock/result/x", "/study", "/study/mood", "/study/notes", "/study/reference", "/practise", "/games/lab", "/practice/medicines", "/practice/osce", "/practice/library"]) {
      expect(isRunPath(p), p).toBe(false);
    }
  });

  it("every run is also a focus page", () => {
    for (const p of ["/revise", "/study/mood/1-2", "/games/duel", "/practice/daily"]) expect(isFocusPath(p)).toBe(true);
    expect(isFocusPath("/practice/osce")).toBe(true);
  });
});

describe("menu hides switched-off places", () => {
  it("Journal only when its switch is on", () => {
    const hrefs = (flags: Record<string, string>) => studentItems({ showStudy: true, flags }).map((i) => i.href);
    expect(hrefs({})).not.toContain("/reflect");
    expect(hrefs({ journal: "live" })).not.toContain("/reflect");
    expect(hrefs({ journal: "unlocked" })).toContain("/reflect");
    expect(hrefs({})).toContain("/practise");
  });
});

describe("the approved student menu (Nov 2026)", () => {
  it("is exactly Home, Study, Lectures, Assignments, Medicines, Practise, Exam practice, then More", () => {
    const main = STUDENT_ITEMS.filter((i) => !i.section).map((i) => i.label);
    const more = STUDENT_ITEMS.filter((i) => i.section === "More").map((i) => i.label);
    expect(main).toEqual(["Home", "Study", "Lectures", "Assignments", "Medicines", "Practise", "Exam practice"]);
    expect(more).toEqual(["Progress", "Doubts", "Achievements", "Leaderboard", "Journal"]);
  });

  it("each place appears once", () => {
    const hrefs = STUDENT_ITEMS.map((i) => i.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("pages opened from a More place light it and go back to it", () => {
    expect(lit("/study/map")).toBe("/progress");
    expect(lit("/study/map/practice")).toBe("/progress");
    expect(lit("/journey")).toBe("/progress");
    expect(lit("/wall")).toBe("/doubts");
    expect(backTarget("/study/map/practice", null)).toEqual({ href: "/progress", label: "Back to Progress" });
    expect(backTarget("/journey", null)).toEqual({ href: "/progress", label: "Back to Progress" });
    expect(backTarget("/wall", null)).toEqual({ href: "/doubts", label: "Back to Doubts" });
  });

  it("lecture-only accounts keep My journey in their own menu", () => {
    const items = studentItems({ scope: "lectures_only" });
    expect(items.map((i) => i.href)).toContain("/journey");
    expect(activeNavHref(items, "/journey")).toBe("/journey");
  });
});

