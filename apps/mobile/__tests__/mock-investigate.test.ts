import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { play } from "@/practise/api";
import type { DailyMove, InvestigateItem, WorkupAction } from "@/practise/types";

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => mock.reset());

const ID = "sample-low-mood";
/** One move, the way the screen sends it: the phone's own log goes with it. */
async function move(log: WorkupAction[], action?: WorkupAction): Promise<DailyMove> {
  return play<DailyMove>("daily", "move", { mode: "replay", caseId: ID, log, format: "workup", ...(action ? { action } : {}) });
}
const run = async (acts: WorkupAction[]) => {
  let log: WorkupAction[] = [];
  let m = await move(log);
  for (const a of acts) {
    m = await move(log, a);
    log = m.log as unknown as WorkupAction[];
  }
  return m;
};

describe("sample Investigate any case in mock mode", () => {
  it("lists sample cases with no diagnosis in them", async () => {
    const r = await play<{ ok: true; cases: InvestigateItem[] }>("daily", "investigate");
    expect(r.cases.length).toBeGreaterThanOrEqual(3);
    expect(r.cases.every((c) => c.who.startsWith("Sample case"))).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/depress/i);
  });

  it("an unknown case is refused", async () => {
    await expect(play("daily", "move", { mode: "replay", caseId: "nope", log: [], format: "workup" })).rejects.toBeTruthy();
  });

  it("plays all stages from the log and reaches the debrief, answers held back until earned", async () => {
    const first = await move([]);
    expect(first.workup!.stage).toBe(0);
    expect(first.workup!.stages).toHaveLength(9);
    expect(JSON.stringify(first.workup)).not.toMatch(/Depressive episode/);
    const m = await run([
      { t: "w", k: "next", inv: true },
      { t: "w", k: "ask", id: "complaint" },
      { t: "w", k: "coll", id: "c1" },
      { t: "w", k: "next" },
      { t: "w", k: "ddx-snap", at: "h", ids: ["dep", "adj", "hypo"], c: [6, 3, 1] },
      { t: "w", k: "exam", id: "mood" },
      { t: "w", k: "mse", ids: ["mood"] },
      { t: "w", k: "ddx-snap", at: "m", ids: ["dep", "adj", "hypo"], c: [6, 3, 1] },
      { t: "w", k: "rq", id: "suicide" },
      { t: "w", k: "risk", lv: "moderate", i: 0 },
      { t: "w", k: "test", id: "t1" },
      { t: "w", k: "next" },
      { t: "w", k: "ddx", ids: ["dep", "adj", "hypo"], c: [6, 3, 1] },
      { t: "w", k: "form", m: { f1: "presenting", f2: "predisposing", f3: "precipitating", f4: "perpetuating", f5: "protective" } },
      { t: "w", k: "plan", ids: ["p1", "p2"] },
    ]);
    const w = m.workup!;
    expect(w.stage).toBe(8);
    expect(w.status).toBe("solved");
    expect(w.debrief).not.toBeNull();
    expect(w.score.total).toBeGreaterThan(50);
    expect(m.justFinished).toBe(true);
    expect(m.xp).toBe(0);
    expect(m.xpSaved).toBe(false);
  });

  it("a replay from the phone's log alone gives the same board, and a repeated move changes nothing", async () => {
    const a = await run([{ t: "w", k: "next", inv: true }, { t: "w", k: "ask", id: "complaint" }]);
    const again = await move(a.log as unknown as WorkupAction[], { t: "w", k: "ask", id: "complaint" });
    expect(again.log).toEqual(a.log);
    expect(again.workup!.history!.used).toBe(a.workup!.history!.used);
  });

  it("the history budget is a hard limit", async () => {
    const acts: WorkupAction[] = [{ t: "w", k: "next" }, ...["complaint", "sleep", "interest", "stress", "past"].map((id) => ({ t: "w", k: "ask", id }) as WorkupAction)];
    const m = await run(acts);
    expect(m.workup!.history!.used).toBeLessThanOrEqual(m.workup!.history!.budget);
  });

  it("giving up ends the case as lost", async () => {
    const m = await run([{ t: "w", k: "next" }, { t: "giveup" } as unknown as WorkupAction]);
    expect(m.workup!.status).toBe("lost");
  });
});
