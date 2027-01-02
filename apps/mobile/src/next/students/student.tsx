import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { focusBatch } from "../api/focus";
import type * as S from "../api/students";
import { has, studentsApi, useBatchList, useCanWrite, useStudent, useStudentMessages } from "../api/students";
import { Avatar, Badge, Beside, Blocks, BlueCard, Button, Card, confirmed, dayWords, Empty, Field, Group, Load, Notice, open, openTab, Panel, Quiet, Round, Row, Screen, T, timeWords } from "../kit";
import { firstOf, many, matters, type Matter } from "./logic";
import { MovePanel } from "./list";
import { call, write } from "./open";
import { act, Door, LookOnly, MenuPanel, messageTo, pause, remind, reopen, sendLink, Some, studentAt, useId } from "./parts";
import { at } from "./time";

/** S2. What matters now about one student, and the next step. */
export default function StudentPage() {
  const id = useId();
  const q = useStudent(id);
  const p = q.data;
  const may = useCanWrite();
  const batches = useBatchList();
  const [panel, setPanel] = React.useState<"dots" | "end" | "move" | "note" | "messages" | null>(null);
  const close = () => setPanel(null);
  if (q.error instanceof ApiFailure && q.error.code === "not_found" && !p)
    return (
      <Screen title="Not here any more" back="/admin/students">
        <Empty title="This account was deleted." button="Back to students" onPress={() => openTab("/admin/students")}>
          Nothing of it is left to see.
        </Empty>
      </Screen>
    );
  const first = p ? firstOf(p.name) : "";
  return (
    <>
      <Screen title={p?.name ?? "Student"} back="/admin/students" side={p ? <Round icon="more" label="More" onPress={() => setPanel("dots")} testID="student-dots" /> : undefined} onRefresh={q.refetch} under={p ? <Who p={p} /> : undefined} testID="student">
        <Load q={q} skeleton="blue" what="this student">
          {(d) => (
            <>
              <LookOnly />
              <Reach p={d} may={may} />
              <Now p={d} may={may} onBatch={() => setPanel("move")} running={(batches.data ?? []).filter((b) => b.state === "running").length} />
              <Numbers p={d} />
              <Group title={`About ${first}`}>
                <Door icon="calendar" title="Days and sessions" says={d.sessions ? `Came to ${d.sessions.came} of ${d.sessions.held} sessions` : d.startsOn ? `Starts ${dayWords(d.startsOn, true)}` : "OPD, sessions and leave"} to={studentAt(d.id, "days")} testID="door-days" />
                <Door icon="play" title="Lectures and activity" says={d.lines.learning} to={studentAt(d.id, "learning")} testID="door-learning" />
                <Door icon="message" title="Messages" says={d.lines.messages} onPress={() => setPanel("messages")} testID="door-messages" />
                <Door icon="certificate" title="Certificates and letters" says={d.lines.certificates} to={`/admin/certificates?student=${d.id}`} testID="door-certificates" />
                <Door icon="key" title="Details and login" says={d.loginLine} to={studentAt(d.id, "details")} testID="door-details" />
                {has("note") || d.note ? <Door icon="pen" title="Notes for myself" says={d.note || "Only you see them"} onPress={() => setPanel("note")} testID="door-note" /> : null}
              </Group>
            </>
          )}
        </Load>
      </Screen>
      {p ? (
        <>
          <MenuPanel
            open={panel === "dots"}
            onClose={close}
            title={p.name}
            items={[
              p.mobile ? { icon: "send", title: "WhatsApp", sub: p.mobile, run: () => write(p.mobile!), testID: "dots-whatsapp" } : null,
              may && p.state !== "ended" ? { icon: "key", title: "Send login link", sub: "An older link stops working", run: () => void sendLink(p) } : null,
              may ? { icon: "certificate", title: "Give a certificate or badge", run: () => open(`/admin/certificates/give?who=${p.id}`), testID: "dots-give" } : null,
              may && p.state !== "ended" ? { icon: "lock", title: "What they can open", run: () => open(`/admin/access?who=${p.id}`) } : null,
              may && p.state !== "ended" && has("move") ? { icon: "people", title: "Move to another batch", run: () => setPanel("move"), testID: "dots-move" } : null,
              may && p.state === "active" ? { icon: "pause", title: "Pause sign in", sub: "They are signed out at once. OPD days stay", run: () => pause([p], true), testID: "dots-pause" } : null,
              may && p.state === "paused" ? { icon: "play", title: "Resume sign in", run: () => pause([p], false) } : null,
              may && p.state === "ended" ? { icon: "trash", title: "Delete for good", tone: "problem", run: () => open(`/admin/remove?student=${p.id}`) } : null,
              may && p.state !== "ended" ? { icon: "leave", title: `End ${first}`, tone: "problem", run: () => setPanel("end"), testID: "dots-end" } : null,
            ]}
          />
          <EndPanel p={p} open={panel === "end"} onClose={close} />
          <MovePanel open={panel === "move"} onClose={close} students={[p]} batches={batches.data ?? []} />
          <MessagesPanel p={p} open={panel === "messages"} onClose={close} may={may} />
          <NotePanel p={p} open={panel === "note"} onClose={close} may={may} />
        </>
      ) : null}
    </>
  );
}

function Who({ p }: { p: S.StudentPage }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 4, marginBottom: 6 }}>
      <Avatar name={p.name} photo={p.photo} size={56} />
      <View style={{ flex: 1, gap: 4, alignItems: "flex-start" }}>
        <T v="lead" tone="soft">
          {[p.batches.map((b) => b.name).join(" and ") || "In no batch", p.roll].filter(Boolean).join(". ")}
        </T>
        {p.batches.length > 1 ? <T v="small">{`The numbers are for ${p.batches[0]!.name}`}</T> : null}
        {p.oftenLate ? <Badge icon="late">Often late</Badge> : null}
      </View>
    </View>
  );
}

/** As on a profile: Call and Message side by side. WhatsApp and the rest stand behind the three dots. */
function Reach({ p, may }: { p: S.StudentPage; may: boolean }) {
  return (
    <Beside min={7}>
      <Button icon="phone" off={p.mobile ? false : "No number"} onPress={() => call(p.mobile!)} testID="student-call">
        Call
      </Button>
      {may && p.state !== "ended" ? (
        <Button soft icon="message" onPress={() => messageTo([p.id])} testID="student-message">
          Message
        </Button>
      ) : null}
    </Beside>
  );
}

/** One sentence, and what to do about it. What else is true stands behind one word. */
function Now({ p, may, onBatch, running }: { p: S.StudentPage; may: boolean; onBatch: () => void; running: number }) {
  const [all, setAll] = React.useState(false);
  const list = matters(p);
  const top = list[0]!;
  const rest = list.slice(1);
  const first = firstOf(p.name);
  const run = (m: Matter): unknown => {
    switch (m.act) {
      case "reopen":
        return reopen(p);
      case "resume":
        return pause([p], false);
      case "link":
        return sendLink(p);
      case "answer":
        return focusBatch(p.batches[0]?.id, running), open("/admin/opd/requests");
      case "read":
        return open(p.waits.paperId ? `/admin/paper/${encodeURIComponent(p.waits.paperId)}?name=${encodeURIComponent(p.name)}` : studentAt(p.id, "cases"));
      case "call":
        return p.mobile ? call(p.mobile) : messageTo([p.id]);
      case "remind":
        return remind([p.id], "papers", first);
      case "day":
        return m.button === "See the days" ? open(studentAt(p.id, "days")) : (focusBatch(p.batches[0]?.id, running), open(`/admin/opd/seat?who=${p.id}`));
      case "batch":
        return onBatch();
      case "hours":
        return open(`/admin/certificates/letter/${encodeURIComponent(p.waits.asked!.id)}`);
      default:
        return messageTo([p.id]);
    }
  };
  // Call and Message stand above already.
  const own = top.act !== "message" && top.act !== "call";
  return (
    <BlueCard
      title={top.words}
      tone={p.state === "ended" ? "past" : undefined}
      facts={p.already && top.act === "message" && p.reasons.some((r) => r.key === "quiet") ? [{ icon: "mail", text: p.already }] : undefined}
      testID="now"
    >
      {rest.length || (may && own) ? (
        <>
          {rest.length ? all ? rest.map((m, i) => (
            <Row key={i} icon={m.icon} title={m.words} onPress={may ? () => void run(m) : undefined} />
          )) : (
            <Quiet end="down" onPress={() => setAll(true)} testID="now-rest">
              {many(rest.length, "more thing")}
            </Quiet>
          ) : null}
          {may && own ? (
            <Quiet key={top.act} icon={top.icon} needsNet={top.act === "link"} onPress={() => void run(top)} testID="now-main">
              {top.button}
            </Quiet>
          ) : null}
        </>
      ) : null}
    </BlueCard>
  );
}

/** Three facts, never one number: cases, sessions, the next OPD. */
function Numbers({ p }: { p: S.StudentPage }) {
  const c = p.cases;
  // How many can still be missed means nothing any more when they have ended.
  const all = p.sessions?.canMiss === null || p.state === "ended";
  const waits = [p.waits.papers ? `${p.waits.papers} to read` : "", p.waits.missing ? `${p.waits.missing} missing` : "", c?.extra ? `${c.extra} extra` : ""].filter(Boolean).join(", ");
  return (
    <>
      {c && (p.opd || p.state === "ended") ? (
        <Card to={studentAt(p.id, "cases")} label={`${c.done} of ${c.asked} cases. ${waits}`} testID="fact-cases" gap={10}>
          <View style={{ flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", columnGap: 10 }}>
            <T v="h2">{`${c.done} of ${c.asked} cases`}</T>
            {waits ? <T tone={p.waits.missing ? "careful" : "word"}>{waits}</T> : null}
          </View>
          <Blocks of={c.asked} done={Math.min(c.done, c.asked)} sent={p.waits.papers ? c.done + 1 : undefined} />
        </Card>
      ) : null}
      <Beside min={8.6}>
        {p.sessions ? (
          <Card to={studentAt(p.id, "days")} label={all ? `Came to ${p.sessions.came} of ${p.sessions.held} sessions` : `${p.sessions.canMiss} more sessions can be missed`} gap={2} testID="fact-sessions" style={{ flexGrow: 1 }}>
            <T v="h2">{all ? `${p.sessions.came} of ${p.sessions.held}` : `${p.sessions.canMiss} more`}</T>
            <T v="small">{all ? "sessions they came to" : "sessions can be missed"}</T>
          </Card>
        ) : null}
        {p.opd ? (
          <Card to={studentAt(p.id, "days")} gap={2} testID="fact-opd" style={{ flexGrow: 1 }}>
            <T v="h2">{p.nextOpd ? dayWords(p.nextOpd.date, true) : "No day yet"}</T>
            <T v="small">{p.nextOpd ? `next OPD${p.nextOpd.time ? `, ${timeWords(p.nextOpd.time)}` : ""}${p.nextOpd.with ? ` with ${firstOf(p.nextOpd.with.name)}` : ""}` : "for the next OPD"}</T>
          </Card>
        ) : (
          <Card to={studentAt(p.id, "learning")} gap={2} style={{ flexGrow: 1 }}>
            <T v="h2">{`${p.lectures.done} of ${p.lectures.open}`}</T>
            <T v="small">{p.lecturesOnly ? "lectures done, lectures only" : p.state === "ended" ? "lectures done" : "lectures done, not doing OPD"}</T>
          </Card>
        )}
      </Beside>
    </>
  );
}

/** End and keep, or the page that deletes for good. */
function EndPanel({ p, open: on, onClose }: { p: S.StudentPage; open: boolean; onClose: () => void }) {
  const [why, setWhy] = React.useState("");
  const first = firstOf(p.name);
  const closes = [p.nextOpd ? `OPD on ${dayWords(p.nextOpd.date)} becomes free` : "", p.waits.leave ? "the leave request is closed" : "", p.nextOpd?.with ? `${firstOf(p.nextOpd.with.name)} is told to come alone` : ""].filter(Boolean);
  const end = async () => {
    const ok = await confirmed({
      policy: "student.end",
      asked: true,
      button: true,
      word: `${first} ended`,
      note: p.nextOpd?.with ? `${firstOf(p.nextOpd.with.name)} is told to come alone` : "Everything is kept",
      run: () => studentsApi.end(p.id, why.trim()),
      changes: "student.end",
    });
    if (ok) onClose();
    return ok;
  };
  return (
    <Panel open={on} onClose={onClose} title={`End ${first}?`} foot={<Button icon="leave" onPress={end} testID="end-yes">End and keep the records</Button>}>
      <T>{`${first} is signed out and leaves every list. Nothing is deleted, and you can reopen at any time.`}</T>
      {closes.length ? <Notice tone="careful">{`${closes.join(", ").replace(/^./, (x) => x.toUpperCase())}.`}</Notice> : null}
      {p.waits.papers ? <Notice tone="careful" onPress={() => (onClose(), open(studentAt(p.id, "cases")))} word="Read">{`${many(p.waits.papers, "paper")} still ${p.waits.papers === 1 ? "waits" : "wait"} for you.`}</Notice> : null}
      <Field label="Why? Only you see it" value={why} onChange={setWhy} hint="Can stay empty" max={200} />
      <Row icon="trash" tone="problem" title="Delete everything for good" sub="Opens a page that shows what goes" onPress={() => (onClose(), open(`/admin/remove?student=${p.id}`))} />
    </Panel>
  );
}

/** What was sent to them and what came back, newest first. */
function MessagesPanel({ p, open: on, onClose, may }: { p: S.StudentPage; open: boolean; onClose: () => void; may: boolean }) {
  const q = useStudentMessages(p.id, on);
  const first = firstOf(p.name);
  return (
    <Panel open={on} onClose={onClose} title={`Messages with ${first}`} foot={may ? <Button icon="message" onPress={() => (onClose(), messageTo([p.id]))}>{`Message ${first}`}</Button> : undefined}>
      <Load q={q} n={3} what="the messages" empty={<T tone="soft">Nothing was written yet.</T>}>
        {(l) => (
          <Some items={l} n={8} word={(n) => `Show all ${n}`}>
            {(m) => <Row key={m.id} icon={m.from === "you" ? "send" : "message"} tone={m.from === "you" ? "soft" : undefined} title={m.title} sub={`${dayWords(at(m.at), true)}. ${m.words}`} />}
          </Some>
        )}
      </Load>
    </Panel>
  );
}

function NotePanel({ p, open: on, onClose, may }: { p: S.StudentPage; open: boolean; onClose: () => void; may: boolean }) {
  const [t, setT] = React.useState(p.note);
  const [was, setWas] = React.useState(p.note);
  if (was !== p.note) {
    setWas(p.note);
    setT(p.note);
  }
  return (
    <Panel
      open={on}
      onClose={onClose}
      title="Notes for myself"
      foot={
        may && has("note") ? (
          <Button
            icon="check"
            off={t === p.note ? "Nothing changed" : false}
            onPress={async () => {
              const ok = await act(() => studentsApi.setNote(p.id, t.trim()), { done: "Saved", changes: "student.edit" });
              if (ok) onClose();
              return ok;
            }}
          >
            Save
          </Button>
        ) : undefined
      }
    >
      <Field label={`About ${firstOf(p.name)}`} help="Students never see this." value={t} onChange={setT} lines={5} off={!may || !has("note")} max={1000} />
    </Panel>
  );
}
