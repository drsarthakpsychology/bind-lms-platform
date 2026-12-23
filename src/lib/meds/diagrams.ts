/**
 * The "How it works" pictures of a medicine page, as a plan: which hand-drawn
 * sketch comes next and exactly what it is drawn with. The website's
 * MedicineSketches (src/components/meds/medicine-visuals.tsx) draws this plan,
 * and the mobile app gets the same plan as data (GET /api/app/v1/library/
 * medicines/:id), so both always show the same pictures in the same order.
 * Pure, so it is tested.
 */
import type { Med } from "./types";
import { mechanismFigure, type Mechanism, type Route } from "./mechanisms";
import type { MedVisual } from "./visuals";
import { HALF_HOURS } from "./half-hours";
import { journeyStops, reachOf } from "@/lib/study/visual-data";

export type SynapseAction = "reuptake" | "gaba" | "calcium" | "enzyme" | "nmda" | "glutamate";
export type DoseShape = "window" | "targets" | "ceiling";
export type ReceptorPick = Mechanism["receptor"]["pick"];
type Side = { label: string; points: string[]; summary: string };

export type MedDiagram =
  /** The medicine acts on a channel, an enzyme or inside the cell: one line instead of a receptor picture. */
  | { kind: "note"; text: string }
  /** What the medicine itself does at its main target (always first when the medicine has a mechanism). */
  | { kind: "target"; medName: string; target: string; action: string; effect: string }
  /** The medicine itself binds this receptor: the explainer starts on what the medicine does there. */
  | { kind: "receptor"; medName: string; receptor: string; pick: ReceptorPick; note: string }
  /** The medicine does not bind this receptor: the body's own messenger (always the full agonist) shown on its own, never with the medicine's name. */
  | { kind: "messenger"; messenger: string; receptor: string; note: string }
  /** `line`: this medicine has nothing special on the way, so the page shows one line and keeps the drawing closed. */
  | { kind: "journey"; medName: string; target: string; routes: Route[]; notes: Record<string, string> | null; line?: string }
  /** `also`: a second messenger whose pump the medicine blocks too. */
  | { kind: "synapse"; medName: string; action: SynapseAction; transmitter: string; title: string; caption: string | null; also?: string }
  /** `h` and `every`: half-life and dose gap in hours, for a picture in real days. */
  | { kind: "halfLife"; title: string; hl: string; meaning: string; h?: number; every?: number }
  | { kind: "dose"; title: string; shape: DoseShape; caption: string | null }
  /** `partial`: a D2 partial agonist (aripiprazole): the pathways start partly switched on, never drawn as blocked. */
  | { kind: "pathways"; medName: string; caption: string | null; atypical: boolean; partial: boolean; focus: "nigrostriatal" | null }
  | { kind: "compare"; title: string; a: Side; b: Side }
  | { kind: "neuron"; medName: string; title: string; caption: string | null }
  | { kind: "nervous"; medName: string; title: string; caption: string | null }
  | { kind: "brainmap"; title: string; focus: string[]; notes: Record<string, string>; caption: string | null }
  | { kind: "hypnogram"; title: string; caption: string | null }
  /** A labelled study figure (src/components/study/figures) by id. Older app builds skip kinds they do not know. */
  | { kind: "figure"; id: string; title: string | null };

/**
 * The one picture on each medicine's page: the one that shows what is special
 * about this medicine. The picture that explains the whole family (the serotonin
 * pump, the four dopamine pathways, the calming GABA channel) is on the class
 * page (./classes.ts), once. No entry: the sentence is enough.
 */
const PICTURE: Record<string, MedDiagram["kind"]> = {
  sertraline: "synapse", escitalopram: "synapse", fluoxetine: "halfLife", paroxetine: "synapse", fluvoxamine: "synapse",
  venlafaxine: "synapse", desvenlafaxine: "synapse", duloxetine: "synapse", mirtazapine: "receptor", bupropion: "synapse", trazodone: "dose",
  amitriptyline: "receptor", imipramine: "synapse", clomipramine: "synapse", agomelatine: "brainmap", vortioxetine: "receptor",
  haloperidol: "receptor", chlorpromazine: "receptor", trifluoperazine: "receptor", risperidone: "receptor", paliperidone: "halfLife", olanzapine: "receptor", quetiapine: "receptor",
  aripiprazole: "receptor", amisulpride: "receptor", lurasidone: "receptor", clozapine: "figure", flupentixol: "halfLife",
  lithium: "figure", valproate: "neuron", carbamazepine: "neuron", oxcarbazepine: "neuron", lamotrigine: "neuron",
  lorazepam: "synapse", clonazepam: "synapse", alprazolam: "synapse", diazepam: "synapse", chlordiazepoxide: "synapse", zolpidem: "hypnogram", melatonin: "brainmap", propranolol: "nervous", buspirone: "receptor", pregabalin: "synapse",
  methylphenidate: "synapse", atomoxetine: "synapse", donepezil: "synapse", memantine: "synapse", naltrexone: "receptor", acamprosate: "synapse", buprenorphine: "dose",
  citalopram: "synapse", nortriptyline: "synapse", dosulepin: "receptor", zuclopenthixol: "halfLife", fluphenazine: "halfLife", levosulpiride: "receptor", zopiclone: "synapse", etizolam: "synapse", clobazam: "synapse",
  hydroxyzine: "receptor", promethazine: "receptor", gabapentin: "synapse", clonidine: "receptor", rivastigmine: "synapse", methadone: "receptor",
  trihexyphenidyl: "pathways",
};
/** Pictures about blood tests sit with the tests, not under "How it works". */
const TEST_PICTURES = new Set(["lithium-levels", "clozapine-monitoring"]);

/** The one picture for a medicine's page and the section it belongs in, or null. */
export function medicinePicture(med: Pick<Med, "id" | "name">, mech: Mechanism | null | undefined, visuals: readonly MedVisual[]): { place: "how-it-works" | "monitoring"; diagram: MedDiagram } | null {
  const kind = PICTURE[med.id];
  const found = kind && medicineDiagrams(med, mech, visuals).find((d) => d.kind === kind);
  // A pump blocker whose special point is a receptor (amitriptyline: sleepy, dry mouth): the pump is on the family page, this page shows the receptor.
  const r = mech?.receptor;
  const diagram: MedDiagram | undefined = found || (kind === "receptor" && r && r.name !== "a receptor" && !CHANNEL.test(r.name) ? { kind: "receptor", medName: med.name, receptor: r.name, pick: r.pick, note: r.note } : undefined);
  if (!diagram) return null;
  // The sentence above the picture already says what the medicine does at the pump or the GABA channel: not again under it.
  if (diagram.kind === "synapse" && (diagram.action === "reuptake" || diagram.action === "gaba")) return { place: "how-it-works", diagram: { ...diagram, caption: null } };
  return { place: diagram.kind === "figure" && TEST_PICTURES.has(diagram.id) ? "monitoring" : "how-it-works", diagram };
}

/** Which synapse picture fits each medicine that is not a reuptake blocker or a GABA medicine. */
const SYNAPSE: Record<string, SynapseAction> = { pregabalin: "calcium", gabapentin: "calcium", donepezil: "enzyme", rivastigmine: "enzyme", memantine: "nmda", acamprosate: "glutamate" };
/** Which dose-response shape each medicine's curve shows. */
const DOSE: Record<string, DoseShape> = { lithium: "window", trazodone: "targets", buprenorphine: "ceiling" };

export function synapseActionFor(medId: string, kind: "release" | "synapse3d", transmitter?: string): SynapseAction {
  if (kind === "release") return "reuptake";
  return SYNAPSE[medId] ?? (/gaba/i.test(transmitter ?? "") ? "gaba" : "glutamate");
}

export function doseShapeFor(medId: string): DoseShape {
  return DOSE[medId] ?? "window";
}

/** True when the medicine is a dopamine D2 partial agonist (aripiprazole), not a D2 blocker. */
export function d2Partial(mech?: Mechanism | null): boolean {
  return Boolean(mech?.targets.some((t) => /Dopamine D2/.test(t.target) && /partial agonist/i.test(t.action)));
}

/** True when the medicine blocks serotonin 2A as well as D2 (second-generation antipsychotics). */
export function blocks2A(mech?: Mechanism | null): boolean {
  return Boolean(mech?.targets.some((t) => /5-HT2A/.test(t.target) && /antagonist|inverse/i.test(t.action)));
}

const str = (v: unknown): string | null => (typeof v === "string" ? v : null);

/** One extra picture for a medicine (one entry of src/lib/meds/visuals.ts). */
export function visualDiagram(v: MedVisual, med: Pick<Med, "id" | "name">, atypical = false, partial = false): MedDiagram {
  switch (v.kind) {
    case "release":
    case "synapse3d":
      return { kind: "synapse", medName: med.name, action: synapseActionFor(med.id, v.kind, v.data.transmitter), transmitter: v.data.transmitter ?? "messenger", title: str(v.data.title) ?? `What ${med.name} changes at the synapse`, caption: str(v.data.caption) };
    case "curve":
      return v.half
        ? HALF_HOURS[med.id]
          ? { kind: "halfLife", title: str(v.data.title) ?? `How long ${med.name} stays in the body`, hl: v.half.hl, meaning: v.half.meaning, ...HALF_HOURS[med.id] }
          : { kind: "note", text: `Half-life: ${v.half.hl}. ${v.half.meaning}` }
        : { kind: "dose", title: str(v.data.title) ?? med.name, shape: doseShapeFor(med.id), caption: str(v.data.caption) };
    case "pathways":
      return { kind: "pathways", medName: med.name, caption: str(v.data.caption), atypical: atypical && !partial, partial, focus: med.id === "trihexyphenidyl" ? "nigrostriatal" : null };
    case "compare":
      return { kind: "compare", title: str(v.data.title) ?? "Compared", a: v.data.a, b: v.data.b };
    case "neuron":
      return { kind: "neuron", medName: med.name, title: str(v.data.title) ?? `What ${med.name} calms`, caption: str(v.data.caption) };
    case "nervoussystem":
      return { kind: "nervous", medName: med.name, title: str(v.data.title) ?? `What ${med.name} quietens`, caption: str(v.data.caption) };
    case "brainmap":
      return { kind: "brainmap", title: str(v.data.title) ?? `Where ${med.name} acts`, focus: [...(v.data.focus ?? [])], notes: { ...(v.data.notes ?? {}) }, caption: str(v.data.caption) };
    case "hypnogram":
      return { kind: "hypnogram", title: str(v.data.title) ?? "A night of sleep", caption: str(v.data.caption) };
  }
}

/** Receptors that are themselves a channel: the lock-and-signal drawing is of another kind of receptor, so it is never used for them. */
const CHANNEL = /^(GABA-A|NMDA)$/;

/** The second pump a reuptake blocker blocks, when it blocks two in earnest. */
function secondPump(mech: Mechanism, first: string): string | undefined {
  for (const t of mech.targets) {
    const m = /^(Serotonin|Noradrenaline|Dopamine) pump/.exec(t.target);
    if (m && m[1].toLowerCase() !== first.toLowerCase() && !/weak/i.test(t.action)) return m[1].toLowerCase();
  }
  return undefined;
}

/** What is special about this medicine's way through the body, in one short paragraph. */
export function journeyLine(name: string, mech: Mechanism): string {
  const drug = name.toLowerCase();
  const pct = reachOf(drug, "oral");
  const start = pct === null ? "Taken by mouth: from the gut to the liver, then the blood, then the brain." : pct >= 95 ? "Taken by mouth. Almost all of the dose reaches the blood." : `Taken by mouth. About ${pct}% of the dose reaches the blood; the rest is not absorbed, or is broken down by the gut wall and the liver first.`;
  const own = journeyStops({ drug, target: mech.site, notes: mech.notes }, "oral").filter((s) => mech.notes && s.id !== "target" && Object.values(mech.notes).includes(s.text));
  const iv = mech.routes.includes("iv") ? " It can also be given into a vein, where all of it reaches the blood at once." : "";
  return `${start}${iv}${own.map((s) => ` **${s.name}:** ${s.text}`).join("")}`;
}

/**
 * Every picture that exists for one medicine (its page shows one of them,
 * medicinePicture above), each fact drawn once: its main target; the receptor (or the body's own messenger), or
 * the synapse with and without the medicine when it blocks a pump; its study
 * figure; its own pictures; and the journey through the body, as one line
 * unless the route is special.
 */
export function medicineDiagrams(med: Pick<Med, "id" | "name">, mech: Mechanism | null | undefined, visuals: readonly MedVisual[]): MedDiagram[] {
  const atypical = blocks2A(mech);
  const partial = d2Partial(mech);
  const own = visuals.map((v) => visualDiagram(v, med, atypical, partial));
  // A pump blocker has one picture of what it does: the synapse, before and after.
  const pump = own.find((d) => d.kind === "synapse" && d.action === "reuptake") as Extract<MedDiagram, { kind: "synapse" }> | undefined;
  // Some medicines act on a channel, an enzyme or inside the cell, not at a receptor: no receptor picture for them.
  const receptor = mech && mech.receptor.name !== "a receptor" && !CHANNEL.test(mech.receptor.name) && !pump ? mech.receptor : null;
  const out: MedDiagram[] = [];
  const main = mech?.targets[0];
  if (main) out.push({ kind: "target", medName: med.name, target: main.target, action: main.action, effect: main.effect });
  if (mech && !receptor) out.push({ kind: "note", text: mech.receptor.note });
  if (receptor?.messenger) out.push({ kind: "messenger", messenger: receptor.messenger, receptor: receptor.name, note: receptor.note });
  else if (receptor) out.push({ kind: "receptor", medName: med.name, receptor: receptor.name, pick: receptor.pick, note: receptor.note });
  if (pump && mech) {
    const also = secondPump(mech, pump.transmitter);
    out.push(also ? { ...pump, also } : pump);
  }
  const fig = mech && !pump ? mechanismFigure(med.id) : undefined;
  if (fig) out.push({ kind: "figure", id: fig, title: null });
  if (mech) {
    const special = mech.routes.some((r) => r === "depot" || r === "nasal" || r === "sublingual");
    out.push({ kind: "journey", medName: med.name, target: mech.site, routes: [...mech.routes], notes: mech.notes ? { ...mech.notes } : null, ...(special ? {} : { line: journeyLine(med.name, mech) }) });
  }
  // The lithium figure already shows the blood level bands: the second drawing of them becomes its words.
  out.push(...own.filter((d) => d !== pump).map((d): MedDiagram => (fig === "lithium-levels" && d.kind === "dose" && d.caption ? { kind: "note", text: d.caption } : d)));
  return out;
}
