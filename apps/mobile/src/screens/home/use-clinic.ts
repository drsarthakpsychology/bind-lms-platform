import { api } from "@/auth";
import { useClinicToday, useClinicWeek, useOpd } from "@/clinic/api";
import { istParts, minutesOf, mondayOf, todayIST } from "@/clinic/logic";
import { useMyTeam } from "@/clinic/teams";
import { opdDayData } from "@/clinic/opd-day-card";
import type { OpdVisitRound } from "@/clinic/safe";
import { doesOpd, nextClass, nextMonday, nextOpd, openToScan } from "./today-data";

/**
 * Everything the clinic tiles need, for Today and the Clinic tab. Every read
 * is the clinic's own query, loaded ahead and kept on the phone, so the tiles
 * are there at once and refresh quietly.
 */
export function useClinicTiles() {
  const now = api.serverNow();
  const today = todayIST(now);
  const monday = mondayOf(today);
  const day = useClinicToday();
  const opd = useOpd();
  const week = useClinicWeek(monday);
  const after = useClinicWeek(nextMonday(monday));
  const team = useMyTeam();
  const minute = minutesOf(istParts(now).time);
  const cls = nextClass(today, minute, day.data, [week.data, after.data]);
  const d = doesOpd(opd.data);
  // Cached days show at once; only the first ever visit waits, and then all the tiles arrive together.
  const first = (q: { isPending: boolean; fetchStatus: string }) => q.isPending && q.fetchStatus === "fetching";
  return {
    today,
    minute,
    day: day.data,
    opd: opd.data,
    week: week.data,
    team: team.data?.ready ? team.data.team : null,
    scan: openToScan(day.data),
    /** The OPD day card: the day that matters now and its one button. */
    opdDay: opdDayData((opd.data?.visits ?? []) as OpdVisitRound[], today, minute),
    nextOpd: nextOpd(today, minute, opd.data, day.data),
    nextClass: cls,
    doesOpd: d,
    /** Nothing at the clinic for this account: no OPD, no class, nothing today. */
    none: !!opd.data && !!week.data && !d && !cls && !day.data?.sessions.length,
    loading: first(day) || first(opd) || first(week),
    /** When the oldest of what is shown came from the server (0: nothing yet). */
    updatedAt: Math.min(...[day, opd, week].filter((q) => q.data !== undefined).map((q) => q.dataUpdatedAt), Number.MAX_SAFE_INTEGER),
    refreshing: day.isRefetching || opd.isRefetching,
    refetch: () => void Promise.all([day.refetch(), opd.refetch(), week.refetch(), after.refetch(), team.refetch()]),
  };
}
export type ClinicTiles = ReturnType<typeof useClinicTiles>;
