/**
 * The preview of the new app: all medicines, all practice cases and the study figures the medicine pages use,
 * written from the website's own content, never by hand. Used only in builds with invented people.
 *   npx tsx --tsconfig tsconfig.json scripts/mock-next-library.ts
 * Kept in step with medicinePage(), medicineList() and medicineClass() in src/lib/app-api/library.ts.
 */
import Module from "node:module";
import { writeFileSync } from "node:fs";
import { MEDS, medIndex } from "../src/lib/meds";
import { CLASSES, classIndex, classOf, classPage } from "../src/lib/meds/classes";
import { FACTS } from "../src/lib/meds/facts";
import { MECHANISMS } from "../src/lib/meds/mechanisms";
import { medicineSections } from "../src/lib/meds/page";
import { studyModuleFor } from "../src/lib/meds/study-link";
import { halfLifeOf, medVisuals } from "../src/lib/meds/visuals";
import { CASEBOOK } from "../src/content/casebook";
import { splitNext, splitWhy } from "../src/lib/prep/why";
import { moduleById } from "../src/lib/study";

// The drawing code is marked for the server only; this script is such a place.
const load = (Module as unknown as { _load: (id: string, ...rest: unknown[]) => unknown })._load;
(Module as unknown as { _load: typeof load })._load = (id, ...rest) => (id === "server-only" ? {} : load(id, ...rest));

const OUT = "apps/mobile/src/next/mock/library.json";

const rows = medIndex().map((r) => {
  const m = MEDS.find((x) => x.id === r.id)!;
  const dose = m.doses[m.defaultDose]?.amount ?? "";
  return { id: r.id, name: r.name, cls: r.cls, className: r.cls, group: r.group, brands: r.brands, uses: r.uses, line: r.line, dose, keyDose: dose };
});
const pages = MEDS.map((m) => {
  const mech = MECHANISMS[m.id];
  const half = halfLifeOf(m.id);
  const family = classOf(m.id);
  const moduleId = studyModuleFor(m);
  const mod = moduleById(moduleId);
  return {
    ...rows.find((r) => r.id === m.id)!,
    v: 1,
    summary: { student: m.student, clinician: m.clinician },
    sections: medicineSections(m, mech, medVisuals(m.id), half),
    family: family ? { id: family.id, name: family.name } : null,
    related: m.related.flatMap((r) => MEDS.filter((x) => x.id === r)).map((x) => ({ id: x.id, name: x.name, cls: x.cls })),
    study: mod ? { moduleId, title: mod.title, target: { screen: "studyModule", moduleId, web: `/study/${moduleId}` } } : null,
    med: FACTS.find((f) => f.id === m.id),
    mechanism: mech ?? null,
    visuals: [],
    halfLife: half?.hl ? half : null,
  };
});
const groups = new Map<string, { slug: string; name: string; qualifier: string | null }[]>();
for (const m of MEDS) for (const t of MECHANISMS[m.id]?.targets ?? []) groups.set(t.target, [...(groups.get(t.target) ?? []), { slug: m.id, name: m.name, qualifier: t.action }]);
const familyPages = CLASSES.map((c) => ({ v: 1, ...classPage(c.id)! }));

const cases = CASEBOOK.map((c) => {
  // The teacher's notes (book pages, review flags) never leave the server.
  const { bookRef: _book, reviewFlags: _flags, ...rest } = c;
  if (rest.format !== "differential") return rest;
  return {
    ...rest,
    items: rest.items.map((it) => {
      const { text, next } = splitNext(it.explain);
      const cuts = it.options.map((_, k) => splitWhy(text, it.options, it.answer, k));
      return { ...it, parts: { right: cuts[0].right, picked: cuts.map((w) => w.picked ?? null), rest: cuts.map((w) => w.rest || null), ...(next ? { next } : {}) } };
    }),
  };
});
const modules = Object.fromEntries([...new Set(CASEBOOK.map((c) => c.module))].map((id) => [id, moduleById(id)?.title ?? id]));

async function main() {
  const { figureData } = (await import("../src/lib/app-api/figure-svg")) as unknown as Record<string, (id: string) => Promise<unknown> | unknown>;
  const ids = new Set<string>();
  for (const s of [...pages.flatMap((p) => p.sections as { diagrams?: { kind: string; id?: string }[] }[]), ...familyPages]) for (const d of (s as { diagrams?: { kind: string; id?: string }[] }).diagrams ?? []) if (d.kind === "figure" && d.id) ids.add(d.id);
  const figures: Record<string, unknown> = {};
  for (const id of ids) figures[id] = await figureData!(id);
  writeFileSync(OUT, JSON.stringify({ medicines: { rows, pages, families: classIndex(), familyPages, byMechanism: [...groups].map(([tag, drugs]) => ({ tag, drugs })).sort((a, b) => a.tag.localeCompare(b.tag)) }, cases, modules, figures }));
  console.log(rows.length, "medicines,", cases.length, "cases,", Object.keys(figures).length, "figures");
}
void main();
