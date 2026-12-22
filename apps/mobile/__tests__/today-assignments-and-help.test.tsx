import { dueItems } from "@/screens/home/assignments-block";
import { needHelpFrom } from "@/admin/safe";
import { assignmentPageView } from "@/api/adapt-learn";

const NOW = Date.parse("2026-12-23T06:00:00Z");
const at = (days: number) => new Date(NOW + days * 86_400_000).toISOString();

describe("assignments on Today", () => {
  it("orders open work soonest first, marks late, and keeps feedback from the server", () => {
    const rows = assignmentPageView({
      items: [
        { id: "soon", lessonId: "l1", title: "B", dueAt: at(2), status: "not_started", state: "not_done" },
        { id: "late", lessonId: "l2", title: "A", dueAt: at(-1), status: "not_started", state: "not_done" },
        { id: "done", lessonId: "l3", title: "C", status: "graded", state: "accepted", feedback: "Good", checkedAt: at(-1) },
        { id: "old", lessonId: "l4", title: "D", status: "graded", state: "accepted", checkedAt: at(-30) },
      ],
    }).items;
    const got = dueItems(rows, NOW);
    expect(got.map((x) => [x.id, x.late])).toEqual([["late", true], ["soon", false], ["done", false]]);
    expect(got[2]!.feedback).toBe("Good");
  });
});

describe("students who need help", () => {
  it("leaves out rows with no id or no reason", () => {
    const got = needHelpFrom({ students: [{ id: "u1", name: "A", reasons: [{ key: "quiet", label: "Never opened" }] }, { id: "u2", reasons: [] }, { name: "x" }], unchecked: ["cases"] });
    expect(got.students.map((s) => s.id)).toEqual(["u1"]);
    expect(got.unchecked).toEqual(["cases"]);
  });
});
