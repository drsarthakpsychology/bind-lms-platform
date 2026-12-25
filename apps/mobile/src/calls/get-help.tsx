import { Stack, useLocalSearchParams } from "expo-router";
import { MessageSquareWarning, PhoneCall } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { pushOnce } from "@/api/prefetch";
import { useQueryClient } from "@/api/queries";
import { todayIST } from "@/clinic/logic";
import { Button, Chips, Row, Screen, Stone, T, toast } from "@/ds";
import { SentQ } from "@/forms/kit";
import { KitForm, type Hows } from "@/forms/kit-form";
import { Group, Load } from "@/screens/me/parts";
import { space, useTheme } from "@/theme";
import { callCalls, callFormId, callKeys, useMyCalls } from "./api";
import { CALL_FIELDS, clockWords, dayWords, HELP_WORDS, pastLine, PROBLEM_FIELDS, problemTitle, reasonProblem, TOPICS, whenWords } from "./words";

/**
 * Get help, as on the website: book a call with the admin, or write a
 * problem. A problem goes to Doubts as a private one; the answer comes there.
 */
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** A free time: the day first, then the times of that day. */
function PickTime({ days, value, onChange, label, error }: { days: readonly W.CallDay[]; value: string; onChange: (v: string) => void; label: string; error?: string }) {
  const today = todayIST();
  const [seen, setSeen] = React.useState<string | null>(null);
  const day = days.find((d) => d.date === seen) ?? days.find((d) => d.times.some((t) => t.startsAt === value)) ?? days[0];
  if (!day) return null;
  return (
    <View style={{ gap: space[4] }} testID="call-when">
      <T v="h3">{label}</T>
      <Chips label="Day" scroll options={days.map((d) => ({ id: d.date, name: dayWords(d.date, today) }))} value={day.date} onChange={setSeen} testID="call-day" />
      <View accessibilityRole="radiogroup" accessibilityLabel={`Free times, ${dayWords(day.date, today)}`} style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {day.times.map((t) => (
          <Button key={t.startsAt} small full={false} kind={t.startsAt === value ? "ink" : "quiet"} label={clockWords(t.time)} onPress={() => onChange(t.startsAt)} testID={`call-time-${t.time}`} />
        ))}
      </View>
      {error ? (
        <T v="small" tone="alert" accessibilityRole="alert">
          {error}
        </T>
      ) : null}
    </View>
  );
}

function BookForm({ d, onClose, onDone }: { d: W.MyCalls; onClose: () => void; onDone: (c: W.MyCall) => void }) {
  const qc = useQueryClient();
  const [clientId] = React.useState(callFormId);
  const today = todayIST();
  const free = new Set(d.days.flatMap((x) => x.times.map((t) => t.startsAt)));
  const how: Hows = {
    startsAt: {
      keep: false,
      missing: "Pick a time.",
      say: (v) => whenWords(String(v), today),
      check: (v) => (free.has(String(v)) ? null : HELP_WORDS.taken),
      draw: (q) => <PickTime label={q.label} error={q.error} days={d.days} value={q.value} onChange={q.onChange} />,
    },
    topic: { names: TOPICS },
    reason: { max: 600, check: reasonProblem },
    phone: { check: (v) => (String(v).replace(/\D/g, "").length < 8 ? "Enter a valid phone number." : null) },
  };
  return (
    <KitForm
      fields={CALL_FIELDS}
      how={how}
      initial={d.phone ? { phone: d.phone } : undefined}
      draftKey="call"
      sendLabel="Book the call"
      sendingLabel="Booking"
      onClose={onClose}
      onSend={async (a) => {
        try {
          const c = await callCalls.book({ startsAt: str(a.startsAt), topic: a.topic as W.CallTopic, reason: str(a.reason), phone: str(a.phone), clientId });
          onDone(c);
          return { ok: true };
        } catch (e) {
          return { ok: false, error: messageOf(e) };
        } finally {
          // Someone was faster, or it is booked: the free times are read again.
          void qc.invalidateQueries({ queryKey: callKeys.mine });
        }
      }}
      testID="call-form"
    />
  );
}

function Next({ c }: { c: W.MyCall }) {
  const qc = useQueryClient();
  const [sure, setSure] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const cancel = async () => {
    setBusy(true);
    try {
      toast.show((await callCalls.cancel(c.id)).message);
    } catch (e) {
      toast.show(messageOf(e));
    }
    setBusy(false);
    void qc.invalidateQueries({ queryKey: callKeys.mine });
  };
  return (
    <Stone testID="my-call">
      <View style={{ gap: space[2] }}>
        <T v="small" tone="muted">
          Your call
        </T>
        <T v="h2" num>
          {whenWords(c.startsAt, todayIST())}
        </T>
        <T v="small">{`We call you on ${c.phone}, about ${c.minutes} minutes. ${TOPICS[c.topic]}: ${c.reason}`}</T>
        {c.canCancel ? (
          sure ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              <Button small full={false} kind="quiet" label="Yes, cancel it" busy={busy} needsServer onPress={() => void cancel()} testID="my-call-cancel-yes" />
              <Button small full={false} kind="text" label="Keep it" onPress={() => setSure(false)} />
            </View>
          ) : (
            <Button small full={false} kind="text" label="Cancel this call" onPress={() => setSure(true)} testID="my-call-cancel" />
          )
        ) : null}
      </View>
    </Stone>
  );
}

export function GetHelpScreen() {
  const c = useTheme();
  const q = useMyCalls();
  const { open } = useLocalSearchParams<{ open?: string }>();
  const [picked, setPicked] = React.useState<"call" | "problem" | null | undefined>(undefined);
  const [done, setDone] = React.useState<{ title: string; line: string } | null>(null);
  const icon = { size: 20, color: c.ink };
  const form = picked === undefined ? (open === "call" || open === "problem" ? open : null) : picked;
  const finish = (d: { title: string; line: string }) => {
    setPicked(null);
    setDone(d);
  };
  return (
    <Screen testID="get-help" title={form === "call" ? HELP_WORDS.book : form === "problem" ? HELP_WORDS.problem : HELP_WORDS.title} gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Stack.Screen options={{ title: "" }} />
      {done ? (
        <SentQ title={done.title} line={done.line} label="Back to Get help" onPress={() => setDone(null)} testID="help-done" />
      ) : form === "problem" ? (
        <KitForm
          fields={PROBLEM_FIELDS}
          how={{ topic: { names: TOPICS }, body: { max: 2000, check: reasonProblem } }}
          draftKey="problem"
          sendLabel="Send"
          beforeSend={() => (
            <T v="small" tone="muted">
              {HELP_WORDS.private}
            </T>
          )}
          onClose={() => setPicked(null)}
          onSend={async (a) => {
            try {
              await callCalls.problem(problemTitle(a.topic as W.CallTopic), str(a.body));
            } catch (e) {
              return { ok: false, error: `Not sent. ${messageOf(e)}` };
            }
            finish({ title: "Sent", line: "You get a notice when we answer." });
            return { ok: true };
          }}
          testID="problem-form"
        />
      ) : (
        <Load q={q} what="calls">
          {(d) => {
            const can = d.ready && d.open && !d.next && d.days.length > 0;
            if (form === "call" && can) return <BookForm d={d} onClose={() => setPicked(null)} onDone={(x) => finish({ title: "Booked", line: `${whenWords(x.startsAt, todayIST())}. We call you on ${x.phone}.` })} />;
            const why = !d.ready || !d.open ? HELP_WORDS.closed : d.next ? HELP_WORDS.one : !can ? HELP_WORDS.noDays : `About ${d.minutes} minutes. ${HELP_WORDS.bookMeta}.`;
            return (
              <View style={{ gap: space[5] }}>
                {d.next ? <Next c={d.next} /> : null}
                <Group title="What do you need?">
                  <Row testID="help-call" title={HELP_WORDS.book} meta={why} icon={<PhoneCall {...icon} />} onPress={can ? () => setPicked("call") : undefined} />
                  <Row testID="help-problem" title={HELP_WORDS.problem} meta={HELP_WORDS.problemMeta} icon={<MessageSquareWarning {...icon} />} onPress={() => setPicked("problem")} />
                </Group>
                <Button kind="text" full={false} label="Problems you sent, and our answers" onPress={() => pushOnce("/doubts")} testID="help-answers" />
                {d.past.length ? (
                  <Group title="Earlier calls">
                    {d.past.map((x) => (
                      <Row key={x.id} title={whenWords(x.startsAt, todayIST())} meta={`${TOPICS[x.topic]}. ${pastLine(x)}`} />
                    ))}
                  </Group>
                ) : null}
              </View>
            );
          }}
        </Load>
      )}
    </Screen>
  );
}
