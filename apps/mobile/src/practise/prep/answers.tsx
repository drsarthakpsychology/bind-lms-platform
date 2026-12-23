import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowRight, Check, ChevronDown, X } from "lucide-react-native";
import * as React from "react";
import { Image, Pressable, TextInput, View } from "react-native";

import type { Block } from "@/api/contract";
import { pushOnce } from "@/api/prefetch";
import { api } from "@/auth";
import { Button, Chips, Field, QuietEmpty, Row, RowList, RowsSkeleton, Screen, Section, StillTrying, T, Tint } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Blocks } from "@/study/blocks";
import { Rich } from "@/study/rich";
import { layout, space, useTheme } from "@/theme";
import { noteAnswers, useRead } from "../api";
import { loadLine } from "../frame";
import { checkPoints, type PointCheck } from "./key-words";
import { PHOTO_MAX, historyItem, scoreOf, verdictOf, wordsIn, type Mark, type SelfCheck, type WrittenKind, type WrittenTry } from "./written";
import { addPhoto, sendTry, useWritten, type Written } from "./written-store";

const enc = encodeURIComponent;

type Card = { kind: WrittenKind; id: string; question: string; marks: number; subjectTitle: string };
type Mine = Card & { tries: number; first: Mark | null; last: Mark | null; writing: boolean };
type Home = { kind: WrittenKind; subjects: { id: string; title: string; topics: { id: string; title: string }[] }[]; due: Card[]; mine: Mine[] };
type Item = { kind: WrittenKind; shape: "long" | "lines" | "line" | "points"; id: string; subjectTitle: string; question: string; marks: number; plan: string[]; points: string[]; pointMarks: number[]; pitfalls: string[]; study: { href: string; label: string } | null };
type Review = { n: number; status: "sent" | "marked"; ticks: number[] | null; comment: string | null };
type Question = { item: Item; minutes: number; sections: { heading: string | null; blocks: Block[]; covers: number[] }[]; tries: unknown[]; reviews: Review[]; photoUrls: Record<string, string> };

const num = (n: number) => String(Math.round(n * 10) / 10);
const scoreFor = (item: Item, ticks: Iterable<number>) => Math.min(item.marks, scoreOf(item.pointMarks, ticks));
export const questionPath = (kind: WrittenKind, id: string, more = "") => `/prep/written?kind=${kind}&id=${enc(id)}${more}`;

const SIZES: Record<WrittenKind, { id: string; name: string }[]> = {
  long: [{ id: "", name: "Any" }, { id: "10", name: "10 marks" }, { id: "15", name: "15 marks" }, { id: "20", name: "20 marks" }],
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
            <Chips label="Length" options={SIZES[kind]} value={size} onChange={setSize} />
            <Button testID="open-one" label="Give me a question" busy={busy} onPress={() => void open()} needsServer />
            {error ? <T v="small" tone="danger" accessibilityLiveRegion="polite">{error}</T> : null}
          </View>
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
const ASK = { long: "", lines: "Answer in 3 to 5 lines", line: "Answer in one line", points: "Give 5 key points" } as const;

/** Long: plan, write, check, improve, one thing at a time. Short: answer, check, next. */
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
  const [showPlan, setShowPlan] = React.useState(false);
  const [showAll, setShowAll] = React.useState(false);
  const [plan, setPlan] = React.useState<string | null>(null);
  const planText = plan ?? (t.plan?.v ?? []).join("\n");
  const [busy, setBusy] = React.useState(false);
  const improving = t.n > 1 && !done;
  const last = w.tries.find((x) => x.n === t.n - 1);
  const missed = new Set(done ? item.points.map((_, i) => i).filter((i) => !t.check!.v.ticks.includes(i)) : []);

  function go(s: Step) {
    haptic.select();
    const check = s === "check" ? openCheck(t, item.points) : null;
    if (check) w.edit({ check });
    setPicked(s);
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
        }}
      />
    ) : long ? (
      <Button testID="improve" label="Improve it" onPress={improve} />
    ) : (
      <Button testID="next" label="Next question" busy={busy} onPress={() => void next()} />
    );

  return (
    <Screen testID="written" title={`${item.marks} marks`} lead={`${item.subjectTitle} · about ${q.minutes} minutes`} footer={footer}>
      <T v="h2">{item.question}</T>
      {long ? <Steps at={step === "write" && improving ? "improve" : step} wrote={wrote} done={done} planned={!!planText.trim()} tries={t.n} onGo={(s) => (s === "improve" ? (done ? improve() : go("write")) : go(s))} /> : null}

      {step === "plan" ? (
        <View style={{ gap: space[4] }}>
          <Lead title="First, plan it" line="Write a few points in a minute, one on each line. Then look at our plan." />
          <Field
            label="Your points"
            area
            value={planText}
            maxLength={4000}
            testID="plan-box"
            onChangeText={(v) => {
              setPlan(v);
              w.edit({ plan: lines(v) });
            }}
          />
          {showPlan ? (
            <Section title="Our plan">
              <Numbered list={item.plan} />
            </Section>
          ) : item.plan.length ? (
            <Button kind="quiet" label="Compare with our plan" testID="show-plan" onPress={() => setShowPlan(true)} />
          ) : null}
        </View>
      ) : null}

      {step === "write" ? (
        <View style={{ gap: space[4] }}>
          <Lead title={!long ? ASK[item.shape] : improving ? "Now make it better" : "Now write your answer"} line={improving ? "Your first try is kept. Add what was missing." : long ? "Type it, or write on paper as in the exam and add a photo." : undefined} />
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
          <Timer minutes={q.minutes} />
          {long ? <Chips label="How to answer" options={[{ id: "type", name: "Type" }, { id: "paper", name: "Photo of paper" }]} value={onPaper ? "paper" : "type"} onChange={(v) => setPaper(v === "paper")} /> : null}
          {onPaper ? (
            <Photos paths={photos} urls={q.photoUrls} onChange={(v) => w.edit({ photos: v })} />
          ) : item.shape === "points" ? (
            <Five body={body} onChange={(v) => w.edit({ body: v })} />
          ) : (
            <Field label="Your answer" area value={body} maxLength={long ? 20000 : 3000} testID="answer-box" onChangeText={(v) => w.edit({ body: v })} style={{ minHeight: long ? 260 : item.shape === "line" ? 72 : 132 }} />
          )}
          {body.trim() && long ? (
            <T v="small" tone="muted">
              {wordsIn(body) === 1 ? "1 word" : `${wordsIn(body)} words`} · kept as you type
            </T>
          ) : null}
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
        <View style={{ gap: space[4] }}>
          <Lead
            title={done ? `You gave yourself ${num(scoreFor(item, t.check!.v.ticks))} of ${item.marks}` : long ? "Now check it" : "Is this right?"}
            line={done ? (t.peek ? "You opened our full answer before you checked." : undefined) : body.trim() ? "We looked for the key words. Tick what you wrote, and untick what you did not." : "Look at your page and tick what you wrote."}
          />
          <Fold title="Your answer" open={!long}>
            {photos.length ? <Photos paths={photos} urls={q.photoUrls} /> : null}
            {body.trim() ? <T>{body}</T> : null}
          </Fold>
          <Marking item={item} t={t} w={w} review={q.reviews.find((r) => r.n === t.n)} />
          {done ? (
            <View style={{ gap: space[2] }}>
              {item.shape === "long" || item.shape === "lines" ? <SendButton t={t} review={q.reviews.find((r) => r.n === t.n)} /> : null}
              {long ? <Button kind="quiet" label="Next question" busy={busy} onPress={() => void next()} /> : <Button kind="quiet" label="Improve it" testID="improve" onPress={improve} />}
            </View>
          ) : (
            <Button kind="text" label="Change my answer" onPress={() => go("write")} />
          )}
        </View>
      ) : null}

      {(done && step === "check") || showAll ? (
        <>
          <Section title="Our full answer">
            <Parts key={done ? "after" : "before"} sections={q.sections} missed={missed} id={item.id} />
          </Section>
          {item.pitfalls.length ? (
            <Section title="Common mistakes">
              <Dots list={item.pitfalls} />
            </Section>
          ) : null}
        </>
      ) : (
        <Button kind="text" testID="show-full" label="Show our full answer" onPress={showFull} />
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

function Steps({ at, wrote, done, planned, tries, onGo }: { at: string; wrote: boolean; done: boolean; planned: boolean; tries: number; onGo: (s: Step | "improve") => void }) {
  const c = useTheme();
  const steps = [
    { id: "plan", label: "Plan", ok: planned, off: false },
    { id: "write", label: "Write", ok: wrote, off: false },
    { id: "check", label: "Check", ok: done, off: !wrote },
    { id: "improve", label: "Improve", ok: done && tries > 1, off: !done && tries === 1 },
  ] as const;
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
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
            style={({ pressed }) => ({ flex: 1, minHeight: 56, borderRadius: layout.radius, paddingHorizontal: 10, justifyContent: "center", backgroundColor: on ? c.ink : c.tint, transform: [{ scale: pressed ? 0.97 : 1 }] })}
          >
            {s.ok ? <Check size={14} strokeWidth={3} color={on ? c.bg : c.ink} /> : <T v="small" style={{ color: on ? c.bg : c.muted }}>{i + 1}</T>}
            <T v="small" numberOfLines={1} style={{ color: on ? c.bg : s.off ? c.muted : c.ink, fontWeight: "700" }}>
              {s.label}
            </T>
          </Pressable>
        );
      })}
    </View>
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
  const ctx = { moduleId: "prep", sectionId: id, view: "student" as const };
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

/** One point: a tick, its marks, and what we saw. Used by the student and the teacher. */
export function PointRow({ point, marks, check, on, teacher, onPress, by }: { point: string; marks: number; check?: PointCheck; on: boolean; teacher?: boolean; onPress?: () => void; by?: boolean }) {
  const c = useTheme();
  const line = !check ? null : check.state === "seen" ? `We saw: ${check.found.join(", ")}` : check.state === "partly" ? `We saw: ${check.found.join(", ")}. We did not see: ${check.missing.join(", ")}` : "We did not see this";
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: !onPress }} accessibilityLabel={`${point}. ${num(marks)} marks`} disabled={!onPress} onPress={onPress} style={({ pressed }) => ({ flexDirection: "row", gap: space[3], minHeight: layout.row, paddingVertical: space[3], borderTopWidth: 1, borderColor: c.hairline, opacity: pressed ? 0.7 : 1 })}>
      <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: c.ink, backgroundColor: on ? c.ink : "transparent", alignItems: "center", justifyContent: "center" }}>{on ? <Check size={15} color={c.bg} strokeWidth={3} /> : null}</View>
      <View style={{ flex: 1, gap: 2 }}>
        <Rich text={point} v="body" />
        {line ? <T v="small" tone="muted">{line}</T> : null}
        {check && check.state !== "seen" && !teacher ? <T v="small">{on ? "You said you wrote this" : "Did you say it another way? Tick it."}</T> : null}
        {by !== undefined ? <T v="small" tone={by ? "link" : "muted"}>{by ? "Your teacher gave this" : "Your teacher did not find this"}</T> : null}
      </View>
      <T v="small" num>{num(marks)}</T>
    </Pressable>
  );
}

function Marking({ item, t, w, review }: { item: Item; t: WrittenTry; w: Written; review?: Review }) {
  const text = t.body?.v ?? "";
  const checks = React.useMemo(() => (text.trim() ? checkPoints(item.points, text) : null), [item.points, text]);
  const check = t.check?.v ?? firstCheck(checks, item.points.length);
  const ticks = new Set(check.ticks);
  const marked = review?.status === "marked" ? new Set(review.ticks ?? []) : null;
  return (
    <View style={{ gap: space[3] }}>
      {marked ? (
        <Tint>
          <T v="bodyStrong">{`Your teacher gave ${num(scoreFor(item, marked))} of ${item.marks}`}</T>
          {review?.comment ? <T>{review.comment}</T> : null}
        </Tint>
      ) : review ? (
        <T v="small" tone="muted">Sent to your teacher. You will get a notice when it is marked.</T>
      ) : null}
      <View>
        {item.points.map((p, i) => (
          <PointRow
            key={i}
            point={p}
            marks={item.pointMarks[i] ?? 0}
            check={checks?.[i]}
            on={ticks.has(i)}
            by={marked ? marked.has(i) : undefined}
            onPress={() => {
              haptic.select();
              const n = new Set(ticks);
              if (!n.delete(i)) n.add(i);
              const list = [...n].sort((a, b) => a - b);
              const next = w.edit({ check: { ticks: list, said: list.filter((k) => checks !== null && checks[k]?.state !== "seen"), total: item.points.length, done: check.done } });
              if (check.done) noteAnswers("long", [{ item: historyItem(item.kind, item.id), correct: verdictOf(next) }]);
            }}
          />
        ))}
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <T v="bodyStrong">{item.shape === "points" ? "Any 5 count" : "Your marks"}</T>
        <T v="bodyStrong" num accessibilityLiveRegion="polite" testID="score">{`${num(scoreFor(item, ticks))} of ${item.marks}`}</T>
      </View>
    </View>
  );
}

function SendButton({ t, review }: { t: WrittenTry; review?: Review }) {
  const [state, setState] = React.useState<{ busy?: boolean; sent?: boolean; error?: string }>({});
  if (review?.status === "marked") return null;
  return (
    <View style={{ gap: space[1] }}>
      <Button
        kind="quiet"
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
  const five = Array.from({ length: 5 }, (_, i) => body.split("\n")[i] ?? "");
  const refs = React.useRef<(React.ComponentRef<typeof TextInput> | null)[]>([]);
  return (
    <View style={{ gap: space[3] }}>
      {five.map((v, i) => (
        <Field
          key={i}
          label={`Point ${i + 1}`}
          value={v}
          maxLength={300}
          testID={`point-${i + 1}`}
          inputRef={(r) => {
            refs.current[i] = r;
          }}
          returnKeyType={i < 4 ? "next" : "done"}
          submitBehavior={i < 4 ? "submit" : "blurAndSubmit"}
          onSubmitEditing={() => refs.current[i + 1]?.focus()}
          onChangeText={(x) => onChange(five.map((y, k) => (k === i ? x.replace(/\n/g, " ") : y)).join("\n"))}
        />
      ))}
    </View>
  );
}

/** Off until it is turned on. It counts up and never stops the student. */
function Timer({ minutes }: { minutes: number }) {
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
      label={from === null ? "Start timer" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} of ${minutes} min`}
      onPress={() => {
        const at = Date.now();
        setNow(at);
        setFrom(from === null ? at : null);
      }}
    />
  );
}

/** Photos of the student's own page. The phone's photo picker needs no permission. */
function Photos({ paths, urls, onChange }: { paths: string[]; urls: Record<string, string>; onChange?: (p: string[]) => void }) {
  const c = useTheme();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<Record<string, string>>({});
  async function add() {
    setError(null);
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.4, base64: true, exif: false, allowsMultipleSelection: true, selectionLimit: PHOTO_MAX - paths.length });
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
            <Image source={{ uri: fresh[p] ?? urls[p] }} accessibilityLabel={`Page ${i + 1} of your answer`} style={{ width: "100%", height: "100%" }} />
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
          <Button kind="quiet" testID="add-photo" label={paths.length ? "Add another page" : "Pick a photo of your page"} busy={busy} needsServer onPress={() => void add()} icon={<ArrowRight size={18} color={c.ink} />} />
          <T v="small" tone="muted">Take the photo with your camera first. Only your own writing. Never a patient&apos;s paper.</T>
        </>
      ) : null}
      {error ? <T v="small" tone="danger" accessibilityLiveRegion="polite">{error}</T> : null}
    </View>
  );
}
