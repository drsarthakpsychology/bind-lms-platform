import * as React from "react";
import { View } from "react-native";

import type { Block, BoxKind, ListItem } from "@/api/contract";
import { Badge, Icon, Press, Room, T, useLook, useRoom, type IconName } from "@/next/kit";
import { plainText } from "@/study/inline";
import { splitTag } from "@/study/parts";
import { PieceView } from "./pieces";
import { Read } from "./reading";

/** Course text, drawn for calm reading: nothing moves, a box only where the words themselves are a box. */
export type Where = { moduleId: string; sectionId: string };

const BOX: Record<BoxKind, { label: string; icon: IconName; look: "rule" | "tint" | "alert" }> = {
  define: { label: "Definition", icon: "book", look: "tint" },
  word: { label: "How to word it", icon: "pen", look: "tint" },
  trap: { label: "Exam trap", icon: "warn", look: "alert" },
  safety: { label: "Safety", icon: "warn", look: "alert" },
  mnemonic: { label: "Memory hook", icon: "star", look: "tint" },
  example: { label: "Clinical example", icon: "me", look: "rule" },
  sounds: { label: "How it sounds in the room", icon: "message", look: "tint" },
  analogy: { label: "Picture it", icon: "eye", look: "rule" },
  note: { label: "Note", icon: "info", look: "rule" },
};

export function Items({ items, ordered, depth = 0 }: { items: ListItem[]; ordered?: boolean; depth?: number }) {
  const { c, rem } = useLook();
  return (
    <View style={{ gap: 10, paddingLeft: depth ? 18 : 0 }}>
      {items.map((it, i) => (
        <View key={i} style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", gap: 12 }}>
            {ordered ? (
              <T v="readBold" tone="word" style={{ minWidth: 1.2 * rem }}>{`${i + 1}`}</T>
            ) : (
              <View style={{ width: 7, height: 7, borderRadius: 2, marginTop: 0.72 * rem, backgroundColor: depth ? c.soft : c.word }} />
            )}
            <Read text={it.text} flex />
          </View>
          {it.children?.length ? <Items items={it.children} depth={depth + 1} /> : null}
        </View>
      ))}
    </View>
  );
}

/** Nothing scrolls sideways. Two or three short columns stand side by side while the words fit, else each row is its own block. */
export function TableOf({ head, rows, look }: { head: string[]; rows: string[][]; look?: string }) {
  const { c, rem } = useLook();
  const room = useRoom();
  if (look === "lists")
    return (
      <View style={{ gap: 18 }}>
        {head.map((h, j) => (
          <View key={j} style={{ gap: 8 }}>
            <Read text={h} v="bold" />
            <Items items={rows.flatMap((r) => (r[j]?.trim() ? [{ text: r[j] }] : []))} />
          </View>
        ))}
      </View>
    );
  const side = head.length <= 3 && room / head.length > 6.6 * rem && rows.every((r) => r.every((x) => plainText(x).length < 90));
  if (side)
    return (
      <View>
        <View style={{ flexDirection: "row", gap: 12, paddingBottom: 8, borderBottomWidth: 2, borderColor: c.ink }}>
          {head.map((h, i) => (
            <Read key={i} text={h} v="bold" flex />
          ))}
        </View>
        {rows.map((r, i) => (
          <View key={i} style={{ flexDirection: "row", gap: 12, paddingVertical: 11, borderBottomWidth: i === rows.length - 1 ? 0 : 1, borderColor: c.line }}>
            {head.map((_, j) => (
              <Read key={j} text={r[j] ?? ""} v={j ? "body" : "bold"} flex />
            ))}
          </View>
        ))}
      </View>
    );
  const numbered = head[0]?.trim() === "#";
  const from = numbered ? 2 : 1;
  const single = head.length - from === 1;
  return (
    <View>
      {single ? <T v="label">{`${plainText(head[from - 1] ?? "")}, ${plainText(head[from] ?? "").toLowerCase()}`}</T> : null}
      {rows.map((r, i) => (
        <View key={i} style={{ gap: 5, paddingVertical: 12, borderTopWidth: i || single ? 1 : 0, borderColor: c.line }}>
          <Read text={`${numbered ? `${r[0]}. ` : ""}${(numbered ? r[1] : r[0]) ?? ""}`} v="bold" />
          {r.slice(from).map((x, j) =>
            x.trim() ? (
              <View key={j}>
                {single ? null : <Read text={head[j + from] ?? ""} v="small" />}
                <Read text={x} v="body" />
              </View>
            ) : null,
          )}
        </View>
      ))}
    </View>
  );
}

/** A box of the course: a definition, a trap, an example. */
export function Aside({ label, icon, look = "tint", children }: { label: string; icon: IconName; look?: "rule" | "tint" | "alert"; children: React.ReactNode }) {
  const { c } = useLook();
  const room = useRoom();
  const pad = look === "rule" ? 17 : 16;
  return (
    <View style={look === "rule" ? { borderLeftWidth: 3, borderColor: c.word, paddingLeft: 14 } : { backgroundColor: look === "alert" ? c.amberbg : c.tint, borderRadius: 8, padding: 16 }}>
      <Room width={room - (look === "rule" ? pad : 2 * pad)}>
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon name={icon} size="small" tone={look === "alert" ? "careful" : "word"} />
            <T v="label" tone={look === "alert" ? "careful" : "word"} flex>
              {label}
            </T>
          </View>
          {children}
        </View>
      </Room>
    </View>
  );
}

/** A side road: one closed line that says what is inside, opened in place. */
export function Fold({ title, lead, children, testID }: { title: string; lead?: string; children: React.ReactNode; testID?: string }) {
  const { c } = useLook();
  const [open, setOpen] = React.useState(false);
  return (
    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }} testID={testID}>
      <Press onPress={() => setOpen((o) => !o)} label={`${lead ? `${lead}: ` : ""}${title}`} state={{ expanded: open }} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 14 }}>
        <T flex>
          {lead ? <T v="bold" tone="word">{`${lead}${title ? ": " : ""}`}</T> : null}
          {title}
        </T>
        <Icon name={open ? "up" : "down"} tone="word" size="small" />
      </Press>
      {open ? <View style={{ paddingBottom: 18 }}>{children}</View> : null}
    </View>
  );
}

export function Blocks({ blocks, at }: { blocks: Block[]; at: Where }) {
  return (
    <View style={{ gap: 18 }}>
      {blocks.map((b, i) => (
        <One key={i} b={b} at={at} />
      ))}
    </View>
  );
}

function One({ b, at }: { b: Block; at: Where }) {
  switch (b.t) {
    case "h3": {
      const { text, tag } = splitTag(b.text);
      return (
        <View style={{ gap: 4, paddingTop: 6 }}>
          <T v="h3">{plainText(text)}</T>
          {tag === "extra" ? <Badge>Extra</Badge> : null}
        </View>
      );
    }
    case "p":
      return <Read text={b.text} />;
    case "ul":
    case "ol":
      return <Items items={b.items} ordered={b.t === "ol"} />;
    case "table":
      return <TableOf head={b.head} rows={b.rows} look={b.look} />;
    case "box": {
      const k = BOX[b.kind] ?? BOX.note;
      return (
        <Aside label={b.title ? `${k.label}: ${plainText(b.title)}` : k.label} icon={k.icon} look={k.look}>
          <Blocks blocks={b.blocks} at={at} />
        </Aside>
      );
    }
    case "view":
      return b.view === "clinician" ? (
        <Fold lead="Go deeper" title={b.title ? plainText(b.title) : ""}>
          <Blocks blocks={b.blocks} at={at} />
        </Fold>
      ) : (
        <Blocks blocks={b.blocks} at={at} />
      );
    case "qa":
      return (
        <Fold title={plainText(b.q)}>
          <Blocks blocks={b.blocks} at={at} />
        </Fold>
      );
    case "widget":
      return <PieceView block={b} at={at} />;
    default:
      // Recall, viva and choice questions are lifted out of the text by the server.
      return null;
  }
}
