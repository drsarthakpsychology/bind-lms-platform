import * as React from "react";
import { View } from "react-native";

import { CAME_FROM, crmAddDays, crmWord, dueLine, LOST_REASONS, STEPS, type CameFrom, type LostReason, type PersonCrmBody, type Step } from "@/api/contract-crm";
import { CrmTabs, NextBadge, oneLine, RowEnd, StepPanel } from "../crm/parts";
import type * as S from "../api/students";
import { patchOne, studentsApi, useCanWrite, useEnquiries } from "../api/students";
import { ApiFailure, messageOf } from "@/api/errors";
import { Avatar, Badge, Beside, Button, Card, changed, Chips, Confirm, confirmed, dayWords, Empty, Field, FilterButton, Group, later, Load, Notice, open, Options, Panel, Quiet, Round, Row, Rows, say, Screen, Search, Showing, SwipeRow, T, todayIn, useBack, useLook } from "../kit";
import { askedOn, ENQUIRY_SHOW, enquiryGroup, enquiryLine, firstOf, isDue, many, readyWords, shownEnquiries, type EnquiryShow } from "./logic";
import { ChoiceWrap } from "./list";
import { mail, write } from "./open";
import { act, LookOnly } from "./parts";

/** The steps moved by hand. Paid comes with the money, Lost with its reason. */
const OPEN_STEPS = STEPS.filter((x) => x.id !== "paid" && x.id !== "lost") as { id: Exclude<Step, "paid" | "lost">; label: string }[];
type List = S.EnquiryList;

/** Changes one enquiry at once. */
export function changeEnquiry(e: S.Enquiry, b: S.EnquiryChange, word: string, note?: string): void {
  let back = () => {};
  let backOne = () => {};
  const to = { ...(b.stage ? { stage: b.stage } : {}), ...(b.callBack !== undefined ? { callBack: b.callBack } : {}), ...(b.stage || b.touch ? { lastTouch: todayIn() } : {}) };
  later({
    policy: "enquiry.change",
    word,
    note,
    show: () => {
      back = patchOne<List>("enquiries", (l) => ({ ...l, items: l.items.map((x) => (x.key === e.key ? { ...x, ...to } : x)) }));
      backOne = patchOne<S.EnquiryPage>({ enquiry: e.key }, (x) => ({ ...x, ...to }));
    },
    back: () => (back(), backOne()),
    run: () => studentsApi.change(e.key, b),
    changes: "enquiry.change",
  });
}
/** The step, the day, the source, a note, a call: shown at once, and put back in words when it did not go through. */
export function movePerson(e: S.Enquiry, b: PersonCrmBody, word: string): void {
  let back = () => {};
  let backOne = () => {};
  const step = b.step ?? (b.call === "talked" && ["new", "lost"].includes(e.step) ? ("talked" as const) : undefined);
  const next = b.next !== undefined ? b.next : b.step === "lost" ? null : undefined;
  const to: Partial<S.Enquiry> = { fresh: false, ...(step ? { step, lost: b.reason ?? null } : {}), ...(next !== undefined ? { callBack: next } : {}), ...(b.from ? { from: b.from } : {}), ...(b.call ? { lastTouch: todayIn() } : {}) };
  later({
    policy: "enquiry.change",
    word,
    show: () => {
      back = patchOne<List>("enquiries", (l) => ({ ...l, items: l.items.map((x) => (x.key === e.key ? { ...x, ...to } : x)) }));
      backOne = patchOne<S.EnquiryPage>({ enquiry: e.key }, (x) => ({ ...x, ...to }));
    },
    back: () => (back(), backOne()),
    run: () => studentsApi.crm(e.key, b),
    changes: "enquiry.change",
  });
}
/** Somebody who only asked, with every note. Asked first: nothing brings them back. */
export function removePerson(e: S.Enquiry): Promise<boolean> {
  return confirmed({ policy: "enquiry.delete", ask: { title: `Delete ${e.name}?`, body: "Their number, messages and every note go too. This cannot be undone.", yes: "Delete for good" }, word: `${e.name} deleted`, run: () => studentsApi.deletePerson(e.key), changes: "enquiry.change" });
}
/** Paid, or not paid: money is asked first and shown only when the server has it. */
export function payEnquiry(e: S.Enquiry, b: { amount: number | null; note: string } | null): Promise<boolean> {
  const first = firstOf(e.name);
  const sum = b?.amount ? `₹${b.amount.toLocaleString("en-IN")}` : "";
  return confirmed({
    policy: "enquiry.paid",
    // For "paid" the panel with the sum is the question.
    asked: !!b,
    button: !!b,
    ask: { title: `${first} has not paid?`, body: "The day, the sum and the note stay in the history.", yes: "Mark not paid" },
    word: b ? `${first} paid${sum ? ` ${sum}` : ""}` : `${first}: not paid`,
    run: () => studentsApi.paid(e.key, b),
    changes: "enquiry.change",
  });
}

/** S16. Who to contact next. */
export default function EnquiriesPage() {
  const q = useEnquiries();
  const may = useCanWrite();
  const { fit } = useLook();
  const [find, setFind] = React.useState("");
  const [show, setShow] = React.useState<EnquiryShow>("contact");
  const [from, setFrom] = React.useState<CameFrom | null>(null);
  const [filter, setFilter] = React.useState(false);
  const [more, setMore] = React.useState<{ e: S.Enquiry; what: PersonWhat } | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [picked, setPicked] = React.useState<string[] | null>(null);
  const [send, setSend] = React.useState<"how" | "email" | "whatsapp" | null>(null);
  const late = React.useDeferredValue(find);
  const today = todayIn();
  const all = React.useMemo(() => q.data?.items ?? [], [q.data]);
  const list = React.useMemo(() => shownEnquiries(all, show, from, late, today), [all, show, from, late, today]);
  const due = all.filter((e) => isDue(e, today)).length;
  const picking = picked !== null;
  useBack(picking, () => setPicked(null));
  const on = Number(show !== "contact") + Number(!!from);
  const chosen = all.filter((e) => picked?.includes(e.key));
  const pick = (key: string) => setPicked((p) => (p ? (p.includes(key) ? p.filter((x) => x !== key) : [...p, key]) : [key]));
  const title = picking ? (picked.length ? `${picked.length} picked` : "Pick people") : "Enquiries";
  const news = picking || !q.data ? undefined : dueLine(due, 0) || "Nobody waits today";
  const head = q.data ? (
    <View style={{ gap: 12 }}>
      <LookOnly />
      {picking ? null : <CrmTabs on="people" />}
      {picking && chosen.length ? <Chips items={chosen.map((e) => ({ id: e.key, title: e.name }))} onRemove={pick} /> : null}
      <Search value={find} onChange={setFind} hint="Name, email or mobile" side={<FilterButton on={on} onPress={() => setFilter(true)} />} />
      {on ? <Showing onClear={() => (setShow("contact"), setFrom(null))}>{`Showing ${[show !== "contact" ? ENQUIRY_SHOW.find((s) => s[0] === show)![1].toLowerCase() : "", from ? `from ${crmWord(CAME_FROM, from)}` : ""].filter(Boolean).join(", ")}`}</Showing> : null}
      {picking ? (
        <Beside min={8}>
          <Quiet icon="check" onPress={() => setPicked(list.every((e) => picked.includes(e.key)) ? [] : list.map((e) => e.key))}>
            {list.length && list.every((e) => picked.includes(e.key)) ? "Pick nobody" : `Pick all ${list.length}`}
          </Quiet>
          <Quiet icon="cross" onPress={() => setPicked(null)}>
            Stop picking
          </Quiet>
        </Beside>
      ) : null}
    </View>
  ) : null;
  const row = (e: S.Enquiry) => {
    const body = (
      <Row
        lead={<Avatar name={e.name} />}
        {...oneLine(e.name, enquiryLine(e))}
        label={`${e.name}, ${enquiryLine(e)}`}
        more={e.fresh && !e.callBack ? <Badge tone="word">{`Asked ${askedOn(e.day, today)}`.replaceAll(" ", "\u00a0")}</Badge> : e.callBack ? <NextBadge next={e.callBack} today={today} /> : e.step === "paid" ? <Badge tone="good">{e.studentId ? "Student" : "Paid"}</Badge> : e.step === "lost" ? <Badge>{crmWord(LOST_REASONS, e.lost) || "No reason written"}</Badge> : <NextBadge next={null} />}
        picked={picking ? picked.includes(e.key) : undefined}
        onPress={picking ? () => pick(e.key) : undefined}
        to={picking ? undefined : `/admin/enquiry/${encodeURIComponent(e.key)}`}
        onHold={may && !picking ? () => pick(e.key) : undefined}
        end={picking ? undefined : <RowEnd name={e.name} phone={e.phone} other={e.email ? { icon: "mail", label: `Email ${e.name}`, onPress: () => mail(e.email) } : undefined} onCalled={may ? () => setMore({ e, what: "called" }) : undefined} onMore={may && fit !== "tight" ? () => setMore({ e, what: "dots" }) : undefined} />}
        testID={`enquiry-${e.key}`}
      />
    );
    return may && !picking ? (
      <SwipeRow more={{ run: () => setMore({ e, what: "dots" }) }} noDots>
        {body}
      </SwipeRow>
    ) : (
      body
    );
  };
  const props = { title, under: news, back: "/admin/more", onRefresh: q.refetch, side: may && !picking ? <Round icon="plus" label="Add a person" onPress={() => setAdding(true)} testID="enquiry-add" /> : undefined, testID: "enquiries" };
  return (
    <>
      {q.data ? (
        <Screen
          {...props}
          dock={picking && picked.length ? <Button icon="message" onPress={() => setSend("how")} testID="enquiry-message">{`Message ${picked.length}`}</Button> : undefined}
          list={<Rows data={list} keyOf={(e) => e.key} head={head} row={row} foot={may && !picking && list.length > 1 ? <Quiet icon="message" onPress={() => setPicked([])} testID="enquiry-pick">Write to many</Quiet> : undefined} group={show === "contact" && !from && !find ? (e) => enquiryGroup(e, today) : undefined} empty={!all.length ? <Empty title="No enquiries yet" pose="hello">People who fill the form on the website appear here.</Empty> : <Empty title={find ? `Nobody called ${find.trim()}` : on ? "No one matches" : "Nobody to call"} button={on ? "Show who to call" : undefined} onPress={() => (setShow("contact"), setFrom(null))} />} />}
        />
      ) : (
        <Screen {...props}>
          <Load q={q} n={7} what="the enquiries">
            {() => null}
          </Load>
        </Screen>
      )}
      <EnquiryFilter key={`${show}${from}${filter}`} open={filter} show={show} from={from} onClose={() => setFilter(false)} onSet={(s, h) => (setShow(s), setFrom(h))} count={(s, h) => shownEnquiries(all, s, h, "", today).length} />
      {more ? <PersonPanels e={more.e} what={more.what} onWhat={(what) => setMore(what ? { e: more.e, what } : null)} /> : null}
      {adding ? <AddPerson onClose={() => setAdding(false)} /> : null}
      <Panel open={send === "how"} onClose={() => setSend(null)} title={`Message ${many(chosen.length, "person", "people")}`}>
        <Options items={[{ icon: "mail", title: "Email", sub: "Everyone gets their own, all at once", onPress: () => setSend("email"), testID: "send-email" }, { icon: "send", title: "WhatsApp", sub: "Opens one after the other, you press send there", onPress: () => setSend("whatsapp"), testID: "send-whatsapp" }]} />
      </Panel>
      {send === "email" || send === "whatsapp" ? <SendMany way={send} people={chosen} left={q.data?.emailsLeft ?? null} onClose={() => setSend(null)} onDone={() => (setSend(null), setPicked(null))} /> : null}
    </>
  );
}

type From = CameFrom | null;
function EnquiryFilter({ open: on, show, from, onClose, onSet, count }: { open: boolean; show: EnquiryShow; from: From; onClose: () => void; onSet: (s: EnquiryShow, h: From) => void; count: (s: EnquiryShow, h: From) => number }) {
  const [s, setS] = React.useState(show);
  const [h, setH] = React.useState(from);
  return (
    <Panel open={on} onClose={onClose} title="Filter" foot={<Button onPress={() => (onSet(s, h), onClose())} testID="enquiry-filter-show">{`Show ${many(count(s, h), "person", "people")}`}</Button>}>
      <Group title="Show">
        <ChoiceWrap items={ENQUIRY_SHOW.map(([id, title]) => ({ id, title }))} on={s} onPick={(x) => setS(x as EnquiryShow)} />
      </Group>
      <Group title="Came from">
        <ChoiceWrap items={CAME_FROM.map((x) => ({ id: x.id, title: x.label }))} on={h} onPick={(x) => setH(h === x ? null : (x as CameFrom))} />
      </Group>
    </Panel>
  );
}

export type PersonWhat = "dots" | "called" | "change" | "lost" | "paid" | "from";
/** The dots, the question after a call, why somebody was lost, the money. The same from a row and on the page of the person. */
export function PersonPanels({ e, what, onWhat, extra = [], onGone }: { e: S.Enquiry; what: PersonWhat | null; onWhat: (w: PersonWhat | null) => void; /** More lines of the page behind the dots. */ extra?: React.ComponentProps<typeof Options>["items"]; onGone?: () => void }) {
  const close = () => onWhat(null);
  const first = firstOf(e.name);
  const lose = (reason: LostReason) => (close(), movePerson(e, { step: "lost", reason }, `${first}: lost, ${crmWord(LOST_REASONS, reason).toLowerCase()}`));
  return (
    <>
      <Panel open={what === "dots"} onClose={close} title={e.name}>
        <Options
          items={[
            ...(e.phone ? [{ icon: "send" as const, title: "WhatsApp", onPress: () => (close(), write(e.phone!, readyWords.hello(e.name)), void studentsApi.change(e.key, { touch: "whatsapp" }).catch(() => undefined)) }] : []),
            ...(e.email ? [{ icon: "mail" as const, title: "Email", onPress: () => (close(), mail(e.email)) }] : []),
            { icon: "calendar", title: "Step, day or note", onPress: () => onWhat("change"), testID: "person-change" },
            e.paid ? { icon: "undo", title: "Mark as not paid", onPress: () => (close(), void payEnquiry(e, null)) } : { icon: "check", title: "Mark paid", onPress: () => onWhat("paid") },
            ...(e.step !== "paid" && e.step !== "lost" ? [{ icon: "cross" as const, title: "Lost", sub: "Leaves this list", onPress: () => onWhat("lost"), testID: "person-lost" }] : []),
            ...extra,
            ...(e.studentId ? [] : [{ icon: "trash" as const, title: "Delete", tone: "problem" as const, onPress: () => (close(), void removePerson(e).then((gone) => gone && onGone?.())) }]),
          ]}
        />
      </Panel>
      <StepPanel
        open={what === "called" || what === "change"}
        called={what === "called"}
        onClose={close}
        title={what === "called" ? `How did it go with ${first}?` : e.name}
        steps={e.step === "paid" ? null : OPEN_STEPS}
        step={e.step === "paid" || e.step === "lost" ? null : e.step}
        next={e.callBack}
        onSave={(a) => (close(), movePerson(e, a, a.next ? `${first}: call again ${dayWords(a.next, true)}` : `${first}: saved`))}
      />
      <Panel open={what === "lost"} onClose={close} title={`Why was ${first} lost?`}>
        <ChoiceWrap items={LOST_REASONS.map((r) => ({ id: r.id, title: r.label }))} on={e.lost} onPick={(r) => lose(r as LostReason)} />
      </Panel>
      <Panel open={what === "from"} onClose={close} title={`${first} came from`}>
        <ChoiceWrap items={CAME_FROM.map((x) => ({ id: x.id, title: x.label }))} on={e.from} onPick={(x) => (close(), x !== e.from && movePerson(e, { from: x as CameFrom }, `${first} came from ${crmWord(CAME_FROM, x)}`))} />
      </Panel>
      {what === "paid" ? <PaidPanel e={e} onClose={close} /> : null}
    </>
  );
}

/** Somebody who did not fill a form: a name, a number, where they came from, the next day. */
function AddPerson({ onClose }: { onClose: () => void }) {
  const today = todayIn();
  const [f, setF] = React.useState({ name: "", phone: "", email: "", note: "" });
  const [from, setFrom] = React.useState<CameFrom>("whatsapp");
  const [next, setNext] = React.useState<string | null>(null);
  const [fault, setFault] = React.useState<{ words: string; openKey?: string } | null>(null);
  const set = (k: keyof typeof f) => (v: string) => (setF((x) => ({ ...x, [k]: v })), setFault(null));
  const days = [{ id: today, title: "Today" }, { id: crmAddDays(today, 1), title: "Tomorrow" }, { id: crmAddDays(today, 2), title: "In 2 days" }, { id: crmAddDays(today, 5), title: "In 5 days" }];
  const save = async () => {
    try {
      // Without a day they stand with those of today, so nobody is forgotten.
      await studentsApi.addPerson({ name: f.name.trim(), phone: f.phone.trim() || undefined, email: f.email.trim() || undefined, from, next: next ?? today, note: f.note.trim() || undefined });
      say(`${firstOf(f.name.trim())} is in the list`);
      changed("enquiry.change");
      onClose();
      return true;
    } catch (x) {
      const other = x instanceof ApiFailure ? x.details.openKey : null;
      setFault({ words: messageOf(x), openKey: typeof other === "string" ? other : undefined });
      return false;
    }
  };
  return (
    <Panel open onClose={onClose} title="Add a person" foot={<Button icon="check" off={!f.name.trim() ? "Write the name" : !f.phone.trim() && !f.email.trim() ? "Write a mobile number or an email" : false} onPress={save} testID="person-save">Save</Button>}>
      <View style={{ gap: 14 }}>
        {fault ? <Notice tone="problem">{fault.words}</Notice> : null}
        {fault?.openKey ? <Quiet icon="people" onPress={() => (onClose(), open(`/admin/enquiry/${encodeURIComponent(fault.openKey!)}`))}>Open that person</Quiet> : null}
        <Field label="Name" value={f.name} onChange={set("name")} max={160} testID="person-name" />
        <Field label="Mobile number" type="phone" value={f.phone} onChange={set("phone")} max={40} testID="person-phone" />
        <Field label="Email, if you have it" type="email" value={f.email} onChange={set("email")} max={200} />
        <Group title="Came from">
          <ChoiceWrap items={CAME_FROM.map((x) => ({ id: x.id, title: x.label }))} on={from} onPick={(x) => setFrom(x as CameFrom)} />
        </Group>
        <Group title="Next day">
          <ChoiceWrap items={days} on={next ?? today} onPick={setNext} />
        </Group>
        <Field label="A few words" value={f.note} onChange={set("note")} lines={2} max={2000} />
      </View>
    </Panel>
  );
}
export function PaidPanel({ e, onClose }: { e: S.Enquiry; onClose: () => void }) {
  const [amount, setAmount] = React.useState(e.paid?.amount ? String(e.paid.amount) : "");
  const [note, setNote] = React.useState("");
  const n = Number(amount.replace(/\D/g, "")) || null;
  return (
    <Panel open onClose={onClose} title={`${firstOf(e.name)} paid`} foot={<Button icon="check" onPress={async () => { const ok = await payEnquiry(e, { amount: n, note: note.trim() }); if (ok) onClose(); return ok; }} testID="paid-yes">Mark paid</Button>}>
      <Field label="How much, in rupees" type="number" value={amount} onChange={setAmount} hint="Can stay empty" testID="paid-amount" max={9} />
      <Field label="Note" value={note} onChange={setNote} hint="By UPI, the first half" max={160} />
    </Panel>
  );
}

const fill = (t: string, e: S.Enquiry) => t.replaceAll("(first name)", firstOf(e.name));
/** One text for many. The name fills itself; he sees what one person gets before it goes. */
function SendMany({ way, people, left, onClose, onDone }: { way: "email" | "whatsapp"; people: S.Enquiry[]; left: number | null; onClose: () => void; onDone: () => void }) {
  const [subject, setSubject] = React.useState("The next batch at VIBHA");
  const [text, setText] = React.useState("Hello (first name),\n\nthank you for asking about our course. The next batch starts soon. Do you want to talk about it this week?\n\nKavya, VIBHA School of Psychology");
  const [at, setAt] = React.useState(0);
  const [look, setLook] = React.useState(false);
  const [sure, setSure] = React.useState(false);
  const [sent, setSent] = React.useState<string[] | null>(null);
  const can = people.filter((e) => (way === "email" ? !!e.email : !!e.phone));
  const none = people.filter((e) => !can.includes(e));
  const one = can[at % Math.max(1, can.length)];
  const today = left === null ? can.length : Math.min(left, can.length);
  const mails = async () => {
    const ok = await act(
      async () => {
        const r = await studentsApi.emailMany(can.map((e) => e.key), subject.trim(), text.replaceAll("(first name)", "{first_name}"));
        say(r.tomorrow ? `${r.sent} go today, ${r.tomorrow} tomorrow` : `${many(r.sent, "email")} sent`);
      },
      { changes: ["enquiry.change", "message.send"] },
    );
    if (ok) onDone();
    return ok;
  };
  if (sent)
    return (
      <Panel open onClose={onDone} title={`${sent.length} of ${can.length} opened`} foot={<Button icon="check" onPress={onDone}>Done</Button>}>
        <T tone="soft">Each name opens WhatsApp with the words ready. Press send there, then come back.</T>
        {can.map((e) => (
          <Row
            key={e.key}
            icon={sent.includes(e.key) ? "check" : "send"}
            tone={sent.includes(e.key) ? "good" : undefined}
            title={e.name}
            sub={sent.includes(e.key) ? "Opened" : e.phone!}
            onPress={() => {
              setSent((s) => [...new Set([...(s ?? []), e.key])]);
              void studentsApi.change(e.key, { touch: "whatsapp" }).catch(() => undefined);
              write(e.phone!, fill(text, e));
            }}
          />
        ))}
      </Panel>
    );
  return (
    <>
      <Panel open onClose={onClose} title={way === "email" ? `Email ${many(can.length, "person", "people")}` : `WhatsApp ${many(can.length, "person", "people")}`} foot={<Button icon="next" needsNet off={!text.trim() ? "Write something" : !can.length ? "Nobody to write to" : false} onPress={() => (way === "email" ? setSure(true) : setSent([]))} testID="send-next">{way === "email" ? `Send ${many(can.length, "email")}` : "Open them one by one"}</Button>}>
        <View style={{ gap: 14 }}>
          {none.length ? <Notice tone="careful">{`${none.map((e) => e.name).slice(0, 4).join(", ")}${none.length > 4 ? ` and ${none.length - 4} more` : ""} ${none.length === 1 ? "has" : "have"} no ${way === "email" ? "email" : "mobile"} and ${none.length === 1 ? "is" : "are"} left out.`}</Notice> : null}
          {way === "email" ? <Field label="Subject" value={subject} onChange={setSubject} max={120} /> : null}
          <Field label="Your words" help="(first name) fills itself for each person." value={text} onChange={setText} lines={7} max={3000} />
          {one ? (
            <>
              <Quiet icon="eye" onPress={() => (look ? setAt(at + 1) : setLook(true))}>
                {look ? "See the next person" : "See what one person gets"}
              </Quiet>
              {look ? (
                <Card>
                  <T v="small">{`${one.name}, ${way === "email" ? one.email : one.phone}`}</T>
                  {way === "email" ? <T v="bold">{subject}</T> : null}
                  <T>{fill(text, one)}</T>
                </Card>
              ) : null}
            </>
          ) : null}
        </View>
      </Panel>
      <Confirm open={sure} onClose={() => setSure(false)} title={`Send ${many(can.length, "email")}?`} yes="Send" onYes={mails}>
        {`${can.slice(0, 6).map((e) => e.name).join(", ")}${can.length > 6 ? ` and ${can.length - 6} more` : ""}.${today < can.length ? ` ${today} go today, ${can.length - today} tomorrow.` : ""}`}
      </Confirm>
    </>
  );
}
