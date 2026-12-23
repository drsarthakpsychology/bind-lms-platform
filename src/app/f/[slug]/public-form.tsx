"use client";

import * as React from "react";
import { formSections, type FormField } from "@/lib/forms/fields";
import { fillForm, FORM_DRAFT_MS, formAnswers, keepable } from "@/lib/forms/form-draft";
import { clearDraft, useFirstDraft, writeDraft } from "@/lib/drafts/store";
import { FormFields } from "@/components/forms/form-fields";
import { Rule } from "@/components/landing/landing-primitives";
import { submitLinkForm } from "./actions";

/**
 * The public form: native validation first, then the server checks again.
 * With sections, one section shows at a time (the others stay in the page, so
 * nothing typed is lost). Answers are kept in this browser for a day, or
 * until they are sent; phone and ID numbers never are.
 */
export function PublicForm({ slug, fields }: { slug: string; fields: FormField[] }) {
  const [state, setState] = React.useState<"idle" | "sending" | "done" | "closed">("idle");
  const [error, setError] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [page, setPage] = React.useState(0);
  const formRef = React.useRef<HTMLFormElement>(null);
  const topRef = React.useRef<HTMLDivElement>(null);
  const pages = React.useMemo(() => formSections(fields), [fields]);
  const last = page >= pages.length - 1;
  const draftKey = `form:${slug}`;

  // Answers from a page that was closed before sending. They may be someone else's, so the page says so.
  const kept = useFirstDraft<Record<string, unknown>>(draftKey);
  const [cleared, setCleared] = React.useState(false);
  const back = Boolean(kept && !cleared && fields.some((f) => keepable(f) && kept[f.key] !== undefined));
  React.useEffect(() => {
    if (kept && formRef.current) fillForm(formRef.current, fields, kept);
  }, [kept, fields]);

  function clearKept() {
    clearDraft(draftKey);
    formRef.current?.reset();
    setCleared(true);
    setErrors({});
    setError(null);
    setPage(0);
  }

  function go(to: number) {
    setPage(to);
    setError(null);
    requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ block: "start" });
      topRef.current?.focus({ preventScroll: true });
    });
  }

  /** True when this page's answers are fine; else the browser points at the first one that is not. */
  function pageOk(form: HTMLFormElement): boolean {
    const names = new Set(pages[page].fields.map((f) => f.key));
    const bad = Array.from(form.elements).find((el) => "name" in el && names.has(String(el.name)) && "checkValidity" in el && !(el as HTMLInputElement).checkValidity());
    if (bad) {
      (bad as HTMLInputElement).reportValidity();
      return false;
    }
    // Pick many + must answer: the browser can't require "at least one" box, so check here.
    const missing = pages[page].fields.filter((f) => f.type === "multiple_choice" && f.required && new FormData(form).getAll(f.key).length === 0);
    setErrors(Object.fromEntries(missing.map((f) => [f.key, "Pick at least one."])));
    setError(missing.length ? "Please check the answers marked below." : null);
    return missing.length === 0;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    if (!pageOk(form)) return;
    // Enter on an earlier page goes on, it never sends half a form.
    if (!last) return go(page + 1);
    setState("sending");
    setError(null);
    setErrors({});
    try {
      const res = await submitLinkForm(slug, new FormData(form));
      if (res.ok) {
        clearDraft(draftKey);
        return setState("done");
      }
      if (res.closed) return setState("closed");
      setState("idle");
      setError(res.error);
      setErrors(res.errors ?? {});
      const at = pages.findIndex((p) => p.fields.some((f) => res.errors?.[f.key]));
      if (at >= 0 && at !== page) setPage(at);
    } catch {
      setState("idle");
      setError("Could not send. Check your connection and try again.");
    }
  }

  if (state === "done" || state === "closed") {
    return (
      <div role="status" className="py-4 text-center">
        <p className="text-xl font-bold">{state === "done" ? "Thank you. Your answer is saved." : "This form is closed."}</p>
        <Rule className="mx-auto mt-5 max-w-[10rem]" />
        <p className="mt-5 text-small text-muted-foreground">{state === "done" ? "You can close this page now." : "It is not taking answers any more."}</p>
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} onChange={(e) => writeDraft(draftKey, formAnswers(e.currentTarget, fields), FORM_DRAFT_MS)} className="space-y-6">
      {back ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-foreground bg-accent p-3 text-sm">
          <p className="font-semibold">Your answers from before are back.</p>
          <button type="button" onClick={clearKept} className="inline-flex min-h-11 items-center rounded-md border-2 border-foreground bg-card px-4 font-bold hover:bg-accent">
            Clear
          </button>
        </div>
      ) : null}
      {pages.length > 1 ? (
        <div ref={topRef} tabIndex={-1} className="scroll-mt-6 outline-none">
          <p className="text-small font-semibold text-muted-foreground">
            Part {page + 1} of {pages.length}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
            <div className="h-full origin-left rounded-full bg-primary transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${(page + 1) / pages.length})` }} />
          </div>
        </div>
      ) : null}
      {pages.map((p, i) => (
        <div key={p.fields[0]?.key ?? i} hidden={i !== page}>
          {p.title ? <h2 className="mb-4 text-h3 break-words">{p.title}</h2> : null}
          <FormFields fields={p.fields} errors={errors} />
        </div>
      ))}
      {/* Honeypot: hidden from people, bots fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0">
        <label>
          Leave this empty
          <input type="text" name="_hp" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error ? (
        <p role="alert" className="rounded-md border-2 border-destructive bg-status-alert-bg p-3 text-sm font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
      <div className="flex gap-3">
        {page > 0 ? (
          <button type="button" onClick={() => go(page - 1)} className="inline-flex min-h-12 items-center rounded-md border-2 border-foreground bg-card px-6 text-base font-bold hover:bg-accent">
            Back
          </button>
        ) : null}
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-md border-2 border-foreground bg-primary px-6 text-base font-bold text-primary-foreground hard-shadow-xs hover:-translate-y-0.5 hover:hard-shadow-sm active:translate-y-0 active:shadow-none disabled:opacity-60"
        >
          {state === "sending" ? "Sending…" : last ? "Send" : "Next"}
        </button>
      </div>
    </form>
  );
}
