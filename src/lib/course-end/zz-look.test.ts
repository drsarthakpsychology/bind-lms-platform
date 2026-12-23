import { it, vi } from "vitest";
import { writeFileSync } from "node:fs";
vi.mock("server-only", () => ({}));
import { letterPdf, recordPdf } from "./pdf";
import { draftLetter } from "./letter";
import { buildDataCopy } from "./data-copy";
import { makeTestDb } from "@/lib/app-api/test-db";
it("writes", async () => {
  const D = "/tmp/claude-0/-home-claude/1ec55112-adfe-5420-9ed7-32620d412cb4/scratchpad/eoc/";
  const r = { v: 1 as const, name: "Sample Student", roll: "VIBHA-000000", batch: "Cohort Two", from: "2026-11-05", to: "2027-02-22", cases: { done: 10, base: 8, extra: 2 }, attendance: { percent: 82, came: 41, counted: 50 }, assignments: { sent: 5, accepted: 4 }, tests: { passed: ["Interview and mental state exam", "Mood disorders", "Psychosis", "Anxiety"], total: 9, passMark: 80 }, skills: ["Clinical interviewing", "Risk assessment", "Case formulation"].map((name) => ({ name, times: 2 })), madeOn: "2027-02-23" };
  writeFileSync(D + "record.pdf", await recordPdf(r));
  writeFileSync(D + "letter.pdf", await letterPdf(r.name, draftLetter(r, { purpose: "a master's course in clinical psychology", addressedTo: "The admissions office, Example University" })));
  const db = makeTestDb({ profiles: [{ id: "u", name: "Sample Student", email: "s@x.com", created_at: "2026-11-01T10:00:00Z" }], submissions: [1, 2, 3].map((n) => ({ id: `s${n}`, user_id: "u", status: "approved", text_content: "An answer ".repeat(20), submitted_at: "2026-12-01T10:00:00Z" })), learn_progress: [{ user_id: "u", xp: 120, state: { a: [1, 2] } }] });
  writeFileSync(D + "data.html", await buildDataCopy(db as never, { id: "u", email: "s@x.com", name: "Sample Student" }, Date.parse("2027-02-23T06:00:00Z")));
});
