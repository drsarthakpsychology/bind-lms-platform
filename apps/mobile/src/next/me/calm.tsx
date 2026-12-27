import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { MUSCLE_GROUPS, PATTERNS, phaseAt, RELEASE_SECS, SENSES, TENSE_SECS, type PatternId } from "@/calm/data";
import { haptic } from "@/lib/haptics";
import { Arrive, Button, Card, Empty, Field, goBack, open, Pop, Press, Quiet, Screen, Stack, T, useLook } from "@/next/kit";
import { font } from "@/next/kit/tokens";
import { BluePage } from "./blue-page";
import { Talk } from "./care";
import { useStepBack } from "./use-back";

/** Petals cut from paper, one inside the other. */
const petals = (r: number, n: number, deep: number, turn: number): string => {
  const p = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * 2 * Math.PI + turn;
    const k = (i % 2 ? r - deep : r) + Math.sin(i * 7.3 + turn) * 0.9;
    return [100 + Math.cos(a) * k, 100 + Math.sin(a) * k] as const;
  });
  const mid = (a: readonly [number, number], b: readonly [number, number]) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M${mid(p[p.length - 1]!, p[0]!)}${p.map((q, i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(q, p[(i + 1) % p.length]!)}`).join("")}Z`;
};
const LAYERS = [
  { d: petals(98, 9, 13, 0), fill: "#4a5cf5" },
  { d: petals(80, 9, 11, 0.35), fill: "#8e9bff" },
  { d: petals(61, 9, 8, 0.7), fill: "#fbfaf5" },
];
/** The paper flower that opens and closes. `open` is 0 to 1, `secs` how long it takes to get there. */
export function Flower({ open: to, secs, size, children }: { open: number; secs: number; size: number; children?: React.ReactNode }) {
  const { calm } = useLook();
  const v = useSharedValue(0.35);
  React.useEffect(() => {
    v.set(withTiming(calm ? 0.8 : to, { duration: calm ? 0 : secs * 1000, easing: secs > 1.5 ? Easing.inOut(Easing.sin) : Easing.out(Easing.cubic) }));
  }, [to, secs, calm, v]);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: 0.5 + 0.5 * v.value }, { rotate: `${v.value * 26}deg` }] }));
  const b = useAnimatedStyle(() => ({ transform: [{ scale: 0.56 + 0.44 * v.value }, { rotate: `${-v.value * 16}deg` }] }));
  const c = useAnimatedStyle(() => ({ transform: [{ scale: 0.74 + 0.26 * v.value }, { rotate: `${v.value * 8}deg` }] }));
  const styles = [a, b, c];
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {LAYERS.map((x, i) => (
        <Animated.View key={i} style={[{ position: "absolute", width: size, height: size }, styles[i]]}>
          <Svg width={size} height={size} viewBox="0 0 200 200">
            <Path d={x.d} fill="#080b1c" opacity={0.14} transform="translate(0 3.500)" />
            <Path d={x.d} fill={x.fill} />
          </Svg>
        </Animated.View>
      ))}
      {children}
    </View>
  );
}

/** Seconds since Start, while it runs. After `end` seconds it says so, once. */
function useClock(on: boolean, end: number, onEnd: () => void): number {
  const [t, setT] = React.useState(0);
  const over = React.useRef(onEnd);
  React.useEffect(() => {
    over.current = onEnd;
  });
  React.useEffect(() => {
    if (!on) return;
    const start = Date.now();
    const id = setInterval(() => {
      const now = (Date.now() - start) / 1000;
      if (now >= end) {
        clearInterval(id);
        over.current();
      } else setT((old) => (Math.floor(now * 4) === Math.floor(old * 4) ? old : now));
    }, 125);
    return () => {
      clearInterval(id);
      setT(0);
    };
  }, [on, end]);
  return t;
}
/** The screen stays on while somebody follows it. */
function Awake() {
  useKeepAwake();
  return null;
}
const Center = ({ word, count }: { word: string; count?: number | null }) => {
  const l = useLook();
  return (
    <View style={{ alignItems: "center" }} accessibilityLiveRegion="polite" accessible accessibilityLabel={word}>
      <T center style={{ fontFamily: font.title, fontSize: Math.min(24, l.grow(12, 0.6)), lineHeight: 28, color: "#10131f" }}>
        {word}
      </T>
      {count ? <T style={{ fontFamily: font.number, fontSize: 40, lineHeight: 44, color: "#1f35e0" }}>{String(count)}</T> : null}
    </View>
  );
};

const NAMES: Record<PatternId, string> = { slow: "Slow", box: "Box", "478": "4, 7, 8" };
const HOW: Record<PatternId, string> = { slow: "In for 4, out for 6.", box: "In for 4, hold 4, out for 4, hold 4.", "478": "In for 4, hold 7, out for 8." };

function Breathing({ home }: { home: string }) {
  const { width, height } = useLook();
  const [pattern, setPattern] = React.useState<PatternId>("slow");
  const [mins, setMins] = React.useState("1");
  const [state, setState] = React.useState<"ready" | "on" | "done">("ready");
  const total = Number(mins) * 60;
  const t = useClock(state === "on", total, () => setState("done"));
  const phase = phaseAt(pattern, t);
  const now = PATTERNS[pattern].phases[phase.index]!;
  // A small touch at every change, so the eyes can stay closed.
  React.useEffect(() => {
    if (state === "on") haptic.select();
  }, [phase.index, state]);
  useStepBack(state === "on", () => setState("ready"));
  const on = state === "on";
  const size = Math.min(width - 48, height * 0.42, 380);
  const left = Math.max(0, Math.ceil(total - t));
  return (
    <BluePage
      back={home}
      onClose={on ? () => setState("ready") : undefined}
      title={state === "done" ? "Well done" : on ? undefined : "Breathe"}
      top={on ? <T v="h3">{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</T> : undefined}
      testID="calm-breathing"
      foot={
        on ? (
          <Quiet onPress={() => setState("ready")} testID="breath-stop">
            Stop
          </Quiet>
        ) : (
          <>
            <Button icon={state === "done" ? "refresh" : "play"} onPress={() => setState("on")} testID="breath-start">
              {state === "done" ? "Once more" : "Start"}
            </Button>
            {state === "done" ? <Quiet onPress={() => goBack(home)}>That was enough</Quiet> : null}
          </>
        )
      }
    >
      <View style={{ flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 12 }}>
        <Flower size={size} open={on ? now.to : 0.35} secs={on ? (now.label === "Hold" ? 0.2 : now.secs) : 0.6}>
          {on ? <Awake /> : null}
          <Center word={on ? now.label : state === "done" ? "Rest" : "Ready"} count={on ? phase.left : null} />
        </Flower>
      </View>
      {on ? null : (
        <View style={{ gap: 12 }}>
          <T v="lead">{state === "done" ? "Notice how your shoulders feel now." : `Follow the flower. ${HOW[pattern]}`}</T>
          <Pick items={(["slow", "box", "478"] as const).map((id) => ({ id, title: NAMES[id] }))} on={pattern} onChange={setPattern} label="Way of breathing" />
          <Pick items={["1", "3", "5"].map((id) => ({ id, title: `${id} min` }))} on={mins} onChange={setMins} label="How long" />
        </View>
      )}
    </BluePage>
  );
}
/** Three choices on blue. */
function Pick<K extends string>({ items, on, onChange, label }: { items: { id: K; title: string }[]; on: K; onChange: (k: K) => void; label: string }) {
  const { c } = useLook();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", gap: 8 }}>
      {items.map((x) => (
        <View key={x.id} style={{ flex: 1 }}>
          <Press onPress={() => (haptic.select(), onChange(x.id))} role="radio" label={`${label}: ${x.title}`} state={{ checked: on === x.id }} testID={`pick-${x.id}`} style={{ minHeight: 48, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: on === x.id ? "#ffffff" : c.deep }}>
            <T v="bold" center style={{ color: on === x.id ? "#1f35e0" : "#ffffff" }}>
              {x.title}
            </T>
          </Press>
        </View>
      ))}
    </View>
  );
}

function Muscles({ home }: { home: string }) {
  const { width, height } = useLook();
  const [state, setState] = React.useState<"ready" | "on" | "done">("ready");
  const per = TENSE_SECS + RELEASE_SECS;
  const t = useClock(state === "on", per * MUSCLE_GROUPS.length, () => setState("done"));
  const g = Math.min(MUSCLE_GROUPS.length - 1, Math.floor(t / per));
  const within = t - g * per;
  const tense = within < TENSE_SECS;
  const [name, how] = MUSCLE_GROUPS[g]!;
  React.useEffect(() => {
    if (state === "on") haptic.select();
  }, [tense, g, state]);
  useStepBack(state === "on", () => setState("ready"));
  const on = state === "on";
  return (
    <BluePage
      back={home}
      onClose={on ? () => setState("ready") : undefined}
      title={state === "done" ? "Let everything rest" : on ? undefined : "Let go of your muscles"}
      testID="calm-muscles"
      foot={
        on ? (
          <Quiet onPress={() => setState("ready")}>Stop</Quiet>
        ) : (
          <Button icon={state === "done" ? "refresh" : "play"} onPress={() => setState("on")} testID="muscles-start">
            {state === "done" ? "Once more" : "Start"}
          </Button>
        )
      }
    >
      <View style={{ flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 12 }}>
        <Flower size={Math.min(width - 72, height * 0.38, 340)} open={on ? (tense ? 0 : 1) : 0.35} secs={tense ? 0.4 : RELEASE_SECS * 0.7}>
          {on ? <Awake /> : null}
          <Center word={on ? (tense ? "Tighten" : "Let go") : state === "done" ? "Rest" : "Ready"} count={on ? Math.ceil(tense ? TENSE_SECS - within : per - within) : null} />
        </Flower>
      </View>
      {on ? (
        <Pop on={g} style={{ gap: 4, minHeight: 92 }}>
          <T v="h2">{name}</T>
          <T v="lead">{tense ? how : "Let go. Feel the difference."}</T>
        </Pop>
      ) : (
        <T v="lead">{state === "done" ? "Stay like this for a moment before you stand up." : "Sit or lie down. Tighten each part for 5 seconds, then let it go."}</T>
      )}
    </BluePage>
  );
}

function Grounding({ home }: { home: string }) {
  const l = useLook();
  const [step, setStep] = React.useState(0);
  const [seen, setSeen] = React.useState<number[]>([]);
  const sense = SENSES[step];
  const go = (n: number) => {
    setSeen([]);
    setStep(n);
  };
  useStepBack(step > 0, () => go(step - 1));
  if (!sense)
    return (
      <BluePage back={home} title="You are here" testID="calm-grounding" foot={<Button onPress={() => goBack(home)}>Done</Button>}>
        <View style={{ flexGrow: 1, justifyContent: "center", gap: 10 }}>
          <T v="h2">In this room, right now.</T>
          <T v="lead">Take one slow breath before you go on.</T>
        </View>
      </BluePage>
    );
  const all = seen.length >= sense.n;
  const box = Math.min(76, Math.floor((Math.min(l.width, 560) - 64 - 4 * 8) / 5));
  return (
    <Screen title="Look around you" back={home} testID="calm-grounding" dock={<Button key={step} soft={!all} onPress={() => go(step + 1)} testID="grounding-next">{step === SENSES.length - 1 ? "Finish" : "Next"}</Button>}>
      <Pop on={step}>
        <Card gap={16}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 14 }}>
            <T style={{ fontFamily: font.number, fontSize: 104, lineHeight: 104 }} tone="word">
              {String(sense.n)}
            </T>
            <T v="h2" flex style={{ paddingBottom: 14 }}>
              {`${sense.n === 1 ? "thing" : "things"} you can ${sense.verb}`}
            </T>
          </View>
          <T>{sense.prompt}</T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {Array.from({ length: sense.n }, (_, i) => {
              const on = seen.includes(i);
              return (
                <Press key={i} role="checkbox" state={{ checked: on }} label={`Thing ${i + 1}`} onPress={() => (haptic.select(), setSeen(on ? seen.filter((x) => x !== i) : [...seen, i]))} testID={`notice-${i}`} style={{ width: box, height: box, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: on ? l.c.blue : l.c.rest }}>
                  <T v="h3" style={{ color: on ? "#ffffff" : l.c.soft }}>
                    {String(i + 1)}
                  </T>
                </Press>
              );
            })}
          </View>
        </Card>
      </Pop>
      <T v="small">Press one block for each thing you found.</T>
    </Screen>
  );
}

function Worry({ home }: { home: string }) {
  const [at, setAt] = React.useState<"write" | "sort" | "plan" | "planned" | "gone">("write");
  const [worry, setWorry] = React.useState("");
  const [step, setStep] = React.useState("");
  const [when, setWhen] = React.useState("");
  useStepBack(at === "sort" || at === "plan", () => setAt(at === "plan" ? "sort" : "write"));
  const again = () => {
    setWorry("");
    setStep("");
    setWhen("");
    setAt("write");
  };
  const title = { write: "What worries you?", sort: "Can you do something?", plan: "One small step", planned: "You have a plan", gone: "Let it go for now" }[at];
  return (
    <Screen
      title={title}
      back={home}
      testID="calm-worry"
      dock={
        at === "write" ? (
          <Button key="a" off={worry.trim().length < 3 ? "Write one worry" : false} onPress={() => setAt("sort")} testID="worry-next">
            Next
          </Button>
        ) : at === "plan" ? (
          <Button key="b" off={step.trim().length < 3 ? "Write one step" : false} onPress={() => setAt("planned")} testID="worry-plan">
            That is my step
          </Button>
        ) : at === "planned" || at === "gone" ? (
          <Button key="c" onPress={() => goBack(home)}>
            Done
          </Button>
        ) : undefined
      }
    >
      {at === "write" ? <Field label="One worry, in your words" hint="I am not ready for Monday" value={worry} onChange={setWorry} lines={4} max={300} testID="worry-text" /> : <Card>{<T v="read">{worry.trim()}</T>}</Card>}
      {at === "write" ? <T v="small">It stays on this page. Nobody else reads it, and it is gone when you leave.</T> : null}
      {at === "sort" ? (
        <Stack gap={16}>
          <T tone="soft">Even one small thing, today or this week.</T>
          <Button icon="check" onPress={() => setAt("plan")} testID="worry-yes">
            Yes, I can do something
          </Button>
          <Quiet icon="leave" onPress={() => setAt("gone")} testID="worry-no">
            No, it is not in my hands
          </Quiet>
        </Stack>
      ) : null}
      {at === "plan" ? (
        <Stack gap={16}>
          <Field label="What will you do?" hint="Read chapter 3 for 30 minutes" value={step} onChange={setStep} max={160} testID="worry-step" />
          <Field label="When?" hint="Tomorrow at 7 in the morning" value={when} onChange={setWhen} max={80} />
        </Stack>
      ) : null}
      {at === "planned" ? (
        <Card tone="good">
          <T v="h3">{step.trim()}</T>
          {when.trim() ? <T>{when.trim()}</T> : null}
          <T tone="soft">The worry has done its job. You can put it down until then.</T>
        </Card>
      ) : null}
      {at === "gone" ? <T>You looked at it, and it is not yours to change today. When it comes back, say: I have seen you. Then breathe out slowly.</T> : null}
      {at === "planned" || at === "gone" ? <Quiet onPress={again}>Another worry</Quiet> : null}
      {at === "gone" ? <Quiet icon="heart" onPress={() => open(`${home === "/free" ? "/free" : ""}/calm/breathing`)}>Breathe for a minute</Quiet> : null}
    </Screen>
  );
}

/** /calm/[id], and the same for visitors under /free. */
export function CalmPage({ home = "/care" }: { home?: string }) {
  const { id } = useLocalSearchParams<{ id?: string }>();
  if (id === "breathing") return <Breathing home={home} />;
  if (id === "muscles") return <Muscles home={home} />;
  if (id === "grounding") return <Grounding home={home} />;
  if (id === "worry") return <Worry home={home} />;
  return (
    <Screen title="Care" back={home}>
      <Empty title="This one is not here" button="See all of them" onPress={() => goBack(home)}>
        Choose one from the list.
      </Empty>
      <Arrive>
        <Talk />
      </Arrive>
    </Screen>
  );
}
