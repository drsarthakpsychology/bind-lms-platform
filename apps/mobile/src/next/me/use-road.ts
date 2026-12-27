import * as React from "react";

import { useAchievements, useMe } from "@/api/queries";
import { useMyRecord, useMyRequests } from "@/course-end/api";
import { useStamps } from "@/next/api/me";
import { roadOf, type Road } from "./journey";

/** The road with everything it is made of. `q` is the record: the page waits for that alone, the rest joins when it is here. */
export function useRoad() {
  const me = useMe().data;
  const q = useMyRecord();
  const stamps = useStamps();
  const achievements = useAchievements();
  const asks = useMyRequests();
  const road = React.useMemo<Road | null>(
    () => (q.data ? roadOf({ record: q.data, stamps: stamps.data, achievements: achievements.data, standing: asks.data?.standing, ended: me?.batchEnded }) : null),
    [q.data, stamps.data, achievements.data, asks.data, me?.batchEnded],
  );
  const refresh = () => Promise.all([q.refetch(), achievements.refetch(), asks.refetch(), stamps.isEnabled ? stamps.refetch() : null]);
  return { me, q, road, record: q.data, stamps: stamps.data, achievements, asks: asks.data, refresh };
}
