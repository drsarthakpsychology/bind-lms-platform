import { dayMonth, teamWord } from "@/components/clinic/round-format";
import type { ClinicBatch, ClinicPlanReason, ClinicPlanStats, ClinicRoundAdmin, ClinicRoundPreview, ClinicRoundPublishResult, ClinicTimePref } from "@/lib/app-api/contract";
import { leadCheckLines, leadEstimate, type LeadEstimate } from "@/lib/clinic/round-plan";
import { ONE_TEAM } from "@/lib/clinic/one-team";
import { TEAM_RULE } from "@/lib/clinic/team-plan";
import { addDays, weekday } from "@/lib/clinic/time";

/** The newest published round: the current one, or the last one while the next period takes answers. */
export function publishedId(a: ClinicRoundAdmin): string | null {
  if (a.round?.status === "published") return a.round.id;
  return a.history[0]?.id ?? null;
}

/**
 * Plain words and small sums for the OPD schedule screens (admin). No React,
 * so tests read them directly. No dashes.
 */

export const ROUND_TABS = [
  { id: "prefs", label: "1 Preferences" },
  { id: "leads", label: "2 Leads" },
  { id: "make", label: "3 Make schedule" },
  { id: "preview", label: "4 Preview" },
  { id: "published", label: "5 Published" },
] as const;
export type RoundTab = (typeof ROUND_TABS)[number]["id"];

export const NOT_READY_LINE = "OPD preferences are not switched on yet. They start once the OPD preferences database update is run.";

/** The step to open first, from the round's state. */
export function defaultTab(a: Pick<ClinicRoundAdmin, "round">): RoundTab {
  const r = a.round;
  if (!r || r.status === "cancelled" || r.status === "collecting") return "prefs";
  if (r.status === "closed") return r.leadIds.length ? "make" : "leads";
  if (r.status === "draft" || r.status === "publishing") return "preview";
  return "published";
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "4 Jan to 28 Feb". */
export function periodWords(start: string, end: string): string {
  return `${dayMonth(start)} to ${dayMonth(end)}`;
}

/** "41 of 66 have answered". */
export function answeredLine(a: Pick<ClinicRoundAdmin, "answered">): string {
  return `${a.answered.count} of ${a.answered.total} have answered`;
}

/** "Morning 24, Evening 13, Either 4, Not answered 25". */
export function countsLine(c: ClinicRoundAdmin["counts"]): string {
  return `Morning ${c.morning}, Evening ${c.evening}, Either ${c.either}, Not answered ${c.none}`;
}

export const TIME_WORD: Record<ClinicTimePref, string> = { morning: "Morning", evening: "Evening", either: "Either" };

type LeadPerson = Pick<ClinicRoundAdmin["people"][number], "userId" | "timePref" | "answered" | "taking">;

/** Only students on the OPD list (or invite list) count; older servers send no `taking`, so everyone counts. */
export const takingPeople = <P extends Pick<ClinicRoundAdmin["people"][number], "taking">>(people: readonly P[]): P[] => people.filter((p) => p.taking !== false);

/** Students per time of day said so far (on the list only): morning, evening, and the rest (either or not answered). */
export function sideCounts(people: readonly Pick<ClinicRoundAdmin["people"][number], "timePref" | "taking">[]): { rest: number; morningSaid: number; eveningSaid: number } {
  let m = 0;
  let e = 0;
  let rest = 0;
  for (const p of takingPeople(people)) {
    if (p.timePref === "morning") m++;
    else if (p.timePref === "evening") e++;
    else rest++;
  }
  return { rest, morningSaid: m, eveningSaid: e };
}

/** "So far 38 morning and 28 evening. Pick about 11 leads: 6 morning and 5 evening. Teams are kept balanced." */
export function suggestLine(a: Pick<ClinicRoundAdmin, "people" | "leads">): string {
  const s = sideCounts(a.people);
  const head = s.rest ? `So far ${s.morningSaid} morning, ${s.eveningSaid} evening and ${s.rest} either or not answered.` : `So far ${s.morningSaid} morning and ${s.eveningSaid} evening.`;
  const g = a.leads.suggested;
  return `${head} Pick about ${plural(g.total, "lead", "leads")}: ${g.morning} morning and ${g.evening} evening. Teams are kept balanced.`;
}

/** What Make will do with these leads (same steps as the scheduler), over students on the list only. */
export function leadEstimateOf(people: readonly LeadPerson[], leadIds: readonly string[]): LeadEstimate {
  return leadEstimate(takingPeople(people), leadIds, TEAM_RULE.max);
}

/** The lines under the lead ticks: "Morning 6 leads for 43 students, Evening 4 leads for 22 students.", what is short, and how many have not answered. */
export function leadsLiveLines(people: readonly LeadPerson[], leadIds: readonly string[]): { text: string; alert: boolean }[] {
  return leadCheckLines(leadEstimateOf(people, leadIds), TEAM_RULE.max);
}

/** OPD dates from `from` (or today, if later) to `to` on the given weekdays (holidays not known here). */
export function datesOn(from: string, to: string, weekdays: readonly number[], today: string): string[] {
  const out: string[] = [];
  const set = new Set(weekdays);
  let d = from > today ? from : today;
  for (let i = 0; d <= to && i < 400; i++, d = addDays(d, 1)) if (set.has(weekday(d))) out.push(d);
  return out;
}

/** Visits each student needs: 7 cases at 2 a visit is 4 visits. */
export function visitsFor(caseTarget: number, casesPerVisit: number): number {
  return Math.ceil(Math.max(1, caseTarget) / Math.max(1, casesPerVisit));
}

/** Rough room before Make: per time of day, individual visits needed against the seats the dates hold. */
export function roomEstimate(o: { dates: number; leads: Record<ClinicBatch, number>; students: Record<ClinicBatch, number>; seats: Record<ClinicBatch, number>; visits: number }): Record<ClinicBatch, { need: number; have: number; teams: number }> {
  const one = (b: ClinicBatch) => {
    const need = o.students[b] * o.visits;
    const have = o.dates * Math.max(0, o.seats[b]);
    return { need, have, teams: o.leads[b] };
  };
  return { morning: one("morning"), evening: one("evening") };
}

/** "Each student needs 4 OPD visits. Morning: 156 visits needed, your dates hold 180 seats. ..." or the short line per time of day. */
export function roomLines(room: Record<ClinicBatch, { need: number; have: number; teams?: number }>, visits: number): { text: string; alert: boolean }[] {
  const out: { text: string; alert: boolean }[] = [{ text: `Each student needs ${plural(visits, "OPD visit", "OPD visits")}.`, alert: false }];
  for (const b of ["morning", "evening"] as const) {
    const r = room[b];
    if (!r.need) continue;
    const word = b === "morning" ? "Morning" : "Evening";
    if (r.have < r.need) out.push({ text: `${word} is short by ${plural(r.need - r.have, "seat", "seats")}. Add ${b === "evening" ? "an" : "a"} ${b} day of the week, a later end date, or more students in one session.`, alert: true });
    else out.push({ text: `${word}: ${plural(r.need, "visit", "visits")} needed, your dates hold ${plural(r.have, "seat", "seats")}.`, alert: false });
  }
  return out;
}

/** The fairness strip of the preview, from the plan's numbers. */
export function fairnessLines(stats: ClinicPlanStats, o: { people: number; visitsEach: number; casesPerVisit: number; names: (userId: string) => string }): { key: string; text: string; sub?: string; alert?: boolean }[] {
  const out: { key: string; text: string; sub?: string; alert?: boolean }[] = [];
  if (stats.time.asked) out.push({ key: "time", text: `Morning or evening: ${stats.time.got} of ${stats.time.asked} got what they asked for.` });
  if (stats.days.visits) {
    const pct = Math.round((stats.days.onTicked / stats.days.visits) * 100);
    out.push({ key: "days", text: `Days: ${pct} of every 100 OPD visits fall on a day the student ticked.`, sub: `${plural(stats.days.all, "student has", "students have")} every visit on a ticked day, ${stats.days.most} have most, ${stats.days.none} have none.` });
  }
  out.push(
    stats.awayClashes
      ? { key: "away", text: `Dates away: ${plural(stats.awayClashes, "visit is", "visits are")} on a date the student cannot come. Fix this before you publish.`, alert: true }
      : { key: "away", text: "Dates away: no student is placed on a date they cannot come." },
  );
  const below = stats.cases.below;
  if (!below.length) out.push({ key: "cases", text: `Cases: every student has ${plural(o.visitsEach, "visit", "visits")}, about ${o.visitsEach * o.casesPerVisit} cases.` });
  else {
    const fewer = stats.cases.min;
    out.push({
      key: "cases",
      text: `${plural(Math.max(0, o.people - below.length), "student has", "students have")} ${plural(o.visitsEach, "visit", "visits")}. ${below.length} ${below.length === 1 ? "has" : "have"} ${fewer === o.visitsEach - 1 ? plural(fewer, "visit", "visits") : "fewer"}, about ${fewer * o.casesPerVisit} cases.`,
      sub: below.map(o.names).join(", "),
    });
  }
  const size = (b: ClinicBatch) => {
    const s = stats.sizes[b];
    if (!s.teams) return null;
    return `${b} ${plural(s.teams, "team", "teams")} of ${s.min === s.max ? s.min : `${s.min} or ${s.max}`}`;
  };
  const sizes = [size("morning"), size("evening")].filter(Boolean) as string[];
  if (sizes.length) out.push({ key: "teams", text: `Teams: ${sizes.map((x, i) => (i ? x.charAt(0).toUpperCase() + x.slice(1) : x)).join(". ")}.` });
  if (stats.noAnswer) out.push({ key: "none", text: `Not answered: ${plural(stats.noAnswer, "student", "students")}, placed where there was room.` });
  return out;
}

/** The one team rule in one line under its tick. */
export const ONE_TEAM_LINE = `Travel partners always come together. 2 or ${ONE_TEAM.usual} students of one team come each time, a 4th only when the dates need it.`;

/** How the sessions came out: "One team in every session." and the sessions by size. Null on an older server or with no days. */
export function ruleLine(rule: ClinicRoundPreview["rule"]): { key: string; text: string; sub: string } | null {
  if (!rule?.sessions) return null;
  const count = new Map<number, number>();
  for (const b of ["morning", "evening"] as const) for (const [n, k] of Object.entries(rule.sizes[b] ?? {})) count.set(Number(n), (count.get(Number(n)) ?? 0) + k);
  const sub = `${[...count].sort((a, b) => b[1] - a[1]).map(([n, k]) => `${plural(n, "student", "students")} on ${plural(k, "session", "sessions")}`).join(", ")}.`;
  const text = rule.mixed ? `Teams: ${plural(rule.mixed, "session has", "sessions have")} more than one team, ${rule.sessions - rule.mixed} have one.` : "Teams: one team in every session.";
  return { key: "rule", text, sub };
}

/** What "Start next period" does, on every place it is offered. */
export const NEXT_PERIOD = {
  label: "Start next period",
  what: "This schedule stays live. Next, choose the new dates and whether to ask students again or use their last answers.",
} as const;

export const REASON_WORD: Record<ClinicPlanReason, string> = {
  time_full: "Time of day was full",
  no_answer: "Did not answer",
  guest_day: "A day with another team",
  short: "Fewer visits",
  joined_late: "Joined late",
  moved_by_hand: "Moved by hand",
};

/** What "Shuffle teams again" asks first. `moved`: students moved by hand (then the choice is keep or start fresh). */
export function shuffleAsk(p: Pick<ClinicRoundPreview, "teams" | "handLeads">): { moved: number; title: string; body: string | null } {
  const moved = p.teams.reduce((n, t) => n + t.members.filter((m) => m.locked).length, 0);
  const leads = p.handLeads ?? 0;
  const leadLine = leads ? "Lead changes made by hand are not kept." : null;
  if (moved) return { moved, title: `You moved ${plural(moved, "student", "students")} by hand. Keep those moves?`, body: leadLine };
  return { moved: 0, title: "Shuffle teams again?", body: leadLine ?? "Teams and days are made again from the answers." };
}

/** What "Make schedule again" asks first when the draft has changes made by hand; null when it has none. */
export function remakeAsk(edits: number): string | null {
  return edits > 0 ? `You made ${plural(edits, "change", "changes")} by hand. Keep those moves?` : null;
}

/** What "Remind those who have not" asks first. */
export function remindAsk(missing: number): string {
  return `Remind ${plural(missing, "student", "students")} who have not answered?`;
}

/** The publish confirm: who is told follows the "Tell students" tick. */
export function publishAsk(o: { start: string; end: string; students: number; tell: boolean }): string {
  return `Publish the OPD schedule for ${periodWords(o.start, o.end)}? ${o.tell ? `${plural(o.students, "student", "students")} will be told once.` : "Students are not told."}`;
}

/** What Publish did, in one line. */
export function publishedLine(r: ClinicRoundPublishResult): string {
  if (r.already) return "This schedule was already published. Nobody was told again.";
  // Held for Undo: students are told in a few minutes, unless you undo.
  if (r.undoUntil) return r.notified === 0 ? "Published. Students are told in 5 minutes unless you undo." : "Published.";
  return r.notified ? `Published. ${plural(r.notified, "student", "students")} told.` : "Published. Nobody was told.";
}

/** "Fri 20 Dec" style for a date, plus "morning" / "evening". */
export function sessionWord(date: string, batch: ClinicBatch): string {
  return `${dayMonth(date)}, ${batch}`;
}

/* ------------------------------------------------- invite list (round 13b) */

export const INVITE = {
  boxLabel: "Invite students by email",
  boxHint: "Paste emails, one per line or with commas. Only these students will see the form.",
  add: "Add these students",
  adding: "Adding",
  openBoxLabel: "Invite students by email (optional)",
  noListWarn: "Everyone in the cohort can see this form.",
  noListAsk: "No invite list. Every student in this cohort, including online-only students, will see the form. Open anyway?",
  openAnyway: "Open anyway",
  addFirst: "Add emails first",
  clear: "Clear the list",
  clearAsk: "Clear the list?",
  clearBody: "Nobody will see the form until you invite students.",
  emptyList: "Nobody can see this form until you invite students.",
  everyone: "Let every student in the cohort answer",
  everyoneAsk: "Let every student in the cohort answer?",
  everyoneBody: "Every student in this cohort, including online-only students, will see the form.",
  remove: "Remove from list",
  unlock: "Let them change it",
  notFound: "Not found",
  notInCohort: "Not in this cohort",
  filterInvited: "Invited",
  filterAll: "Everyone in cohort",
} as const;

/** Everyone mode with a kept list: what adding students does. */
export function keptLine(n: number): string {
  return `Adding students switches this round back to invite only, together with the ${plural(n, "student", "students")} on the earlier list.`;
}

/** "Invited 41". */
export function invitedLine(n: number): string {
  return `Invited ${n}`;
}

/** "12 emails pasted." */
export function pastedLine(n: number): string {
  return `${plural(n, "email", "emails")} pasted.`;
}

/** The answer to adding emails, in short lines. The emails themselves are listed by the screen. */
export function inviteLines(r: NonNullable<ClinicRoundAdmin["inviteResult"]>): string[] {
  const out = [`Added ${plural(r.added, "student", "students")}.`];
  if (r.already) out.push(`${plural(r.already, "student was", "students were")} already on the list.`);
  if (r.notFound.length) out.push(`${plural(r.notFound.length, "email was", "emails were")} not found.`);
  if (r.notInCohort.length) out.push(`${plural(r.notInCohort.length, "email belongs", "emails belong")} to someone not in this cohort.`);
  return out;
}

/** "3 students copied from the last list." */
export function copiedLine(n: number): string {
  return `${plural(n, "student", "students")} copied from the last list.`;
}

/** The confirm for taking one student off the list. */
export function removeAsk(name: string, lastOne: boolean, inDraft = false): { title: string; body: string } {
  const parts = ["Their answer is kept, but they will not see the form or be placed in the schedule."];
  if (inDraft) parts.push("They drop out of the schedule the next time you make it.");
  if (lastOne) parts.push("Nobody will see the form until you invite students.");
  return { title: `Remove ${name} from the list?`, body: parts.join(" ") };
}

/** The confirm for "Let them change it". */
export function unlockAsk(name: string): { title: string; body: string } {
  return { title: `Let ${name} change their preference?`, body: "They can save it once more. Then it locks again." };
}

/** Who opening preferences tells. */
export function openTellLine(emails: number, listOn: boolean, everyone: number, listCount = 1): string {
  if (emails) return `${pastedLine(emails)} Only the students on the list are told now.`;
  if (listOn && !listCount) return "The last invite list is empty. Nobody will see the form until you invite students.";
  if (listOn) return "The students on the last invite list are told now.";
  return `${everyone} students will be told now.`;
}

/** What swapping two leads on the published schedule does, said before it is sent. */
export function swapLine(a: { name: string; batch: string; leadName?: string | null }, b: { name: string; batch: string; leadName?: string | null }): string {
  const la = a.leadName ?? "The lead";
  const lb = b.leadName ?? "the other lead";
  const side = a.batch !== b.batch ? " Each changes time of day with the team." : "";
  return `${la} moves to ${teamWord(b.name)} and ${lb} to ${teamWord(a.name)}, each as lead. Their OPD days from tomorrow follow the new team; days already gone or with cases logged stay.${side} Both teams are told.`;
}

/**
 * The OPD dates the round screens show: step 1's dates, or the round's own
 * dates when step 1 has none saved (a round always carries its dates).
 * Undefined on an older server that sends no dates (the round keeps its pickers).
 */
export function opdDatesOf(rules: { ok: boolean; data?: unknown } | null, round: { startDate: string; endDate: string; status: string } | null, cohortId: string): { start: string | null; end: string | null; href: string } | undefined {
  const d = rules?.ok ? (rules.data as { startDate?: string | null; endDate?: string | null } | undefined) : undefined;
  if (!d || !("startDate" in d)) return undefined;
  const live = round && round.status !== "cancelled" ? round : null;
  return { start: d.startDate ?? live?.startDate ?? null, end: d.endDate ?? live?.endDate ?? null, href: `/admin/clinic/opd-board?cohort=${cohortId}&view=list` };
}
