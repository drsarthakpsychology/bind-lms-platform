/**
 * Refreshes the mock server's sample medicines from the website's library, so
 * mock builds and tests draw the same pages the server sends. Run from the repo root:
 *   npx tsx --tsconfig tsconfig.json apps/mobile/scripts/mock-medicines.ts
 * Kept in step with medicinePage() and medicineList() in src/lib/app-api/library.ts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { MEDS, medIndex } from "../../../src/lib/meds";
import { CLASSES, classIndex, classOf, classPage } from "../../../src/lib/meds/classes";
import { FACTS } from "../../../src/lib/meds/facts";
import { MECHANISMS } from "../../../src/lib/meds/mechanisms";
import { medicineSections } from "../../../src/lib/meds/page";
import { halfLifeOf, medVisuals } from "../../../src/lib/meds/visuals";

const SAMPLE = ["escitalopram", "sertraline", "fluoxetine", "venlafaxine", "mirtazapine", "lithium", "valproate", "lamotrigine", "olanzapine", "risperidone", "aripiprazole", "clozapine", "clonazepam", "zolpidem", "methylphenidate", "donepezil", "trihexyphenidyl", "propranolol"];
const FILE = "apps/mobile/src/practise/mock/content.json";

const meds = MEDS.filter((m) => SAMPLE.includes(m.id));
const rows = medIndex()
  .filter((r) => SAMPLE.includes(r.id))
  .map((r) => {
    const m = meds.find((x) => x.id === r.id)!;
    const dose = m.doses[m.defaultDose]?.amount ?? "";
    return { id: r.id, name: r.name, cls: r.cls, className: r.cls, group: r.group, brands: r.brands, uses: r.uses, line: r.line, dose, keyDose: dose };
  });
const pages = meds.map((m) => {
  const mech = MECHANISMS[m.id];
  const half = halfLifeOf(m.id);
  const family = classOf(m.id);
  return {
    ...rows.find((r) => r.id === m.id)!,
    v: 1,
    summary: { student: m.student, clinician: m.clinician },
    sections: medicineSections(m, mech, medVisuals(m.id), half),
    family: family ? { id: family.id, name: family.name } : null,
    related: m.related.flatMap((r) => meds.filter((x) => x.id === r)).map((x) => ({ id: x.id, name: x.name, cls: x.cls })),
    study: { moduleId: "pharmacology", title: "Medicines in the clinic", target: { screen: "studyModule", moduleId: "pharmacology", web: "/study/pharmacology" } },
    med: FACTS.find((f) => f.id === m.id),
    mechanism: mech,
    visuals: [],
    halfLife: half?.hl ? half : null,
  };
});
const groups = new Map<string, { slug: string; name: string; qualifier: string | null }[]>();
for (const m of meds) for (const t of MECHANISMS[m.id].targets) groups.set(t.target, [...(groups.get(t.target) ?? []), { slug: m.id, name: m.name, qualifier: t.action }]);

const content = JSON.parse(readFileSync(FILE, "utf8")) as Record<string, unknown>;
delete content.MEDS_SAMPLE;
content.MEDICINES = {
  rows,
  pages,
  families: classIndex(),
  familyPages: CLASSES.map((c) => ({ v: 1, ...classPage(c.id)! })),
  byMechanism: [...groups].map(([tag, drugs]) => ({ tag, drugs })).sort((a, b) => a.tag.localeCompare(b.tag)),
};
writeFileSync(FILE, JSON.stringify(content));
