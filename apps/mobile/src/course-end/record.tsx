import { Stack } from "expo-router";
import { Download } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { Button, Row, Screen, T } from "@/ds";
import { Enter } from "@/motion";
import { Group, Load } from "@/screens/me/parts";
import { space, useTheme } from "@/theme";
import { courseEndCalls, openCourseFile, useMyRecord } from "./api";
import { longDate, recordLines } from "./words";

/** The record's lines, tests and skills: the same page the PDF prints. */
export function RecordView({ r }: { r: W.CourseRecord }) {
  return (
    <View style={{ gap: space[5] }}>
      <Enter i={0}>
        <Group testID="record-lines">
          {recordLines(r).map((l) => (
            <Row key={l.label} title={l.value} meta={l.label} accessibilityLabel={`${l.label}: ${l.value}`} />
          ))}
        </Group>
      </Enter>
      {r.tests ? (
        <Enter i={1} style={{ gap: space[2] }}>
          <T v="h3" accessibilityRole="header">Tests passed</T>
          <T>{r.tests.passed.join(", ")}</T>
        </Enter>
      ) : null}
      {r.skills.length ? (
        <Enter i={2} style={{ gap: space[2] }}>
          <T v="h3" accessibilityRole="header">Skills practised</T>
          <T>{r.skills.map((s) => s.name).join(", ")}</T>
        </Enter>
      ) : null}
      {r.madeOn ? (
        <T v="small" tone="muted">
          {`Saved work up to ${longDate(r.madeOn)}. The PDF has a blank line for a signature.`}
        </T>
      ) : null}
    </View>
  );
}

/** My record: what I did on the course, and the same page as a PDF. */
export function RecordScreen() {
  const c = useTheme();
  const q = useMyRecord();
  const [busy, setBusy] = React.useState(false);
  return (
    <Screen
      testID="my-record"
      title="My record"
      lead={q.data?.name}
      onRefresh={() => void q.refetch()}
      refreshing={q.isRefetching}
      footer={
        q.data ? (
          <Button
            label="Download PDF"
            icon={<Download size={18} color={c.onLime} />}
            busy={busy}
            needsServer
            onPress={() => {
              setBusy(true);
              void openCourseFile(courseEndCalls.recordFile).finally(() => setBusy(false));
            }}
            testID="record-pdf"
          />
        ) : undefined
      }
    >
      <Stack.Screen options={{ title: "" }} />
      <Load q={q} what="your record">
        {(r) => <RecordView r={r} />}
      </Load>
    </Screen>
  );
}
