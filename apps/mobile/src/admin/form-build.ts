/**
 * Making and editing a form on the phone: the pure rules (the website's
 * src/lib/forms/fields.ts and form-builder.tsx, the parts the maker needs)
 * and the draft kept on the phone. The server checks every question again.
 */
import { prefs, type KeyValue } from "@/lib/storage";
import type { AdminFormDraft, AdminFormEdit, AdminFormField } from "./contract";
import { arr, bool, num, obj, str } from "./safe";

export const FIELD_TYPES: { type: string; label: string }[] = [
  { type: "text", label: "Short answer" },
  { type: "long_text", label: "Long answer" },
  { type: "single_choice", label: "Pick one" },
  { type: "multiple_choice", label: "Pick many" },
  { type: "yes_no", label: "Yes or no" },
  { type: "email", label: "Email" },
  { type: "phone", label: "Phone" },
  { type: "number", label: "Number" },
  { type: "date", label: "Date" },
  { type: "time", label: "Time" },
  { type: "stepper", label: "How many" },
  { type: "dropdown", label: "Pick one from a long list" },
  { type: "checkbox", label: "Tick box" },
];
export const typeLabel = (t: string) => FIELD_TYPES.find((x) => x.type === t)?.label ?? "Short answer";
export const isChoice = (t: string) => t === "single_choice" || t === "multiple_choice" || t === "dropdown";
export const LIMITS = { title: 160, description: 2000, label: 300, section: 120, help: 200, fields: 60, options: 50, option: 200 } as const;

/** The answers another question can wait for: only a short list of answers can decide. */
export function decidingAnswers(f: Pick<AdminFormField, "type" | "options">): string[] | null {
  if (f.type === "yes_no" || f.type === "checkbox") return ["Yes", "No"];
  return isChoice(f.type) ? (f.options ?? []) : null;
}

/** An unused key for a new question, from its wording. The website makes them the same way. */
export function makeKey(label: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const raw = label.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 48).replace(/_+$/g, "");
  const base = !raw ? "field" : /^[a-z]/.test(raw) ? raw : `f_${raw}`.slice(0, 48);
  if (!used.has(base)) return base;
  let i = 2;
  while (used.has(`${base}_${i}`)) i += 1;
  return `${base}_${i}`;
}

/** A question in the maker. `isNew`: it has no answers yet, so its key still follows its wording. */
export type Q = { uid: string; isNew: boolean; field: AdminFormField };
let n = 0;
export const newUid = () => `q${Date.now().toString(36)}${(n += 1)}`;
export const toQs = (fields: AdminFormField[]): Q[] => fields.map((f) => ({ uid: f.key, isNew: false, field: f }));

/** What a new form starts with, as on the website. */
export const STARTER: AdminFormDraft = {
  title: "",
  description: "",
  isActive: true,
  fields: [
    { key: "full_name", type: "text", label: "Full name", required: true },
    { key: "email_address", type: "email", label: "Email", required: true },
    { key: "mobile_number", type: "phone", label: "Phone", required: false },
  ],
};

/** Follow a change to one question in every "ask it only after" that waits for it. */
function follow(list: Q[], was: AdminFormField, now: AdminFormField | null): Q[] {
  const can = now ? decidingAnswers(now) : null;
  const before = decidingAnswers(was) ?? [];
  return list.map((r) => {
    const c = r.field.showIf;
    if (!c || c.key !== was.key) return r;
    const field = { ...r.field };
    const is = !can ? [] : before.length === can.length ? c.is.map((v) => can[before.indexOf(v)] ?? v) : c.is.filter((v) => can.includes(v));
    if (now && can) field.showIf = { key: now.key, is };
    else delete field.showIf;
    return { ...r, field };
  });
}

const taken = (list: Q[], used: string[], except?: string) => [...used, ...list.filter((r) => r.uid !== except).map((r) => r.field.key)];

export function addQ(list: Q[], used: string[], uid = newUid()): Q[] {
  return [...list, { uid, isNew: true, field: { key: makeKey("question", taken(list, used)), type: "text", label: "", required: false } }];
}

/** Put an edited question back: a new one takes its key from its wording, and questions that wait for it follow. */
export function saveQ(list: Q[], uid: string, next: AdminFormField, used: string[]): Q[] {
  const row = list.find((r) => r.uid === uid);
  if (!row) return list;
  const field: AdminFormField = { ...next, label: next.label.trim(), key: row.isNew ? makeKey(next.label || next.type, taken(list, used, uid)) : row.field.key };
  if (isChoice(field.type)) field.options = (field.options ?? []).map((o) => o.trim()).filter(Boolean);
  else delete field.options;
  for (const k of ["section", "help"] as const) {
    const v = field[k]?.trim();
    if (v) field[k] = v;
    else delete field[k];
  }
  return follow(list.map((r) => (r.uid === uid ? { ...r, field } : r)), row.field, field);
}

export function removeQ(list: Q[], uid: string): Q[] {
  const gone = list.find((r) => r.uid === uid);
  return gone ? follow(list.filter((r) => r.uid !== uid), gone.field, null) : list;
}

export function copyQ(list: Q[], uid: string, used: string[]): Q[] {
  const i = list.findIndex((r) => r.uid === uid);
  if (i < 0) return list;
  const field: AdminFormField = { ...list[i]!.field, key: makeKey(list[i]!.field.label || "question", taken(list, used)) };
  delete field.section;
  return [...list.slice(0, i + 1), { uid: newUid(), isNew: true, field }, ...list.slice(i + 1)];
}

export function moveQ(list: Q[], uid: string, by: -1 | 1): Q[] {
  const i = list.findIndex((r) => r.uid === uid);
  const j = i + by;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
}

/** What is wrong with one question, in plain words, or null. */
export function questionProblem(f: AdminFormField): string | null {
  if (!f.label.trim()) return "Write the question.";
  if (isChoice(f.type)) {
    const o = (f.options ?? []).map((x) => x.trim()).filter(Boolean);
    if (o.length < 2) return "Write at least two choices.";
    if (new Set(o.map((x) => x.toLowerCase())).size !== o.length) return "The same choice is there twice.";
  }
  if (f.showIf && !f.showIf.is.length) return "Pick the answer that brings up this question, or ask it always.";
  return null;
}

/** What is wrong with the whole form, naming the question, or null. */
export function formProblem(title: string, list: Q[]): string | null {
  if (!title.trim()) return "Give the form a name.";
  if (!list.length) return "Add at least one question.";
  for (let i = 0; i < list.length; i++) {
    const f = list[i]!.field;
    const p = questionProblem(f);
    if (p) return `Question ${i + 1}: ${p}`;
    if (f.showIf && !list.slice(0, i).some((r) => r.field.key === f.showIf!.key)) return `Question ${i + 1} waits for a question that now comes after it. Move it down, or ask it always.`;
  }
  return null;
}

export function formEditFrom(v: unknown): AdminFormEdit {
  const r = obj(v);
  if (!Array.isArray(r.fields)) throw new Error("This form could not be read.");
  const list = (x: unknown) => arr<unknown>(x).map((s) => str(s)).filter(Boolean);
  const fields = arr(r.fields).map((x): AdminFormField => {
    const f = obj(x);
    const c = f.showIf ? obj(f.showIf) : null;
    return { key: str(f.key), type: str(f.type, "text"), label: str(f.label), required: bool(f.required), ...(Array.isArray(f.options) ? { options: list(f.options) } : {}), ...(str(f.section) ? { section: str(f.section) } : {}), ...(str(f.help) ? { help: str(f.help) } : {}), ...(c && str(c.key) ? { showIf: { key: str(c.key), is: list(c.is) } } : {}) };
  });
  return { v: 1, id: str(r.id), title: str(r.title), description: str(r.description), isActive: bool(r.isActive), fields, usedKeys: list(r.usedKeys), answers: num(r.answers), url: str(r.url) };
}

/* A form half made is kept on the phone, so a call or a wrong swipe loses nothing. */
export type FormDraftKept = { base: string; title: string; description: string; isActive: boolean; list: Q[] };
const draftKey = (id: string) => `admin-form-draft:${id || "new"}`;
export function formDrafts(store: KeyValue = prefs) {
  return {
    async read(id: string): Promise<FormDraftKept | null> {
      try {
        const d = JSON.parse((await store.get(draftKey(id))) ?? "null") as FormDraftKept | null;
        return d && Array.isArray(d.list) && typeof d.title === "string" && d.list.every((r) => r?.uid && r.field?.key !== undefined) ? d : null;
      } catch {
        return null;
      }
    },
    write: (id: string, d: FormDraftKept) => store.set(draftKey(id), JSON.stringify(d)).catch(() => undefined),
    clear: (id: string) => store.remove(draftKey(id)).catch(() => undefined),
  };
}
export const drafts = formDrafts();
