import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { useMyAttendance } from "@/clinic/api";
import type { ClinicSession } from "@/clinic/contract";
import { sessionTitle } from "@/clinic/logic";
import { useOnlineJoined, useSessionQuestion } from "@/next/api/day";
import { AskLeave, Badge, BlueCard, Button, Card, Empty, Field, goBack, Load, Notice, open, openTab, Quiet, Row, Screen, Skeleton, Stack, T } from "@/next/kit";
import { hasJoined, useActs } from "./acts";
import { cantComeHref, clock, dayLine, isLive, relWord, sessionFace, sessionPhase, sessionThing, onWord, type Phase, type SessionThing, span } from "./logic";
import { MissedButton } from "./missed";
import { answerQuestion } from "./taps";
import { useDay } from "./use-day";

/** One session: what, where and when; come in, leave, and the one question after it. */
export function SessionPage() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const d = useDay();
  const past = useMyAttendance();
  const acts = useActs(d, () => openTab("/home"));
  const s = d.sessions.get(id) ?? fromRow(past.data?.rows.find((r) => r.sessionId === id));
  const t = s ? sessionThing(s, sessionPhase(s, d.now), d.leave?.requests ?? []) : null;
  const q = useSessionQuestion(id, !!t && (t.phase === "left" || t.phase === "held"));
  const opened = useOnlineJoined(id, !!t && t.online && t.phase === "open").data?.joinedAt;
  const ask = q.data?.ready && q.data.question ? q.data : null;
  const [answer, setAnswer] = React.useState<string | null>(null);
  const [gap, setGap] = React.useState(false);
  if (!t || !s)
    return (
      <Screen title="Session" back="/clinic/schedule" testID="session">
        {d.missing || past.isPending ? (
          <Load q={(d.missing ?? past) as never} what="this session" skeleton={<Stack><Skeleton kind="blue" n={1} /><Skeleton kind="rows" n={2} /></Stack>}>
            {() => null}
          </Load>
        ) : (
          <Empty title="This session is not here" button="See my month" onPress={() => open("/clinic/schedule")}>
            It may have moved to another day.
          </Empty>
        )}
      </Screen>
    );
  const f = sessionFace(t, d.now);
  const been = hasJoined(s.id) || !!opened;
  const over = t.phase === "missed" || t.phase === "leave" || t.phase === "left";
  const typed = answer ?? ask?.answer ?? "";
  const saved = !!ask?.answer && answer === null;
  const coming = t.phase === "before" || t.phase === "wait";
  const send = () => {
    if (!typed.trim()) return setGap(true);
    answerQuestion(id, typed.trim());
    setAnswer(null);
  };
  return (
    <Screen
      title={titleOf(t, d.now.today)}
      back="/home"
      onRefresh={d.refetch}
      dock={
        ask?.canAnswer && !saved ? (
          <Button icon="send" onPress={send} testID="question-send">
            Send my answer
          </Button>
        ) : t.phase === "open" && t.online ? (
          been ? (
            <Button icon="qr" onPress={() => open(`/clinic/scan?typed=1`)} testID="session-main">
              Type the code
            </Button>
          ) : (
            <Button icon="play" onPress={() => acts.run(t, { run: "join" })} testID="session-main">
              Join
            </Button>
          )
        ) : t.phase === "open" || t.phase === "in" ? (
          <Button icon={f.button.icon} onPress={() => acts.run(t, f.button.do)} testID="session-main">
            {f.button.word}
          </Button>
        ) : t.phase === "missed" ? (
          <MissedButton recording={s.recording} />
        ) : undefined
      }
      testID="session"
    >
      <BlueCard icon={f.icon} kind={f.kind} lead={coming ? `${relWord(t.date, d.now.today)}, ${span(t.start, t.end)}` : f.lead} big={f.big} tone={f.tone ?? (over && !isLive(t, d.now) ? "wait" : undefined)} facts={f.facts.map((x) => acts.fact(t, x))} />
      {s.note && t.phase !== "cancelled" ? <Notice icon="message">{s.note}</Notice> : null}
      {coming && t.date === d.now.today ? <T tone="soft">{t.online ? "The button Join comes here when Kavya starts." : "The button Scan code comes here when Kavya starts."}</T> : null}
      {t.phase === "open" && t.online ? <Row icon="qr" title={been ? "Open the call again" : "Kavya reads out a code in the call"} sub={been ? "Then type the code he reads out" : "Type it here, so you are counted as there"} onPress={() => (been ? acts.run(t, { run: "join" }) : open("/clinic/scan?typed=1"))} grow={false} testID="session-code" /> : null}
      {t.phase === "in" && t.online && s.link ? <Row icon="play" title="Open the call again" onPress={() => acts.run(t, { run: "join" })} grow={false} /> : null}
      {coming && !t.asked ? <Row icon="leave" title="I can’t come" sub={t.online ? "Ask Kavya for leave" : "Ask for leave, or to join online"} to={cantComeHref(t.date)} testID="session-cant" /> : null}
      {ask ? (
        <Card gap={10} testID="question">
          <T v="h2">One question</T>
          <T>{ask.question}</T>
          {saved ? (
            <>
              <T v="read">{ask.answer}</T>
              <Badge tone="good">Sent</Badge>
              {ask.canAnswer ? (
                <Quiet icon="pen" onPress={() => setAnswer(ask.answer)}>
                  Change my answer
                </Quiet>
              ) : null}
            </>
          ) : ask.canAnswer ? (
            <>
              <Field label="Your answer" bare hint="A few words" value={typed} onChange={(x) => { setAnswer(x); setGap(false); }} lines={2} max={600} error={gap ? "Write a few words first" : null} testID="question-answer" />
              <T v="small">Not a test. It shows Kavya what to explain again.</T>
              {ask.skipped ? null : (
                <Quiet onPress={() => { answerQuestion(id, null); goBack("/home"); }} testID="question-skip">
                  Skip it
                </Quiet>
              )}
            </>
          ) : null}
        </Card>
      ) : null}
      {t.phase === "missed" ? <Row icon="people" title="Were you there?" sub="Tell Kavya, he can correct it" to={`/help/message?about=session&what=${encodeURIComponent(`${sessionTitle(s)}, ${dayLine(t.date)}${t.start === "00:00" ? "" : ` at ${clock(t.start)}`}`)}`} testID="session-was-there" /> : null}
      {over ? <Row icon="list" title="My attendance" sub="What you came to, and what you can still miss" to="/clinic/attendance" /> : null}
      {acts.panels}
      <AskLeave on={answer !== null && !!answer.trim() && answer !== (ask?.answer ?? "")} home="/home">
        Your answer is not sent yet.
      </AskLeave>
    </Screen>
  );
}
function titleOf(t: SessionThing, today: string): string {
  const said: Partial<Record<Phase, string>> = { in: "You are in the session", open: "Your session is open", cancelled: "The session is cancelled", leave: "You have leave", missed: "You were not there", left: "The session is over", held: "You are counted as online" };
  return said[t.phase] ?? (t.date === today ? `Session today at ${clock(t.start)}` : `Session ${onWord(t.date, today)} at ${clock(t.start)}`);
}
/** A session of long ago is only known from the attendance list. */
function fromRow(r: { sessionId: string; date: string; title: string; kind: ClinicSession["kind"]; state: NonNullable<ClinicSession["mine"]>["state"]; inAt: string | null; outAt: string | null; late: boolean; start?: string; end?: string; recording?: string } | undefined): ClinicSession | null {
  if (!r) return null;
  return { id: r.sessionId, date: r.date, start: r.start ?? "00:00", end: r.end ?? "00:00", kind: r.kind, title: r.title || sessionTitle({ title: "", kind: r.kind }), place: null, link: null, ...(r.recording ? { recording: r.recording } : {}), compulsory: true, status: "scheduled", note: null, cohortIds: [], batch: null, mine: { state: r.state, inAt: r.inAt, outAt: r.outAt, late: r.late, leaveAt: null } };
}
