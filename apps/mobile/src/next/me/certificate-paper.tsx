import * as React from "react";
import { View } from "react-native";
import Svg, { Path, Rect, Text as SvgText } from "react-native-svg";

import type { Credential } from "@/api/contract";
import { wrapLines } from "@/share/card-model";
import { font } from "@/next/kit/tokens";
import { dayMonth } from "./words";
import { todayIST } from "@/clinic/logic";

/**
 * The certificate as a sheet of paper: always light, always the same picture at any width, like the real one.
 * It is a picture; the page beside it says everything in words.
 */
export function CertificatePaper({ c, name, width }: { c: Pick<Credential, "title" | "issuedAt" | "credentialId">; name: string; width: number }) {
  const W = 400;
  const H = 284;
  const title = wrapLines(c.title, 38, 2);
  const who = wrapLines(name, 26, 2);
  const size = who.length > 1 ? 24 : name.length > 18 ? 27 : 34;
  const date = c.issuedAt ? `${dayMonth(c.issuedAt)}${dayMonth(c.issuedAt).match(/\d{4}/) ? "" : ` ${todayIST().slice(0, 4)}`}` : "";
  const ink = "#10131f";
  const blue = "#1f35e0";
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Certificate for ${name}: ${c.title}`} style={{ width, height: (width * H) / W, borderRadius: 8, overflow: "hidden", boxShadow: "0px 2px 4px rgba(16,19,31,0.12), 0px 10px 28px rgba(16,19,31,0.16)" }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <Rect width={W} height={H} fill="#fffdf6" />
        <Path d="M12 13.5L200 12L388 13L387.4 142L388 271.4L201 272L12.6 271L12 140Z" fill="none" stroke={blue} strokeWidth={3} strokeLinejoin="round" />
        <Rect x={18} y={18} width={364} height={248} fill="none" stroke={blue} strokeWidth={0.8} />
        <SvgText x={34} y={50} fill={blue} fontFamily="Archivo-Wordmark" fontSize={21} letterSpacing={1}>
          VIBHA
        </SvgText>
        <SvgText x={34} y={64} fill={ink} fontFamily={font.medium} fontSize={8.6}>
          School of Psychology
        </SvgText>
        <SvgText x={34} y={104} fill="#555b6d" fontFamily={font.medium} fontSize={11}>
          This certificate is given to
        </SvgText>
        {who.map((w, i) => (
          <SvgText key={w} x={33} y={104 + size + i * size * 1.02} fill={ink} fontFamily={font.title} fontSize={size} letterSpacing={-0.03 * size}>
            {w}
          </SvgText>
        ))}
        {title.map((w, i) => (
          <SvgText key={w} x={34} y={(who.length > 1 ? 174 : 164) + i * 16} fill={ink} fontFamily={font.read} fontSize={13}>
            {w}
          </SvgText>
        ))}
        <SvgText x={34} y={236} fill={ink} fontFamily={font.bold} fontSize={10.5}>
          {date}
        </SvgText>
        <SvgText x={34} y={250} fill="#555b6d" fontFamily={font.text} fontSize={8.6}>
          {c.credentialId}
        </SvgText>
        <Path d="M318 172l7 7 10-2 4 9.400 9.800 2.600-1 10 7.400 7-5.400 8.600 2.600 9.800-9.200 4.200-3.400 9.600-10.200-.8-8 6.400-8-6.400-10.200.8-3.400-9.600-9.200-4.200 2.600-9.800-5.400-8.600 7.400-7-1-10 9.800-2.600 4-9.400 10 2z" fill={blue} transform="translate(1 2)" />
        <Path d="M308 212l8 8 15-17" fill="none" stroke="#c9f04d" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" transform="translate(-1 1)" />
      </Svg>
    </View>
  );
}
