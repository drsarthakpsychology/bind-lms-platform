import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { PRACTICAL_IDS } from "@/api/mock/lab/practical";
import type { ClassOut, PracticalView, RunOut } from "@/lab/practical/types";
import type { LabHome } from "@/lab/types";

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => mock.reset());

const designAll = async (id: string) => {
  await api.post(`/lab/${id}/practical/design`, { part: "design", pick: 0 });
  await api.post(`/lab/${id}/practical/design`, { part: "iv", pick: 0 });
  await api.post(`/lab/${id}/practical/design`, { part: "dv", pick: 0 });
  await api.post(`/lab/${id}/practical/design`, { part: "controls", picks: [0, 1] });
  await api.post(`/lab/${id}/practical/design`, { part: "hypothesis", text: "The first condition will be slower than the other one" });
};
const uid = (n: number) => `0000000${n}-0000-4000-8000-000000000000`;

describe("sample six-stage practicals in mock mode", () => {
  it("the Lab list names the practicals only to builds that ask for them", async () => {
    const plain = await api.get<LabHome>("/lab");
    expect(plain.practicals).toBeUndefined();
    const home = await api.get<LabHome>("/lab", { query: { practicals: 1 } });
    expect(home.practicals).toEqual([...PRACTICAL_IDS]);
    for (const id of PRACTICAL_IDS) expect(home.experiments.some((e) => e.id === id)).toBe(true);
  });

  it.each(PRACTICAL_IDS)("%s: all six stages answer in the contract shape", async (id) => {
    const v = await api.get<PracticalView>(`/lab/${id}/practical`);
    expect(v.run).toBeNull();
    expect(v.spec.stages).toHaveLength(6);
    const plan = Object.values(v.spec.plans)[0]!;
    expect(plan.plan.length).toBeGreaterThanOrEqual(3);
    // Stage 1: a sample-data run.
    const ran = await api.post<{ run: RunOut }>(`/lab/${id}/practical/run`, { run: { id: uid(1), mode: "sample", variant: null, trials: [] } });
    expect(ran.run.summary.usable).toBe(true);
    expect(ran.run.stage).toBe(1);
    // Later stages cannot be skipped.
    await expect(api.post(`/lab/${id}/practical/stage`, { stage: 4 })).rejects.toBeTruthy();
    // Stage 2: the design, first answers count.
    const d = v.spec.design;
    await api.post(`/lab/${id}/practical/design`, { part: "design", pick: 1 });
    const again = await api.post<{ reveal: { right: boolean } }>(`/lab/${id}/practical/design`, { part: "design", pick: 0 });
    expect(again.reveal.right).toBe(false);
    await api.post(`/lab/${id}/practical/design`, { part: "iv", pick: 0 });
    await api.post(`/lab/${id}/practical/design`, { part: "dv", pick: 0 });
    await api.post(`/lab/${id}/practical/design`, { part: "controls", picks: [0, 1] });
    const last = await api.post<{ run: RunOut }>(`/lab/${id}/practical/design`, { part: "hypothesis", text: "The faster condition will be higher than the other one" });
    expect(d.controls.options.length).toBeGreaterThan(1);
    expect(last.run.stage).toBe(2);
    expect(last.run.design?.total).toBe(5);
    // Stage 3 and 4.
    const s3 = await api.post<{ run: RunOut }>(`/lab/${id}/practical/stage`, { stage: 3 });
    expect(s3.run.data.tables.length).toBeGreaterThan(0);
    await api.post(`/lab/${id}/practical/stage`, { stage: 4 });
    const cls = await api.get<ClassOut>(`/lab/${id}/practical/class`);
    expect(cls.view.source).toBe("sample");
    expect(cls.place).not.toBeNull();
    // Stage 5: the walk, in order.
    let run = s3.run;
    const first = (await api.get<PracticalView>(`/lab/${id}/practical`)).run!.stats.steps[0]!;
    await expect(api.post(`/lab/${id}/practical/step`, { step: "read", answer: 0 })).rejects.toBeTruthy();
    const h = await api.post<{ run: RunOut }>(`/lab/${id}/practical/step`, { step: first.id, hint: true });
    expect(h.run.stats.steps[0]!.hints).toHaveLength(1);
    expect(h.run.stats.steps[0]!.answer).toBeNull();
    const diff = run.summary.diff!;
    const r1 = await api.post<{ result: string; run: RunOut }>(`/lab/${id}/practical/step`, { step: "diff", answer: String(diff) });
    expect(r1.result).toBe("right");
    const wrong = await api.post<{ result: string }>(`/lab/${id}/practical/step`, { step: "read", answer: 5 }).catch(() => ({ result: "bad" }));
    expect(wrong.result).toBe("bad");
    const cur = r1.run.stats.steps[1]!;
    const pick = cur.options!.findIndex((_, i) => i >= 0);
    let r2 = await api.post<{ result: string; run: RunOut }>(`/lab/${id}/practical/step`, { step: "read", answer: pick });
    if (r2.result !== "right") r2 = await api.post(`/lab/${id}/practical/step`, { step: "read", answer: 1 - pick });
    expect(r2.run.stage).toBe(5);
    expect(r2.run.stats.score).not.toBeNull();
    // Stage 6: the report.
    const rep = await api.post<{ grade: { met: number; total: number }; run: RunOut }>(`/lab/${id}/practical/report`, { text: { aim: "", method: "", results: "", discussion: "" } });
    expect(rep.grade.total).toBe(7);
    expect(rep.run.stage).toBe(6);
    // The Lab list shows the furthest stage.
    const home = await api.get<LabHome>("/lab", { query: { practicals: 1 } });
    expect(home.records[id]!.stage).toBe(6);
  });

  it("a timed run with too few trials stops at Your data", async () => {
    const r = await api.post<{ run: RunOut }>(`/lab/stroop/practical/run`, { run: { id: uid(2), mode: "timed", variant: "colour", trials: [{ c: "match", b: 0, rt: 600, ok: true }] } });
    expect(r.run.summary.usable).toBe(false);
    await designAll("stroop");
    await api.post(`/lab/stroop/practical/stage`, { stage: 3 });
    await expect(api.post(`/lab/stroop/practical/stage`, { stage: 4 })).rejects.toBeTruthy();
  });

  it("the same run sent twice changes nothing", async () => {
    await api.post(`/lab/stroop/practical/run`, { run: { id: uid(3), mode: "sample", trials: [] } });
    await designAll("stroop");
    await api.post(`/lab/stroop/practical/stage`, { stage: 3 });
    const again = await api.post<{ run: RunOut }>(`/lab/stroop/practical/run`, { run: { id: uid(3), mode: "sample", trials: [] } });
    expect(again.run.stage).toBe(3);
  });
});
