import type { CameFrom, LostReason, PersonAddBody, PersonAdded, PersonCrmBody, Step } from "@/api/contract-crm";
/**
 * What the Students screens ask for, in the shape they show it. The live answers are put together from today's
 * server routes (./students-live.ts), the preview's from the invented people (../mock/students.ts).
 * A field that is null: the server does not say it yet, so the screen leaves it out.
 */
export type Named = { id: string; name: string };
export type BatchState = "soon" | "running" | "ended";

export type ReasonKey = "quiet" | "cases" | "sessions" | "tasks" | "lectures";
export type Reason = { key: ReasonKey; words: string };
/** Things Kavya has to put right, not the student. */
export type Fix = "login" | "mail" | "mobile" | "details" | "opdDay" | "caseCount" | "leave";

export type Student = {
  id: string;
  name: string;
  photo: string | null;
  roll: string | null;
  email: string;
  mobile: string | null;
  batches: Named[];
  state: "active" | "paused" | "ended";
  /** The day it was paused or ended, YYYY-MM-DD. */
  since: string | null;
  /** in: they are in. invited: a link is out, not opened. expired: the link ran out. */
  login: "in" | "invited" | "expired";
  /** The day the link was sent, or ran out. */
  loginDay: string | null;
  lecturesOnly: boolean;
  opd: boolean;
  /** Their first day, only while it is still ahead. */
  startsOn: string | null;
  cases: { done: number; asked: number; extra: number } | null;
  /** null: no day yet. undefined: the server does not say. */
  nextOpd: { date: string; /** Null: the list does not carry it. */ time: string | null; with: Named | null } | null | undefined;
  /** Sessions only: discussions, classes, role plays. */
  sessions: { came: number; held: number; canMiss: number | null } | null;
  lectures: { done: number; open: number };
  lastSeen: string | null;
  now: boolean;
  reasons: Reason[];
  fixes: Fix[];
  /** Has a number, but has not seen the page that says who sees it. */
  numberUnseen?: boolean;
  /** What already happened because of a reason: "Email sent Thursday". */
  already: string | null;
  /** He wrote to them about it lately. */
  wrote: boolean;
  oftenLate: boolean;
};
export type StudentList = {
  students: Student[];
  batches: BatchInfo[];
  /** A part that could not be checked: "cases". */
  unchecked: string[];
  /** Batches he has hidden, and who is left out because of it. */
  hidden?: HiddenBatches | null;
  /** False until it is known who needs help, so nobody is called on track too early. */
  helpKnown?: boolean;
};
export type HiddenPerson = { id: string; name: string; email: string; roll: string | null; mobile: string | null; batch: string };
export type HiddenBatches = { batches: Named[]; students: number; /** Empty on an older server: then only the number is known. */ people: HiddenPerson[] };

/** The facts that stand beside the names. Each is read by itself: a slow or failing one never holds up the list. */
export type HelpFact = { id: string; reasons: Reason[]; wrote: string | null };
export type OpdFact = { id: string; onList: boolean; cases: { done: number; asked: number; extra: number }; left: number; papersDue: number; next: { date: string; with: Named | null } | null };
export type StudentSides = {
  batches(): Promise<BatchInfo[]>;
  help(): Promise<HelpFact[]>;
  /** People whose access ended. */
  gone(): Promise<Student[]>;
  board(batchId: string): Promise<OpdFact[]>;
};

export type StudentPage = Student & {
  waits: {
    papers: number;
    paperId: string | null;
    missing: number;
    missingSince: string | null;
    leave: { id: string; words: string } | null;
    lateMinutes: number | null;
    asked: { id: string; words: string } | null;
  };
  loginLine: string;
  phone: { name: string; used: number; limit: number; again: string | null } | null;
  about: { city: string; study: string; work: string; changed: string | null } | null;
  /** Does the OPD team see the number? Null: not switched on yet, or only lectures. */
  teamNumber: { hidden: boolean; told: boolean; asked?: string | null } | null;
  firstDay: string | null;
  lastDay: string | null;
  lines: { learning: string; messages: string; certificates: string };
  note: string;
  canWrite: boolean;
};

export type Message = { id: string; at: string; title: string; words: string; from: "you" | "them" };

export type DayRow = {
  id: string;
  kind: "opd" | "session" | "leave";
  date: string;
  time: string | null;
  title: string;
  words: string;
  tone: "good" | "careful" | "problem" | null;
  ahead: boolean;
  fixed: boolean;
  why: string[];
  /** The session's own page. */
  to: string | null;
};
export type Away = { id: string; from: string; to: string; reason: string };
export type StudentDays = {
  rows: DayRow[];
  leave: { used: number; left: number } | null;
  away: Away[];
  partner: Named | null;
  times: string | null;
  opd: boolean;
  extra: number;
  firstDay: string | null;
  /** All cases have a day: nothing to give. */
  full: boolean;
  batchId: string | null;
};

export type CaseRow = {
  id: string;
  n: number;
  date: string;
  name: string | null;
  papers: "missing" | "sent" | "accepted" | "back";
  paperId: string | null;
  pages: number | null;
  remark: string | null;
  offline: boolean;
  extra: boolean;
  /** Marked not done, and why. */
  off: string | null;
  /** null: the server has no reflections yet. */
  reflection: { state: "waiting" | "late" | "written"; due: string; question: string; text: string | null; at: string | null; late: boolean } | null;
};
export type StudentCases = { asked: number; extra: number; done: number; rows: CaseRow[]; batchId: string | null };

export type Learning = {
  done: number;
  open: number;
  stopped: { id: string; title: string; minute: number } | null;
  tasks: { sent: number; total: number; items: { id: string; title: string; words: string; due: boolean; to: string | null }[] } | null;
  lectures: { id: string; title: string; words: string; state: "done" | "open" | "new" }[];
  doubts: { id: string; title: string; words: string }[];
  mixes: string[];
  tests: { title: string; words: string }[];
  days: { day: string; min: number }[];
  recent: { at: string; what: string }[];
};

export type Section = { key: string; name: string; group: string; open: boolean; /** Closed for everybody in Settings. */ closedForAll?: boolean };
export type HeldLecture = { id: string; title: string; course: string; open: boolean; given: boolean; from: string[] };
export type Access = { scope: "full" | "lectures"; sections: Section[]; held: HeldLecture[]; others: { id: string; title: string; course: string }[] };
export type AccessChange = { scope?: "full" | "lectures"; sections?: Record<string, boolean> };

export type WeekLine = { key: string; label: string; value: string; was: string | null; people: { id: string; name: string; note: string }[] };
export type Week = { from: string; to: string; here: number; total: number; lines: WeekLine[]; now: { id: string; name: string; where: string }[]; places: { label: string; min: number }[]; failed: string[]; begun: boolean };

export type BatchInfo = { id: string; name: string; state: BatchState; starts: string | null; ends: string | null; size: number; hidden: boolean };
export type BatchPage = BatchInfo & {
  needHelp: number;
  notIn: number;
  lectures: number;
  course: string | null;
  next: { kind: "session" | "opd"; words: string; to: string }[];
  sent: { title: string; words: string }[];
  /** What is still open and would be closed: "3 leave requests". */
  open: { words: string; to: string; papers: boolean }[];
};
export type BatchEdit = { name: string; state: "soon" | "running"; starts: string; ends: string };

export type NewPerson = { email: string; name: string; mobile: string };
export type AddBody = { people: NewPerson[]; batchId: string; firstDay: string; lecturesOnly: boolean; opd: boolean; mail: boolean; enquiry?: string | null };
/** `in`: the place in the batch is saved, something after it did not work (the login email, mostly). */
export type AddFault = { email: string; reason: string; in?: boolean };
export type AddResult = { added: number; failed: AddFault[]; mailed: number; tomorrow: number; ids: string[] };
export type EmailCheck = { email: string; is: "new" | "here" | "elsewhere"; words: string | null };

export type AskKind = "letter" | "certificate" | "data";
export type Asked = { id: string; kind: AskKind; studentId: string; name: string; title: string; words: string; stage: "asked" | "writing" | "printed" | "posted" | "collected" | "ready"; delivery: "post" | "collect" | null; address: string | null; standing: string | null; day: string };
export type Given = { id: string; studentId: string | null; name: string; title: string; type: "certificate" | "badge" | "letter"; kind: string; day: string; state: "valid" | "runs" | "over" | "cancelled" | "draft"; stateWords: string; email: string; emailWords: string; emailBad: boolean; page: string | null; canCorrect: boolean; hasPdf: boolean };
export type Certificates = { asked: Asked[]; given: Given[]; emailsWait: number };

export type GiveKind = "completion" | "provisional" | "recognition" | "custom";
export type Signatory = { name: string; role: string; picture: string | null; /** The saved picture's own name on the server. */ pictureId?: string | null };
export type GiveSetup = { kinds: { id: GiveKind; name: string; about: string; heading: string; lead: string; connector: string; title: string }[]; badges: { id: string; name: string; about: string; auto: boolean; given: number; on: boolean }[]; signs: Signatory[]; emailsLeft: number | null };
export type GiveBody = { kind: GiveKind; heading: string; lead: string; connector: string; title: string; citation: string; day: string; ends: string | null; signs: Signatory[]; people: Named[]; replaces?: string | null };
export type Outsider = { name: string; email: string; mobile: string };
export type GiveResult = { given: number; failed: { id: string; name: string; reason: string }[] };
export type ShortOf = { id: string; name: string; words: string };

export type HourKind = "opd" | "discussion" | "class" | "roleplay";
export type HourLine = { kind: HourKind; label: string; counted: number | null; from: string; days: { day: string; words: string; hours: number }[]; written: number };
export type Letter = { id: string; studentId: string; name: string; first: string; purpose: string; to: string; neededBy: string | null; about: string; /** null: the server does not count hours yet. */ hours: HourLine[] | null; gaps: string | null; body: string; saved: boolean; stage: "hours" | "text" | "print" | "ready"; dayHours: number | null };

export type Kind = { id: string; type: "certificate" | "badge"; name: string; about: string; rule: string; given: number; on: boolean; earned: number | null };
export type Setup = { kinds: Kind[]; signs: Signatory[]; emails: { left: number; limit: number; waiting: number } | null; needs: string };

export type DeleteCount = { word: string; ended: boolean; counts: { label: string; n: number }[]; stay: number; also: { id: string; name: string; words: string }[]; asked: { id: string; reason: string | null; day: string } | null; certificates: number };

export const STAGES = ["new", "contacted", "called", "fee", "paid", "joined", "noReply", "no"] as const;
export type Stage = (typeof STAGES)[number];
export type Enquiry = {
  key: string;
  name: string;
  email: string;
  phone: string | null;
  stage: Stage;
  asked: string;
  message: string | null;
  source: string;
  how: "form" | "website" | "other";
  /** When they asked last. */
  day: string;
  /** When they asked for the first time. Undefined: an older server does not say it. */
  firstDay?: string;
  lastTouch: string | null;
  callBack: string | null;
  paid: { amount: number | null; day: string } | null;
  invited: boolean;
  studentId: string | null;
  batch: string | null;
  /** What he sees: one of six steps, where they came from, why they were lost, and whether nobody has answered yet. */
  step: Step;
  from: CameFrom;
  lost: LostReason | null;
  fresh: boolean;
};
export type EnquiryPage = Enquiry & { /** The source, Visit or trial and the reason can be saved. */ crmReady: boolean; answers: { form: string; items: [string, string][] }[]; history: { at: string; title: string; words: string | null }[] };
export type EnquiryList = { items: Enquiry[]; emailsLeft: number | null };
export type EnquiryChange = { stage?: Stage; callBack?: string | null; note?: string; touch?: "call" | "whatsapp" | "email" };

/** Everything the screens can ask or do. */
export interface StudentsSource {
  /** The names, from one read. With `sides`, the rest is filled in when it arrives. */
  list(): Promise<StudentList>;
  sides?: StudentSides;
  one(id: string): Promise<StudentPage>;
  messages(id: string): Promise<Message[]>;
  days(id: string): Promise<StudentDays>;
  cases(id: string): Promise<StudentCases>;
  learning(id: string): Promise<Learning>;
  access(id: string): Promise<Access>;
  sections(): Promise<Section[]>;
  week(back: number): Promise<Week>;
  batches(): Promise<BatchInfo[]>;
  batch(id: string): Promise<BatchPage>;
  certificates(): Promise<Certificates>;
  giveSetup(): Promise<GiveSetup>;
  setup(): Promise<Setup>;
  letter(id: string): Promise<Letter>;
  deleteCount(kind: "student" | "batch", id: string): Promise<DeleteCount>;
  enquiries(): Promise<EnquiryList>;
  enquiry(key: string): Promise<EnquiryPage>;

  pause(ids: string[], on: boolean): Promise<unknown>;
  end(id: string, reason: string): Promise<unknown>;
  reopen(id: string): Promise<unknown>;
  loginLinks(ids: string[]): Promise<{ sent: number; /** Who did not get one yet. */ left: string[]; url: string | null }>;
  allowPhone(id: string): Promise<unknown>;
  save(id: string, what: Partial<{ name: string; email: string; mobile: string; roll: string; city: string; study: string; work: string; firstDay: string }>, /** From `detailsRev`, when the field was opened. */ rev?: string): Promise<{ note: string | null }>;
  /** A mark of how the details stand now: saved with it, nothing another admin wrote is lost. */
  detailsRev(id: string): Promise<string | undefined>;
  move(ids: string[], to: string | null, from: string | null): Promise<unknown>;
  setPhoto(id: string, dataUrl: string): Promise<unknown>;
  askPhoto(id: string): Promise<unknown>;
  teamNumber(id: string, hidden: boolean): Promise<unknown>;
  askDetails(id: string): Promise<unknown>;
  setNote(id: string, note: string): Promise<unknown>;
  remind(ids: string[], about: "papers" | "tasks" | "quiet", /** So a second try repeats nothing. */ key?: string): Promise<unknown>;
  setOpd(id: string, on: boolean, batchId: string): Promise<unknown>;
  setExtra(id: string, n: number, batchId: string): Promise<unknown>;
  setAway(id: string, a: { id?: string; from: string; to: string; reason: string } | { remove: string }, batchId: string): Promise<unknown>;
  dayOff(id: string, row: string): Promise<unknown>;
  dayBack(id: string, row: string): Promise<unknown>;
  dayFixed(id: string, row: string, on: boolean): Promise<unknown>;
  dayMove(id: string, row: string, date: string): Promise<unknown>;
  freeDays(id: string): Promise<{ date: string; half: "morning" | "evening"; free: number; why: string | null }[]>;
  addOffline(id: string, b: { count: number; date: string; by: string; remark: string }, batchId: string): Promise<unknown>;
  changeCase(id: string, caseId: string, b: { date?: string; name?: string; off?: string | null }): Promise<unknown>;
  setAccess(ids: string[], b: AccessChange): Promise<unknown>;
  giveLecture(id: string, lecture: string, on: boolean): Promise<unknown>;

  editBatch(id: string, b: BatchEdit): Promise<unknown>;
  makeBatch(b: BatchEdit): Promise<{ id: string }>;
  hideBatch(id: string, hidden: boolean): Promise<unknown>;
  endBatch(id: string): Promise<unknown>;
  reopenBatch(id: string): Promise<unknown>;

  checkEmails(emails: string[], batchId: string | null): Promise<EmailCheck[]>;
  add(b: AddBody): Promise<AddResult>;

  answerAsk(id: string, to: Asked["stage"] | "no", reason?: string): Promise<unknown>;
  cancelCertificate(id: string, reason: string): Promise<unknown>;
  sendAgain(id: string): Promise<unknown>;
  pdf(id: string, of: "certificate" | "letter" | "record"): Promise<{ url?: string; base64?: string; name: string }>;
  whoIsShort(ids: string[]): Promise<ShortOf[]>;
  whoEarned(kind: string): Promise<Named[]>;
  give(b: GiveBody): Promise<GiveResult>;
  giveOutsider(b: GiveBody, o: Outsider): Promise<GiveResult>;
  giveBadge(badge: string, ids: string[]): Promise<GiveResult>;
  /** `dayHours`: what one OPD day counts, for every letter from now on. */
  saveLetter(id: string, b: { hours?: Record<string, number>; body?: string; stage?: Letter["stage"]; dayHours?: number }): Promise<Letter>;
  switchKind(id: string, on: boolean): Promise<unknown>;
  makeKind(b: { type: "certificate" | "badge"; name: string; about: string; rule: string }): Promise<unknown>;
  draftsFor(kind: string): Promise<{ made: number }>;
  giveEarned(): Promise<{ given: number }>;
  saveSigns(signs: Signatory[]): Promise<unknown>;

  deleteForGood(kind: "student" | "batch", id: string, typed: string, also: boolean, onLeft: (n: number) => void): Promise<{ warning: string | null }>;
  keepAccount(requestId: string, words: string): Promise<unknown>;

  change(key: string, b: EnquiryChange): Promise<unknown>;
  /** The step, the next day, the source, a note, how a call went. */
  crm(key: string, b: PersonCrmBody): Promise<unknown>;
  addPerson(b: PersonAddBody): Promise<PersonAdded>;
  deletePerson(key: string): Promise<unknown>;
  /** For somebody who gave only a phone number. Gives the key they have now. Fails with "conflict" and details.openKey when another person has it. */
  addEmail(key: string, email: string): Promise<{ key: string }>;
  paid(key: string, b: { amount: number | null; note: string } | null): Promise<unknown>;
  emailMany(keys: string[], subject: string, text: string): Promise<{ sent: number; tomorrow: number }>;
}

/** Parts the server can not do yet. In the live app the screens leave them out. */
export type Needs = "reflections" | "hours" | "firstDay" | "askDetails" | "note" | "namesInAdd" | "refuseWords" | "dayFixed" | "quietMail" | "newKind" | "move" | "copyLink";

/** The ready message of a reminder, as the server takes it. */
export const remindBody = (ids: string[], about: "papers" | "tasks" | "quiet") => ({ to: "students", userIds: ids, title: about === "papers" ? "Your case papers" : about === "tasks" ? "Your lecture task" : "How are you?", body: about === "papers" ? "Your case papers have not arrived yet. Please send them in VIBHA. If something is in the way, write to me." : about === "tasks" ? "A lecture task is still open. Please send it in VIBHA. If something is in the way, write to me." : "I have not seen you in VIBHA for some days. Is everything fine? Write to me if I can help." });
