import * as React from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { atEnd, clock, nextSpeed, qualityLabel, speedLabel, STALL_MS, useHeld, type ControlsProps, type PlayerSkin, type Quality } from "@/lecture/stream";
import { Icon, Press, T, useLook, type IconName } from "@/next/kit";
import { font } from "@/next/kit/tokens";
import { Slide } from "./slide";

/**
 * What is drawn on the picture of a lecture in the new look. The player, its protection, the watermark and the
 * quality are src/lecture/stream.tsx and are the same as before; the watermark is always drawn above all of this.
 */
const WHITE = "#ffffff";
const PLATE = "rgba(9,11,19,0.62)";
const LINE = { track: "rgba(255,255,255,0.34)", full: WHITE, knob: WHITE };

/** Words on the picture grow only a little: the picture is what matters. */
function W({ children, big }: { children: string; big?: boolean }) {
  const { scale } = useLook();
  const size = (big ? 17 : 14) * Math.min(1.25, scale);
  return (
    <T v="bold" tone="white" center={big} style={{ fontSize: size, lineHeight: Math.round(size * 1.3) }}>
      {children}
    </T>
  );
}

function Plate({ label, onPress, children, wide, testID, expanded }: { label: string; onPress: () => void; children: React.ReactNode; wide?: boolean; testID?: string; expanded?: boolean }) {
  return (
    <Press onPress={onPress} label={label} testID={testID} state={expanded === undefined ? undefined : { expanded }} style={{ minWidth: 48, height: 48, paddingHorizontal: wide ? 10 : 0, borderRadius: 8, backgroundColor: PLATE, alignItems: "center", justifyContent: "center" }}>
      {children}
    </Press>
  );
}

/** Four corners: out to fill the screen, in to leave it. */
function Corners({ inside }: { inside: boolean }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path d={inside ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} stroke={WHITE} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function Dot({ i }: { i: number }) {
  const { calm } = useLook();
  const v = useSharedValue(calm ? 0.9 : 0.3);
  React.useEffect(() => {
    if (!calm) v.set(withDelay(i * 140, withRepeat(withTiming(1, { duration: 420 }), -1, true)));
  }, [calm, i, v]);
  const s = useAnimatedStyle(() => ({ opacity: v.value }));
  return <Animated.View style={[{ width: 10, height: 10, borderRadius: 3, backgroundColor: WHITE }, s]} />;
}
/** Waiting for the picture: three small blocks. */
const Blocks3 = () => (
  <View style={{ flexDirection: "row", gap: 7 }} accessible accessibilityLabel="Loading">
    <Dot i={0} />
    <Dot i={1} />
    <Dot i={2} />
  </View>
);

const COVER = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;

function Controls({ pb, full, onFull, onFirstPlay, sides, stops = 0 }: ControlsProps) {
  const { c, calm } = useLook();
  const [shown, setShown] = React.useState(true);
  // Play was asked for: until the picture moves the button waits instead of looking idle.
  const [wants, setWants] = React.useState(false);
  if (wants && pb.playing && !pb.waiting) setWants(false);
  const [seen, setSeen] = React.useState(stops);
  if (stops !== seen) {
    setSeen(stops);
    setWants(false);
  }
  const stalled = useHeld(!!pb.waiting && pb.ready, STALL_MS);
  const loading = !!pb.waiting && (pb.playing || wants);
  const [picking, setPicking] = React.useState(false);
  const canPick = !!pb.setQuality && (pb.qualities?.length ?? 0) > 1;
  if (picking && (!shown || !canPick)) setPicking(false);
  React.useEffect(() => {
    if (!pb.playing || !shown || picking) return;
    const id = setTimeout(() => setShown(false), 3000);
    return () => clearTimeout(id);
  }, [pb.playing, shown, picking]);
  // Something else stopped it (a phone call, headphones out, the end): the buttons come back. A stall is not a stop.
  const ran = React.useRef(false);
  React.useEffect(() => {
    if (pb.playing) ran.current = true;
    if (pb.playing || pb.waiting || !ran.current) return;
    const id = setTimeout(() => {
      ran.current = false;
      setShown(true);
    }, 300);
    return () => clearTimeout(id);
  }, [pb.playing, pb.waiting]);
  const on = pb.playing || wants;
  const toggle = () => {
    if (on) {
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
    <Pressable accessibilityRole="button" accessibilityLabel={picking ? "Close the list" : shown ? "Hide the buttons" : "Show the buttons"} onPress={() => (picking ? setPicking(false) : setShown((s) => !s))} style={COVER} testID="player-surface">
      {shown ? (
        <Animated.View entering={calm ? undefined : FadeIn.duration(140)} exiting={calm ? undefined : FadeOut.duration(140)} style={{ flex: 1, justifyContent: "space-between", backgroundColor: "rgba(0,0,0,0.26)" }}>
          <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 6, padding: 8, paddingLeft: 8 + sides.left, paddingRight: 8 + sides.right }}>
            {canPick ? (
              <Plate wide label={`Picture ${qualityLabel(pb.quality ?? "auto")}. Change it`} expanded={picking} onPress={() => setPicking((p) => !p)} testID="player-quality">
                <W>{qualityLabel(pb.quality ?? "auto")}</W>
              </Plate>
            ) : null}
            <Plate wide label={`Speed ${speedLabel(pb.rate)}. Change it`} onPress={() => pb.setRate(nextSpeed(pb.rate))} testID="player-speed">
              <W>{speedLabel(pb.rate)}</W>
            </Plate>
          </View>
          <View pointerEvents="box-none" style={[COVER, { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 22 }]}>
            <Plate label="Back 10 seconds" onPress={() => pb.seek(pb.time - 10)}>
              <W>−10</W>
            </Plate>
            <Press onPress={toggle} label={on ? "Pause" : "Play"} testID="player-play" style={{ width: 72, height: 72, borderRadius: 10, backgroundColor: on ? PLATE : c.lime, alignItems: "center", justifyContent: "center" }}>
              {loading ? <Blocks3 /> : <Icon name={on ? "pause" : "play"} size="large" colour={on ? WHITE : c.onLime} />}
            </Press>
            <Plate label="Forward 10 seconds" onPress={() => pb.seek(pb.time + 10)}>
              <W>+10</W>
            </Plate>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 14 + sides.left, paddingRight: 6 + sides.right, paddingBottom: sides.bottom + 2 }}>
            <W>{clock(pb.time)}</W>
            <Slide at={pb.duration ? pb.time / pb.duration : 0} step={pb.duration ? 30 / pb.duration : 0.05} onChange={(f) => pb.seek(f * pb.duration)} label="Place in the lecture" said={`${clock(pb.time)} of ${clock(pb.duration)}`} colours={LINE} testID="player-scrubber" />
            <W>{clock(pb.duration)}</W>
            {onFull ? (
              <Press onPress={onFull} label={full ? "Leave full screen" : "Full screen"} testID="player-full" style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}>
                <Corners inside={full} />
              </Press>
            ) : null}
          </View>
          {picking && canPick ? (
            <View accessibilityRole="radiogroup" accessibilityLabel="Picture" testID="player-quality-list" style={{ position: "absolute", top: 60, right: 8 + sides.right, minWidth: 132, borderRadius: 8, overflow: "hidden", backgroundColor: "#0b0d15" }}>
              {(["auto", ...(pb.qualities ?? [])] as Quality[]).map((q) => {
                const mine = q === (pb.quality ?? "auto");
                return (
                  <Press
                    key={String(q)}
                    role="radio"
                    label={qualityLabel(q)}
                    state={{ checked: mine }}
                    onPress={() => {
                      setPicking(false);
                      if (!mine) pb.setQuality?.(q);
                    }}
                    style={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14 }}
                  >
                    <View style={{ flex: 1 }}>
                      <W>{qualityLabel(q)}</W>
                    </View>
                    {mine ? <Icon name="check" size="small" colour={WHITE} /> : null}
                  </Press>
                );
              })}
            </View>
          ) : null}
        </Animated.View>
      ) : stalled ? (
        <View pointerEvents="none" style={[COVER, { alignItems: "center", justifyContent: "center" }]}>
          <Blocks3 />
        </View>
      ) : null}
    </Pressable>
  );
}

const MIDDLE = { ...COVER, alignItems: "center", justifyContent: "center", gap: 14, padding: 16 } as const;

const Getting = () => (
  <View style={MIDDLE} testID="player-loading">
    <Blocks3 />
    <W>Getting your lecture ready</W>
  </View>
);

function Way({ icon, children, onPress, testID }: { icon: IconName; children: string; onPress: () => void; testID?: string }) {
  return (
    <Press onPress={onPress} label={children} testID={testID} style={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.18)" }}>
      <Icon name={icon} size="small" colour={WHITE} />
      <W>{children}</W>
    </Press>
  );
}

const Stopped: PlayerSkin["Stopped"] = ({ kind, message, retry }) => (
  <View style={MIDDLE} testID={`player-${kind}`}>
    <W big>{message}</W>
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
      <Way icon="refresh" onPress={retry} testID="player-again">
        Try again
      </Way>
      {/* This phone or account cannot play it now: a person can sort it out. */}
      {kind === "refused" ? (
        <Way icon="message" onPress={() => void openLink(`${BRAND.whatsapp}?text=${encodeURIComponent("Hi, a lecture will not play on my phone in the VIBHA app.")}`)}>
          Write to VIBHA
        </Way>
      ) : null}
    </View>
  </View>
);

const Hidden = () => <W big>Your screen is being recorded or shown somewhere else, so the lecture is hidden. Turn that off to carry on.</W>;

export const SKIN: PlayerSkin = { font: font.medium, Getting, Stopped, Controls, Hidden };
