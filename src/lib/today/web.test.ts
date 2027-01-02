import { describe, expect, it } from "vitest";
import { sampleToday } from "@/app/blocks-fixture/today-sample";
import { missingWords, queueRows } from "./web";

const d = sampleToday();
const rows = queueRows(d);
const at = (key: string) => rows.find((r) => r.key === key)!;

describe("admin Today on the website: the app's queue in rows", () => {
  it("every card of the app is one row, none left out, none twice", () => {
    expect(rows.map((r) => r.key).sort()).toEqual(d.cards.map((c) => c.key).sort());
    // The kinds the website did not show before.
    for (const kind of ["letter", "deletion", "doubtReport", "leftEarly", "freeSeat", "cancelledOpd"]) expect(d.cards.some((c) => c.kind === kind), kind).toBe(true);
  });

  it("a session nobody started and a private concern stay first, then what is late or due today, then the app's order", () => {
    expect(rows.slice(0, 2).map((r) => r.key)).toEqual(["session:s3", "concern:d1"]);
    const rest = rows.slice(2);
    const firstCalm = rest.findIndex((r) => !r.urgent);
    expect(rest.slice(firstCalm).every((r) => !r.urgent)).toBe(true);
    // A letter needed today has a low place of its own; here it is among the urgent ones.
    expect(rest.slice(0, firstCalm).map((r) => r.key)).toContain("course:l1");
    const calm = rest.slice(firstCalm).map((r) => r.key);
    expect(calm).toEqual(d.cards.map((c) => c.key).filter((k) => calm.includes(k)));
  });

  it("each row opens the page that holds exactly it", () => {
    expect(at("concern:d1").href).toBe("/admin/doubts/d1");
    expect(at("report:w1").href).toBe("/admin/doubts/d2?view=reported");
    expect(at("task:t1").href).toBe("/admin/submissions/review/t1");
    expect(at("written:a1").href).toBe("/admin/submissions/written/a1");
    expect(at("paper:pp1").href).toBe("/admin/clinic/session/s0");
    expect(at("leave:r1").href).toMatch(/^\/admin\/clinic\/requests\?cohort=.+#opd$/);
    expect(at("deletion:x1").href).toBe("/admin/remove");
    expect(rows.every((r) => r.href.startsWith("/admin/"))).toBe(true);
  });

  it("a private concern shows no name and no words", () => {
    expect(`${at("concern:d1").title} ${at("concern:d1").meta}`).toBe("A private concern Open to read it");
  });

  it("the yes stands beside what needs no reading, never beside papers, tasks, written answers, a deletion or new days for many", () => {
    expect(at("leave:r1").act).toMatchObject({ label: "Accept", body: { door: "request", id: "r1", decision: "approve" } });
    expect(at("change:r2").act?.label).toBe("Move to Tue 29 Dec, morning");
    expect(at("online:r3").act?.label).toBe("Allow online");
    expect(at("course:l1").act?.label).toBe("Start the letter");
    for (const key of ["paper:pp1", "task:t1", "written:a1", "deletion:x1", "cancelled:s-2", "concern:d1", "call:call1"]) expect(at(key).act, key).toBeNull();
  });

  it("an admin who only looks gets no yes at all", () => {
    expect(queueRows({ ...d, cards: d.cards.map((c) => ({ ...c, actions: c.actions.filter((a) => a.method === "GET") })) }).every((r) => r.act === null)).toBe(true);
  });

  it("a day change without a free day is opened, not accepted blind", () => {
    const cards = d.cards.map((c) => (c.key === "change:r2" && c.kind === "dayChange" ? { ...c, swipe: false, about: { ...c.about, free: [] } } : c));
    expect(queueRows({ ...d, cards }).find((r) => r.key === "change:r2")!.act).toBeNull();
  });

  it("a part that could not be read is named once", () => {
    expect(missingWords([{ part: "letter", batch: null, slow: false }, { part: "letter", batch: null, slow: true }, { part: "paper", batch: { id: "c", name: "Batch 2" }, slow: false }])).toEqual(["Letters and certificates", "Case papers of Batch 2"]);
  });
});
