import * as React from "react";

import { useMe } from "@/api/queries";
import { courseEndCalls, openCourseFile, useMyRecord } from "@/course-end/api";
import { casesLine, recordDates } from "@/course-end/words";
import { useStamps } from "@/next/api/me";
import { Button, Card, Group, KeyValue, Lines, Load, open, Quiet, Screen, T, Table } from "@/next/kit";
import { dayMonth, many } from "./words";

/** My record: one page as a college would read it. The button saves it as a PDF. */
export function RecordPage() {
  const q = useMyRecord();
  const me = useMe().data;
  const h = useStamps().data?.hours;
  const kinds: [string, number][] = h ? [["OPD", h.opd], ["Discussions", h.discussion], ["Classes", h.class], ["Role plays", h.roleplay]] : [];
  const total = kinds.reduce((a, k) => a + k[1], 0);
  return (
    <Screen
      title={h ? `${many(total, "hour")} so far` : "My record"}
      back="/me"
      onRefresh={() => q.refetch()}
      testID="record"
      dock={
        q.data ? (
          <Button icon="download" done="Ready" needsNet onPress={() => openCourseFile(courseEndCalls.recordFile)} testID="record-pdf">
            Save or print
          </Button>
        ) : undefined
      }
    >
      <Load q={q} skeleton="card" what="your record">
        {(r) => {
          const dates = recordDates(r);
          return (
            <>
              <Card>
                <T v="h2">{me?.name ?? r.name}</T>
                <KeyValue items={([["Roll number", r.roll], ["Batch", r.batch], ["Dates", dates]] as [string, string | null][]).filter((x): x is [string, string] => !!x[1])} />
              </Card>
              {h ? (
                <Group title="Hours">
                  <Card>
                    <Table head={["Kind", "Hours"]} rows={kinds.filter((k) => k[1]).map((k) => [k[0], String(k[1])])} foot={["Total", String(total)]} />
                  </Card>
                </Group>
              ) : null}
              <Group title="Work">
                <Card>
                  <KeyValue
                    items={(
                      [
                        ["OPD cases", r.cases ? casesLine(r.cases) : null],
                        ["Sessions", r.attendance ? `${r.attendance.came} of ${r.attendance.counted}` : null],
                        ["Tasks", r.assignments ? `${r.assignments.sent} sent, ${r.assignments.accepted} accepted` : null],
                        ["Module tests", r.tests ? `${r.tests.passed.length} of ${r.tests.total} passed` : null],
                      ] as [string, string | null][]
                    ).filter((x): x is [string, string] => !!x[1])}
                  />
                </Card>
              </Group>
              {r.skills.length ? (
                <Group title="Skills you showed">
                  <Card>
                    <Lines icon="check" items={r.skills.map((s) => `${s.name}, ${many(s.times, "time")}`)} />
                  </Card>
                </Group>
              ) : null}
              {r.madeOn ? <T v="small">{`As of ${dayMonth(r.madeOn)}`}</T> : null}
              <Quiet icon="warn" onPress={() => open("/help/message?about=record")}>
                Something is not right
              </Quiet>
            </>
          );
        }}
      </Load>
    </Screen>
  );
}
