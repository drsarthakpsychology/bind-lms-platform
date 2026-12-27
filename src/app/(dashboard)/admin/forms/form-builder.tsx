"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useGoUp } from "@/components/navigation/way-back";
import { ArrowDown, ArrowUp, ChevronDown, Copy, Eye, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { CHOICE_TYPES, decidingAnswers, FIELD_TYPE_LABEL, FIELD_TYPES, LIMITS, blankField, makeKey, type FieldType, type FormField } from "@/lib/forms/fields";
import { KitForm } from "@/components/forms/kit-form";
import { SentScreen } from "@/components/forms/kit";
import { fieldClass, labelClass, primaryButton, quietButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { createForm, updateForm } from "./actions";

type Row = { uid: string; isNew: boolean; field: FormField };

const iconBtn = cn(quietButton, "size-11 shrink-0 bg-card p-0");
const area = cn(fieldClass, "h-auto min-h-24 leading-normal");
const card = "rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card";

export type BuilderProps = {
  formId?: string;
  initial: { title: string; description: string; fields: FormField[]; isActive: boolean };
  /** Every key already used by this form's answers: new questions never reuse one. */
  reservedKeys: string[];
  responses: number;
};

/** Follow a change to one question in every condition that depends on it: its key, or its answers (renamed or taken out). */
function follow(list: Row[], was: FormField, now: FormField | null): Row[] {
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

/**
 * Make or edit a form. Each question keeps the internal key it was saved
 * with, so renaming, moving or changing a question never detaches the
 * answers people already sent. A brand new question takes its key from its
 * wording until it is first saved.
 */
export function FormBuilder({ formId, initial, reservedKeys, responses }: BuilderProps) {
  const router = useRouter();
  const goUp = useGoUp();
  const [title, setTitle] = React.useState(initial.title);
  const [description, setDescription] = React.useState(initial.description);
  const [isActive, setIsActive] = React.useState(initial.isActive);
  const [rows, setRows] = React.useState<Row[]>(() => initial.fields.map((f) => ({ uid: f.key, isNew: false, field: f })));
  const [expandedUid, setExpandedUid] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<"edit" | "preview">("edit");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const takenExcept = (uid: string | null, list: Row[]) => [...reservedKeys, ...list.filter((r) => r.uid !== uid).map((r) => r.field.key)];

  function patch(uid: string, change: Partial<FormField>) {
    setRows((list) => {
      const row = list.find((r) => r.uid === uid);
      if (!row) return list;
      const next: FormField = { ...row.field, ...change };
      if (change.label !== undefined && row.isNew) next.key = makeKey(change.label || next.type, takenExcept(uid, list));
      if (change.type) {
        if (CHOICE_TYPES.includes(change.type)) next.options = row.field.options?.length ? row.field.options : ["Option 1", "Option 2"];
        else delete next.options;
      }
      return follow(
        list.map((r) => (r.uid === uid ? { ...r, field: next } : r)),
        row.field,
        next,
      );
    });
  }

  function add() {
    const uid = crypto.randomUUID();
    setRows((list) => [...list, { uid, isNew: true, field: blankField("text", takenExcept(null, list)) }]);
    setExpandedUid(uid);
  }

  function duplicate(uid: string) {
    const id = crypto.randomUUID();
    setRows((list) => {
      const i = list.findIndex((r) => r.uid === uid);
      if (i < 0) return list;
      const field: FormField = { ...list[i].field, key: makeKey(list[i].field.label || list[i].field.type, takenExcept(null, list)) };
      delete field.section;
      return [...list.slice(0, i + 1), { uid: id, isNew: true, field }, ...list.slice(i + 1)];
    });
    setExpandedUid(id);
  }

  function move(i: number, by: -1 | 1) {
    setRows((list) => {
      const j = i + by;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function remove(uid: string) {
    const before = rows;
    const gone = rows.find((r) => r.uid === uid);
    if (!gone) return;
    setRows(follow(rows.filter((r) => r.uid !== uid), gone.field, null));
    setExpandedUid((cur) => (cur === uid ? null : cur));
    toast.success("Question removed", { action: { label: "Undo", onClick: () => setRows(before) } });
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    setError(null);
    const draft = { title, description, isActive, fields: rows.map((r) => r.field) };
    const res = await (formId ? updateForm(formId, draft) : createForm(draft)).catch(() => ({ error: "Could not save. Check your connection and try again.", id: undefined }));
    setSaving(false);
    if (res.error || !res.id) {
      setError(res.error ?? "Could not save.");
      return;
    }
    toast.success("Form saved");
    // Back at the form that was being edited, or at the new form with the empty page gone from Back.
    goUp(`/admin/forms/${res.id}`);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Builder view" className="grid grid-cols-2 gap-1 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-1 sm:inline-grid sm:w-72">
        {(["edit", "preview"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-[calc(var(--ds-radius)-4px)] px-4 type-small font-bold outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/60", mode === m ? "bg-foreground text-background" : "hover:bg-card")}
          >
            {m === "edit" ? <Pencil className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            {m === "edit" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>

      {mode === "preview" ? (
        <Preview title={title} description={description} rows={rows} />
      ) : (
        <div className="space-y-8">
          <section className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="form-title" className={labelClass}>Title</label>
              <input id="form-title" className={fieldClass} value={title} maxLength={LIMITS.title} onChange={(e) => setTitle(e.target.value)} placeholder="For example: Workshop sign up" />
            </div>
            <div className="space-y-2">
              <label htmlFor="form-desc" className={labelClass}>
                Description <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea id="form-desc" className={area} value={description} maxLength={LIMITS.description} onChange={(e) => setDescription(e.target.value)} placeholder="Shown above the questions" />
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="size-5 accent-[var(--link)]" />
              <span className="type-small font-semibold">Open: taking answers</span>
            </label>
          </section>

          <section className="space-y-3" aria-label="Questions">
            <h2 className="type-h2">Questions</h2>
            {responses > 0 ? (
              <p className="type-small text-muted-foreground">
                {Number.isFinite(responses) ? `${responses} people` : "People"} already answered. Removing or changing a question keeps their old answers.
              </p>
            ) : null}
            {rows.length === 0 ? <p className="type-small text-muted-foreground">No questions yet.</p> : null}
            <ol className="space-y-3">
              {rows.map((r, i) => {
                const f = r.field;
                const expanded = expandedUid === r.uid;
                return (
                  <li key={r.uid} className={card}>
                    {f.section ? <p className="border-b border-[var(--ds-hairline)] px-4 py-2 type-small font-bold text-link [overflow-wrap:anywhere]">Section: {f.section}</p> : null}
                    <div className="flex items-center gap-2 p-3">
                      <button
                        type="button"
                        onClick={() => setExpandedUid(expanded ? null : r.uid)}
                        aria-expanded={expanded}
                        aria-controls={`panel-${r.uid}`}
                        className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md px-1 text-left outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/60"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 type-body font-bold [overflow-wrap:anywhere]">{f.label.trim() || "Untitled question"}</span>
                          <span className="mt-0.5 flex flex-wrap gap-x-2 type-caption text-muted-foreground">
                            <span>{FIELD_TYPE_LABEL[f.type]}</span>
                            <span className={f.required ? "font-semibold text-link" : ""}>{f.required ? "Required" : "Optional"}</span>
                            {f.showIf ? <span>Only sometimes</span> : null}
                          </span>
                        </span>
                        <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none", expanded && "rotate-180")} aria-hidden />
                      </button>
                      <button type="button" className={iconBtn} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move question ${i + 1} up`}>
                        <ArrowUp aria-hidden />
                      </button>
                      <button type="button" className={iconBtn} disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`Move question ${i + 1} down`}>
                        <ArrowDown aria-hidden />
                      </button>
                    </div>
                    {expanded ? (
                      <div id={`panel-${r.uid}`} className="space-y-5 border-t border-[var(--ds-hairline)] p-4">
                        <Editor row={r} earlier={rows.slice(0, i).map((x) => x.field)} patch={(c) => patch(r.uid, c)} />
                        <div className="flex flex-wrap gap-2 border-t border-[var(--ds-hairline)] pt-4">
                          <button type="button" className={quietButton} disabled={rows.length >= LIMITS.fields} onClick={() => duplicate(r.uid)} aria-label={`Copy question ${i + 1}`}>
                            <Copy aria-hidden /> Copy
                          </button>
                          <button type="button" className={cn(quietButton, "text-destructive")} onClick={() => remove(r.uid)} aria-label={`Remove question ${i + 1}`}>
                            <Trash2 aria-hidden /> Remove
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            <button type="button" onClick={add} disabled={rows.length >= LIMITS.fields} className={cn(quietButton, "min-h-14 w-full border-dashed")}>
              <Plus aria-hidden /> Add question
            </button>
          </section>
        </div>
      )}

      {error ? (
        <p role="alert" className="rounded-[var(--ds-radius)] bg-status-alert-bg p-4 type-small font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <button type="button" onClick={() => goUp(formId ? `/admin/forms/${formId}` : "/admin/forms")} className={cn(quietButton, "min-h-[3.25rem]")}>
          Cancel
        </button>
        <button type="button" onClick={save} disabled={saving} className={cn(primaryButton, "flex-1 sm:flex-none")}>
          {saving ? "Saving…" : formId ? "Save changes" : "Create form"}
        </button>
      </div>
    </div>
  );
}

/** One question's settings, all on one page. */
function Editor({ row: r, earlier, patch }: { row: Row; earlier: FormField[]; patch: (c: Partial<FormField>) => void }) {
  const f = r.field;
  const deciders = earlier.filter((e) => e.label.trim() && decidingAnswers(e)?.length);
  const on = f.showIf ? deciders.find((e) => e.key === f.showIf!.key) : undefined;
  return (
    <>
      <div className="space-y-2">
        <label htmlFor={`label-${r.uid}`} className={labelClass}>Question</label>
        <input id={`label-${r.uid}`} className={fieldClass} value={f.label} maxLength={LIMITS.label} onChange={(e) => patch({ label: e.target.value })} placeholder="What do you want to ask?" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor={`type-${r.uid}`} className={labelClass}>Answer type</label>
          <select id={`type-${r.uid}`} className={fieldClass} value={f.type} onChange={(e) => patch({ type: e.target.value as FieldType })}>
            {FIELD_TYPES.map((t) => (
              <option key={t.type} value={t.type}>{t.label}</option>
            ))}
          </select>
        </div>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end">
          <input type="checkbox" checked={f.required} onChange={(e) => patch({ required: e.target.checked })} className="size-5 accent-[var(--link)]" />
          <span className="type-small font-semibold">Must answer</span>
        </label>
      </div>
      {CHOICE_TYPES.includes(f.type) ? <Choices uid={r.uid} options={f.options ?? []} onChange={(options) => patch({ options })} /> : null}
      <div className="space-y-2">
        <label htmlFor={`help-${r.uid}`} className={labelClass}>
          Line under the question <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input id={`help-${r.uid}`} className={fieldClass} value={f.help ?? ""} maxLength={LIMITS.help} onChange={(e) => patch({ help: e.target.value || undefined })} />
      </div>
      {deciders.length || f.showIf ? (
        <div className="space-y-2">
          <label htmlFor={`when-${r.uid}`} className={labelClass}>When to ask it</label>
          <select id={`when-${r.uid}`} className={fieldClass} value={f.showIf?.key ?? ""} onChange={(e) => patch({ showIf: e.target.value ? { key: e.target.value, is: [] } : undefined })}>
            <option value="">Always</option>
            {f.showIf && !on ? <option value={f.showIf.key}>After a question that is now below this one</option> : null}
            {deciders.map((d) => (
              <option key={d.key} value={d.key}>Only after an answer to: {d.label}</option>
            ))}
          </select>
          {on && f.showIf ? (
            <fieldset>
              <legend className="type-small text-muted-foreground">Ask it when the answer is</legend>
              <div className="mt-1 flex flex-wrap gap-x-5">
                {[...new Set((decidingAnswers(on) ?? []).map((a) => a.trim()).filter(Boolean))].map((a) => (
                  <label key={a} className="flex min-h-11 cursor-pointer items-center gap-2.5 type-small font-semibold">
                    <input
                      type="checkbox"
                      className="size-5 accent-[var(--link)]"
                      checked={f.showIf!.is.includes(a)}
                      onChange={(e) => patch({ showIf: { key: on.key, is: e.target.checked ? [...f.showIf!.is, a] : f.showIf!.is.filter((x) => x !== a) } })}
                    />
                    <span className="[overflow-wrap:anywhere]">{a}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
        </div>
      ) : null}
      <div className="space-y-2">
        <label htmlFor={`section-${r.uid}`} className={labelClass}>
          Start a new section here <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input id={`section-${r.uid}`} className={fieldClass} value={f.section ?? ""} maxLength={LIMITS.section} onChange={(e) => patch({ section: e.target.value || undefined })} placeholder="Section title" />
      </div>
    </>
  );
}

/** The choices, one box each. A list pasted into a box becomes one choice per line. */
function Choices({ uid, options, onChange }: { uid: string; options: string[]; onChange: (o: string[]) => void }) {
  const ref = React.useRef<HTMLUListElement>(null);
  const focus = (i: number) => requestAnimationFrame(() => ref.current?.querySelectorAll("input")[i]?.focus());
  function add(at: number) {
    if (options.length >= LIMITS.options) return;
    onChange([...options.slice(0, at), "", ...options.slice(at)]);
    focus(at);
  }
  return (
    <fieldset>
      <legend className={labelClass}>Choices</legend>
      <ul ref={ref} className="mt-2 space-y-2">
        {options.map((o, i) => (
          <li key={`${uid}-${i}`} className="flex items-center gap-2">
            <input
              aria-label={`Choice ${i + 1}`}
              className={fieldClass}
              value={o}
              maxLength={LIMITS.option}
              onChange={(e) => onChange(options.map((x, j) => (j === i ? e.target.value : x)))}
              onPaste={(e) => {
                const lines = e.clipboardData.getData("text").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
                if (lines.length < 2) return;
                e.preventDefault();
                onChange([...options.slice(0, i), ...(o.trim() ? [o] : []), ...lines, ...options.slice(i + 1)].slice(0, LIMITS.options));
              }}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                add(i + 1);
              }}
            />
            <button type="button" className={iconBtn} disabled={options.length <= 2} onClick={() => onChange(options.filter((_, j) => j !== i))} aria-label={`Remove choice ${i + 1}`}>
              <X aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={cn(quietButton, "mt-2")} disabled={options.length >= LIMITS.options} onClick={() => add(options.length)}>
        <Plus aria-hidden /> Add a choice
      </button>
    </fieldset>
  );
}

/** The form as people will see it. It can be filled in, and nothing is sent. */
function Preview({ title, description, rows }: { title: string; description: string; rows: Row[] }) {
  const [done, setDone] = React.useState(false);
  const fields = React.useMemo(
    () => rows.map((r) => r.field).filter((f) => f.label.trim()).map((f) => (f.options ? { ...f, options: [...new Set(f.options.map((o) => o.trim()).filter(Boolean))] } : f)),
    [rows],
  );
  return (
    <div className={cn(card, "mx-auto max-w-xl p-5 sm:p-8")}>
      <h2 className="text-3xl leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]">{title || "Untitled form"}</h2>
      {description ? <p className="mt-3 whitespace-pre-wrap text-muted-foreground">{description}</p> : null}
      <div className="mt-8">
        {!fields.length ? (
          <p className="text-muted-foreground">Add a question to see it here.</p>
        ) : done ? (
          <SentScreen title="Thank you. Your answer is saved.">
            <button type="button" className={cn(quietButton, "mt-3")} onClick={() => setDone(false)}>Try it again</button>
          </SentScreen>
        ) : (
          <KitForm
            fields={fields}
            onSend={async () => {
              setDone(true);
              return { ok: true };
            }}
          />
        )}
      </div>
      <p className="mt-6 type-caption text-muted-foreground">Preview. Nothing is sent.</p>
    </div>
  );
}
