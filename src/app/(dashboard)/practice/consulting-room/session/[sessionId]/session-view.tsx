"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Lightbulb, NotebookPen, Flag, User } from "lucide-react";
import { MicFirst } from "@/components/permissions/mic";
import { haptic } from "@/lib/haptics";
import { useVoiceMetrics } from "@/lib/voice/use-voice-metrics";
import { affectToVoice, type Affect } from "@/lib/voice/affect-to-voice";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { useDraft } from "@/lib/hooks/use-draft";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { SimulationHeader } from "@/components/sim/simulation-header";
import { ChatComposer } from "@/components/sim/chat-composer";
import { ChatList } from "@/components/sim/chat-list";
import { NotesSheet } from "@/components/sim/notes-sheet";
import { BackupRepliesNote, PracticePaused, QuietHelpLine } from "@/components/sim/student-help";
import { studentRisk } from "@/lib/sim/student-risk";
import { SESSION_LIMIT_S } from "@/lib/practice/sim-session";
import { HintSheet } from "@/components/sim/hint-sheet";
import { DebriefView } from "./debrief-view";
import { GradedForm, GradedResult } from "./graded-view";
import type { InterviewGrade } from "@/lib/interview-grade/types";

// The voice screens pull in livekit-client (~557KB). Lazy-load them so that
// chunk never enters the student's eager bundle. It only fetches when voice
// mode is actually switched on (Part 5).
const VoiceConversation = dynamic(
  () => import("@/components/sim/voice-conversation").then((m) => m.VoiceConversation),
  { ssr: false },
);
const LiveKitVoiceScreen = dynamic(
  () => import("@/components/sim/livekit-voice-screen").then((m) => m.LiveKitVoiceScreen),
  { ssr: false },
);

interface Turn {
  id: string;
  role: "student" | "patient";
  content: string;
}

interface DebriefData {
  score?: {
    score?: number;
    open_closed_ratio?: number;
    premature_reassurance?: number;
    reflective_statements?: number;
    risk_timing?: string;
    asked_why_today?: boolean;
    quotes?: Array<{ quote: string; better: string }>;
    missed_disclosures?: string[];
  };
  quotes?: Array<{ quote: string; better: string }>;
  missed_disclosures?: string[];
  hintUsed?: boolean;
}

/** The conversation as it is saved, or null when that cannot be read now. */
async function savedTurns(sessionId: string): Promise<Turn[] | null> {
  try {
    const res = await fetch(`/api/practice/sim/turn?sessionId=${sessionId}`);
    return res.ok ? ((await res.json()) as { turns: Turn[] }).turns : null;
  } catch {
    return null;
  }
}

const DIFFICULTY_HINT: Record<string, string> = {
  cooperative: "This patient is willing to talk. Open questions go far.",
  guarded: "This patient is wary. Validation matters more than questions.",
  resistant: "This patient does not want to be here. Roll with the resistance.",
  crisis: "This patient is in crisis. Risk assessment comes first.",
};

/**
 * The live simulated-patient chat: rebuilt as a full-screen conversation
 * (not a 70vh card). Header (back + name + status pill + timer + more) →
 * transcript (bubbles, no name labels) → composer (voice toggle + input +
 * send). Notes and hint live in bottom sheets; "finish & debrief" is in the
 * "more" menu. The old giant amber fixture banner is a quiet status pill.
 */
export function SimSessionView({
  sessionId,
  patientName,
  patientAge,
  patientContext,
  difficulty,
  livekitEnabled = false,
  initialTurns,
  voicePrefs,
  branchInfo,
  provisionalDims,
  secondsUsed = 0,
  graded = false,
  initialGrade = null,
}: {
  /** Graded interview: finishing opens the MSE, risk and formulation hand-in. */
  graded?: boolean;
  initialGrade?: InterviewGrade | null;
  sessionId: string;
  patientName: string;
  patientAge?: number;
  patientContext?: string;
  difficulty: string;
  /** Realtime voice over LiveKit when configured (falls back to browser voice). */
  livekitEnabled?: boolean;
  initialTurns: Turn[];
  /** Time already spent in this conversation; time away is not counted. */
  secondsUsed?: number;
  voicePrefs?: { rate: number; pitch: number; lang?: string; gender?: "male" | "female" };
  branchInfo?: {
    parentSessionId: string;
    branchedFromTurn: number;
    parentTurns: Turn[];
    parentScore?: { overall: number; quotes: Array<{ quote: string; better: string }> };
  };
  provisionalDims?: string[];
}) {
  const router = useRouter();
  const [turns, setTurns] = React.useState<Turn[]>(() =>
    initialTurns.map((t, i) => ({ ...t, id: `init-${i}-${Date.now()}` })),
  );
  // Composer draft + notes survive refresh/interruption via localStorage (T46/T35).
  const { value: input, setValue: setInput } = useDraft(`sim:draft:${sessionId}`);
  const mseNotesDraft = useDraft(`sim:mse:${sessionId}`);
  const hypothesesDraft = useDraft(`sim:hyp:${sessionId}`);
  const hasNotes = Boolean(mseNotesDraft.value.trim() || hypothesesDraft.value.trim());
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  // The 12 minutes go on from where they were left, counting active time only.
  const [seconds, setSeconds] = React.useState(secondsUsed);
  // The student spoke about their own safety: the role-play stops for help.
  const [paused, setPaused] = React.useState(false);
  const [quietHelp, setQuietHelp] = React.useState(false);
  const [debrief, setDebrief] = React.useState<DebriefData | null>(null);
  const [grade, setGrade] = React.useState<InterviewGrade | null>(initialGrade);
  const [wrapUp, setWrapUp] = React.useState(false);
  const [ending, setEnding] = React.useState(false);
  const [voiceMode, setVoiceMode] = React.useState(false);
  const [patientAffect, setPatientAffect] = React.useState<Affect | null>(null);
  const [patientFatigue, setPatientFatigue] = React.useState(0);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [notesOpen, setNotesOpen] = React.useState(false);
  const [hintOpen, setHintOpen] = React.useState(false);
  const [caseInfoOpen, setCaseInfoOpen] = React.useState(false);
  // Reopened with the time already used: ask, never finish by itself.
  const reopenedLate = secondsUsed >= SESSION_LIMIT_S;
  const [confirmFinish, setConfirmFinish] = React.useState(reopenedLate && !graded);
  const hintUsedRef = React.useRef(false);
  // True when the last reply was a pre-written line, not the live patient.
  const [aiFallback, setAiFallback] = React.useState(false);
  const [typing, setTyping] = React.useState(false);
  const pendingReply = React.useRef<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const voiceMetrics = useVoiceMetrics();

  /** The message whose fate is unknown after a dropped connection. */
  const unsure = React.useRef<{ id: string; text: string } | null>(null);
  const typingTimer = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      if (document.visibilityState !== "hidden") setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [paused]);

  const reduceMotion = useReducedMotion();

  React.useEffect(() => {
    const el = scrollRef.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [turns.length, debrief, typing, reduceMotion]);

  React.useEffect(() => () => { if (typingTimer.current) clearInterval(typingTimer.current); }, []);

  const didAutoFinish = React.useRef(false);
  React.useEffect(() => {
    if (graded || reopenedLate) return; // the time-up hand-in is derived in render below
    if (seconds >= SESSION_LIMIT_S && !didAutoFinish.current && !debrief) {
      didAutoFinish.current = true;
      void finishAndDebrief();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds]);

  const stopForHelp = React.useCallback(() => {
    setVoiceMode(false);
    setMenuOpen(false);
    setError(null);
    setPaused(true);
  }, []);

  const send = React.useCallback(async function send(textParam?: string) {
    const text = (textParam ?? input).trim();
    if (!text || busy || pendingReply.current) return;
    // Checked here first, so these words never leave the device (the server checks too).
    const risk = studentRisk(text);
    if (risk === "pause") {
      setInput("");
      stopForHelp();
      return;
    }
    if (risk === "line") setQuietHelp(true);
    // The same words after a dropped connection are the same message: the server saves it once.
    const again = unsure.current?.text === text ? unsure.current : null;
    const studentTurnId = again?.id ?? crypto.randomUUID();
    const post = () =>
      fetch("/api/practice/sim/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: text, messageId: studentTurnId }),
      });
    setInput("");
    setTurns((t) => [...t, { id: studentTurnId, role: "student", content: text }]);
    setBusy(true);
    setError(null);
    haptic("tap");
    try {
      // Changed words after a dropped connection: the first ones may be saved, so show what is saved.
      if (unsure.current && !again) {
        const saved = await savedTurns(sessionId);
        if (saved) {
          unsure.current = null;
          setTurns([...saved, { id: studentTurnId, role: "student", content: text }]);
        }
      }
      const res = await post();
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        // Saved, and the reply is on its way: sending the same words again picks it up.
        if (j?.pending) unsure.current = { id: studentTurnId, text };
        if (res.status === 429) {
          setError("You're moving fast: give the patient a moment to respond.");
        } else {
          setError(j?.error ?? "The patient did not reply. Your message is still here. Send it again.");
        }
        setTurns((t) => t.filter((x) => x.id !== studentTurnId));
        setInput(text);
        return;
      }
      const j = (await res.json()) as {
        reply: string;
        delivery?: Array<{ kind: string; position: number; seconds: number }>;
        affect?: Affect;
        fatigue?: number;
        mood?: string;
        aiFallback?: boolean;
        support?: "pause" | "line" | null;
      };
      unsure.current = null;
      if (j.support === "pause") {
        setTurns((t) => t.filter((x) => x.id !== studentTurnId));
        stopForHelp();
        return;
      }
      if (j.support === "line") setQuietHelp(true);
      if (j.affect) {
        setPatientAffect(j.affect);
        setPatientFatigue(Number(j.fatigue ?? 0));
      }
      setAiFallback(Boolean(j.aiFallback));
      setTyping(true);
      const full = j.reply;
      const patientTurnId = crypto.randomUUID();
      setTurns((t) => [...t, { id: patientTurnId, role: "patient", content: "" }]);
      pendingReply.current = patientTurnId;
      const charsPerTick = 4;
      const schedule: Array<{ until: number; holdMs: number }> = [];
      let cursor = 0;
      const cues = (j.delivery ?? []).slice().sort((a, b) => a.position - b.position);
      for (const cue of cues) {
        if (cue.position > cursor) schedule.push({ until: cue.position, holdMs: 40 });
        schedule.push({ until: cue.position, holdMs: Math.round(cue.seconds * 1000) });
        cursor = cue.position;
      }
      if (cursor < full.length) schedule.push({ until: full.length, holdMs: 40 });
      let seg = 0;
      let shown = 0;
      let holdUntil = 0;
      typingTimer.current = setInterval(() => {
        if (seg >= schedule.length) {
          if (typingTimer.current) clearInterval(typingTimer.current);
          typingTimer.current = null;
          pendingReply.current = null;
          setTyping(false);
          return;
        }
        const spec = schedule[seg];
        if (spec.holdMs > 40) {
          if (holdUntil === 0) holdUntil = Date.now() + spec.holdMs;
          if (Date.now() < holdUntil) return;
          shown = spec.until;
          holdUntil = 0;
          seg += 1;
        } else {
          shown = Math.min(spec.until, shown + charsPerTick);
          if (shown >= spec.until) seg += 1;
        }
        setTurns((t) =>
          t.map((x) => (x.id === patientTurnId ? { ...x, content: full.slice(0, shown) } : x)),
        );
      }, 40);
      haptic("tap");
    } catch {
      // Same recovery contract as the !res.ok path: never lose the student's
      // text, never leave a ghost message (T50).
      unsure.current = { id: studentTurnId, text };
      setError("The connection dropped. Send it again. It will not be saved twice.");
      setTurns((t) => t.filter((x) => x.id !== studentTurnId));
      setInput(text);
    } finally {
      setBusy(false);
      textareaRef.current?.focus();
    }
  }, [sessionId, input, busy, setInput, stopForHelp]);

  const [voiceReport, setVoiceReport] = React.useState<ReturnType<typeof voiceMetrics.report> | null>(null);

  async function finishAndDebrief() {
    if (ending) return;
    setEnding(true);
    setError(null);
    setMenuOpen(false);
    haptic("warning");
    try {
      const res = await fetch("/api/practice/sim/debrief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, hintUsed: hintUsedRef.current }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        if (res.status === 503) {
          setError("The debrief couldn't be generated right now. Try again, or ask your faculty.");
        } else {
          setError(j?.error ?? "Could not run the debrief.");
        }
        setEnding(false);
        return;
      }
      const j = (await res.json()) as DebriefData;
      setDebrief(j);
      setVoiceReport(voiceMetrics.report());
      haptic("success");
    } catch {
      setError("Network error during debrief.");
      setEnding(false);
    }
  }

  // Stable callbacks so the memoized header/composer/sheets skip re-renders
  // when the 40ms typewriter ticks rebuild `turns` (Part 13).
  const openMenu = React.useCallback(() => setMenuOpen(true), []);
  const toggleVoice = React.useCallback(() => setVoiceMode((v) => !v), []);
  const patientReply = React.useMemo(
    () => [...turns].reverse().find((t) => t.role === "patient")?.content ?? "",
    [turns],
  );
  const patientVoicePrefs = React.useMemo(() => {
    if (!patientAffect) return (voicePrefs ?? { rate: 1, pitch: 1, lang: "en-IN" });
    const v = affectToVoice(patientAffect, {
      fatigue: patientFatigue,
      baseRate: voicePrefs?.rate ?? 1,
      basePitch: voicePrefs?.pitch ?? 1,
    });
    return { rate: v.rate, pitch: v.pitch, lang: voicePrefs?.lang ?? "en-IN", gender: voicePrefs?.gender };
  }, [patientAffect, patientFatigue, voicePrefs]);

  if (paused) return <PracticePaused onBack={() => setPaused(false)} />;

  const timeUp = seconds >= SESSION_LIMIT_S;
  if (graded && grade) {
    return <GradedResult grade={grade} onExit={() => router.push("/practice/consulting-room")} />;
  }
  if (graded && (wrapUp || timeUp)) {
    return (
      <GradedForm
        sessionId={sessionId}
        patientName={patientName}
        notes={[mseNotesDraft.value, hypothesesDraft.value].filter((x) => x.trim()).join("\n\n")}
        onBack={timeUp ? null : () => setWrapUp(false)}
        onGraded={setGrade}
      />
    );
  }

  if (debrief) {
    return (
      <DebriefView
        data={debrief}
        difficulty={difficulty}
        voice={voiceReport ?? undefined}
        onExit={() => router.push("/practice/consulting-room")}
        sessionId={sessionId}
        totalTurns={turns.length}
        branchInfo={branchInfo}
        provisionalDims={provisionalDims}
        hintUsed={debrief.hintUsed ?? false}
      />
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      {/* Focused voice mode: the whole screen becomes the conversation. Same
          turns, same session, same patient as text (one brain). Realtime
          LiveKit when configured, the browser conversational loop otherwise. */}
      {voiceMode ? (
        <MicFirst onType={() => setVoiceMode(false)}>
        {livekitEnabled ? (
        <LiveKitVoiceScreen
          sessionId={sessionId}
          patientName={patientName}
          onExitVoice={() => setVoiceMode(false)}
          onEnd={() => setConfirmFinish(true)}
          busy={busy}
          onStudentRisk={stopForHelp}
        />
        ) : (
        <VoiceConversation
          patientName={patientName}
          onSend={(t) => {
            voiceMetrics.recordStudentSpeech(t);
            void send(t);
          }}
          patientReply={patientReply}
          patientVoicePrefs={patientVoicePrefs}
          onExitVoice={() => setVoiceMode(false)}
          onEnd={() => setConfirmFinish(true)}
          busy={busy}
          notice={
            <>
              {aiFallback ? <BackupRepliesNote /> : null}
              {quietHelp ? <QuietHelpLine /> : null}
            </>
          }
        />
        )}
        </MicFirst>
      ) : (
        <>
      <SimulationHeader
        patientName={patientName}
        patientAge={patientAge}
        difficulty={difficulty}
        seconds={seconds}
        onMore={openMenu}
        notesIndicator={hasNotes}
      />
      {aiFallback ? <BackupRepliesNote /> : null}

      {/* Transcript: owns the viewport. */}
      <ChatList turns={turns} patientName={patientName} typing={typing} scrollRef={scrollRef} />

      {/* Error: a single quiet line, not a panel. */}
      {error && !confirmFinish ? (
        <p className="border-t border-border bg-card px-4 py-2 text-small text-status-alert-fg" role="alert">
          {error}
        </p>
      ) : null}

      {quietHelp ? <QuietHelpLine /> : null}

      {/* Finish & debrief: a visible affordance above the composer once an
          exchange exists (T45). Secondary outline so send stays the dominant
          primary; tapping opens a confirm sheet to prevent slip-taps. */}
      {turns.length >= 2 ? (
        <div className="border-t border-border bg-card px-3 pt-2">
          <button
            type="button"
            onClick={() => setConfirmFinish(true)}
            className="flex w-full items-center justify-center gap-2 rounded-md border-2 border-border bg-card px-3 py-2.5 text-small font-semibold text-foreground transition-transform active:translate-y-px"
          >
            <Flag className="size-4" aria-hidden />
            {graded ? "Finish and hand in" : <>Finish &amp; debrief</>}
          </button>
        </div>
      ) : null}

      <ChatComposer
        value={input}
        onChange={setInput}
        onSend={send}
        voiceMode={voiceMode}
        onToggleVoice={toggleVoice}
        busy={busy}
        voiceAvailable
        patientName={patientName}
      />
        </>
      )}

      {/* "More" menu: hint reveal, notes, finish. Secondary actions live here. */}
      <MobileBottomSheet open={menuOpen} onOpenChange={setMenuOpen} title="Session" desktop="box">
        <div className="space-y-2">
            {/* Hint: opt-in, flagged for the debrief. */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setHintOpen(true);
                hintUsedRef.current = true;
                haptic("tap");
              }}
              className="flex w-full items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-left text-small font-medium text-foreground active:translate-y-px"
            >
              <Lightbulb className="size-5 shrink-0 text-link" aria-hidden />
              <span className="flex-1">Need a hint?</span>
            </button>

            {/* Case info, who you're talking to, one tap away. */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setCaseInfoOpen(true);
                haptic("tap");
              }}
              className="flex w-full items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-left text-small font-medium text-foreground active:translate-y-px"
            >
              <User className="size-5 shrink-0 text-link" aria-hidden />
              <span className="flex-1">About {patientName}</span>
            </button>

            {/* Notes: opens the MSE/hypotheses sheet. */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setNotesOpen(true);
                haptic("tap");
              }}
              className="flex w-full items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-left text-small font-medium text-foreground active:translate-y-px"
            >
              <NotebookPen className="size-5 shrink-0 text-link" aria-hidden />
              <span className="flex-1">Notes</span>
            </button>
          </div>
        </MobileBottomSheet>

      {/* Finish confirm: a two-step sheet so the session-ending action is never
          a slip-tap (§3.6). */}
      <MobileBottomSheet
        open={confirmFinish}
        onOpenChange={setConfirmFinish}
        title={reopenedLate ? "Finish or continue?" : `End the session with ${patientName}?`}
        description={graded ? "Next you write up the MSE, risk and a short formulation, then get your grade." : "You'll go to the debrief and won't be able to continue this conversation."}
        footer={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmFinish(false)}
              disabled={ending}
              className="flex-1 rounded-md border-2 border-border bg-card px-3 py-2.5 text-small font-medium text-muted-foreground active:translate-y-px"
            >
              {reopenedLate ? "Continue" : "Cancel"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (graded) {
                  setConfirmFinish(false);
                  setWrapUp(true);
                  return;
                }
                void finishAndDebrief();
              }}
              disabled={ending}
              className="flex-1 rounded-md border-2 border-foreground bg-primary px-3 py-2.5 text-small font-semibold text-primary-foreground active:translate-y-px disabled:opacity-40"
            >
              {ending ? "Scoring…" : "Finish session"}
            </button>
          </div>
        }
      >
        {error ? (
          <p className="text-small text-status-alert-fg" role="alert">
            {error}
          </p>
        ) : null}
      </MobileBottomSheet>

      {/* Notes sheet: MSE scratchpad + hypotheses (a bottom sheet, not a sidebar). */}
      <NotesSheet
        open={notesOpen}
        onOpenChange={setNotesOpen}
        mseNotes={mseNotesDraft.value}
        onMseNotesChange={mseNotesDraft.setValue}
        hypotheses={hypothesesDraft.value}
        onHypothesesChange={hypothesesDraft.setValue}
        hasContent={hasNotes}
      />

      {/* Hint: opt-in, flagged for the debrief. */}
      <HintSheet
        open={hintOpen}
        onOpenChange={setHintOpen}
        hint={DIFFICULTY_HINT[difficulty] ?? "Interview the patient."}
      />

      {/* Case info: the patient's context, as far as you know it walking in.
          Not a dossier: just who they are. (T135 secondary actions in sheets.) */}
      <MobileBottomSheet
        open={caseInfoOpen}
        onOpenChange={setCaseInfoOpen}
        title={`About ${patientName}`}
        description="What you know walking in. Nothing more."
      >
        <dl className="space-y-2.5 text-small">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">Age</dt>
            <dd className="text-right font-medium">{patientAge ? `${patientAge} years` : "Not given"}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">Background</dt>
            <dd className="text-right font-medium">{patientContext ?? "Not given"}</dd>
          </div>
          <p className="pt-1 text-caption text-muted-foreground">
            Everything else, you find out by asking.
          </p>
        </dl>
      </MobileBottomSheet>
    </div>
  );
}
