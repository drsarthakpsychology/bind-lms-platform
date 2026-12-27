import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { Card, Empty, goBack, Icon, KeyValue, Lines, Load, Screen, Stack, T } from "@/next/kit";
import type { MedicineClassPage } from "@/practise/contract";
import { useFamily } from "./data";
import { Drawings } from "./drawings";
import { Part, Serious, TimeSteps } from "./parts";

/** One class of medicines: how they differ first, then what they share. /medicine/class/[id] */
export function FamilyScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useFamily(String(id));
  const none = q.error instanceof ApiFailure && q.error.code === "not_found";
  return (
    <Screen title={q.data?.name ?? "A class of medicines"} under={q.data?.line} back="/medicines" onRefresh={() => q.refetch()} testID="family">
      {none ? (
        <Empty title="This page is not in the library" button="See all medicines" onPress={() => goBack("/medicines")} />
      ) : (
        <Load q={q} skeleton="text" what="this page">
          {(p) => <Family p={p} />}
        </Load>
      )}
    </Screen>
  );
}

function Family({ p }: { p: MedicineClassPage }) {
  return (
    <View>
      <Stack gap={10}>
        {p.rows.map((r) => (
          <Card key={r.id} to={`/medicine/${encodeURIComponent(r.id)}`} label={`${r.name}. Best known for: ${r.best}. Main problem: ${r.problem}. Special check: ${r.check}`} testID={`family-${r.id}`} gap={2}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <T v="h2" flex>
                {r.name}
              </T>
              <Icon name="next" tone="word" size="small" />
            </View>
            <KeyValue
              items={[
                ["Known for", r.best],
                ["Problem", r.problem],
                ["Check", r.check],
              ]}
            />
          </Card>
        ))}
      </Stack>
      <View style={{ paddingTop: 40 }}>
        <Serious title="Danger signs" effects={[]} danger={p.danger} />
      </View>
      {p.notice.length ? (
        <Part title="What you may notice in a session">
          <Lines items={p.notice} icon="eye" />
        </Part>
      ) : null}
      <Part title="How it works" gap={16}>
        <T v="read">{p.how}</T>
        <Drawings list={p.diagrams} />
      </Part>
      {p.time.length ? (
        <Part title="How long it takes">
          <TimeSteps steps={p.time} />
        </Part>
      ) : null}
      {p.stopping.length ? (
        <Part title="Stopping">
          <Lines items={p.stopping} />
        </Part>
      ) : null}
      {p.folds.map((f) => (
        <Part key={f.id} title={f.title}>
          {f.points.length ? <Lines items={f.points} icon={f.id === "tests" ? "check" : undefined} /> : null}
          {f.facts.map((x) => (
            <View key={x.label} style={{ gap: 4 }}>
              <T v="h3">{x.label}</T>
              <T v="read">{x.text}</T>
            </View>
          ))}
        </Part>
      ))}
    </View>
  );
}
