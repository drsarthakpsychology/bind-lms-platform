import { useQuery } from "@tanstack/react-query";
import { useIsFocused } from "expo-router";

import type * as W from "@/api/contract";
import type { ClinicPaperDecision } from "@/api/contract";
import { api } from "@/auth";
import { cohortStore } from "@/clinic/api";
import { liveWorks, useLive } from "@/lib/live";
import { chooseBatch } from "./focus";

/**
 * OPD, Kavya's side: what the twelve screens read and do. One contract, two answers:
 *  - live (./opd-live.ts): today's server, read into these shapes;
 *  - mock (src/next/mock/opd.ts): the invented clinic of the preview, which also answers what the server can not do yet.
 * `CAN` says which parts the server has. A screen hides a part that is false there; it never pretends.
 *
 * Days are "2026-12-26", times "17:00", both India time. Moments are ISO.
 */
export type Half = "morning" | "evening";
export type Slot = { date: string; half: Half };

/* ------------------------------------------------------------- one day */

/** Came or not is his mark. Reached and left are only what the student tapped: never attendance. */
export type Mark = "open" | "came" | "absent" | "leave";
export type Papers = "none" | "waiting" | "sent_back" | "accepted" | "zero";
export type Reflection = "none" | "done" | "missing";
export type Visit = {
  id: string;
  userId: string;
  name: string;
  photo?: string | null;
  phone: string | null;
  /** "5" and "6": which cases of theirs this day is for. Empty when unknown. */
  caseNos: number[];
  /** Cases on the papers of this day. */
  cases: number | null;
  mark: Mark;
  reached: string | null;
  /** An admin said it, not the student. */
  reachedByAdmin?: boolean;
  /** Moment, and whether it was said later, in the evening. */
  left: { at: string; later: boolean } | null;
  late: { time: string; reason: string | null } | null;
  /** They said in the evening that they did not go. */
  notThere: boolean;
  papers: Papers;
  /** They sent "I didn't get a case": what happened, or null when they wrote nothing. */
  noCase?: { note: string | null };
  paperId: string | null;
  sentAt: string | null;
  backNote: string | null;
  /** The same PDF came before: "The same file as on 3 December". */
  same?: string;
  reflection: Reflection;
  reflectionText: string | null;
  /** Names of the people they travel with who come this day too. */
  with: string[];
  guests: number;
  goingBack: string | null;
  note: string | null;
  first: boolean;
  extra: boolean;
  /** Late more than twice in a month. Only he sees it. */
  oftenLate: boolean;
};
export type Session = Slot & {
  id: string;
  batch: string;
  start: string;
  end: string;
  seats: number;
  cancelled: boolean;
  /** "Has reached" cannot be marked by an admin yet (the server says so). */
  reachedOff?: boolean;
  /** Why it was cancelled, or a note to the students. */
  note: string | null;
  /** Also bring, for this day only. */
  bring: string | null;
  /** He finished "Who did not come?". */
  marked: boolean;
  visits: Visit[];
  /** Who was planned for this day and is not on it any more. `to`: the new day, when there is one. */
  gone?: { userId: string; name: string; to: { date: string; half: Half | null } | null }[];
  /** After a cancel: who read it, and who still has no new day. */
  told: { read: number; of: number; needDay: { userId: string; name: string }[] } | null;
  /** An extra day he opened: who said "I can come". */
  want: { userId: string; name: string }[];
};
export type DayView = { date: string; sessions: Session[]; canWrite: boolean };
/** For the calendar: how a day stands. */
export type DayState = { date: string; sessions: number; come: number; free: number; cancelled: boolean; todo: boolean };

export type OpdPerson = {
  id: string;
  name: string;
  photo?: string | null;
  phone: string | null;
  roll: string | null;
  done: number;
  need: number;
  days: Slot[];
  /** Days another day may take the place of. */
  movable: string[];
  away: string[];
  asked: Half | "either" | null;
  partners: string[];
  behind: boolean;
  joinsOn: string | null;
  onList: boolean;
  /** Days they asked for: weekdays, 0 is Sunday. */
  weekdays: number[];
};
/** Every coming session with its people, and everybody who can be put on one. */
export type Seats = { sessions: (Slot & { id: string | null; seats: number; people: { userId: string; name: string }[] })[]; people: OpdPerson[]; until: string | null };

export type Overview = {
  batches: { id: string; name: string }[];
  /** Ended or hidden batches: their OPD days can be looked at. */
  older?: { id: string; name: string }[];
  /** Null: all of them. */
  batchId: string | null;
  canWrite: boolean;
  ended: boolean;
  requests: number;
  papers: number;
  schedule: { state: "none" | "asking" | "closed" | "draft" | "published"; until: string | null; answered: number; of: number; undoUntil: string | null };
  teams: number;
  teamsWithoutLead: number;
  stepsReady: boolean;
  /** Days a holiday falls on: "2027-01-14": "Uttarayan". */
  holidays: Record<string, string>;
};

/* -------------------------------------------------------- case papers */

export type PaperFilter = "read" | "missing" | "reflection" | "back" | "accepted" | "late";
export type CaseRow = {
  id: string;
  paperId: string | null;
  userId: string;
  name: string;
  photo?: string | null;
  phone: string | null;
  date: string;
  half: Half;
  caseNos: number[];
  cases: number | null;
  state: PaperFilter;
  /** Went and got no case, with what happened. */
  noCase?: { note: string | null };
  sentAt: string | null;
  /** Sent, or the reflection written, after its last day. */
  late: boolean;
  daysLate: number;
  reminded: number;
  backNote: string | null;
  reflectionText: string | null;
  reflection: Reflection;
  /** The same PDF came before: "The same file as on 3 December". */
  same?: string;
  /** Decisions before the one that stands. */
  earlier?: ClinicPaperDecision[];
};

/* ----------------------------------------------------------- requests */

export type AskKind = "leave" | "opdLeave" | "early" | "day" | "half" | "online" | "away" | "today";
export type Ask = {
  id: string;
  userId: string;
  name: string;
  photo?: string | null;
  kind: AskKind;
  /** "cannot come Thu 7 Jan, evening". */
  what: string;
  date: string | null;
  reason: string | null;
  uses: { n: number; left: number; over: boolean } | null;
  /** What a yes does: "moves Rohan to Tue 12 January, evening". */
  then: string | null;
  partner: { userId: string; name: string } | null;
  team: string | null;
  status: "waiting" | "yes" | "no";
  answer: string | null;
  at: string;
};
export type Asks = { needDay: { userId: string; name: string; photo?: string | null; lost: string[]; suggest: Slot | null }[]; waiting: Ask[]; answered: Ask[] };

/* ------------------------------------------------ schedule and teams */

/** The schedule and its draft are read as the server writes them. */
export type Round = W.ClinicRoundAdmin & { undoUntil?: string | null };
export type Plan = W.ClinicRoundPreview;
export type AskBody = { from: string; to: string; weekdays: number[]; seats: { morning: number; evening: number }; changes: W.ClinicSeatChange[]; closesOn: string; closesAt: string; fromLast: boolean; people: string[] | null };
export type PlanEdit =
  | { do: "visit"; userId: string; from: string; to: Slot }
  | { do: "team"; userId: string; teamKey: string }
  | { do: "lead"; userId: string; teamKey: string }
  /** One more visit for somebody who has too few. */
  | { do: "add"; userId: string; to: Slot }
  | { do: "out"; userId: string };

export type TeamPerson = { id: string; name: string; photo?: string | null; phone: string | null; done: number; need: number; lead: boolean; partners: string[] };
export type Team = { id: string; name: string; half: Half; batch: string; leadId: string | null; members: TeamPerson[]; days: string[]; unread: number; chatLink: string | null };
export type Teams = { teams: Team[]; without: TeamPerson[]; canWrite: boolean };
export type TeamNews = { id: string; author: string; text: string; at: string; removed: boolean; replies: { id: string; author: string; mine: boolean; text: string; at: string; removed: boolean }[] };

/* ------------------------------------------- before the OPD, settings */

/** `photo` is a picture on this phone until the step is saved, then the server's link, with its `photoId`. */
export type Step = { id: string; photo: string | null; photoId?: string | null; text: string };
export type Before = { bring: string[]; steps: Step[]; showSteps: boolean; first: string };

export type AutoMessage = { id: string; title: string; when: string; on: boolean; time: string | null; words: string; subject?: string; who?: "active" | "papers" | "all"; everyDays?: number; email: boolean; sample: Record<string, string> };
export type OpdRules = {
  seats: number;
  cases: number;
  casesPerVisit: number;
  times: Record<Half, { start: string; end: string }>;
  remindAfterDays: number;
  queueAfterDays: number;
  reflectionDays: number;
  outsideDays: number;
  paperMb: number;
  mmcq: boolean;
  changeUntil: string | null;
  opdHours: number;
  startBy: { key: W.ClinicOpdDurationKey; title: string; date: string | null }[];
  auto: AutoMessage[];
  /** What is on for students. Null: the server does not have it yet. */
  switches: { reflections: boolean; papersAuto: boolean; askPartner: boolean; certificateWaits: boolean; papersFirst: boolean } | null;
};

/* -------------------------------------------------------------- doing */

/** What happened, in one line, and how to take it back exactly. */
export type Done = { told: string; undo?: () => Promise<unknown>; /** Done, but something of it did not work: said to him in words. */ warn?: string };

export type OpdPort = {
  /** Set again each time the overview is read: the server says what is ready. */
  can: {
    /** All running batches in one view. */
    allBatches: boolean;
    reflections: boolean;
    /** Who has read a cancel. */
    readCancel: boolean;
    bring: boolean;
    before: boolean;
    /** More days for one missing paper. */
    moreTime: boolean;
    askExtra: boolean;
    /** The messages that go by themselves, one by one. */
    autoMessages: boolean;
    paperDays: boolean;
    opdHours: boolean;
    resend: boolean;
    /** What a yes does, before he says yes, and only one of a pair. */
    askDetails: boolean;
    makeTeam: boolean;
    /** Give one more visit inside a plan that is not published. */
    addToPlan: boolean;
    /** Open an extra OPD day, and other seats for one day. */
    openDay: boolean;
    oneDaySeats: boolean;
  };
  overview(): Promise<Overview>;
  month(from: string, to: string): Promise<DayState[]>;
  day(date: string): Promise<DayView>;
  seats(): Promise<Seats>;
  papers(): Promise<{ rows: CaseRow[]; canWrite: boolean }>;
  asks(): Promise<Asks>;
  round(): Promise<Round>;
  plan(roundId: string): Promise<Plan>;
  teams(): Promise<Teams>;
  news(teamId: string): Promise<TeamNews[]>;
  before(): Promise<Before>;
  rules(): Promise<OpdRules>;
  /** The number, asked for only when he opens a person: lists do not carry it. */
  phone(userId: string): Promise<string | null>;

  /** Put people on a day. `instead`: the day of each that it takes the place of; without it, it is an extra visit. */
  give(userIds: string[], to: Slot, instead?: Record<string, string>): Promise<Done>;
  takeOff(userId: string, date: string): Promise<Done>;
  /** Everybody came but these. */
  markDay(sessionId: string, absent: string[], takeCases: boolean): Promise<Done>;
  markOne(sessionId: string, visitId: string, as: "came" | "absent" | "open", takeCases?: boolean): Promise<Done>;
  /** Was there, saw no patient. */
  zeroCases(visitId: string, paperId: string | null): Promise<Done>;
  /** He says that a student is there, today only. Information, never attendance. */
  markReached(userId: string, date: string): Promise<Done>;
  undoTap(userId: string, date: string, what: "reached" | "left" | "late"): Promise<Done>;
  cancel(session: Session, reason: string, newDays: Record<string, Slot | null>): Promise<Done>;
  putBack(session: Session): Promise<Done>;
  setTime(sessionId: string, start: string, end: string): Promise<Done>;
  setSeats(slot: Slot, seats: number): Promise<Done>;
  setBring(sessionId: string, words: string): Promise<Done>;
  openDay(date: string, half: Half, seats: number, ask: string[]): Promise<Done>;
  message(userIds: string[], words: string, email: boolean): Promise<Done>;
  share(sessionId: string): Promise<{ filename: string; csv: string }>;

  remindPapers(rows: CaseRow[]): Promise<Done>;
  moreTime(row: CaseRow, days: number): Promise<Done>;
  /** Undo the decision on the papers of this day: they wait again. */
  takeBackPaper(row: CaseRow): Promise<Done>;
  addOutside(userId: string, count: number, note: string, seen: boolean): Promise<Done>;

  answer(ask: Ask, yes: boolean, o: { note?: string; both?: boolean }): Promise<Done>;
  reopen(ask: Ask): Promise<Done>;
  setAway(userId: string, from: string, to: string, reason: string): Promise<Done>;

  openRound(body: AskBody): Promise<Done>;
  closeRound(roundId: string): Promise<Done>;
  moreTimeToAnswer(roundId: string, on: string, at: string): Promise<Done>;
  stopRound(roundId: string): Promise<Done>;
  remindRound(roundId: string): Promise<Done>;
  setLeads(roundId: string, ids: string[]): Promise<Done>;
  answerFor(roundId: string, userId: string, pref: { time: Half | "either"; weekdays: number[]; away: string[] }): Promise<Done>;
  letChange(roundId: string, userId: string): Promise<Done>;
  offList(roundId: string, userId: string): Promise<Done>;
  addToList(roundId: string, emails: string[]): Promise<Done>;
  fill(roundId: string, o: { again?: boolean; keepHand?: boolean; seats?: { morning: number; evening: number }; changes?: W.ClinicSeatChange[] }): Promise<Plan>;
  editPlan(roundId: string, edit: PlanEdit): Promise<Plan>;
  dropPlan(roundId: string): Promise<Done>;
  publish(roundId: string, tell: boolean): Promise<Done & { undoUntil: string | null }>;
  undoPublish(roundId: string): Promise<Done>;
  giveAgain(roundId: string): Promise<Done>;
  resend(roundId: string): Promise<Done>;

  moveTeam(userId: string, teamId: string): Promise<Done>;
  setLead(teamId: string, userId: string): Promise<Done>;
  swapLeads(a: string, b: string): Promise<Done>;
  outOfTeam(teamId: string, userId: string): Promise<Done>;
  renameTeam(teamId: string, name: string): Promise<Done>;
  makeTeam(half: Half, name: string): Promise<Done>;
  deleteTeam(teamId: string): Promise<Done>;
  replyNews(newsId: string, text: string): Promise<Done>;
  removeNews(newsId: string): Promise<Done>;

  saveBefore(patch: Partial<Before>): Promise<Done>;
  saveRules(patch: Partial<OpdRules>): Promise<Done>;
  saveAuto(m: AutoMessage, test: boolean): Promise<Done>;
  clearAnswers(typedName: string): Promise<Done>;
};

/* The mock is only packed into the preview build, never into the app that students and Kavya install. */
/* eslint-disable @typescript-eslint/no-require-imports */
export const opd: OpdPort = process.env.EXPO_PUBLIC_API_MODE === "mock" ? (require("../mock/opd") as typeof import("../mock/opd")).mockOpd : (require("./opd-live") as typeof import("./opd-live")).liveOpd;
/* eslint-enable @typescript-eslint/no-require-imports */
export const CAN = opd.can;

/* ------------------------------------------------------------- reading */

/** The batch he picked on top. Null: all of them, or the server's own choice. */
export const useBatchId = () => cohortStore.use((s) => s.id);
export const pickBatch = (id: string | null) => chooseBatch(id);

// Every key starts with one that src/next/connections.ts knows, so an action anywhere brings these up to date.
const day = ["next", "opd-day"] as const;
export const useOverview = () => {
  const b = useBatchId();
  return useQuery({ queryKey: [...day, "overview", b], queryFn: () => opd.overview() });
};
export const useMonth = (from: string, to: string) => {
  const b = useBatchId();
  return useQuery({ queryKey: [...day, "month", b, from, to], queryFn: () => opd.month(from, to), placeholderData: (was) => was });
};
/** While the day is today, reached and left arrive by themselves: the small number says when (every 10 seconds, only while this page is in front). */
export const useDay = (date: string, live: boolean) => {
  const b = useBatchId();
  const front = useIsFocused();
  useLive([[...day, "day", b, date]], b, { on: live });
  // A server without the number is asked for the whole day instead.
  return useQuery({ queryKey: [...day, "day", b, date], queryFn: () => opd.day(date), refetchInterval: () => (!live || !front ? false : liveWorks() ? 60_000 : 10_000) });
};
/** Every OPD day of one batch, also an old one. Only to look at, and beside the batch he works with: nothing else changes to it. */
export const useAllDays = (batch: string | null) =>
  useQuery({
    queryKey: [...day, "all", batch],
    enabled: !!batch,
    queryFn: async (): Promise<W.ClinicOpdDayRow[]> => {
      const r = await api.get<Partial<W.ClinicOpdDays> | null>("/clinic/admin/opd/all-days", { query: { cohort: batch ?? undefined } });
      return (Array.isArray(r?.days) ? r.days : []).filter((d) => !!d?.date).map((d) => ({ ...d, people: Array.isArray(d.people) ? d.people : [] }));
    },
  });
export const useSeats = (on = true) => {
  const b = useBatchId();
  return useQuery({ queryKey: ["next", "seats", b], queryFn: () => opd.seats(), enabled: on });
};
export const usePapers = () => {
  const b = useBatchId();
  return useQuery({ queryKey: ["next", "paper", "list", b], queryFn: () => opd.papers() });
};
export const useAsks = () => {
  const b = useBatchId();
  return useQuery({ queryKey: ["next", "queue", "opd", b], queryFn: () => opd.asks() });
};
export const useRound = () => {
  const b = useBatchId();
  return useQuery({ queryKey: ["admin", "clinic", "round", "next", b], queryFn: () => opd.round() });
};
export const planKey = (id: string | null) => ["admin", "clinic", "round-preview", "next", id] as const;
export const usePlan = (id: string | null) => useQuery({ queryKey: planKey(id), queryFn: () => opd.plan(id ?? ""), enabled: !!id });
export const useTeams = () => {
  const b = useBatchId();
  return useQuery({ queryKey: ["admin", "clinic", "teams", "next", b], queryFn: () => opd.teams() });
};
export const useNews = (teamId: string) => useQuery({ queryKey: ["admin", "clinic", "team-updates", "next", teamId], queryFn: () => opd.news(teamId), enabled: !!teamId });
export const useBefore = (on = true) => useQuery({ queryKey: ["next", "before-opd"], queryFn: () => opd.before(), enabled: on });
export const useRules = () => {
  const b = useBatchId();
  return useQuery({ queryKey: ["admin", "clinic", "opd", "next", b], queryFn: () => opd.rules() });
};
export const usePhone = (userId: string, have: string | null, on = true) => {
  const q = useQuery({ queryKey: ["next", "student", "phone", userId], queryFn: () => opd.phone(userId), enabled: on && !have && !!userId, staleTime: 10 * 60_000 });
  return have ?? q.data ?? null;
};
