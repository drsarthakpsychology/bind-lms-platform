import { useLocalSearchParams } from "expo-router";
import * as Device from "expo-device";
import * as React from "react";
import { View } from "react-native";

import type { CallTopic } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { useOffline } from "@/api/online";
import { useConfig, useDoubts, useMe } from "@/api/queries";
import { queueWrite } from "@/api/queued";
import { useMyCalls } from "@/calls/api";
import { TOPIC_KEYS, TOPICS, whenWords } from "@/calls/words";
import { todayIST } from "@/clinic/logic";
import { BRAND } from "@/lib/brand";
import { config } from "@/lib/config";
import { openLink } from "@/lib/open";
import { can, meCalls } from "@/next/api/me";
import { routeAt } from "@/next/nav/routes";
import { Badge, BlueCard, Button, Card, changed, Facts, Field, forgetField, goBack, Group, open, Quiet, Row, say, Screen, Search, T, useLook } from "@/next/kit";
import { Answer, Words } from "./parts";
import { REPLIES, whenWas } from "./words";

const answers = (changes: number): { q: string; a: string; more: string }[] => [
  { q: "What do I bring to the OPD?", a: "The list is on Today: press Get ready on your OPD card.", more: "bag pen case sheet first day" },
  { q: "I can’t come to an OPD or a session", a: "Open Clinic, then press I can’t come. Choose the day and the reason. Kavya answers, and the card on Today changes.", more: "leave absent sick ill holiday" },
  { q: "My papers were sent back", a: "The reason is on the case. Correct the pages, choose the whole PDF again and send it. Nothing else is lost.", more: "case pdf upload blurry" },
  { q: "Who reads my reflections?", a: "Kavya can read them. He does nothing else with them. The journal is different: only you can read it.", more: "private journal privacy" },
  { q: "How do I get my certificate?", a: "Finish your cases and come to the sessions. Me shows what is still missing. Ask for it in Certificates and badges, at any time. Kavya decides.", more: "letter hours finish" },
  { q: "I got a new phone", a: `Log in on the new one. The old one logs out by itself. You can change phones ${changes === 2 ? "twice" : `${changes} times`} a month. After that, write to us.`, more: "device change lost stolen" },
  { q: "I forgot my PIN", a: "On the lock page press I forgot my PIN, log in with your password and choose a new PIN.", more: "lock code number" },
  { q: "Does it work without internet?", a: "What you opened before can be read. Papers and messages wait on your phone and go by themselves. Lectures and scanning a code need internet.", more: "offline network data" },
  { q: "A lecture does not play", a: "Pull down once to load it again, and look at your internet. If it still does not play, report it here and we look at it the same day.", more: "video stuck black" },
  { q: "What goes with a report?", a: can.problemPicture ? "The name of the page, a picture of it, and your phone’s model, so we can see what you saw. Never a picture of the journal." : "The name of the page and your phone’s model. No picture is sent, so say what you saw.", more: "problem screenshot picture" },
];

const topicOf = (title: string): string => title.replace(/^(Message|Problem): /, "");

/** Help: a person first, then the answers people look for most. */
export function HelpPage() {
  const cfg = useConfig().data;
  const me = useMe().data;
  const calls = useMyCalls().data;
  const mine = useDoubts(true).data?.items.filter((d) => d.kind === "complaint") ?? [];
  const [find, setFind] = React.useState("");
  const [all, setAll] = React.useState(false);
  const [allMine, setAllMine] = React.useState(false);
  const words = find.trim().toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const list = answers(cfg?.device.changesPerMonth ?? 2).filter((x) => words.every((w) => `${x.q} ${x.a} ${x.more}`.toLowerCase().includes(w)));
  const next = calls?.next;
  const home = me?.access?.lecturesOnly ? "/lo/me" : "/me";
  const whatsapp = cfg?.support.whatsapp ?? BRAND.whatsapp;
  // Before the first day messages and calls inside the app are still closed: WhatsApp reaches him.
  const early = !!me?.startsOn;
  return (
    <Screen title="How can we help?" back={home} testID="help">
      <BlueCard icon="message" kind="Write to Kavya" lead={REPLIES}>
        <Button icon="pen" onPress={() => (early ? void openLink(whatsapp) : open("/help/message"))} testID="help-message">
          {early ? "Write on WhatsApp" : "Write a message"}
        </Button>
      </BlueCard>
      {calls?.ready && !me?.batchEnded ? <Row icon="phone" title={next ? "Your call with Kavya" : "Book a call"} sub={next ? whenWords(next.startsAt, todayIST()) : "15 minutes, at a time you choose"} to="/calls" testID="help-calls" /> : null}
      {early ? null : <Row icon="warn" title="Report a problem" sub="Something is broken or looks wrong" to="/help/problem" testID="help-problem" />}
      {mine.length ? (
        <Group title="What you wrote">
          {(allMine ? mine : mine.slice(0, 3)).map((d) => (
            <Row key={d.id} icon="message" title={d.start ?? topicOf(d.title)} sub={[d.start ? topicOf(d.title) : null, whenWas(d.createdAt)].filter(Boolean).join(", ").replace(/^./, (x) => x.toUpperCase())} more={d.replies ? <Badge tone="good">Kavya answered</Badge> : undefined} to={`/doubt/${d.id}`} />
          ))}
          {mine.length > 3 && !allMine ? <Quiet icon="down" onPress={() => setAllMine(true)} testID="help-all-mine">{`Show all ${mine.length}`}</Quiet> : null}
        </Group>
      ) : null}
      <Group title="Answers">
        <Search value={find} onChange={setFind} hint="PIN, papers, certificate" testID="help-search" />
        {(words.length || all ? list : list.slice(0, 5)).map((x) => (
          <Answer key={x.q} q={x.q}>
            {x.a}
          </Answer>
        ))}
        {!list.length ? (
          <Card>
            <T v="h3">No answer for that yet</T>
            <T tone="soft">Write it to Kavya, he will know.</T>
          </Card>
        ) : null}
        {!words.length && !all ? <Quiet onPress={() => setAll(true)}>More answers</Quiet> : null}
      </Group>
      <Group title="Other ways">
        <Row icon="message" title="WhatsApp" sub="When you cannot get into the app" onPress={() => void openLink(whatsapp)} testID="help-whatsapp" />
        <Row icon="mail" title="Email" sub={cfg?.support.email ?? "admin@vibhapsychology.com"} onPress={() => void openLink(`mailto:${cfg?.support.email ?? "admin@vibhapsychology.com"}`)} />
      </Group>
      <T v="small" center>{`VIBHA ${config.appVersion}`}</T>
    </Screen>
  );
}

/** A private message to VIBHA. Without internet it waits on the phone; else the answer of the server decides. Returns why it failed. */
async function sendPrivate(title: string, body: string, offline: boolean): Promise<string | null> {
  const sent = queueWrite({ method: "POST", path: "/doubts", body: { title, body, markAs: "complaint" } });
  if (offline) {
    sent.catch((e: unknown) => say(`Your message did not go. ${messageOf(e)}`, 6000));
    return null;
  }
  try {
    await sent;
    return null;
  } catch (e) {
    return messageOf(e);
  }
}

const TOPIC_ITEMS = TOPIC_KEYS.map((id) => ({ id, title: TOPICS[id] }));

/** What stands in the box already, when the page before knows it. */
const startOf = (about?: string, what?: string): string => (about === "record" ? "Something in my record is not right: " : about === "session" && what ? `I was in this session: ${what}. ` : "");

/** A message that Kavya alone reads. Without internet it waits on the phone and goes by itself. */
export function MessagePage() {
  const { about, what } = useLocalSearchParams<{ about?: string; what?: string }>();
  const offline = useOffline();
  const [topic, setTopic] = React.useState<CallTopic | null>(about === "record" || about === "session" ? "attendance" : null);
  const [text, setText] = React.useState(() => startOf(about, what));
  const [fault, setFault] = React.useState<string | null>(null);
  const send = async () => {
    const why = await sendPrivate(`Message: ${topic ? TOPICS[topic] : "Something else"}`, text.trim(), offline);
    if (why) {
      setFault(`Not sent. ${why}`);
      return false;
    }
    forgetField("help.message");
    changed("doubt.ask");
    setTimeout(() => {
      goBack("/help");
      say(offline ? "It waits on this phone and goes when there is internet." : `Sent. ${REPLIES}`, 5000);
    }, 650);
    return true;
  };
  return (
    <Screen
      title="Write to Kavya"
      back="/help"
      testID="message"
      dock={
        <Button icon="send" done={offline ? "Waits for internet" : "Sent"} onPress={send} off={text.trim().length < 10 ? "Write your message" : false} testID="message-send">
          Send
        </Button>
      }
    >
      <Field label="What do you want to say?" value={text} onChange={(t) => (setText(t), setFault(null))} error={fault} lines={7} max={2000} keep="help.message" testID="message-text" />
      <View style={{ gap: 8 }}>
        <T v="bold">What is it about?</T>
        <Words label="What is it about" items={TOPIC_ITEMS} on={topic} onChange={setTopic} testID="topic" />
      </View>
      <T v="small">{`Only you and the VIBHA team see it. ${REPLIES}`}</T>
    </Screen>
  );
}

/** A small drawing of the page the picture shows, so the student sees what goes. The real picture is taken on the phone. */
function Picture({ title }: { title: string }) {
  const { c } = useLook();
  const bar = (w: `${number}%`, h = 7, colour = c.rest) => <View style={{ width: w, height: h, borderRadius: 2, backgroundColor: colour }} />;
  return (
    <View aria-hidden style={{ width: 84, height: 132, borderRadius: 8, borderWidth: 2, borderColor: c.line, backgroundColor: c.page, padding: 8, gap: 6, overflow: "hidden" }}>
      <T style={{ fontSize: 9, lineHeight: 11, fontFamily: "VBricolage-Title" }}>{title}</T>
      <View style={{ height: 34, borderRadius: 4, backgroundColor: c.blue }} />
      {bar("92%")}
      {bar("70%")}
      {bar("84%")}
      {bar("48%")}
    </View>
  );
}

const NAME_OF = (path: string): string => {
  const clean = path.split("?")[0]!;
  const known = routeAt(clean) ?? routeAt(clean.replace(/\/[^/]+$/, "/[id]"));
  return known?.title ?? "The app";
};

/** What went wrong. One box; the page, its picture and the phone go with it by themselves. */
export function ProblemPage() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const page = String(from || "/me");
  const journal = page.startsWith("/journal");
  const [topic, setTopic] = React.useState<CallTopic>("app");
  const [text, setText] = React.useState("");
  const [fault, setFault] = React.useState<string | null>(null);
  const offline = useOffline();
  const picture = can.problemPicture && !journal;
  const phone = [Device.manufacturer, Device.modelName].filter(Boolean).join(" ") || "This phone";
  const send = async () => {
    const body = `${text.trim()}\n\nPage: ${NAME_OF(page)} (${page})\nPhone: ${phone}, app ${config.appVersion} (${config.appBuild})`;
    try {
      if (can.problemPicture) await meCalls.problem({ topic, body, page, picture });
      else {
        const why = await sendPrivate(`Problem: ${TOPICS[topic]}`, body, offline);
        if (why) {
          setFault(`Not sent. ${why}`);
          return false;
        }
      }
    } catch (e) {
      setFault(`Not sent. ${messageOf(e)}`);
      return false;
    }
    forgetField("help.problem");
    changed("doubt.ask");
    setTimeout(() => {
      goBack("/help");
      say(`Thank you. ${REPLIES}`, 5000);
    }, 650);
    return true;
  };
  return (
    <Screen
      title="What went wrong?"
      back="/help"
      testID="problem"
      dock={
        <Button icon="send" done="Sent" needsNet={can.problemPicture} onPress={send} off={text.trim().length < 5 ? "Say what happened" : false} testID="problem-send">
          Send
        </Button>
      }
    >
      <Field label="What happened?" hint="I pressed Send and nothing came" value={text} onChange={(t) => (setText(t), setFault(null))} error={fault} lines={5} max={2000} keep="help.problem" testID="problem-text" />
      <Card>
        <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
          {picture ? <Picture title={NAME_OF(page)} /> : null}
          <View style={{ flex: 1, gap: 8 }}>
            <T v="h3">We also send</T>
            <Facts items={[{ icon: "info", text: `Page: ${NAME_OF(page)}` }, picture ? { icon: "photo", text: "A picture of the page" } : null, { icon: "phone", text: phone }]} />
            {journal ? <T v="small">No picture is taken of the journal.</T> : null}
          </View>
        </View>
      </Card>
      <View style={{ gap: 8 }}>
        <T v="bold">What is it about?</T>
        <Words label="What is it about" items={TOPIC_ITEMS} on={topic} onChange={setTopic} testID="topic" />
      </View>
    </Screen>
  );
}
