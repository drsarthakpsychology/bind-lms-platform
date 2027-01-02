import * as React from "react";
import { Platform } from "react-native";

import type { ClinicOpdCase, ClinicOpdPaper } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { clockOf, dateLabel, indiaDayOf, relDay } from "@/clinic/logic";
import { checkPdf, DEFAULT_MAX_BYTES, KIND_NAME, needsUpload, newPaperJob, uploadPaper, type PaperJob, type PickedPdf } from "@/clinic/papers";
import { pickPdf } from "@/clinic/pick-pdf";
import { planCalls } from "@/clinic/plan-api";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { AskLeave, Badge, Button, Card, changed, Facts, Notice, Quiet, Row, say, Stack, T } from "@/next/kit";
import { EarlierDecisions } from "./earlier";
import type { Case } from "./logic";

type Slot = ClinicOpdCase["papers"][number];
/** What stands over the papers of a case done outside our OPD. */
export function outsideWords(slot: Slot, dueOn: string | null): { word: string; tone: "good" | "word" | "problem" | "careful"; line: string } {
  switch (slot.state) {
    case "approved":
      return { word: "Accepted", tone: "good", line: "Nothing more to do." };
    case "submitted":
    case "under_review":
      return { word: "With Kavya", tone: "word", line: "You get a notice when it is read." };
    case "changes_requested":
      return { word: "Sent back", tone: "problem", line: slot.current?.reviewNote ?? "Look at it again and send a new PDF." };
    case "rejected":
      return { word: "Not accepted", tone: "problem", line: slot.current?.reviewNote ?? "Write to Kavya if you want to know why." };
    case "overdue":
      return { word: "Paper is late", tone: "careful", line: "Send it as soon as you can." };
    default:
      return { word: "Paper missing", tone: "careful", line: dueOn ? `Send it by ${dateLabel(dueOn, true)}.` : "Send one PDF for this case." };
  }
}

/** A case done outside our OPD: where its paper stands, the reason when it came back, and sending it. */
export function OutsideCase({ c, today, maxBytes = DEFAULT_MAX_BYTES, children }: { c: Case; today: string; maxBytes?: number; children?: React.ReactNode }) {
  const r = c.record;
  if (!r) return null;
  return (
    <Stack>
      <T tone="soft">{["Done outside our OPD", r.label, dateLabel(r.date, true)].filter(Boolean).join(", ")}</T>
      {r.papers.map((p) => (
        <Paper key={`${r.id}|${p.kind}`} r={r} slot={p} today={today} maxBytes={maxBytes} many={r.papers.length > 1} />
      ))}
      <EarlierDecisions list={r.earlier} />
      {children}
    </Stack>
  );
}

const lower = (day: string): string => day.replace(/^(Today|Yesterday)$/, (w) => w.toLowerCase());
const sentLine = (p: ClinicOpdPaper | null, today: string): string | null => (p?.uploadedAt ? `Sent ${lower(relDay(indiaDayOf(p.uploadedAt), today))}, ${clockOf(p.uploadedAt)}` : null);

function Paper({ r, slot, today, maxBytes, many }: { r: ClinicOpdCase; slot: Slot; today: string; maxBytes: number; many: boolean }) {
  const [file, setFile] = React.useState<PickedPdf | null>(null);
  const [share, setShare] = React.useState<number | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  // Try again goes on from where it stopped: a file that is in stays in.
  const job = React.useRef<PaperJob>(newPaperJob());
  const here = React.useRef(true);
  React.useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);
  // Checked by Kavya: accepted as it is. A PDF may be added, nobody asks for one.
  const checked = r.completion === "verified" && !slot.current;
  const w = checked ? { word: "Accepted", tone: "good" as const, line: "Kavya checked this case. Nothing more to do." } : outsideWords(slot, r.paperDueOn);
  const back = slot.state === "changes_requested" || slot.state === "rejected";
  // Until Kavya opens it a wrong file can still be changed.
  const may = checked || needsUpload(slot.state) || slot.state === "submitted";

  const choose = async () => {
    setFault(null);
    try {
      // The web preview has no file chooser of a phone: it takes an invented PDF.
      const f = Platform.OS === "web" && process.env.EXPO_PUBLIC_API_MODE === "mock" ? { uri: "mock://case.pdf", name: "Case papers.pdf", size: 1_840_000, mimeType: "application/pdf" } : await pickPdf();
      if (!f) return;
      const bad = checkPdf(f, maxBytes);
      if (bad) return setFault(bad);
      setFile(f);
    } catch {
      setFault("Your files did not open. Try again.");
    }
  };
  const send = async () => {
    if (!file || share !== null) return false;
    setFault(null);
    setShare(0);
    try {
      await uploadPaper(r.id, slot.kind, file, (s) => here.current && setShare(s), job.current);
      job.current = newPaperJob();
      haptic.success();
      setFile(null);
      changed("papers.send");
      say("Sent. Kavya reads it.");
      return true;
    } catch (e) {
      haptic.warn();
      if (!here.current) say(`Your case paper was not sent. ${messageOf(e)}`, 7000);
      else setFault(messageOf(e));
      return false;
    } finally {
      setShare(null);
    }
  };
  const see = async () => {
    try {
      await openLink((await planCalls.myFile(slot.current!.id)).url);
    } catch (e) {
      say(messageOf(e));
    }
  };
  return (
    <Card tone={back ? "problem" : undefined} gap={12} testID={`outside-${slot.kind}`}>
      {many ? <T v="h3">{KIND_NAME[slot.kind]}</T> : null}
      <Badge tone={w.tone}>{w.word}</Badge>
      <T v={back ? "bold" : undefined}>{w.line}</T>
      {sentLine(slot.current, today) ? <T v="small">{sentLine(slot.current, today)!}</T> : null}
      {slot.current ? (
        <Quiet icon="paper" needsNet onPress={() => void see()} testID="see-paper">
          See what I sent
        </Quiet>
      ) : null}
      {may && file ? (
        <>
          <Row icon="paper" title={file.name} sub={share === null ? "Tap to change" : `${Math.round(share * 100)}% sent. Keep the app open`} onPress={share === null ? () => void choose() : undefined} testID="outside-file" />
          <Facts items={[{ icon: "eye", text: "Hide the patient’s name, phone and address on every page before you send" }]} />
        </>
      ) : null}
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      {!may ? null : file ? (
        <Button key="send" icon="send" needsNet onPress={() => send()} testID="outside-send">
          {back ? "Send again" : "Send paper"}
        </Button>
      ) : checked || slot.state === "submitted" ? (
        <Quiet icon="paper" onPress={() => void choose()} testID="outside-change">
          {checked ? "Add a PDF" : "Change the file"}
        </Quiet>
      ) : (
        <Button key="choose" icon="paper" onPress={() => void choose()} testID="outside-choose">
          Choose the PDF
        </Button>
      )}
      <AskLeave on={share !== null || !!file} home="/clinic/cases">
        {share !== null ? "It is still being sent. Stay until it says Sent." : "The PDF is not sent yet."}
      </AskLeave>
    </Card>
  );
}
