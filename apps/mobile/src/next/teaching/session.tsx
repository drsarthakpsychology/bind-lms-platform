import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { shareCsvFile } from "@/clinic/admin/csv-share";
import type { RosterRow } from "@/clinic/contract";
import { momentOf, sessionName, placeWords, plural, phaseOf, backWords, rowWords, groupsOf, came, namesOf, clock, spanWords, timeOf, whatOf, firstName, type Group as RowGroup, type Phase, cap, whenWords } from "./words";
import { useLive } from "@/lib/live";
import { focusBatch } from "@/next/api/focus";
import { sessionCalls, useBatch, useMistakes, useQuestion, useSession, sessionKey, type SessionPage } from "@/next/api/teaching";
import { Avatar, Badge, Beside, Button, Card, Confirm, Empty, ErrorBox, Facts, Field, FilterButton, Group, Load, Notice, open, Options, Panel, Quiet, Round, Row, Rows, Screen, Search, Showing, Skeleton, Stack, T, Tick, TimePicker, timeWords, todayIn, type BadgeTone } from "@/next/kit";
import { QuestionCard, QuestionPanel } from "./question";
import { Recording } from "./recording";
import { decideLeaving, mark, useStart, type Mark } from "./session-run";
import { attempt, quietly, useMay } from "./shared";
import { cancelSession, putBackOn } from "./session-cancel";

/** T4. One session: before, while it runs, and after. Only Kavya starts and ends it. */
export function SessionPageScreen() {
  const p = useLocalSearchParams<{ id: string; ask?: string }>();
  const id = String(p.id ?? "");
  const [live, setLive] = React.useState(false);
  const q = useSession(id, live);
  // Also when nobody comes in any more: a Leave is final 5 minutes after its press.
  useLive([sessionKey(id)]);
  const phase = q.data ? phaseOf(q.data) : null;
  const run = phase === "open" || phase === "paused";
  if (run !== live && phase) setLive(run);
  if (!q.data)
    return (
      <Screen title="Session" back="/admin/teaching" testID="session">
        {q.isError ? <ErrorBox what="the session" error={q.error} onRetry={() => q.refetch()} /> : q.fetchStatus === "paused" ? <Load q={q}>{() => null}</Load> : <Skeleton kind="rows" n={6} />}
      </Screen>
    );
  return <One key={id} d={q.data} phase={phase!} refresh={() => q.refetch()} ask={p.ask} />;
}

const FILTERS: { id: RowGroup; title: string }[] = [
  { id: "missing", title: "Not in" },
  { id: "in", title: "In" },
  { id: "late", title: "Late" },
  { id: "left", title: "Left early" },
  { id: "leave", title: "On leave" },
  { id: "online", title: "Online" },
  { id: "typed", title: "Typed the code" },
];
const ORDER: RowGroup[] = ["left", "missing", "in", "out", "leave", "online"];
const byOrder = (d: SessionPage) => (a: RosterRow, b: RosterRow) => {
  const at = (r: RosterRow) => {
    const l = d.leaving?.[r.studentId];
    const g = groupsOf(r, l)[0];
    return g === "left" && l?.decision ? 3 : ORDER.indexOf(g ?? "in");
  };
  return at(a) - at(b) || a.name.localeCompare(b.name);
};
const badgeOf = (r: RosterRow, over: boolean, absent: boolean): { tone: BadgeTone; words: string } | null =>
  absent ? { tone: "problem", words: "Missed" } : r.state === "leave" ? { tone: "word", words: "On leave" } : r.online || r.onlineHeld ? { tone: "word", words: "Online" } : r.late && !r.onTime ? { tone: "careful", words: "Late" } : over && !came(r) ? { tone: "problem", words: "Missed" } : null;

function One({ d, phase, refresh, ask }: { d: SessionPage; phase: Phase; refresh: () => unknown; /** From the page with the code: "hand.<time>" or "end.<time>". */ ask?: string }) {
  const s = d.session;
  const { may, line } = useMay();
  const { start } = useStart();
  const batch = useBatch();
  const [find, setFind] = React.useState("");
  const [only, setOnly] = React.useState<RowGroup | null>(null);
  const [panel, setPanel] = React.useState<null | "filter" | "more" | "end" | "question" | "mark" | "time" | "many" | "cancel" | "endAt" | "onTime">(null);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [one, setOne] = React.useState<string | null>(null);
  const [timeFor, setTimeFor] = React.useState<{ rows: RosterRow[]; what: "in" | "out" } | null>(null);
  const [hand, setHand] = React.useState<string[] | null>(null);
  const over = phase === "ended";
  const run = phase === "open" || phase === "paused";
  const { what, topic } = whatOf(s);
  const people = d.roster.filter((r) => r.state !== "leave");
  const inNow = people.filter(came).length;
  const missed = d.roster.filter((r) => r.state !== "leave" && !came(r));
  const needle = find.trim().toLowerCase();
  const rows = d.roster.filter((r) => (!needle || `${r.name} ${r.roll ?? ""}`.toLowerCase().includes(needle)) && (!only || groupsOf(r, d.leaving?.[r.studentId]).includes(only))).sort(hand ? (a, b) => a.name.localeCompare(b.name) : byOrder(d));
  const pickedRows = d.roster.filter((r) => picked.includes(r.studentId));
  const oneRow = d.roster.find((r) => r.studentId === one) ?? null;
  const q = useQuestion(s.id, over);
  const page = q.data ?? null;

  const title = hand
    ? hand.length === people.length
      ? "Everyone is present"
      : `${hand.length} of ${people.length} present`
    : phase === "cancelled"
      ? "Cancelled"
      : over
        ? `${inNow} of ${people.length} came`
        : run
          ? people.length === 1
            ? inNow
              ? `${firstName(people[0]!.name)} is in`
              : `${firstName(people[0]!.name)} is not in yet`
            : `${inNow} of ${people.length} are in`
          : sessionName(s);
  const under = [topic || null, phase === "before" ? null : `${cap(whenWords(s.date))}, ${spanWords(s)}`].filter(Boolean).join(". ");

  const press = (r: RosterRow) => {
    if (!may) return open(`/admin/student/${r.studentId}`);
    if (picked.length) return setPicked(picked.includes(r.studentId) ? picked.filter((x) => x !== r.studentId) : [...picked, r.studentId]);
    setOne(r.studentId);
    setPanel("mark");
  };
  // After a session that was marked the ticks are what stands there: Done must not make everybody present who was not.
  const kept = over && people.some(came);
  const byHand = () => setHand((kept ? people.filter(came) : people).map((r) => r.studentId));
  // Opened from the code page: "Mark by hand" or "End" is ready at once.
  const [asked, setAsked] = React.useState("");
  if (ask && ask !== asked) {
    setAsked(ask);
    if (may && ask.startsWith("hand") && phase !== "cancelled") byHand();
    if (may && ask.startsWith("end")) setPanel("end");
  }
  /** Everyone is ticked at first. Only what is different from now is written. Who joins online comes in by the link. */
  const saveHand = async () => {
    const on = people.filter((r) => hand!.includes(r.studentId) && !came(r) && (over || !r.onlineHeld)).map((r) => r.studentId);
    const off = people.filter((r) => !hand!.includes(r.studentId) && came(r)).map((r) => r.studentId);
    await attempt(async () => {
      if (d.tracking?.canStart) await sessionCalls.track(s.id, "start");
      if (on.length) await sessionCalls.bulk(s.id, { userIds: on, action: over ? "present" : "in", ...(over ? {} : { onTime: true }) } as never);
      if (off.length) await sessionCalls.bulk(s.id, { userIds: off, action: "clear" });
    }, "session.mark");
    setHand(null);
  };
  const end = () => attempt(() => sessionCalls.end(s.id), "session.end").then(() => setPanel("end"));

  const dock = !may ? undefined : hand ? (
    <Button icon="check" needsNet onPress={saveHand} testID="hand-done">
      {`Done, ${hand.length} came`}
    </Button>
  ) : picked.length ? (
    <Beside min={6}>
      <Quiet icon="check" onPress={() => (mark(d, pickedRows, "present"), setPicked([]))} testID="many-present">
        Present
      </Quiet>
      <Quiet icon="cross" onPress={() => (mark(d, pickedRows, "none"), setPicked([]))} testID="many-none">
        Not here
      </Quiet>
      <Quiet icon="more" onPress={() => setPanel("many")} testID="many-more">
        More
      </Quiet>
    </Beside>
  ) : phase === "cancelled" ? (
    <Button icon="refresh" onPress={() => putBackOn(s, refresh)} testID="put-back">
      Put it back on
    </Button>
  ) : phase === "before" && s.date === todayIn() ? (
    <Stack gap={8}>
      <Button icon="play" needsNet onPress={() => start(s.id)} testID="start">
        Start
      </Button>
      <Quiet icon="list" needsNet onPress={byHand} testID="by-hand">
        Mark by hand
      </Quiet>
    </Stack>
  ) : run ? (
    <Stack gap={8}>
      <Button icon="qr" onPress={() => open(`/admin/session/${s.id}/code`)} testID="show-code">
        Show the code
      </Button>
      <Beside min={7}>
        <Quiet icon="list" needsNet onPress={byHand} testID="by-hand">
          Mark by hand
        </Quiet>
        <Quiet icon="door" needsNet onPress={() => void end().catch(() => undefined)} testID="end">
          End
        </Quiet>
      </Beside>
    </Stack>
  ) : undefined;

  const head = (
    <Stack gap={12}>
      {line}
      {hand ? <T tone="soft">{kept ? "Ticked is who came. Change what is wrong." : "Everyone is ticked. Take off who is missing."}</T> : null}
      {!hand && phase === "cancelled" && s.note ? <Notice tone="careful">{`Students read: ${s.note}`}</Notice> : null}
      {!hand && phase === "before" ? <Before d={d} /> : null}
      {!hand && run ? <Running d={d} paused={phase === "paused"} may={may} /> : null}
      {!hand && over ? <Ended d={d} missed={missed} onTime={() => setPanel("endAt")} may={may} /> : null}
      {!hand && phase !== "cancelled" ? <QuestionCard page={page} over={over} may={may} onOpen={() => setPanel("question")} /> : null}
      {!hand && over ? <Recording id={s.id} may={may} /> : null}
      {!hand && !run && !over && phase !== "cancelled" ? <T v="label">{plural(people.length, "student")}</T> : null}
      {d.roster.length > 12 || only ? <Search value={find} onChange={setFind} hint="Name or number" side={hand ? undefined : <FilterButton on={only ? 1 : 0} onPress={() => setPanel("filter")} />} /> : null}
      {only ? <Showing onClear={() => setOnly(null)}>{`Showing ${FILTERS.find((f) => f.id === only)!.title.toLowerCase()}, ${rows.length}`}</Showing> : null}
    </Stack>
  );

  return (
    <>
      <Screen
        title={title}
        over={what}
        under={hand ? undefined : under || undefined}
        back="/admin/teaching"
        testID="session"
        side={hand ? <Round icon="cross" label="Stop marking by hand" onPress={() => setHand(null)} testID="hand-stop" /> : <Round icon="more" label="More" onPress={() => setPanel("more")} testID="session-more" />}
        onRefresh={refresh}
        dock={dock}
        strip={picked.length ? <Showing onClear={() => setPicked([])}>{`${picked.length} picked`}</Showing> : undefined}
        list={
          <Rows
            data={rows}
            keyOf={(r) => r.studentId}
            head={head}
            group={hand || needle || only ? undefined : (r) => groupTitle(d, r, over, phase)}
            empty={d.roster.length ? <T tone="soft">{needle ? `Nobody is called ${find.trim()}` : "Nobody here now"}</T> : <Empty title="No students in this batch yet">They show here as soon as somebody is added.</Empty>}
            row={(r) => {
              const l = d.leaving?.[r.studentId];
              if (hand)
                return r.state === "leave" ? (
                  <Row lead={<Avatar name={r.name} size={36} />} title={r.name} sub="On leave" />
                ) : (
                  <Card pad={false}>
                    <Tick on={hand.includes(r.studentId)} title={r.name} lead={<Avatar name={r.name} size={36} />} onPress={() => setHand(hand.includes(r.studentId) ? hand.filter((x) => x !== r.studentId) : [...hand, r.studentId])} testID={`hand-${r.studentId}`} />
                  </Card>
                );
              const waits = !!l?.early && !l.decision && may && !picked.length;
              const b = badgeOf(r, over, l?.decision === "absent");
              return (
                <Row
                  lead={<Avatar name={r.name} size={40} />}
                  title={r.name}
                  sub={phase === "before" || phase === "cancelled" ? (r.state === "leave" ? "On leave" : r.onlineHeld ? "Online" : undefined) : `${rowWords(r, over, l)}${backWords(r)}${r.note ? `. ${r.note}` : ""}`}
                  more={
                    waits ? (
                      <Beside min={6} style={{ alignSelf: "stretch" }}>
                        <Quiet icon="check" onPress={() => decideLeaving(d, r, "fine")} testID={`fine-${r.studentId}`}>
                          Fine
                        </Quiet>
                        <Quiet icon="cross" onPress={() => decideLeaving(d, r, "absent")} testID={`refuse-${r.studentId}`}>
                          Missed
                        </Quiet>
                      </Beside>
                    ) : undefined
                  }
                  end={b ? <Badge tone={b.tone}>{b.words}</Badge> : undefined}
                  picked={picked.length ? picked.includes(r.studentId) : undefined}
                  onPress={() => press(r)}
                  onHold={may ? () => setPicked([...new Set([...picked, r.studentId])]) : undefined}
                  testID={`person-${r.studentId}`}
                />
              );
            }}
          />
        }
      />

      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show only">
        {FILTERS.map((f) => {
          const n = d.roster.filter((r) => groupsOf(r, d.leaving?.[r.studentId]).includes(f.id)).length;
          return <Row key={f.id} title={f.title} sub={plural(n, "student")} picked={only === f.id} onPress={() => (setOnly(only === f.id ? null : f.id), setPanel(null))} testID={`filter-${f.id}`} />;
        })}
      </Panel>

      <MarkPanel d={d} r={oneRow} open={panel === "mark"} onClose={() => setPanel(null)} over={over} onTime={(w) => (setTimeFor({ rows: oneRow ? [oneRow] : [], what: w }), setPanel("time"))} />

      <Panel open={panel === "many"} onClose={() => setPanel(null)} title={plural(picked.length, "student")}>
        <Options
          items={[
            { icon: "clock", title: "Came at another time", onPress: () => (setTimeFor({ rows: pickedRows, what: "in" }), setPanel("time")) },
            { icon: "leave", title: "Left at", onPress: () => (setTimeFor({ rows: pickedRows, what: "out" }), setPanel("time")) },
            { icon: "video", title: "Count as online", onPress: () => (mark(d, pickedRows, "online"), setPicked([]), setPanel(null)) },
            { icon: "star", title: "Count as on time", sub: "Not late, whatever the clock said", onPress: () => (mark(d, pickedRows, "onTime"), setPicked([]), setPanel(null)) },
          ]}
        />
      </Panel>

      <TimePanel
        open={panel === "time" && !!timeFor}
        title={timeFor?.what === "out" ? "When did they leave?" : "When did they come?"}
        start={timeFor?.rows[0]?.[timeFor.what === "out" ? "outAt" : "inAt"] ? timeOf(timeFor.rows[0][timeFor.what === "out" ? "outAt" : "inAt"]!) : timeFor?.what === "out" ? s.end : s.start}
        onClose={() => (setPanel(null), setTimeFor(null))}
        onSave={(t) => {
          mark(d, timeFor!.rows, timeFor!.what, momentOf(s.date, t));
          setPicked([]);
          setPanel(null);
          setTimeFor(null);
        }}
      />
      <TimePanel
        open={panel === "endAt"}
        title="When did it really end?"
        help="Everyone who was still in gets this time."
        start={d.tracking?.endedAt ? timeOf(d.tracking.endedAt) : s.end}
        onClose={() => setPanel(null)}
        onSave={(t) => attempt(() => sessionCalls.end(s.id, momentOf(s.date, t)), "session.end", `Ended at ${timeWords(t)}`).then(() => setPanel(null))}
      />

      <Panel open={panel === "end"} onClose={() => setPanel(null)} title={missed.length ? `${missed.length} did not come` : "Everyone came"} foot={<Button onPress={() => setPanel(null)}>Done</Button>} testID="end-panel">
        {missed.length ? (
          <>
            <T>{namesOf(missed.map((r) => r.name), 6)}</T>
            <Quiet icon="message" onPress={() => (setPanel(null), writeTo(missed, s))} testID="write-missed">
              {missed.length === 1 ? `Message ${firstName(missed[0]!.name)}` : "Message them"}
            </Quiet>
          </>
        ) : null}
        <Row icon="clock" title={`Ended at ${clock(d.tracking?.endedAt)}`} sub="Everybody is signed out" end={d.leaving ? <Quiet onPress={() => setPanel("endAt")}>Earlier</Quiet> : undefined} />
        {page?.question ? <Row icon="help" title="The question goes out now" sub={page.question} /> : null}
        {page?.askNow ? (
          <Card tone="good">
            <T v="bold">Ask them something?</T>
            <T>One short question shows you what was understood.</T>
            <Beside>
              <Quiet icon="help" onPress={() => setPanel("question")} testID="ask-now">
                Choose one
              </Quiet>
              <Quiet onPress={() => (quietly(() => sessionCalls.saveQuestion(s.id, null), "session.answer"), setPanel(null))} testID="ask-skip">
                Skip
              </Quiet>
            </Beside>
          </Card>
        ) : null}
      </Panel>

      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="This session">
        <Options
          items={[
            ...(may && phase === "open" ? [{ icon: "pause" as const, title: "Pause coming in", sub: "Nobody can scan until you go on", onPress: () => (quietly(() => sessionCalls.track(s.id, "stop"), "session.mark", "Nobody can come in now"), setPanel(null)) }] : []),
            ...(may && phase === "paused" ? [{ icon: "play" as const, title: "Go on", sub: "Students can scan again", onPress: () => (quietly(() => sessionCalls.track(s.id, "resume"), "session.mark", "Students can scan again"), setPanel(null)) }] : []),
            ...(may && over && d.tracking?.canReopen ? [{ icon: "undo" as const, title: "Open it again", sub: "It goes on as before", onPress: () => (quietly(() => sessionCalls.track(s.id, "reopen"), "session.end", "It is open again"), setPanel(null)) }] : []),
            ...(may && over && d.leaving && d.tracking?.endedAt ? [{ icon: "clock" as const, title: "It ended earlier", onPress: () => setPanel("endAt") }] : []),
            ...(may && over ? [{ icon: "list" as const, title: "Mark by hand", onPress: () => (setPanel(null), byHand()) }] : []),
            ...(may && (run || over) ? [{ icon: "star" as const, title: "Everyone was on time", sub: "Nobody counts as late", onPress: () => setPanel("onTime") }] : []),
            { icon: "share" as const, title: "Share the list", sub: "As a file for Excel or Sheets", onPress: () => (setPanel(null), quietly(async () => void (await shareCsvFile(await sessionCalls.csv(s.id))))) },
            ...(may && !over ? [{ icon: "pen" as const, title: "Change", sub: "Day, time, place, note", onPress: () => (setPanel(null), open(`/admin/sessions/edit?id=${s.id}`)) }] : []),
            ...(may ? [{ icon: "video" as const, title: "Online for some", onPress: () => (setPanel(null), focusBatch(s.cohortIds.includes(batch.id ?? "") ? null : s.cohortIds[0], batch.list.length), open(`/admin/sessions/online?session=${s.id}`)) }] : []),
            ...(may && (phase === "before" || phase === "open") ? [{ icon: "cross" as const, title: "Cancel it", tone: "problem" as const, onPress: () => setPanel("cancel") }] : []),
          ]}
        />
      </Panel>
      <CancelPanel open={panel === "cancel"} onClose={() => setPanel(null)} onYes={async (note) => { const ok = await cancelSession(s, note); if (ok) setPanel(null); return ok; }} n={s.counts.expected} />
      <Confirm open={panel === "onTime"} onClose={() => setPanel(null)} title="Count everyone as on time?" yes="Yes, on time" onYes={() => attempt(() => sessionCalls.onTimeAll(s.id, "checked_in"), "session.mark", "Nobody counts as late").then(() => setPanel(null))}>
        {`${plural(inNow, "student")} who came count as on time.`}
      </Confirm>
      {page ? <QuestionPanel id={s.id} cohort={s.cohortIds[0] ?? null} page={page} over={over} open={panel === "question"} onClose={() => setPanel(null)} /> : null}
    </>
  );
}

const writeTo = (rows: RosterRow[], s: SessionPage["session"]) => open(`/admin/message/new?to=${rows.map((r) => r.studentId).join(",")}&about=${encodeURIComponent(`${whatOf(s).what} ${whenWords(s.date)}`)}`);

function groupTitle(d: SessionPage, r: RosterRow, over: boolean, phase: Phase): string {
  const l = d.leaving?.[r.studentId];
  if (phase === "before" || phase === "cancelled") return r.state === "leave" ? "On leave" : r.onlineHeld ? "Online" : "Expected";
  const g = groupsOf(r, l)[0];
  if (g === "left") return l?.decision ? "Came" : "Left early";
  if (g === "missing") return over ? "Did not come" : "Not in yet";
  return g === "leave" ? "On leave" : g === "online" ? "Online" : over || g === "out" ? "Came" : "In";
}

function Before({ d }: { d: SessionPage }) {
  const s = d.session;
  const m = useMistakes(s.cohortIds[0] ?? null).data?.items[0];
  const leave = d.roster.filter((r) => r.state === "leave");
  const online = d.roster.filter((r) => r.onlineHeld);
  return (
    <Card>
      <Facts
        items={[
          { icon: "clock", text: `${cap(whenWords(s.date))}, ${spanWords(s)}` },
          { icon: s.link ? "link" : "door", text: placeWords(s) },
          s.note ? { icon: "info", text: s.note } : null,
          leave.length ? { icon: "leave", text: `On leave: ${namesOf(leave.map((r) => r.name), 4)}` } : null,
          online.length ? { icon: "video", text: `Online: ${namesOf(online.map((r) => r.name), 4)}` } : null,
          !s.compulsory ? { icon: "info", text: "Does not count for attendance" } : null,
        ]}
      />
      {m ? (
        <Notice icon="brain" word="See it" onPress={() => open("/admin/class")} testID="mistake">
          {`Many mix up ${m.label}. ${m.students} of ${m.of} students.`}
        </Notice>
      ) : null}
    </Card>
  );
}

function Running({ d, paused, may }: { d: SessionPage; paused: boolean; may: boolean }) {
  const st = d.steps;
  const words = !st?.on ? null : st.asked ? `${plural(st.asked, "student")} were asked: are you coming?` : st.reminded ? `${plural(st.reminded, "student")} got a reminder` : st.told ? `${plural(st.told, "student")} heard that it started` : null;
  return (
    <>
      {paused ? (
        <Notice tone="careful" word="Go on" onPress={may ? () => quietly(() => sessionCalls.track(d.session.id, "resume"), "session.mark") : undefined}>
          Coming in is paused. Nobody can scan.
        </Notice>
      ) : null}
      {words ? <Facts items={[{ icon: "bell", text: words }]} /> : null}
    </>
  );
}

function Ended({ d, missed, onTime, may }: { d: SessionPage; missed: RosterRow[]; onTime: () => void; may: boolean }) {
  const ended = d.tracking?.endedAt;
  return (
    <>
      {ended ? <Facts items={[{ icon: "clock", text: `Ended at ${clock(ended)}`, ...(may && d.leaving ? { undo: onTime, undoWord: "Change" } : {}) }]} /> : null}
      {missed.length ? (
        <Card>
          <T v="h3">{`${missed.length} did not come`}</T>
          <T>{namesOf(missed.map((r) => r.name), 6)}</T>
          {may ? (
            <Quiet icon="message" onPress={() => writeTo(missed, d.session)} testID="write-missed">
              {missed.length === 1 ? `Message ${firstName(missed[0]!.name)}` : "Message them"}
            </Quiet>
          ) : null}
        </Card>
      ) : null}
    </>
  );
}

const NOTES = ["Phone dead", "No camera", "Scanned late"];
function MarkPanel({ d, r, open: on, onClose, over, onTime }: { d: SessionPage; r: RosterRow | null; open: boolean; onClose: () => void; over: boolean; onTime: (w: "in" | "out") => void }) {
  if (!r) return null;
  const go = (m: Mark) => () => {
    onClose();
    mark(d, [r], m);
  };
  const l = d.leaving?.[r.studentId];
  const here = !!r.inAt;
  const note = (text: string) => {
    onClose();
    quietly(() => sessionCalls.bulk(d.session.id, { userIds: [r.studentId], action: "in", note: text }), "session.mark", "Noted");
  };
  return (
    <Panel open={on} onClose={onClose} title={r.name} testID="mark-panel">
      <T tone="soft">{`${rowWords(r, over, l)}${backWords(r)}`}</T>
      <Options
        items={[
          ...(!here ? [{ icon: "check" as const, title: "Present", onPress: go("present"), testID: "mark-present" }] : []),
          ...(here && !r.outAt && !over ? [{ icon: "leave" as const, title: "Left now", onPress: go("out"), testID: "mark-out" }] : []),
          ...(here ? [{ icon: "cross" as const, title: "Was not here", onPress: go("none"), testID: "mark-none" }] : []),
          ...(!here && !r.online && !r.onlineHeld ? [{ icon: "video" as const, title: "Count as online", onPress: go("online"), testID: "mark-online" }] : []),
          ...(here && r.late && !r.onTime ? [{ icon: "star" as const, title: "Count as on time", onPress: go("onTime"), testID: "mark-ontime" }] : []),
          ...(r.onTime && here ? [{ icon: "clock" as const, title: "Go by the clock again", onPress: go("lateRule") }] : []),
          ...(l?.early ? [l.decision === "absent" ? { icon: "check" as const, title: "Let it count after all", onPress: () => (onClose(), decideLeaving(d, r, "left_early")) } : { icon: "cross" as const, title: "Count as missed", sub: "They left early and are told", tone: "problem" as const, onPress: () => (onClose(), decideLeaving(d, r, "absent")) }] : []),
          { icon: "clock" as const, title: here ? "Another time in" : "Came at", onPress: () => onTime("in"), testID: "mark-time" },
          ...(here ? [{ icon: "clock" as const, title: "Another time out", onPress: () => onTime("out") }] : []),
          { icon: "me" as const, title: "Open student", onPress: () => (onClose(), open(`/admin/student/${r.studentId}`)) },
        ]}
      />
      {here ? (
        <Group title="Note">
          <Beside min={7}>
            {NOTES.map((n) => (
              <Quiet key={n} onPress={() => note(n)}>
                {n}
              </Quiet>
            ))}
          </Beside>
        </Group>
      ) : null}
    </Panel>
  );
}

function TimePanel({ open: on, title, help, start, onClose, onSave }: { open: boolean; title: string; help?: string; start: string; onClose: () => void; onSave: (t: string) => unknown }) {
  return (
    <Panel open={on} onClose={onClose} title={title}>
      {on ? <TimeInside help={help} start={start} onSave={onSave} /> : null}
    </Panel>
  );
}
function TimeInside({ help, start, onSave }: { help?: string; start: string; onSave: (t: string) => unknown }) {
  const [t, setT] = React.useState(start);
  return (
    <Stack>
      {help ? <T tone="soft">{help}</T> : null}
      <TimePicker value={t} onChange={setT} step={5} />
      <Button onPress={() => onSave(t)} testID="time-save">{`Save ${timeWords(t)}`}</Button>
    </Stack>
  );
}

/** Cancelling tells everybody, so one line can say why. The Undo comes after it. */
export function CancelPanel({ open: on, onClose, onYes, n }: { open: boolean; onClose: () => void; onYes: (note: string | null) => unknown; n: number }) {
  const [note, setNote] = React.useState("");
  return (
    <Panel open={on} onClose={onClose} title="Cancel this session?" foot={<Button tone="problem" onPress={() => onYes(note.trim() || null)} testID="cancel-yes">Cancel the session</Button>}>
      <T>{`${plural(n, "student")} get a notice. It stays in the list as cancelled.`}</T>
      <Field label="Why? They read this" value={note} onChange={setNote} hint="Holiday at the hospital" max={200} testID="cancel-note" />
    </Panel>
  );
}
