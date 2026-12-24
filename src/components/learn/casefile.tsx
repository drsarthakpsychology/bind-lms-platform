"use client";

import { AskHere } from "@/components/doubts/ask-here";
import * as React from "react";
import { ArrowDown, Check, FileText, FolderOpen, LoaderCircle, X } from "lucide-react";
import type { LearnState } from "@/lib/learn/engine";
import { creditServerPlay } from "@/lib/learn/credit-play";
import { historyFor, noteAnswer, useHistoryPrefetch } from "@/lib/history/client";
import { initLearnStore } from "@/lib/learn/store";
import { CF_MAX_CLAIMS, CF_MAX_HYPOTHESES, CF_MAX_SCORE, DOC_KIND_LABEL, type CaseDoc, type CaseFileResult, type CaseFileView, type ClaimView } from "@/lib/learn/casefiles/types";
import { closeCaseFile, dealCaseFile, openCaseDoc, submitCaseFile, type CaseFileDeal } from "@/app/(dashboard)/practice/detective/casefile-actions";
import { CaseMarkTag, RecycleNote } from "@/components/cases/case-mark";
import type { CaseMark } from "@/lib/cases/fresh";
import { useReaction } from "@/components/reactions/use-reaction";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import s from "./learn.module.css";
import { motionCss } from "@/lib/games-sims/ui/kit";
import { FOCUS_BLOCK, useFocusOnStep } from "@/components/play/feedback";

const FAIL = "Connection lost. Try again.";
const f0 = (f: { id: string } | null) => f?.id ?? "";

type Stage = "investigate" | "name" | "debrief";

function Box({ children, className, label }: { children: React.ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={cn("rounded-2xl border-2 border-foreground bg-card p-4", className)}>
      {children}
    </section>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-eyebrow text-link">{children}</p>;
}

/** A document as paper: who wrote it, then its lines. */
function DocSheet({ doc }: { doc: CaseDoc }) {
  return (
    <article className={cn("rounded-2xl border-2 border-foreground bg-background p-4", s.rise)}>
      <p className="text-eyebrow text-link">{DOC_KIND_LABEL[doc.kind] ?? "File"}</p>
      <h3 className="font-bold leading-snug">{doc.title}</h3>
      <p className="text-sm text-muted-foreground">{doc.from}</p>
      <ul className="mt-3 space-y-2">
        {doc.lines.map((l, i) => (
          <li key={i} className="border-l-2 border-foreground/30 pl-3 leading-snug">
            {l}
          </li>
        ))}
      </ul>
    </article>
  );
}

/**
 * Clinic detective, case files: read the referral, open a limited number of
 * documents, keep a working list, then name the diagnosis and the evidence.
 * Everything secret comes from the server one move at a time.
 */
/** This browser's done case files, sent with a deal. */
export const seenCaseFiles = () => [...historyFor("detective").keys()].filter((k) => k.startsWith("cf-")).slice(0, 200);

export function CaseFilePlayer({ serverState, save, onBack, first }: { serverState: LearnState | null; save: (s: LearnState) => Promise<unknown>; onBack: () => void; /** The first deal, made when the student chose case files. */ first: Extract<CaseFileDeal, { ok: true }> }) {
  initLearnStore(serverState, save);
  const reaction = useReaction();
  useHistoryPrefetch("detective");
  const [token, setToken] = React.useState<string | null>(first.token);
  const [file, setFile] = React.useState<CaseFileView | null>(first.file);
  const [mark, setMark] = React.useState<CaseMark | null>(first.mark);
  const [recycled, setRecycled] = React.useState(first.recycled);
  const [docs, setDocs] = React.useState<Record<string, CaseDoc>>({});
  const [order, setOrder] = React.useState<string[]>([]);
  const [shown, setShown] = React.useState<string | null>(null);
  const [hyps, setHyps] = React.useState<string[]>([]);
  const [stage, setStage] = React.useState<Stage>("investigate");
  const [claims, setClaims] = React.useState<ClaimView[]>([]);
  const [picks, setPicks] = React.useState<string[]>([]);
  const [dx, setDx] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<CaseFileResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const inflight = React.useRef(false);
  // A long file: an opened document comes into view (it sits under the whole
  // list), and each new step of the case starts at the top, not where the
  // last button was.
  const sheetRef = useFocusOnStep<HTMLDivElement>(shown);
  const headRef = useFocusOnStep<HTMLElement>(`${f0(file)}:${stage}`);

  async function call<T>(fn: () => Promise<T>): Promise<T | null> {
    if (inflight.current) return null;
    inflight.current = true;
    setBusy(true);
    setError(null);
    try {
      return await fn();
    } catch {
      setError(FAIL);
      return null;
    } finally {
      inflight.current = false;
      setBusy(false);
    }
  }

  async function start() {
    const d = await call(() => dealCaseFile(seenCaseFiles()));
    if (!d) return;
    if (!d.ok) return setError(d.error);
    reaction.reset();
    setToken(d.token);
    setFile(d.file);
    setMark(d.mark);
    setRecycled(d.recycled);
    setDocs({});
    setOrder([]);
    setShown(null);
    setHyps([]);
    setStage("investigate");
    setClaims([]);
    setPicks([]);
    setDx(null);
    setResult(null);
    setXp(null);
  }

  if (!file || !token) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        {error ? (
          <>
            <p role="alert" className="rounded-md border-2 border-foreground bg-status-alert-bg px-3 py-2 text-sm font-semibold text-status-alert-fg">
              {error}
            </p>
            <button type="button" onClick={() => void start()} className="min-h-11 w-full rounded-2xl border-2 border-foreground bg-card font-bold">
              Try again
            </button>
          </>
        ) : (
          <p className="flex items-center gap-2 font-semibold">
            <LoaderCircle className="size-4 animate-spin" aria-hidden /> Opening the case file
          </p>
        )}
      </div>
    );
  }

  const f = file;
  const left = f.moves - order.length;
  const optionLabel = (id: string) => f.options.find((o) => o.id === id)?.label ?? id;

  async function open(id: string) {
    if (docs[id]) return setShown(id);
    if (left <= 0 || stage !== "investigate") return;
    const r = await call(() => openCaseDoc(token!, id));
    if (!r) return;
    if (!r.ok) return setError(r.error);
    haptic("tap");
    setToken(r.token);
    setDocs((d) => ({ ...d, [id]: r.doc }));
    setOrder((o) => (o.includes(id) ? o : [...o, id]));
    setShown(id);
  }

  function toggleHyp(id: string) {
    setHyps((h) => (h.includes(id) ? h.filter((x) => x !== id) : h.length < CF_MAX_HYPOTHESES ? [...h, id] : h));
  }

  async function close() {
    const r = await call(() => closeCaseFile(token!));
    if (!r) return;
    if (!r.ok) return setError(r.error);
    setToken(r.token);
    setClaims(r.claims);
    setStage("name");
    setShown(null);
  }

  function togglePick(id: string) {
    setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < CF_MAX_CLAIMS ? [...p, id] : p));
  }

  async function submit() {
    if (!dx) return;
    const r = await call(() => submitCaseFile(token!, dx, picks, hyps));
    if (!r) return;
    if (!r.ok) return setError(r.error);
    setResult(r);
    setStage("debrief");
    haptic(r.right ? "success" : "warning");
    reaction.onAnswer(r.right, { partial: r.right && r.parts.evidence < 30 });
    const good = r.right && r.parts.evidence >= 20;
    noteAnswer("detective", f.id, good, { server: false });
    // XP is paid on the server, once per case; this only moves today's goal and streak on.
    creditServerPlay(r.xp);
  }

  const head = (
    <header ref={headRef} tabIndex={-1} className={cn("space-y-2 rounded-md", FOCUS_BLOCK)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-bold">
          <FolderOpen className="size-5" aria-hidden /> {f.title}
          {mark && mark !== "new" ? <CaseMarkTag mark={mark} /> : null}
        </span>
        {stage === "investigate" ? (
          <span key={left} className={cn("rounded-full border-2 border-foreground bg-foreground px-3 py-1 font-pix text-sm text-primary", order.length > 0 && motionCss.bump)} aria-live="polite">
            {left} {left === 1 ? "move" : "moves"} left
          </span>
        ) : null}
      </div>
      <p className="text-sm font-semibold">{f.patient}</p>
      <p className="text-sm text-muted-foreground">{f.setting}</p>
    </header>
  );

  const opening = (
    <Box label="The referral">
      <Eyebrow>The referral</Eyebrow>
      <ul className="mt-2 space-y-2">
        {f.opening.map((l, i) => (
          <li key={i} className="leading-snug">
            {l}
          </li>
        ))}
      </ul>
    </Box>
  );

  if (stage === "debrief" && result) {
    const total = CF_MAX_SCORE;
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        {head}
        <div role="status" className={cn("relative rounded-3xl border-2 border-foreground p-4 hard-shadow-md", result.right ? "bg-primary text-primary-foreground" : "bg-foreground text-background", s.rise)}>
          {/* The file is stamped shut. Decoration: the words beside it say the same. */}
          <span aria-hidden className={cn("absolute top-3 right-3 rounded-md border-2 border-current px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-widest", motionCss.stamp)} style={{ animationDelay: "260ms" }}>
            {result.right ? "Closed" : "Reopen"}
          </span>
          <p className="pr-24 text-lg font-bold">{result.right ? "Case solved" : "Not this time"}</p>
          <p className="font-bold">{optionLabel(result.answer)}</p>
          <p className="mt-2 font-pix text-sm">
            {result.score} of {total}
          </p>
          <ul className="mt-2 text-sm">
            <li>Diagnosis: {result.parts.diagnosis}</li>
            <li>Evidence: {result.parts.evidence}</li>
            <li>Key files read: {result.parts.files}</li>
          </ul>
        </div>

        <AskHere place={{ at: "case", page: "Case files", part: f.title, q: { key: `casefile:${f.id}`, text: f.title, right: optionLabel(result.answer) } }} />

        <Box label="The evidence chain">
          <Eyebrow>The evidence chain</Eyebrow>
          <ol className="mt-3 space-y-1">
            {result.chain.map((c, i) => (
              <li key={i}>
                <div className="rounded-xl border-2 border-foreground bg-background p-3">
                  <p className="text-sm font-bold">{c.doc}</p>
                  <p className="leading-snug">{c.finding}</p>
                  <p className="mt-1 text-sm font-semibold text-link">{c.meaning}</p>
                </div>
                {i < result.chain.length - 1 ? <ArrowDown className="mx-auto my-1 size-5" aria-hidden /> : null}
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded-xl border-2 border-foreground bg-foreground p-3 font-bold text-background">{optionLabel(result.answer)}</p>
        </Box>

        <Box label="Your evidence">
          <Eyebrow>Your evidence</Eyebrow>
          <ul className="mt-2 space-y-2">
            {result.claims.map((c) => (
              <li key={c.id} className={cn("rounded-xl border-2 p-3", c.picked ? "border-foreground" : "border-foreground/30")}>
                <p className="flex items-start gap-2 font-semibold">
                  {c.ok ? <Check className="mt-0.5 size-4 shrink-0" aria-label="Supports" /> : <X className="mt-0.5 size-4 shrink-0" aria-label="Does not support" />}
                  <span>
                    {c.text}
                    {c.picked ? <span className="ml-2 rounded-full border border-foreground px-2 text-xs">you chose</span> : null}
                  </span>
                </p>
                <p className="mt-1 text-sm">{c.why}</p>
              </li>
            ))}
          </ul>
        </Box>

        <Box label="The choices">
          <Eyebrow>The choices</Eyebrow>
          <ul className="mt-2 space-y-2">
            {result.options.map((o) => (
              <li key={o.id} className={cn("rounded-xl border-2 p-3", o.id === result.answer ? "border-foreground bg-status-info-bg text-status-info-fg" : "border-foreground/30")}>
                <p className="font-bold">
                  {o.label}
                  {o.id === dx ? <span className="ml-2 rounded-full border border-current px-2 text-xs font-semibold">your answer</span> : null}
                  {result.hypotheses.includes(o.id) ? <span className="ml-2 rounded-full border border-current px-2 text-xs font-semibold">on your list</span> : null}
                </p>
                <p className="mt-1 text-sm">{o.why}</p>
              </li>
            ))}
          </ul>
        </Box>

        <Box label="Risk">
          <Eyebrow>Risk</Eyebrow>
          <p className="mt-2 leading-snug">{result.risk}</p>
        </Box>
        <Box label="Formulation">
          <Eyebrow>Formulation</Eyebrow>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {result.formulation.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </Box>
        <Box label="Your plan as the psychologist">
          <Eyebrow>Your plan as the psychologist</Eyebrow>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {result.plan.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ol>
        </Box>
        <Box label="Common errors">
          <Eyebrow>Common errors</Eyebrow>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {result.errors.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </Box>

        <details className="rounded-2xl border-2 border-dashed border-foreground p-4">
          <summary className="flex min-h-11 cursor-pointer items-center font-bold">Read the whole file</summary>
          <div className="mt-3 space-y-3">
            {result.docs.map((d) => (
              <div key={d.id}>
                {!result.opened.includes(d.id) ? <p className="text-sm font-semibold text-muted-foreground">You did not open this one</p> : null}
                <DocSheet doc={d} />
              </div>
            ))}
          </div>
        </details>

        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" disabled={busy} onClick={() => void start()} className="h-12 rounded-2xl border-2 border-foreground bg-foreground font-bold text-background hard-shadow-sm disabled:opacity-60">
            Next case file
          </button>
          <button type="button" onClick={onBack} className="h-12 rounded-2xl border-2 border-foreground bg-card font-bold">
            Back to case types
          </button>
        </div>
      </div>
    );
  }

  if (stage === "name") {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        {head}
        <Box label="Name the diagnosis">
          <Eyebrow>Your diagnosis</Eyebrow>
          <div role="radiogroup" aria-label="Diagnosis" className="mt-2 grid gap-2">
            {f.options.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={dx === o.id}
                onClick={() => setDx(o.id)}
                className={cn("min-h-12 rounded-2xl border-2 border-foreground px-3 py-2 text-left font-semibold leading-tight", dx === o.id ? "bg-foreground text-background" : "bg-card")}
              >
                {o.label}
              </button>
            ))}
          </div>
        </Box>
        <Box label="The evidence">
          <Eyebrow>
            The evidence that supports it (up to {CF_MAX_CLAIMS})
          </Eyebrow>
          <ul className="mt-2 grid gap-2">
            {claims.map((c) => {
              const on = picks.includes(c.id);
              const read = order.includes(c.doc);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={!on && picks.length >= CF_MAX_CLAIMS}
                    onClick={() => togglePick(c.id)}
                    className={cn("flex min-h-12 w-full items-start gap-3 rounded-2xl border-2 border-foreground px-3 py-2 text-left disabled:opacity-50", on ? "bg-foreground text-background" : "bg-card")}
                  >
                    <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded border-2 border-current")}>{on ? <Check className="size-3.5" aria-hidden /> : null}</span>
                    <span>
                      <span className="block font-semibold leading-snug">{c.text}</span>
                      <span className="text-xs">{read ? (docs[c.doc]?.title ?? "") : "From a file you did not open"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Box>
        {error ? <p role="status" className="text-sm font-semibold">{error}</p> : null}
        <button type="button" disabled={!dx || busy} onClick={() => void submit()} className="h-14 w-full rounded-2xl border-2 border-foreground bg-foreground text-lg font-bold text-background hard-shadow-md disabled:opacity-50">
          {busy ? "Checking" : "Close the case"}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {recycled ? <RecycleNote /> : null}
      {head}
      {opening}

      <Box label="Working list">
        <Eyebrow>Your working list (up to {CF_MAX_HYPOTHESES})</Eyebrow>
        <div className="mt-2 flex flex-wrap gap-2">
          {f.options.map((o) => {
            const on = hyps.includes(o.id);
            return (
              <button key={o.id} type="button" aria-pressed={on} onClick={() => toggleHyp(o.id)} className={cn("min-h-11 rounded-full border-2 border-foreground px-3 py-1 text-left text-sm font-semibold", on ? "bg-primary text-primary-foreground" : "bg-card")}>
                {o.label}
              </button>
            );
          })}
        </div>
      </Box>

      <section aria-label="The file" className="space-y-2">
        <Eyebrow>The file</Eyebrow>
        <ul className="grid gap-2 sm:grid-cols-2">
          {f.docs.map((d) => {
            const isOpen = !!docs[d.id];
            return (
              <li key={d.id}>
                <button
                  type="button"
                  disabled={busy || (!isOpen && left <= 0)}
                  aria-pressed={shown === d.id}
                  onClick={() => void open(d.id)}
                  className={cn(
                    "flex min-h-16 w-full items-start gap-3 rounded-2xl border-2 px-3 py-2 text-left disabled:opacity-50",
                    isOpen ? "border-foreground bg-card" : cn("border-dashed border-foreground", s.stripes),
                    shown === d.id && "hard-shadow-sm",
                  )}
                >
                  <FileText className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold uppercase tracking-wide">{DOC_KIND_LABEL[d.kind] ?? "File"}</span>
                    <span className="block font-semibold leading-snug">{d.title}</span>
                    <span className="block text-xs text-muted-foreground">{isOpen ? "Open" : d.from}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div ref={sheetRef} tabIndex={-1} className={cn("rounded-2xl empty:hidden", FOCUS_BLOCK)}>
        {shown && docs[shown] ? <DocSheet key={shown} doc={docs[shown]} /> : null}
      </div>
      {left <= 0 && stage === "investigate" ? <p className="text-sm font-semibold">No moves left. Opened documents can still be read.</p> : null}
      {order.length === 0 ? <p className="text-sm text-muted-foreground">Open a document from the file first.</p> : null}
      {error ? <p role="status" className="text-sm font-semibold">{error}</p> : null}

      <button type="button" disabled={busy || order.length === 0} onClick={() => void close()} className="h-14 w-full rounded-2xl border-2 border-foreground bg-foreground text-lg font-bold text-background hard-shadow-md disabled:opacity-50">
        {left > 0 ? "I am ready to name it" : "Name the diagnosis"}
      </button>
    </div>
  );
}
