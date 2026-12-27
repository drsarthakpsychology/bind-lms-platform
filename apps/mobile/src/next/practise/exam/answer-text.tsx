import * as React from "react";
import { View } from "react-native";

import type { Block, ListItem } from "@/api/contract";
import { Card, Stack, T, Table } from "../kit";
import { Rich } from "../rich";
import { plainText } from "@/study/inline";

/** Our written answers: titles, paragraphs, lists, tables and boxes, for calm reading. */
export function AnswerText({ blocks }: { blocks: Block[] }) {
  return (
    <Stack gap={12}>
      {blocks.map((b, i) => (
        <One key={i} b={b} />
      ))}
    </Stack>
  );
}
function One({ b }: { b: Block }) {
  switch (b.t) {
    case "h3":
      return <T v="h3">{plainText(b.text)}</T>;
    case "p":
      return <Rich text={b.text} v="read" />;
    case "ul":
    case "ol":
      return <Items items={b.items} ordered={b.t === "ol"} />;
    case "table":
      return b.head.length <= 3 ? (
        <Table head={b.head.map(plainText)} rows={b.rows.map((r) => r.map(plainText))} />
      ) : (
        <Stack gap={8}>
          {b.rows.map((r, i) => (
            <Card key={i}>
              {r.map((x, k) => (
                <View key={k}>
                  <T v="small">{plainText(b.head[k] ?? "")}</T>
                  <Rich text={x} />
                </View>
              ))}
            </Card>
          ))}
        </Stack>
      );
    case "box":
    case "view":
      return (
        <Card>
          {b.title ? <T v="bold">{plainText(b.title)}</T> : null}
          <AnswerText blocks={b.blocks} />
        </Card>
      );
    case "qa":
      return (
        <Stack gap={6}>
          <T v="bold">{plainText(b.q)}</T>
          <AnswerText blocks={b.blocks} />
        </Stack>
      );
    default:
      // Quizzes and moving pictures belong to the lesson, not to an answer.
      return null;
  }
}
function Items({ items, ordered }: { items: ListItem[]; ordered: boolean }) {
  return (
    <View style={{ gap: 7 }}>
      {items.map((x, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 9 }}>
          <T v="read" tone="word" style={{ minWidth: ordered ? 24 : 10 }}>
            {ordered ? `${i + 1}.` : "•"}
          </T>
          <View style={{ flex: 1, gap: 6 }}>
            <Rich text={x.text} v="read" />
            {x.children?.length ? <Items items={x.children} ordered={false} /> : null}
          </View>
        </View>
      ))}
    </View>
  );
}
