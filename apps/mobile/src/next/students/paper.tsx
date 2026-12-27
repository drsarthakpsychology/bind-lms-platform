import * as React from "react";
import { Image, View } from "react-native";
import Svg, { Image as SvgImage, Line, Path, Rect } from "react-native-svg";

import { useCertDrawing } from "@/admin/api";
import { config } from "@/lib/config";
import type * as S from "../api/students";
import { dayWords, Icon, Skeleton, T, useLook, useRoom } from "../kit";
import { font } from "../kit/tokens";

/** A certificate is paper: white with dark words, by day and by night. */
const PAPER = { page: "#fffdf6", ink: "#10131f", soft: "#4b5164", line: "#1f35e0", lime: "#c8f04a" };

/** The certificate as the student gets it. In the live app it is the server's own drawing, here a drawing like it. */
export function Certificate({ b, name }: { b: S.GiveBody; name: string }) {
  return config.apiMode === "mock" ? <Sample b={b} name={name} /> : <Drawn b={b} name={name} />;
}
function Drawn({ b, name }: { b: S.GiveBody; name: string }) {
  const room = useRoom();
  const at = Math.max(0, b.people.findIndex((p) => p.name === name));
  const ready = !!b.title.trim() && b.people.length > 0;
  const q = useCertDrawing(ready ? { kind: b.kind, title: b.title, heading: b.heading, lead: b.lead, connector: b.connector, citation: b.citation || undefined, issuedOn: b.day, expiresOn: b.ends, signatories: b.signs.map((s) => ({ name: s.name, role: s.role, signatureFrom: s.picture })), recipients: b.people.map((p) => ({ userId: p.id, name: p.name })), email: true } : null, at);
  if (q.isError) return <Sample b={b} name={name} />;
  if (!q.data) return <Skeleton kind="card" />;
  const d = q.data;
  return (
    <View accessible accessibilityLabel={`Certificate for ${name}: ${b.title}`} style={{ borderRadius: 4, overflow: "hidden", backgroundColor: PAPER.page }}>
      <Svg width={room} height={(room * d.height) / d.width} viewBox={`0 0 ${d.width} ${d.height}`}>
        {d.ops.map((o, i) =>
          o.k === "rect" ? <Rect key={i} x={o.x} y={o.y} width={o.w} height={o.h} fill={o.fill ?? "none"} stroke={o.stroke ?? undefined} strokeWidth={o.sw} /> : o.k === "line" ? <Line key={i} x1={o.x1} y1={o.y1} x2={o.x2} y2={o.y2} stroke={o.stroke} strokeWidth={o.sw} /> : o.k === "path" ? <Path key={i} d={o.d} fill={o.fill} /> : o.k === "stroke" ? <Path key={i} d={o.d} fill="none" stroke={o.stroke} strokeWidth={o.sw} /> : d.images[o.key] ? <SvgImage key={i} x={o.x} y={o.y} width={o.w} height={o.h} href={d.images[o.key]!} /> : null,
        )}
      </Svg>
    </View>
  );
}
function Sample({ b, name }: { b: S.GiveBody; name: string }) {
  const { c } = useLook();
  const room = useRoom();
  // A picture of paper: its words belong to the drawing and grow with the paper, not with the phone's text size.
  const u = room / 100;
  const words = (size: number, bold?: boolean, tone = PAPER.ink) => ({ fontFamily: bold ? font.title : font.text, fontSize: size * u, lineHeight: size * u * 1.22, color: tone, textAlign: "center" as const });
  return (
    <View accessible accessibilityLabel={`${b.heading}. ${b.lead} ${name} ${b.connector} ${b.title}. ${dayWords(b.day)}`} style={{ backgroundColor: PAPER.page, borderRadius: 4, padding: 3 * u, boxShadow: c.shadow, minHeight: 70 * u }}>
      <View style={{ flexGrow: 1, borderWidth: Math.max(1, 0.5 * u), borderColor: PAPER.line, paddingHorizontal: 5 * u, paddingVertical: 5 * u, justifyContent: "space-between", gap: 3 * u }}>
        <T style={words(3, true, PAPER.line)}>VIBHA School of Psychology</T>
        <View style={{ gap: 1.6 * u }}>
          <T style={words(5.6, true)}>{b.heading || "Certificate"}</T>
          <T style={words(2.9, false, PAPER.soft)}>{b.lead}</T>
          <View style={{ alignSelf: "center" }}>
            <View style={{ position: "absolute", left: -1.5 * u, right: -1.5 * u, bottom: 0.4 * u, height: 2.4 * u, backgroundColor: PAPER.lime, borderRadius: u }} />
            <T style={words(name.length > 26 ? 5 : 7, true)}>{name}</T>
          </View>
          <T style={words(2.9, false, PAPER.soft)}>{b.connector}</T>
          <T style={words(4, true)}>{b.title || "The title"}</T>
          {b.citation ? <T style={words(2.7, false, PAPER.soft)}>{b.citation}</T> : null}
        </View>
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 3 * u }}>
          <View style={{ gap: 0.4 * u }}>
            <T style={{ ...words(2.5, false, PAPER.soft), textAlign: "left" }}>{dayWords(b.day).split(" ").slice(1).join(" ")}</T>
            {b.ends ? <T style={{ ...words(2.5, false, PAPER.soft), textAlign: "left" }}>{`Until ${dayWords(b.ends).split(" ").slice(1).join(" ")}`}</T> : null}
          </View>
          {b.signs.slice(0, 2).map((s) => (
            <View key={s.name} style={{ width: 27 * u, alignItems: "center" }}>
              <View style={{ height: 6 * u, width: "100%", justifyContent: "flex-end" }}>{s.picture ? <Image source={{ uri: s.picture }} style={{ height: 6 * u, width: "100%" }} resizeMode="contain" /> : null}</View>
              <View style={{ height: 1, width: "100%", backgroundColor: PAPER.ink }} />
              <T style={{ ...words(2.4, true), marginTop: 0.6 * u }}>{s.name}</T>
              <T style={words(1.9, false, PAPER.soft)}>{s.role}</T>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
/** A badge, large. */
export function BadgePicture({ name }: { name: string }) {
  return (
    <View style={{ alignItems: "center", gap: 10, paddingVertical: 12 }}>
      <Icon name="trophy" size="large" tone="word" />
      <T v="h2" center>
        {name}
      </T>
    </View>
  );
}
