import { Check, MessagesSquare, RotateCcw } from "lucide-react-native";
import { AskHere } from "@/screens/doubts/ask-here";
import * as React from "react";
import { AppState, View } from "react-native";

import { Button, Field, Label, RowsSkeleton, Stone, T } from "@/ds";
import { IconPatch, leave, Page, PlayShell, Tag } from "@/lab/shell";
import { Enter, Press, ProgressRing, RollingNumber, StaggerList, Swap } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/auth";
import { useMe } from "@/api/queries";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";
import { QuietError } from "@/library/kit";
import { isSoon, moveError, play } from "@/practise/api";
import { backLine, comeBackTo, joinAnswer, type KeptAnswer, type KeptInterview, type KeptQuestion, type Stage, type StoredInterview } from "./keep";
import { toast } from "@/ds/toast";

/** GET /prep/interview: a fresh panel (the website's pickPanel). The rubric and model answer come only after answering. */
export type PanelQ = KeptQuestion;
/** `resume`: the interview not finished yet, on any device; `ended`: the last finished ones. An older server sends neither. */
export type PrepInterview = { v: 1; questions: PanelQ[]; saving: boolean; resume?: StoredInterview | null; ended?: string[] };
type Reveal = { modelAnswer: string; mustCover: string[]; redFlags: string[] };
export const interviewKey = ["prep", "interview"] as const;

export type SelfScore = { pct: number; band: "strong" | "okay" | "weak" };
/** The website's selfScore: share of points covered, minus 15 for each slip admitted. */
export function selfScore(mustCover: number, covered: number, redFlags: number): SelfScore {
  const base = mustCover > 0 ? (Math.min(covered, mustCover) / mustCover) * 100 : 0;
  const pct = Math.max(0, Math.min(100, Math.round(base - 15 * Math.max(0, redFlags))));
  return { pct, band: pct >= 75 ? "strong" : pct >= 45 ? "okay" : "weak" };
}
const BAND: Record<SelfScore["band"], string> = { strong: "Strong", okay: "Getting there", weak: "Needs work" };

const bandOf = (pct: number): SelfScore["band"] => (pct >= 75 ? "strong" : pct >= 45 ? "okay" : "weak");
const newId = () => `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
/** Words being typed go to the account at most this often, and when the app is left. */
const SEND_MS = 10_000;
type SaveBack = { saved: boolean };

function Tick({ label, on, onPress, testID }: { label: string; on: boolean; onPress: () => void; testID?: string }) {
  const c = useTheme();
  return (
    <Press testID={testID} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label} feel="select" onPress={onPress} scale={0.98} innerStyle={{ flexDirection: "row", gap: space[3], minHeight: layout.target, alignItems: "center", paddingVertical: space[2], paddingHorizontal: space[3], borderRadius: layout.radius, backgroundColor: on ? c.ink : c.card }}>
      <View style={{ width: 24, height: 24, borderRadius: 8, backgroundColor: c.bg, alignItems: "center", justifyContent: "center" }}>{on ? <Check size={16} color={c.ink} strokeWidth={3} /> : null}</View>
      <T v="small" style={{ flex: 1, color: on ? c.bg : c.ink }}>
        {label}
      </T>
    </Press>
  );
}

/**
 * Mock interview: five questions the way a panel asks them. Answer, take one
 * follow-up, then mark yourself against what a strong answer covers and read
 * one. Speaking the answer aloud first is the point; the box is for notes
 * (the phone keyboard's microphone works here too).
 *
 * Every change is written to the phone at once, so a closed app comes back to
 * the same question with the same words, also with no internet. Finished
 * answers, and the words typed so far, go to the account too, so the website
 * and another phone carry on from the same place.
 */
export function InterviewScreen() {
  const c = useTheme();
  const q = useQuery({ queryKey: interviewKey, queryFn: () => api.get<PrepInterview>("/prep/interview"), staleTime: Infinity, gcTime: 0 });
  const userId = useMe().data?.id;
  const draft = userId ? `${userId}:interview` : null;
  const [panel, setPanel] = React.useState<PanelQ[]>([]);
  const [sessionId, setSessionId] = React.useState(newId);
  const [resumed, setResumed] = React.useState(false);
  /** The kept copy was looked at: from here a new interview may start. */
  const [looked, setLooked] = React.useState(false);
  const [reveal, setReveal] = React.useState<Reveal | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [kept, setKept] = React.useState<{ saved: boolean; score: number } | null>(null);
  const [closing, setClosing] = React.useState(false);
  const [idx, setIdx] = React.useState(-1);
  const [stage, setStage] = React.useState<Stage>("answer");
  const [main, setMain] = React.useState("");
  const [follow, setFollow] = React.useState("");
  const [covered, setCovered] = React.useState<string[]>([]);
  const [flags, setFlags] = React.useState<string[]>([]);
  const [done, setDone] = React.useState<KeptAnswer[]>([]);
  // Finished answers the account already has.
  const stored = React.useRef(new Set<string>());
  const cur = panel[idx];
  const saving = q.data?.saving;
  const flip = (list: string[], set: (v: string[]) => void, x: string) => set(list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const blank = () => {
    setMain("");
    setFollow("");
    setCovered([]);
    setFlags([]);
    setReveal(null);
    setStage("answer");
  };
  const start = () => {
    if (!q.data) return;
    stored.current = new Set();
    setPanel(q.data.questions);
    setSessionId(newId());
    setDone([]);
    setKept(null);
    setResumed(false);
    blank();
    setIdx(0);
  };
  /** "Start again": what was finished is closed with its score, and a new set of questions begins. */
  const startAgain = () => {
    if (saving !== false) void play<SaveBack>("prep", "interviewFinish", { sessionId }).catch(() => undefined);
    if (draft) void clearDraft(draft);
    if (q.data) return start();
    setIdx(-1);
    blank();
    void q.refetch();
  };

  /** Send the finished answers the account lacks, then close the interview. The phone's copy goes only once that worked. */
  const finish = async (list: KeptAnswer[], session: string, questions: PanelQ[]) => {
    setClosing(true);
    await closeRound(list, session, questions).finally(() => setClosing(false));
  };
  const closeRound = async (list: KeptAnswer[], session: string, questions: PanelQ[]) => {
    try {
      const ids = questions.map((x) => x.id);
      for (const d of list) if (!stored.current.has(d.id)) await keepAnswer(session, d, ids);
      setKept(await play<{ saved: boolean; score: number }>("prep", "interviewFinish", { sessionId: session }));
    } catch (e) {
      // A server from before each answer was saved: the whole round in one go.
      if (!isSoon(e)) return toast.show(moveError(e));
      try {
        setKept(await play<{ saved: boolean; score: number }>("prep", "interviewSave", { items: list.map((d) => ({ id: d.id, answer: d.answer.slice(0, 6000), covered: d.covered, flags: d.flags })) }));
      } catch (e2) {
        return toast.show(moveError(e2));
      }
    }
    if (draft) await clearDraft(draft);
  };
  const keepAnswer = async (session: string, d: KeptAnswer, ids: string[]) => {
    const r = await play<SaveBack>("prep", "interviewKeep", { sessionId: session, questionId: d.id, answer: d.answer.slice(0, 6000), covered: d.covered, flags: d.flags, panel: ids });
    if (!r.saved) throw new Error("not saved");
    stored.current.add(d.id);
  };

  // Opened again: the same question, with everything typed.
  const settled = q.isSuccess || q.isError || q.fetchStatus === "paused";
  const comeBack = React.useEffectEvent((raw: unknown) => {
    setLooked(true);
    if (idx >= 0) return;
    const theirs = q.data?.resume ?? null;
    const k = comeBackTo(raw, theirs, q.data?.ended ?? []);
    if (!k) return;
    if (theirs?.sessionId === k.sessionId) stored.current = new Set(theirs.items.filter((x) => !x.open).map((x) => x.id));
    setPanel(k.questions);
    setSessionId(k.sessionId);
    setDone(k.done);
    setIdx(k.i);
    if (k.i >= k.questions.length) {
      if (saving !== false) void finish(k.done, k.sessionId, k.questions);
      return;
    }
    setMain(k.main);
    setFollow(k.follow);
    setCovered(k.covered);
    setFlags(k.flags);
    setStage(k.stage === "check" ? (k.follow ? "follow" : "answer") : k.stage);
    setResumed(true);
    // The marking list is not kept on the phone: it is asked for again.
    if (k.stage === "check") void toCheck(k.questions[k.i]!.id);
  });
  React.useEffect(() => {
    if (!draft || !settled || looked) return;
    let live = true;
    void loadDraft(draft).then((d) => {
      if (live) comeBack(d);
    });
    return () => {
      live = false;
    };
  }, [draft, settled, looked]);

  // On the phone at every change (kept is set once it is safely on the account).
  React.useEffect(() => {
    if (!draft || idx < 0 || !panel.length || kept) return;
    void saveDraft(draft, { sessionId, at: Date.now(), questions: panel, done, i: Math.min(idx, panel.length), stage, main, follow, covered, flags, feedback: null } satisfies KeptInterview);
  }, [draft, idx, panel, kept, sessionId, done, stage, main, follow, covered, flags]);

  // On the account every few seconds while typing, and when the app or the screen is left.
  const sent = React.useRef("");
  const wordsNow = () => {
    const words = joinAnswer(main, follow);
    if (saving === false || !cur || !words || sent.current === cur.id + words) return;
    sent.current = cur.id + words;
    void play("prep", "interviewKeep", { sessionId, questionId: cur.id, answer: words.slice(0, 6000), covered: [], flags: [], panel: panel.map((x) => x.id), open: true }).catch(() => {
      sent.current = "";
    });
  };
  const sendWords = React.useEffectEvent(wordsNow);
  React.useEffect(() => {
    const id = setInterval(() => sendWords(), SEND_MS);
    const sub = AppState.addEventListener("change", (x) => {
      if (x !== "active") sendWords();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);
  const close = () => {
    wordsNow();
    leave("/prep");
  };

  if (idx < 0 && (!q.data || !looked))
    return (
      <Page testID="interview" home="/prep" title="Mock interview" area="practise">
        {q.isError ? <QuietError what="the interview" error={q.error} onRetry={() => void q.refetch()} testID="interview-error" /> : <RowsSkeleton />}
      </Page>
    );

  if (idx < 0)
    return (
      <Page testID="interview" home="/prep" title="Mock interview" lead="Five questions, the way a panel asks them." area="practise" footer={<Button label="Start the interview" testID="interview-start" disabled={!q.data?.questions.length} onPress={start} />}>
        <Enter i={0}>
          <Stone pad={space[5]}>
            <View style={{ gap: space[4] }}>
              <IconPatch icon={MessagesSquare} />
              {["Say your answer out loud, then note the main points.", "Take one follow-up, as a panel would ask.", "Mark yourself against what a strong answer covers, and read one."].map((s, n) => (
                <View key={s} style={{ flexDirection: "row", gap: space[3] }}>
                  <T v="bodyStrong" tone="muted" num style={{ width: 16 }}>
                    {n + 1}
                  </T>
                  <T style={{ flex: 1 }}>{s}</T>
                </View>
              ))}
            </View>
          </Stone>
        </Enter>
        <Enter i={1}>
          <View style={{ gap: space[2] }}>
            <Label>This round</Label>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], paddingHorizontal: space[1] }}>
              {(q.data?.questions ?? []).map((p) => (
                <Tag key={p.id} onLayer>
                  {p.category}
                </Tag>
              ))}
            </View>
            <T v="small" tone="muted" style={{ paddingHorizontal: space[1] }}>
              About 15 minutes. Stop at any point and carry on later.
            </T>
          </View>
        </Enter>
      </Page>
    );

  if (!cur) {
    const avg = done.length ? Math.round(done.reduce((a, d) => a + d.pct, 0) / done.length) : 0;
    return (
      <PlayShell
        testID="interview-result"
        title="Mock interview"
        onClose={() => leave("/prep")}
        footer={
          <>
            <Button label="Done" testID="interview-done" onPress={() => leave("/prep")} />
            <Button
              kind="quiet"
              label="Another round"
              testID="interview-again"
              onPress={() => {
                if (draft) void clearDraft(draft);
                setIdx(-1);
                setKept(null);
                void q.refetch();
              }}
            />
          </>
        }
      >
        <Enter i={0}>
          <Stone pad={space[5]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space[4] }}>
              <ProgressRing pct={avg} size={72} stroke={7} label={`${avg} percent`} />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: 2 }}>
                  <RollingNumber value={avg} v="display" testID="interview-score" />
                  <T v="h2">%</T>
                </View>
                <T v="small" tone="muted">
                  By your own marking, across {done.length} {done.length === 1 ? "question" : "questions"}.
                </T>
              </View>
            </View>
          </Stone>
        </Enter>
        <View style={{ gap: space[2] }}>
          <Label>Question by question</Label>
          <StaggerList style={{ gap: space[2] }}>
            {done.map((d) => (
              <Stone key={d.id}>
                <View style={{ gap: space[1] }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space[2] }}>
                    <T v="caption" tone="muted">
                      {panel.find((x) => x.id === d.id)?.category}
                    </T>
                    <T v="caption" num>{`${BAND[bandOf(d.pct)]} · ${d.pct}%`}</T>
                  </View>
                  <T v="bodyStrong">{panel.find((x) => x.id === d.id)?.question}</T>
                </View>
              </Stone>
            ))}
          </StaggerList>
        </View>
        <T v="small" tone="muted" style={{ paddingHorizontal: space[1] }}>
          {kept?.saved ? "Saved to your progress." : q.data?.saving === false ? "A practice round: staff rounds are not saved." : closing ? "Saving." : "Not saved yet. It is kept on this phone and saved when you open the interview with internet."}
        </T>
      </PlayShell>
    );
  }

  const followUp = cur.followUp;
  const score = selfScore(reveal?.mustCover.length ?? 0, covered.length, flags.length);
  // The rubric and the model answer come from the server only after the answer is written.
  async function toCheck(id = cur!.id) {
    setBusy(true);
    try {
      const r = await play<Reveal | { error: string }>("prep", "interviewReveal", id);
      if ("error" in r) toast.show(r.error);
      else {
        setReveal(r);
        setStage("check");
      }
    } catch (e) {
      toast.show(moveError(e));
    } finally {
      setBusy(false);
    }
  }
  const next = () => {
    const one: KeptAnswer = { id: cur.id, answer: joinAnswer(main, follow), covered, flags, feedback: null, pct: score.pct };
    const all = [...done.filter((d) => d.id !== cur.id), one];
    setDone(all);
    const at = panel.findIndex((x) => !all.some((d) => d.id === x.id));
    if (saving !== false) {
      if (at < 0) void finish(all, sessionId, panel);
      // No internet: it stays on the phone and goes with the last one.
      else void keepAnswer(sessionId, one, panel.map((x) => x.id)).catch(() => undefined);
    }
    blank();
    setIdx(at < 0 ? panel.length : at);
  };
  const footer =
    stage === "answer" ? (
      <Button label={followUp ? "Next: the follow-up" : "Mark my answer"} testID="interview-next" disabled={main.trim().length < 3} busy={busy && !followUp} onPress={() => (followUp ? setStage("follow") : void toCheck())} />
    ) : stage === "follow" ? (
      <Button label="Mark my answer" testID="interview-mark" busy={busy} onPress={() => toCheck()} />
    ) : (
      <Button kind="ink" label={done.filter((d) => d.id !== cur.id).length >= panel.length - 1 ? "See how it went" : "Next question"} testID="interview-continue" onPress={next} />
    );
  return (
    <PlayShell testID="interview-run" done={idx + (stage === "check" ? 1 : 0)} total={panel.length} onClose={close} footer={footer}>
      {resumed ? (
        <View testID="interview-back-again" style={{ gap: space[1] }}>
          <T v="small">{backLine(q.data?.resume?.topped && q.data.resume.sessionId === sessionId)}</T>
          <Button kind="text" label="Start again" icon={<RotateCcw size={18} color={c.link} />} onPress={startAgain} testID="interview-restart" />
        </View>
      ) : null}
      <Swap k={`${cur.id}-${stage}`} dir={1} style={{ gap: space[4] }}>
        <Tag onLayer>{cur.category}</Tag>
        {stage === "answer" ? (
          <>
            <T v="h2" accessibilityRole="header">
              {cur.question}
            </T>
            <Field label="Your answer, in points" hint="Say it out loud first. Two minutes is about right." area value={main} onChangeText={setMain} maxLength={2000} testID="interview-answer" />
          </>
        ) : stage === "follow" ? (
          <>
            <T v="small" tone="muted">
              {cur.question}
            </T>
            <View style={{ gap: space[1] }}>
              <Label>The panel follows up</Label>
              <T v="h2" accessibilityRole="header">
                {followUp}
              </T>
            </View>
            <Field label="Your answer, in points" area value={follow} onChangeText={setFollow} maxLength={1200} testID="interview-follow" />
          </>
        ) : (
          <>
            <T v="h3">{cur.question}</T>
            <View style={{ gap: space[2] }}>
              <Label>Tick what your answer covered</Label>
              {(reveal?.mustCover ?? []).map((x, n) => (
                <Tick key={x} testID={`cover-${n}`} label={x} on={covered.includes(x)} onPress={() => flip(covered, setCovered, x)} />
              ))}
            </View>
            {reveal?.redFlags.length ? (
              <View style={{ gap: space[2] }}>
                <Label>Be honest: did any of these slip in?</Label>
                {reveal.redFlags.map((x, n) => (
                  <Tick key={x} testID={`flag-${n}`} label={x} on={flags.includes(x)} onPress={() => flip(flags, setFlags, x)} />
                ))}
              </View>
            ) : null}
            <Stone>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <T v="bodyStrong">{BAND[score.band]}</T>
                <RollingNumber value={score.pct} suffix="%" v="h2" testID="interview-self" />
              </View>
            </Stone>
            <View style={{ gap: space[2] }}>
              <Label>A strong answer</Label>
              <T v="reading" style={{ paddingHorizontal: space[1] }}>
                {reveal?.modelAnswer}
              </T>
              <AskHere key={cur.id} place={{ at: "quiz", page: "Mock interview", path: "/prep/interview", q: { key: `interview:${cur.id}`, text: cur.question } }} />
            </View>
          </>
        )}
      </Swap>
    </PlayShell>
  );
}
