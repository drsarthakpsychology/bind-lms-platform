import * as React from "react";
import { AppState } from "react-native";

import { ApiFailure, messageOf } from "@/api/errors";
import type * as S from "../api/students";
import { STAGES, studentsApi, useCanWrite, useEnquiry } from "../api/students";
import { Beside, BlueCard, Button, Card, changed, dayWords, Field, Group, KeyValue, leaveTo, Load, open, Options, Panel, Quiet, Round, Row, say, Screen, T, todayIn, type IconName } from "../kit";
import { ago, firstOf, isDue, readyWords, STAGE_WORD } from "./logic";
import { changeEnquiry, LaterPanel, PaidPanel, payEnquiry } from "./enquiries";
import { call, mail, write } from "./open";
import { act, LookOnly, MenuPanel, Some, studentAt, useId } from "./parts";
import { at, clock } from "./time";

/** The one step that belongs to each stage. */
type Step = { word: string; icon: IconName; run: "whatsapp" | "call" | "fee" | "paid" | "make" | "again" | "student" };
const STEP: Record<S.Stage, Step> = {
  new: { word: "WhatsApp", icon: "send", run: "whatsapp" },
  contacted: { word: "Call", icon: "phone", run: "call" },
  called: { word: "Fee shared", icon: "check", run: "fee" },
  fee: { word: "Mark paid", icon: "check", run: "paid" },
  paid: { word: "Make a student", icon: "people", run: "make" },
  joined: { word: "Open student", icon: "me", run: "student" },
  noReply: { word: "Try once more", icon: "send", run: "again" },
  no: { word: "Write again", icon: "send", run: "again" },
};

function sentence(e: S.Enquiry, today: string): string {
  const first = firstOf(e.name);
  if (e.stage === "joined") return `${first} is a student${e.batch ? ` in ${e.batch}` : ""}.`;
  const back = isDue(e, today) ? (e.callBack! < today ? ` You wanted to call back on ${dayWords(e.callBack!, true)}.` : " Call back today.") : e.callBack ? ` Call back on ${dayWords(e.callBack)}.` : "";
  if (e.stage === "new") return `${ago(e.day, today).replace(/^./, (x) => x.toUpperCase())} ${first} asked ${e.asked}. Nobody has written yet.${back}`;
  if (e.stage === "paid") return `Paid${e.paid?.amount ? ` ₹${e.paid.amount.toLocaleString("en-IN")}` : ""} ${ago(e.paid?.day ?? today, today)}. Not a student yet.${back}`;
  return `${STAGE_WORD[e.stage]} ${ago(e.lastTouch ?? e.day, today)}.${back}`;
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
  const [panel, setPanel] = React.useState<"dots" | "later" | "noAnswer" | "paid" | "note" | "stage" | "how" | "email" | null>(null);
  const [note, setNote] = React.useState("");
  const close = () => setPanel(null);
  const e = q.data;
  const today = todayIn();
  const went = React.useRef<"call" | "whatsapp" | null>(null);
  // Back from the call or from WhatsApp: one question, asked once.
  React.useEffect(() => {
    let gone = false;
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "background") gone = true;
      if (s === "active" && gone && went.current) {
        gone = false;
        setPanel("how");
      }
    });
    return () => sub.remove();
  }, []);
  const reach = (how: "call" | "whatsapp") => {
    if (!e?.phone) return mail(e?.email ?? "");
    went.current = how;
    if (how === "call") call(e.phone);
    else write(e.phone, readyWords.hello(e.name));
    // Where the phone does not leave the app (a tablet, the preview) the question comes by itself.
    setTimeout(() => went.current && AppState.currentState === "active" && setPanel("how"), 1200);
  };
  const how = (b: S.EnquiryChange, word: string) => {
    if (!e) return;
    const touch = went.current ?? undefined;
    went.current = null;
    close();
    changeEnquiry(e, { ...b, touch }, word);
  };
  const make = () => open(`/admin/students/add?enquiry=${encodeURIComponent(key)}`);
  const run = (s: Step["run"]) => {
    if (!e) return;
    if (s === "whatsapp" || s === "again") return e.phone ? reach("whatsapp") : mail(e.email);
    if (s === "call") return e.phone ? reach("call") : mail(e.email);
    if (s === "fee") return changeEnquiry(e, { stage: "fee", callBack: null }, "Fee shared");
    if (s === "paid") return setPanel("paid");
    if (s === "make") return make();
    return open(e.studentId ? studentAt(e.studentId) : "/admin/students");
  };
  return (
    <>
      <Screen title={e?.name ?? "Enquiry"} back="/admin/enquiries" side={e && may ? <Round icon="more" label="More" onPress={() => setPanel("dots")} testID="enquiry-dots" /> : undefined} onRefresh={q.refetch} testID="enquiry">
        <LookOnly />
        <Load q={q} skeleton="blue" what="this enquiry">
          {(x) => {
            const step = STEP[x.stage];
            const icon = !x.phone && ["whatsapp", "call", "again"].includes(step.run) ? "mail" : step.icon;
            return (
              <>
                <BlueCard title={sentence(x, today)}>
                  {may ? (
                    <Button key={x.stage} icon={icon} onPress={() => run(step.run)} testID="enquiry-main">
                      {!x.phone && ["whatsapp", "call", "again"].includes(step.run) ? "Email" : step.word}
                    </Button>
                  ) : null}
                  <Beside min={5.4}>
                    <Quiet icon="phone" tall off={!x.phone} onPress={() => reach("call")}>
                      Call
                    </Quiet>
                    <Quiet icon="send" tall off={!x.phone} onPress={() => reach("whatsapp")}>
                      WhatsApp
                    </Quiet>
                    <Quiet icon="mail" tall off={!x.email && !may} onPress={() => (x.email ? mail(x.email) : setPanel("email"))} testID="enquiry-email">
                      {x.email ? "Email" : may ? "Add email" : "No email"}
                    </Quiet>
                  </Beside>
                </BlueCard>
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
                    <KeyValue items={[["Mobile", x.phone ?? "Not given"], ["Email", x.email || "No email. Ask for it first"], ["Came through", x.source], ["First asked", dayWords(x.day)]]} />
                  </Card>
                </Group>
                <Group title="What happened">
                  {may ? (
                    <Quiet icon="pen" onPress={() => setPanel("note")} testID="enquiry-note">
                      Write a note
                    </Quiet>
                  ) : null}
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
          <MenuPanel
            open={panel === "dots"}
            onClose={close}
            title={e.name}
            items={[
              { icon: "calendar", title: "Call back on a day", sub: e.callBack ? `Now ${dayWords(e.callBack)}` : undefined, run: () => setPanel("later") },
              e.stage !== "joined" ? { icon: "people", title: "Make a student now", sub: e.email ? undefined : "Ask for the email first", run: make } : null,
              { icon: "list", title: "Change the stage", sub: `Now: ${STAGE_WORD[e.stage]}`, run: () => setPanel("stage") },
              e.paid ? { icon: "undo", title: "Mark as not paid", run: () => payEnquiry(e, null) } : { icon: "check", title: "Mark paid", run: () => setPanel("paid") },
              e.stage !== "no" && e.stage !== "joined" ? { icon: "cross", title: "Not interested", run: () => changeEnquiry(e, { stage: "no", callBack: null }, `${firstOf(e.name)} is not interested`) } : null,
            ]}
          />
          <Panel open={panel === "how"} onClose={() => (close(), (went.current = null))} title="How did it go?" testID="how">
            <Options
              items={[
                { icon: "check", title: "Call done", sub: "We talked", onPress: () => how({ stage: ["new", "contacted", "noReply", "no"].includes(e.stage) ? "called" : e.stage, callBack: null }, "Call done"), testID: "how-done" },
                { icon: "send", title: "I wrote to them", onPress: () => how({ stage: e.stage === "new" || e.stage === "noReply" ? "contacted" : e.stage }, "Contacted") },
                { icon: "late", title: "No answer", onPress: () => how({ stage: "noReply" }, "No answer") },
                { icon: "calendar", title: "Call back on another day", onPress: () => ((went.current = null), setPanel("later")) },
                { icon: "cross", title: "Not interested", onPress: () => how({ stage: "no", callBack: null }, "Not interested") },
              ]}
            />
          </Panel>
          <Panel open={panel === "stage"} onClose={close} title="Which stage?">
            {STAGES.filter((s) => s !== "paid" && s !== "joined").map((s) => (
              <Row key={s} title={STAGE_WORD[s]} picked={s === e.stage} onPress={() => (close(), s !== e.stage && changeEnquiry(e, { stage: s }, STAGE_WORD[s]))} />
            ))}
          </Panel>
          {panel === "email" ? <EmailPanel e={e} onClose={close} /> : null}
          {panel === "later" ? <LaterPanel e={e} onClose={close} /> : null}
          {panel === "paid" ? <PaidPanel e={e} onClose={close} /> : null}
          <Panel
            open={panel === "note"}
            onClose={close}
            title="A note"
            foot={
              <Button
                icon="check"
                off={note.trim() ? false : "Write something"}
                onPress={async () => {
                  const ok = await act(() => studentsApi.change(key, { note: note.trim() }), { done: "Saved", changes: "enquiry.change" });
                  if (ok) {
                    setNote("");
                    close();
                  }
                  return ok;
                }}
              >
                Save
              </Button>
            }
          >
            <Field label={`About ${firstOf(e.name)}`} help="Only you see it." value={note} onChange={setNote} lines={4} max={1000} />
          </Panel>
        </>
      ) : null}
    </>
  );
}
