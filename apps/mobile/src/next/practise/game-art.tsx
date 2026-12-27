import * as React from "react";
import { View } from "react-native";

import type { GameId } from "@/next/api/practise";
import { font, T, useLook } from "./kit";

/**
 * A small drawing for each game, made of the blocks the game itself is made of: so the five are one family and
 * nobody mistakes one for the other. Always beside the name, so a screen reader passes over it.
 */
export function GameArt({ id, size = 56 }: { id: GameId; size?: number }) {
  const { c } = useLook();
  const u = size / 56;
  const box = (x: number, y: number, w: number, h: number, colour: string, r = 3, more?: object) => <View style={{ position: "absolute", left: x * u, top: y * u, width: w * u, height: h * u, borderRadius: r * u, backgroundColor: colour, ...more }} />;
  const letter = (x: number, y: number, t: string, colour: string, s = 13) => (
    <View style={{ position: "absolute", left: x * u, top: y * u, width: 18 * u, height: 16 * u, alignItems: "center", justifyContent: "center" }}>
      <T style={{ fontFamily: font.bold, fontSize: s * u, lineHeight: 16 * u, color: colour }}>{t}</T>
    </View>
  );
  return (
    <View aria-hidden accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: size, height: size, borderRadius: 7 * u, backgroundColor: c.tint, overflow: "hidden" }}>
      {id === "daily" ? (
        <>
          {/* A file with its tab: a new one every day. */}
          {box(9, 11, 18, 9, c.blue, 3)}
          {box(9, 16, 38, 31, c.blue, 4)}
          {box(14, 22, 28, 20, "#ffffff", 2)}
          {box(18, 27, 20, 3, c.dark ? c.blue : c.word, 1)}
          {box(18, 33, 13, 3, "#c4cbf3", 1)}
        </>
      ) : id === "clues" ? (
        <>
          {/* Four blocks: fewer clues, more points. */}
          {box(9, 9, 38, 8, c.blue)}
          {box(9, 19.5, 29, 8, c.blue)}
          {box(9, 30, 20, 8, c.blue)}
          {box(9, 40.5, 11, 8, c.blue)}
        </>
      ) : id === "decisions" ? (
        <>
          {/* Somebody speaks, you answer. */}
          {box(8, 10, 27, 17, c.blue, 5)}
          {box(11, 23, 7, 8, c.blue, 1, { transform: [{ rotate: "40deg" }] })}
          {box(21, 31, 27, 15, c.dark ? "#ffffff" : "#ffffff", 5, { borderWidth: 2.5 * u, borderColor: c.word })}
          {box(27, 37, 14, 3, c.word, 1)}
        </>
      ) : id === "quiz" ? (
        <>
          {box(8, 9, 18, 18, "#ffffff", 4)}
          {box(30, 9, 18, 18, c.blue, 4)}
          {box(8, 30, 18, 18, "#ffffff", 4)}
          {box(30, 30, 18, 18, "#ffffff", 4)}
          {letter(8, 10, "A", "#10131f")}
          {letter(30, 10, "B", "#ffffff")}
          {letter(8, 31, "C", "#10131f")}
          {letter(30, 31, "D", "#10131f")}
        </>
      ) : (
        <>
          {/* Lines of an interview, one of them marked. */}
          {box(9, 12, 34, 4, c.word, 1, { opacity: 0.35 })}
          {box(9, 21, 38, 12, c.lime, 3)}
          {box(12, 25, 30, 4, "#10131f", 1)}
          {box(9, 38, 26, 4, c.word, 1, { opacity: 0.35 })}
        </>
      )}
    </View>
  );
}
