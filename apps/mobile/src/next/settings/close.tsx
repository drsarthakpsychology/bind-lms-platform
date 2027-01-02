import * as React from "react";
import { View } from "react-native";

import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { ClosedPage } from "@/next/gates/closed";
import { closedKey, setClosed, useClosedAdmin, type ClosedAdmin } from "@/next/api/settings";
import { Above, BlueCard, Button, Card, Facts, Field, Load, Notice, Panel, Quiet, Row, Screen, T, TimeField, changed, dayWords, timeWords, todayIn, Under } from "@/next/kit";
import { dayOf, FullAdmin, NeedsNet, timeOf } from "./parts";

/** Close the app for repairs, with his words. Admins always enter: only a student ever meets the closed page. */
export function CloseApp() {
  return (
    <FullAdmin title="Close the app">
      <Page />
    </FullAdmin>
  );
}

const FIRST = "We are repairing the app. Your work is safe.";
/** The time he says goes to the end of his message by itself, unless he wrote one. */
const iso = (time: string) => new Date(Date.parse(`${todayIn()}T${time}:00Z`) - 330 * 60_000).toISOString();

function Page() {
  const q = useClosedAdmin();
  const shut = q.data?.closed ?? null;
  const news = !q.data ? undefined : shut ? `The app is closed since ${timeOf(shut.since)}` : "The app is open";
  return (
    <Screen title="Close the app" under={news} back="/admin/more" testID="page-close" onRefresh={q.refetch}>
      <Load q={q} what="this page" skeleton="blue">
        {(d) => (shut ? <Shut d={d} /> : <Open d={d} />)}
      </Load>
    </Screen>
  );
}
const keep = (d: ClosedAdmin) => {
  queryClient.setQueryData(closedKey, d);
  changed("app.close");
};

function Shut({ d }: { d: ClosedAdmin }) {
  const [see, setSee] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const shut = d.closed!;
  const [now] = React.useState(() => Date.now());
  const late = shut.backAt ? Date.parse(shut.backAt) < now : false;
  return (
    <View style={{ gap: 12 }}>
      <NeedsNet />
      {late ? <Notice tone="careful">{`You wrote back at ${timeOf(shut.backAt!)}. Open the app again?`}</Notice> : null}
      <BlueCard tone="off" icon="lock" kind="Closed for students" lead={dayOf(shut.since) === todayIn() ? undefined : dayWords(dayOf(shut.since))} facts={[{ icon: "message", text: shut.message }, shut.backAt ? { icon: "clock", text: `Back at ${timeOf(shut.backAt)}` } : null, { icon: "paper", text: "Papers wait on their phones and go later" }]} />
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      <Button
        icon="door"
        needsNet
        done="It is open"
        testID="close-open-again"
        onPress={async () => {
          try {
            keep(await setClosed({ closed: false }));
            return true;
          } catch (e) {
            setFault(messageOf(e));
            return false;
          }
        }}
      >
        Open again
      </Button>
      <Quiet icon="eye" onPress={() => setSee(true)}>
        See what students see
      </Quiet>
      <T tone="soft">{shut.backAt ? "The app never opens by itself. At the time you wrote, you get a notice." : "The app never opens by itself. Press Open again when you are ready."}</T>
      {see ? <Look message={shut.message} backAt={shut.backAt} onClose={() => setSee(false)} /> : null}
    </View>
  );
}

function Open({ d }: { d: ClosedAdmin }) {
  const [message, setMessage] = React.useState(d.message || FIRST);
  const [back, setBack] = React.useState<string | null>(null);
  const [ask, setAsk] = React.useState(false);
  const [see, setSee] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const words = message.trim();
  return (
    <View style={{ gap: 16 }}>
      <NeedsNet />
      <T tone="soft">Close it only for repairs. Students read your message, you can still enter.</T>
      <Field label="Your message to students" lines={3} max={200} value={message} onChange={setMessage} keep="close-message" error={fault && words.length < 5 ? fault : null} testID="close-message" />
      <TimeField label="Back at, if you know it" value={back} onChange={setBack} empty="No time" testID="close-back" />
      <Quiet icon="eye" onPress={() => setSee(true)} testID="close-see">
        See what students see
      </Quiet>
      <Under title="While it is closed" sub="Papers wait, reminders and emails pause" testID="close-what">
        <Card pad={false} gap={0}>
          <Row flat icon="clinic" title="Students see their next OPD" sub="Day, time and room" />
          <Row flat icon="paper" title="Papers and reflections wait" sub="They go by themselves when it opens" />
          <Row flat icon="bell" title="Reminders and emails pause" sub="Scanning stops too" />
          <Row flat icon="key" title="Admins can enter" sub="Always, also after a new sign in" />
        </Card>
      </Under>
      <Button
        icon="lock"
        tone="problem"
        needsNet
        testID="close-ask"
        onPress={() => {
          const short = words.length < 5;
          setFault(short ? "Write one line, so students know why." : null);
          if (!short) setAsk(true);
        }}
      >
        Close for students
      </Button>
      <Panel
        open={ask}
        onClose={() => setAsk(false)}
        title={`Close the app for ${d.students} students?`}
        testID="close-panel"
        foot={
          <>
            <Button
              tone="problem"
              icon="lock"
              needsNet
              done="Closed"
              testID="close-yes"
              onPress={async () => {
                try {
                  const r = await setClosed({ closed: true, message: words, backAt: back ? iso(back) : null, ...(d.running.length ? { anyway: true } : {}) });
                  setAsk(false);
                  setTimeout(() => keep(r), 280);
                  return true;
                } catch (e) {
                  setFault(messageOf(e));
                  // Something started just now: it stands in the list on the next look.
                  void queryClient.invalidateQueries({ queryKey: closedKey });
                  return false;
                }
              }}
            >
              Close it now
            </Button>
            <Quiet onPress={() => setAsk(false)}>Not now</Quiet>
          </>
        }
      >
        {d.running.map((r) => (
          <Notice key={r} tone="careful">{`${r}. Close anyway?`}</Notice>
        ))}
        <Card>
          <Facts items={[{ icon: "people", text: d.online === 0 ? "Nobody is using it now" : `${d.online} are using it now` }, back ? { icon: "clock", text: `They read: back at ${timeWords(back)}` } : { icon: "clock", text: "You gave no time" }, { icon: "key", text: "You can still enter" }]} />
        </Card>
        {fault ? <Notice tone="problem">{fault}</Notice> : null}
      </Panel>
      {see ? <Look message={words || FIRST} backAt={back ? iso(back) : null} onClose={() => setSee(false)} /> : null}
    </View>
  );
}

/** The student's page itself, over his own, with a way back. */
function Look({ message, backAt, onClose }: { message: string; backAt: string | null; onClose: () => void }) {
  return (
    <Above>
      <ClosedPage closed={{ message, backAt, since: new Date().toISOString() }} sample onLeave={onClose} />
    </Above>
  );
}
