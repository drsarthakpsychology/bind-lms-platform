"use client";

import { AskHere } from "@/components/doubts/ask-here";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, Mic, MicOff, RotateCcw, Sparkles, TriangleAlert, Users } from "lucide-react";
import { MicNote } from "@/components/permissions/mic";
import { selfScore, type SelfScore } from "@/lib/prep/interview";
import { backLine, comeBackTo, joinAnswer, splitAnswer, type KeptInterview, type KeptQuestion, type StoredInterview } from "@/lib/prep/interview-keep";
import { clearDraft, readDraft, writeDraft } from "@/lib/drafts/store";
import { cn } from "@/lib/utils";
import { ToolHeader } from "@/components/help/tool-header";
import { completeInterviewSession, interviewFeedback, revealInterview, saveInterviewQuestion, type InterviewReveal } from "../actions";
import { btnInk, btnPlain, btnPrimary, card } from "../ui";
import { PendingRing } from "@/components/ds/save";

export type PanelQ = KeptQuestion;

type Done = { id: string; answer: string; covered: string[]; flags: string[]; feedback: string | null; score: SelfScore };

/** Words being typed go to the account at most this often, and when the page is hidden. */
const SEND_MS = 10_000;

/** The band for a saved percentage, matching `selfScore`'s thresholds. */
function bandOf(pct: number): SelfScore["band"] {
  return pct >= 75 ? "strong" : pct >= 45 ? "okay" : "weak";
}

/** A stable id for this session, generated once per panel. */
function genId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ------------------------------------------------ optional speech */

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionCtor = new () => Recognition;

function speechCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
const noop = () => () => undefined;

/** Speech-to-text when the browser has it; never required. */
function useDictation(onText: (t: string) => void) {
  const supported = React.useSyncExternalStore(noop, () => !!speechCtor(), () => false);
  const [listening, setListening] = React.useState(false);
  const rec = React.useRef<Recognition | null>(null);
  const cb = React.useRef(onText);
  React.useEffect(() => {
    cb.current = onText;
  });
  React.useEffect(() => () => rec.current?.stop(), []);

  function toggle() {
    if (listening) {
      rec.current?.stop();
      return;
    }
    const Ctor = speechCtor();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "en-IN";
    r.continuous = true;
    r.interimResults = false;
    r.onresult = (e) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) text += e.results[i][0].transcript;
      if (text.trim()) cb.current(text.trim());
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }
  return { supported, listening, toggle, stop: () => rec.current?.stop() };
}

function AnswerBox({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const dict = useDictation((t) => onChange(value ? `${value.trimEnd()} ${t}` : t));
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        className="block w-full rounded-md border-2 border-foreground bg-card px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
        placeholder="Answer as you would to the panel."
      />
      {dict.supported ? (
        <button type="button" className={cn(btnPlain, dict.listening && "bg-status-alert-bg text-status-alert-fg")} aria-pressed={dict.listening} onClick={dict.toggle}>
          {dict.listening ? <MicOff className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
          {dict.listening ? "Stop speaking" : "Speak instead"}
        </button>
      ) : null}
      {dict.supported ? <MicNote /> : null}
    </div>
  );
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

const avg = (list: Done[]) => (list.length ? Math.round(list.reduce((a, d) => a + d.score.pct, 0) / list.length) : 0);

/**
 * The panel: question → answer (typed or spoken) → one follow-up → tick the
 * must-cover points and red flags against the rubric → model answer →
 * optional AI feedback → next. Each answer is saved as it is given (idempotent
 * per session + question) and the session is marked complete only after the
 * last question. The words being typed and the place are kept in this browser
 * at every change and on the account every few seconds, so closing the page,
 * or opening another device, comes back to the same question.
 */
type PanelProps = { questions: PanelQ[]; saving: boolean; resume?: StoredInterview | null; /** Interviews already finished (perhaps on another device). */ ended?: string[]; /** Whose device copy to read. */ userId?: string };

export function InterviewPanel(props: PanelProps) {
  // The page can be read again behind an interview (each save does that) and always brings a new
  // set of questions: it is taken only when the student asks for another panel.
  const [held, setHeld] = React.useState({ props, n: 0 });
  const [want, setWant] = React.useState<PanelQ[] | null>(null);
  if (want && props.questions !== want) {
    setWant(null);
    setHeld({ props, n: held.n + 1 });
  }
  return <Panel key={held.n} {...held.props} onAnother={() => setWant(props.questions)} />;
}

function Panel({ questions: initial, saving, resume = null, ended = [], userId = "", onAnother }: PanelProps & { onAnother: () => void }) {
  const router = useRouter();
  const [questions, setQuestions] = React.useState(initial);
  const [sessionId, setSessionId] = React.useState(genId);
  const [resumed, setResumed] = React.useState(false);
  const [idx, setIdx] = React.useState(-1);
  const [stage, setStage] = React.useState<"answer" | "follow" | "check">("answer");
  const [main, setMain] = React.useState("");
  const [follow, setFollow] = React.useState("");
  const [rubric, setRubric] = React.useState<InterviewReveal | null>(null);
  const [covered, setCovered] = React.useState<string[]>([]);
  const [flags, setFlags] = React.useState<string[]>([]);
  const [feedback, setFeedback] = React.useState<{ text?: string; error?: string } | null>(null);
  const [asking, setAsking] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<Done[]>([]);
  const [saved, setSaved] = React.useState<{ saved: boolean; score: number } | null>(null);
  const [saveBusy, setSaveBusy] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [editTarget, setEditTarget] = React.useState<number | null>(null);
  const [refreshing, startRefresh] = React.useTransition();
  const heading = React.useRef<HTMLHeadingElement>(null);

  React.useEffect(() => {
    if (idx >= 0) heading.current?.focus();
  }, [idx, stage]);

  const draftKey = `interview:${userId}`;
  const cur = questions[idx];
  const typed = joinAnswer(main, follow);

  // Opened again: the same question, with everything typed.
  const comeBack = React.useEffectEvent(() => {
    if (idx >= 0) return; // Already started a new one.
    const k = comeBackTo(readDraft(draftKey), resume, ended);
    if (!k) return clearDraft(draftKey);
    const list = k.done.map(toDone);
    setQuestions(k.questions);
    setSessionId(k.sessionId);
    setDone(list);
    if (k.i >= k.questions.length) {
      setIdx(k.i);
      void finishSession(list, k.sessionId);
      return;
    }
    setMain(k.main);
    setFollow(k.follow);
    setCovered(k.covered);
    setFlags(k.flags);
    setFeedback(k.feedback ? { text: k.feedback } : null);
    setStage(k.stage === "check" ? (k.follow ? "follow" : "answer") : k.stage);
    setResumed(true);
    setIdx(k.i);
    // The marking list is not kept on the device: it is asked for again.
    if (k.stage === "check") void toRubric(k.questions[k.i].id);
  });
  React.useEffect(() => {
    const id = window.setTimeout(() => comeBack(), 0);
    return () => window.clearTimeout(id);
  }, []);

  // In this browser at every change.
  React.useEffect(() => {
    if (!cur || editTarget !== null) return;
    writeDraft(draftKey, { sessionId, at: Date.now(), questions, done: done.map(({ score: sc, ...d }) => ({ ...d, pct: sc.pct })), i: idx, stage, main, follow, covered, flags, feedback: feedback?.text ?? null } satisfies KeptInterview);
  }, [draftKey, cur, editTarget, sessionId, questions, done, idx, stage, main, follow, covered, flags, feedback]);

  // On the account every few seconds while typing, and when the page is hidden.
  const sentWords = React.useRef("");
  const sendWords = React.useEffectEvent(() => {
    if (!saving || !cur || saveBusy || editTarget !== null || !typed || sentWords.current === cur.id + typed || done.some((d) => d.id === cur.id)) return;
    sentWords.current = cur.id + typed;
    void saveInterviewQuestion({ sessionId, questionId: cur.id, answer: typed.slice(0, 6000), covered: [], flags: [], panel: questions.map((x) => x.id), open: true }).catch(() => {
      sentWords.current = "";
    });
  });
  React.useEffect(() => {
    const id = window.setInterval(() => sendWords(), SEND_MS);
    const hidden = () => {
      if (document.visibilityState === "hidden") sendWords();
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);

  if (!questions.length) {
    return (
      <div className={card}>
        <p className="font-semibold">Interview questions are still being added.</p>
        <p className="mt-1 text-muted-foreground">Check back soon.</p>
      </div>
    );
  }

  const q = cur;
  const answer = typed;
  const score = rubric ? selfScore(rubric.mustCover.length, covered.length, flags.length) : null;

  function resetFields() {
    setMain("");
    setFollow("");
    setRubric(null);
    setCovered([]);
    setFlags([]);
    setFeedback(null);
  }

  async function toRubric(qid = q?.id) {
    if (!qid) return;
    setBusy(true);
    setError(null);
    try {
      const r = await revealInterview(qid);
      if ("error" in r) throw new Error(r.error);
      setRubric(r);
      setStage("check");
    } catch {
      setError("Couldn't load the checklist. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function askAi() {
    if (!q) return;
    setAsking(true);
    try {
      setFeedback(await interviewFeedback({ id: q.id, answer }));
    } catch {
      setFeedback({ error: "Feedback did not load. Your answer is still here. Try again in a minute." });
    } finally {
      setAsking(false);
    }
  }

  async function saveProgress(entry: Done): Promise<boolean> {
    if (!saving) return true; // Staff preview: nothing is written.
    setSaveBusy(true);
    setSaveError(null);
    try {
      const r = await saveInterviewQuestion({ sessionId, questionId: entry.id, answer: entry.answer, covered: entry.covered, flags: entry.flags, feedback: entry.feedback, panel: questions.map((x) => x.id) });
      if (!r.saved) throw new Error("not saved");
      return true;
    } catch {
      setSaveError("This answer couldn't be saved. Your words are still here. Try again.");
      return false;
    } finally {
      setSaveBusy(false);
    }
  }

  async function finishSession(list: Done[], session = sessionId) {
    clearDraft(draftKey);
    if (!saving) {
      setSaved({ saved: false, score: avg(list) });
      return;
    }
    try {
      const r = await completeInterviewSession({ sessionId: session });
      setSaved({ saved: r.saved, score: r.score });
    } catch {
      setSaved({ saved: false, score: avg(list) });
    }
  }

  async function next() {
    if (!q || !score) return;
    const entry: Done = { id: q.id, answer, covered, flags, feedback: feedback?.text ?? null, score };
    const existing = done.findIndex((d) => d.id === q.id);
    const list = existing >= 0 ? done.map((d, i) => (i === existing ? entry : d)) : [...done, entry];
    setDone(list);
    const ok = await saveProgress(entry);
    if (!ok) return; // Stay on this question: the text is untouched and retryable.
    resetFields();
    if (editTarget !== null) {
      // Edited an earlier answer from the results: return and re-score.
      setEditTarget(null);
      await finishSession(list);
      setIdx(questions.length);
      return;
    }
    const isLast = idx + 1 >= questions.length;
    setStage("answer");
    if (isLast) {
      await finishSession(list);
      setIdx(idx + 1);
    } else {
      setIdx(idx + 1);
    }
  }

  function gotoQuestion(i: number) {
    const prev = done.find((d) => d.id === questions[i].id);
    const parts = prev ? splitAnswer(prev.answer) : { main: "", follow: "" };
    setMain(parts.main);
    setFollow(parts.follow);
    setCovered(prev?.covered ?? []);
    setFlags(prev?.flags ?? []);
    setFeedback(prev?.feedback ? { text: prev.feedback } : null);
    setRubric(null);
    setStage("answer");
    setError(null);
    setSaveError(null);
    setEditTarget(i);
    setIdx(i);
  }

  /** "Start again": what was finished is closed with its score, and a new set of questions begins. */
  function startAgain() {
    if (saving) void completeInterviewSession({ sessionId }).catch(() => undefined);
    clearDraft(draftKey);
    setSessionId(genId());
    if (!initial.every((x) => questions.some((y) => y.id === x.id))) setQuestions(initial);
    setDone([]);
    setSaved(null);
    setEditTarget(null);
    setError(null);
    setSaveError(null);
    setResumed(false);
    resetFields();
    setStage("answer");
    setIdx(0);
  }

  const toggle = (list: string[], set: (v: string[]) => void, x: string) => set(list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

  if (idx < 0) {
    return (
      <div className="space-y-5">
        <ToolHeader
          title="Mock interview"
          tip={{
            id: "prep-interview",
            steps: ["Answer the question and its follow-up, typed or spoken.", "Then tick what you covered and read the answer."],
          }}
        />
        <div className={cn(card, "space-y-4 hard-shadow-md")}>
          <p className="flex gap-2 font-semibold">
            <Users className="mt-0.5 size-5 shrink-0" aria-hidden /> Each question has a follow-up.
          </p>
          <button type="button" className={cn(btnPrimary, "w-full text-base")} onClick={() => setIdx(0)}>
            Start <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    );
  }

  if (idx >= questions.length) {
    const final = saved?.score ?? avg(done);
    return (
      <div className="space-y-5">
        <header className="space-y-1">
          <p className="text-eyebrow text-link">Interview done</p>
          <h1 className="text-h1">You covered {final}% of the key points</h1>
          <p className="text-muted-foreground">{saved === null ? "Saving…" : saved.saved ? "Saved. Each new panel mixes in questions you haven't had." : saving ? "Couldn't save this session, but your scores are above." : "Staff preview: nothing was saved."}</p>
        </header>
        <ol className="space-y-2">
          {done.map((d) => {
            const qi = questions.findIndex((x) => x.id === d.id);
            return (
              <li key={d.id} className="flex items-center gap-3 rounded-lg border-2 border-foreground bg-card p-3">
                <span className="font-mono text-sm text-link">{qi + 1}</span>
                <span className="min-w-0 flex-1 text-sm">{questions[qi].question}</span>
                <Band score={d.score} />
                <button type="button" className={cn(btnPlain, "shrink-0 px-2 text-xs")} onClick={() => gotoQuestion(qi)}>
                  Edit
                </button>
              </li>
            );
          })}
        </ol>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Link href="/prep" className={btnPrimary}>
            Back to Exam practice <ArrowRight className="size-4" aria-hidden />
          </Link>
          <button type="button" className={btnPlain} disabled={refreshing} onClick={() => {
              onAnother();
              startRefresh(() => router.refresh());
            }}>
            <RotateCcw className="size-4" aria-hidden /> {refreshing ? "Finding questions…" : "Another panel"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {resumed && editTarget === null ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-2 text-sm">
          <span className="min-w-0">{backLine(resume?.topped && resume.sessionId === sessionId)}</span>
          <button type="button" onClick={startAgain} className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">
            <RotateCcw className="size-4" aria-hidden /> Start again
          </button>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <span>
          Question {idx + 1} of {questions.length}
        </span>
        {editTarget !== null ? (
          <button
            type="button"
            className={cn(btnPlain, "px-2 text-xs")}
            onClick={() => {
              setEditTarget(null);
              resetFields();
              setIdx(questions.length);
            }}
          >
            <ArrowLeft className="size-4" aria-hidden /> Back to results
          </button>
        ) : (
          <span className="text-muted-foreground">{q.category}</span>
        )}
      </div>
      <div className="h-2.5 overflow-hidden rounded-full border-2 border-foreground bg-card" aria-hidden>
        <div className="h-full origin-left bg-brand transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `scaleX(${idx / questions.length})` }} />
      </div>

      <div className={cn(card, "space-y-1")}>
        <p className="text-eyebrow text-muted-foreground">The panel asks</p>
        <h1 ref={stage === "answer" ? heading : undefined} tabIndex={-1} className="text-xl font-semibold leading-snug outline-none">
          {q.question}
        </h1>
      </div>

      {stage === "answer" ? (
        <>
          <AnswerBox id={`a-${q.id}`} label="Your answer" value={main} onChange={setMain} />
          <button type="button" className={cn(btnPrimary, "relative w-full")} aria-busy={busy || undefined} disabled={words(main) < 3 || busy} onClick={() => (q.followUp ? setStage("follow") : void toRubric())}>
            I&apos;ve answered <ArrowRight className="size-4" aria-hidden />
            {busy ? <PendingRing delayMs={0} className="absolute top-1/2 right-4 -translate-y-1/2" /> : null}
          </button>
        </>
      ) : null}

      {stage === "follow" && q.followUp ? (
        <>
          <div className="rounded-md border-2 border-dashed border-foreground/60 p-4">
            <p className="text-eyebrow text-muted-foreground">Follow-up</p>
            <h2 ref={heading} tabIndex={-1} className="mt-1 text-lg font-semibold outline-none">
              {q.followUp}
            </h2>
          </div>
          <AnswerBox id={`f-${q.id}`} label="Your answer to the follow-up" value={follow} onChange={setFollow} />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button type="button" className={btnPlain} disabled={busy} onClick={() => void toRubric()}>
              Skip the follow-up
            </button>
            <button type="button" className={cn(btnPrimary, "relative")} aria-busy={busy || undefined} disabled={busy || words(follow) < 3} onClick={() => void toRubric()}>
              Check my answer <ArrowRight className="size-4" aria-hidden />
              {busy ? <PendingRing delayMs={0} className="absolute top-1/2 right-4 -translate-y-1/2" /> : null}
            </button>
          </div>
        </>
      ) : null}

      {error ? (
        <p role="alert" className="flex items-center gap-2 rounded-md border-2 border-foreground bg-status-alert-bg p-3 text-sm font-semibold text-status-alert-fg">
          <TriangleAlert className="size-4 shrink-0" aria-hidden /> {error}
        </p>
      ) : null}

      {saveError ? (
        <p role="alert" className="flex items-center gap-2 rounded-md border-2 border-foreground bg-status-alert-bg p-3 text-sm font-semibold text-status-alert-fg">
          <TriangleAlert className="size-4 shrink-0" aria-hidden /> {saveError}
          <button type="button" className={cn(btnPlain, "ml-auto px-2 text-xs")} disabled={saveBusy} onClick={() => void next()}>
            Retry
          </button>
        </p>
      ) : null}

      {stage === "check" && rubric && score ? (
        <div className="space-y-5">
          <details className="rounded-md border-2 border-foreground bg-card">
            <summary className="flex min-h-12 cursor-pointer items-center px-4 font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60">What you said</summary>
            <p className="border-t-2 border-foreground p-4 whitespace-pre-line">{answer}</p>
          </details>

          <fieldset className="space-y-2">
            <legend ref={heading as React.Ref<HTMLLegendElement>} tabIndex={-1} className="text-h3 outline-none">
              Did you cover these?
            </legend>
            {rubric.mustCover.map((m) => (
              <Tick key={m} label={m} on={covered.includes(m)} onChange={() => toggle(covered, setCovered, m)} />
            ))}
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-h3">Did you do any of these?</legend>
            <p className="text-sm text-muted-foreground">These lose marks with a panel.</p>
            {rubric.redFlags.map((m) => (
              <Tick key={m} label={m} on={flags.includes(m)} onChange={() => toggle(flags, setFlags, m)} warn />
            ))}
          </fieldset>

          <p className="flex flex-wrap items-center gap-2 font-semibold" aria-live="polite">
            Your score for this one: {score.pct}% <Band score={score} />
          </p>

          <div className="space-y-2 rounded-lg border-2 border-foreground bg-secondary p-4">
            <p className="text-eyebrow">A strong answer</p>
            <p className="whitespace-pre-line">{rubric.modelAnswer}</p>
          </div>
          <AskHere key={q.id} place={{ at: "quiz", page: "Mock interview", q: { key: `interview:${q.id}`, text: q.question } }} />

          <div className="space-y-2">
            {feedback?.text ? (
              <div className="space-y-1 rounded-lg border-2 border-foreground bg-card p-4">
                <p className="flex items-center gap-1.5 text-eyebrow">
                  <Sparkles className="size-4" aria-hidden /> AI feedback
                </p>
                <p className="whitespace-pre-line">{feedback.text}</p>
                <p className="text-caption text-muted-foreground">Written by AI. Use it as a second opinion, not a verdict.</p>
              </div>
            ) : (
              <button type="button" className={btnPlain} disabled={asking} onClick={() => void askAi()}>
                <Sparkles className="size-4" aria-hidden /> {asking ? "Reading your answer…" : "Get AI feedback (optional)"}
              </button>
            )}
            {feedback?.error ? <p className="text-sm text-muted-foreground">{feedback.error}</p> : null}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <button type="button" className={btnPlain} onClick={() => setStage("answer")}>
              <ArrowLeft className="size-4" aria-hidden /> Change my answer
            </button>
            <button type="button" className={cn(btnInk, "relative")} disabled={saveBusy} onClick={() => void next()}>
              {saveBusy ? "Saving…" : editTarget !== null ? "Save" : idx + 1 >= questions.length ? "Finish" : "Next question"} <ArrowRight className="size-4" aria-hidden />
              {saveBusy ? <PendingRing delayMs={0} className="absolute top-1/2 right-4 -translate-y-1/2" /> : null}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function toDone(s: KeptInterview["done"][number]): Done {
  return { id: s.id, answer: s.answer, covered: s.covered, flags: s.flags, feedback: s.feedback, score: { pct: s.pct, band: bandOf(s.pct) } };
}

function Tick({ label, on, onChange, warn = false }: { label: string; on: boolean; onChange: () => void; warn?: boolean }) {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-3 rounded-md border-2 border-foreground px-3 py-2.5 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/60",
        on ? (warn ? "bg-status-alert-bg text-status-alert-fg" : "bg-status-success-bg text-status-success-fg") : "bg-card",
      )}
    >
      <input type="checkbox" checked={on} onChange={onChange} className="mt-0.5 size-5 shrink-0 accent-foreground" />
      <span>{label}</span>
    </label>
  );
}

function Band({ score }: { score: SelfScore }) {
  const map = {
    strong: { label: "Strong", tone: "bg-status-success-bg text-status-success-fg", Icon: BadgeCheck },
    okay: { label: "Getting there", tone: "bg-status-info-bg text-status-info-fg", Icon: ArrowRight },
    weak: { label: "Needs work", tone: "bg-status-alert-bg text-status-alert-fg", Icon: TriangleAlert },
  }[score.band];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-foreground px-2 py-0.5 text-xs font-bold", map.tone)}>
      <map.Icon className="size-3.5" aria-hidden /> {map.label}
    </span>
  );
}
