import { dayMonth, teamWord } from "@/components/clinic/round-format";
import type { ClinicBatch, ClinicPlanReason, ClinicPlanStats, ClinicRoundAdmin, ClinicRoundPreview, ClinicRoundPublishResult, ClinicTimePref } from "@/lib/app-api/contract";
import { TEAM_RULE } from "@/lib/clinic/team-plan";
import { addDays, weekday } from "@/lib/clinic/time";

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
  { id: "requests", label: "Requests" },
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

/** Students per time of day for the lead estimate: morning and evening as said (or picked earlier), the rest split in proportion. */
export function sideCounts(people: readonly Pick<ClinicRoundAdmin["people"][number], "timePref">[]): Record<ClinicBatch, number> & { rest: number; morningSaid: number; eveningSaid: number } {
  let m = 0;
  let e = 0;
  let rest = 0;
  for (const p of people) {
    if (p.timePref === "morning") m++;
    else if (p.timePref === "evening") e++;
    else rest++;
  }
  const said = m + e;
  const mShare = said ? Math.round((rest * m) / said) : Math.ceil(rest / 2);
  return { morning: m + mShare, evening: e + (rest - mShare), rest, morningSaid: m, eveningSaid: e };
}

/** "So far 38 morning and 28 evening. Pick about 11 leads: 6 morning and 5 evening. That gives teams of 5 to 7." */
export function suggestLine(a: Pick<ClinicRoundAdmin, "people" | "leads">): string {
  const s = sideCounts(a.people);
  const head = s.rest ? `So far ${s.morningSaid} morning, ${s.eveningSaid} evening and ${s.rest} either or not answered.` : `So far ${s.morningSaid} morning and ${s.eveningSaid} evening.`;
  const g = a.leads.suggested;
  return `${head} Pick about ${plural(g.total, "lead", "leads")}: ${g.morning} morning and ${g.evening} evening. That gives teams of ${TEAM_RULE.min} to ${TEAM_RULE.max}.`;
}

/** Leads by time of day: leads who said either (or nothing) go one at a time to the side with more students per lead. */
export function leadSides(people: readonly Pick<ClinicRoundAdmin["people"][number], "userId" | "timePref">[], leadIds: readonly string[]): Record<ClinicBatch, number> {
  const n = sideCounts(people);
  const set = new Set(leadIds);
  const out = { morning: 0, evening: 0 };
  let flex = 0;
  for (const p of people) {
    if (!set.has(p.userId)) continue;
    if (p.timePref === "morning" || p.timePref === "evening") out[p.timePref]++;
    else flex++;
  }
  for (; flex > 0; flex--) {
    const perM = out.morning ? n.morning / out.morning : Infinity;
    const perE = out.evening ? n.evening / out.evening : Infinity;
    if (perM >= perE) out.morning++;
    else out.evening++;
  }
  return out;
}

/** The live line under the lead ticks: "11 leads picked: 6 morning, 5 evening. About 6 in each team." or what is missing. */
export function leadsLiveLine(people: readonly Pick<ClinicRoundAdmin["people"][number], "userId" | "timePref">[], leadIds: readonly string[]): { text: string; alert: boolean } {
  const n = sideCounts(people);
  const l = leadSides(people, leadIds);
  for (const b of ["morning", "evening"] as const) {
    if (n[b] > 0 && n[b] > TEAM_RULE.max * l[b]) {
      const more = Math.ceil(n[b] / TEAM_RULE.max) - l[b];
      return { text: `${b === "morning" ? "Morning" : "Evening"} needs ${plural(more, "more lead", "more leads")}. Teams would be over ${TEAM_RULE.max}.`, alert: true };
    }
  }
  const total = l.morning + l.evening;
  if (!total) return { text: "No leads picked yet.", alert: false };
  const about = Math.round((n.morning + n.evening) / total);
  return { text: `${plural(total, "lead", "leads")} picked: ${l.morning} morning, ${l.evening} evening. About ${about} in each team.`, alert: false };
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

/** Rough room before Make: per time of day, team OPD days needed against team OPD days the dates hold. */
export function roomEstimate(o: { dates: number; leads: Record<ClinicBatch, number>; students: Record<ClinicBatch, number>; seats: Record<ClinicBatch, number>; visits: number }): Record<ClinicBatch, { need: number; have: number; teams: number }> {
  const one = (b: ClinicBatch) => {
    const teams = o.leads[b];
    const size = teams ? Math.ceil(o.students[b] / teams) : 0;
    const perSession = size ? Math.max(1, Math.floor(o.seats[b] / size)) : 1;
    return { need: teams * o.visits, have: o.dates * perSession, teams };
  };
  return { morning: one("morning"), evening: one("evening") };
}

/** "Each team needs 4 OPD days. Morning: 6 teams need 24 days, your dates have 26. ..." or the short line per time of day. */
export function roomLines(room: Record<ClinicBatch, { need: number; have: number; teams?: number }>, visits: number): { text: string; alert: boolean }[] {
  const out: { text: string; alert: boolean }[] = [{ text: `Each team needs ${plural(visits, "OPD day", "OPD days")}.`, alert: false }];
  for (const b of ["morning", "evening"] as const) {
    const r = room[b];
    if (!r.need) continue;
    const word = b === "morning" ? "Morning" : "Evening";
    if (r.have < r.need) out.push({ text: `${word} is short by ${plural(r.need - r.have, "OPD day", "OPD days")}. Add ${b === "evening" ? "an" : "a"} ${b} day of the week, a later end date, or more students in one session.`, alert: true });
    else out.push({ text: `${word}: ${r.teams !== undefined ? `${plural(r.teams, "team", "teams")} need` : "teams need"} ${plural(r.need, "day", "days")}, your dates have ${r.have}.`, alert: false });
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
