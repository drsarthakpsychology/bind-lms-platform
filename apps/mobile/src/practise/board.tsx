import { SochSpot, useSochHere } from "@/soch";
import { sochLines, sochStreakPlace } from "@/soch/places";
import { useQueryClient } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { Check, Crown, Moon, TrendingUp, Users } from "lucide-react-native";
import * as React from "react";
import { View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from "react-native-reanimated";

import { AdminLeaderboardScreen } from "@/admin/screens/leaderboard";
import { messageOf } from "@/api/errors";
import { useMe } from "@/api/queries";
import { api } from "@/auth";
import { Block, BlockGrid, BlockLink, Row, RowList, Screen, Section, Sheet, Skeleton, SkeletonGroup, StillTrying, SwitchRow, T, TabRow } from "@/ds";
import { toast } from "@/ds/toast";
import { Enter, ProgressFill, RollingNumber, springs, useFirstActive } from "@/motion";
import { QuietError } from "@/screens/me/parts";
import { fonts, layout, space, useTheme } from "@/theme";
import { isSoon, readQuery, useRead } from "./api";
import type { PointsBoard, PointsRow } from "./contract";
import { RankUp, useRankUp } from "./rank-up";
import { SoonState } from "./soon";

/**
 * The leaderboard (the website's /leaderboard, GET /leaderboards/points).
 * Mine first: points this week, all time, days in a row. Then one board with
 * three tabs. The first three stand on towers, one block for every ten points,
 * so the towers grow through the week; after them only me and the people beside
 * me. All three tabs come in one answer, so a tab answers at once.
 */
const PATH = "/leaderboards/points";

/** One square of a tower or of the week: it drops into its place on a spring. Reduce Motion: it is simply there. */
function Drop({ i, style, children }: { i: number; style: ViewStyle; children?: React.ReactNode }) {
  const reduce = useReducedMotion();
  const seen = useFirstActive();
  const v = useSharedValue(reduce ? 1 : 0);
  React.useEffect(() => {
    if (!reduce && !seen) return;
    v.set(reduce ? 1 : withDelay(140 + i * 40, withSpring(1, springs.snappy)));
  }, [reduce, seen, i, v]);
  const move = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 2), transform: [{ translateY: (1 - v.value) * -14 }, { scale: 0.6 + v.value * 0.4 }] }));
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}

const DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SAY = { done: "done", rest: "rest day", missed: "missed", today: "today", later: "to come" } as const;

/** Under the days in a row: what today still needs, never a warning. */
export function streakWords(s: PointsBoard["streak"]): string {
  if (s.days === 0) return "Study, a class or an OPD day starts it.";
  if (s.todayDone) return "Today is done.";
  return s.restLeft ? "Today is still open. One rest day a week is free." : "Today is still open.";
}

/** This week as seven squares. One missed day a week is a rest day, so it never looks like a failure. */
function WeekStrip({ s }: { s: PointsBoard["streak"] }) {
  const c = useTheme();
  return (
    <View accessible accessibilityLabel={s.week.map((d, i) => `${DAY[i]} ${SAY[d.state]}`).join(", ")} style={{ flexDirection: "row", gap: 6 }} testID="week-strip">
      {s.week.map((d, i) => {
        const box: ViewStyle = { height: 32, borderRadius: 7, alignItems: "center", justifyContent: "center", backgroundColor: d.state === "done" ? c.brand : d.state === "rest" || d.state === "today" ? c.bg : c.hairline, borderWidth: d.state === "today" ? 2 : 0, borderColor: c.accent };
        return (
          <View key={d.day} style={{ flex: 1, gap: 4 }}>
            {d.state === "done" ? (
              <Drop i={i} style={box}>
                <Check size={16} color={c.onBrand} strokeWidth={3} />
              </Drop>
            ) : (
              <View style={box}>{d.state === "rest" ? <Moon size={16} color={c.accent} /> : null}</View>
            )}
            <T v="caption" center tone={d.state === "today" ? "ink" : "muted"}>
              {DAY[i]![0]}
            </T>
          </View>
        );
      })}
    </View>
  );
}

const place = (n: number) => (n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`);
const sayRow = (r: PointsRow, unit: string) => `${r.rank ? `${place(r.rank)}. ` : ""}${r.name}${r.me ? " (you)" : ""}, ${r.points}${unit === "%" ? " percent" : " points"}`;

/** One of the first three, on one block for every ten points. */
function Tower({ r, unit, at }: { r: PointsRow; unit: string; at: number }) {
  const c = useTheme();
  const top = r.rank === 1;
  const n = Math.max(1, Math.min(10, Math.round(r.points / 10)));
  const numeral = { fontFamily: fonts.big, fontSize: top ? 34 : 24, lineHeight: top ? 38 : 28, color: c.ink };
  return (
    <View testID={r.me ? "board-you" : undefined} accessible accessibilityLabel={sayRow(r, unit)} style={{ flex: 1, gap: space[2], alignItems: "center" }}>
      {Number.isInteger(r.points) ? (
        <RollingNumber value={r.points} suffix={unit} cap={1.2} style={numeral} />
      ) : (
        <T num maxFontSizeMultiplier={1.2} style={numeral}>
          {r.points}
        </T>
      )}
      <View style={{ alignSelf: "stretch", flexDirection: "column-reverse", gap: 3 }}>
        {Array.from({ length: n }, (_, b) => (
          <Drop key={b} i={b + at * 2} style={{ height: 14, borderRadius: 4, backgroundColor: top ? c.brand : c.areas.practise.wash, borderWidth: top ? 0 : 1.5, borderColor: c.accent }} />
        ))}
      </View>
      <View style={{ alignItems: "center" }}>
        <T v="bodyStrong" center tone={r.me ? "link" : "ink"} numberOfLines={2}>
          {r.me ? "You" : r.name}
        </T>
        <T v="caption" tone="muted" center>
          {r.note ?? place(r.rank ?? 1)}
        </T>
      </View>
    </View>
  );
}

function Line({ r, unit, i }: { r: PointsRow; unit: string; i: number }) {
  const c = useTheme();
  const fg = r.me ? c.onBrand : c.ink;
  return (
    <Enter i={i + 3}>
      <View testID={r.me ? "board-you" : undefined} accessible accessibilityLabel={sayRow(r, unit)} style={{ minHeight: layout.row, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4], paddingVertical: space[2], borderRadius: layout.radiusLg, backgroundColor: r.me ? c.brand : c.card }}>
        {r.rank !== null ? (
          <T v="bodyStrong" num style={{ minWidth: 28, color: fg, fontFamily: fonts.big }}>
            {r.rank}
          </T>
        ) : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="bodyStrong" style={{ color: fg }}>
            {r.me ? `${r.name} (you)` : r.name}
          </T>
          {r.note ? (
            <T v="caption" style={{ color: r.me ? c.onBrand : c.muted }}>
              {r.note}
            </T>
          ) : null}
        </View>
        <T v="bodyStrong" num style={{ color: fg, fontFamily: fonts.big }}>
          {`${r.points}${unit}`}
        </T>
      </View>
    </Enter>
  );
}

function Rows({ rows, unit }: { rows: PointsRow[]; unit: string }) {
  const c = useTheme();
  const first = rows.slice(0, 3).filter((r) => r.rank !== null && r.rank <= 3);
  const rest = rows.slice(first.length);
  const steps = [first[1], first[0], first[2]].filter((r): r is PointsRow => !!r);
  return (
    <View style={{ gap: space[4] }}>
      <View testID="board-podium" style={{ flexDirection: "row", alignItems: "flex-end", gap: space[3] }}>
        {steps.map((r, i) => (
          <Tower key={i} r={r} unit={unit} at={i} />
        ))}
      </View>
      {rest.length ? (
        <View style={{ gap: 6 }}>
          {rest.map((r, i) => (
            <React.Fragment key={i}>
              {r.gap ? (
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row", justifyContent: "center", gap: 4, paddingVertical: 4 }}>
                  {[0, 1, 2].map((d) => (
                    <View key={d} style={{ width: 6, height: 6, borderRadius: 2, backgroundColor: c.muted }} />
                  ))}
                </View>
              ) : null}
              <Line r={r} unit={unit} i={i} />
            </React.Fragment>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Before anyone has points: three empty places, waiting. */
function Waiting({ text }: { text: string }) {
  const c = useTheme();
  return (
    <View testID="board-empty" style={{ gap: space[4] }}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row", alignItems: "flex-end", gap: space[3] }}>
        {[2, 3, 1].map((n) => (
          <View key={n} style={{ flex: 1, gap: 3 }}>
            {Array.from({ length: n }, (_, b) => (
              <View key={b} style={{ height: 14, borderRadius: 4, backgroundColor: c.hairline }} />
            ))}
          </View>
        ))}
      </View>
      <T>{text}</T>
    </View>
  );
}

function PointsSheet({ open, onClose, d }: { open: boolean; onClose: () => void; d: PointsBoard }) {
  return (
    <Sheet open={open} onClose={onClose} title="How points work" testID="points-sheet">
      <View style={{ gap: space[5] }}>
        {d.me.parts.map((p, i) => (
          <View key={p.key} accessible accessibilityLabel={`${p.title}: ${p.points} of ${p.max} this week. ${p.line}`} style={{ gap: space[1] }}>
            <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: space[3] }}>
              <T v="bodyStrong" style={{ flex: 1 }}>
                {p.title}
              </T>
              <T v="small" num>
                {`${p.points} of ${p.max}`}
              </T>
            </View>
            <T v="small" tone="muted">
              {p.line}
            </T>
            <ProgressFill pct={(p.points / p.max) * 100} height={6} delay={200 + i * 60} />
          </View>
        ))}
        <View style={{ gap: space[1] }}>
          {d.notes.map((n) => (
            <T key={n} v="small">
              {n}
            </T>
          ))}
        </View>
      </View>
    </Sheet>
  );
}

const WIN_ICON = { week: Crown, improved: TrendingUp, teams: Users } as const;

/** Drawn from one answer; the parts below the tabs change with the tab, nothing is asked again. */
export function PointsView({ d, onHide }: { d: PointsBoard; onHide: (hide: boolean) => void }) {
  const c = useTheme();
  const [tab, setTab] = React.useState<PointsBoard["boards"][number]["id"]>("week");
  const [how, setHow] = React.useState(false);
  const streakPlace = sochStreakPlace(d.streak);
  const soch = useSochHere() ? streakPlace : null;
  const board = d.boards.find((b) => b.id === tab) ?? d.boards[0];
  const myPlace = d.boards.find((b) => b.id === "week")?.rows.find((r) => r.me)?.rank ?? null;
  // Climbed since the last look, this week: said once. The Monday of the week keeps last week's place out of it.
  const up = useRankUp("week", d.streak.week[0]?.day, myPlace);
  return (
    <>
      <BlockGrid testID="points-tiles">
        <Block tone="blue" label="This week" big={String(d.me.week)} note={`of ${d.me.weekMax}`} testID="points-week">
          <ProgressFill pct={(d.me.week / d.me.weekMax) * 100} height={6} delay={300} color={c.onBrand} track="rgba(255,255,255,0.28)" />
        </Block>
        <Block label="All time" big={String(d.me.allTime)} note="every week added up" testID="points-all" />
        <Block wide label="Days in a row" big={String(d.streak.days)} note={soch === "rest" ? sochLines("rest")[0] : streakWords(d.streak)} testID="points-streak">
          {soch ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
              <SochSpot place={soch} size={72} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <WeekStrip s={d.streak} />
              </View>
            </View>
          ) : (
            <WeekStrip s={d.streak} />
          )}
        </Block>
        <BlockLink label="How points work" onPress={() => setHow(true)} testID="points-how" />
      </BlockGrid>
      <PointsSheet open={how} onClose={() => setHow(false)} d={d} />

      {board ? (
        <View style={{ gap: space[5] }}>
          <TabRow tabs={d.boards.map((b) => ({ id: b.id, name: b.name }))} value={board.id} onChange={setTab} />
          <View key={board.id} style={{ gap: space[5] }} testID={`board-${board.id}`}>
            <T v="small" tone="muted">
              {board.about}
            </T>
            {board.rows.length ? <Rows rows={board.rows} unit={board.id === "improved" ? "%" : ""} /> : <Waiting text={board.empty} />}
            {board.id === "week" ? <RankUp key={up} places={up} /> : null}
            {board.line ? (
              <T v="bodyStrong" testID="board-line">
                {board.line}
              </T>
            ) : null}
          </View>
        </View>
      ) : (
        <T testID="board-none">{d.batch ? "The leaderboard opens when more students join your batch." : "The leaderboard is for running batches. Your own points and days still count here."}</T>
      )}

      {d.winners.length ? (
        <Section title="Last week's winners">
          <RowList>
            {d.winners.map((w) => {
              const Icon = WIN_ICON[w.id];
              return <Row key={w.id} testID={`winner-${w.id}`} icon={<Icon size={20} color={c.accent} />} title={w.names.join(", ")} meta={w.label} />;
            })}
          </RowList>
        </Section>
      ) : null}

      {d.me.canHide && d.batch ? (
        <Section title="More">
          <RowList>
            <SwitchRow testID="board-name" title="Show my name" meta={d.me.hidden ? 'Your batch sees "A classmate"' : "Your batch sees your first name and initial"} value={!d.me.hidden} onChange={(on) => onHide(!on)} />
          </RowList>
        </Section>
      ) : null}
    </>
  );
}

function BoardSkeleton() {
  return (
    <SkeletonGroup gap={space[2] + 2} testID="board-skeleton" label="Loading the leaderboard">
      <View style={{ flexDirection: "row", gap: space[2] + 2 }}>
        {[0, 1].map((i) => (
          <View key={i} style={{ flex: 1 }}>
            <Skeleton h={124} r={layout.radiusLg} />
          </View>
        ))}
      </View>
      <Skeleton h={176} r={layout.radiusLg} />
      <Skeleton h={56} r={layout.radiusLg} />
    </SkeletonGroup>
  );
}

function StudentBoard() {
  const qc = useQueryClient();
  const q = useRead<PointsBoard>(PATH);
  const d = q.data;
  const key = readQuery<PointsBoard>(PATH).queryKey;
  // The switch moves at once; it goes back, with a line, if it was not saved.
  const hide = async (hidden: boolean) => {
    const set = (h: boolean) => qc.setQueryData<PointsBoard>(key, (o) => (o ? { ...o, me: { ...o.me, hidden: h } } : o));
    set(hidden);
    try {
      await api.put<{ hidden: boolean }>(PATH, { hideName: hidden });
    } catch (e) {
      set(!hidden);
      toast.show(messageOf(e));
    }
  };
  return (
    <Screen testID="board" title="Leaderboard" lead={d ? [d.batch, d.weekLine].filter(Boolean).join(". ") : undefined} gap={space[6]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Stack.Screen options={{ title: "" }} />
      {d ? (
        <PointsView d={d} onHide={(h) => void hide(h)} />
      ) : q.isError ? (
        isSoon(q.error) ? <SoonState web="/leaderboard" /> : <QuietError what="the leaderboard" error={q.error} onRetry={() => void q.refetch()} />
      ) : (
        <>
          <BoardSkeleton />
          <StillTrying failed={q.failureCount > 0} />
        </>
      )}
    </Screen>
  );
}

/** Students see their batch; anyone who runs the school sees every student. */
export function BoardScreen() {
  const role = useMe().data?.role;
  return role && role !== "student" && role !== "alumni" ? <AdminLeaderboardScreen /> : <StudentBoard />;
}
