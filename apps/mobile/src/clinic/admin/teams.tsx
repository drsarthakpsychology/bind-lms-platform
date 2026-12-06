import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { useAdminAction, useRefreshAdmin } from "@/admin/api";
import { Check, FilterChips, Notice, OptionRow, Quiet, ScrollTabs, SmallButton, Tag } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { Screen, Locked } from "@/admin/ui";
import { Button, Field, RowsSkeleton, Section, Sheet, T } from "@/ds";
import { space, useTheme } from "@/theme";
import { useCohortId } from "../api";
import { BATCH_NAME } from "../logic";
import { adminTeamCalls, dayKeyLabel, syncLine, timesLine, useDayRequests, useTeamSchedule, useTeamsAdmin, WEEKDAY_LONG, WEEKDAY_SHORT } from "../teams";
import { ClinicLoaded } from "./kit";

/**
 * OPD teams for the admin: pick leads and make teams per time of day, move a
 * student, change a lead, rename; approve fixed day requests; the schedule by
 * day (it updates itself; "Update schedule" applies anything waiting).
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
  const tooMany = leads.length > 0 && per > view.rule.max;
  const go = async () => {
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
          {w?.hasTeams ? "New students go into a new team. A lead is optional." : `Tick about ${w?.suggestedLeads ?? 1} (at least ${w?.leadsNeeded ?? 1}). Each team gets ${view.rule.min} to ${view.rule.max}.`}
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
          <T v="small" tone={tooMany ? "alert" : "muted"} num testID="lead-line">
            {tooMany ? `Too many in each team. Pick ${(w?.leadsNeeded ?? 0) - leads.length} more.` : `About ${per} in each team.`}
          </T>
        ) : null}
        <Button label={leads.length ? `Make ${leads.length} ${leads.length === 1 ? "team" : "teams"}` : "Make a new team"} busy={busy} disabled={tooMany || (!w?.hasTeams && !leads.length)} needsServer onPress={() => void go()} testID="lead-make" />
      </View>
    </Sheet>
  );
}

function MemberSheet({ pick, view, onClose }: { pick: { team: W.ClinicTeam; member: W.ClinicTeamMember } | null; view: W.ClinicTeamsView; onClose: () => void }) {
  const { once, busy } = useOneAction();
  if (!pick) return null;
  const { team, member } = pick;
  const act = async (body: W.ClinicTeamEditBody, done: string | ((r: W.ClinicTeamsResult) => string)) => {
    if (await once(() => adminTeamCalls.change(body), done)) onClose();
  };
  return (
    <Sheet open onClose={onClose} title={member.name ?? "Student"} testID="member-sheet">
      <View style={{ gap: space[3] }}>
        {!member.lead ? <Button kind="quiet" label={`Make lead of ${team.name}`} busy={busy} needsServer onPress={() => void act({ cohortId: view.cohortId, action: "lead", teamId: team.id, userId: member.userId }, "Lead changed")} testID="member-lead" /> : null}
        <T v="small" tone="muted">
          Move to
        </T>
        {view.teams
          .filter((t) => t.id !== team.id)
          .map((t) => (
            <OptionRow key={t.id} label={t.name} meta={`${BATCH_NAME[t.batch]}, ${t.members.length} students`} on={false} onPress={() => void act({ cohortId: view.cohortId, action: "move", teamId: t.id, userId: member.userId }, (r) => syncLine(r.sync))} testID={`move-${t.id}`} />
          ))}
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
        <Button label="Save" busy={busy} disabled={!name.trim()} needsServer onPress={() => void once(() => adminTeamCalls.change({ cohortId, action: "rename", teamId: team.id, name: name.trim() }), "Renamed").then((r) => r && onClose())} testID="rename-save" />
      </View>
    </Sheet>
  );
}

function TeamCard({ t, onMember, onRename, canWrite }: { t: W.ClinicTeam; onMember: (m: W.ClinicTeamMember) => void; onRename: () => void; canWrite: boolean }) {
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
      {canWrite ? (
        <Button kind="text" full={false} label="Rename" onPress={onRename} testID={`rename-${t.id}`} />
      ) : null}
    </View>
  );
}

function TeamsTab() {
  const q = useTeamsAdmin();
  const { canWrite } = useAdminRole();
  const [leadFor, setLeadFor] = React.useState<W.ClinicBatch | null>(null);
  const [member, setMember] = React.useState<{ team: W.ClinicTeam; member: W.ClinicTeamMember } | null>(null);
  const [rename, setRename] = React.useState<W.ClinicTeam | null>(null);
  return (
    <ClinicLoaded admin q={q} what="the teams" skeleton={<RowsSkeleton rows={4} />}>
      {(v) =>
        !v.ready ? (
          <NotReady what="OPD teams" />
        ) : (
          <View style={{ gap: space[5] }}>
            {(["morning", "evening"] as const).map((b) => {
              const teams = v.teams.filter((t) => t.batch === b);
              const w = v.waiting.find((x) => x.batch === b);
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
                      </View>
                    ) : null}
                    {teams.length ? teams.map((t) => <TeamCard key={t.id} t={t} canWrite={canWrite} onMember={(m) => setMember({ team: t, member: m })} onRename={() => setRename(t)} />) : !w?.count ? <Quiet>No {b} students yet.</Quiet> : null}
                  </View>
                </Section>
              );
            })}
            <LeadSheet key={leadFor ?? "none"} batch={leadFor} view={v} onClose={() => setLeadFor(null)} />
            <MemberSheet pick={member} view={v} onClose={() => setMember(null)} />
            <RenameSheet key={rename?.id ?? "none"} team={rename} cohortId={v.cohortId} onClose={() => setRename(null)} />
          </View>
        )
      }
    </ClinicLoaded>
  );
}

/* ----------------------------------------------------------- requests */

function RequestsTab() {
  const [status, setStatus] = React.useState<"pending" | "all">("pending");
  const q = useDayRequests(status);
  const { once, busy } = useOneAction();
  const c = useTheme();
  return (
    <View style={{ gap: space[3] }}>
      <FilterChips label="Show" value={status} onChange={setStatus} testID="dayreq-filter" options={[{ id: "pending", name: "Waiting" }, { id: "all", name: "All" }]} />
      <ClinicLoaded admin q={q} what="same day every week requests" skeleton={<RowsSkeleton rows={3} />}>
        {(d) =>
          !d.ready ? (
            <NotReady what="Same day every week requests" />
          ) : d.requests.length ? (
            <View>
              {d.requests.map((r) => (
                <View key={r.id} testID={`dayreq-${r.id}`} style={{ paddingVertical: space[4], gap: space[1], borderTopWidth: 1, borderColor: c.hairline }}>
                  <T v="bodyStrong">{r.name ?? "Student"}</T>
                  <T v="small">
                    Every {WEEKDAY_LONG[r.weekday]}
                    {r.batch ? `, ${BATCH_NAME[r.batch].toLowerCase()}` : ""}
                    {r.teamName ? `, ${r.teamName}` : ""}
                  </T>
                  {r.reason ? (
                    <T v="small" tone="muted">
                      “{r.reason}”
                    </T>
                  ) : null}
                  {r.warning ? <Tag tone="warn">{r.warning}</Tag> : null}
                  {r.status === "pending" ? (
                    <Locked>
                      <View style={{ flexDirection: "row", gap: space[2], paddingTop: space[1] }}>
                        <SmallButton label="Approve" busy={busy} onPress={() => void once(() => adminTeamCalls.decide(r.id, { decision: "approve" }), `Approved for ${r.name ?? "the student"}`)} testID={`dayreq-${r.id}-approve`} />
                        <SmallButton label="Not approve" danger busy={busy} onPress={() => void once(() => adminTeamCalls.decide(r.id, { decision: "reject" }), "Not approved")} testID={`dayreq-${r.id}-reject`} />
                      </View>
                    </Locked>
                  ) : (
                    <T v="caption" tone="muted">
                      {{ approved: "Approved", rejected: "Not approved", withdrawn: "Withdrawn", pending: "Waiting" }[r.status]}
                    </T>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <Quiet>{status === "pending" ? "Nothing waiting." : "No requests yet."}</Quiet>
          )
        }
      </ClinicLoaded>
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
    <ClinicLoaded admin q={q} what="the schedule" skeleton={<RowsSkeleton rows={6} />}>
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
      {tab === "teams" ? <TeamsTab /> : tab === "requests" ? <RequestsTab /> : <ScheduleTab />}
    </Screen>
  );
}
