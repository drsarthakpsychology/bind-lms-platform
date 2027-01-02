import * as React from "react";
import { View } from "react-native";

import type * as S from "../api/students";
import { patchOne, studentsApi, useCanWrite, useEnquiries } from "../api/students";
import { addDays, Avatar, Badge, Beside, Button, Card, Chips, Confirm, confirmed, DateField, dayWords, Empty, Field, FilterButton, Group, later, Load, Notice, Options, Panel, Quiet, Round, Row, Rows, say, Screen, Search, Showing, SwipeRow, T, todayIn, useBack, useLook } from "../kit";
import { ENQUIRY_SHOW, enquiryGroup, enquiryLine, firstOf, isDue, many, shownEnquiries, type EnquiryShow } from "./logic";
import { ChoiceWrap } from "./list";
import { write } from "./open";
import { act, LookOnly } from "./parts";

const HOW: { id: string; title: string }[] = [{ id: "form", title: "A form" }, { id: "website", title: "The website" }, { id: "other", title: "Another way" }];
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
  const [how, setHow] = React.useState<S.Enquiry["how"] | null>(null);
  const [filter, setFilter] = React.useState(false);
  const [more, setMore] = React.useState<S.Enquiry | null>(null);
  const [picked, setPicked] = React.useState<string[] | null>(null);
  const [send, setSend] = React.useState<"how" | "email" | "whatsapp" | null>(null);
  const late = React.useDeferredValue(find);
  const today = todayIn();
  const all = React.useMemo(() => q.data?.items ?? [], [q.data]);
  const list = React.useMemo(() => shownEnquiries(all, show, how, late, today), [all, show, how, late, today]);
  const due = all.filter((e) => isDue(e, today)).length;
  const fresh = all.filter((e) => e.stage === "new").length;
  const picking = picked !== null;
  useBack(picking, () => setPicked(null));
  const on = Number(show !== "contact") + Number(!!how);
  const chosen = all.filter((e) => picked?.includes(e.key));
  const pick = (key: string) => setPicked((p) => (p ? (p.includes(key) ? p.filter((x) => x !== key) : [...p, key]) : [key]));
  const title = picking ? (picked.length ? `${picked.length} picked` : "Pick people") : "Enquiries";
  const news = picking || !q.data ? undefined : due + fresh ? `${many(due + fresh, "person", "people")} to contact${due ? " today" : ""}` : "Nobody waits for you";
  const head = q.data ? (
    <View style={{ gap: 12 }}>
      <LookOnly />
      {picking && chosen.length ? <Chips items={chosen.map((e) => ({ id: e.key, title: e.name }))} onRemove={pick} /> : null}
      <Search value={find} onChange={setFind} hint="Name, email or mobile" side={<FilterButton on={on} onPress={() => setFilter(true)} />} />
      {on ? <Showing onClear={() => (setShow("contact"), setHow(null))}>{`Showing ${[show !== "contact" ? ENQUIRY_SHOW.find((s) => s[0] === show)![1].toLowerCase() : "", how ? `came through ${HOW.find((h) => h.id === how)!.title.toLowerCase()}` : ""].filter(Boolean).join(", ")}`}</Showing> : null}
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
        title={e.name}
        sub={enquiryLine(e, today)}
        more={isDue(e, today) ? <Badge tone="careful" icon="phone">{e.callBack! < today ? `Call back, since ${dayWords(e.callBack!, true)}` : "Call back today"}</Badge> : e.callBack && !["joined", "no"].includes(e.stage) ? <Badge icon="calendar">{`Call back ${dayWords(e.callBack, true)}`}</Badge> : e.stage === "new" ? <Badge tone="word" icon="star">New</Badge> : e.paid && e.stage !== "joined" ? <Badge tone="good">Paid</Badge> : undefined}
        picked={picking ? picked.includes(e.key) : undefined}
        onPress={picking ? () => pick(e.key) : undefined}
        to={picking ? undefined : `/admin/enquiry/${encodeURIComponent(e.key)}`}
        onHold={may && !picking ? () => pick(e.key) : undefined}
        end={may && !picking && fit !== "tight" ? <Round icon="more" label={`More for ${e.name}`} onPress={() => setMore(e)} /> : undefined}
        testID={`enquiry-${e.key}`}
      />
    );
    return may && !picking ? (
      <SwipeRow more={{ run: () => setMore(e) }} noDots>
        {body}
      </SwipeRow>
    ) : (
      body
    );
  };
  const props = { title, under: news, back: "/admin/more", onRefresh: q.refetch, side: may && !picking && list.length > 1 ? <Round icon="check" label="Pick many" onPress={() => setPicked([])} testID="enquiry-pick" /> : undefined, testID: "enquiries" };
  return (
    <>
      {q.data ? (
        <Screen
          {...props}
          dock={picking && picked.length ? <Button icon="message" onPress={() => setSend("how")} testID="enquiry-message">{`Message ${picked.length}`}</Button> : undefined}
          list={<Rows data={list} keyOf={(e) => e.key} head={head} row={row} group={show === "contact" && !how && !find ? (e) => enquiryGroup(e, today) : undefined} empty={!all.length ? <Empty title="No enquiries yet" pose="hello">People who fill the form on the website appear here.</Empty> : <Empty title={find ? `Nobody called ${find.trim()}` : "No one matches"} button={on ? "Show who to contact" : undefined} onPress={() => (setShow("contact"), setHow(null))} />} />}
        />
      ) : (
        <Screen {...props}>
          <Load q={q} n={7} what="the enquiries">
            {() => null}
          </Load>
        </Screen>
      )}
      <EnquiryFilter key={`${show}${how}${filter}`} open={filter} show={show} how={how} onClose={() => setFilter(false)} onSet={(s, h) => (setShow(s), setHow(h))} count={(s, h) => shownEnquiries(all, s, h, "", today).length} />
      <MoreFor e={more} onClose={() => setMore(null)} />
      <Panel open={send === "how"} onClose={() => setSend(null)} title={`Message ${many(chosen.length, "person", "people")}`}>
        <Options items={[{ icon: "mail", title: "Email", sub: "Everyone gets their own, all at once", onPress: () => setSend("email"), testID: "send-email" }, { icon: "send", title: "WhatsApp", sub: "Opens one after the other, you press send there", onPress: () => setSend("whatsapp"), testID: "send-whatsapp" }]} />
      </Panel>
      {send === "email" || send === "whatsapp" ? <SendMany way={send} people={chosen} left={q.data?.emailsLeft ?? null} onClose={() => setSend(null)} onDone={() => (setSend(null), setPicked(null))} /> : null}
    </>
  );
}

function EnquiryFilter({ open: on, show, how, onClose, onSet, count }: { open: boolean; show: EnquiryShow; how: S.Enquiry["how"] | null; onClose: () => void; onSet: (s: EnquiryShow, h: S.Enquiry["how"] | null) => void; count: (s: EnquiryShow, h: S.Enquiry["how"] | null) => number }) {
  const [s, setS] = React.useState(show);
  const [h, setH] = React.useState(how);
  return (
    <Panel open={on} onClose={onClose} title="Filter" foot={<Button onPress={() => (onSet(s, h), onClose())} testID="enquiry-filter-show">{`Show ${many(count(s, h), "person", "people")}`}</Button>}>
      <Group title="Show">
        <ChoiceWrap items={ENQUIRY_SHOW.map(([id, title]) => ({ id, title }))} on={s} onPick={(x) => setS(x as EnquiryShow)} />
      </Group>
      <Group title="How they came">
        <ChoiceWrap items={HOW} on={h} onPick={(x) => setH(h === x ? null : (x as S.Enquiry["how"]))} />
      </Group>
    </Panel>
  );
}

/** The dots or a swipe. */
function MoreFor({ e, onClose }: { e: S.Enquiry | null; onClose: () => void }) {
  const [last, setLast] = React.useState<S.Enquiry | null>(null);
  const [then, setThen] = React.useState<"later" | "paid" | null>(null);
  if (e && e !== last) setLast(e);
  const x = e ?? last;
  if (!x) return null;
  return (
    <>
      <Panel open={!!e} onClose={onClose} title={x.name}>
        <Options
          items={[
            { icon: "calendar", title: "Call back later", onPress: () => (onClose(), setThen("later")) },
            x.paid ? { icon: "undo", title: "Mark as not paid", onPress: () => (onClose(), payEnquiry(x, null)) } : { icon: "check", title: "Mark paid", onPress: () => (onClose(), setThen("paid")) },
            { icon: "cross", title: "Not interested", sub: "Leaves this list", onPress: () => (onClose(), changeEnquiry(x, { stage: "no", callBack: null }, `${firstOf(x.name)} is not interested`)) },
          ]}
        />
      </Panel>
      {then === "later" ? <LaterPanel e={x} onClose={() => setThen(null)} /> : null}
      {then === "paid" ? <PaidPanel e={x} onClose={() => setThen(null)} /> : null}
    </>
  );
}
export function LaterPanel({ e, onClose, noAnswer }: { e: S.Enquiry; onClose: () => void; noAnswer?: boolean }) {
  const [day, setDay] = React.useState<string | null>(null);
  const today = todayIn();
  const take = (d: string) => (onClose(), changeEnquiry(e, { callBack: d, ...(noAnswer ? { stage: "noReply" as const } : {}) }, `Call back ${dayWords(d, true)}`));
  return (
    <Panel open onClose={onClose} title="Call back when?" foot={day ? <Button icon="check" onPress={() => take(day)}>{`Call back ${dayWords(day, true)}`}</Button> : undefined}>
      <Options items={[["Tomorrow", 1], ["In 3 days", 3], ["In a week", 7]].map(([t, n]) => ({ icon: "calendar" as const, title: String(t), sub: dayWords(addDays(today, Number(n))), onPress: () => take(addDays(today, Number(n))) }))} />
      <DateField label="Another day" value={day} onChange={setDay} from={today} />
      {e.callBack ? (
        <Quiet icon="cross" onPress={() => (onClose(), changeEnquiry(e, { callBack: null }, "No call planned any more"))}>
          No call back
        </Quiet>
      ) : null}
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
              void studentsApi.change(e.key, { touch: "whatsapp", ...(e.stage === "new" ? { stage: "contacted" as const } : {}) }).catch(() => undefined);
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
