import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { ReflectionQuestion } from "@/api/contract-day";
import { messageOf } from "@/api/errors";
import { clockOf, dateLabel, indiaDayOf, relDay } from "@/clinic/logic";
import { planCalls } from "@/clinic/plan-api";
import { openLink } from "@/lib/open";
import { useExtraDays, clinicSends } from "@/next/api/clinic";
import { Badge, Blocks, Button, Card, changed, Empty, Gap, Group, Load, open, PathSteps, Quiet, Row, say, Screen, Stack, Stamp, T, Under, type PathStep } from "@/next/kit";
import { useCases, useEnded } from "./data";
import { casesLine, isComplete, plural, reflectionWord, type Case } from "./logic";
import { EarlierDecisions } from "./earlier";
import { OutsideCase } from "./outside";
import { CaseRow } from "./parts";

/** So many of the cases to come stand open; each block above opens its case too. */
const AHEAD = 2;
/** My cases: eight blocks, then each case with its papers and reflection. What needs me stands first. */
export function CasesPage() {
  const my = useCases();
  const [all, setAll] = React.useState(false);
  const c = my.cases;
  const list = c?.list ?? [];
  const todo = list.filter((x) => x.state === "back" || x.state === "send" || reflectionWord(x, my.today)?.due);
  const ahead = list.filter((x) => !todo.includes(x) && x.state !== "accepted" && x.state !== "none");
  const free = list.filter((x) => x.state === "none");
  const done = list.filter((x) => !todo.includes(x) && x.state === "accepted");
  const say = casesLine(list, my.today);
  return (
    <Screen title="My cases" under={c?.total ? [`${c.done} of ${c.total} cases done`, todo.length ? null : say.text].filter(Boolean).join(". ") : undefined} back="/clinic" onRefresh={my.refetch} testID="clinic-cases" aside={<Extra />}>
      <Load q={my.q} skeleton="rows" n={8} what="your cases" isEmpty={() => !c?.total} empty={<Empty title="Your cases show here">After your first OPD you send your case papers, and Kavya reads them. Then the case counts.</Empty>}>
        {() =>
          c ? (
            <>
              <Card>
                <Blocks of={c.total} done={c.done} now={list.find((x) => x.state !== "accepted")?.n} onPress={(n) => open(`/clinic/case/${n}`)} testID="blocks" />
              </Card>
              {todo.length ? (
                <Group title="Needs you">
                  {todo.map((x) => (
                    <CaseRow key={x.n} c={x} today={my.today} />
                  ))}
                </Group>
              ) : null}
              {ahead.length || free.length ? (
                <Group title="Ahead">
                  {(all ? ahead : ahead.slice(0, AHEAD)).map((x) => (
                    <CaseRow key={x.n} c={x} today={my.today} />
                  ))}
                  {ahead.length > AHEAD && !all ? (
                    <Quiet icon="down" onPress={() => setAll(true)} testID="cases-all">{`Show all ${ahead.length}`}</Quiet>
                  ) : null}
                  {free.length ? <Row icon="clock" tone="soft" title={free.length > 1 ? `Cases ${free[0]!.n} to ${free[free.length - 1]!.n}` : `Case ${free[0]!.n}`} sub={`No day yet. Kavya gives you ${free.length > 1 ? "days" : "one"}.`} testID="cases-free" /> : null}
                </Group>
              ) : null}
              {done.length ? (
                <Under title="Done" sub={plural(done.length, "case")} testID="cases-done">
                  {done.map((x) => (
                    <CaseRow key={x.n} c={x} today={my.today} />
                  ))}
                </Under>
              ) : null}
            </>
          ) : null
        }
      </Load>
    </Screen>
  );
}

/** Extra OPD days Kavya offers: one tap says I want one. */
function Extra() {
  const q = useExtraDays();
  const ended = useEnded();
  const list = q.data?.ready ? q.data.list : [];
  if (!list.length || ended) return null;
  return (
    <Group title="Extra OPD days">
      {list.map((x) => (
        <Card key={x.id} gap={10} testID={`extra-${x.id}`}>
          <T v="h2">{x.title}</T>
          {x.note ? <T tone="soft">{x.note}</T> : null}
          {x.slots.map((s) => (
            <T key={s.date} v="lead">{`${dateLabel(s.date, true)}, ${s.batch}. ${s.free ? plural(s.free, "place") : "Full"}${s.free ? " free" : ""}`}</T>
          ))}
          {x.mine.length ? (
            <Badge tone="good">{`Yours: ${x.mine.map((d) => dateLabel(d)).join(", ")}`}</Badge>
          ) : (
            <Button
              soft
              needsNet
              icon={x.wanted ? "undo" : "plus"}
              done={x.wanted ? "Taken back" : "Kavya knows"}
              onPress={async () => {
                try {
                  await clinicSends.wantExtra(x.id, !x.wanted);
                  await q.refetch();
                  changed("day.ask");
                } catch (e) {
                  say(messageOf(e));
                  throw e;
                }
              }}
              testID={`extra-${x.id}-want`}
            >
              {x.wanted ? "I don’t want it any more" : "I want one"}
            </Button>
          )}
          {x.wanted && !x.mine.length ? <T v="small">Kavya chooses who comes. You get a notice.</T> : null}
        </Card>
      ))}
    </Group>
  );
}

/** One case: its way from the OPD day to complete, with the reflection to read again. */
export function CasePage() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const my = useCases();
  const c = my.cases?.list.find((x) => x.n === Number(n));
  return (
    <Screen title={`Case ${n}`} back="/clinic/cases" onRefresh={my.refetch} testID="clinic-case">
      <Load q={my.q} skeleton="card" what="this case" isEmpty={() => !c} empty={<Empty title="There is no such case" button="See my cases" onPress={() => open("/clinic/cases")} />}>
        {() => (c ? <OneCase c={c} today={my.today} writes={my.writes} questions={my.questions} maxBytes={my.maxBytes} /> : null)}
      </Load>
    </Screen>
  );
}

/** "Yesterday" inside a sentence. */
const lower = (day: string): string => day.replace(/^(Today|Yesterday)$/, (w) => w.toLowerCase());

function OneCase({ c, today, writes, questions, maxBytes }: { c: Case; today: string; writes: boolean; questions: readonly ReflectionQuestion[]; maxBytes?: number }) {
  if (c.record)
    return (
      <OutsideCase c={c} today={today} maxBytes={maxBytes}>
        {writes && c.reflection && reflectionWord(c, today)?.due ? (
          <Row icon="pen" title={reflectionWord(c, today)!.word} sub="Three short answers" to={`/clinic/reflection/${encodeURIComponent(c.reflection.caseId)}`} testID="go-reflection" />
        ) : null}
        <Reflection c={c} today={today} questions={questions} />
      </OutsideCase>
    );
  if (c.outside) return <Empty title="Done outside our OPD" pose={null}>Kavya added this case for you. There is nothing to send.</Empty>;
  if (c.state === "none")
    return (
      <Empty title="This case has no day yet" button="See my month" icon="calendar" onPress={() => open("/clinic/schedule")}>
        Kavya gives you an OPD day for it. You get a notice.
      </Empty>
    );
  const own = reflectionWord(c, today);
  const sent = c.sentAt ? `Sent ${lower(relDay(indiaDayOf(c.sentAt), today))}, ${clockOf(c.sentAt)}` : undefined;
  const visit = encodeURIComponent(c.visitId ?? "");
  const papers = (word: string) => (
    <Button icon="send" onPress={() => open(`/clinic/papers?day=${visit}`)} testID="go-papers">
      {word}
    </Button>
  );
  const over = !!c.date && c.date < today;
  const opdDone = over || c.state !== "day";
  const now = !opdDone ? 0 : c.state === "send" || c.state === "back" || c.state === "day" ? 1 : c.state === "waiting" ? (own?.due ? 3 : 2) : own?.due ? 3 : 4;
  const steps: PathStep[] = [
    { id: "opd", icon: "clinic", title: "OPD day", sub: c.date ? dateLabel(c.date, true) : undefined, lead: c.date === today ? "Today" : "Planned", facts: [{ icon: "calendar", text: c.date ? dateLabel(c.date, true) : "" }], body: <Quiet icon="calendar" onPress={() => open(`/clinic/day/${c.date}`)}>{c.date === today ? "See today" : "See this day"}</Quiet> },
    { id: "papers", icon: "send", title: c.state === "back" ? "Send papers again" : "Send papers", sub: sent ?? "One PDF for this case", lead: c.state === "back" ? "Kavya sent them back" : c.lastDate ? `Until ${dateLabel(c.lastDate)}` : undefined, facts: c.state === "back" && c.note ? [{ icon: "info", text: c.note }] : [{ icon: "paper", text: "One PDF, without the patient’s name" }], body: papers(c.state === "back" ? "Send again" : "Send papers") },
    { id: "read", icon: "eye", title: "Kavya reads them", sub: c.state === "accepted" ? "Accepted" : "Then the case counts", lead: sent, facts: [{ icon: "clock", text: "You get a notice when they are accepted" }], body: c.paperId ? <SeePaper id={c.paperId} /> : null },
    ...(writes ? [{ id: "write", icon: "pen", title: "Reflection", sub: c.reflection?.written ? "Written" : "Three short answers", lead: own?.word.replace(/^Reflection (\w)/, (_, a: string) => a.toUpperCase()), facts: [{ icon: "info", text: "Three short answers about this patient" }], body: <Button icon="pen" onPress={() => open(`/clinic/reflection/${encodeURIComponent(c.reflection?.caseId ?? "")}`)} testID="go-reflection">Write reflection</Button> } satisfies PathStep] : []),
    { id: "done", icon: "check", title: "Complete" },
  ];
  // A case that is complete tells it with the stamp; its way folds into one line each.
  const complete = isComplete(c);
  return (
    <>
      {complete ? (
        <Card gap={26} testID="case-complete">
          <Gap size={2} />
          <Stamp>Complete</Stamp>
          <T center tone="soft">{[sent, "Accepted"].filter(Boolean).join(". ")}</T>
        </Card>
      ) : (
        <PathSteps steps={steps} now={Math.min(now, steps.length - 1)} testID="case-way" />
      )}
      <Reflection c={c} today={today} questions={questions} />
      <EarlierDecisions list={c.earlier} />
      {c.paperId && now !== 2 ? <SeePaper id={c.paperId} /> : null}
      {complete && c.date ? <Row icon="calendar" title="The OPD day" sub={dateLabel(c.date, true)} to={`/clinic/day/${c.date}`} /> : null}
    </>
  );
}

/** What the student wrote about it, to read again. */
function Reflection({ c, today, questions }: { c: Case; today: string; questions: readonly ReflectionQuestion[] }) {
  if (!c.reflection?.written) return null;
  return (
    <Card gap={16} testID="case-reflection">
      {questions
        .filter((q) => c.reflection!.written!.answers[q.key])
        .map((q) => (
          <Stack key={q.key} gap={4}>
            <T v="h3">{q.text}</T>
            <T v="read">{c.reflection!.written!.answers[q.key]}</T>
          </Stack>
        ))}
      <T v="small">{`Written ${lower(relDay(indiaDayOf(c.reflection.written.at), today))}${c.reflection.written.late ? ", late" : ""}`}</T>
    </Card>
  );
}

function SeePaper({ id }: { id: string }) {
  const [busy, setBusy] = React.useState(false);
  return (
    <Quiet
      icon="paper"
      needsNet
      off={busy}
      onPress={async () => {
        setBusy(true);
        try {
          await openLink((await planCalls.myFile(id)).url);
        } catch (e) {
          say(messageOf(e));
        } finally {
          setBusy(false);
        }
      }}
      testID="see-paper"
    >
      See my papers
    </Quiet>
  );
}
