import * as React from "react";
import { View } from "react-native";

import { byNext, COLLEGE_STAGES, collegeNext, crmAddDays, crmWord, dueLine, isDueDay, REST_DAYS, scoreOf, type College, type CollegeChange, type CollegeStage } from "@/api/contract-crm";
import { useCanWrite } from "../api/students";
import { crmApi, useColleges } from "../api/crm";
import { confirmed, Empty, FilterButton, Load, Options, Panel, Round, Row, Rows, Screen, Search, Showing, todayIn } from "../kit";
import { ChoiceWrap } from "../students/list";
import { mail, write } from "../students/open";
import { act, LookOnly } from "../students/parts";
import { CollegeForm } from "./college-form";
import { CrmTabs, NextBadge, oneLine, RowEnd, StepPanel } from "./parts";
import { PasteColleges } from "./paste";

type Part = "open" | "talking" | "signed" | "resting" | "no" | "all";
const PARTS: { id: Part; title: string; has: (c: College, today: string) => boolean }[] = [
  { id: "open", title: "To call", has: (c, today) => c.stage === "to_call" || (c.stage !== "no" && isDueDay(c.next, today)) },
  { id: "talking", title: "Talking", has: (c) => !["to_call", "signed", "resting", "no"].includes(c.stage) },
  { id: "signed", title: "Signed", has: (c) => c.stage === "signed" },
  { id: "resting", title: "Resting", has: (c) => c.stage === "resting" },
  { id: "no", title: "No", has: (c) => c.stage === "no" },
  { id: "all", title: "All", has: () => true },
];
const group = (c: College, today: string): string => (isDueDay(c.next, today) ? "Today and late" : c.next ? "Coming days" : "No day yet");
const RANK = ["Today and late", "No day yet", "Coming days"];
/** Today and late first; inside one group the better score first. */
const inOrder = (list: College[], today: string): College[] =>
  [...list].sort((a, b) => RANK.indexOf(group(a, today)) - RANK.indexOf(group(b, today)) || (group(a, today) === "Coming days" ? byNext(a.next, b.next, today) : 0) || (scoreOf(b.score) ?? -1) - (scoreOf(a.score) ?? -1) || byNext(a.next, b.next, today) || a.name.localeCompare(b.name));
/** The city first: it tells two colleges apart. The score orders the list and stands on the page of the college. */
export const collegeLine = (c: College): string => [c.city, crmWord(COLLEGE_STAGES, c.stage)].filter(Boolean).join(" · ");

/** Which college to call next, with the look of the people list. */
export default function CollegesPage() {
  const q = useColleges();
  const may = useCanWrite();
  const today = todayIn();
  const [find, setFind] = React.useState("");
  const [filter, setFilter] = React.useState(false);
  const [part, setPart] = React.useState<Part>("open");
  const [on, setOn] = React.useState<{ c: College; what: What } | null>(null);
  const [add, setAdd] = React.useState<null | "how" | "one" | "many">(null);
  const all = React.useMemo(() => q.data?.items ?? [], [q.data]);
  const words = find.trim().toLowerCase();
  const list = React.useMemo(() => inOrder(all.filter((c) => (words ? `${c.name} ${c.city} ${c.contact} ${c.phone}`.toLowerCase().includes(words) : PARTS.find((p) => p.id === part)!.has(c, today))), today), [all, words, part, today]);
  const due = all.filter((c) => c.stage !== "no" && isDueDay(c.next, today)).length;
  const ready = q.data?.ready === true;
  const head = (
    <View style={{ gap: 12 }}>
      <LookOnly />
      <CrmTabs on="colleges" />
      {ready ? <Search value={find} onChange={setFind} hint="College, city or person" side={<FilterButton on={part === "open" ? 0 : 1} onPress={() => setFilter(true)} testID="college-filter" />} /> : null}
      {ready && !words && part !== "open" ? <Showing onClear={() => setPart("open")}>{`Showing ${PARTS.find((p) => p.id === part)!.title.toLowerCase()}`}</Showing> : null}
    </View>
  );
  const row = (c: College) => (
    <Row
      {...oneLine(c.name, collegeLine(c))}
      label={`${c.name}, ${collegeLine(c)}`}
      more={c.stage === "no" ? undefined : <NextBadge next={c.next} today={today} />}
      to={`/admin/college/${encodeURIComponent(c.id)}`}
      end={<RowEnd name={c.name} phone={c.phone || null} other={may ? { icon: "plus", label: `Add a number for ${c.name}`, onPress: () => setOn({ c, what: "edit" }) } : undefined} onCalled={may ? () => setOn({ c, what: "called" }) : undefined} onMore={may || c.phone || c.email ? () => setOn({ c, what: "dots" }) : undefined} />}
      testID={`college-${c.id}`}
    />
  );
  const props = { title: "Colleges", under: q.data ? (!ready ? undefined : dueLine(0, due) || "No college waits today") : undefined, back: "/admin/more", onRefresh: q.refetch, side: may && ready ? <Round icon="plus" label="Add" onPress={() => setAdd("how")} testID="college-add" /> : undefined, testID: "colleges" };
  return (
    <>
      {q.data ? (
        <Screen {...props} list={<Rows data={list} keyOf={(c) => c.id} head={head} row={row} group={words ? undefined : (c) => group(c, today)} empty={!ready ? <Empty title="Not switched on yet">{may ? "Paste the step Colleges, and where people come from, on the website under Usage and AI." : "The Super Admin switches it on."}</Empty> : !all.length ? <Empty title="No colleges yet" button={may ? "Add colleges" : undefined} onPress={() => setAdd("how")} pose="hello">Write one, or paste a whole list.</Empty> : <Empty title={words ? `Nothing called ${find.trim()}` : part === "open" ? "No college to call today" : "No college here"} />} />} />
      ) : (
        <Screen {...props}>
          <CrmTabs on="colleges" />
          <Load q={q} n={7} what="the colleges">{() => null}</Load>
        </Screen>
      )}
      {on ? <CollegePanels c={on.c} what={on.what} onWhat={(what) => setOn(what ? { c: on.c, what } : null)} /> : null}
      <Panel open={filter} onClose={() => setFilter(false)} title="Show">
        <ChoiceWrap items={PARTS.map((p) => ({ id: p.id, title: `${p.title}, ${all.filter((c) => p.has(c, today)).length}` }))} on={part} onPick={(id) => (setPart(id as Part), setFilter(false))} />
      </Panel>
      <Panel open={add === "how"} onClose={() => setAdd(null)} title="Add colleges">
        <Options items={[{ icon: "pen", title: "One college", onPress: () => setAdd("one"), testID: "add-one" }, { icon: "list", title: "Many, from a list", sub: "Copy the rows of a sheet and paste them", onPress: () => setAdd("many"), testID: "add-many" }]} />
      </Panel>
      {add === "one" ? <CollegeForm onClose={() => setAdd(null)} /> : null}
      {add === "many" ? <PasteColleges onClose={() => setAdd(null)} /> : null}
    </>
  );
}

export type What = "dots" | "called" | "change" | "edit";
export const saveCollege = (c: College, b: CollegeChange, done: string): Promise<boolean> => act(() => crmApi.change(c.id, b), { done, changes: "college.change" });
/** The dots, the question after a call, and the details. The same from a row and on the page of the college. */
export function CollegePanels({ c, what, onWhat, onGone }: { c: College; what: What | null; onWhat: (w: What | null) => void; onGone?: () => void }) {
  const may = useCanWrite();
  const close = () => onWhat(null);
  const today = todayIn();
  const restDay = (s: CollegeStage) => (s === "resting" ? crmAddDays(today, REST_DAYS) : s === "no" ? null : undefined);
  const remove = async () => {
    close();
    const gone = await confirmed({ policy: "college.delete", ask: { title: `Delete ${c.name}?`, body: "The contact person and every note go too. This cannot be undone.", yes: "Delete for good" }, word: `${c.name} deleted`, run: () => crmApi.remove(c.id), changes: "college.change" });
    if (gone) onGone?.();
  };
  return (
    <>
      <Panel open={what === "dots"} onClose={close} title={c.name}>
        <Options
          items={[
            ...(c.phone ? [{ icon: "send" as const, title: "WhatsApp", onPress: () => (close(), write(c.phone)) }] : []),
            ...(c.email ? [{ icon: "mail" as const, title: "Email", onPress: () => (close(), mail(c.email)) }] : []),
            ...(may
              ? [
                  { icon: "calendar" as const, title: "Stage, day or note", onPress: () => onWhat("change"), testID: "college-change" },
                  { icon: "pen" as const, title: "Details and score", onPress: () => onWhat("edit") },
                  { icon: "trash" as const, title: "Delete", tone: "problem" as const, onPress: () => void remove() },
                ]
              : []),
          ]}
        />
      </Panel>
      <StepPanel
        open={what === "called" || what === "change"}
        called={what === "called"}
        onClose={close}
        title={what === "called" ? "How did it go?" : c.name}
        steps={COLLEGE_STAGES}
        stepTitle="Stage"
        step={c.stage}
        next={c.next}
        restDay={restDay}
        onSave={async ({ step, ...a }) => {
          const b: CollegeChange = { ...a, ...(step ? { stage: step } : {}) };
          const next = collegeNext(c.next, b, today);
          const ok = await saveCollege(c, b, next ? "Saved, with the next day" : "Saved");
          if (ok) close();
          return ok;
        }}
      />
      {what === "edit" ? <CollegeForm college={c} onClose={close} /> : null}
    </>
  );
}
