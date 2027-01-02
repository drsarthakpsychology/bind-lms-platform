import { File } from "expo-file-system";
import * as React from "react";
import { Platform, View } from "react-native";

import { ApiFailure, messageOf } from "@/api/errors";
import type * as S from "../api/students";
import { has, studentsApi, useBatchList, useCanWrite, useEnquiry } from "../api/students";
import { addDays, AskLeave, Badge, Beside, Button, changed, DateField, dayWords, Empty, Field, forgetField, goBack, Group, type IconName, Load, Notice, open, openTab, Quiet, Row, say, Screen, StepLine, T, Tabs, todayIn, Toggle } from "../kit";
import { csvRows, many, MOST, readPaste, readTable, checkEmail, type Pasted } from "./logic";
import { ChoiceWrap } from "./list";
import { BatchField, LookOnly, Some, useParam } from "./parts";
import { xlsxRows } from "./sheet";

type Way = "one" | "many" | "sheet";
type Line = Pasted & { out: boolean };
const empty = { name: "", email: "", mobile: "" };

/** S9. Get new people in: one, many emails, or a spreadsheet. The same three steps. */
export default function AddPage() {
  const may = useCanWrite();
  const wishBatch = useParam("batch");
  const key = useParam("enquiry");
  const from = useEnquiry(key ?? "");
  const batches = useBatchList();
  const [step, setStep] = React.useState<0 | 1 | 2>(0);
  const [way, setWay] = React.useState<Way>("one");
  const [one, setOne] = React.useState(empty);
  const [text, setText] = React.useState("");
  const [file, setFile] = React.useState<{ name: string; people: Pasted[]; fault: string | null } | null>(null);
  const [lines, setLines] = React.useState<Line[]>([]);
  const [known, setKnown] = React.useState<Record<string, S.EmailCheck>>({});
  const run = (batches.data ?? []).filter((b) => b.state !== "ended");
  const [chosen, setChosen] = React.useState<string | null>(wishBatch);
  // Never chosen for him when there are two.
  const batch = chosen ?? (run.length === 1 ? run[0]!.id : null);
  const [day, setDay] = React.useState<string | null>(null);
  const [other, setOther] = React.useState(false);
  const [lecturesOnly, setLecturesOnly] = React.useState(false);
  const [opd, setOpd] = React.useState(true);
  const [mail, setMail] = React.useState(true);
  const [result, setResult] = React.useState<S.AddResult | null>(null);
  const [fault, setFault] = React.useState<{ words: string; openKey?: string } | null>(null);
  /** They gave only a phone number: with the email saved they have a new key, and it must not be saved twice. */
  const [moved, setMoved] = React.useState<string | null>(null);
  const today = todayIn();
  const info = run.find((b) => b.id === batch) ?? null;
  const first = day ?? (info?.starts && info.starts > today ? info.starts : today);
  // From an enquiry: name, email and mobile are there already.
  const [filled, setFilled] = React.useState(false);
  if (from.data && !filled) {
    setFilled(true);
    setOne({ name: from.data.name, email: from.data.email, mobile: from.data.phone ?? "" });
  }

  const pasted = React.useMemo(() => readPaste(text), [text]);
  const good = (l: Pasted[]) => l.filter((p) => !p.problem || p.problem === "maybe").length;
  const bad = (l: Pasted[]) => l.length - good(l);
  const count = (l: Pasted[]) => `${many(l.length, "email")}${bad(l) ? `, ${bad(l)} ${bad(l) === 1 ? "looks" : "look"} wrong` : ""}`;
  const people: Pasted[] = way === "one" ? (one.email.trim() ? [{ ...checkEmail(one.email), name: one.name.trim(), mobile: one.mobile.replace(/\D/g, "").slice(-10), row: 1 }] : []) : way === "many" ? pasted : (file?.people ?? []);
  const over = people.length > MOST;

  const check = async (list: Line[]) => {
    const r = await studentsApi.checkEmails(list.filter((l) => l.email && l.problem !== "wrong").map((l) => l.email), batch).catch(() => []);
    setKnown(Object.fromEntries(r.map((x) => [x.email, x])));
  };
  const next = async () => {
    const list = people.slice(0, MOST).map((p) => ({ ...p, out: p.problem === "none" || p.problem === "wrong" || p.problem === "twice" }));
    setLines(list);
    setFault(null);
    await check(list);
    setStep(1);
  };
  const going = lines.filter((l) => !l.out && l.problem !== "wrong" && l.problem !== "none" && known[l.email]?.is !== "here");
  const add = async (only?: string[]) => {
    const list = (only ? lines.filter((l) => only.includes(l.email)) : going).map((l) => ({ email: l.email, name: l.name, mobile: l.mobile }));
    let who = moved ?? key;
    try {
      // The email goes on the enquiry first, so the payment and the history stay with the student.
      if (key && !moved && list[0]) {
        const e = from.data ?? (await studentsApi.enquiry(key).catch(() => null));
        if (e && !e.email) setMoved((who = (await studentsApi.addEmail(key, list[0].email)).key));
      }
    } catch (e) {
      const other = e instanceof ApiFailure ? e.details.openKey : null;
      // A student already, in another batch: the check said "will be added to this batch too", so that is what happens.
      if (!(typeof other === "string" && list[0] && known[list[0].email]?.is === "elsewhere")) {
        setFault({ words: messageOf(e), openKey: typeof other === "string" ? other : undefined });
        return false;
      }
    }
    try {
      const r = await studentsApi.add({ people: list, batchId: batch!, firstDay: first, lecturesOnly, opd: opd && !lecturesOnly, mail, enquiry: who });
      setResult((old) => (only && old ? { ...r, added: old.added + r.added - old.failed.filter((f) => f.in).length, mailed: old.mailed + r.mailed, tomorrow: old.tomorrow + r.tomorrow, ids: [...new Set([...old.ids, ...r.ids])] } : r));
      changed("student.add");
      // What was pasted is used: the next list starts empty.
      forgetField("students-add");
      setFault(null);
      setStep(2);
      return true;
    } catch (e) {
      setFault({ words: `${messageOf(e)} Press Add again. Nobody is added twice.` });
      return false;
    }
  };

  /** The next one: the batch and the first day stay as he chose them. */
  const another = () => {
    setOne(empty);
    setText("");
    setFile(null);
    setLines([]);
    setKnown({});
    setResult(null);
    setStep(0);
  };

  const title = step === 0 ? "Who is new?" : step === 1 ? `Check ${many(going.length, "person", "people")}` : result ? `${many(result.added, "student")} added` : "Added";
  const dock =
    !may ? undefined : step === 0 ? (
      <Button icon="next" off={!people.length ? (way === "one" ? "Enter the email address" : way === "many" ? "Paste the email addresses" : "Choose a file") : way === "one" && people[0]?.problem === "wrong" ? "The email is not right yet" : false} needsNet onPress={next} testID="add-next">
        Next
      </Button>
    ) : step === 1 ? (
      <Button icon="plus" needsNet off={!batch ? "Choose a batch" : !going.length ? "Nobody is left to add" : false} onPress={() => add()} testID="add-yes">
        {`Add ${many(going.length, "student")}`}
      </Button>
    ) : (
      <Button icon="check" onPress={() => ((key && !moved) || (wishBatch && wishBatch === batch) ? goBack("/admin/students") : openTab(`/admin/students?batch=${batch ?? ""}`))} testID="add-done">
        Done
      </Button>
    );
  if (batches.data && !run.length)
    return (
      <Screen title="Add students" back="/admin/students">
        <Empty title="Make a batch first." button={may ? "Make a batch" : undefined} icon="plus" onPress={() => open("/admin/batches?make=1")}>
          Students always belong to a batch. It takes a minute.
        </Empty>
      </Screen>
    );
  return (
    <Screen title={title} back="/admin/students" dock={dock} testID="add">
      <LookOnly />
      <StepLine words={["Who", "Check", "Done"]} on={step} onPress={step === 1 ? (i) => i === 0 && setStep(0) : undefined} />
      {fault ? <Notice tone="problem" onPress={fault.openKey ? () => open(`/admin/enquiry/${encodeURIComponent(fault.openKey!)}`) : undefined} word="Open">{fault.words}</Notice> : null}
      {step === 0 ? (
        <>
          {key ? null : <Tabs items={[{ id: "one", title: "One" }, { id: "many", title: "Many emails" }, { id: "sheet", title: "Spreadsheet" }]} on={way} onChange={(w) => setWay(w as Way)} testID="way" />}
          {way === "one" ? (
            <View style={{ gap: 14 }}>
              {has("namesInAdd") ? <Field label="Name" value={one.name} onChange={(name) => setOne({ ...one, name })} testID="one-name" max={120} /> : null}
              <Field label="Email" type="email" help={from.data && !from.data.email ? "They gave only a phone number. Ask for the email first." : undefined} value={one.email} onChange={(email) => setOne({ ...one, email })} testID="one-email" error={people[0]?.problem === "wrong" && one.email.includes("@") && one.email.length > 6 ? "This is not an email address yet" : null} />
              {people[0]?.hint ? <Notice tone="careful" onPress={() => setOne({ ...one, email: people[0]!.hint! })} word="Change">{`Did you mean ${people[0].hint}?`}</Notice> : null}
              {has("namesInAdd") ? <Field label="Mobile" help="Can stay empty." type="phone" value={one.mobile} onChange={(mobile) => setOne({ ...one, mobile })} testID="one-mobile" /> : <T tone="soft">They write their own name and mobile number when they first sign in.</T>}
            </View>
          ) : way === "many" ? (
            <Field label="Paste the email addresses" help="One in each line, or with commas between them. Names in front are fine." value={text} onChange={setText} lines={7} hint={"riya@example.com\nKabir Mehta <kabir@example.com>"} testID="paste" keep="students-add" />
          ) : (
            <Sheet file={file} onFile={setFile} />
          )}
          {way !== "one" && people.length ? <T v="bold" tone={bad(people) ? "careful" : "good"} accessibilityLiveRegion="polite">{count(people)}</T> : null}
          {over ? <Notice tone="careful">{`${MOST} at a time. The first ${MOST} are ready.`}</Notice> : null}
          {way !== "one" && people.some((p) => p.name || p.mobile) && !has("namesInAdd") ? <Notice>Names and mobile numbers are filled in by the students themselves.</Notice> : null}
        </>
      ) : step === 1 ? (
        <Load q={batches} what="the batches">
          {(all) => (
            <>
              <BatchField label="Into which batch" value={batch} batches={all} onChange={(b) => (setChosen(b), void studentsApi.checkEmails(lines.map((l) => l.email).filter(Boolean), b).then((r) => setKnown(Object.fromEntries(r.map((x) => [x.email, x])))).catch(() => undefined))} testID="add-batch" />
              <View style={{ gap: 6 }}>
                <T v="bold">First day</T>
                <ChoiceWrap
                  items={[...(info?.starts && info.starts > today ? [{ id: info.starts, title: `${dayWords(info.starts, true)}, with the batch` }] : []), { id: today, title: "Today" }, { id: addDays(today, 1), title: "Tomorrow" }, { id: "pick", title: other && day ? dayWords(day, true) : "Another day" }]}
                  on={other ? "pick" : first}
                  onPick={(d) => (d === "pick" ? setOther(true) : (setOther(false), setDay(d)))}
                />
                {other ? <DateField label="Which day" value={day} onChange={setDay} /> : null}
                {first > today ? <T tone="soft">{`Starts ${dayWords(first)}. No reminders and no missed days before that.`}</T> : null}
              </View>
              <Row title="Lectures only" sub="No OPD, no sessions, no practice" end={<Toggle on={lecturesOnly} onChange={setLecturesOnly} label="Lectures only" />} />
              {lecturesOnly ? null : <Row title="Does OPD" sub="On the OPD list from the first day" end={<Toggle on={opd} onChange={setOpd} label="Does OPD" />} />}
              <Row title="Send the login link now" sub={mail ? "By email, to everyone who is new" : "You send it later from the list"} end={<Toggle on={mail} onChange={setMail} label="Send the login link now" />} />
              <CheckList lines={lines} known={known} onChange={setLines} onFix={(l) => (setLines(l), void check(l))} />
            </>
          )}
        </Load>
      ) : result ? (
        <Finished r={result} onAgain={() => add(result.failed.map((f) => f.email))} opd={opd && !lecturesOnly} mail={mail} first={first} today={today} onNext={key ? undefined : another} />
      ) : null}
      <AskLeave on={step < 2 && (people.length > 0 || !!one.name.trim() || !!one.mobile.trim()) && !(key && way === "one" && step === 0)} home="/admin/students">Nobody is added yet.</AskLeave>
    </Screen>
  );
}

/** The problems on top, everyone else in one line. */
function CheckList({ lines, known, onChange, onFix }: { lines: Line[]; known: Record<string, S.EmailCheck>; onChange: (l: Line[]) => void; onFix: (l: Line[]) => void }) {
  const [all, setAll] = React.useState(false);
  const put = (row: number, email: string, x: Partial<Line>) => lines.map((l) => (l.row === row && l.email === email ? { ...l, ...x } : l));
  const odd = lines.filter((l) => l.problem || known[l.email]?.is === "elsewhere" || known[l.email]?.is === "here");
  const fine = lines.filter((l) => !odd.includes(l));
  return (
    <Group title="The people">
      {odd.map((l) => {
        const k = known[l.email];
        const icon: IconName = l.problem || k?.is === "here" ? "warn" : "info";
        const say2 = l.problem === "none" ? "No email. Left out" : l.problem === "wrong" ? "Not an email address. Left out" : l.problem === "twice" ? "Twice in the list. Added once" : l.problem === "maybe" ? `Is this right? Did you mean ${l.hint}?` : (k?.words ?? "");
        return (
          <View key={`${l.row}-${l.email}`} style={{ gap: 6 }}>
            <Row
              icon={icon}
              tone={l.out || k?.is === "here" ? "soft" : l.problem ? "careful" : undefined}
              title={l.email || `Row ${l.row}`}
              sub={l.out && l.problem === "maybe" ? "Left out" : say2}
              more={l.out && l.problem === "maybe" ? <Badge icon="minus">Not added</Badge> : undefined}
              end={l.problem === "maybe" && l.out ? <Quiet onPress={() => onChange(put(l.row, l.email, { out: false }))}>Add</Quiet> : undefined}
            />
            {l.problem === "maybe" && !l.out ? (
              <Beside min={7}>
                <Quiet icon="check" onPress={() => onFix(put(l.row, l.email, { email: l.hint!, problem: null, hint: null }))} testID="fix-email">
                  Fix it
                </Quiet>
                <Quiet icon="minus" onPress={() => onChange(put(l.row, l.email, { out: true }))}>
                  Leave out
                </Quiet>
              </Beside>
            ) : null}
          </View>
        );
      })}
      {fine.length ? (
        <>
          <Row icon="check" tone="good" title={`${fine.length} ${fine.length === 1 ? "is" : "are"} fine`} sub={all ? "Tap to close" : fine.length > 1 ? "Tap to see them" : (fine[0]!.name || fine[0]!.email)} onPress={fine.length > 1 ? () => setAll(!all) : undefined} />
          {all ? (
            <Some items={fine} n={30} word={(n) => `Show all ${n}`}>
              {(l) => <Row key={l.email} title={l.name || l.email} sub={[l.name ? l.email : "", l.mobile].filter(Boolean).join(", ") || undefined} />}
            </Some>
          ) : null}
        </>
      ) : null}
    </Group>
  );
}

function Finished({ r, onAgain, opd, mail, first, today, onNext }: { r: S.AddResult; onNext?: () => void; onAgain: () => Promise<boolean>; opd: boolean; mail: boolean; first: string; today: string }) {
  return (
    <>
      <Row icon="check" tone="good" title={`${many(r.added, "student")} added`} sub={first > today ? `They start ${dayWords(first)}` : "They can start now"} />
      {mail ? <Row icon="mail" title={`${many(r.mailed, "login link")} sent`} sub={r.tomorrow ? `${r.tomorrow} go tomorrow, the emails for today are used up` : "Each works once, for 3 days"} /> : null}
      {r.failed.length ? (
        <Group title={`${r.failed.length} did not work`}>
          {r.failed.map((f) => (
            <Row key={f.email} icon="warn" tone="problem" title={f.email} sub={f.reason} />
          ))}
          <Button soft icon="refresh" onPress={onAgain}>{`Try ${r.failed.length === 1 ? "this one" : `these ${r.failed.length}`} again`}</Button>
        </Group>
      ) : null}
      {onNext ? <Row icon="plus" title="Add another" sub="The same batch and first day" onPress={onNext} testID="add-another" /> : null}
      {opd && r.ids.length === 1 ? <Row icon="clinic" title="Give an OPD day" sub="Opens the free days" to={`/admin/opd/seat?who=${r.ids[0]}`} /> : null}
      <Row icon="message" title="Write them a hello" to={r.ids.length ? `/admin/message/new?to=${encodeURIComponent(r.ids.join(","))}` : "/admin/message/new"} />
    </>
  );
}

const TYPES = ["text/csv", "text/comma-separated-values", "application/csv", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "text/plain"];
function Sheet({ file, onFile }: { file: { name: string; people: Pasted[]; fault: string | null } | null; onFile: (f: { name: string; people: Pasted[]; fault: string | null } | null) => void }) {
  const read = (name: string, bytes: Uint8Array) => {
    try {
      const zip = bytes[0] === 0x50 && bytes[1] === 0x4b;
      if (!zip && bytes[0] === 0xd0 && bytes[1] === 0xcf) return onFile({ name, people: [], fault: "This is an old Excel file. Open it in Excel or Google Sheets and save it as .xlsx or CSV." });
      const rows = zip ? xlsxRows(bytes) : csvRows(new TextDecoder().decode(bytes));
      const t = readTable(rows);
      onFile({ name, people: t.people, fault: !t.found ? `I cannot find a column called Email. The columns are: ${t.columns.slice(0, 8).join(", ") || "none"}.` : t.people.length ? null : "There is nobody below the first line." });
    } catch {
      onFile({ name, people: [], fault: "This file could not be read. Save it as .xlsx or CSV and try again." });
    }
  };
  const choose = async () => {
    try {
      if (Platform.OS === "web") {
        const el = document.createElement("input");
        el.type = "file";
        el.accept = ".csv,.xlsx,text/csv";
        el.onchange = () => {
          const f = el.files?.[0];
          if (f) void f.arrayBuffer().then((b) => read(f.name, new Uint8Array(b)));
        };
        el.click();
        return;
      }
      const r = (await File.pickFileAsync({ mimeTypes: TYPES, multipleFiles: false } as never)) as unknown as { canceled: boolean; result: File | File[] | null };
      const f = Array.isArray(r.result) ? r.result[0] : r.result;
      if (r.canceled || !f) return;
      if ((f.size ?? 0) > 5_000_000) return onFile({ name: f.name, people: [], fault: "This file is too large. A list of students is never more than 5 MB." });
      read(f.name, await f.bytes());
    } catch {
      say("The files did not open. Try again.");
    }
  };
  return (
    <View style={{ gap: 12 }}>
      <T tone="soft">An Excel or CSV file. It needs a column called Email. Name and Mobile are used if they are there.</T>
      {file ? <Row icon={file.fault ? "warn" : "paper"} tone={file.fault ? "careful" : "good"} title={file.name} sub={file.fault ?? "Read on this phone"} /> : null}
      <Quiet icon="paper" onPress={() => void choose()} testID="choose-file">
        {file ? "Choose another file" : "Choose the file"}
      </Quiet>
    </View>
  );
}
