import * as React from "react";

import { useCrmWeek } from "../api/crm";
import { Beside, Card, dayWords, Load, Notice, Quiet, Row, Screen, T } from "../kit";
import { CrmTabs } from "./parts";

/** The numbers he reads every Monday, one under the other. */
export default function CrmWeekPage() {
  const [back, setBack] = React.useState(0);
  const q = useCrmWeek(back);
  const w = q.data;
  return (
    <Screen title="This week" under={w ? `${back ? (back === 1 ? "Last week, " : `${back} weeks ago, `) : ""}${dayWords(w.from, true)} to ${dayWords(w.to, true)}` : undefined} back="/admin/more" onRefresh={q.refetch} testID="crm-week">
      <CrmTabs on="week" />
      <Load q={q} n={7} what="the numbers">
        {(d) => (
          <>
            {d.failed.length ? <Notice tone="careful" onPress={() => void q.refetch()} word="Try again">{`Could not count just now: ${d.failed.join(", ")}.`}</Notice> : null}
            <Card pad={false} gap={0}>
              {d.lines.map((l) => (
                <Row key={l.key} flat title={l.label} sub={l.sub ?? undefined} end={<T v="h3">{l.value}</T>} label={[l.label, l.value, l.sub].filter(Boolean).join(", ")} testID={`crm-week-${l.key}`} />
              ))}
            </Card>
          </>
        )}
      </Load>
      <Beside min={8}>
        <Quiet icon="back" onPress={() => setBack(back + 1)} testID="crm-week-before">Week before</Quiet>
        {back ? <Quiet end="next" onPress={() => setBack(back - 1)} testID="crm-week-after">Week after</Quiet> : null}
      </Beside>
    </Screen>
  );
}
