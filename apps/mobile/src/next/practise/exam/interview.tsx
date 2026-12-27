import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { AppState, View } from "react-native";

import { api, useSession } from "@/auth";
import { backLine, comeBackTo, joinAnswer, type KeptAnswer, type KeptInterview, type KeptQuestion, type Stage as Part, type StoredInterview } from "@/interview/keep";
import { selfScore } from "@/interview/score";
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts";
import { haptic } from "@/lib/haptics";
import { isSoon, moveError, play } from "@/practise/api";
import { Blocks, Button, Facts, Field, goBack, Group, Lines, Notice, Quiet, Row, say, Stack, T, Tick } from "../kit";
import { Big, Coming, End, Play, Say, Stage } from "../stage";
import { AskAbout } from "../ways";

type Start = { v: 1; questions: KeptQuestion[]; saving: boolean; resume?: StoredInterview | null; ended?: string[] };
type Reveal = { modelAnswer: string; mustCover: string[]; redFlags: string[] };
type SaveBack = { saved: boolean };
const TITLE = "Mock interview";
const HOME = "/prep";
const SEND_MS = 10_000;
const newId = () => `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
const bandOf = (pct: number) => (pct >= 75 ? "Strong" : pct >= 45 ? "On the way" : "Needs work");

/**
 * Five questions as a panel asks them. Say it aloud, note the points, take one more question, then mark yourself.
 * Every change is on the phone at once and goes to the account too, so it goes on from any device.
 */
export function Interview() {
  const q = useQuery({ queryKey: ["prep", "interview"], queryFn: () => api.get<Start>("/prep/interview"), staleTime: Infinity, gcTime: 0 });
  const user = useSession((s) => s.me?.id ?? null);
  const draft = user ? `${user}:interview` : null;
  const [panel, setPanel] = React.useState<KeptQuestion[]>([]);
  const [session, setSession] = React.useState(newId);
  const [resumed, setResumed] = React.useState(false);
  const [looked, setLooked] = React.useState(false);
  const [reveal, setReveal] = React.useState<Reveal | null>(null);
  const [kept, setKept] = React.useState<{ saved: boolean } | null>(null);
  const [idx, setIdx] = React.useState(-1);
  const [part, setPart] = React.useState<Part>("answer");
  const [main, setMain] = React.useState("");
  const [follow, setFollow] = React.useState("");
  const [covered, setCovered] = React.useState<string[]>([]);
  const [flags, setFlags] = React.useState<string[]>([]);
  const [done, setDone] = React.useState<KeptAnswer[]>([]);
  /** Finished answers the account already has. */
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
    setPart("answer");
  };
  const start = () => {
    if (!q.data) return;
    stored.current = new Set();
    setPanel(q.data.questions);
    setSession(newId());
    setDone([]);
    setKept(null);
    setResumed(false);
    blank();
    setIdx(0);
  };
  const again = () => {
    if (saving !== false) void play<SaveBack>("prep", "interviewFinish", { sessionId: session }).catch(() => undefined);
    if (draft) void clearDraft(draft);
    setIdx(-1);
    setKept(null);
    blank();
    void q.refetch();
  };
  const keepAnswer = async (id: string, d: KeptAnswer, ids: string[]) => {
    const r = await play<SaveBack>("prep", "interviewKeep", { sessionId: id, questionId: d.id, answer: d.answer.slice(0, 6000), covered: d.covered, flags: d.flags, panel: ids });
    if (!r.saved) throw new Error("not saved");
    stored.current.add(d.id);
  };
  /** What the account lacks goes first, then the interview is closed. The phone's copy is cleared only once that worked. */
  const finish = async (list: KeptAnswer[], id: string, questions: KeptQuestion[]) => {
    try {
      const ids = questions.map((x) => x.id);
      for (const d of list) if (!stored.current.has(d.id)) await keepAnswer(id, d, ids);
      setKept(await play<{ saved: boolean }>("prep", "interviewFinish", { sessionId: id }));
    } catch (e) {
      // A server from before each answer was saved: the whole round at once.
      if (!isSoon(e)) return say(moveError(e));
      try {
        setKept(await play<{ saved: boolean }>("prep", "interviewSave", { items: list.map((d) => ({ id: d.id, answer: d.answer.slice(0, 6000), covered: d.covered, flags: d.flags })) }));
      } catch (e2) {
        return say(moveError(e2));
      }
    }
    if (draft) await clearDraft(draft);
  };
  const toCheck = async (id: string) => {
    try {
      const r = await play<Reveal | { error: string }>("prep", "interviewReveal", id);
      if ("error" in r) {
        say(r.error);
        return false;
      }
      setReveal(r);
      setPart("check");
    } catch (e) {
      say(moveError(e));
      return false;
    }
  };

  const settled = q.isSuccess || q.isError || q.fetchStatus === "paused";
  const comeBack = React.useEffectEvent((raw: unknown) => {
    setLooked(true);
    if (idx >= 0) return;
    const theirs = q.data?.resume ?? null;
    const k = comeBackTo(raw, theirs, q.data?.ended ?? []);
    if (!k) return;
    if (theirs?.sessionId === k.sessionId) stored.current = new Set(theirs.items.filter((x) => !x.open).map((x) => x.id));
    setPanel(k.questions);
    setSession(k.sessionId);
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
    setPart(k.stage === "check" ? (k.follow ? "follow" : "answer") : k.stage);
    setResumed(true);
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
  React.useEffect(() => {
    if (!draft || idx < 0 || !panel.length || kept) return;
    void saveDraft(draft, { sessionId: session, at: Date.now(), questions: panel, done, i: Math.min(idx, panel.length), stage: part, main, follow, covered, flags, feedback: null } satisfies KeptInterview);
  }, [draft, idx, panel, kept, session, done, part, main, follow, covered, flags]);
  const sent = React.useRef("");
  const wordsNow = () => {
    const words = joinAnswer(main, follow);
    if (saving === false || !cur || !words || sent.current === cur.id + words) return;
    sent.current = cur.id + words;
    void play("prep", "interviewKeep", { sessionId: session, questionId: cur.id, answer: words.slice(0, 6000), covered: [], flags: [], panel: panel.map((x) => x.id), open: true }).catch(() => {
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
    goBack(HOME);
  };

  if (idx < 0 && (!q.data || !looked)) return <Coming title={TITLE} error={q.isError ? q.error : undefined} onRetry={() => void q.refetch()} onBack={close} />;
  if (idx < 0)
    return (
      <Play
        testID="interview"
        dock={
          <Button icon="play" off={q.data?.questions.length ? false : "No questions yet"} onPress={start} testID="start">
            Start the interview
          </Button>
        }
        stage={
          <Stage title={TITLE} onBack={close}>
            <Big>Five questions from a panel</Big>
            <T v="lead">About 15 minutes. You can stop and go on later.</T>
          </Stage>
        }
      >
        <Say title="How it goes">
          <Lines items={["Say your answer aloud. Then note the main points.", "One more question comes, as from a real panel.", "Mark yourself against a strong answer, and read it."]} />
        </Say>
        <Facts items={[{ icon: "list", text: [...new Set((q.data?.questions ?? []).map((x) => x.category))].join(", ") }]} />
      </Play>
    );
  if (!cur) {
    const avg = done.length ? Math.round(done.reduce((a, d) => a + d.pct, 0) / done.length) : 0;
    return (
      <End title="The interview is over" score={String(avg)} right={avg} of={100} line={`of 100, by your own marks. ${bandOf(avg)}.`} againWord="Another interview" onAgain={again} onDone={() => goBack(HOME)} testID="interview-end">
        {kept?.saved || saving === false ? null : <Notice tone="careful">It is kept on this phone and goes to us when there is internet.</Notice>}
        <Group title="Question by question">
          {done.map((d) => (
            <Row key={d.id} icon={d.pct >= 75 ? "check" : "refresh"} title={panel.find((x) => x.id === d.id)?.question ?? ""} sub={`${bandOf(d.pct)}, ${d.pct} of 100`} />
          ))}
        </Group>
      </End>
    );
  }
  const score = selfScore(reveal?.mustCover.length ?? 0, covered.length, flags.length);
  const next = () => {
    const one: KeptAnswer = { id: cur.id, answer: joinAnswer(main, follow), covered, flags, feedback: null, pct: score.pct };
    const all = [...done.filter((d) => d.id !== cur.id), one];
    haptic.success();
    setDone(all);
    const at = panel.findIndex((x) => !all.some((d) => d.id === x.id));
    if (saving !== false) {
      if (at < 0) void finish(all, session, panel);
      // Without internet it stays on the phone and goes with the last one.
      else void keepAnswer(session, one, panel.map((x) => x.id)).catch(() => undefined);
    }
    blank();
    setResumed(false);
    setIdx(at < 0 ? panel.length : at);
  };
  const last = done.filter((d) => d.id !== cur.id).length >= panel.length - 1;
  return (
    <Play
      testID="interview"
      at={`${cur.id}-${part}`}
      dock={
        part === "answer" ? (
          <Button icon={cur.followUp ? "next" : "check"} off={main.trim().length < 3 ? "Note a few points first" : false} onPress={() => (cur.followUp ? setPart("follow") : toCheck(cur.id))} testID="next">
            {cur.followUp ? "They ask one more" : "Check my answer"}
          </Button>
        ) : part === "follow" ? (
          <Button icon="check" onPress={() => toCheck(cur.id)} testID="check">
            Check my answer
          </Button>
        ) : (
          <Button icon="next" onPress={next} testID="next">
            {last ? "See how it went" : "Next question"}
          </Button>
        )
      }
      stage={
        <Stage
          title={TITLE}
          count={`${idx + 1} of ${panel.length}`}
          onBack={close}
          low={part === "check"}
          top={
            <View style={{ flexDirection: "row", marginTop: 4 }}>
              <Blocks kind="points" of={panel.length} done={idx + (part === "check" ? 1 : 0)} />
            </View>
          }
        >
          <T v="lead">{part === "follow" ? "They want to know more" : cur.category}</T>
          <Big much={part === "check" ? 0.18 : 0.27} testID="question">{part === "follow" ? (cur.followUp ?? "") : cur.question}</Big>
        </Stage>
      }
    >
      {resumed ? (
        <Stack gap={8}>
          <Notice>{backLine(q.data?.resume?.topped && q.data.resume.sessionId === session)}</Notice>
          <Quiet icon="refresh" onPress={again} testID="again">
            Start a new one
          </Quiet>
        </Stack>
      ) : null}
      {part === "answer" ? (
        <>
          <Facts items={[{ icon: "mic", text: "Say it aloud first. Two minutes is right." }]} />
          <Field label="Your main points" lines={5} max={2000} value={main} onChange={setMain} testID="answer-box" />
        </>
      ) : part === "follow" ? (
        <>
          <T tone="soft">{cur.question}</T>
          <Field label="Your main points" lines={4} max={1200} value={follow} onChange={setFollow} testID="follow-box" />
        </>
      ) : (
        <>
          <T v="h3">What did you say?</T>
          <Stack gap={6}>
            {(reveal?.mustCover ?? []).map((x, i) => (
              <Tick key={x} on={covered.includes(x)} title={x} onPress={() => flip(covered, setCovered, x)} testID={`cover-${i}`} />
            ))}
          </Stack>
          {reveal?.redFlags.length ? (
            <>
              <T v="h3">Did one of these slip in?</T>
              <Stack gap={6}>
                {reveal.redFlags.map((x, i) => (
                  <Tick key={x} on={flags.includes(x)} title={x} onPress={() => flip(flags, setFlags, x)} testID={`slip-${i}`} />
                ))}
              </Stack>
            </>
          ) : null}
          <Facts items={[{ icon: "trophy", text: `${score.pct} of 100. ${bandOf(score.pct)}` }]} />
          <Say title="Your points" text={joinAnswer(main, follow)} />
          <Say title="A strong answer" text={reveal?.modelAnswer} testID="strong" />
          <AskAbout place={{ at: "quiz", page: TITLE, path: "/prep/interview", q: { key: `interview:${cur.id}`, text: cur.question } }} />
        </>
      )}
    </Play>
  );
}
