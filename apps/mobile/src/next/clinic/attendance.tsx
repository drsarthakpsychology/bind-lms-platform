import * as React from "react";

import { clockOf, dateLabel, isOpd, relDay } from "@/clinic/logic";
import type { MyAttendance } from "@/clinic/contract";
import { askByLine, openChoices, useMyOnline } from "@/clinic/online";
import { Blocks, Button, Card, Empty, Group, Load, open, Quiet, Row, Screen, Stack, T } from "@/next/kit";
import { useCases, useEnded, useStanding, useToday } from "./data";
import { plural, sessionWord, standingWords, type Standing } from "./logic";
import { Say, StandingCard } from "./parts";

/** What is plain says it with its sign: came, or missed under "Missed". Everything else says it in words. */
function saidOf(r: MyAttendance["rows"][number], under?: "missed"): Pick<React.ComponentProps<typeof Row>, "icon" | "tone" | "more" | "label"> {
  const w = sessionWord(r);
  const label = `${r.title}, ${w.word}`;
  if (w.word === "Came") return { icon: "check", tone: "good", label };
  if (under === "missed") return { icon: "cross", tone: "problem", label };
  return { icon: w.icon ?? "check", tone: w.tone === "problem" ? "problem" : w.tone === "good" ? "good" : "soft", more: <Say of={w} />, label };
}

/** Attendance in words. Sessions in how many can still be missed, OPD in cases: two things, never one number. */
export function AttendancePage() {
  const { q, leave, standing, refetch } = useStanding();
  const my = useCases();
  const today = useToday();
  const c = my.cases;
  return (
    <Screen
      title="Attendance"
      back="/clinic"
      onRefresh={() => Promise.all([refetch(), my.refetch()])}
      testID="clinic-attendance"
      aside={
        c?.total ? (
          <Row icon="clinic" title="OPD is counted in cases" sub={`${c.done} of ${c.total} cases`} to="/clinic/cases" testID="opd-cases" />
        ) : null
      }
    >
      <Load q={q} skeleton="card" what="your attendance">
        {(d) => (
          <Stack gap={12}>
            {standing ? <Sessions s={standing} needed={d.needed} /> : leave.isError ? <StandingLess d={d} /> : null}
            <History rows={d.rows.filter((r) => !isOpd(r.kind))} today={today} />
          </Stack>
        )}
      </Load>
    </Screen>
  );
}

/** Without the days to come nobody can say how many may still be missed: then only what is sure. */
function StandingLess({ d }: { d: MyAttendance }) {
  const rows = d.rows.filter((r) => !isOpd(r.kind));
  const missed = rows.filter((r) => r.state === "missed").length;
  return (
    <Card>
      <T v="h2">{missed ? `${plural(missed, "session")} missed` : "No session missed"}</T>
      <T tone="soft">How many you can still miss shows when your coming days have loaded.</T>
    </Card>
  );
}

function Sessions({ s, needed }: { s: Standing; needed: number }) {
  const ended = useEnded();
  const online = useMyOnline();
  const ask = online.data?.ready ? openChoices(online.data).over[0] : undefined;
  if (s.level === "none") return <Empty title={standingWords(s).title}>{standingWords(s).sub}</Empty>;
  const loud = s.level === "serious";
  return (
    <StandingCard s={s} open>
      {loud ? (
        <T tone="white">{`You may miss ${s.mayMiss} in the whole course. You missed ${s.missed}.`}</T>
      ) : s.mayMiss > 0 ? (
        <Stack gap={6}>
          <Blocks kind="points" of={s.mayMiss} done={s.missed} label={`${s.missed} of the ${s.mayMiss} you may miss`} />
          <T v="small">{s.missed ? `Missed ${s.missed} of the ${s.mayMiss} you may miss in the whole course` : `You may miss ${s.mayMiss} in the whole course`}</T>
        </Stack>
      ) : null}
      {s.level === "calm" ? <T v="small">{`For the certificate, come to ${needed} percent of the sessions. Approved leave does not count as missed.`}</T> : s.left < 0 ? null : <T tone={loud ? "white" : undefined}>Can’t come? Ask before it starts. Approved leave does not count as missed, and online counts as coming.</T>}
      {s.level === "calm" || ended ? null : s.left < 0 ? (
        <Button icon="message" onPress={() => open("/doubts/ask?to=kavya")} testID="write-kavya">
          Message Kavya
        </Button>
      ) : (
        <Button icon="leave" onPress={() => open("/clinic/cant-come")} testID="cant-come">
          Ask before I miss one
        </Button>
      )}
      {ask && s.level !== "calm" && !ended ? (
        <Quiet icon="video" onPress={() => open(`/clinic/cant-come?online=${encodeURIComponent(ask.id)}`)} testID="count-online">
          {`Ask to count ${dateLabel(ask.date)} as online`}
        </Quiet>
      ) : null}
      {ask && s.level !== "calm" && !ended ? <T v="small" tone={loud ? "white" : undefined}>{askByLine(ask.askUntil)}</T> : null}
    </StandingCard>
  );
}

function History({ rows, today }: { rows: MyAttendance["rows"]; today: string }) {
  const [all, setAll] = React.useState(false);
  const missed = rows.filter((r) => r.state === "missed");
  // The missed ones and the newest answer most questions; the rest is one tap away.
  const shown = all ? rows : rows.slice(0, 5);
  if (!rows.length) return null;
  const line = (r: MyAttendance["rows"][number], under?: "missed") => <Row key={r.sessionId} title={r.title} sub={[relDay(r.date, today), r.inAt ? `in ${clockOf(r.inAt)}` : "", r.outAt ? `left ${clockOf(r.outAt)}` : ""].filter(Boolean).join(", ")} {...saidOf(r, under)} to={`/clinic/day/${r.date}`} testID={`att-${r.sessionId}`} />;
  const hidden = missed.filter((r) => !shown.includes(r));
  return (
    <>
      {hidden.length ? <Group title="Missed">{hidden.map((r) => line(r, "missed"))}</Group> : null}
      <Group title={all ? "All sessions" : "Latest sessions"}>
        {shown.map((r) => line(r))}
        {rows.length > shown.length ? (
          <Quiet icon="down" onPress={() => setAll(true)} testID="att-all">
            {`Show all ${rows.length}`}
          </Quiet>
        ) : null}
      </Group>
    </>
  );
}
