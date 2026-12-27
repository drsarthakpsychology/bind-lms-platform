import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Image, View } from "react-native";

import type { Block } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { api } from "@/auth";
import { haptic } from "@/lib/haptics";
import { changed } from "@/next/connections";
import { noteAnswers, useRead } from "@/practise/api";
import { checkPoints, markWords, type PointCheck } from "@/practise/prep/key-words";
import { firstCheck, openCheck } from "@/practise/prep/open-check";
import { historyItem, PHOTO_MAX, scoreOf, verdictOf, wordsIn, type Mark, type SelfCheck, type WrittenKind } from "@/practise/prep/written";
import { addPhoto, sendTry, useWritten } from "@/practise/prep/written-store";
import { plainText } from "@/study/inline";
import { Beside, Blocks, BlueCard, Button, Card, Facts, Field, goBack, Group, Huge, Lines, Load, Notice, open, Panel, PhotoPicker, Picker, Press, Quiet, radius, Row, say, Screen, Segmented, Stack, StepLine, T, Tick, useLook, useRoom } from "../kit";
import { mmss } from "../clock";
import { Big, Coming, Fault, Known, Play, Say, Stage } from "../stage";
import { AskAbout, openWeb } from "../ways";
import { AnswerText } from "./answer-text";

const enc = encodeURIComponent;
type One = { kind: WrittenKind; id: string; question: string; marks: number; subjectTitle: string };
type Mine = One & { tries: number; first: Mark | null; last: Mark | null; writing: boolean };
type Home = { kind: WrittenKind; subjects: { id: string; title: string; topics: { id: string; title: string }[] }[]; due: One[]; mine: Mine[]; starters?: One[] };
type Item = { kind: WrittenKind; shape: "long" | "lines" | "line" | "points"; id: string; subjectTitle: string; question: string; marks: number; plan: string[]; points: string[]; pointMarks: number[]; pitfalls: string[]; study: { href: string; label: string } | null };
type Teacher = { n: number; status: "sent" | "marked"; ticks: number[] | null; comment: string | null };
type Question = { item: Item; minutes: number; sections: { heading: string | null; blocks: Block[]; covers: number[] }[]; tries: unknown[]; reviews: Teacher[]; photoUrls: Record<string, string> };

const num = (n: number) => String(Math.round(n * 10) / 10);
const markWord = (n: number) => `${num(n)} ${n === 1 ? "mark" : "marks"}`;
const scoreFor = (item: Item, ticks: Iterable<number>) => Math.min(item.marks, scoreOf(item.pointMarks, ticks));
const pathOf = (kind: WrittenKind, id: string, more = "") => `/prep/written?kind=${kind}&id=${enc(id)}${more}`;
const linesOf = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const SIZE: Record<WrittenKind, { id: string; title: string }[]> = {
  long: [{ id: "", title: "Any length" }, { id: "10", title: "10 marks" }, { id: "15", title: "15 marks" }, { id: "20", title: "20 marks" }],
  short: [{ id: "", title: "A mix" }, { id: "line", title: "One line" }, { id: "lines", title: "3 to 5 lines" }, { id: "points", title: "5 key points" }],
};
function progress(m: Pick<Mine, "first" | "last" | "writing" | "tries">): string {
  const part = (x: Mark | null) => (x && x.total ? `${x.covered} of ${x.total}` : null);
  const a = part(m.first);
  const b = part(m.last);
  if (!b) return m.writing ? "Not checked yet" : "Checked";
  return m.tries > 1 && a && a !== b ? `First ${a} points, now ${b}` : `${b} points`;
}

/* ----------------------------------------------------------------- choose */

export function Answers({ kind }: { kind: WrittenKind }) {
  const p = useLocalSearchParams<{ subject?: string; topic?: string }>();
  const q = useRead<Home>(`/prep/written?kind=${kind}`);
  const [sub, setSub] = React.useState(p.subject ?? "");
  const [topic, setTopic] = React.useState(p.topic ?? "");
  const [size, setSize] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const subject = q.data?.subjects.find((s) => s.id === sub);
  const part = subject?.topics.find((t) => t.id === topic);
  const long = kind === "long";
  const give = async () => {
    setError(null);
    const filter = `${subject ? `&subject=${enc(subject.id)}` : ""}${part ? `&topic=${enc(part.id)}` : ""}${size ? `&${long ? "marks" : "shape"}=${size}` : ""}`;
    try {
      const r = await api.get<{ id: string | null }>(`/prep/written/open?kind=${kind}${filter}`);
      if (r.id) return open(pathOf(kind, r.id, filter));
      setError("No question fits this. Try another length.");
    } catch (e) {
      setError(messageOf(e));
    }
    return false;
  };
  return (
    <Screen title={long ? "Long answers" : "Short answers"} under={long ? "Plan it, write it, check it, make it better." : "Three minutes each. Then see what you missed."} back="/prep" testID={`answers-${kind}`} onRefresh={q.refetch}>
      <Load q={q} what="the questions" skeleton="blue">
        {(d) => {
          const writing = d.mine.filter((m) => m.writing).slice(0, 5);
          const done = d.mine.filter((m) => !m.writing);
          return (
            <Stack>
              {writing[0] ? (
                <BlueCard icon="pen" kind="You were writing" lead={writing[0].question}>
                  <Button icon="pen" onPress={() => open(pathOf(kind, writing[0]!.id))}>
                    Go on
                  </Button>
                </BlueCard>
              ) : null}
              <Card gap={12} testID="choose">
                <T v="h3">{writing.length ? "Or a new one" : "What should it be about?"}</T>
                <Picker label="Subject" value={sub} options={[{ id: "", title: "Any subject" }, ...d.subjects]} onChange={(v) => (setSub(v), setTopic(""))} testID="subject" />
                {subject && subject.topics.length > 1 ? <Picker label="Topic" value={topic} options={[{ id: "", title: "Any topic" }, ...subject.topics]} onChange={setTopic} testID="topic" /> : null}
                <Picker label={long ? "Length" : "Kind"} value={size} options={SIZE[kind]} onChange={setSize} testID="size" />
                <Fault text={error} />
                <Button icon="pen" soft={!!writing.length} needsNet onPress={give} testID="give">
                  Give me a question
                </Button>
              </Card>
              {writing.length > 1 ? <List title="Begun" list={writing.slice(1)} kind={kind} /> : null}
              {d.due.length ? <List title="Try these again" list={d.due} kind={kind} /> : null}
              {done.length ? <List title="Your answers" list={done} kind={kind} /> : d.starters?.length ? <List title="Or start with one of these" list={d.starters} kind={kind} /> : null}
            </Stack>
          );
        }}
      </Load>
    </Screen>
  );
}
function List({ title, list, kind }: { title: string; list: (One | Mine)[]; kind: WrittenKind }) {
  return (
    <Group title={title}>
      {list.map((m) => (
        <Row key={m.id} icon="pen" title={m.question} sub={"tries" in m ? `${m.subjectTitle}. ${progress(m)}` : m.subjectTitle} to={pathOf(kind, m.id)} testID={`q-${m.id}`} />
      ))}
    </Group>
  );
}

/* --------------------------------------------------------------- one answer */

export function Written() {
  const p = useLocalSearchParams<{ kind?: string; id?: string; subject?: string; topic?: string; marks?: string; shape?: string }>();
  const kind: WrittenKind = p.kind === "short" ? "short" : "long";
  const q = useRead<Question>(`/prep/written/question/${kind}/${enc(p.id ?? "")}`);
  const filter = (["subject", "topic", "marks", "shape"] as const).flatMap((k) => (p[k] ? [`&${k}=${enc(p[k]!)}`] : [])).join("");
  React.useEffect(() => () => changed("practise.round"), []);
  if (!q.data) return <Coming title={kind === "long" ? "Long answer" : "Short answer"} error={q.isError ? q.error : undefined} onRetry={() => void q.refetch()} onBack={() => goBack(`/prep/${kind}`)} />;
  return <Desk key={q.data.item.id} q={q.data} filter={filter} />;
}

type Step = "plan" | "write" | "check";
const TITLE: Record<Step, string> = { plan: "First a plan", write: "Write your answer", check: "Check it" };

function Desk({ q, filter }: { q: Question; filter: string }) {
  const { item } = q;
  const long = item.kind === "long";
  const w = useWritten(item.kind, item.id, q.tries);
  const t = w.now;
  const body = t.body?.v ?? "";
  const photos = t.photos?.v ?? [];
  const wrote = !!body.trim() || photos.length > 0;
  const done = !!t.check?.v.done;
  const [picked, setPicked] = React.useState<Step | null>(null);
  const step: Step = picked ?? (done ? "check" : wrote || !long ? "write" : "plan");
  const [paper, setPaper] = React.useState<boolean | null>(null);
  const onPaper = long && (paper ?? (photos.length > 0 && !body.trim()));
  const [ourPlan, setOurPlan] = React.useState(false);
  const [full, setFull] = React.useState(false);
  const [plan, setPlan] = React.useState<string | null>(null);
  const planText = plan ?? (t.plan?.v ?? []).join("\n");
  const improving = t.n > 1 && !done;
  const last = w.tries.find((x) => x.n === t.n - 1);
  const teacher = q.reviews.find((r) => r.n === t.n);
  const perfect = done && !!item.points.length && scoreFor(item, t.check!.v.ticks) >= item.marks;
  const checks = React.useMemo(() => (body.trim() ? checkPoints(item.points, body) : null), [item.points, body]);
  const words = long ? ["Plan", "Write", "Check"] : ["Write", "Check"];
  const steps: Step[] = long ? ["plan", "write", "check"] : ["write", "check"];
  if (!w.ready) return <Coming title={long ? "Long answer" : "Short answer"} />;

  const go = (s: Step) => {
    const check = s === "check" ? openCheck(t, item.points) : null;
    if (check) w.edit({ check });
    setPicked(s);
  };
  const improve = () => {
    if (!w.improve()) return;
    setPlan(null);
    setFull(false);
    go("write");
  };
  const next = async () => {
    try {
      const r = await api.get<{ id: string | null }>(`/prep/written/open?kind=${item.kind}${filter}&not=${enc(item.id)}`);
      if (r.id) router.replace(pathOf(item.kind, r.id, filter));
      else goBack(`/prep/${item.kind}`);
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  const showFull = () => {
    w.edit({ peek: true });
    if (!done && !w.tries.some((x) => x.check?.v.done)) noteAnswers("long", [{ item: historyItem(item.kind, item.id), correct: null }]);
    setFull(true);
  };
  const keepMarks = () => {
    const now = w.edit({ check: { ...(t.check?.v ?? firstCheck(null, item.points.length)), done: true } });
    noteAnswers("long", [{ item: historyItem(item.kind, item.id), correct: verdictOf(now) }]);
    haptic.success();
  };
  const dock =
    step === "plan" ? (
      <Button icon="pen" onPress={() => go("write")} testID="to-write">
        Start writing
      </Button>
    ) : step === "write" ? (
      <Button icon="check" off={wrote ? false : "Write something first"} onPress={() => go("check")} testID="to-check">
        Check my answer
      </Button>
    ) : !done ? (
      <Button icon="check" onPress={keepMarks} testID="keep-marks">
        Keep these marks
      </Button>
    ) : long && !perfect ? (
      <Button icon="pen" onPress={improve} testID="improve">
        Make it better
      </Button>
    ) : (
      <Button icon="next" onPress={next} testID="next">
        Next question
      </Button>
    );
  const missed = done ? item.points.map((_, i) => i).filter((i) => !t.check!.v.ticks.includes(i)) : [];
  return (
    <Play
      testID="written"
      at={`${step}-${t.n}-${done}`}
      dock={dock}
      stage={
        <Stage title={long ? "Long answer" : "Short answer"} count={markWord(item.marks)} onBack={() => goBack(`/prep/${item.kind}`)} low={step !== "plan"}>
          <T v="lead">{`${item.subjectTitle}. About ${q.minutes} minutes`}</T>
          <Big much={step === "plan" ? 0.27 : 0.17} testID="question">{item.question}</Big>
        </Stage>
      }
    >
      <StepLine words={words} on={steps.indexOf(step)} onPress={(i) => go(steps[i]!)} />
      {step === "plan" ? (
        <>
          <T v="h3">{TITLE.plan}</T>
          <Field label="Your points, one on each line" lines={5} value={planText} max={4000} onChange={(v) => (setPlan(v), w.edit({ plan: linesOf(v) }))} testID="plan-box" />
          {ourPlan ? <Say title="Our plan"><Known items={item.plan} /></Say> : item.plan.length ? <Quiet icon="eye" onPress={() => setOurPlan(true)} testID="our-plan">See our plan</Quiet> : null}
        </>
      ) : null}
      {step === "write" ? (
        <>
          {improving && last?.check ? <Say title="Missing last time" icon="info"><Lines items={item.points.filter((_, i) => !last.check!.v.ticks.includes(i)).map(plainText)} /></Say> : planText.trim() ? <Say title="Your plan"><Lines items={linesOf(planText)} /></Say> : null}
          {long ? <Segmented items={["Type it", "On paper"]} on={onPaper ? 1 : 0} onChange={(i) => setPaper(i === 1)} label="How do you write" testID="way" /> : null}
          {onPaper ? (
            <Pages paths={photos} urls={q.photoUrls} onChange={(v) => w.edit({ photos: v })} />
          ) : item.shape === "points" ? (
            <Five body={body} onChange={(v) => w.edit({ body: v })} />
          ) : (
            <Field label={item.shape === "line" ? "In one or two lines" : item.shape === "lines" ? "In 3 to 5 lines" : "Your answer"} lines={long ? 10 : item.shape === "line" ? 2 : 5} max={long ? 20000 : 3000} value={body} onChange={(v) => w.edit({ body: v })} testID="answer-box" />
          )}
          <Beside min={7}>
            <Timer minutes={q.minutes} />
            <T v="small" style={{ alignSelf: "center" }}>
              {wrote ? `${body.trim() && long ? `${wordsIn(body)} ${wordsIn(body) === 1 ? "word" : "words"}. ` : ""}Kept as you type` : ""}
            </T>
          </Beside>
          {t.kept.length ? <Say title="Written on another device">{t.kept.map((k, i) => <T key={i} selectable>{k.text}</T>)}</Say> : null}
        </>
      ) : null}
      {step === "check" ? <Marks item={item} check={t.check?.v ?? firstCheck(checks, item.points.length)} checks={checks} teacher={teacher} was={last?.check?.v.done ? scoreFor(item, last.check.v.ticks) : null} onTick={(ticks) => {
        const now = w.edit({ check: { ticks, said: ticks.filter((k) => checks !== null && checks[k]?.state !== "seen"), total: item.points.length, done } });
        if (done) noteAnswers("long", [{ item: historyItem(item.kind, item.id), correct: verdictOf(now) }]);
      }} /> : null}
      {step === "check" && wrote ? (
        <Say title="What you wrote">
          {photos.length ? <Pages paths={photos} urls={q.photoUrls} /> : null}
          {body.trim() ? <Own text={body.trim()} checks={checks} /> : null}
          {done ? null : <Quiet icon="pen" onPress={() => go("write")}>Change it</Quiet>}
        </Say>
      ) : null}
      {done && step === "check" && (item.shape === "long" || item.shape === "lines") && teacher?.status !== "marked" ? <Send again={!!teacher} send={() => sendTry(t)} /> : null}
      {(done && step === "check") || full ? (
        <>
          <Group title="Our answer">
            {q.sections.map((s, i) => (
              <Part key={i} title={s.heading} open_={s.heading === null || s.covers.some((k) => missed.includes(k)) || (i === 0 && !missed.length)} note={s.covers.some((k) => missed.includes(k))}>
                <AnswerText blocks={s.blocks} />
              </Part>
            ))}
          </Group>
          {item.pitfalls.length ? <Say title="Common mistakes"><Lines items={item.pitfalls.map(plainText)} icon="info" /></Say> : null}
          {item.study ? <Row icon="book" title={item.study.label} onPress={() => openWeb(item.study!.href)} /> : null}
          <AskAbout place={{ at: "quiz", page: long ? "Long answers" : "Short answers", part: item.subjectTitle, path: "/prep", q: { key: `${item.kind}:${item.id}`, text: item.question } }} />
          {done && long && !perfect ? <Quiet icon="next" onPress={() => void next()} testID="next">Next question</Quiet> : null}
          {done && !long && !perfect ? <Quiet icon="pen" onPress={improve} testID="improve">Make it better</Quiet> : null}
        </>
      ) : (
        <Quiet icon="eye" onPress={showFull} testID="our-answer">
          Show our answer
        </Quiet>
      )}
      {done && step === "check" && w.tries.length > 1 ? (
        <Group title="Your earlier tries">
          {w.tries.filter((x) => x.n < t.n).map((x) => (
            <Part key={x.n} title={`Try ${x.n}${x.check?.v.done ? `, ${num(scoreFor(item, x.check.v.ticks))} of ${item.marks}` : ""}`}>
              <T>{x.body?.v || "Written on paper."}</T>
            </Part>
          ))}
        </Group>
      ) : null}
    </Play>
  );
}

/** A title that opens. */
function Part({ title, children, open_ = false, note }: { title: string | null; children: React.ReactNode; open_?: boolean; note?: boolean }) {
  const [on, setOn] = React.useState(open_);
  if (title === null) return <Card>{children}</Card>;
  return (
    <Card pad={on} gap={10}>
      <Row flat icon={on ? "up" : "down"} title={title} sub={note ? "You missed something here" : undefined} onPress={() => setOn(!on)} />
      {on ? children : null}
    </Card>
  );
}

/** The marks, and the points they are given for. The student decides; the key words only help. */
function Marks({ item, check, checks, teacher, was, onTick }: { item: Item; check: SelfCheck; checks: PointCheck[] | null; teacher?: Teacher; was: number | null; onTick: (ticks: number[]) => void }) {
  const marked = teacher?.status === "marked" ? (teacher.ticks ?? []) : null;
  const ticks = marked ?? check.ticks;
  const got = scoreFor(item, ticks);
  return (
    <Stack>
      <Card gap={10} testID="marks">
        <Beside min={6} grow={[1, 1.4]}>
          <Huge>{num(got)}</Huge>
          <Stack gap={4} style={{ justifyContent: "flex-end", flexGrow: 1 }}>
            <T v="h3">{`of ${markWord(item.marks)}`}</T>
            <T v="small">{marked ? "From your teacher" : check.done ? "Marked by you" : item.shape === "points" ? "Any five count" : "You decide"}</T>
          </Stack>
        </Beside>
        <Blocks kind="points" of={Math.min(20, Math.max(5, Math.round(item.marks)))} done={Math.round((got / Math.max(1, item.marks)) * Math.min(20, Math.max(5, Math.round(item.marks))))} />
        {was !== null ? <Facts items={[{ icon: got > was ? "up" : "refresh", text: `Last time ${num(was)}` }]} /> : null}
        {teacher?.comment ? <T v="read">{teacher.comment}</T> : null}
        {marked ? <T v="small">{`You gave yourself ${num(scoreFor(item, check.ticks))}`}</T> : teacher ? <Facts items={[{ icon: "clock", text: "Sent. You get a notice when it is marked." }]} /> : null}
      </Card>
      <T v="h3">{check.done ? "The points" : "Tick what you wrote"}</T>
      {checks && !check.done ? <T tone="soft">We ticked where we found the words. In your own words counts too.</T> : null}
      <Stack gap={6}>
        {item.points.map((p, i) => {
          const c = checks?.[i];
          const sub = [markWord(item.pointMarks[i] ?? 0), c?.found.length ? `we saw: ${c.found.join(", ")}` : null].filter(Boolean).join(". ");
          return <Tick key={i} on={ticks.includes(i)} title={plainText(p)} sub={sub} off={!!marked} onPress={() => onTick(ticks.includes(i) ? ticks.filter((x) => x !== i) : [...ticks, i].sort((a, b) => a - b))} testID={`point-${i}`} />;
        })}
      </Stack>
    </Stack>
  );
}

/** The student's own words, with the ones we were looking for marked. */
function Own({ text, checks }: { text: string; checks: readonly PointCheck[] | null }) {
  const { c } = useLook();
  const parts = React.useMemo(() => markWords(text, checks?.flatMap((x) => x.found) ?? []), [text, checks]);
  return (
    <T v="read" selectable>
      {parts.map((p, i) =>
        p.on ? (
          <T key={i} style={{ backgroundColor: c.hi }}>
            {p.text}
          </T>
        ) : (
          p.text
        ),
      )}
    </T>
  );
}

function Five({ body, onChange }: { body: string; onChange: (v: string) => void }) {
  const five = Array.from({ length: 5 }, (_, i) => body.split("\n")[i] ?? "");
  return (
    <Stack gap={8}>
      <T v="h3">Five key points</T>
      {five.map((v, i) => (
        <Field key={i} label={`Point ${i + 1}`} bare hint={`Point ${i + 1}`} value={v} max={300} onChange={(x) => onChange(five.map((y, k) => (k === i ? x.replace(/\n/g, " ") : y)).join("\n"))} testID={`five-${i + 1}`} />
      ))}
    </Stack>
  );
}

/** Off until it is switched on. It counts up and never stops anybody. */
function Timer({ minutes }: { minutes: number }) {
  const [from, setFrom] = React.useState<number | null>(null);
  const [now, setNow] = React.useState(0);
  React.useEffect(() => {
    if (from === null) return;
    const k = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(k);
  }, [from]);
  return (
    <Quiet
      icon="clock"
      testID="timer"
      onPress={() => {
        const at = Date.now();
        setNow(at);
        setFrom(from === null ? at : null);
      }}
    >
      {from === null ? "Time myself" : `${mmss(now - from)} of ${minutes} min`}
    </Quiet>
  );
}

function Send({ send, again }: { send: () => Promise<unknown>; again: boolean }) {
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  if (sent) return <Notice tone="good">Sent to your teacher</Notice>;
  return (
    <>
      <Fault text={error} />
      <Button
        soft
        icon="send"
        needsNet
        done="Sent"
        testID="send-teacher"
        onPress={() =>
          send().then(
            () => setSent(true),
            (e: unknown) => {
              setError(messageOf(e));
              return false;
            },
          )
        }
      >
        {again ? "Send it again" : "Send to my teacher"}
      </Button>
    </>
  );
}

/** Photos of the student's own page. */
function Pages({ paths, urls, onChange }: { paths: string[]; urls: Record<string, string>; onChange?: (p: string[]) => void }) {
  const { c } = useLook();
  const room = useRoom();
  const [fresh, setFresh] = React.useState<Record<string, string>>({});
  const [big, setBig] = React.useState<string | null>(null);
  const w = Math.min(150, (room - 10) / 2);
  const uri = (p: string) => fresh[p] ?? urls[p];
  return (
    <Stack gap={10}>
      {paths.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {paths.map((p, i) => (
            <Press key={p} onPress={() => setBig(p)} label={`Page ${i + 1}. Open it large`} style={{ width: w, height: w * 1.35, borderRadius: radius, overflow: "hidden", backgroundColor: c.rest }}>
              <Image source={{ uri: uri(p) }} style={{ width: w, height: w * 1.35 }} />
            </Press>
          ))}
        </View>
      ) : null}
      {onChange && paths.length < PHOTO_MAX ? (
        <PhotoPicker
          wide
          label={paths.length ? "Add the next page" : "Add a photo of your page"}
          why="Only your own writing. Never a page about a patient."
          onPick={async (x) => {
            if (!x.base64) return;
            const { path } = await addPhoto(x.base64);
            setFresh((f) => ({ ...f, [path]: x.uri }));
            onChange([...paths, path]);
          }}
          testID="page"
        />
      ) : null}
      <Panel
        open={!!big}
        onClose={() => setBig(null)}
        title={`Page ${big ? paths.indexOf(big) + 1 : ""}`}
        foot={
          onChange && big ? (
            <Quiet icon="trash" tone="problem" onPress={() => (onChange(paths.filter((x) => x !== big)), setBig(null))} testID="page-out">
              Take this page out
            </Quiet>
          ) : undefined
        }
      >
        {big ? <Image source={{ uri: uri(big) }} resizeMode="contain" style={{ width: "100%", aspectRatio: 0.72, borderRadius: radius, backgroundColor: c.rest }} /> : null}
      </Panel>
    </Stack>
  );
}
