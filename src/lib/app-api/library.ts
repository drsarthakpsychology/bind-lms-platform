import "server-only";
import { GROUPS, MEDS, medById, medIndex, searchMeds, type Med } from "@/lib/meds";
import { FACTS } from "@/lib/meds/facts";
import { mechanismOf, MECHANISMS } from "@/lib/meds/mechanisms";
import { medForSlug } from "@/lib/meds/slug";
import { halfLifeOf, medVisuals } from "@/lib/meds/visuals";
import { classIndex, classOf, classPage } from "@/lib/meds/classes";
import { medicineSections } from "@/lib/meds/page";
import { medicineStudyLink } from "@/lib/meds/study-access";
import { compareDrugs, drugDetail, drugFromSlug, searchDrugs } from "@/lib/psychopharm/store";
import { getPublishedMedicationDocument } from "@/lib/psychopharm/published-doc";
import { STANDING_NOTICE } from "@/lib/psychopharm/forbidden-phrases";
import { COMPARE_FIELDS, COMPARE_MAX } from "@/lib/psychopharm/compare-fields";
import { referenceBySlug, referenceIndex } from "@/lib/reference/data";
import { LIBRARY_FILTERS, filterLibrary, filterLibraryByTag, getLibraryDocs } from "@/lib/corpus/library";
import { toAppTarget } from "./target";
import type { MedicineClassPage, MedicineList, MedicinePage, MedicineRow, MedSection, ReferenceCompare, ReferenceDrug, ReferenceHome, ReferenceSearch } from "./contract-practise-admin";

/**
 * Library for the app: the website's medicine reference (src/lib/meds) and
 * the full psychopharmacology reference (src/lib/psychopharm), as data. The
 * medicine page is the website's own section plan (src/lib/meds/page.ts).
 */

const usualDose = (m: Med | undefined) => m?.doses[m.defaultDose]?.amount ?? "";

function row(r: ReturnType<typeof medIndex>[number]): MedicineRow {
  const dose = usualDose(MEDS.find((x) => x.id === r.id));
  return { id: r.id, name: r.name, cls: r.cls, className: r.cls, group: r.group, brands: r.brands, uses: r.uses, line: r.line, dose, keyDose: dose };
}

/** The list, or the matches for `q` (the website's searchMeds) within `group`. */
export function medicineList(q?: string | null, group?: string | null): MedicineList {
  const all = medIndex();
  const query = (q ?? "").trim().slice(0, 80);
  const hits = query ? searchMeds(all, query) : all;
  const rows = (group ? hits.filter((r) => r.group === group) : hits).map(row);
  return { v: 1, groups: [...GROUPS], classes: [...GROUPS], rows, families: classIndex() };
}

/** One medicine page as data, or null for an unknown id. */
export async function medicinePage(id: string): Promise<MedicinePage | null> {
  const med = medForSlug(id);
  if (!med) return null;
  const mech = mechanismOf(med.id) ?? null;
  const visuals = medVisuals(med.id);
  const half = halfLifeOf(med.id);
  const cls = classOf(med.id);
  const sections: MedSection[] = medicineSections(med, mech, visuals, half);
  const related = med.related.map(medById).filter((m): m is Med => Boolean(m)).map((m) => ({ id: m.id, name: m.name, cls: m.cls }));
  const study = await medicineStudyLink(med);
  const base = medIndex().find((r) => r.id === med.id);
  return {
    ...(base ? row(base) : { id: med.id, name: med.name, cls: med.cls, className: med.cls, group: med.group, brands: med.brands, uses: med.uses, line: "", dose: usualDose(med), keyDose: usualDose(med) }),
    v: 1,
    summary: { student: med.student, clinician: med.clinician },
    sections,
    family: cls ? { id: cls.id, name: cls.name } : null,
    related,
    study: study ? { moduleId: study.moduleId, title: study.title, target: toAppTarget(study.href) } : null,
    // The facts alone (the app's Compare reads them); danger signs and session notes are in `sections`.
    med: (FACTS.find((f) => f.id === med.id) ?? med) as unknown as MedicinePage["med"],
    mechanism: (mech as unknown as Record<string, unknown>) ?? null,
    visuals: visuals as unknown as Record<string, unknown>[],
    // Empty when a number would mislead (disulfiram): then only the words on the page are sent.
    halfLife: half?.hl ? half : null,
  };
}

/** One family page (SSRIs and SNRIs, antipsychotics...), or null for an unknown id. */
export function medicineClass(id: string): MedicineClassPage | null {
  const page = classPage(id);
  return page ? { v: 1, ...page } : null;
}

// ------------------------------------------------------------- reference

/** The reference's address name for a medicine (the reverse of drugFromSlug). */
export const slugOf = (name: string) => name.trim().toLowerCase().replace(/\s+/g, "-");

/** The medicines grouped by what they act on ("By how they work" in the app), from the medicine pages. */
export function referenceHome(): ReferenceHome {
  const groups = new Map<string, ReferenceHome["byMechanism"][number]["drugs"]>();
  for (const m of MEDS) for (const t of MECHANISMS[m.id]?.targets ?? []) groups.set(t.target, [...(groups.get(t.target) ?? []), { slug: m.id, name: m.name, qualifier: t.action }]);
  return {
    v: 1,
    drugs: MEDS.map((m) => ({ slug: m.id, name: m.name })),
    byMechanism: [...groups].map(([tag, drugs]) => ({ tag, drugs })).sort((a, b) => a.tag.localeCompare(b.tag)),
    notice: STANDING_NOTICE,
  };
}

export function referenceSearch(q: string): ReferenceSearch {
  return { items: searchDrugs(q.slice(0, 80), 20).map((d) => ({ slug: slugOf(d.generic), name: d.generic, cls: d.class ?? null, line: d.one_line ?? null, verified: d.verified })) };
}

/** Source and review fields stay on the website's editor (students never see citations). */
const SOURCE_KEYS = new Set(["source_id", "source_title", "onset_kb_page", "half_life_page"]);

function withoutSources(detail: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(detail)) {
    if (SOURCE_KEYS.has(k)) continue;
    if (k === "onset_time" && v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      out[k] = { value: o.value, agreement: o.agreement };
      continue;
    }
    out[k] = v;
  }
  return out;
}

export async function referenceDrug(slug: string): Promise<ReferenceDrug | null> {
  const generic = drugFromSlug(slug.slice(0, 120));
  if (!generic) return null;
  const detail = drugDetail(generic);
  if (!detail) return null;
  const doc = await getPublishedMedicationDocument(generic).catch(() => null);
  return {
    v: 1,
    slug: slugOf(generic),
    name: detail.generic,
    cls: detail.class ?? null,
    verified: detail.verified,
    // The website's document view drops hidden blocks and shows no sources to students.
    document: doc
      ? { sections: doc.sections.map((s) => ({ id: s.id, title: s.title, blocks: [...s.blocks].filter((b) => !b.hidden).sort((a, b) => a.order - b.order).map((b) => ({ id: b.id, type: b.type, value: b.value, data: b.data ?? null })) })) }
      : null,
    detail: withoutSources(detail as unknown as Record<string, unknown>),
    notice: STANDING_NOTICE,
  };
}

export function referenceCompare(slugs: string[]): ReferenceCompare {
  const generic = [...new Set(slugs.slice(0, COMPARE_MAX).map((s) => drugFromSlug(s.slice(0, 120))).filter((g): g is string => Boolean(g)))];
  const rows = compareDrugs(generic);
  return {
    v: 1,
    fields: COMPARE_FIELDS.map((f) => ({ key: String(f.key), label: f.label })),
    drugs: rows.map((r) => ({ slug: slugOf(r.drug), name: r.drug, values: Object.fromEntries(COMPARE_FIELDS.map((f) => [String(f.key), (r[f.key] as string | undefined) ?? null])) })),
    notice: STANDING_NOTICE,
  };
}

// ------------------------------------------------- quick reference and cases

/** The Quick reference (disorders, medicines, terms): the glossary the website keeps under Study. */
export function termIndex(q?: string | null) {
  const query = (q ?? "").trim().toLowerCase().slice(0, 80);
  const all = referenceIndex();
  const items = query ? all.filter((r) => r.label.toLowerCase().includes(query) || r.aliases.some((a) => a.toLowerCase().includes(query))) : all;
  return { v: 1 as const, items };
}

export function termPage(slug: string) {
  const entry = referenceBySlug(slug.slice(0, 120));
  return entry ? { v: 1 as const, entry: entry as unknown as Record<string, unknown> } : null;
}

const snippet = (s: string) => (s.length > 240 ? `${s.slice(0, 237).trimEnd()}...` : s);

/** The case library (when it is switched on): the website's search and tag filters, paged. */
export async function caseDocs(q: string, tag: string, start: number, limit: number) {
  const all = await getLibraryDocs();
  const searched = filterLibrary(all, q.slice(0, 120));
  const rows = tag ? filterLibraryByTag(searched, tag) : searched;
  return {
    v: 1 as const,
    filters: LIBRARY_FILTERS.map((f) => ({ key: f.key, label: f.label })),
    items: rows.slice(start, start + limit).map((d) => ({ id: d.hash, title: d.title, source: d.source, licence: d.licence, snippet: snippet(d.content) })),
    nextCursor: start + limit < rows.length ? String(start + limit) : null,
    total: rows.length,
  };
}

export async function caseDoc(id: string) {
  const d = (await getLibraryDocs()).find((x) => x.hash === id);
  return d ? { v: 1 as const, id: d.hash, title: d.title, source: d.source, sourceUrl: d.source_url, licence: d.licence, content: d.content } : null;
}
