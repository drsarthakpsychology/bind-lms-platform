import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import { useAdminAction } from "@/admin/api";
import { Quiet, SmallButton, Status } from "@/admin/kit";
import { Group, Screen } from "@/admin/ui";
import { RowsSkeleton, T } from "@/ds";
import type { AdminTravelItem, TravelPerson } from "@/forms/travel";
import { sayAnswer } from "@/forms/kit-form";
import { space, useTheme } from "@/theme";
import { ClinicLoaded } from "../loaded";
import { longDate } from "../logic";
import { boardCalls } from "../plan-api";
import { travelLine } from "../screens/travel";
import { useAdminTravel } from "../travel";

const names = (l: readonly TravelPerson[]) => l.map((p) => p.name ?? p.roll ?? "A student").join(" and ");

/** Who comes with whom, when they go back, guests, and who is held up today. */
export function AdminTravelScreen() {
  const c = useTheme();
  const q = useAdminTravel();
  const qc = useQueryClient();
  const { run, busy } = useAdminAction();
  const keep = (cohortId: string, i: AdminTravelItem) =>
    void run("clinic", () => boardCalls.linkPair({ cohortId, userIds: [i.person.userId, ...i.match.map((m) => m.userId)] }), { tag: `pair-${i.person.userId}`, done: "Linked. The planner keeps them on the same days when it can." }).then(() => qc.invalidateQueries({ queryKey: ["admin", "clinic"] }));
  return (
    <Screen title="Travel" testID="admin-travel" onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <ClinicLoaded q={q} admin what="the travel list" skeleton={<RowsSkeleton rows={4} />}>
        {(d) =>
          !d.ready ? (
            <Quiet>Travel details start once the travel database file is run.</Quiet>
          ) : !d.items.length ? (
            <Quiet>Nobody has sent travel details yet.</Quiet>
          ) : (
            <View style={{ gap: space[6] }}>
              {[...new Set(d.items.map((i) => i.date))].sort().map((day) => (
                <Group key={day} title={day === d.today ? `Today, ${longDate(day)}` : longDate(day)}>
                  {d.items
                    .filter((i) => i.date === day)
                    .map((i) => (
                      <View key={i.person.userId} style={{ gap: space[1], paddingVertical: space[3], borderTopWidth: 1, borderColor: c.hairline }} testID={`travel-row-${i.person.userId}`}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
                          <T v="bodyStrong" style={{ flex: 1 }}>
                            {[i.person.name ?? "A student", i.person.roll].filter(Boolean).join(", ")}
                          </T>
                          {i.held ? <Status tone="alert">{`Reaching ${sayAnswer({ type: "time" }, i.held.newTime)}`}</Status> : null}
                        </View>
                        {i.held ? <T>{`Held up: ${i.held.reason}.${i.held.note ? ` ${i.held.note}` : ""}`}</T> : null}
                        {i.filled ? <T>{travelLine(i)}</T> : null}
                        {i.note ? <T tone="muted">{i.note}</T> : null}
                        {i.linked.length ? (
                          <T v="small" tone="muted">
                            {`Planned with ${names(i.linked)}`}
                          </T>
                        ) : null}
                        {i.match.length ? (
                          <>
                            <T v="small">{`Not planned with ${names(i.match)} yet.`}</T>
                            {d.canWrite && d.cohortId ? <SmallButton label="Keep them together" busy={busy === `pair-${i.person.userId}`} onPress={() => keep(d.cohortId!, i)} testID={`travel-link-${i.person.userId}`} /> : null}
                          </>
                        ) : null}
                      </View>
                    ))}
                </Group>
              ))}
            </View>
          )
        }
      </ClinicLoaded>
    </Screen>
  );
}
