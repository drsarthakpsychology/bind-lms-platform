"use client";

import * as React from "react";
import { useDraft } from "@/lib/hooks/use-draft";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, MessageCircleQuestion, Plus, Send, ShieldAlert, ThumbsUp } from "lucide-react";
import { askDoubt, markSolved, reclassifyMine, replyToDoubt, voteReply } from "./actions";
import type { ConductState } from "@/lib/wall/conduct-rules";
import { useConductGate } from "./conduct-gate";
import { ReportControl } from "./report-control";
import { COMPLAINT_NOTICE, looksLikeComplaint } from "@/lib/doubts/classify";
import type { DoubtListItem, DoubtThread } from "@/lib/doubts/data";
import { DetailsFound } from "@/components/forms/details-found";
import type { PatientDetail } from "@/lib/privacy/patient-details";
import { cn } from "@/lib/utils";
import { formatDateIST } from "@/lib/format";

export const ago = (iso: string) => {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  return formatDateIST(iso, { year: false });
};

/** What the list says when a filter has nothing in it. */
export const EMPTY: Record<"all" | "open" | "mine" | "complaint", string> = {
  all: "No doubts here yet. Be the first to ask: someone in your batch will help.",
  open: "Every doubt has an answer. Nothing is waiting.",
  mine: "You have not asked anything yet.",
  complaint: "You have not sent the VIBHA team a concern.",
};

/** Ask box + list. The student writes a doubt; if it reads like a complaint we say so. */
export function DoubtsBoard({ items, canAskCohort, canAsk = true, conduct, viewerId }: { items: DoubtListItem[]; canAskCohort: string | null; /** Admins reply; they don't ask (owner, 2026-11-06). */ canAsk?: boolean; /** The posting rules before a first doubt. */ conduct?: ConductState | null; /** The signed-in person: what they type is kept on this device under their own name only. */ viewerId: string }) {
  const router = useRouter();
  const gate = useConductGate(conduct);
  const [open, setOpen] = React.useState(false);
  // A doubt being written is kept on this device until it is posted (same keys as the new design).
  const titleDraft = useDraft(`doubt-ask-title:${viewerId}`);
  const bodyDraft = useDraft(`doubt-ask:${viewerId}`);
  const title = titleDraft.value;
  const setTitle = titleDraft.setValue;
  const body = bodyDraft.value;
  const setBody = bodyDraft.setValue;
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  // What seems to name a patient, and how it was being posted.
  const [patient, setPatient] = React.useState<{ found: PatientDetail[]; markAs?: "doubt" | "complaint" } | null>(null);
  const [filter, setFilter] = React.useState<"all" | "open" | "mine" | "complaint">("all");

  const complaintish = looksLikeComplaint(title, body);
  const shown = items.filter((d) => {
    // "Unanswered" means what it says: nobody has replied yet.
    if (filter === "open") return d.status === "open" && d.kind === "doubt" && d.replies === 0;
    if (filter === "mine") return d.mine;
    if (filter === "complaint") return d.kind === "complaint" && d.mine;
    return d.kind === "doubt" || d.mine;
  });

  const post = async (markAs?: "doubt" | "complaint", falseAlarm?: boolean) => {
    setBusy(true);
    setErr(null);
    setPatient(null);
    let res: Awaited<ReturnType<typeof askDoubt>>;
    try {
      res = await askDoubt({ title, body, cohortId: canAskCohort, markAs, falseAlarm });
    } catch {
      res = { error: "Your doubt was not sent. Check your connection and try again." };
    }
    setBusy(false);
    if (res.patient) setPatient({ found: res.patient, markAs });
    else if (res.error) setErr(res.error);
    else {
      titleDraft.clear();
      bodyDraft.clear();
      setOpen(false);
      if (res.id) router.push(`/doubts/${res.id}`);
      else router.refresh();
    }
  };

  // The posting rules first, until agreed. A private concern goes only to the VIBHA team: no rules step.
  const ask = (markAs?: "doubt" | "complaint") => (markAs === "complaint" ? void post(markAs) : gate.check(() => void post(markAs)));

  return (
    <div className="space-y-4">
      {gate.sheet}
      {open ? (
        <div className="space-y-3 rounded-2xl border-2 border-foreground bg-card p-4 hard-shadow-sm">
          <label htmlFor="doubt-title" className="block text-sm font-bold">Your doubt</label>
          <input
            id="doubt-title"
            value={title}
            onChange={(e) => { setPatient(null); setTitle(e.target.value); }}
            placeholder="In one line, e.g. Difference between mood and affect?"
            className="-mt-1 h-11 w-full rounded-xl border-2 border-foreground bg-background px-3 text-base font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
          />
          <label htmlFor="doubt-body" className="block text-sm font-bold">More detail <span className="font-normal text-muted-foreground">(optional)</span></label>
          <textarea
            id="doubt-body"
            value={body}
            onChange={(e) => { setPatient(null); setBody(e.target.value); }}
            rows={3}
            placeholder="Add any detail. What have you tried or where did you get stuck?"
            className="-mt-1 w-full rounded-xl border-2 border-foreground bg-background px-3 py-2 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
          />
          {complaintish && title ? (
            <div className="rounded-xl border-2 border-foreground bg-muted p-3 text-sm">
              <p className="flex items-center gap-1.5 font-semibold">
                <ShieldAlert className="size-4 text-link" aria-hidden /> This looks like a concern, not a study doubt
              </p>
              <p className="mt-1 text-muted-foreground">{COMPLAINT_NOTICE}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => ask("complaint")} disabled={busy} className="min-h-10 rounded-md border-2 border-foreground bg-foreground px-3.5 text-sm font-bold text-background disabled:opacity-50 pointer-coarse:min-h-11">
                  Send privately to VIBHA
                </button>
                <button type="button" onClick={() => ask("doubt")} disabled={busy} className="min-h-10 rounded-md border-2 border-foreground bg-card px-3.5 text-sm font-bold disabled:opacity-50 pointer-coarse:min-h-11">
                  No, it&apos;s a study doubt: post it
                </button>
              </div>
            </div>
          ) : null}
          {patient ? <DetailsFound found={patient.found} busy={busy} onFalseAlarm={() => void post(patient.markAs, true)} /> : null}
          {err ? <p className="text-sm font-semibold text-status-alert-fg">{err}</p> : null}
          <div className="flex gap-2">
            {!complaintish || !title ? (
              <button type="button" onClick={() => ask()} disabled={busy || title.trim().length < 3} className="inline-flex h-10 items-center gap-1.5 rounded-md border-2 border-foreground bg-primary px-4 text-sm font-bold pointer-coarse:h-11 text-primary-foreground disabled:opacity-50">
                {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />} Post doubt
              </button>
            ) : null}
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-md border-2 border-foreground px-4 text-sm font-semibold pointer-coarse:h-11">
              Cancel
            </button>
          </div>
        </div>
      ) : canAsk ? (
        <button type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-md border-2 border-foreground bg-primary px-5 text-sm font-bold text-primary-foreground hard-shadow-sm">
          <Plus className="size-5" aria-hidden /> Ask a doubt
        </button>
      ) : null}

      <nav className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Filter">
        {(
          [
            ["all", "All doubts"],
            ["open", "Unanswered"],
            ["mine", "Mine"],
            ["complaint", "My concerns"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={cn("h-9 shrink-0 rounded-full border-2 border-foreground px-3.5 pointer-coarse:h-11 text-sm font-semibold", filter === k ? "bg-foreground text-background" : "bg-card")}>
            {l}
          </button>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-foreground/30 p-6 text-center text-sm text-muted-foreground">{EMPTY[filter]}</p>
      ) : (
        <ul className="space-y-2">
          {shown.map((d) => (
            <li key={d.id}>
              <Link href={`/doubts/${d.id}`} className="flex items-center gap-3 rounded-2xl border-2 border-foreground bg-card p-4 transition-transform hover:-translate-y-0.5">
                <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-xl border-2 border-foreground", d.status === "solved" ? "bg-status-success-bg text-status-success-fg" : d.kind === "complaint" ? "bg-muted" : "bg-primary text-primary-foreground")}>
                  {d.status === "solved" ? <CheckCircle2 className="size-5" /> : d.kind === "complaint" ? <ShieldAlert className="size-5" /> : <MessageCircleQuestion className="size-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block font-bold break-words">{d.title}</span>
                  <span className="block text-caption text-muted-foreground">
                    {d.kind === "complaint" ? "Private concern · " : ""}
                    {d.author} · {ago(d.createdAt)}
                    {d.status === "solved" ? " · Solved" : ""}
                  </span>
                </span>
                <span className="shrink-0 text-right text-caption text-muted-foreground">
                  {d.replies} {d.replies === 1 ? "reply" : "replies"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** One thread: the question, the answers, and a box to answer. */
export function DoubtThreadView({ thread, cohortId, viewerId }: { thread: DoubtThread; cohortId: string | null; viewerId: string }) {
  const router = useRouter();
  // An answer being written is kept on this device until it is sent.
  const bodyDraft = useDraft(`doubt-reply:${viewerId}:${thread.id}`);
  const body = bodyDraft.value;
  const setBody = bodyDraft.setValue;
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const [acting, startAct] = React.useTransition();
  // The writer of a private concern can answer the VIBHA team back in the same thread.
  const canReply = thread.kind === "doubt" || thread.mine;

  const send = async (falseAlarm?: boolean) => {
    setBusy(true);
    setErr(null);
    setPatient(null);
    try {
      const res = await replyToDoubt(thread.id, body, falseAlarm);
      if (res.patient) setPatient(res.patient);
      else if (res.error) setErr(res.error);
      else {
        bodyDraft.clear();
        router.refresh();
      }
    } catch {
      setErr("Your answer was not sent. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };
  const act = (fn: () => Promise<{ error: string | null }>) => {
    if (acting) return;
    setErr(null);
    startAct(async () => {
      try {
        const res = await fn();
        if (res.error) setErr(res.error);
        else router.refresh();
      } catch {
        setErr("That did not go through. Check your connection and try again.");
      }
    });
  };

  return (
    <div className="space-y-5">
      <article className="rounded-2xl border-2 border-foreground bg-card p-5">
        <div className="flex flex-wrap items-center gap-2">
          {thread.kind === "complaint" ? <span className="rounded-full border-2 border-foreground bg-muted px-2.5 py-0.5 text-xs font-bold">Private concern · only you and VIBHA</span> : null}
          {thread.status === "solved" ? <span className="rounded-full border-2 border-foreground bg-status-success-bg px-2.5 py-0.5 text-xs font-bold text-status-success-fg">{thread.closed ? "Closed" : "Solved"}</span> : null}
        </div>
        <h1 className="mt-2 text-h2 break-words">{thread.title}</h1>
        {thread.body ? <p className="mt-2 whitespace-pre-line break-words text-[1.0625rem] leading-relaxed">{thread.body}</p> : null}
        <p className="mt-2 text-caption text-muted-foreground">Asked by {thread.author} · {ago(thread.createdAt)}</p>
        {!thread.mine ? <ReportControl doubtId={thread.id} /> : null}
        {thread.mine && thread.kind === "doubt" ? (
          <button type="button" disabled={acting} onClick={() => act(() => reclassifyMine(thread.id, "complaint", cohortId))} className="mt-1 inline-flex min-h-11 items-center text-caption font-semibold text-link underline disabled:opacity-60">
            This is actually a concern for VIBHA, not a study doubt
          </button>
        ) : null}
      </article>

      <section aria-label="Answers" className="space-y-3">
        <h2 className="text-h3 font-bold">{thread.replies.length} {thread.replies.length === 1 ? "answer" : "answers"}</h2>
        {thread.replies.map((r) => (
          <article key={r.id} className={cn("rounded-2xl border-2 p-4", r.isSolution ? "border-status-success-fg bg-status-success-bg" : "border-foreground bg-card")}>
            {r.isSolution ? (
              <p className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-status-success-fg">
                <CheckCircle2 className="size-4" aria-hidden /> Marked as the solution
              </p>
            ) : null}
            <p className="whitespace-pre-line break-words text-[1.0625rem] leading-relaxed">{r.body}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-caption">
              <span className="text-muted-foreground">{r.author} · {ago(r.createdAt)}</span>
              <button type="button" aria-pressed={r.youVoted} disabled={acting} onClick={() => act(() => voteReply(thread.id, r.id, !r.youVoted))} className={cn("inline-flex min-h-9 items-center gap-1 rounded-md border-2 border-foreground px-2.5 py-0.5 font-bold disabled:opacity-60 pointer-coarse:min-h-11", r.youVoted ? "bg-primary text-primary-foreground" : "bg-card")}>
                <ThumbsUp className="size-3.5" aria-hidden /> {r.votes} helped
              </button>
              {!r.mine ? <ReportControl doubtId={thread.id} replyId={r.id} /> : null}
              {thread.mine && thread.kind === "doubt" ? (
                <button type="button" disabled={acting} onClick={() => act(() => markSolved(thread.id, r.isSolution ? null : r.id))} className="inline-flex min-h-9 items-center font-bold text-link underline disabled:opacity-60 pointer-coarse:min-h-11">
                  {r.isSolution ? "Unmark" : "Mark as solved"}
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </section>

      {thread.kind !== "doubt" ? (
        <p className="rounded-2xl border-2 border-foreground bg-muted p-4 text-sm">{thread.closed ? `${thread.closed.reason ? `${thread.closed.reason} ` : ""}VIBHA read your message and closed it. Write here again at any time.` : "The VIBHA team can see this and will get back to you. Other students can't see it."}</p>
      ) : null}
      {canReply ? (
        <section aria-label="Your answer" className="space-y-2 rounded-2xl border-2 border-foreground bg-card p-4">
          <h2 id="doubt-answer" className="text-sm font-bold">{thread.kind === "doubt" ? "Help out: add your answer" : "Add to your message"}</h2>
          <textarea aria-labelledby="doubt-answer" value={body} onChange={(e) => { setPatient(null); setBody(e.target.value); }} rows={3} placeholder={thread.kind === "doubt" ? "Explain it in your own words, or share how you remember it." : "Anything more for the VIBHA team."} className="w-full rounded-xl border-2 border-foreground bg-background px-3 py-2 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60" />
          {patient ? <DetailsFound found={patient} busy={busy} onFalseAlarm={() => void send(true)} /> : null}
          <button type="button" onClick={() => void send()} disabled={busy || body.trim().length < 1} className="inline-flex h-10 items-center gap-1.5 rounded-md border-2 border-foreground bg-primary px-4 text-sm font-bold text-primary-foreground pointer-coarse:h-11 disabled:opacity-50">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />} {thread.kind === "doubt" ? "Post answer" : "Send"}
          </button>
        </section>
      ) : null}
      {/* Errors from any button on the thread show here, also on a private concern. */}
      {err ? (
        <p role="alert" className="text-sm font-semibold text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </div>
  );
}
