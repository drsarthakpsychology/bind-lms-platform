import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { editPatch } from "@/clinic/calendar";
import type { AdminSession } from "@/clinic/contract";
import { changeSeries, clashOf, sessionCalls, useSession, useSessions, useTeachingBatches } from "@/next/api/teaching";
import { addDays, AskLeave, Beside, Button, Card, changed, DateField, dayWords, Field, forgetField, goBack, Group, Load, Panel, Quiet, Row, say, Screen, Segmented, Skeleton, T, Tick, TimeField, timeWords, todayIn, Toggle } from "@/next/kit";
import { attempt, useBatchTop, useMay } from "./shared";
import { bodyOf, draftFrom, draftProblem, sessionName, sortOf, spanWords, whatOf, WHATS, type Draft } from "./words";

/** T3. One form for a new session, a weekly one, and every change. */
export function SessionEdit() {
  const p = useLocalSearchParams<{ id?: string; day?: string }>();
  const id = String(p.id ?? "");
  const batch = useBatchTop();
  const q = useSession(id);
  if (id && !q.data)
    return (
      <Screen title="Change the session" back="/admin/sessions">
        <Load q={q} skeleton={<Skeleton kind="rows" n={5} />} what="the session">
          {() => null}
        </Load>
      </Screen>
    );
  if (!batch.id)
    return (
      <Screen title="New session" back="/admin/sessions">
        <Skeleton kind="rows" n={5} />
      </Screen>
    );
  return <Form key={id || "new"} was={q.data?.session ?? null} cohort={batch.id} day={typeof p.day === "string" ? p.day : null} />;
}

function Form({ was, cohort, day }: { was: AdminSession | null; cohort: string; day: string | null }) {
  const { may, line } = useMay();
  const today = todayIn();
  const [first] = React.useState<Draft>(() => ({ ...draftFrom(was, cohort), ...(day && !was ? { date: day } : {}) }));
  const [d, setD] = React.useState(first);
  const [more, setMore] = React.useState(false);
  const [tried, setTried] = React.useState(false);
  const [clash, setClash] = React.useState<string | null>(null);
  const [which, setWhich] = React.useState(false);
  const [pick, setPick] = React.useState(false);
  const batches = useTeachingBatches();
  const list = batches.data?.list ?? [];
  const forWhom = list.filter((b) => d.cohortIds.includes(b.id)).map((b) => b.name).join(", ");
  const before = useSessions(was ? null : cohort, addDays(today, -21), today);
  const last = [...(before.data ?? [])].reverse().find((s) => s.status !== "cancelled" && !d.topic);
  const set = (x: Partial<Draft>) => setD({ ...d, ...x });
  const fault = draftProblem(d);
  const bad = (at: string) => (tried && fault?.at === at ? fault.words : null);
  const name = `${d.what}, ${dayWords(d.date, true)} at ${timeWords(d.start)}`;

  const done = (words: string) => {
    forgetField("session:topic");
    changed("session.change");
    say(words);
    goBack("/admin/sessions");
  };
  const add = async (anyway: boolean) => {
    try {
      await sessionCalls.addWith(bodyOf(d), { tell: d.tell, anyway, sort: sortOf(d.what) });
    } catch (e) {
      const c = clashOf(e);
      if (c) return setClash(c);
      return void (await attempt(() => Promise.reject(e)));
    }
    done(d.weekly ? "Added for every week" : `Added for ${dayWords(d.date)}`);
  };
  /** Only this day: the one session. All coming: the server changes the plan and every session still to come. */
  const change = async (all: boolean) => {
    setWhich(false);
    let words = "Saved";
    await attempt(async () => {
      const b = bodyOf(d);
      const patch = editPatch({ title: was!.title, date: was!.date, start: was!.start, end: was!.end, kind: was!.kind, place: was!.place, onlineLink: was!.link, cohortIds: was!.cohortIds, compulsory: was!.compulsory } as never, { title: b.title, date: b.date, start: b.start, end: b.end, kind: b.kind, place: b.place ?? "", onlineLink: b.link ?? "", cohortIds: b.cohortIds, compulsory: b.compulsory });
      const sort = sortOf(d.what);
      if (all) {
        const r = await changeSeries(was!.id, { ...patch, sort }, d.tell);
        // The note is for one day, so it stays with this one. One that is over is left alone.
        if (was!.date >= today && was!.status !== "cancelled" && (was!.note ?? "") !== d.note.trim()) await sessionCalls.editWith(was!.id, { note: d.note.trim() || null }, false);
        words = r.from ? `Changed from ${dayWords(r.from, true)} on. ${r.told ? `${r.told} ${r.told === 1 ? "student is" : "students are"} told once` : "Nobody was told"}` : words;
        return;
      }
      await sessionCalls.editWith(was!.id, { ...patch, sort, ...((was!.note ?? "") !== d.note.trim() ? { note: d.note.trim() || null } : {}) }, d.tell);
    });
    done(words);
  };
  const save = async () => {
    setTried(true);
    if (fault) {
      if (fault.at === "cohortIds") setPick(true);
      return;
    }
    if (!was) return add(false);
    if (was.slotId) return setWhich(true);
    return change(false);
  };

  return (
    <Screen
      title={was ? sessionName(was) : name}
      over={forWhom || (d.cohortIds.length || !list.length ? (was ? "Change" : "New") : "Choose a batch")}
      onOver={list.length > 1 || (list.length && !d.cohortIds.length) ? () => setPick(true) : undefined}
      back="/admin/sessions"
      testID="session-edit"
      dock={
        may ? (
          <Button icon={was ? "check" : "plus"} needsNet onPress={save} testID="session-save">
            {was ? "Save changes" : d.weekly ? `Add every ${dayWords(d.date).split(" ")[0]}` : `Add for ${dayWords(d.date).split(" ").slice(1).join(" ")}`}
          </Button>
        ) : undefined
      }
    >
      {line}
      {last && !was ? (
        <Row
          icon="copy"
          title={`Same as ${dayWords(last.date).split(" ")[0]}`}
          sub={`${whatOf(last).topic || whatOf(last).what}. ${spanWords(last)}`}
          onPress={() => {
            const x = draftFrom(last, cohort);
            const n = addDays(last.date, 7);
            setD({ ...x, date: n < today ? addDays(today, 7) : n, note: "" });
          }}
          testID="same-as-last"
        />
      ) : null}
      <Segmented label="What is it" items={[...WHATS]} on={WHATS.indexOf(d.what)} onChange={(i) => set({ what: WHATS[i]! })} testID="session-what" />
      <Field label="About what" value={d.topic} onChange={(topic) => set({ topic })} hint="Mood disorders" max={100} keep={was ? undefined : "session:topic"} testID="session-topic" />
      <DateField label="Day" value={d.date} onChange={(date) => set({ date })} from={today} testID="session-day" />
      <Beside min={8}>
        <TimeField label="From" value={d.start} onChange={(start) => set({ start, ...(d.end <= start ? { end: plus(start, 120) } : {}) })} testID="session-from" />
        <TimeField label="To" value={d.end} onChange={(end) => set({ end })} error={d.end <= d.start ? "The end is before the start." : null} testID="session-to" />
      </Beside>
      <Segmented label="Where" items={["In the room", "Online"]} on={d.online ? 1 : 0} onChange={(i) => set({ online: i === 1 })} testID="session-where" />
      {d.online ? <Field label="Link" value={d.link} onChange={(link) => set({ link })} hint="https://meet.google.com/…" error={bad("link")} help="Students press Join and scan or type the code you show there." testID="session-link" /> : <Field label="Place" value={d.place} onChange={(place) => set({ place })} hint="Room 2" max={80} testID="session-place" />}
      {was ? null : <Segmented label="How often" items={["Once", "Every week"]} on={d.weekly ? 1 : 0} onChange={(i) => set({ weekly: i === 1, until: i === 1 ? (d.until ?? addDays(d.date, 56)) : null })} testID="session-often" />}
      {d.weekly ? <DateField label="Until" value={d.until} onChange={(until) => set({ until })} from={d.date} error={bad("until")} testID="session-until" /> : null}

      {more ? (
        <Group title="More">
          <Row title="Counts for attendance" sub={d.counts ? "Who is missing uses one they can miss" : "Coming is free"} end={<Toggle label="Counts for attendance" on={d.counts} onChange={(counts) => set({ counts })} />} />
          <Row title="Tell students" sub={d.tell ? "They get a notice" : "Nobody is told"} end={<Toggle label="Tell students" on={d.tell} onChange={(tell) => set({ tell })} testID="session-tell" />} />
          <Field label="Note for students" value={d.note} onChange={(note) => set({ note })} lines={2} max={200} hint="Bring your case sheets" />
        </Group>
      ) : (
        <Quiet icon="down" onPress={() => setMore(true)} testID="session-more-fields">
          Attendance, notice, note
        </Quiet>
      )}

      <Panel open={pick} onClose={() => setPick(false)} title="Which batches?" testID="session-batches" foot={<Button onPress={() => setPick(false)}>Done</Button>}>
        <Card pad={false} gap={0}>
          {list.map((b) => (
            <Tick key={b.id} on={d.cohortIds.includes(b.id)} title={b.name} onPress={() => set({ cohortIds: d.cohortIds.includes(b.id) ? d.cohortIds.filter((x) => x !== b.id) : [...d.cohortIds, b.id] })} testID={`session-batch-${b.id}`} />
          ))}
        </Card>
        {bad("cohortIds") ? <T tone="problem">{bad("cohortIds")!}</T> : null}
      </Panel>
      <Panel
        open={!!clash}
        onClose={() => setClash(null)}
        title="Something is already on"
        foot={
          <Button onPress={() => add(true).then(() => setClash(null))} testID="clash-anyway">
            Add it anyway
          </Button>
        }
      >
        <T>{clash?.replace(/\s*Add anyway\?\s*$/, "") ?? ""}</T>
        <Quiet onPress={() => setClash(null)}>Choose another time</Quiet>
      </Panel>
      <Panel open={which} onClose={() => setWhich(false)} title="Which ones change?">
        <Row icon="today" title="Only this day" sub={dayWords(d.date)} onPress={() => void change(false).catch(() => undefined)} testID="change-one" />
        <Row icon="calendar" title="This and all coming ones" sub={`Every ${dayWords(d.date).split(" ")[0]} from now on. Past ones stay${d.tell ? ". One notice goes out" : ""}`} onPress={() => void change(true).catch(() => undefined)} testID="change-all" />
      </Panel>
      <AskLeave on={JSON.stringify(was ? d : { ...d, topic: first.topic }) !== JSON.stringify(first)} home="/admin/sessions" />
    </Screen>
  );
}
const plus = (t: string, m: number) => {
  const [h = 0, x = 0] = t.split(":").map(Number);
  const n = Math.min(23 * 60 + 45, h * 60 + x + m);
  return `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
};
