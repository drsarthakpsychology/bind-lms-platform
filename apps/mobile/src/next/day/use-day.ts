import * as React from "react";

import { useClinicToday, useClinicWeek, useLeave, useOpd } from "@/clinic/api";
import type { ClinicSession } from "@/clinic/contract";
import { addDays, mondayOf } from "@/clinic/logic";
import { useMyVisits } from "@/clinic/visit-upload";
import { useLive } from "@/lib/live";
import { useOpdInfo, useOpdLife, useOpenQuestion, useReflections } from "@/next/api/day";
import { deck, things, type Thing } from "./logic";
import { useLocal } from "./local";
import { useNow } from "./now";
import { loadPapers, paperStore } from "./send";

const NOTHING: string[] = [];
/** What Kavya changes shows at once (src/lib/live.ts): a session that starts, an OPD that is cancelled, papers accepted. */
const LIVE = [["clinic"], ["next", "my-today"], ["next", "my-opd-day"], ["next", "reflections"], ["home"], ["config"]] as const;
/** Everything the day is worked out from, once, for Today, the OPD day, papers and sessions. */
export function useDay(enabled = true) {
  const today = useClinicToday(enabled);
  // Undo for Leave goes away on the minute.
  const now = useNow(today.data?.sessions.map((s) => s.mine?.leaveUndoUntil).filter((x): x is string => !!x).sort().at(-1));
  useLive(LIVE);
  const monday = mondayOf(now.today);
  const week = useClinicWeek(monday);
  const after = useClinicWeek(addDays(monday, 7));
  const opd = useOpd();
  const visits = useMyVisits();
  const leave = useLeave();
  const life = useOpdLife(enabled);
  const reflections = useReflections(enabled);
  const question = useOpenQuestion(enabled);
  const local = useLocal();
  const packs = paperStore.use((s) => s.packs);
  React.useEffect(() => void loadPapers(), []);
  // What to bring belongs to the next OPD day.
  const next = (opd.data?.visits ?? []).filter((v) => v.date >= now.today && v.status !== "leave").sort((a, b) => a.date.localeCompare(b.date))[0]?.date ?? "";
  const info = useOpdInfo(next, enabled && !!next);
  const bring = info.data?.ready ? info.data.bring : NOTHING;
  const list = React.useMemo<Thing[]>(
    () => things({ now, today: today.data, weeks: [week.data, after.data], opd: opd.data, visits: visits.data, life: life.data, leaves: leave.data?.requests ?? [], reflections: reflections.data, question: question.data, local, packs, bring }),
    [now, today.data, week.data, after.data, opd.data, visits.data, life.data, leave.data, reflections.data, question.data, local, packs, bring],
  );
  const sessions = React.useMemo(() => {
    const all = new Map<string, ClinicSession>();
    for (const s of [...(leave.data?.upcoming ?? []), ...[week.data, after.data].flatMap((w) => w?.days.flatMap((d) => d.sessions) ?? []), ...(today.data?.sessions ?? [])]) all.set(s.id, s);
    return all;
  }, [leave.data, week.data, after.data, today.data]);
  const main = [today, opd, week];
  const missing = main.find((q) => q.data === undefined);
  return {
    now,
    list,
    /** Every session this phone knows, by its id. */
    sessions,
    cards: React.useMemo(() => deck(list, now), [list, now]),
    bring,
    info: info.data,
    local,
    packs,
    today: today.data,
    opd: opd.data,
    visits: visits.data,
    leave: leave.data,
    reflections: reflections.data,
    question: question.data?.open ?? null,
    life: life.data,
    /** A read the cards can not do without, while it is not there. */
    missing,
    updatedAt: Math.min(...main.map((q) => q.dataUpdatedAt || Infinity)),
    stale: main.some((q) => q.isError && q.data !== undefined),
    refetch: () => Promise.all([today, week, after, opd, visits, leave, life, reflections, question, ...(next ? [info] : [])].map((q) => q.refetch())),
  };
}
export type Day = ReturnType<typeof useDay>;
