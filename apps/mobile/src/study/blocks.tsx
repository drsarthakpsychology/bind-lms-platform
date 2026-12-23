import { ChevronDown, ChevronRight } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import type { Block, BoxKind, ListItem } from "@/api/contract";
import { T } from "@/ds/text";
import { haptic } from "@/lib/haptics";
import { presets } from "@/motion";
import { layout, space, useTheme, fonts } from "@/theme";
import { plainText, Rich } from "./rich";
import { WidgetView, type WidgetContext } from "./widgets";

/**
 * Study content, drawn natively from the contract's blocks (never HTML).
 * The same labels and the same "call-outs without boxes" rules as the
 * website's new reader (src/components/study/blocks.tsx).
 */

export const BOX: Record<BoxKind, { label: string; look: "rule" | "brand" | "tint" | "alert" }> = {
  define: { label: "Definition", look: "brand" },
  word: { label: "How to word it", look: "brand" },
  trap: { label: "Exam trap", look: "alert" },
  safety: { label: "Safety", look: "alert" },
  mnemonic: { label: "Memory hook", look: "tint" },
  example: { label: "Clinical example", look: "rule" },
  sounds: { label: "How it sounds in the room", look: "tint" },
  analogy: { label: "Picture it", look: "rule" },
  note: { label: "Note", look: "rule" },
};

/** "The two core symptoms [core]" -> title and tag. */
export function splitTag(text: string): { text: string; tag: "core" | "extra" | null } {
  const m = /\s*\[(core|extra)\]\s*$/.exec(text);
  return m ? { text: text.slice(0, m.index), tag: m[1] as "core" | "extra" } : { text, tag: null };
}

function Items({ items, ordered, depth = 0 }: { items: ListItem[]; ordered: boolean; depth?: number }) {
  return (
    <View style={{ gap: space[2], paddingLeft: depth ? space[5] : 0 }}>
      {items.map((it, i) => (
        <View key={i} style={{ gap: space[2] }}>
          <View style={{ flexDirection: "row", gap: space[3] }}>
            <T v="reading" tone="muted" style={{ minWidth: ordered ? 22 : 12 }}>
              {ordered ? `${i + 1}.` : "•"}
            </T>
            <Rich text={it.text} v="reading" style={{ flex: 1 }} />
          </View>
          {it.children?.length ? <Items items={it.children} ordered={false} depth={depth + 1} /> : null}
        </View>
      ))}
    </View>
  );
}

/** Two separate lists that share a table: list one, then list two. */
function ListsTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <View testID="table-lists" style={{ gap: space[4] }}>
      {head.map((h, j) => (
        <View key={j} style={{ gap: space[2] }}>
          <Rich text={h} v="bodyStrong" />
          <Items ordered={false} items={rows.flatMap((r) => (r[j]?.trim() ? [{ text: r[j] }] : []))} />
        </View>
      ))}
    </View>
  );
}

/** Short cells side by side, fitting the width, so the columns can be compared. */
function CompareTable({ head, rows }: { head: string[]; rows: string[][] }) {
  const c = useTheme();
  const cell = (last: boolean) => ({ flex: 1, minWidth: 0, paddingVertical: space[3], paddingRight: last ? 0 : space[3] }) as const;
  return (
    <View testID="table-compare" accessibilityRole="list">
      <View style={{ flexDirection: "row", alignItems: "flex-end", borderBottomWidth: 1.5, borderColor: c.ink }}>
        {head.map((h, i) => (
          <View key={i} style={cell(i === head.length - 1)}>
            <Rich text={h} v="small" style={{ fontFamily: fonts.bold }} />
          </View>
        ))}
      </View>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: "row", borderBottomWidth: i === rows.length - 1 ? 0 : 1, borderColor: c.hairline }}>
          {r.map((x, j) => (
            <View key={j} style={cell(j === r.length - 1)}>
              <Rich text={x} v="small" style={j === 0 ? { fontFamily: fonts.bold } : undefined} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** One block a row: the first cell is its heading, the rest sit under their column names. */
function RowsTable({ head, rows }: { head: string[]; rows: string[][] }) {
  const c = useTheme();
  const numbered = head[0]?.trim() === "#";
  const from = numbered ? 2 : 1;
  // With one column left, its name is said once above, not again on every row.
  const single = head.length - from === 1;
  return (
    <View testID="table-rows" accessibilityRole="list">
      {single ? <Rich text={`${head[from - 1]} · ${head[from]}`} v="small" tone="muted" style={{ paddingBottom: space[2] }} /> : null}
      {rows.map((r, i) => (
        <View key={i} style={{ gap: space[1], paddingVertical: space[3], borderTopWidth: 1, borderBottomWidth: i === rows.length - 1 ? 1 : 0, borderColor: c.hairline }}>
          <Rich text={`${numbered ? `${r[0]}. ` : ""}${(numbered ? r[1] : r[0]) ?? ""}`} v="bodyStrong" />
          {r.slice(from).map((x, j) =>
            !x.trim() ? null : (
              <View key={j}>
                {single ? null : <Rich text={head[j + from] ?? ""} v="small" tone="muted" />}
                <Rich text={x} v="body" />
              </View>
            ),
          )}
        </View>
      ))}
    </View>
  );
}

/** Nothing scrolls sideways: the shape follows what the table says (the server sends `look`; an older answer has none). */
export function Table({ head, rows, look }: { head: string[]; rows: string[][]; look?: string }) {
  if (look === "lists") return <ListsTable head={head} rows={rows} />;
  if (look === "compare") return <CompareTable head={head} rows={rows} />;
  return <RowsTable head={head} rows={rows} />;
}

function Box({ kind, title, blocks, ctx }: { kind: BoxKind; title?: string; blocks: Block[]; ctx: BlockContext }) {
  const c = useTheme();
  const b = BOX[kind] ?? BOX.note;
  const frame =
    b.look === "alert"
      ? { backgroundColor: c.alertBg, borderRadius: layout.radius, padding: space[4] }
      : b.look === "tint"
        ? { backgroundColor: c.tint, borderRadius: layout.radius, padding: space[4] }
        : { borderLeftWidth: 2, borderColor: b.look === "brand" ? c.link : c.cardLine, paddingLeft: space[4] };
  return (
    <View testID={`box-${kind}`} style={[frame, { gap: space[2] }]}>
      <T v="caption" style={{ color: b.look === "alert" ? c.alertFg : b.look === "brand" ? c.link : c.muted }}>
        {b.label.toUpperCase()}
        {title ? ` · ` : ""}
        {title ? <Rich text={title} v="caption" style={{ color: b.look === "alert" ? c.alertFg : b.look === "brand" ? c.link : c.muted }} /> : null}
      </T>
      <Blocks blocks={blocks} ctx={ctx} tone={b.look === "alert" ? "alert" : undefined} />
    </View>
  );
}

/** A side road in the notes: one closed line that says what is inside, opened in place. */
export function GoDeeper({ title, blocks, ctx }: { title?: string; blocks: Block[]; ctx: BlockContext }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  return (
    <View testID="go-deeper" style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.hairline }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => {
          haptic.select();
          setOpen((o) => !o);
        }}
        style={({ pressed }) => ({ minHeight: layout.row, flexDirection: "row", alignItems: "center", gap: space[2], paddingVertical: space[2], opacity: pressed ? 0.6 : 1 })}
      >
        <ChevronRight size={20} color={c.link} style={{ transform: [{ rotate: open ? "90deg" : "0deg" }] }} />
        <T style={{ flex: 1 }}>
          <T v="bodyStrong" tone="link">
            {title ? "Go deeper: " : "Go deeper"}
          </T>
          {title ? plainText(title) : null}
        </T>
      </Pressable>
      {open ? (
        <Animated.View entering={reduce ? undefined : presets.fadeState()} style={{ paddingBottom: space[4] }}>
          <Blocks blocks={blocks} ctx={ctx} />
        </Animated.View>
      ) : null}
    </View>
  );
}

function Qa({ q, blocks, ctx }: { q: string; blocks: Block[]; ctx: BlockContext }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  return (
    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.hairline }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => {
          setOpen((o) => !o);
        }}
        style={{ minHeight: layout.row, flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[3] }}
      >
        <Rich text={q} v="bodyStrong" style={{ flex: 1 }} />
        <ChevronDown size={20} color={c.muted} style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }} />
      </Pressable>
      {open ? (
        <Animated.View entering={reduce ? undefined : presets.fadeState()} style={{ paddingBottom: space[4] }}>
          <Blocks blocks={blocks} ctx={ctx} />
        </Animated.View>
      ) : null}
    </View>
  );
}

export type BlockContext = WidgetContext;

/** A list of blocks, with the reading rhythm: 16px between parts, more around widgets. */
export function Blocks({ blocks, ctx, tone }: { blocks: Block[]; ctx: BlockContext; tone?: "alert" }) {
  return (
    <View style={{ gap: space[4] }}>
      {blocks.map((b, i) => (
        <BlockView key={i} b={b} ctx={ctx} tone={tone} index={i} />
      ))}
    </View>
  );
}

function BlockView({ b, ctx, tone, index }: { b: Block; ctx: BlockContext; tone?: "alert"; index: number }) {
  switch (b.t) {
    case "h3": {
      const { text, tag } = splitTag(b.text);
      return (
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: space[2], flexWrap: "wrap", paddingTop: index ? space[3] : 0 }}>
          <Rich text={text} v="h3" />
          {tag ? (
            <T v="caption" tone={tag === "core" ? "link" : "muted"}>
              {tag === "core" ? "CORE" : "EXTRA"}
            </T>
          ) : null}
        </View>
      );
    }
    case "p":
      return <Rich text={b.text} v="reading" tone={tone} />;
    case "ul":
    case "ol":
      return <Items items={b.items} ordered={b.t === "ol"} />;
    case "table":
      return <Table head={b.head} rows={b.rows} look={b.look} />;
    case "box":
      return <Box kind={b.kind} title={b.title} blocks={b.blocks} ctx={ctx} />;
    case "view":
      // One text for everyone: old student text is ordinary text.
      return b.view === "clinician" ? <GoDeeper title={b.title} blocks={b.blocks} ctx={ctx} /> : <Blocks blocks={b.blocks} ctx={ctx} tone={tone} />;
    case "qa":
      return <Qa q={b.q} blocks={b.blocks} ctx={ctx} />;
    case "widget":
      return (
        <View style={{ marginVertical: space[3] }}>
          <WidgetView block={b} ctx={ctx} />
        </View>
      );
    default:
      // recall, viva and mcq are lifted out of chunks by the server.
      return null;
  }
}
