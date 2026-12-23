import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Image, Pressable, View } from "react-native";

import { messageOf } from "@/api/errors";
import { pushOnce } from "@/api/prefetch";
import { api } from "@/auth";
import { Button, Chips, Field, Row, RowList, RowsSkeleton, T } from "@/ds";
import { OwnText, PointList, Score } from "@/practise/prep/answers";
import { checkPoints } from "@/practise/prep/key-words";
import { PhotoZoom } from "@/practise/prep/photo-zoom";
import { scoreOf } from "@/practise/prep/written";
import { layout, space, useTheme } from "@/theme";
import { useAdminAction } from "../api";
import { day } from "../format";
import { useAdminRole } from "../role";
import { EmptyState, Screen } from "../ui";

type Card = { id: string; student: string; question: string; status: "sent" | "marked"; sentAt: string; score: string | null };
type Review = { id: string; student: string; question: string; points: string[]; marks: number[]; body: string; photoUrls: string[]; ownTicks: number[]; status: "sent" | "marked"; ticks: number[] | null; comment: string | null; sentAt?: string };

const KEY = ["admin", "written"] as const;
const useList = (show: "sent" | "marked") => useQuery({ queryKey: [...KEY, show], queryFn: () => api.get<{ items: Card[] }>("/admin/written", { query: { show } }) });

/** Long and short answers students sent for marking; one opens with its point list. */
export function AdminWrittenScreen() {
  const id = String(useLocalSearchParams<{ id?: string }>().id ?? "");
  return id ? <MarkScreen key={id} id={id} /> : <ListScreen />;
}

function ListScreen() {
  const [show, setShow] = React.useState<"sent" | "marked">("sent");
  const q = useList(show);
  const items = q.data?.items ?? [];
  return (
    <Screen title="Written answers" testID="admin-written" gap={space[5]} onRefresh={() => void q.refetch()} refreshing={q.isRefetching}>
      <Chips label="Which answers" options={[{ id: "sent", name: "To mark" }, { id: "marked", name: "Marked" }]} value={show} onChange={setShow} />
      {q.isError && !q.data ? (
        <EmptyState mood="empty" title="That didn't load" body={messageOf(q.error)} />
      ) : !q.data ? (
        <RowsSkeleton rows={4} />
      ) : items.length ? (
        <RowList>
          {items.map((r) => (
            <Row key={r.id} testID={`written-${r.id}`} title={r.student} meta={r.question} trailing={r.score ?? day(r.sentAt)} onPress={() => pushOnce(`/admin/written?id=${encodeURIComponent(r.id)}`)} />
          ))}
        </RowList>
      ) : (
        <EmptyState mood="clear" title={show === "sent" ? "Nothing to mark" : "No marked answers yet"} />
      )}
    </Screen>
  );
}

function MarkScreen({ id }: { id: string }) {
  const q = useQuery({ queryKey: [...KEY, "one", id], queryFn: () => api.get<Review>(`/admin/written/${encodeURIComponent(id)}`) });
  if (!q.data) return <Screen title="Mark an answer">{q.isError ? <EmptyState mood="empty" title="That didn't load" body={messageOf(q.error)} /> : <RowsSkeleton rows={5} />}</Screen>;
  return <MarkForm r={q.data} />;
}

function MarkForm({ r }: { r: Review }) {
  const c = useTheme();
  const qc = useQueryClient();
  const { canWrite } = useAdminRole();
  const { busy, run } = useAdminAction();
  const [ticks, setTicks] = React.useState(() => new Set(r.ticks ?? r.ownTicks));
  const waiting = useList("sent");
  const [big, setBig] = React.useState<string | null>(null);
  const [comment, setComment] = React.useState(r.comment ?? "");
  const checks = React.useMemo(() => (r.body.trim() ? checkPoints(r.points, r.body) : null), [r.points, r.body]);
  async function save() {
    const ok = await run("grade", () => api.post<{ marked: true }>(`/admin/written/${encodeURIComponent(r.id)}`, { ticks: [...ticks], comment, sentAt: r.sentAt }), { done: "Marks sent" });
    if (!ok) return;
    void qc.invalidateQueries({ queryKey: KEY });
    // Straight on to the next one waiting; back to the list when there is none.
    const next = waiting.data?.items.find((x) => x.id !== r.id);
    if (next && r.status === "sent") router.replace(`/admin/written?id=${encodeURIComponent(next.id)}`);
    else router.back();
  }
  return (
    <Screen title={r.student} testID="admin-mark" gap={space[5]} footer={canWrite ? <Button testID="give-marks" label={`Give ${scoreOf(r.marks, ticks)} of ${r.marks.reduce((a, b) => a + b, 0)}`} busy={!!busy} onPress={() => void save()} needsServer /> : undefined}>
      <T v="h3">{r.question}</T>
      {r.photoUrls.map((u, i) => (
        <Pressable key={u} testID={`page-${i + 1}`} accessibilityRole="imagebutton" accessibilityLabel={`Page ${i + 1}. Open it large`} onPress={() => setBig(u)}>
          <Image source={{ uri: u }} resizeMode="contain" style={{ width: "100%", aspectRatio: 0.75, borderRadius: layout.radius, backgroundColor: c.tint }} />
        </Pressable>
      ))}
      <PhotoZoom uri={big} label="The student's page" onClose={() => setBig(null)} />
      {r.body.trim() ? (
        <View style={{ backgroundColor: c.card, borderRadius: layout.radius, padding: space[4] }}>
          <OwnText text={r.body.trim()} checks={checks} />
        </View>
      ) : null}
      <View style={{ backgroundColor: c.card, borderRadius: layout.radius, padding: space[4] }}>
        <Score got={scoreOf(r.marks, ticks)} of={r.marks.reduce((a, b) => a + b, 0)} label={r.ticks ? "Marked" : "Starts from the student's ticks"} />
      </View>
      <PointList
        teacher
        points={r.points}
        marks={r.marks}
        checks={checks}
        ticks={ticks}
        onTick={
          canWrite
            ? (i) =>
                setTicks((t) => {
                  const n = new Set(t);
                  if (!n.delete(i)) n.add(i);
                  return n;
                })
            : undefined
        }
      />
      <Field label="Comment for the student" area value={comment} maxLength={2000} editable={canWrite} onChangeText={setComment} testID="mark-comment" />
    </Screen>
  );
}
