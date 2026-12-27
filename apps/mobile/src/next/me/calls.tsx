import * as React from "react";
import { View } from "react-native";

import type { CallTopic, MyCalls } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { callCalls, callFormId, callKeys, useMyCalls } from "@/calls/api";
import { clockWords, pastLine, STATUS_WORD, timeOf, TOPIC_KEYS, TOPICS } from "@/calls/words";
import { dateLabel, indiaDayOf, todayIST } from "@/clinic/logic";
import { BlueCard, Button, Calendar, Card, changed, dayWords, Empty, Field, forgetField, Group, KeyValue, later, Load, open, Quiet, Row, say, Screen, Stack, StepLine, T } from "@/next/kit";
import { Words } from "./parts";
import { useStepBack } from "./use-back";
import { REPLIES, whenDue } from "./words";

/** Calls with Kavya: the one you booked, or the way to book one. */
export function CallsPage() {
  const q = useMyCalls();
  const next = q.data?.next ?? null;
  const cancel = () => {
    if (!next) return;
    const old = q.data!;
    const set = (d: MyCalls) => queryClient.setQueryData(callKeys.mine, d);
    later({ word: "Call cancelled", note: "Kavya is told", show: () => set({ ...old, next: null }), back: () => set(old), run: () => callCalls.cancel(next.id), changes: "call.book" });
  };
  if (q.data?.ready && !next && q.data.open && q.data.days.length) return <Book d={q.data} />;
  return (
    <Screen title={next ? `Your call ${whenDue(indiaDayOf(next.startsAt))}` : "A call with Kavya"} back="/help" onRefresh={() => q.refetch()} testID="calls">
      <Load q={q} skeleton="blue" what="your calls">
        {(d) => (
          <>
            {next ? (
              <BlueCard icon="phone" kind={dayWords(indiaDayOf(next.startsAt))} lead={`${next.minutes} minutes, Kavya calls you`} big={timeOf(next.startsAt).replace(/ [ap]m$/, "")} facts={[{ icon: "phone", text: `On ${next.phone}` }, { icon: "message", text: TOPICS[next.topic] }]} testID="call-next">
                <Quiet icon="cross" onPress={cancel} testID="call-cancel">
                  Cancel the call
                </Quiet>
              </BlueCard>
            ) : (
              <Empty title={d.ready && d.open ? "No free time right now" : "No calls at the moment"} button="Write to Kavya" icon="pen" onPress={() => open("/help/message")}>
                {d.ready && d.open ? "Look again tomorrow, or write to him now." : REPLIES}
              </Empty>
            )}
            {d.past.length ? <Past d={d} /> : null}
          </>
        )}
      </Load>
    </Screen>
  );
}
function Past({ d }: { d: MyCalls }) {
  const [all, setAll] = React.useState(false);
  return (
    <Group title="Before">
      {(all ? d.past : d.past.slice(0, 5)).map((c) => (
        <Row key={c.id} icon="phone" title={dayWords(indiaDayOf(c.startsAt))} sub={pastLine(c) || STATUS_WORD[c.status]} />
      ))}
      {d.past.length > 5 && !all ? <Quiet icon="down" onPress={() => setAll(true)}>{`Show all ${d.past.length}`}</Quiet> : null}
    </Group>
  );
}

const STEPS = ["When", "About", "Book"];
/** Three small steps: a day and a time, what it is about, and the look before it goes. */
function Book({ d }: { d: MyCalls }) {
  const [step, setStep] = React.useState(0);
  const [day, setDay] = React.useState(d.days[0]!.date);
  const [at, setAt] = React.useState<string | null>(null);
  const [topic, setTopic] = React.useState<CallTopic | null>(null);
  const [text, setText] = React.useState("");
  const [phone, setPhone] = React.useState(d.phone ?? "");
  const [fault, setFault] = React.useState<{ topic?: string; text?: string; phone?: string; all?: string }>({});
  const [id] = React.useState(callFormId);
  const [wide, setWide] = React.useState(false);
  useStepBack(step > 0, () => setStep(step - 1));
  const times = d.days.find((x) => x.date === day)?.times ?? [];
  const send = async () => {
    try {
      const c = await callCalls.book({ startsAt: at!, topic: topic!, reason: text.trim(), phone: phone.trim(), clientId: id });
      forgetField("call.reason");
      setTimeout(() => {
        queryClient.setQueryData<MyCalls>(callKeys.mine, (x) => (x ? { ...x, next: c, days: [] } : x));
        changed("call.book");
        say("Booked. Kavya calls you.");
      }, 700);
      return true;
    } catch (e) {
      changed("call.book");
      setFault({ all: messageOf(e) });
      setStep(0);
      setAt(null);
      return false;
    }
  };
  const on = () => {
    const f: typeof fault = {};
    if (!topic) f.topic = "Choose one.";
    if (text.trim().length < 10) f.text = "Write a little more, so he can prepare.";
    if (phone.replace(/\D/g, "").length < 10) f.phone = "Write the whole number.";
    setFault(f);
    if (!Object.keys(f).length) setStep(2);
  };
  const days = wide ? d.days : d.days.slice(0, 6);
  return (
    <Screen
      title="A call with Kavya"
      back="/help"
      testID="call-book"
      dock={
        step === 0 ? (
          <Button key="a" off={at ? false : "Choose a time"} onPress={() => setStep(1)} testID="call-next-step">
            Next
          </Button>
        ) : step === 1 ? (
          <Button key="b" onPress={on} testID="call-next-step">
            Next
          </Button>
        ) : (
          <Button key="c" icon="phone" done="Booked" needsNet onPress={send} testID="call-send">
            Book the call
          </Button>
        )
      }
    >
      <StepLine words={STEPS} on={step} onPress={setStep} />
      {fault.all ? (
        <Card tone="problem">
          <T>{fault.all}</T>
        </Card>
      ) : null}
      {step === 0 ? (
        <Stack gap={16}>
          <Group title="Day">
            {wide ? (
              <Calendar
                value={day}
                onChange={(x: string) => {
                  setDay(x);
                  setAt(null);
                }}
                possible={(x) => d.days.some((y) => y.date === x)}
              />
            ) : (
              <Words
                label="Day"
                items={days.map((x) => ({ id: x.date, title: x.date === todayIST() ? "Today" : dateLabel(x.date) }))}
                on={day}
                onChange={(x) => {
                  setDay(x);
                  setAt(null);
                }}
                testID="call-day"
              />
            )}
            {!wide && d.days.length > 6 ? <Quiet icon="calendar" onPress={() => setWide(true)}>More days</Quiet> : null}
          </Group>
          <Group title="Time">
            <Words label="Time" items={times.map((t) => ({ id: t.startsAt, title: clockWords(t.time) }))} on={at} onChange={setAt} testID="call-time" />
            <T v="small">{`${d.minutes} minutes. Kavya calls you.`}</T>
          </Group>
        </Stack>
      ) : null}
      {step === 1 ? (
        <Stack gap={16}>
          <View style={{ gap: 8 }}>
            <T v="bold">What is it about?</T>
            <Words label="What is it about" items={TOPIC_KEYS.map((k) => ({ id: k, title: TOPICS[k] }))} on={topic} onChange={(t) => (setTopic(t), setFault((f) => ({ ...f, topic: undefined })))} testID="call-topic" />
            {fault.topic ? <T v="small" tone="problem">{fault.topic}</T> : null}
          </View>
          <Field label="What do you want to talk about?" value={text} onChange={(t) => (setText(t), setFault((f) => ({ ...f, text: undefined })))} error={fault.text} lines={4} max={600} keep="call.reason" testID="call-reason" />
          <Field label="Which number should he call?" type="phone" value={phone} onChange={(t) => (setPhone(t), setFault((f) => ({ ...f, phone: undefined })))} error={fault.phone} testID="call-phone" />
        </Stack>
      ) : null}
      {step === 2 && at && topic ? (
        <Card>
          <KeyValue items={[["When", `${dayWords(day)}, ${timeOf(at)}`], ["About", TOPICS[topic]], ["Your words", text.trim()], ["Number", phone.trim()]]} />
        </Card>
      ) : null}
      {step === 0 && d.past.length ? <Past d={d} /> : null}
    </Screen>
  );
}
