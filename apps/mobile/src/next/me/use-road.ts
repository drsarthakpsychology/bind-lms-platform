import * as React from "react";

import { useAchievements, useMe } from "@/api/queries";
import { useMyRecord, useMyRequests } from "@/course-end/api";
import { useReflections } from "@/next/api/day";
import { useStamps } from "@/next/api/me";
import { useCases } from "@/next/clinic/data";
import { roadOf, type Road } from "./journey";

/** The road with everything it is made of. `q` is the record: the page waits for that alone, the rest joins when it is here. */
export function useRoad() {
  const me = useMe().data;
  const q = useMyRecord();
  const stamps = useStamps();
  const achievements = useAchievements();
  const asks = useMyRequests();
  const written = useReflections();
  const cases = useCases().cases?.list;
  const reflections = written.data?.ready ? written.data.cases : undefined;
  const road = React.useMemo<Road | null>(
    () => (q.data ? roadOf({ record: q.data, stamps: stamps.data, achievements: achievements.data, standing: asks.data?.standing, ended: me?.batchEnded, reflections, cases }) : null),
    [q.data, stamps.data, achievements.data, asks.data, me?.batchEnded, reflections, cases],
  );
  const refresh = () => Promise.all([q.refetch(), achievements.refetch(), asks.refetch(), written.refetch(), stamps.isEnabled ? stamps.refetch() : null]);
  return { me, q, road, record: q.data, stamps: stamps.data, achievements, asks: asks.data, reflections, cases, refresh };
}
