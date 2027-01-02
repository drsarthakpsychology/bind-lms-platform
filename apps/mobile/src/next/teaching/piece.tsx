import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Image, View } from "react-native";

import { adminCalls, getLectureReview } from "@/admin/api";
import type { TaskRow } from "@/admin/extra";
import { openLink } from "@/lib/open";
import type { TodayDecideBody } from "@/api/contract-today";
import { laterHeld } from "@/next/held";
import type { Write } from "@/next/unsent";
import { readWorkId, useLabRecord, useWork, useWritten, type Work, type WrittenAnswer } from "@/next/api/teaching";
import { Avatar, Badge, Beside, Button, Card, Counter, Empty, ErrorBox, Field, goBack, Group, KeyValue, later, leaveTo, Lines, Load, Notice, open, Panel, Quiet, Round, Row, Screen, Skeleton, Stack, T, Table, Tick, useLook, useRoom } from "@/next/kit";
import { EarlierDecisions } from "@/next/clinic/earlier";
import { showWork, WORD } from "./work";
import { quietly, useMay } from "./shared";
import { agoWords, firstName } from "./words";

/** T13. One piece of work: read, decide, and the next one comes by itself. */
export function PiecePage() {
  const p = useLocalSearchParams<{ id: string; lecture?: string }>();
  const id = String(p.id ?? "");
  const at = readWorkId(id);
  if (at?.kind === "task") return <TaskPiece key={id} id={id} lessonId={at.lessonId} sub={at.id} lecture={p.lecture} />;
  if (at?.kind === "written") return <WrittenPiece key={id} id={id} raw={at.id} />;
  if (at?.kind === "lab") return <LabPiece key={id} user={at.user} exp={at.exp} />;
  return <Plain raw={id} />;
}

/** Today and notices know only the server's own id: the queue says which piece that is. */
function Plain({ raw }: { raw: string }) {
  const q = useWork();
  const w = q.data?.find((x) => x.id.split("~").slice(1).includes(raw));
  if (w) return w.kind === "written" ? <WrittenPiece id={w.id} raw={raw} /> : <TaskPiece id={w.id} lessonId={w.lessonId ?? ""} sub={raw} />;
  if (!q.data)
    return (
      <Screen title="Work" back="/admin/work">
        <Load q={q} skeleton={<Skeleton kind="card" n={2} />} what="this piece of work">
          {() => null}
        </Load>
      </Screen>
    );
  return (
    <Screen title="Work" back="/admin/work">
      <Empty title="This is not here any more" button="Work students sent" onPress={() => leaveTo("/admin/work")} />
    </Screen>
  );
}

/** What waits after this one, and going there. */
/** Opened from a list (`one=1`): after the answer the list is there again, at the same place. */
function useNext(id: string, lecture?: string) {
  const { one, from } = useLocalSearchParams<{ one?: string; from?: string }>();
  const q = useWork();
  const rest = (q.data ?? []).filter((w) => w.state === "sent" && w.id !== id && (!lecture || w.lessonId === lecture));
  return {
    left: rest.length,
    go: () => {
      const n = rest[0];
      if (from === "notice") leaveTo("/admin/work");
      else if (n && one !== "1") router.replace(`/admin/work/${n.id}${lecture ? `?lecture=${lecture}` : ""}`);
      else goBack("/admin/work");
    },
  };
}
const leftWords = (n: number) => (n ? `${n} left` : "That was the last one");

function TaskPiece({ id, lessonId, sub, lecture }: { id: string; lessonId: string; sub: string; lecture?: string }) {
  const q = useQuery({ queryKey: ["admin", "task-review12", lessonId], queryFn: () => getLectureReview(lessonId) });
  const r = q.data?.items.find((x) => x.submissionId === sub);
  if (!q.data)
    return (
      <Screen title="Work" back="/admin/work">
        <Load q={q} skeleton={<Skeleton kind="card" n={2} />} what="this piece of work">
          {() => null}
        </Load>
      </Screen>
    );
  if (!r)
    return (
      <Screen title="Work" back="/admin/work">
        <Empty title="They took it back" button="Work students sent" onPress={() => goBack("/admin/work")}>
          It comes again when they send it.
        </Empty>
      </Screen>
    );
  return <TaskOne id={id} r={r} lesson={q.data.lecture.title} kind={q.data.task?.kind ?? "text"} max={q.data.task?.maxMarks ?? null} notes={q.data.redoNotes} lecture={lecture} />;
}

const REDO = ["Please write more. A few lines are not enough.", "I could not open the file. Send it again as a PDF.", "This is not about this lecture."];
function TaskOne({ id, r, lesson, kind, max, notes, lecture }: { id: string; r: TaskRow; lesson: string; kind: string; max: number | null; notes: string[]; lecture?: string }) {
  const { may, line } = useMay();
  const next = useNext(id, lecture);
  const name = firstName(r.name);
  const [marks, setMarks] = React.useState<number | null>(r.score ?? (r.quiz && max === r.quiz.total ? r.quiz.right : null));
  const [words, setWords] = React.useState("");
  const [panel, setPanel] = React.useState<null | "redo" | "reject" | "reopen">(null);
  const [note, setNote] = React.useState("");
  const waits = r.state === "sent";
  const state = r.state === "unknown" || r.state === "not_done" ? "sent" : r.state;
  const title = r.quiz ? `${name}’s quiz, ${r.quiz.right} of ${r.quiz.total} right` : kind === "linkedin" ? `${name}’s post` : r.files.length ? `${name}’s file` : `${name}’s text`;
  const decide = (word: string, to: Work["state"], send: TodayDecideBody | Write) => {
    let back = () => {};
    setPanel(null);
    const o = {
      policy: "work.decide" as const,
      word: `${word}. ${leftWords(next.left)}`,
      show: () => {
        back = showWork([id], to);
      },
      back: () => back(),
      changes: "work.answer" as const,
    };
    if ("door" in send) laterHeld(o, send);
    else later({ ...o, keep: [send] });
    next.go();
  };
  const again = (why: string) => decide(`${name} does it again`, "redo", panel === "reopen" ? { method: "POST", path: `/admin/submissions/${encodeURIComponent(r.submissionId!)}/reopen`, body: { note: why } } : { door: "task", id: r.submissionId!, decision: "redo", note: why });
  const accept = () => decide("Accepted", "accepted", { door: "task", id: r.submissionId!, decision: "accept", marks: max === null ? null : marks, ...(words.trim() ? { note: words.trim() } : {}) });
  const file = (get: () => Promise<{ url: string }>) => quietly(async () => void (await openLink((await get()).url)));
  const ready = notes.length ? notes : REDO;
  return (
    <>
      <Screen
        title={title}
        over={lesson}
        back="/admin/work"
        testID="piece"
        still
        side={<Round icon="me" label={`Open ${r.name}`} onPress={() => open(`/admin/student/${r.studentId}`)} testID="piece-student" />}
        dock={
          !may ? undefined : waits ? (
            <Stack gap={8}>
              <Button icon="check" onPress={accept} testID="piece-accept">
                {max !== null && marks !== null ? `Accept, ${marks} of ${max}` : "Accept"}
              </Button>
              <Beside min={8}>
                <Quiet icon="refresh" onPress={() => (setNote(""), setPanel("redo"))} testID="piece-redo">
                  Do it again
                </Quiet>
                <Quiet icon="cross" onPress={() => (setNote(""), setPanel("reject"))} testID="piece-reject">
                  Not accepted
                </Quiet>
              </Beside>
            </Stack>
          ) : next.left ? (
            <Button icon="next" onPress={next.go}>
              Next one
            </Button>
          ) : undefined
        }
      >
        {line}
        <Row lead={<Avatar name={r.name} size={44} />} title={r.name} sub={[r.cohorts.join(", "), r.sentAt ? `sent ${agoWords(r.sentAt)}${agoWords(r.sentAt) === "just now" ? "" : " ago"}` : ""].filter(Boolean).join(", ")} more={!waits ? <Badge tone={WORD[state].tone}>{WORD[state].word}</Badge> : r.late ? <Badge tone="careful">Sent late</Badge> : undefined} />
        {r.flags.map((f) => (
          <Notice key={f.kind + f.text} tone="careful">
            {f.text}
          </Notice>
        ))}
        {r.quiz ? <T tone="soft">The quiz was checked by itself. The marks start from it.</T> : null}
        {r.text ? (
          <Card>
            {r.text.split(/\n\n+/).map((x, i) => (
              <T key={i} v="read">
                {x}
              </T>
            ))}
          </Card>
        ) : null}
        {r.link ? <Row icon="link" title="Open the post" sub={r.link.handle ? `By ${r.link.handle}` : r.link.url.replace(/^https:\/\/(www\.)?/, "").slice(0, 60)} onPress={() => void openLink(r.link!.url)} testID="piece-link" /> : null}
        {r.files.map((f) => (
          <Row key={f.id} icon="paper" title={f.name} sub="Open the file" onPress={() => file(() => adminCalls.submissionFile(r.submissionId!, f.id))} testID={`piece-file-${f.id}`} />
        ))}
        {r.hasAudio ? <Row icon="mic" title="Voice answer" sub="Listen to it" onPress={() => file(() => adminCalls.submissionAudio(r.submissionId!))} /> : null}
        {r.note ? (
          <Group title={`${name} writes`}>
            <T>{r.note}</T>
          </Group>
        ) : null}
        {r.feedback ? (
          <Group title="You wrote">
            <T>{r.feedback}</T>
          </Group>
        ) : null}
        {waits && may ? (
          <Group title="For the student">
            {max !== null ? <Counter label="Marks" sub={marks === null ? `No marks yet, ${max} at most` : `of ${max}`} value={marks ?? 0} max={max} onChange={setMarks} testID="piece-marks" /> : null}
            <Field label="A few words, if you like" value={words} onChange={setWords} lines={3} max={2000} keep={`work:${id}`} testID="piece-words" />
          </Group>
        ) : null}
        {r.earlierFiles?.length ? (
          <Group title="Earlier try">
            {r.earlierFiles.map((f) => (
              <Row key={f.id} icon="paper" tone="soft" title={f.name} sub="Sent before you asked again" onPress={() => file(() => adminCalls.submissionFile(r.submissionId!, f.id))} testID={`piece-old-${f.id}`} />
            ))}
          </Group>
        ) : null}
        <EarlierDecisions list={r.earlier} testID="piece-earlier" />
        {!waits && (r.state === "accepted" || r.state === "rejected") && may ? (
          <Quiet icon="undo" onPress={() => (setNote(""), setPanel("reopen"))} testID="piece-reopen">
            {r.state === "rejected" ? "Open it again" : "Ask for it again after all"}
          </Quiet>
        ) : null}
      </Screen>
      <Panel
        open={panel === "redo" || panel === "reopen"}
        onClose={() => setPanel(null)}
        title="What should be different?"
        foot={
          <Button icon="refresh" off={note.trim() ? false : "Write one line first"} onPress={() => again(note.trim())} testID="redo-send">
            Ask to do it again
          </Button>
        }
      >
        <T tone="soft">{`Tap one to send it. ${name} reads it, and you can undo it.`}</T>
        {ready.map((t) => (
          <Row key={t} icon="refresh" title={t} grow={false} onPress={() => again(t)} />
        ))}
        <Field label="In your own words" value={note} onChange={setNote} lines={3} max={2000} testID="redo-note" />
      </Panel>
      <Panel
        open={panel === "reject"}
        onClose={() => setPanel(null)}
        title={`Not accepted, for ${name}`}
        foot={
          <Button tone="problem" off={note.trim() ? false : "Write why"} onPress={() => decide("Not accepted", "rejected", { door: "task", id: r.submissionId!, decision: "reject", note: note.trim() })} testID="reject-send">
            Not accepted
          </Button>
        }
      >
        <T>{`${name} is told why, and cannot send it again unless you open it again. If they should try once more, choose Do it again.`}</T>
        <Field label="Why?" value={note} onChange={setNote} lines={3} max={2000} testID="reject-note" />
      </Panel>
    </>
  );
}

/* --------------------------------------------------- a written answer --------------------------------------------------- */

function WrittenPiece({ id, raw }: { id: string; raw: string }) {
  const q = useWritten(raw);
  if (!q.data)
    return (
      <Screen title="Written answer" back="/admin/work">
        <Load q={q} skeleton={<Skeleton kind="card" n={2} />} what="this answer">
          {() => null}
        </Load>
      </Screen>
    );
  return <WrittenOne id={id} r={q.data} />;
}
function WrittenOne({ id, r }: { id: string; r: WrittenAnswer }) {
  const { may, line } = useMay();
  const next = useNext(id);
  const [ticks, setTicks] = React.useState<number[]>(r.ticks ?? r.ownTicks);
  const [words, setWords] = React.useState(r.comment ?? "");
  const [big, setBig] = React.useState<string | null>(null);
  const got = ticks.reduce((n, i) => n + (r.marks[i] ?? 0), 0);
  const all = r.marks.reduce((a, b) => a + b, 0);
  const save = () => {
    let back = () => {};
    laterHeld({
      policy: "work.decide",
      word: `${got} of ${all}. ${leftWords(next.left)}`,
      show: () => {
        back = showWork([id], "marked");
      },
      back: () => back(),
      changes: "work.answer",
    }, { door: "written", id: r.id, ticks: [...ticks].sort((a, b) => a - b), comment: words.trim(), ...(r.sentAt ? { sentAt: r.sentAt } : {}) });
    next.go();
  };
  return (
    <Screen
      title={`${firstName(r.student)}’s written answer`}
      over={r.status === "marked" ? "Marked" : r.sentAt ? `Waits ${agoWords(r.sentAt)}` : undefined}
      back="/admin/work"
      still
      testID="written"
      dock={
        may ? (
          <Button icon="check" onPress={save} testID="give-marks">
            {`Give ${got} of ${all}`}
          </Button>
        ) : undefined
      }
    >
      {line}
      <T v={r.question.length > 70 ? "bold" : "h2"}>{r.question}</T>
      {r.photoUrls.map((u, i) => (
        <PagePhoto key={u} url={u} label={`Page ${i + 1}`} onPress={() => setBig(u)} />
      ))}
      {r.body.trim() ? (
        <Card>
          {r.body.trim().split(/\n\n+/).map((x, i) => (
            <T key={i} v="read">
              {x}
            </T>
          ))}
        </Card>
      ) : null}
      <Group title="What must be in it">
        <T v="small">{r.ticks ? "Your ticks." : `The ticks start from what ${firstName(r.student)} ticked.`}</T>
        <Card pad={false} gap={0}>
          {r.points.map((t, i) => (
            <Tick key={i} on={ticks.includes(i)} title={t} sub={`${r.marks[i] ?? 0} ${r.marks[i] === 1 ? "mark" : "marks"}`} off={!may} onPress={() => setTicks(ticks.includes(i) ? ticks.filter((x) => x !== i) : [...ticks, i])} testID={`point-${i}`} />
          ))}
        </Card>
      </Group>
      {may ? <Field label="A few words, if you like" value={words} onChange={setWords} lines={3} max={2000} keep={`written:${r.id}`} testID="written-words" /> : r.comment ? <T>{r.comment}</T> : null}
      <Panel open={!!big} onClose={() => setBig(null)} title={`${firstName(r.student)}’s page`}>
        {big ? <PagePhoto url={big} label="The page, large" /> : null}
        {big ? (
          <Quiet icon="search" onPress={() => void openLink(big)}>
            Open it to zoom
          </Quiet>
        ) : null}
      </Panel>
    </Screen>
  );
}
function PagePhoto({ url, label, onPress }: { url: string; label: string; onPress?: () => void }) {
  const room = useRoom();
  const [bad, setBad] = React.useState(false);
  if (bad) return <ErrorBox what="this page" onRetry={() => setBad(false)} />;
  return (
    <Card pad={false} onPress={onPress} label={label}>
      <Image source={{ uri: url }} accessibilityLabel={label} onError={() => setBad(true)} resizeMode="contain" style={{ width: room, height: room * 1.35, borderRadius: 8 }} />
    </Card>
  );
}

/* ----------------------------------------------------- lab work ----------------------------------------------------- */

function LabPiece({ user, exp }: { user: string; exp: string }) {
  const q = useLabRecord(user, exp);
  const d = q.data;
  if (!d || d.status !== "ok")
    return (
      <Screen title="Lab work" back="/admin/work">
        {d ? (
          <Empty title={d.status === "none" ? "They did not do this one yet" : "Not switched on yet"} />
        ) : (
          <Load q={q} skeleton={<Skeleton kind="card" n={2} />} what="the lab work">
            {() => null}
          </Load>
        )}
      </Screen>
    );
  const chart = d.numbers?.chart;
  return (
    <Screen
      title={`${firstName(d.name)}, ${d.expTitle}`}
      over={d.cohort}
      under={d.runs.length > 1 ? `Tried it ${d.runs.length} times` : undefined}
      back="/admin/work"
      testID="lab-piece"
      side={<Round icon="me" label={`Open ${d.name}`} onPress={() => open(`/admin/student/${d.userId}`)} />}
      dock={
        <Button icon="check" onPress={() => goBack("/admin/work")}>
          I have read it
        </Button>
      }
    >
      {d.numbers ? (
        <>
          <Card>
            <KeyValue items={d.numbers.facts.map((f) => [f.label, f.value])} />
          </Card>
          {d.numbers.reading ? <T>{d.numbers.reading}</T> : null}
          {chart?.kind === "bars" ? (
            <Card>
              <T v="bold">{`${chart.label}${chart.unit ? `, ${chart.unit}` : ""}`}</T>
              <Bars items={chart.items} />
            </Card>
          ) : null}
          {d.numbers.tables.map((t) => (
            <Card key={t.caption}>
              <T v="bold">{t.caption}</T>
              <Table head={t.head} rows={t.rows.map((r) => r.map(String))} />
              {t.note ? <T v="small">{t.note}</T> : null}
            </Card>
          ))}
          {d.numbers.exclusions.length ? <Lines items={d.numbers.exclusions} icon="info" /> : null}
        </>
      ) : (
        <Notice tone="careful">The numbers of this one could not be read.</Notice>
      )}
      {d.report ? (
        <Group title={`Report, ${d.report.met} of ${d.report.total} points are in it`}>
          {d.report.checks.map((c) => (
            <Row key={c.label} icon={c.met ? "check" : "cross"} tone={c.met ? "good" : "careful"} title={c.label} sub={c.met ? undefined : c.feedback} />
          ))}
          {(d.report.sections ?? []).map((s) => (
            <Card key={s.title}>
              <T v="bold">{s.title}</T>
              <T v="read">{s.text}</T>
            </Card>
          ))}
        </Group>
      ) : (
        <T tone="soft">No report yet.</T>
      )}
    </Screen>
  );
}
function Bars({ items }: { items: { label: string; value: number; highlight?: boolean }[] }) {
  const top = Math.max(1, ...items.map((i) => i.value));
  return (
    <Stack gap={8}>
      {items.map((i) => (
        <BarLine key={i.label} label={i.label} value={i.value} share={i.value / top} strong={!!i.highlight} />
      ))}
    </Stack>
  );
}
export function BarLine({ label, value, share, strong, unit = "" }: { label: string; value: number; share: number; strong?: boolean; unit?: string }) {
  const { c } = useLook();
  return (
    <View accessible accessibilityLabel={`${label}, ${value}${unit}`} style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <T flex>{label}</T>
        <T v="bold">{`${value}${unit}`}</T>
      </View>
      <View style={{ height: 10, borderRadius: 3, backgroundColor: c.rest, overflow: "hidden" }}>
        <View style={{ height: 10, borderRadius: 3, width: `${Math.round(Math.max(0, Math.min(1, share)) * 100)}%`, backgroundColor: strong ? c.blue : c.word }} />
      </View>
    </View>
  );
}
