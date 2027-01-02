import * as React from "react";
import { View, type TextStyle } from "react-native";

import { useTerm, useTerms } from "@/api/learn";
import { findRef } from "@/library/refs";
import { haptic } from "@/lib/haptics";
import { settingsStore, updateSettings, type LocalSettings } from "@/lib/settings";
import { has, lineId, markLine, useLines } from "@/next/api/learn";
import { Card, Gap, open, Panel, Press, Quiet, say, Segmented, Stack, T, useLook, type Tone, type Words } from "@/next/kit";
import { wordStyle } from "@/next/kit/text";
import { parseInline, plainText, type Piece } from "@/study/inline";

/**
 * Long reading: Literata, the size the student chose, clinical words that say what they mean, and the highlighter
 * for lines to keep. A page puts everything into `Reader`; `Read` draws one paragraph.
 */

const SIZES: { id: LocalSettings["textSize"]; name: string; by: number }[] = [
  { id: "small", name: "Small", by: 0.9 },
  { id: "normal", name: "Normal", by: 1 },
  { id: "large", name: "Large", by: 1.15 },
  { id: "larger", name: "Larger", by: 1.3 },
];

type Reading = {
  by: number;
  line: number;
  /** Opens the meaning of a word. */
  word: ((w: string) => void) | null;
  links: ReadonlyMap<string, () => void>;
  /** The highlighter is in the hand: a tap on a line keeps it. */
  marking: boolean;
  kept: ReadonlySet<string>;
  mark: ((text: string) => void) | null;
};
const NO_LINKS: ReadonlyMap<string, () => void> = new Map();
const NONE: ReadonlySet<string> = new Set();
const ReadingContext = React.createContext<Reading>({ by: 1, line: 1, word: null, links: NO_LINKS, marking: false, kept: NONE, mark: null });
export const useReading = () => React.useContext(ReadingContext);

export function Reader({ path, title, means, links, marking = false, children }: { path: string; title: string; /** Meanings that came with the page. */ means?: { word: string; means: string }[]; links?: ReadonlyMap<string, () => void>; marking?: boolean; children: React.ReactNode }) {
  const size = settingsStore.use((s) => s.textSize ?? "normal");
  const roomy = settingsStore.use((s) => s.lineSpacing === "roomy");
  const lines = useLines();
  const [word, setWord] = React.useState<string | null>(null);
  const kept = React.useMemo(() => new Set((lines.data?.lines ?? []).filter((l) => l.path === path).map((l) => l.text)), [lines.data, path]);
  const value = React.useMemo<Reading>(
    () => ({
      by: SIZES.find((x) => x.id === size)?.by ?? 1,
      line: roomy ? 1.18 : 1,
      word: setWord,
      links: links ?? NO_LINKS,
      marking,
      kept,
      mark: has("lines")
        ? (text) => {
            const on = !kept.has(text);
            haptic.select();
            markLine({ id: lineId(path, text), path, title, text, at: Date.now() }, on);
            say(on ? "Line saved" : "Line taken out of Saved");
          }
        : null,
    }),
    [size, roomy, links, marking, kept, path, title],
  );
  return (
    <ReadingContext.Provider value={value}>
      {children}
      <Meaning word={word} means={word ? means?.find((w) => w.word.toLowerCase() === word.toLowerCase())?.means : undefined} onClose={() => setWord(null)} />
    </ReadingContext.Provider>
  );
}

/** Never ends a line after these. */
const SHORT = /(?:\b(?:Dr|Mr|Mrs|Ms|vs|No|St|approx|e\.g|i\.e)|\b[A-Z])\.$/;
/** The sentences of a paragraph, each with its marks. The highlighter keeps whole sentences. */
export function sentences(raw: string): Piece[][] {
  const out: Piece[][] = [[]];
  for (const p of parseInline(raw)) {
    let rest = p.text;
    for (;;) {
      const m = /[.!?]["'”’)]*\s+(?=["'“‘(]?[A-Z0-9])/.exec(rest);
      const head = m ? rest.slice(0, m.index + m[0].length) : rest;
      if (m && SHORT.test(rest.slice(0, m.index + 1))) {
        // A short form in the middle: keep it with the words that follow.
        out[out.length - 1]!.push({ ...p, text: head });
        rest = rest.slice(head.length);
        continue;
      }
      if (head) out[out.length - 1]!.push({ ...p, text: head });
      if (!m) break;
      out.push([]);
      rest = rest.slice(head.length);
    }
  }
  return out.filter((s) => s.length);
}
const wordsOf = (s: Piece[]) => s.map((p) => p.text).join("").trim();

type ReadProps = { text: string; v?: Words; tone?: Tone; flex?: boolean; style?: TextStyle; center?: boolean; /** Cannot be kept (a heading, a cell). */ still?: boolean; testID?: string };
/** One paragraph of course text, with its bold words, words to look up and saved lines. */
export function Read({ text, v = "read", tone, flex, style, center, still, testID }: ReadProps) {
  const l = useLook();
  const r = useReading();
  const long = v === "read" || v === "readBold" || v === "readItalic";
  const face = (kind: Words): TextStyle => {
    const s = wordStyle(kind, l, 0);
    return { fontFamily: s.fontFamily, fontSize: (s.fontSize as number) * r.by, lineHeight: Math.round((s.lineHeight as number) * r.by * r.line) };
  };
  const size = long ? face(v) : null;
  const bold: TextStyle = long ? { ...face("readBold") } : { fontFamily: wordStyle("bold", l, 0).fontFamily };
  const italic: TextStyle = long ? { ...face("readItalic") } : { fontStyle: "italic" };
  const canMark = !still && !!r.mark && v === "read";
  const parts = React.useMemo(() => (canMark ? sentences(text) : [parseInline(text)]), [canMark, text]);
  const piece = (p: Piece, i: number) => {
    const link = p.italic ? r.links.get(p.text) : undefined;
    if (link && !r.marking)
      return (
        <T key={i} tone="word" accessibilityRole="link" onPress={link} style={{ ...(size ?? {}), textDecorationLine: "underline" }}>
          {p.text}
        </T>
      );
    if (p.term && r.word && !r.marking)
      return (
        <T key={i} tone={tone ?? "ink"} accessibilityRole="link" accessibilityHint="Says what it means" onPress={() => r.word!(p.text)} style={{ ...(p.bold ? bold : (size ?? {})), textDecorationLine: "underline", textDecorationStyle: "dotted", textDecorationColor: l.c.word }}>
          {p.text}
        </T>
      );
    const own = p.bold ? bold : p.italic ? italic : null;
    return own ? (
      <T key={i} tone={tone ?? "ink"} style={own}>
        {p.text}
      </T>
    ) : (
      p.text
    );
  };
  return (
    <T
      v={v}
      tone={tone}
      flex={flex}
      center={center}
      testID={testID}
      style={[size, style]}
      accessibilityActions={canMark ? parts.map((s, i) => ({ name: `line${i}`, label: `${r.kept.has(wordsOf(s)) ? "Take out of Saved" : "Save this line"}: ${wordsOf(s).slice(0, 40)}` })) : undefined}
      onAccessibilityAction={canMark ? (e) => r.mark!(wordsOf(parts[Number(e.nativeEvent.actionName.slice(4))] ?? [])) : undefined}
    >
      {canMark
        ? parts.map((s, i) => {
            const words = wordsOf(s);
            const on = r.kept.has(words);
            return (
              <T key={i} tone={tone ?? "ink"} style={{ ...(size ?? {}), ...(on ? { backgroundColor: l.c.hi } : r.marking ? { textDecorationLine: "underline", textDecorationColor: l.c.hi } : null) }} onPress={r.marking ? () => r.mark!(words) : undefined} onLongPress={() => r.mark!(words)} suppressHighlighting>
                {s.map(piece)}
              </T>
            );
          })
        : parts[0]!.map(piece)}
    </T>
  );
}

/** What a clinical word means, in place. */
function Meaning({ word, means, onClose }: { word: string | null; means?: string; onClose: () => void }) {
  const [last, setLast] = React.useState<{ word: string; means?: string }>({ word: "" });
  if (word && (last.word !== word || last.means !== means)) setLast({ word, means });
  const w = last.word;
  const index = useTerms(!!word);
  const ref = index.data && w ? findRef(index.data.items, w) : null;
  const entry = useTerm(word && ref ? ref.slug : "");
  const e = entry.data;
  const text = last.means ?? e?.summary ?? ref?.summary;
  return (
    <Panel
      open={!!word}
      onClose={onClose}
      title={plainText(w)}
      testID="meaning"
      foot={
        ref ? (
          <Quiet
            icon="book"
            onPress={() => {
              onClose();
              open(ref.kind === "medicine" && e?.kind === "medicine" ? `/medicine/${encodeURIComponent(e.medId)}` : `/reference/${encodeURIComponent(ref.slug)}`);
            }}
          >
            Read more about it
          </Quiet>
        ) : undefined
      }
    >
      {text ? <T v="read">{plainText(text)}</T> : index.isLoading ? <T tone="soft">Looking it up.</T> : <T tone="soft">This word is not in the word list yet. Ask a doubt about it.</T>}
      {e?.kind === "term" && e.mixup ? (
        <Card>
          <T v="label">Easy to mix up</T>
          <T>{plainText(e.mixup)}</T>
        </Card>
      ) : null}
    </Panel>
  );
}

/** Stands at the bottom while the highlighter is on, so it can always be put away. */
export function Marking({ onDone }: { onDone: () => void }) {
  const { c } = useLook();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.hi, borderRadius: 8, paddingLeft: 14, minHeight: 52 }}>
      <T v="bold" flex>
        Press a line to keep it
      </T>
      <Press onPress={onDone} label="Done with the highlighter" style={{ minHeight: 52, justifyContent: "center", paddingHorizontal: 18 }}>
        <T v="bold">Done</T>
      </Press>
    </View>
  );
}

/** Text size and line space, for every reading page. */
export function SizePanel({ open: on, onClose }: { open: boolean; onClose: () => void }) {
  const size = settingsStore.use((s) => s.textSize ?? "normal");
  const roomy = settingsStore.use((s) => s.lineSpacing === "roomy");
  const l = useLook();
  const by = SIZES.find((x) => x.id === size)!.by;
  const s = wordStyle("read", l, 0);
  return (
    <Panel open={on} onClose={onClose} title="Text size" testID="size">
      <T v="read" style={{ fontSize: (s.fontSize as number) * by, lineHeight: Math.round((s.lineHeight as number) * by * (roomy ? 1.18 : 1)) }}>
        Low mood most of the day, nearly every day, for at least two weeks.
      </T>
      <Gap size={4} />
      <Stack gap={10}>
        <Segmented label="Text size" items={SIZES.map((x) => x.name)} on={SIZES.findIndex((x) => x.id === size)} onChange={(i) => updateSettings({ textSize: SIZES[i]!.id })} />
        <Segmented label="Space between lines" items={["Normal lines", "More space"]} on={roomy ? 1 : 0} onChange={(i) => updateSettings({ lineSpacing: i ? "roomy" : "normal" })} />
      </Stack>
    </Panel>
  );
}
