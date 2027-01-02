import * as React from "react";

import { ApiFailure, messageOf } from "@/api/errors";
import { CAME_FROM, crmWord, LOST_REASONS, STEPS } from "@/api/contract-crm";
import { nextLine, useAfterCall } from "../crm/parts";
import type * as S from "../api/students";
import { studentsApi, useCanWrite, useEnquiry } from "../api/students";
import { Beside, BlueCard, Button, Card, changed, dayWords, Field, goBack, Group, KeyValue, leaveTo, Load, open, Panel, Quiet, Round, Row, say, Screen, T, todayIn } from "../kit";
import { ago, firstOf, readyWords } from "./logic";
import { PersonPanels, type PersonWhat } from "./enquiries";
import { mail, write } from "./open";
import { LookOnly, Some, studentAt, useId } from "./parts";
import { at, clock } from "./time";

/** Three buttons in a row: Call moved down beside the other two. */
const three = (e: S.Enquiry): boolean => Boolean(e.phone && (e.studentId || e.paid));
function sentence(e: S.Enquiry, today: string): string {
  const first = firstOf(e.name);
  if (e.studentId) return `${first} is a student${e.batch ? ` in ${e.batch}` : ""}.`;
  const back = e.callBack ? ` ${nextLine(e.callBack, today)}` : "";
  if (e.fresh) return `${ago(e.day, today).replace(/^./, (x) => x.toUpperCase())} ${first} asked ${e.asked}. Nobody has answered yet.${back}`;
  if (e.paid) return `Paid${e.paid.amount ? ` ₹${e.paid.amount.toLocaleString("en-IN")}` : ""} ${ago(e.paid.day, today)}. Not a student yet.${back}`;
  if (e.step === "lost") return `Lost${e.lost ? `: ${crmWord(LOST_REASONS, e.lost).toLowerCase()}` : ""}.${back}`;
  return `${crmWord(STEPS, e.step)}.${back || " No day yet."}`;
}

/** Somebody who gave only a phone number: with the email they are a person like any other. */
function EmailPanel({ e, onClose }: { e: S.Enquiry; onClose: () => void }) {
  const [value, setValue] = React.useState("");
  const [fault, setFault] = React.useState<{ words: string; openKey?: string } | null>(null);
  const save = async () => {
    setFault(null);
    try {
      const { key } = await studentsApi.addEmail(e.key, value.trim());
      onClose();
      say("Email saved");
      changed("enquiry.change");
      if (key !== e.key) leaveTo(`/admin/enquiry/${encodeURIComponent(key)}`);
      return true;
    } catch (x) {
      const other = x instanceof ApiFailure ? x.details.openKey : null;
      setFault({ words: messageOf(x), openKey: typeof other === "string" ? other : undefined });
      return false;
    }
  };
  return (
    <Panel open onClose={onClose} title={`Email of ${firstOf(e.name)}`} foot={<Button icon="check" off={value.trim() ? false : "Write the email"} onPress={save} testID="email-save">Save</Button>}>
      <Field label="Email" type="email" value={value} onChange={(t) => (setValue(t), setFault(null))} error={fault?.words} max={200} testID="email-field" />
      {fault?.openKey ? (
        <Quiet icon="people" onPress={() => (onClose(), open(`/admin/enquiry/${encodeURIComponent(fault.openKey!)}`))} testID="email-open">
          Open that person
        </Quiet>
      ) : null}
    </Panel>
  );
}

/** S17. Move one person a step forward. */
export default function EnquiryPage() {
  const key = useId();
  const q = useEnquiry(key);
  const may = useCanWrite();
  const [what, setWhat] = React.useState<PersonWhat | "email" | null>(null);
  const e = q.data;
  const today = todayIn();
  const ring = useAfterCall(may ? () => setWhat("called") : undefined);
  const wrote = (x: S.Enquiry) => {
    write(x.phone!, readyWords.hello(x.name));
    if (may) void studentsApi.change(x.key, { touch: "whatsapp" }).then(() => changed("enquiry.change"), () => undefined);
  };
  const make = () => open(`/admin/students/add?enquiry=${encodeURIComponent(key)}`);
  return (
    <>
      <Screen title={e?.name ?? "Enquiry"} back="/admin/enquiries" side={e && may ? <Round icon="more" label="More" onPress={() => setWhat("dots")} testID="enquiry-dots" /> : undefined} onRefresh={q.refetch} testID="enquiry">
        <LookOnly />
        <Load q={q} skeleton="blue" what="this enquiry">
          {(x) => {
            return (
              <>
                <BlueCard title={sentence(x, today)}>
                  {x.studentId ? (
                    <Button icon="me" onPress={() => open(studentAt(x.studentId!))} testID="enquiry-main">Open student</Button>
                  ) : x.paid && may ? (
                    <Button icon="people" onPress={make} testID="enquiry-main">Make a student</Button>
                  ) : x.phone ? (
                    <Button icon="phone" onPress={() => ring(x.phone!)} testID="enquiry-main">Call</Button>
                  ) : x.email ? (
                    <Button icon="mail" onPress={() => mail(x.email)} testID="enquiry-main">Email</Button>
                  ) : null}
                  <Beside min={three(x) ? 5.4 : 7}>
                    {three(x) ? <Quiet icon="phone" tall onPress={() => ring(x.phone!)}>Call</Quiet> : null}
                    <Quiet icon="send" tall={three(x)} off={!x.phone} onPress={() => wrote(x)}>
                      WhatsApp
                    </Quiet>
                    <Quiet icon="mail" tall={three(x)} off={!x.email && !may} onPress={() => (x.email ? mail(x.email) : setWhat("email"))} testID="enquiry-email">
                      {x.email ? "Email" : may ? "Add email" : "No email"}
                    </Quiet>
                  </Beside>
                </BlueCard>
                {may ? <Row icon="calendar" title="Step, day or note" sub="Write down what comes next" onPress={() => setWhat("change")} testID="enquiry-next" /> : null}
                {x.message || x.answers.length ? (
                  <Group title="What they wrote">
                    {x.message ? (
                      <Card>
                        <T v="read">{x.message}</T>
                      </Card>
                    ) : null}
                    {x.answers.map((a) => (
                      <Card key={a.form}>
                        <T v="label">{a.form}</T>
                        <KeyValue items={a.items} />
                      </Card>
                    ))}
                  </Group>
                ) : null}
                <Group title="Reach them">
                  <Card>
                    <KeyValue items={[["Mobile", x.phone ?? "Not given"], ["Email", x.email || "No email. Ask for it first"], ["Came from", crmWord(CAME_FROM, x.from)], ["First asked", dayWords(x.firstDay ?? x.day)]]} />
                  </Card>
                </Group>
                <Group title="What happened">
                  <Some items={x.history} n={5} word={(n) => `Show all ${n}`}>
                    {(h, i) => <Row key={i} icon="clock" tone="soft" title={h.title} sub={`${at(h.at) === today ? "Today" : dayWords(at(h.at), true)}, ${clock(h.at)}`} more={h.words ?? undefined} />}
                  </Some>
                </Group>
              </>
            );
          }}
        </Load>
      </Screen>
      {e ? (
        <>
          <PersonPanels
            e={e}
            what={what === "email" ? null : what}
            onWhat={setWhat}
            onGone={() => goBack("/admin/enquiries")}
            extra={[
              ...(e.crmReady ? [{ icon: "link" as const, title: "Came from", sub: crmWord(CAME_FROM, e.from), onPress: () => setWhat("from") }] : []),
              ...(e.studentId ? [] : [{ icon: "people" as const, title: "Make a student now", sub: e.email ? undefined : "Ask for the email first", onPress: make }]),
            ]}
          />
          {what === "email" ? <EmailPanel e={e} onClose={() => setWhat(null)} /> : null}
        </>
      ) : null}
    </>
  );
}
