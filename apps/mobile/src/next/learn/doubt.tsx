import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { DoubtActionResult, DoubtReply, DoubtReportResult, DoubtThread } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { keys, useDoubt } from "@/api/queries";
import { api } from "@/auth";
import { patientOf } from "@/forms/patient-of";
import { haptic } from "@/lib/haptics";
import type { PatientDetail } from "@/lib/patient-details";
import { pathFromLink } from "@/nav/targets";
import { nextHref } from "@/next/nav/links";
import { changed } from "@/next/connections";
import { Avatar, Badge, Button, Card, Empty, Field, forgetField, Group, Link, Load, open, Options, Panel, Quiet, Row, say, Screen, T } from "@/next/kit";
import { PatientFound } from "./ask-here";
import { ago, answers, enc } from "./words";

/** One doubt: the question, its answers, and a place to answer. The answer that solved it stands first. */
export function Doubt() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useDoubt(String(id));
  const qc = useQueryClient();
  const keep = `reply:${id}`;
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const [report, setReport] = React.useState<{ replyId?: string } | null>(null);
  const sending = React.useRef(false);
  const take = (t: DoubtThread) => {
    qc.setQueryData(keys.doubt(t.id), t);
    changed("doubt.ask");
  };
  const act = async (path: string, body: unknown): Promise<boolean> => {
    if (sending.current) return false;
    sending.current = true;
    try {
      take((await api.post<DoubtActionResult>(`/doubts/${enc(String(id))}${path}`, body)).thread);
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    } finally {
      sending.current = false;
    }
  };
  const answer = async (falseAlarm = false) => {
    setError(null);
    setPatient(null);
    if (!text.trim()) {
      setError("Write your answer first.");
      return false;
    }
    try {
      take((await api.post<DoubtActionResult>(`/doubts/${enc(String(id))}/replies`, { body: text.trim(), ...(falseAlarm ? { falseAlarm: true } : {}) })).thread);
      forgetField(keep);
      setText("");
      return true;
    } catch (e) {
      haptic.warn();
      const p = patientOf(e);
      if (p) setPatient(p);
      else setError(messageOf(e));
      return false;
    }
  };
  const send = async (about: "content" | "person") => {
    const r = report;
    setReport(null);
    try {
      await api.post<DoubtReportResult>("/doubts/reports", { doubtId: String(id), replyId: r?.replyId ?? null, about });
      say("Sent to Kavya. Nobody is told who reported it.");
    } catch (e) {
      say(messageOf(e));
    }
  };
  const d = q.data;
  const sorted = d ? [...d.replies].sort((a, b) => Number(b.isSolution) - Number(a.isSolution)) : [];
  return (
    <Screen title={d ? (d.mine ? "Your doubt" : "Doubt") : "Doubt"} back="/doubts" testID="doubt" onRefresh={q.refetch}>
      <Load q={q} skeleton="text" what="this doubt">
        {(x) => (
          <View style={{ gap: 14 }}>
            <View style={{ gap: 8 }}>
              <T v="h2" selectable>
                {x.title}
              </T>
              {x.body ? <T v="read">{x.body}</T> : null}
              <T v="small">{[x.mine ? "You asked" : x.author, ago(x.createdAt).replace(/^(Today|Yesterday)$/, (w) => w.toLowerCase()), x.topic].filter(Boolean).join(", ")}</T>
              {x.status === "solved" ? <Badge tone="good">{x.closed ? "Closed" : "Solved"}</Badge> : null}
              {x.closed ? <T tone="soft">{`${x.closed.reason ? `${x.closed.reason} ` : ""}Kavya read your message and closed it. Write here again at any time.`}</T> : null}
            </View>
            {x.place?.path ? <Row icon={x.place.at === "lecture" ? "play" : "book"} title="Asked from here" sub={[x.place.page, x.place.part].filter(Boolean).join(", ")} onPress={() => open(placeHref(x.place!.path))} /> : null}
            <Group title={answers(x.replies.length)} gap={10}>
              {x.replies.length || x.closed ? null : (
                <Empty title="No answer yet" pose="think">
                  {x.mine ? "Kavya replies between 11 and 5, sometimes later. You get a notice." : "Do you know it? Helping others counts for your weekly points."}
                </Empty>
              )}
              {sorted.map((r) => (
                <Reply key={r.id} r={r} mine={x.mine} onVote={() => { haptic.select(); void act(`/replies/${enc(r.id)}/vote`, { on: !r.youVoted }); }} onSolved={() => act("/solved", { replyId: r.isSolution ? null : r.id })} onReport={() => setReport({ replyId: r.id })} />
              ))}
            </Group>
            <Card gap={12}>
              <Field label={x.mine ? "Add something" : "Your answer"} value={text} onChange={(v) => { setError(null); setPatient(null); setText(v); }} lines={3} keep={keep} error={error} max={10_000} testID="reply-text" />
              {patient ? <PatientFound found={patient} onSend={() => answer(true)} /> : null}
              <Button icon="send" onPress={() => answer()} needsNet off={!text.trim() ? "Write something first" : false} done="Sent" testID="reply-send">
                Send
              </Button>
            </Card>
            {x.mine ? null : (
              <Quiet icon="warn" onPress={() => setReport({})}>
                Something is wrong with this doubt
              </Quiet>
            )}
          </View>
        )}
      </Load>
      <Panel open={!!report} onClose={() => setReport(null)} title="Tell Kavya" testID="doubt-report">
        <T tone="soft">Nobody is told who reported it.</T>
        <Options
          items={[
            { icon: "message", title: report?.replyId ? "This answer is not okay" : "This doubt is not okay", sub: "It is wrong, unkind or shows a patient", onPress: () => void send("content") },
            { icon: "me", title: "It is about the person", sub: "Who wrote it does this more often", onPress: () => void send("person") },
          ]}
        />
      </Panel>
    </Screen>
  );
}

/** The website's address of a place, as a page of the app. */
export function placeHref(path: string): string {
  // The practice round of the map has no page of its own to read: its map has.
  if (path.startsWith("/study/map")) return "/map";
  return nextHref(pathFromLink(path));
}

function Reply({ r, mine, onVote, onSolved, onReport }: { r: DoubtReply; mine: boolean; onVote: () => void; onSolved: () => unknown; onReport: () => void }) {
  return (
    <Card tone={r.isSolution ? "good" : undefined} gap={10} testID={`reply-${r.id}`}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <Avatar name={r.mine ? "You" : r.author} size={36} />
        <View style={{ flex: 1 }}>
          <T v="bold">{r.mine ? "You" : r.author}</T>
          <T v="small">{ago(r.createdAt)}</T>
        </View>
      </View>
      {r.isSolution ? <Badge tone="good">This solved it</Badge> : null}
      <T v="read" selectable>
        {r.body}
      </T>
      {r.mine && !mine ? r.votes ? <T v="small">{`Helped ${r.votes}`}</T> : null : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {r.mine ? null : (
          <Quiet icon={r.youVoted ? "check" : "heart"} onPress={onVote} label={`${r.youVoted ? "It helped me. Take it back" : "This helped me"}. ${r.votes} so far`}>
            {`${r.youVoted ? "Helped you" : "This helped"}${r.votes ? ` ${r.votes}` : ""}`}
          </Quiet>
        )}
        {mine && !r.mine ? (
          <Quiet icon="star" onPress={() => void onSolved()}>
            {r.isSolution ? "Not solved after all" : "This solved it"}
          </Quiet>
        ) : null}
        {r.mine ? null : (
<View style={{ justifyContent: "center", paddingHorizontal: 6 }}>
            <Link onPress={onReport} label="Report this answer">
              Report
            </Link>
          </View>
        )}
      </View>
    </Card>
  );
}
