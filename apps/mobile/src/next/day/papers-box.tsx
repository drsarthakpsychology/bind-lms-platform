import { router, useIsFocused } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useOffline } from "@/api/online";
import type { ClinicVisitCase } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { DEFAULT_MAX_BYTES } from "@/clinic/papers";
import { takeBackNoCase } from "@/clinic/visit-upload";
import { FALSE_ALARM, patientDetailsMessage } from "@/lib/patient-details";
import { Beside, Blocks, Block, Button, changed, Facts, Notice, OnGround, open, Quiet, Round, Row, say, T, useGround, Waiting, Won } from "@/next/kit";
import { NO_CASE_WORDS } from "@/clinic/opd-day";
import { casesNow, dueWord, noCaseHref, reflectionHref, type OpdThing } from "./logic";
import { choosePdf, dropPack, freshen, holdPack, loadPapers, MAX_CASES, openPack, paperStore, seenArrived, sendPack, takeOut, type Pack } from "./send";
import type { Day } from "./use-day";

const mb = (n: number | null): string => (n ? `${Math.max(0.1, n / 1_048_576).toFixed(1)} MB` : "");

/** Choosing and sending the papers of one OPD day: the same on the OPD day and on its own page. */
export function usePapers(d: Day, t: OpdThing | null) {
  const pack: Pack | null = t ? (d.packs[t.id] ?? null) : null;
  const [fault, setFault] = React.useState<string | null>(null);
  const [picking, setPicking] = React.useState(false);
  const max = d.visits?.maxBytes ?? DEFAULT_MAX_BYTES;
  const loaded = paperStore.use((s) => s.loaded);
  // Several PDFs came back together: all of them stand here, and only the wrong one is changed. Sending one alone
  // would take the other cases of that day away.
  const back = t?.step === "back" && !pack && loaded && (t.sent?.files?.length ?? 0) > 1 ? t.sent : null;
  React.useEffect(() => {
    if (back) openPack(back, true);
  }, [back]);
  const sent = t?.sent;
  React.useEffect(() => {
    if (pack && sent) freshen(sent);
  }, [pack, sent]);
  const choose = async (at?: number) => {
    if (!t || picking) return;
    setFault(null);
    setPicking(true);
    await loadPapers();
    openPack({ assignmentId: t.id, date: t.date, files: t.sent?.files, state: t.sent?.state ?? "to_send" } as ClinicVisitCase);
    setFault(await choosePdf(t.id, max, at));
    setPicking(false);
  };
  return { pack, fault, choose, max };
}
export type Papers = ReturnType<typeof usePapers>;

export function PapersBox({ t, p }: { t: OpdThing; p: Papers }) {
  const { pack, fault, choose } = p;
  const ground = useGround();
  const files = pack?.files ?? [];
  const offline = useOffline();
  const going = pack?.state === "sending" || pack?.state === "wait";
  const row = (i: number) => {
    const f = files[i];
    const title = `Case ${t.from + i + 1}`;
    return (
      <Row
        key={f?.key ?? "next"}
        lead={
          <Block tone={f ? "full" : "next"} size={44}>
            {t.from + i + 1}
          </Block>
        }
        title={f ? f.name : title}
        sub={f ? ["size" in f ? mb(f.size) : "Kavya has it", going ? "" : "Tap to change"].filter(Boolean).join(". ") : "No PDF yet"}
        label={f ? `${title}, ${f.name}. Change it` : `${title}. No PDF yet`}
        // Without a file the one button below chooses it.
        onPress={going || !f ? undefined : () => void choose(i)}
        end={f && !going ? <Round icon="cross" label={`Take out ${title}`} onPress={() => takeOut(t.id, i)} testID={`paper-out-${i}`} /> : undefined}
        testID={`paper-${i}`}
      />
    );
  };
  const found = pack?.found;
  return (
    <View style={{ gap: 10 }}>
      <OnGround value="page">
        <View style={{ gap: 8 }}>
          {files.length ? files.map((_, i) => row(i)) : row(0)}
          {fault || pack?.error ? <Notice tone="problem">{fault ?? pack!.error!}</Notice> : null}
          {found ? <Notice tone="problem">{`${found.caseNo ? `Case ${t.from + found.caseNo}: ` : ""}${patientDetailsMessage(found.what) ?? "A patient's detail is in it."}`}</Notice> : null}
        </View>
      </OnGround>
      {found ? (
        <>
          <Quiet icon="send" onPress={() => sendPack(t.id, true)} testID="paper-false-alarm">
            {FALSE_ALARM.button}
          </Quiet>
          <T v="small" tone={ground === "blue" ? "white" : undefined}>
            Kavya sees that you chose this.
          </T>
        </>
      ) : null}
      {files.length && !going && files.length < MAX_CASES ? (
        <Quiet icon="plus" onPress={() => void choose()} testID="paper-more">
          One more case
        </Quiet>
      ) : null}
      {going ? (
        pack.state === "wait" ? (
          <>
            {!offline ? <Facts items={[{ icon: "refresh", text: "It did not go. Trying again" }]} /> : ground === "blue" ? <Facts items={[{ icon: "offline", text: "Not sent yet. It goes by itself when you are online" }]} /> : <Waiting />}
            <Quiet icon="undo" onPress={() => holdPack(t.id)} testID="paper-hold">
              Change the files
            </Quiet>
          </>
        ) : (
          <Facts items={[{ icon: "send", text: `${Math.round(pack.share * 100)}% sent. You can leave this page` }]} />
        )
      ) : (
        <Facts items={[{ icon: "eye", text: "Hide the patient’s name, phone and address on every page before you send" }]} />
      )}
    </View>
  );
}

/** The one button, and under it the quiet second way for a day without a patient. */
export function PapersButton({ t, p }: { t: OpdThing; p: Papers }) {
  const empty = t.sent?.canNoCase && !p.pack?.files.length && p.pack?.state !== "sending" && p.pack?.state !== "wait";
  if (!empty) return <SendButton t={t} p={p} />;
  return (
    <View style={{ gap: 8 }}>
      <SendButton t={t} p={p} />
      <Quiet onPress={() => open(noCaseHref(t.id))} testID="no-case">
        {NO_CASE_WORDS.link}
      </Quiet>
    </View>
  );
}

function SendButton({ t, p }: { t: OpdThing; p: Papers }) {
  const { pack, choose } = p;
  const offline = useOffline();
  const n = pack?.files.length ?? 0;
  if (pack?.state === "sending") return <Button busy testID="paper-send">Sending</Button>;
  if (pack?.state === "wait")
    return offline ? (
      <Button off="Waits for internet" testID="paper-send">Waits</Button>
    ) : (
      <Button icon="refresh" onPress={() => sendPack(t.id, pack.falseAlarm)} testID="paper-send">
        Try now
      </Button>
    );
  if (!n)
    return (
      <Button icon="paper" onPress={() => void choose()} testID="paper-choose">
        Choose the PDF
      </Button>
    );
  return (
    <Button icon="send" onPress={() => sendPack(t.id)} testID="paper-send">
      {offline ? "Send when online" : n > 1 ? `Send ${n} cases` : "Send papers"}
    </Button>
  );
}

/** "I didn't get a case" waits for Kavya: a case PDF may still take its place, or it is taken back. */
export function NoCaseActs({ t, p }: { t: OpdThing; p: Papers }) {
  const [busy, setBusy] = React.useState(false);
  if (!t.sent?.noCase || t.sent.state !== "waiting") return null;
  const send = async () => {
    await p.choose();
    // Nothing was chosen: the day stands as it was.
    const now = paperStore.get().packs[t.id];
    if (now && !now.files.length) dropPack(t.id);
  };
  const back = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await takeBackNoCase(t.id);
      changed("papers.send");
      say("Taken back");
    } catch (e) {
      say(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Beside min={8}>
      <Quiet icon="undo" onPress={() => void back()} needsNet testID="no-case-back">
        {NO_CASE_WORDS.back}
      </Quiet>
      <Quiet icon="paper" onPress={() => void send()} testID="no-case-pdf">
        Send a PDF
      </Quiet>
    </Beside>
  );
}

/** For papers that Kavya has not accepted yet: another file in the place of the first. */
export function ChangeFile({ t }: { t: OpdThing }) {
  if (t.sent?.state !== "waiting" || !t.sent.canSend || t.sent.noCase) return null;
  return (
    <Quiet icon="paper" onPress={() => openPack(t.sent!, true)} testID="paper-change">
      Change the file
    </Quiet>
  );
}

/** Full screen when papers have arrived, on whatever page of the day the student is. */
export function Arrived({ d, leave }: { d: Day; /** This page is done with the papers of that day: leave it, and true. */ leave?: (assignmentId: string) => (() => void) | null }) {
  const front = useIsFocused();
  const arrived = paperStore.use((s) => s.arrived);
  const [last, setLast] = React.useState(arrived);
  if (arrived && arrived !== last) setLast(arrived);
  const on = !!arrived && front;
  const cases = d.opd && d.visits ? casesNow(d.opd, d.visits.visits, d.now.today) : null;
  const write = d.reflections?.ready ? d.reflections.cases.find((r) => r.assignmentId === last?.id && r.state !== "written") : undefined;
  const n = last?.cases ?? 1;
  return (
    <Won
      open={on}
      title="Sent, waiting for Kavya"
      button={write ? "Write the reflection" : "Done"}
      onClose={() => {
        const go = last ? leave?.(last.id) : null;
        seenArrived();
        if (write) (go ? router.replace : open)(reflectionHref(write.caseId));
        else go?.();
      }}
    >
      <View style={{ gap: 22 }}>
        {cases ? <Blocks tall of={cases.total} done={cases.done} sent={cases.sent} /> : null}
        <Facts items={[{ icon: "eye", text: n > 1 ? "Kavya reads them, then they count" : "Kavya reads it, then it counts" }, write?.dueAt ? { icon: "pen", text: `Reflection due ${dueWord(write.dueAt, d.now.today)}` } : null]} />
        {write ? (
          <Quiet onPress={seenArrived} testID="won-later">
            Write it later
          </Quiet>
        ) : null}
      </View>
    </Won>
  );
}
