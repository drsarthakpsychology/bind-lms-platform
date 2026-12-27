import * as React from "react";
import { View } from "react-native";

import type * as S from "../api/students";
import { studentsApi, useCanWrite, useGiven, useGiveSetup, useStudentList } from "../api/students";
import { addDays, Badge, Beside, Button, changed, Chips, Confirm, DateField, Empty, Field, goBack, Load, Notice, open, Panel, Picker, Quiet, Row, say, Screen, SwipeDeck, T, Tabs, Ticks, todayIn, Won } from "../kit";
import { messageOf } from "@/api/errors";
import { firstOf, many, matches } from "./logic";
import { BadgePicture, Certificate } from "./paper";
import { LookOnly, useParam } from "./parts";

type What = { type: "certificate"; id: S.GiveKind } | { type: "badge"; id: string };
type Step = "what" | "who" | "look";
const NOBODY: S.Outsider = { name: "", email: "", mobile: "" };

/** S12. Give a certificate or a badge: what, to whom, look at it, give. */
export default function GivePage() {
  const may = useCanWrite();
  const list = useStudentList();
  const setup = useGiveSetup();
  const given = useGiven();
  const ids = (useParam("who") ?? "").split(",").filter(Boolean);
  const correct = useParam("correct");
  const old = correct ? given.data?.given.find((g) => g.id === correct) : undefined;
  const [step, setStep] = React.useState<Step>("what");
  const [what, setWhat] = React.useState<What | null>(null);
  const [who, setWho] = React.useState<string[]>(ids);
  const [outside, setOutside] = React.useState<S.Outsider | null>(null);
  const [edit, setEdit] = React.useState<Partial<S.GiveBody>>({});
  const [words, setWords] = React.useState(false);
  const [sure, setSure] = React.useState(false);
  const [short, setShort] = React.useState<S.ShortOf[]>([]);
  const [won, setWon] = React.useState<S.GiveResult | null>(null);
  const [kept, setKept] = React.useState("");
  const [seen, setSeen] = React.useState(0);
  // Correcting: the old one is put in once, so only the wrong word has to be changed.
  const [loaded, setLoaded] = React.useState(false);
  if (old && !loaded) {
    setLoaded(true);
    setWho(old.studentId ? [old.studentId] : []);
    if (!old.studentId) setOutside({ name: old.name, email: old.email, mobile: "" });
    setWhat({ type: "certificate", id: old.kind === "For now" ? "provisional" : old.kind === "Special recognition" ? "recognition" : old.kind === "Own words" ? "custom" : "completion" });
    setEdit({ title: old.title });
    setStep("look");
  }
  const people: S.Named[] = outside ? [{ id: "outside", name: outside.name || "Their name" }] : (list.data?.students ?? []).filter((s) => who.includes(s.id)).map((s) => ({ id: s.id, name: s.name }));
  const kind = what?.type === "certificate" ? setup.data?.kinds.find((k) => k.id === what.id) : undefined;
  const badge = what?.type === "badge" ? setup.data?.badges.find((k) => k.id === what.id) : undefined;
  const body: S.GiveBody | null = kind ? { kind: kind.id, heading: kind.heading, lead: kind.lead, connector: kind.connector, title: kind.title, citation: "", day: todayIn(), ends: kind.id === "provisional" ? addDays(todayIn(), 90) : null, signs: setup.data?.signs ?? [], replaces: correct, ...edit, people } : null;
  const n = people.length;
  const one = n === 1 ? people[0]! : null;

  const look = async (w: What) => {
    if (w.type === "certificate" && w.id === "completion" && who.length && !outside) setShort(await studentsApi.whoIsShort(who).catch(() => []));
    else setShort([]);
    setStep("look");
  };
  const pick = (w: What) => {
    setWhat(w);
    setEdit({});
    if (n) void look(w);
    else setStep("who");
  };
  const run = async () => {
    try {
      const r = badge ? await studentsApi.giveBadge(badge.id, who) : outside ? await studentsApi.giveOutsider(body!, outside) : await studentsApi.give(body!);
      changed("certificate.give");
      setKept(one ? firstOf(one.name) : many(n, "student"));
      setWon(r);
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  const back = () => (step === "look" && !ids.length && !correct ? setStep("who") : step === "who" ? setStep("what") : step === "look" ? setStep("what") : undefined);
  const title = step === "what" ? "What do you give?" : step === "who" ? "Who gets it?" : one ? `${firstOf(one.name)}’s ${badge ? "badge" : "certificate"}` : `${n} ${badge ? "badges" : "certificates"}`;
  const outsideOk = !outside || (outside.name.trim() && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(outside.email.trim()));
  const dock = !may ? undefined : step === "who" ? (
    <Button icon="next" off={outside ? (outsideOk ? false : "Name and email are needed") : who.length ? false : "Pick someone"} onPress={() => what && void look(what)} testID="give-next">
      Look at it
    </Button>
  ) : step === "look" ? (
    <Beside min={7} grow={[2, 3]}>
      <Quiet icon={badge ? "people" : "pen"} onPress={() => (badge ? setStep("who") : setWords(true))} testID="give-words">
        {badge ? "Change who" : "Change the words"}
      </Quiet>
      <Button icon="send" needsNet off={!badge && !body?.title.trim() ? "Write what it is for" : !n ? "Pick someone" : false} onPress={() => setSure(true)} testID="give-yes">
        {one ? `Give to ${firstOf(one.name)}` : `Give to ${n}`}
      </Button>
    </Beside>
  ) : undefined;
  return (
    <>
      <Screen title={title} back="/admin/certificates" under={ids.length && step === "what" && n ? `For ${one ? one.name : many(n, "student")}` : correct ? "The old one is cancelled when you give this one" : undefined} dock={dock} testID="give">
        <LookOnly />
        {step !== "what" && !correct ? (
          <View style={{ alignSelf: "flex-start" }}>
            <Quiet icon="back" onPress={back} testID="give-back">
              {step === "who" ? "What do you give?" : ids.length ? "Something else" : "Who gets it?"}
            </Quiet>
          </View>
        ) : null}
        {step === "what" ? (
          <Load q={setup} n={7} what="what you can give">
            {(s) => (
              <>
                {s.kinds.map((k) => (
                  <Row key={k.id} icon="certificate" title={k.name} sub={k.about} onPress={may ? () => pick({ type: "certificate", id: k.id }) : undefined} testID={`kind-${k.id}`} />
                ))}
                <T v="label" style={{ marginTop: 8 }}>
                  A badge
                </T>
                {s.badges
                  .filter((b) => b.on)
                  .map((b) => (
                    <Row key={b.id} icon="trophy" title={b.name} sub={b.about} more={b.auto ? <Badge icon="check">Also comes by itself</Badge> : undefined} onPress={may ? () => pick({ type: "badge", id: b.id }) : undefined} testID={`badge-${b.id}`} />
                  ))}
              </>
            )}
          </Load>
        ) : step === "who" ? (
          <Load q={list} n={8} what="the students">
            {(l) => <WhoStep list={l} who={who} onWho={setWho} outside={outside} onOutside={setOutside} what={what!} />}
          </Load>
        ) : badge ? (
          <>
            <BadgePicture name={badge.name} />
            <T center tone="soft">
              {badge.about}
            </T>
            <Chips items={people.map((p) => ({ id: p.id, title: p.name }))} onRemove={(id) => setWho((w) => w.filter((x) => x !== id))} />
          </>
        ) : body ? (
          <>
            {short.length ? (
              <Notice tone="careful" onPress={short.length < n ? () => (setWho((w) => w.filter((x) => !short.some((s) => s.id === x))), setShort([])) : undefined} word={short.length < n ? `Leave ${short.length === 1 ? "this one" : `these ${short.length}`} out` : undefined}>
                {`${short.length === n ? (n === 1 ? "Not everything is done yet" : "None of them has done everything") : `${short.length} of ${n} have not done everything`}. ${short.slice(0, 4).map((s) => `${s.name || people.find((p) => p.id === s.id)?.name}: ${s.words}`).join(". ")}${short.length > 4 ? `. And ${short.length - 4} more` : ""}. You can still give it.`}
              </Notice>
            ) : null}
            {n > 1 ? (
              <SwipeDeck items={people.slice(0, 30)} keyOf={(p) => p.id} say={(i) => `${i + 1} of ${n}. Swipe to see each`} onAt={setSeen} row={(p, _f, i) => (Math.abs(i - seen) < 3 ? <Certificate b={body} name={p.name} /> : <View />)} />
            ) : one ? (
              <Certificate b={body} name={one.name} />
            ) : (
              <Empty title="Nobody is left" button="Pick someone" onPress={() => setStep("who")} pose={null} />
            )}
            <Row icon="mail" title={one ? `Goes to ${outside ? outside.email : (list.data?.students.find((s) => s.id === one.id)?.email ?? "their email")}` : `${many(n, "email")} go out`} sub={setup.data?.emailsLeft !== null && setup.data?.emailsLeft !== undefined && setup.data.emailsLeft < n ? `${setup.data.emailsLeft} today, the rest tomorrow` : "With the PDF. They also get a notice"} />
          </>
        ) : null}
      </Screen>
      {body && words ? <WordsPanel b={body} signs={setup.data?.signs ?? []} onClose={() => setWords(false)} onSave={(e) => (setEdit((o) => ({ ...o, ...e })), setWords(false))} /> : null}
      <Confirm open={sure} onClose={() => setSure(false)} title={badge ? `Give ${badge.name} to ${one ? firstOf(one.name) : many(n, "student")}?` : `Give and email ${many(n, "certificate")}?`} yes="Give" onYes={run}>
        {`${people.slice(0, 6).map((p) => p.name).join(", ")}${n > 6 ? ` and ${n - 6} more` : ""}.${correct ? " The old one is cancelled." : ""}`}
      </Confirm>
      <Won
        open={!!won}
        title={won ? `Given to ${won.given === 1 ? kept : many(won.given, "student")}` : ""}
        facts={[{ icon: "mail", text: badge ? "They get a notice" : "The email is on its way" }, ...(won?.failed ?? []).map((f) => ({ icon: "warn" as const, text: `${f.name}: ${f.reason}` }))]}
        button="Done"
        onClose={() => (setWon(null), ids.length || correct ? goBack("/admin/certificates") : open("/admin/certificates"))}
      />
    </>
  );
}

/** Picked people, a batch, everyone who earned it, or someone without an account. */
function WhoStep({ list, who, onWho, outside, onOutside, what }: { list: S.StudentList; who: string[]; onWho: (ids: string[]) => void; outside: S.Outsider | null; onOutside: (o: S.Outsider | null) => void; what: What }) {
  const [find, setFind] = React.useState("");
  const [batch, setBatch] = React.useState<string | null>(null);
  const [more, setMore] = React.useState(false);
  const pool = list.students.filter((s) => (batch ? s.batches.some((b) => b.id === batch) : true) && (s.state !== "ended" || !!batch) && (!find.trim() || matches(s, find)));
  const picked = list.students.filter((s) => who.includes(s.id));
  const shown = more ? pool : pool.slice(0, 40);
  const earned = async () => {
    const r = await studentsApi.whoEarned(what.id).catch(() => []);
    onWho(r.map((x) => x.id));
    say(r.length ? `${many(r.length, "student")} earned it` : "Nobody has earned it yet");
  };
  return (
    <>
      {what.type === "certificate" ? <Tabs items={[{ id: "in", title: "Students" }, { id: "out", title: "Someone else" }]} on={outside ? "out" : "in"} onChange={(t) => onOutside(t === "out" ? NOBODY : null)} testID="who" /> : null}
      {outside ? (
        <View style={{ gap: 14 }}>
          <T tone="soft">For someone without an account, such as a guest teacher.</T>
          <Field label="Name" value={outside.name} onChange={(name) => onOutside({ ...outside, name })} max={120} testID="out-name" />
          <Field label="Email" type="email" value={outside.email} onChange={(email) => onOutside({ ...outside, email })} testID="out-email" />
          <Field label="Mobile" help="Can stay empty." type="phone" value={outside.mobile} onChange={(mobile) => onOutside({ ...outside, mobile })} />
        </View>
      ) : (
        <>
          {picked.length ? <Chips items={picked.map((s) => ({ id: s.id, title: s.name }))} onRemove={(id) => onWho(who.filter((x) => x !== id))} /> : null}
          <Picker label="From" value={batch ?? "all"} options={[{ id: "all", title: "All students" }, ...list.batches.map((b) => ({ id: b.id, title: b.name, sub: b.state === "ended" ? "Ended" : undefined }))]} onChange={(b) => (setBatch(b === "all" ? null : b), setMore(false))} />
          <Beside min={8}>
            <Quiet icon="star" onPress={() => void earned()} testID="who-earned">
              Who earned it
            </Quiet>
            <Quiet icon="people" onPress={() => onWho(pool.every((s) => who.includes(s.id)) ? who.filter((x) => !pool.some((s) => s.id === x)) : [...new Set([...who, ...pool.map((s) => s.id)])])}>
              {pool.length && pool.every((s) => who.includes(s.id)) ? "Pick nobody" : `Pick all ${pool.length}`}
            </Quiet>
          </Beside>
          <Field bare label="Find a student" value={find} onChange={setFind} hint="Name or number" />
          <Ticks items={shown.map((s) => ({ id: s.id, title: s.name, sub: s.cases ? `${s.cases.done} of ${s.cases.asked} cases` : s.email }))} on={who} onChange={onWho} testID="tick" />
          {pool.length > shown.length ? <Quiet onPress={() => setMore(true)}>{`Show all ${pool.length}`}</Quiet> : null}
          {!pool.length ? <T tone="soft">No one matches.</T> : null}
        </>
      )}
    </>
  );
}

function WordsPanel({ b, signs, onClose, onSave }: { b: S.GiveBody; signs: S.Signatory[]; onClose: () => void; onSave: (e: Partial<S.GiveBody>) => void }) {
  const [x, setX] = React.useState(b);
  const set = (e: Partial<S.GiveBody>) => setX((o) => ({ ...o, ...e }));
  return (
    <Panel open onClose={onClose} title="Change the words" foot={<Button icon="check" onPress={() => onSave({ heading: x.heading, lead: x.lead, connector: x.connector, title: x.title, citation: x.citation, day: x.day, ends: x.ends, signs: x.signs })}>Use these words</Button>}>
      <View style={{ gap: 14 }}>
        <Field label="Heading" value={x.heading} onChange={(heading) => set({ heading })} max={80} />
        <Field label="Before the name" value={x.lead} onChange={(lead) => set({ lead })} max={80} />
        <Field label="After the name" value={x.connector} onChange={(connector) => set({ connector })} max={80} />
        <Field label="What it is for" value={x.title} onChange={(title) => set({ title })} max={120} testID="words-title" />
        <Field label="One more line" value={x.citation} onChange={(citation) => set({ citation })} lines={2} max={240} hint="Can stay empty" />
        <DateField label="The day on it" value={x.day} onChange={(day) => set({ day })} />
        {x.kind === "provisional" ? <DateField label="Runs out on" value={x.ends} onChange={(ends) => set({ ends })} from={x.day} /> : null}
        <View style={{ gap: 6 }}>
          <T v="bold">Who signs</T>
          <Ticks items={signs.map((s) => ({ id: s.name, title: s.name, sub: s.picture ? s.role : `${s.role}. Blank line, to sign by hand` }))} on={x.signs.map((s) => s.name)} onChange={(names) => set({ signs: signs.filter((s) => names.includes(s.name)) })} />
        </View>
      </View>
    </Panel>
  );
}
