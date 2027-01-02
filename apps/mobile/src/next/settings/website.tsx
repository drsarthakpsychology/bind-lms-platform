import * as React from "react";

import { SITE_FACT_GROUPS, SITE_FACT_NAMES, SITE_PRICE_NOTE, SITE_SEATS_NOTE, SITE_TRAINED_NOTE, siteLine, siteValueWords, type SiteFact, type SiteFactKey, type SiteFactsAdmin, type SiteFactState, type SiteFactValue } from "@/api/contract-site";
import { messageOf } from "@/api/errors";
import { saveFact, undoFact, useFacts, useStudentWords } from "@/next/api/website";
import { BlueCard, Beside, Button, Card, DateField, Field, Group, Lines, Load, Notice, Panel, Quiet, Row, say, Screen, T, TimeField, Toggle, Under } from "@/next/kit";
import { NeedsNet, whenOf } from "./parts";

const statesOf = (facts: SiteFact[]) => Object.fromEntries(facts.map((f) => [f.key, { value: f.value, shown: f.shown }])) as Record<SiteFactKey, SiteFactState>;

/** Your website: every fact visitors read, as they read it. Change one, or put the value before back. */
export function Website() {
  const q = useFacts();
  const waiting = (useStudentWords().data?.items ?? []).filter((w) => w.state === "new").length;
  const [edit, setEdit] = React.useState<SiteFactKey | null>(null);
  return (
    <Screen title="Your website" back="/admin/more" testID="page-website" onRefresh={q.refetch}>
      <NeedsNet />
      <Load q={q} what="the website's facts" n={6}>
        {(d) => {
          const states = statesOf(d.facts);
          const write = d.canWrite && d.ready;
          const day = states.date.value.day;
          // The name, the words and the date of the start make one line: it stands here once.
          const now = [...new Set(SITE_FACT_GROUPS.flatMap((g) => g.keys).map((k) => siteLine(states, k, d.today, d.counted)))].filter((x): x is string => !!x);
          const open = edit ? d.facts.find((f) => f.key === edit) : undefined;
          return (
            <>
              {d.ready ? null : <Notice tone="careful">You can look, but not change anything yet. Storage and keys says what is missing.</Notice>}
              {d.places ? <T tone="soft">{d.places}</T> : null}
              {states.date.shown && day && day < d.today ? <Notice tone="problem">The start date has passed, so visitors read nothing about the start or the seats.</Notice> : null}
              {SITE_FACT_GROUPS.map((g) => (
                <Named key={g.title} title={g.keys.length === 1 && SITE_FACT_NAMES[g.keys[0]!] === g.title ? null : g.title}>
                  <Card pad={false} gap={0}>
                    {g.keys.map((k) => {
                      const f = d.facts.find((x) => x.key === k)!;
                      return (
                        <Row
                          key={k}
                          flat
                          title={SITE_FACT_NAMES[k]}
                          sub={`${siteValueWords(k, f)}${k === "trained" && f.value.auto && d.counted !== null ? `: ${d.counted} now` : ""}`}
                          more={f.by && f.at ? <T v="small">{`${f.by}, ${whenOf(f.at)}`}</T> : undefined}
                          onPress={write ? () => setEdit(k) : undefined}
                          testID={`fact-${k}`}
                        />
                      );
                    })}
                  </Card>
                </Named>
              ))}
              {/* The same facts once more, as visitors see them. */}
              <Under title="What visitors read now" testID="visitors-open">
                <Card testID="visitors-read">
                  <Lines items={now} />
                </Card>
              </Under>
              <Row icon="message" title="Students' own words" sub={waiting ? `${waiting} waiting for your yes` : "Read them, and choose what the website shows"} to="/admin/website/words" testID="website-words" />
              {open ? <Edit key={`${open.key}-${open.rev}`} fact={open} data={d} onClose={() => setEdit(null)} /> : null}
            </>
          );
        }}
      </Load>
    </Screen>
  );
}

/** A title above a group, unless its one row has the same name. */
const Named = ({ title, children }: { title: string | null; children: React.ReactNode }) => (title ? <Group title={title}>{children}</Group> : <>{children}</>);

/** Null while the box is empty or holds something else: it must never be sent as 0. */
const numberOf = (t: string): number | null => (/^\d+$/.test(t.trim()) ? Number(t.trim()) : null);

function Edit({ fact, data, onClose }: { fact: SiteFact; data: SiteFactsAdmin; onClose: () => void }) {
  const k = fact.key;
  const [v, setV] = React.useState<SiteFactValue>(fact.value);
  const [n, setN] = React.useState(typeof fact.value.n === "number" ? String(fact.value.n) : "");
  const [shown, setShown] = React.useState(fact.shown);
  const [fault, setFault] = React.useState<string | null>(null);
  const hasNumber = k === "seats" || k === "price" || k === "workshops" || (k === "trained" && !v.auto);
  const value: SiteFactValue = hasNumber ? { ...v, n: numberOf(n) } : v;
  // An empty price is a choice, anything else that is not a number is a mistake.
  const missing = hasNumber && value.n === null && !(k === "price" && !n.trim());
  const line = missing ? null : siteLine({ ...statesOf(data.facts), [k]: { value, shown } }, k, data.today, data.counted);
  const set = (x: SiteFactValue) => setV({ ...v, ...x });
  // The panel closes by itself: the saved fact has a new number, so this one leaves the page.
  const send = async (work: () => Promise<unknown>, word: string): Promise<boolean> => {
    setFault(null);
    try {
      await work();
    } catch (e) {
      setFault(messageOf(e));
      return false;
    }
    onClose();
    say(word);
    return true;
  };
  const number = (label: string) => <Field label={label} type="number" value={n} onChange={setN} max={7} testID="fact-number" />;
  const text = (label: string, max: number, lines = 1, type: "text" | "phone" = "text") => <Field label={label} type={type} value={v.text ?? ""} onChange={(t) => set({ text: t })} max={max} lines={lines} testID="fact-text" />;
  const small = (label: string, max: number, lines = 1) => <Field label={label} value={v.line ?? ""} onChange={(t) => set({ line: t })} max={max} lines={lines} testID="fact-line" />;
  return (
    <Panel
      open
      onClose={onClose}
      title={SITE_FACT_NAMES[k]}
      gap={14}
      testID="fact-panel"
      foot={
        <Button needsNet off={missing ? "Write a number" : false} onPress={() => send(() => saveFact({ key: k, rev: fact.rev, shown, value }), "Saved. Visitors read it now")} testID="fact-save">
          Save
        </Button>
      }
    >
      {k === "seats" ? number("How many seats are left?") : null}
      {k === "seats" || k === "trained" ? <T tone="soft">{k === "seats" ? SITE_SEATS_NOTE : SITE_TRAINED_NOTE}</T> : null}
      {k === "price" ? number("Rupees, with GST") : null}
      {k === "price" ? <T tone="soft">{SITE_PRICE_NOTE}</T> : null}
      {k === "price" ? small("The line under it", 160, 2) : null}
      {k === "trained" ? <Row title="Count by itself" sub={data.counted === null ? "It could not be counted just now" : `${data.counted} now`} end={<Toggle on={!!v.auto} onChange={() => set({ auto: !v.auto })} label="Count by itself" testID="fact-auto" />} /> : null}
      {k === "trained" && !v.auto ? number("How many?") : null}
      {k === "workshops" ? number("More than how many?") : null}
      {k === "workshops" ? small("What it was", 80) : null}
      {k === "date" ? <DateField label="First day" value={v.day ?? null} onChange={(d) => setV({ day: d })} from={data.today} empty="No date" testID="fact-date" /> : null}
      {k === "date" && v.day ? (
        <Quiet icon="cross" onPress={() => setV({ day: null })}>
          No date
        </Quiet>
      ) : null}
      {k === "date" ? <T tone="soft">Without a date they read your words. After this day the line goes away by itself.</T> : null}
      {k === "hours" ? (
        <Beside min={8}>
          <TimeField label="From" value={v.from ?? null} onChange={(from) => set({ from })} />
          <TimeField label="To" value={v.to ?? null} onChange={(to) => set({ to })} />
        </Beside>
      ) : null}
      {k === "courses" ? text("Hours, with commas", 40) : null}
      {k === "gstin" ? text("The 15 letters and numbers. Empty: nothing is shown", 20) : null}
      {k === "batch" ? text("Name", 40) : null}
      {k === "start" ? text("After the name of the batch", 60) : null}
      {k === "whatsapp" || k === "phone" ? text("Number", 24, 1, "phone") : null}
      {k === "address" ? text("Address", 200, 2) : null}
      {k === "announcement" ? text("Your line", 140, 2) : null}
      <Row title="Show it on the website" end={<Toggle on={shown} onChange={() => setShown(!shown)} label="Show it on the website" testID="fact-shown" />} />
      <BlueCard kind="Visitors will read" lead={missing ? "Write a number first." : (line ?? "Nothing about this.")} testID="fact-preview" />
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      {fact.before ? (
        <Quiet icon="undo" needsNet onPress={() => void send(() => undoFact({ key: k, rev: fact.rev }), "The value before is back")} testID="fact-undo">
          {`Undo, back to: ${siteValueWords(k, fact.before)}`}
        </Quiet>
      ) : null}
    </Panel>
  );
}
