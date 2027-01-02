import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useMarks } from "@/api/learn";
import { qo } from "@/api/queries";
import { recentQuick, useQuickLibrary } from "@/library/quick-notes";
import { has, markLine, useLines, type SavedLine } from "@/next/api/learn";
import { Badge, Card, Empty, Group, later, Link, Load, open, Quiet, Row, Screen, Stack, T, Tabs, useLook } from "@/next/kit";
import { useMedicines } from "@/next/medicines/data";
import { saveMark } from "@/study/marks";
import { MyNote } from "./section";
import { LibraryRow } from "./library";
import { ago, enc } from "./words";

const pageOf = (key: string) => (key.startsWith("medicines/") ? `/medicine/${enc(key.slice(10))}` : `/study/${key.split("/").map(enc).join("/")}`);

/** Everything I kept, sorted by kind: lines from the highlighter, sections, my own notes, questions and cases. */
type Kind = "lines" | "sections" | "notes" | "more";

export function Saved() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const qc = useQueryClient();
  const marks = useMarks();
  const lines = useLines();
  const [picked, setKind] = React.useState<Kind | null>((["lines", "sections", "notes", "more"] as const).find((k) => k === params.kind) ?? null);
  const asked = params.kind;
  const [was, setWas] = React.useState(asked);
  if (was !== asked) {
    setWas(asked);
    setKind((["lines", "sections", "notes", "more"] as const).find((k) => k === asked) ?? null);
  }
  const [editing, setEditing] = React.useState<string | null>(null);
  const m = marks.data?.marks;
  const sections = m ? Object.entries(m.bookmarks).filter(([, v]) => v.on).sort((a, b) => b[1].at - a[1].at).map(([key, v]) => ({ key, at: v.at })) : [];
  const notes = m ? Object.entries(m.notes).filter(([, v]) => v.text).sort((a, b) => b[1].at - a[1].at).map(([key, v]) => ({ key, ...v })) : [];
  const kept = lines.data?.lines ?? [];
  const ids = [...new Set([...sections, ...notes].map((x) => x.key.split("/")[0]!))].filter((id) => id !== "medicines");
  const details = useQueries({ queries: ids.map((id) => qo.module(id)) });
  const meds = useMedicines();
  const nameOf = (key: string) => {
    const [mid = "", sid = ""] = key.split("/");
    // A saved medicine is kept as "medicines/sertraline".
    if (mid === "medicines") return { title: meds.data?.rows.find((r) => r.id === sid)?.name ?? "A medicine", subject: "Medicines" };
    const mod = details.find((d) => d.data?.id === mid)?.data;
    return { title: mod?.sections.find((s) => s.id === sid)?.title ?? "A section", subject: mod?.title ?? "" };
  };
  const drop = (key: string) =>
    later({
      policy: "saved.remove",
      word: "Taken out",
      show: () => qc.setQueryData<typeof marks.data>(["marks"], (o) => (o ? { ...o, marks: { ...o.marks, bookmarks: { ...o.marks.bookmarks, [key]: { on: false, at: Date.now() } } } } : o)),
      back: () => qc.setQueryData<typeof marks.data>(["marks"], (o) => (o ? { ...o, marks: { ...o.marks, bookmarks: { ...o.marks.bookmarks, [key]: { on: true, at: Date.now() } } } } : o)),
      // Nobody is told, so it goes at once; Undo saves it again. Nothing waits that a closed app could lose.
      run: () => saveMark(qc, { v: 1, bookmarks: { [key]: { on: false, at: Date.now() } }, notes: {} }),
      undo: () => saveMark(qc, { v: 1, bookmarks: { [key]: { on: true, at: Date.now() } }, notes: {} }),
    });
  const nothing = !sections.length && !notes.length && !kept.length;
  // Opens on the first kind that has something, until one is chosen.
  const kind: Kind = picked ?? (has("lines") && (kept.length || !m) ? "lines" : sections.length ? "sections" : notes.length ? "notes" : "more");
  const tabs = [...(has("lines") ? [{ id: "lines", title: "Lines", count: kept.length || undefined }] : []), { id: "sections", title: "Sections", count: sections.length || undefined }, { id: "notes", title: "My notes", count: notes.length || undefined }, { id: "more", title: "Questions and cases" }];
  return (
    <Screen title="Saved" back="/me" testID="saved" onRefresh={() => Promise.all([marks.refetch(), has("lines") ? lines.refetch() : null])}>
      <Tabs items={tabs} on={kind} onChange={(k) => setKind(k as Kind)} />
      <Load q={marks} what="what you saved">
        {(d) => (
          <Stack gap={12}>
            {d.synced ? null : <T v="small">Kept on this phone for now.</T>}
            {kind === "lines" ? <Lines list={kept} loading={lines.isLoading} /> : null}
            {kind === "sections" ? (
              sections.length ? (
                sections.map((s) => {
                  const n = nameOf(s.key);
                  return <Row key={s.key} icon={s.key.startsWith("medicines/") ? "pill" : "book"} title={n.title} sub={n.subject} end={<Quiet icon="cross" label={`Remove ${n.title}`} onPress={() => drop(s.key)}>Remove</Quiet>} to={pageOf(s.key)} />;
                })
              ) : (
                <Empty title="No sections yet" button="Open the subjects" onPress={() => open("/subjects")}>
                  Press the star on a section to find it here.
                </Empty>
              )
            ) : null}
            {kind === "notes" ? (
              notes.length ? (
                notes.map((x) => {
                  const n = nameOf(x.key);
                  return (
                    <Card key={x.key} gap={10} testID={`mine-${x.key}`}>
                      <T v="read">{x.text}</T>
                      <T v="small">{[n.title, n.subject].filter(Boolean).join(", ")}</T>
                      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                        <Quiet icon="pen" onPress={() => setEditing(x.key)}>
                          Change
                        </Quiet>
                        <Quiet icon="book" onPress={() => open(pageOf(x.key))}>
                          {x.key.startsWith("medicines/") ? "Open the medicine" : "Open the section"}
                        </Quiet>
                      </View>
                    </Card>
                  );
                })
              ) : (
                <Empty title="No notes yet" button="Open the subjects" onPress={() => open("/subjects")}>
                  Write one at the end of any section.
                </Empty>
              )
            ) : null}
            {kind === "more" ? <More nothing={nothing} /> : null}
          </Stack>
        )}
      </Load>
      <MyNote markKey={editing ?? ""} title={editing ? nameOf(editing).title : ""} open={editing !== null} onClose={() => setEditing(null)} />
    </Screen>
  );
}

function Lines({ list: all, loading }: { list: SavedLine[]; loading: boolean }) {
  const { c } = useLook();
  const [gone, setGone] = React.useState<string[]>([]);
  const list = all.filter((l) => !gone.includes(l.id));
  const takeOut = (l: SavedLine) => later({ policy: "saved.remove", word: "Line taken out", show: () => setGone((g) => [...g, l.id]), back: () => setGone((g) => g.filter((x) => x !== l.id)), run: async () => markLine(l, false), undo: async () => markLine(l, true) });
  if (loading) return null;
  if (!list.length)
    return (
      <Empty title="No lines yet" button="Open the subjects" onPress={() => open("/subjects")}>
        In a section or a note press the three dots, then Highlighter, then a line.
      </Empty>
    );
  // Lines of one page stand together, the page opened last first.
  const pages: { path: string; title: string; lines: SavedLine[] }[] = [];
  for (const l of list) {
    const p = pages.find((x) => x.path === l.path);
    if (p) p.lines.push(l);
    else pages.push({ path: l.path, title: l.title, lines: [l] });
  }
  return (
    <>
      {pages.map((p) => (
        <Card key={p.path} gap={14} testID={`lines-${p.path}`}>
          {p.lines.map((l) => (
            <View key={l.id} style={{ gap: 2 }}>
              <T v="read">
                <T tone="ink" v="read" style={{ backgroundColor: c.hi }}>
                  {l.text}
                </T>
              </T>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 44 }}>
                <T v="small">{ago(new Date(l.at).toISOString())}</T>
                <Link label={`Remove: ${l.text}`} onPress={() => takeOut(l)}>
                  Remove
                </Link>
              </View>
            </View>
          ))}
          <Quiet icon="book" onPress={() => open(p.path)}>
            {p.title || "Open the page"}
          </Quiet>
        </Card>
      ))}
    </>
  );
}

function More({ nothing }: { nothing: boolean }) {
  const recent = recentQuick.use();
  const items = useQuickLibrary().data?.items ?? [];
  const last = recent.flatMap((k) => items.find((i) => i.key === k) ?? []).slice(0, 5);
  return (
    <Stack gap={12}>
      <Row icon="check" title="Saved questions" sub="From exam practice" to="/prep/set?list=saved" />
      <Row icon="clinic" title="Saved cases" sub="From the casebook" to="/casebook/saved" />
      {last.length ? (
        <Group title="Notes you opened last">
          {last.map((i) => (
            <LibraryRow key={i.key} i={i} />
          ))}
        </Group>
      ) : null}
      {nothing ? <Badge icon="info">Nothing saved from reading yet</Badge> : null}
    </Stack>
  );
}
