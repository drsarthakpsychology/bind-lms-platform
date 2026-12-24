import { useEventListener } from "expo";
import * as Device from "expo-device";
import { StatusBar } from "expo-status-bar";
import { useVideoPlayer, VideoView, type VideoTrack } from "expo-video";
import { Check, Maximize, Minimize, RotateCcw, RotateCw } from "lucide-react-native";
import * as React from "react";
import { AppState, Platform, Pressable, View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { isCaptured, onCaptureChange } from "../../modules/capture-guard/src";
import type { StreamAccess } from "@/api/contract";
import { ApiFailure, reasonOf } from "@/api/errors";
import { streamView } from "@/api/adapt-core";
import { netStore } from "@/api/online";
import { api, session } from "@/auth";
import { Button, T } from "@/ds";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { keepVideoOnPhone, useVideoCaptureBlock } from "@/lib/screenshots";
import { Press, Wait, dur, presets, usePressScale } from "@/motion";
import { ThemeProvider, fixed, fonts, layout, space } from "@/theme";
import { LectureIntro, type IntroInfo } from "./intro";
import { PlayPause } from "./playmorph";
import { Watermark } from "./watermark";

/**
 * The protected lecture player.
 *  - Asks POST /lectures/:id/stream for a short-lived address (the same HLS,
 *    AES-128 stream and quality ladder as the website) and plays it with the
 *    headers the server names on every request.
 *  - Draws the moving watermark (name and roll number) over the picture.
 *  - Android: FLAG_SECURE while the player is up, for admins too
 *    (src/lib/screenshots.ts; students have it in the whole app), so
 *    recordings and screenshots come out black. iPhone: while the screen is recorded or
 *    mirrored the picture is hidden and the lecture paused.
 *  - Full screen is the app's own, so the watermark and these controls stay on
 *    top: the lecture screen owns it (src/lecture/fullscreen.ts: the side lock,
 *    hidden system bars, Back, turning the phone) and hides everything around the
 *    player, so the player is never moved or remounted and playback runs on.
 *  - Pauses when the app goes to the background.
 * In mock mode (no server) a stand-in surface plays a silent timeline so the
 * screen can be built and tested.
 */

export type Playback = {
  playing: boolean; time: number; duration: number; ready: boolean; /** The picture is loading or has stalled for more data (weak network). */ waiting?: boolean; failed: string | null; play: () => void; pause: () => void; seek: (t: number) => void; /** Playback speed, 1 is normal. */ rate: number; setRate: (r: number) => void;
  /** The picture heights this lecture has (1080, 720, ...), highest first. Empty until the stream says. */
  qualities?: number[];
  /** "auto" (the phone picks by the network, the default) or the highest height to play at. */
  quality?: Quality;
  setQuality?: (q: Quality) => void;
};

/** Video quality: Auto, or the highest picture height the player may use. */
export type Quality = "auto" | number;

/** The distinct picture heights in a stream's tracks, highest first. */
export function qualityHeights(tracks: readonly Pick<VideoTrack, "size">[] | null | undefined): number[] {
  const hs = new Set<number>();
  for (const t of tracks ?? []) if (t?.size?.height > 0) hs.add(t.size.height);
  return [...hs].sort((a, b) => b - a);
}

/**
 * The size cap for a chosen height: the widest track of that height (so it
 * fits a 4:3 or 16:9 lecture alike). Null means no cap: Auto.
 */
export function capFor(tracks: readonly Pick<VideoTrack, "size">[] | null | undefined, q: Quality): { width: number; height: number } | null {
  if (q === "auto") return null;
  let width = 0;
  for (const t of tracks ?? []) if (t?.size?.height === q && t.size.width > width) width = t.size.width;
  return { width: width > 0 ? width : Math.round((q * 16) / 9), height: q };
}

export const qualityLabel = (q: Quality): string => (q === "auto" ? "Auto" : `${q}p`);

/** The speeds the speed button steps through. */
export const SPEEDS = [1, 1.25, 1.5, 2] as const;
export const nextSpeed = (r: number): number => SPEEDS[(SPEEDS.findIndex((x) => x === r) + 1) % SPEEDS.length] ?? 1;
export const speedLabel = (r: number): string => `${r}x`;

export function clock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

/**
 * Where a lecture opens. A lecture watched to (nearly) the end starts again
 * from the top: it opened on its last seconds, so Play ended it at once.
 */
export function resumeFrom(resume: number, duration: number | null | undefined): number {
  const r = Number.isFinite(resume) ? resume : 0;
  if (r <= 5) return 0;
  return duration && duration > 0 && r >= duration - 15 ? 0 : r;
}

/** Play at the very end starts again from the top (the phone's player just stays ended). */
export const atEnd = (time: number, duration: number) => duration > 0 && time >= duration - 1;

/* ------------------------------------------------------------- surfaces */

/** The speed the student last chose: kept while the app runs, for the next lecture and after a reload of this one. */
let chosenRate = 1;
function rememberRate(r: number): void {
  chosenRate = r;
}
/** Tests: back to normal speed. */
export function resetChosenRate(): void {
  chosenRate = 1;
}

/** The quality the student last chose: kept while the app runs, like the speed. Auto by default. */
let chosenQuality: Quality = "auto";
function rememberQuality(q: Quality): void {
  chosenQuality = q;
}
/** Tests: back to Auto. */
export function resetChosenQuality(): void {
  chosenQuality = "auto";
}

// A different person (signed out, or another account on this phone) starts at Auto and 1x.
let lastPerson: string | null = session.store.get().me?.id ?? null;
session.store.subscribe(() => {
  const now = session.store.get().me?.id ?? null;
  if (now === lastPerson) return;
  lastPerson = now;
  resetChosenRate();
  resetChosenQuality();
});

function RealSurface({ access, children }: { access: StreamAccess; children: (p: Playback) => React.ReactNode }) {
  const player = useVideoPlayer({ uri: access.url, headers: access.headers, contentType: access.mediaType === "hls" ? "hls" : "progressive" }, (p) => {
    p.timeUpdateEventInterval = 1;
    p.staysActiveInBackground = false;
    keepVideoOnPhone(p);
    const from = resumeFrom(access.resumeSeconds, access.durationSeconds);
    if (from) p.currentTime = from;
  });
  const [state, setState] = React.useState({ playing: false, time: resumeFrom(access.resumeSeconds, access.durationSeconds), duration: access.durationSeconds ?? 0, ready: false, waiting: true, failed: null as string | null, rate: chosenRate });
  // Quality: the stream's own heights (the same ladder as the website). Only a
  // cap on the picture size changes; the stream, its headers and its key do not.
  const [loadedTracks, setLoadedTracks] = React.useState<VideoTrack[]>([]);
  useEventListener(player, "timeUpdate", (e) => setState((s) => ({ ...s, time: e.currentTime, duration: player.duration || s.duration })));
  useEventListener(player, "playingChange", (e) => setState((s) => ({ ...s, playing: e.isPlaying })));
  useEventListener(player, "statusChange", (e) => {
    setState((s) => ({ ...s, ready: e.status === "readyToPlay" || s.ready, waiting: e.status === "loading", failed: e.status === "error" ? (e.error?.message ?? "The lecture could not play.") : null }));
    // Some phones report the tracks only once the lecture can play.
    if (e.status === "readyToPlay") setLoadedTracks((t) => (t.length ? t : (player.availableVideoTracks ?? [])));
  });
  useEventListener(player, "sourceLoad", (e) => {
    if (e.availableVideoTracks?.length) setLoadedTracks(e.availableVideoTracks);
  });
  const qualities = React.useMemo(() => qualityHeights(loadedTracks), [loadedTracks]);
  // What this lecture plays at: the student's pick, or the one kept from an
  // earlier lecture when this lecture has that height. Otherwise Auto.
  const [picked, setPicked] = React.useState<Quality | null>(null);
  const kept = picked ?? chosenQuality;
  const quality: Quality = kept !== "auto" && qualities.includes(kept) ? kept : "auto";
  const cap = capFor(loadedTracks, quality);
  const capW = cap?.width ?? 0;
  const capH = cap?.height ?? 0;
  // Hand the cap to the phone's player. Auto with nothing set before leaves it untouched (the default: no cap).
  // eslint-disable-next-line react-hooks/immutability -- the player is a native object, not React state
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- the player is a native object, not React state
    if (qualities.length && (capH || player.maxResolution != null)) player.maxResolution = capH ? { width: capW, height: capH } : null;
  }, [capW, capH, qualities.length, player]);
  // The chosen speed, once the lecture can play (a new player starts at normal speed).
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- the player is a native object, not React state
    if (state.ready && player.playbackRate !== state.rate) player.playbackRate = state.rate;
  }, [state.ready, state.rate, player]);
  const pb: Playback = {
    ...state,
    play: () => player.play(),
    pause: () => player.pause(),
    seek: (t) => {
      const to = Math.max(0, Math.min(t, state.duration || t));
      // eslint-disable-next-line react-hooks/immutability -- the player is a native object, not React state
      player.currentTime = to;
      setState((s) => ({ ...s, time: to }));
    },
    setRate: (r) => {
      // eslint-disable-next-line react-hooks/immutability -- the player is a native object, not React state
      player.playbackRate = r;
      rememberRate(r);
      setState((s) => ({ ...s, rate: r }));
    },
    qualities,
    quality,
    setQuality: (q) => {
      rememberQuality(q);
      setPicked(q);
    },
  };
  return (
    <>
      <VideoView player={player} nativeControls={false} contentFit="contain" allowsPictureInPicture={false} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
      {children(pb)}
    </>
  );
}

/** The website's ladder, so mock mode shows the Quality choice too. */
const MOCK_LADDER = [1080, 720, 480, 240];

/** Mock mode: a dark surface and a clock, so the screen works without a server. */
function MockSurface({ access, children }: { access: StreamAccess; children: (p: Playback) => React.ReactNode }) {
  const duration = access.durationSeconds ?? 3600;
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(() => resumeFrom(access.resumeSeconds, duration));
  const [rate, setRateState] = React.useState(chosenRate);
  const setRate = (r: number) => {
    rememberRate(r);
    setRateState(r);
  };
  const [quality, setQualityState] = React.useState<Quality>(chosenQuality);
  const setQuality = (q: Quality) => {
    rememberQuality(q);
    setQualityState(q);
  };
  React.useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setTime((t) => Math.min(duration, t + 1)), 1000);
    return () => clearInterval(id);
  }, [playing, duration]);
  return <>{children({ playing, time, duration, ready: true, failed: null, play: () => setPlaying(true), pause: () => setPlaying(false), seek: (t) => setTime(Math.max(0, Math.min(duration, t))), rate, setRate, qualities: MOCK_LADDER, quality, setQuality })}</>;
}

/* ------------------------------------------------------------- controls */

/**
 * The position line. The finger's place lives in a shared value, so the line
 * and the knob follow a drag on the UI thread without re-rendering anything;
 * the seek happens once, on release.
 */
function Scrubber({ time, duration, onSeek }: { time: number; duration: number; onSeek: (t: number) => void }) {
  const w = useSharedValue(1);
  const frac = useSharedValue(duration ? Math.min(1, time / duration) : 0);
  const dragging = React.useRef(false);
  const width = React.useRef(1);
  const at = (x: number) => Math.max(0, Math.min(1, x / width.current));
  React.useEffect(() => {
    if (!dragging.current) frac.set(duration ? Math.min(1, Math.max(0, time / duration)) : 0);
  }, [time, duration, frac]);
  // Width, not scaleX: the fill is absolute and childless (no layout pass for anything else), and scaleX would squash its round ends.
  const fill = useAnimatedStyle(() => ({ width: frac.value * w.value }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: frac.value * w.value - 8 }] }));
  // Touch and drag along the line (the system responder: works the same on every platform).
  return (
      <View
        onLayout={(e: LayoutChangeEvent) => {
          width.current = e.nativeEvent.layout.width || 1;
          w.set(width.current);
        }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => {
          dragging.current = true;
          frac.set(at(e.nativeEvent.locationX));
        }}
        onResponderMove={(e) => frac.set(at(e.nativeEvent.locationX))}
        onResponderRelease={(e) => {
          dragging.current = false;
          onSeek(at(e.nativeEvent.locationX) * duration);
        }}
        onResponderTerminate={() => {
          dragging.current = false;
          frac.set(duration ? Math.min(1, time / duration) : 0);
        }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Position in the lecture"
        accessibilityValue={{ text: `${clock(time)} of ${clock(duration)}` }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => onSeek(time + (e.nativeEvent.actionName === "increment" ? 30 : -30))}
        style={{ height: layout.target, justifyContent: "center", flex: 1 }}
        testID="player-scrubber"
      >
        <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: fixed.videoTrack, overflow: "visible" }}>
          <Animated.View style={[{ position: "absolute", left: 0, top: 0, height: 4, borderRadius: 2, backgroundColor: fixed.lime }, fill]} />
          <Animated.View style={[{ position: "absolute", left: 0, top: -6, width: 16, height: 16, borderRadius: 8, backgroundColor: fixed.white }, knob]} />
        </View>
      </View>
  );
}

/** A round button on the picture: sinks on press-in (UI thread), lighter while held. */
function RoundButton({ label, onPress, children, size = 48, testID }: { label: string; onPress: () => void; children: React.ReactNode; size?: number; testID?: string }) {
  const { style, handlers } = usePressScale(0.92);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} {...handlers} hitSlop={6} testID={testID}>
      {({ pressed }) => (
        <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center", backgroundColor: pressed ? fixed.videoButtonPressed : fixed.videoButton }, style]}>{children}</Animated.View>
      )}
    </Pressable>
  );
}

/** True when `on` has stayed true for `ms` (a stall long enough to show the mark). */
function useHeld(on: boolean, ms: number): boolean {
  const [held, setHeld] = React.useState(false);
  if (!on && held) setHeld(false);
  React.useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => setHeld(true), ms);
    return () => clearTimeout(id);
  }, [on, ms]);
  return on && held;
}

/** A buffering stall shows the mark only after this long (MOTION.md: the mark alone, after 600 ms). */
export const STALL_MS = 600;

export function Controls({ pb, full, onFull, onFirstPlay, sides, stops = 0 }: { pb: Playback; full: boolean; onFull?: () => void; onFirstPlay: () => void; sides: { left: number; right: number; bottom: number }; /** Counts pauses from outside (screen recording, going to the background): each one drops a waiting Play. */ stops?: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = React.useState(true);
  // Play was asked for: until the picture moves, the Play button shows the wait mark instead of looking idle.
  const [wants, setWants] = React.useState(false);
  if (wants && pb.playing && !pb.waiting) setWants(false);
  // Something else paused before the first frame: the icon, the label and the next tap go back to Play.
  const [seenStops, setSeenStops] = React.useState(stops);
  if (stops !== seenStops) {
    setSeenStops(stops);
    if (wants) setWants(false);
  }
  // Controls are hidden only while playing, so a wait with them hidden is a stall mid-lecture.
  const stalled = useHeld(!!pb.waiting && pb.ready, STALL_MS);
  const loadingPlay = !!pb.waiting && (pb.playing || wants);
  // The Quality list is open (only when the lecture has more than one height to choose from).
  const [picking, setPicking] = React.useState(false);
  const canPick = !!pb.setQuality && (pb.qualities?.length ?? 0) > 1;
  if (picking && (!shown || !canPick)) setPicking(false);
  // Controls fade away 3 s after the lecture starts playing; a tap brings them back. Not while choosing a quality.
  React.useEffect(() => {
    if (!pb.playing || !shown || picking) return;
    const id = setTimeout(() => setShown(false), 3000);
    return () => clearTimeout(id);
  }, [pb.playing, shown, picking]);
  const toggle = () => {
    if (pb.playing || wants) {
      setWants(false);
      pb.pause();
    } else {
      setWants(true);
      onFirstPlay();
      if (atEnd(pb.time, pb.duration)) pb.seek(0);
      pb.play();
    }
  };
  return (
    <Pressable accessibilityLabel={picking ? "Close quality" : shown ? "Hide controls" : "Show controls"} onPress={() => (picking ? setPicking(false) : setShown((s) => !s))} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} testID="player-surface">
      {shown ? (
        <Animated.View entering={reduce ? undefined : presets.fadeState()} exiting={reduce ? undefined : presets.out()} style={{ flex: 1, backgroundColor: fixed.videoWash, justifyContent: "space-between" }}>
          <View />
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[6] }}>
            <RoundButton label="Back 10 seconds" onPress={() => pb.seek(pb.time - 10)}>
              <RotateCcw size={22} color={fixed.onVideo} />
            </RoundButton>
            <RoundButton label={pb.playing || wants ? "Pause" : "Play"} onPress={toggle} size={64} testID="player-play">
              {loadingPlay ? <Wait after={dur.press} late={false} color={fixed.lime} testID="player-buffering-button" /> : <PlayPause playing={pb.playing} color={fixed.onVideo} />}
            </RoundButton>
            <RoundButton label="Forward 10 seconds" onPress={() => pb.seek(pb.time + 10)}>
              <RotateCw size={22} color={fixed.onVideo} />
            </RoundButton>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3], paddingLeft: space[3] + sides.left, paddingRight: space[3] + sides.right, paddingBottom: sides.bottom }}>
            <T v="caption" num style={{ color: fixed.onVideo, fontFamily: fonts.semibold }} maxFontSizeMultiplier={1.2}>
              {clock(pb.time)}
            </T>
            <Scrubber time={pb.time} duration={pb.duration} onSeek={pb.seek} />
            <T v="caption" num style={{ color: fixed.onVideo, fontFamily: fonts.semibold }} maxFontSizeMultiplier={1.2}>
              {clock(pb.duration)}
            </T>
            {canPick ? (
              <Press
                scale={0.92}
                accessibilityRole="button"
                accessibilityLabel={`Quality ${qualityLabel(pb.quality ?? "auto")}. Change quality`}
                accessibilityState={{ expanded: picking }}
                onPress={() => setPicking((p) => !p)}
                hitSlop={6}
                innerStyle={{ minWidth: layout.target, height: layout.target, alignItems: "center", justifyContent: "center" }}
                testID="player-quality"
              >
                <T v="caption" num style={{ color: fixed.onVideo, fontFamily: fonts.bold }} maxFontSizeMultiplier={1.2}>
                  {qualityLabel(pb.quality ?? "auto")}
                </T>
              </Press>
            ) : null}
            <Press
              scale={0.92}
              accessibilityRole="button"
              accessibilityLabel={`Speed ${speedLabel(pb.rate)}. Change speed`}
              onPress={() => {
                pb.setRate(nextSpeed(pb.rate));
              }}
              hitSlop={6}
              innerStyle={{ minWidth: layout.target, height: layout.target, alignItems: "center", justifyContent: "center" }}
              testID="player-speed"
            >
              <T v="caption" num style={{ color: "#ffffff", fontFamily: fonts.bold }} maxFontSizeMultiplier={1.2}>
                {speedLabel(pb.rate)}
              </T>
            </Press>
            {onFull ? (
              <Press
                scale={0.92}
                accessibilityRole="button"
                accessibilityLabel={full ? "Leave full screen" : "Full screen"}
                onPress={() => {
                  onFull();
                }}
                hitSlop={6}
                innerStyle={{ width: layout.target, height: layout.target, alignItems: "center", justifyContent: "center" }}
                testID="player-full"
              >
                {full ? <Minimize size={22} color={fixed.onVideo} /> : <Maximize size={22} color={fixed.onVideo} />}
              </Press>
            ) : null}
          </View>
          {picking && canPick ? (
            <QualityList
              qualities={pb.qualities ?? []}
              current={pb.quality ?? "auto"}
              onPick={(q) => {
                setPicking(false);
                if (q !== (pb.quality ?? "auto")) pb.setQuality?.(q);
              }}
              style={{ right: space[3] + sides.right, bottom: layout.target + sides.bottom + space[1] }}
              reduce={!!reduce}
            />
          ) : null}
        </Animated.View>
      ) : stalled ? (
        <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
          <Wait size="stage" late={false} field testID="player-buffering" />
        </View>
      ) : null}
    </Pressable>
  );
}

/** The Quality list: Auto, then each height, the current one ticked. Drawn on the picture, under the watermark. */
function QualityList({ qualities, current, onPick, style, reduce }: { qualities: number[]; current: Quality; onPick: (q: Quality) => void; style: { right: number; bottom: number }; reduce: boolean }) {
  const options: Quality[] = ["auto", ...qualities];
  return (
    <Animated.View
      entering={reduce ? undefined : presets.fadeState()}
      exiting={reduce ? undefined : presets.out()}
      accessibilityRole="radiogroup"
      accessibilityLabel="Quality"
      testID="player-quality-list"
      style={[{ position: "absolute", minWidth: 112, paddingVertical: space[1], borderRadius: layout.radius, backgroundColor: fixed.black, borderWidth: 1, borderColor: fixed.videoTrack }, style]}
    >
      {options.map((q) => {
        const on = q === current;
        return (
          <Pressable
            key={String(q)}
            accessibilityRole="radio"
            accessibilityLabel={qualityLabel(q)}
            accessibilityState={{ checked: on }}
            onPress={() => onPick(q)}
            testID={`player-quality-${q}`}
            style={({ pressed }) => ({ minHeight: layout.target, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3], paddingHorizontal: space[3], backgroundColor: pressed ? fixed.videoButtonPressed : "transparent" })}
          >
            <T v="caption" num style={{ color: fixed.onVideo, fontFamily: on ? fonts.bold : fonts.semibold }} maxFontSizeMultiplier={1.2}>
              {qualityLabel(q)}
            </T>
            {on ? <Check size={16} color={fixed.lime} /> : <View style={{ width: 16 }} />}
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

/* --------------------------------------------------------------- player */

export type PlayerProps = {
  lessonId: string;
  /** Called about once a second while playing: position and length in seconds. */
  onTime?: (time: number, duration: number, playing: boolean) => void;
  /** For tests: skip the root check. */
  compromised?: boolean;
  /** The intro shown over the video until the first Play (storyboard 5). */
  intro?: IntroInfo;
  /** Full screen (owned by the lecture screen, see src/lecture/fullscreen.ts). */
  full?: boolean;
  /** The full-screen button. No button without it. */
  onFull?: () => void;
  /** Filled with a way to jump to a time (a chapter, a note's time stamp). Null while nothing is playing. */
  control?: React.RefObject<PlayerControl | null>;
};

/** What the lecture page may ask of the player from outside. Seeking only: the stream, the watermark and the capture guard stay inside. */
export type PlayerControl = { seek: (seconds: number) => void; play: () => void };

type Phase = { kind: "loading" } | { kind: "ready"; access: StreamAccess } | { kind: "refused"; message: string } | { kind: "error"; message: string };

/** Rooted Android or jailbroken iPhone. False when the phone cannot say. Never throws. */
async function isTampered(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    return (await Device.isRootedExperimentalAsync()) === true;
  } catch {
    return false;
  }
}

export function ProtectedPlayer({ lessonId, onTime, compromised, intro, full = false, onFull, control }: PlayerProps) {
  useVideoCaptureBlock();
  // Per lecture: Next and Previous replace the lecture in the same player.
  const [playedFor, setPlayedFor] = React.useState<string | null>(null);
  const played = playedFor === lessonId;
  const firstPlay = React.useCallback(() => setPlayedFor(lessonId), [lessonId]);
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = React.useState<Phase>({ kind: "loading" });
  const [captured, setCaptured] = React.useState(isCaptured());
  const [attempt, setAttempt] = React.useState(0);
  // Pauses from outside the controls (capture guard, background), so a waiting Play is dropped too.
  const [stops, setStops] = React.useState(0);
  const pbRef = React.useRef<Playback | null>(null);
  React.useImperativeHandle(
    control,
    () => ({
      seek: (t: number) => {
        const pb = pbRef.current;
        if (pb?.ready) pb.seek(Math.max(0, pb.duration > 0 ? Math.min(t, pb.duration - 1) : t));
      },
      play: () => pbRef.current?.play(),
    }),
    [],
  );
  // Where the lecture was when its address ran out, to carry on from there with a new one.
  const carryOn = React.useRef(0);
  const renewed = React.useRef(0);

  React.useEffect(() => {
    let live = true;
    void (async () => {
      // A rooted Android or a jailbroken iPhone can switch the screenshot block off, so the server refuses the video there.
      const rooted = compromised ?? (await isTampered());
      try {
        const access = streamView(await api.post<unknown>(`/lectures/${encodeURIComponent(lessonId)}/stream`, { deviceCompromised: rooted }), session.store.get().me?.watermark.text);
        if (!live) return;
        if (access) setPhase({ kind: "ready", access: carryOn.current > 5 ? { ...access, resumeSeconds: carryOn.current } : access });
        else setPhase({ kind: "error", message: "The lecture could not start. Try again in a minute." });
      } catch (e) {
        if (!live) return;
        if (e instanceof ApiFailure && e.code === "video_refused") setPhase({ kind: "refused", message: e.message });
        else setPhase({ kind: "error", message: reasonOf(e) });
      }
    })();
    return () => {
      live = false;
    };
  }, [lessonId, attempt, compromised]);

  // iPhone: hide and pause while the screen is recorded or mirrored.
  React.useEffect(() => {
    const sub = onCaptureChange((on) => {
      setCaptured(on);
      if (on) {
        pbRef.current?.pause();
        setStops((n) => n + 1);
      }
    });
    return () => sub.remove();
  }, []);

  // Pause in the background.
  React.useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") {
        pbRef.current?.pause();
        setStops((n) => n + 1);
      }
    });
    return () => sub.remove();
  }, []);

  /** Playback stopped: if the address ran out, get a new one and carry on from the same place. */
  // The stream could not be asked for (often the network): ask again once the phone is back online.
  useBackOnline(phase.kind === "error", () => {
    setPhase({ kind: "loading" });
    setAttempt((a) => a + 1);
  });

  const renewIfExpired = (access: StreamAccess, time: number) => {
    if (!shouldRenew(access, renewed.current)) return;
    renewed.current += 1;
    carryOn.current = time;
    setPhase({ kind: "loading" });
    setAttempt((a) => a + 1);
  };

  // Full screen fills what the lecture screen gives it (the whole screen: it hides
  // everything else). The same view either way, so the video is never remounted.
  const frame = full ? { flex: 1 } : { width: "100%" as const, aspectRatio: 16 / 9 };
  // Clear of a camera cutout and the gesture line when the bars show for a moment.
  const sides = full ? { left: insets.left, right: insets.right, bottom: Math.min(insets.bottom, space[3]) } : { left: 0, right: 0, bottom: 0 };

  let body: React.ReactNode;
  if (phase.kind === "loading") {
    body = (
      <View testID="player-loading" style={{ flex: 1 }}>
        <Wait size="stage" label="Getting your lecture ready" field testID="player-wait" />
      </View>
    );
  } else if (phase.kind === "refused" || phase.kind === "error") {
    body = (
      <View testID={phase.kind === "refused" ? "player-refused" : "player-error"} style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: space[5], gap: space[3] }}>
        <T center style={{ color: fixed.onVideo }}>
          {phase.message}
        </T>
        <ThemeProvider force="light">
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space[2] }}>
            <Button
              kind="quiet"
              full={false}
              label="Try again"
              onPress={() => {
                setPhase({ kind: "loading" });
                setAttempt((a) => a + 1);
              }}
              style={{ backgroundColor: fixed.white, borderRadius: layout.radius }}
              testID={phase.kind === "refused" ? "player-refused-retry" : "player-error-retry"}
            />
            {/* Refused (this phone or account cannot play it now): a person can sort it out. */}
            {phase.kind === "refused" ? (
              <Button
                kind="quiet"
                full={false}
                label="Ask us on WhatsApp"
                onPress={() => void openLink(`${BRAND.whatsapp}?text=${encodeURIComponent("Hi, a lecture will not play on my phone in the VIBHA app.")}`)}
                style={{ backgroundColor: fixed.white, borderRadius: layout.radius }}
                testID="player-refused-help"
              />
            ) : null}
          </View>
        </ThemeProvider>
      </View>
    );
  } else {
    const Surface = phase.access.url.startsWith("mock://") ? MockSurface : RealSurface;
    body = (
      <Surface access={phase.access}>
        {(pb) => {
          pbRef.current = pb;
          return (
            <>
              <TimeReporter pb={pb} onTime={onTime} />
              {pb.failed ? (
                <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center", padding: space[5], gap: space[3] }}>
                  <Renew onFail={() => renewIfExpired(phase.access, pb.time)} />
                  <BackOnline
                    onBack={() => {
                      carryOn.current = pb.time;
                      setPhase({ kind: "loading" });
                      setAttempt((a) => a + 1);
                    }}
                  />
                  <T center style={{ color: fixed.onVideo }}>
                    {`The lecture stopped. ${reasonOf(pb.failed)}`}
                  </T>
                  <ThemeProvider force="light">
                    <Button
                      kind="quiet"
                      full={false}
                      label="Try again"
                      onPress={() => {
                        carryOn.current = pb.time;
                        setPhase({ kind: "loading" });
                        setAttempt((a) => a + 1);
                      }}
                      style={{ backgroundColor: fixed.white, borderRadius: layout.radius }}
                    />
                  </ThemeProvider>
                </View>
              ) : (
                <Controls pb={pb} full={full} onFull={onFull} onFirstPlay={firstPlay} sides={sides} stops={stops} />
              )}
              <Watermark text={phase.access.watermark.text} />
            </>
          );
        }}
      </Surface>
    );
  }

  return (
    <View testID="player" style={[frame, { backgroundColor: fixed.black, overflow: "hidden" }]}>
      {full ? <StatusBar hidden /> : null}
      {body}
      {intro ? <LectureIntro info={intro} gone={played} /> : null}
      {captured ? (
        <View testID="player-captured" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: fixed.black, alignItems: "center", justifyContent: "center", padding: space[5] }}>
          <T center style={{ color: fixed.onVideo }}>
            Screen recording or mirroring is on, so the lecture is hidden. Turn it off to carry on.
          </T>
        </View>
      ) : null}
    </View>
  );
}

/**
 * The stream's address is short-lived. When playback stops after it ran out
 * (a long pause), ask for a new one at once and carry on from the same place,
 * instead of showing "The lecture stopped". Once per address, so a real fault
 * still shows Try again.
 */
export function shouldRenew(access: StreamAccess, renewedTimes: number, now = Date.now()): boolean {
  const end = Date.parse(access.expiresAt);
  return renewedTimes < 3 && Number.isFinite(end) && end - now < 60_000;
}

function Renew({ onFail }: { onFail: () => void }) {
  React.useEffect(() => {
    onFail();
    // Once, when the failure shows.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

/**
 * Calls `fn` when the phone comes back online while `on` is true, so a lecture
 * that stopped for the network gets ready again by itself at the same second
 * (it waits for Play; it does not start playing on its own).
 */
export function useBackOnline(on: boolean, fn: () => void): void {
  const latest = React.useRef(fn);
  React.useEffect(() => {
    latest.current = fn;
  });
  React.useEffect(() => {
    if (!on) return;
    let was = netStore.get().offline;
    return netStore.subscribe(() => {
      const now = netStore.get().offline;
      if (was && !now) latest.current();
      was = now;
    });
  }, [on]);
}

function BackOnline({ onBack }: { onBack: () => void }) {
  useBackOnline(true, onBack);
  return null;
}

/** Passes the position up without re-rendering the screen on every tick. */
function TimeReporter({ pb, onTime }: { pb: Playback; onTime?: PlayerProps["onTime"] }) {
  const t = Math.floor(pb.time);
  React.useEffect(() => {
    onTime?.(t, pb.duration, pb.playing);
  }, [t, pb.duration, pb.playing, onTime]);
  return null;
}
