import { useQueryClient } from "@tanstack/react-query";
import { Minus, Moon, Plus, Sun } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { ConfirmSheet } from "@/admin/kit";
import { messageOf } from "@/api/errors";
import { useOffline } from "@/api/online";
import { BackBar, OwnHeader, Button, Field, FieldCard, IconButton, Label, pebbleShape, QuietEmpty, Screen, Sheet, Skeleton, SkeletonCard, SkeletonGroup, Stone, T, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Burst, LoadSwap, Press, ProgressRing, RollingNumber, useCelebrate } from "@/motion";
import { AreaProvider, space, useTheme } from "@/theme";
import { clinicCalls, clinicKeys, opdQuery, useOpd } from "../api";
import { ClinicLoaded } from "../loaded";
import { queueCaseCount, waitingCases } from "../log-queue";
import type { Batch, OpdPage, OpdVisit } from "../contract";
import { BATCH_NAME, casesLine, inIndia, isUnsent, pct, rangeLabel, relDay, todayIST, visitsNeeded } from "../logic";
import { DEFAULT_TIMES, timesLine, useMyTeam } from "../teams";
import { Line, Pill, StoneList, VisitPill } from "../ui";
import { useMyRound } from "../rounds";
import type { OpdVisitRound } from "../safe";
import { go } from "@/api/prefetch";
import { namesLine, PLAN_WORDS } from "../plan";
import { OpdForm, StepFooter, type StepBar } from "../opd-form";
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

/** The log for one visit: how many cases (0 allowed) or "I was absent", and a one-line note. */
function LogSheet({ visit, onClose, onDone, onKept }: { visit: OpdVisit | null; onClose: () => void; onDone: (papersDue: number) => void; /** No internet: the count is kept on the phone and sent later. */ onKept: () => void }) {
  const c = useTheme();
  const [n, setN] = React.useState(2);
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const offline = useOffline();
  const keep = () => {
    if (!visit) return;
    queueCaseCount({ assignmentId: visit.id, cases: n, note: note.trim() || undefined });
    setNote("");
    onKept();
  };
  const send = async (absent: boolean) => {
    if (!visit) return;
    if (offline && !absent) return keep();
    setBusy(true);
    setError(null);
    try {
      const r = await clinicCalls.logCases({ assignmentId: visit.id, cases: absent ? 0 : n, absent, note: note.trim() || undefined });
      setNote("");
      onDone(r.papersDue);
    } catch (e) {
      // The answer never came: the same count is kept and sent again (the server keeps one per day).
      if (!absent && isUnsent(e)) return keep();
      haptic.warn();
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  const step = (d: number) => {
    setN((x) => Math.max(0, Math.min(20, x + d)));
  };
  return (
    <Sheet open={!!visit} onClose={onClose} title={visit ? `Cases on ${relDay(visit.date, todayIST())}` : ""} testID="log-sheet">
      <View style={{ gap: space[4] }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[5] }} accessible accessibilityRole="adjustable" accessibilityLabel={`Cases taken: ${n}`} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}>
          <IconButton label="One less" onPress={() => step(-1)} testID="log-minus">
            <Minus size={24} color={c.ink} />
          </IconButton>
          <View style={{ minWidth: 72, alignItems: "center" }}>
            <RollingNumber v="display" value={n} />
            <T v="caption" tone="muted">
              {n === 1 ? "case" : "cases"}
            </T>
          </View>
          <IconButton label="One more" onPress={() => step(1)} testID="log-plus">
            <Plus size={24} color={c.ink} />
          </IconButton>
        </View>
        <Field label="Note (optional)" value={note} onChangeText={setNote} maxLength={140} placeholder="One line, for example: two follow ups" testID="log-note" />
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert">
            {error}
          </T>
        ) : null}
        <Button label={`Save ${n} ${n === 1 ? "case" : "cases"}`} busy={busy} onPress={() => send(false)} testID="log-save" />
        <Button kind="quiet" label="I was absent" disabled={busy} needsServer onPress={() => void send(true)} testID="log-absent" />
      </View>
    </Sheet>
  );
}

function VisitRow({ v, onLog }: { v: OpdVisitRound; onLog: () => void }) {
  const today = todayIST();
  const canLog = v.status === "to_log" || v.status === "today";
  const waiting = waitingCases.use((l) => l.find((x) => x.assignmentId === v.id)?.cases);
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
        {v.note ? (
          <T v="small" tone="muted">
            {v.note}
          </T>
        ) : null}
      </View>
      {waiting !== undefined ? <Pill tone="warn" testID={`visit-${v.id}-waiting`}>{`${waiting} ${waiting === 1 ? "case" : "cases"}, waiting to send`}</Pill> : canLog ? <Button small={v.status === "to_log"} kind={v.status === "to_log" ? "primary" : "text"} full={false} label="Log cases" onPress={onLog} testID={`visit-${v.id}-log`} /> : <VisitPill s={v.status} />}
    </Line>
  );
}

/** "Upload 2 case papers." after a case log. */
export const papersWord = (n: number): string => (n === 1 ? "Upload 1 case paper." : `Upload ${n} case papers.`);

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

/** OPD: my batch (picked once), cases done of total, my visit days and the case log after each one. */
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
  const [logging, setLogging] = React.useState<OpdVisit | null>(null);
  const [batch, setBatch] = React.useState<Batch | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [fire, setFire] = React.useState(0);
  const celebrate = useCelebrate();
  const c = useTheme();
  const next = q.data?.visits.find((v) => v.status === "today" || v.status === "upcoming");
  const due = q.data?.visits.filter((v) => v.status === "to_log").length ?? 0;
  const field = q.data ? (due ? <FieldCard title={due === 1 ? "1 visit to log" : `${due} visits to log`} meta="Log your cases below, the same day if you can." live /> : next ? <FieldCard title={`Next OPD: ${relDay(next.date, todayIST())}`} meta={`${BATCH_NAME[next.batch]}, ${inIndia(rangeLabel(next.start, next.end))}`} /> : null) : null;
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
      <OwnHeader />
      <Screen area="home" safeTop top={<BackBar home="/home" />} title="OPD cases" field={field} footer={formBar ? <StepFooter bar={formBar} /> : prefBar ? <PrefSaveFooter bar={prefBar} /> : undefined} testID="clinic-opd" onRefresh={() => void Promise.all([q.refetch(), round.refetch(), team.refetch()])} refreshing={q.isRefetching}>
        <ClinicLoaded q={q} what="your OPD cases" skeleton={<OpdSkeleton />}>
          {(p: OpdPage) => {
            const needed = visitsNeeded(p.total, p.done, p.casesPerVisit);
            // In an OPD team the days follow the team, not the cases left: no visits estimate.
            // Planned ahead (adaptive OPD): the planner gives the days, so no visits estimate and no one-time pick.
            const plan = p.plan ?? null;
            const av = plan?.availability;
            // The ONE OPD form (time, dates, more questions, review) replaces the separate round form whenever the server sends the plan.
            const oneForm = Boolean(av && (av.datesSet === false || av.canEdit || av.canEditDetails || av.locked));
            const inTeam = Boolean(team.data?.ready && team.data.team) || published || !!plan;
            const toLog = p.visits.filter((v) => v.status === "to_log");
            const coming = p.visits.filter((v) => v.status === "upcoming" || v.status === "today");
            const past = p.visits.filter((v) => !["upcoming", "today", "to_log"].includes(v.status)).reverse();
            return (
              <View style={{ gap: space[5] }}>
                {oneForm && av ? (
                  <LoadSwap ready={!roundWait && !team.isPending} skeleton={<RoundSkeleton />}>
                    <OpdForm key={av.editableFrom} a={av} round={round.data ?? null} team={team.data?.ready ? team.data : null} pin={setFormBar} />
                  </LoadSwap>
                ) : null}
                {roundWait || (asking && !oneForm) || published ? (
                  <LoadSwap ready={!roundWait} skeleton={<RoundSkeleton />}>
                    <View style={{ gap: space[5] }}>
                      {asking && !oneForm ? <PrefPart key={rd!.id} data={round.data} pin={setPrefBar} /> : null}
                      {published ? <SchedulePart data={round.data} /> : null}
                    </View>
                  </LoadSwap>
                ) : null}
                {plan ? <PlanPart plan={plan} /> : null}
                <Stone pad={space[5]} testID="opd-cases">
                  <View style={{ flexDirection: "row", alignItems: "center", gap: space[5] }}>
                    <View style={{ alignItems: "center", justifyContent: "center" }}>
                      <ProgressRing pct={pct(p.done, p.total) ?? 0} size={104} stroke={9} color={c.accent} track={c.dark ? c.fieldTint : c.hairline} label={casesLine(p.done, p.total)}>
                        <RollingNumber v="h1" value={p.done} />
                      </ProgressRing>
                      <Burst fire={fire} reach={64} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <T v="h3" num testID="opd-cases-line">
                        {casesLine(p.done, p.total)}
                      </T>
                      {p.extras ? (
                        <T v="small" tone="muted" num>
                          Includes {p.extras} extra {p.extras === 1 ? "case" : "cases"}
                        </T>
                      ) : null}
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
                  </View>
                </Stone>
                {!p.batch && roundKnown && !rd && !plan ? <BatchChoice onPick={setBatch} times={times} /> : null}
                {roundWait || published ? null : <TeamPart data={team.data} askHere={!oneForm} />}
                {toLog.length ? (
                  <View style={{ gap: space[2] }}>
                    <Label>Log your cases</Label>
                    <StoneList>
                      {toLog.map((v) => (
                        <VisitRow key={v.id} v={v} onLog={() => setLogging(v)} />
                      ))}
                    </StoneList>
                  </View>
                ) : null}
                <View style={{ gap: space[2] }}>
                  <Label>My OPD days</Label>
                  {!p.visits.length ? (
                    <QuietEmpty sketch="calendar" title="No OPD days yet" body="Your OPD days show here once the admin publishes the timetable." />
                  ) : coming.length ? (
                    <StoneList>
                      {coming.map((v) => (
                        <VisitRow key={v.id} v={v} onLog={() => setLogging(v)} />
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
                        <VisitRow key={v.id} v={v} onLog={() => setLogging(v)} />
                      ))}
                    </StoneList>
                  </View>
                ) : null}
                <LogSheet
                  visit={logging}
                  onClose={() => setLogging(null)}
                  onKept={() => {
                    setLogging(null);
                    haptic.success();
                    toast.show("Saved on this phone. It sends by itself when you are online.");
                  }}
                  onDone={(papersDue) => {
                    setLogging(null);
                    // Cases stated now need their papers: the toast offers the way there.
                    const say = (line: string) => (papersDue ? toast.show(`${line} ${papersWord(papersDue)}`, { action: { label: "Upload", onPress: () => go("/clinic/papers") } }) : toast.show(line));
                    // The new count comes from the server's own tally, then the ring fills and sparks.
                    void qc
                      .fetchQuery({ ...opdQuery, staleTime: 0 })
                      .then((next) => celebrate({ win: true, result: () => say(`Saved. ${casesLine(next.done, next.total)}`), particles: () => setFire((x) => x + 1) }))
                      .catch(() => say("Saved."))
                      .finally(refresh);
                  }}
                />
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
