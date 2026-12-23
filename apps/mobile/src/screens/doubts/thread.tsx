import { useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { ArrowUp, Check, ThumbsUp } from "lucide-react-native";
import * as React from "react";
import { TextInput, View } from "react-native";

import type { DoubtActionResult, DoubtReply, DoubtThread } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { useOffline } from "@/api/online";
import { keys, useDoubt } from "@/api/queries";
import { api } from "@/auth";
import { Button, Flame, Jyo, Label, QuietEmpty, Screen, Skeleton, T } from "@/ds";
import { toast } from "@/ds/toast";
import { haptic } from "@/lib/haptics";
import { DetailsFound, patientOf } from "@/forms/details-found";
import type { PatientDetail } from "@/lib/patient-details";
import { Enter, FromRow, Press, RollingNumber, Stamp } from "@/motion";
import { Fetched, Pill } from "@/screens/learn/parts";
import { ReportSheet, type ReportTarget } from "./report";
import { when } from "@/screens/notifications/list";
import { layout, space, type, useTheme } from "@/theme";

/**
 * One doubt as a conversation (the chat recipe of docs/DESIGN.md): the
 * question on top, each answer a stone bubble (yours on the right in the
 * Learn wash, others on the left), the solution marked in words, and the
 * answer box pinned low with a round lime send.
 */

function Reply({ r, thread, onThread, onReport }: { r: DoubtReply; thread: DoubtThread; onThread: (t: DoubtThread) => void; onReport: (t: ReportTarget) => void }) {
  const c = useTheme();
  // The thumb lands like a stamp when you add your vote.
  const [pop, setPop] = React.useState(0);
  // One vote or solution change at a time: a quick second tap used to send the old state again.
  const [solving, setSolving] = React.useState(false);
  const sending = React.useRef(false);
  const vote = async () => {
    if (sending.current) return;
    sending.current = true;
    haptic.select();
    try {
      const res = await api.post<DoubtActionResult>(`/doubts/${encodeURIComponent(thread.id)}/replies/${encodeURIComponent(r.id)}/vote`, { on: !r.youVoted });
      onThread(res.thread);
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      sending.current = false;
    }
  };
  const solve = async () => {
    if (sending.current) return;
    sending.current = true;
    setSolving(true);
    try {
      const res = await api.post<DoubtActionResult>(`/doubts/${encodeURIComponent(thread.id)}/solved`, { replyId: r.isSolution ? null : r.id });
      haptic.success();
      onThread(res.thread);
    } catch (e) {
      toast.show(messageOf(e));
    } finally {
      sending.current = false;
      setSolving(false);
    }
  };
  return (
    <Enter kind="rise" testID={`reply-${r.id}`} style={{ alignSelf: r.mine ? "flex-end" : "flex-start", maxWidth: "92%", gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap", paddingHorizontal: space[1], justifyContent: r.mine ? "flex-end" : "flex-start" }}>
        <T v="caption">{r.mine ? "You" : r.author}</T>
        <T v="caption" tone="muted">
          {when(r.createdAt)}
        </T>
        {r.isSolution ? (
          <Pill tone="ink" icon={<Check size={12} color={c.bg} strokeWidth={3} />}>
            Solution
          </Pill>
        ) : null}
      </View>
      <View style={[{ backgroundColor: r.mine ? c.areas.learn.wash : c.card, borderRadius: layout.radius, paddingVertical: space[3], paddingHorizontal: space[4] }, r.mine ? { borderBottomRightRadius: 6 } : { borderBottomLeftRadius: 6 }]}>
        <T v="reading">{r.body}</T>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space[3], justifyContent: r.mine ? "flex-end" : "flex-start" }}>
        <Press
          feel="none"
          scale={0.92}
          accessibilityRole="button"
          accessibilityLabel={r.youVoted ? `Remove your vote. ${r.votes} votes` : `This helped. ${r.votes} votes`}
          accessibilityState={{ selected: r.youVoted }}
          onPress={() => {
            if (!r.youVoted) setPop((n) => n + 1);
            void vote();
          }}
          innerStyle={{ minHeight: 44, minWidth: 44, flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[1] }}
        >
          <View style={{ width: 18, height: 18, alignItems: "center", justifyContent: "center" }}>
            <Stamp fire={pop}>
              <ThumbsUp size={18} color={r.youVoted ? c.link : c.muted} fill={r.youVoted ? c.link : "none"} />
            </Stamp>
          </View>
          <RollingNumber value={r.votes} v="small" tone={r.youVoted ? "link" : "muted"} />
          <T v="small" tone={r.youVoted ? "link" : "muted"}>
            {r.youVoted ? "Helped" : "This helped"}
          </T>
        </Press>
        {!r.mine ? <Button kind="text" label="Report" onPress={() => onReport({ doubtId: thread.id, replyId: r.id })} testID={`reply-report-${r.id}`} /> : null}
        {thread.mine && !r.mine ? <Button kind="text" label={r.isSolution ? "Unmark solution" : "Mark as solution"} busy={solving} onPress={() => solve()} testID={`reply-solve-${r.id}`} /> : null}
      </View>
    </Enter>
  );
}

/** The answer box, pinned low: a stone field that grows to four lines and a round lime send. */
function Compose({ value, onChange, busy, onSend }: { value: string; onChange: (s: string) => void; busy: boolean; onSend: () => void }) {
  const c = useTheme();
  const offline = useOffline();
  // Offline it looks waiting but still takes a press: the phone's idea of "offline" can lag behind a
  // connection that is back, and the send itself says when there really is no internet.
  const can = !!value.trim() && !busy;
  const lit = can && !offline;
  return (
    <View style={{ gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: space[2] }}>
        <View style={{ flex: 1, minHeight: 48, maxHeight: 132, borderRadius: 10, backgroundColor: c.card, paddingHorizontal: space[4], justifyContent: "center" }}>
          <TextInput testID="reply-text" accessibilityLabel="Your answer" value={value} onChangeText={onChange} multiline maxLength={10000} placeholder="Write an answer" placeholderTextColor={c.faint} selectionColor={c.accent} cursorColor={c.link} keyboardAppearance={c.dark ? "dark" : "light"} maxFontSizeMultiplier={1.4} style={[type.body, { color: c.ink, paddingVertical: space[3] }, { outlineStyle: "none" } as object]} />
        </View>
        <Press testID="reply-send" accessibilityRole="button" accessibilityLabel={offline ? "Post answer. Waiting for the internet" : "Post answer"} accessibilityState={{ disabled: !can, busy }} disabled={!can} onPress={onSend} squish scale={0.9} innerStyle={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.lime, alignItems: "center", justifyContent: "center", opacity: lit || busy ? 1 : 0.45 }}>
          {busy ? <Flame size={22} /> : <ArrowUp size={22} color={c.onLime} strokeWidth={2.6} />}
        </Press>
      </View>
      {offline ? (
        <T v="caption" tone="muted" style={{ paddingHorizontal: space[2] }}>
          You are offline. Your answer posts when you are back online.
        </T>
      ) : null}
    </View>
  );
}

export function DoubtScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const qc = useQueryClient();
  const c = useTheme();
  const q = useDoubt(String(id));
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const [reporting, setReporting] = React.useState<ReportTarget | null>(null);
  const setThread = (t: DoubtThread) => {
    qc.setQueryData(keys.doubt(t.id), t);
    void qc.invalidateQueries({ queryKey: ["doubts"] });
  };
  const send = async (falseAlarm = false) => {
    if (!text.trim()) return;
    setPatient(null);
    setBusy(true);
    try {
      const res = await api.post<DoubtActionResult>(`/doubts/${encodeURIComponent(String(id))}/replies`, { body: text.trim(), ...(falseAlarm ? { falseAlarm: true } : {}) });
      haptic.success();
      setText("");
      setThread(res.thread);
    } catch (e) {
      haptic.warn();
      const found = patientOf(e);
      if (found) setPatient(found);
      else toast.show(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen plain testID="doubt" gap={space[5]} footer={
        q.data ? (
          <View style={{ gap: space[2] }}>
            {patient ? <DetailsFound found={patient} busy={busy} onFalseAlarm={() => void send(true)} testID="reply-patient" /> : null}
            <Compose value={text} onChange={(v) => { setPatient(null); setText(v); }} busy={busy} onSend={() => void send()} />
          </View>
        ) : undefined
      }>
      <Stack.Screen options={{ title: "Doubt" }} />
      <Fetched
        q={q}
        what="this doubt"
        skeleton={
          <View style={{ gap: space[3] }}>
            <Skeleton w="90%" h={28} />
            <Skeleton w="50%" h={14} />
            <Skeleton h={90} r={layout.radius} />
            <Skeleton w="80%" h={70} r={layout.radius} />
          </View>
        }
      >
        {(d) => (
          <>
            <View style={{ gap: space[2] }}>
              <FromRow title={d.title}>
                <T v="h1" accessibilityRole="header">
                  {d.title}
                </T>
              </FromRow>
              <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: space[2] }}>
                {d.status === "solved" ? (
                  <Pill tone="ink" icon={<Check size={12} color={c.bg} strokeWidth={3} />}>
                    Solved
                  </Pill>
                ) : null}
                <T v="small" tone="muted">
                  {[d.topic, d.mine ? "You" : d.author, when(d.createdAt)].filter(Boolean).join(" · ")}
                </T>
              </View>
              {d.body ? <T v="reading">{d.body}</T> : null}
              {!d.mine ? <Button kind="text" label="Report" onPress={() => setReporting({ doubtId: d.id })} testID="doubt-report-open" /> : null}
            </View>
            <View style={{ gap: space[4] }}>
              <Label>{d.replies.length ? `${d.replies.length} answer${d.replies.length === 1 ? "" : "s"}` : "Answers"}</Label>
              {d.replies.length ? d.replies.map((r) => <Reply key={r.id} r={r} thread={d} onThread={setThread} onReport={setReporting} />) : <QuietEmpty testID="doubt-empty" art={<Jyo pose="resting" size={56} />} title="No answers yet" body="Be the first to answer, or check back soon. The team reads every doubt." />}
            </View>
          </>
        )}
      </Fetched>
      <ReportSheet target={reporting} onClose={() => setReporting(null)} />
    </Screen>
  );
}
