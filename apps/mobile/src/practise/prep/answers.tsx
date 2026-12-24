import { AskHere } from "@/screens/doubts/ask-here";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { Camera, Check, ChevronDown, Clock, ImagePlus, Keyboard, X } from "lucide-react-native";
import * as React from "react";
import { type StyleProp, type ViewStyle, Image, PixelRatio, Platform, Pressable, ScrollView, TextInput, View } from "react-native";

import type { Block } from "@/api/contract";
import { pushOnce } from "@/api/prefetch";
import { api } from "@/auth";
import { Button, Chips, Field, ProgressLine, QuietEmpty, Row, RowList, RowsSkeleton, Screen, Section, StillTrying, T, Tint } from "@/ds";
import { haptic } from "@/lib/haptics";
import { openPhoneSettings, usePermission } from "@/lib/permissions";
import { Blocks } from "@/study/blocks";
import { Rich } from "@/study/rich";
import { layout, space, type as scale, useTheme } from "@/theme";
import { noteAnswers, useRead } from "../api";
import { loadLine } from "../frame";
import { checkPoints, markWords, type PointCheck } from "./key-words";
import { PHOTO_MAX, historyItem, scoreOf, verdictOf, wordsIn, type Mark, type SelfCheck, type WrittenKind, type WrittenTry } from "./written";
import { PhotoZoom } from "./photo-zoom";
import { addPhoto, sendTry, useWritten, type Written } from "./written-store";

const enc = encodeURIComponent;

type Card = { kind: WrittenKind; id: string; question: string; marks: number; subjectTitle: string };
type Mine = Card & { tries: number; first: Mark | null; last: Mark | null; writing: boolean };
type Home = { kind: WrittenKind; subjects: { id: string; title: string; topics: { id: string; title: string }[] }[]; due: Card[]; mine: Mine[]; /** Three to start with, before anything is written. */ starters?: Card[] };
type Item = { kind: WrittenKind; shape: "long" | "lines" | "line" | "points"; id: string; subjectTitle: string; question: string; marks: number; plan: string[]; points: string[]; pointMarks: number[]; pitfalls: string[]; study: { href: string; label: string } | null };
type Review = { n: number; status: "sent" | "marked"; ticks: number[] | null; comment: string | null };
type Question = { item: Item; minutes: number; sections: { heading: string | null; blocks: Block[]; covers: number[] }[]; tries: unknown[]; reviews: Review[]; photoUrls: Record<string, string> };

const num = (n: number) => String(Math.round(n * 10) / 10);
const scoreFor = (item: Item, ticks: Iterable<number>) => Math.min(item.marks, scoreOf(item.pointMarks, ticks));
export const questionPath = (kind: WrittenKind, id: string, more = "") => `/prep/written?kind=${kind}&id=${enc(id)}${more}`;

const SIZES: Record<WrittenKind, { id: string; name: string }[]> = {
  long: [{ id: "", name: "Any" }, { id: "10", name: "10" }, { id: "15", name: "15" }, { id: "20", name: "20" }],
  short: [{ id: "", name: "A mix" }, { id: "line", name: "One line" }, { id: "lines", name: "3 to 5 lines" }, { id: "points", name: "5 key points" }],
};

export function progressLine(m: Pick<Mine, "first" | "last" | "writing" | "tries">): string {
  const pct = (x: Mark | null) => (x && x.total ? Math.round((x.covered / x.total) * 100) : null);
  const a = pct(m.first);
  const b = pct(m.last);
  if (b === null) return m.writing ? "Not checked yet" : "Checked";
  return m.tries > 1 && a !== null && a !== b ? `${a}% then ${b}%` : `${b}% of the points`;
}

/* ------------------------------------------------------------------ start */

/** Long answers or Short answers: choose, and one question opens. Under it: go on writing, try again, your answers. */
export function AnswersHome({ kind }: { kind: WrittenKind }) {
  const p = useLocalSearchParams<{ subject?: string; topic?: string }>();
  const q = useRead<Home>(`/prep/written?kind=${kind}`);
  const d = q.data;
  const [sub, setSub] = React.useState(p.subject ?? "");
  const [topic, setTopic] = React.useState(p.topic ?? "");
  const [size, setSize] = React.useState("");
  const [choose, setChoose] = React.useState<"subject" | "topic" | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const subject = d?.subjects.find((s) => s.id === sub);
  const part = subject?.topics.find((t) => t.id === topic);

  async function open() {
    setBusy(true);
    setError(null);
    const filter = `${subject ? `&subject=${enc(subject.id)}` : ""}${part ? `&topic=${enc(part.id)}` : ""}${size ? `&${kind === "long" ? "marks" : "shape"}=${size}` : ""}`;
    try {
      const r = await api.get<{ id: string | null }>(`/prep/written/open?kind=${kind}${filter}`);
      if (r.id) pushOnce(questionPath(kind, r.id, filter));
      else setError("No question fits this choice. Try another length.");
    } catch (e) {
      setError(loadLine(e));
    }
    setBusy(false);
  }
  const rows = (list: Mine[]) => (
    <RowList>
      {list.map((m) => (
        <Row key={m.id} testID={`answer-${m.id}`} title={m.question} meta={`${m.subjectTitle} · ${progressLine(m)}`} onPress={() => pushOnce(questionPath(kind, m.id))} />
      ))}
    </RowList>
  );
  const list = choose === "subject" ? [{ id: "", title: "Any subject" }, ...(d?.subjects ?? [])] : choose === "topic" ? [{ id: "", title: "Any topic" }, ...(subject?.topics ?? [])] : [];

  return (
    <Screen testID={`answers-${kind}`} title={kind === "long" ? "Long answers" : "Short answers"} lead={kind === "long" ? "Plan it, write it, check it, then make it better." : "Three minutes each. Answer, then see what you missed."} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      {q.isError && !d ? (
        <QuietEmpty testID="load-error" title="That didn't load" body={loadLine(q.error)} action={{ label: "Try again", onPress: () => void q.refetch() }} />
      ) : !d ? (
        <View style={{ gap: space[3] }}>
          <RowsSkeleton rows={4} />
          <StillTrying failed={q.failureCount > 0} />
        </View>
      ) : (
        <>
          <View style={{ gap: space[4] }}>
            <RowList>
              <Row testID="pick-subject" title={subject?.title ?? "Any subject"} meta="Subject" onPress={() => setChoose(choose === "subject" ? null : "subject")} />
              {choose === "subject" ? <Options list={list} value={sub} onPick={(v) => (setSub(v), setTopic(""), setChoose(null))} /> : null}
              {subject && subject.topics.length > 1 ? <Row testID="pick-topic" title={part?.title ?? "Any topic"} meta="Topic" onPress={() => setChoose(choose === "topic" ? null : "topic")} /> : null}
              {choose === "topic" ? <Options list={list} value={topic} onPick={(v) => (setTopic(v), setChoose(null))} /> : null}
            </RowList>
            <View style={{ gap: space[2] }}>
              <T v="small">{kind === "long" ? "Marks" : "Kind"}</T>
              <Chips label={kind === "long" ? "Marks" : "Kind"} options={SIZES[kind]} value={size} onChange={setSize} />
            </View>
            <Button testID="open-one" label="Give me a question" busy={busy} onPress={() => void open()} needsServer />
            {error ? <T v="small" tone="danger" accessibilityLiveRegion="polite">{error}</T> : null}
          </View>
          {d.starters?.length && !d.mine.length ? (
            <Section title="Or start with one of these">
              <RowList>
                {d.starters.map((x) => (
                  <Row key={x.id} testID={`start-${x.id}`} title={x.question} meta={x.subjectTitle} onPress={() => pushOnce(questionPath(kind, x.id))} />
                ))}
              </RowList>
            </Section>
          ) : null}
          {d.mine.some((m) => m.writing) ? <Section title="Go on writing">{rows(d.mine.filter((m) => m.writing).slice(0, 5))}</Section> : null}
          {d.due.length ? (
            <Section title="Try these again">
              <RowList>
                {d.due.map((x) => (
                  <Row key={x.id} title={x.question} meta={x.subjectTitle} onPress={() => pushOnce(questionPath(kind, x.id))} />
                ))}
              </RowList>
            </Section>
          ) : null}
          {d.mine.some((m) => !m.writing) ? <Section title="Your answers">{rows(d.mine.filter((m) => !m.writing))}</Section> : null}
        </>
      )}
    </Screen>
  );
}

function Options({ list, value, onPick }: { list: { id: string; title: string }[]; value: string; onPick: (id: string) => void }) {
  return (
    <>
      {list.map((o) => (
        <Row key={o.id || "any"} testID={`option-${o.id || "any"}`} title={o.title} current={o.id === value} chevron={false} onPress={() => (haptic.select(), onPick(o.id))} />
      ))}
    </>
  );
}

/* --------------------------------------------------------------- question */

export function WrittenScreen() {
  const p = useLocalSearchParams<{ kind?: string; id?: string; subject?: string; topic?: string; marks?: string; shape?: string }>();
  const kind: WrittenKind = p.kind === "short" ? "short" : "long";
  const q = useRead<Question>(`/prep/written/question/${kind}/${enc(p.id ?? "")}`);
  const filter = (["subject", "topic", "marks", "shape"] as const).flatMap((k) => (p[k] ? [`&${k}=${enc(p[k]!)}`] : [])).join("");
  if (!q.data)
    return (
      <Screen title={kind === "long" ? "Long answer" : "Short answer"}>
        {q.isError ? <QuietEmpty testID="load-error" title="That didn't load" body={loadLine(q.error)} action={{ label: "Try again", onPress: () => void q.refetch() }} /> : <RowsSkeleton rows={4} />}
      </Screen>
    );
  return <Desk key={q.data.item.id} q={q.data} filter={filter} />;
}

type Step = "plan" | "write" | "check";

const firstCheck = (checks: PointCheck[] | null, total: number): SelfCheck => ({ ticks: checks?.flatMap((c, i) => (c.state === "seen" ? [i] : [])) ?? [], said: [], total, done: false });

/** The website's openCheck: looks again when the text changed, and keeps what the student said they wrote. */
export function openCheck(t: WrittenTry, points: readonly string[]): SelfCheck | null {
  const text = t.body?.v ?? "";
  const had = t.check;
  if (had && (had.v.done || !text.trim() || (t.body?.at ?? 0) <= had.at)) return null;
  const first = firstCheck(text.trim() ? checkPoints(points, text) : null, points.length);
  const said = had?.v.said ?? [];
  return { ...first, ticks: [...new Set([...first.ticks, ...said])].sort((a, b) => a - b), said: said.filter((i) => !first.ticks.includes(i)) };
}

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const ASK = { long: "", lines: "Answer in 3 to 5 lines", line: "Answer in one or two lines", points: "Give 5 key points" } as const;

/** Long: plan, write, check, improve, one thing at a time. Short: answer, check, next. */
function Desk({ q, filter }: { q: Question; filter: string }) {
  const { item } = q;
  const c = useTheme();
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
  const [showPlan, setShowPlan] = React.useState(false);
  const [showAll, setShowAll] = React.useState(false);
  const [plan, setPlan] = React.useState<string | null>(null);
  const planText = plan ?? (t.plan?.v ?? []).join("\n");
  const [busy, setBusy] = React.useState(false);
  const improving = t.n > 1 && !done;
  const last = w.tries.find((x) => x.n === t.n - 1);
  const review = q.reviews.find((r) => r.n === t.n);
  const perfect = done && !!item.points.length && scoreFor(item, t.check!.v.ticks) >= item.marks;
  const checks = React.useMemo(() => (body.trim() ? checkPoints(item.points, body) : null), [item.points, body]);
  const missed = new Set(done ? item.points.map((_, i) => i).filter((i) => !t.check!.v.ticks.includes(i)) : []);

  // Each step opens at the step line, so its first words are what the student sees.
  const page = React.useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const start = React.useRef<React.ComponentRef<typeof View>>(null);
  function toStart() {
    requestAnimationFrame(() => {
      const inner = page.current?.getInnerViewRef?.();
      const to = (y: number) => page.current?.scrollTo?.({ y: Math.max(0, y - space[4]), animated: false });
      if (inner && start.current?.measureLayout) start.current.measureLayout(inner as never, (_x, y) => to(y), () => to(0));
      else to(0);
    });
  }

  function go(s: Step) {
    haptic.select();
    const check = s === "check" ? openCheck(t, item.points) : null;
    if (check) w.edit({ check });
    setPicked(s);
    toStart();
  }
  function improve() {
    if (!w.improve()) return;
    setPlan(null);
    setShowAll(false);
    go("write");
  }
  function showFull() {
    w.edit({ peek: true });
    if (!done && !w.tries.some((x) => x.check?.v.done)) noteAnswers("long", [{ item: historyItem(item.kind, item.id), correct: null }]);
    setShowAll(true);
  }
  async function next() {
    setBusy(true);
    try {
      const r = await api.get<{ id: string | null }>(`/prep/written/open?kind=${item.kind}${filter}&not=${enc(item.id)}`);
      if (r.id) router.replace(questionPath(item.kind, r.id, filter) as never);
    } catch {
      router.back();
    }
    setBusy(false);
  }

  if (!w.ready) return <Screen title={long ? "Long answer" : "Short answer"}><RowsSkeleton rows={4} /></Screen>;

  const footer =
    step === "plan" ? (
      <Button testID="to-write" label="Start writing" onPress={() => go("write")} />
    ) : step === "write" ? (
      <Button testID="to-check" label="Check my answer" disabled={!wrote} onPress={() => go("check")} />
    ) : !done ? (
      <Button
        testID="save-marks"
        label="Save my marks"
        onPress={() => {
          const now = w.edit({ check: { ...(t.check?.v ?? firstCheck(null, item.points.length)), done: true } });
          noteAnswers("long", [{ item: historyItem(item.kind, item.id), correct: verdictOf(now) }]);
          haptic.success();
          toStart();
        }}
      />
    ) : long && !perfect ? (
      <Button testID="improve" label="Improve it" onPress={improve} />
    ) : (
      <Button testID="next" label="Next question" busy={busy} onPress={() => void next()} />
    );

  return (
    <Screen testID="written" title={long ? "Long answer" : "Short answer"} footer={footer} scrollRef={page}>
      <Panel style={{ gap: space[3], padding: space[5] }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] }}>
          <T v="small" tone="muted" style={{ flex: 1 }}>{`${item.subjectTitle} · ${q.minutes} min`}</T>
          <View style={{ backgroundColor: c.ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
            <T v="small" num style={{ color: c.bg, fontWeight: "700" }}>{markWord(item.marks)}</T>
          </View>
        </View>
        <T v="h2" accessibilityRole="header">{item.question}</T>
      </Panel>
      {long ? (
        <View ref={start} collapsable={false}>
          <Steps at={step === "write" && improving ? "improve" : step} wrote={wrote} done={done} planned={!!planText.trim()} tries={t.n} onGo={(s) => (s === "improve" ? (done ? improve() : go("write")) : go(s))} />
        </View>
      ) : null}

      {step === "plan" ? (
        <View style={{ gap: space[4] }}>
          <Lead title="First, plan it" line="Write a few points in a minute, one on each line. Then look at our plan." />
          <Paper
            label="Your points"
            lines={6}
            value={planText}
            maxLength={4000}
            testID="plan-box"
            onChangeText={(v) => {
              setPlan(v);
              w.edit({ plan: lines(v) });
            }}
          />
          {showPlan ? (
            <View style={{ gap: space[2] }}>
              <T v="bodyStrong">Our plan</T>
              <Panel>
                <Numbered list={item.plan} />
              </Panel>
            </View>
          ) : item.plan.length ? (
            <Button kind="quiet" label="Compare with our plan" testID="show-plan" onPress={() => setShowPlan(true)} />
          ) : null}
        </View>
      ) : null}

      {step === "write" ? (
        <View style={{ gap: space[4] }}>
          <Lead title={!long ? ASK[item.shape] : improving ? "Now make it better" : "Now write your answer"} line={improving ? "Your last try is kept. Add what was missing." : long ? "Type it, or write on paper as in the exam and add a photo." : undefined} />
          {improving && last?.check ? (
            <Tint>
              <T v="bodyStrong">Missing last time</T>
              <Dots list={item.points.filter((_, i) => !last.check!.v.ticks.includes(i))} />
            </Tint>
          ) : planText.trim() ? (
            <Fold title="Your plan">
              <Dots list={lines(planText)} />
            </Fold>
          ) : null}
          {long ? (
            <Switch
              value={onPaper ? "paper" : "type"}
              options={[
                { id: "type", name: "Type", icon: Keyboard },
                { id: "paper", name: "Photo of paper", icon: Camera },
              ]}
              onChange={(v) => setPaper(v === "paper")}
            />
          ) : null}
          {onPaper ? (
            <Photos paths={photos} urls={q.photoUrls} onChange={(v) => w.edit({ photos: v })} />
          ) : item.shape === "points" ? (
            <Five body={body} onChange={(v) => w.edit({ body: v })} />
          ) : (
            <Paper label="Your answer" hideLabel lines={long ? 10 : item.shape === "line" ? 2 : 5} value={body} maxLength={long ? 20000 : 3000} testID="answer-box" onChangeText={(v) => w.edit({ body: v })} />
          )}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] }}>
            <Timer minutes={q.minutes} />
            {wrote ? (
              <T v="small" tone="muted" num>
                {`${body.trim() && long ? `${wordsIn(body) === 1 ? "1 word" : `${wordsIn(body)} words`} · ` : ""}Kept as you type`}
              </T>
            ) : null}
          </View>
          {t.kept.length ? (
            <Fold title="Also written on another device">
              {t.kept.map((k, i) => (
                <T key={i} selectable>
                  {k.text}
                </T>
              ))}
            </Fold>
          ) : null}
        </View>
      ) : null}

      {step === "check" && wrote ? (
        <View style={{ gap: space[5] }}>
          <Lead
            title={done ? "Your marks" : "Now check it"}
            line={done ? (t.peek ? "You opened our full answer before you checked." : perfect ? "You had every point." : "Read what you missed, then improve it.") : body.trim() ? "We looked for the key words in your answer. You decide the marks." : "Look at your page and tick what you wrote."}
          />
          <Marking
            item={item}
            t={t}
            w={w}
            checks={checks}
            review={review}
            was={last?.check?.v.done ? scoreFor(item, last.check.v.ticks) : null}
            actions={
              <>
                {item.shape === "long" || item.shape === "lines" ? <SendButton t={t} review={review} /> : null}
                {perfect && !long ? null : long && !perfect ? <Button kind="text" full label="Next question" busy={busy} onPress={() => void next()} /> : long ? null : <Button kind="text" full label="Improve it" testID="improve" onPress={improve} />}
              </>
            }
          >
            <View style={{ gap: space[2] }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: layout.target }}>
                <T v="bodyStrong">Your answer</T>
                {done ? null : <Button kind="text" full={false} label="Change it" onPress={() => go("write")} />}
              </View>
              <Panel>
                {photos.length ? <Photos paths={photos} urls={q.photoUrls} /> : null}
                {body.trim() ? <OwnText text={body.trim()} checks={checks} /> : null}
              </Panel>
            </View>
          </Marking>
        </View>
      ) : null}

      {(done && step === "check") || showAll ? (
        <>
          <Section title="Our full answer">
            <Parts key={done ? "after" : "before"} sections={q.sections} missed={missed} id={item.id} />
          </Section>
          <AskHere place={{ at: "quiz", page: item.kind === "long" ? "Long answers" : "Short answers", part: item.subjectTitle, path: "/prep", q: { key: `${item.kind}:${item.id}`, text: item.question } }} />
          {item.pitfalls.length ? (
            <Section title="Common mistakes">
              <Dots list={item.pitfalls} />
            </Section>
          ) : null}
        </>
      ) : (
        <Panel style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3], paddingVertical: space[2] }}>
          <T v="bodyStrong" style={{ flex: 1 }}>
            Our full answer
          </T>
          <Button kind="raised" small full={false} testID="show-full" label="Show" accessibilityHint="Shows our full answer" onPress={showFull} />
        </Panel>
      )}

      {done && step === "check" && w.tries.length > 1 ? (
        <Section title="Your earlier tries">
          {w.tries
            .filter((x) => x.n < t.n)
            .map((x) => (
              <Fold key={x.n} title={`Try ${x.n}${x.check?.v.done ? `: ${num(scoreFor(item, x.check.v.ticks))} of ${item.marks}` : ""}`}>
                <T>{x.body?.v || "Written on paper."}</T>
              </Fold>
            ))}
        </Section>
      ) : null}
    </Screen>
  );
}

function Lead({ title, line }: { title: string; line?: string }) {
  return (
    <View style={{ gap: space[1] }}>
      <T v="h3" accessibilityRole="header">
        {title}
      </T>
      {line ? (
        <T v="small" tone="muted">
          {line}
        </T>
      ) : null}
    </View>
  );
}

const markWord = (n: number) => `${num(n)} ${n === 1 ? "mark" : "marks"}`;

/** One raised surface for one job. */
function Panel({ children, style }: { children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return <View style={[{ backgroundColor: c.card, borderRadius: layout.radius, padding: space[4], gap: space[3] }, style]}>{children}</View>;
}

/** Plan, Write, Check, Improve, joined by a line that fills. */
function Steps({ at, wrote, done, planned, tries, onGo }: { at: string; wrote: boolean; done: boolean; planned: boolean; tries: number; onGo: (s: Step | "improve") => void }) {
  const c = useTheme();
  const steps = [
    { id: "plan", label: "Plan", ok: planned, off: false },
    { id: "write", label: "Write", ok: wrote, off: false },
    { id: "check", label: "Check", ok: done, off: !wrote },
    { id: "improve", label: "Improve", ok: done && tries > 1, off: !done && tries === 1 },
  ] as const;
  return (
    <View style={{ flexDirection: "row" }}>
      {steps.map((s, i) => {
        const on = s.id === at;
        return (
          <Pressable
            key={s.id}
            testID={`step-${s.id}`}
            accessibilityRole="button"
            accessibilityState={{ selected: on, disabled: s.off }}
            accessibilityLabel={`Step ${i + 1}, ${s.label}${s.ok ? ", done" : ""}`}
            disabled={s.off}
            onPress={() => onGo(s.id)}
            style={({ pressed }) => ({ flex: 1, minHeight: 64, alignItems: "center", gap: 4, transform: [{ scale: pressed ? 0.97 : 1 }] })}
          >
            {i ? <View style={{ position: "absolute", top: 15, height: 2, left: "-50%", right: "50%", marginHorizontal: 22, borderRadius: 1, backgroundColor: steps[i - 1]!.ok ? c.ink : c.hairline }} /> : null}
            <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: "center", justifyContent: "center", borderColor: on || s.ok ? c.ink : c.fieldLine, backgroundColor: on ? c.ink : s.ok ? c.lime : c.card }}>
              {s.ok && !on ? (
                <Check size={16} strokeWidth={3} color={c.onLime} />
              ) : (
                <T v="small" num maxFontSizeMultiplier={1.2} style={{ color: on ? c.bg : c.muted, fontWeight: "700" }}>
                  {i + 1}
                </T>
              )}
            </View>
            <T v="small" numberOfLines={1} style={{ color: on || s.ok ? c.ink : c.muted, fontWeight: on ? "700" : "500" }}>
              {s.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Two ways to do the same thing, side by side. */
function Switch<V extends string>({ value, options, onChange }: { value: V; options: readonly { id: V; name: string; icon: React.ComponentType<{ size?: number; color?: string }> }[]; onChange: (v: V) => void }) {
  const c = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="How to answer" style={{ flexDirection: "row", borderRadius: layout.radius, padding: 4, backgroundColor: c.card }}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            testID={`way-${o.id}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => (haptic.select(), onChange(o.id))}
            style={({ pressed }) => ({ flex: 1, minHeight: layout.target, flexDirection: "row", gap: space[2], alignItems: "center", justifyContent: "center", borderRadius: layout.radius - 4, backgroundColor: on ? c.ink : "transparent", opacity: pressed ? 0.8 : 1 })}
          >
            <o.icon size={16} color={on ? c.bg : c.muted} />
            <T v="small" style={{ color: on ? c.bg : c.muted, fontWeight: "700" }}>
              {o.name}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Lines to write on, as on exam paper. Grows with the text. */
function Paper({ label, hideLabel, lines: rows, value, onChangeText, maxLength, testID }: { label: string; hideLabel?: boolean; lines: number; value: string; onChangeText: (v: string) => void; maxLength: number; testID: string }) {
  const c = useTheme();
  const [focus, setFocus] = React.useState(false);
  // The lines follow the phone's text size, up to the same limit as the text.
  const line = Math.round(30 * Math.min(1.4, PixelRatio.getFontScale()));
  const [height, setHeight] = React.useState(rows * line);
  return (
    <View style={{ gap: space[2] }}>
      {hideLabel ? null : <T v="small">{label}</T>}
      <View style={{ borderRadius: layout.radius, borderWidth: 1.5, borderColor: focus ? c.link : c.fieldLine, backgroundColor: c.bg, overflow: "hidden" }}>
        <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
          {Array.from({ length: Math.max(0, Math.min(400, Math.floor(height / line)) - 1) }, (_, i) => (
            <View key={i} style={{ position: "absolute", left: 0, right: 0, top: (i + 1) * line - 1, height: 1, backgroundColor: c.hairline }} />
          ))}
        </View>
        <TextInput
          testID={testID}
          accessibilityLabel={label}
          multiline
          scrollEnabled={false}
          textAlignVertical="top"
          value={value}
          maxLength={maxLength}
          onChangeText={onChangeText}
          maxFontSizeMultiplier={1.4}
          selectionColor={c.accent}
          cursorColor={c.link}
          keyboardAppearance={c.dark ? "dark" : "light"}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
          style={[scale.body, { color: c.ink, lineHeight: 30, minHeight: rows * line, paddingHorizontal: space[4], paddingTop: 0, paddingBottom: 0, includeFontPadding: false }, Platform.OS === "web" ? ({ outlineStyle: "none", fieldSizing: "content" } as object) : null]}
        />
      </View>
    </View>
  );
}

/** The marks, big, with a line that fills. */
export function Score({ got, of, label, was }: { got: number; of: number; label: string; was?: number | null }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: space[3], flexWrap: "wrap" }}>
        <T v="bodyStrong" num tone="muted" accessibilityLiveRegion="polite" testID="score">
          <T v="h1" num>
            {num(got)}
          </T>
          {` of ${markWord(of)}`}
        </T>
        <T v="small" num tone="muted">
          {was !== undefined && was !== null ? `Last try ${num(was)}` : label}
        </T>
      </View>
      <ProgressLine value={of ? (got / of) * 100 : 0} label="Marks" height={8} color={c.lime} track={c.hairline} />
    </View>
  );
}

/** The student's own words, with the key words we found marked. */
export function OwnText({ text, checks }: { text: string; checks: readonly PointCheck[] | null }) {
  const c = useTheme();
  const parts = React.useMemo(() => markWords(text, checks?.flatMap((x) => x.found) ?? []), [text, checks]);
  return (
    <T selectable>
      {parts.map((p, i) => (p.on ? <T key={i} style={{ backgroundColor: c.lime, color: c.onLime }}>{p.text}</T> : p.text))}
    </T>
  );
}

function Dots({ list }: { list: readonly string[] }) {
  return (
    <View style={{ gap: space[2] }}>
      {list.map((x, i) => (
        <View key={i} style={{ flexDirection: "row", gap: space[2] }}>
          <T tone="muted">•</T>
          <T style={{ flex: 1 }}>{x}</T>
        </View>
      ))}
    </View>
  );
}
function Numbered({ list }: { list: readonly string[] }) {
  return (
    <View style={{ gap: space[2] }}>
      {list.map((x, i) => (
        <View key={i} style={{ flexDirection: "row", gap: space[2] }}>
          <T v="bodyStrong" style={{ width: 20 }}>{i + 1}</T>
          <T style={{ flex: 1 }}>{x}</T>
        </View>
      ))}
    </View>
  );
}

function Fold({ title, note, open: start = false, children }: { title: string; note?: string; open?: boolean; children: React.ReactNode }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(start);
  return (
    <View style={{ borderTopWidth: 1, borderColor: c.hairline }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => (haptic.select(), setOpen(!open))} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: layout.row, paddingVertical: space[2], opacity: pressed ? 0.7 : 1 })}>
        <View style={{ flex: 1 }}>
          <T v="bodyStrong">{title}</T>
          {note ? <T v="small" tone="link">{note}</T> : null}
        </View>
        <ChevronDown size={20} color={c.muted} style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }} />
      </Pressable>
      {open ? <View style={{ gap: space[3], paddingBottom: space[4] }}>{children}</View> : null}
    </View>
  );
}

/** Opens on what was missed, or on the first part. */
function Parts({ sections, missed, id }: { sections: Question["sections"]; missed: ReadonlySet<number>; id: string }) {
  const need = sections.map((s) => s.heading !== null && s.covers.some((p) => missed.has(p)));
  const first = sections.findIndex((s) => s.heading !== null);
  const ctx = { moduleId: "prep", sectionId: id };
  return (
    <View>
      {sections.map((s, i) =>
        s.heading === null ? (
          <Blocks key={i} blocks={s.blocks} ctx={ctx} />
        ) : (
          <Fold key={i} title={s.heading} note={need[i] ? "You missed something here" : undefined} open={need[i] || (!need.includes(true) && i === first)}>
            <Blocks blocks={s.blocks} ctx={ctx} />
          </Fold>
        ),
      )}
    </View>
  );
}

/**
 * The point list: what the marks are for. Two groups, decided when the list
 * opens, so a tick never moves a row. The student and the teacher use it.
 */
export function PointList({ points, marks, checks, ticks, onTick, own = null, teacher = false, done = false }: { points: readonly string[]; marks: readonly number[]; checks: readonly PointCheck[] | null; ticks: ReadonlySet<number>; onTick?: (i: number) => void; /** What the student ticked, when `ticks` are the teacher's. */ own?: ReadonlySet<number> | null; teacher?: boolean; done?: boolean }) {
  const c = useTheme();
  const [top] = React.useState(() => points.map((_, i) => (done ? ticks.has(i) : checks?.[i]?.state === "seen")));
  const split = done || !!checks;
  const groups = [
    { id: "found", title: !split ? null : own ? "Your teacher gave these" : done ? "You had these" : "Key words found", line: null, rows: points.flatMap((_, i) => (!split || top[i] ? [i] : [])) },
    { id: "rest", title: done ? "Add these next time" : teacher ? "Not found in the text" : "Did you write these?", line: done || teacher ? null : "Tick any you said in your own words.", rows: points.flatMap((_, i) => (split && !top[i] ? [i] : [])) },
  ].filter((g) => g.rows.length);
  return (
    <View style={{ gap: space[5] }}>
      {groups.map((g) => (
        <View key={g.id} style={{ gap: space[2] }}>
          {g.title ? (
            <View>
              <T v="bodyStrong" accessibilityRole="header">
                {g.title}
              </T>
              {g.line ? (
                <T v="small" tone="muted">
                  {g.line}
                </T>
              ) : null}
            </View>
          ) : null}
          <View style={{ backgroundColor: c.card, borderRadius: layout.radius, overflow: "hidden" }}>
            {g.rows.map((i, k) => {
              const p = checks?.[i];
              const on = ticks.has(i);
              const line = p?.state === "judge" ? (teacher || done ? null : "You decide this one") : p?.found.length ? `We saw: ${p.found.join(", ")}${p.state === "partly" && p.missing.length ? `. Not found: ${p.missing.join(", ")}` : ""}` : null;
              return (
                <Pressable
                  key={i}
                  testID={`point-row-${i}`}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on, disabled: !onTick }}
                  accessibilityLabel={`${points[i]}. ${markWord(marks[i] ?? 0)}`}
                  disabled={!onTick}
                  onPress={() => (haptic.select(), onTick?.(i))}
                  style={({ pressed }) => ({ flexDirection: "row", gap: space[3], minHeight: layout.row, paddingVertical: space[3], paddingHorizontal: space[4], borderTopWidth: k ? 1 : 0, borderColor: c.hairline, backgroundColor: pressed ? c.tint : "transparent" })}
                >
                  <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: on ? c.ink : c.fieldLine, backgroundColor: on ? c.lime : c.bg, alignItems: "center", justifyContent: "center" }}>{on ? <Check size={15} color={c.onLime} strokeWidth={3.5} /> : null}</View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Rich text={points[i]!} v="bodyStrong" />
                    {line ? (
                      <T v="small" tone="muted">
                        {line}
                      </T>
                    ) : null}
                    {p && p.state !== "seen" && on && !teacher && !own ? (
                      <T v="small" tone="muted">
                        You said you wrote this
                      </T>
                    ) : null}
                    {own?.has(i) && !on ? <T v="small">You ticked this. Your teacher did not find it.</T> : null}
                  </View>
                  <T v="small" num tone="muted">
                    {markWord(marks[i] ?? 0)}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

/** The marks and what to do next, the student's own text, then the point list. */
function Marking({ item, t, w, checks, review, was, actions, children }: { item: Item; t: WrittenTry; w: Written; checks: PointCheck[] | null; review?: Review; was: number | null; actions: React.ReactNode; children: React.ReactNode }) {
  const check = t.check?.v ?? firstCheck(checks, item.points.length);
  const ticks = new Set(check.ticks);
  const marked = review?.status === "marked" ? new Set(review.ticks ?? []) : null;
  const list = (
    <PointList
      key={marked ? "teacher" : check.done ? "done" : "checking"}
      points={item.points}
      marks={item.pointMarks}
      checks={checks}
      ticks={marked ?? ticks}
      own={marked ? ticks : null}
      done={check.done || !!marked}
      onTick={
        marked
          ? undefined
          : (i) => {
              const n = new Set(ticks);
              if (!n.delete(i)) n.add(i);
              const all = [...n].sort((a, b) => a - b);
              const next = w.edit({ check: { ticks: all, said: all.filter((k) => checks !== null && checks[k]?.state !== "seen"), total: item.points.length, done: check.done } });
              if (check.done) noteAnswers("long", [{ item: historyItem(item.kind, item.id), correct: verdictOf(next) }]);
            }
      }
    />
  );
  return (
    <View style={{ gap: space[5] }}>
      <Panel>
        {marked ? (
          <>
            <Score got={scoreFor(item, marked)} of={item.marks} label="From your teacher" />
            {review?.comment ? <T>{review.comment}</T> : null}
            <T v="small" tone="muted">{`You gave yourself ${num(scoreFor(item, ticks))}`}</T>
          </>
        ) : (
          <Score got={scoreFor(item, ticks)} of={item.marks} label={item.shape === "points" ? "Any 5 count" : check.done ? "Marked by you" : "Your marks so far"} was={was} />
        )}
        {review && !marked ? <T v="small">Sent to your teacher. You will get a notice when it is marked.</T> : null}
        {check.done ? <View style={{ gap: space[1] }}>{actions}</View> : null}
      </Panel>
      {item.kind === "short" ? children : null}
      {list}
      {item.kind === "short" ? null : children}
    </View>
  );
}

function SendButton({ t, review }: { t: WrittenTry; review?: Review }) {
  const [state, setState] = React.useState<{ busy?: boolean; sent?: boolean; error?: string }>({});
  if (review?.status === "marked") return null;
  return (
    <View style={{ gap: space[1] }}>
      <Button
        kind="raised"
        full
        testID="send-teacher"
        label={state.sent ? "Sent to your teacher" : review ? "Send again" : "Send to my teacher"}
        busy={state.busy}
        disabled={state.sent}
        needsServer
        onPress={() => {
          setState({ busy: true });
          sendTry(t).then(
            () => setState({ sent: true }),
            (e: unknown) => setState({ error: loadLine(e) }),
          );
        }}
      />
      {state.error ? <T v="small" tone="danger" accessibilityLiveRegion="polite">{state.error}</T> : null}
    </View>
  );
}

function Five({ body, onChange }: { body: string; onChange: (v: string) => void }) {
  const c = useTheme();
  const five = Array.from({ length: 5 }, (_, i) => body.split("\n")[i] ?? "");
  const refs = React.useRef<(React.ComponentRef<typeof TextInput> | null)[]>([]);
  return (
    <View style={{ borderRadius: layout.radius, borderWidth: 1.5, borderColor: c.fieldLine, backgroundColor: c.bg, overflow: "hidden" }}>
      {five.map((v, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: space[3], paddingLeft: space[4], borderTopWidth: i ? 1 : 0, borderColor: c.hairline }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: "center", justifyContent: "center", borderColor: v.trim() ? c.ink : c.fieldLine, backgroundColor: v.trim() ? c.lime : "transparent" }}>
            <T v="small" num maxFontSizeMultiplier={1.2} style={{ color: v.trim() ? c.onLime : c.muted, fontWeight: "700" }}>
              {i + 1}
            </T>
          </View>
          <TextInput
            ref={(r) => {
              refs.current[i] = r;
            }}
            testID={`point-${i + 1}`}
            accessibilityLabel={`Point ${i + 1}`}
            value={v}
            maxLength={300}
            maxFontSizeMultiplier={1.4}
            selectionColor={c.accent}
            cursorColor={c.link}
            keyboardAppearance={c.dark ? "dark" : "light"}
            returnKeyType={i < 4 ? "next" : "done"}
            submitBehavior={i < 4 ? "submit" : "blurAndSubmit"}
            onSubmitEditing={() => refs.current[i + 1]?.focus()}
            onChangeText={(x) => onChange(five.map((y, k) => (k === i ? x.replace(/\n/g, " ") : y)).join("\n"))}
            style={[scale.body, { flex: 1, minHeight: 56, color: c.ink, paddingRight: space[4], paddingVertical: 0 }, { outlineStyle: "none" } as object]}
          />
        </View>
      ))}
    </View>
  );
}

/** Off until it is turned on. It counts up and never stops the student. */
function Timer({ minutes }: { minutes: number }) {
  const c = useTheme();
  const [from, setFrom] = React.useState<number | null>(null);
  const [now, setNow] = React.useState(0);
  React.useEffect(() => {
    if (from === null) return;
    const k = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(k);
  }, [from]);
  const s = from === null ? 0 : Math.max(0, Math.floor((now - from) / 1000));
  return (
    <Button
      kind="text"
      full={false}
      testID="timer"
      icon={<Clock size={16} color={c.muted} />}
      label={from === null ? "Start timer" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} of ${minutes} min`}
      onPress={() => {
        const at = Date.now();
        setNow(at);
        setFrom(from === null ? at : null);
      }}
    />
  );
}

/** Photos of the student's own page, from the camera or the phone's photos. Only the camera asks for permission, when it is first used. */
function Photos({ paths, urls, onChange }: { paths: string[]; urls: Record<string, string>; onChange?: (p: string[]) => void }) {
  const c = useTheme();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<Record<string, string>>({});
  const camera = usePermission("camera");
  const [big, setBig] = React.useState<string | null>(null);
  async function add(from: "camera" | "photos") {
    setError(null);
    try {
      if (from === "camera") {
        if (camera.state === "blocked") return openPhoneSettings();
        if (camera.state !== "granted" && (await camera.ask()) !== "granted") return setError("The camera is off for this app. You can pick a photo instead.");
      }
      const r = from === "camera" ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.4, base64: true, exif: false }) : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.4, base64: true, exif: false, allowsMultipleSelection: true, selectionLimit: PHOTO_MAX - paths.length });
      if (r.canceled) return;
      setBusy(true);
      let list = [...paths];
      for (const a of r.assets.slice(0, PHOTO_MAX - paths.length)) {
        if (!a.base64) continue;
        const { path } = await addPhoto(a.base64);
        setFresh((f) => ({ ...f, [path]: a.uri }));
        list = [...list, path];
        onChange?.(list);
      }
    } catch (e) {
      setError(loadLine(e));
    }
    setBusy(false);
  }
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[3] }}>
        {paths.map((p, i) => (
          <View key={p} style={{ width: 132, height: 176, borderRadius: layout.radius, overflow: "hidden", backgroundColor: c.tint }}>
            <Pressable accessibilityRole="imagebutton" accessibilityLabel={`Page ${i + 1} of your answer. Open it large`} onPress={() => setBig(p)} style={{ flex: 1 }}>
              <Image source={{ uri: fresh[p] ?? urls[p] }} style={{ width: "100%", height: "100%" }} />
            </Pressable>
            {onChange ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove page ${i + 1}`} onPress={() => onChange(paths.filter((x) => x !== p))} style={{ position: "absolute", top: 4, right: 4, width: 44, height: 44, borderRadius: 22, backgroundColor: c.ink, alignItems: "center", justifyContent: "center" }}>
                <X size={20} color={c.bg} />
              </Pressable>
            ) : null}
          </View>
        ))}
      </View>
      {onChange && paths.length < PHOTO_MAX ? (
        <>
          <Panel style={{ alignItems: "stretch", gap: space[3], borderWidth: 1.5, borderStyle: "dashed", borderColor: c.fieldLine }}>
            {camera.state === "unavailable" ? null : <Button kind="raised" full testID="take-photo" label={paths.length ? "Photograph another page" : "Take a photo"} busy={busy} needsServer onPress={() => void add("camera")} icon={<Camera size={18} color={c.ink} />} />}
            <Button kind="raised" full testID="add-photo" label={paths.length ? "Pick another photo" : "Pick a photo"} busy={busy} needsServer onPress={() => void add("photos")} icon={<ImagePlus size={18} color={c.ink} />} />
          </Panel>
          <T v="small" tone="muted">
            Only your own writing. Never a patient&apos;s paper.
          </T>
        </>
      ) : null}
      <PhotoZoom uri={big ? (fresh[big] ?? urls[big] ?? null) : null} label="Your page" onClose={() => setBig(null)} />
      {error ? <T v="small" tone="danger" accessibilityLiveRegion="polite">{error}</T> : null}
    </View>
  );
}
