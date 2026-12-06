"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { Moment, SuccessMark } from "@/components/ds";
import { fieldClass, labelClass, primaryButton, quietButton, StatusWord } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import type { Client, InterpretPublic, InterpretResult, ReportResult } from "@/lib/testing/types";

/**
 * Step 4 of the Testing Lab: pick the reading you can defend (and see why
 * the others over-read), then write the report paragraph. The rubric is
 * rule-based and runs on the server; the model paragraph comes back with
 * the result, never before.
 */

const MIN_WORDS = 50;
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

function Interpret({ sheet, check, onDone }: { sheet: InterpretPublic; check: (choice: string) => Promise<InterpretResult | null>; onDone: () => void }) {
  const [pick, setPick] = React.useState<string>("");
  const [result, setResult] = React.useState<InterpretResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const id = React.useId();
  const byId = new Map((result?.rows ?? []).map((r) => [r.id, r]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pick || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await check(pick);
      if (!r) setError("That didn't go through. Try again.");
      else {
        setResult(r);
        onDone();
      }
    } catch {
      setError("That didn't go through. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="type-h3 [overflow-wrap:anywhere]">{sheet.prompt}</legend>
        <div className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {sheet.options.map((o) => {
            const r = byId.get(o.id);
            return (
              <div key={o.id} className="flex min-w-0 flex-col gap-1 py-2">
                <label
                  className={cn(
                    "ds-press flex min-h-11 min-w-0 cursor-pointer items-start gap-3 rounded-lg px-2 py-2 type-body transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    pick === o.id && "bg-[var(--ds-tint)]",
                    result && "cursor-default",
                  )}
                >
                  <input type="radio" name={id} value={o.id} checked={pick === o.id} disabled={Boolean(result) || busy} onChange={() => setPick(o.id)} className="mt-1.5 size-4 shrink-0 accent-[var(--foreground)]" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{o.text}</span>
                </label>
                {r ? (
                  <Moment kind="reveal" className="flex min-w-0 flex-col gap-1 pl-9" as="div">
                    <StatusWord tone={r.ok ? "good" : pick === o.id ? "alert" : "quiet"} icon={r.ok ? <Check aria-hidden /> : <X aria-hidden />}>
                      {r.ok ? "Defensible" : "Over or under reads"}
                    </StatusWord>
                    <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{r.why}</p>
                  </Moment>
                ) : null}
              </div>
            );
          })}
        </div>
      </fieldset>
      {error ? (
        <p role="alert" className="type-small font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
      {result ? (
        <p role="status" className="type-body font-semibold">
          {result.ok ? "That reading holds up." : "Not that one. Read why, then write the report."}
        </p>
      ) : null}
      {result?.practice ? (
        <p className="type-small text-muted-foreground">Practice try. Your first result is the one kept.</p>
      ) : null}
      {result ? null : (
        <button type="submit" className={primaryButton} disabled={!pick || busy}>
          {busy ? "Checking" : "Check my reading"}
        </button>
      )}
    </form>
  );
}

function Report({ client, check, draftKey }: { client: Client; check: (text: string) => Promise<ReportResult | null>; draftKey: string }) {
  // An unsent draft survives a reload on this device. This step only ever
  // renders in the browser (it opens after a server check), so reading
  // storage here never meets a server render.
  const [text, setText] = React.useState(() => {
    try {
      return typeof window === "undefined" ? "" : (window.localStorage.getItem(draftKey) ?? "");
    } catch {
      return "";
    }
  });
  const [result, setResult] = React.useState<ReportResult | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const id = React.useId();
  const n = words(text);

  const save = (v: string) => {
    setText(v);
    try {
      window.localStorage.setItem(draftKey, v);
    } catch {
      /* storage blocked */
    }
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !text.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const r = await check(text);
      if (!r) setError("That didn't go through. Try again.");
      else setResult(r);
    } catch {
      setError("That didn't go through. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <label htmlFor={`${id}-t`} className="type-h3">
          Write the report paragraph
        </label>
        <p id={`${id}-h`} className="type-small text-muted-foreground [overflow-wrap:anywhere]">
          For: {client.referral}
        </p>
        <textarea
          id={`${id}-t`}
          aria-describedby={`${id}-h ${id}-c`}
          className={cn(fieldClass, "min-h-56 resize-y leading-relaxed")}
          value={text}
          maxLength={4000}
          disabled={busy}
          onChange={(e) => {
            save(e.target.value);
            if (result) setResult(null);
          }}
        />
        <p id={`${id}-c`} className="type-small text-muted-foreground type-num">
          {n} {n === 1 ? "word" : "words"}
          {n < MIN_WORDS ? `, aim for 80 to 180` : ""}
        </p>
      </div>
      {error ? (
        <p role="alert" className="type-small font-semibold text-status-alert-fg">
          {error}
        </p>
      ) : null}
      <button type="submit" className={primaryButton} disabled={busy || !text.trim()}>
        {busy ? "Checking" : result ? "Check again" : "Check my paragraph"}
      </button>
      {result ? (
        <Moment kind="reveal" className="flex min-w-0 flex-col gap-4" as="div" k={result.met}>
          <div className="flex min-w-0 items-center gap-3">
            {result.passed ? <SuccessMark size={36} /> : null}
            <span className="flex min-w-0 flex-col">
              <span role="status" className="type-body font-semibold">
                {result.met} of {result.of} checks met.{result.passed ? " A sound paragraph." : ""}
              </span>
              {result.practice ? <span className="type-small text-muted-foreground">Practice try. Your first result is the one kept.</span> : null}
            </span>
          </div>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {result.lines.map((l) => (
              <li key={l.id} className="flex min-w-0 flex-col gap-1 py-3">
                <StatusWord tone={l.ok ? "good" : "alert"} icon={l.ok ? <Check aria-hidden /> : <X aria-hidden />}>
                  {l.label}
                </StatusWord>
                {!l.ok ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{l.tip}</p> : null}
              </li>
            ))}
          </ul>
          {result.flags.map((f) => (
            <p key={f} className="type-small font-semibold text-status-alert-fg">
              {f}
            </p>
          ))}
          <div className="flex min-w-0 flex-col gap-2">
            <p className={labelClass}>A model paragraph</p>
            <blockquote className="border-l-2 border-foreground pl-4 type-reading [overflow-wrap:anywhere]">{result.model}</blockquote>
          </div>
          <button
            type="button"
            className={cn(quietButton, "self-start")}
            onClick={() => {
              save("");
              setResult(null);
            }}
          >
            Start the paragraph again
          </button>
        </Moment>
      ) : null}
    </form>
  );
}

export function ReportWriter({
  client,
  sheet,
  checkReading,
  checkReport,
  draftKey,
  interpreted,
}: {
  client: Client;
  sheet: InterpretPublic;
  checkReading: (choice: string) => Promise<InterpretResult | null>;
  checkReport: (text: string) => Promise<ReportResult | null>;
  draftKey: string;
  /** The reading was already checked on an earlier visit. */
  interpreted: boolean;
}) {
  const [read, setRead] = React.useState(interpreted);
  return (
    <div className="flex min-w-0 flex-col gap-8">
      <Interpret sheet={sheet} check={checkReading} onDone={() => setRead(true)} />
      {read ? <Report client={client} check={checkReport} draftKey={draftKey} /> : null}
    </div>
  );
}
