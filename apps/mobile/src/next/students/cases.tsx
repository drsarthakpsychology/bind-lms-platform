import * as React from "react";
import { View } from "react-native";

import type * as S from "../api/students";
import { patchOne, studentsApi, useCanWrite, useStudent, useStudentCases } from "../api/students";
import { at as atIndia } from "./time";
import { Badge, Blocks, Button, Card, Counter, DateField, dayWords, Empty, Field, later, Load, open, Panel, Quiet, Round, Row, Screen, Showing, T, todayIn } from "../kit";
import { ago, firstOf, many } from "./logic";
import { ChoiceWrap } from "./list";
import { act, LookOnly, ReasonPanel, remind, Some, studentAt, useId } from "./parts";

type Kind = "all" | "read" | "papers" | "reflection";
const KINDS: { id: Kind; title: string }[] = [{ id: "all", title: "All" }, { id: "read", title: "To read" }, { id: "papers", title: "Papers missing" }, { id: "reflection", title: "Reflection missing" }];
const complete = (c: S.CaseRow) => c.papers === "accepted" && (!c.reflection || c.reflection.state === "written");
const written = (c: S.CaseRow) => c.reflection?.state === "written";
const PAPERS: Record<S.CaseRow["papers"], string> = { missing: "Papers missing", sent: "Papers wait for you", accepted: "Papers accepted", back: "Sent back" };
const reflection = (c: S.CaseRow): string => {
  const r = c.reflection;
  if (!r) return "";
  if (r.state === "written") return `Reflection written${r.late ? ", late" : ""}`;
  return r.state === "late" ? `Reflection ${many(Math.max(1, Math.round((Date.parse(todayIn()) - Date.parse(r.due)) / 86_400_000)), "day")} late` : `Reflection due ${dayWords(r.due).split(" ")[0]}`;
};

/** S4. Each case with its papers and its reflection. The reflection can only be read. */
export default function CasesPage() {
  const id = useId();
  const who = useStudent(id).data;
  const q = useStudentCases(id);
  const may = useCanWrite();
  const [kind, setKind] = React.useState<Kind>("all");
  const [panel, setPanel] = React.useState<"filter" | "add" | null>(null);
  const [one, setOne] = React.useState<string | null>(null);
  const d = q.data;
  const read = d?.rows.filter((c) => c.papers === "sent" && !c.off) ?? [];
  const missing = d?.rows.filter((c) => c.papers === "missing" && !c.off) ?? [];
  const shown = (d?.rows ?? []).filter((c) => (kind === "read" ? c.papers === "sent" : kind === "papers" ? c.papers === "missing" : kind === "reflection" ? c.reflection && c.reflection.state !== "written" : true));
  const need = kind === "all" ? shown.filter((c) => read.includes(c) || missing.includes(c)) : [];
  const rest = shown.filter((c) => !need.includes(c));
  const line = (c: S.CaseRow) => (
    <Row
      key={c.id}
      icon={c.off ? "cross" : c.papers === "sent" ? "eye" : c.papers === "missing" ? "late" : "paper"}
      tone={c.off ? "soft" : c.papers === "missing" || c.papers === "back" ? "careful" : complete(c) ? "good" : undefined}
      title={`Case ${c.n}${c.name ? `: ${c.name}` : ""}`}
      sub={`${dayWords(c.date, true)}. ${c.off ? "Marked not done" : c.offline ? "Done offline" : [PAPERS[c.papers], written(c) ? reflection(c).replace(/^R/, "r") : ""].filter(Boolean).join(", ")}`}
      more={c.off || c.offline || written(c) ? undefined : c.reflection ? <Badge tone={c.reflection.state === "late" ? "careful" : "plain"} icon="pen">{reflection(c)}</Badge> : undefined}
      onPress={() => setOne(c.id)}
      testID={`case-${c.id}`}
    />
  );
  const howFar = !d ? undefined : `${d.done} of ${d.asked} cases done${d.extra ? `, and ${d.extra} extra` : ""}`;
  return (
    <>
      <Screen
        title="Cases"
        over={who?.name}
        back={studentAt(id)}
        onRefresh={q.refetch}
        side={
          d ? (
            <>
              {d.rows.length > 1 ? <Round icon="filter" label="Filter" dot={kind !== "all"} onPress={() => setPanel("filter")} testID="filter" /> : null}
              {may ? <Round icon="plus" label="Add cases done offline" onPress={() => setPanel("add")} testID="case-add" /> : null}
            </>
          ) : undefined
        }
        under={d ? [howFar, read.length ? `${read.length} to read` : "", missing.length ? `${missing.length} missing` : ""].filter(Boolean).join(". ") : undefined}
        dock={may && read[0]?.paperId ? <Button icon="eye" onPress={() => open(`/admin/paper/${encodeURIComponent(read[read.length - 1]!.paperId!)}${who ? `?name=${encodeURIComponent(who.name)}` : ""}`)} testID="read">Read the papers</Button> : undefined}
        testID="student-cases"
      >
        <LookOnly />
        <Load q={q} what="the cases">
          {(x) => (
            <>
              {need.map(line)}
              {missing.length && kind === "all" && may && who ? (
                <Quiet icon="bell" onPress={() => remind([id], "papers", firstOf(who.name))}>
                  {`Remind ${firstOf(who.name)} about the papers`}
                </Quiet>
              ) : null}
              {kind === "all" && x.rows.length ? (
                <Card gap={8}>
                  <Blocks of={x.asked + x.extra} done={Math.min(x.done, x.asked + x.extra)} sent={read.length ? x.done + 1 : undefined} onPress={(n) => setOne(x.rows.find((c) => c.n === n)?.id ?? null)} />
                </Card>
              ) : null}
              {kind !== "all" ? <Showing onClear={() => setKind("all")}>{`Showing ${KINDS.find((k) => k.id === kind)!.title.toLowerCase()}`}</Showing> : null}
              {!x.rows.length ? <Empty title="No cases yet">{who?.nextOpd ? `The first comes with their OPD on ${dayWords(who.nextOpd.date)}.` : "The first comes with their first OPD day."}</Empty> : !shown.length ? <Empty title="Nothing here" button="Show all" onPress={() => setKind("all")} pose={null} /> : null}
              <Some items={rest} n={10} word={(n) => `Show all ${n}`}>
                {line}
              </Some>
            </>
          )}
        </Load>
      </Screen>
      <Panel open={panel === "filter"} onClose={() => setPanel(null)} title="Show">
        <ChoiceWrap items={KINDS} on={kind} onPick={(k) => (setKind(k as Kind), setPanel(null))} />
      </Panel>
      {panel === "add" ? <OfflinePanel id={id} batch={d?.batchId ?? ""} onClose={() => setPanel(null)} /> : null}
      <CasePanel id={id} c={d?.rows.find((c) => c.id === one) ?? null} may={may} first={who ? firstOf(who.name) : "They"} onClose={() => setOne(null)} />
    </>
  );
}

function CasePanel({ id, c, may, first, onClose }: { id: string; c: S.CaseRow | null; may: boolean; first: string; onClose: () => void }) {
  const [last, setLast] = React.useState<S.CaseRow | null>(null);
  const [edit, setEdit] = React.useState(false);
  const [off, setOff] = React.useState(false);
  if (c && c !== last) {
    if (c.id !== last?.id) setEdit(false);
    setLast(c);
  }
  const x = c ?? last;
  if (!x) return null;
  const r = x.reflection;
  const set = (b: { off: string | null }, word: string) => {
    let back = () => {};
    onClose();
    later({ policy: "case.off", word, keep: [{ method: "PATCH", path: `/clinic/admin/opd/cases/${encodeURIComponent(x.id)}`, body: { void: b.off !== null, ...(b.off ? { reason: b.off } : {}) } }], show: () => (back = patchOne<S.StudentCases>({ cases: id }, (o) => ({ ...o, done: Math.max(0, o.done + (x.papers === "accepted" ? (b.off ? -1 : 1) : 0)), rows: o.rows.map((y) => (y.id === x.id ? { ...y, off: b.off } : y)) }))), back: () => back(), run: () => studentsApi.changeCase(id, x.id, b), changes: ["papers.accept"] });
  };
  return (
    <>
      <Panel open={!!c} onClose={onClose} title={edit ? `Change case ${x.n}` : `Case ${x.n}${x.name ? `: ${x.name}` : ""}`} testID="case-panel">
        {edit ? (
          <EditCase id={id} c={x} onDone={() => setEdit(false)} />
        ) : (
          <View style={{ gap: 12 }}>
            <Card gap={6}>
              <T v="small">{`${dayWords(x.date)}${x.pages ? `, ${many(x.pages, "page")}` : ""}`}</T>
              <T v="bold" tone={x.papers === "accepted" ? "good" : x.papers === "sent" ? "word" : "careful"}>
                {x.off ? "Marked not done" : x.offline ? "Done offline, checked by you" : PAPERS[x.papers]}
              </T>
              {x.off ? <T tone="soft">{x.off}</T> : null}
              {x.remark ? <T tone="soft">{x.remark}</T> : null}
              {x.paperId ? (
                <Quiet icon="paper" onPress={() => (onClose(), open(`/admin/paper/${encodeURIComponent(x.paperId!)}?name=${encodeURIComponent(first)}`))} testID="case-pdf">
                  {x.papers === "sent" ? "Read the papers" : "Open the PDF"}
                </Quiet>
              ) : null}
            </Card>
            {r ? (
              <Card gap={8} testID="reflection">
                <T v="label">Reflection</T>
                <T v="bold">{r.question}</T>
                {r.text ? <T v="read">{r.text}</T> : <T tone={r.state === "late" ? "careful" : "soft"}>{r.state === "late" ? `Not written, ${ago(r.due)} it was due` : `Not written yet, due on ${dayWords(r.due)}`}</T>}
                {r.at ? <T v="small">{`${first} wrote it on ${dayWords(atIndia(r.at))}${r.late ? ", late" : ""}`}</T> : null}
              </Card>
            ) : null}
            {may ? (
              <View style={{ gap: 8 }}>
                <Row icon="pen" title="Change date or name" onPress={() => setEdit(true)} />
                {x.off ? <Row icon="check" title="Count it again" onPress={() => set({ off: null }, `Case ${x.n} counts again`)} /> : <Row icon="cross" tone="problem" title="Mark not done" sub="Asks for a reason" onPress={() => setOff(true)} testID="case-off" />}
              </View>
            ) : null}
          </View>
        )}
      </Panel>
      <ReasonPanel open={off} onClose={() => setOff(false)} title={`Case ${x.n} does not count?`} label="Why" help={`${first} reads this.`} yes="Mark not done" onYes={(w) => set({ off: w }, `Case ${x.n} does not count`)} />
    </>
  );
}
function EditCase({ id, c, onDone }: { id: string; c: S.CaseRow; onDone: () => void }) {
  const [date, setDate] = React.useState(c.date);
  const [name, setName] = React.useState(c.name ?? "");
  return (
    <View style={{ gap: 12 }}>
      <DateField label="The day" value={date} onChange={setDate} to={todayIn()} />
      <Field label="A name for the case" help="Never the patient’s name." value={name} onChange={setName} hint="Low mood, a mother of two" max={80} />
      <Button
        icon="check"
        off={date === c.date && name === (c.name ?? "") ? "Nothing changed" : false}
        onPress={async () => {
          const ok = await act(() => studentsApi.changeCase(id, c.id, { date, name: name.trim() }), { done: "Saved", changes: "papers.accept" });
          if (ok) onDone();
          return ok;
        }}
      >
        Save
      </Button>
    </View>
  );
}

function OfflinePanel({ id, batch, onClose }: { id: string; batch: string; onClose: () => void }) {
  const [n, setN] = React.useState(1);
  const [date, setDate] = React.useState<string | null>(null);
  const [by, setBy] = React.useState("");
  const [note, setNote] = React.useState("");
  return (
    <Panel
      open
      onClose={onClose}
      title="Cases done offline"
      foot={
        <Button
          icon="plus"
          off={date ? false : "Choose the day"}
          onPress={async () => {
            const ok = await act(() => studentsApi.addOffline(id, { count: n, date: date!, by: by.trim(), remark: note.trim() }, batch), { done: `${many(n, "case")} added`, changes: "papers.accept" });
            if (ok) onClose();
            return ok;
          }}
        >
          {`Add ${many(n, "case")}`}
        </Button>
      }
    >
      <T tone="soft">For cases that were seen without VIBHA. They count at once and need no PDF.</T>
      <Counter label="How many" value={n} min={1} max={8} onChange={setN} />
      <DateField label="On which day" value={date} onChange={setDate} to={todayIn()} />
      <Field label="Who checked it" value={by} onChange={setBy} hint="Can stay empty" max={80} />
      <Field label="Remark" value={note} onChange={setNote} hint="Can stay empty" max={200} />
    </Panel>
  );
}
