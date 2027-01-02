import { useQueryClient } from "@tanstack/react-query";
import { useFocusEffect, router, useLocalSearchParams, useNavigation } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { View } from "react-native";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import type { Assignment, CompleteLectureResult, LectureDetail } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { outbox } from "@/api/outbox";
import { keys, useLecture } from "@/api/queries";
import { api } from "@/auth";
import { config } from "@/lib/config";
import { useFullScreen } from "@/lecture/fullscreen";
import { clock, LecturePlayer, type PlayerControl } from "@/lecture/stream";
import { dueText, statusPill, taskState } from "@/lecture/task-rules";
import { countWatched } from "@/lecture/watched";
import { useLectureSubject } from "@/next/api/learn";
import { changed } from "@/next/connections";
import { useCovered } from "@/next/frame/covered";
import { Badge, Button, Group, goBack, Load, Mark, OnGround, Round, Row, say, Screen, T, useLook } from "@/next/kit";
import { AskHere } from "./ask-here";
import { SKIN } from "./player";
import { Read, Reader } from "./reading";
import { StillCard, useStillWatching } from "./still-watching";
import { enc, minutes } from "./words";

const BLACK = "#000000";
/** From here on a lecture may be over. Whether it counts as watched, only the server says. */
const NEAR_END = 0.9;

/** What a lecture asks to send, with its time. The deadline is the only marked thing on the page. */
export function TaskRow({ a, needed }: { a: Assignment; needed?: boolean }) {
  const [now] = React.useState(() => Date.now());
  const state = taskState(a);
  const open = state === "not_done" || state === "redo";
  const due = open ? dueText(a.dueAt, now) : null;
  const pill = statusPill(a, now);
  return (
    <Row
      icon="pen"
      title={a.title}
      sub={needed && open ? "Send this to finish the lecture" : "Your task"}
      more={due ? <Mark name={`task-${a.id}`}>{due}</Mark> : <Badge tone={state === "accepted" ? "good" : state === "redo" || state === "rejected" ? "careful" : "plain"} icon={state === "sent" ? "clock" : undefined}>{pill.label}</Badge>}
      to={`/assignment/${enc(a.lessonId)}`}
      testID="lecture-task"
    />
  );
}

const sizeOf = (b: number | null) => (!b ? "" : b > 1_000_000 ? `${(b / 1_000_000).toFixed(1)} MB` : `${Math.round(b / 1000)} KB`);

function Below({ l, onWatched, done }: { l: LectureDetail; onWatched: () => Promise<boolean>; done: boolean }) {
  const insets = useSafeAreaInsets();
  const watched = l.progress.completed || done;
  const subject = useLectureSubject(l.id).data?.subject;
  const blocked = l.requiresAssignment && !l.assignment?.submission;
  const go = (id: string) => router.replace(`/lecture/${enc(id)}`);
  const line = [l.number ? `Lecture ${l.number}` : null, `week ${l.week}`, l.durationSeconds ? minutes(l.durationSeconds) : null].filter(Boolean).join(", ");
  const dock = !watched ? (
    <Button soft icon="check" onPress={onWatched} needsNet done="Watched" off={blocked ? "Send the task first" : false} testID="lecture-watched">
      I have watched it
    </Button>
  ) : l.next ? (
    <Button icon="next" onPress={() => go(l.next!.id)} testID="lecture-next">
      Next lecture
    </Button>
  ) : undefined;
  return (
    // The black band above has the top of the phone already.
    <SafeAreaInsetsContext.Provider value={{ ...insets, top: 0 }}>
      <Screen still title={l.title} under={line} dock={dock} testID="lecture-page">
        {watched ? <Badge tone="good">Watched</Badge> : l.progress.watchedSeconds > 30 ? <T tone="soft">{`You stopped at ${clock(l.progress.watchedSeconds)}`}</T> : null}
        {l.assignment ? <TaskRow a={l.assignment} needed={l.requiresAssignment} /> : null}
        {subject ? <Row icon="book" title={`Read about it: ${subject.title}`} to={`/study/${enc(subject.moduleId)}`} testID="lecture-subject" /> : null}
        {l.materials.length ? (
          <Group title={l.materials.length === 1 ? "File" : "Files"}>
            {l.materials.map((m) => (
              <Row key={m.id} icon="paper" title={m.title} sub={[m.format?.toUpperCase(), sizeOf(m.sizeBytes)].filter(Boolean).join(", ") || undefined} to={`/material/${enc(m.id)}`} />
            ))}
          </Group>
        ) : null}
        {l.description ? (
          <Group title="What it is about">
            <Reader path={`/lecture/${l.id}`} title={l.title}>
              <Read text={l.description} />
            </Reader>
          </Group>
        ) : null}
        <AskHere place={{ at: "lecture", page: l.title, part: l.courseTitle, path: `/courses/${l.courseId}/lessons/${l.id}` }} />
        {l.next || l.prev ? (
          <Group title="Before and after">
            {l.prev ? <Row icon="back" title={l.prev.title} sub="The lecture before" onPress={() => go(l.prev!.id)} /> : null}
            {l.next ? <Row icon="next" title={l.next.title} sub="Comes next" onPress={() => go(l.next!.id)} testID="lecture-upnext" /> : null}
          </Group>
        ) : null}
      </Screen>
    </SafeAreaInsetsContext.Provider>
  );
}

/**
 * One lecture. The player stays where it is and is never drawn again: in full screen everything around it is only
 * hidden, and Back leaves full screen first (src/lecture/fullscreen.ts).
 */
export function Lecture() {
  const { c } = useLook();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const params = useLocalSearchParams<{ lessonId: string; moment?: string }>();
  const id = String(params.lessonId ?? "");
  const q = useLecture(id);
  const l = q.data;
  const [done, setDone] = React.useState<string | null>(null);
  const control = React.useRef<PlayerControl | null>(null);
  const still = useStillWatching(id, control, config.apiMode === "mock" && params.moment === "still");
  const fs = useFullScreen(!!l?.hasVideo);
  const navigation = useNavigation();
  React.useEffect(() => {
    // No swipe back out of the lecture while the video fills the screen. iPhone puts its home line away too.
    // Only from the edge: a finger on the line of the video must not pull the page away.
    navigation.setOptions({ gestureEnabled: !fs.full, fullScreenGestureEnabled: false, autoHideHomeIndicator: fs.full });
  }, [navigation, fs.full]);

  const sent = React.useRef(0);
  const last = React.useRef({ t: 0, d: 0 });
  const over = React.useRef(false);
  React.useEffect(() => {
    over.current = !!l?.progress.completed || done === id;
  });
  const save = React.useCallback(
    async (t: number, d: number): Promise<void> => {
      // Nothing moved since the last save: this phone may be the idle one, and another device further on.
      if (!d || t <= 0 || t === sent.current) return;
      sent.current = t;
      await outbox.add({ kind: "progress", payload: { lessonId: id, watched: Math.floor(t), duration: Math.floor(d), at: Date.now() } });
      if (over.current || t < d * NEAR_END) return;
      // Near the end: once the place is saved, ask the server if the lecture is watched now.
      await outbox.flush();
      await qc.invalidateQueries({ queryKey: keys.lecture(id) });
    },
    [id, qc],
  );
  const { tick } = still;
  const onTime = React.useCallback(
    (t: number, d: number, playing: boolean) => {
      // While it asks "Still watching?" nothing is counted.
      if (!tick(t, d, playing)) return;
      last.current = { t, d };
      if (playing && Math.abs(t - sent.current) >= config.progressPingMs / 1000) void save(t, d);
      if (!playing && t !== sent.current) void save(t, d);
    },
    [save, tick],
  );
  // Another page on top (the task, a file): the lecture waits.
  useFocusEffect(React.useCallback(() => () => control.current?.pause(), []));
  // Closed for repairs, or another page over the whole app: the place is saved first, then it stops and leaves full screen.
  useCovered(() => {
    void save(last.current.t, last.current.d);
    control.current?.pause();
    if (fs.full) fs.toggle();
  });
  React.useEffect(
    () => () => {
      const { t, d } = last.current;
      last.current = { t: 0, d: 0 };
      // The place goes first, then the lists are fetched again: the other way round they show the old place.
      void save(t, d)
        .then(() => outbox.flush())
        .finally(() => changed("lecture.change"));
    },
    [save],
  );

  const watched = async (): Promise<boolean> => {
    if (!l) return false;
    try {
      await api.post<CompleteLectureResult>(`/lectures/${enc(l.id)}/complete`);
      setDone(l.id);
      countWatched(qc, l.courseId, l.id);
      changed("lecture.change");
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };

  return (
    <View testID="lecture" style={{ flex: 1, backgroundColor: fs.full ? BLACK : c.page }}>
      <StatusBar style="light" />
      <View style={fs.full ? { flex: 1, backgroundColor: BLACK } : { backgroundColor: BLACK, paddingTop: insets.top }}>
        <View style={{ height: 48, paddingLeft: 4, display: fs.full ? "none" : "flex", flexDirection: "row", alignItems: "center" }}>
          <OnGround value="blue">
            <Round icon="back" label="Back" onPress={() => goBack("/lectures")} testID="lecture-back" />
          </OnGround>
        </View>
        {l?.hasVideo ? (
          <LecturePlayer lessonId={id} onTime={onTime} full={fs.full} onFull={fs.toggle} control={control} skin={SKIN} over={<StillCard still={still} />} />
        ) : l ? null : (
          <View style={{ aspectRatio: 16 / 9 }} />
        )}
      </View>
      {/* Kept while the video fills the screen, so nothing is lost; only out of the way. */}
      <View style={{ flex: 1, display: fs.full ? "none" : "flex" }}>
        {l ? (
          <Below l={l} onWatched={watched} done={done === l.id} />
        ) : (
          <View style={{ padding: 16 }}>
            <Load q={q} skeleton="text" what="this lecture">
              {() => null}
            </Load>
          </View>
        )}
      </View>
    </View>
  );
}
