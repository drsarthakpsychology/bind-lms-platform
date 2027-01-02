import * as React from "react";

import { CAN, opd, usePapers, useSeats, type CaseRow, type PaperFilter } from "@/next/api/opd";
import { Badge, Button, Confirm, Counter, Empty, ErrorBox, Field, FilterButton, open, openTab, Options, Panel, Picker, Quiet, Round, Row, Rows, Screen, Search, Showing, Skeleton, SwipeRow, T, Tick, Updated } from "@/next/kit";
import { EarlierDecisions } from "@/next/clinic/earlier";
import { todayOf, useClock } from "./clock";
import { act, Face, lookOnly, Reach, send, sure, useBatchTop } from "./parts";
import { ago, apart, caseWords, count, first, near, paperHref, short } from "./words";

const FILTERS: { id: PaperFilter; title: string; sub: string; tone: "word" | "careful" | "good" | "plain" }[] = [
  { id: "read", title: "To read", sub: "Sent, waiting for you", tone: "word" },
  { id: "missing", title: "Paper missing", sub: "The OPD is over, nothing was sent", tone: "careful" },
  { id: "back", title: "Sent back", sub: "They send the whole PDF again", tone: "careful" },
  { id: "reflection", title: "Reflection missing", sub: "Accepted, but nothing written yet", tone: "careful" },
  { id: "accepted", title: "Accepted", sub: "Papers and reflection are there", tone: "good" },
  { id: "late", title: "Written late", sub: "Complete, but after the last day", tone: "plain" },
];
const ORDER: PaperFilter[] = ["read", "missing", "back", "reflection", "accepted", "late"];
const nameOf = (f: PaperFilter) => FILTERS.find((x) => x.id === f)!;

/** Find any case, its papers and its reflection. */
export function PapersPage({ show }: { show?: string }) {
  const q = usePapers();
  const top = useBatchTop();
  const now = useClock();
  const today = todayOf(now);
  const [filter, setFilter] = React.useState<PaperFilter | null>(() => (FILTERS.some((f) => f.id === show) ? (show as PaperFilter) : null));
  const [find, setFind] = React.useState("");
  const [panel, setPanel] = React.useState<"filter" | "more" | "add" | "all" | null>(null);
  const [one, setOne] = React.useState<CaseRow | null>(null);
  const [shown, setShown] = React.useState(30);
  const rows = q.data?.rows ?? [];
  const of = (f: PaperFilter) => rows.filter((r) => r.state === f);
  const waiting = of("read").sort((a, b) => (a.sentAt ?? "").localeCompare(b.sentAt ?? ""));
  const f = find.trim().toLowerCase();
  const open1 = rows.filter((r) => ["read", "missing", "back", "reflection"].includes(r.state));
  const list0 = (filter ? of(filter) : f ? rows : open1).filter((r) => !f || r.name.toLowerCase().includes(f));
  // Oldest first for what waits; the newest first for what is done.
  const done = filter === "accepted" || filter === "late" || (!!f && !filter);
  const list = [...list0].sort((a, b) => (done ? b.date.localeCompare(a.date) : ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || a.date.localeCompare(b.date)));
  const remind = (r: CaseRow[]) => send(() => opd.remindPapers(r), "message.send");
  const news = !q.data ? undefined : waiting.length ? `${count(waiting.length, "paper")} to read` : "Every paper is read";
  const can = top.canWrite && (q.data?.canWrite ?? true);

  const row = (r: CaseRow) => {
    const n = nameOf(r.state);
    const sub = [near(r.date, today), r.half, r.state === "read" && r.sentAt ? `sent ${ago(r.sentAt, now)}` : r.state === "missing" ? missingWords(r, today) : ""].filter(Boolean).join(", ");
    const words = r.noCase && r.state !== "back" ? ["Went, got no case", r.noCase.note].filter(Boolean).join(": ") : r.state === "back" ? r.backNote : (filter === "accepted" || filter === "late") && r.reflectionText ? `“${/^[\s\S]*?\.(?=\s)/.exec(r.reflectionText)?.[0] ?? r.reflectionText}”` : null;
    const body = (
      <Row
        lead={<Face name={r.name} photo={r.photo} />}
        title={r.name}
        sub={sub}
        more={
          words || r.same ? (
            <>
              {r.same ? <T v="small" tone="careful">{r.same}</T> : null}
              {words ? <T v="small">{words}</T> : null}
            </>
          ) : undefined
        }
        // The title above the rows says the rest of them: missing, sent back, reflection.
        end={
          done || r.state === "read" ? (
            <Badge tone={n.tone === "plain" ? "plain" : n.tone} icon={r.state === "read" ? "eye" : r.state === "back" ? "undo" : r.state === "reflection" ? "pen" : r.state === "missing" ? "paper" : undefined}>
              {r.state === "read" ? (r.noCase ? "No case" : caseWords(r.caseNos) || "Read") : r.state === "missing" ? "Missing" : r.state === "back" ? "Sent back" : r.state === "reflection" ? "Reflection" : r.state === "late" ? "Late" : "Accepted"}
            </Badge>
          ) : undefined
        }
        testID={`paper-${r.id}`}
        onPress={() => (r.state === "read" && r.paperId ? open(paperHref(r.paperId, r.name)) : setOne(r))}
      />
    );
    return can && r.state === "missing" ? (
      <SwipeRow noDots more={{ word: "Remind", run: () => setOne(r) }}>
        {body}
      </SwipeRow>
    ) : (
      body
    );
  };
  const nudgeable = list.filter((r) => r.state === "missing" || r.state === "reflection");
  return (
    <>
      <Screen
        title="Case papers"
        under={news}
        over={top.over}
        onOver={top.onOver}
        back="/admin/opd"
        side={can ? <Round icon="more" label="More" onPress={() => setPanel("more")} testID="papers-more" /> : undefined}
        onRefresh={() => q.refetch()}
        testID="page-papers"
        dock={waiting.length && can && (!filter || filter === "read") && !f ? <Button icon="eye" onPress={() => open(paperHref(waiting[0]!.paperId, waiting[0]!.name, true))} testID="papers-read">{waiting.length === 1 ? "Read the paper" : "Read papers"}</Button> : undefined}
        list={
          <Rows
            data={q.data ? list.slice(0, shown) : []}
            keyOf={(r) => r.id}
            row={row}
            group={(r) => (done ? short(r.date) : nameOf(r.state).title)}
            onEnd={() => setShown((n) => (n < list.length ? n + 30 : n))}
            head={
              <>
                {lookOnly(top.o)}
                <Search value={find} onChange={setFind} side={<FilterButton on={filter ? 1 : 0} onPress={() => setPanel("filter")} />} />
                {filter ? <Showing onClear={() => setFilter(null)}>{`Showing ${nameOf(filter).title.toLowerCase()}, ${list.length}`}</Showing> : null}
                {q.data ? <Updated at={q.dataUpdatedAt} /> : q.isError ? <ErrorBox what="the case papers" error={q.error} onRetry={() => q.refetch()} /> : <Skeleton kind="rows" n={6} />}
                {can && filter && ["missing", "reflection"].includes(filter) && nudgeable.length > 1 ? <Quiet icon="bell" onPress={() => setPanel("all")} testID="remind-all">{`Remind all ${nudgeable.length}`}</Quiet> : null}
              </>
            }
            empty={!q.data ? undefined : f ? <T tone="soft">{`Nobody is called ${find}.`}</T> : rows.length ? <Empty title={filter ? `Nothing is ${nameOf(filter).title.toLowerCase()}` : "Nothing waits"} button={filter ? "Show all" : undefined} onPress={() => setFilter(null)}>{filter ? undefined : "New papers come here as soon as they are sent."}</Empty> : <Empty title="No papers yet" button="See the next OPD" onPress={() => openTab("/admin/opd")}>They arrive after the first OPD.</Empty>}
          />
        }
      />
      {top.panel}
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show only" testID="papers-filter">
        {FILTERS.filter((x) => CAN.reflections || (x.id !== "reflection" && x.id !== "late")).map((x) => (
          <Row key={x.id} title={x.title} sub={x.sub} picked={filter === x.id} end={<T v="num">{String(of(x.id).length)}</T>} onPress={() => { setFilter(filter === x.id ? null : x.id); setShown(30); setPanel(null); }} testID={`filter-${x.id}`} />
        ))}
      </Panel>
      <Panel open={panel === "more"} onClose={() => setPanel(null)} title="More">
        <Options items={[{ icon: "plus", title: "Add a case done outside", sub: "Seen in another clinic, or before this app", onPress: () => setPanel("add"), testID: "papers-add" }, { icon: "settings", title: "When to remind", sub: "Days, and what the messages say", onPress: () => { setPanel(null); open("/admin/opd/settings"); } }]} />
      </Panel>
      <Confirm open={panel === "all"} onClose={() => setPanel(null)} title={`Remind ${nudgeable.length} students?`} yes={`Remind ${nudgeable.length}`} onYes={() => remind(nudgeable)}>
        Each gets a message with a sound now.
      </Confirm>
      <AddOutside open={panel === "add"} close={() => setPanel(null)} />
      <OneCase r={one} close={() => setOne(null)} can={can} remind={remind} today={today} />
    </>
  );
}
function missingWords(r: CaseRow, today: string): string {
  const late = r.daysLate ? `${count(r.daysLate, "day")} late` : apart(r.date, today) < 2 ? "" : `${apart(r.date, today)} days ago`;
  return [late, r.reminded ? `reminded ${r.reminded === 1 ? "once" : `${r.reminded} times`}` : ""].filter(Boolean).join(", ");
}

function OneCase({ r, close, can, remind, today }: { r: CaseRow | null; close: () => void; can: boolean; remind: (r: CaseRow[]) => Promise<boolean>; today: string }) {
  const [last, setLast] = React.useState<CaseRow | null>(null);
  if (r && r !== last) setLast(r);
  const x = r ?? last;
  if (!x) return null;
  const name = first(x.name);
  const nag = x.state === "missing" || x.state === "reflection" || x.state === "back";
  const decided = x.state === "back" || x.state === "accepted" || x.state === "late" || x.state === "reflection";
  const more = (days: number) => {
    close();
    act({ policy: "opd.small", word: `${count(days, "more day")} for ${name}`, note: `${name} is told`, run: () => opd.moreTime(x, days), changes: "papers.sendBack" });
  };
  return (
    <Panel
      open={!!r}
      onClose={close}
      title={x.name}
      testID="sheet-case"
      gap={10}
      foot={
        nag && can ? (
          <Button icon="bell" needsNet done="Reminded" onPress={async () => { const ok = await remind([x]); if (ok) close(); return ok; }} testID="case-remind">
            {`Remind ${name}`}
          </Button>
        ) : x.paperId && !x.noCase ? (
          <Button icon="eye" onPress={() => { close(); open(paperHref(x.paperId, x.name)); }} testID="case-open">Open the papers</Button>
        ) : undefined
      }
    >
      <T>{[caseWords(x.caseNos), `${near(x.date, today)}, ${x.half}`].filter(Boolean).join(". ")}</T>
      {x.state === "missing" ? <T tone="careful" v="bold">{["No papers yet", missingWords(x, today)].filter(Boolean).join(", ")}</T> : null}
      {x.noCase ? <T>{["Went, got no case", x.noCase.note].filter(Boolean).join(": ")}</T> : null}
      {x.same ? <T tone="careful">{x.same}</T> : null}
      {x.state === "back" ? <T>{`Sent back: ${x.backNote ?? "no reason written"}. ${name} has not sent it again.`}</T> : null}
      {x.reflectionText ? <T v="read">{x.reflectionText}</T> : CAN.reflections && (x.state === "reflection" || x.state === "read") ? <T tone="soft">The reflection is not written yet.</T> : null}
      <EarlierDecisions list={x.earlier} testID="case-earlier" />
      {nag ? <Reach userId={x.userId} phone={x.phone} name={name} /> : null}
      <Options
        items={[
          ...(can && CAN.moreTime && x.state === "missing" ? [{ icon: "clock" as const, title: "2 more days", onPress: () => more(2), testID: "case-more" }, { icon: "calendar" as const, title: "A week more", onPress: () => more(7) }] : []),
          ...(nag && x.paperId && !x.noCase ? [{ icon: "eye" as const, title: "Open the papers", onPress: () => { close(); open(paperHref(x.paperId, x.name)); } }] : []),
          ...(can && decided && x.paperId ? [{ icon: "undo" as const, title: "Take back the decision", sub: x.state === "back" ? `${name} does not have to send it again` : "The cases and that day do not count until you accept again", onPress: () => { close(); void sure({ policy: "opd.save", word: `Taken back for ${name}`, note: "The papers wait for you again", run: () => opd.takeBackPaper(x), changes: "papers.accept" }); }, testID: "case-take-back" }] : []),
          { icon: "me", title: `All cases of ${name}`, onPress: () => { close(); open(`/admin/student/${x.userId}/cases`); } },
        ]}
      />
    </Panel>
  );
}

function AddOutside({ open: on, close }: { open: boolean; close: () => void }) {
  const q = useSeats(on);
  const [who, setWho] = React.useState<string | null>(null);
  const [n, setN] = React.useState(1);
  const [note, setNote] = React.useState("");
  const [seen, setSeen] = React.useState(true);
  const people = q.data?.people ?? [];
  const p = people.find((x) => x.id === who);
  const go = async () => {
    if (!who || !p) return false;
    const ok = await sure({ policy: "opd.save", button: true, word: `${count(n, "case")} for ${first(p.name)}`, note: seen ? "Counted now" : "It counts when the papers are accepted", run: () => opd.addOutside(who, n, note.trim(), seen), changes: "papers.accept" });
    if (!ok) return false;
    close();
    setWho(null);
    setNote("");
    setN(1);
    return true;
  };
  return (
    <Panel open={on} onClose={close} title="A case done outside" testID="sheet-outside" foot={<Button icon="plus" off={who ? false : "Choose a student"} onPress={go} testID="outside-add">{p ? `Add ${count(n, "case")} for ${first(p.name)}` : "Add"}</Button>}>
      <Picker label="Student" value={who} options={people.map((x) => ({ id: x.id, title: x.name, sub: `${x.done} of ${x.need} cases` }))} onChange={setWho} empty="Choose a student" testID="outside-who" />
      <Counter label="Cases" value={n} min={1} max={Math.max(1, p ? p.need - p.done : 8)} onChange={setN} />
      <Field label="Note" hint="Where it was" value={note} onChange={setNote} max={200} help="No patient name." />
      <Tick on={seen} onPress={() => setSeen(!seen)} title="A teacher has seen it" sub={seen ? "It counts now" : "The student sends the papers first"} />
    </Panel>
  );
}
