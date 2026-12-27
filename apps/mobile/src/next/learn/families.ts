import type { IconName } from "@/next/kit";
import type { ModuleSummary } from "@/api/contract";

/**
 * The ten families of subjects (docs/plans-next/subjects.md, one list Kavya checks). The subject is the study
 * module; everything else (notes, medicines, questions, doubts) hangs on its id.
 */
export type Family = { id: string; title: string; line: string; icon: IconName; modules: string[] };

export const FAMILIES: Family[] = [
  { id: "mind", title: "How the mind works", line: "Where psychology came from, the brain, senses, memory, thinking, motivation and emotion", icon: "brain", modules: ["foundations", "brain", "sensation-perception", "learning-memory", "thinking-language", "motivation-emotion"] },
  { id: "people", title: "People and growing up", line: "Development across life, personality theories, defences and social behaviour", icon: "people", modules: ["lifespan", "personality-theories", "defences", "social"] },
  { id: "research", title: "Research and testing", line: "Planning a study, statistics and psychological tests", icon: "list", modules: ["research-methods", "statistics", "assessment"] },
  { id: "talking", title: "Talking with patients", line: "The interview, the mental status examination and writing the case sheet", icon: "message", modules: ["interview-mse", "mse-deep", "case-sheet"] },
  { id: "mood", title: "Mood, anxiety and stress", line: "Depression, bipolar, suicide risk, anxiety, OCD and trauma", icon: "heart", modules: ["depression", "bipolar", "suicide", "anxiety", "ocd", "trauma"] },
  { id: "psychosis", title: "Psychosis and other disorders", line: "Psychosis, personality, addiction, eating, sleep and body problems, children, delirium and dementia", icon: "clinic", modules: ["psychosis", "personality", "substance", "more-disorders", "child", "neurocognitive"] },
  { id: "medicines", title: "Medicines", line: "How medicines act, each medicine group and what is new in psychiatry", icon: "pill", modules: ["pharmacokinetics", "antidepressants", "antipsychotics", "stabilisers", "medicine-profiles", "frontiers"] },
  { id: "therapy", title: "Therapy", line: "Counselling, the main talking therapies and psychodynamic work", icon: "cup", modules: ["therapies", "psychodynamics"] },
  { id: "law", title: "Law and everyday psychology", line: "Ethics, Indian mental health law and psychology in health, work, courts and sport", icon: "stamp", modules: ["ethics-law", "applied"] },
  { id: "exam", title: "Exam practice", line: "Entrance and semester exam preparation and the general paper", icon: "certificate", modules: ["exam-prep", "net-paper1"] },
];

export const familyOf = (moduleId: string): Family | undefined => FAMILIES.find((f) => f.modules.includes(moduleId));

export type Shelf = Family & { subjects: ModuleSummary[]; read: number; all: number };
/** The families with what the server sent. A subject the list does not know yet still shows, at the end. */
export function shelves(modules: ModuleSummary[]): Shelf[] {
  const by = new Map(modules.map((m) => [m.id, m]));
  const count = (s: ModuleSummary[]) => ({ read: s.reduce((n, m) => n + m.status.readDone, 0), all: s.reduce((n, m) => n + m.status.readTotal, 0) });
  const out = FAMILIES.map((f) => {
    const subjects = f.modules.flatMap((id) => by.get(id) ?? []);
    return { ...f, subjects, ...count(subjects) };
  }).filter((f) => f.subjects.length);
  const rest = modules.filter((m) => !familyOf(m.id));
  if (rest.length) out.push({ id: "more", title: "More subjects", line: "New subjects", icon: "book", modules: rest.map((m) => m.id), subjects: rest, ...count(rest) });
  return out;
}

/** Medicines taught in a subject: the server's rule (src/lib/meds/study-link.ts), and the disorders where a group is the usual choice. */
const TAUGHT: Record<string, string[]> = {
  substance: ["naltrexone", "acamprosate", "disulfiram", "buprenorphine", "methadone"],
  neurocognitive: ["donepezil", "rivastigmine", "memantine"],
  child: ["methylphenidate", "atomoxetine", "clonidine"],
};
const GROUPS: Record<string, string[]> = {
  antidepressants: ["Antidepressants"],
  antipsychotics: ["Antipsychotics", "Side-effect medicines"],
  stabilisers: ["Mood stabilisers", "Anxiety and sleep"],
  "medicine-profiles": ["ADHD, dementia and addiction"],
};
export function medicinesOf<M extends { id: string; group: string }>(moduleId: string, rows: M[]): M[] {
  const ids = TAUGHT[moduleId];
  if (ids) return rows.filter((r) => ids.includes(r.id));
  const taught = Object.values(TAUGHT).flat();
  const groups = GROUPS[moduleId];
  return groups ? rows.filter((r) => groups.includes(r.group) && (moduleId === "medicine-profiles" || !taught.includes(r.id))) : [];
}
