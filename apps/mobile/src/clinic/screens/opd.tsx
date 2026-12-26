import { useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Moon, Sun } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { ConfirmSheet } from "@/admin/kit";
import { messageOf } from "@/api/errors";
import { BackBar, BlockLink, OwnHeader, Button, Label, pebbleShape, QuietEmpty, Screen, Skeleton, SkeletonCard, SkeletonGroup, Stone, T, toast, WaitingForInternet } from "@/ds";
import { waitsForInternet } from "@/api/online";
import { haptic } from "@/lib/haptics";
import { Press, ProgressRing, RollingNumber } from "@/motion";
import { AreaProvider, space, useTheme } from "@/theme";
import { clinicCalls, clinicKeys, useOpd } from "../api";
import { ClinicLoaded } from "../loaded";
import type { Batch, OpdPage } from "../contract";
import { api } from "@/auth";
import { BATCH_NAME, casesLine, inIndia, istParts, minutesOf, pct, rangeLabel, relDay, todayIST, visitsNeeded } from "../logic";
import { DEFAULT_TIMES, timesLine, useMyTeam } from "../teams";
import { Line, StoneList, VisitPill } from "../ui";
import { useMyRound } from "../rounds";
import type { OpdVisitRound } from "../safe";
import { go } from "@/api/prefetch";
import { namesLine, PLAN_WORDS } from "../plan";
import { travelWords } from "../opd-day";
import { Closed, OpdDayCard, opdDayData } from "../opd-day-card";
import { formView } from "../opd-form-logic";
import { TellAdmin } from "../tell-admin";
import { WholeSchedule } from "../whole-schedule";
import { OpdForm, OpdFormGate, StepFooter, type StepBar } from "../opd-form";
import { PlanPart } from "./plan-part";
import { PrefPart, PrefSaveFooter, type PrefSaveBar } from "./pref-part";
import { SchedulePart } from "./schedule-part";
import { TeamPart } from "./team-part";
import type { ClinicBatchTimes } from "@/api/contract";

/** Morning or Evening, chosen once: two soft pebbles that squish under the thumb. */
function BatchChoice({ onPick, times }: { onPick: (b: Batch) => void; times: ClinicBatchTimes }) {
  const c = useTheme();
  const card = (b: Batch, Icon: typeof Sun, when: string, i: number) => (
    <Press
      key={b}
      testID={`batch-${b}`}
      accessibilityRole="button"
      accessibilityLabel={`${BATCH_NAME[b]} batch, ${when}`}
      feel="select"
      onPress={() => onPick(b)}
      scale={0.95}
      squish
      style={{ flex: 1 }}
      innerStyle={[{ minHeight: 140, padding: space[4], gap: space[1], justifyContent: "flex-end", backgroundColor: c.card }, pebbleShape(i)]}
    >
      <Icon size={26} color={c.ink} strokeWidth={1.9} />
      <T v="h2">{BATCH_NAME[b]}</T>
      <T v="small" tone="muted">
        {when}
      </T>
    </Press>
  );
  return (
    <View style={{ gap: space[2] }}>
      <Label>Pick a time of day for OPD</Label>
      <T v="small" tone="muted" style={{ paddingHorizontal: space[1] }}>
        You choose once. After that, only the admin can change it.
      </T>
      <View style={{ flexDirection: "row", gap: space[3] }}>
        {card("morning", Sun, timesLine(times, "morning"), 0)}
        {card("evening", Moon, timesLine(times, "evening"), 1)}
      </View>
    </View>
  );
}

function VisitRow({ v }: { v: OpdVisitRound }) {
  const today = todayIST();
  const canSend = v.status === "to_log" || v.status === "today" || v.status === "unmarked";
  return (
    <Line testID={`visit-${v.id}`}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="bodyStrong">{relDay(v.date, today)}</T>
        <T v="small" tone="muted" num>
          {BATCH_NAME[v.batch]}, {inIndia(rangeLabel(v.start, v.end))}
          {v.status === "logged" && v.cases !== null ? ` · ${v.cases} ${v.cases === 1 ? "case" : "cases"}` : ""}
        </T>
        {v.guest && v.teamName ? (
          <T v="small" tone="muted" testID={`visit-${v.id}-with`}>
            With {v.teamName}
          </T>
        ) : null}
        {v.teamMateNames && v.teamMateNames.length ? (
          <T v="small" tone="muted" testID={`visit-${v.id}-mates`}>
            With {namesLine(v.teamMateNames)}
          </T>
        ) : null}
        {travelWords(v.travelsWith ?? []) ? <T v="small">{travelWords(v.travelsWith ?? [])}</T> : null}
        {v.note ? (
          <T v="small" tone="muted">
            {v.note}
          </T>
        ) : null}
      </View>
      {canSend ? <Button small kind="quiet" full={false} label={v.back ? "Send again" : "Send cases"} onPress={() => go(`/clinic/papers?day=${encodeURIComponent(v.id)}`)} testID={`visit-${v.id}-send`} /> : <VisitPill s={v.status} />}
    </Line>
  );
}

/** The round's place while its answer is on the way: one card, the shape of the preference form. */
function RoundSkeleton() {
  return (
    <SkeletonGroup label="Loading your OPD preference">
      <SkeletonCard h={132} />
    </SkeletonGroup>
  );
}

function OpdSkeleton() {
  return (
    <View style={{ gap: space[4] }}>
      <Skeleton h={136} r={12} />
      <Skeleton h={18} w="40%" />
      <Skeleton h={170} r={12} />
    </View>
  );
}

/** OPD: my batch (picked once), cases done of total, and my OPD days (cases are sent on ./papers.tsx). */
export function OpdScreen() {
  const q = useOpd();
  const team = useMyTeam();
  // OPD preference rounds: nothing new without a round (older server, or not switched on).
  const round = useMyRound();
  const rd = round.data?.ready ? round.data.round : null;
  // A published schedule (also while the next period's preferences are open: then both show).
  const published = !!(rd && round.data?.schedule);
  const asking = !!rd && rd.status !== "published";
  // While the preferences form is open its Save is pinned at the bottom: in reach without scrolling past the calendar.
  const [prefBar, setPrefBar] = React.useState<PrefSaveBar | null>(null);
  // The one OPD form's Back and Next, pinned the same way.
  const [formBar, setFormBar] = React.useState<StepBar | null>(null);
  // Until the round answer is in, neither the old one-time pick nor the old team part shows (no swap after).
  // Without any answer (offline, nothing saved) the old pick is never offered: a round may exist.
  const roundWait = round.isPending;
  const roundKnown = round.data !== undefined;
  const times = team.data?.times ?? DEFAULT_TIMES;
  const qc = useQueryClient();
  const [batch, setBatch] = React.useState<Batch | null>(null);
  const [busy, setBusy] = React.useState(false);
  const c = useTheme();
  const refresh = () => void qc.invalidateQueries({ queryKey: clinicKeys.all });
  const saveBatch = async (b: Batch) => {
    setBusy(true);
    try {
      await clinicCalls.setBatch(b);
      haptic.success();
      toast.show(`${BATCH_NAME[b]} saved`);
      setBatch(null);
      refresh();
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <AreaProvider area="home">
      <OwnHeader drags />
      <Screen area="home" safeTop top={<BackBar home="/home" />} title="My OPD days" footer={formBar ? <StepFooter bar={formBar} /> : prefBar ? <PrefSaveFooter bar={prefBar} /> : undefined} testID="clinic-opd" onRefresh={() => void Promise.all([q.refetch(), round.refetch(), team.refetch()])} refreshing={q.isRefetching}>
        <ClinicLoaded q={q} what="your OPD days" skeleton={<OpdSkeleton />}>
          {(p: OpdPage) => {
            const needed = visitsNeeded(p.total, p.done, p.casesPerVisit);
            // In an OPD team the days follow the team, not the cases left: no visits estimate.
            // Planned ahead (adaptive OPD): the planner gives the days, so no visits estimate and no one-time pick.
            const plan = p.plan ?? null;
            const av = plan?.availability;
            // The ONE OPD form (time, dates, more questions, review) replaces the separate round form whenever the server sends the plan.
            const oneForm = Boolean(av && (av.datesSet === false || av.canEdit || av.canEditDetails || av.locked));
            const inTeam = Boolean(team.data?.ready && team.data.team) || published || !!plan;
            // The day that matters now is the card on top; the lists hold the others.
            const now = istParts(api.serverNow());
            const day = opdDayData(p.visits as OpdVisitRound[], todayIST(api.serverNow()), minutesOf(now.time));
            const rows = p.visits.filter((v) => v.id !== day?.id);
            const mustFill = Boolean(oneForm && av && formView(av, round.data) === "fill");
            const toLog = rows.filter((v) => v.status === "to_log");
            const coming = rows.filter((v) => v.status === "upcoming" || v.status === "today");
            const past = rows.filter((v) => !["upcoming", "today", "to_log"].includes(v.status)).reverse();
            return (
              <View style={{ gap: space[5] }}>
                {mustFill && av ? (
                  <OpdFormGate round={round} team={team} skeleton={<RoundSkeleton />}>
                    <OpdForm key={av.editableFrom} a={av} round={round.data ?? null} team={team.data?.ready ? team.data : null} pin={setFormBar} />
                  </OpdFormGate>
                ) : null}
                {asking && !oneForm ? (
                  <PrefPart key={rd!.id} data={round.data} pin={setPrefBar} />
                ) : null}
                {day ? (
                  <View style={{ gap: space[1] }}>
                    <OpdDayCard d={day} />
                    {day.travel.length ? <TellAdmin words="Not right? Tell the admin" /> : null}
                  </View>
                ) : plan ? (
                  <PlanPart plan={{ ...plan, schedule: [], updates: [] }} />
                ) : null}
                {!p.batch && roundKnown && !rd && !plan ? <BatchChoice onPick={setBatch} times={times} /> : null}
                {toLog.length ? (
                  <View style={{ gap: space[2] }}>
                    <Label>Cases to send</Label>
                    <StoneList>
                      {toLog.map((v) => (
                        <VisitRow key={v.id} v={v} />
                      ))}
                    </StoneList>
                  </View>
                ) : null}
                <View style={{ gap: space[2] }}>
                  <Label>{day ? "Coming up" : "My OPD days"}</Label>
                  {!p.visits.length ? (
                    <QuietEmpty sketch="calendar" title="No OPD days yet" body="Your OPD days show here once the admin publishes the timetable." />
                  ) : coming.length ? (
                    <StoneList>
                      {coming.map((v) => (
                        <VisitRow key={v.id} v={v} />
                      ))}
                    </StoneList>
                  ) : (
                    <QuietEmpty sketch="calendar" title="No more OPD days for now" body="New days show here when the admin adds them." />
                  )}
                </View>
                {past.length ? (
                  <View style={{ gap: space[2] }}>
                    <Label>Done</Label>
                    <StoneList>
                      {past.map((v) => (
                        <VisitRow key={v.id} v={v} />
                      ))}
                    </StoneList>
                  </View>
                ) : null}
                <Stone pad={space[5]} testID="opd-cases" onPress={() => go("/clinic/papers")} accessibilityLabel={`${casesLine(p.done, p.total, p.extras)}. Opens My cases`}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: space[5] }}>
                    <View style={{ alignItems: "center", justifyContent: "center" }}>
                      <ProgressRing pct={pct(p.done, p.total) ?? 0} size={104} stroke={9} color={c.accent} track={c.dark ? c.fieldTint : c.hairline} label={casesLine(p.done, p.total, p.extras)}>
                        <RollingNumber v="h1" value={p.done} />
                      </ProgressRing>
                    </View>
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <T v="h3" num testID="opd-cases-line">
                        {casesLine(p.done, p.total, p.extras)}
                      </T>
                      {plan?.cases.offline ? (
                        <T v="small" tone="muted" num testID="opd-offline">
                          {PLAN_WORDS.offline(plan.cases.offline)}
                        </T>
                      ) : null}
                      {p.done >= p.total ? (
                        <T v="small" tone="muted">
                          All your cases are done.
                        </T>
                      ) : inTeam ? null : (
                        <T v="small" tone="muted" num testID="opd-visits-left">
                          {`About ${needed} more ${needed === 1 ? "visit" : "visits"} at ${p.casesPerVisit} a visit`}
                        </T>
                      )}
                      {p.batch ? (
                        <T v="small" tone="muted" testID="opd-batch">
                          {BATCH_NAME[p.batch]}, {timesLine(times, p.batch)}{p.batchLocked ? ". Ask the admin to change it." : ""}
                        </T>
                      ) : null}
                    </View>
                    <ChevronRight size={18} color={c.muted} />
                  </View>
                </Stone>
                <View style={{ gap: space[2] }}>
                  {oneForm && !mustFill ? <BlockLink label="My OPD answers" onPress={() => go("/clinic/availability")} testID="opd-answers" /> : null}
                  <BlockLink label="Travel" onPress={() => go("/clinic/travel")} testID="opd-travel" />
                  {published ? (
                    <Closed title="My team and asking for a change" testID="opd-team-more">
                      <SchedulePart data={round.data} />
                    </Closed>
                  ) : roundWait ? (
                    // Without internet and nothing saved: say so once (the form above says it when it is open).
                    waitsForInternet(round) && !mustFill ? <WaitingForInternet onRetry={() => void round.refetch()} /> : null
                  ) : (
                    <TeamPart data={team.data} askHere={!oneForm} />
                  )}
                  {plan?.updates.length ? (
                    <Closed title="Changes to my days" testID="opd-changes">
                      <StoneList testID="opd-plan-changes">
                        {plan.updates.slice(0, 5).map((u) => (
                          <Line key={u.id || u.at + u.text}>
                            <T v="small" style={{ flex: 1 }}>
                              {u.text}
                            </T>
                          </Line>
                        ))}
                      </StoneList>
                    </Closed>
                  ) : null}
                  {plan?.schedule?.length ? (
                    <Closed title="See my days in a calendar" testID="opd-calendar">
                      <WholeSchedule days={plan.schedule} today={todayIST()} testID="opd-plan-whole" />
                    </Closed>
                  ) : null}
                </View>
              </View>
            );
          }}
        </ClinicLoaded>
        <ConfirmSheet
          open={!!batch}
          onClose={() => setBatch(null)}
          title={batch ? `${BATCH_NAME[batch]}, ${timesLine(times, batch)}?` : ""}
          body="You can pick only once. After this, only the admin can change it."
          confirm={batch ? `Yes, ${BATCH_NAME[batch].toLowerCase()}` : "Yes"}
          busy={busy}
          onConfirm={() => batch && void saveBatch(batch)}
          testID="batch-confirm"
        />
      </Screen>
    </AreaProvider>
  );
}
