import * as React from "react";
import { Share, View } from "react-native";

import { waitsForInternet } from "@/api/online";
import { cohortStore } from "@/clinic/api";
import { chooseBatch as chooseForAll, focusBatch } from "../api/focus";
import type * as S from "../api/students";
import { has, studentsApi, useBatchList, useCanWrite, useStudentList } from "../api/students";
import { Beside, Button, Chips, Confirm, confirmed, dayWords, Empty, FilterButton, Group, Icon, Load, Notice, open, Options, Panel, Press, Quiet, Round, Row, Rows, say, Screen, Search, Showing, T, useBack, useLook, type IconName } from "../kit";
import { ENDED_UNCHECKED } from "../api/students-join";
import { BatchesPanel } from "../settings/more";
import { BatchForm } from "./batch";
import { facts, filterCount, filterWords, findHidden, FIX, firstOf, hiddenLine, listNews, many, NO_FILTER, ORDER, pickStudents, SHOW, WHY, type Filter, type Show } from "./logic";
import { act, BatchField, LookOnly, messageTo, pause, remind, sendLink, StudentRow, studentAt, useParam } from "./parts";
import { call, write } from "./open";

/** S1. Find the right people and act on them. */
export default function StudentsPage() {
  const q = useStudentList();
  const may = useCanWrite();
  const wish = useParam("show");
  const wishBatch = useParam("batch");
  // One choice for all his pages. Only an ended or hidden batch, or the one an address names, is a look of this page alone.
  const shared = cohortStore.use((s) => s.id);
  const [own, setBatch] = React.useState<string | null | undefined>(undefined);
  const [was, setWas] = React.useState(shared);
  if (was !== shared) {
    setWas(shared);
    setBatch(undefined);
  }
  const [filter, setFilter] = React.useState<Filter>(NO_FILTER);
  const [find, setFind] = React.useState("");
  const [panel, setPanel] = React.useState<"filter" | "batch" | "more" | "see" | null>(null);
  const [one, setOne] = React.useState<S.Student | null>(null);
  const [picked, setPicked] = React.useState<string[] | null>(null);
  // An address can ask for a batch or a filter, also while this page is already open behind another.
  const [asked, setAsked] = React.useState("");
  const now = `${wish ?? ""}|${wishBatch ?? ""}`;
  if (now !== asked) {
    setAsked(now);
    if (wish && SHOW.some((x) => x[0] === wish)) setFilter({ ...NO_FILTER, show: wish as Show });
    if (wishBatch) setBatch(wishBatch);
    setPicked(null);
  }
  const late = React.useDeferredValue(find);
  const data = q.data;
  const batches = React.useMemo(() => data?.batches ?? [], [data]);
  const live = React.useMemo(() => new Set(batches.filter((b) => b.state !== "ended" && !b.hidden).map((b) => b.id)), [batches]);
  const batch = own !== undefined ? own : shared && live.has(shared) ? shared : null;
  const chooseBatch = (id: string | null) => {
    if (id && !live.has(id)) return setBatch(id);
    setBatch(undefined);
    chooseForAll(id);
  };
  const all = React.useMemo(() => pickStudents(data?.students ?? [], { batch, filter: NO_FILTER, q: "", live }), [data, batch, live]);
  const shown = React.useMemo(() => pickStudents(data?.students ?? [], { batch, filter, q: late, live }), [data, batch, filter, late, live]);
  const name = batches.find((b) => b.id === batch)?.name ?? null;
  const on = filterCount(filter);
  const picking = picked !== null;
  useBack(picking, () => setPicked(null));
  const pick = React.useCallback((id: string) => setPicked((p) => (p ? (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]) : [id])), []);
  const more = React.useCallback((s: S.Student) => setOne(s), []);
  const chosen = React.useMemo(() => (data?.students ?? []).filter((s) => picked?.includes(s.id)), [data, picked]);
  const online = all.filter((s) => s.now).length;
  const unseen = all.filter((s) => s.numberUnseen).length;
  const noNumber = all.filter((s) => s.state === "active" && s.login === "in" && s.fixes.includes("mobile")).length;
  const shareList = (list: S.Student[]) => void Share.share({ message: list.map((s) => `${s.name}${s.roll ? ` (${s.roll})` : ""}: ${facts(s)}`).join("\n") }).catch(() => undefined);

  const hidden = data?.hidden?.batches.length ? data.hidden : null;
  const everyone = hidden ? "Batches you see" : "All batches";
  const first = !data && !q.isError && !waitsForInternet(q);
  const title = picking ? (picked.length ? `${picked.length} picked` : "Pick students") : "Students";
  const news = data && !picking && all.length ? listNews(all, shown, filter, data.helpKnown !== false) : undefined;
  const head = (
    <View style={{ gap: 12 }}>
      <LookOnly />
      {data ? (
        <>
          {picking && chosen.length ? <Chips items={chosen.map((s) => ({ id: s.id, title: s.name }))} onRemove={pick} testID="picked" /> : null}
          <Search value={find} onChange={setFind} hint="Name or number" side={<SideBySide><FilterButton on={on} onPress={() => setPanel("filter")} />{picking ? null : <Round icon="more" label="More" onPress={() => setPanel("more")} testID="more-list" />}</SideBySide>} />
          {picking ? (
            <Beside min={8}>
              <Quiet icon="check" onPress={() => setPicked(shown.every((s) => picked.includes(s.id)) ? [] : shown.map((s) => s.id))} testID="pick-all">
                {shown.length && shown.every((s) => picked.includes(s.id)) ? "Pick nobody" : `Pick all ${shown.length}`}
              </Quiet>
              <Quiet icon="cross" onPress={() => setPicked(null)} testID="pick-stop">
                Stop picking
              </Quiet>
            </Beside>
          ) : null}
          {on ? <Showing onClear={() => setFilter(NO_FILTER)}>{filterWords(filter, name)}</Showing> : null}
          {hidden && !batch && !picking && !find ? (
            <Notice onPress={() => setPanel("see")} word="Show" testID="hidden-batches">
              {hiddenLine(hidden)}
            </Notice>
          ) : null}
          {data.unchecked.filter((u) => u !== ENDED_UNCHECKED || filter.show === "ended").map((u) => (
            <Notice key={u} tone="careful" onPress={() => void q.refetch()} word="Try again">{`Could not check ${u} just now. The rest is right.`}</Notice>
          ))}
          {q.isError ? (
            <Notice tone="careful" onPress={() => void q.refetch()} word="Try again">
              The newest did not load. You see the last list.
            </Notice>
          ) : null}
        </>
      ) : null}
    </View>
  );
  // He looks for somebody of another batch: one tap, not the way over the list of batches.
  const elsewhere = batch && find.trim() && !shown.length ? pickStudents(data?.students ?? [], { batch: null, filter: NO_FILTER, q: find, live }).length : 0;
  const shut = data && !shown.length && !elsewhere ? findHidden(hidden, find) : [];
  const empty = !data ? null : !data.students.length ? (
    <Empty title="No students yet" button={may ? "Add students" : undefined} icon="plus" onPress={() => open("/admin/students/add")} pose="hello">
      Add the first ones by email.
    </Empty>
  ) : shut.length ? (
    <Empty title={shut.length === 1 ? `${shut[0]!.name} is in a hidden batch` : `${many(shut.length, "student")} in hidden batches`} button="Show" onPress={() => setPanel("see")} testID="found-hidden">
      {shut.length === 1 ? `${shut[0]!.batch} is hidden from your lists.` : "These batches are hidden from your lists."}
    </Empty>
  ) : filter.show === "help" && !find && data.helpKnown === false ? (
    <Empty title={data.unchecked.includes("who needs help") ? "Could not check who needs help" : "Checking who needs help"}>The other students are all in the list.</Empty>
  ) : filter.show === "help" && !find ? (
    <Empty title="Nobody here. That is good." pose="win">
      Whoever falls quiet or behind comes here by itself.
    </Empty>
  ) : (
    <Empty title={elsewhere ? `Not in ${name}` : find ? `Nobody called ${find.trim()}` : "No one matches"} button={elsewhere ? "Look in all batches" : on ? "Show everyone" : undefined} onPress={() => (setFilter(NO_FILTER), elsewhere ? chooseBatch(null) : undefined)}>
      {elsewhere ? `${many(elsewhere, "student")} with this name in the other batches.` : find ? "Try the mobile or the roll number." : name ? `Nobody in ${name} fits this filter.` : "Nobody fits this filter."}
    </Empty>
  );
  const foot = picking && picked.length ? <PickedFoot picked={chosen} onDone={() => setPicked(null)} batches={batches} onShare={() => shareList(chosen)} /> : null;
  const panels = (
    <>
      {panel === "filter" ? <FilterPanel key="filter" value={filter} onClose={() => setPanel(null)} onShow={setFilter} count={(f) => pickStudents(data?.students ?? [], { batch, filter: f, q: "", live }).length} /> : null}
      <BatchPanel open={panel === "batch"} onClose={() => setPanel(null)} batches={batches} on={batch} onPick={chooseBatch} may={may} all={data?.students ?? []} everyone={everyone} />
      <BatchesPanel open={panel === "see"} onClose={() => setPanel(null)} />
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="Students">
        <Options
          items={(
            [
              ...(may ? [["plus", "Add students", "One by one, or a whole list", () => open(`/admin/students/add${batch ? `?batch=${batch}` : ""}`)]] : []),
              ...(may && all.length ? [["check", "Pick several", "Message or change many at once", () => setPicked([])]] : []),
              ["eye", "This week", online ? `${online} on VIBHA now` : "Who came, who did not", () => open("/admin/week")],
              ["certificate", "Certificates and letters", "What is asked, being made, and given", () => open("/admin/certificates")],
              ["warn", "Who needs help", "Quiet or behind", () => setFilter({ ...NO_FILTER, show: "help" })],
              ["key", "Not signed in yet", "Send them a new login link", () => setFilter({ ...NO_FILTER, show: "notIn" })],
              ...(noNumber ? [["phone", "No mobile number", `${many(noNumber, "student")}. VIBHA asks them at the next opening`, () => setFilter({ ...NO_FILTER, fix: "mobile" })]] : []),
              ["share", "Share this list", `${many(shown.length, "name")} with their two facts`, () => shareList(shown)],
            ] as [IconName, string, string, () => void][]
          ).map(([icon, t, sub, run]) => ({ icon, title: t, sub, onPress: () => (setPanel(null), run()) }))}
        />
        {unseen ? <T v="small" testID="number-unseen">{`${many(unseen, "number")} not shared yet`}</T> : null}
      </Panel>
      <OneMore s={one} onClose={() => setOne(null)} may={may} />
    </>
  );
  return (
    <>
      {data ? (
        <Screen
          title={title}
          under={news}
          over={picking ? undefined : (name ?? everyone)}
          onOver={() => setPanel("batch")}
          onRefresh={q.refetch}
          dock={foot ?? undefined}
          testID="students"
          list={<Rows data={shown} keyOf={(s) => s.id} head={head} empty={empty} row={(s) => <StudentRow s={s} filter={filter} picking={picking} picked={picked?.includes(s.id)} onPick={may ? pick : undefined} onMore={may ? more : undefined} />} />}
        />
      ) : (
        <Screen title={title} onRefresh={q.refetch} testID="students">
          {first ? head : null}
          <Load q={q} skeleton="rows" n={8} what="the students">
            {() => null}
          </Load>
        </Screen>
      )}
      {panels}
    </>
  );
}

/** What can be done with the people that were picked. */
function PickedFoot({ picked, onDone, batches, onShare }: { picked: S.Student[]; onDone: () => void; batches: S.BatchInfo[]; onShare: () => void }) {
  const [more, setMore] = React.useState(false);
  const [ask, setAsk] = React.useState<"link" | "papers" | "move" | null>(null);
  const ids = picked.map((s) => s.id);
  const n = picked.length;
  const paused = picked.filter((s) => s.state === "paused");
  const who = n === 1 ? firstOf(picked[0]!.name) : many(n, "student");
  const go = (to: string) => (onDone(), open(to));
  const names = picked.slice(0, 5).map((s) => s.name).join(", ") + (n > 5 ? ` and ${n - 5} more` : "");
  const list = encodeURIComponent(ids.join(","));
  return (
    <>
      <Beside min={7} grow={[3, 2]}>
        <Button icon="message" onPress={() => (onDone(), messageTo(ids))} testID="message-picked">{`Message ${n}`}</Button>
        <Quiet icon="more" onPress={() => setMore(true)} testID="more-picked">
          More
        </Quiet>
      </Beside>
      <Panel open={more} onClose={() => setMore(false)} title={`With ${who}`}>
        <Options
          items={(
            [
              ["key", "Send login link", "Older links stop working", () => setAsk("link")],
              ["lock", "What they can open", "Parts of VIBHA, open or closed", () => go(`/admin/access?who=${list}`)],
              ["bell", "Remind about papers", "A short ready message", () => setAsk("papers")],
              ["certificate", "Give a certificate or badge", "", () => go(`/admin/certificates/give?who=${list}`)],
              ...(n === 1 ? [["clinic", "Give an OPD day", "", () => (focusBatch(picked[0]!.batches[0]?.id, batches.filter((b) => b.state === "running").length), go(`/admin/opd/seat?who=${list}`))]] : []),
              ...(has("move") ? [["people", "Move to another batch", "Cases and first day stay", () => setAsk("move")]] : []),
              ["share", "Share this list", "", onShare],
              ...(paused.length < n ? [["pause", "Pause sign in", "They are signed out at once. Undo is there", () => (onDone(), pause(picked.filter((s) => s.state === "active"), true))]] : []),
              ...(paused.length ? [["play", "Resume sign in", paused.length < n ? `${paused.length} of them are paused` : "", () => (onDone(), pause(paused, false))]] : []),
            ] as [IconName, string, string, () => void][]
          ).map(([icon, title, sub, run]) => ({ icon, title, sub: sub || undefined, onPress: () => (setMore(false), run()) }))}
        />
      </Panel>
      <Confirm
        open={ask === "link"}
        onClose={() => setAsk(null)}
        title={`Send ${many(n, "login link")}?`}
        yes="Send"
        onYes={async () => {
          const ok = await act(
            async () => {
              const r = await studentsApi.loginLinks(ids);
              say(r.left.length ? `${r.sent} sent, ${r.left.length} not yet. Pick them again in a minute: ${picked.filter((s) => r.left.includes(s.id)).slice(0, 3).map((s) => firstOf(s.name)).join(", ")}${r.left.length > 3 ? " and others" : ""}` : `${many(r.sent, "link")} sent`, r.left.length ? 9000 : undefined);
            },
            { changes: "student.edit" },
          );
          if (ok) onDone();
          return ok;
        }}
      >
        {`${names}. Links they already have stop working. This cannot be taken back.`}
      </Confirm>
      <Confirm
        open={ask === "papers"}
        onClose={() => setAsk(null)}
        title={`Remind ${who}?`}
        yes="Remind"
        onYes={() => {
          onDone();
          remind(ids, "papers", who);
        }}
      >
        {`${names}. They read: Your case papers have not arrived yet. Please send them in VIBHA.`}
      </Confirm>
      <MovePanel open={ask === "move"} onClose={() => setAsk(null)} students={picked} batches={batches} onDone={onDone} />
    </>
  );
}

/** From one batch to another: cases and the first day go with them, sessions start new. */
export function MovePanel({ open: on, onClose, students, batches, onDone }: { open: boolean; onClose: () => void; students: S.Student[]; batches: S.BatchInfo[]; onDone?: () => void }) {
  const [to, setTo] = React.useState<string | null>(null);
  const from = students[0]?.batches[0]?.id ?? null;
  const target = batches.find((b) => b.id === to);
  const who = students.length === 1 ? firstOf(students[0]!.name) : many(students.length, "student");
  const run = async () => {
    if (!target) return false;
    const ids = students.map((s) => s.id);
    const ok = await confirmed({
      policy: "student.moveBatch",
      asked: true,
      button: true,
      word: `${who} moved to ${target.name}`,
      note: students.length === 1 ? "They are told" : "All of them are told",
      run: () => studentsApi.move(ids, target.id, from),
      changes: "student.batch",
    });
    if (ok) {
      onClose();
      onDone?.();
    }
    return ok;
  };
  return (
    <Panel open={on} onClose={onClose} title={`Move ${who}`} foot={<Button off={target ? false : "Choose a batch"} onPress={run} icon="people">{`Move to ${target?.name ?? "it"}`}</Button>}>
      <BatchField value={to} onChange={setTo} batches={batches} not={students.length === 1 ? (from ?? undefined) : undefined} testID="move-to" />
      {to ? <T tone="soft">Cases and the first day go along. Sessions start new. OPD days in the old batch become free, and partners are told.</T> : null}
    </Panel>
  );
}

/** The dots or a swipe: more for this one person. */
function OneMore({ s, onClose, may }: { s: S.Student | null; onClose: () => void; may: boolean }) {
  const [last, setLast] = React.useState<S.Student | null>(null);
  if (s && s !== last) setLast(s);
  const p = s ?? last;
  if (!p) return null;
  const items: [IconName, string, string, () => void][] = [
    ...((p.mobile ? [["phone", "Call", p.mobile, () => call(p.mobile!)]] : []) as [IconName, string, string, () => void][]),
    ["message", "Message", "", () => messageTo([p.id])],
    ...((p.mobile ? [["send", "WhatsApp", "", () => write(p.mobile!)]] : []) as [IconName, string, string, () => void][]),
    ...((may && p.state === "active" ? [["bell", "Remind", "Papers or a hello, ready written", () => remind([p.id], p.reasons.some((r) => r.key === "cases") ? "papers" : "quiet", firstOf(p.name))], ["pause", "Pause sign in", "", () => pause([p], true)]] : []) as [IconName, string, string, () => void][]),
    ...((may && p.state === "paused" ? [["play", "Resume sign in", "", () => pause([p], false)]] : []) as [IconName, string, string, () => void][]),
    ...((may && p.state !== "ended" ? [["key", "Send login link", "An older link stops working", () => void sendLink(p)]] : []) as [IconName, string, string, () => void][]),
    ["me", "Open", "Everything about this student", () => open(studentAt(p.id))],
  ];
  return (
    <Panel open={!!s} onClose={onClose} title={p.name}>
      <Options items={items.map(([icon, title, sub, run]) => ({ icon, title, sub: sub || undefined, onPress: () => (onClose(), run()) }))} />
    </Panel>
  );
}

/** Most used first. The others stay behind one word, unless one of them is on. */
const USED: [keyof Filter, string, string][] = [["show", "help", "Needs help"], ["show", "notIn", "Not signed in yet"], ["show", "noOpd", "Not doing OPD"], ["why", "cases", "OPD cases behind"], ["fix", "opdDay", "No OPD day"], ["show", "ended", "Ended"]];
/** One choice in each group, then Show 7 students. */
function FilterPanel({ value, onClose, onShow, count }: { value: Filter; onClose: () => void; onShow: (f: Filter) => void; count: (f: Filter) => number }) {
  const [f, setF] = React.useState(value);
  const n = count(f);
  const has6 = (k: keyof Filter) => f[k] === NO_FILTER[k] || USED.some(([uk, id]) => uk === k && id === f[k]);
  const [all, setAll] = React.useState(() => !(["show", "why", "fix", "order"] as const).every(has6));
  const group = <K extends keyof Filter>(title: string, key: K, list: [NonNullable<Filter[K]>, string][], none: Filter[K]) => (
    <Group title={title}>
      <ChoiceWrap items={list.map(([id, t]) => ({ id: String(id), title: t }))} on={f[key] as string | null} onPick={(id) => setF({ ...f, [key]: f[key] === id ? none : id })} />
    </Group>
  );
  return (
    <Panel
      open
      onClose={onClose}
      title="Filter"
      testID="filter-panel"
      foot={
        <Beside min={7} grow={[2, 3]}>
          <Quiet onPress={() => setF(NO_FILTER)}>Clear</Quiet>
          <Button onPress={() => (onShow(f), onClose())} testID="filter-show">{`Show ${n}`}</Button>
        </Beside>
      }
    >
      {all ? (
        <>
          {group("Show", "show", SHOW, "all")}
          {group("Needs help because", "why", WHY, null)}
          {group("For you to fix", "fix", FIX, null)}
          {group("Order", "order", ORDER, "name")}
        </>
      ) : (
        <>
          <ChoiceWrap items={USED.map(([k, id, t]) => ({ id: `${k}:${id}`, title: t }))} on={USED.map(([k, id]) => `${k}:${id}`).filter((x) => `${x.split(":")[0]}` in f && f[x.split(":")[0] as keyof Filter] === x.split(":")[1])} onPick={(x) => { const [k, id] = x.split(":") as [keyof Filter, string]; setF({ ...NO_FILTER, order: f.order, ...(f[k] === id ? null : { [k]: id }) }); }} />
          <Quiet end="down" onPress={() => setAll(true)} testID="filter-more">
            More choices, and the order
          </Quiet>
        </>
      )}
    </Panel>
  );
}
/** The filter and the three dots at the right of the search. */
const SideBySide = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: "row", alignItems: "center" }}>{children}</View>;
/** Short choices beside each other, going down when they do not fit. */
export function ChoiceWrap({ items, on, onPick }: { /** Four go two and two, three fill one row, so no row ends early. */ items: { id: string; title: string }[]; on: string | readonly string[] | null; onPick: (id: string) => void }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {items.map((x) => (
        <Pill key={x.id} part={items.length === 4 ? "40%" : items.length === 3 && items.every((i) => i.title.length < 12) ? "28%" : undefined} on={Array.isArray(on) ? on.includes(x.id) : x.id === on} title={x.title} onPress={() => onPick(x.id)} />
      ))}
    </View>
  );
}
function Pill({ on, title, onPress, part }: { part?: "40%" | "28%"; on: boolean; title: string; onPress: () => void }) {
  const { c } = useLook();
  return (
    <Press onPress={onPress} role="radio" label={title} state={{ checked: on }} style={{ ...(part ? { flexGrow: 1, flexBasis: part, justifyContent: "center" } : null), flexDirection: "row", alignItems: "center", gap: 7, minHeight: 48, maxWidth: "100%", paddingVertical: 8, paddingHorizontal: 13, borderRadius: 8, backgroundColor: on ? c.blue : c.card, boxShadow: c.shadow }}>
      {on && part !== "28%" ? <Icon name="check" size="small" colour="#ffffff" /> : null}
      <T v="bold" tone={on ? "white" : "ink"} style={{ flexShrink: 1 }}>
        {title}
      </T>
    </Press>
  );
}

/** The batches: pick one for the list, or open its page with the arrow. */
function BatchPanel({ open: on, onClose, batches, on: value, onPick, may, all, everyone }: { open: boolean; onClose: () => void; batches: S.BatchInfo[]; on: string | null; onPick: (id: string | null) => void; may: boolean; all: S.Student[]; everyone: string }) {
  const [old, setOld] = React.useState(false);
  const run = batches.filter((b) => b.state !== "ended" && !b.hidden);
  const rest = batches.filter((b) => b.state === "ended" || b.hidden);
  const take = (id: string | null) => (onPick(id), onClose());
  const line = (b: S.BatchInfo) => (
    <Row
      key={b.id}
      icon="people"
      title={b.name}
      sub={batchLine(b)}
      picked={b.id === value ? true : undefined}
      onPress={() => take(b.id)}
      end={<Round icon="next" label={`Open ${b.name}`} onPress={() => (onClose(), open(`/admin/batch/${b.id}`))} testID={`batch-open-${b.id}`} />}
      testID={`batch-${b.id}`}
    />
  );
  return (
    <Panel open={on} onClose={onClose} title="Which batch?">
      <Row icon="people" title={everyone} sub={many(all.filter((s) => s.state !== "ended").length, "student")} picked={value === null ? true : undefined} onPress={() => take(null)} testID="batch-all" />
      {run.map(line)}
      {rest.length ? old ? <Group title="Ended or hidden">{rest.map(line)}</Group> : <Quiet end="down" onPress={() => setOld(true)}>{`Ended or hidden (${rest.length})`}</Quiet> : null}
      {may ? (
        <Quiet icon="plus" onPress={() => (onClose(), open("/admin/batches?make=1"))} testID="batch-make">
          Make a batch
        </Quiet>
      ) : null}
    </Panel>
  );
}
export function batchLine(b: S.BatchInfo): string {
  const size = many(b.size, "student");
  if (b.state === "ended") return `${size}. Ended${b.ends ? ` ${dayWords(b.ends, true)}` : ""}`;
  if (b.state === "soon") return `${size}. Starts${b.starts ? ` ${dayWords(b.starts, true)}` : " soon"}`;
  return `${size}${b.ends ? `. Until ${dayWords(b.ends, true)}` : ""}`;
}

/** Every batch on one page, from More. */
export function BatchesPage() {
  const q = useBatchList();
  const may = useCanWrite();
  const make = useParam("make");
  const [on, setOn] = React.useState(!!make);
  const run = (q.data ?? []).filter((b) => b.state !== "ended");
  const rest = (q.data ?? []).filter((b) => b.state === "ended");
  const row = (b: S.BatchInfo) => <Row key={b.id} icon="people" title={b.name} sub={`${batchLine(b)}${b.hidden ? ". Hidden from your lists" : ""}`} to={`/admin/batch/${b.id}`} />;
  return (
    <>
      <Screen title="Batches" under={q.data ? `${many(run.length, "batch runs", "batches run")} now` : undefined} back="/admin/more" onRefresh={q.refetch} dock={may ? <Button icon="plus" onPress={() => setOn(true)}>Make a batch</Button> : undefined}>
        <LookOnly />
        <Load q={q} what="the batches" empty={<Empty title="No batches yet">Make the first one, then add students to it.</Empty>}>
          {() => (
            <>
              {run.map(row)}
              {rest.length ? <Group title="Ended">{rest.map(row)}</Group> : null}
            </>
          )}
        </Load>
      </Screen>
      {on ? <BatchForm onClose={() => setOn(false)} onMade={(id) => (setOn(false), open(`/admin/batch/${id}`))} /> : null}
    </>
  );
}
