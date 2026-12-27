import * as React from "react";
import { View } from "react-native";
import Svg, { G, Path } from "react-native-svg";

import { can, useCharacter, type Character as Pick } from "@/next/api/me";
import { Avatar } from "@/next/kit";
import { isWeakPhone } from "@/next/kit/weak";
import { CHARACTERS, GROUNDS } from "./character-art";

/**
 * A drawn character on its paper: a white backing, a small shadow under every piece, marker lines on top.
 * For the leaderboard, the student's own place and anywhere a first name stands without a photo.
 */
export const Character = React.memo(function Character({ animal, ground = "sky", size = 44, bare }: { animal: string; ground?: string; size?: number; /** Without its paper. */ bare?: boolean }) {
  const art = CHARACTERS.find((c) => c.id === animal) ?? CHARACTERS[0]!;
  const paper = GROUNDS.find((g) => g.id === ground)?.colour ?? GROUNDS[1].colour;
  // Small ones, and weak phones, do without the shadow of each piece: nobody sees it, and a full board stays quick.
  const lift = size >= 60 && !isWeakPhone();
  return (
    <View accessible={false} aria-hidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: Math.max(6, size * 0.13), overflow: "hidden", backgroundColor: bare ? undefined : paper, flexShrink: 0 }}>
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <G x={11} y={14} strokeLinecap="round" strokeLinejoin="round">
          {lift ? (
            <G opacity={0.17} y={2.4}>
              {art.pieces.map((p, i) => (
                <Path key={i} d={p.d} fill={p.pen ? "none" : "#080b1c"} stroke="#080b1c" strokeWidth={(p.pen ?? 0) + 5} />
              ))}
            </G>
          ) : null}
          {art.pieces.map((p, i) => (
            <Path key={i} d={p.d} fill={p.pen ? "none" : "#fbfaf5"} stroke="#fbfaf5" strokeWidth={(p.pen ?? 0) + 5} />
          ))}
          {art.pieces.map((p, i) =>
            p.pen ? (
              <Path key={i} d={p.d} fill="none" stroke={p.fill} strokeWidth={p.pen} />
            ) : (
              <React.Fragment key={i}>
                {lift ? <Path d={p.d} transform="translate(0 1.3)" fill="#080b1c" opacity={0.18} /> : null}
                <Path d={p.d} fill={p.fill} />
              </React.Fragment>
            ),
          )}
        </G>
      </Svg>
    </View>
  );
});

/** The student's own face in their own place: the character they chose, else photo or letters. */
export function MyFace({ name, photo, size = 56, plain }: { name: string; photo?: string | null; size?: number; /** An account that is on no board has no character. */ plain?: boolean }) {
  const q = useCharacter();
  const c: Pick | null | undefined = can.character && !plain ? q.data : null;
  return c ? <Character animal={c.animal} ground={c.ground} size={size} /> : <Avatar name={name} photo={photo} size={size} />;
}

/**
 * A face on the leaderboard: the character, never a photo. Until the server sends everybody's choice, the preview
 * gives each name its own animal, and the live app shows the letters.
 */
export function BoardFace({ name, mine, size = 44 }: { name: string; mine?: boolean; size?: number }) {
  const q = useCharacter();
  if (!can.character) return <Avatar name={name} size={size} />;
  if (mine && q.data) return <Character animal={q.data.animal} ground={q.data.ground} size={size} />;
  const h = [...name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return <Character animal={CHARACTERS[h % CHARACTERS.length]!.id} ground={GROUNDS[(h >>> 5) % GROUNDS.length]!.id} size={size} />;
}
