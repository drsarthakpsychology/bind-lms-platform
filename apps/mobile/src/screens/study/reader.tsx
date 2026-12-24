import { useQuietFeel } from "@/lib/quiet";
import { useQueryClient } from "@tanstack/react-query";
import { AskHere } from "@/screens/doubts/ask-here";
import { studyKey } from "@/screens/doubts/place";
import { router, useLocalSearchParams } from "expo-router";
import { ALargeSmall, ArrowRight, Bookmark, Check, ChevronLeft, ListOrdered, NotebookPen } from "lucide-react-native";
import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Card as RecallCard, Mcq, SectionContent } from "@/api/contract";
import { useMarks } from "@/api/learn";
import { pushOnce } from "@/api/prefetch";
import { keys, useModule, useSection } from "@/api/queries";
import { Button, HintText, OfflineLine, OptionList, ProgressLine, QuietEmpty, RoundButton, Sheet, Skeleton, StillTrying, T } from "@/ds";
import { reasonOf } from "@/api/errors";
import { Burst, Enter, Press, StaggerList, Swap } from "@/motion";
import { Pill, StateMark, Tile } from "@/screens/learn/parts";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { Blocks, splitTag, type BlockContext } from "@/study/blocks";
import { optionsPrint } from "@/study/open-test";
import { LinkPress, plainText, Rich, TermPress } from "@/study/rich";
import { useDraft } from "@/lib/drafts";
import { useOnce } from "@/lib/once";
import { ReadingSize, TextSizeSheet } from "@/lib/reading";
import { NoteSheet, saveMark } from "@/screens/learn/saved";
import { TermSheet } from "@/screens/reference/reference";
import { saveLearn, withLastRead, withSectionDone } from "@/study/state";
import { layout, space, useTheme } from "@/theme";

/**
 * The section reader. One short part at a time on a 65 character line,
 * one toolbar row (back, where you are, the section list, a bookmark),
 * a thin line for how far through the section you are, and one action
 * pinned low: Next part, then Finish, then the next section.
 */

function RecallCards({ cards }: { cards: RecallCard[] }) {
  const c = useTheme();
  const [open, setOpen] = React.useState<Set<number>>(new Set());
  return (
    <View style={{ gap: space[2] }}>
      {cards.map((card, i) => (
        <Press
          key={i}
          accessibilityRole="button"
          accessibilityState={{ expanded: open.has(i) }}
          onPress={() => {
            if (!open.has(i)) haptic.select();
            setOpen((s) => new Set(s).add(i));
          }}
          scale={0.98}
          innerStyle={{ borderRadius: 12, backgroundColor: c.card, padding: space[4], gap: space[2], minHeight: layout.row }}
        >
          <Rich text={card.q} v="bodyStrong" />
          {open.has(i) ? (
            <Enter>
              {/* Read out when it opens (Android); the card's "expanded" state tells iPhone. */}
              <View accessibilityLiveRegion="polite">
                <Rich text={card.a} v="reading" tone="muted" />
              </View>
            </Enter>
          ) : (
            <T v="small" tone="link">
              Say it aloud, then tap to check
            </T>
          )}
        </Press>
      ))}
    </View>
  );
}

/** Self-check questions at the end of a section: tap an answer and it is checked at once, with why. Nothing is sent or scored. */
function Practice({ items, keyBase, where }: { items: Mcq[]; keyBase: string; where: { page: string; part: string; path: string } }) {
  const [picks, setPicks] = React.useState<Record<number, number>>({});
  const [back, setBack] = React.useState(false);
  // Kept on the phone until every question is answered or the student starts again (by question, so a changed set never mixes them up).
  const byKey = (now: Record<number, number>) => Object.fromEntries(items.flatMap((m, i) => (now[i] === undefined ? [] : [[studyKey(keyBase, m.q), [now[i]!, optionsPrint(m.options)] as [number, string]]])));
  const left = Object.keys(picks).length < items.length;
  const kept = useDraft<{ picks?: Record<string, [number, string]> }>(`check:${keyBase}`, { picks: left && Object.keys(picks).length ? byKey(picks) : undefined }, (d) => {
    const was = Object.fromEntries(items.flatMap((m, i) => {
      const p = d.picks?.[studyKey(keyBase, m.q)];
      // A pick is only a place: dropped when the options were edited since.
      return Array.isArray(p) && m.options[p[0]] !== undefined && p[1] === optionsPrint(m.options) ? [[i, p[0]]] : [];
    }));
    if (!Object.keys(was).length) return;
    setPicks((now) => ({ ...was, ...now }));
    setBack(true);
  }, 0);
  const restart = () => {
    kept.clear();
    setPicks({});
    setBack(false);
  };
  return (
    <View style={{ gap: space[5] }}>
      {back ? (
        <View testID="practice-back-again" style={{ gap: space[1] }}>
          <T v="small">You are back where you stopped. Your answers are kept.</T>
          <Button kind="text" label="Start again" onPress={restart} testID="practice-restart" />
        </View>
      ) : null}
      {items.map((m, i) => {
        const p = picks[i];
        return (
          <View key={i} style={{ gap: space[3] }}>
            <Rich text={m.q} v="bodyStrong" />
            <OptionList testID={`practice-${i}`} mix={m.q} options={m.options.map(plainText)} picked={p ?? null} checked={p !== undefined} answer={m.answer} onPick={(j) => setPicks((s) => ({ ...s, [i]: j }))} />
            {p !== undefined && m.why ? <HintText testID={`practice-why-${i}`}>{plainText(m.why)}</HintText> : null}
            {p !== undefined ? <AskHere testID={`practice-ask-${i}`} place={{ at: "quiz", page: where.page, part: where.part, path: where.path, q: { key: studyKey(keyBase, m.q), text: plainText(m.q), right: plainText(m.options[m.answer]!), pick: plainText(m.options[p]!) } }} /> : null}
          </View>
        );
      })}
    </View>
  );
}

/**
 * The one heading of a part, and the blocks under it. A section saved on the
 * phone before the parts changed still carries the heading inside its blocks:
 * it is taken out here, so it is never printed twice.
 */
export function partHeading(s: Pick<SectionContent, "section" | "chunks">, part: number): { heading: string | null; blocks: SectionContent["chunks"][number]["blocks"] } {
  const chunk = s.chunks[part];
  if (!chunk) return { heading: null, blocks: [] };
  const first = chunk.blocks[0];
  const same = (a: string, b: string) => plainText(splitTag(a).text).trim().toLowerCase() === plainText(b).trim().toLowerCase();
  const blocks = first?.t === "h3" && same(first.text, chunk.title) ? chunk.blocks.slice(1) : chunk.blocks;
  // The section title is already on the page above part one.
  const heading = chunk.quiet || same(chunk.title, s.section.title) ? null : plainText(chunk.title);
  return { heading, blocks };
}

export function ReaderBody({ s, part, finished }: { s: SectionContent; part: number; finished: boolean }) {
  const c = useTheme();
  const ctx: BlockContext = { moduleId: s.moduleId, sectionId: s.section.id };
  const chunk = s.chunks[part];
  // The same page and part names as the website's, so a doubt shows on both.
  const notes = { at: "notes" as const, page: `Module ${s.moduleNum}`, part: `${s.section.num} ${s.section.title}`, path: `/study/${s.moduleId}/${s.section.id}` };
  if (finished || !chunk) {
    return (
      <View style={{ gap: layout.section }} testID="reader-end">
        <View style={{ gap: space[3] }}>
          <View style={{ alignSelf: "flex-start", width: 44, height: 44, borderRadius: 22, backgroundColor: c.lime, alignItems: "center", justifyContent: "center" }}>
            <Check size={22} color={c.onLime} strokeWidth={3} />
            <Burst fire={1} reach={34} />
          </View>
          <View style={{ gap: space[1] }}>
            <T v="small" tone="muted" num>
              Section {s.section.num} read
            </T>
            <T v="h1">{s.section.title}</T>
          </View>
        </View>
        {s.viva.length ? (
          <View style={{ gap: space[3] }}>
            <T v="h3">Viva questions</T>
            <RecallCards cards={s.viva} />
          </View>
        ) : null}
        {/* Recall and case questions wait for the checkpoint, as on the website: never the same question twice in a row. */}
        {s.section.levelCheck && s.mcq.length ? (
          <View style={{ gap: space[3] }}>
            <T v="h3">{s.section.title}</T>
            <Practice items={s.mcq} keyBase={`${s.moduleId}@${s.section.levelCheck}`} where={notes} />
          </View>
        ) : null}
        <AskHere place={notes} />
      </View>
    );
  }
  const { heading, blocks } = partHeading(s, part);
  return (
    <View style={{ gap: space[5] }} testID={`reader-part-${part}`}>
      {part === 0 ? (
        <View style={{ gap: space[2] }}>
          <T v="small" tone="muted">
            {s.section.num} · Module {s.moduleNum}
          </T>
          <T v="h1">{s.section.title}</T>
        </View>
      ) : null}
      {chunk.under || heading ? (
        <View style={{ gap: space[1] }}>
          {chunk.under ? (
            <T v="small" tone="muted">
              {heading ? chunk.under : `${chunk.under}, continued`}
            </T>
          ) : null}
          {heading ? <T v="h2">{heading}</T> : null}
          {heading && chunk.tag === "extra" ? (
            <T v="caption" tone="muted">
              Extra
            </T>
          ) : null}
        </View>
      ) : null}
      <Blocks blocks={blocks} ctx={ctx} />
      <AskHere place={notes} />
    </View>
  );
}

/**
 * One icon button in the reader bar. The first time the reader opens on this
 * phone each icon carries its name underneath; after that, icons only.
 */
function BarButton({ name, label, onPress, testID, children, named, selected }: { name: string; label: string; onPress: () => void; testID?: string; children: React.ReactNode; named: boolean; selected?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={selected === undefined ? undefined : { selected }} onPress={onPress} testID={testID} style={({ pressed }) => ({ minWidth: layout.target, minHeight: layout.target, paddingHorizontal: named ? 2 : 0, alignItems: "center", justifyContent: "center" , opacity: pressed ? 0.55 : 1 })}>
      {children}
      {named ? (
        <T v="caption" tone="muted" maxFontSizeMultiplier={1.2} importantForAccessibility="no" accessibilityElementsHidden>
          {name}
        </T>
      ) : null}
    </Pressable>
  );
}

/** "2.1 of 4": where you are in the module, never the (long) title, which lives on the page. */
export function readerPlace(num: string, sections: { isTest?: boolean }[] | undefined): string {
  const total = (sections ?? []).filter((x) => !x.isTest).length;
  return total ? `${num} of ${total}` : num;
}

export function ReaderScreen() {
  useQuietFeel();
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const params = useLocalSearchParams<{ moduleId: string; sectionId: string }>();
  const moduleId = String(params.moduleId ?? "");
  const sectionId = String(params.sectionId ?? "");
  const q = useSection(moduleId, sectionId);
  const mod = useModule(moduleId);
  const [part, setPart] = React.useState(0);
  const [finished, setFinished] = React.useState(false);
  const [toc, setToc] = React.useState(false);
  const [sizeOpen, setSizeOpen] = React.useState(false);
  const closeSize = React.useCallback(() => setSizeOpen(false), []);
  const named = useOnce("reader-bar-names");
  const marks = useMarks();
  const markKey = `${moduleId}/${sectionId}`;
  const marked = !!marks.data?.marks.bookmarks[markKey]?.on;
  const hasNote = !!marks.data?.marks.notes[markKey]?.text;
  const [noteOpen, setNoteOpen] = React.useState(false);
  const closeNote = React.useCallback(() => setNoteOpen(false), []);
  const [word, setWord] = React.useState<string | null>(null);
  const closeWord = React.useCallback(() => setWord(null), []);
  const [saving, setSaving] = React.useState(false);
  const started = React.useRef(0);
  React.useEffect(() => {
    started.current = Date.now();
  }, []);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const s = q.data;
  // A tapped link opens on top, so Back returns to this same part.
  const links = React.useMemo(
    () => new Map((s?.links ?? []).map((l) => [l.word, () => void pushOnce(`/study/${encodeURIComponent(l.moduleId)}/${encodeURIComponent(l.sectionId)}`)] as const)),
    [s?.links],
  );

  // Remember where they are reading (Home's Continue uses it).
  React.useEffect(() => {
    if (s && !s.section.isTest) void saveLearn(qc, (st) => withLastRead(st, moduleId, sectionId));
  }, [s, qc, moduleId, sectionId]);

  // A test section is a quiz screen, not reading.
  React.useEffect(() => {
    if (s?.section.isTest) router.replace(`/study/${encodeURIComponent(moduleId)}/test`);
  }, [s, moduleId]);

  const toTop = () => scroll.current?.scrollTo({ y: 0, animated: false });
  const back = () => (router.canGoBack() ? router.back() : router.replace(`/study/${encodeURIComponent(moduleId)}`));

  const finish = async () => {
    if (!s) return;
    setSaving(true);
    await saveLearn(qc, (st, today) => withSectionDone(st, moduleId, sectionId, today, (Date.now() - started.current) / 1000));
    setSaving(false);
    haptic.success();
    setFinished(true);
    toTop();
    void qc.invalidateQueries({ queryKey: keys.module(moduleId) });
    void qc.invalidateQueries({ queryKey: keys.study });
    void qc.invalidateQueries({ queryKey: keys.home });
  };

  const bookmark = async () => {
    const next = !marked;
    haptic.select();
    const ok = await saveMark(qc, { v: 1, bookmarks: { [markKey]: { on: next, at: Date.now() } }, notes: {} });
    toast.show(ok ? (next ? "Bookmarked" : "Bookmark removed") : "Saved on this phone");
  };

  const total = s?.chunks.length ?? 1;
  const pct = finished ? 100 : Math.round(((part + 1) / Math.max(1, total)) * 100);
  const isLast = part >= total - 1;
  const openCheckpoint = s?.checkpoints.find((cp) => cp.sectionIds.includes(sectionId) && cp.sectionIds[cp.sectionIds.length - 1] === sectionId);

  let action: React.ReactNode = null;
  if (s && !finished) {
    action = isLast ? (
      <Button label="Finish this section" busy={saving} icon={<Check size={20} color={c.onPrimary} />} onPress={() => finish()} testID="reader-finish" />
    ) : (
      <Button
        label="Next part"
        icon={<ArrowRight size={20} color={c.onPrimary} />}
        onPress={() => {
          setPart((p) => p + 1);
          toTop();
        }}
        testID="reader-next"
      />
    );
  } else if (s && finished) {
    action = openCheckpoint ? (
      <Button label="Take the checkpoint" icon={<ArrowRight size={20} color={c.onPrimary} />} onPress={() => router.replace(`/study/${encodeURIComponent(moduleId)}/checkpoint/${openCheckpoint.n}`)} testID="reader-checkpoint" />
    ) : s.next ? (
      <Button label={`Next: ${s.next.title}`} icon={<ArrowRight size={20} color={c.onPrimary} />} onPress={() => router.replace(`/study/${encodeURIComponent(moduleId)}/${encodeURIComponent(s.next!.sectionId)}`)} testID="reader-next-section" />
    ) : (
      <Button label="Back to the module" onPress={() => router.replace(`/study/${encodeURIComponent(moduleId)}`)} />
    );
  }

  const closeToc = React.useCallback(() => setToc(false), []);

  return (
    <LinkPress.Provider value={links}>
    <TermPress.Provider value={setWord}>
    <View testID="reader" style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: insets.top, backgroundColor: c.bg }}>
        <OfflineLine />
        <View style={{ minHeight: 56, flexDirection: "row", alignItems: "center", paddingLeft: space[3], paddingRight: space[1], gap: space[1] }}>
          <RoundButton label="Back" onPress={back} testID="reader-back">
            <ChevronLeft size={22} color={c.ink} />
          </RoundButton>
          <T v="small" tone="muted" num style={{ flex: 1, paddingLeft: space[2] }} testID="reader-place" accessibilityLabel={s ? `Section ${readerPlace(s.section.num, mod.data?.sections)}` : undefined}>
            {s ? readerPlace(s.section.num, mod.data?.sections) : " "}
          </T>
          <BarButton name="Size" label="Text size" named={named} onPress={() => setSizeOpen(true)} testID="reader-size">
            <ALargeSmall size={24} color={c.ink} />
          </BarButton>
          <BarButton name="Sections" label="Sections of this module" named={named} onPress={() => setToc(true)} testID="reader-toc">
            <ListOrdered size={22} color={c.ink} />
          </BarButton>
          <BarButton name="Save" label={marked ? "Remove bookmark" : "Bookmark this section"} selected={marked} named={named} onPress={() => void bookmark()} testID="reader-bookmark">
            <Bookmark size={22} color={marked ? c.link : c.ink} fill={marked ? c.link : "none"} />
          </BarButton>
          {s && !s.section.isTest ? (
            <BarButton name="Note" label={hasNote ? "Change my note" : "Write a note"} named={named} onPress={() => setNoteOpen(true)} testID="reader-note">
              <NotebookPen size={22} color={hasNote ? c.link : c.ink} />
            </BarButton>
          ) : null}
        </View>
        <View style={{ paddingHorizontal: layout.gutter, paddingBottom: space[2] }}>
          <ProgressLine value={pct} height={4} label={`Part ${Math.min(part + 1, total)} of ${total}`} />
        </View>
      </View>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: layout.gutter, paddingTop: space[5], paddingBottom: space[7], width: "100%", maxWidth: layout.readingWidth + layout.gutter * 2, alignSelf: "center" }}>
        {s ? (
          <ReadingSize>
            {/* One part swaps for the next; the words themselves never move. */}
            <Swap k={finished ? "end" : part} dir={1}>
              <ReaderBody s={s} part={part} finished={finished} />
            </Swap>
          </ReadingSize>
        ) : q.isError ? (
          <QuietEmpty testID="load-error" title="Could not load this section" body={reasonOf(q.error)} action={{ label: "Try again", onPress: () => void q.refetch() }} />
        ) : (
          <View style={{ gap: space[3] }} testID="reader-skeleton">
            <Skeleton w="30%" h={14} />
            <Skeleton w="80%" h={30} />
            {[92, 98, 86, 95, 70].map((w, i) => (
              <Skeleton key={i} w={`${w}%`} h={16} />
            ))}
            <StillTrying failed={q.failureCount > 0} />
          </View>
        )}
      </ScrollView>
      {action ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: space[2], paddingBottom: insets.bottom + space[3], gap: space[2], backgroundColor: c.bg }}>
          {s && !finished && total > 1 ? (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[3], minHeight: 28 }}>
              {part > 0 ? (
                <Press testID="reader-prev" accessibilityRole="button" accessibilityLabel="Previous part" hitSlop={14} onPress={() => { setPart((p) => Math.max(0, p - 1)); toTop(); }} innerStyle={{ paddingHorizontal: space[2] }}>
                  <T v="small" tone="link">
                    Back a part
                  </T>
                </Press>
              ) : null}
              {/* The dots are one thing to a screen reader; "Back a part" beside them stays its own button. */}
              <View accessible accessibilityRole="text" accessibilityLabel={`Part ${part + 1} of ${total}`} style={{ flexDirection: "row", gap: 5 }}>
                {Array.from({ length: Math.min(total, 12) }, (_, k) => (
                  <View key={k} style={{ width: k === Math.min(part, 11) ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: k <= part ? c.ink : c.hairline }} />
                ))}
              </View>
            </View>
          ) : null}
          {action}
        </View>
      ) : null}
      <Sheet open={toc} onClose={closeToc} title={mod.data?.title ?? "Sections"}>
        <View style={{ gap: space[4] }}>
          <StaggerList style={{ gap: space[2] }}>
            {(mod.data?.sections ?? []).map((x) => (
              <Tile
                key={x.id}
                title={x.title}
                accessibilityLabel={`${x.num} ${x.title}${x.doneOn ? ". Read" : ""}`}
                lead={<StateMark state={x.doneOn ? "done" : "todo"} n={x.isTest ? "T" : x.num} />}
                trailing={x.id === sectionId ? <Pill tone="ink">Here</Pill> : undefined}
                plain
                onPress={() => {
                  setToc(false);
                  if (x.id !== sectionId) router.replace(x.isTest ? `/study/${encodeURIComponent(moduleId)}/test` : `/study/${encodeURIComponent(moduleId)}/${encodeURIComponent(x.id)}`);
                }}
              />
            ))}
          </StaggerList>
        </View>
      </Sheet>
      <TextSizeSheet open={sizeOpen} onClose={closeSize} />
      <NoteSheet open={noteOpen} onClose={closeNote} markKey={markKey} label={s ? `${s.section.num} ${s.section.title}` : ""} />
      <TermSheet word={word} means={word ? s?.words?.find((w) => w.word.toLowerCase() === word.toLowerCase())?.means : undefined} onClose={closeWord} />
    </View>
    </TermPress.Provider>
    </LinkPress.Provider>
  );
}
