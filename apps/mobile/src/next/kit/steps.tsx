import * as React from "react";
import { Image, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { BlueCard, lifted } from "./card";
import { Icon, type IconName } from "./icon";
import { Room, useGround, useLook, useRoom } from "./look";
import { T, wordStyle, type Tone } from "./text";
import { font, radius, SPRING } from "./tokens";
import { Press } from "./touch";

export type BlockTone = "full" | "empty" | "next" | "sent";
/** One numbered block: blue is done, grey is still to come, an outline is the next one, pale waits for a yes. */
export function Block({ children, tone = "empty", size, high, testID }: { children?: string | number; tone?: BlockTone; size?: number; /** Fills its row, this high. */ high?: number; testID?: string }) {
  const l = useLook();
  const { c } = l;
  const ground = useGround();
  const blue = ground === "blue";
  const back = blue ? (tone === "full" ? "#ffffff" : "rgba(255,255,255,0.16)") : { full: c.blue, empty: c.rest, next: c.card, sent: c.tint }[tone];
  const word = blue ? (tone === "full" ? "#1f35e0" : "#ffffff") : { full: "#ffffff", empty: c.soft, next: c.word, sent: c.word }[tone];
  const line = tone === "next" || tone === "sent";
  return (
    <View testID={testID} style={{ minWidth: size, minHeight: size ?? high ?? 40, flex: size ? undefined : 1, borderRadius: size && size > 50 ? radius : 5, alignItems: "center", justifyContent: "center", backgroundColor: back, borderWidth: line ? 2.5 : 0, borderColor: blue ? "#ffffff" : c.word }}>
      {children === undefined ? null : (
        <T v="bold" center style={{ color: word, fontSize: size && size > 50 ? 26 : l.grow(high ? 13 : 9, 0.45), lineHeight: size && size > 50 ? 30 : l.grow(high ? 13 : 9, 0.45) * 1.2 }}>
          {String(children)}
        </T>
      )}
    </View>
  );
}

/** Narrower than this it is a phone. */
const PHONE = 560;

export type BlocksProps = { of: number; done: number; now?: number; sent?: number | number[]; kind?: "cases" | "pages" | "points"; onPress?: (n: number) => void; label?: string; /** Four in a row, large: the page after a big step. */ tall?: boolean; testID?: string };
/** Cases, pages or points as blocks. The words beside them say the same, so a screen reader reads those. */
export function Blocks({ of, done, now, sent, kind = "cases", onPress, label, tall, testID }: BlocksProps) {
  const l = useLook();
  const { c } = l;
  const room = useRoom();
  const ground = useGround();
  if (kind === "points") {
    const n = Math.max(0, of);
    // More than 24 would be dust: then one bar.
    if (n > 24)
      return (
        <View testID={testID} accessible accessibilityLabel={label ?? `${done} of ${of}`} style={{ height: 10, borderRadius: 3, backgroundColor: c.rest, overflow: "hidden" }}>
          <View style={{ height: 10, width: `${(100 * done) / of}%`, backgroundColor: c.blue }} />
        </View>
      );
    return (
      <View testID={testID} accessible accessibilityLabel={label ?? `${done} of ${of}`} style={{ flexDirection: "row", gap: 4, flexGrow: 1 }}>
        {Array.from({ length: n }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 10, borderRadius: 3, backgroundColor: i < done ? (ground === "blue" ? "#ffffff" : c.blue) : ground === "blue" ? "rgba(255,255,255,0.25)" : c.rest }} />
        ))}
      </View>
    );
  }
  const pages = kind === "pages";
  const gap = pages ? 4 : 5;
  // Blocks that can be pressed need room for a finger: on a narrow phone they stand in two rows.
  const small = pages ? (onPress ? 44 : 30) : onPress ? Math.max(32, l.grow(16, 0.5)) : l.grow(16, 0.5);
  const fits = Math.floor((room + gap) / (small + gap));
  // Cases on a phone: two rows of large blocks instead of one thin line. A tablet keeps one row.
  const two = kind === "cases" && !tall && room < PHONE && of > 4;
  const cols = tall ? 4 : two ? Math.max(1, Math.min(fits, Math.ceil(of / 2))) : pages ? Math.max(1, fits) : fits >= of ? of : Math.max(1, Math.min(fits, Math.ceil(of / Math.ceil(of / Math.max(1, fits)))));
  const rows: number[][] = [];
  for (let i = 0; i < of; i += cols) rows.push(Array.from({ length: Math.min(cols, of - i) }, (_, k) => i + k + 1));
  const size = tall ? Math.min(74, (Math.min(room, 420) - 24) / 4) : undefined;
  return (
    <View testID={testID} accessible={!onPress} accessibilityLabel={onPress ? undefined : (label ?? `${done} of ${of}`)} style={{ gap: tall ? 8 : gap, maxWidth: tall ? 420 : undefined }}>
      {rows.map((r, k) => (
        <View key={k} style={{ flexDirection: "row", gap: tall ? 8 : gap }}>
          {r.map((n) => {
            const tone: BlockTone = n <= done ? "full" : (Array.isArray(sent) ? sent.includes(n) : n === sent) ? "sent" : n === now ? "next" : "empty";
            const block = (
              <FillOnce on={tone === "full"}>
                <Block tone={tone} size={pages ? small : size} high={two ? 54 : undefined}>
                  {n}
                </Block>
              </FillOnce>
            );
            return (
              <View key={n} style={pages ? null : { flex: 1 }}>
                {onPress ? (
                  <Press onPress={() => onPress(n)} label={`${pages ? "Page" : "Case"} ${n}${{ full: ", done", sent: ", sent", next: ", next", empty: "" }[tone]}`} style={{ minWidth: 0, justifyContent: "center" }}>
                    {block}
                  </Press>
                ) : (
                  block
                )}
              </View>
            );
          })}
          {/* The last row keeps the size of the others. */}
          {!pages && r.length < cols ? Array.from({ length: cols - r.length }, (_, i) => <View key={`e${i}`} style={{ flex: 1 }} />) : null}
        </View>
      ))}
    </View>
  );
}
/** A block that becomes full while you look at it jumps a little: papers were accepted. */
function FillOnce({ on, children }: { on: boolean; children: React.ReactNode }) {
  const { calm } = useLook();
  const was = React.useRef(on);
  const v = useSharedValue(1);
  React.useEffect(() => {
    if (on && !was.current && !calm) {
      v.set(0);
      v.set(withTiming(1, { duration: 420, easing: SPRING }));
    }
    was.current = on;
  }, [on, calm, v]);
  const s = useAnimatedStyle(() => ({ transform: [{ scale: 1.6 - 0.6 * v.value }, { rotate: `${(1 - v.value) * -8}deg` }] }));
  return <Animated.View style={[{ flex: 1 }, s]}>{children}</Animated.View>;
}

export type BadgeTone = "good" | "careful" | "problem" | "word" | "plain";
const BADGE: Record<BadgeTone, IconName> = { good: "check", careful: "late", problem: "warn", word: "info", plain: "clock" };
/** A word that says the state, always with its drawing: never colour alone. */
export function Badge({ children, tone = "plain", icon, testID }: { children: string; tone?: BadgeTone; icon?: IconName; testID?: string }) {
  const { c } = useLook();
  const back = { good: c.leafbg, careful: c.amberbg, problem: c.brickbg, word: c.tint, plain: c.rest }[tone];
  const t: Tone = tone === "plain" ? "soft" : tone;
  return (
    <View testID={testID} style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 5, backgroundColor: back, borderRadius: 5, paddingVertical: 3, paddingLeft: 6, paddingRight: 8, maxWidth: "100%" }}>
      <Icon name={icon ?? BADGE[tone]} tone={t} size="small" />
      <T v="small" tone={t} style={{ fontFamily: font.bold, flexShrink: 1 }}>
        {children}
      </T>
    </View>
  );
}

/** Lands once, a little crooked: Accepted, Sent, Done. */
export function Stamp({ children, tone, delay = 0, testID }: { children: string; tone?: Tone; delay?: number; testID?: string }) {
  const l = useLook();
  const room = useRoom();
  const ground = useGround();
  const v = useSharedValue(l.calm ? 1 : 0);
  React.useEffect(() => {
    v.set(withDelay(delay, withTiming(1, { duration: l.calm ? 0 : 250, easing: SPRING })));
  }, [v, delay, l.calm]);
  const s = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 2), transform: [{ rotate: "-9deg" }, { scale: 2.2 - 1.2 * v.value }] }));
  const colour = ground === "blue" ? "#ffffff" : tone === "problem" ? l.c.brickword : l.c.word;
  const size = Math.min(48, room * 0.14, (room * 1.25) / children.length);
  return (
    <Animated.View testID={testID} style={[{ alignSelf: "center", borderWidth: 4, borderColor: colour, borderRadius: radius, padding: 3 }, s]}>
      <View style={{ borderWidth: 1.5, borderColor: colour, borderRadius: 4, paddingVertical: 6, paddingHorizontal: 12 }}>
        <T v="bold" style={{ fontFamily: font.stamp, fontSize: size, lineHeight: size * 1.1, letterSpacing: -0.03 * size, color: colour }}>
          {children}
        </T>
      </View>
    </Animated.View>
  );
}

// Six quiet grounds a drawn face can have. They never mean anything, so they are not the colours for good or problem.
const FACE = [
  ["#1f35e0", "#ffffff"],
  ["#c9d2ff", "#1828b8"],
  ["#10131f", "#ffffff"],
  ["#d9e9a4", "#2c3a08"],
  ["#f0d9c4", "#5a3413"],
  ["#cfe3e6", "#17414a"],
] as const;
export function faceOf(name: string): number {
  let h = 7;
  for (const ch of name.trim().toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % FACE.length;
}
export function lettersOf(name: string): string {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? (w[w.length - 1]?.[0] ?? "") : "")).toUpperCase() || "?";
}
/** The person: their photo, else their letters on a cut paper shape, always the same for the same name. */
export function Avatar({ name, photo, size = 44, testID }: { name: string; photo?: string | null; size?: number; testID?: string }) {
  const [broken, setBroken] = React.useState<string | null>(null);
  const { c } = useLook();
  const [face, word] = FACE[faceOf(name)]!;
  // The dark face would be a hole in a dark card.
  const back = c.dark && face === "#10131f" ? "#3d4566" : face;
  const show = photo && broken !== photo;
  return (
    <View testID={testID} accessible={false} aria-hidden style={{ width: size, height: size, borderRadius: Math.max(6, size * 0.17), overflow: "hidden", backgroundColor: back, alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {show ? (
        <Image source={{ uri: photo }} onError={() => setBroken(photo)} style={{ width: size, height: size }} resizeMode="cover" />
      ) : (
        <>
          <Svg width={size} height={size} viewBox="0 0 44 44" style={{ position: "absolute" }}>
            <Path d="M4 46 L7 35 L15 31 L29 31 L37 35 L41 46 Z" fill={word} opacity={0.16} />
            <Circle cx={22} cy={19} r={11.5} fill={word} opacity={0.12} />
          </Svg>
          <T style={{ color: word, fontFamily: font.title, fontSize: size * 0.4, lineHeight: size * 0.5, letterSpacing: -0.4 }}>{lettersOf(name)}</T>
        </>
      )}
    </View>
  );
}

export type PathStep = { id: string; icon: IconName; title: string; sub?: string; body?: React.ReactNode; facts?: React.ComponentProps<typeof BlueCard>["facts"]; lead?: string; big?: string };
/** The way of a day. What is done has a tick, what you are in is blue and open, the rest waits. */
export function PathSteps({ steps, now, onOpen, testID }: { steps: PathStep[]; now: number; onOpen?: (id: string) => void; testID?: string }) {
  const l = useLook();
  const { c, fit } = l;
  // Large words: the steps that are done fold into the last one, so the step you are in stays in view.
  const from = fit === "tight" && now > 1 ? now - 1 : 0;
  return (
    <View testID={testID} style={{ gap: 8 }}>
      {steps.map((s, i) => {
        if (i < from) return null;
        if (i === now)
          return (
            <View key={s.id} accessibilityState={{ selected: true }}>
              <BlueCard icon={s.icon} kind={s.title} lead={s.lead} big={s.big} facts={s.facts}>
                {s.body}
              </BlueCard>
            </View>
          );
        const past = i < now;
        const line = (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 48 }}>
            <View style={[{ width: 44, height: 44, borderRadius: radius, alignItems: "center", justifyContent: "center", backgroundColor: past ? c.blue : c.card }, past ? null : lifted(l)]}>
              <Icon name={past ? "check" : s.icon} colour={past ? "#ffffff" : c.soft} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="bold">{s.title}</T>
              {s.sub ? <T v="small">{s.sub}</T> : null}
            </View>
          </View>
        );
        return (
          <View key={s.id}>
            {i > from && i - 1 !== now ? <View style={{ position: "absolute", left: 20.5, top: -12, height: 16, width: 3, backgroundColor: c.rest }} /> : null}
            {onOpen && past ? (
              <Press onPress={() => onOpen(s.id)} label={`${s.title}, ${s.sub ?? "done"}`}>
                {line}
              </Press>
            ) : (
              line
            )}
          </View>
        );
      })}
    </View>
  );
}

/** Where you are in a job of a few steps: Ask, Answers, Check. */
export function StepLine({ words, on, onPress }: { words: string[]; on: number; onPress?: (i: number) => void }) {
  const { c, fit } = useLook();
  const list = fit === "tight" ? words.map((w, i) => (i === on ? w : "")) : words;
  return (
    <View style={{ flexDirection: "row", gap: 6 }} accessibilityRole="progressbar" accessibilityLabel={`Step ${on + 1} of ${words.length}: ${words[on]}`}>
      {list.map((w, i) => {
        const body = (
          <View style={{ gap: 5 }}>
            <View style={{ height: 8, borderRadius: 3, backgroundColor: i <= on ? c.blue : c.rest }} />
            {w ? (
              <T v="small" tone={i === on ? "word" : "soft"} style={i === on ? { fontFamily: font.bold } : null}>
                {w}
              </T>
            ) : null}
          </View>
        );
        return (
          <View key={i} style={{ flex: fit === "tight" && i === on ? 3 : 1 }}>
            {onPress && i < on ? (
              <Press onPress={() => onPress(i)} label={words[i]} style={{ minWidth: 0 }}>
                {body}
              </Press>
            ) : (
              body
            )}
          </View>
        );
      })}
    </View>
  );
}

/** The steps of a dose as stairs. `part` is the height, 1 for the highest. The words are the medicine's own. */
export function DoseSteps({ items, on, onChange, testID }: { items: { label: string; part: number }[]; on: number; onChange?: (i: number) => void; testID?: string }) {
  const l = useLook();
  const { c, fit } = l;
  const room = useRoom();
  const base = l.weak ? 150 : 190;
  if (fit === "tight" || room / items.length < 3.6 * l.rem)
    return (
      <View testID={testID} style={{ gap: 7 }} accessibilityRole="radiogroup">
        {items.map((d, i) => (
          <Press key={d.label} onPress={() => onChange?.(i)} role="radio" label={d.label} state={{ checked: i === on }} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: Math.max(16, room * 0.4 * d.part), height: 34, borderRadius: 7, backgroundColor: i === on ? c.blue : c.rest }} />
            <T v="bold" tone={i === on ? "word" : "ink"} flex>
              {d.label}
            </T>
          </Press>
        ))}
      </View>
    );
  return (
    <View testID={testID} style={{ flexDirection: "row", gap: 7, alignItems: "flex-end" }} accessibilityRole="radiogroup">
      {items.map((d, i) => (
        <View key={d.label} style={{ flex: 1 }}>
          <Press onPress={() => onChange?.(i)} role="radio" label={d.label} state={{ checked: i === on }} style={{ minWidth: 0, justifyContent: "flex-end", gap: 7 }}>
            <Room width={room / items.length - 7}>
              <T v="bold" center tone={i === on ? "word" : "ink"} style={{ lineHeight: wordStyle("bold", l, 0).fontSize! * 1.08 }}>
                {d.label}
              </T>
            </Room>
            <View style={[{ height: Math.max(22, base * d.part), borderRadius: 7, backgroundColor: i === on ? c.blue : c.card }, lifted(l, i === on)]} />
          </Press>
        </View>
      ))}
    </View>
  );
}
