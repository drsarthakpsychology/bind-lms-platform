import { router } from "expo-router";
import * as React from "react";

import { nameMatches } from "@/admin/remove";
import { messageOf } from "@/api/errors";
import { studentsApi, useCanWrite, useDeleteCount } from "../api/students";
import { Beside, Button, Card, changed, dayWords, Empty, Field, Group, KeyValue, Load, Notice, open, Quiet, Row, Screen, T, Tick } from "../kit";
import { firstOf, many } from "./logic";
import { act, LookOnly, ReasonPanel, studentAt, useParam } from "./parts";

/** S15. The one place that should feel heavy: what goes, a tick, the name typed, then it is gone. */
export default function RemovePage() {
  const student = useParam("student");
  const batch = useParam("batch");
  const kind = batch ? ("batch" as const) : ("student" as const);
  const id = batch ?? student ?? "";
  const q = useDeleteCount(kind, id);
  const may = useCanWrite();
  const [typed, setTyped] = React.useState("");
  const [also, setAlso] = React.useState(false);
  const [left, setLeft] = React.useState<number | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const [gone, setGone] = React.useState<string | null>(null);
  const [no, setNo] = React.useState(false);
  const d = q.data;
  const name = d?.word ?? "";
  const first = kind === "batch" ? name : firstOf(name);
  if (!id)
    return (
      <Screen title="Who is deleted?" back="/admin/more">
        <T tone="soft">Open the student or the batch first. Deleting for good stands in its three dots, behind End.</T>
        <Row icon="me" title="Find the student" to="/admin/students" />
        <Row icon="people" title="Find the batch" to="/admin/batches" />
      </Screen>
    );
  if (gone)
    return (
      <Screen title={`${gone} is deleted`} back="/admin/students">
        <Empty title="It is done." button="Back to students" onPress={() => router.replace("/admin/students" as never)}>
          Nothing of it is left in VIBHA.
        </Empty>
      </Screen>
    );
  const go = async () => {
    setFault(null);
    setLeft(kind === "batch" ? (d?.counts.find((c) => c.label === "students")?.n ?? 0) : 1);
    try {
      const r = await studentsApi.deleteForGood(kind, id, typed, also, setLeft);
      if (r.warning) {
        setFault(`${r.warning} Press again to finish.`);
        return false;
      }
      setGone(name);
      changed("student.delete");
      if (kind === "batch") changed("batch.end");
      return true;
    } catch (e) {
      setFault(messageOf(e));
      return false;
    } finally {
      setLeft(null);
    }
  };
  const keep = async () => {
    const ok = await act(() => (kind === "batch" ? studentsApi.endBatch(id) : studentsApi.end(id, "")), { done: `${first} ended. Everything is kept`, changes: kind === "batch" ? "batch.end" : "student.end" });
    if (ok) router.replace((kind === "batch" ? `/admin/batch/${id}` : studentAt(id)) as never);
  };
  const blocked = !d ? "Counting" : d.also.length && !also ? "Tick the box first" : !nameMatches(typed, name) ? "Type the name first" : false;
  return (
    <>
      <Screen title={d ? `Delete ${name.replace(/ (?=\d)/g, "\u00a0")} for good?` : "Delete for good"} back={kind === "batch" ? `/admin/batch/${id}` : studentAt(id)} testID="remove">
        <LookOnly />
        {left !== null ? <Notice tone="careful">{`Deleting. ${kind === "batch" ? `${many(left, "person", "people")} left. ` : ""}You can close this, it goes on when you come back.`}</Notice> : null}
        {fault ? <Notice tone="problem">{fault}</Notice> : null}
        {q.isError && !d ? (
          <Card gap={10}>
            <T v="bold">Could not count.</T>
            <T tone="soft">Nothing can be deleted until this works.</T>
            <Quiet icon="refresh" onPress={() => void q.refetch()}>
              Try again
            </Quiet>
          </Card>
        ) : (
          <Load q={q} skeleton="card" what="the numbers">
            {(x) => (
              <>
                {x.asked ? (
                  <Card gap={6} tone="careful">
                    <T v="bold">{`${first} asked for this on ${dayWords(x.asked.day)}`}</T>
                    <T>{x.asked.reason || "No reason given."}</T>
                  </Card>
                ) : null}
                <Group title="This goes">
                  <Card>
                    {x.counts.length ? <KeyValue items={x.counts.map((c) => [c.label.replace(/^./, (l) => l.toUpperCase()), String(c.n)])} /> : <T>Nothing is saved yet, only the account.</T>}
                  </Card>
                </Group>
                <T>
                  {kind === "batch"
                    ? "Every student who is only in this batch goes with it. Certificate pages stop working. This cannot be undone."
                    : `${x.certificates ? "The certificate page stops working. " : ""}The name disappears everywhere, and the partner sees an empty seat. This cannot be undone.`}
                </T>
                {x.also.length ? (
                  <Group title="They stay, but lose what they did in this batch">
                    <Card>
                      <KeyValue items={x.also.map((a) => [a.name, a.words])} />
                    </Card>
                    <Tick on={also} onPress={() => setAlso(!also)} title="Erase what they did in this batch too" testID="remove-also" />
                  </Group>
                ) : null}
                {may ? (
                  <>
                    {x.asked ? (
                      <Quiet icon="cross" onPress={() => setNo(true)} testID="remove-no">
                        Say no and keep the account
                      </Quiet>
                    ) : x.ended ? (
                      <Notice tone="good">{`${first} has ended and everything is kept. You can leave it like this.`}</Notice>
                    ) : (
                      <Button icon="lock" onPress={keep} testID="remove-keep">
                        End and keep the records instead
                      </Button>
                    )}
                    <Group title="Or delete everything">
                      <Field label={`Type ${name}`} value={typed} onChange={setTyped} help="So this never happens by mistake." testID="remove-name" />
                      <Beside min={12}>
                        <Button tone="problem" icon="trash" needsNet off={blocked} busy={left !== null} onPress={go} testID="remove-yes">
                          Delete everything
                        </Button>
                      </Beside>
                    </Group>
                  </>
                ) : null}
              </>
            )}
          </Load>
        )}
      </Screen>
      <ReasonPanel open={no} onClose={() => setNo(false)} title={`Keep ${first}’s account?`} label="Your words" help={`${first} reads this.`} yes="Say no" onYes={async (w) => {
        const ok = await act(() => studentsApi.keepAccount(d!.asked!.id, w), { done: `${first} is told`, changes: "account.keep" });
        if (ok) open("/admin/home");
        return ok;
      }} />
    </>
  );
}
