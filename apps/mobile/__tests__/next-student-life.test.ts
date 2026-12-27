import { readdirSync } from "node:fs";
import { join } from "node:path";

import type { ClinicVisitCase } from "@/api/contract";
import type { OpdPage } from "@/clinic/contract";
import { casesOf } from "@/next/clinic/logic";
import { casesNow, caseStarts } from "@/next/day/logic";
import { placeHref } from "@/next/learn/doubt";
import { hasPage, lessonHref } from "@/next/practise/ways";

const TODAY = "2026-12-20";
const visit = (id: string, date: string, status: string, cases: number | null = null) => ({ id, date, batch: "morning", start: "11:00", end: "13:00", status, cases, note: null });
const sent = (id: string, date: string, state: ClinicVisitCase["state"], cases: number | null = 1) => ({ assignmentId: id, date, batch: "morning", state, cases, files: [], paperId: null, sentAt: null, note: null, canSend: true }) as unknown as ClinicVisitCase;
const opd = (visits: unknown[], done: number, total = 8) => ({ batch: "morning", batchLocked: true, total, extras: 0, done, casesPerVisit: 1, visits }) as unknown as OpdPage;

describe("a case has one number everywhere", () => {
  // Kavya accepted the third day before the second one.
  const visits = [visit("a", "2026-12-01", "logged", 1), visit("b", "2026-12-08", "sent"), visit("c", "2026-12-15", "logged", 1), visit("d", "2026-12-18", "to_log")];
  const papers = [sent("d", "2026-12-18", "to_send", null), sent("c", "2026-12-15", "accepted"), sent("b", "2026-12-08", "waiting"), sent("a", "2026-12-01", "accepted")];
  const page = opd(visits, 2);
  it("Today counts like My cases, also when a later day was accepted first", () => {
    const list = casesOf({ total: 8, done: 2, offline: 0, perVisit: 1, visits: page.visits, sent: papers, reflections: [], today: TODAY });
    const starts = caseStarts(page, papers, TODAY);
    for (const id of ["a", "b", "c", "d"]) expect(starts.get(id)! + 1).toBe(list.find((c) => c.visitId === id)!.n);
    expect(casesNow(page, papers, TODAY)).toMatchObject({ done: 2, sent: [3], next: 4, line: "Case 3 is with Kavya" });
  });
  it("two days with missing papers are two cases, not the same one twice", () => {
    const p = opd([visit("x", "2026-12-10", "to_log"), visit("y", "2026-12-20", "today")], 0);
    const starts = caseStarts(p, [sent("x", "2026-12-10", "to_send", null), sent("y", "2026-12-20", "to_send", null)], TODAY);
    expect([starts.get("x"), starts.get("y")]).toEqual([0, 1]);
  });
  it("a case Kavya added by hand fills a block of its own", () => {
    const list = casesOf({ total: 8, done: 3, offline: 0, perVisit: 1, visits: page.visits, sent: papers, reflections: [], today: TODAY });
    expect(list.filter((c) => c.state === "accepted")).toHaveLength(3);
    expect(list[0]).toMatchObject({ outside: true });
  });
  it("cases with a gap between them are named, not counted as a row", () => {
    const p = opd([visit("a", "2026-12-01", "sent"), visit("b", "2026-12-08", "to_log"), visit("c", "2026-12-15", "sent")], 0);
    const s = [sent("a", "2026-12-01", "waiting"), sent("b", "2026-12-08", "to_send", null), sent("c", "2026-12-15", "waiting")];
    expect(casesNow(p, s, TODAY)).toMatchObject({ sent: [1, 3], next: 2, line: "Cases 1 and 3 are with Kavya" });
  });
});

/** Every page file of the new app as a pattern. */
const PAGES = (readdirSync(join(__dirname, "../app-next"), { recursive: true }) as string[]).filter((f) => f.endsWith(".tsx") && !/(^|\/)[_+]/.test(f)).map((f) => new RegExp(`^/${f.replace(/\.tsx$/, "").replace(/\([^)]+\)\//g, "").replace(/(^|\/)index$/, "").replace(/\[[^\]]+\]/g, "[^/]+")}$`));
const isPage = (href: string) => PAGES.some((p) => p.test(href.split("?")[0]!));

describe("no way that ends nowhere", () => {
  it("'Asked from here' opens a page of the app for every place a doubt can come from", () => {
    const from = ["/practice/detective", "/practice/scenarios", "/practice/daily", "/games/mse", "/games/ward", "/games/quiz", "/games/lab/cases/x1", "/practise", "/prep", "/prep/interview", "/study/map/practice", "/study/anxiety/0-3", "/study/notes/n1", "/study/reference/ssri", "/practice/medicines/lithium", "/courses/c1/lessons/l1"];
    expect(from.map(placeHref).filter((h) => !isPage(h))).toEqual([]);
    expect(placeHref("/practice/scenarios")).toBe("/case/wwyd");
    expect(placeHref("/courses/c1/lessons/l1")).toBe("/lecture/l1");
  });
  it("'Learn this' under an answer opens the lesson", () => {
    expect(lessonHref("/study/anxiety/0-3")).toBe("/study/anxiety/0-3");
    expect(lessonHref("/study/notes/n1")).toBe("/notes/n1");
    expect(["/study/anxiety", "/study/anxiety/0-3", "/practice/medicines/lithium", "/tools/psychopharm", "/study/reference/ssri"].map(lessonHref).filter((h) => !isPage(h))).toEqual([]);
  });
  it("another way to play is offered only when the app has its page", () => {
    const at = (web: string, tool: string | null) => hasPage({ screen: "practice", tool, web } as never);
    expect(at("/practice/mse", "mse")).toBe(false);
    expect(hasPage({ screen: "game", game: "ward", web: "/games/ward" } as never)).toBe(true);
    expect(at("/practice/daily", "daily")).toBe(true);
  });
});
