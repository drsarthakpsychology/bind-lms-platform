"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { answerText, checkAnswers, formPages, stillOpen, visibleFields, type AnswerValue, type Answers, type FormField, type HowBase } from "@/lib/forms/fields";
import { draftOf, FORM_DRAFT_MS, fromDraft } from "@/lib/forms/form-draft";
import { clearDraft, useFirstDraft, writeDraft } from "@/lib/drafts/store";
import { primaryButton, quietButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { FormFields, type How, type Hows, type Values } from "./form-fields";
import { ReviewRow, TickField } from "./kit";

export type { How, Hows, Values };

export type SendResult = { ok: true } | { ok: false; error: string; errors?: Record<string, string> };

/** Milliseconds since `t` (read when a choice is tapped, never while drawing). */
const since = (t: number) => Date.now() - t;

/** An answer as people say it: "5 January 2027", "9:30 am". */
export function sayAnswer(f: Pick<FormField, "type">, v: AnswerValue | undefined, how: HowBase = {}, all: Readonly<Values> = {}): string {
  if (how.say) return v?.length ? how.say(v, all) : "";
  if (how.names) return (Array.isArray(v) ? v : v ? [v] : []).map((x) => how.names![x] ?? x).join(", ");
  const t = answerText(v);
  if (f.type === "checkbox") return t ? "Yes" : "No";
  if (f.type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(t)) return new Date(`${t}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  if (f.type === "time" && /^\d\d:\d\d$/.test(t)) return new Date(`2000-01-01T${t}:00Z`).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });
  return t;
}

/** How long a tapped answer stays in view before the next question comes. */
const NEXT_MS = 240;

/**
 * A whole form from its question definitions: one question, or one small group
 * of quick ones, at a time. Enter goes on; a tap on a single answer goes on by
 * itself. Errors show as soon as a box is left, questions appear only when they
 * apply, everything can be checked before sending, and it is sent once however
 * often the button is pressed.
 *
 * With `draftKey`, unsent answers stay in this browser for a day (phone and ID
 * numbers never). The caller shows its own SentScreen when `onSend` says ok.
 *
 * Our own forms add to a question with `how` (see How): words for answers that
 * are ids, one more rule, or a part they draw themselves, such as a calendar.
 */
export function KitForm({
  fields,
  onSend,
  initial,
  draftKey = null,
  sendLabel = "Send",
  sendingLabel = "Sending…",
  how = {},
  startAt = 0,
  apart = false,
  beforeSend,
  review = true,
  confirm,
  onClose,
  children,
}: {
  fields: readonly FormField[];
  onSend: (answers: Answers, form: HTMLFormElement) => Promise<SendResult>;
  initial?: Readonly<Values>;
  draftKey?: string | null;
  sendLabel?: string;
  /** Shown on the button while it is sent ("Sending 40%"). */
  sendingLabel?: string;
  how?: Hows;
  /** Open on this screen: an earlier answer is already given (a link that says what is needed). */
  startAt?: number;
  /** False: no check screen. The lines and the promise stand under the last questions and it is sent from there. */
  review?: boolean;
  /** Every question on its own screen, also in a short form. */
  apart?: boolean;
  /** More lines on the check screen. */
  beforeSend?: (values: Readonly<Values>) => React.ReactNode;
  /** A promise to tick on the check screen before it can be sent. */
  confirm?: string;
  /** Back on the first question. */
  onClose?: () => void;
  /** Extra inputs inside the form (a bot trap). */
  children?: React.ReactNode;
}) {
  const uid = React.useId();
  const kept = useFirstDraft<Record<string, unknown>>(draftKey);
  const [cleared, setCleared] = React.useState(false);
  const old = React.useMemo(() => (cleared ? {} : fromDraft(fields.filter((f) => how[f.key]?.keep !== false), kept)), [cleared, fields, kept, how]);
  const [typed, setTyped] = React.useState<Values>({});
  // Opened past the first question by a link: what the link says wins over an older draft.
  const values: Values = { ...initial, ...old, ...(startAt ? initial : null), ...typed };

  const [at, setAt] = React.useState(startAt);
  const [agreed, setAgreed] = React.useState(false);
  const [toCheck, setToCheck] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [problem, setProblem] = React.useState<string | null>(null);
  const [sending, setSending] = React.useState(false);
  const busy = React.useRef(false);
  const tapped = React.useRef(0);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const formRef = React.useRef<HTMLFormElement>(null);
  const topRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const every = React.useMemo(() => formPages(fields, apart), [fields, apart]);
  const lay = (vals: Values) => {
    const asked = new Set(visibleFields(fields, vals).map((f) => f.key));
    const pages = every.map((p) => ({ ...p, fields: p.fields.filter((f) => asked.has(f.key)) })).filter((p) => p.fields.length);
    // One short page is sent straight away: a check screen would only add a tap.
    // Until the first answer says what else is asked, the number of steps is not known.
    const open = stillOpen(fields, vals);
    return { pages, open, steps: !review ? Math.max(1, pages.length + (open ? 1 : 0)) : pages.length > 1 || open ? pages.length + 1 : 1 };
  };
  const { pages, open, steps } = lay(values);
  const step = Math.min(at, steps - 1);
  const page = pages.at(step);
  const checking = step >= pages.length;

  function check(vals: Values): { answers: Answers | null; bad: Record<string, string> } {
    return checkAnswers(fields, vals, how);
  }

  function change(key: string, v: AnswerValue) {
    clearTimeout(timer.current);
    const gone = Object.fromEntries((how[key]?.clears ?? []).map((k) => [k, ""]));
    const now = { ...values, ...gone, [key]: v };
    setTyped({ ...typed, ...gone, [key]: v });
    setAgreed(false);
    if (errors[key]) setErrors(Object.fromEntries(Object.entries(errors).filter(([k]) => k !== key)));
    setProblem(null);
    if (draftKey) writeDraft(draftKey, draftOf(fields.filter((f) => how[f.key]?.keep !== false), now), FORM_DRAFT_MS);
    // Picked with a finger or a mouse, and nothing else to do here: go on. Arrow keys only move the choice.
    const one = page?.fields.length === 1 ? page.fields[0].type : null;
    // A tap never sends: when this answer turns out to be the only question, Send waits for its own press.
    if (step < lay(now).steps - 1 && (one === "single_choice" || one === "yes_no") && since(tapped.current) < 600) timer.current = setTimeout(() => formRef.current?.requestSubmit(), NEXT_MS);
  }

  /** A box just left: say what is wrong with what was written, but never nag about an empty one. */
  function blur(key: string) {
    if (!values[key]?.length) return;
    const e = check(values).bad[key];
    if (e) setErrors((cur) => ({ ...cur, [key]: e }));
  }

  function goTo(i: number) {
    clearTimeout(timer.current);
    setAt(i);
    requestAnimationFrame(() => {
      topRef.current?.scrollIntoView?.({ block: "nearest" });
      // With a mouse and keyboard, start in the box. On a phone the keyboard waits for a tap.
      const box = window.matchMedia?.("(pointer: fine)").matches ? formRef.current?.querySelector<HTMLElement>("[data-q] input, [data-q] textarea") : null;
      (box ?? topRef.current)?.focus({ preventScroll: true });
    });
  }

  function show(bad: Record<string, string>, text: string | null) {
    setErrors(bad);
    setProblem(text);
    const i = pages.findIndex((p) => p.fields.some((f) => bad[f.key]));
    if (i < 0) return;
    setAt(i);
    const first = pages[i].fields.find((f) => bad[f.key])!.key;
    requestAnimationFrame(() => {
      const box = Array.from(formRef.current?.querySelectorAll<HTMLElement>("[data-q]") ?? []).find((el) => el.dataset.q === first);
      box?.scrollIntoView?.({ block: "center" });
      box?.querySelector<HTMLElement>("input, textarea, select:not([aria-label])")?.focus({ preventScroll: true });
    });
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    clearTimeout(timer.current);
    const form = e.currentTarget;
    if (busy.current) return;
    const { answers, bad } = check(values);
    if (!checking && page) {
      const here = Object.fromEntries(page.fields.filter((f) => bad[f.key]).map((f) => [f.key, bad[f.key]]));
      if (Object.keys(here).length) return show(here, null);
      if (step < steps - 1) {
        // After a change from the check screen, go back to it, unless the change asks something new.
        const missing = pages.findIndex((p) => p.fields.some((f) => bad[f.key]));
        const to = toCheck ? (missing >= 0 ? missing : steps - 1) : step + 1;
        if (to === steps - 1) setToCheck(false);
        return goTo(to);
      }
    }
    if (!answers) return show(bad, "Please check the answers marked below.");
    if (confirm && !agreed) return setProblem("Tick the box first.");
    busy.current = true;
    setSending(true);
    setProblem(null);
    try {
      const r = await onSend(answers, form);
      if (r.ok) {
        if (draftKey) clearDraft(draftKey);
        return;
      }
      if (r.errors && Object.keys(r.errors).length) show(r.errors, r.error);
      else setProblem(r.error);
    } catch {
      setProblem("Could not send. Check your connection and try again. Your answers are still here.");
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  function clearAll() {
    if (draftKey) clearDraft(draftKey);
    setCleared(true);
    setTyped({});
    setErrors({});
    setProblem(null);
    setAt(0);
  }

  const word = step === steps - 1 ? sendLabel : toCheck || step === pages.length - 1 ? "Check answers" : "Next";
  /** The last lines and the promise to tick, right above Send. */
  const promise = (
    <>
      {beforeSend ? <div className="mt-4">{beforeSend(values)}</div> : null}
      {confirm ? (
        <div className="mt-5">
          <TickField
            id={`${uid}-confirm`}
            label={confirm}
            required
            value={agreed}
            onChange={(on) => {
              setAgreed(on);
              setProblem(null);
            }}
          />
        </div>
      ) : null}
    </>
  );

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      onPointerUp={() => {
        tapped.current = Date.now();
      }}
    >
      {steps > 1 ? (
        <div ref={topRef} tabIndex={-1} className="mb-8 scroll-mt-6 outline-hidden">
          <p className="type-small font-semibold text-muted-foreground type-num">
            {open ? `Step ${step + 1}` : `Step ${step + 1} of ${steps}`}
          </p>
          <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/10">
            <div className="h-full origin-left rounded-full bg-link transition-transform duration-300 ease-[var(--ds-ease)] motion-reduce:transition-none" style={{ transform: `scaleX(${(step + 1) / (open ? every.length + 1 : steps)})` }} />
          </div>
        </div>
      ) : null}

      {Object.keys(old).length ? (
        <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] py-2 pr-2 pl-4">
          <p className="type-small font-semibold">Your answers from before are back.</p>
          <button type="button" onClick={clearAll} className={quietButton}>
            Clear
          </button>
        </div>
      ) : null}

      <div key={checking ? "check" : page?.fields[0].key} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-300">
        {!checking && page ? (
          <>
            {page.title ? <h2 className="mb-3 type-small font-bold text-link [overflow-wrap:anywhere]">{page.title}</h2> : null}
            <FormFields fields={page.fields} values={values} onChange={change} onBlur={blur} errors={errors} idPrefix={uid} how={how} />
            {!review && step === steps - 1 ? promise : null}
          </>
        ) : (
          <>
            {pages.length ? <h2 className="mb-4 text-2xl font-bold tracking-tight">Check your answers</h2> : null}
            <dl className={cn(pages.length > 0 && "border-b border-[var(--ds-hairline)]")}>
              {pages.flatMap((p, i) =>
                p.fields.map((f) => (
                  <ReviewRow
                    key={f.key}
                    label={f.label}
                    answer={sayAnswer(f, values[f.key], how[f.key], values)}
                    onChange={() => {
                      setToCheck(true);
                      goTo(i);
                    }}
                  />
                )),
              )}
            </dl>
            {promise}
          </>
        )}
      </div>

      {children}

      {problem ? (
        <p role="alert" className="mt-6 rounded-[var(--ds-radius)] bg-status-alert-bg p-4 type-small font-semibold text-status-alert-fg">
          {problem}
        </p>
      ) : null}

      <div className="mt-8 flex gap-3">
        {step > 0 || onClose ? (
          <button
            type="button"
            disabled={sending}
            onClick={() => {
              if (step === 0) return onClose?.();
              setToCheck(false);
              goTo(step - 1);
            }}
            className={cn(quietButton, "min-h-14 bg-card")}
          >
            <ArrowLeft aria-hidden /> Back
          </button>
        ) : null}
        <button type="submit" aria-disabled={sending} className={cn(primaryButton, "min-h-14 flex-1 text-lg", sending && "opacity-60")}>
          {sending ? sendingLabel : word}
          {step < steps - 1 ? <ArrowRight aria-hidden /> : null}
        </button>
      </div>
    </form>
  );
}
