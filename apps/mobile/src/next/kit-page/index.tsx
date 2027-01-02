import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { addDays, Arrive, Avatar, Badge, Beside, BlueCard, Block, Blocks, Button, Calendar, Card, Chips, Choices, Confirm, Counter, DateField, DoseSteps, Empty, ErrorBox, Facts, Field, FilterButton, Group, Huge, Icon, iconNames, KeyValue, later, Lines, Link, lookStore, Mark, Notice, open, Options, Panel, PathSteps, PhotoPicker, Picker, Quiet, Round, Row, say, Screen, Search, Segmented, Showing, Skeleton, Slider, Soch, Stack, Stamp, StepLine, SwipeDeck, SwipeRow, T, Table, Tabs, Ticks, TimeField, todayIn, Toggle, useLook, Waiting, Week, Won } from "@/next/kit";

/** Every part in every state. Kavya approves this page. All people are invented. */
const PARTS = [
  { id: "words", title: "Words" },
  { id: "cards", title: "Cards" },
  { id: "press", title: "Buttons" },
  { id: "ask", title: "Asking" },
  { id: "days", title: "Days" },
  { id: "blocks", title: "Blocks" },
  { id: "tell", title: "Telling" },
  { id: "icons", title: "Icons" },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function KitPage() {
  const [part, setPart] = React.useState("words");
  const { scale, dark } = useLook();
  const sizes = [1, 1.3, 1.6, 2];
  return (
    <Screen title="All parts" back="/" testID="kit">
      <Beside min={8}>
        <Segmented label="Day or night" items={["Day", "Night"]} on={dark ? 1 : 0} onChange={(i) => lookStore.set({ theme: i ? "dark" : "light" })} testID="kit-theme" />
        <Quiet icon="eye" onPress={() => lookStore.set({ scale: sizes[(sizes.findIndex((s) => Math.abs(s - scale) < 0.02) + 1) % sizes.length] ?? 1 })} testID="kit-scale">
          {`Text ${Math.round(scale * 100)}%`}
        </Quiet>
      </Beside>
      <Tabs items={PARTS} on={part} onChange={setPart} testID="kit-part" />
      <View key={part}>{{ words: <Words />, cards: <Cards />, press: <Pressing />, ask: <Asking />, days: <Days />, blocks: <BlocksPart />, tell: <Telling />, icons: <Icons /> }[part]}</View>
    </Screen>
  );
}

function Words() {
  return (
    <Stack gap={14}>
      <T v="h1">OPD tomorrow at 11</T>
      <T v="h2">What is it?</T>
      <T v="h3">50 mg a day</T>
      <Huge>11 am</Huge>
      <Huge>Cancelled</Huge>
      <T v="display">Sertraline</T>
      <T v="lead">Leave by</T>
      <T>Normal words. They grow fully with the phone’s text size.</T>
      <T v="bold">A name in a row</T>
      <T v="small">The second line</T>
      <T v="bold">
        Reflection <Mark>due tonight</Mark>
      </T>
      <Mark name="kit">Find me once</Mark>
      <T v="read">
        Long reading stands in Literata, larger, with more room between the lines. <T v="readBold">Bold words</T> and <T v="readItalic">leaning words</T> are there too.
      </T>
      <Stack gap={4}>
        {(["soft", "word", "good", "careful", "problem"] as const).map((t) => (
          <T key={t} v="bold" tone={t}>
            {{ soft: "Quiet", word: "Blue", good: "Good", careful: "Careful", problem: "Problem" }[t]}
          </T>
        ))}
      </Stack>
    </Stack>
  );
}

function Cards() {
  const [undone, setUndone] = React.useState(false);
  const deck = [
    { id: "a", kind: "Session", icon: "people" as const, lead: "Today until 12:30 pm", big: "11 am", facts: [{ icon: "book" as const, text: "Anxiety disorders" }, { icon: "door" as const, text: "Room 2, ground floor" }], word: "See details" },
    { id: "b", kind: "OPD", icon: "clinic" as const, lead: "Today until 7 pm", big: "5 pm", facts: [{ icon: "door" as const, text: "Room 4" }, { icon: "people" as const, text: "With Kabir and Dr Mehta" }], word: "Get ready" },
    { id: "c", kind: "Online session", icon: "play" as const, lead: "Tue 5 Jan", big: "5 pm", facts: [{ icon: "book" as const, text: "Mood disorders" }], word: "See details" },
  ];
  return (
    <Stack gap={14}>
      <SwipeDeck items={deck} keyOf={(d) => d.id} wide={(d) => d.id !== "c"} say={(i) => ["1 of 2 today", "2 of 2 today", "Next, Tuesday"][i] ?? ""} row={(d, front) => (
        <BlueCard fill tone={front ? undefined : "wait"} icon={d.icon} kind={d.kind} lead={d.lead} big={d.big} facts={d.facts} to="/clinic/opd">
          <Button soft={!front} icon="list" onPress={() => say("Opened")}>
            {d.word}
          </Button>
        </BlueCard>
      )} />
      <BlueCard icon="map" kind="On the way" lead="Leave by" big="10:15">
        <Beside min={4.9} gap={6}>
          <Quiet tall icon="late" onPress={() => say("Late")}>I am running late</Quiet>
          <Quiet tall icon="leave" onPress={() => say("Leave")}>I can’t come</Quiet>
          <Quiet tall icon="door" onPress={() => say("Steps")}>Steps to Room 4</Quiet>
        </Beside>
      </BlueCard>
      <BlueCard title="Isha Verma" lead="Case 3 papers, 6 pages">
        <Card>
          <Blocks kind="pages" of={6} done={2} />
          <T v="small">Sent 20 minutes ago</T>
        </Card>
        <Button icon="eye" onPress={() => wait(1200)} done="Read">Read the papers</Button>
        <Beside min={6}>
          <Quiet onPress={() => say("Sent back")}>Send back</Quiet>
          <Quiet onPress={() => say("Later")}>Later</Quiet>
        </Beside>
      </BlueCard>
      <BlueCard tone="off" icon="cross" kind="OPD" lead="Today, 11 am" big="Cancelled" facts={[{ icon: "leave", text: "You do not need to come today" }]} />
      <Card to="/clinic/cases">
        <T v="bold">3 of 8 cases done</T>
        <Blocks of={8} done={3} now={4} />
      </Card>
      <Row icon="leave" title="Next: Kabir Mehta" sub="OPD leave, Wednesday 6 January" to="/admin/opd/requests" />
      <Row lead={<T v="num" tone="word">11 am</T>} title="Session" sub="Not started" end={<Quiet onPress={() => say("Started")}>Start</Quiet>} />
      <Row lead={<Avatar name="Riya Shah" />} title="Riya Shah" sub="5 of 8 cases" more={<Badge tone="careful">Not opened for 9 days</Badge>} to="/admin/student/sample" />
      <Row lead={<Avatar name="Venkatasubramanian Raghunathan Chattopadhyay" />} title="Venkatasubramanian Raghunathan Chattopadhyay" sub="A very long name goes on the next line and is never cut" />
      <Row picked lead={<Avatar name="Kabir Mehta" />} title="Kabir Mehta" sub="Picked" onPress={() => undefined} />
      {undone ? null : (
        <SwipeRow yes={{ word: "Approve", run: () => later({ policy: "draft.part", local: true, word: "Approved", note: "Dev is told", show: () => setUndone(true), back: () => setUndone(false), then: () => setUndone(false) }) }} more={{ run: () => say("More") }}>
          <Row lead={<Avatar name="Dev Patel" />} title="Dev Patel" sub="Leave, Friday. Swipe right for yes" />
        </SwipeRow>
      )}
      <Card tone="serious">
        <T v="h2">Serious effects</T>
        <Lines items={["White words on brick, only for what can harm"]} />
      </Card>
      <Group title="Facts, lines and tables">
        <Facts items={[{ icon: "clock", text: "Leave by 10:15 am" }, { icon: "late", text: "Late by 10 minutes", undo: () => say("On time") }]} />
        <Card>
          <Lines icon="star" items={["First line of a list", "A second one that is long enough to go over two lines on a small phone"]} />
        </Card>
        <Card>
          <KeyValue items={[["Phone", "98000 00000"], ["Batch", "Cohort 2, evening"], ["First day", "Monday 4 January"]]} />
        </Card>
        <Card>
          <Table head={["Kind", "Number", "Hours"]} rows={[["OPD days", "24", "48"], ["Discussions", "10", "20"], ["Role plays", "4", "6"]]} foot={["Total", "38", "74"]} />
        </Card>
      </Group>
    </Stack>
  );
}

function Pressing() {
  const [on, setOn] = React.useState(true);
  const [seg, setSeg] = React.useState(0);
  return (
    <Stack gap={12}>
      <Button icon="send" onPress={() => wait(1600)} done="Sent" testID="kit-send">Send papers</Button>
      <Button icon="send" onPress={async () => { await wait(900); say("Could not send. Try again."); return false; }}>This one fails</Button>
      <Button soft icon="list">See details</Button>
      <Button off="Choose an answer">Check answer</Button>
      <Button busy>Sending</Button>
      <Button tone="problem" icon="trash" onPress={() => wait(800)} done="Deleted">Delete it</Button>
      <Beside min={8}>
        <Quiet onPress={() => say("Send back")}>Send back</Quiet>
        <Quiet onPress={() => say("Later")}>Later</Quiet>
      </Beside>
      <Quiet icon="trash" tone="problem">Remove</Quiet>
      <Link onPress={() => say("5 papers")}>5 papers</Link>
      <Segmented label="Words" items={["Simple words", "Clinical words"]} on={seg} onChange={setSeg} />
      <Row title="Psychology Lab" sub="8 experiments" end={<Toggle on={on} onChange={setOn} label="Psychology Lab" />} />
      <Beside tight>
        <Round solid icon="bell" label="Notices" dot />
        <Round solid icon="plus" label="Add" />
        <Round solid icon="more" label="More" />
      </Beside>
    </Stack>
  );
}

function Asking() {
  const [text, setText] = React.useState("");
  const [q, setQ] = React.useState("");
  const [pick, setPick] = React.useState<string | null>("2");
  const [a, setA] = React.useState<number | null>(1);
  const [ids, setIds] = React.useState<string[]>(["a"]);
  const [n, setN] = React.useState(4);
  const [mood, setMood] = React.useState(6);
  const [panel, setPanel] = React.useState(false);
  const [sure, setSure] = React.useState(false);
  const people = ["Riya Shah", "Kabir Mehta", "Isha Verma", "Dev Patel", "Sana Khan", "Meera Iyer", "Arjun Nair", "Tara Menon", "Nikhil Joshi"];
  return (
    <Stack gap={16}>
      <Search value={q} onChange={setQ} hint="Name or number" side={<FilterButton on={2} onPress={() => setPanel(true)} />} />
      <Showing onClear={() => say("All")}>Showing Cohort 2, evening</Showing>
      <Field label="Your own words" value={text} onChange={setText} lines={3} hint="Write here" />
      <Field label="Email" value="riya@" onChange={() => undefined} type="email" error="That does not look like an email address." />
      <Picker label="Batch" value={pick} onChange={setPick} options={[{ id: "1", title: "Cohort 1", sub: "Morning, 24 students" }, { id: "2", title: "Cohort 2", sub: "Evening, 31 students" }]} />
      <Choices items={["Night terrors", "Sleep apnoea", "Nocturnal panic"]} on={a} onChange={setA} />
      <T v="label">The same after the answer</T>
      <Choices items={["Night terrors", "Sleep apnoea", "Nocturnal panic"]} on={0} right={2} />
      <Ticks all="Pick all" items={people.slice(0, 3).map((t, i) => ({ id: "abc"[i]!, title: t, sub: `${i + 2} of 8 cases`, lead: <Avatar name={t} size={36} /> }))} on={ids} onChange={setIds} />
      <Chips items={people.map((t) => ({ id: t, title: t }))} onRemove={() => undefined} onAdd={() => undefined} />
      <Counter label="Seats" sub="For each session" value={n} min={1} max={12} onChange={setN} />
      <Slider label="How sure are you?" value={mood} min={0} max={10} onChange={setMood} ends={["Not at all", "Very"]} />
      <PhotoPicker label="Your photo" why="Your photo stands on your page, so Kavya knows who is who." onPick={() => undefined} />
      <Quiet onPress={() => setSure(true)}>Ask once more</Quiet>
      <Panel open={panel} onClose={() => setPanel(false)} title="What should be fixed?" foot={<Button onPress={() => setPanel(false)}>Show 7 students</Button>}>
        <Options items={[{ icon: "undo", title: "Page is blurry", onPress: () => setPanel(false) }, { icon: "undo", title: "Patient name is visible", onPress: () => setPanel(false) }, { icon: "undo", title: "Pages are missing", sub: "The student sends the whole PDF again", onPress: () => setPanel(false) }]} />
      </Panel>
      <Confirm open={sure} onClose={() => setSure(false)} title="Delete this lecture?" yes="Delete it" tone="problem" onYes={() => wait(900)}>
        Its task and 24 answers go too. This cannot be taken back.
      </Confirm>
    </Stack>
  );
}

function Days() {
  const today = todayIn();
  const [d, setD] = React.useState(today);
  const [t, setT] = React.useState<string | null>("17:00");
  const marks = { [addDays(today, 1)]: { word: "OPD", full: true }, [addDays(today, 3)]: { word: "A seat is free" }, [addDays(today, 5)]: { word: "Late papers", full: true, tone: "problem" as const } };
  return (
    <Stack gap={16}>
      <Week value={d} onChange={setD} marks={marks} />
      <Calendar value={d} onChange={setD} marks={marks} possible={(x) => new Date(`${x}T00:00:00Z`).getUTCDay() !== 0} />
      <DateField label="First day" value={d} onChange={setD} />
      <TimeField label="Starts at" value={t} onChange={setT} />
    </Stack>
  );
}

function BlocksPart() {
  const [dose, setDose] = React.useState(1);
  const [done, setDone] = React.useState(3);
  const [stamp, setStamp] = React.useState(0);
  return (
    <Stack gap={16}>
      <Card>
        <T v="bold">{`${done} of 8 cases done`}</T>
        <Blocks of={8} done={done} now={done + 1} />
        <Quiet onPress={() => setDone(done > 6 ? 3 : done + 1)}>Accept one</Quiet>
      </Card>
      <Card>
        <T v="bold">Case 4 waits for Kavya</T>
        <Blocks of={8} done={3} sent={4} />
      </Card>
      <Blocks kind="points" of={11} done={9} />
      <Beside tight gap={6}>
        <Block tone="full">1</Block>
        <Block tone="sent">2</Block>
        <Block tone="next">3</Block>
        <Block>4</Block>
      </Beside>
      <PathSteps
        now={1}
        steps={[
          { id: "a", icon: "bag", title: "Get ready", sub: "3 of 3 things packed" },
          { id: "b", icon: "map", title: "On the way", lead: "Leave by", big: "10:15" },
          { id: "c", icon: "clinic", title: "At OPD", sub: "Room 4, with Kabir" },
          { id: "d", icon: "send", title: "Send papers", sub: "One PDF for each case" },
          { id: "e", icon: "pen", title: "Reflection", sub: "Due by Wednesday night" },
        ]}
      />
      <StepLine words={["Ask", "Answers", "Check"]} on={1} />
      <DoseSteps items={[{ label: "Low", part: 0.25 }, { label: "Middle", part: 0.5 }, { label: "High", part: 1 }]} on={dose} onChange={setDose} />
      <View style={{ minHeight: 130, justifyContent: "center" }}>
        <Stamp key={stamp}>Accepted</Stamp>
      </View>
      <Quiet onPress={() => setStamp(stamp + 1)}>Stamp again</Quiet>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        <Badge tone="good">Accepted</Badge>
        <Badge tone="careful">Late</Badge>
        <Badge tone="problem">Sent back</Badge>
        <Badge tone="word">New</Badge>
        <Badge>Waiting</Badge>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {["Riya Shah", "Kabir Mehta", "Isha Verma", "Dev Patel", "Sana Khan", "Tara Menon"].map((p) => (
          <Avatar key={p} name={p} size={52} />
        ))}
      </View>
    </Stack>
  );
}

function Telling() {
  const [won, setWon] = React.useState(false);
  return (
    <Stack gap={14}>
      <Beside min={9}>
        <Quiet onPress={() => say("Saved")}>One short line</Quiet>
        <Quiet onPress={() => later({ policy: "draft.part", local: true, word: "Approved", note: "Riya is told" })} testID="kit-undo">Undo for 10 seconds</Quiet>
      </Beside>
      <Quiet onPress={() => setWon(true)} testID="kit-won">After a big step</Quiet>
      <Notice>3 emails did not arrive</Notice>
      <Notice tone="careful" onPress={() => open("/admin/emails")}>Aarav is late, reaching 11:40</Notice>
      <Notice tone="problem" onPress={() => undefined} word="Try again">Did not go through</Notice>
      <Notice tone="good">All have read it</Notice>
      <Waiting />
      <Empty title="Nobody waits" button="Write" icon="pen" onPress={() => say("Write")}>New doubts and concerns come here.</Empty>
      <ErrorBox what="the students" error={new ApiFailure("server_error", "x")} onRetry={() => undefined} />
      <T v="label">While it loads</T>
      <Skeleton n={2} />
      <Skeleton kind="card" />
      <Skeleton kind="text" />
      <Won open={won} onClose={() => setWon(false)} title="Sent, waiting for Kavya" facts={[{ icon: "eye", text: "Kavya checks it, then Case 4 counts" }, { icon: "pen", text: "Reflection due by Wednesday night" }]}>
        <Blocks tall of={8} done={3} sent={4} />
      </Won>
    </Stack>
  );
}

function Icons() {
  const { scale } = useLook();
  return (
    <Stack gap={18}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {(["hello", "think", "win", "rest"] as const).map((p, i) => (
          <Arrive key={p} i={i}>
            <Soch pose={p} width={150} />
          </Arrive>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {iconNames.map((n) => (
          <View key={n} style={{ width: 82 * Math.max(1, scale * 0.95), paddingVertical: 10, alignItems: "center", gap: 4 }}>
            <Icon name={n} size="large" />
            <T v="small" center>
              {n}
            </T>
          </View>
        ))}
      </View>
    </Stack>
  );
}
