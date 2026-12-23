import { useLocalSearchParams } from "expo-router";
import { pushOnce } from "@/api/prefetch";
import { PenLine, Plus } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Button, Field, Row, RowList, RowsSkeleton, Sheet, T } from "@/ds";
import { BarAction, EmptyState, Pinned, Screen } from "../ui";
import { space, useTheme } from "@/theme";
import { useAdminAction, useCohort, useCohorts, useRefreshAdmin } from "../api";
import { DateField } from "../date-field";
import { cohortChanges, cohortDatesProblem, cohortNameProblem, opsCalls, useLessons } from "../ops";
import type { CohortDetail, CohortStatus } from "../extra";
import { byName } from "../find";
import { ListFinder, useListFind } from "../finder";
import { accountLabel, accountTone, ago, day, pct, plural, type Tone } from "../format";
import { Block, FilterChips, Figures, Loaded, Meter, MoreMenu, Quiet, ScrollTabs, SelectRow, SmallButton, Status } from "../kit";
import { liveCalls, useBatchesISee } from "../live";
import { openCompose, openStudent } from "../nav";
import { useAdminRole } from "../role";
import { CohortLectures } from "./lecture-share";
import { PersonPhoto } from "@/person/photos";
import { RemoveSheet, type RemoveTarget } from "./remove";

export const COHORT_STATUS: Record<CohortStatus, { label: string; tone: Tone }> = {
  upcoming: { label: "Upcoming", tone: "info" },
  active: { label: "Running", tone: "ok" },
  ended: { label: "Ended", tone: "quiet" },
};

type CohortDraft = { name: string; status: CohortStatus; starts: string; ends: string; courseId: string };
type CohortBefore = { id: string; name: string; status: CohortStatus; starts: string | null; ends: string | null };

/**
 * Make a cohort, or change one: name, state and dates (and the course, when
 * making one). The website's createCohort and updateCohort rules, checked on
 * the phone first so a mistake shows at once. Super Admin only.
 */
function CohortSheet({ open, onClose, before }: { open: boolean; onClose: () => void; before?: CohortBefore | null }) {
  const courses = useLessons();
  const { run, busy } = useAdminAction();
  const blank = (): CohortDraft => ({ name: before?.name ?? "", status: before?.status ?? "upcoming", starts: before?.starts?.slice(0, 10) ?? "", ends: before?.ends?.slice(0, 10) ?? "", courseId: "" });
  const [d, setD] = React.useState<CohortDraft>(blank);
  const [error, setError] = React.useState<string | null>(null);
  const [was, setWas] = React.useState<boolean>(open);
  // Opening again starts from the cohort as it is now.
  if (open !== was) {
    setWas(open);
    if (open) {
      setD(blank());
      setError(null);
    }
  }
  const set = (p: Partial<CohortDraft>) => setD((x) => ({ ...x, ...p }));
  const save = async () => {
    const p = cohortNameProblem(d.name) ?? cohortDatesProblem(d.starts, before ? d.ends : "");
    if (p) return setError(p);
    setError(null);
    if (before) {
      const body = cohortChanges(before, d);
      if (!Object.keys(body).length) return onClose();
      const r = await run("access", () => opsCalls.editCohort(before.id, body), { done: "Cohort saved", tag: "cohort" });
      if (r) onClose();
    } else {
      const r = await run("access", () => opsCalls.createCohort({ name: d.name.trim(), status: d.status, startsOn: d.starts || null, courseId: d.courseId || null }), { done: `${d.name.trim()} made`, tag: "cohort" });
      if (r) {
        onClose();
        if (r.id) pushOnce(`/admin/cohort/${r.id}`);
      }
    }
  };
  const courseList = courses.data?.courses ?? [];
  return (
    <Sheet open={open} onClose={onClose} title={before ? "Change this cohort" : "Make a cohort"} testID="cohort-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Name" value={d.name} onChangeText={(v) => set({ name: v })} maxLength={80} hint="For example: Cohort Three" testID="cohort-name" />
        {/* Ending and reopening are never here: they sit under the three dots, with their own question. */}
        {before?.status === "ended" ? null : <FilterChips label="State" value={d.status} onChange={(v) => set({ status: v })} options={(Object.keys(COHORT_STATUS) as CohortStatus[]).filter((k) => k !== "ended").map((k) => ({ id: k, name: COHORT_STATUS[k].label }))} testID="cohort-status" />}
        <DateField label="Starts" value={d.starts} onChange={(v) => set({ starts: v })} optional="No start date yet" testID="cohort-starts" />
        {before ? <DateField label="Ends" value={d.ends} onChange={(v) => set({ ends: v })} optional="No end date" testID="cohort-ends" /> : null}
        {!before && courseList.length ? (
          <FilterChips label="Course" value={d.courseId} onChange={(v) => set({ courseId: v })} options={[{ id: "", name: "None yet" }, ...courseList.map((c) => ({ id: c.id, name: c.title }))]} testID="cohort-course" />
        ) : null}
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="cohort-error">
            {error}
          </T>
        ) : null}
        <Button label={before ? "Save" : "Make the cohort"} icon={before ? undefined : <Plus size={20} />} busy={busy === "cohort"} onPress={() => save()} testID="cohort-save" />
        <Button kind="text" full label="Cancel" onPress={onClose} />
      </View>
    </Sheet>
  );
}

/** Cohorts: pick one, or make one. */
export function AdminCohortsScreen() {
  const q = useCohorts();
  const { refresh, refreshing } = useRefreshAdmin();
  const { canWrite } = useAdminRole();
  const [making, setMaking] = React.useState(false);
  return (
    <Screen title="Cohorts" testID="admin-cohorts" onRefresh={refresh} refreshing={refreshing} right={canWrite ? <BarAction label="Make a cohort" icon={Plus} onPress={() => setMaking(true)} testID="cohort-make" /> : undefined}>
      <Loaded q={q} soon what="cohorts" skeleton={<RowsSkeleton rows={3} />}>
        {(d) =>
          d.items.length ? (
            <RowList>
              {d.items.map((c) => (
                <Row
                  key={c.id}
                  testID={`cohort-${c.id}`}
                  title={c.name}
                  meta={[c.course, c.status === "upcoming" ? `starts ${day(c.starts)}` : plural(c.members, "student")].filter(Boolean).join(" · ")}
                  trailing={<Status tone={COHORT_STATUS[c.status].tone}>{COHORT_STATUS[c.status].label}</Status>}
                  below={c.status === "upcoming" ? undefined : <View style={{ paddingTop: space[1] }}><Meter pct={c.pct} label={`${c.pct}%`} /></View>}
                  onPress={() => pushOnce(`/admin/cohort/${c.id}`)}
                />
              ))}
            </RowList>
          ) : (
            <EmptyState mood="empty" title="No cohorts yet" body={canWrite ? undefined : "A Super Admin can make one."} action={canWrite ? { label: "Make a cohort", onPress: () => setMaking(true), primary: true } : undefined} />
          )
        }
      </Loaded>
      <BatchesISee />
      <CohortSheet open={making} onClose={() => setMaking(false)} />
    </Screen>
  );
}

/** The three dots on a batch: change it, end it (two choices), or reopen or delete an ended one. */
function CohortMenu({ id, name, ended, onEdit }: { id: string; name: string; ended: boolean; onEdit: () => void }) {
  const [open, setOpen] = React.useState<"menu" | "restore" | "delete" | null>(null);
  return (
    <>
      <MoreMenu
        title={name}
        label={`More for ${name}`}
        testID="cohort-more"
        items={[
          { label: "Change name and dates", onPress: onEdit, testID: "cohort-edit" },
          ended ? { label: "Reopen this batch", onPress: () => setOpen("restore"), testID: "cohort-reopen" } : { label: "End this batch", meta: "Keep the records, or delete everything", danger: true, onPress: () => setOpen("menu"), testID: "cohort-complete" },
          ended && { label: "Delete for good", danger: true, onPress: () => setOpen("delete"), testID: "cohort-delete" },
        ]}
      />
      <RemoveSheet target={{ kind: "batch", id, name, confirmWord: name, state: ended ? "removed" : "active" }} open={open !== null} start={open ?? undefined} onClose={() => setOpen(null)} />
    </>
  );
}

/** Running batches with a tick (unticked ones stay out of every list), and the ended ones, out of everything until they are reopened here. */
function BatchesISee() {
  const q = useBatchesISee();
  const { canWrite } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [pick, setPick] = React.useState<RemoveTarget | null>(null);
  const running = (q.data ?? []).filter((b) => !b.ended);
  const ended = (q.data ?? []).filter((b) => b.ended);
  return (
    <>
      {running.length > 1 || running.some((b) => !b.seen) ? (
        <Block title="Batches I see" testID="batches-i-see">
          <T v="small" tone="muted">Only ticked batches and their students show in admin. Students keep their own access.</T>
          {running.map((b) => (
            <SelectRow key={b.id} label={b.name} on={b.seen} onToggle={() => (canWrite && !busy ? void run("batches", () => liveCalls.setBatchSeen(b.id, !b.seen)) : undefined)} testID={`batch-see-${b.id}`}>
              <T v="bodyStrong">{b.name}</T>
            </SelectRow>
          ))}
        </Block>
      ) : null}
      {ended.length ? (
        <Block title="Ended batches" testID="batches-ended">
          <T v="small" tone="muted">Out of every list, count and search. Their records and certificates are kept.</T>
          {ended.map((b) => (
            <View key={b.id} style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
              <T v="bodyStrong" style={{ flex: 1, minWidth: 0 }}>{b.name}</T>
              <SmallButton label="Open" onPress={() => pushOnce(`/admin/cohort/${b.id}`)} testID={`batch-open-${b.id}`} />
              {canWrite ? <SmallButton label="Reopen" onPress={() => setPick({ kind: "batch", id: b.id, name: b.name, confirmWord: b.name, state: "removed" })} testID={`batch-reopen-${b.id}`} /> : null}
            </View>
          ))}
        </Block>
      ) : null}
      <RemoveSheet target={pick} open={pick !== null} onClose={() => setPick(null)} />
    </>
  );
}

type Member = CohortDetail["people"][number];
const memberPerson = (m: Member) => ({ name: m.name, roll: m.rollNumber });

/** A cohort's students (who is in it, or how far each got), with the finder pinned so one student is never a long scroll away. */
function CohortPeople({ people, tab, onTyping }: { people: Member[]; tab: "members" | "progress"; /** A name is being typed: the screen clears the way between the box and the list. */ onTyping: (typing: boolean) => void }) {
  // Members in name order; Progress with the furthest behind first.
  const ordered = React.useMemo(() => (tab === "members" ? [...people].sort(byName) : [...people].sort((a, b) => pct(a.done, a.available) - pct(b.done, b.available) || byName(a, b))), [people, tab]);
  const find = useListFind({ items: ordered, person: memberPerson });
  const typing = !!find.query.trim();
  React.useEffect(() => {
    onTyping(typing);
    return () => onTyping(false);
  }, [typing, onTyping]);
  if (!people.length) return <Quiet>No students in this cohort yet.</Quiet>;
  return (
    <>
      <Pinned>
        <ListFinder find={find} placeholder="Find a student" label="Find a student by name or roll number" testID="cohort-find" />
      </Pinned>
      {find.rows.length ? (
        <RowList still>
          {find.rows.map((m) => {
            if (tab === "members") return <Row key={m.id} testID={`member-${m.id}`} icon={<PersonPhoto id={m.id} name={m.name} size={36} />} title={m.name} meta={`${m.rollNumber ?? "No roll number"} · ${m.presence === "now" ? "on now" : `seen ${ago(m.lastSeen).toLowerCase()}`}`} trailing={<Status tone={accountTone(m.account)}>{accountLabel(m.account)}</Status>} onPress={() => openStudent(m.id)} />;
            const p = pct(m.done, m.available);
            return <Row key={m.id} testID={`member-${m.id}`} title={m.name} below={<View style={{ paddingTop: space[1] }}><Meter pct={p} tone={p < 34 ? "warn" : "info"} label={`${m.done}/${m.available}`} /></View>} onPress={() => openStudent(m.id, "activity")} />;
          })}
        </RowList>
      ) : (
        <Quiet>No student matches. Check the spelling, or try the roll number.</Quiet>
      )}
    </>
  );
}

const TABS = [
  { id: "members" as const, name: "Members" },
  { id: "progress" as const, name: "Progress" },
  { id: "lectures" as const, name: "Lectures" },
  { id: "messages" as const, name: "Messages" },
];

/** One cohort's workspace, to read: who is in it, how far each got, what was sent. */
export function AdminCohortScreen() {
  const c = useTheme();
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const q = useCohort(String(id));
  const [tab, setTab] = React.useState<(typeof TABS)[number]["id"]>("members");
  const { canWrite } = useAdminRole();
  const [editing, setEditing] = React.useState(false);
  const [finding, setFinding] = React.useState(false);
  return (
    <Screen title={q.data?.name ?? "Cohort"} testID="admin-cohort" gap={space[5]} right={canWrite && q.data ? <CohortMenu id={String(id)} name={q.data.name} ended={Boolean(q.data.completedAt) || q.data.status === "ended"} onEdit={() => setEditing(true)} /> : undefined} onRefresh={() => void q.refetch()} refreshing={q.isRefetching} footer={canWrite && q.data?.people.length ? <Button label="Message this cohort" icon={<PenLine size={20} color={c.onPrimary} />} onPress={() => openCompose({ cohort: String(id) })} testID="cohort-message" /> : undefined}>
      <Loaded q={q} soon what="this cohort" skeleton={<RowsSkeleton rows={6} />}>
        {(d) => (
          <>
            {/* While a name is typed the list comes straight under the finder. */}
            {finding ? null : (
              <>
            <View style={{ gap: space[2] }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space[3], rowGap: space[1] }}>
                <Status tone={COHORT_STATUS[d.status].tone}>{COHORT_STATUS[d.status].label}</Status>
                <T v="small" tone="muted">
                  {[d.course, d.starts ? `${day(d.starts, true)}${d.ends ? ` to ${day(d.ends)}` : ""}` : null].filter(Boolean).join(" · ")}
                </T>
              </View>
            </View>
            <Figures
              items={[
                { value: String(d.people.length), label: "students" },
                { value: String(d.activeWeek), label: "active this week" },
                { value: `${d.pct}%`, label: "lectures finished" },
                { value: String(d.behind), label: "behind" },
              ]}
            />
            {d.status === "ended" || d.completedAt ? <Quiet>This batch has ended. Automatic messages are off; what you send yourself still goes.</Quiet> : null}
            {d.sessions.length ? (
              <Quiet>
                Next: {d.sessions[0]!.title}, {day(d.sessions[0]!.at, true)}
              </Quiet>
            ) : null}
              </>
            )}
            <ScrollTabs tabs={TABS} value={tab} onChange={setTab} />
            {tab === "lectures" ? (
              <CohortLectures id={String(id)} />
            ) : tab !== "messages" ? (
              <CohortPeople people={d.people} tab={tab} onTyping={setFinding} />
            ) : d.messages.length ? (
              <RowList>
                {d.messages.map((b) => (
                  <Row key={b.batchId} title={b.title} meta={ago(b.sentAt)} trailing={`${b.opened} of ${b.total} opened`} />
                ))}
              </RowList>
            ) : (
              <Quiet>Nothing sent to this cohort yet.</Quiet>
            )}
          </>
        )}
      </Loaded>
      <CohortSheet open={editing} onClose={() => setEditing(false)} before={q.data ? { id: String(id), name: q.data.name, status: q.data.status, starts: q.data.starts, ends: q.data.ends } : null} />
    </Screen>
  );
}
