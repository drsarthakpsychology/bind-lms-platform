import { Check, ChevronRight, Circle, Flame } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import type { QuestCard } from "@/api/contract";
import { outbox } from "@/api/outbox";
import { useHome, useMe, type HomeData } from "@/api/queries";
import { OpdDayCard, opdSendsNow } from "@/clinic/opd-day-card";
import { PrefPopup } from "@/clinic/pref-popup";
import { longDate } from "@/course-end/words";
import { BlockGrid, FieldCard, Jyo, LoadError, QuietEmpty, Row, RowList, Screen, Sheet, Skeleton, SkeletonGroup, StillTrying, Stone, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { OnceHint } from "@/lib/once";
import { Enter, PixelBurst, Press, ProgressRing, RollingNumber, Stamp } from "@/motion";
import { openTarget } from "@/nav/targets";
import { TabTop } from "@/nav/top";
import { layout, space, useAccent, useTheme } from "@/theme";
import { CantCome, CasesTile, CertificatesTile, ClassTile, DoubtsTile, LessonTile, OpdTile, PrefTile, ScanTile, TeamTile, UpdatesSlot } from "./tiles";
import { AssignmentsBlock } from "./assignments-block";
import { useTeamPage } from "@/clinic/team-page";
import { UpdatesBlock } from "@/clinic/team-updates-block";
import { useClinicTiles } from "./use-clinic";

/**
 * Today: tiles read at a glance (docs/DESIGN.md). The next OPD day, the next
 * class, the lesson to carry on with, cases, tasks, my team, updates, and
 * "I can't come". Scan shows only while a class is open. A student with no
 * clinic, a batch that has ended, and a lectures-only account each see only
 * what is theirs. Today's points and quests close the page.
 */

/**
 * A 28px ring: today's points against the goal. Fills from empty on arrival.
 * Once the goal is met the ring also carries a tick, so it reads as done even
 * before (or without) the fill animation.
 */
export function GoalRing({ pct, size = 28 }: { pct: number; size?: number }) {
  const c = useTheme();
  const a = useAccent();
  const done = pct >= 100;
  return (
    <ProgressRing pct={pct} size={size} stroke={4} delay={200} color={a.on ? a.deep : undefined} track={a.on ? a.wash : undefined}>
      {done ? (
        <View testID="goal-ring-done">
          <Check size={Math.round(size * 0.55)} color={c.ink} strokeWidth={3} />
        </View>
      ) : null}
    </ProgressRing>
  );
}

/** The goal-met burst plays once per day per app session, not on every visit to Home. */
const celebrated = new Set<string>();

function Today({ goal, quests, fresh }: { goal: NonNullable<HomeData["goal"]>; quests: QuestCard | null | undefined; /** A new student with no points yet. */ fresh: boolean }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const pct = Math.min(100, Math.round((goal.points / Math.max(1, goal.goal)) * 100));
  const hit = goal.points >= goal.goal;
  const doneCount = quests?.quests.filter((q) => q.done).length ?? 0;
  const questLine = quests ? (quests.done ? " · quests done" : ` · ${doneCount} of ${quests.quests.length} quests`) : "";
  const title = hit ? "Today's goal met" : `${Math.min(goal.points, goal.goal)} of ${goal.goal} points today`;
  const streak = streakLine(goal.streak, fresh);
  // A win (storyboard 4, goal met): once the ring has filled, a pixel burst pops from it with a success haptic and the title stamps.
  const [fire, setFire] = React.useState(0);
  React.useEffect(() => {
    const day = new Date().toDateString();
    if (!hit || celebrated.has(day)) return;
    const id = setTimeout(() => {
      celebrated.add(day);
      setFire((n) => n + 1);
      haptic.success();
    }, 900);
    return () => clearTimeout(id);
  }, [hit]);
  const line = (
    <>
      <View>
        <GoalRing pct={pct} />
        <PixelBurst fire={fire} reach={30} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        {reduce ? (
          <T v="bodyStrong" num>
            {title}
          </T>
        ) : hit ? (
          <Stamp fire={fire}>
            <T v="bodyStrong">{title}</T>
          </Stamp>
        ) : (
          <View accessible accessibilityLabel={title} style={{ flexDirection: "row", alignItems: "flex-end", flexWrap: "wrap" }}>
            <RollingNumber v="bodyStrong" value={Math.min(goal.points, goal.goal)} />
            <T v="bodyStrong" num>
              {` of ${goal.goal} points today`}
            </T>
          </View>
        )}
        {streak || questLine ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[1], flexWrap: "wrap" }}>
            {goal.streak > 0 ? <Flame size={16} color={c.warn} fill={c.warnBg} /> : null}
            <T v="small" tone="muted" num style={{ flexShrink: 1 }} testID="home-streak">
              {streak}
              {streak ? questLine : questLine.replace(/^ · /, "")}
            </T>
          </View>
        ) : null}
      </View>
    </>
  );
  const close = React.useCallback(() => setOpen(false), []);
  return (
    <View style={{ backgroundColor: c.card, borderRadius: layout.radiusLg, paddingHorizontal: space[4], overflow: "hidden" }}>
      {quests ? (
        <Press
          testID="home-today"
          accessibilityRole="button"
          accessibilityLabel={`Today: ${title}${streak ? `, ${streak}` : ""}. Open today's quests`}
          onPress={() => {
            setOpen(true);
          }}
          scale={0.98}
          innerStyle={{
            minHeight: 64,
            paddingVertical: space[3],
            flexDirection: "row",
            alignItems: "center",
            gap: space[3],
          }}
        >
          {line}
          <ChevronRight size={20} color={c.muted} />
        </Press>
      ) : (
        <View
          testID="home-today"
          style={{
            minHeight: 64,
            paddingVertical: space[3],
            flexDirection: "row",
            alignItems: "center",
            gap: space[3],
          }}
        >
          {line}
        </View>
      )}
      {quests ? (
        <Sheet open={open} onClose={close} title="Today's quests" testID="quests-sheet">
          <RowList bare>
            {quests.quests.map((q) => (
              <Row
                key={q.id}
                title={q.label}
                icon={q.done ? <Check size={20} color={c.ink} /> : <Circle size={20} color={c.muted} />}
                trailing={q.progress ?? (q.done ? "Done" : undefined)}
                onPress={
                  q.done
                    ? undefined
                    : () => {
                        setOpen(false);
                        openTarget(q.target);
                      }
                }
              />
            ))}
          </RowList>
          <T v="small" tone="muted" style={{ paddingTop: space[4] }}>
            {quests.xpEach} XP each. All three: {quests.xpBonus} XP more and {quests.spareBonus} spare hints.
          </T>
        </Sheet>
      ) : null}
    </View>
  );
}

/** "Couldn't save, retrying": shown only while the outbox cannot reach the server. */
function SaveLine() {
  const retrying = outbox.state.use((s) => s.retrying);
  if (!retrying) return null;
  return (
    <T v="small" tone="muted" accessibilityLiveRegion="polite" testID="home-save-line">
      Couldn't save, retrying. Your progress is kept on this phone.
    </T>
  );
}

/** Two grey tiles side by side. */
export function TwoUp({ h }: { h: number }) {
  return (
    <View style={{ flexDirection: "row", gap: space[2] + 2 }}>
      {[0, 1].map((i) => (
        <View key={i} style={{ flex: 1 }}>
          <Skeleton h={h} r={layout.radiusLg} />
        </View>
      ))}
    </View>
  );
}

/** The skeleton in the shape of the tiles, so the content lands where the blocks were. */
export function HomeSkeleton() {
  return (
    <SkeletonGroup gap={space[2] + 2} testID="home-skeleton">
      <Skeleton h={124} r={layout.radiusLg} />
      <Skeleton h={156} r={layout.radiusLg} />
      <TwoUp h={124} />
      <Skeleton h={68} r={layout.radiusLg} />
    </SkeletonGroup>
  );
}

/**
 * "6 days in a row". No "0 days in a row": a new student is told where points
 * come from, anyone else with no streak sees nothing.
 */
export function streakLine(days: number, fresh = false): string {
  if (days > 0) return `${days} day${days === 1 ? "" : "s"} in a row`;
  return fresh ? "Your first points come from the first lecture" : "";
}

/** "Morning", "Afternoon" or "Evening", by the phone's clock. */
export function dayPart(now = new Date()): string {
  const h = now.getHours();
  return h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening";
}

/** The greeting and the date. */
const TodayHead = React.memo(function TodayHead({ data, part }: { data: HomeData | undefined; /** "Morning", worked out by the screen on each of its renders, so the memo never keeps an old time of day. */ part: string }) {
  const me = useMe();
  const first = (me.data?.name ?? "").trim().split(/\s+/)[0];
  const hello = first ? `${part}, ${first}` : data && !data.welcomeBack ? "Welcome to VIBHA" : `Good ${part.toLowerCase()}`;
  return (
    <View style={{ gap: 2 }}>
      <T v="display" accessibilityRole="header" testID="home-greeting">
        {hello}
      </T>
      {/* The date line keeps its place while Home loads, so nothing moves when it lands. */}
      <T v="small" tone="muted" num>
        {data ? data.dateLine : " "}
      </T>
    </View>
  );
});

/**
 * Where assignments go on Today: what is due and by when, Submit from there,
 * marks when ready. The place for `<AssignmentsBlock />`
 * (screens/home/assignments-block.tsx), which loads and hides itself.
 */
export function AssignmentsSlot({ children }: { children?: React.ReactNode }) {
  return children ?? null;
}

/** A student at the clinic. What is next first: OPD, class, the lesson to carry on with; then assignments; then the rest. */
export function ClinicHome({ data }: { data: HomeData }) {
  const k = useClinicTiles();
  const updates = useTeamPage().data?.updates ?? [];
  const showOpd = k.doesOpd || !!k.nextOpd;
  // The first visit ever: the lesson is ready before the clinic is, so it is there to tap, in its place.
  if (k.loading)
    return (
      <>
        <Skeleton h={124} r={layout.radiusLg} />
        <BlockGrid testID="home-tiles">
          <LessonTile data={data} quiet wide />
        </BlockGrid>
        <TwoUp h={124} />
      </>
    );
  return (
    <>
      <BlockGrid testID="home-tiles">
        <PrefTile due={k.day?.prefDue} />
        {k.scan ? <ScanTile s={k.scan} /> : null}
        {k.opdDay ? <OpdDayCard d={k.opdDay} href="/clinic/opd" /> : showOpd ? <OpdTile next={k.nextOpd} team={k.team?.name ?? k.day?.nextOpd?.teamName ?? null} today={k.today} minute={k.minute} /> : null}
        {k.nextClass && k.nextClass.id !== k.scan?.id ? <ClassTile s={k.nextClass} today={k.today} wide={!showOpd} lead={!showOpd && !k.opdDay} /> : null}
        {/* One lime action: Scan, then Send cases on the OPD day, then the lesson. */}
        <LessonTile data={data} quiet={!!k.scan || opdSendsNow(k.opdDay)} />
      </BlockGrid>
      <AssignmentsSlot>
        <AssignmentsBlock />
      </AssignmentsSlot>
      {k.none ? null : (
        <BlockGrid testID="home-more">
          <UpdatesSlot note={k.day?.note}>{updates.length ? <UpdatesBlock updates={updates} /> : null}</UpdatesSlot>
          {showOpd && k.opd ? <CasesTile opd={k.opd} /> : null}
          {k.team ? <TeamTile team={k.team} /> : null}
          <CantCome left={k.day?.leavesLeft} />
        </BlockGrid>
      )}
    </>
  );
}

export const HomeView = React.memo(function HomeView({ data }: { data: HomeData }) {
  const me = useMe().data;
  const ended = me?.batchEnded === true;
  const lecturesOnly = !!me?.access?.lecturesOnly || me?.scope === "lectures_only";
  const { goal, welcomeBack } = data;
  return (
    <>
      {ended ? (
        <>
          <Stone testID="home-batch-ended">
            <View style={{ gap: 2 }}>
              <T v="h3">Your batch has ended</T>
              <T v="small" tone="muted">
                Lectures, resources and certificates stay open for you.
              </T>
            </View>
          </Stone>
          <BlockGrid testID="home-tiles">
            <LessonTile data={data} wide />
            <CertificatesTile />
            <DoubtsTile />
          </BlockGrid>
        </>
      ) : lecturesOnly ? (
        <>
          <BlockGrid testID="home-tiles">
            <LessonTile data={data} wide />
          </BlockGrid>
          <AssignmentsSlot>
            <AssignmentsBlock />
          </AssignmentsSlot>
          <BlockGrid>
            <CertificatesTile />
          </BlockGrid>
        </>
      ) : (
        <ClinicHome data={data} />
      )}
      {ended || lecturesOnly ? null : (
        <OnceHint id="home-first" testID="home-first">
          Your day is here. OPD and leave are in Clinic.
        </OnceHint>
      )}
      <SaveLine />
      {goal ? (
        <Enter i={6}>
          <Today goal={goal} quests={data.quests} fresh={!welcomeBack && goal.points <= 0} />
        </Enter>
      ) : null}
    </>
  );
});

/** A student added ahead: their first day, and that nothing is missed meanwhile. Nothing else is asked or shown until then. */
function StartsOn({ day }: { day: string }) {
  return (
    <Screen tab area="home" top={<TabTop />} testID="home-starts-on" gap={space[5]} field={<FieldCard testID="starts-on" title={`You start on ${longDate(day)}`} meta="Your place is ready. Lectures, classes and OPD open here on that day." />}>
      <Stone quiet>
        <View style={{ gap: space[2] }}>
          <T v="bodyStrong">Nothing counts before then.</T>
          <T tone="muted">No attendance, no leave, no OPD. You do not need to do anything until that day.</T>
        </View>
      </Stone>
    </Screen>
  );
}

export function HomeScreen() {
  const startsOn = useMe().data?.startsOn;
  return startsOn ? <StartsOn day={startsOn} /> : <HomeNow />;
}

function HomeNow() {
  const q = useHome();
  const empty = !!q.data && !q.data.step && !q.data.upNext.length && !q.data.allDone;
  return (
    <Screen tab area="home" top={<TabTop />} testID="home" field={<TodayHead data={q.data} part={dayPart()} />} gap={space[4]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      {q.data ? <HomeView data={q.data} /> : q.isError ? <LoadError what="your home screen" error={q.error} onRetry={() => void q.refetch()} /> : (
        <>
          <HomeSkeleton />
          <StillTrying failed={q.failureCount > 0} />
        </>
      )}
      {empty ? <QuietEmpty testID="home-empty" art={<Jyo pose="resting" size={64} />} title="Nothing here yet" body="Your first lecture appears here as soon as it opens." /> : null}
      <PrefPopup />
    </Screen>
  );
}
