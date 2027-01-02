import * as React from "react";

import { useCanWrite, useWeek } from "../api/students";
import { Beside, dayWords, Empty, Icon, Lines, Load, Notice, Quiet, Row, Screen, T, Under } from "../kit";
import { many } from "./logic";
import { LookOnly, messageTo, Some, studentAt } from "./parts";

const ICON = { class: "people", opd: "clinic", cases: "paper", work: "pen", help: "help", waiting: "message" } as const;

/** S8. How the week went, in words and names, and who is here now. */
export default function WeekPage() {
  const [back, setBack] = React.useState(0);
  const [on, setOn] = React.useState<string | null>(null);
  const q = useWeek(back);
  const may = useCanWrite();
  const w = q.data;
  const when = back === 0 ? "this week" : back === 1 ? "last week" : `${back} weeks ago`;
  return (
    <Screen title="This week" under={w ? `${w.here} of ${w.total} were here ${when}` : undefined} over={w ? `${dayWords(w.from, true)} to ${dayWords(w.to, true)}` : undefined} back="/admin/students" onRefresh={q.refetch} testID="week">
      <LookOnly />
      <Beside min={8}>
        <Quiet icon="back" onPress={() => (setBack(back + 1), setOn(null))} testID="week-before">
          Week before
        </Quiet>
        {back ? (
          <Quiet end="next" onPress={() => (setBack(back - 1), setOn(null))} testID="week-after">
            Week after
          </Quiet>
        ) : null}
      </Beside>
      <Load q={q} n={6} what="the week">
        {(d) =>
          !d.begun ? (
            <Empty title="The week has just begun." button="See last week" onPress={() => setBack(back + 1)}>
              The first numbers come after the first session.
            </Empty>
          ) : (
            <>
              {d.failed.map((f) => (
                <Notice key={f} tone="careful" onPress={() => void q.refetch()} word="Try again">{`Could not count ${f} just now.`}</Notice>
              ))}
              {d.now.length ? (
                <>
                  <Row icon="eye" title={`On VIBHA now: ${d.now.length}`} end={<Icon name="down" tone="word" size="small" turn={on === "now" ? 180 : 0} />} onPress={() => setOn(on === "now" ? null : "now")} testID="week-now" />
                  {on === "now" ? (
                    <Some items={d.now} n={12} word={(n) => `Show all ${n}`}>
                      {(p) => <Row key={p.id} title={p.name} sub={p.where} to={studentAt(p.id)} />}
                    </Some>
                  ) : null}
                </>
              ) : null}
              {d.lines.map((l) => (
                <React.Fragment key={l.key}>
                  <Row icon={ICON[l.key as keyof typeof ICON] ?? "calendar"} title={`${l.label}: ${l.value}`} sub={l.was ?? undefined} end={l.people.length ? <Icon name="down" tone="word" size="small" turn={on === l.key ? 180 : 0} /> : undefined} label={`${l.label}: ${l.value}${l.was ? `, ${l.was}` : ""}${l.people.length ? `. ${on === l.key ? "Close" : `See ${many(l.people.length, "name")}`}` : ""}`} onPress={l.people.length ? () => setOn(on === l.key ? null : l.key) : undefined} testID={`week-${l.key}`} />
                  {on === l.key ? (
                    <>
                      <Some items={l.people} n={12} word={(n) => `Show all ${n}`}>
                        {(p) => <Row key={p.id} title={p.name} sub={p.note} to={studentAt(p.id)} />}
                      </Some>
                      {may ? (
                        <Quiet icon="message" onPress={() => messageTo(l.people.map((p) => p.id))} testID="week-message">
                          {l.people.length === 1 ? "Message this student" : `Message these ${l.people.length}`}
                        </Quiet>
                      ) : null}
                    </>
                  ) : null}
                </React.Fragment>
              ))}
              {d.places.length ? (
                <Under title="Where the time went" testID="week-places">
                  <Lines items={d.places.map((p) => `${p.label}: ${p.min >= 120 ? `${Math.round(p.min / 60)} hours` : `${p.min} minutes`}`)} icon="clock" />
                </Under>
              ) : null}
              {!d.lines.length ? <T tone="soft">Nothing was planned in this week.</T> : null}
            </>
          )
        }
      </Load>
    </Screen>
  );
}
