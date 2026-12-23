"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS_BLOCK, moments as mo, SrStatus, useFocusWhen } from "@/components/play/feedback";
import { startHowTo } from "@/components/help/how-to";
import { OnceHint } from "@/components/help/once-hint";
import { showEndReaction } from "@/components/reactions/store";
import { moodForScore } from "@/lib/reactions/stickers";
import { ArrowRight, Mic, Square, Timer } from "lucide-react";
import { haptic } from "@/lib/haptics";
import type { OsceDebrief, OsceStart } from "@/lib/practice/osce-split";
import type { OsceCard } from "@/lib/practice/osce-cards";
import { loadOsceDebrief, loadOsceStation } from "./actions";
import { createWebStt, webSttSupported } from "@/lib/voice/stt";
import { MicNote } from "@/components/permissions/mic";
import { OSCE_COMPETENCY_KEYS, recordCompetencyEvent } from "@/lib/practice/competency-client";
import { noteAnswer, useHistoryPrefetch, useToolHistory } from "@/lib/history/client";
import { arrangeCases } from "@/lib/cases/fresh";
import type { CaseContext } from "@/lib/cases/server";
import { clearCaseProgress, saveCaseProgress, useCaseProgress } from "@/lib/cases/progress-client";
import { CaseMarkTag, RecycleNote } from "@/components/cases/case-mark";
import { buildOsceAttemptPayload } from "@/lib/practice/osce-attempt";
import { trySave } from "@/lib/save/client";

/** A station left half-way (saved progress, src/lib/cases): a refresh or another device opens it where it was. */
type SavedStation = { phase: "active" | "selfassess"; seconds: number; checked: Record<string, boolean>; selfGlobal: number; startedAt: string | null; spoken: string };
/** The old single-slot snapshot (cleared on sight). */
const OLD_KEY = "osce:in-flight";
const PAGE = 20;
const level = (s: OsceCard) => s.level;
/** Ticked items by weight (the shown score; the saved one is worked out on the server). */
const checklistScore = (list: Array<{ done: boolean; weight?: number }>) => {
  const total = list.reduce((a, c) => a + (c.weight ?? 1), 0);
  return total ? list.reduce((a, c) => a + (c.done ? (c.weight ?? 1) : 0), 0) / total : 0;
};
/** A moment `ms` from now (only called from event handlers). */
const inMs = (ms: number) => Date.now() + ms;

const NO_CASES: CaseContext = { student: "", history: [], progress: { owner: null, rows: [] }, now: 0 };

export function OsceStationView({ cards, cases = NO_CASES }: { cards: OsceCard[]; cases?: CaseContext }) {
  // Only the open station is in the browser, fetched from the server when it is opened.
  const [station, setStation] = React.useState<OsceStart | null>(null);
  const stationId = station?.id ?? "";
  // The role player's side and the walk-through come from the server only at self-assessment.
  const [debrief, setDebrief] = React.useState<OsceDebrief | null>(null);
  const [opening, setOpening] = React.useState<string | null>(null);
  const [openError, setOpenError] = React.useState(false);
  useHistoryPrefetch("osce");
  const history = useToolHistory("osce", cases.history);
  const progress = useCaseProgress("osce", cases.progress);
  const [phase, setPhase] = React.useState<"choose" | "active" | "selfassess">("choose");
  const [seconds, setSeconds] = React.useState(0);
  /** When the station's time runs out (epoch ms), set when it starts or resumes. */
  const [deadline, setDeadline] = React.useState<number | null>(null);
  const [done, setDone] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [checked, setChecked] = React.useState<Record<string, boolean>>({});
  const [selfGlobal, setSelfGlobal] = React.useState(0);
  const [startedAt, setStartedAt] = React.useState<Date | null>(null);
  const [shown, setShown] = React.useState(PAGE);
  // Voice delivery (OSCE is voice-strongly-preferred): capture the spoken
  // response via web speech recognition, no storage, the transcript is the
  // record. Degrades silently when the browser has no speech recognition.
  const [recording, setRecording] = React.useState(false);
  const [spoken, setSpoken] = React.useState("");
  const sttRef = React.useRef<ReturnType<typeof createWebStt>>(null);

  React.useEffect(() => {
    try {
      window.localStorage.removeItem(OLD_KEY);
    } catch {
      /* ignore */
    }
    return () => sttRef.current?.abort();
  }, []);

  // Keep the station's place saved while it is open (ten-second steps for the clock).
  const tick = Math.floor(seconds / 10);
  React.useEffect(() => {
    if (phase === "choose" || done) return;
    saveCaseProgress("osce", stationId, { phase, seconds, checked, selfGlobal, startedAt: startedAt ? startedAt.toISOString() : null, spoken } satisfies SavedStation);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the clock saves every ten seconds, not every second
  }, [phase, done, stationId, checked, selfGlobal, startedAt, spoken, tick]);

  function toggleVoice() {
    if (recording) {
      sttRef.current?.stop();
      setRecording(false);
      haptic("tap");
      return;
    }
    const stt = createWebStt();
    if (!stt) return;
    sttRef.current = stt;
    stt.onResult = (r) => {
      if (r.isFinal) setSpoken((s) => (s ? `${s} ${r.transcript}` : r.transcript));
    };
    stt.onEnd = () => setRecording(false);
    stt.onError = () => setRecording(false);
    stt.start();
    setRecording(true);
    haptic("tap");
  }

  // Fresh-case order (src/lib/cases/fresh.ts): half done, new this week, new, done last.
  const arranged = arrangeCases(cards, (x) => x.id, { history, now: cases.now, student: cases.student, started: progress.started, level });
  const stationNumber = cards.find((c) => c.id === stationId)?.number ?? 0;

  React.useEffect(() => {
    if (phase !== "active") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Auto-timeout at the deadline: schedule a timeout, don't setState in the effect.
  React.useEffect(() => {
    if (phase !== "active" || deadline === null) return;
    const t = setTimeout(() => setPhase((p) => (p === "active" ? "selfassess" : p)), Math.max(0, deadline - Date.now()));
    return () => clearTimeout(t);
  }, [phase, deadline]);

  React.useEffect(() => {
    if (phase !== "selfassess" || !stationId || debrief?.id === stationId) return;
    let live = true;
    loadOsceDebrief(stationId)
      .then((d) => {
        if (live && d) setDebrief(d);
      })
      .catch(() => {
        /* the checklist still works without the debrief */
      });
    return () => {
      live = false;
    };
  }, [phase, stationId, debrief]);

  /** The station from the server (no debrief yet), or null (shown as a short error on the list). */
  async function fetchStation(id: string): Promise<OsceStart | null> {
    setOpening(id);
    setOpenError(false);
    let st: OsceStart | null = null;
    try {
      st = await loadOsceStation(id);
    } catch {
      st = null;
    }
    setOpening(null);
    if (!st) setOpenError(true);
    return st;
  }

  function start(st: OsceStart) {
    startHowTo("osce");
    setStation(st);
    setSeconds(0);
    setChecked({});
    setDone(false);
    setSelfGlobal(0);
    setSpoken("");
    setStartedAt(new Date());
    setDeadline(inMs(st.duration_seconds * 1000));
    setPhase("active");
    haptic("tap");
  }

  /** Open a station: where it was left if it is half done, else from the start. */
  async function open(id: string) {
    if (opening) return;
    const st = await fetchStation(id);
    if (!st) return;
    const saved = progress.get<SavedStation>(id);
    if (!saved || (saved.phase !== "active" && saved.phase !== "selfassess")) return start(st);
    startHowTo("osce");
    setStation(st);
    setSeconds(Math.max(0, Math.floor(saved.seconds) || 0));
    setChecked(saved.checked && typeof saved.checked === "object" ? saved.checked : {});
    setSelfGlobal(Number(saved.selfGlobal) || 0);
    setSpoken(typeof saved.spoken === "string" ? saved.spoken : "");
    setStartedAt(saved.startedAt ? new Date(saved.startedAt) : new Date());
    setDone(false);
    setDeadline(inMs(Math.max(0, st.duration_seconds - (Number(saved.seconds) || 0)) * 1000));
    setPhase(saved.phase);
    haptic("tap");
  }

  function toggleItem(item: string) {
    setChecked((c) => ({ ...c, [item]: !c[item] }));
    haptic("tap");
  }

  // Focus follows the station: the task when it opens, the checklist when time is called.
  const taskRef = useFocusWhen<HTMLParagraphElement>(phase === "active");
  const assessRef = useFocusWhen<HTMLHeadingElement>(phase === "selfassess");
  const left = Math.max(0, (station?.duration_seconds ?? 0) - seconds);
  const leftText = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  // Said aloud only at the marks that matter, never every second.
  const spokenLeft = phase !== "active" ? "" : left === 120 ? "2 minutes left" : left === 60 ? "1 minute left" : left === 30 ? "30 seconds left" : "";
  const timedOut = !!station && seconds >= station.duration_seconds - 2;
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const checklistWithDone = (station?.checklist ?? []).map((c) => ({ ...c, done: !!checked[c.item] }));
  const frac = checklistScore(checklistWithDone);
  // The same 60/40 composite the server stores (scoreStation).
  const normalizedGlobal = station?.global_rating.max ? selfGlobal / station.global_rating.max : 0;
  const composite = Math.round((frac * 0.6 + normalizedGlobal * 0.4) * 100) / 100;

  if (phase === "choose" || !station) {
    const next = arranged.list.find((x) => x.mark !== "started") ?? arranged.list[0];
    return (
      <div className="space-y-3">
        {arranged.recycled ? <RecycleNote /> : null}
        {openError ? (
          <p role="alert" className="rounded-md border-2 border-border bg-card p-3 text-small">
            That station did not open. Check your connection and tap it again.
          </p>
        ) : null}
        {next ? (
          <button
            type="button"
            onClick={() => void open(next.id)}
            disabled={opening !== null}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border-2 border-foreground bg-primary p-4 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px active:hard-shadow-none"
          >
            {opening === next.id ? "Opening..." : `Next station: ${next.item.title}`} <ArrowRight className="size-4" aria-hidden />
          </button>
        ) : null}
        <ul className="space-y-3">
          {arranged.list.slice(0, shown).map(({ item: s, mark }) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => void open(s.id)}
                disabled={opening !== null}
                aria-busy={opening === s.id}
                className={`w-full rounded-lg border-2 bg-card p-4 text-left transition-[transform,translate,scale] duration-fast ease-snappy hover:-translate-y-0.5 active:translate-y-px active:hard-shadow-none disabled:hover:translate-y-0 motion-reduce:hover:translate-y-0 sm:p-5 ${mark === "done" && !arranged.recycled ? "border-border" : "border-border hard-shadow-sm"}`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">Station {s.number}</span>
                  <CaseMarkTag mark={mark} />
                </span>
                <span className="block text-base font-semibold">{s.title}</span>
                <span className="mt-1 block text-small text-muted-foreground">{s.task}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-caption text-muted-foreground">
                  <Timer className="size-3.5" aria-hidden /> {opening === s.id ? "Opening..." : mark === "started" ? "Carry on" : `${Math.round(s.duration_seconds / 60)} minutes`}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {shown < arranged.list.length ? (
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="min-h-11 w-full rounded-lg border-2 border-dashed border-border bg-card p-3 text-center text-small font-semibold text-muted-foreground"
          >
            Show more stations
          </button>
        ) : null}
      </div>
    );
  }

  if (phase === "active") {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border-2 border-border bg-card p-5 hard-shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <span className="min-w-0 text-caption font-semibold uppercase tracking-wider text-muted-foreground [overflow-wrap:anywhere]">Station {stationNumber} · {station.title}</span>
            <span
              key={left === 60 || left === 30 ? left : "clock"}
              role="timer"
              aria-label={`${leftText} left`}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-md border-2 border-foreground px-2 py-0.5 font-pix text-h3 tabular-nums",
                left <= 60 ? "bg-foreground text-background" : "bg-card",
                (left === 60 || left === 30) && mo.bump,
              )}
            >
              <Timer className="size-4" aria-hidden />
              {leftText}
            </span>
          </div>
          <SrStatus>{spokenLeft}</SrStatus>
          {station.setting ? <p className="mt-3 text-small text-muted-foreground">{station.setting}</p> : null}
          <p ref={taskRef} tabIndex={-1} className={cn("mt-3 rounded-sm text-base font-medium", FOCUS_BLOCK)}>
            {station.task}
          </p>
          <OnceHint id="osce-speak" className="mt-2 flex items-center gap-1 text-caption text-muted-foreground">
            <Mic className="size-3.5" aria-hidden /> Speak your station: delivery is what&apos;s being assessed.
          </OnceHint>

          {webSttSupported() ? (
            <div className="mt-3 rounded-lg border-2 border-border bg-background p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-small font-medium text-foreground">
                  {recording ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="size-2.5 animate-pulse rounded-full bg-status-alert-bg" aria-hidden />
                      Recording…
                    </span>
                  ) : spoken ? (
                    "Captured: speak again to add"
                  ) : (
                    "Record your spoken response"
                  )}
                </span>
                <button
                  type="button"
                  onClick={toggleVoice}
                  aria-pressed={recording}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border-2 border-foreground px-3 py-1.5 text-caption font-semibold transition-transform active:translate-y-px ${
                    recording ? "bg-status-alert-bg text-destructive" : "bg-secondary text-foreground"
                  }`}
                >
                  {recording ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
                  {recording ? "Stop" : "Record"}
                </button>
              </div>
              {spoken ? (
                <p className="mt-2 min-w-0 break-words rounded-md border border-border bg-card p-2 text-small leading-relaxed text-muted-foreground">
                  {spoken}
                </p>
              ) : null}
              <MicNote />
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => { setPhase("selfassess"); haptic("tap"); }}
            className="mt-4 min-h-11 w-full rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px active:hard-shadow-none sm:w-auto"
          >
            I&apos;m done: self-assess
          </button>
        </div>
      </div>
    );
  }

  // selfassess
  return (
    <div className={cn("space-y-4 rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5", mo.settle)}>
      {timedOut ? (
        <p role="status" className="flex items-center gap-2 text-small font-semibold">
          <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 border-foreground bg-foreground text-background", mo.knock)}>
            <Timer className="size-4" />
          </span>
          Time is up.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 ref={assessRef} tabIndex={-1} className={cn("rounded-sm text-base font-semibold", FOCUS_BLOCK)}>
          Self-assess the checklist
        </h2>
        <span className="text-numeric text-small">{mm}:{ss} used</span>
      </div>
      <ul className="space-y-2">
        {station.checklist.map((c) => (
          <li key={c.item}>
            <label className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-md border bg-background px-3 py-2 text-small transition-colors duration-fast has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring", checked[c.item] ? "border-foreground" : "border-border")}>
              <input
                type="checkbox"
                checked={!!checked[c.item]}
                onChange={() => toggleItem(c.item)}
                className="size-5 shrink-0 accent-[var(--foreground)]"
              />
              <span className="min-w-0 flex-1">{c.item}</span>
              {c.weight >= 2 ? <span className="shrink-0 rounded-full border border-foreground px-2 text-caption font-semibold">{c.weight >= 3 ? "key" : "x2"}</span> : null}
            </label>
          </li>
        ))}
      </ul>

      <div>
        <p id="osce-global" className="text-small font-medium">{station.global_rating.label}</p>
        <div role="group" aria-labelledby="osce-global" className="mt-2 flex gap-1.5">
          {Array.from({ length: station.global_rating.max }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setSelfGlobal(i + 1); haptic("tap"); }}
              aria-pressed={selfGlobal === i + 1}
              className={`min-h-11 flex-1 rounded-md border-2 px-2 py-1.5 text-small font-semibold transition-transform active:translate-y-px ${
                selfGlobal === i + 1 ? "border-foreground bg-primary text-primary-foreground" : "border-border bg-background text-foreground"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <StationDebrief station={station} debrief={debrief?.id === station.id ? debrief : null} />

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg border-2 border-border bg-background p-3">
          <p className="text-caption text-muted-foreground">Checklist</p>
          <p className="mt-0.5 text-base font-semibold text-numeric">{Math.round(frac * 100)}%</p>
          <p className="mt-1 text-caption text-muted-foreground">
            {checklistWithDone.filter((c) => c.done).length} of {checklistWithDone.length} done
          </p>
        </div>
        <div className="rounded-lg border-2 border-border bg-background p-3">
          <p className="text-caption text-muted-foreground">Global rating</p>
          <p className="mt-0.5 text-base font-semibold text-numeric">
            {selfGlobal || "-"}{selfGlobal ? `/${station.global_rating.max}` : ""}
          </p>
          <p className="mt-1 text-caption text-muted-foreground">
            {selfGlobal ? "your overall call" : "pick above"}
          </p>
        </div>
        <div className="rounded-lg border-2 border-border bg-background p-3">
          <p className="text-caption text-muted-foreground">Overall</p>
          <p className="mt-0.5 text-base font-semibold text-numeric">
            {selfGlobal ? `${Math.round(composite * 100)}%` : "-"}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={async () => {
          if (saving) return;
          setSaving(true);
          if (!done) {
            // The finish sticker: happy or sad by the checklist score.
            showEndReaction(moodForScore(checklistWithDone.filter((c) => c.done).length, checklistWithDone.length));
            noteAnswer("osce", station.id, composite >= 0.6);
            // Credit the station's competencies into the Skills Passport once.
            const keys = OSCE_COMPETENCY_KEYS[station.id] ?? ["clinical_interviewing"];
            void trySave(() => recordCompetencyEvent("osce", keys, selfGlobal || Math.round(frac * 5), `OSCE: ${station.title}`), "Skills Passport credit");
            // Persist the attempt (checklist + global rating + composite) so
            // /admin/osce-review and weak-spots can read per-station history.
            if (startedAt) {
              const completedAt = new Date();
              const payload = buildOsceAttemptPayload(station, checked, selfGlobal || Math.round(frac * 5), startedAt, completedAt);
              await trySave(
                () =>
                  fetch("/api/practice/osce/attempt", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                  }),
                "OSCE attempt",
              );
            }
          }
          setDone(true);
          setPhase("choose");
          clearCaseProgress("osce", station.id);
          haptic("success");
          setSaving(false);
        }}
        className="min-h-12 w-full rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px active:hard-shadow-none disabled:opacity-60"
      >
        {saving ? "Saving…" : done ? "Practise another station" : "Save & pick another"}
      </button>
    </div>
  );
}

/** After the station: the role player's side (with what they only said when asked) and a strong performance. */
function StationDebrief({ station: start, debrief }: { station: OsceStart; debrief: OsceDebrief | null }) {
  const station = { ...start, ...debrief };
  const who = station.role === "relative" ? "The relative's side" : station.role === "colleague" ? "Your colleague's side" : station.role === "examiner" ? "What the examiner was looking for" : "The patient's side";
  if (!station.role_brief && !station.cues?.length && !station.walk?.length && !station.model_points?.length) return null;
  return (
    <div className="space-y-3">
      {station.role_brief || station.cues?.length ? (
        <details className="rounded-lg border-2 border-border bg-background p-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-small font-semibold">{who}</summary>
          {station.role_brief ? <p className="mt-2 text-small leading-relaxed">{station.role_brief}</p> : null}
          {station.cues?.length ? (
            <>
              <p className="mt-3 text-caption font-semibold">Said only when asked</p>
              <ul className="mt-1 space-y-2">
                {station.cues.map((c, i) => (
                  <li key={i} className="rounded-md border border-border p-2 text-small">
                    <span className="block font-semibold">{c.ask}</span>
                    <span className="block">{c.says}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </details>
      ) : null}
      {station.walk?.length || station.model_points?.length ? (
        <details className="rounded-lg border-2 border-border bg-background p-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-small font-semibold">A strong station, step by step</summary>
          {station.walk?.length ? (
            <ol className="mt-2 space-y-2">
              {station.walk.map((w, i) => (
                <li key={i} className="text-small">
                  <span className="block font-semibold">
                    {i + 1}. {w.step}
                  </span>
                  <span className="block leading-relaxed">{w.say}</span>
                </li>
              ))}
            </ol>
          ) : null}
          {station.model_points?.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-small">
              {station.model_points.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          ) : null}
        </details>
      ) : null}
    </div>
  );
}
