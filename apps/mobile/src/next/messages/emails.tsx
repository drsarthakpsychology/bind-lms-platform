import * as React from "react";

import { messageOf } from "@/api/errors";
import { mailCalls, stuckCount, useStuck, type Stuck } from "@/next/api/messages";
import { Beside, Button, Card, changed, Confirm, Empty, Field, Group, later, Load, Notice, open, Panel, Quiet, Row, say, Screen, T } from "@/next/kit";
import { count, Small, studentPage, useCanSend, ViewOnly } from "./parts";
import { ago, first } from "./talks";
import { breaks } from "./when";

type Wrong = { userId: string; name: string; email: string; why: string };
type Failed = Stuck["failed"][number];

/** Get stuck emails out, and repair addresses. */
export function EmailsPage() {
  const q = useStuck();
  const write = useCanSend();
  const [off, setOff] = React.useState<string[]>([]);
  const [fix, setFix] = React.useState<Wrong | null>(null);
  const [sure, setSure] = React.useState(false);
  const [all, setAll] = React.useState(false);
  const d = q.data;
  const wrong: Wrong[] = d ? d.bounced.map((b) => ({ ...b, why: b.why === "spam" ? "They marked us as spam" : "This address does not exist" })) : [];
  const bad = new Set(wrong.map((w) => w.email));
  const failed = d ? d.failed.filter((f) => !off.includes(f.id) && !bad.has(f.to)) : [];
  const n = d ? stuckCount({ ...d, failed: d.failed.filter((f) => !off.includes(f.id)) }) : 0;
  const news = !d ? undefined : n ? (n === 1 ? "1 email did not arrive" : `${n} emails did not arrive`) : d.waiting ? `${count(d.waiting, "email")} ${d.waiting === 1 ? "waits" : "wait"}` : "Every email arrived";

  const again = async (ids: string[] | null) => {
    try {
      const r = await mailCalls.again(ids);
      say(r.failed ? `${r.sent} sent, ${r.failed} did not go again.` : r.sent === 1 ? "Sent again." : `${r.sent} sent again.`);
      changed("email.fix");
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  const waiting = async () => {
    try {
      const r = await mailCalls.sendWaiting();
      say(r.left ? `${r.sent} sent. ${r.left} go tomorrow morning.` : `${r.sent} sent.`);
      changed("email.fix");
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  const takeOff = (f: Failed) => later({ policy: "email.takeOff", word: "Taken off the list", note: f.subject, show: () => setOff((o) => [...o, f.id]), back: () => setOff((o) => o.filter((x) => x !== f.id)), run: () => mailCalls.takeOff([f.id]), changes: "email.fix" });

  const used = !!d && d.left <= 0;
  const can = failed.filter((f) => f.canResend);
  const dock = !write || !d ? undefined : can.length ? (
    <Button icon="send" needsNet off={used ? "Today’s emails are used" : false} onPress={() => (can.length > 10 ? setSure(true) : again(can.map((f) => f.id)))} testID="again-all">
      {can.length === 1 ? "Send it again" : `Send all ${can.length} again`}
    </Button>
  ) : d.waiting ? (
    <Button icon="send" needsNet off={used ? "The rest goes tomorrow morning" : false} onPress={waiting} testID="send-waiting">
      {`Send ${d.waiting <= d.left ? "the" : `${d.left} of`} ${count(d.waiting, "waiting email")}`}
    </Button>
  ) : undefined;
  const shown = all ? failed : failed.slice(0, 20);
  return (
    <Screen title="Emails" under={news} back="/admin/messages" onRefresh={q.refetch} dock={dock} testID="emails">
      <Load q={q} skeleton="rows" what="the emails" isEmpty={() => !n && !d?.waiting} empty={<Empty title="Nothing is stuck" pose="win">Emails that do not arrive come here, with the reason.</Empty>}>
        {(m) => (
          <>
            {used ? <Notice tone="careful">{`Today’s ${m.limit} emails are used. The rest go tomorrow morning.`}</Notice> : null}
            {wrong.length ? (
              <Group title="Wrong address">
                {wrong.map((b) => (
                  <Card key={b.userId} testID={`wrong-${b.userId}`}>
                    <T v="bold">{b.name}</T>
                    <T>{breaks(b.email)}</T>
                    <Small icon="warn" tone="problem">{b.why}</Small>
                    <Beside min={8}>
                      {write ? (
                        <Quiet icon="pen" onPress={() => setFix(b)} testID={`fix-${b.userId}`}>
                          Correct it
                        </Quiet>
                      ) : null}
                      <Quiet icon="people" onPress={() => open(studentPage(b.userId))}>
                        Their page
                      </Quiet>
                    </Beside>
                  </Card>
                ))}
              </Group>
            ) : null}
            {failed.length ? (
              <Group title="Did not go">
                {shown.map((f) => (
                  <Card key={f.id} testID={`failed-${f.id}`}>
                    <T v="bold">{f.name ?? f.to}</T>
                    <T>{f.subject}</T>
                    <Small icon="warn" tone="problem">{`${f.why.replace(/\.$/, "")}, ${ago(f.at)}`}</Small>
                    {write ? (
                      <Beside min={8}>
                        {f.canResend && can.length > 1 ? (
                          <Quiet icon="send" needsNet onPress={() => void again([f.id])}>
                            Send again
                          </Quiet>
                        ) : null}
                        <Quiet onPress={() => takeOff(f)} testID={`off-${f.id}`}>
                          Take off the list
                        </Quiet>
                      </Beside>
                    ) : null}
                  </Card>
                ))}
                {shown.length < failed.length ? <Quiet icon="down" onPress={() => setAll(true)}>{`Show ${failed.length - shown.length} more`}</Quiet> : null}
              </Group>
            ) : null}
            {m.waiting ? (
              <Group title="Wait for tomorrow morning">
                <Card pad={false} gap={0}>
                  {(m.kinds.length ? m.kinds : [{ label: "Emails", count: m.waiting }]).map((k) => (
                    <Row key={k.label} flat icon="clock" title={k.label} sub={count(k.count, "email")} />
                  ))}
                </Card>
                <T v="small">{`${m.left} of ${m.limit} emails are left today.`}</T>
                {write && can.length && !used ? (
                  <Quiet icon="send" needsNet onPress={() => void waiting()}>
                    Send them now
                  </Quiet>
                ) : null}
              </Group>
            ) : null}
            {write ? null : <ViewOnly />}
          </>
        )}
      </Load>
      <Confirm open={sure} onClose={() => setSure(false)} title={`Send ${can.length} emails again?`} yes="Send again" onYes={() => again(null)}>
        {used ? "Today’s emails are used." : `${d?.left ?? 0} emails are left today. What does not fit goes tomorrow.`}
      </Confirm>
      <FixPanel key={fix?.userId ?? ""} b={fix} onClose={() => setFix(null)} />
    </Screen>
  );
}

/** Common slips of a finger, so he does not have to type the whole address. */
const SLIPS: [RegExp, string][] = [
  [/@(gmial|gamil|gmal|gmai|gnail|gmaill)\./i, "@gmail."],
  [/@(yaho|yahooo|yhaoo)\./i, "@yahoo."],
  [/@(hotmial|hotmal)\./i, "@hotmail."],
  [/\.(con|cmo|vom|comm)$/i, ".com"],
];
export const repaired = (email: string): string => SLIPS.reduce((e, [from, to]) => e.replace(from, to), email.trim());

function FixPanel({ b, onClose }: { b: Wrong | null; onClose: () => void }) {
  const guess = b ? repaired(b.email) : "";
  const [email, setEmail] = React.useState(guess);
  const [fault, setFault] = React.useState<string | null>(null);
  const good = /^\S+@\S+\.\S+$/.test(email.trim());
  return (
    <Panel
      open={!!b}
      onClose={onClose}
      title={b ? `New email of ${first(b.name)}` : ""}
      testID="fix-panel"
      foot={
        <Button
          icon="check"
          needsNet
          off={!good ? "Write the whole address" : b && email.trim().toLowerCase() === b.email.toLowerCase() ? "This is the old address" : false}
          onPress={async () => {
            if (!b) return;
            setFault(null);
            try {
              await mailCalls.correct(b.userId, email.trim());
            } catch (e) {
              setFault(messageOf(e));
              return false;
            }
            changed("email.fix");
            say(`Saved. ${first(b.name)} gets a new login link.`);
            onClose();
          }}
          testID="fix-save"
        >
          Save
        </Button>
      }
    >
      {b && guess !== b.email ? <Notice>{`Maybe a slip of the finger? It was ${b.email}`}</Notice> : null}
      <Field label="Email" type="email" value={email} onChange={setEmail} error={fault} testID="fix-email" />
      <T v="small">It is also their login. A new login link goes there, the old one stops. This cannot be undone, only corrected again.</T>
    </Panel>
  );
}
