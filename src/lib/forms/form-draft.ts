import type { AnswerValue, FormField } from "./fields";

/** What a native form holds now, by question key (empty answers left out). */
export function formAnswers(form: HTMLFormElement, fields: readonly FormField[]): Record<string, AnswerValue> {
  const data = new FormData(form);
  const out: Record<string, AnswerValue> = {};
  for (const f of fields) {
    const all = data.getAll(f.key).map(String).filter(Boolean);
    if (all.length) out[f.key] = f.type === "multiple_choice" ? all : all[0];
  }
  return out;
}

/** Put kept answers back into a native form. Choices that no longer exist are skipped. */
export function fillForm(form: HTMLFormElement, answers: Readonly<Record<string, unknown>>): void {
  for (const el of Array.from(form.elements)) {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) || !Object.hasOwn(answers, el.name)) continue;
    const kept = answers[el.name];
    const list = (Array.isArray(kept) ? kept : [kept]).map(String);
    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) el.checked = list.includes(el.value);
    else if (el instanceof HTMLSelectElement) {
      if (Array.from(el.options).some((o) => o.value === list[0])) el.value = list[0];
    } else el.value = list[0] ?? "";
  }
}
