import { useEventListener } from "expo";
import * as Device from "expo-device";
import { StatusBar } from "expo-status-bar";
import { useVideoPlayer, VideoView, type VideoTrack } from "expo-video";
import * as React from "react";
import { AppState, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { isCaptured, onCaptureChange } from "../../modules/capture-guard/src";
import { watchHeadphonesOut } from "../../modules/system-bars/src";
import type { StreamAccess } from "@/api/contract";
import { ApiFailure, reasonOf } from "@/api/errors";
import { streamView } from "@/api/adapt-core";
import { netStore } from "@/api/online";
import { api, session } from "@/auth";
import { keepVideoOnPhone, useVideoCaptureBlock } from "@/lib/screenshots";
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
 *
 * This file has no look of its own: what is drawn on the picture comes in as `skin`. Today's app gives its own
 * (./player.tsx), the new app another (src/next/learn/player.tsx). The stream, the watermark, the capture guard
 * and the quality ladder are the same for both.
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
    // iPhone: never while the screen is recorded or mirrored, whoever asks (the sound would go out too).
    play: () => {
      if (!isCaptured()) player.play();
    },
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

const BLACK = "#000000";

/** True when `on` has stayed true for `ms` (a stall long enough to show the mark). */
export function useHeld(on: boolean, ms: number): boolean {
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

export type ControlsProps = { pb: Playback; full: boolean; onFull?: () => void; onFirstPlay: () => void; sides: { left: number; right: number; bottom: number }; /** Counts pauses from outside (screen recording, going to the background): each one drops a waiting Play. */ stops?: number };

/** Everything that is drawn around and on the picture. */
export type PlayerSkin = {
  Getting: React.ComponentType;
  /** refused: this phone or account cannot play it now. error: it could not start. stopped: it ended in the middle. */
  Stopped: React.ComponentType<{ kind: "refused" | "error" | "stopped"; message: string; retry: () => void }>;
  Controls: React.ComponentType<ControlsProps>;
  Intro?: React.ComponentType<{ gone: boolean }>;
  /** The letters of the watermark (its size, colour and movement are the player's own). */
  font?: string;
  /** The words while the screen is recorded or mirrored. */
  Hidden: React.ComponentType;
};

export type LecturePlayerProps = {
  lessonId: string;
  /** Called about once a second while playing: position and length in seconds. */
  onTime?: (time: number, duration: number, playing: boolean) => void;
  /** For tests: skip the root check. */
  compromised?: boolean;
  /** Full screen (owned by the lecture screen, see src/lecture/fullscreen.ts). */
  full?: boolean;
  /** The full-screen button. No button without it. */
  onFull?: () => void;
  /** Filled with a way to jump to a time (a chapter, a note's time stamp). Null while nothing is playing. */
  control?: React.RefObject<PlayerControl | null>;
  /** Drawn on the picture, always under the watermark ("Still watching?"). */
  over?: React.ReactNode;
  skin: PlayerSkin;
};

/** What the lecture page may ask of the player from outside. Seeking, playing and pausing only: the stream, the watermark and the capture guard stay inside. */
export type PlayerControl = { seek: (seconds: number) => void; play: () => void; pause: () => void };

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

/**
 * A lecture has a player of its own. When Next or Previous put another lecture in the same page, the one before kept
 * playing until the new address came, its seconds were saved for the new lecture, and the new one could open at its place.
 */
export function LecturePlayer(props: LecturePlayerProps) {
  return <OnePlayer key={props.lessonId} {...props} />;
}

function OnePlayer({ lessonId, onTime, compromised, full = false, onFull, control, over, skin }: LecturePlayerProps) {
  useVideoCaptureBlock();
  const [played, setPlayed] = React.useState(false);
  const firstPlay = React.useCallback(() => setPlayed(true), []);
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
      pause: () => {
        pbRef.current?.pause();
        setStops((n) => n + 1);
      },
    }),
    [],
  );
  // Where the lecture was when its address ran out, to carry on from there with a new one.
  const carryOn = React.useRef<number | null>(null);
  const renewed = React.useRef(0);

  React.useEffect(() => {
    let live = true;
    void (async () => {
      // A rooted Android or a jailbroken iPhone can switch the screenshot block off, so the server refuses the video there.
      const rooted = compromised ?? (await isTampered());
      try {
        const access = streamView(await api.post<unknown>(`/lectures/${encodeURIComponent(lessonId)}/stream`, { deviceCompromised: rooted }), session.store.get().me?.watermark.text);
        if (!live) return;
        if (access) setPhase({ kind: "ready", access: carryOn.current !== null ? { ...access, resumeSeconds: carryOn.current } : access });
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

  // Android: headphones pulled out or switched off. The lecture stops instead of going on out loud (iPhone does it itself).
  React.useEffect(
    () =>
      watchHeadphonesOut(() => {
        pbRef.current?.pause();
        setStops((n) => n + 1);
      }),
    [],
  );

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
  const sides = full ? { left: insets.left, right: insets.right, bottom: Math.min(insets.bottom, 12) } : { left: 0, right: 0, bottom: 0 };

  const retry = () => {
    setPhase({ kind: "loading" });
    setAttempt((a) => a + 1);
  };
  const carryOnFrom = (time: number) => {
    carryOn.current = time;
    retry();
  };

  let body: React.ReactNode;
  if (phase.kind === "loading") body = <skin.Getting />;
  else if (phase.kind === "refused" || phase.kind === "error") body = <skin.Stopped kind={phase.kind} message={phase.message} retry={retry} />;
  else {
    const Surface = phase.access.url.startsWith("mock://") ? MockSurface : RealSurface;
    body = (
      <Surface access={phase.access}>
        {(pb) => {
          pbRef.current = pb;
          return (
            <>
              <TimeReporter pb={pb} onTime={onTime} />
              {pb.failed ? (
                <>
                  <Renew onFail={() => renewIfExpired(phase.access, pb.time)} />
                  <BackOnline onBack={() => carryOnFrom(pb.time)} />
                  <skin.Stopped kind="stopped" message={`The lecture stopped. ${reasonOf(pb.failed)}`} retry={() => carryOnFrom(pb.time)} />
                </>
              ) : (
                <skin.Controls pb={pb} full={full} onFull={onFull} onFirstPlay={firstPlay} sides={sides} stops={stops} />
              )}
              {over}
              <Watermark text={phase.access.watermark.text} font={skin.font} />
            </>
          );
        }}
      </Surface>
    );
  }

  return (
    <View testID="player" style={[frame, { backgroundColor: BLACK, overflow: "hidden" }]}>
      {full ? <StatusBar hidden /> : null}
      {body}
      {skin.Intro ? <skin.Intro gone={played} /> : null}
      {captured ? (
        <View testID="player-captured" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: BLACK, alignItems: "center", justifyContent: "center", padding: 24 }}>
          <skin.Hidden />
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
function TimeReporter({ pb, onTime }: { pb: Playback; onTime?: LecturePlayerProps["onTime"] }) {
  const t = Math.floor(pb.time);
  React.useEffect(() => {
    onTime?.(t, pb.duration, pb.playing);
  }, [t, pb.duration, pb.playing, onTime]);
  return null;
}
