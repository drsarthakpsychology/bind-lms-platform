import * as React from "react";
import Svg, { Circle, G, Line, Rect, Text as SvgText } from "react-native-svg";

import { fixed, fonts } from "@/theme";
import { CARD_PX, type CardModel } from "./card-model";

/**
 * The ready-made share image (like the cards NGL makes): VIBHA blue, one
 * white card with an ink border and a hard ink shadow, the badge mark on a
 * lime disc (a lime stamp for a certificate), the name of what was earned,
 * the student's name and date, a short line, and the public check link on a
 * lime strip. Drawn in SVG at 1080 wide, so the same drawing is the preview
 * on screen and, through react-native-svg's toDataURL, the PNG that is shared.
 * Fixed colours, not the theme: the image looks the same in dark mode.
 */

const INK = fixed.ink;
const BLUE = fixed.blue;
const LIME = fixed.lime;
const WHITE = fixed.white;
const MUTED = "#55534e";
/** Disc colours behind a badge's mark, by the badge's tone (the website's soft tiles). */
const TONE: Record<string, string> = { lime: LIME, blue: "#bfdcff", ink: "#e2e8f0", gold: "#fde68a", rose: "#fecdd3" };

export type CardSvgHandle = { toDataURL: (cb: (b64: string) => void, opts?: { width: number; height: number }) => void };

export const ShareCardSvg = React.forwardRef<CardSvgHandle, { m: CardModel; width: number; testID?: string }>(function ShareCardSvg({ m, width, testID }, ref) {
  const { w: W, h: H } = CARD_PX[m.size];
  const story = m.size === "story";
  // The card's box.
  const pad = 72;
  const cardX = pad;
  const cardY = story ? 300 : 150;
  const cardW = W - pad * 2;
  const cardH = story ? 1180 : 690;
  const shadow = story ? 22 : 16;
  const cx = W / 2;
  // Inside the card, from the top.
  const discR = story ? 120 : 82;
  const discY = cardY + (story ? 230 : 150);
  const eyebrowY = cardY + (story ? 80 : 58);
  const titleTop = discY + discR + (story ? 120 : 84);
  const lineH = m.titleSize * 1.12;
  const titleEnd = titleTop + lineH * (m.title.length - 1);
  const nameY = titleEnd + (story ? 110 : 80);
  const dateY = nameY + (story ? 58 : 46);
  const footY = cardY + cardH + (story ? 150 : 120);
  const linkY = H - (story ? 170 : 70);
  const labelSize = story ? 30 : 24;
  return (
    <Svg ref={ref as never} testID={testID} width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      <Rect x={0} y={0} width={W} height={H} fill={BLUE} />
      {/* Wordmark. */}
      <SvgText x={cx} y={story ? 170 : 92} fill={WHITE} fontFamily={fonts.wordmark} fontSize={story ? 76 : 56} fontWeight="700" textAnchor="middle" letterSpacing={story ? 6 : 4}>
        VIBHA
      </SvgText>
      {story ? (
        <SvgText x={cx} y={222} fill={WHITE} fillOpacity={0.85} fontFamily={fonts.semibold} fontSize={labelSize} textAnchor="middle" letterSpacing={2}>
          SCHOOL OF PSYCHOLOGY
        </SvgText>
      ) : null}

      {/* The card: hard ink shadow, then white with a thick ink border. */}
      <Rect x={cardX + shadow} y={cardY + shadow} width={cardW} height={cardH} rx={28} fill={INK} />
      <Rect x={cardX} y={cardY} width={cardW} height={cardH} rx={28} fill={WHITE} stroke={INK} strokeWidth={6} />
      <SvgText x={cx} y={eyebrowY} fill={BLUE} fontFamily={fonts.bold} fontSize={labelSize} fontWeight="700" textAnchor="middle" letterSpacing={4}>
        {m.eyebrow}
      </SvgText>

      {m.type === "certificate" ? (
        <G>
          {/* A rubber stamp: lime disc, double ink ring, VIBHA across it. */}
          <Circle cx={cx} cy={discY} r={discR} fill={LIME} stroke={INK} strokeWidth={6} />
          <Circle cx={cx} cy={discY} r={discR - 18} fill="none" stroke={INK} strokeWidth={3} />
          <SvgText x={cx} y={discY + (story ? 18 : 13)} fill={INK} fontFamily={fonts.wordmark} fontSize={story ? 52 : 36} fontWeight="700" textAnchor="middle" letterSpacing={2}>
            VIBHA
          </SvgText>
        </G>
      ) : (
        <G>
          <Circle cx={cx} cy={discY} r={discR} fill={TONE[m.tone] ?? LIME} stroke={INK} strokeWidth={6} />
          <SvgText x={cx} y={discY + discR * 0.36} fill={INK} fontSize={discR * 1.05} fontWeight="700" textAnchor="middle">
            {m.glyph}
          </SvgText>
        </G>
      )}

      {m.title.map((line, i) => (
        <SvgText key={i} x={cx} y={titleTop + i * lineH} fill={INK} fontFamily={fonts.h1} fontSize={m.titleSize} fontWeight="700" textAnchor="middle">
          {line}
        </SvgText>
      ))}
      <Line x1={cx - 70} y1={titleEnd + (story ? 46 : 34)} x2={cx + 70} y2={titleEnd + (story ? 46 : 34)} stroke={LIME} strokeWidth={10} strokeLinecap="round" />
      {m.name ? (
        <SvgText x={cx} y={nameY} fill={INK} fontFamily={fonts.semibold} fontSize={story ? 46 : 38} textAnchor="middle">
          {m.name}
        </SvgText>
      ) : null}
      {m.date ? (
        <SvgText x={cx} y={m.name ? dateY : nameY} fill={MUTED} fontFamily={fonts.medium} fontSize={story ? 34 : 28} textAnchor="middle">
          {m.date}
        </SvgText>
      ) : null}

      {story ? (
        <SvgText x={cx} y={footY} fill={WHITE} fontFamily={fonts.h1} fontSize={52} fontWeight="700" textAnchor="middle">
          {m.line}
        </SvgText>
      ) : null}

      {/* The check link on a lime strip. */}
      <Rect x={pad} y={linkY - (story ? 62 : 48)} width={W - pad * 2} height={story ? 96 : 74} rx={story ? 48 : 37} fill={LIME} stroke={INK} strokeWidth={4} />
      <SvgText x={cx} y={linkY + (story ? 2 : 0)} fill={INK} fontFamily={fonts.semibold} fontSize={m.link.length > 40 ? (story ? 28 : 22) : story ? 34 : 28} textAnchor="middle">
        {m.link}
      </SvgText>
    </Svg>
  );
});
