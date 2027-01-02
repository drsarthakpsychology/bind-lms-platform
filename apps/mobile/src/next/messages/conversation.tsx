import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { ClinicTeamReply, DoubtPlace, DoubtReply } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { openLink } from "@/lib/open";
import { adminDetailsLine, findPatientDetailsBy } from "@/lib/patient-details";
import { pathFromLink } from "@/nav/targets";
import { TOPICS } from "@/calls/words";
import { talkCalls, useAsked, useAudience, useStudentMail, useThread } from "@/next/api/messages";
import { Avatar, Badge, BlueCard, Button, Beside, Card, Empty, Field, Group, Icon, KeyValue, Load, Notice, open, Options, Panel, Quiet, Round, Row, say, Screen, Segmented, Skeleton, Stack, T, Ticks, useLook } from "@/next/kit";
import { gutter, radius } from "@/next/kit/tokens";
import { goBack, leaveTo } from "@/next/nav/open";
import { answer, archive, callCancel, callDone, callMissed, closeConcern, decideNumber, isAway, leaveReport, removeUpdate, showTalk, typedKey, useReopen, wayStore } from "./act";
import { ClosePanel, ConcernNotesBox } from "./concern";
import { HidePanel } from "./hide-panel";
import { PutOffPanel } from "./put-off";
import { TalkRow } from "./talk-row";
import { bringTalkBack, canPutOff, useTalks } from "./waits";
import { count, KIND_ICON, Reason, Small, studentPage, useCanSend, ViewOnly } from "./parts";
import { ago, first, forOneAnswer, kindWord, names, refOf, since, talkAt, talksFrom, waiting, type Talk } from "./talks";
import { clockOf, dayIn, dayWords, midDay, phoneWords } from "./when";

/** Read it, answer it, the next one comes. */
export function ConversationPage() {
  const p = useLocalSearchParams<{ id: string; one?: string; from?: string; all?: string }>();
  // Chosen from a list, there or among the other questions of this student: after the answer that list is there again.
  const [one, setOne] = React.useState(p.one === "1" || p.from === "notice");
  // From a notice of the phone there is no list behind this page: the answer leads to it.
  const home = () => (p.from === "notice" ? leaveTo("/admin/messages") : goBack("/admin/messages"));
  const [at, setAt] = React.useState(String(p.id ?? ""));
  const { q, talks: open1 } = useTalks();
  // A student's page opens this one with the number of the student: then it is everything with that person.
  const audience = useAudience();
  const gone = wayStore.use((s) => s.gone);
  useReopen(setAt);
  const all = q.data?.talks ?? [];
  const t = talkAt(all, at);
  const left = waiting(open1).filter((x) => x.key !== t?.key);
  const show = (key: string) => {
    router.setParams({ id: key, all: undefined });
    setAt(key);
  };
  // The page slides away with the words on it, not with "This is answered already".
  const [leaving, setLeaving] = React.useState(false);
  const choose = (key: string) => (setOne(true), show(key));
  const next = () => {
    const n = one ? undefined : left[0];
    if (!n) {
      setLeaving(true);
      return home();
    }
    show(n.key);
  };
  const who = t || !at ? undefined : audience.data?.people.find((x) => x.id === at);
  if (who) return <WithStudent id={who.id} name={who.name} batch={who.batch} talks={open1.filter((x) => x.whoId === who.id)} />;
  if (!t || (isAway(gone, t) && !leaving)) {
    const known = refOf(at);
    // A notice can open a doubt that is not in the list yet: ask for it by itself.
    if (q.data && !t && !audience.isLoading && (known.kind === null || known.kind === "doubt" || known.kind === "concern")) return <Alone key={at} refId={known.ref} choose={choose} home={home} />;
    // A call from a notice can be newer than the list on the phone: it is on its way.
    if (!t && known.kind === "call" && q.isFetching)
      return (
        <Screen title="Conversation" back="/admin/messages" testID="conversation">
          <Skeleton kind="card" />
        </Screen>
      );
    return (
      <Screen title="Conversation" back="/admin/messages" testID="conversation">
        <Load q={q} skeleton="card" what="this conversation">
          {() => (
            <Empty title="This is answered already" button={left.length && !one ? "Read the next one" : "Back to Messages"} onPress={next}>
              Or it was deleted. Nothing is left to do here.
            </Empty>
          )}
        </Load>
      </Screen>
    );
  }
  return t.kind === "call" ? <CallPage key={t.key} t={t} left={one ? 0 : left.length} next={next} /> : <Reading key={t.key} t={open1.find((x) => x.key === t.key) ?? t} left={one ? 0 : left.length} next={next} one={one} all={p.all === "1" && at === p.id} choose={choose} />;
}

/** Everything with one student: what waits, what was asked before, what was sent. */
function WithStudent({ id, name, batch, talks }: { id: string; name: string; batch: string | null; talks: Talk[] }) {
  const mail = useStudentMail(id);
  const write = useCanSend();
  const asked = useAskedTalks(id, name, batch, talks);
  const now = asked.filter((t) => t.state === "waiting" || t.state === "coming" || t.state === "later");
  const old = asked.filter((t) => !now.includes(t));
  return (
    <Screen
      title={now.length ? `${first(name)} waits for you` : `Messages with ${first(name)}`}
      back={studentPage(id)}
      under={batch ? `${name}, ${batch}` : name}
      onRefresh={mail.refetch}
      dock={
        write ? (
          <Button icon="pen" onPress={() => open(`/admin/message/new?to=${encodeURIComponent(id)}`)} testID="write-one">
            {`Message ${first(name)}`}
          </Button>
        ) : undefined
      }
      testID="with-student"
    >
      {now.length ? (
        <Group title={now.length > 1 ? `${now.length} wait for an answer` : "Waits for an answer"}>
          {now.map((t) => (
            <TalkRow key={t.key} t={t} one />
          ))}
        </Group>
      ) : null}
      {old.length ? (
        <Group title="Answered">
          {old.map((t) => (
            <TalkRow key={t.key} t={t} one />
          ))}
        </Group>
      ) : null}
      <Group title="Sent">
        <Load q={mail} skeleton="rows" what="the messages" empty={old.length ? null : <Empty title="Nothing yet" pose={null}>What you write to each other comes here.</Empty>}>
          {(list) => (
            <Stack gap={8}>
              {list.map((m) => (
                <Row
                  key={m.id}
                  icon={m.from === "reply" ? "message" : m.from === "email" ? "mail" : "bell"}
                  title={m.title}
                  sub={`${m.from === "reply" ? `${first(name)} wrote` : "You wrote"}, ${ago(m.at)}`}
                  more={m.failed ? <Small icon="warn" tone="problem">Did not arrive</Small> : m.from === "reply" ? undefined : <Small icon={m.opened ? "check" : "eye"} tone={m.opened ? "good" : "soft"}>{m.opened ? "Opened" : "Not opened yet"}</Small>}
                />
              ))}
            </Stack>
          )}
        </Load>
      </Group>
    </Screen>
  );
}

/** Everything this student asked, each as its own line with its own state: what waits as it stands in the list, the rest from the server. */
function useAskedTalks(id: string | null, name: string, batch: string | null, talks: Talk[]): Talk[] {
  const q = useAsked(id);
  const gone = wayStore.use((s) => s.gone);
  if (!id) return [];
  const mine = talks.filter((t) => t.whoId === id);
  const have = new Set(mine.map((t) => t.key));
  const more = talksFrom({ doubts: q.data ?? [], batchName: () => batch, people: new Map(), lastAt: () => null, emails: [], reports: [], calls: null, updates: [], teamBatch: () => null, now: 0 }).filter((t) => !have.has(t.key) && !isAway(gone, t));
  return [...mine, ...more.map((t) => ({ ...t, who: name, whoId: id, same: [] }))];
}

/** The other questions of the same student. Each can be opened and answered by itself. */
function AlsoAsked({ t, talks, choose }: { t: Talk; talks: Talk[]; choose: (key: string) => void }) {
  const all = useAskedTalks(t.whoId, t.who, t.batch, talks).filter((x) => x.key !== t.key && x.state !== "hidden");
  const order = { waiting: 0, coming: 1, later: 2, answered: 3, hidden: 4 };
  const list = all.sort((a, b) => order[a.state] - order[b.state] || (a.state === "answered" ? b.at.localeCompare(a.at) : a.at.localeCompare(b.at)));
  const [more, setMore] = React.useState(false);
  if (!list.length) return null;
  const wait = list.filter((x) => x.state !== "answered").length;
  const shown = more ? list : list.slice(0, Math.max(wait, 3));
  return (
    <Group title={wait ? `${first(t.who)} also asked, ${wait} ${wait === 1 ? "waits" : "wait"}` : `${first(t.who)} asked before`}>
      {shown.map((x) => (
        <Row
          key={x.key}
          icon={KIND_ICON[x.kind]}
          title={x.kind === "concern" ? "Private concern" : x.title}
          sub={x.state === "answered" ? ago(x.at) : x.again ? `Waits ${since(x.at)}` : `${kindWord(x)}, waits ${since(x.at)}`}
          more={<Badge tone={x.state === "answered" ? "good" : x.state === "later" ? "plain" : "word"} icon={x.state === "answered" ? "check" : x.state === "later" ? "clock" : undefined}>{x.state === "answered" ? "Answered" : x.state === "later" ? "Later" : x.again ? "Wrote again" : "New"}</Badge>}
          end={x.state === "waiting" || x.state === "later" ? <T v="small" tone="word">Answer this one</T> : undefined}
          onPress={() => choose(x.key)}
          testID={`also-${x.key}`}
        />
      ))}
      {shown.length < list.length ? (
        <Quiet icon="down" onPress={() => setMore(true)}>
          {`Show ${list.length - shown.length} more`}
        </Quiet>
      ) : null}
    </Group>
  );
}

/** A doubt that only its number is known of. */
function Alone({ refId, choose, home }: { refId: string; choose: (key: string) => void; home: () => void }) {
  const q = useThread(refId);
  const d = q.data;
  const t: Talk | null = d
    ? { key: `doubt.${d.id}`, ref: d.id, kind: d.kind === "complaint" ? "concern" : "doubt", who: d.author, whoId: null, batch: null, title: d.kind === "complaint" ? "Private concern" : d.title, line: "", at: d.createdAt, state: d.status === "hidden" ? "hidden" : "waiting", wrong: !!d.place?.wrong, again: false, place: d.place ?? null, same: [] }
    : null;
  if (t) return <Reading t={t} left={0} next={home} one choose={choose} />;
  return (
    <Screen title="Conversation" back="/admin/messages" testID="conversation">
      <Load q={q} skeleton="card" what="this conversation">
        {() => null}
      </Load>
    </Screen>
  );
}

const titleOf = (t: Talk) => (t.kind === "concern" ? `Private concern from ${first(t.who)}` : t.kind === "report" ? "Someone reported this" : t.kind === "team" ? `${t.title} writes` : t.title);

function Reading({ t, left, next, one: alone, all = false, choose }: { t: Talk; left: number; next: () => void; one: boolean; /** Opened with "One answer to all": the other doubts of this student are ticked. */ all?: boolean; choose: (key: string) => void }) {
  const { talks } = useTalks();
  const [off, setOff] = React.useState(false);
  const others = t.whoId ? talks.filter((x) => x.whoId === t.whoId && x.key !== t.key && (x.state === "waiting" || x.state === "later")).length : 0;
  const write = useCanSend();
  const isDoubt = t.kind === "doubt" || t.kind === "concern";
  const thread = useThread(isDoubt ? t.ref : null);
  const [text, setText] = React.useState("");
  // The other doubts of the same student one answer can go to. Who asked the same stands in its own list.
  const own = t.kind === "doubt" && t.whoId ? forOneAnswer(talks.filter((x) => x.whoId === t.whoId && x.key !== t.key && !t.same.some((s) => s.ref === x.ref))) : [];
  const [mine, setMine] = React.useState<string[]>(() => (all ? own.map((x) => x.ref) : []));
  const ownTo = own.filter((x) => mine.includes(x.ref));
  const [to, setTo] = React.useState(() => (alone ? [] : t.same.map((s) => s.ref)));
  const [one, setOne] = React.useState(0);
  const [more, setMore] = React.useState(false);
  const [hiding, setHiding] = React.useState(false);
  const [closing, setClosing] = React.useState(false);
  const [helping, setHelping] = React.useState(false);
  const [helped, setHelped] = React.useState(false);

  const lastStudent = t.update ? [...t.update.replies].reverse().find((r) => r.from !== "admin" && !r.removed) : undefined;
  const reported = t.report;
  const canAnswer = write && !reported && t.state !== "hidden";
  const refs = [t.ref, ...to, ...ownTo.map((x) => x.ref)];
  const send = () => {
    answer(t, refs, text, t.kind === "team" && one === 1 ? (lastStudent?.memberId ?? undefined) : undefined, ownTo);
    next();
  };
  const decide = (keep: boolean) => void decideNumber(t, keep).then((ok) => ok && next());
  const help = async () => {
    setHelping(true);
    try {
      const d = await talkCalls.draft(t.ref);
      if (d) {
        setText(d);
        setHelped(true);
      }
    } catch (e) {
      say(messageOf(e));
    }
    setHelping(false);
  };
  const after = (fn: () => void) => () => {
    setMore(false);
    fn();
    next();
  };
  const menu = [
    ...(write && canPutOff(t) && t.state === "waiting" ? [{ icon: "clock" as const, title: "Later", sub: "It comes back by itself", onPress: () => (setMore(false), setOff(true)), testID: "put-off" }] : []),
    ...(t.state === "later" && canPutOff(t) ? [{ icon: "undo" as const, title: "Bring it back now", onPress: () => (setMore(false), bringTalkBack(t)) }] : []),
    ...(t.whoId ? [{ icon: "people" as const, title: `Open ${first(t.who)}’s page`, onPress: () => (setMore(false), open(studentPage(t.whoId!))) }] : []),
    ...(t.kind === "email" && !t.whoId && t.email ? [{ icon: "people" as const, title: "Open their enquiry", onPress: () => (setMore(false), open(`/admin/enquiry/${personKey(t.email!.email)}`)) }] : []),
    ...(write && t.kind === "doubt" && t.state !== "hidden" ? [{ icon: "eye" as const, title: "Hide it from students", sub: "You choose a reason", onPress: () => (setMore(false), setHiding(true)) }] : []),
    ...(write && t.kind === "concern" && thread.data?.status === "open" && !thread.data.numberAsk ? [{ icon: "check" as const, title: "Close without a reply", sub: "You can say why", onPress: () => (setMore(false), setClosing(true)), testID: "close-concern" }] : []),
    ...(write && t.state === "hidden" ? [{ icon: "eye" as const, title: "Show it to students again", onPress: after(() => showTalk(t)) }] : []),
    ...(write && t.kind === "email" ? [{ icon: "check" as const, title: "Put away without an answer", onPress: after(() => archive(t)) }] : []),
    ...(write && t.kind === "team" ? [{ icon: "trash" as const, title: "Remove it for the team", onPress: () => (setMore(false), void removeUpdate(t).then((ok) => ok && next())) }] : []),
  ];

  const dock = !canAnswer ? undefined : (
    <Button icon="send" onPress={send} off={!text.trim() ? "Write an answer first" : false} needsNet={!isDoubt} testID="send-answer">
      {refs.length > 1 ? (ownTo.length ? `Send to ${refs.length} questions` : `Send to ${refs.length} people`) : "Send answer"}
    </Button>
  );
  const strip = left ? <T v="small" center>{`${count(left, "more", "more")} after this`}</T> : undefined;

  return (
    <Screen
      title={titleOf(t)}
      back="/admin/messages"
      side={menu.length ? <Round icon="more" label="More" onPress={() => setMore(true)} testID="more-menu" /> : undefined}
      dock={dock}
      strip={dock ? strip : undefined}
      onRefresh={isDoubt ? thread.refetch : undefined}
      testID="conversation"
    >
      <Card pad={false}>
        <Row
          flat
          lead={<Avatar name={t.who} size={44} />}
          title={t.who}
          sub={[t.batch ?? (t.email && !t.whoId ? t.email.email : null), ago(t.at)].filter(Boolean).join(", ")}
          more={<Small icon={KIND_ICON[t.kind]} tone={t.kind === "concern" || t.kind === "report" ? "problem" : t.wrong ? "careful" : "soft"}>{t.kind === "concern" ? "Only the VIBHA team can read it" : t.state === "hidden" ? "Hidden from students" : kindWord(t)}</Small>}
          to={t.whoId ? studentPage(t.whoId) : undefined}
          testID="who"
        />
      </Card>

      {others ? <T v="small" tone="word">{`${others} more from ${first(t.who)} ${others === 1 ? "waits" : "wait"}, under this one.`}</T> : null}

      {reported ? <Reported t={t} write={write} onHide={() => setHiding(true)} next={next} /> : null}

      {t.email ? <Written author={t.who} text={t.email.body} note={t.email.about ? `Answers your email “${t.email.about}”` : undefined} /> : null}

      {t.update ? <TeamTalk t={t} /> : null}

      {isDoubt ? (
        <Load q={thread} skeleton="card" what="their words">
          {(d) => (
            <>
              {d.body.trim() ? <Written author={t.who} text={d.body} big /> : null}
              {d.numberAsk && write ? (
                <Group title="Their number is hidden from the team now">
                  <Quiet icon="lock" onPress={() => decide(true)} testID="number-keep">
                    Keep hidden
                  </Quiet>
                  <Quiet icon="eye" onPress={() => decide(false)} testID="number-show">{`Show it, after talking with ${first(t.who)}`}</Quiet>
                </Group>
              ) : null}
              {t.same.length ? (
                <Group title={`${names(t.same.map((s) => s.who))} asked the same`}>
                  <Ticks items={t.same.map((s) => ({ id: s.ref, title: s.who, sub: s.title }))} on={to} onChange={setTo} testID="same" />
                  {to.length < t.same.length && t.same.length > 1 ? <Quiet icon="check" onPress={() => setTo(t.same.map((s) => s.ref))} testID="same-all">Tick them all</Quiet> : null}
                  <T v="small">One answer goes to everybody who is ticked. The others stay in the list.</T>
                </Group>
              ) : null}
              {own.length && write ? (
                <Group title={`One answer for more of ${first(t.who)}’s doubts?`}>
                  <Ticks items={own.map((x) => ({ id: x.ref, title: x.title, sub: `Waits ${since(x.at)}` }))} on={mine} onChange={setMine} testID="own" />
                </Group>
              ) : null}
              {d.place ? <Place p={d.place} who={t.who} /> : null}
              <Answers list={d.replies} />
            </>
          )}
        </Load>
      ) : null}

      {canAnswer ? (
        <View style={{ gap: 8 }}>
          {t.kind === "team" && lastStudent?.memberId ? <Segmented items={["The whole team", `Only ${first(lastStudent.memberName ?? lastStudent.authorName ?? "them")}`]} on={one} onChange={setOne} label="Who gets your answer" /> : null}
          <Field label={t.kind === "concern" ? `Your answer, only ${first(t.who)} sees it` : "Your answer"} value={text} onChange={setText} lines={5} keep={typedKey(t)} max={4000} testID="answer" />
          {isDoubt ? (
            <>
              <Quiet icon="star" onPress={() => void help()} off={helping} needsNet testID="help-me">
                {helping ? "Writing a first try" : text.trim() ? "Write a first try instead" : "Help me answer"}
              </Quiet>
              {helped ? <Notice>Check it before you send. AI wrote it.</Notice> : null}
            </>
          ) : null}
        </View>
      ) : write ? null : (
        <ViewOnly />
      )}
      {t.kind === "concern" ? <ConcernNotesBox refId={t.ref} /> : null}
      {t.whoId ? <AlsoAsked t={t} talks={talks} choose={choose} /> : null}

      <PutOffPanel t={off ? t : null} onClose={() => setOff(false)} onDone={next} />
      <Panel open={more} onClose={() => setMore(false)} title={first(t.who)}>
        <Options items={menu} />
      </Panel>
      <ClosePanel
        open={closing}
        name={first(t.who)}
        onClose={() => setClosing(false)}
        onYes={(why) => {
          setClosing(false);
          closeConcern(t, why);
          next();
        }}
      />
      <HidePanel
        t={hiding ? t : null}
        refId={reported?.doubtId ?? undefined}
        onClose={() => {
          setHiding(false);
          // Hidden: it is on its way out, the next one comes.
          if (isAway(wayStore.get().gone, t)) next();
        }}
      />
    </Screen>
  );
}

/** The address of a person who is no student (src/lib/people on the website makes the same one from the email). */
function personKey(email: string): string {
  return btoa(email.trim().toLowerCase()).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** What they wrote, in their own words. */
function Written({ author, text, note, big }: { author: string; text: string; note?: string; big?: boolean }) {
  const look = adminDetailsLine(findPatientDetailsBy(author, text));
  return (
    <Stack>
      {look ? <Notice tone="careful">{look}</Notice> : null}
      <Card gap={6}>
        {note ? <T v="small">{note}</T> : null}
        <T v={big ? "read" : "body"} selectable testID="their-words">
          {text.trim()}
        </T>
      </Card>
    </Stack>
  );
}

const PLACE: Record<DoubtPlace["at"], string> = { notes: "Notes", quiz: "Question in", lecture: "Lecture", case: "Case", medicine: "Medicine" };
function Place({ p, who }: { p: DoubtPlace; who: string }) {
  return (
    <Group title={`Where ${first(who)} was`}>
      <Card>
        <KeyValue
          items={[
            [PLACE[p.at], [p.page, p.part].filter(Boolean).join(", ")],
            ...(p.q ? ([["The question", p.q.text]] as [string, string][]) : []),
            ...(p.q?.right ? ([["Right answer", <Small key="r" icon="check" tone="good">{p.q.right}</Small>]] as [string, React.ReactNode][]) : []),
            ...(p.q?.pick ? ([[`${first(who)} picked`, p.q.pick === p.q.right ? p.q.pick : <Small key="p" icon="cross" tone="problem">{p.q.pick}</Small>]] as [string, React.ReactNode][]) : []),
          ]}
        />
        <Quiet icon="next" onPress={() => open(pathFromLink(p.path))}>
          Open the page
        </Quiet>
      </Card>
    </Group>
  );
}

const NEW = 3;
/** Earlier answers, the newest at the bottom. */
function Answers({ list }: { list: DoubtReply[] }) {
  const [all, setAll] = React.useState(false);
  if (!list.length) return null;
  const shown = all ? list : list.slice(-NEW);
  return (
    <Group title="Earlier">
      {shown.length < list.length ? <Quiet icon="up" onPress={() => setAll(true)}>{`Show ${list.length - shown.length} earlier`}</Quiet> : null}
      {shown.map((r) => (
        <Said key={r.id} who={r.author} mine={r.mine} text={r.body} at={r.createdAt} />
      ))}
    </Group>
  );
}

/** One thing somebody said. His own stands a little to the right on pale blue, with his name: never colour alone. */
function Said({ who, mine, text, at }: { who: string; mine: boolean; text: string; at: string }) {
  const { c } = useLook();
  const words = (
    <>
      <T v="small">{`${mine ? "You" : who}, ${ago(at)}`}</T>
      <T selectable>{text}</T>
    </>
  );
  return mine ? (
    <View style={{ marginLeft: 24, padding: gutter, gap: 3, borderRadius: radius, backgroundColor: c.tint }}>{words}</View>
  ) : (
    <View style={{ marginRight: 24 }}>
      <Card gap={3}>{words}</Card>
    </View>
  );
}

function TeamTalk({ t }: { t: Talk }) {
  const u = t.update!;
  const list = u.replies.filter((r) => !r.removed);
  const who = (r: ClinicTeamReply) => (r.from === "admin" && r.memberName ? `You to ${first(r.memberName)}` : (r.authorName ?? "A student"));
  return (
    <Stack>
      <Written author={u.authorName ?? ""} text={u.text} note={u.authorName ? `${u.authorName}, ${ago(u.at)}` : undefined} />
      {list.length ? (
        <Group title="Answers">
          {list.map((r) => (
            <Said key={r.id} who={who(r)} mine={r.from === "admin"} text={r.text} at={r.at} />
          ))}
        </Group>
      ) : null}
    </Stack>
  );
}

function Reported({ t, write, onHide, next }: { t: Talk; write: boolean; onHide: () => void; next: () => void }) {
  const r = t.report!;
  const hide = r.canHide;
  return (
    <Stack>
      <Card tone="problem">
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <Icon name="warn" tone="problem" />
          <T v="bold" flex>{`A student says: ${r.reason}`}</T>
        </View>
        {r.where ? <T v="small">{`Written under “${r.where}”`}</T> : null}
      </Card>
      <Written author={t.who} text={r.text} big />
      {write ? (
        <Beside min={9}>
          <Quiet icon="check" onPress={() => (leaveReport(t), next())} testID="leave-it">
            Leave it
          </Quiet>
          {hide ? (
            <Quiet icon="eye" onPress={onHide} testID="hide-it">
              Hide it
            </Quiet>
          ) : null}
        </Beside>
      ) : (
        <ViewOnly />
      )}
      <T v="small">{hide ? `Leave it: it stays and the report is closed. Hide it: ${first(t.who)} is told kindly why.` : "Leave it: it stays and the report is closed."}</T>
    </Stack>
  );
}

/* ---------------------------------------------------------------- calls */

const REASONS = ["I am in the OPD at that time", "I am not well today", "Please message me instead"];
function CallPage({ t, left, next }: { t: Talk; left: number; next: () => void }) {
  const c = t.call!;
  const write = useCanSend();
  const [now] = React.useState(() => Date.now());
  const over = c.over || Date.parse(c.startsAt) + c.minutes * 60_000 < now;
  const started = over || Date.parse(c.startsAt) <= now;
  const [called, setCalled] = React.useState(false);
  const [note, setNote] = React.useState(c.note ?? "");
  const [saved, setSaved] = React.useState(c.note ?? "");
  const [cancel, setCancel] = React.useState(false);
  const [why, setWhy] = React.useState("");
  const settled = t.state === "answered";
  const name = first(t.who);
  const asks = started || called;
  const ring = () => {
    setCalled(true);
    void openLink(`tel:${c.phone.replace(/[^+\d]/g, "")}`);
  };
  const go = (fn: () => void) => () => {
    fn();
    next();
  };
  const day = dayWords(dayIn(c.startsAt));
  return (
    <Screen title={settled ? `Your call with ${name}` : over ? `How was the call with ${name}?` : `Call ${name} ${/^To/.test(day) ? midDay(day) : `on ${day}`}`} back="/admin/messages" testID="conversation">
      <BlueCard
        tone={settled ? "past" : undefined}
        icon="phone"
        kind={TOPICS[c.topic]}
        lead={over && !settled ? `${since(c.startsAt)} ago` : `${day}, ${count(c.minutes, "minute")}`}
        big={clockOf(c.startsAt)}
        facts={[{ icon: "phone", text: phoneWords(c.phone) }, settled ? { icon: c.status === "done" ? "check" : "info", text: c.status === "done" ? "You spoke" : c.status === "missed" ? `${name} did not pick up` : `Cancelled${c.cancelReason ? `: ${c.cancelReason}` : ""}` } : null]}
      >
        {settled || !write ? null : asks ? (
          <>
            <Button icon="check" onPress={go(() => callDone(t))} testID="call-done">
              We spoke
            </Button>
            <Beside min={8}>
              <Quiet onPress={go(() => callMissed(t))} testID="call-missed">
                Did not pick up
              </Quiet>
              <Quiet icon="phone" onPress={ring}>
                Call again
              </Quiet>
            </Beside>
          </>
        ) : (
          <Button icon="phone" onPress={ring} testID="call-now">
            {`Call ${name}`}
          </Button>
        )}
      </BlueCard>
      <Group title={`What ${name} wants to talk about`}>
        <Card>
          <T v="read">{c.reason}</T>
        </Card>
      </Group>
      <Row lead={<Avatar name={t.who} size={44} />} title={t.who} sub={c.roll ?? "Open their page"} to={t.whoId ? studentPage(t.whoId) : undefined} />
      {write ? (
        <Group title="For yourself">
          <Field label="Private note" help="Only admins see it" value={note} onChange={setNote} lines={3} keep={`call-note:${c.id}`} max={1000} testID="call-note" />
          {note.trim() !== saved.trim() ? (
            <Quiet
              icon="check"
              needsNet
              onPress={() =>
                void talkCalls.call({ id: c.id, action: "note", text: note.trim() }).then(
                  () => (setSaved(note), say("Note saved")),
                  (e: unknown) => say(messageOf(e)),
                )
              }
              testID="save-note"
            >
              Save the note
            </Quiet>
          ) : null}
        </Group>
      ) : (
        <ViewOnly />
      )}
      {write && !settled && !over ? (
        <Quiet icon="cross" tone="problem" onPress={() => setCancel(true)} testID="call-cancel">
          Cancel this call
        </Quiet>
      ) : null}
      {left ? <T v="small">{`${left} more wait after this`}</T> : null}
      <Panel
        open={cancel}
        onClose={() => setCancel(false)}
        title="Why can you not call?"
        foot={
          <Button
            tone="problem"
            off={!why.trim() ? "Choose or write a reason" : false}
            onPress={async () => {
              const ok = await callCancel(t, why.trim());
              if (ok) {
                setCancel(false);
                next();
              }
              return ok;
            }}
            testID="call-cancel-yes"
          >
            Cancel the call
          </Button>
        }
      >
        <T tone="soft">{`${name} reads this, and the time is free again.`}</T>
        <Reason items={REASONS} value={why} onChange={setWhy} label="The reason" />
      </Panel>
    </Screen>
  );
}
