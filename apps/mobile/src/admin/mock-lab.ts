/**
 * Mock answers for the admin Lab work screen (mock builds only, through
 * src/admin/mock.ts): the website's /admin/lab shapes with made-up runs.
 */
import type { AdminLabList, AdminLabMarks, AdminLabRecord, AdminLabRow } from "@/api/contract";

const PRACTICALS = [
  { id: "stroop", title: "Stroop effect" },
  { id: "mental-rotation", title: "Mental rotation" },
];
const COHORTS = [{ id: "c-2026", name: "Cohort 2026" }];

const row = (userId: string, name: string, exp: string, over: Partial<AdminLabRow> = {}): AdminLabRow => ({
  userId,
  name,
  cohortId: "c-2026",
  cohort: "Cohort 2026",
  exp,
  expTitle: PRACTICALS.find((p) => p.id === exp)?.title ?? exp,
  at: "2026-12-10T06:30:00Z",
  mode: "timed",
  modeLabel: "Timed",
  usable: true,
  key: "84 ms",
  runs: 2,
  report: { met: 4, total: 6, hasText: true },
  snippet: "Naming the ink took longer when the word named another colour.",
  ...over,
});

const ROWS: AdminLabRow[] = [
  row("s-ananya", "Ananya Iyer", "stroop"),
  row("s-rohan", "Rohan Mehta", "stroop", { cohortId: null, cohort: "No cohort", key: null, usable: false, report: null, snippet: null, modeLabel: "Sample data", mode: "sample" }),
  row("s-ananya", "Ananya Iyer", "mental-rotation", { key: "12 ms per degree", report: { met: 6, total: 6, hasText: true } }),
];

let marks: AdminLabMarks["items"] = [];
export function resetLabMarks() {
  marks = [...PRACTICALS, { id: "schedules", title: "Reward schedules" }].map((p) => ({ ...p, hidden: false, checked: false }));
}
resetLabMarks();
export const labMarks = (canWrite: boolean): AdminLabMarks => ({ v: 1, canWrite, items: marks });
export function setLabMark(b: Record<string, unknown>): AdminLabMarks["items"][number] | null {
  marks = marks.map((m) => (m.id === b.id ? { ...m, hidden: typeof b.hidden === "boolean" ? b.hidden : m.hidden, checked: typeof b.checked === "boolean" ? b.checked : m.checked } : m));
  return marks.find((m) => m.id === b.id) ?? null;
}

export function labList(query: Record<string, string>, empty: boolean): AdminLabList {
  const cohort = query.cohort ?? "";
  const exp = query.exp ?? "";
  const q = (query.q ?? "").toLowerCase();
  const rows = (empty ? [] : ROWS).filter((r) => (!cohort || (cohort === "none" ? !r.cohortId : r.cohortId === cohort)) && (!exp || r.exp === exp) && (!q || r.name.toLowerCase().includes(q)));
  const counts = Object.fromEntries(PRACTICALS.map((p) => [p.id, rows.filter((r) => r.exp === p.id).length]));
  return { v: 1, status: "ok", practicals: PRACTICALS, cohorts: COHORTS, inScope: cohort === "none" ? 1 : cohort ? 4 : 5, counts, total: rows.length, rows, next: null };
}

export function labRecord(userId: string, exp: string, run: string | undefined): AdminLabRecord | null {
  if (!PRACTICALS.some((p) => p.id === exp)) return null;
  const r = ROWS.find((x) => x.userId === userId && x.exp === exp);
  if (!r) return { v: 1, status: "none" };
  const runs = [
    { id: "run-2", at: "2026-12-10T06:30:00Z", modeLabel: "Timed" },
    { id: "run-1", at: "2026-12-08T11:05:00Z", modeLabel: "Sample data" },
  ];
  const chosen = runs.find((x) => x.id === run) ?? runs[0]!;
  return {
    v: 1,
    status: "ok",
    userId,
    name: r.name,
    cohort: r.cohort,
    exp,
    expTitle: r.expTitle,
    run: chosen.id,
    runs,
    numbers: {
      facts: [
        { label: "Run type", value: chosen.modeLabel },
        { label: "Enough clean trials", value: "Yes" },
        { label: "Slowing on mismatched words", value: r.key ?? "None" },
      ],
      tables: [{ caption: "Average time by condition", head: ["Condition", "Trials", "Average (ms)"], rows: [["Matching", 24, 612], ["Mismatched", 24, 696]] }],
      chart: { kind: "bars", label: "Average time", unit: "ms", items: [{ label: "Matching", value: 612 }, { label: "Mismatched", value: 696, highlight: true }] },
      exclusions: ["Two trials were left out because the answer came in under 200 ms."],
      reading: "Mismatched words were named more slowly, as the effect predicts.",
    },
    report:
      chosen.id === "run-2"
        ? {
            met: 4,
            total: 6,
            sections: [
              { title: "Aim", text: "To see whether a word's meaning slows naming its ink colour." },
              { title: "Method", text: "48 timed trials, half matching and half mismatched, in a random order." },
              { title: "Results", text: "Mismatched trials took about 84 ms longer on average." },
              { title: "Discussion", text: "" },
            ],
            checks: [
              { label: "States the aim", met: true, feedback: "The aim names what is compared." },
              { label: "Discusses the result", met: false, feedback: "Say what the slowing means and one reason it could be off." },
            ],
          }
        : null,
  };
}
