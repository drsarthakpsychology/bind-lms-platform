import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { go } from "@/api/prefetch";
import { DateField } from "@/admin/date-field";
import { useAdminAction } from "@/admin/api";
import { callLink } from "@/admin/format";
import { Check, FilterChips, Notice, OptionRow, Quiet, SmallButton, Tag } from "@/admin/kit";
import { ListRow, SlotRows } from "@/admin/ui";
import { Button, screenList, Section, Sheet, T } from "@/ds";
import { openLink } from "@/lib/open";
import { space, useTheme } from "@/theme";
import { addDays, BATCH_NAME, dateLabel, todayIST } from "../logic";
import { adminRoundCalls, dayMonth, fairnessLines, ONE_TEAM_LINE, REASON_WORD, roomLines, ruleLine, regiveLine, swapLeadLine } from "../rounds";

/**
 * The made schedule, before and after Publish: the fairness strip, the
 * problems, the views by team and by day, and the hand tools. Before
 * Publish every change edits the draft (nothing is live, nobody is told);
 * after Publish the same tools change the live schedule and tell only the
 * students whose team or days change. View-only admins see no buttons.
 */

/** The admin action runner, one tap at a time (a second tap while busy is ignored). */
export function useOneAction() {
  const { run, busy } = useAdminAction();
  const lock = React.useRef(false);
  const once = async <R,>(call: () => Promise<R>, done: string | ((r: R) => string)): Promise<R | undefined> => {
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

type Team = W.ClinicRoundPreview["teams"][number];
type Member = Team["members"][number];
type Pick = { team: Team; m: Member };

const nameOf = (m: { name: string | null }) => m.name ?? "Student";

/** The fairness strip, plus how many OPD days each time of day has against what its teams need. */
export function Fairness({ p, casesPerVisit }: { p: W.ClinicRoundPreview; casesPerVisit: number }) {
  const c = useTheme();
  const [open, setOpen] = React.useState<string | null>(null);
  const rule = ruleLine(p.rule);
  const lines = [...fairnessLines(p, casesPerVisit), ...(rule ? [{ id: "rule", alert: false, ...rule }] : [])];
  const timeMissed = p.teams.flatMap((t) => t.members.filter((m) => m.gotTime === false).map((m) => ({ m, t })));
  const room = roomLines(p.room, p.stats, p.visitsEach);
  return (
    <View style={{ gap: space[2] }} testID="fairness">
      {lines.map((l) => (
        <View key={l.id} style={{ paddingVertical: space[2], borderTopWidth: 1, borderColor: c.hairline, gap: 2 }}>
          <T v="small" tone={l.alert ? "alert" : "ink"} testID={`fair-${l.id}`}>
            {l.text}
          </T>
          {l.sub ? (
            <T v="caption" tone="muted">
              {l.sub}
            </T>
          ) : null}
          {l.id === "time" && timeMissed.length ? (
            open === "time" ? (
              timeMissed.map(({ m, t }) => (
                <T key={m.userId} v="caption" tone="muted">
                  {`${nameOf(m)}, now ${t.batch}. ${m.reasons.includes("time_full") ? REASON_WORD.time_full : m.reasons.map((r) => REASON_WORD[r]).join(". ")}`}
                </T>
              ))
            ) : (
              <Button kind="text" full={false} label="Who did not" onPress={() => setOpen("time")} testID="fair-time-who" />
            )
          ) : null}
        </View>
      ))}
      {room.map((r, i) => (
        <T key={i} v="small" tone={r.alert ? "alert" : "muted"} testID={`room-${i}`}>
          {r.text}
        </T>
      ))}
    </View>
  );
}

/** "By team" as one row per team (its header) and one row per member, for the screen's virtual list. */
type TeamItem = { kind: "head"; team: Team } | { kind: "member"; team: Team; m: Member };
export function teamItems(teams: Team[]): TeamItem[] {
  return teams.flatMap((team) => [{ kind: "head" as const, team }, ...[...team.members].sort((a, b) => Number(b.lead) - Number(a.lead)).map((m) => ({ kind: "member" as const, team, m }))]);
}

function TeamHead({ t, canSwap, onSwap }: { t: Team; canSwap: boolean; onSwap: (t: Team) => void }) {
  const lead = t.members.find((m) => m.lead);
  return (
    <View testID={`pv-team-${t.key}`} style={{ paddingTop: space[4], paddingBottom: space[2], gap: space[1] }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" }}>
        <T v="bodyStrong" style={{ flexShrink: 1 }}>
          {t.name}
        </T>
        <Tag>{BATCH_NAME[t.batch]}</Tag>
        {!lead ? <Tag tone="warn">No lead</Tag> : null}
      </View>
      <T v="small" tone="muted" num>
        {`${t.members.length} students. ${t.days.length ? t.days.map((d) => dateLabel(d)).join(", ") : "No OPD days"}`}
      </T>
      {canSwap && lead ? (
        <View style={{ flexDirection: "row" }}>
          <Button kind="text" full={false} label="Swap lead" onPress={() => onSwap(t)} testID={`pv-swap-${t.key}`} />
        </View>
      ) : null}
    </View>
  );
}

function MemberRow({ team, m, canWrite, onMember }: { team: Team; m: Member; canWrite: boolean; onMember: (p: Pick) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 48, paddingVertical: space[1] }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v={m.lead ? "bodyStrong" : "body"}>
          {nameOf(m)}
          {m.lead ? " (lead)" : ""}
        </T>
        {m.reasons.length || m.locked ? (
          <T v="caption" tone="muted">
            {[...m.reasons.map((r) => REASON_WORD[r]), m.locked && !m.reasons.includes("moved_by_hand") ? REASON_WORD.moved_by_hand : ""].filter(Boolean).join(". ")}
          </T>
        ) : null}
      </View>
      {canWrite ? <SmallButton label="Change" onPress={() => onMember({ team, m })} testID={`pv-member-${m.userId}`} /> : null}
    </View>
  );
}

function DayList({ p }: { p: W.ClinicRoundPreview }) {
  const c = useTheme();
  const [all, setAll] = React.useState(false);
  const names = new Map(p.teams.flatMap((t) => t.members.map((m) => [m.userId, nameOf(m)] as const)));
  const teamName = new Map(p.teams.map((t) => [t.key, t.name] as const));
  const days = all ? p.days : p.days.slice(0, 30);
  return (
    <View>
      {days.map((d) => (
        <View key={`${d.date}|${d.batch}`} testID={`pv-day-${d.date}-${d.batch}`} style={{ paddingVertical: space[3], gap: 2, borderTopWidth: 1, borderColor: c.hairline }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" }}>
            <T v="bodyStrong" style={{ flexShrink: 1 }}>
              {`${dateLabel(d.date)}, ${d.batch}`}
            </T>
            <T v="caption" tone={d.used > d.seats ? "alert" : "muted"} num>
              {d.used} of {d.seats} seats
            </T>
          </View>
          <T v="small" tone="muted">
            {d.teams.length ? d.teams.map((k) => teamName.get(k) ?? k).join(", ") : "No team"}
            {d.guests.length ? `. With them: ${d.guests.map((g) => names.get(g) ?? "Student").join(", ")}` : ""}
          </T>
        </View>
      ))}
      {!all && p.days.length > days.length ? <Button kind="quiet" label={`Show all ${p.days.length} days`} onPress={() => setAll(true)} testID="pv-days-all" /> : null}
    </View>
  );
}

/** One student: make lead, move to another team, move one visit, or (live) take out. Says what happens before it happens. */
function MemberSheet({ pick, p, roundId, live, onClose }: { pick: Pick | null; p: W.ClinicRoundPreview; roundId: string; live: boolean; onClose: () => void }) {
  const { once, busy } = useOneAction();
  const [ask, setAsk] = React.useState<{ kind: "move"; to: Team } | { kind: "visit"; from: string; to: string } | { kind: "remove" } | { kind: "lead" } | null>(null);
  const [from, setFrom] = React.useState<string | null>(null);
  const [tell, setTell] = React.useState(true);
  if (!pick) return null;
  const { team, m } = pick;
  const name = nameOf(m);
  const today = todayIST();
  const call = (body: W.ClinicRoundPreviewEdit | W.ClinicRoundLiveEdit, done: string) => once(() => (live ? adminRoundCalls.live(roundId, body as W.ClinicRoundLiveEdit) : adminRoundCalls.edit(roundId, body as W.ClinicRoundPreviewEdit)), (r) => r.told ?? done).then((r) => r && onClose());
  const told = live ? (tell ? ` ${name} is told.` : " Nobody is told.") : " Nothing is live until you publish.";
  if (ask) {
    const line =
      ask.kind === "move"
        ? `${name} moves to ${ask.to.name} (${ask.to.batch}). ${ask.to.name} would have ${ask.to.members.length + 1}.${m.lead ? ` ${team.name} would have no lead.` : ""} Travel partners move too.`
        : ask.kind === "visit"
          ? `${name} comes on ${dateLabel(ask.to)} instead of ${dateLabel(ask.from)}.`
          : ask.kind === "lead"
            ? `${name} leads ${team.name}.`
            : `${name} is taken out of the schedule. Their OPD days from today on are removed; days already logged stay.`;
    const go = () => {
      if (ask.kind === "move") {
        if (live) return ask.to.teamId ? call({ action: "move", userId: m.userId, toTeamId: ask.to.teamId, notify: tell }, `${name} moved`) : undefined;
        return call({ action: "move", userId: m.userId, toTeamKey: ask.to.key }, `${name} moved`);
      }
      if (ask.kind === "visit") return call({ action: "visit", userId: m.userId, fromDate: ask.from, toDate: ask.to, ...(live ? { notify: tell } : {}) }, "Visit moved");
      if (ask.kind === "lead") {
        if (live) return team.teamId ? call({ action: "lead", teamId: team.teamId, userId: m.userId, notify: tell }, "Lead changed") : undefined;
        return call({ action: "lead", teamKey: team.key, userId: m.userId }, "Lead changed");
      }
      return call({ action: "remove", userId: m.userId, notify: tell }, `${name} taken out`);
    };
    return (
      <Sheet open onClose={onClose} title={ask.kind === "move" ? `Move to ${ask.to.name}?` : ask.kind === "visit" ? "Move this visit?" : ask.kind === "lead" ? "Change the lead?" : "Take out?"} testID="pv-confirm">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="pv-confirm-line">
            {line + told}
          </T>
          {live ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
              <Check on={tell} onPress={() => setTell((x) => !x)} label="Tell the students" testID="pv-tell" />
              <T v="body">Tell the students</T>
            </View>
          ) : null}
          <Button kind={ask.kind === "remove" ? "quiet" : "primary"} label={ask.kind === "move" ? "Move" : ask.kind === "visit" ? "Move visit" : ask.kind === "lead" ? "Make lead" : "Take out"} busy={busy} needsServer onPress={() => go()} testID="pv-confirm-go" />
          <Button kind="text" label="Back" onPress={() => setAsk(null)} testID="pv-confirm-back" />
        </View>
      </Sheet>
    );
  }
  const others = p.teams.filter((t) => t.key !== team.key && (!live || t.teamId));
  const myDates = [...team.days, ...p.days.filter((d) => d.guests.includes(m.userId)).map((d) => d.date)].filter((d) => d >= today).sort();
  const free = from ? p.days.filter((d) => d.batch === team.batch && d.date >= today && d.used < d.seats && !myDates.includes(d.date)) : [];
  return (
    <Sheet open onClose={onClose} title={name} testID="pv-member-sheet">
      <View style={{ gap: space[3] }}>
        {!m.lead ? <Button kind="quiet" label={`Make lead of ${team.name}`} onPress={() => setAsk({ kind: "lead" })} testID="pv-lead" /> : null}
        {others.length ? <T v="small" tone="muted">Move to</T> : <Quiet>No other team.</Quiet>}
        {others.map((t) => (
          <OptionRow key={t.key} label={t.name} meta={`${BATCH_NAME[t.batch]}, ${t.members.length} students`} on={false} onPress={() => setAsk({ kind: "move", to: t })} testID={`pv-move-${t.key}`} />
        ))}
        {myDates.length ? (
          <View style={{ gap: space[2] }}>
            <T v="small" tone="muted">
              Move one visit
            </T>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
              {myDates.map((d) => (
                <SmallButton key={d} label={dateLabel(d)} onPress={() => setFrom(d)} testID={`pv-from-${d}`} />
              ))}
            </View>
            {from ? (
              <View style={{ gap: space[2] }}>
                <T v="small">{`From ${dateLabel(from)} to`}</T>
                {free.length ? (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                    {free.slice(0, 16).map((d) => (
                      <SmallButton key={d.date} label={dateLabel(d.date)} onPress={() => setAsk({ kind: "visit", from, to: d.date })} testID={`pv-to-${d.date}`} />
                    ))}
                  </View>
                ) : (
                  <Quiet>No date with a free seat.</Quiet>
                )}
              </View>
            ) : null}
          </View>
        ) : null}
        {live ? <Button kind="text" label="Take out of the schedule" onPress={() => setAsk({ kind: "remove" })} testID="pv-remove" /> : null}
      </View>
    </Sheet>
  );
}

function SwapSheet({ team, p, roundId, live, onClose }: { team: Team | null; p: W.ClinicRoundPreview; roundId: string; live: boolean; onClose: () => void }) {
  const { once, busy } = useOneAction();
  const [to, setTo] = React.useState<Team | null>(null);
  const [tell, setTell] = React.useState(true);
  if (!team) return null;
  // Published (round 15): only saved teams with a lead each can swap, and it asks first.
  const others = p.teams.filter((t) => t.key !== team.key && t.members.some((m) => m.lead) && (!live || (t.teamId && team.teamId)));
  if (live && to) {
    return (
      <Sheet open onClose={onClose} title="Swap the leads?" testID="pv-swap-sheet">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="pv-swap-line">
            {swapLeadLine(team, to, tell)}
          </T>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
            <Check on={tell} onPress={() => setTell((x) => !x)} label="Tell the students" testID="pv-swap-tell" />
            <T v="body">Tell the students</T>
          </View>
          <Button kind="primary" label="Swap lead" busy={busy} needsServer onPress={() => once(() => adminRoundCalls.live(roundId, { action: "swapLead", a: team.teamId!, b: to.teamId!, notify: tell }), (r) => r.told ?? "Leads swapped").then((r) => r && onClose())} testID="pv-swap-go" />
          <Button kind="text" label="Back" onPress={() => setTo(null)} testID="pv-swap-back" />
        </View>
      </Sheet>
    );
  }
  return (
    <Sheet open onClose={onClose} title={`Swap the lead of ${team.name} with`} testID="pv-swap-sheet">
      <View style={{ gap: space[2] }}>
        {others.length ? null : <Quiet>No other team has a lead.</Quiet>}
        {others.map((t) => (
          <OptionRow key={t.key} label={t.name} meta={`Lead: ${t.leadName ?? "Student"}`} on={false} onPress={() => (live ? setTo(t) : !busy && void once(() => adminRoundCalls.edit(roundId, { action: "swapLead", a: team.key, b: t.key }), (r) => r.told ?? "Leads swapped").then((r) => r && onClose()))} testID={`pv-swap-${t.key}-go`} />
        ))}
      </View>
    </Sheet>
  );
}

/** Add a student who is not in the schedule (joined later): to the smallest team of a time of day, or one picked. */
function AddSheet({ person, p, roundId, onClose }: { person: { userId: string; name: string | null } | null; p: W.ClinicRoundPreview; roundId: string; onClose: () => void }) {
  const { once, busy } = useOneAction();
  const [tell, setTell] = React.useState(true);
  if (!person) return null;
  const teams = p.teams.filter((t) => t.teamId).sort((a, b) => a.members.length - b.members.length);
  const add = (toTeamId?: string) => !busy && void once(() => adminRoundCalls.live(roundId, { action: "add", userId: person.userId, toTeamId, notify: tell }), (r) => r.told ?? `${nameOf(person)} added`).then((r) => r && onClose());
  return (
    <Sheet open onClose={onClose} title={`Add ${nameOf(person)}`} testID="pv-add-sheet">
      <View style={{ gap: space[3] }}>
        <T v="small" tone="muted">
          They join the team and get its OPD days from today on, minus their dates away.
        </T>
        <Button label="Add to the smallest team" busy={busy} needsServer onPress={() => add()} testID="pv-add-auto" />
        {teams.map((t) => (
          <OptionRow key={t.key} label={t.name} meta={`${BATCH_NAME[t.batch]}, ${t.members.length} students`} on={false} onPress={() => add(t.teamId!)} testID={`pv-add-${t.key}`} />
        ))}
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
          <Check on={tell} onPress={() => setTell((x) => !x)} label="Tell the student" testID="pv-add-tell" />
          <T v="body">Tell the student</T>
        </View>
      </View>
    </Sheet>
  );
}

function PublishSheet({ open, round, people, roundId, onClose, onDone }: { open: boolean; round: { startDate: string; endDate: string }; people: number; roundId: string; onClose: () => void; onDone: (undoUntil?: string) => void }) {
  const { once, busy } = useOneAction();
  const [tell, setTell] = React.useState(true);
  if (!open) return null;
  const go = async () => {
    const r = await once(() => adminRoundCalls.publish(roundId, { notify: tell, holdNotices: true }), (x) => (x.already ? "This schedule was already published. Nobody was told again." : x.undoUntil ? (tell ? "Published. Students are told in 5 minutes unless you undo." : "Published.") : tell ? `Published. ${x.notified} ${x.notified === 1 ? "student" : "students"} told.` : "Published. Nobody was told."));
    if (r) {
      onClose();
      onDone(r.undoUntil);
    }
  };
  return (
    <Sheet open onClose={onClose} title={`Publish the OPD schedule for ${dayMonth(round.startDate)} to ${dayMonth(round.endDate)}?`} testID="pv-publish-sheet">
      <View style={{ gap: space[4] }}>
        <T tone="muted" testID="pv-publish-line">
          {tell ? `${people} students will be told once. Their OPD days from today on are replaced by this schedule; days already logged stay.` : "Nobody is told. Their OPD days from today on are replaced by this schedule; days already logged stay."}
        </T>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
          <Check on={tell} onPress={() => setTell((x) => !x)} label="Tell students" testID="pv-publish-tell" />
          <T v="body">Tell students</T>
        </View>
        <Button label="Publish" busy={busy} needsServer onPress={() => go()} testID="pv-publish-go" />
        <Button kind="text" label="Cancel" onPress={onClose} />
      </View>
    </Sheet>
  );
}

function ShuffleSheet({ open, p, roundId, onClose }: { open: boolean; p: W.ClinicRoundPreview; roundId: string; onClose: () => void }) {
  const { once, busy } = useOneAction();
  if (!open) return null;
  const shuffle = (keep: boolean) => void once(() => adminRoundCalls.make(roundId, keep ? { reroll: true, keepHandMoves: true } : { reroll: true }), "New teams made").then((r) => r && onClose());
  if (!p.edits && !p.handLeads)
    return (
      <Sheet open onClose={onClose} title="Shuffle teams again?" testID="pv-shuffle-sheet">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="pv-shuffle-line">
            New random teams are made from the same answers and leads. Nothing is live until you publish.
          </T>
          <Button label="Shuffle" busy={busy} needsServer onPress={() => shuffle(false)} testID="pv-shuffle-go" />
          <Button kind="text" label="Cancel" onPress={onClose} />
        </View>
      </Sheet>
    );
  return (
    <Sheet open onClose={onClose} title="You moved students by hand. Keep those moves?" testID="pv-shuffle-sheet">
      <View style={{ gap: space[4] }}>
        {p.handLeads ? (
          <T tone="muted" testID="pv-shuffle-leads">
            Lead changes you made by hand are not kept. Pick those leads again after the shuffle.
          </T>
        ) : null}
        <Button label="Keep my moves" busy={busy} needsServer onPress={() => shuffle(true)} testID="pv-shuffle-keep" />
        <Button kind="quiet" label="Start fresh" disabled={busy} onPress={() => shuffle(false)} testID="pv-shuffle-fresh" />
      </View>
    </Sheet>
  );
}

/**
 * The preview (draft) or the published schedule. `live` is true on the
 * Published tab. `onPublished` moves the screen to the Published tab.
 */
export function PreviewBody({ p, round, canWrite, casesPerVisit, live, onPublished }: { p: W.ClinicRoundPreview; round: NonNullable<W.ClinicRoundAdmin["round"]>; canWrite: boolean; casesPerVisit: number; live: boolean; onPublished?: (undoUntil?: string) => void }) {
  const [view, setView] = React.useState<"teams" | "days">("teams");
  const [member, setMember] = React.useState<Pick | null>(null);
  const [swap, setSwap] = React.useState<Team | null>(null);
  const [adding, setAdding] = React.useState<{ userId: string; name: string | null } | null>(null);
  const [publishing, setPublishing] = React.useState(false);
  const [shuffling, setShuffling] = React.useState(false);
  const [discarding, setDiscarding] = React.useState(false);
  const [regive, setRegive] = React.useState(false);
  const { once, busy } = useOneAction();
  if (!p.made) return <Quiet>{live ? "Nothing is published yet." : "No schedule yet. Make it in step 3."}</Quiet>;
  const hard = p.problems.filter((x) => x.hard);
  const soft = p.problems.filter((x) => !x.hard);
  const people = p.teams.reduce((n, t) => n + t.members.length, 0);
  const draft = !live && round.status === "draft";
  return (
    <View style={{ gap: space[5] }} testID={live ? "published-view" : "preview-view"}>
      {p.stale.length ? (
        <Notice tone="warn" testID="pv-stale">
          <T v="small">{`Things changed since this preview: ${p.stale.join(" ")} Make it again or fix them below.`}</T>
        </Notice>
      ) : null}
      {hard.length ? (
        <Notice tone="alert" testID="pv-hard">
          <T v="small">{`Fix these before you publish: ${hard.map((x) => x.text).join(" ")}`}</T>
        </Notice>
      ) : null}
      {soft.length ? (
        <Notice tone="plain" testID="pv-soft">
          <T v="small">{soft.map((x) => x.text).join(" ")}</T>
        </Notice>
      ) : null}
      {p.noSession.length ? (
        <T v="small" tone="muted" testID="pv-no-session">
          {`${p.noSession.length} OPD ${p.noSession.length === 1 ? "date has" : "dates have"} no session in the timetable yet. You can mark who came once there is one.`}
        </T>
      ) : null}
      <Section title={live ? "The published schedule" : "How fair it is"}>
        <Fairness p={p} casesPerVisit={casesPerVisit} />
      </Section>
      {p.edits ? (
        <T v="caption" tone="muted" num>
          {`${p.edits} ${p.edits === 1 ? "change" : "changes"} made by hand.`}
        </T>
      ) : null}
      {live && canWrite ? (
        <View style={{ gap: space[2], alignItems: "flex-start" }}>
          <Button label="Put a student on a day" onPress={() => go("/admin/clinic/opd-day")} testID="pv-day" />
          <SmallButton label="Give days again, same teams" onPress={() => setRegive(true)} testID="pv-regive" />
        </View>
      ) : null}
      {draft && canWrite ? (
        <View style={{ gap: space[2] }}>
          <Button label="Publish" disabled={hard.length > 0} onPress={() => setPublishing(true)} testID="pv-publish" />
          {hard.length > 0 ? (
            <T v="small" tone="muted" testID="pv-publish-why">
              Publish is off until the problems above are fixed.
            </T>
          ) : null}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
            <SmallButton label="Shuffle teams again" onPress={() => setShuffling(true)} testID="pv-shuffle" />
            <SmallButton label="Start over" danger onPress={() => setDiscarding(true)} testID="pv-discard" />
          </View>
        </View>
      ) : null}
      {live && p.notInSchedule?.length ? (
        <Section title="Not in the schedule">
          {p.notInSchedule.map((s) => (
            <View key={s.userId} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 44 }}>
              <T v="body" style={{ flex: 1 }}>
                {nameOf(s)}
              </T>
              {canWrite ? <SmallButton label="Add to schedule" onPress={() => setAdding(s)} testID={`pv-add-${s.userId}`} /> : null}
            </View>
          ))}
        </Section>
      ) : null}
      <FilterChips label="Show" value={view} onChange={setView} testID="pv-view" options={[{ id: "teams", name: "By team" }, { id: "days", name: "By day" }]} />
      {view === "teams" ? (
        <SlotRows
          list={screenList<TeamItem>({
            data: teamItems(p.teams),
            keyOf: (x) => (x.kind === "head" ? `h|${x.team.key}` : `m|${x.team.key}|${x.m.userId}`),
            typeOf: (x) => x.kind,
            render: (x, i) => (
              <ListRow index={i}>
                {x.kind === "head" ? <TeamHead t={x.team} canSwap={canWrite && (draft || (live && !!x.team.teamId))} onSwap={setSwap} /> : <MemberRow team={x.team} m={x.m} canWrite={canWrite && (draft || live)} onMember={setMember} />}
              </ListRow>
            ),
          })}
        />
      ) : (
        <DayList p={p} />
      )}
      <MemberSheet key={`member-${member ? `${member.team.key}|${member.m.userId}` : "none"}`} pick={member} p={p} roundId={round.id} live={live} onClose={() => setMember(null)} />
      <SwapSheet key={`swap-${swap?.key ?? "none"}`} team={swap} p={p} roundId={round.id} live={live} onClose={() => setSwap(null)} />
      <AddSheet key={`add-${adding?.userId ?? "none"}`} person={adding} p={p} roundId={round.id} onClose={() => setAdding(null)} />
      <PublishSheet open={publishing} round={round} people={people} roundId={round.id} onClose={() => setPublishing(false)} onDone={(u) => onPublished?.(u)} />
      <ShuffleSheet open={shuffling} p={p} roundId={round.id} onClose={() => setShuffling(false)} />
      <RegiveSheet open={regive} p={p} roundId={round.id} onClose={() => setRegive(false)} />
      <Sheet open={discarding} onClose={() => setDiscarding(false)} title="Start over?" testID="pv-discard-sheet">
        <View style={{ gap: space[4] }}>
          <T tone="muted">This schedule is thrown away. Answers and leads are kept.</T>
          <Button kind="quiet" label="Start over" busy={busy} needsServer onPress={() => once(() => adminRoundCalls.edit(round.id, { action: "discard" }), "Schedule thrown away").then((r) => r && setDiscarding(false))} testID="pv-discard-go" />
        </View>
      </Sheet>
    </View>
  );
}

/**
 * "Give days again, same teams" on the published schedule (owner, 21 and 23 Dec 2026): teams, leads
 * and members stay. Days up to the "Keep days up to" date stay and count; later days are worked out
 * again, one team per session unless that is turned off. Students are told once.
 */
function RegiveSheet({ open, p, roundId, onClose }: { open: boolean; p: W.ClinicRoundPreview; roundId: string; onClose: () => void }) {
  const { once, busy } = useOneAction();
  const today = todayIST();
  const [keep, setKeep] = React.useState(today);
  const [oneTeam, setOneTeam] = React.useState(true);
  const [seats, setSeats] = React.useState(() => Math.max(1, ...p.days.map((d) => d.seats)));
  const [tell, setTell] = React.useState(true);
  const [found, setFound] = React.useState<NonNullable<W.ClinicRoundPreview["regive"]> | null>(null);
  if (!open) return null;
  const until = keep > today ? keep : today;
  const body = { action: "regive" as const, keepUntil: until, oneTeam, ...(oneTeam ? {} : { seats }), notify: tell };
  // First the server works it out and shows who changes on the first days; only then can it be confirmed.
  const go = () =>
    found
      ? once(() => adminRoundCalls.live(roundId, body), (r) => regiveLine(r.regive, tell)).then((r) => {
          if (!r) return;
          setFound(null);
          onClose();
        })
      : once(() => adminRoundCalls.live(roundId, { ...body, check: true }), "").then((r) => r && setFound(r.regive ?? { changed: true, notified: 0 }));
  const change = <V,>(set: (v: V) => void) => (v: V) => {
    set(v);
    setFound(null);
  };
  return (
    <Sheet open onClose={onClose} title="Give the OPD days again?" testID="pv-regive-sheet">
      <View style={{ gap: space[4] }}>
        <T tone="muted" testID="pv-regive-line">{`Teams, leads and members stay as they are. Days up to ${dateLabel(until)} stay and count. Days from ${dateLabel(addDays(until, 1))} are worked out again.`}</T>
        <DateField label="Keep days up to" value={keep} onChange={change(setKeep)} min={today} testID="pv-regive-keep" />
        <View style={{ gap: space[1] }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
            <Check on={oneTeam} onPress={() => change(setOneTeam)(!oneTeam)} label="One team per session" testID="pv-regive-oneteam" />
            <T v="body">One team per session</T>
          </View>
          <T v="small" tone="muted">
            {ONE_TEAM_LINE}
          </T>
        </View>
        {oneTeam ? null : (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
            <T v="body" style={{ flex: 1 }} num>{`Seats per session: ${seats}`}</T>
            <SmallButton label="Fewer" onPress={() => change(setSeats)(Math.max(1, seats - 1))} testID="pv-regive-less" />
            <SmallButton label="More" onPress={() => change(setSeats)(Math.min(200, seats + 1))} testID="pv-regive-more" />
          </View>
        )}
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
          <Check on={tell} onPress={() => setTell((x) => !x)} label="Tell students" testID="pv-regive-tell" />
          <T v="body">Tell students (one notice and one email each)</T>
        </View>
        {found ? <SoonList found={found} /> : null}
        <Button label={!found ? "See who changes first" : found.changed ? (tell ? "Give these days and tell students" : "Give these days") : "Save, nothing changes"} busy={busy} needsServer onPress={() => void go()} testID="pv-regive-go" />
      </View>
    </Sheet>
  );
}

const SOON_WORD = { new: "Comes, new", same: "Comes, as before", off: "Does not come any more" } as const;

/** Before it is confirmed: who comes and who no longer comes on the first days, each with a call button. */
function SoonList({ found }: { found: NonNullable<W.ClinicRoundPreview["regive"]> }) {
  const c = useTheme();
  if (!found.soon) return null;
  return (
    <View style={{ gap: space[3], borderTopWidth: 1, borderColor: c.hairline, paddingTop: space[3] }} testID="pv-regive-soon">
      <T v="bodyStrong">{found.changed ? "The first days. Call these students if you can." : "The days come out the same."}</T>
      {found.soon.map((d) => (
        <View key={`${d.date}|${d.batch}`}>
          <T v="small">{`${dateLabel(d.date)}, ${d.batch}`}</T>
          {d.people.map((p) => (
            <View key={p.userId} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 48, borderTopWidth: 1, borderColor: c.hairline }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v="body">{nameOf(p)}</T>
                <T v="small" tone={p.state === "off" ? "alert" : "muted"}>
                  {SOON_WORD[p.state]}
                </T>
              </View>
              {p.phone ? <SmallButton label="Call" onPress={() => void openLink(callLink(p.phone!))} testID={`pv-soon-call-${p.userId}`} /> : null}
            </View>
          ))}
        </View>
      ))}
      {found.short?.length ? <T v="small" tone="alert">{`Fewer visits: ${found.short.map((s) => `${nameOf(s)} (${s.missing} short)`).join(", ")}.`}</T> : null}
    </View>
  );
}

/** "Published. Undo" for a few minutes after publishing: back to review, the waiting notices never go. */
export function UndoBar({ roundId, until, onUndone }: { roundId: string; until: string; onUndone: () => void }) {
  const { once, busy } = useOneAction();
  const end = Date.parse(until);
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!Number.isFinite(end) || now >= end) return null;
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  const go = async () => {
    const r = await once(() => adminRoundCalls.patch(roundId, { action: "undoPublish" }), "Undone. The schedule is back in review. Nobody was told.");
    if (r) onUndone();
  };
  return (
    <Notice tone="plain" testID="pv-undo">
      <View style={{ gap: space[2] }}>
        <T v="small">{`Published. Undo for ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</T>
        <Button kind="quiet" label="Undo" busy={busy} needsServer onPress={() => void go()} testID="pv-undo-go" />
      </View>
    </Notice>
  );
}
