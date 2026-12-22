import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { adminFailLine, useRefreshAdmin } from "@/admin/api";
import { DateField } from "@/admin/date-field";
import { Check, FilterChips, Notice, OptionRow, Quiet, ScrollTabs, SearchBox, SmallButton, Tag, TabSwap } from "@/admin/kit";
import { useAdminRole } from "@/admin/role";
import { ListRow, Screen, SlotRows } from "@/admin/ui";
import { Button, Field, RowsSkeleton, screenList, Section, Sheet, T } from "@/ds";
import { space, useTheme } from "@/theme";
import { addDays, BATCH_NAME, dateLabel, parseClock, todayIST } from "../logic";
import { adminRoundCalls, ADMIN_STATUS_WORD, changeAsk, changeDecisionLine, closeLine, dayMonth, INVITE_WORDS, inviteEveryone, inviteListMode, inviteResultLines, leadEstimateOf, leadsLiveLines, moreLeadsText, NEXT_PERIOD, ONE_TEAM, ONE_TEAM_LINE, roomLines, suggestLine, timePrefLabel, useChangeQueue, useRoundAdmin, useRoundPreview, type ChangeRow } from "../rounds";
import { WEEKDAY_SHORT } from "../teams";
import { go } from "@/api/prefetch";
import { boardCalls, useBoard } from "../plan-api";
import { ClinicLoaded, MultiPills, Stepper } from "./kit";
import { PreviewBody, UndoBar, useOneAction } from "./round-preview";

/**
 * OPD schedule for the admin (plan section B): 1 Preferences (open the round,
 * who answered, remind, close, more time, cancel, fill for a student),
 * 2 Leads, 3 Make schedule, 4 Preview, 5 Published, and Requests (change
 * requests after publish). Reads work for every admin; writes are for the
 * Super Admin only, and a view-only admin sees no buttons at all. An older
 * server or a missing database step shows one plain line.
 *
 * Invite list (when the server sends `invite`): the Super Admin pastes emails
 * (when opening, or later), sees what matched, takes one student off, lets a
 * student change a saved answer once more, or clears the list. With no list,
 * every student in the cohort sees the form, and the tab says so.
 */

type InviteResult = NonNullable<W.ClinicRoundAdmin["inviteResult"]>;
/** The last invite answer, kept by the screen so it survives the reload after opening a round. */
type LastInvite = { result: InviteResult; at: number } | null;
type SetLastInvite = (x: LastInvite) => void;

type Tab = "prefs" | "leads" | "make" | "preview" | "published" | "requests";
const TABS: { id: Tab; name: string }[] = [
  { id: "prefs", name: "Answers" },
  { id: "leads", name: "Leads" },
  { id: "make", name: "Make" },
  { id: "preview", name: "Review" },
  { id: "published", name: "Published" },
  { id: "requests", name: "Requests" },
];

export const NOT_READY_LINE = "OPD preferences are not switched on yet. They start once the OPD preferences database update is run.";
export const VIEW_ONLY_LINE = "You can look. Only a Super Admin can change the OPD schedule.";

/** The step to open on: where the round is now. */
export function tabFor(r: W.ClinicRoundAdmin["round"]): Tab {
  if (!r || r.status === "cancelled") return "prefs";
  if (r.status === "collecting") return r.open ? "prefs" : "leads";
  if (r.status === "closed") return "leads";
  if (r.status === "draft") return "preview";
  return "published";
}

const live = (r: W.ClinicRoundAdmin["round"]) => !!r && r.status !== "published" && r.status !== "cancelled" && r.status !== "publishing";

/* ------------------------------------------------------- 1 Preferences */

function CloseTime({ on, time, setOn, setTime, label }: { on: string; time: string; setOn: (v: string) => void; setTime: (v: string) => void; label: string }) {
  return (
    <View style={{ gap: space[3] }}>
      <DateField label={label} value={on} onChange={setOn} min={todayIST()} testID="round-close-on" />
      <Field label="At" value={time} onChangeText={setTime} maxLength={8} hint="For example 9 pm. India time." testID="round-close-time" />
    </View>
  );
}

/** What matched after pasting emails; the emails that did not are listed under their line, selectable to copy. */
function InviteResultBlock({ r, onClose }: { r: InviteResult; onClose: () => void }) {
  return (
    <Notice tone={r.notFound.length || r.notInCohort.length ? "warn" : "plain"} testID="round-invite-result" action={<SmallButton label="Done" onPress={onClose} testID="round-invite-result-close" />}>
      <View style={{ gap: space[2] }}>
        {inviteResultLines(r).map((l) => (
          <View key={l.id} style={{ gap: 2 }} testID={`round-invite-${l.id}`}>
            <T v="small">{l.text}</T>
            {l.emails?.length ? (
              <T v="small" tone="muted" selectable testID={`round-invite-${l.id}-emails`}>
                {l.emails.join("\n")}
              </T>
            ) : null}
          </View>
        ))}
      </View>
    </Notice>
  );
}

/**
 * The OPD dates from step 1 (the one place they are set, owner 21 Dec 2026).
 * Null on an older server that does not send them: the round keeps its own
 * date pickers then.
 */
export function useStep1Dates(round?: { startDate: string; endDate: string; status: string } | null): { start: string | null; end: string | null } | null {
  const board = useBoard();
  const b = board.data && board.data.ready ? board.data : null;
  return b && "startDate" in b.rules ? step1DatesOf(b.rules, round) : null;
}

/** Step 1's dates, or the round's own dates when step 1 has none saved (the round always carries its dates). */
export function step1DatesOf(rules: { startDate?: string | null; endDate?: string | null }, round?: { startDate: string; endDate: string; status: string } | null): { start: string | null; end: string | null } {
  const live = round && round.status !== "cancelled" ? round : null;
  return { start: rules.startDate ?? live?.startDate ?? null, end: rules.endDate ?? live?.endDate ?? null };
}

/** Why Make schedule cannot be tapped yet, in plain words (null: it can). */
export function makeWhy(x: { open: boolean; noLeads: boolean; days: number; start: string; end: string }): string | null {
  if (x.open) return "Make schedule is off because preferences are still open. Close them first.";
  if (x.noLeads) return "Make schedule is off because no leads are picked. Pick leads first.";
  if (!x.start || !x.end) return "Make schedule is off because the From and To dates are empty.";
  if (x.end < x.start) return "Make schedule is off because the To date is before the From date.";
  if (!x.days) return "Make schedule is off because no OPD day of the week is ticked.";
  return null;
}

export const PLANNER_ON_LINE = "The automatic planner is on, so teams with leads cannot be made here. Switch the planner off to make teams with your leads.";

/** "OPD dates: 22 Dec to 22 Feb." with the way to step 1, or the line to set them first. */
function Step1Dates({ dates }: { dates: { start: string | null; end: string | null } }) {
  const set = Boolean(dates.start && dates.end);
  return (
    <View style={{ gap: space[2] }} testID="round-step1-dates">
      <T>{set ? `OPD dates: ${dayMonth(dates.start!)} to ${dayMonth(dates.end!)}.` : "Set the OPD dates in step 1 first."}</T>
      <Button kind="text" full={false} label={set ? "Change them in step 1" : "Go to step 1"} onPress={() => go("/admin/clinic/rules")} testID="round-step1-go" />
    </View>
  );
}

function OpenRound({ v, setLast }: { v: W.ClinicRoundAdmin; setLast: SetLastInvite }) {
  const today = todayIST();
  const last = v.history.find((h) => h.publishedAt);
  const step1 = useStep1Dates(v.round);
  const [ownStart, setStart] = React.useState(v.defaults.startDate && v.defaults.startDate >= today ? v.defaults.startDate : addDays(today, 7));
  const [ownEnd, setEnd] = React.useState(v.defaults.endDate && v.defaults.endDate >= today ? v.defaults.endDate : addDays(today, 62));
  // With step 1's dates the round uses them as they are; no second date picker.
  const start = step1 ? (step1.start ?? "") : ownStart;
  const end = step1 ? (step1.end ?? "") : ownEnd;
  const noDates = Boolean(step1 && (!step1.start || !step1.end));
  const [closesOn, setClosesOn] = React.useState(addDays(today, 5));
  const [closesTime, setClosesTime] = React.useState("9 pm");
  const [copy, setCopy] = React.useState(false);
  const [emails, setEmails] = React.useState("");
  const [asking, setAsking] = React.useState<"open" | "noList" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const { once, busy } = useOneAction();
  // The invite list (new servers only): no emails and no earlier list to copy means everyone sees the form.
  const listFeature = !!v.invite;
  const typed = emails.trim();
  // Before opening, `invite` describes the list the next open copies (list mode, even an empty one).
  const copiesList = listFeature && !typed && inviteListMode(v.invite);
  const check = () => {
    const t = parseClock(closesTime);
    if (!copy && !t) return setError("Write the time like 9 pm.");
    if (noDates) return setError("Set the OPD dates in step 1 first.");
    if (end < start) return setError("The end date must be on or after the start date.");
    setError(null);
    setAsking(listFeature && !copy && !typed && !copiesList ? "noList" : "open");
  };
  const send = async () => {
    const t = parseClock(closesTime);
    if (!t) return setError("Write the time like 9 pm.");
    const body: W.ClinicRoundOpenBody = { cohortId: v.cohortId ?? "", startDate: start, endDate: end, closesOn, closesTime: t, notify: !copy, ...(copy && last ? { copyFromRoundId: last.id } : {}), ...(listFeature && typed ? { emails: [typed] } : {}) };
    const r = await once(
      () => adminRoundCalls.open(body),
      (x) => [copy ? "Answers copied. Pick leads next." : "Preferences are open. Students are told.", x.inviteCopied ? INVITE_WORDS.copied(x.inviteCopied) : ""].filter(Boolean).join(" "),
    );
    if (r) {
      setAsking(null);
      if (r.inviteResult) setLast({ result: r.inviteResult, at: Date.now() });
    }
  };
  return (
    <>
    <Section title="Make the schedule from the OPD list">
      <FromListStart v={v} />
    </Section>
    <Section title={last ? "Or ask again for the next period" : "Or ask students again"}>
      <View style={{ gap: space[4] }} testID="round-open-form">
        {step1 ? (
          <Step1Dates dates={step1} />
        ) : (
          <>
            <DateField label="OPD starts on" value={start} onChange={setStart} min={today} testID="round-start" />
            <DateField label="OPD ends on" value={end} onChange={setEnd} min={start} testID="round-end" />
          </>
        )}
        {last ? (
          <View>
            <OptionRow label="Ask students again" meta="The form opens with their last answers filled in" on={!copy} onPress={() => setCopy(false)} testID="round-ask-again" />
            <OptionRow label="Use their last answers" meta="Nobody is asked. Go straight to leads" on={copy} onPress={() => setCopy(true)} testID="round-copy" />
          </View>
        ) : null}
        {!copy ? <CloseTime label="Students can answer until" on={closesOn} time={closesTime} setOn={setClosesOn} setTime={setClosesTime} /> : null}
        {listFeature && !copy ? <Field area label={INVITE_WORDS.openField} hint={INVITE_WORDS.openHint} value={emails} onChangeText={setEmails} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" testID="round-open-emails" /> : null}
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="round-open-error">
            {error}
          </T>
        ) : null}
        <Button label={copy ? "Use their last answers" : "Open preferences"} onPress={check} testID="round-open" />
      </View>
      <Sheet open={asking === "open"} onClose={() => setAsking(null)} title={copy ? "Use their last answers?" : "Open preferences?"} testID="round-open-confirm">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="round-open-line">
            {copy ? "Their last answers are copied. Nobody is told." : typed ? "Only the students you listed will see the form. They will be told now." : copiesList ? (v.invite!.count ? `The last round's invite list is used: ${v.invite!.count} ${v.invite!.count === 1 ? "student" : "students"}. They will be told now.` : `The last round's invite list is empty. ${INVITE_WORDS.nobodyLine}`) : `${v.answered.total} students will be told now.`}
          </T>
          <Button label="Yes, open" busy={busy} needsServer onPress={() => send()} testID="round-open-go" />
        </View>
      </Sheet>
      <Sheet open={asking === "noList"} onClose={() => setAsking(null)} title={INVITE_WORDS.noListTitle} testID="round-nolist">
        <View style={{ gap: space[3] }}>
          <T tone="muted" testID="round-nolist-line">
            {INVITE_WORDS.noList}
          </T>
          <Button label={INVITE_WORDS.noListNo} onPress={() => setAsking(null)} testID="round-nolist-back" />
          <Button kind="quiet" label={INVITE_WORDS.noListYes} busy={busy} needsServer onPress={() => send()} testID="round-nolist-go" />
        </View>
      </Sheet>
    </Section>
    </>
  );
}

/**
 * Make the schedule from the OPD list answers (owner, 20 Dec 2026): students
 * answer once on the OPD list, so no second round of questions. The round
 * starts closed and nobody is told.
 */
export function FromListStart({ v }: { v: W.ClinicRoundAdmin }) {
  const today = todayIST();
  const { once, busy } = useOneAction();
  const step1 = useStep1Dates(v.round);
  const fixed = step1?.start && step1.end ? step1 : null;
  const start = fixed ? fixed.start! : v.defaults.startDate && v.defaults.startDate >= today ? v.defaults.startDate : addDays(today, 1);
  const end = fixed ? fixed.end! : v.defaults.endDate && v.defaults.endDate >= start ? v.defaults.endDate : addDays(start, 62);
  const blocked = Boolean(step1 && !fixed);
  const start1 = () =>
    once(
      () => adminRoundCalls.open({ cohortId: v.cohortId ?? "", startDate: start, endDate: end, notify: false, fromList: true }),
      () => "Done. The schedule uses the OPD list answers. Pick leads next.",
    );
  return (
    <View style={{ gap: space[3] }} testID="round-from-list">
      <T tone="muted">Use what students said on the OPD list: morning or evening and the days they cannot come. Nobody is asked again.</T>
      {step1 && blocked ? <Step1Dates dates={step1} /> : null}
      <Button label="Use OPD list answers" busy={busy} needsServer disabled={blocked} onPress={() => void start1()} testID="round-from-list-go" />
    </View>
  );
}

/** Admin fills the form for one student: time of day and days (their dates away stay). */
function FillSheet({ person, v, onClose }: { person: W.ClinicRoundPerson | null; v: W.ClinicRoundAdmin; onClose: () => void }) {
  const [time, setTime] = React.useState<W.ClinicTimePref | null>(person?.timePref ?? null);
  const [days, setDays] = React.useState<string[]>((person?.weekdays ?? []).map(String));
  const { once, busy } = useOneAction();
  if (!person || !v.round) return null;
  const roundId = v.round.id;
  const offer = v.defaults.weekdays.length ? v.defaults.weekdays : [1, 2, 3, 4, 5, 6];
  return (
    <Sheet open onClose={onClose} title={`Fill for ${person.name ?? "this student"}`} testID="round-fill-sheet">
      <View style={{ gap: space[4] }}>
        <View>
          {(["morning", "evening", "either"] as const).map((p) => (
            <OptionRow key={p} label={timePrefLabel(p, v.times)} on={time === p} onPress={() => setTime(p)} testID={`round-fill-${p}`} />
          ))}
        </View>
        <MultiPills label="Days that suit them" value={days} onChange={setDays} options={offer.map((d) => ({ id: String(d), name: WEEKDAY_SHORT[d]! }))} testID="round-fill-day" />
        {person.away ? (
          <T v="small" tone="muted">
            Their dates away stay as they are.
          </T>
        ) : null}
        <Button
          label="Save"
          busy={busy}
          disabled={!time}
          needsServer
          onPress={() => time && void once(() => adminRoundCalls.patch(roundId, { action: "pref", userId: person.userId, pref: { timePref: time, weekdays: days.map(Number).sort((a, b) => a - b), unavailable: person.awayDates } }), "Saved").then((r) => r && onClose())}
          testID="round-fill-save"
        />
      </View>
    </Sheet>
  );
}

type RowAsk = { kind: "uninvite" | "unlock"; p: W.ClinicRoundPerson; last?: boolean };

/** One student in the answers list: name, roll, lead, answered or not, what they said. With the invite list: not invited, and the list's own buttons. */
function PersonRow({ p, canFill, onFill, listOn, onAsk }: { p: W.ClinicRoundPerson; canFill: boolean; onFill: () => void; listOn: boolean; onAsk: (a: RowAsk) => void }) {
  return (
    <View testID={`round-person-${p.userId}`} style={{ paddingVertical: space[3], gap: 2 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" }}>
        <T v="bodyStrong" style={{ flexShrink: 1 }}>
          {p.name ?? "Student"}
        </T>
        {p.roll ? (
          <T v="caption" tone="muted">
            {p.roll}
          </T>
        ) : null}
        {p.lead ? <Tag>Lead</Tag> : null}
        {listOn && p.invited === false ? <Tag>{INVITE_WORDS.notInvited}</Tag> : !p.answered ? <Tag tone="warn">Not answered</Tag> : null}
      </View>
      {p.answered || p.timePref ? (
        <T v="small" tone="muted">
          {[p.timePref ? (p.timePref === "either" ? "Either" : BATCH_NAME[p.timePref]) : null, p.weekdays.length ? p.weekdays.map((d) => WEEKDAY_SHORT[d]).join(", ") : null, p.away ? `${p.away} ${p.away === 1 ? "date" : "dates"} away` : null, p.source === "old" ? "From their earlier pick" : null, p.filledByAdmin ? "Filled by an admin" : null].filter(Boolean).join(". ")}
        </T>
      ) : null}
      {canFill ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], paddingTop: space[1] }}>
          {p.invited !== false ? <SmallButton label="Fill for this student" onPress={onFill} testID={`round-fill-open-${p.userId}`} /> : null}
          {p.locked ? <SmallButton label={INVITE_WORDS.unlock} onPress={() => onAsk({ kind: "unlock", p })} testID={`round-unlock-${p.userId}`} /> : null}
          {listOn && p.invited !== false ? <SmallButton label={INVITE_WORDS.remove} danger onPress={() => onAsk({ kind: "uninvite", p })} testID={`round-uninvite-${p.userId}`} /> : null}
        </View>
      ) : null}
    </View>
  );
}

function PrefsTab({ v, canWrite, last, setLast }: { v: W.ClinicRoundAdmin; canWrite: boolean; last: LastInvite; setLast: SetLastInvite }) {
  const r = v.round;
  const listOn = inviteListMode(v.invite);
  const hasMode = !!v.invite?.mode;
  // Until a chip is tapped: Invited when there is a list, else everyone.
  const [filter, setFilter] = React.useState<"all" | "none" | "invited" | null>(null);
  const [ask, setAsk] = React.useState<"close" | "cancel" | "extend" | "remind" | "invite" | "clear" | "all" | null>(null);
  const [rowAsk, setRowAsk] = React.useState<RowAsk | null>(null);
  const [emails, setEmails] = React.useState("");
  const [fill, setFill] = React.useState<W.ClinicRoundPerson | null>(null);
  const [closesOn, setClosesOn] = React.useState(addDays(todayIST(), 2));
  const [closesTime, setClosesTime] = React.useState("9 pm");
  const [error, setError] = React.useState<string | null>(null);
  const { once, busy } = useOneAction();
  if (!live(r)) return canWrite ? <OpenRound v={v} setLast={setLast} /> : <Quiet>No OPD round is going now.</Quiet>;
  const round = r!;
  const notAnswered = Math.max(0, v.answered.total - v.answered.count);
  const shownFilter = filter === null || (!listOn && filter === "invited") ? (listOn ? "invited" : "all") : filter;
  const invitedOnly = (p: W.ClinicRoundPerson) => !listOn || p.invited !== false;
  const people = shownFilter === "none" ? v.people.filter((p) => invitedOnly(p) && !p.answered) : shownFilter === "invited" ? v.people.filter(invitedOnly) : v.people;
  const writable = canWrite && round.status !== "publishing";
  const patch = (body: W.ClinicRoundPatchBody, done: string) => once(() => adminRoundCalls.patch(round.id, body), done).then((x) => x && setAsk(null));
  const addEmails = () =>
    void once(() => adminRoundCalls.patch(round.id, { action: "invite", emails: [emails.trim()] }), (x) => (x.invite ? INVITE_WORDS.count(x.invite.count) : "Saved")).then((x) => {
      if (!x) return;
      setAsk(null);
      setEmails("");
      if (x.inviteResult) setLast({ result: x.inviteResult, at: Date.now() });
    });
  const rowGo = () => {
    if (!rowAsk) return;
    const who = rowAsk.p.name ?? "Student";
    const body: W.ClinicRoundPatchBody = rowAsk.kind === "uninvite" ? { action: "uninvite", userIds: [rowAsk.p.userId] } : { action: "unlock", userId: rowAsk.p.userId };
    void once(() => adminRoundCalls.patch(round.id, body), rowAsk.kind === "uninvite" ? `${who} is off the list` : `${who} can change it once more`).then((x) => x && setRowAsk(null));
  };
  const extend = () => {
    const t = parseClock(closesTime);
    if (!t) return setError("Write the time like 9 pm.");
    setError(null);
    void patch({ action: round.open ? "extend" : "reopen", closesOn, closesTime: t }, "Closing time changed");
  };
  return (
    <View style={{ gap: space[4] }}>
      <View style={{ gap: space[1] }}>
        <T v="h3" num testID="round-answered">
          {`${v.answered.count} of ${v.answered.total} have answered`}
        </T>
        <T v="small" tone="muted">
          {`${ADMIN_STATUS_WORD[round.status]}. OPD ${dayMonth(round.startDate)} to ${dayMonth(round.endDate)}.${round.open ? ` Open until ${closeLine(round.closesAt)}.` : ""}`}
        </T>
        <T v="small" num testID="round-counts">
          {`Morning ${v.counts.morning}, Evening ${v.counts.evening}, Either ${v.counts.either}, Not answered ${v.counts.none}`}
        </T>
        {listOn ? (
          <T v="small" num testID="round-invited">
            {INVITE_WORDS.count(v.invite!.count)}
          </T>
        ) : null}
      </View>
      {inviteEveryone(v.invite) && round.open ? (
        <Notice tone="warn" testID="round-no-list">
          <T v="small">{INVITE_WORDS.everyone}</T>
        </Notice>
      ) : null}
      {v.invite && writable && inviteEveryone(v.invite) && v.invite.kept ? (
        <T v="small" tone="muted" testID="round-invite-kept">
          {INVITE_WORDS.kept(v.invite.kept)}
        </T>
      ) : null}
      {v.invite && writable ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          <SmallButton label={INVITE_WORDS.open} onPress={() => setAsk("invite")} testID="round-invite-open" />
          {listOn && v.invite!.count ? <SmallButton label={INVITE_WORDS.clear} danger onPress={() => setAsk("clear")} testID="round-invite-clear" /> : null}
          {listOn && hasMode ? <SmallButton label={INVITE_WORDS.all} onPress={() => setAsk("all")} testID="round-invite-all" /> : null}
        </View>
      ) : null}
      {last ? <InviteResultBlock r={last.result} onClose={() => setLast(null)} /> : null}
      {canWrite ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          {round.open ? <SmallButton label="Remind those who have not" onPress={() => setAsk("remind")} testID="round-remind" /> : null}
          {round.open ? <SmallButton label="Close now" onPress={() => setAsk("close")} testID="round-close" /> : null}
          {round.status === "collecting" || round.status === "closed" ? <SmallButton label={round.open ? "Give more time" : "Take answers again"} onPress={() => setAsk("extend")} testID="round-extend" /> : null}
          <SmallButton label="Cancel this round" danger onPress={() => setAsk("cancel")} testID="round-cancel" />
        </View>
      ) : null}
      <FilterChips
        label="Show"
        value={shownFilter}
        onChange={setFilter}
        testID="round-filter"
        options={listOn ? [{ id: "invited", name: INVITE_WORDS.filterInvited, count: v.invite!.count }, { id: "all", name: INVITE_WORDS.filterAll }, { id: "none", name: "Not answered", count: v.counts.none }] : [{ id: "all", name: "Everyone" }, { id: "none", name: "Not answered", count: v.counts.none }]}
      />
      {people.length ? (
        <SlotRows
          list={screenList<W.ClinicRoundPerson>({
            data: people,
            keyOf: (p) => p.userId,
            render: (p, i) => (
              <ListRow index={i}>
                <PersonRow p={p} canFill={writable} onFill={() => setFill(p)} listOn={listOn} onAsk={(a) => setRowAsk({ ...a, last: hasMode && a.kind === "uninvite" && (v.invite?.count ?? 0) <= 1 })} />
              </ListRow>
            ),
          })}
        />
      ) : (
        <Quiet>{shownFilter === "none" ? "Everyone has answered." : "Nobody here yet."}</Quiet>
      )}
      <Sheet open={ask === "invite"} onClose={() => setAsk(null)} title={INVITE_WORDS.open} testID="round-invite-sheet">
        <View style={{ gap: space[4] }}>
          <Field area label={INVITE_WORDS.field} hint={INVITE_WORDS.hint} value={emails} onChangeText={setEmails} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" testID="round-invite-emails" />
          {v.invite?.mode === "everyone" && round.open ? (
            <T v="small" tone="muted" testID="round-invite-back-to-list">
              {INVITE_WORDS.backToList}
            </T>
          ) : null}
          <Button label={INVITE_WORDS.add} busy={busy} disabled={!emails.trim()} needsServer onPress={addEmails} testID="round-invite-go" />
        </View>
      </Sheet>
      <Sheet open={ask === "clear"} onClose={() => setAsk(null)} title={INVITE_WORDS.clearTitle} testID="round-clear-sheet">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="round-clear-line">
            {hasMode ? INVITE_WORDS.nobodyLine : INVITE_WORDS.clearLine}
          </T>
          <Button kind="quiet" label={INVITE_WORDS.clear} busy={busy} needsServer onPress={() => patch({ action: "clearInvites" }, "The list is cleared")} testID="round-clear-go" />
        </View>
      </Sheet>
      <Sheet open={ask === "all"} onClose={() => setAsk(null)} title={INVITE_WORDS.allTitle} testID="round-all-sheet">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="round-all-line">
            {INVITE_WORDS.allLine}
          </T>
          <Button label={INVITE_WORDS.all} busy={busy} needsServer onPress={() => patch({ action: "inviteAll" }, "Every student can answer now")} testID="round-all-go" />
        </View>
      </Sheet>
      <Sheet open={!!rowAsk} onClose={() => setRowAsk(null)} title={rowAsk ? (rowAsk.kind === "uninvite" ? INVITE_WORDS.removeTitle(rowAsk.p.name ?? "this student") : INVITE_WORDS.unlockTitle(rowAsk.p.name ?? "this student")) : ""} testID="round-row-sheet">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="round-row-line">
            {rowAsk?.kind === "uninvite" ? (rowAsk.last ? `${INVITE_WORDS.removeLine} ${INVITE_WORDS.nobodyLine}` : INVITE_WORDS.removeLine) : INVITE_WORDS.unlockLine}
          </T>
          <Button kind={rowAsk?.kind === "uninvite" ? "quiet" : "primary"} label={rowAsk?.kind === "uninvite" ? INVITE_WORDS.remove : INVITE_WORDS.unlock} busy={busy} needsServer onPress={rowGo} testID="round-row-go" />
        </View>
      </Sheet>
      <FillSheet key={fill?.userId ?? "none"} person={fill} v={v} onClose={() => setFill(null)} />
      <Sheet open={ask === "close" || ask === "cancel"} onClose={() => setAsk(null)} title={ask === "cancel" ? "Cancel this round?" : "Close preferences now?"} testID="round-ask">
        <View style={{ gap: space[4] }}>
          <T tone="muted">{ask === "cancel" ? "The answers are kept for the record. Students see their OPD screen as before." : "Students can no longer change their answer. You can give more time after."}</T>
          <Button kind={ask === "cancel" ? "quiet" : "primary"} label={ask === "cancel" ? "Cancel this round" : "Close now"} busy={busy} needsServer onPress={() => patch({ action: ask === "cancel" ? "cancel" : "close" }, ask === "cancel" ? "Round cancelled" : "Preferences closed")} testID="round-ask-go" />
        </View>
      </Sheet>
      <Sheet open={ask === "remind"} onClose={() => setAsk(null)} title="Remind those who have not answered?" testID="round-remind-sheet">
        <View style={{ gap: space[4] }}>
          <T tone="muted" testID="round-remind-line">
            {`${notAnswered} ${notAnswered === 1 ? "student" : "students"} who ${notAnswered === 1 ? "has" : "have"} not answered will be told: Please fill your OPD preference. Open until ${closeLine(round.closesAt)}.`}
          </T>
          <Button label="Remind them" busy={busy} disabled={!notAnswered} needsServer onPress={() => once(() => adminRoundCalls.remind(round.id), (x) => `Reminded ${x.notified} ${x.notified === 1 ? "student" : "students"}.`).then((x) => x && setAsk(null))} testID="round-remind-go" />
        </View>
      </Sheet>
      <Sheet open={ask === "extend"} onClose={() => setAsk(null)} title={round.open ? "Give more time" : "Take answers again"} testID="round-extend-sheet">
        <View style={{ gap: space[4] }}>
          <CloseTime label="Students can answer until" on={closesOn} time={closesTime} setOn={setClosesOn} setTime={setClosesTime} />
          {error ? (
            <T v="small" tone="alert" accessibilityRole="alert">
              {error}
            </T>
          ) : null}
          <Button label="Save" busy={busy} needsServer onPress={extend} testID="round-extend-go" />
        </View>
      </Sheet>
    </View>
  );
}

/* ------------------------------------------------------------- 2 Leads */

function LeadsTab({ v, canWrite }: { v: W.ClinicRoundAdmin; canWrite: boolean }) {
  const r = v.round;
  const [leads, setLeads] = React.useState<string[]>(r?.leadIds ?? []);
  const [q, setQ] = React.useState("");
  const { once, busy } = useOneAction();
  if (!live(r)) return canWrite ? <FromListStart v={v} /> : <Quiet>Nothing to pick yet. Leads are picked for each schedule.</Quiet>;
  const editable = canWrite && r!.status !== "publishing";
  const liveLines = leadsLiveLines(v, leads);
  // Only students on the OPD list can lead (a lead off the list still shows, to untick).
  const shown = v.people.filter((p) => (p.taking !== false || leads.includes(p.userId)) && (!q.trim() || (p.name ?? "").toLowerCase().includes(q.trim().toLowerCase()) || (p.roll ?? "").toLowerCase().includes(q.trim().toLowerCase())));
  const same = leads.length === r!.leadIds.length && leads.every((x) => r!.leadIds.includes(x));
  return (
    <View style={{ gap: space[4] }}>
      <T v="small" testID="lead-suggest">
        {suggestLine(v)}
      </T>
      <View style={{ gap: space[1] }} testID="lead-live">
        {liveLines.map((l) => (
          <T key={l.text} v="small" tone={l.alert ? "alert" : "muted"} num>
            {l.text}
          </T>
        ))}
      </View>
      <SearchBox value={q} onChange={setQ} placeholder="Find a student" label="Find a student" testID="lead-search" />
      {editable ? <Button label={`Save ${leads.length} ${leads.length === 1 ? "lead" : "leads"}`} disabled={same} busy={busy} needsServer onPress={() => once(() => adminRoundCalls.patch(r!.id, { action: "leads", leadIds: leads }), "Leads saved")} testID="lead-save" /> : null}
      {shown.length ? (
        <SlotRows
          list={screenList<W.ClinicRoundPerson>({
            data: shown,
            keyOf: (p) => p.userId,
            render: (p, i) => {
              const on = leads.includes(p.userId);
              return (
                <ListRow index={i}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 48 }}>
                    {editable ? <Check on={on} onPress={() => setLeads((l) => (l.includes(p.userId) ? l.filter((x) => x !== p.userId) : [...l, p.userId]))} label={p.name ?? "Student"} testID={`lead-tick-${p.userId}`} /> : null}
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <T v={on ? "bodyStrong" : "body"}>{p.name ?? "Student"}</T>
                      <T v="caption" tone="muted">
                        {p.timePref ? (p.timePref === "either" ? "Either" : BATCH_NAME[p.timePref]) : "Not answered"}
                      </T>
                    </View>
                    {!editable && on ? <Tag>Lead</Tag> : null}
                  </View>
                </ListRow>
              );
            },
          })}
        />
      ) : (
        <Quiet>Nobody by that name.</Quiet>
      )}
    </View>
  );
}

/* ---------------------------------------------------- 3 Make schedule */

function MakeTab({ v, canWrite, preview, onMade, onNext }: { v: W.ClinicRoundAdmin; canWrite: boolean; preview: W.ClinicRoundPreview | undefined; onMade: () => void; onNext: () => void }) {
  const r = v.round;
  const d = v.defaults;
  const [start, setStart] = React.useState(r?.startDate ?? d.startDate ?? todayIST());
  const [end, setEnd] = React.useState(r?.endDate ?? d.endDate ?? todayIST());
  const [days, setDays] = React.useState<string[]>(d.weekdays.map(String));
  // Students per day, morning and evening apart, and different numbers for some dates (owner, 20 Dec 2026).
  const [seatsM, setSeatsM] = React.useState(d.seatsPerSession);
  const [seatsE, setSeatsE] = React.useState(d.seatsPerSession);
  // One team per session (owner, 23 Dec 2026): on unless turned off. It never puts more than 4 students in a session.
  const [oneTeam, setOneTeam] = React.useState("oneTeam" in d && d.oneTeam !== false);
  const capped = (n: number) => (oneTeam ? Math.min(n, ONE_TEAM.most) : n);
  const [changes, setChanges] = React.useState<W.ClinicSeatChange[]>(d.seatChanges ?? []);
  const [more, setMore] = React.useState(false);
  const [cases, setCases] = React.useState(d.caseTarget);
  const [perVisit, setPerVisit] = React.useState(d.casesPerVisit);
  const [keep, setKeep] = React.useState(false);
  const [failed, setFailed] = React.useState<string | null>(null);
  const board = useBoard();
  const plannerOn = !!(board.data && board.data.ready && board.data.rules.mode !== "off");
  const { once, busy } = useOneAction();
  if (r?.status === "published")
    return (
      <View style={{ gap: space[3] }} testID="make-published">
        <T v="bodyStrong">This schedule is published</T>
        <T tone="muted">{NEXT_PERIOD.what}</T>
        {canWrite ? <Button label={NEXT_PERIOD.label} onPress={onNext} testID="make-next" /> : null}
      </View>
    );
  if (!live(r)) return canWrite ? <FromListStart v={v} /> : <Quiet>Nothing to make yet.</Quiet>;
  const round = r!;
  const moved = start !== round.startDate || end !== round.endDate;
  const room = preview?.made ? roomLines(preview.room, preview.stats, preview.visitsEach) : [];
  // Too few leads for teams of 7: say so with the numbers; "Make anyway" lets some teams grow.
  const short = leadEstimateOf(v, round.leadIds).over.map((o) => moreLeadsText(o, 7));
  const why = makeWhy({ open: round.open, noLeads: false, days: days.length, start, end });
  const make = (big = false, plannerFirst = false) => void once(async () => {
    setFailed(null);
    try {
      if (plannerFirst) await boardCalls.setMode(v.cohortId ?? "", "off");
      return await makeCall(big);
    } catch (e) {
      setFailed(adminFailLine(e, 0));
      throw e;
    }
  }, "Schedule made. Nothing is published yet.").then((x) => x && onMade());
  const makeCall = (big: boolean) => adminRoundCalls.make(round.id, { startDate: start, endDate: end, weekdays: days.map(Number).sort((a, b) => a - b), seats: { morning: capped(seatsM), evening: capped(seatsE) }, ...("oneTeam" in d ? { oneTeam } : {}), ...(changes.length || d.seatChanges?.length ? { seatChanges: changes } : {}), caseTarget: cases, casesPerVisit: perVisit, ...(v.liveTeams ? { keepTeams: keep } : {}), ...(big ? { allowBigTeams: true } : {}) });
  return (
    <View style={{ gap: space[4] }}>
      {round.open ? (
        <Notice tone="warn" testID="make-open">
          <T v="small">Preferences are still open. Close them first.</T>
        </Notice>
      ) : null}
      <DateField label="From" value={start} onChange={setStart} testID="make-from" />
      <DateField label="To" value={end} onChange={setEnd} min={start} testID="make-to" />
      {moved ? (
        <T v="small" tone="muted" testID="make-moved">
          {`Students told us their away dates for ${dayMonth(round.startDate)} to ${dayMonth(round.endDate)} only.`}
        </T>
      ) : null}
      <MultiPills label="OPD days of the week" value={days} onChange={setDays} options={[1, 2, 3, 4, 5, 6, 0].map((x) => ({ id: String(x), name: WEEKDAY_SHORT[x]! }))} testID="make-day" />
      {"oneTeam" in d ? (
        <View style={{ gap: space[1] }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
            <Check on={oneTeam} onPress={() => setOneTeam((x) => !x)} label="One team per session" testID="make-oneteam" />
            <T v="body">One team per session</T>
          </View>
          <T v="small" tone="muted">
            {ONE_TEAM_LINE}
          </T>
        </View>
      ) : null}
      <T v="bodyStrong">{oneTeam ? "Most students in a session" : "Students per day"}</T>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <T v="body" style={{ flex: 1 }}>
          Morning
        </T>
        <Stepper value={capped(seatsM)} onChange={setSeatsM} min={0} max={oneTeam ? ONE_TEAM.most : 60} label="Morning students per day" small testID="make-seats-morning" />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
        <T v="body" style={{ flex: 1 }}>
          Evening
        </T>
        <Stepper value={capped(seatsE)} onChange={setSeatsE} min={0} max={oneTeam ? ONE_TEAM.most : 60} label="Evening students per day" small testID="make-seats-evening" />
      </View>
      <SeatChanges value={changes} onChange={setChanges} canWrite={canWrite} min={start} />
      <Button kind="text" full={false} label={more ? "Less" : "More"} onPress={() => setMore((x) => !x)} testID="make-more" />
      {more ? (
        <View style={{ gap: space[3] }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <T v="body" style={{ flex: 1 }}>
              Cases for each student
            </T>
            <Stepper value={cases} onChange={setCases} min={1} max={60} label="Cases for each student" small testID="make-cases" />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <T v="body" style={{ flex: 1 }}>
              Cases in one visit
            </T>
            <Stepper value={perVisit} onChange={setPerVisit} min={1} max={20} label="Cases in one visit" small testID="make-per-visit" />
          </View>
          {v.liveTeams ? (
            <View>
              <OptionRow label="Make new random teams" on={!keep} onPress={() => setKeep(false)} testID="make-new-teams" />
              <OptionRow label="Keep the teams you have" on={keep} onPress={() => setKeep(true)} testID="make-keep-teams" />
            </View>
          ) : null}
        </View>
      ) : null}
      <T v="small" tone="muted" num>
        {`Each student gets ${Math.ceil(cases / Math.max(1, perVisit))} OPD visits.`}
      </T>
      {room.map((x, i) => (
        <T key={i} v="small" tone={x.alert ? "alert" : "muted"}>
          {x.text}
        </T>
      ))}
      {short.length ? (
        <Notice tone="warn" testID="make-short">
          {short.map((t) => (
            <T key={t} v="small">
              {t}
            </T>
          ))}
        </Notice>
      ) : null}
      {plannerOn ? (
        <Notice tone="warn" testID="make-planner-on">
          <T v="small">{PLANNER_ON_LINE}</T>
          {canWrite ? <Button label="Switch planner off and make" busy={busy} disabled={!!why} needsServer onPress={() => make(false, true)} testID="make-planner-off" /> : <T v="small" tone="muted">Only a full admin can switch the planner off.</T>}
        </Notice>
      ) : null}
      {failed ? (
        <T v="small" tone="alert" accessibilityRole="alert" testID="make-error">
          {failed}
        </T>
      ) : null}
      {canWrite && !plannerOn ? <Button label="Make schedule" busy={busy} disabled={!!why} needsServer onPress={() => make()} testID="make-go" /> : null}
      {canWrite && !plannerOn && short.length ? <Button kind="quiet" label="Make anyway" busy={busy} disabled={!!why} needsServer onPress={() => make(true)} testID="make-anyway" /> : null}
      {canWrite && why ? (
        <T v="small" tone="muted" testID="make-why">
          {why}
        </T>
      ) : null}
    </View>
  );
}

const sideWords = (n: number | null) => (n === null ? "as usual" : n === 0 ? "no OPD" : String(n));
const changeDates = (c: W.ClinicSeatChange) => (c.from === c.to ? dayMonth(c.from) : `${dayMonth(c.from)} to ${dayMonth(c.to)}`);

/** Different numbers for a day, a week or any dates: one button until asked for, then a short sheet. */
export function SeatChanges({ value, onChange, canWrite, min }: { value: W.ClinicSeatChange[]; onChange: (v: W.ClinicSeatChange[]) => void; canWrite: boolean; min?: string }) {
  const [open, setOpen] = React.useState(false);
  const [from, setFrom] = React.useState(min ?? todayIST());
  const [to, setTo] = React.useState(min ?? todayIST());
  const [m, setM] = React.useState<number | null>(null);
  const [e, setE] = React.useState<number | null>(null);
  const add = () => {
    if (to < from || (m === null && e === null)) return;
    onChange([...value, { from, to, morning: m, evening: e }]);
    setOpen(false);
    setM(null);
    setE(null);
  };
  return (
    <View style={{ gap: space[2] }} testID="seat-changes">
      {value.map((c, i) => (
        <View key={`${c.from}-${c.to}-${i}`} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 44 }}>
          <T v="small" num style={{ flex: 1 }}>
            {`${changeDates(c)}: morning ${sideWords(c.morning)}, evening ${sideWords(c.evening)}`}
          </T>
          {canWrite ? <SmallButton label="Remove" onPress={() => onChange(value.filter((_, j) => j !== i))} testID={`seat-change-remove-${i}`} /> : null}
        </View>
      ))}
      {canWrite ? <Button kind="quiet" full={false} label="Change for some dates" onPress={() => setOpen(true)} testID="seat-change-open" /> : null}
      <Sheet open={open} onClose={() => setOpen(false)} title="Change for some dates" testID="seat-change-sheet">
        <View style={{ gap: space[3] }}>
          <DateField label="First day" value={from} onChange={(x) => { setFrom(x); if (to < x) setTo(x); }} min={min} testID="seat-change-from" />
          <DateField label="Last day" value={to} onChange={setTo} min={from} testID="seat-change-to" />
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <T v="body" style={{ flex: 1 }}>
              {`Morning: ${sideWords(m)}`}
            </T>
            <Stepper value={m ?? 0} onChange={setM} min={0} max={60} label="Morning students per day on these dates" small testID="seat-change-morning" />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <T v="body" style={{ flex: 1 }}>
              {`Evening: ${sideWords(e)}`}
            </T>
            <Stepper value={e ?? 0} onChange={setE} min={0} max={60} label="Evening students per day on these dates" small testID="seat-change-evening" />
          </View>
          <T v="small" tone="muted">
            0 means no OPD then. Make the schedule again to use it.
          </T>
          <Button label="Add" disabled={to < from || (m === null && e === null)} onPress={add} testID="seat-change-add" />
        </View>
      </Sheet>
    </View>
  );
}

/* ----------------------------------------------------------- Requests */

function DecideSheet({ item, decision, preview, onClose }: { item: ChangeRow | null; decision: "approve" | "reject"; preview: W.ClinicRoundPreview | undefined; onClose: () => void }) {
  const [note, setNote] = React.useState("");
  const [toDate, setToDate] = React.useState<string | null | undefined>(undefined);
  const [toTeam, setToTeam] = React.useState<string | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const { once, busy } = useOneAction();
  if (!item) return null;
  const who = item.name ?? "the student";
  // A decision already made can be turned the other way: a note is needed and the student is told.
  const change = item.status !== "pending";
  const word = decision === "approve" ? "approved" : "not approved";
  const teams = (preview?.teams ?? []).filter((t) => t.teamId && (!item.toBatch || t.batch === item.toBatch)).sort((a, b) => a.members.length - b.members.length);
  const needsPick = decision === "approve" && ((item.kind === "date" && toDate === undefined) || (item.kind === "batch" && teams.length > 0 && !toTeam));
  const apply = decision === "approve" ? (item.kind === "date" ? { apply: { toDate: toDate ?? null } } : item.kind === "batch" && toTeam ? { apply: { toTeamId: toTeam } } : {}) : {};
  const send = () => {
    if (change && !note.trim()) return setError("Write a short note for the student: why it changed.");
    setError(null);
    void once(() => adminRoundCalls.decide(item.id, { decision, note: note.trim() || undefined, ...(change ? { change: true } : {}), ...apply }), change ? `Changed to ${word} for ${who}` : decision === "approve" ? `Approved for ${who}` : "Not approved").then((r) => r !== undefined && onClose());
  };
  return (
    <Sheet open onClose={onClose} title={change ? `Change to ${word}?` : `${decision === "approve" ? "Approve" : "Not approve"}: ${who}`} testID="chg-sheet">
      <View style={{ gap: space[4] }}>
        <T v="small" tone="muted">
          {changeAsk(item)}
        </T>
        {change ? (
          <T v="small" testID="chg-change-line">
            {changeDecisionLine(item, item.name ?? "The student")}
          </T>
        ) : null}
        {decision === "approve" && item.kind === "date" ? (
          <View>
            <T v="small">Replacement day</T>
            {(item.replacements ?? []).map((o) => (
              <OptionRow key={`${o.date}|${o.batch}`} label={`${dateLabel(o.date)}, ${o.batch}`} meta={[o.teamName, `${o.freeSeats} free`, o.ticked ? "A day they ticked" : null].filter(Boolean).join(". ")} on={toDate === o.date} onPress={() => setToDate(o.date)} testID={`chg-to-${o.date}`} />
            ))}
            <OptionRow label="No replacement" meta="They have one visit fewer" on={toDate === null} onPress={() => setToDate(null)} testID="chg-to-none" />
          </View>
        ) : null}
        {decision === "approve" && item.kind === "batch" && teams.length ? (
          <View>
            <T v="small">Which team</T>
            {teams.map((t, i) => (
              <OptionRow key={t.key} label={t.name} meta={`${BATCH_NAME[t.batch]}, ${t.members.length} students${i === 0 ? ". Smallest" : ""}`} on={toTeam === t.teamId} onPress={() => setToTeam(t.teamId!)} testID={`chg-team-${t.key}`} />
            ))}
          </View>
        ) : null}
        <Field label={change ? "Note to the student" : "Note to the student (optional)"} value={note} onChangeText={setNote} maxLength={200} testID="chg-note" />
        {error ? (
          <T v="small" tone="alert" accessibilityRole="alert" testID="chg-error">
            {error}
          </T>
        ) : null}
        <Button kind={decision === "approve" ? "primary" : "quiet"} label={change ? "Change it" : decision === "approve" ? "Approve" : "Not approve"} busy={busy} disabled={needsPick} needsServer onPress={send} testID="chg-go" />
      </View>
    </Sheet>
  );
}

const STATUS_WORD: Record<W.ClinicDayRequestStatus, string> = { pending: "Waiting", approved: "Approved", rejected: "Not approved", withdrawn: "Withdrawn" };

function RequestsTab({ canWrite, preview }: { canWrite: boolean; preview: W.ClinicRoundPreview | undefined }) {
  const c = useTheme();
  const [status, setStatus] = React.useState<"pending" | "all">("pending");
  const q = useChangeQueue(status);
  const [open, setOpen] = React.useState<{ item: ChangeRow; d: "approve" | "reject" } | null>(null);
  return (
    <View style={{ gap: space[3] }}>
      <FilterChips label="Show" value={status} onChange={setStatus} testID="chg-filter" options={[{ id: "pending", name: "Waiting" }, { id: "all", name: "All" }]} />
      <ClinicLoaded admin q={q} what="change requests" skeleton={<RowsSkeleton rows={3} />}>
        {(d) =>
          !d.ready ? (
            <Quiet>{NOT_READY_LINE}</Quiet>
          ) : d.requests.length ? (
            <View>
              {d.requests.map((r) => (
                <View key={r.id} testID={`chg-${r.id}`} style={{ paddingVertical: space[4], gap: space[1], borderTopWidth: 1, borderColor: c.hairline }}>
                  <T v="bodyStrong">{r.name ?? "Student"}</T>
                  <T v="small">{[changeAsk(r), r.teamName].filter(Boolean).join(". ")}</T>
                  {r.reason ? (
                    <T v="small" tone="muted">
                      “{r.reason}”
                    </T>
                  ) : null}
                  {r.status !== "pending" ? (
                    <T v="caption" tone="muted">
                      {STATUS_WORD[r.status]}
                      {r.decisionNote ? `. Note: ${r.decisionNote}` : ""}
                    </T>
                  ) : null}
                  {r.status === "pending" && canWrite && r.kind !== "weekday" ? (
                    <View style={{ flexDirection: "row", gap: space[2], paddingTop: space[1] }}>
                      <SmallButton label="Approve" onPress={() => setOpen({ item: r, d: "approve" })} testID={`chg-${r.id}-approve`} />
                      <SmallButton label="Not approve" danger onPress={() => setOpen({ item: r, d: "reject" })} testID={`chg-${r.id}-reject`} />
                    </View>
                  ) : null}
                  {(r.status === "approved" || r.status === "rejected") && canWrite && r.kind !== "weekday" ? (
                    <View style={{ flexDirection: "row", paddingTop: space[1] }}>
                      <SmallButton label={r.status === "approved" ? "Change to not approved" : "Change to approved"} onPress={() => setOpen({ item: r, d: r.status === "approved" ? "reject" : "approve" })} testID={`chg-${r.id}-change`} />
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          ) : (
            <Quiet>{status === "pending" ? "Nothing waiting." : "No requests yet."}</Quiet>
          )
        }
      </ClinicLoaded>
      <DecideSheet key={open ? `${open.item.id}|${open.d}` : "none"} item={open?.item ?? null} decision={open?.d ?? "approve"} preview={preview} onClose={() => setOpen(null)} />
    </View>
  );
}

/* -------------------------------------------------------------- screen */

/** The newest published round: the current one, or the newest in the history (the next period may be collecting answers). */
export function publishedRound(v: Pick<W.ClinicRoundAdmin, "round" | "history">): NonNullable<W.ClinicRoundAdmin["round"]> | null {
  if (v.round?.status === "published") return v.round;
  const h = v.history.filter((x) => x.publishedAt).sort((a, b) => (a.publishedAt! < b.publishedAt! ? 1 : -1))[0];
  return h ? { id: h.id, status: "published", closesAt: "", startDate: h.startDate, endDate: h.endDate, maxUnavailable: 0, leadIds: [], edits: 0, madeAt: null, publishedAt: h.publishedAt, open: false } : null;
}

function Body({ v, last, setLast, start }: { v: W.ClinicRoundAdmin; last: LastInvite; setLast: SetLastInvite; /** Opened from a step on the OPD screen (?tab=). */ start?: Tab }) {
  const role = useAdminRole();
  const canWrite = v.canWrite && role.canWrite;
  const r = v.round;
  const [tab, setTab] = React.useState<Tab>(() => start ?? tabFor(r));
  // One-tap Undo after publishing (a few minutes).
  const [undo, setUndo] = React.useState<{ id: string; until: string } | null>(null);
  const pq = useRoundPreview(r && r.status !== "collecting" && r.status !== "cancelled" && r.status !== "published" ? r.id : null);
  const p = pq.data;
  // The newest published schedule: this round, or (while the next period collects answers) the last one published.
  const pub = publishedRound(v);
  const ppq = useRoundPreview(pub?.id ?? null);
  const casesPerVisit = v.defaults.casesPerVisit;
  return (
    <View style={{ gap: space[4] }}>
      {!canWrite ? (
        <T v="small" tone="muted" testID="round-view-only">
          {VIEW_ONLY_LINE}
        </T>
      ) : null}
      <ScrollTabs<Tab> tabs={TABS} value={tab} onChange={setTab} />
      <TabSwap tabs={TABS} value={tab} gap={space[4]}>
        {tab === "prefs" ? (
          <PrefsTab v={v} canWrite={canWrite} last={last} setLast={setLast} />
        ) : tab === "leads" ? (
          <LeadsTab key={r?.id ?? "none"} v={v} canWrite={canWrite} />
        ) : tab === "make" ? (
          <MakeTab key={r?.id ?? "none"} v={v} canWrite={canWrite} preview={p} onMade={() => setTab("preview")} onNext={() => setTab("prefs")} />
        ) : tab === "preview" ? (
          r && (r.status === "draft" || r.status === "closed" || r.status === "publishing") ? (
            <ClinicLoaded admin q={pq} what="the preview" skeleton={<RowsSkeleton rows={6} />}>
              {(x) => <PreviewBody p={x} round={r} canWrite={canWrite} casesPerVisit={casesPerVisit} live={false} onPublished={(u) => { if (u) setUndo({ id: r.id, until: u }); setTab("published"); }} />}
            </ClinicLoaded>
          ) : (
            <Quiet>{r?.status === "published" ? "This schedule is published. See Published." : "No schedule yet. Make it under Make."}</Quiet>
          )
        ) : tab === "published" ? (
          pub ? (
            <>
            {undo && canWrite && undo.id === pub.id ? <UndoBar roundId={undo.id} until={undo.until} onUndone={() => { setUndo(null); setTab("preview"); }} /> : null}
            <ClinicLoaded admin q={ppq} what="the published schedule" skeleton={<RowsSkeleton rows={6} />}>
              {(x) => <PreviewBody p={x} round={pub} canWrite={canWrite} casesPerVisit={casesPerVisit} live />}
            </ClinicLoaded>
            </>
          ) : (
            <Quiet>Nothing is published yet.</Quiet>
          )
        ) : (
          <RequestsTab canWrite={canWrite} preview={pub ? ppq.data : undefined} />
        )}
      </TabSwap>
      {r?.status === "published" && tab === "published" && canWrite ? <Button kind="quiet" label={NEXT_PERIOD.label} onPress={() => setTab("prefs")} testID="round-next" /> : null}
    </View>
  );
}

/** OPD schedule: preferences, leads, make, preview, publish, change requests. */
export function AdminRoundScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const start = TABS.find((t) => t.id === params.tab)?.id;
  const q = useRoundAdmin();
  const { refresh, refreshing } = useRefreshAdmin();
  const [last, setLast] = React.useState<LastInvite>(null);
  return (
    <Screen listSlot testID="admin-round" title="OPD" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="the OPD schedule" skeleton={<RowsSkeleton rows={6} />}>
        {(v) =>
          !v.ready ? (
            <Notice testID="round-not-ready">
              <T v="small">{NOT_READY_LINE}</T>
            </Notice>
          ) : (
            <Body key={v.round?.id ?? "none"} v={v} last={last} setLast={setLast} start={start} />
          )
        }
      </ClinicLoaded>
    </Screen>
  );
}
