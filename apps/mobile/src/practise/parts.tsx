import { Check, X as XMark } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";

import Animated from "react-native-reanimated";

import { Button, DrawMark, Sheet, T } from "@/ds";
import { Press, usePressScale, PressFeel } from "@/motion";
import { Rich } from "@/study/rich";
import { Feel } from "./fx";
import { haptic } from "@/lib/haptics";
import { fonts, layout, space, useTheme } from "@/theme";
import type { CaseMark } from "./types";

/** The word for a case mark, for the meta line and screen readers. */
export function markWord(tag: CaseMark, count?: number): string {
  return tag === "new" ? (count && count > 1 ? `${count} new` : "New") : tag === "week" ? "This week" : tag === "done" ? "Done" : "Half way";
}

/**
 * A case mark at the row's right edge, drawn small: a blue dot for new, a
 * tick for done, an open ring for half way, nothing for this week (its word
 * goes in the meta line). Never a pill, never a button.
 */
export function Tag({ tag, count, testID }: { tag: CaseMark; count?: number; testID?: string }) {
  const c = useTheme();
  const label = markWord(tag, count);
  const mark =
    tag === "new" ? (
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent }} />
    ) : tag === "done" ? (
      <Check size={18} color={c.successFg} strokeWidth={2.5} />
    ) : tag === "started" ? (
      <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: c.link }} />
    ) : null;
  if (!mark) return null;
  return (
    <View testID={testID} accessible accessibilityLabel={label} style={{ width: 20, alignItems: "center", justifyContent: "center", alignSelf: "center" }}>
      {mark}
    </View>
  );
}

type RowState = "idle" | "picked" | "right" | "wrong" | "dim";

/**
 * An answer row (A, B, C...) in the Layers look: a stone pill with its letter.
 * Picked turns ink; after checking the right one turns lime with the words
 * "Right answer", a wrong pick turns warm with "Your answer", the rest dim.
 * It sinks under the thumb, pops when its state lands and a wrong one shakes
 * once. Colour is never the only sign. Where a tap answers at once (no Check
 * button), the screen passes `sending` and the tapped row holds ink while the
 * server replies.
 */
export const AnswerRow = React.memo(AnswerRowBase);

/**
 * Memoised: a tap redraws only the rows whose state changes. For that the
 * screen passes a steady `onPick` (called with the row's index) instead of a
 * new `onPress` closure each render.
 */
function AnswerRowBase({ index, value = index, text, state: given = "idle", onPress, onPick, testID, disabled, note, sending }: { /** The place on screen (the letter). */ index: number; /** The option's original place, when the options are shown mixed: what `onPick` gets. */ value?: number; text: string; state?: RowState; onPress?: () => void; /** Called with `index`; pass one steady function to every row. */ onPick?: (index: number) => void; testID?: string; disabled?: boolean; /** The screen is sending the answer that was just tapped (a move is on its way): the tapped row holds ink until this ends. */ sending?: boolean; /** Under the text after checking: why this option is right or wrong. */ note?: string | null }) {
  const c = useTheme();
  const press = usePressScale(0.98, false, !disabled);
  // A tap that sends the answer straight to the server: when the screen says it is sending, the row
  // that was tapped holds ink until the reply, so a slow connection never looks like a dead tap.
  // Nothing shows unless the screen passes `sending`.
  const [tapped, setTapped] = React.useState(false);
  if (tapped && (!sending || given !== "idle")) setTapped(false);
  const state: RowState = tapped && sending && given === "idle" ? "picked" : given;
  const word = state === "right" ? "Right answer" : state === "wrong" ? "Your answer" : null;
  const bg = state === "right" ? c.lime : state === "wrong" ? c.missBg : state === "picked" ? c.ink : c.card;
  const fg = state === "right" ? c.onLime : state === "picked" ? c.bg : c.ink;
  const l = letter(index);
  return (
    <Feel state={state}>
      <PressFeel gesture={press.gesture} depth={press.depth}>
      <Pressable
        testID={testID}
        accessibilityRole="radio"
        accessibilityState={{ selected: state === "picked" || state === "right" || state === "wrong", disabled: !!disabled }}
        accessibilityLabel={`${l}. ${text.replace(/[*`]/g, "")}${word ? `. ${word}` : ""}${note ? `. ${note}` : ""}`}
        disabled={disabled}
        {...press.handlers}
        onPress={() => {
          haptic.select();
          if (sending !== undefined) setTapped(true);
          onPress?.();
          onPick?.(value);
        }}
      >
        <Animated.View style={[{ minHeight: layout.row, borderRadius: layout.radius, backgroundColor: bg, paddingVertical: space[3], paddingHorizontal: space[4], gap: space[1], opacity: state === "dim" ? 0.5 : 1 }, disabled ? null : press.style]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <T v="caption" style={{ width: 16, color: fg, opacity: state === "idle" || state === "dim" ? 0.6 : 0.8, fontFamily: fonts.bold }}>
              {l}
            </T>
            <Rich text={text} v="bodyStrong" style={{ flex: 1, color: fg }} />
            {state === "right" ? <DrawMark kind="tick" color={fg} size={18} /> : null}
          </View>
          {word ? (
            <T v="caption" style={{ color: fg, fontFamily: fonts.bold, paddingLeft: 16 + space[3] }}>
              {word}
            </T>
          ) : null}
          {note ? (
            <T v="small" style={{ color: fg, paddingLeft: 16 + space[3] }}>
              {note}
            </T>
          ) : null}
        </Animated.View>
      </Pressable>
      </PressFeel>
    </Feel>
  );
}

/** A big tappable answer tile (a word, a card, a door option) with on, right and wrong states. A stone; ink when on. */
export function Tile({ text, onPress, state = "idle", disabled, testID, lines, children, accessibilityLabel }: { text?: string; onPress?: () => void; state?: "idle" | "on" | "right" | "wrong" | "dim" | "gone"; disabled?: boolean; testID?: string; lines?: number; children?: React.ReactNode; accessibilityLabel?: string }) {
  const c = useTheme();
  const press = usePressScale(0.98, false, !disabled);
  const bg = state === "right" ? c.lime : state === "wrong" ? c.missBg : state === "on" ? c.ink : c.card;
  const fg = state === "right" ? c.onLime : state === "on" ? c.bg : c.ink;
  return (
    <Feel state={state}>
      <PressFeel gesture={press.gesture} depth={press.depth}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${accessibilityLabel ?? text ?? ""}${state === "right" ? ". Right" : state === "wrong" ? ". Not this one" : ""}`}
        accessibilityState={{ selected: state === "on", disabled: !!disabled }}
        disabled={disabled}
        {...press.handlers}
        onPress={() => {
          haptic.select();
          onPress?.();
        }}
      >
        <Animated.View style={[{ minHeight: layout.row, justifyContent: "center", paddingHorizontal: space[4], paddingVertical: space[3], borderRadius: layout.radius, backgroundColor: bg, opacity: state === "dim" ? 0.5 : state === "gone" ? 0.4 : 1 }, disabled ? null : press.style]}>
          <TileInk.Provider value={fg}>
            <TilePaper.Provider value={bg}>
              {children ?? (
                // Right and wrong carry a mark as well as a colour.
                <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
                  <T v="bodyStrong" numberOfLines={lines} style={{ color: fg, flex: 1 }}>
                    {text}
                  </T>
                  {state === "right" ? <DrawMark kind="tick" color={fg} size={18} /> : state === "wrong" ? <XMark size={18} color={fg} strokeWidth={2.5} /> : null}
                </View>
              )}
            </TilePaper.Provider>
          </TileInk.Provider>
        </Animated.View>
      </Pressable>
      </PressFeel>
    </Feel>
  );
}

/** The text colour inside the nearest Tile (it changes when the tile turns ink or lime). */
const TileInk = React.createContext<string | null>(null);
export const useTileInk = () => React.useContext(TileInk);
const TilePaper = React.createContext<string | null>(null);

/**
 * A tick row inside a Tile ("tick all that fit"): the box, the words and an
 * optional note. Everything takes the tile's own ink, so a ticked row (ink)
 * and a marked one (lime, warm) stay readable in light and dark.
 */
export function TileTick({ ticked, text, note }: { ticked: boolean; text: string; note?: string | null }) {
  const c = useTheme();
  const ink = useTileInk() ?? c.ink;
  const paper = React.useContext(TilePaper) ?? c.card;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
      <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: ink, backgroundColor: ticked ? ink : "transparent", alignItems: "center", justifyContent: "center" }}>{ticked ? <Check size={14} color={paper} strokeWidth={3} /> : null}</View>
      <T style={{ flex: 1, color: ink }}>{text}</T>
      {note ? (
        <T v="caption" style={{ color: ink, fontFamily: fonts.bold, flexShrink: 1, maxWidth: "40%" }}>
          {note}
        </T>
      ) : null}
    </View>
  );
}

/**
 * A block of story text: the patient, the setting, the clue. A stone that
 * rests on the layer, with a small quiet label. No motion inside it.
 */
export function Story({ kicker, children }: { kicker?: string; children: React.ReactNode }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[2], backgroundColor: c.card, borderRadius: layout.radiusLg, padding: space[4] }}>
      {kicker ? (
        <T v="label" tone="muted">
          {kicker}
        </T>
      ) : null}
      {children}
    </View>
  );
}

/** "A", "B", "C" for option n. */
export const letter = (n: number) => String.fromCharCode(65 + n);

/**
 * A way out that ends the round (give up, stop here): a quiet underlined line
 * that asks once in a sheet before it does it, so a stray thumb at the bottom
 * of a long case never throws the case away. The sheet says what is kept.
 */
export function AskFirst({ label, title, body, yes, onYes, disabled, testID }: { label: string; title: string; /** What happens, in one line. */ body: string; /** The button that does it. */ yes: string; onYes: () => void; disabled?: boolean; testID: string }) {
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback(() => setOpen(false), []);
  return (
    <>
      <Press accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={() => setOpen(true)} scale={0.97} testID={testID} style={{ alignSelf: "center" }} innerStyle={{ minHeight: layout.target, justifyContent: "center", paddingHorizontal: space[3] }}>
        <T v="small" tone="muted" style={{ textDecorationLine: "underline" }}>
          {label}
        </T>
      </Press>
      <Sheet open={open} onClose={close} title={title} testID={`${testID}-sheet`}>
        <View style={{ gap: space[3] }}>
          <T tone="muted">{body}</T>
          <Button
            kind="quiet"
            label={yes}
            onPress={() => {
              haptic.warn();
              setOpen(false);
              onYes();
            }}
            testID={`${testID}-yes`}
          />
          <Button kind="text" label="Keep going" onPress={close} testID={`${testID}-no`} />
        </View>
      </Sheet>
    </>
  );
}
