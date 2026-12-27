import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { queryClient, useMe } from "@/api/queries";
import { todayIST } from "@/clinic/logic";
import { courseEndCalls, courseEndKeys, openCourseFile, requestFormId, useMyRequests } from "@/course-end/api";
import { requestBody } from "@/course-end/request-form";
import { askedLine, KIND_TITLE, stateWords } from "@/course-end/words";
import { Badge, Button, Card, changed, DateField, dayWords, Empty, Facts, Field, forgetField, Group, KeyValue, later, Load, Quiet, Row, say, Screen, Stack, StepLine, T } from "@/next/kit";
import { useStepBack } from "./use-back";
import { dayMonth, REPLIES, whenWas } from "./words";

const open = (r: W.CourseRequest) => r.status === "waiting" || r.status === "preparing";
/** Where a request stands, as the three steps it goes through. */
const STEPS: Record<W.CourseRequestKind, string[]> = { letter: ["Asked", "Being written", "Ready"], certificate: ["Asked", "Being printed", "Ready"], data: ["Asked", "Being made", "Ready"] };
const stepOf = (r: W.CourseRequest) => (r.status === "waiting" ? 0 : r.status === "preparing" ? 1 : 2);

function withdraw(r: W.CourseRequest): void {
  const set = (fn: (d: W.MyCourseRequests) => W.MyCourseRequests) => queryClient.setQueryData<W.MyCourseRequests>(courseEndKeys.mine, (d) => (d ? fn(d) : d));
  later({
    word: "Taken back",
    show: () => set((d) => ({ ...d, items: d.items.filter((x) => x.id !== r.id) })),
    back: () => set((d) => ({ ...d, items: [r, ...d.items.filter((x) => x.id !== r.id)] })),
    run: () => courseEndCalls.cancel(r.id),
    changes: "letter.ask",
  });
}

function One({ r }: { r: W.CourseRequest }) {
  const s = stateWords(r);
  const no = r.status === "declined";
  const over = r.status === "ready" && (r.step === "collected" || (r.kind === "data" && !r.canDownload));
  return (
    <Card testID={`request-${r.id}`} gap={12}>
      <View style={{ gap: 2 }}>
        <T v="h3">{KIND_TITLE[r.kind]}</T>
        <T v="small">{[askedLine(r), r.createdAt ? `asked ${whenWas(r.createdAt)}` : null].filter(Boolean).join(", ")}</T>
      </View>
      {no || over ? <Badge tone={no ? "problem" : "plain"}>{no ? "Not this time" : s.word}</Badge> : <StepLine words={STEPS[r.kind]} on={stepOf(r)} />}
      {no && r.note ? <T>{r.note}</T> : s.line && !no ? <T>{s.line}</T> : null}
      {r.canDownload ? (
        <Button icon="download" done="Ready" needsNet onPress={() => openCourseFile(() => courseEndCalls.dataFile(r.id))} testID={`request-${r.id}-download`}>
          Open my data
        </Button>
      ) : null}
      {r.canDownload && r.readyUntil ? <T v="small">{`You can open it until ${dayMonth(r.readyUntil)}`}</T> : null}
      {r.status === "waiting" ? (
        <Quiet icon="undo" onPress={() => withdraw(r)} testID={`request-${r.id}-cancel`}>
          Take it back
        </Quiet>
      ) : null}
    </Card>
  );
}

/** Letters, the certificate, my data: what I asked for with its three steps, and what I can ask for. */
export function RequestsPage() {
  const { ask } = useLocalSearchParams<{ ask?: string }>();
  const q = useMyRequests();
  const me = useMe().data;
  const kind = ask === "letter" || ask === "certificate" || ask === "data" ? ask : null;
  const home = me?.access?.lecturesOnly ? "/lo/me" : "/me";
  // A form that is open stays open while its answer comes back; one that can not be sent now never opens.
  const [form, setForm] = React.useState<W.CourseRequestKind | null>(null);
  const asked = (k: W.CourseRequestKind) => (q.data?.items ?? []).some((r) => r.kind === k && open(r));
  const may = !!kind && !!q.data?.ready && (kind === "letter" || (!asked(kind) && (kind === "data" || q.data.certificate)));
  if (form !== kind && (may || !kind)) setForm(kind);
  if (kind && q.data?.ready && (may || form === kind)) return <Ask key={kind} kind={kind} d={q.data} />;
  const items = q.data?.items ?? [];
  const now = items.filter(open);
  const old = items.filter((r) => !open(r));
  const busy = (k: W.CourseRequestKind) => now.some((r) => r.kind === k);
  return (
    <Screen title={now.length === 1 ? `Your ${now[0]!.kind === "data" ? "data" : now[0]!.kind} is on its way` : now.length ? `${now.length} on their way` : "Letters"} back={home} onRefresh={() => q.refetch()} testID="requests">
      <Load q={q} what="your letters" isEmpty={(d) => !d.ready} empty={<Empty title="This opens soon">Write to Kavya if you need a letter now.</Empty>}>
        {(d) => (
          <>
            {now.map((r) => (
              <One key={r.id} r={r} />
            ))}
            <Group title="Ask for">
              <Row icon="paper" title="A letter" sub="For a college, a job or a course" to="/requests?ask=letter" testID="ask-letter" />
              {d.certificate && !busy("certificate") ? <Row icon="certificate" title="My certificate on paper" sub={d.given ? "By post, or collect it" : "Kavya looks at your cases and sessions first"} to="/requests?ask=certificate" testID="ask-certificate" /> : null}
              {!busy("data") ? <Row icon="lock" title="A copy of my data" sub="Everything VIBHA keeps about you, in one file" to="/requests?ask=data" testID="ask-data" /> : null}
            </Group>
            {old.length ? (
              <Group title="Before">
                {old.map((r) => (
                  <One key={r.id} r={r} />
                ))}
              </Group>
            ) : null}
          </>
        )}
      </Load>
    </Screen>
  );
}

type Form = { purpose: string; to: string; by: string; about: string; how: "post" | "collect" | null; address: string; phone: string };

/** One short job of two or three steps. What was typed stays on the phone until it is sent (never the address). */
function Ask({ kind, d }: { kind: W.CourseRequestKind; d: W.MyCourseRequests }) {
  const [step, setStep] = React.useState(0);
  const [f, setF] = React.useState<Form>({ purpose: "", to: "", by: "", about: "", how: null, address: "", phone: d.phone ?? "" });
  const [fault, setFault] = React.useState<Partial<Record<keyof Form | "all", string>>>({});
  const [id] = React.useState(requestFormId);
  const put = (p: Partial<Form>) => {
    setF((x) => ({ ...x, ...p }));
    setFault({});
  };
  const steps = kind === "letter" ? ["What for", "About you", "Send"] : kind === "certificate" ? ["How", "Send"] : [];
  const last = kind === "data" || step === steps.length - 1;
  useStepBack(step > 0, () => setStep(step - 1));

  const check = (): boolean => {
    const e: typeof fault = {};
    if (kind === "letter" && step === 0) {
      if (f.purpose.trim().length < 3) e.purpose = "Say in a few words what it is for.";
      if (f.to.trim().length < 3) e.to = "Who reads it? “The admissions office” is enough.";
    }
    if (kind === "letter" && step === 1 && f.about.trim().length < 20) e.about = "Two or three sentences help him to write a good letter.";
    if (kind === "certificate" && step === 0) {
      if (!f.how) e.all = "Choose how you want it.";
      if (f.how === "post" && f.address.trim().length < 12) e.address = "Write the full address with the PIN code.";
      if (f.how === "post" && f.phone.replace(/\D/g, "").length < 10) e.phone = "The post needs a number to call.";
    }
    setFault(e);
    return !Object.keys(e).length;
  };
  const send = async () => {
    try {
      await courseEndCalls.ask(requestBody(kind, kind === "letter" ? { purpose: f.purpose, addressed_to: f.to, needed_by: f.by, about: f.about } : { delivery: f.how ?? "collect", address: f.address, phone: f.phone }, id));
    } catch (e) {
      setFault({ all: `Not sent. ${messageOf(e)}` });
      return false;
    }
    ["letter.purpose", "letter.to", "letter.about"].forEach(forgetField);
    changed("letter.ask");
    setTimeout(() => {
      router.setParams({ ask: "" });
      say(`Sent. ${REPLIES}`);
    }, 700);
    return true;
  };
  const title = kind === "letter" ? "Ask for a letter" : kind === "certificate" ? "Ask for my certificate" : "A copy of my data";
  return (
    <Screen
      title={title}
      back="/requests"
      testID={`ask-${kind}-form`}
      dock={
        last ? (
          <Button key="send" icon="send" done="Sent" needsNet onPress={send} testID="ask-send">
            {kind === "data" ? "Ask for my data" : "Send"}
          </Button>
        ) : (
          <Button key="next" onPress={() => (check() ? setStep(step + 1) : undefined)} testID="ask-next">
            Next
          </Button>
        )
      }
    >
      {steps.length ? <StepLine words={steps} on={step} onPress={setStep} /> : null}
      {kind === "data" ? (
        <Card gap={14}>
          <T>You get one file with everything VIBHA keeps about you. It opens here for 7 days after Kavya says yes.</T>
          <Facts items={[{ icon: "me", text: "Your details and your photo" }, { icon: "clinic", text: "Cases, sessions and leave" }, { icon: "book", text: "Your learning and your messages" }]} />
        </Card>
      ) : null}
      {kind === "letter" && step === 0 ? (
        <Stack gap={16}>
          <Field label="What is it for?" hint="Master’s in clinical psychology" value={f.purpose} onChange={(purpose) => put({ purpose })} error={fault.purpose} max={200} keep="letter.purpose" doneWord="next" testID="letter-purpose" />
          <Field label="Who will read it?" hint="The admissions office, name of the college" value={f.to} onChange={(to) => put({ to })} error={fault.to} max={200} keep="letter.to" testID="letter-to" />
          <DateField label="When do you need it?" value={f.by || null} onChange={(by) => put({ by })} possible={(day) => day >= todayIST()} />
        </Stack>
      ) : null}
      {kind === "letter" && step === 1 ? <Field label="A few lines about you" help="What you did here, and what you want to do next." value={f.about} onChange={(about) => put({ about })} error={fault.about} lines={7} max={1500} keep="letter.about" testID="letter-about" /> : null}
      {kind === "letter" && step === 2 ? (
        <Card>
          <KeyValue items={([["For", f.purpose.trim()], ["To", f.to.trim()], ["By", f.by ? dayWords(f.by) : "No hurry"], ["About you", f.about.trim()]] as [string, string][])} />
        </Card>
      ) : null}
      {kind === "certificate" && step === 0 ? (
        <Stack gap={16}>
          <Standing s={d.standing} />
          <Group title="How do you want it?">
            <Row icon="pin" title="I collect it" sub="At VIBHA, when it is ready" picked={f.how === "collect"} onPress={() => put({ how: "collect" })} testID="cert-collect" />
            <Row icon="mail" title="Send it by post" sub="To your address" picked={f.how === "post"} onPress={() => put({ how: "post" })} testID="cert-post" />
          </Group>
          {f.how === "post" ? (
            <Stack gap={16}>
              <Field label="Full address with PIN code" help="Only Kavya sees it." value={f.address} onChange={(address) => put({ address })} error={fault.address} lines={3} max={500} testID="cert-address" />
              <Field label="Number for the delivery" type="phone" value={f.phone} onChange={(phone) => put({ phone })} error={fault.phone} testID="cert-phone" />
            </Stack>
          ) : null}
        </Stack>
      ) : null}
      {kind === "certificate" && step === 1 ? (
        <Card>
          <KeyValue items={f.how === "post" ? [["How", "By post"], ["To", f.address.trim()], ["Number", f.phone.trim()]] : [["How", "You collect it"]]} />
        </Card>
      ) : null}
      {fault.all ? (
        <Card tone="problem">
          <T>{fault.all}</T>
        </Card>
      ) : null}
      {last && kind !== "data" ? <T v="small">{REPLIES}</T> : null}
    </Screen>
  );
}

/** What is done so far. It never stops anybody from asking. */
function Standing({ s }: { s?: W.CertStanding | null }) {
  if (!s?.cases && !s?.attendance) return null;
  const c = s.cases;
  const a = s.attendance;
  const okC = !c || c.done >= c.needed;
  const okA = !a || a.percent >= a.needed;
  return (
    <Card gap={10}>
      <Facts items={[c ? { icon: okC ? "check" : "clock", tone: okC ? "good" : "careful", text: `${c.done} of ${c.needed} cases` } : null, a ? { icon: okA ? "check" : "clock", tone: okA ? "good" : "careful", text: `You came to ${a.percent}% of the sessions, ${a.needed}% are needed` } : null]} />
      {okC && okA ? null : <T tone="soft">You can ask now all the same. Kavya decides.</T>}
    </Card>
  );
}
