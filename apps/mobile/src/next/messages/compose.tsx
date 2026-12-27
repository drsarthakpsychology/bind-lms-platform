import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { useOffline } from "@/api/online";
import { useAudience, useSendParts, useOpdGroups, useSent, useStuck, useTeams, type Design, type NewMessage, type To } from "@/next/api/messages";
import { Avatar, Button, Card, Chips, Confirm, Empty, Field, Group, Notice, open, Panel, Quiet, Row, Screen, Search, Segmented, Skeleton, Stack, T, Toggle } from "@/next/kit";
import { goBack } from "@/next/nav/open";
import { draftKept, send } from "./act";
import { Email } from "./email-look";
import { designStore } from "./design-store";
import { listStore } from "./list";
import { count, useCanSend } from "./parts";
import { first } from "./talks";
import { asksFirst, mailWords, problem, reach, sendWord, titleOr, toWords } from "./to";
import { dayWords, midDay } from "./when";
import { WhoPage } from "./who";

type Params = { to?: string; team?: string; day?: string; batch?: string; cohort?: string; course?: string; everyone?: string; owes?: string; form?: string; formName?: string; answers?: string; n?: string; title?: string; about?: string; text?: string; kept?: string };
const list = (v?: string) => (v ? String(v).split(",").filter(Boolean) : []);
/** Everybody else opens this page with the people already picked: these are the words for its address. */
function fromParams(p: Params): To | null {
  if (p.form) {
    const ids = list(p.answers);
    return { kind: "form", formId: p.form, name: p.formName ?? "the form", ids: ids.length ? ids : "all", count: ids.length || Number(p.n) || 0 };
  }
  const ids = list(p.to);
  if (ids.length) return p.owes ? { kind: "owes", owes: p.owes as "pdf", ids } : { kind: "people", ids };
  return null;
}

const READY: { title: string; text: string }[] = [
  { title: "The OPD time has changed", text: "The next OPD starts at a different time. Please come at ... and bring your case sheets." },
  { title: "Bring your case sheets", text: "Please bring your filled case sheets tomorrow. Without them we cannot go through your cases." },
  { title: "The class has moved", text: "The next class is on ... at ... The room stays the same." },
  { title: "Please write to me", text: "I tried to reach you. Please answer here when you see this." },
];

/** Say something to one, some or all. */
export function ComposePage() {
  const p = useLocalSearchParams<Params>();
  // Opened again for somebody else: a new message, not the words of the last one.
  return <Compose key={JSON.stringify(p)} p={p} />;
}
function Compose({ p }: { p: Params }) {
  const write = useCanSend();
  const audience = useAudience();
  const running = (audience.data?.batches ?? []).filter((b) => b.sub !== "Ended" && b.count > 0).map((b) => b.id);
  const teams = useTeams(running, !!p.team);
  const days = useOpdGroups(running, !!p.day);
  const [picked, setPicked] = React.useState<To | null>(() => fromParams(p));
  const [words, setWords] = React.useState({ title: String(p.title ?? p.about ?? "").slice(0, 120), text: String(p.text ?? "") });
  const [email, setEmail] = React.useState(false);
  const [tomorrow, setTomorrow] = React.useState(false);
  const [askRead, setAskRead] = React.useState(false);
  const design = designStore.use((s) => (s.chosen ? s.design : null));
  const [step, setStep] = React.useState<"words" | "who" | "people">("words");
  const [found, setFound] = React.useState(!p.kept);
  // A message he began and never sent: offered once, never forced on him.
  const [old, setOld] = React.useState<Partial<NewMessage> | null>(null);
  const take = (d: Partial<NewMessage>) => {
    if (d.to) setPicked(d.to);
    setWords({ title: d.title ?? "", text: d.text ?? "" });
    setEmail(!!d.email);
    setTomorrow(!!d.tomorrow);
    setAskRead(!!d.askRead);
    if (d.design) designStore.set({ design: d.design, chosen: true });
  };

  // Undo of a message opens it again with every word in it.
  React.useEffect(() => {
    void draftKept.read().then((d) => {
      if (d && p.kept) take(d);
      else if (d && (d.text || d.title)) setOld(d);
      setFound(true);
    });
  }, [p.kept]);
  // Without an audience in the address the page starts empty: an old designed email must not hang on.
  React.useEffect(() => {
    if (!p.kept) designStore.set({ chosen: false });
  }, [p.kept]);

  // A team, day or batch from another page is only a number until its people are here.
  let to = picked;
  let waits = false;
  if (!to && step !== "who") {
    const batch = p.batch ?? p.cohort;
    if (p.team) {
      const t = teams.data?.find((x) => x.id === p.team);
      to = t ? { kind: "team", id: t.id, name: t.name, ids: t.members.map((m) => m.id) } : null;
      waits = !t && !teams.isError && !teams.data;
    } else if (p.day) {
      const d = days.data?.find((x) => x.date === p.day);
      to = d ? { kind: "day", date: d.date, ids: d.ids } : null;
      waits = !d && !days.isError && !days.data;
    } else if (batch || p.course) {
      const b = (batch ? audience.data?.batches : audience.data?.courses)?.find((x) => x.id === (batch ?? p.course));
      to = b ? { kind: batch ? "batch" : "course", id: b.id, name: b.name, count: b.count } : null;
      waits = !b && !audience.isError && !audience.data;
    } else if (p.everyone) {
      to = audience.data ? { kind: "everyone", count: audience.data.everyone } : null;
      waits = !to && !audience.isError;
    }
  }

  if (!write)
    return (
      <Screen title="New message" back="/admin/messages" testID="compose">
        <Empty title="You can read, not send" pose={null} button="Back" onPress={() => goBack("/admin/messages")}>
          Only a Super Admin can send messages.
        </Empty>
      </Screen>
    );
  if (waits || !found)
    return (
      <Screen title="New message" back="/admin/messages" testID="compose">
        <Skeleton kind="card" />
        <Skeleton kind="card" />
      </Screen>
    );
  if (!to || step !== "words")
    return (
      <WhoPage
        key={step}
        old={old ? { title: old.title || "without a title", open: () => (take(old), void draftKept.took(old), setOld(null), setStep("words")) } : null}
        start={step === "people" && to && "ids" in to && Array.isArray(to.ids) ? to.ids : null}
        onPick={(t) => {
          setPicked(t);
          setStep("words");
        }}
        onOwes={(owes, ids, w) => {
          setPicked({ kind: "owes", owes, ids });
          setWords((now) => (now.title.trim() || now.text.trim() ? now : w));
          setStep("words");
        }}
      />
    );
  return <Write {...{ to, setTo: setPicked, words, setWords, email, setEmail, tomorrow, setTomorrow, askRead, setAskRead, design, audience: audience.data }} change={() => setStep("who")} addPeople={() => setStep("people")} />;
}

type WriteProps = {
  to: To;
  setTo: (t: To) => void;
  words: { title: string; text: string };
  setWords: (w: { title: string; text: string }) => void;
  email: boolean;
  setEmail: (v: boolean) => void;
  tomorrow: boolean;
  setTomorrow: (v: boolean) => void;
  askRead: boolean;
  setAskRead: (v: boolean) => void;
  design: Design | null;
  audience: ReturnType<typeof useAudience>["data"];
  change: () => void;
  addPeople: () => void;
};
function Write(w: WriteProps) {
  const { to, words, setWords, design } = w;
  const offline = useOffline();
  const stuck = useStuck();
  const parts = useSendParts();
  const before = useSent();
  const [ready, setReady] = React.useState(false);
  const [see, setSee] = React.useState(false);
  const [sure, setSure] = React.useState(false);
  const [find, setFind] = React.useState("");
  const nameOf = (id: string) => w.audience?.people.find((p) => p.id === id)?.name;
  const n = reach(to);
  const who = toWords(to, nameOf, (d) => midDay(dayWords(d)));
  const form = to.kind === "form";
  // An email goes now. Tomorrow and I have read it are for messages in the app.
  const tomorrow = w.tomorrow && !form && !design && parts.tomorrow;
  const askRead = w.askRead && !form && !design && parts.askRead;
  // Only a plain message can wait on the phone: the server knows it by its own number and never sends it twice.
  const online = form || !!design || to.kind === "owes" || tomorrow;
  const left = stuck.data?.left ?? 100;
  const bad = problem(to, words, design);
  const message: NewMessage = { to, title: form || design ? words.title.trim() : titleOr(words.title), text: words.text.trim(), email: form || !!design || w.email, tomorrow, askRead, design, toWords: who };
  // What is written stays on the phone, also after a call or a closed app.
  const kept = JSON.stringify({ ...message, title: words.title.trim() });
  React.useEffect(() => {
    const m = JSON.parse(kept) as NewMessage;
    if (m.title || m.text) draftKept.write(m);
  }, [kept]);

  const go = () => {
    send(message, () => open("/admin/message/new?kept=1"));
    designStore.set({ chosen: false });
    listStore.set({ tab: "sent" });
    goBack("/admin/messages");
  };
  const press = () => {
    if (asksFirst(to)) setSure(true);
    else go();
  };
  const ids = "ids" in to && Array.isArray(to.ids) ? to.ids : null;
  const members = ids ? ids.map((id) => ({ id, name: nameOf(id) ?? "Student" })) : (w.audience?.people ?? []).filter((p) => (to.kind === "batch" ? p.batchId === to.id : to.kind === "everyone" && !p.ended));
  const chips = to.kind === "people" || to.kind === "owes";
  const f = find.trim().toLowerCase();
  const last = (before.data?.sent ?? []).slice(0, 3);
  const title = `${design ? "Email" : "Message"} to ${chips && n > 1 ? count(n, "student") : who}`;
  return (
    <Screen
      title={title}
      back="/admin/messages"
      testID="compose"
      dock={
        <Button icon="send" off={bad ?? false} needsNet={online} onPress={press} testID="send">
          {sendWord(to, tomorrow)}
        </Button>
      }
    >
      {chips ? (
        <Chips items={members.map((m) => ({ id: m.id, title: m.name }))} onRemove={n > 1 ? (id) => w.setTo({ ...to, ids: to.ids.filter((x) => x !== id) }) : undefined} onAdd={to.kind === "people" ? w.addPeople : undefined} addWord="Add" testID="to-chips" />
      ) : (
        <Row
          icon={to.kind === "team" ? "people" : to.kind === "day" ? "clinic" : form ? "list" : "book"}
          title={form ? to.name : who.charAt(0).toUpperCase() + who.slice(1)}
          sub={form ? `${count(n, "answer")}, each gets their own email` : members.length && members.length < 9 ? members.map((m) => first(m.name)).join(", ") : count(n, "student")}
          end={form ? undefined : <Quiet onPress={w.change}>Change</Quiet>}
          onPress={members.length > 8 ? () => setSee(true) : undefined}
          testID="to-group"
        />
      )}
      {chips ? <Quiet onPress={w.change}>Choose a team, a day or a batch</Quiet> : null}

      {design ? (
        <Group title="The email">
          <Email design={design} name={members[0]?.name ?? "Riya Shah"} />
          <Quiet icon="pen" onPress={() => open("/admin/message/email")}>
            Change the email
          </Quiet>
          <Quiet icon="cross" onPress={() => designStore.set({ chosen: false })}>
            Write a plain message instead
          </Quiet>
        </Group>
      ) : (
        <Stack>
          <Field label={form ? "Subject" : "Title"} value={words.title} help={form ? undefined : "Can stay empty."} onChange={(title2) => setWords({ ...words, title: title2 })} max={120} testID="message-title" />
          <Field label="Message" value={words.text} onChange={(text) => setWords({ ...words, text })} lines={6} max={4000} auto={to.kind === "people" && !words.text} help={to.kind === "owes" && to.owes === "pdf" ? "Everybody also gets their own OPD day and last date." : undefined} testID="message-text" />
          {form ? (
            <Quiet icon="me" onPress={() => setWords({ ...words, text: `${words.text}${words.text && !/\s$/.test(words.text) ? " " : ""}{first_name}` })}>
              Put their first name in
            </Quiet>
          ) : (
            <Quiet icon="list" onPress={() => setReady(true)} testID="ready">
              Ready words
            </Quiet>
          )}
          {form && /\{first_name\}/.test(words.text + words.title) ? <T v="small">{`{first_name} becomes the name of each person.`}</T> : null}
        </Stack>
      )}

      {parts.tomorrow && !form && !design ? <Segmented items={["Send now", "Tomorrow at 9"]} on={w.tomorrow ? 1 : 0} onChange={(i) => w.setTomorrow(i === 1)} label="When" testID="when" /> : null}
      <Card pad={false} gap={0}>
        {form || design ? (
          <Row flat icon="mail" title="Goes as an email" sub={stuck.data ? mailWords(n, left) : undefined} />
        ) : (
          <Row flat icon="mail" title="Also as an email" sub={w.email && stuck.data ? mailWords(n, left) : "It always comes to their phone"} end={<Toggle on={w.email} onChange={w.setEmail} label="Also as an email" testID="also-email" />} />
        )}
        {parts.askRead && !form && !design ? <Row flat icon="check" title="Ask: I have read it" sub="They tap it, and you see the names" end={<Toggle on={w.askRead} onChange={w.setAskRead} label="Ask: I have read it" testID="ask-read" />} /> : null}
      </Card>
      {!form && !design ? (
        <Quiet icon="photo" onPress={() => open("/admin/message/email")} testID="make-design">
          Make it a designed email
        </Quiet>
      ) : null}
      {offline && !online ? <Notice icon="offline">No internet. It goes by itself when you are back online.</Notice> : null}

      <Panel open={ready} onClose={() => setReady(false)} title="Ready words" testID="ready-panel">
        {READY.map((r) => (
          <Row key={r.title} title={r.title} sub={r.text} grow={false} onPress={() => (setWords(r), setReady(false))} />
        ))}
        {last.length ? (
          <Group title="Titles you used last">
            {last.map((r) => (
              <Row key={r.id} icon="clock" title={r.title} grow={false} onPress={() => (setWords({ ...words, title: r.title }), setReady(false))} />
            ))}
          </Group>
        ) : null}
      </Panel>
      <Panel open={see} onClose={() => (setSee(false), setFind(""))} title={count(members.length, "student")}>
        {members.length > 9 ? <Search value={find} onChange={setFind} /> : null}
        {members.filter((m) => !f || m.name.toLowerCase().includes(f)).slice(0, 40).map((m) => (
          <Row key={m.id} lead={<Avatar name={m.name} size={36} />} title={m.name} />
        ))}
        {!f && members.length > 40 ? <T tone="soft">{`And ${members.length - 40} more. Search to find a name.`}</T> : null}
      </Panel>
      <Confirm open={sure} onClose={() => setSure(false)} title={`Send to ${count(n, "student")}?`} yes={tomorrow ? "Send tomorrow" : "Send"} no="Change it" onYes={go}>
        {`“${design?.subject ?? message.title}” goes to ${who}${message.email ? ", by email too" : ""}. ${tomorrow ? "You can stop it until tomorrow at 9." : "After 10 seconds it cannot be taken back."}`}
      </Confirm>
    </Screen>
  );
}
