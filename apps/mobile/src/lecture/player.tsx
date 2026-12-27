import { Check, Maximize, Minimize, RotateCcw, RotateCw } from "lucide-react-native";
import * as React from "react";
import { Pressable, View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue } from "react-native-reanimated";

import { Button, T } from "@/ds";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { Press, Wait, dur, presets, usePressScale } from "@/motion";
import { ThemeProvider, fixed, fonts, layout, space } from "@/theme";
import { LectureIntro, type IntroInfo } from "./intro";
import { PlayPause } from "./playmorph";
import { atEnd, clock, LecturePlayer, nextSpeed, qualityLabel, speedLabel, STALL_MS, useHeld, type ControlsProps, type LecturePlayerProps, type PlayerSkin, type Quality } from "./stream";

/** The lecture player in today's look. The player itself, its protection and its rules: ./stream.tsx. */
export * from "./stream";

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

export function Controls({ pb, full, onFull, onFirstPlay, sides, stops = 0 }: ControlsProps) {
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

export type PlayerProps = Omit<LecturePlayerProps, "skin" | "over"> & {
  /** The intro shown over the video until the first Play (storyboard 5). */
  intro?: IntroInfo;
};

function Getting() {
  return (
    <View testID="player-loading" style={{ flex: 1 }}>
      <Wait size="stage" label="Getting your lecture ready" field testID="player-wait" />
    </View>
  );
}

const Stopped: PlayerSkin["Stopped"] = ({ kind, message, retry }) => (
  <View
    testID={kind === "stopped" ? undefined : `player-${kind}`}
    style={[{ alignItems: "center", justifyContent: "center", padding: space[5], gap: space[3] }, kind === "stopped" ? { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } : { flex: 1 }]}
  >
    <T center style={{ color: fixed.onVideo }}>
      {message}
    </T>
    <ThemeProvider force="light">
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space[2] }}>
        <Button kind="quiet" full={false} label="Try again" onPress={retry} style={{ backgroundColor: fixed.white, borderRadius: layout.radius }} testID={kind === "stopped" ? undefined : `player-${kind}-retry`} />
        {/* Refused (this phone or account cannot play it now): a person can sort it out. */}
        {kind === "refused" ? (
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

const Hidden = () => (
  <T center style={{ color: fixed.onVideo }}>
    Screen recording or mirroring is on, so the lecture is hidden. Turn it off to carry on.
  </T>
);

export function ProtectedPlayer({ intro, ...rest }: PlayerProps) {
  const number = intro?.number;
  const week = intro?.week;
  const skin = React.useMemo<PlayerSkin>(
    () => ({ Getting, Stopped, Controls, Hidden, Intro: week === undefined ? undefined : ({ gone }) => <LectureIntro info={{ number: number ?? null, week }} gone={gone} /> }),
    [number, week],
  );
  return <LecturePlayer {...rest} skin={skin} />;
}
