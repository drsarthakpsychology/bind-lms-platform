import * as React from "react";
import { Image, View } from "react-native";

import type { Design, DesignPart } from "@/next/api/messages";
import { Card, Icon, OnGround, Press, T } from "@/next/kit";
import { day, font, radius } from "@/next/kit/tokens";
import { fill } from "./to";

/**
 * The email as it arrives. An email is always on white paper, also when the app is dark, so it keeps the colours of
 * the day. With `onPart` every part can be tapped to change it.
 */
export function Email({ design, name, onPart, onSubject, test }: { design: Design; name: string; onPart?: (p: DesignPart) => void; onSubject?: () => void; test?: boolean }) {
  const subject = fill(design.subject, name);
  const head = (
    <View style={{ gap: 1, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: day.line }}>
      <T v="small" style={{ color: day.soft }}>{`VIBHA School of Psychology${test ? ", TEST" : ""}`}</T>
      <T v="bold" style={{ color: subject ? day.ink : day.soft }}>
        {subject || "Write the subject"}
      </T>
    </View>
  );
  return (
    <Card pad={false} gap={0} testID="email" style={{ backgroundColor: day.card }}>
      <OnGround value="page">
        <View style={{ backgroundColor: day.card, borderRadius: radius, overflow: "hidden" }}>
          {onSubject ? (
            <Press onPress={onSubject} label={`Subject: ${subject || "empty"}. Change`} testID="email-subject" squeeze={1}>
              {head}
            </Press>
          ) : (
            head
          )}
          <View style={{ height: 6, backgroundColor: day.blue }} />
          <View style={{ paddingVertical: 10 }}>
            {design.parts.map((p) =>
              onPart ? (
                <Press key={p.id} onPress={() => onPart(p)} label={`${PART_WORD[p.kind]}: ${"text" in p && p.text ? fill(p.text, name) : "empty"}. Change`} testID={`part-${p.id}`} squeeze={0.99} style={{ minHeight: 44, justifyContent: "center" }}>
                  <Part p={p} name={name} edit />
                </Press>
              ) : (
                <Part key={p.id} p={p} name={name} />
              ),
            )}
          </View>
        </View>
      </OnGround>
    </Card>
  );
}
export const PART_WORD: Record<DesignPart["kind"], string> = { heading: "Heading", text: "Text", picture: "Picture", button: "Button", facts: "Day, time and place", line: "Line" };

const EMPTY = { color: day.soft };
function Part({ p, name, edit }: { p: DesignPart; name: string; edit?: boolean }) {
  const pad = { paddingHorizontal: 16, paddingVertical: 8 };
  if (p.kind === "heading")
    return (
      <View style={pad}>
        <T v="h2" style={{ color: p.text ? day.ink : day.soft, fontSize: 26, lineHeight: 30 }}>
          {fill(p.text, name) || "Write the heading"}
        </T>
      </View>
    );
  if (p.kind === "text")
    return (
      <View style={pad}>
        <T style={p.text ? { color: day.ink } : EMPTY}>{fill(p.text, name) || "Write the text"}</T>
      </View>
    );
  if (p.kind === "line") return <View style={{ height: 1, marginHorizontal: 16, marginVertical: 12, backgroundColor: day.line }} />;
  if (p.kind === "picture")
    return p.uri ? (
      <Image source={{ uri: p.uri }} accessibilityLabel={p.words || "Picture"} resizeMode="cover" style={{ width: "100%", aspectRatio: 16 / 9, marginVertical: 6, backgroundColor: day.rest }} />
    ) : (
      <View style={{ marginHorizontal: 16, marginVertical: 6, minHeight: 130, borderRadius: radius, backgroundColor: day.tint, alignItems: "center", justifyContent: "center", gap: 6 }}>
        <Icon name="photo" colour={day.word} size="large" />
        <T v="bold" style={{ color: day.word }}>
          Choose a picture
        </T>
      </View>
    );
  if (p.kind === "button")
    return (
      <View style={pad}>
        <View style={{ alignSelf: "flex-start", backgroundColor: day.lime, borderRadius: radius, paddingVertical: 13, paddingHorizontal: 22 }}>
          <T v="bold" style={{ color: day.onLime }}>
            {fill(p.text, name) || "Words on the button"}
          </T>
        </View>
      </View>
    );
  const rows = p.rows.filter((r) => edit || r.value.trim());
  return (
    <View style={{ marginHorizontal: 16, marginVertical: 8, borderRadius: radius, backgroundColor: day.tint, paddingVertical: 8, paddingHorizontal: 14 }}>
      {rows.map((r, i) => (
        <View key={i} style={{ paddingVertical: 5 }}>
          <T v="small" style={{ color: day.soft }}>
            {r.name}
          </T>
          <T v="bold" style={{ color: r.value ? day.ink : day.soft, fontFamily: font.bold }}>
            {fill(r.value, name) || "Write it here"}
          </T>
        </View>
      ))}
    </View>
  );
}
