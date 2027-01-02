import * as React from "react";

import { addDays } from "@/clinic/logic";
import { useMyRound } from "@/clinic/rounds";
import { useTeamPage } from "@/clinic/team-page";
import { usePartnerAsks } from "@/next/api/day";
import { BlueCard, Blocks, Button, Card, dayWords, Group, Link, Load, Mark, Notice, open, Quiet, Row, Screen, Skeleton, Stack, T, Under, Week, ErrorBox } from "@/next/kit";
import { useAsks, useCases, useDays, useEnded, useMustChoose, useNotSent, useStanding, useToday } from "./data";
import { casesLine, marksOf, plural, reflectionWord, sayDay, type Case } from "./logic";
import { StandingCard, ThingRow } from "./parts";
import { WhatIsOpd } from "./what-is-opd";

/** Clinic: the whole internship in one place. What must be done first, then cases, my week, sessions, and the doors. */
export function ClinicHome() {
  const today = useToday();
  const ended = useEnded();
  const my = useCases();
  const st = useStanding();
  const must = useMustChoose();
  const round = useMyRound();
  const ask = usePartnerAsks();
  const partner = ask.data?.ready ? ask.data.asks[0] : undefined;
  const c = my.cases;
  const choose = !ended && (must.data?.mustFill || (round.data?.ready && round.data.round?.status === "open" && round.data.canEdit && !round.data.pref));
  const none = !!c && c.total === 0;
  // One line of news. To choose the OPD days is said by its card.
  const news = choose || !c || none ? undefined : c.done >= c.total ? "All cases done" : `${c.done} of ${c.total} cases done`;
  const refresh = () => Promise.all([my.refetch(), st.refetch(), must.refetch(), round.refetch(), ask.refetch()]);
  return (
    <Screen title="Clinic" under={news} onRefresh={refresh} testID="clinic" aside={<Doors ended={ended} />}>
      {ended || (none && !choose) || (c?.done ?? 0) > 0 ? null : <WhatIsOpd />}
      {choose ? (
        <BlueCard icon="calendar" kind="Choose your days" lead="Kavya plans your OPD from this. It takes a minute." to="/clinic/choose" testID="must-choose">
          <Button icon="calendar" onPress={() => open("/clinic/choose")} testID="go-choose">
            Choose my days
          </Button>
        </BlueCard>
      ) : null}
      {partner && !ended ? (
        <Notice tone="careful" icon="people" onPress={() => open("/clinic/partner")} testID="partner-ask">
          {`${partner.partner.split(" ")[0]} can’t come ${sayDay(partner.slot.date, today)}. Come alone, or move?`}
        </Notice>
      ) : null}
      {st.standing?.level === "serious" && !ended ? <StandingCard s={st.standing} /> : null}
      {none && !choose ? null : (
        <Load q={my.q} skeleton="card" what="your cases">
          {() =>
            c && c.total > 0 ? (
              <Group title="My cases" end={<Link onPress={() => open("/clinic/cases")} testID="all-cases">All my cases</Link>}>
                <CasesCard list={c.list} done={c.done} total={c.total} today={today} />
              </Group>
            ) : null
          }
        </Load>
      )}
      {ended ? null : <MyWeek today={today} />}
      {st.standing && st.standing.level !== "serious" && st.standing.level !== "none" && !ended ? <StandingCard s={st.standing} /> : null}
    </Screen>
  );
}

function CasesCard({ list, done, total, today }: { list: Case[]; done: number; total: number; today: string }) {
  const say = casesLine(list, today);
  const first = list.find((c) => c.state !== "accepted");
  const act = list.find((c) => c.state === "back" || c.state === "send");
  const write = act ? undefined : list.find((c) => reflectionWord(c, today)?.due);
  return (
    <Card gap={12} testID="cases-card">
      <Blocks of={total} done={done} now={first && first.state !== "waiting" ? first.n : undefined} sent={first?.state === "waiting" ? first.n : undefined} onPress={(n) => open(`/clinic/case/${n}`)} testID="blocks" />
      {say.text ? <T v="lead">{say.careful ? <Mark name="clinic-cases">{say.text}</Mark> : say.text}</T> : null}
      {act && (act.visitId || act.record) ? (
        <Button icon="send" onPress={() => open(act.visitId ? `/clinic/papers?day=${encodeURIComponent(act.visitId)}` : `/clinic/case/${act.n}`)} testID="go-papers">
          {act.state === "back" ? "Send again" : "Send papers"}
        </Button>
      ) : write?.reflection ? (
        <Button icon="pen" onPress={() => open(`/clinic/reflection/${encodeURIComponent(write.reflection!.caseId)}`)} testID="go-reflection">
          Write reflection
        </Button>
      ) : null}
    </Card>
  );
}

/** My own calendar: a week with its marks; the chosen day opens below it. Its month opens from the same place. */
function MyWeek({ today }: { today: string }) {
  const [day, setDay] = React.useState(today);
  const [around, setAround] = React.useState(today);
  // Six weeks around what is shown: turning a week or opening the month finds its marks there already.
  const from = addDays(around, -14);
  const to = addDays(around, 35);
  const d = useDays(from, to);
  const marks = React.useMemo(() => marksOf(d.things), [d.things]);
  const mine = d.things.filter((t) => t.date === day);
  const next = d.things.find((t) => t.date > day && !t.off);
  return (
    <Group title="My days" end={<Link onPress={() => open("/clinic/schedule")} testID="go-month">Whole month</Link>}>
      <Week value={day} onChange={setDay} marks={marks} onWeek={setAround} testID="my-week" />
      {d.failed && !mine.length ? (
        <ErrorBox what="your days" error={d.failed.error} onRetry={d.refetch} />
      ) : !d.ready && !mine.length ? (
        <Skeleton n={1} />
      ) : mine.length ? (
        mine.map((t) => <ThingRow key={t.id} t={t} today={today} />)
      ) : (
        <Row icon="sun" tone="soft" title={day === today ? "Nothing today" : `Nothing on ${dayWords(day)}`} sub={next ? `Next: ${next.title}, ${sayDay(next.date, today)}` : "Your next days show here."} to={next ? `/clinic/day/${next.date}` : undefined} testID="no-thing" />
      )}
    </Group>
  );
}

/** The doors: what is needed now and then. The rare ones stand under More. */
function Doors({ ended }: { ended: boolean }) {
  const { asks } = useAsks();
  const team = useTeamPage();
  const notSent = useNotSent();
  const waiting = (asks?.filter((a) => a.state === "waiting").length ?? 0) + notSent.length;
  const last = team.data?.updates.find((u) => !u.removed);
  return (
    <Stack gap={8}>
      {ended ? null : (
        <Quiet icon="leave" onPress={() => open("/clinic/cant-come")} testID="go-cant-come">
          I can’t come
        </Quiet>
      )}
      <Row icon="paper" title="My requests" sub={waiting ? `${plural(waiting, "request")} waiting for Kavya` : undefined} to="/clinic/leave" testID="go-requests" />
      <Row icon="people" title={team.data?.team?.name ?? "My team"} sub={last ? `${last.authorName ?? "Your lead"}: ${short(last.text)}` : team.data?.team ? "Names, numbers and messages" : "You get a team with your OPD days"} to="/clinic/team" testID="go-team" />
      {ended ? null : (
        <Under sub="My OPD times, Going home" testID="clinic-more">
          <Row icon="star" title="My OPD times" sub="Morning or evening, and days you can’t come" to="/clinic/choose" testID="go-answers" />
          <Row icon="map" title="Going home" to="/clinic/travel" testID="go-travel" />
        </Under>
      )}
    </Stack>
  );
}
/** The first sentence, so a row stays a row. The whole message is one tap away. */
const short = (t: string): string => {
  const one = /^[\s\S]*?[.!?](?=\s)/.exec(t)?.[0] ?? t;
  return one.length > 90 ? `${one.slice(0, one.lastIndexOf(" ", 86))} …` : one;
};
