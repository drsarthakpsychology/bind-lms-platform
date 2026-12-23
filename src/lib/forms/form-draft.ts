import { keepable, type AnswerValue, type FormField } from "./fields";

/** How long unsent answers stay in the browser. Short: the next person may use the same computer. */
export const FORM_DRAFT_MS = 24 * 60 * 60 * 1000;

type Values = Record<string, AnswerValue | undefined>;

/** The answers that may stay in the browser (empty and private ones left out). */
export function draftOf(fields: readonly FormField[], values: Readonly<Values>): Record<string, AnswerValue> {
  const out: Record<string, AnswerValue> = {};
  for (const f of fields.filter(keepable)) {
    const v = values[f.key];
    if (v !== undefined && v.length) out[f.key] = v;
  }
  return out;
}

/** Kept answers read back safely: only questions still asked, only choices that still exist. */
export function fromDraft(fields: readonly FormField[], kept: Readonly<Record<string, unknown>> | null): Record<string, AnswerValue> {
  const out: Record<string, AnswerValue> = {};
  if (!kept) return out;
  for (const f of fields.filter(keepable)) {
    if (!Object.hasOwn(kept, f.key)) continue;
    const raw = kept[f.key];
    let list = (Array.isArray(raw) ? raw : [raw]).filter((v): v is string => typeof v === "string" && v !== "");
    if (f.options) list = list.filter((v) => f.options!.includes(v));
    if (!list.length) continue;
    out[f.key] = f.type === "multiple_choice" ? list : list[0];
  }
  return out;
}
