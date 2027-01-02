/** What the Students screens decide, without anything drawn: who is shown, which sentence wins, what a paste holds. */
import { byNext, crmWord, isDueDay, STEPS, type CameFrom, type Step } from "@/api/contract-crm";
import { addDays, dayWords, timeWords, todayIn } from "../kit/date";
import type { IconName } from "../kit";
import type * as S from "../api/students-types";

export const many = (n: number, one: string, more = `${one}s`): string => `${n} ${n === 1 ? one : more}`;
export const firstOf = (name: string): string => {
  const w = name.trim().split(/\s+/);
  return /^(dr|prof|mr|mrs|ms)\.?$/i.test(w[0] ?? "") && w[1] ? w[1] : (w[0] ?? name);
};
/** "today", "yesterday", "on Tuesday", "12 days ago". */
export function ago(day: string, today = todayIn()): string {
  const n = Math.round((Date.parse(today) - Date.parse(day)) / 86_400_000);
  return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 7 ? `on ${dayWords(day).split(" ")[0]}` : `${n} days ago`;
}
/** "today at 5 pm", "tomorrow at 11 am", "on Tuesday at 11 am", "on Tuesday 12 January at 11 am". */
export function when(day: string, time: string | null, today = todayIn()): string {
  const n = Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
  const d = n === 0 ? "today" : n === 1 ? "tomorrow" : n > 1 && n < 7 ? `on ${dayWords(day).split(" ")[0]}` : `on ${dayWords(day)}`;
  return time ? `${d} at ${timeWords(time)}` : d;
}
export const big = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/* ------------------------------------------------------------- the list */

export type Show = "all" | "help" | "notIn" | "paused" | "noOpd" | "lectures" | "later" | "ended";
export type Order = "name" | "roll" | "seen" | "cases" | "sessions" | "lectures";
export type Filter = { show: Show; why: S.ReasonKey | null; fix: S.Fix | null; order: Order };
export const NO_FILTER: Filter = { show: "all", why: null, fix: null, order: "name" };
export const SHOW: [Show, string][] = [["all", "Everyone"], ["help", "Needs help"], ["notIn", "Not signed in yet"], ["paused", "Paused"], ["noOpd", "Not doing OPD"], ["lectures", "Lectures only"], ["later", "Starts later"], ["ended", "Ended"]];
export const WHY: [S.ReasonKey, string][] = [["quiet", "Quiet"], ["cases", "OPD cases behind"], ["sessions", "Sessions too low"], ["tasks", "Tasks not sent"], ["lectures", "Behind on lectures"]];
export const FIX: [S.Fix, string][] = [["login", "Login stuck"], ["mail", "Emails do not arrive"], ["mobile", "No mobile number"], ["details", "Details not filled"], ["opdDay", "No OPD day"], ["caseCount", "Case count due"], ["leave", "No leave left"]];
export const ORDER: [Order, string][] = [["name", "Name"], ["roll", "Roll number"], ["seen", "Last seen"], ["cases", "Cases, fewest first"], ["sessions", "Sessions, lowest first"], ["lectures", "Lectures, most first"]];
const wordOf = <T extends string>(list: [T, string][], id: T | null) => list.find((x) => x[0] === id)?.[1] ?? "";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "");
export function matches(s: { name: string; roll?: string | null; email?: string; mobile?: string | null }, q: string): boolean {
  const words = norm(q).split(/\s+/).filter(Boolean);
  const all = norm(`${s.name} ${s.roll ?? ""} ${s.email ?? ""} ${s.mobile ?? ""}`);
  const digits = q.replace(/\D/g, "");
  return words.every((w) => all.includes(w)) || (digits.length > 3 && (s.mobile ?? "").replace(/\D/g, "").includes(digits));
}
/** Everyone of the batch picked on top: a running or coming one, or the one that was named. Ended people only on request. */
export function pickStudents(list: S.Student[], o: { batch: string | null; filter: Filter; q: string; live: ReadonlySet<string> }): S.Student[] {
  const { batch, filter: f, q, live } = o;
  const out = list.filter((s) => {
    if (batch ? !s.batches.some((b) => b.id === batch) : f.show !== "ended" && s.batches.length > 0 && !s.batches.some((b) => live.has(b.id))) return false;
    if (q.trim() && !matches(s, q)) return false;
    const gone = s.state === "ended";
    const batchEnded = !!batch && !live.has(batch);
    if (f.show === "ended" ? !gone : gone && !batchEnded && !q.trim()) return false;
    if (f.show === "help" && !s.reasons.length) return false;
    if (f.show === "notIn" && (s.login === "in" || s.state !== "active")) return false;
    if (f.show === "paused" && s.state !== "paused") return false;
    // Not known yet is not the same as no OPD.
    if (f.show === "noOpd" && (s.opd || s.lecturesOnly || s.nextOpd === undefined)) return false;
    if (f.show === "lectures" && !s.lecturesOnly) return false;
    if (f.show === "later" && !s.startsOn) return false;
    if (f.why && !s.reasons.some((r) => r.key === f.why)) return false;
    if (f.fix && !s.fixes.includes(f.fix)) return false;
    return true;
  });
  const by: Record<Order, (a: S.Student, b: S.Student) => number> = {
    name: () => 0,
    roll: (a, b) => (a.roll ?? "~").localeCompare(b.roll ?? "~", undefined, { numeric: true }),
    seen: (a, b) => (b.lastSeen ?? "").localeCompare(a.lastSeen ?? ""),
    cases: (a, b) => (a.cases?.done ?? 99) - (b.cases?.done ?? 99),
    sessions: (a, b) => (a.sessions ? a.sessions.came / a.sessions.held : 9) - (b.sessions ? b.sessions.came / b.sessions.held : 9),
    lectures: (a, b) => b.lectures.done - a.lectures.done,
  };
  // Someone he wrote to already goes to the end of those who need help.
  return out.sort((a, b) => (f.show === "help" ? Number(a.wrote) - Number(b.wrote) : 0) || by[f.order](a, b) || a.name.localeCompare(b.name));
}
export const filterCount = (f: Filter): number => Number(f.show !== "all") + Number(!!f.why) + Number(!!f.fix) + Number(f.order !== "name");
export function filterWords(f: Filter, batch: string | null): string {
  const w = [f.show !== "all" ? wordOf(SHOW, f.show) : "", wordOf(WHY, f.why), wordOf(FIX, f.fix)].filter(Boolean).map((x) => x.toLowerCase());
  const what = w.length ? `Showing ${w.join(", ")}` : `By ${wordOf(ORDER, f.order).toLowerCase()}`;
  return batch && w.length ? `${what}, ${batch}` : what;
}

/** The two facts of a row. With a filter on, the line shows what the filter is about. */
export function facts(s: S.Student, f: Filter = NO_FILTER): string {
  if (s.state === "ended") return s.since ? `Ended ${dayWords(s.since, true)}` : "Ended";
  if (s.state === "paused") return s.since ? `Paused since ${dayWords(s.since, true)}` : "Paused";
  if (f.fix === "mobile") return s.email;
  if (f.fix === "mail") return s.email;
  if (s.login === "expired") return s.loginDay ? `Login link ran out ${ago(s.loginDay)}` : "The login link ran out";
  if (s.startsOn) return `Starts ${dayWords(s.startsOn, true)}${s.login === "invited" ? ", link not opened yet" : ""}`;
  if (s.login === "invited") return s.loginDay ? `Login link sent ${ago(s.loginDay)}, not opened` : "Not signed in yet";
  if (f.order === "roll" && s.roll) return s.roll;
  if (f.order === "seen") return s.now ? "On VIBHA now" : s.lastSeen ? `Here ${ago(todayIn(Date.parse(s.lastSeen)))}` : "Never here yet";
  if (f.order === "sessions" && s.sessions) return `Came to ${s.sessions.came} of ${s.sessions.held} sessions`;
  if (s.lecturesOnly) return `Lectures only, ${s.lectures.done} of ${s.lectures.open} done`;
  const l = `${s.lectures.done} of ${s.lectures.open} lectures`;
  if (f.order === "lectures") return l;
  if (!s.opd) return s.cases === null && s.nextOpd === undefined ? l : `Not doing OPD, ${l}`;
  const cases = s.cases ? `${s.cases.done} of ${s.cases.asked} cases` : l;
  return s.nextOpd === undefined ? cases : `${cases}, ${s.nextOpd ? `OPD ${dayWords(s.nextOpd.date, true).split(" ").slice(1).join(" ")}` : s.cases && s.cases.done >= s.cases.asked ? "all done" : "no OPD day"}`;
}
/** "1 batch is hidden (70 students)." The website says the same words. */
export const hiddenLine = (h: S.HiddenBatches): string => `${many(h.batches.length, "batch is", "batches are")} hidden (${many(h.students, "student")}).`;
/** Somebody he looks for who is only in a hidden batch. */
export const findHidden = (h: S.HiddenBatches | null | undefined, q: string): S.HiddenPerson[] => (q.trim() ? (h?.people ?? []).filter((p) => matches(p, q)) : []);
/** `known` false: who needs help has not answered, so nobody is called on track. */
export function listNews(all: S.Student[], shown: S.Student[], f: Filter, known = true): string {
  if (f.show === "ended") return `${many(shown.length, "student")} ended`;
  const n = all.filter((s) => s.reasons.length && !s.wrote).length;
  if (!known) return many(all.length, "student");
  return n ? `${many(n, "student needs", "students need")} you` : `All ${all.length} are on track`;
}
/** Letters for the edge of a long list, each with its first row. */
export function letters(list: S.Student[]): [string, number][] {
  const out: [string, number][] = [];
  list.forEach((s, i) => {
    const l = norm(s.name).charAt(0).toUpperCase();
    if (out[out.length - 1]?.[0] !== l) out.push([l, i]);
  });
  return out;
}

/* ---------------------------------------------------------- one student */

export type Act = "reopen" | "resume" | "link" | "answer" | "read" | "call" | "remind" | "message" | "day" | "batch" | "hours";
export type Matter = { words: string; act: Act; button: string; icon: IconName; tone: "good" | "careful" | "problem" | "word" };
/** Everything that is true about one student, the most important first. The first is the sentence, the rest are small lines. */
export function matters(p: S.StudentPage, today = todayIn()): Matter[] {
  const out: Matter[] = [];
  const add = (words: string, act: Act, button: string, icon: IconName, tone: Matter["tone"] = "careful") => out.push({ words, act, button, icon, tone });
  if (p.state === "ended") return [{ words: p.since ? `Ended on ${dayWords(p.since).split(" ").slice(1).join(" ")}.` : "This student has ended.", act: "reopen", button: "Reopen", icon: "undo", tone: "word" }];
  if (p.state === "paused") add(p.since ? `Paused since ${dayWords(p.since).split(" ").slice(1).join(" ")}.` : "Sign in is paused.", "resume", "Resume sign in", "play");
  const near = p.nextOpd && p.nextOpd.date <= addDays(today, 3);
  if (p.state === "paused" && near) add(`An OPD day is still planned ${when(p.nextOpd!.date, null, today)}.`, "day", "See the days", "clinic", "problem");
  if (p.login === "expired") add("Cannot get in: the login link ran out.", "link", "Send login link", "key", "problem");
  if (!p.batches.length) add("Not in a batch, so no OPD and no sessions.", "batch", "Put in a batch", "people");
  if (p.waits.leave) add(`Asked for leave: ${p.waits.leave.words}.`, "answer", "Answer", "leave");
  if (p.waits.papers) add(`Sent papers for ${many(p.waits.papers, "case")}.`, "read", "Read the papers", "eye", "word");
  if (p.waits.lateMinutes) add(`Running ${p.waits.lateMinutes} minutes late today.`, "call", "Call", "phone");
  if (p.waits.missing) add(`Papers for ${many(p.waits.missing, "case")} are missing${p.waits.missingSince ? ` since ${dayWords(p.waits.missingSince).split(" ")[0]}` : ""}.`, "remind", "Remind", "bell");
  const quiet = p.reasons.find((r) => r.key === "quiet");
  if (quiet) add(`${quiet.words}${p.nextOpd && p.nextOpd.date <= addDays(today, 7) ? `, and OPD is ${when(p.nextOpd.date, null, today)}` : ""}.`, "message", "Message", "message");
  if (p.opd && p.nextOpd === null && p.login === "in" && p.cases && p.cases.done < p.cases.asked && p.state === "active" && !p.startsOn) add(`No OPD day yet, ${many(p.cases.asked - p.cases.done, "case")} left.`, "day", "Give a day", "calendar");
  if (p.sessions?.canMiss === 0) add("Cannot miss another session.", "message", "Message", "message");
  if (p.waits.asked) add(`${p.waits.asked.words}.`, "hours", "Check the hours", "paper", "word");
  if (p.login === "invited") add(p.loginDay ? `Login link sent ${ago(p.loginDay, today)}, not opened yet.` : "Invited, not signed in yet.", "link", "Send login link", "key", "word");
  if (p.startsOn) add(`Starts on ${dayWords(p.startsOn)}.`, "message", "Message", "message", "word");
  // Who does OPD has the day in its own tile on the same page.
  if (!out.length) add(`On track.${p.nextOpd && !p.opd ? ` OPD ${when(p.nextOpd.date, p.nextOpd.time, today)}.` : ""}`, "message", "Message", "message", "good");
  return out;
}

/* ------------------------------------------------------------- adding */

export type Pasted = { email: string; name: string; mobile: string; problem: "wrong" | "maybe" | "none" | "twice" | null; hint: string | null; row: number };
const MAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/i;
const SLIPS: Record<string, string> = { "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmil.com": "gmail.com", "gamil.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gnail.com": "gmail.com", "yaho.com": "yahoo.com", "yahoo.con": "yahoo.com", "hotmial.com": "hotmail.com", "outlok.com": "outlook.com", "iclod.com": "icloud.com" };
export function checkEmail(raw: string): Pick<Pasted, "email" | "problem" | "hint"> {
  const email = raw.trim().toLowerCase();
  if (!email) return { email, problem: "none", hint: null };
  if (!MAIL.test(email)) return { email, problem: "wrong", hint: null };
  const [who, host = ""] = email.split("@");
  return SLIPS[host] ? { email, problem: "maybe", hint: `${who}@${SLIPS[host]}` } : { email, problem: null, hint: null };
}
const tidyMobile = (t: string) => {
  const d = t.replace(/\D/g, "").replace(/^(0091|91|0)(?=\d{10}$)/, "");
  return d.length === 10 ? d : "";
};
function marked(list: Pasted[]): Pasted[] {
  const seen = new Set<string>();
  return list.map((p) => {
    if (!p.email || p.problem === "wrong") return p;
    if (seen.has(p.email)) return { ...p, problem: "twice" as const };
    seen.add(p.email);
    return p;
  });
}
/** A paste of emails: one in each line, or with commas, or "Riya Shah <riya@example.com>". */
export function readPaste(text: string): Pasted[] {
  const parts = text.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
  return marked(
    parts.flatMap((part, i): Pasted[] => {
      const m = /^(.*?)<([^>]+)>$/.exec(part);
      if (m) return [{ ...checkEmail(m[2]!), name: m[1]!.replace(/"/g, "").trim(), mobile: "", row: i + 1 }];
      const words = part.split(/\s+/);
      const at = words.filter((w) => w.includes("@"));
      if (at.length > 1) return at.map((w) => ({ ...checkEmail(w), name: "", mobile: "", row: i + 1 }));
      if (at.length === 1) return [{ ...checkEmail(at[0]!), name: words.filter((w) => w !== at[0]).join(" "), mobile: "", row: i + 1 }];
      return [{ email: part, name: "", mobile: "", problem: "wrong", hint: null, row: i + 1 }];
    }),
  );
}
/** The rows of a table, as text cells: finds the columns by their names. */
export function readTable(rows: string[][]): { people: Pasted[]; columns: string[]; found: boolean } {
  const head = (rows[0] ?? []).map((c) => c.trim());
  const at = (re: RegExp) => head.findIndex((h) => re.test(h.toLowerCase()));
  const mail = at(/e-?mail/);
  if (mail < 0) return { people: [], columns: head.filter(Boolean), found: false };
  const name = at(/^(full |student )?name/);
  const mobile = at(/mobile|phone|whatsapp|contact/);
  const people = rows.slice(1).flatMap((r, i): Pasted[] => (r.some((c) => c.trim()) ? [{ ...checkEmail(r[mail] ?? ""), name: name >= 0 ? (r[name] ?? "").trim() : "", mobile: mobile >= 0 ? tidyMobile(r[mobile] ?? "") : "", row: i + 2 }] : []));
  return { people: marked(people), columns: head, found: true };
}
/** CSV as Excel and Google write it: quotes, commas inside quotes, `;` in some countries. */
export function csvRows(text: string): string[][] {
  const t = text.replace(/^\uFEFF/, "");
  const first = t.split("\n", 1)[0] ?? "";
  const cut = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : first.includes("\t") && !first.includes(",") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i]!;
    if (quoted) {
      if (ch === '"' && t[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === cut) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) rows.push([...row, cell.replace(/\r$/, "")]);
  return rows;
}
export const MOST = 300;

/* ------------------------------------------------------------- the rest */

export const STAGE_WORD: Record<S.Stage, string> = { new: "New", contacted: "Contacted", called: "Call done", fee: "Fee shared", paid: "Paid", joined: "Joined", noReply: "No reply", no: "Not interested" };
export type EnquiryShow = "contact" | "all" | "quiet" | "notIn" | Step;
export const ENQUIRY_SHOW: [EnquiryShow, string][] = [["contact", "To call"], ...STEPS.map((s): [EnquiryShow, string] => [s.id, s.label]), ["notIn", "Invited but not in"], ["quiet", "Went quiet"], ["all", "Everyone"]];
/** Waits today: the day has come, or they asked and nobody has answered. */
export const isDue = (e: S.Enquiry, today = todayIn()): boolean => e.fresh || isDueDay(e.callBack, today);
export function shownEnquiries(list: S.Enquiry[], show: EnquiryShow, from: CameFrom | null, q: string, today = todayIn()): S.Enquiry[] {
  const over = (e: S.Enquiry) => e.step === "paid" || e.step === "lost";
  const out = list.filter((e) => {
    if (from && e.from !== from) return false;
    // A name is looked for in everybody.
    if (q.trim()) return matches({ name: e.name, email: e.email, mobile: e.phone }, q);
    if (show === "contact") return !over(e) || isDue(e, today);
    if (show === "quiet") return !over(e) && (e.lastTouch ?? e.day) <= addDays(today, -7);
    if (show === "notIn") return e.invited && !e.studentId;
    return show === "all" || e.step === show;
  });
  const day = (e: S.Enquiry) => (e.fresh && !(e.callBack && e.callBack < today) ? today : e.callBack);
  const since = (e: S.Enquiry) => e.lastTouch ?? e.day;
  return out.sort((a, b) => byNext(day(a), day(b), today) || since(b).localeCompare(since(a)));
}
export const enquiryGroup = (e: S.Enquiry, today = todayIn()): string => (isDue(e, today) ? "Today and late" : e.callBack ? "Coming days" : "No day yet");
/** "today", "yesterday", "29 Dec": short enough for one line. */
export const askedOn = (day: string, today = todayIn()): string => (day === today ? "today" : day === addDays(today, -1) ? "yesterday" : dayWords(day, true).replace(/^\w+ /, ""));
/** One short line: where they came from stands on their page and in the filter. */
export const enquiryLine = (e: S.Enquiry): string => crmWord(STEPS, e.step);

/** Words of a message he sends often, with the name filled in. */
export const readyWords = {
  link: (name: string, url: string) => `Hello ${firstOf(name)}, this is your login link for VIBHA: ${url}\nIt works once, for 3 days. If it does not open, write to me.`,
  hello: (name: string) => `Hello ${firstOf(name)}, this is Kavya from the VIBHA School of Psychology. `,
};
