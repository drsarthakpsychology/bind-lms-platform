import * as React from "react";

import type * as W from "@/api/contract";
import { BackBar, EmptyState, OwnHeader, Screen, Skeleton } from "@/ds";
import { LoadSwap } from "@/motion";
import { AreaProvider } from "@/theme";
import { useOpd } from "../api";
import { ClinicLoaded } from "../loaded";
import { addDays, daysBetween } from "../logic";
import { OpdForm, StepFooter, type StepBar } from "../opd-form";
import { useMyRound } from "../rounds";
import { useMyTeam } from "../teams";
import type { OpdPage } from "../contract";
import { NOT_SET_UP } from "./plan-part";

export const AVAIL_WORDS = {
  locked: "Choices are locked. Ask the admin to change.",
  long: (max: number) => `More than ${max} days in a row waits for the admin's OK.`,
  waits: (max: number) => `Saved. More than ${max} days in a row waits for the admin's OK.`,
  title: "My OPD answers",
  time: "Morning or evening?",
  away: "Dates you cannot come",
  once: "You can change this until the last day the admin set.",
  fixed: "Ask the admin to change it.",
  closed: "Dates away cannot be changed right now. Ask the admin if you need to.",
  noDates: "No OPD dates to mark yet.",
  pickTime: "Choose morning or evening.",
  saved: (editableFrom: string, today: string) => {
    const n = editableFrom ? daysBetween(today, editableFrom) : 0;
    return n > 0 ? `Saved. You can add dates you are away until ${n} ${n === 1 ? "day" : "days"} before.` : "Saved.";
  },
};

/** A stretch is picked inside the cohort's OPD dates (as the admin set them), from the first date that can still change. */
export const opdFirst = (a: Pick<W.ClinicOpdAvailability, "openDates" | "editableFrom">) => a.openDates.find((d) => !a.editableFrom || d >= a.editableFrom) ?? a.editableFrom;
export const opdLast = (a: Pick<W.ClinicOpdAvailability, "openDates" | "editableFrom">) => (a.openDates.length ? a.openDates[a.openDates.length - 1]! : addDays(a.editableFrom, 182));


/** What the Save button sends: the time of day only while it can still be set; dates away from the first editable date on. */
export function availabilityBody(a: W.ClinicOpdAvailability, d: { shift: W.ClinicOpdShift | null; away: string[] }, cohortId?: string | null): { body: W.ClinicOpdAvailabilityBody } | { error: string } {
  const body: W.ClinicOpdAvailabilityBody = cohortId ? { cohortId } : {};
  if (a.canEditDetails) {
    // Students answer only morning or evening; the internship length is the admin's (20 Dec 2026).
    if (!d.shift) return { error: AVAIL_WORDS.pickTime };
    body.shift = d.shift;
  }
  if (a.canEdit) body.away = d.away.filter((x) => !a.editableFrom || x >= a.editableFrom).sort();
  return { body };
}

/** The draft the calendar starts from (shared with the one OPD form). */
export { startDraft } from "../opd-form-logic";

/**
 * The OPD form screen: the ONE student OPD form (../opd-form), with Back and
 * Next (or Submit) pinned at the bottom so they are in reach without
 * scrolling past the calendar.
 */
export function AvailabilityScreen() {
  const q = useOpd();
  const round = useMyRound();
  const team = useMyTeam();
  const [bar, setBar] = React.useState<StepBar | null>(null);
  return (
    <AreaProvider area="home">
      <OwnHeader drags />
      <Screen area="home" safeTop plain top={<BackBar home="/clinic/opd" />} title={AVAIL_WORDS.title} testID="clinic-availability" onRefresh={() => void Promise.all([q.refetch(), round.refetch(), team.refetch()])} refreshing={q.isRefetching} footer={bar ? <StepFooter bar={bar} /> : undefined}>
        <ClinicLoaded q={q} what="your OPD form" skeleton={<Skeleton h={320} r={12} />}>
          {(p: OpdPage) =>
            p.plan ? (
              <LoadSwap ready={!round.isPending && !team.isPending} skeleton={<Skeleton h={320} r={12} />}>
                <OpdForm key={p.plan.availability.editableFrom} a={p.plan.availability} round={round.data ?? null} team={team.data?.ready ? team.data : null} pin={setBar} />
              </LoadSwap>
            ) : (
              <EmptyState mood="soon" title={NOT_SET_UP.title} body={NOT_SET_UP.body} testID="avail-off" />
            )
          }
        </ClinicLoaded>
      </Screen>
    </AreaProvider>
  );
}
