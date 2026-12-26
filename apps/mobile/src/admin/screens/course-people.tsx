/**
 * People in one course, on the phone: who is in it, which cohort each one is
 * in, enrol (one or many, straight into a cohort), move between the course's
 * cohorts, take out of a cohort, remove from the course, and make a new
 * cohort. Every change runs the website's own people actions and shows Undo
 * instead of asking first. A View Admin reads only.
 */
import { Check, Plus } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Button, Field, Row, RowsSkeleton, screenList, Sheet, T } from "@/ds";
import { space, useTheme } from "@/theme";
import { useAdminAction } from "../api";
import type { CourseMembershipKept, CoursePeopleCohort, CoursePeopleData, CoursePeopleResult, CoursePersonRow } from "../contract";
import { FilterChips, Loaded, MoreRows, Notice, OptionRow, Quiet, SearchBox, SmallButton } from "../kit";
import { cohortNameProblem, opsCalls, useCoursePeople } from "../ops";
import { useAdminRole } from "../role";
import { ControlSwitch, EmptyState, ListRow, Panel } from "../ui";

type Undo = { line: string; undo: () => Promise<unknown> };
type Tab = "in" | "out";

const label = (p: CoursePersonRow) => p.name?.trim() || p.email || "Student";

/** The cohort words under a person's name. Pure, so it is tested. */
export function cohortLine(p: CoursePersonRow, cohorts: readonly CoursePeopleCohort[]): string {
  const names = p.cohortIds.map((id) => cohorts.find((c) => c.id === id)?.name).filter(Boolean);
  if (!p.enrolled) return p.email;
  return [p.email, names.length ? names.join(", ") : "No batch"].filter(Boolean).join(" · ");
}

/** People on one tab, matching the search (name or email). Pure. */
export function peopleShown(people: readonly CoursePersonRow[], tab: Tab, search: string): CoursePersonRow[] {
  const s = search.trim().toLowerCase();
  return people.filter((p) => (tab === "in" ? p.enrolled : !p.enrolled) && (!s || p.email.toLowerCase().includes(s) || (p.name ?? "").toLowerCase().includes(s)));
}

/**
 * What picking cohort `to` does for a student: move out of their only cohort
 * of this course, or just add when they are in none (or in several, where a
 * move would be a guess). Pure, so it is tested.
 */
export function cohortPick(p: CoursePersonRow, to: string): { action: "move"; from: string } | { action: "add" } | null {
  if (p.cohortIds.includes(to)) return null;
  return p.cohortIds.length === 1 ? { action: "move", from: p.cohortIds[0]! } : { action: "add" };
}

/** What batch `id` held when they left it, ready to send back on Undo. Nothing from an older website. */
export function keptFor(was: CoursePeopleResult["was"], id: string): { was?: CourseMembershipKept } {
  const k = was?.find((w) => w.cohortId === id);
  return k ? { was: { addedAt: k.addedAt, addedBy: k.addedBy, ...(k.firstDay ? { firstDay: k.firstDay } : {}) } } : {};
}

const running = (cohorts: readonly CoursePeopleCohort[]) => cohorts.filter((c) => c.status !== "ended");

function CohortChoice({ cohorts, value, onChange, testID }: { cohorts: readonly CoursePeopleCohort[]; value: string; onChange: (v: string) => void; testID: string }) {
  if (!running(cohorts).length) return null;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Batch" style={{ gap: space[1] }} testID={testID}>
      <T v="bodyStrong">Batch</T>
      <OptionRow label="No batch" on={!value} onPress={() => onChange("")} testID={`${testID}-none`} />
      {running(cohorts).map((c) => (
        <OptionRow key={c.id} label={c.name} meta={c.status === "active" ? "Running" : "Starting soon"} on={value === c.id} onPress={() => onChange(c.id)} testID={`${testID}-${c.id}`} />
      ))}
    </View>
  );
}

/* ------------------------------------------------------------ one person */

function PersonView({ courseId, person, data, onBack, onUndo }: { courseId: string; person: CoursePersonRow; data: CoursePeopleData; onBack: () => void; onUndo: (u: Undo) => void }) {
  const { viewOnly } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [target, setTarget] = React.useState("");
  const name = label(person);
  const nameOf = (id: string) => data.cohorts.find((c) => c.id === id)?.name ?? "the batch";

  const pickCohort = async (to: string) => {
    const how = cohortPick(person, to);
    if (!how) return;
    if (how.action === "move") {
      const r = await run("course", () => opsCalls.coursePeople(courseId, { action: "move", userId: person.id, from: how.from, to }), { tag: `cohort-${to}` });
      if (r) onUndo({ line: `${name} moved to ${nameOf(to)}`, undo: () => opsCalls.coursePeople(courseId, { action: "move", userId: person.id, from: to, to: how.from }) });
    } else {
      const r = await run("course", () => opsCalls.coursePeople(courseId, { action: "cohort", userId: person.id, cohortId: to, op: "add" }), { tag: `cohort-${to}` });
      if (r) onUndo({ line: `${name} added to ${nameOf(to)}`, undo: () => opsCalls.coursePeople(courseId, { action: "cohort", userId: person.id, cohortId: to, op: "remove" }) });
    }
  };
  const leaveCohort = async (id: string) => {
    const r = await run("course", () => opsCalls.coursePeople(courseId, { action: "cohort", userId: person.id, cohortId: id, op: "remove" }), { tag: `leave-${id}` });
    if (r) onUndo({ line: `${name} taken out of ${nameOf(id)}`, undo: () => opsCalls.coursePeople(courseId, { action: "cohort", userId: person.id, cohortId: id, op: "add", ...keptFor(r.was, id) }) });
  };
  const removeFromCourse = async () => {
    const r = await run("course", () => opsCalls.coursePeople(courseId, { action: "unenroll", userId: person.id }), { tag: "unenroll" });
    if (!r) return;
    const back = r.cohortIds ?? [];
    onUndo({
      line: `${name} removed from the course`,
      undo: async () => {
        await opsCalls.coursePeople(courseId, { action: "enroll", userIds: [person.id], cohortId: null });
        for (const id of back) await opsCalls.coursePeople(courseId, { action: "cohort", userId: person.id, cohortId: id, op: "add", ...keptFor(r.was, id) });
      },
    });
    onBack();
  };
  const enroll = async () => {
    const r = await run("course", () => opsCalls.coursePeople(courseId, { action: "enroll", userIds: [person.id], cohortId: target || null }), { tag: "enroll-one" });
    if (r) onUndo({ line: `${name} added to the course`, undo: () => opsCalls.coursePeople(courseId, { action: "unenroll", userId: person.id }) });
  };

  return (
    <View style={{ gap: space[4] }} testID="people-person">
      <View>
        <T v="h3">{name}</T>
        {person.name ? <T v="small" tone="muted">{person.email}</T> : null}
      </View>
      {person.enrolled ? (
        <>
          {data.cohortsReady && data.cohorts.length ? (
            <View accessibilityRole="radiogroup" accessibilityLabel={`${name}: cohort`} style={{ gap: space[1] }}>
              <T v="bodyStrong">Batch</T>
              {data.cohorts.map((c) => {
                const on = person.cohortIds.includes(c.id);
                const ended = c.status === "ended";
                return (
                  <View key={c.id} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <OptionRow label={c.name} meta={ended ? "Ended" : undefined} on={on} onPress={() => (viewOnly || on || ended ? undefined : void pickCohort(c.id))} testID={`person-cohort-${c.id}`} />
                    </View>
                    {on && !viewOnly ? <SmallButton label="Take out" busy={busy === `leave-${c.id}`} onPress={() => leaveCohort(c.id)} testID={`person-leave-${c.id}`} /> : null}
                  </View>
                );
              })}
            </View>
          ) : null}
          {viewOnly ? null : <MoreRows items={[{ label: busy === "unenroll" ? "Removing…" : "Remove from the course", meta: "You can undo it right after.", danger: true, onPress: () => (busy ? undefined : removeFromCourse()), testID: "person-unenroll" }]} testID="person-more" />}
        </>
      ) : viewOnly ? (
        <Quiet>Not in this course.</Quiet>
      ) : (
        <>
          {data.cohortsReady ? <CohortChoice cohorts={data.cohorts} value={target} onChange={setTarget} testID="person-enroll-cohort" /> : null}
          <Button label="Add to the course" busy={busy === "enroll-one"} onPress={() => enroll()} testID="person-enroll" />
        </>
      )}
      <Button kind="text" full label="Back to everyone" onPress={onBack} testID="person-back" />
    </View>
  );
}

/* ------------------------------------------------------------ new cohort */

function NewCohort({ courseId }: { courseId: string }) {
  const c = useTheme();
  const { run, busy } = useAdminAction();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [share, setShare] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  if (!open) return <Button kind="quiet" label="New batch" icon={<Plus size={18} color={c.ink} />} onPress={() => setOpen(true)} testID="people-cohort-new" />;
  const make = async () => {
    const p = cohortNameProblem(name);
    if (p) return setError(p);
    setError(null);
    const r = await run("course", () => opsCalls.coursePeople(courseId, { action: "newCohort", name: name.trim(), shareExisting: share }), { done: `${name.trim()} made. It starts as upcoming.`, tag: "cohort-new" });
    if (r) {
      setName("");
      setShare(false);
      setOpen(false);
    }
  };
  return (
    <View style={{ gap: space[3] }} testID="people-cohort-form">
      <Field label="Batch name" value={name} onChangeText={setName} error={error} maxLength={80} testID="people-cohort-name" />
      <ControlSwitch title="Share the lectures already in the course" meta="Off: this batch sees only lectures you share with it later." value={share} onChange={setShare} testID="people-cohort-share" />
      <Button label="Make the batch" busy={busy === "cohort-new"} onPress={() => make()} testID="people-cohort-save" />
      <Button kind="text" label="Close" onPress={() => setOpen(false)} />
    </View>
  );
}

/* ------------------------------------------------------------- the sheet */

export function CoursePeopleSheet({ courseId, title, onClose }: { courseId: string | null; title: string; onClose: () => void }) {
  const c = useTheme();
  const q = useCoursePeople(courseId);
  const { viewOnly } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [tab, setTab] = React.useState<Tab>("in");
  const [search, setSearch] = React.useState("");
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [target, setTarget] = React.useState("");
  const [personId, setPersonId] = React.useState<string | null>(null);
  const [undo, setUndo] = React.useState<Undo | null>(null);
  const [forId, setForId] = React.useState<string | null>(null);
  if (courseId !== forId) {
    setForId(courseId);
    setTab("in");
    setSearch("");
    setPicked(new Set());
    setTarget("");
    setPersonId(null);
    setUndo(null);
  }
  if (!courseId) return <Sheet open={false} onClose={onClose} />;
  const doUndo = async () => {
    const u = undo;
    if (!u) return;
    setUndo(null);
    await run("course", u.undo, { done: "Undone", tag: "people-undo" });
  };
  const toggle = (id: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const addPicked = async () => {
    const ids = [...picked];
    if (!ids.length) return;
    const r = await run("course", () => opsCalls.coursePeople(courseId, { action: "enroll", userIds: ids, cohortId: target || null }), { tag: "enroll-many" });
    if (!r) return;
    setPicked(new Set());
    setUndo({
      line: `${ids.length === 1 ? "1 student" : `${ids.length} students`} added to the course`,
      undo: async () => {
        for (const id of ids) await opsCalls.coursePeople(courseId, { action: "unenroll", userId: id });
      },
    });
  };
  const d = q.data ?? null;
  const shown = d && !d.people.some((p) => p.id === personId) ? peopleShown(d.people, tab, search) : [];
  const adding = tab === "out" && !viewOnly;
  // Everyone in the course, but only the rows on the screen are drawn; what is picked is added from the foot of the sheet.
  const list = screenList({
    data: shown,
    keyOf: (p) => p.id,
    render: (p, i) => (
      <ListRow index={i}>
      {adding ? (
        <Row title={label(p)} meta={p.name ? p.email : undefined} current={picked.has(p.id)} trailing={picked.has(p.id) ? <Check size={20} color={c.link} /> : undefined} onPress={() => toggle(p.id)} accessibilityLabel={`${label(p)}${picked.has(p.id) ? ", ticked" : ""}`} testID={`people-pick-${p.id}`} />
      ) : (
        <Row title={label(p)} meta={cohortLine(p, d?.cohorts ?? [])} chevron onPress={() => setPersonId(p.id)} testID={`people-${p.id}`} />
      )}
      </ListRow>
    ),
  });
  const footer =
    d && adding && picked.size ? (
      <View style={{ gap: space[3] }} testID="people-add-many">
        {d.cohortsReady ? <CohortChoice cohorts={d.cohorts} value={target} onChange={setTarget} testID="people-add-cohort" /> : null}
        <Button label={picked.size === 1 ? "Add 1 student" : `Add ${picked.size} students`} busy={busy === "enroll-many"} onPress={() => addPicked()} testID="people-add-go" />
      </View>
    ) : (
      <Button kind="text" full label="Close" onPress={onClose} />
    );
  return (
    <Sheet open onClose={onClose} title={`People in ${title}`} testID="people-sheet" list={list} footer={footer}>
      <Loaded q={q} what="people" skeleton={<RowsSkeleton rows={5} />}>
        {(d) => {
          if (!d) return <Notice testID="people-old-server">Update the website to manage people from the app.</Notice>;
          const person = d.people.find((p) => p.id === personId) ?? null;
          const inCount = d.people.filter((p) => p.enrolled).length;
          return (
            <View style={{ gap: space[4] }}>
              {undo ? (
                <Notice testID="people-undo" action={<Button kind="text" label="Undo" onPress={() => void doUndo()} testID="people-undo-go" />}>
                  {undo.line}
                </Notice>
              ) : null}
              {person ? (
                <PersonView courseId={courseId} person={person} data={d} onBack={() => setPersonId(null)} onUndo={setUndo} />
              ) : (
                <>
                  {d.cohortsReady ? (
                    <View style={{ gap: space[2] }}>
                      <T v="bodyStrong">Batches</T>
                      {d.cohorts.length ? (
                        <Panel rows>
                          {d.cohorts.map((co) => (
                            <Row key={co.id} title={co.name} meta={`${co.members === 1 ? "1 student" : `${co.members} students`} · ${co.status === "ended" ? "Ended" : co.status === "active" ? "Running" : "Starting soon"}`} testID={`people-cohort-${co.id}`} />
                          ))}
                        </Panel>
                      ) : (
                        <Quiet>No batches in this course yet.</Quiet>
                      )}
                      {viewOnly ? null : <NewCohort courseId={courseId} />}
                    </View>
                  ) : (
                    <Notice tone="warn">Batches need a database update first. You can still add and remove people.</Notice>
                  )}
                  <FilterChips
                    label="Who"
                    value={tab}
                    onChange={(v) => {
                      setTab(v);
                      setPicked(new Set());
                    }}
                    options={[
                      { id: "in", name: "In the course", count: inCount },
                      { id: "out", name: "Not in it", count: d.people.length - inCount },
                    ]}
                    testID="people-tab"
                  />
                  <SearchBox value={search} onChange={setSearch} placeholder="Name or email" label="Find a student" testID="people-search" />
                  {shown.length ? null : (
                    <EmptyState title={search ? "Nobody matches" : tab === "in" ? "Nobody in this course yet" : "Everyone is in this course"} body={search ? "Try part of the name or email." : tab === "in" ? "Open Not in it to add students." : "There is nobody left to add."} />
                  )}
                </>
              )}
            </View>
          );
        }}
      </Loaded>
    </Sheet>
  );
}
