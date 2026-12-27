import type { Figure } from "@/api/contract";
import { setMockCases } from "@/api/mock/lab";
import type { Case } from "@/lab/data";
import type { LabRecord } from "@/lab/types";
import { setMockMedicines, type MockMedicines } from "@/practise/mock";
import { addMock, matcher, mockOk } from "./hook";
import raw from "./library.json";

/**
 * Builds with invented people only: all 67 medicines, all 36 cases and the drawings of the medicine pages, written
 * from the website's content by scripts/mock-next-library.ts. Today's app keeps its small sample.
 */
const LIB = raw as unknown as { medicines: MockMedicines; cases: Case[]; modules: Record<string, string>; figures: Record<string, Figure> };
const record = (last: string, result: Record<string, number>, check: [number, number] | null, reflected = false): LabRecord => ({ runs: 1, last, result, check: check ? { right: check[0], total: check[1] } : null, recheckDue: null, reflected });
setMockMedicines(LIB.medicines);
// Riya has tried a few already.
setMockCases(LIB.cases, LIB.modules, {
  "cb-symptom-spotter": record("2026-12-12", { right: 8, total: 8 }, [8, 8]),
  "cb-ms-act-01": record("2026-12-18", { right: 6, total: 8 }, [6, 8]),
  "cb-k1-07-alcohol-withdrawal-clock": record("2026-12-20", { right: 3, total: 5 }, [3, 5]),
  pavlov: record("2026-12-15", { "strongest-response": 92, "response-now": 41, "trials-you-ran": 22 }, [3, 4], true),
  schedules: record("2026-12-21", { "fixed-ratio": 148, "variable-ratio": 171, "fixed-interval": 52, "variable-interval": 88 }, null),
});
addMock("library", (ask) => {
  const m = matcher(ask)("GET", "/study/figures/:id");
  const f = m ? LIB.figures[m[0]!] : undefined;
  return f ? mockOk(f) : null;
});
