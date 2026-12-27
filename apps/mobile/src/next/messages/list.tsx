import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { cancelLater, messagesQo, stuckCount, useInbox, useSent, useStuck, type Inbox, type Sent, type SentLater } from "@/next/api/messages";
import { Badge, BlueCard, Button, Empty, FilterButton, Group, later, Load, Notice, open, Options, Panel, Picker, Quiet, Row, Rows, Screen, Search, Showing, SwipeRow, T, Tabs, Waiting } from "@/next/kit";
import { queryClient } from "@/api/queries";
import { createStore } from "@/lib/store";
import { archive, wayStore, withoutGone } from "./act";
import { HidePanel } from "./hide-panel";
import { KIND_ICON, Small, studentPage, useCanSend } from "./parts";
import { ago, first, kindWord, names, pick, since, SHOWS, titleWords, waiting, type Show, type Talk } from "./talks";
import { formsTitle, useFormsList } from "./forms";
import { TalkRow, talkPage } from "./talk-row";
import { clockOf, dayIn, dayWords } from "./when";

/** What he looked at stays when he comes back from a conversation. A message that was just sent opens Sent. */
export const listStore = createStore<{ tab: "waiting" | "sent" | "forms"; show: Show; batch: string | null; q: string }>({ tab: "waiting", show: "all", batch: null, q: "" });

/** Who needs an answer, and what he sent. */
export function MessagesPage() {
  const q = useInbox();
  const sent = useSent();
  const gone = wayStore.use((s) => s.gone);
  const { tab } = listStore.use((s) => s);
  const write = useCanSend();
  // Old links and notices name the part they are about.
  const p = useLocalSearchParams<{ show?: string; view?: string }>();
  const asked = p.show ?? ({ reported: "report", wrong: "wrong", complaint: "concern" } as Record<string, string>)[p.view ?? ""];
  React.useEffect(() => {
    if (asked === "sent" || asked === "forms") listStore.set({ tab: asked });
    else if (SHOWS.some((s) => s.id === asked)) listStore.set({ tab: "waiting", show: asked as Show });
  }, [asked]);

  const talks = withoutGone(q.data, gone);
  const due = waiting(talks);
  const forms = useFormsList(tab === "forms");
  const title = tab === "sent" ? "What you sent" : tab === "forms" ? formsTitle(forms.q.data?.items) : q.data ? titleWords(due) : "Messages";
  const head = (
    <Tabs
      testID="messages-tabs"
      on={tab}
      onChange={(id) => listStore.set({ tab: id as "waiting" | "sent" | "forms" })}
      items={[
        { id: "waiting", title: "Waiting", count: due.length || undefined },
        { id: "sent", title: "Sent" },
        { id: "forms", title: "Forms" },
      ]}
    />
  );
  const compose = () => open("/admin/message/new");
  // One lime thing on a page: as long as somebody waits it is the answer, and Write is the quiet one.
  const dock = !write ? undefined : tab === "forms" ? (
    <Button icon="plus" onPress={() => open("/admin/forms/edit")} testID="form-new">
      New form
    </Button>
  ) : tab === "waiting" && due.length ? (
    <Quiet icon="pen" onPress={compose} testID="write">
      Write a message
    </Quiet>
  ) : (
    <Button icon="pen" onPress={compose} testID="write">
      Write a message
    </Button>
  );
  const refresh = () => Promise.all([q.refetch(), sent.refetch(), forms.q.refetch()]);
  const list = tab === "waiting" ? <WaitingList q={q} talks={talks} head={head} write={write} /> : tab === "sent" ? <SentList q={sent} head={head} write={write} /> : forms.list(head);
  return <Screen title={title} dock={dock} onRefresh={refresh} list={list} testID="messages" />;
}

/** Quiet lines that are only there when they are true. */
function Lines({ missing }: { missing: string[] }) {
  const stuck = useStuck();
  const n = stuck.data ? stuckCount(stuck.data) : 0;
  return (
    <>
      {missing.length ? (
        <Notice tone="careful" word="Try again" onPress={() => void queryClient.invalidateQueries({ queryKey: messagesQo.inbox().queryKey })}>
          {`${missing.join(" and ")} did not load.`}
        </Notice>
      ) : null}
      {n ? (
        <Notice tone="careful" icon="mail" onPress={() => open("/admin/emails")} testID="stuck">
          {n === 1 ? "1 email did not arrive" : `${n} emails did not arrive`}
        </Notice>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------- waiting */

function WaitingList({ q, talks, head, write }: { q: ReturnType<typeof useInbox>; talks: Talk[]; head: React.ReactNode; write: boolean }) {
  const { show, batch, q: find } = listStore.use((s) => s);
  const [filter, setFilter] = React.useState(false);
  const [more, setMore] = React.useState<Talk | null>(null);
  const [hiding, setHiding] = React.useState<Talk | null>(null);
  const on = (show === "all" ? 0 : 1) + (batch ? 1 : 0);
  const plain = !on && !find.trim();
  const rows = pick(talks, show, batch, find);
  const lead = plain ? rows[0] : undefined;
  const rest = lead ? rows.slice(1) : rows;
  const what = SHOWS.find((s) => s.id === show)!;
  const clear = () => listStore.set({ show: "all", batch: null, q: "" });
  const top = (
    <>
      {head}
      <Load q={q} skeleton="rows" n={6} what="your messages">
        {(d: Inbox) => (
          <>
            <Lines missing={d.missing} />
            {lead ? <First t={lead} /> : null}
            <Search value={find} onChange={(t) => listStore.set({ q: t })} hint="Name or question" side={<FilterButton on={on} onPress={() => setFilter(true)} />} />
            {on ? <Showing onClear={clear}>{`Showing ${[show === "all" ? "" : what.words, batch ?? ""].filter(Boolean).join(", ")}`}</Showing> : null}
            {plain && !rows.length ? (
              <Empty title="Nobody waits" pose="win">
                New doubts, private concerns, calls and email replies come here.
              </Empty>
            ) : !rows.length ? (
              <Empty title={find.trim() ? `Nothing found for ${find.trim()}` : `No ${what.words} now`} pose={null} button="Show all" onPress={clear} />
            ) : null}
          </>
        )}
      </Load>
    </>
  );
  return (
    <>
      <Rows
        data={q.data ? rest : []}
        keyOf={(t) => t.key}
        head={top}
        row={(t) => (
          <SwipeRow more={write || t.whoId ? { run: () => setMore(t) } : undefined} testID={`talk-${t.key}`}>
            <TalkRow t={t} dots={write || !!t.whoId} />
          </SwipeRow>
        )}
      />
      <Panel open={filter} onClose={() => setFilter(false)} title="What do you want to see?" testID="filter-panel">
        {SHOWS.map((s) => {
          const n = pick(talks, s.id, batch, "").length;
          return <Row key={s.id} title={s.title} end={n && s.id !== "answered" && s.id !== show ? <T v="num">{String(n)}</T> : undefined} picked={s.id === show} grow={false} onPress={() => (listStore.set({ show: s.id }), setFilter(false))} testID={`show-${s.id}`} />;
        })}
        {q.data && q.data.batches.length > 1 ? <Picker label="Batch" value={batch ?? "all"} options={[{ id: "all", title: "All batches" }, ...q.data.batches.map((b) => ({ id: b.name, title: b.name }))]} onChange={(id) => (listStore.set({ batch: id === "all" ? null : id }), setFilter(false))} /> : null}
      </Panel>
      <Panel open={!!more} onClose={() => setMore(null)} title={more?.who ?? ""}>
        {more ? (
          <Options
            items={[
              ...(more.whoId ? [{ icon: "people" as const, title: `Open ${first(more.who)}’s page`, onPress: () => (setMore(null), open(studentPage(more.whoId!))) }] : []),
              ...(write && more.whoId ? [{ icon: "pen" as const, title: "Write a new message", onPress: () => (setMore(null), open(`/admin/message/new?to=${encodeURIComponent(more.whoId!)}`)) }] : []),
              ...(write && more.kind === "doubt" && more.state !== "hidden" ? [{ icon: "eye" as const, title: "Hide it from students", sub: "You choose a reason", onPress: () => (setHiding(more), setMore(null)) }] : []),
              ...(write && more.kind === "email" ? [{ icon: "check" as const, title: "Put away without an answer", onPress: () => (setMore(null), archive(more)) }] : []),
            ]}
          />
        ) : null}
      </Panel>
      <HidePanel t={hiding} onClose={() => setHiding(null)} />
    </>
  );
}

/** Who waits longest, a private concern before all others. */
function First({ t }: { t: Talk }) {
  const call = t.kind === "call";
  const who = t.same.length ? names([t.who, ...t.same.map((s) => s.who)]) : t.who;
  return (
    <BlueCard
      icon={KIND_ICON[t.kind]}
      kind={kindWord(t)}
      title={who}
      lead={t.kind === "concern" ? "Only the VIBHA team can read it" : t.title}
      big={call ? clockOf(t.at) : since(t.at)}
      to={talkPage(t)}
      testID="first-talk"
    >
      <Button icon={call ? "phone" : "eye"} onPress={() => open(talkPage(t))} testID="read-first">
        {call ? "Open the call" : "Read and answer"}
      </Button>
    </BlueCard>
  );
}

/* ---------------------------------------------------------------- sent */

const QUIET_AFTER = 2 * 86_400_000;
function SentList({ q, head, write }: { q: ReturnType<typeof useSent>; head: React.ReactNode; write: boolean }) {
  const sending = wayStore.use((s) => s.sending);
  const [find, setFind] = React.useState("");
  const [off, setOff] = React.useState<string[]>([]);
  const all = q.data?.sent ?? [];
  const w = find.trim().toLowerCase();
  const rows = w ? all.filter((s) => `${s.title} ${s.to}`.toLowerCase().includes(w)) : all;
  const waits = (q.data?.later ?? []).filter((l) => !off.includes(l.id));
  const cancel = (l: SentLater) =>
    later({ word: "Will not be sent", note: l.title, show: () => setOff((o) => [...o, l.id]), back: () => setOff((o) => o.filter((x) => x !== l.id)), run: () => cancelLater(l.id), changes: "message.send" });
  const top = (
    <>
      {head}
      <Load q={q} skeleton="rows" n={6} what="what you sent">
        {() => (
          <>
            {sending.map((s) => (
              <Row key={s.id} icon="send" title={s.title} sub={`To ${s.to}`} more={<Waiting>{s.tomorrow ? "Goes tomorrow at 9" : "Not sent yet"}</Waiting>} testID="sending" />
            ))}
            {waits.length ? (
              <Group title="Goes out later">
                {waits.map((l) => (
                  <Row
                    key={l.id}
                    icon="clock"
                    title={l.title}
                    sub={`To ${l.to}`}
                    more={<Badge tone={l.error ? "problem" : "word"} icon="clock">{l.error ? "It did not go" : `${dayWords(dayIn(l.at))} at ${clockOf(l.at)}`}</Badge>}
                    end={write ? <Quiet onPress={() => cancel(l)}>{l.error ? "Put away" : "Stop"}</Quiet> : undefined}
                    testID={`later-${l.id}`}
                  />
                ))}
              </Group>
            ) : null}
            {all.length > 8 ? <Search value={find} onChange={setFind} hint="Words or name" /> : null}
            {!all.length && !sending.length && !waits.length ? (
              <Empty title="Nothing sent yet">What you write is kept here, with who opened it.</Empty>
            ) : !rows.length && w ? (
              <Empty title={`Nothing found for ${find.trim()}`} pose={null} button="Show all" onPress={() => setFind("")} />
            ) : null}
          </>
        )}
      </Load>
    </>
  );
  return <Rows data={q.data ? rows : []} keyOf={(s) => s.id} head={top} row={(s) => <SentRow s={s} />} />;
}

function SentRow({ s }: { s: Sent }) {
  const not = s.total - s.opened;
  const [now] = React.useState(() => Date.now());
  const old = not > 0 && now - Date.parse(s.at) > QUIET_AFTER;
  const words = s.read !== null ? `${s.read} of ${s.total} have read it` : s.total === 1 ? (s.opened ? "Opened" : "Not opened yet") : !not ? "Everybody opened it" : `${s.opened} of ${s.total} opened it`;
  return (
    <Row
      icon={s.byEmail ? "mail" : "message"}
      title={s.title}
      sub={`To ${s.to}, ${ago(s.at, now)}`}
      more={old ? <Badge tone="careful">{s.total === 1 ? "Not opened yet" : `${not} have not opened it`}</Badge> : <Small icon={not ? "eye" : "check"} tone={not ? "soft" : "good"}>{words}</Small>}
      to={`/admin/message/${encodeURIComponent(s.id)}`}
      testID={`sent-${s.id}`}
    />
  );
}
