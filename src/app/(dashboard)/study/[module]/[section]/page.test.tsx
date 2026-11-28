import { describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";

vi.mock("@/lib/flags", () => ({ requireFeature: async () => undefined }));
vi.mock("../../actions", () => ({ loadLearnState: async () => null, saveLearnState: async () => ({ ok: true }), submitModuleTest: async () => ({ ok: false }) }));
vi.mock("../../owner", () => ({ studyOwner: async () => ({ owner: "student-1" }) }));
vi.mock("@/lib/ui/v2-server", () => ({ uiV2: async () => false }));
vi.mock("@/components/study/reader", () => ({ SectionReader: () => null }));
vi.mock("@/components/study/reader-v2", () => ({ SectionReaderV2: () => null }));
vi.mock("@/components/study/blocks", () => ({ Blocks: () => null }));
vi.mock("@/components/ds/v2", () => ({ UiV2: ({ children }: { children: unknown }) => children }));

import { MODULES } from "@/lib/study";
import { readingSections, testSection } from "@/lib/study/plan";
import { splitSection } from "@/lib/study/chunk";
import type { Mcq } from "@/lib/study/types";
import SectionPage from "./page";

async function readerMcq(moduleId: string, sectionId: string): Promise<Mcq[]> {
  const el = (await SectionPage({ params: Promise.resolve({ module: moduleId, section: sectionId }) })) as ReactElement<{ children: ReactElement<{ mcq: Mcq[] }> }>;
  return el.props.children.props.mcq;
}

describe("/study/[module]/[section] page props", () => {
  it("send the module test's questions without answers or explanations", async () => {
    const m = MODULES.find((x) => testSection(x) && splitSection(testSection(x)!).mcq.length)!;
    const mcq = await readerMcq(m.id, testSection(m)!.id);
    expect(mcq.length).toBeGreaterThan(0);
    for (const q of mcq) {
      expect(q.answer).toBe(-1);
      expect(q.why).toBeUndefined();
    }
  });

  it("keep the answers of a reading section's practice questions", async () => {
    const found = MODULES.flatMap((m) => readingSections(m).map((s) => ({ m, s }))).find(({ s }) => splitSection(s).mcq.length);
    if (!found) return;
    const mcq = await readerMcq(found.m.id, found.s.id);
    expect(mcq).toEqual(splitSection(found.s).mcq);
  });
});
