/**
 * One medicine's page as data, in the order every reader sees it. The website
 * (src/components/play/medicine-page.tsx) and the app (GET /library/medicines/:id)
 * both draw exactly this, so the two never differ.
 *
 * Open: what it is for, danger signs, what you may notice, how long it takes,
 * what to tell the family, what makes it different. Folded, with one line
 * showing: tests, what not to mix, pregnancy and other illness, stopping, how
 * it works (one picture), doses. Each fact is said once.
 */
import { PREGNANCY } from "./care";
import { medicinePicture, type MedDiagram } from "./diagrams";
import type { Mechanism } from "./mechanisms";
import { DOSE_NOTE, SECTION_NAMES, type SectionId } from "./sections";
import type { Dose, Med } from "./types";
import { usesLine } from "./uses";
import type { MedVisual } from "./visuals";

export type DangerPart = { key: "now" | "sameDay" | "slow"; title: string; points: string[] };
type Base<I extends SectionId> = {
  id: I;
  title: string;
  /** The section as plain lines (older app builds draw only these). */
  points: string[];
  /** Always open, or folded with `brief` showing. */
  open: boolean;
  /** The one line that shows while the section is folded. */
  brief: string;
};
export type PageSection =
  | (Base<"uses"> & { uses: string[]; standout: string[] })
  | (Base<"warnings"> & { tone: "alert"; parts: DangerPart[] })
  | Base<"notice" | "tell" | "different" | "interactions" | "stopping">
  | (Base<"timeline"> & { steps: { when: string; what: string }[] })
  | (Base<"monitoring"> & { diagrams: MedDiagram[] })
  | (Base<"groups"> & { facts: { label: string; text: string }[] })
  | (Base<"how-it-works"> & { plain: string | null; clinician: string; targets: { target: string; action: string; effect: string }[]; diagrams: MedDiagram[] })
  | (Base<"doses"> & { doses: Dose[]; defaultDose: number; take: string[]; forms: string; brands: string[]; note: string });

export const DANGER_TITLES = { now: "Go to hospital now, or call 112", sameDay: "Call the doctor the same day", slow: "Builds up slowly: the doctor checks for this" } as const;

export function dangerParts(d: { now: string[]; sameDay: string[]; slow: string[] }): DangerPart[] {
  return (["now", "sameDay", "slow"] as const).filter((k) => d[k].length).map((k) => ({ key: k, title: DANGER_TITLES[k], points: d[k] }));
}

/** The start of a line, cut at a word. */
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).replace(/[\s,;.]+\S*$/, "")}...` : s);
/** The part before the first colon: "NSAIDs, ACE inhibitors: levels rise" folds to its names. */
const names = (lines: string[]) => lines.map((l) => l.split(/[:;(]/)[0].trim());

/** "Pregnancy" and the like always has a line, first. */
export function groupFacts(med: Pick<Med, "id" | "groups">): { label: string; text: string }[] {
  const has = med.groups.some((g) => /pregnan/i.test(g.label));
  return has ? [...med.groups].sort((a, b) => Number(/pregnan/i.test(b.label)) - Number(/pregnan/i.test(a.label))) : [{ label: "Pregnancy and breastfeeding", text: PREGNANCY[med.id] }, ...med.groups];
}

export function medicineSections(med: Med, mech: Mechanism | null | undefined, visuals: readonly MedVisual[], half: { hl: string; meaning: string } | null): PageSection[] {
  const c = med.care;
  const t = SECTION_NAMES;
  const pic = medicinePicture(med, mech, visuals);
  const danger = dangerParts(c);
  const facts = groupFacts(med);
  // The half-life is said once: under its picture when the page has that one, else here.
  const stopping = [...c.stopping, ...(half && pic?.diagram.kind !== "halfLife" ? [half.hl ? `Half-life (the time for half to leave the body): ${half.hl}. ${half.meaning}` : half.meaning] : [])];
  const open = { open: true, brief: "" };
  return [
    { id: "uses", title: t.uses, points: med.uses, open: true, brief: usesLine(med.uses), uses: med.uses, standout: [] },
    { id: "warnings", title: t.warnings, points: danger.flatMap((p) => p.points.map((x) => `${p.title}: ${x}`)), ...open, tone: "alert", parts: danger },
    { id: "notice", title: t.notice, points: c.notice, ...open },
    { id: "timeline", title: t.timeline, points: c.time.map((s) => `${s.when}: ${s.what}`), ...open, steps: c.time },
    { id: "tell", title: t.tell, points: c.tell, ...open },
    { id: "different", title: t.different, points: med.standout, ...open },
    { id: "monitoring", title: t.monitoring, points: med.checks, open: false, brief: clip(med.checks.join(". "), 90), diagrams: pic?.place === "monitoring" ? [pic.diagram] : [] },
    { id: "interactions", title: t.interactions, points: med.interactions, open: false, brief: names(med.interactions).slice(0, 3).join(". ") },
    { id: "groups", title: t.groups, points: facts.map((g) => `${g.label}: ${g.text}`), open: false, brief: facts.map((g) => g.label).join(". "), facts },
    { id: "stopping", title: t.stopping, points: stopping, open: false, brief: "Missed doses, and coming off it safely" },
    { id: "how-it-works", title: t["how-it-works"], points: mech ? [mech.plain] : [], open: false, brief: mech ? `Main target: ${mech.targets[0].target}` : "", plain: mech?.plain ?? null, clinician: med.clinician, targets: [], diagrams: pic?.place === "how-it-works" ? [pic.diagram] : [] },
    { id: "doses", title: t.doses, points: med.doses.map((d) => `${d.amount} (${d.label}): ${d.use}`), open: false, brief: "For reading a prescription", doses: med.doses, defaultDose: med.defaultDose, take: [], forms: med.forms, brands: med.brands, note: DOSE_NOTE },
  ];
}
