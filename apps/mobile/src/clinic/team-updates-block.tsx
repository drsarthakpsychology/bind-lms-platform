import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { pushOnce } from "@/api/prefetch";
import { Stone, T } from "@/ds";
import { space } from "@/theme";
import { useTeamPage } from "./team-page";

/**
 * The "Updates" block for Today.
 *
 *   <TeamUpdatesBlock />                loads by itself, draws nothing when
 *                                       there is no update
 *   <UpdatesBlock updates={updates} />  the same look with data you have
 *
 * One tile, the whole of it opens My team (/clinic/team).
 */
export function UpdatesBlock({ updates }: { updates: readonly W.ClinicTeamUpdate[] }) {
  if (!updates.length) return null;
  return (
    <Stone testID="team-updates-block" onPress={() => pushOnce("/clinic/team")}>
      <View style={{ gap: space[2] }}>
        <T v="h3">Updates</T>
        {updates.slice(0, 2).map((u) => (
          <View key={u.id}>
            <T numberOfLines={2}>{u.text}</T>
            <T v="small" tone="muted">
              {u.authorName ?? "Your lead"}
            </T>
          </View>
        ))}
      </View>
    </Stone>
  );
}

export function TeamUpdatesBlock() {
  const d = useTeamPage().data;
  return <UpdatesBlock updates={d?.updates ?? []} />;
}
