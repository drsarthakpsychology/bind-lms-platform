import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { MyReflections, ReflectionAnswers, ReflectionCase, ReflectionKey } from "@/api/contract-day";
import { useMe, queryClient } from "@/api/queries";
import { queueWrite } from "@/api/queued";
import { messageOf } from "@/api/errors";
import { netStore } from "@/api/online";
import { useOpd } from "@/clinic/api";
import { todayIST } from "@/clinic/logic";
import { useMyVisits } from "@/clinic/visit-upload";
import { useDraft } from "@/lib/drafts";
import { haptic } from "@/lib/haptics";
import { FALSE_ALARM, findPatientDetailsBy, patientDetailsMessage, type PatientDetail } from "@/lib/patient-details";
import { patientOf } from "@/lib/patient-of";
import { dayKeys, readReflection, tapId, useReflections } from "@/next/api/day";
import { changed } from "@/next/connections";
import { Badge, Button, Card, Empty, Facts, Field, goBack, Group, Load, Notice, open, openTab, Quiet, Row, say, Screen, Stack, T } from "@/next/kit";
import { caseStarts, clockAt, dayLine, dueWord, reflectionHref } from "./logic";
import { dayNow, tapTime, useNow } from "./now";

const KEYS: ReflectionKey[] = ["surprised", "differently", "hard"];
const BLANK: ReflectionAnswers = { surprised: "", differently: "", hard: "" };

/** The number of a case in the whole course. */
export function useCaseNumber(): (c: Pick<ReflectionCase, "assignmentId" | "caseNo">) => number | null {
  const v = useMyVisits().data?.visits;
  const opd = useOpd().data;
  const starts = React.useMemo(() => caseStarts(opd, v ?? [], todayIST(dayNow())), [opd, v]);
  return (c) => {
    const from = c.assignmentId ? starts.get(c.assignmentId) : undefined;
    return from === undefined ? null : from + (c.caseNo ?? 1);
  };
}

export function WriteReflection() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useReflections();
  const no = useCaseNumber();
  const c = q.data?.cases.find((x) => x.caseId === id);
  const n = c ? no(c) : null;
  const line = n ? `Case ${n}, ` : "";
  if (q.data?.ready && c) return <Page key={id} line={line} c={c} all={q.data} />;
  return (
    <Screen title="Reflection" back="/home" testID="reflection">
      <Load q={q} what="this case" skeleton="card">
        {() => (
          <Empty title="This case is not here" button="See my cases" onPress={() => open("/clinic/cases")}>
            A reflection opens as soon as the papers of the case are sent.
          </Empty>
        )}
      </Load>
    </Screen>
  );
}

function Page({ line, c, all }: { line: string; c: ReflectionCase; all: MyReflections }) {
  const now = useNow();
  const name = useMe().data?.name;
  const [edit, setEdit] = React.useState(!c.written);
  const [text, setText] = React.useState<ReflectionAnswers>(c.written?.answers ?? BLANK);
  const [gap, setGap] = React.useState<ReflectionKey | null>(null);
  const [found, setFound] = React.useState<PatientDetail[] | null>(null);
  // Kept on the phone while it is typed, and wiped when the account signs out.
  const draft = useDraft(edit ? `reflection:${c.caseId}` : null, text, (d) => setText((t) => ({ surprised: d.surprised || t.surprised, differently: d.differently || t.differently, hard: d.hard || t.hard })));
  const others = all.cases.filter((x) => x.caseId !== c.caseId && !x.written && x.state !== "old");
  const late = c.state === "late";

  const send = (falseAlarm = false) => {
    const missing = KEYS.find((k) => !text[k].trim());
    setGap(missing ?? null);
    if (missing) return void haptic.warn();
    const seen = falseAlarm ? [] : findPatientDetailsBy(name, ...KEYS.map((k) => text[k]));
    setFound(seen.length ? seen : null);
    if (seen.length) return void haptic.warn();
    const at = tapTime();
    const answers: ReflectionAnswers = { surprised: text.surprised.trim(), differently: text.differently.trim(), hard: text.hard.trim() };
    const offline = netStore.get().offline;
    const put = (x: ReflectionCase) => queryClient.setQueryData<MyReflections>(dayKeys.reflections, (old) => (old ? { ...old, cases: old.cases.map((y) => (y.caseId === x.caseId ? x : y)) } : old));
    put({ ...c, state: "written", written: { answers, at: c.written?.at ?? at, changedAt: c.written ? at : null, late: c.written?.late ?? late } });
    void queueWrite({ method: "PUT", path: "/clinic/reflections", scope: "reflections", body: { caseId: c.caseId, answers, clientId: tapId(), writtenAt: at, ...(falseAlarm ? { falseAlarm: true } : {}) } }).then(
      (r) => {
        const saved = readReflection((r as { case?: unknown } | null)?.case);
        if (saved.caseId) put(saved);
        // Only now: a no from the server must find the words still here.
        draft.clear();
        changed("reflection.write");
      },
      (e: unknown) => {
        // The words are still in the draft: the case is open again and says why.
        put(c);
        haptic.warn();
        say(patientOf(e) ? (patientDetailsMessage(patientOf(e)!) ?? messageOf(e)) : messageOf(e), 7000);
      },
    );
    haptic.success();
    say(offline ? "Kept. It goes when you are online" : others.length ? "Sent. The next one" : "Sent. This case is complete");
    // In the place of this one: after the last, Back leads to where the student came from.
    if (others[0] && !c.written) router.replace(reflectionHref(others[0].caseId));
    else if (c.written) setEdit(false);
    else goBack("/home");
  };

  if (!edit)
    return (
      <Screen title="Reflection" back="/home" under={`${line}${dayLine(c.date)}`} dock={<Button onPress={() => openTab("/home")}>Back to Today</Button>} testID="reflection">
        <Facts items={[{ icon: "check", text: c.written ? `Written ${dayLine(dayOf(c.written.at))} at ${clockAt(c.written.at)}` : "Written" }]} />
        {c.written?.late ? <Badge tone="careful">Written late</Badge> : null}
        {all.questions.map((x) => (
          <Card key={x.key} gap={4}>
            <T v="small">{x.text}</T>
            <T v="read">{c.written?.answers[x.key] ?? ""}</T>
          </Card>
        ))}
        {c.canEdit ? (
          <Quiet icon="pen" onPress={() => setEdit(true)} testID="reflection-edit">
            Change my words
          </Quiet>
        ) : null}
      </Screen>
    );
  return (
    <Screen
      title="Reflection"
      back="/home"
      under={`${line}${dayLine(c.date)}`}
      dock={
        <Button icon="send" onPress={() => send()} testID="reflection-send">
          {c.written ? "Save my words" : "Send reflection"}
        </Button>
      }
      testID="reflection"
    >
      {late ? (
        <Notice tone="careful">It was due. You can still write it, and it is marked late.</Notice>
      ) : c.dueAt && !c.written ? (
        <Facts items={[{ icon: "clock", text: `Due ${dueWord(c.dueAt, now.today)}. One sentence for each is enough` }]} />
      ) : null}
      {all.questions.map((x) => (
        <Field key={x.key} label={x.text} value={text[x.key]} onChange={(v) => { setText((t) => ({ ...t, [x.key]: v })); if (gap === x.key) setGap(null); setFound(null); }} lines={3} max={all.maxLength} error={gap === x.key ? "Write one sentence here" : null} testID={`answer-${x.key}`} />
      ))}
      {found ? (
        <Stack gap={8}>
          <Notice tone="problem">{patientDetailsMessage(found) ?? "Take out what names the patient."}</Notice>
          <Quiet icon="send" onPress={() => send(true)} testID="reflection-false-alarm">
            {FALSE_ALARM.button}
          </Quiet>
          <T v="small">Kavya sees that you chose this.</T>
        </Stack>
      ) : null}
      {others.length && !c.written ? (
        <Group title="Also to write">
          {others.slice(0, 3).map((x) => (
            <Row key={x.caseId} icon="pen" title={dayLine(x.date)} sub={x.state === "late" ? "Late" : x.dueAt ? `Due ${dueWord(x.dueAt, now.today)}` : undefined} to={reflectionHref(x.caseId)} />
          ))}
          {others.length > 3 ? <Row icon="list" title={`${others.length - 3} more to write`} to="/clinic/cases" testID="more-to-write" /> : null}
        </Group>
      ) : null}
    </Screen>
  );
}
const dayOf = (iso: string): string => new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 10);
