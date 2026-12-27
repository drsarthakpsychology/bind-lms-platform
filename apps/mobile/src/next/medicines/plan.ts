/**
 * What stands on a medicine's page, in order, worked out from the server's answer. Pure: no words of a medicine
 * are written here, only which of its words stand where (`__tests__/next-medicine-words.test.tsx` proves none is lost).
 */
import type { MedDiagram, MedDose, MedicinePage, MedSection } from "@/practise/contract";

export type MedFacts = { id: string; name: string; brands: string[]; group: string; cls: string; forms: string; student: string; clinician: string; standout: string[]; uses: string[]; doses: MedDose[]; defaultDose: number; common: string[]; serious: string[]; checks: string[]; interactions: string[]; groups: { label: string; text: string }[]; related: string[] };
export type PartId = "for" | "dose" | "serious" | "common" | "session" | "time" | "family" | "checks" | "mix" | "groups" | "stop" | "how";
export type Part = { id: PartId; jump: string };

/** The words of the jump row. */
const JUMP: [PartId, string][] = [
  ["for", "Who for"],
  ["dose", "Dose"],
  ["serious", "Serious"],
  ["common", "Common"],
  ["session", "In a session"],
  ["time", "How long"],
  ["family", "Tell the family"],
  ["checks", "Checks"],
  ["mix", "With others"],
  ["groups", "Pregnancy, age, heart"],
  ["stop", "Stopping"],
  ["how", "How it works"],
];

export type Page = ReturnType<typeof medicineParts>;
type Of<I extends MedSection["id"]> = MedSection extends infer S ? (S extends { id: infer J } ? (I extends J ? S : never) : never) : never;

/** Everything the page draws. An older or thinner answer simply has fewer parts. */
export function medicineParts(page: MedicinePage) {
  const m = page.med as unknown as Partial<MedFacts>;
  const sec = <I extends MedSection["id"]>(id: I) => page.sections.find((s) => s.id === id) as Of<I> | undefined;
  const dosing = sec("doses");
  const how = sec("how-it-works");
  const checks = sec("monitoring");
  const doses = dosing?.doses ?? m.doses ?? [];
  const forms = dosing?.forms || m.forms || "";
  const x = {
    id: page.id,
    name: page.name,
    cls: page.cls,
    group: page.group,
    brands: page.brands,
    forms,
    tablets: tabletSizes(forms),
    simple: m.student || page.summary.student,
    clinical: m.clinician || page.summary.clinician || how?.clinician || "",
    standout: m.standout?.length ? m.standout : (sec("different")?.points ?? []),
    standoutTitle: sec("different")?.title ?? "",
    uses: sec("uses")?.uses?.length ? sec("uses")!.uses : page.uses,
    doses,
    doseParts: doseParts(doses),
    defaultDose: dosing?.defaultDose ?? m.defaultDose ?? 0,
    doseNote: dosing?.note ?? "",
    serious: m.serious ?? [],
    danger: sec("warnings")?.parts ?? [],
    dangerPlain: sec("warnings")?.parts?.length ? [] : (sec("warnings")?.points ?? []),
    common: m.common ?? [],
    session: sec("notice"),
    time: sec("timeline"),
    family: sec("tell"),
    checks: checks?.points ?? m.checks ?? [],
    checkDrawings: (checks?.diagrams ?? []) as MedDiagram[],
    mix: sec("interactions")?.points ?? m.interactions ?? [],
    groups: sec("groups")?.facts ?? m.groups ?? [],
    stop: sec("stopping"),
    how: how?.plain ?? null,
    howDrawings: (how?.diagrams ?? []) as MedDiagram[],
    half: page.halfLife,
  };
  const has: Record<PartId, boolean> = {
    for: x.uses.length > 0,
    dose: x.doses.length > 0,
    serious: x.serious.length + x.danger.length + x.dangerPlain.length > 0,
    common: x.common.length > 0,
    session: !!x.session?.points.length,
    time: !!(x.time?.steps?.length || x.time?.points.length),
    family: !!x.family?.points.length,
    checks: x.checks.length > 0,
    mix: x.mix.length > 0,
    groups: x.groups.length > 0,
    stop: !!x.stop?.points.length,
    how: !!x.how || x.howDrawings.length > 0,
  };
  return { ...x, parts: JUMP.filter(([id]) => has[id]).map(([id, jump]): Part => ({ id, jump })) };
}

/**
 * The strengths of the tablets or capsules, for the drawing. Only what the words say are tablets or capsules:
 * an injection, a liquid or a patch is never drawn as one.
 */
export function tabletSizes(forms: string): { label: string; mg: number }[] {
  const out = new Map<number, string>();
  for (const part of forms.split(";")) {
    const words = part.trim();
    const solid = /tablet|capsule/i.test(words) || (/release/i.test(words) && !/inject/i.test(words) && out.size > 0);
    if (!solid || /inject|\/\s*mL/i.test(words)) continue;
    // Only the numbers that stand before "mg"; what is in brackets (CR, 100 micrograms) is not a strength.
    const plain = words.replace(/\([^)]*\)/g, "");
    const at = plain.search(/\bmg\b/);
    if (at < 0) continue;
    for (const n of plain.slice(0, at).match(/\d+(?:\.\d+)?/g) ?? []) if (!out.has(Number(n))) out.set(Number(n), n);
  }
  return [...out].sort((a, b) => a[0] - b[0]).map(([mg, label]) => ({ mg, label }));
}

/**
 * The height of each dose step against the highest. Null when they cannot be compared: a blood level beside a
 * tablet, an injection beside a tablet, slow release beside plain, once a day beside three times, one dose beside
 * the total of a day.
 */
export function doseParts(doses: Pick<MedDose, "amount" | "label" | "use">[]): number[] | null {
  const kind = (d: Pick<MedDose, "amount" | "label" | "use">) => {
    const all = `${d.amount} ${d.label} ${d.use}`;
    const unit = /mmol/i.test(d.amount) ? "level" : /mg\/kg/i.test(d.amount) ? "weight" : /\bmg\b/i.test(d.amount) ? "mg" : "none";
    return [unit, /\bIM\b|inject|depot|monthly|weekly|weeks\b/i.test(d.amount) || /inject|depot/i.test(all) || /\bthen\b/.test(d.amount) ? "needle" : "", /twice|three|times/i.test(d.amount) ? "often" : "", /\ba day\b/i.test(d.amount) ? "day" : "", /\bER\b|\bCR\b/.test(d.amount) ? "slow" : ""].join();
  };
  const top = doses.map((d) => {
    const n = (d.amount.split(/\b(?:mg|mmol|every)\b/i)[0] ?? "").match(/\d+(?:\.\d+)?/g)?.map(Number);
    return n?.length ? Math.max(...n) : NaN;
  });
  if (doses.length < 2 || top.some((n) => !(n > 0)) || new Set(doses.map(kind)).size > 1) return null;
  const max = Math.max(...top);
  return top.map((n) => n / max);
}

/** "Tramadol, triptans: serotonin syndrome" is what it mixes badly with, then what happens. */
export function splitLine(line: string): [string, string] {
  const at = line.lastIndexOf(": ");
  return at > 0 ? [line.slice(0, at + 1), line.slice(at + 1)] : ["", line];
}
