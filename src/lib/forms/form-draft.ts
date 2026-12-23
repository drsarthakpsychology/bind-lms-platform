import type { AnswerValue, FormField } from "./fields";

/** How long unsent answers stay in the browser. Short: the next person may use the same computer. */
export const FORM_DRAFT_MS = 24 * 60 * 60 * 1000;

const PRIVATE = /aadh?aar|\bpan\b|passport|licen[cs]e|voter|\bids?\b|identity|roll\s*(no|number)|(registration|enrol?ment)\s*(no|number)|phone|mobile|whats\s*app|contact\s*(no|number)|\b(account|bank|upi|ifsc|card)\b|password|\botp\b/i;
/** Never kept in the browser: phone numbers, ID and bank numbers, files. Keys read "id_number", so underscores count as spaces. */
export const keepable = (f: FormField): boolean => f.type !== "phone" && !PRIVATE.test(`${f.label} ${f.key.replace(/[_-]+/g, " ")}`);

/** What a native form holds now, by question key (empty and private answers left out). */
export function formAnswers(form: HTMLFormElement, fields: readonly FormField[]): Record<string, AnswerValue> {
  const data = new FormData(form);
  const out: Record<string, AnswerValue> = {};
  for (const f of fields.filter(keepable)) {
    const all = data.getAll(f.key).filter((v): v is string => typeof v === "string" && v !== "");
    if (all.length) out[f.key] = f.type === "multiple_choice" ? all : all[0];
  }
  return out;
}

/** Put kept answers back into a native form. Choices that no longer exist are skipped. */
export function fillForm(form: HTMLFormElement, fields: readonly FormField[], answers: Readonly<Record<string, unknown>>): void {
  const may = new Set(fields.filter(keepable).map((f) => f.key));
  for (const el of Array.from(form.elements)) {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) || !may.has(el.name) || !Object.hasOwn(answers, el.name)) continue;
    const kept = answers[el.name];
    const list = (Array.isArray(kept) ? kept : [kept]).map(String);
    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) el.checked = list.includes(el.value);
    else if (el instanceof HTMLSelectElement) {
      if (Array.from(el.options).some((o) => o.value === list[0])) el.value = list[0];
    } else el.value = list[0] ?? "";
  }
}
