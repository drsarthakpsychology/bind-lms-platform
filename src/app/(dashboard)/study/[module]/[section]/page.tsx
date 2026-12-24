import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireFeature } from "@/lib/flags";
import { moduleById, sectionById } from "@/lib/study";
import { readingSections, sectionHref, sectionTitle } from "@/lib/study/plan";
import { Blocks } from "@/components/study/blocks";
import { SectionReader, type TocItem } from "@/components/study/reader";
import { splitSection } from "@/lib/study/chunk";
import { keywordsForApp } from "@/lib/study/keywords";
import { checkpointHref, checkpoints, laterSectionIds } from "@/lib/study/checkpoints";
import { loadLearnState, saveLearnState, submitModuleTest } from "../../actions";
import { studyOwner } from "../../owner";
import { uiV2 } from "@/lib/ui/v2-server";
import { UiV2 } from "@/components/ds/v2";
import { SectionReaderV2 } from "@/components/study/reader-v2";
import { withoutAnswers } from "@/lib/study/test-grade";

export async function generateMetadata({ params }: { params: Promise<{ module: string; section: string }> }): Promise<Metadata> {
  const { module, section } = await params;
  const m = moduleById(module);
  const s = m && sectionById(m, section);
  return { title: s ? `${s.isTest ? "Test" : s.num} ${sectionTitle(s)}` : "Study" };
}

/** /study/[module]/[section]: one section of a module, read in order. */
export default async function SectionPage({ params }: { params: Promise<{ module: string; section: string }> }) {
  await requireFeature("learn");
  const { module, section } = await params;
  const m = moduleById(module);
  const s = m && sectionById(m, section);
  if (!m || !s) notFound();

  const toc: TocItem[] = m.sections.map((x) => ({ id: x.id, num: x.num, title: sectionTitle(x), part: x.part, isTest: x.isTest, href: sectionHref(m, x) }));
  const reading = readingSections(m);
  const i = m.sections.indexOf(s);
  const prev = m.sections[i - 1];
  const nextReading = reading[reading.indexOf(s) + 1];
  const next = nextReading
    ? { href: sectionHref(m, nextReading), label: `${nextReading.num} ${sectionTitle(nextReading)}` }
    : { href: `/study/${m.id}#steps`, label: "Back to the module" };

  const [serverState, { owner }, v2] = await Promise.all([loadLearnState(), studyOwner(), uiV2()]);
  const parts = splitSection(s);
  const Reader = v2 ? SectionReaderV2 : SectionReader;
  return (
    <UiV2 on={v2}>
    <Reader
      moduleId={m.id}
      moduleNum={m.num}
      moduleTitle={m.title}
      section={{ id: s.id, num: s.num, title: sectionTitle(s), part: s.part, tag: s.tag, level: s.level, levelCheck: s.levelCheck, isTest: s.isTest }}
      toc={toc}
      prevHref={prev ? sectionHref(m, prev) : undefined}
      next={next}
      serverState={serverState}
      save={saveLearnState}
      owner={owner}
      oldParts={parts.oldParts}
      words={v2 ? keywordsForApp(parts.chunks.flatMap((c) => c.blocks)).words : undefined}
      chunks={parts.chunks.map((c) => ({ title: c.title, tag: c.tag, under: c.under, quiet: c.quiet, node: <Blocks blocks={c.blocks} v2={v2} /> }))}
      recall={parts.recall}
      viva={parts.viva}
      // The module test is graded on the server: its questions reach the browser without answers.
      mcq={s.isTest ? withoutAnswers(parts.mcq) : s.levelCheck ? parts.mcq : []}
      gradeTest={submitModuleTest}
      checks={checkpoints(m).map((cp) => ({ key: cp.key, href: checkpointHref(m, cp), sectionIds: cp.sectionIds, later: laterSectionIds(m, cp) }))}
    />
    </UiV2>
  );
}
