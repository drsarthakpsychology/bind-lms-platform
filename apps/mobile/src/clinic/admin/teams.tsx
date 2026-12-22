import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { go } from "@/api/prefetch";
import { adminFailLine, useAdminAction, useRefreshAdmin } from "@/admin/api";
import { Check, FilterChips, Notice, OptionRow, Quiet, ScrollTabs, SmallButton, Tag } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { byName } from "@/admin/find";
import { ListFinder, useListFind } from "@/admin/finder";
import { Locked, Pinned, Screen } from "@/admin/ui";
import { Button, Field, Row, RowList, Section, Sheet, T } from "@/ds";
import { space, useTheme } from "@/theme";
import { useCohortId } from "../api";
import { BATCH_NAME } from "../logic";
import { adminTeamCalls, clock12, dayKeyLabel, moveLine, removeLine, syncLine, timesLine, useDayRequests, useTeamSchedule, useTeamsAdmin, WEEKDAY_LONG, WEEKDAY_SHORT } from "../teams";
import { changeAsk } from "../rounds";
import { ClinicLoaded, ClinicRequestsSkeleton, ClinicSectionsSkeleton } from "./kit";
import { NotDoingOpd } from "./not-doing-opd";
import { checkTimes } from "./timetable";

/**
 * OPD teams for the admin: pick leads and make teams per time of day, move a
 * student (asks first), take a student out, change a lead, rename, delete an
 * empty team, the morning and evening times; approve fixed day requests and
 * change a decision; the schedule by day (it updates itself; "Update
 * schedule" applies anything waiting).
 */

type Tab = "teams" | "requests" | "schedule";

/** The admin action runner, with one tap at a time (a second tap while busy is ignored). */
function useOneAction() {
  const { run, busy } = useAdminAction();
  const lock = React.useRef(false);
  const once = async <T,>(call: () => Promise<T>, done: string | ((r: T) => string)): Promise<T | undefined> => {
    if (lock.current) return undefined;
    lock.current = true;
    try {
      return await run("clinic", call, { done });
    } finally {
      lock.current = false;
    }
  };
  return { once, busy: !!busy };
}

/** The cohort's schedule is made from preferences: the old team tools only rename and change leads. */
export const ROUND_MODE_LINE = "This cohort's OPD schedule is made from preferences. Open OPD schedule to change it.";
function RoundMode() {
  return (
    <Notice testID="teams-round-mode" action={<Button kind="quiet" full={false} label="Open OPD schedule" onPress={() => go("/admin/clinic/schedule")} testID="teams-round-open" />}>
      <T v="small">{ROUND_MODE_LINE}</T>
    </Notice>
  );
}

function NotReady({ what }: { what: string }) {
  return <Notice testID="teams-not-ready">
      <T v="small">{what} are not switched on yet. They start once the OPD teams database update is run.</T>
    </Notice>;
}

/* -------------------------------------------------------------- teams */

function LeadSheet({ batch, view, onClose }: { batch: W.ClinicBatch | null; view: W.ClinicTeamsView; onClose: () => void }) {
  const [leads, setLeads] = React.useState<string[]>([]);
  const { once, busy } = useOneAction();
  if (!batch) return null;
  const w = view.waiting.find((x) => x.batch === batch);
  const free = view.students.filter((s) => s.batch === batch && !s.teamId);
  const per = leads.length ? Math.ceil(free.length / leads.length) : 0;
  const submit = async () => {
    const r = await once(() => adminTeamCalls.make({ cohortId: view.cohortId, batch, leadIds: leads }), (x) => syncLine(x.sync));
    if (r) {
      setLeads([]);
      onClose();
    }
  };
  return (
    <Sheet open onClose={onClose} title={`${BATCH_NAME[batch]}: pick leads`} testID="lead-sheet">
      <View style={{ gap: space[3] }}>
        <T v="small" tone="muted">
          {w?.hasTeams ? "New students go into a new team. A lead is optional." : `Tick about ${w?.suggestedLeads ?? 1} (at least ${w?.leadsNeeded ?? 1}). Each lead gets a team, kept as even as possible.`}
        </T>
        <View>
          {free.map((s) => (
            <View key={s.userId} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
              <Check on={leads.includes(s.userId)} onPress={() => setLeads((l) => (l.includes(s.userId) ? l.filter((x) => x !== s.userId) : [...l, s.userId]))} label={s.name ?? "Student"} testID={`lead-${s.userId}`} />
              <T v="body" style={{ flex: 1 }}>
                {s.name ?? "Student"}
              </T>
            </View>
          ))}
        </View>
        {leads.length ? (
          <T v="small" tone="muted" num testID="lead-line">
            {`About ${per} in each team.`}
          </T>
        ) : null}
        <Button label={leads.length ? `Make ${leads.length} ${leads.length === 1 ? "team" : "teams"}` : "Make a new team"} busy={busy} disabled={!w?.hasTeams && !leads.length} needsServer onPress={() => submit()} testID="lead-make" />
      </View>
    </Sheet>
  );
}

/** Who the member sheet is about: a team member, or a student not in a team (`team` null). */
type MemberPick = { team: W.ClinicTeam | null; userId: string; name: string; lead: boolean; batch: W.ClinicBatch | null };

/**
 * One student: make lead, move to another team (asks first, saying their time
 * of day and days change), or take out of the team (asks first).
 */
function MemberSheet({ pick, view, onClose }: { pick: MemberPick | null; view: W.ClinicTeamsView; onClose: () => void }) {
  const { once, busy } = useOneAction();
  const [ask, setAsk] = React.useState<{ kind: "move"; to: W.ClinicTeam } | { kind: "remove" } | null>(null);
  const sched = useTeamSchedule();
  if (!pick) return null;
  const { team } = pick;
  const freezeUntil = sched.data?.ready ? sched.data.freezeUntil || null : null;
  const act = async (body: W.ClinicTeamEditBody, done: string | ((r: W.ClinicTeamsResult) => string)) => {
    if (await once(() => adminTeamCalls.change(body), done)) onClose();
  };
  if (ask) {
    const submit = () =>
      ask.kind === "move"
        ? act({ cohortId: view.cohortId, action: "move", teamId: ask.to.id, userId: pick.userId }, (r) => syncLine(r.sync))
        : team && act({ cohortId: view.cohortId, action: "remove", teamId: team.id, userId: pick.userId }, `${pick.name} is not in a team now`);
    return (
      <Sheet open onClose={onClose} title={ask.kind === "move" ? `Move to ${ask.to.name}?` : `Take out of ${team?.name ?? "the team"}?`} testID="member-confirm">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="member-confirm-line">
            {ask.kind === "move" ? moveLine(pick.name, ask.to, pick.batch, view.times, freezeUntil) : removeLine(pick.name, team?.name ?? "the team")}
          </T>
          <Button kind={ask.kind === "remove" ? "quiet" : "primary"} label={ask.kind === "move" ? "Move" : "Take out"} busy={busy} needsServer onPress={() => submit()} testID="member-confirm-go" />
          <Button kind="text" label="Back" onPress={() => setAsk(null)} testID="member-confirm-back" />
        </View>
      </Sheet>
    );
  }
  const others = view.teams.filter((t) => t.id !== team?.id);
  return (
    <Sheet open onClose={onClose} title={pick.name} testID="member-sheet">
      <View style={{ gap: space[3] }}>
        {team && !pick.lead ? <Button kind="quiet" label={`Make lead of ${team.name}`} busy={busy} needsServer onPress={() => act({ cohortId: view.cohortId, action: "lead", teamId: team.id, userId: pick.userId }, "Lead changed")} testID="member-lead" /> : null}
        {others.length ? (
          <T v="small" tone="muted">
            {team ? "Move to" : "Put in"}
          </T>
        ) : (
          <Quiet>No other team yet.</Quiet>
        )}
        {others.map((t) => (
          <OptionRow key={t.id} label={t.name} meta={`${BATCH_NAME[t.batch]}, ${t.members.length} students`} on={false} onPress={() => setAsk({ kind: "move", to: t })} testID={`move-${t.id}`} />
        ))}
        {team ? <Button kind="text" label={`Take out of ${team.name}`} onPress={() => setAsk({ kind: "remove" })} testID="member-remove" /> : null}
      </View>
    </Sheet>
  );
}

/** Morning and evening clock times, typed like 11 am or 17:30. */
function TimesSheet({ open, view, onClose }: { open: boolean; view: W.ClinicTeamsView; onClose: () => void }) {
  const [t, setT] = React.useState(() => ({
    morning: { start: clock12(view.times.morning.start), end: clock12(view.times.morning.end) },
    evening: { start: clock12(view.times.evening.start), end: clock12(view.times.evening.end) },
  }));
  const [error, setError] = React.useState<string | null>(null);
  const { once, busy } = useOneAction();
  if (!open) return null;
  const set = (b: W.ClinicBatch, k: "start" | "end", v: string) => setT((x) => ({ ...x, [b]: { ...x[b], [k]: v } }));
  const submit = async () => {
    const m = checkTimes(t.morning.start, t.morning.end);
    const e = checkTimes(t.evening.start, t.evening.end);
    if (typeof m === "string") return setError(`Morning: ${m}`);
    if (typeof e === "string") return setError(`Evening: ${e}`);
    setError(null);
    if (await once(() => adminTeamCalls.saveTimes({ cohortId: view.cohortId, times: { morning: m, evening: e } }), "Times saved")) onClose();
  };
  return (
    <Sheet open onClose={onClose} title="Morning and evening times" testID="times-sheet">
      <View style={{ gap: space[4] }}>
        {(["morning", "evening"] as const).map((b) => (
          <View key={b} style={{ flexDirection: "row", gap: space[3] }}>
            <View style={{ flex: 1 }}>
              <Field label={`${BATCH_NAME[b]} from`} value={t[b].start} onChangeText={(v) => set(b, "start", v)} maxLength={8} testID={`times-${b}-start`} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="to" value={t[b].end} onChangeText={(v) => set(b, "end", v)} maxLength={8} testID={`times-${b}-end`} />
            </View>
          </View>
        ))}
        <T v="small" tone="muted">
          Students see the new times on their OPD days.
        </T>
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="times-error">
            {error}
          </T>
        ) : null}
        <Button label="Save times" busy={busy} needsServer onPress={() => submit()} testID="times-save" />
      </View>
    </Sheet>
  );
}

function RenameSheet({ team, cohortId, onClose }: { team: W.ClinicTeam | null; cohortId: string; onClose: () => void }) {
  const [name, setName] = React.useState(team?.name ?? "");
  const { once, busy } = useOneAction();
  if (!team) return null;
  return (
    <Sheet open onClose={onClose} title="Rename team" testID="rename-sheet">
      <View style={{ gap: space[4] }}>
        <Field label="Name" value={name} onChangeText={setName} maxLength={60} testID="rename-name" />
        <Button label="Save" busy={busy} disabled={!name.trim()} needsServer onPress={() => once(() => adminTeamCalls.change({ cohortId, action: "rename", teamId: team.id, name: name.trim() }), "Renamed").then((r) => r && onClose())} testID="rename-save" />
      </View>
    </Sheet>
  );
}

function TeamCard({ t, onMember, onRename, onDelete, canWrite }: { t: W.ClinicTeam; onMember: (m: W.ClinicTeamMember) => void; onRename: () => void; onDelete: () => void; canWrite: boolean }) {
  const c = useTheme();
  return (
    <View testID={`team-${t.id}`} style={{ paddingVertical: space[4], gap: space[2], borderTopWidth: 1, borderColor: c.hairline }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" }}>
        <T v="bodyStrong" style={{ flexShrink: 1 }}>
          {t.name}
        </T>
        {!t.leadId ? <Tag tone="warn">Pick a lead</Tag> : null}
        {t.small ? <Tag>Small</Tag> : null}
        {t.big ? <Tag tone="warn">Over 7</Tag> : null}
      </View>
      <T v="small" tone="muted" num>
        {t.members.length} students, {t.days} OPD days ahead
      </T>
      {t.members.map((m) => (
        <View key={m.userId} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 44 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T v={m.lead ? "bodyStrong" : "body"}>
              {m.name ?? "Student"}
              {m.lead ? " (lead)" : ""}
            </T>
            {m.fixedWeekday !== null ? (
              <T v="caption" tone="muted">
                Comes on {WEEKDAY_SHORT[m.fixedWeekday]}
              </T>
            ) : null}
          </View>
          {canWrite ? <SmallButton label="Change" onPress={() => onMember(m)} testID={`member-${m.userId}`} /> : null}
        </View>
      ))}
      {!t.members.length ? (
        <T v="small" tone="muted">
          Nobody in this team.
        </T>
      ) : null}
      {canWrite ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], alignItems: "center" }}>
          <Button kind="text" full={false} label="Rename" onPress={onRename} testID={`rename-${t.id}`} />
          {!t.members.length ? <SmallButton label="Delete team" danger onPress={onDelete} testID={`delete-${t.id}`} /> : null}
        </View>
      ) : null}
    </View>
  );
}

/** Delete an empty team, asked first. A refusal keeps the sheet open with the reason. */
function DeleteTeamSheet({ team, cohortId, onClose }: { team: W.ClinicTeam | null; cohortId: string; onClose: () => void }) {
  const { once, busy } = useOneAction();
  const [error, setError] = React.useState<string | null>(null);
  if (!team) return null;
  const submit = async () => {
    setError(null);
    const r = await once(async () => {
      try {
        return await adminTeamCalls.change({ cohortId, action: "delete", teamId: team.id });
      } catch (e) {
        setError(adminFailLine(e, 0));
        throw e;
      }
    }, "Team deleted");
    if (r !== undefined) onClose();
  };
  return (
    <Sheet open onClose={onClose} title={`Delete ${team.name}?`} testID="delete-confirm">
      <View style={{ gap: space[4] }}>
        <T tone="muted">Nobody is in it, so no OPD days change.</T>
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="delete-error">
            {error}
          </T>
        ) : null}
        <Button kind="quiet" label="Delete team" busy={busy} needsServer onPress={() => submit()} testID="confirm-go" />
        <Button kind="text" label="Cancel" onPress={onClose} testID="delete-cancel" />
      </View>
    </Sheet>
  );
}

function TeamsTab() {
  const q = useTeamsAdmin();
  return (
    <ClinicLoaded admin q={q} what="the teams" skeleton={<ClinicSectionsSkeleton sections={2} rows={2} />}>
      {(v) => (!v.ready ? <NotReady what="OPD teams" /> : <TeamsBody v={v} />)}
    </ClinicLoaded>
  );
}

const teamPerson = (s: W.ClinicTeamStudent) => ({ name: s.name, roll: s.roll });

function TeamsBody({ v }: { v: W.ClinicTeamsView & W.ClinicTeamsModeFields }) {
  const { canWrite } = useAdminRole();
  const [leadFor, setLeadFor] = React.useState<W.ClinicBatch | null>(null);
  const [member, setMember] = React.useState<MemberPick | null>(null);
  const [rename, setRename] = React.useState<W.ClinicTeam | null>(null);
  const [drop, setDrop] = React.useState<W.ClinicTeam | null>(null);
  const [times, setTimes] = React.useState(false);
  const c = useTheme();
  // One student among 150: type the name, see their team, tap to move them. No scrolling through team cards.
  const ordered = React.useMemo(() => [...v.students].sort(byName), [v.students]);
  const find = useListFind({ items: ordered, person: teamPerson });
  const typing = !!find.query.trim();
  const teamOf = (s: W.ClinicTeamStudent) => (s.teamId ? (v.teams.find((t) => t.id === s.teamId) ?? null) : null);
  const openStudent = (s: W.ClinicTeamStudent) => {
    const team = teamOf(s);
    setMember({ team, userId: s.userId, name: s.name ?? "Student", lead: !!team && team.leadId === s.userId, batch: team?.batch ?? s.batch });
  };
  // A student can be moved once their time of day has a team to go to.
  const canOpen = (s: W.ClinicTeamStudent) => canWrite && (!!s.teamId || v.teams.some((t) => t.batch === s.batch));
  return (
    <View style={{ gap: space[5] }}>
      {v.students.length ? (
        <Pinned>
          <ListFinder
            find={find}
            placeholder="Find a student"
            label="Find a student by name or roll number, to see their team"
            onSubmit={() => {
              if (find.rows.length === 1 && canOpen(find.rows[0]!)) openStudent(find.rows[0]!);
            }}
            testID="team-find"
          />
        </Pinned>
      ) : null}
      {typing ? (
        find.rows.length ? (
          <RowList still>
            {find.rows.map((s) => {
              const team = teamOf(s);
              const where = [s.batch ? BATCH_NAME[s.batch] : "No time of day yet", team ? `${team.name}${team.leadId === s.userId ? ", lead" : ""}` : "Not in a team"].join(" · ");
              return <Row key={s.userId} testID={`team-found-${s.userId}`} title={s.name ?? "Student"} meta={where} onPress={canOpen(s) ? () => openStudent(s) : undefined} />;
            })}
          </RowList>
        ) : (
          <Quiet>No student matches. Check the spelling, or try the roll number.</Quiet>
        )
      ) : (
        <>
          {v.mode === "round" ? <RoundMode /> : null}
          {(["morning", "evening"] as const).map((b) => {
            const teams = v.teams.filter((t) => t.batch === b);
            const w = v.waiting.find((x) => x.batch === b);
            const free = v.students.filter((s) => s.batch === b && !s.teamId);
            return (
              <Section key={b} title={`${BATCH_NAME[b]}, ${timesLine(v.times, b)}`}>
                <View>
                  {w && w.count > 0 ? (
                    <View style={{ gap: space[2], paddingBottom: space[3] }}>
                      <T v="small" num>
                        {w.count} not in a team yet.
                      </T>
                      <Locked>
                        <Button kind="primary" full={false} label={w.hasTeams ? "Put them in a new team" : "Pick leads and make teams"} onPress={() => setLeadFor(b)} testID={`make-${b}`} />
                      </Locked>
                      {canWrite && teams.length
                        ? free.map((s) => (
                            <View key={s.userId} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 44, borderTopWidth: 1, borderColor: c.hairline }}>
                              <T v="body" style={{ flex: 1 }}>
                                {s.name ?? "Student"}
                              </T>
                              <SmallButton label="Put in a team" onPress={() => setMember({ team: null, userId: s.userId, name: s.name ?? "Student", lead: false, batch: s.batch })} testID={`free-${s.userId}`} />
                            </View>
                          ))
                        : null}
                    </View>
                  ) : null}
                  {teams.length ? teams.map((t) => <TeamCard key={t.id} t={t} canWrite={canWrite} onMember={(m) => setMember({ team: t, userId: m.userId, name: m.name ?? "Student", lead: m.lead, batch: t.batch })} onRename={() => setRename(t)} onDelete={() => setDrop(t)} />) : !w?.count ? <Quiet>No {b} students yet.</Quiet> : null}
                </View>
              </Section>
            );
          })}
          <NotDoingOpd cohortId={v.cohortId} people={(v.notDoing ?? []).map((s) => ({ userId: s.userId, name: s.name ?? "Student", detail: s.roll }))} />
          <Locked>
            <Button kind="quiet" label="Change morning and evening times" onPress={() => setTimes(true)} testID="times-open" />
          </Locked>
        </>
      )}
      <LeadSheet key={`lead-${leadFor ?? "none"}`} batch={leadFor} view={v} onClose={() => setLeadFor(null)} />
      <MemberSheet key={member ? `member-${member.userId}|${member.team?.id ?? ""}` : "member-none"} pick={member} view={v} onClose={() => setMember(null)} />
      <RenameSheet key={`rename-${rename?.id ?? "none"}`} team={rename} cohortId={v.cohortId} onClose={() => setRename(null)} />
      <TimesSheet key={times ? "open" : "shut"} open={times} view={v} onClose={() => setTimes(false)} />
      <DeleteTeamSheet key={`drop-${drop?.id ?? "none"}`} team={drop} cohortId={v.cohortId} onClose={() => setDrop(null)} />
    </View>
  );
}

/* ----------------------------------------------------------- requests */

const DAY_STATUS: Record<W.ClinicDayRequestStatus, string> = { approved: "Approved", rejected: "Not approved", withdrawn: "Withdrawn", pending: "Waiting" };
type DayReq = W.ClinicDayRequestQueue["requests"][number];

/** Approve or not (or change a decision already made), with an optional note the student sees. */
function DayDecideSheet({ item, decision, onClose }: { item: DayReq | null; decision: "approve" | "reject"; onClose: () => void }) {
  const [note, setNote] = React.useState("");
  const { once, busy } = useOneAction();
  const sched = useTeamSchedule();
  if (!item) return null;
  const when = sched.data?.ready && sched.data.freezeUntil ? ` from ${dayKeyLabel(sched.data.freezeUntil)} on` : "";
  const change = item.status !== "pending";
  const who = item.name ?? "the student";
  const verb = decision === "approve" ? "Approve" : "Not approve";
  const submit = async () => {
    const done = change ? `Changed to ${decision === "approve" ? "approved" : "not approved"} for ${who}` : decision === "approve" ? `Approved for ${who}` : "Not approved";
    if ((await once(() => adminTeamCalls.decide(item.id, { decision, note: note.trim() || undefined, ...(change ? { change: true } : {}) }), done)) !== undefined) onClose();
  };
  return (
    <Sheet open onClose={onClose} title={change ? `Change to ${decision === "approve" ? "approved" : "not approved"}?` : `${verb}: ${who}`} testID="dayreq-sheet">
      <View style={{ gap: space[4] }}>
        <T tone="muted" testID="dayreq-sheet-line">
          {decision === "approve"
            ? `${who} comes every ${WEEKDAY_LONG[item.weekday]} instead of with their team${when}. Days before that stay. They get a notice.`
            : change
              ? `${who} comes with their team again${when}. Days before that stay. They get a notice.`
              : `${who} keeps coming with their team. They get a notice.`}
        </T>
        <Field label="Note to the student (optional)" value={note} onChangeText={setNote} maxLength={200} testID="dayreq-note" />
        <Button kind={decision === "approve" ? "primary" : "quiet"} label={change ? "Change it" : verb} busy={busy} needsServer onPress={() => submit()} testID="dayreq-go" />
      </View>
    </Sheet>
  );
}

function RequestsTab() {
  const [status, setStatus] = React.useState<"pending" | "all">("pending");
  const q = useDayRequests(status);
  const [open, setOpen] = React.useState<{ item: DayReq; d: "approve" | "reject" } | null>(null);
  const c = useTheme();
  return (
    <View style={{ gap: space[3] }}>
      <FilterChips label="Show" value={status} onChange={setStatus} testID="dayreq-filter" options={[{ id: "pending", name: "Waiting" }, { id: "all", name: "All" }]} />
      <ClinicLoaded admin q={q} what="same day every week requests" skeleton={<ClinicRequestsSkeleton n={2} />}>
        {(d) =>
          !d.ready ? (
            <NotReady what="Same day every week requests" />
          ) : d.requests.length ? (
            <View>
              {d.requests.map((r) => (
                <View key={r.id} testID={`dayreq-${r.id}`} style={{ paddingVertical: space[4], gap: space[1], borderTopWidth: 1, borderColor: c.hairline }}>
                  <T v="bodyStrong">{r.name ?? "Student"}</T>
                  <T v="small">
                    {r.kind && r.kind !== "weekday" ? changeAsk({ kind: r.kind, fromDate: null, toBatch: null }) : `Every ${WEEKDAY_LONG[r.weekday]}`}
                    {r.batch ? `, ${BATCH_NAME[r.batch].toLowerCase()}` : ""}
                    {r.teamName ? `, ${r.teamName}` : ""}
                  </T>
                  {r.reason ? (
                    <T v="small" tone="muted">
                      “{r.reason}”
                    </T>
                  ) : null}
                  {r.warning ? <Tag tone="warn">{r.warning}</Tag> : null}
                  {r.status !== "pending" ? (
                    <T v="caption" tone="muted">
                      {DAY_STATUS[r.status]}
                      {r.decisionNote ? `. Note: ${r.decisionNote}` : ""}
                    </T>
                  ) : null}
                  {r.status === "pending" ? (
                    <Locked>
                      <View style={{ flexDirection: "row", gap: space[2], paddingTop: space[1] }}>
                        <SmallButton label="Approve" onPress={() => setOpen({ item: r, d: "approve" })} testID={`dayreq-${r.id}-approve`} />
                        <SmallButton label="Not approve" danger onPress={() => setOpen({ item: r, d: "reject" })} testID={`dayreq-${r.id}-reject`} />
                      </View>
                    </Locked>
                  ) : r.status === "approved" || r.status === "rejected" ? (
                    <Locked>
                      <View style={{ flexDirection: "row", paddingTop: space[1] }}>
                        <SmallButton label={r.status === "approved" ? "Change to not approved" : "Change to approved"} onPress={() => setOpen({ item: r, d: r.status === "approved" ? "reject" : "approve" })} testID={`dayreq-${r.id}-change`} />
                      </View>
                    </Locked>
                  ) : null}
                </View>
              ))}
            </View>
          ) : (
            <Quiet>{status === "pending" ? "Nothing waiting." : "No requests yet."}</Quiet>
          )
        }
      </ClinicLoaded>
      <DayDecideSheet key={open ? `${open.item.id}|${open.d}` : "none"} item={open?.item ?? null} decision={open?.d ?? "approve"} onClose={() => setOpen(null)} />
    </View>
  );
}

/* ----------------------------------------------------------- schedule */

function ScheduleTab() {
  const q = useTeamSchedule();
  const cohortId = useCohortId();
  const { once, busy } = useOneAction();
  const [all, setAll] = React.useState(false);
  const c = useTheme();
  return (
    <ClinicLoaded admin q={q} what="the schedule" skeleton={<ClinicSectionsSkeleton sections={2} rows={3} />}>
      {(s) => {
        if (!s.ready) return <NotReady what="The team schedule and teams" />;
        if (!s.teamsOn) return <Quiet>No teams yet. Make teams first; the schedule then fills itself.</Quiet>;
        const waiting = s.pending.length + s.unplaced;
        const days = all ? s.days : s.days.slice(0, 30);
        return (
          <View style={{ gap: space[4] }}>
            <T v="small" tone="muted">
              Changes to teams and approved requests update the schedule by themselves. Days until {dayKeyLabel(s.freezeUntil)} stay as they are.
            </T>
            {waiting ? (
              <Notice tone="warn" testID="sched-waiting">
                <T v="small">
                  {[s.pending.length ? `${s.pending.length} ${s.pending.length === 1 ? "student's days" : "students' days"} would change.` : "", s.unplaced ? `${s.unplaced} new ${s.unplaced === 1 ? "student goes" : "students go"} into a new team.` : ""].filter(Boolean).join(" ")}
                </T>
              </Notice>
            ) : (
              <T v="bodyStrong" testID="sched-ok">
                The schedule is up to date.
              </T>
            )}
            <Locked>
              <Button kind={waiting ? "primary" : "quiet"} label="Update schedule" busy={busy} needsServer onPress={() => cohortId && void once(() => adminTeamCalls.update(cohortId), (r) => syncLine(r))} testID="sched-update" />
            </Locked>
            {s.overflow.length ? (
              <Notice tone="alert">
                <T v="small">More people than seats on {s.overflow.length} days: {s.overflow.slice(0, 4).map((o) => `${dayKeyLabel(`${o.date}|${o.batch}`)} (${o.people} for ${o.seats})`).join("; ")}.</T>
              </Notice>
            ) : null}
            {s.short.length ? (
              <Notice tone="warn">
                <T v="small">Fewer days than their team: {s.short.map((x) => `${x.name ?? "Student"} (${x.missing} fewer)`).join(", ")}.</T>
              </Notice>
            ) : null}
            <View>
              {days.map((d) => (
                <View key={`${d.date}|${d.batch}`} testID={`sched-${d.date}-${d.batch}`} style={{ paddingVertical: space[3], gap: 2, borderTopWidth: 1, borderColor: c.hairline }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" }}>
                    <T v="bodyStrong" style={{ flexShrink: 1 }}>
                      {dayKeyLabel(`${d.date}|${d.batch}`)}
                    </T>
                    {d.team ? <Tag>{d.team.name}</Tag> : <Tag tone="warn">No team</Tag>}
                    <T v="caption" tone={d.people.length > d.seats ? "alert" : "muted"} num>
                      {d.people.length} of {d.seats}
                    </T>
                  </View>
                  {d.people.length ? (
                    <T v="small" tone="muted">
                      {d.people.map((p) => (p.extra ? `${p.name ?? "Student"} (extra)` : p.name ?? "Student")).join(", ")}
                    </T>
                  ) : null}
                </View>
              ))}
            </View>
            {!all && s.days.length > days.length ? <Button kind="quiet" label={`Show all ${s.days.length} days`} onPress={() => setAll(true)} testID="sched-all" /> : null}
          </View>
        );
      }}
    </ClinicLoaded>
  );
}

/** OPD teams: Teams, Day requests and Schedule. */
export function AdminTeamsScreen() {
  const [tab, setTab] = React.useState<Tab>("teams");
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen testID="admin-teams" title="OPD teams" onRefresh={refresh} refreshing={refreshing}>
      <ScrollTabs<Tab> tabs={[{ id: "teams", name: "Teams" }, { id: "requests", name: "Same day every week requests" }, { id: "schedule", name: "Schedule" }]} value={tab} onChange={setTab} />
      <Button kind="quiet" label="Team updates" onPress={() => go("/admin/clinic/team-updates")} testID="teams-updates-open" />
      {tab === "teams" ? <TeamsTab /> : tab === "requests" ? <RequestsTab /> : <ScheduleTab />}
    </Screen>
  );
}
