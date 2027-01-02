import * as React from "react";

import { CAN, opd, useRules, type AutoMessage, type OpdRules } from "@/next/api/opd";
import { Beside, Button, Card, Counter, DateField, Field, Group, Load, Panel, Picker, Quiet, Row, Screen, T, TimeField, Toggle, Under } from "@/next/kit";
import { lookOnly, send, sure, useBatchTop } from "./parts";
import { count, dayOf, hour, short, batchSpan, span } from "./words";

type Num = { key: "seats" | "cases" | "casesPerVisit" | "remindAfterDays" | "queueAfterDays" | "reflectionDays" | "outsideDays" | "paperMb" | "opdHours"; title: string; sub: string; unit: string; min: number; max: number };
const CASES: Num[] = [
  { key: "cases", title: "Cases for each student", sub: "All of them, before the certificate", unit: "case", min: 1, max: 40 },
  { key: "casesPerVisit", title: "Cases in one visit", sub: "Used when days are planned", unit: "case", min: 1, max: 6 },
  { key: "seats", title: "Seats each time", sub: "4 is usual. A single day can have its own number", unit: "seat", min: 1, max: 12 },
];
const PAPERS: Num[] = [
  { key: "remindAfterDays", title: "Papers missing: remind on day", sub: "A message to the student", unit: "day", min: 1, max: 14 },
  { key: "queueAfterDays", title: "Papers missing: on your Today from day", sub: "Stays until you decide", unit: "day", min: 1, max: 30 },
  { key: "reflectionDays", title: "Time for the reflection", sub: "Counted from the end of the OPD day", unit: "day", min: 1, max: 14 },
  { key: "outsideDays", title: "Time for the paper of a case done outside", sub: "After you add it", unit: "day", min: 1, max: 60 },
  { key: "paperMb", title: "Largest PDF", sub: "Phones make about 1 MB for a page", unit: "MB", min: 5, max: 50 },
];
const HOURS: Num = { key: "opdHours", title: "Hours for one OPD day", sub: "Written in the letter", unit: "hour", min: 1, max: 10 };
const SWITCHES: { key: keyof NonNullable<OpdRules["switches"]>; title: string; sub: string }[] = [
  { key: "papersFirst", title: "An OPD counts only with papers", sub: "Without accepted papers nobody is present, except your 0 cases" },
  { key: "reflections", title: "Three sentences after each case", sub: "From the day you switch it on" },
  { key: "certificateWaits", title: "The certificate waits for them", sub: "The case itself counts at once" },
  { key: "papersAuto", title: "Remind about missing papers", sub: "And show them on your Today" },
  { key: "askPartner", title: "Ask the travel partner", sub: "Come alone, or move too" },
];
const said = (n: Num, r: OpdRules) => (n.unit === "MB" ? `${r[n.key]} MB` : n.key === "remindAfterDays" || n.key === "queueAfterDays" ? `Day ${r[n.key]}` : count(r[n.key], n.unit));

/** Every rule shows its value. A tap changes one thing. */
export function SettingsPage() {
  const q = useRules();
  const top = useBatchTop();
  const [num, setNum] = React.useState<{ n: Num; v: number } | null>(null);
  const [time, setTime] = React.useState<{ half: "morning" | "evening"; a: string; b: string } | null>(null);
  const [msg, setMsg] = React.useState<AutoMessage | null>(null);
  const [lock, setLock] = React.useState<{ d: string | null; t: string } | null>(null);
  const [start, setStart] = React.useState<OpdRules["startBy"] | null>(null);
  const [clear, setClear] = React.useState(false);
  const r = q.data;
  const can = top.canWrite;
  const save = (word: string, p: Partial<OpdRules>) => sure({ policy: p.cases !== undefined ? "opd.cases" : "opd.save", ask: { title: "Change it for everybody?", body: `${word}. Students who had another number get this one too.`, yes: "Change it" }, word, run: () => opd.saveRules(p), changes: "opd.rules" });
  const numRow = (n: Num) => r && <Row key={n.key} title={n.title} sub={n.sub} end={<T v="bold" tone="word">{said(n, r)}</T>} onPress={can ? () => setNum({ n, v: r[n.key] }) : undefined} testID={`rule-${n.key}`} />;
  return (
    <>
      <Screen title="OPD settings" over={top.over} onOver={top.onOver} back="/admin/opd" onRefresh={() => q.refetch()} testID="page-opd-settings">
        {lookOnly(top.o)}
        <Load q={q} skeleton="rows" n={8} what="the settings">
          {(d) => (
            <>
              <Group title="Cases and seats">{CASES.map(numRow)}</Group>
              <Group title="Times">
                {(["morning", "evening"] as const).map((h) => <Row key={h} icon={h === "morning" ? "sun" : "night"} title={h === "morning" ? "Morning" : "Evening"} end={<T v="bold" tone="word">{batchSpan(d.times[h])}</T>} onPress={can ? () => setTime({ half: h, a: d.times[h].start, b: d.times[h].end }) : undefined} testID={`time-${h}`} />)}
              </Group>
              <Under title="Papers and reflections" sub="Reminders, time to write, largest PDF" testID="rules-papers">
                {PAPERS.filter((n) => (CAN.paperDays || !["queueAfterDays"].includes(n.key)) && (CAN.reflections || n.key !== "reflectionDays")).map(numRow)}
                <Row title="Also ask for the MMCQ paper" sub="A second PDF for each case" end={<Toggle on={d.mmcq} off={!can} onChange={(on) => void save(on ? "The MMCQ paper is asked for" : "Only the case paper is asked for", { mmcq: on })} label="Also ask for the MMCQ paper" />} grow={false} />
                {CAN.opdHours ? numRow(HOURS) : null}
              </Under>
              <Under title="Choosing days" sub="Until when, and the first day" testID="rules-choosing">
                <Row icon="lock" title="They can change their answer until" sub={d.changeUntil ? `${short(dayOf(d.changeUntil))}, ${hour(new Date(new Date(d.changeUntil).getTime() + 330 * 60_000).toISOString().slice(11, 16))}` : "No last day"} onPress={can ? () => setLock({ d: d.changeUntil ? dayOf(d.changeUntil) : null, t: d.changeUntil ? new Date(new Date(d.changeUntil).getTime() + 330 * 60_000).toISOString().slice(11, 16) : "21:00" }) : undefined} testID="rule-lock" />
                <Row icon="calendar" title="First OPD day, by length of internship" sub={d.startBy.filter((s) => s.date).map((s) => `${s.title}: ${short(s.date!)}`).join(". ") || "The first day of the schedule"} onPress={can ? () => setStart(d.startBy) : undefined} />
              </Under>
              {d.switches ? (
                <Under title="On for students" sub="What counts, and what is asked" testID="rules-on">
                  {SWITCHES.map((w) => <Row key={w.key} title={w.title} sub={w.sub} end={<Toggle on={d.switches![w.key]} off={!can} onChange={(on) => void save(`${w.title}: ${on ? "on" : "off"}`, { switches: { ...d.switches!, [w.key]: on } })} label={w.title} testID={`switch-${w.key}`} />} grow={false} />)}
                </Under>
              ) : null}
              <Under title="Sent by itself" sub="Reminders and their words" testID="rules-auto">
                {d.auto.map((m) => <Row key={m.id} icon={m.email ? "mail" : "bell"} title={m.title} sub={`${m.when}${m.time ? `, ${hour(m.time)}` : ""}${m.on ? "" : ". Off"}`} end={<Toggle on={m.on} off={!can} onChange={(on) => void sure({ policy: "opd.save", word: `${m.title}: ${on ? "on" : "off"}`, run: () => opd.saveAuto({ ...m, on }, false), changes: "opd.rules" })} label={m.title} />} onPress={() => setMsg(m)} testID={`auto-${m.id}`} />)}
                {!d.auto.length ? <T tone="soft">These messages are fixed for now.</T> : null}
              </Under>
              {can ? <Row icon="trash" tone="problem" title="Clear all answers" sub="Everybody is asked again when they can come" onPress={() => setClear(true)} testID="rule-clear" /> : null}
            </>
          )}
        </Load>
      </Screen>
      {top.panel}
      <Panel open={!!num} onClose={() => setNum(null)} title={num?.n.title ?? ""} testID="sheet-number" foot={<Button off={num && r && num.v === r[num.n.key] ? "Change the number" : false} onPress={() => { if (!num) return; const { n, v } = num; setNum(null); void save(`${n.title}: ${v}`, { [n.key]: v }); }} testID="number-save">Save</Button>}>
        {num ? <Counter label={num.n.unit === "MB" ? "MB" : `${num.n.unit.charAt(0).toUpperCase()}${num.n.unit.slice(1)}s`} sub={num.n.sub} value={num.v} min={num.n.min} max={num.n.max} onChange={(v) => setNum({ ...num, v })} testID="number" /> : null}
        {num?.n.key === "seats" ? <T v="small">Days that are planned already keep their seats.</T> : null}
      </Panel>
      <Panel open={!!time} onClose={() => setTime(null)} title={time?.half === "evening" ? "Evening OPD" : "Morning OPD"} foot={<Button off={time && time.b <= time.a ? "The end is before the start" : false} onPress={() => { if (!time || !r) return; const { half, a, b } = time; setTime(null); void save(`${half === "morning" ? "Morning" : "Evening"}: ${span({ start: a, end: b })}`, { times: { ...r.times, [half]: { start: a, end: b } } }); }}>Save</Button>}>
        {time ? <><TimeField label="Starts at" value={time.a} onChange={(a) => setTime({ ...time, a })} /><TimeField label="Ends at" value={time.b} onChange={(b) => setTime({ ...time, b })} /></> : null}
      </Panel>
      <Panel open={!!lock} onClose={() => setLock(null)} title="Until when can they change it?" foot={<Button onPress={() => { if (!lock) return; const { d, t } = lock; setLock(null); void save(d ? `They can change it until ${short(d)}` : "No last day", { changeUntil: d ? new Date(`${d}T${t}:00+05:30`).toISOString() : null }); }}>Save</Button>}>
        {lock ? <><DateField label="Last day" value={lock.d} onChange={(d) => setLock({ ...lock, d })} empty="No last day" /><TimeField label="At" value={lock.t} onChange={(t) => setLock({ ...lock, t })} from={8} to={23} step={30} />{lock.d ? <Quiet icon="cross" onPress={() => setLock({ ...lock, d: null })}>No last day</Quiet> : null}</> : null}
      </Panel>
      <Panel open={!!start} onClose={() => setStart(null)} title="First OPD day" foot={<Button onPress={() => { const s = start; setStart(null); if (s) void save("Saved", { startBy: s }); }}>Save</Button>}>
        {(start ?? []).map((s, i) => <DateField key={s.key} label={s.title} value={s.date} onChange={(d) => setStart((start ?? []).map((x, k) => (k === i ? { ...x, date: d } : x)))} empty="First day of the schedule" />)}
      </Panel>
      <MessagePanel key={msg?.id ?? "none"} m={msg} close={() => setMsg(null)} can={can} />
      <ClearPanel open={clear} close={() => setClear(false)} names={top.o?.batches.map((b) => b.name) ?? []} now={top.over} />
    </>
  );
}

function MessagePanel({ m, close, can }: { m: AutoMessage | null; close: () => void; can: boolean }) {
  const [last, setLast] = React.useState(m);
  if (m && m !== last) setLast(m);
  const x = m ?? last;
  const [d, setD] = React.useState<AutoMessage | null>(m);
  if (!x) return null;
  const v = d ?? x;
  const set = (p: Partial<AutoMessage>) => setD({ ...v, ...p });
  const filled = (t: string) => Object.entries(v.sample).reduce((s, [k, w]) => s.split(k).join(w), t);
  const same = JSON.stringify(v) === JSON.stringify(x);
  return (
    <Panel
      open={!!m}
      onClose={close}
      title={x.title}
      testID="sheet-auto"
      foot={can ? (
        <Beside min={8}>
          <Quiet icon="send" needsNet onPress={() => void send(() => opd.saveAuto(v, true), "opd.rules")} testID="auto-test">Send me a test</Quiet>
          <Button off={!v.words.trim() ? "Write the words" : same ? "Nothing is changed" : false} onPress={async () => { const ok = await sure({ policy: "opd.save", button: true, word: `${v.title} is saved`, run: () => opd.saveAuto(v, false), changes: "opd.rules" }); if (ok) close(); return ok; }} testID="auto-save">Save</Button>
        </Beside>
      ) : undefined}
    >
      <T tone="soft">{`${v.when}. ${v.email ? "In the app and by email." : "In the app, with a sound."}`}</T>
      {v.time ? <TimeField label="At" value={v.time} onChange={(time) => set({ time })} from={6} to={22} /> : null}
      {v.everyDays ? <Counter label="Every how many days" value={v.everyDays} min={1} max={30} onChange={(everyDays) => set({ everyDays })} /> : null}
      {v.who ? <Picker label="Who gets it" value={v.who} options={[{ id: "active", title: "Students still doing OPD" }, { id: "papers", title: "Only those with papers late or sent back" }, { id: "all", title: "The whole batch" }]} onChange={(id) => set({ who: id as AutoMessage["who"] })} /> : null}
      {v.subject !== undefined ? <Field label="Subject of the email" value={v.subject} onChange={(subject) => set({ subject })} max={120} /> : null}
      <Field label="The words" help={`${Object.keys(v.sample).join(", ")} is filled in for each student.`} lines={4} value={v.words} onChange={(words) => set({ words })} max={600} testID="auto-words" />
      <Group title="Riya reads"><Card><T>{filled(v.words)}</T></Card></Group>
    </Panel>
  );
}
function ClearPanel({ open: on, close, names, now }: { open: boolean; close: () => void; names: string[]; now?: string }) {
  const [t, setT] = React.useState("");
  const name = names.find((n) => n === now) ?? names[0] ?? "";
  const ok = names.some((n) => n.toLowerCase() === t.trim().toLowerCase());
  return (
    <Panel open={on} onClose={close} title="Clear all answers?" testID="sheet-clear" foot={<Button tone="problem" needsNet off={ok ? false : `Write ${name}`} onPress={async () => { const done = await send(() => opd.clearAnswers(t), "schedule.ask"); if (done) { setT(""); close(); } return done; }} testID="clear-go">Clear all answers</Button>}>
      <T>What students said about their times and their days away is removed, and they are asked again. OPD days that are planned stay.</T>
      <Field label={`Write ${name} to be sure`} value={t} onChange={setT} testID="clear-name" />
    </Panel>
  );
}
