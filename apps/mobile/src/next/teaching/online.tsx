import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { ClinicOnlineAssignBody } from "@/api/contract";
import { weekdayOf } from "@/clinic/logic";
import { WEEKDAYS } from "@/clinic/contract";
import { skippedWhy } from "@/clinic/online";
import { sessionCalls, useOnlinePage } from "@/next/api/teaching";
import { addDays, Avatar, Beside, Button, Card, Chips, DateField, dayWords, Empty, goBack, Group, Load, Notice, Quiet, Row, Screen, Search, Segmented, Stack, StepLine, T, Tick, Ticks, timeWords, todayIn } from "@/next/kit";
import { attempt, quietly, useBatchTop, useMay } from "./shared";
import { agoWords, namesOf, plural } from "./words";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
type Result = Awaited<ReturnType<typeof sessionCalls.online>>;

/** T6. Count chosen students as online, for one or many sessions. Three steps: who, which, check. */
export function OnlineForSome() {
  const p = useLocalSearchParams<{ session?: string; student?: string }>();
  const batch = useBatchTop();
  const { may, line } = useMay();
  const today = todayIn();
  const [step, setStep] = React.useState(0);
  const [ticked, setWho] = React.useState<string[]>(p.student ? [String(p.student)] : []);
  const [how, setHow] = React.useState(0);
  const [ids, setIds] = React.useState<string[]>(p.session ? [String(p.session)] : []);
  const [days, setDays] = React.useState<string[]>([]);
  const [from, setFrom] = React.useState(today);
  const [to, setTo] = React.useState(addDays(today, 28));
  const [find, setFind] = React.useState("");
  const [check, setCheck] = React.useState<Result | null>(null);
  const lo = how ? from : addDays(today, -21);
  const hi = how ? to : addDays(today, 42);
  const q = useOnlinePage(batch.id, lo <= hi ? lo : hi, hi);
  const people = q.data?.students ?? [];
  // Another batch on top: only its own students can be counted.
  const who = q.data ? ticked.filter((id) => people.some((x) => x.userId === id)) : ticked;
  const names = people.filter((x) => who.includes(x.userId)).map((x) => x.name ?? "Student");
  const sessions = q.data?.sessions ?? [];
  const chosen = how ? sessions.filter((s) => days.includes(weekdayOf(s.date)) && s.date >= from && s.date <= to) : sessions.filter((s) => ids.includes(s.id));
  const needle = find.trim().toLowerCase();
  const shown = people.filter((x) => !needle || `${x.name} ${x.roll}`.toLowerCase().includes(needle)).sort((a, b) => Number(who.includes(b.userId)) - Number(who.includes(a.userId)) || (a.name ?? "").localeCompare(b.name ?? ""));
  const body = (dryRun: boolean): ClinicOnlineAssignBody => ({ cohortId: batch.id ?? "", userIds: who, sessionIds: chosen.map((s) => s.id), ...(dryRun ? { dryRun } : {}) });
  const title = !who.length ? "Online for some" : chosen.length && step ? `${namesOf(names)}, online on ${plural(chosen.length, "day")}` : `${namesOf(names)}, online`;
  const flip = (id: string) => setWho(who.includes(id) ? who.filter((x) => x !== id) : [...who, id]);

  const dock = !may ? undefined : step === 0 ? (
    <Button off={who.length ? false : "Choose who"} onPress={() => setStep(1)} testID="online-next">
      Which sessions
    </Button>
  ) : step === 1 ? (
    <Button needsNet off={chosen.length ? false : "Choose the sessions"} onPress={() => attempt(() => sessionCalls.online(body(true))).then((r) => (setCheck(r), setStep(2)))} testID="online-check">
      Check it
    </Button>
  ) : (
    <Button icon="check" needsNet off={check && check.marked + check.held ? false : "They are online there already"} onPress={() => attempt(() => sessionCalls.online(body(false)), "session.mark", "Done. They are told").then(() => goBack("/admin/sessions"))} testID="online-save">
      {`Count ${plural(who.length, "student")} as online`}
    </Button>
  );
  return (
    <Screen {...batch.top} title={title} back="/admin/sessions" dock={dock} onRefresh={q.refetch} testID="online">
      {line}
      <StepLine words={["Who", "Which", "Check"]} on={step} onPress={(i) => i < step && setStep(i)} />
      <Load q={q} skeleton="rows" what="the students">
        {(d) =>
          !d.ready ? (
            <Empty title="Not switched on yet">Online attendance starts after the next update of the server.</Empty>
          ) : step === 0 ? (
            <Stack>
              {who.length ? <Chips items={people.filter((x) => who.includes(x.userId)).map((x) => ({ id: x.userId, title: x.name ?? "Student" }))} onRemove={flip} /> : null}
              {people.length > 12 ? <Search value={find} onChange={setFind} hint="Name or number" /> : null}
              <Card pad={false} gap={0}>
                {shown.slice(0, 40).map((x) => (
                  <Tick key={x.userId} on={who.includes(x.userId)} title={x.name ?? "Student"} lead={<Avatar name={x.name ?? "Student"} size={34} />} onPress={() => flip(x.userId)} testID={`who-${x.userId}`} />
                ))}
              </Card>
              {shown.length > 40 ? <T tone="soft">{`${shown.length - 40} more. Type a name to find them.`}</T> : null}
              {!people.length ? <Empty title="No students in this batch yet" pose={null} /> : null}
              {d.batches.length ? (
                <Group title="Done lately">
                  {d.batches.slice(0, 5).map((b) => (
                    <Row key={b.id} icon="video" title={`${plural(b.students, "student")}, ${plural(b.sessions, "session")}`} sub={`${agoWords(b.at)}${b.at && agoWords(b.at) !== "just now" ? " ago" : ""}`} end={b.undone ? <T v="small">Taken back</T> : may ? <Quiet icon="undo" onPress={() => quietly(() => sessionCalls.onlineUndo(b.id), "session.mark", "Taken back")}>Undo</Quiet> : undefined} />
                  ))}
                </Group>
              ) : null}
            </Stack>
          ) : step === 1 ? (
            <Stack>
              <Segmented label="How to choose" items={["Pick sessions", "Every week"]} on={how} onChange={setHow} testID="online-how" />
              {how ? (
                <>
                  <Ticks items={DAYS.map((x, i) => ({ id: WEEKDAYS[i]!, title: x })).filter((x) => sessions.some((s) => weekdayOf(s.date) === x.id) || days.includes(x.id))} on={days} onChange={setDays} testID="online-days" />
                  <Beside min={9}>
                    <DateField label="From" value={from} onChange={setFrom} />
                    <DateField label="Until" value={to} onChange={setTo} from={from} />
                  </Beside>
                  <T tone="soft">{chosen.length ? `${plural(chosen.length, "session")} in these days` : "No sessions between these days."}</T>
                </>
              ) : sessions.length ? (
                <Card pad={false} gap={0}>
                  {sessions.map((s) => (
                    <Tick key={s.id} on={ids.includes(s.id)} title={s.title} sub={`${dayWords(s.date, true)} at ${timeWords(s.start)}`} onPress={() => setIds(ids.includes(s.id) ? ids.filter((x) => x !== s.id) : [...ids, s.id])} testID={`which-${s.id}`} />
                  ))}
                </Card>
              ) : (
                <Empty title="No sessions between these dates" pose={null} />
              )}
            </Stack>
          ) : (
            <Stack>
              {check ? (
                <Card>
                  <T v="h2">{plural(check.marked + check.held, "mark")}</T>
                  {check.marked ? <T>{`${check.marked} for sessions that are over. They count now.`}</T> : null}
                  {check.held ? <T>{`${check.held} for coming ones. They count when the session is over.`}</T> : null}
                  {skippedWhy(check) ? <T tone="soft">{`Left out: ${skippedWhy(check)}.`}</T> : null}
                </Card>
              ) : null}
              <Notice icon="info">Online counts like being there. If somebody comes to the room and scans, the scan wins.</Notice>
              <Group title="Sessions">
                {chosen.slice(0, 12).map((s) => (
                  <Row key={s.id} icon="calendar" title={s.title} sub={`${dayWords(s.date)} at ${timeWords(s.start)}`} />
                ))}
                {chosen.length > 12 ? <T tone="soft">{`and ${chosen.length - 12} more`}</T> : null}
              </Group>
            </Stack>
          )
        }
      </Load>
      {batch.panel}
    </Screen>
  );
}
