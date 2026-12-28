import { useQueryClient } from "@tanstack/react-query";
import { AskHere } from "@/screens/doubts/ask-here";
import { pushOnce } from "@/api/prefetch";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { ArrowLeft, ArrowRight, ChevronLeft, FileText, Play } from "lucide-react-native";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg from "react-native-svg";
import Animated from "react-native-reanimated";

import type { CompleteLectureResult, LectureDetail, Material } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { outbox } from "@/api/outbox";
import { keys, useLecture } from "@/api/queries";
import { api } from "@/auth";
import { Button, Label, OfflineLine, QuietEmpty, Skeleton, StillTrying, Stone, T, TabRow } from "@/ds";
import { layerShadow } from "@/ds/layers";
import { toast } from "@/ds/toast";
import { streakMoment } from "@/moments/host";
import { AssignmentPart } from "@/lecture/assignment";
import { TaskCard } from "@/lecture/task-card";
import { HandInSlot, type FooterAction } from "@/lecture/handin-ui";
import { useFullScreen } from "@/lecture/fullscreen";
import { ProtectedPlayer, clock } from "@/lecture/player";
import { countWatched } from "@/lecture/watched";
import { config } from "@/lib/config";
import { createStore } from "@/lib/store";
import { haptic } from "@/lib/haptics";
import { beats, DrawInk, Enter, Press, Reveal, StaggerList, StampMark, Swap, useFromRow, useLoadGate } from "@/motion";
import { askForNotices } from "@/screens/notice-ask";
import { Group, Tile } from "@/screens/learn/parts";
import { fixed, layout, space, useLightStatusBar, useTheme } from "@/theme";

type Tab = "about" | "materials" | "assignment";

const TICK = { t: "path", d: "M5,12.5 L10,17.5 L19,7" } as const;

/** "Mark as watched" after it worked: the same lime pill with a tick that draws itself on. */
function WatchedFace() {
  const c = useTheme();
  const ink = React.useMemo(() => ({ stroke: c.lime, sw: 3.5, single: true, rough: 0.5 }), [c.lime]);
  return (
    <View accessible accessibilityRole="text" accessibilityLabel="Watched" accessibilityLiveRegion="polite" testID="lecture-watched" style={{ minHeight: layout.primary, borderRadius: 999, backgroundColor: c.lime, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[2], paddingHorizontal: space[5] }}>
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.onLime, alignItems: "center", justifyContent: "center" }}>
        <Svg width={15} height={15} viewBox="0 0 24 24">
          <DrawInk k="lecture-watched-tick" shape={TICK} o={ink} delay={80} duration={240} />
        </Svg>
      </View>
      <T v="button" tone="onPrimary">
        Watched
      </T>
    </View>
  );
}

function sizeLabel(b: number | null): string {
  if (!b) return "";
  return b > 1_000_000 ? `${(b / 1_000_000).toFixed(1)} MB` : `${Math.round(b / 1000)} KB`;
}

function MaterialRows({ items, courseId }: { items: Material[]; courseId: string }) {
  if (!items.length) return <QuietEmpty title="No materials" body="This lecture has no files to read." />;
  return (
    <StaggerList style={{ gap: space[2] }}>
      {items.map((m) => (
        <Tile key={m.id} testID={`lecture-material-${m.id}`} icon={FileText} title={m.title} meta={[m.format?.toUpperCase(), sizeLabel(m.sizeBytes)].filter(Boolean).join(" · ") || undefined} onPress={() => pushOnce(`/material/${encodeURIComponent(m.id)}${courseId ? `?course=${encodeURIComponent(courseId)}` : ""}`)} />
      ))}
    </StaggerList>
  );
}

/** What comes after this lecture: a stone that grows into it. */
function UpNext({ next, onOpen }: { next: { id: string; title: string }; onOpen: () => void }) {
  const c = useTheme();
  return (
    <Group>
      <Label>Up next</Label>
      <Stone quiet testID="lecture-upnext" accessibilityLabel={`Up next: ${next.title}`} onPress={onOpen}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.card, alignItems: "center", justifyContent: "center" }}>
            <Play size={16} color={c.ink} fill={c.ink} />
          </View>
          <T v="bodyStrong" style={{ flex: 1 }}>
            {next.title}
          </T>
          <ArrowRight size={18} color={c.muted} />
        </View>
      </Stone>
    </Group>
  );
}

function LectureSkeleton({ failed }: { failed: boolean }) {
  return (
    <View style={{ padding: layout.gutter, gap: space[3] }}>
      <Skeleton w="90%" h={28} />
      <Skeleton w="50%" h={14} />
      <Skeleton h={40} r={12} style={{ marginTop: space[3] }} />
      <Skeleton h={16} />
      <Skeleton w="80%" h={16} />
      <Skeleton h={72} r={12} style={{ marginTop: space[3] }} />
      <StillTrying failed={failed} />
    </View>
  );
}

export function LectureScreen() {
  const c = useTheme();
  // The top is always black (video), so the clock and battery stay white in light mode too.
  useLightStatusBar();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const params = useLocalSearchParams<{ lessonId: string; tab?: string }>();
  const lessonId = String(params.lessonId ?? "");
  const q = useLecture(lessonId);
  const [tab, setTab] = React.useState<Tab>(params.tab === "assignment" ? "assignment" : "about");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const nextTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  // The next lecture to open once the notifications question closes.
  React.useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
    },
    [],
  );
  const lastSent = React.useRef(0);
  const last = React.useRef({ t: 0, d: 0 });
  const scroller = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  // The Assignment tab's hand-in button lives in the pinned footer.
  const [footer] = React.useState(() => createStore<{ action: FooterAction | null; owner: object | null }>({ action: null, owner: null }));
  const handIn = footer.use((x) => x.action);
  // A part leaving (during the tab swap) only clears the button if it is still its own.
  const setHandIn = React.useCallback((action: FooterAction | null, owner: object) => footer.set((s) => (action ? { action, owner } : s.owner === owner ? { action: null, owner: null } : {})), [footer]);
  const [dir, setDir] = React.useState<1 | -1>(1);
  const [openedAt] = React.useState(() => Date.now());
  // Full screen: the player stays where it is (no remount); everything around it is hidden.
  const fs = useFullScreen(!!q.data?.hasVideo);
  const navigation = useNavigation();
  React.useEffect(() => {
    // No swipe-back out of the lecture while the video fills the screen (Back leaves full screen first).
    // iPhone also puts its home line away over the video.
    navigation.setOptions({ gestureEnabled: !fs.full, autoHideHomeIndicator: fs.full });
  }, [navigation, fs.full]);

  const save = React.useCallback(
    (t: number, d: number) => {
      // Nothing moved since the last save: this phone may be the idle one, and another device further on.
      if (!d || t <= 0 || t === lastSent.current) return;
      lastSent.current = t;
      void outbox.add({ kind: "progress", payload: { lessonId, watched: Math.floor(t), duration: Math.floor(d), at: Date.now() } });
    },
    [lessonId],
  );
  const onTime = React.useCallback(
    (t: number, d: number, playing: boolean) => {
      last.current = { t, d };
      if (playing && Math.abs(t - lastSent.current) >= config.progressPingMs / 1000) save(t, d);
      if (!playing && t !== lastSent.current) save(t, d);
    },
    [save],
  );
  // Save where they stopped when leaving the screen.
  React.useEffect(
    () => () => {
      save(last.current.t, last.current.d);
      void qc.invalidateQueries({ queryKey: keys.home });
      void qc.invalidateQueries({ queryKey: keys.courses });
    },
    [save, qc],
  );

  const back = () => (router.canGoBack() ? router.back() : router.replace("/"));
  const go = (id: string) => router.replace(`/lecture/${encodeURIComponent(id)}`);

  const complete = async (l: LectureDetail) => {
    setBusy(true);
    try {
      const r = await api.post<CompleteLectureResult>(`/lectures/${encodeURIComponent(l.id)}/complete`);
      haptic.success();
      setDone(true);
      streakMoment.done();
      // The course page and Lectures list count it now, so their lines fill on the way back.
      countWatched(qc, l.courseId, l.id);
      void qc.invalidateQueries({ queryKey: keys.lecture(l.id) });
      void qc.invalidateQueries({ queryKey: keys.course(l.courseId) });
      void qc.invalidateQueries({ queryKey: keys.courses });
      // The notices question first; the next lecture opens when it closes (whatever the answer).
      const nextId = r.next?.id ?? null;
      const asking = await askForNotices(() => {
        // Let the sheet slide away first.
        if (nextId) nextTimer.current = setTimeout(() => go(nextId), beats.stats);
      });
      if (asking) return;
      // The next lecture opens once the tick has drawn and been seen.
      if (nextId) nextTimer.current = setTimeout(() => go(nextId), beats.stats);
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  const l = q.data;
  // The skeleton only after 120ms, then at least 380ms (no grey flash).
  const gate = useLoadGate(!!l || q.isError);
  const tabs: { id: Tab; name: string }[] = l
    ? [{ id: "about", name: "About" }, ...(l.materials.length && !l.hasVideo ? [{ id: "materials" as Tab, name: "Materials" }] : []), ...(l.assignment ? [{ id: "assignment" as Tab, name: l.assignment.kind ? "Your task" : "Assignment" }] : [])]
    : [];
  const watched = l ? l.progress.completed || done : false;
  const blockedByAssignment = !!l?.requiresAssignment && !l.assignment?.submission;
  const metaParts = l ? [l.courseTitle, l.durationSeconds ? `${Math.round(l.durationSeconds / 60)} min` : null].filter((x): x is string => !!x) : [];

  return (
    <View testID="lecture" style={{ flex: 1, backgroundColor: fixed.black }}>
      {/* Black band under the status bar, the way back, and the video edge to edge. */}
      <View style={fs.full ? { backgroundColor: fixed.black, flex: 1 } : { backgroundColor: fixed.black, paddingTop: insets.top }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 52, paddingLeft: space[3], paddingRight: layout.gutter, display: fs.full ? "none" : "flex" }}>
          <Press accessibilityRole="button" accessibilityLabel="Back" onPress={back} hitSlop={6} squish scale={0.9} innerStyle={{ width: 40, height: 40, borderRadius: 20, backgroundColor: fixed.videoButtonPressed, alignItems: "center", justifyContent: "center" }} testID="lecture-back">
            <ChevronLeft size={22} color={fixed.onVideo} />
          </Press>
          <T v="small" numberOfLines={1} style={{ color: fixed.onVideoMuted, flex: 1 }}>
            {l ? `${l.number ? `Lecture ${l.number} · ` : ""}Week ${l.week}` : " "}
          </T>
        </View>
        {l?.hasVideo ? (
          <ProtectedPlayer lessonId={lessonId} onTime={onTime} intro={{ number: l.number, week: l.week }} full={fs.full} onFull={fs.toggle} />
        ) : l ? (
          <View style={{ aspectRatio: 16 / 9, alignItems: "center", justifyContent: "center", padding: space[5] }}>
            <T center style={{ color: fixed.onVideo }}>
              This lecture has no video. Read the notes below.
            </T>
          </View>
        ) : (
          <View style={{ aspectRatio: 16 / 9 }} />
        )}
      </View>

      {/* The layer rises under the video. Kept mounted (a half-written answer survives), just out of the way in full screen. */}
      <View style={[{ flex: 1, display: fs.full ? "none" : "flex", marginTop: space[2], backgroundColor: c.bg, borderTopLeftRadius: layout.radiusLayer, borderTopRightRadius: layout.radiusLayer, overflow: "hidden" }, layerShadow(c)]}>
      <OfflineLine />
      {l && gate.phase === "content" ? (
        <Reveal style={{ flex: 1 }}>
          <ScrollView ref={scroller} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: layout.gutter, paddingTop: space[5], paddingBottom: space[7], gap: space[4], width: "100%", maxWidth: layout.readingWidth + layout.gutter * 2, alignSelf: "center" }}>
            <View style={{ gap: space[1] }}>
              {/* Opened from a lecture row: the title glides out of that row (nothing extra otherwise; the page already reveals). */}
              <FromTile title={l.title}>
                <T v={l.title.length > 34 ? "h2" : "h1"} accessibilityRole="header">
                  {l.title}
                </T>
              </FromTile>
              <View style={{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: 32 }}>
                {/* The stamp shows "Watched"; a screen reader hears the word in this line instead. */}
                <T v="small" tone="muted" num style={{ flex: 1 }} accessibilityLabel={watched ? [...metaParts, "Watched"].join(", ") : undefined}>
                  {(watched ? metaParts : [...metaParts, l.progress.watchedSeconds > 0 ? `Stopped at ${clock(l.progress.watchedSeconds)}` : null]).filter(Boolean).join(" · ")}
                </T>
                {/* Watched: a stamp on the page. It is pressed on when the lecture is marked just now; a lecture watched before shows it still. */}
                {watched ? <StampMark label="Watched" decorative fire={done ? 1 : 0} rotate={-3} testID="lecture-stamp" /> : null}
              </View>
            </View>
            <TabRow
              tabs={tabs}
              value={tab}
              onChange={(t) => {
                setDir(tabs.findIndex((x) => x.id === t) >= tabs.findIndex((x) => x.id === tab) ? 1 : -1);
                setTab(t);
              }}
            />
            <Swap k={tab} dir={dir} style={{ gap: space[5] }} testID="lecture-tab-body">
              {tab === "about" ? (
                <>
                  {l.description ? <T v="reading">{l.description}</T> : <T tone="muted">No notes for this lecture.</T>}
                  <AskHere place={{ at: "lecture", page: l.title, part: l.courseTitle, path: `/courses/${l.courseId}/lessons/${l.id}` }} />
                  {l.assignment && (l.assignment.kind || !l.assignment.submission) ? (
                    <Enter i={1}>
                      <TaskCard a={l.assignment} requires={l.requiresAssignment} now={openedAt} onOpen={() => { setDir(1); setTab("assignment"); scroller.current?.scrollTo({ y: 0, animated: true }); }} />
                    </Enter>
                  ) : null}
                  {l.materials.length && l.hasVideo ? (
                    <Enter i={2}>
                      <Group>
                        <Label>{`Materials · ${l.materials.length}`}</Label>
                        <MaterialRows items={l.materials} courseId={l.courseId} />
                      </Group>
                    </Enter>
                  ) : null}
                  {l.next ? (
                    <Enter i={3}>
                      <UpNext next={l.next} onOpen={() => go(l.next!.id)} />
                    </Enter>
                  ) : null}
                </>
              ) : null}
              {tab === "materials" ? <MaterialRows items={l.materials} courseId={l.courseId} /> : null}
              {tab === "assignment" ? (
                <HandInSlot.Provider value={setHandIn}>
                  <AssignmentPart lecture={l} />
                </HandInSlot.Provider>
              ) : null}
            </Swap>
          </ScrollView>
          <View style={{ paddingHorizontal: layout.gutter, paddingTop: space[2], paddingBottom: insets.bottom + space[2], gap: space[1], backgroundColor: c.bg }}>
            {tab === "assignment" ? (
              handIn ? <Button label={handIn.label} busy={handIn.busy} disabled={handIn.disabled} done={handIn.done} doneLabel={handIn.doneLabel} needsServer={handIn.needsServer} onPress={handIn.onPress} testID={handIn.testID} /> : null
            ) : !watched || done ? (
              // The button's face turns into a drawn tick and "Watched" in place (same size, no jump).
              <Swap k={done ? "watched" : "mark"}>
                {done ? <WatchedFace /> : <Button label={blockedByAssignment ? "Hand in the assignment first" : "Mark as watched"} disabled={blockedByAssignment} busy={busy} needsServer onPress={() => complete(l)} testID="lecture-complete" />}
              </Swap>
            ) : l.next ? (
              <Button label={`Next: ${l.next.title}`} icon={<ArrowRight size={20} color={c.onPrimary} />} onPress={() => go(l.next!.id)} testID="lecture-next-primary" />
            ) : null}
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space[3] }}>
              {l.prev ? <Button kind="text" label="Previous" icon={<ArrowLeft size={18} color={c.link} />} onPress={() => go(l.prev!.id)} testID="lecture-prev" /> : <View />}
              {l.next && (done || !(watched && tab !== "assignment")) ? <Button kind="text" label="Next" icon={<ArrowRight size={18} color={c.link} />} onPress={() => go(l.next!.id)} testID="lecture-next" /> : null}
            </View>
          </View>
        </Reveal>
      ) : q.isError ? (
        <View style={{ padding: layout.gutter }}>
          <QuietEmpty testID="load-error" title="Could not load this lecture" body={messageOf(q.error)} action={{ label: "Try again", onPress: () => void q.refetch() }} />
        </View>
      ) : gate.phase === "skeleton" ? (
        <LectureSkeleton failed={q.failureCount > 0} />
      ) : null}
      </View>
    </View>
  );
}

/** The lecture title, gliding from the row that opened it when there was one. */
function FromTile({ title, children }: { title: string; children: React.ReactNode }) {
  const entering = useFromRow(title);
  return <Animated.View entering={entering}>{children}</Animated.View>;
}
