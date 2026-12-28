/**
 * Words and small sums the admin screens share: the website's account and
 * attention labels, "3 h ago", dates in Indian style. Pure, so it is tested.
 */
import type { AdminStudentRow, AttentionFlag } from "./contract";

export type Tone = "ok" | "info" | "warn" | "alert" | "quiet";

/** The website's ACCOUNT_LABEL (src/lib/people/account-status.ts). */
export const ACCOUNT_LABEL: Record<string, string> = {
  removed: "Removed from VIBHA",
  locked: "Paused",
  expired: "Access ended",
  active: "Active",
  "set-up": "Password set, not signed in",
  invited: "Invited",
  "link-expired": "Link expired",
  "email-failed": "Login email failed",
  "not-invited": "Not invited yet",
};
export const ACCOUNT_TONE: Record<string, Tone> = {
  removed: "alert",
  locked: "alert",
  expired: "quiet",
  active: "ok",
  "set-up": "warn",
  invited: "info",
  "link-expired": "warn",
  "email-failed": "alert",
  "not-invited": "quiet",
};
/** The website's ACCOUNT_NEXT: what to do next, in plain words. */
export const ACCOUNT_NEXT: Record<string, string | null> = {
  removed: "Reopen them from End a student or batch if they should come back.",
  locked: "Press Resume when they should get back in.",
  expired: "Extend access if they should continue.",
  active: null,
  "set-up": "They set a password but never came in. Send a nudge.",
  invited: "Waiting for them to set a password.",
  "link-expired": "Send a new login link.",
  "email-failed": "The login email didn't go out. Send it again.",
  "not-invited": "Send their login link.",
};
export const accountLabel = (a: string) => ACCOUNT_LABEL[a] ?? a;
export const accountTone = (a: string): Tone => ACCOUNT_TONE[a] ?? "quiet";

/** The website's FLAG_LABEL (src/lib/people/attention.ts). */
export const FLAG_LABEL: Record<AttentionFlag, string> = {
  login: "Login needs a hand",
  "no-mobile": "No mobile",
  quiet: "Not opened for 7 days",
  "never-seen": "Never opened",
  behind: "Behind on lectures",
  "email-failing": "Emails failing",
  "no-details": "Details form not filled",
};
/** One line under each Needs a look group on Home. */
export const FLAG_DETAIL: Record<AttentionFlag, string> = {
  login: "Their login is stuck. Send a new link.",
  "no-mobile": "No WhatsApp number on file.",
  quiet: "Not on VIBHA for a week or more.",
  "never-seen": "Invited but never came in.",
  behind: "Fewer lectures finished than their batch.",
  "email-failing": "Emails to them bounce.",
  "no-details": "They have not filled the details form.",
};
export const FLAG_ORDER: AttentionFlag[] = ["login", "email-failing", "never-seen", "behind", "quiet", "no-details", "no-mobile"];

export type Presence = AdminStudentRow["presence"];
export const PRESENCE_LABEL: Record<Presence, string> = { now: "On now", today: "Today", week: "This week", quiet: "Not opened for 7 days", never: "Never" };
export const PRESENCE_TONE: Record<Presence, Tone> = { now: "ok", today: "info", week: "info", quiet: "warn", never: "quiet" };

/** "Just now", "12 min ago", "3 h ago", "4 d ago", then "2 Oct". */
export function ago(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return "Never";
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "Never";
  const m = Math.round((now - t) / 60000);
  if (m < 2) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 31 ? `${d} d ago` : day(iso);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "15 Nov 2026" (or "15 Nov" with short). India time. */
export function day(iso: string | null | undefined, short = false): string {
  if (!iso) return "";
  const t = Date.parse(iso.length === 10 ? `${iso}T00:00:00+05:30` : iso);
  if (Number.isNaN(t)) return "";
  const d = new Date(t + 5.5 * 3600_000);
  const s = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return short ? s : `${s} ${d.getUTCFullYear()}`;
}

/**
 * The day an account's access ends, as the admin picked it: "31 Dec 2026".
 * The server stores the end of that day in UTC (23:59:59Z), so it is read
 * back in UTC; read in India time it would show the next day. The same rule
 * as the website's accessEndDay (admin/students/student-table.tsx).
 */
export function accessEndDay(iso: string | null | undefined): string {
  if (!iso) return "";
  const t = Date.parse(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(t)) return "";
  const d = new Date(t);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "16 Nov" this year, "16 Nov 2027" another year (India time). */
export function shortDay(iso: string | null | undefined, now = Date.now()): string {
  const full = day(iso);
  if (!full) return "";
  const year = String(new Date(now + 5.5 * 3600_000).getUTCFullYear());
  return full.endsWith(` ${year}`) ? full.slice(0, -year.length - 1) : full;
}

/** Any yyyy-mm-dd (or full ISO time) inside server text becomes "16 Nov", so no list shows a raw date. */
export function datesIn(text: string, now = Date.now()): string {
  return text.replace(/\b\d{4}-\d{2}-\d{2}(?:T[\d:.]+(?:Z|[+-]\d{2}:?\d{2})?)?\b/g, (m) => shortDay(m, now) || m);
}

export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** yyyy-mm-dd from a year, a month (0 to 11) and a day. */
export const isoDay = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** One month as weeks from Sunday: day numbers, with null for the blanks before the 1st and after the last day. */
export function monthGrid(y: number, m: number): (number | null)[] {
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array<null>(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return cells;
}

/** "Sun, 15 Nov", India time (admin Home's date line). */
export function todayLine(now = Date.now()): string {
  try {
    return new Date(now).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  } catch {
    return "";
  }
}

/** Today in India as yyyy-mm-dd. */
export function todayIst(now = Date.now()): string {
  return new Date(now + 5.5 * 3600_000).toISOString().slice(0, 10);
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const pct = (done: number, total: number) => (total > 0 ? Math.round((done / total) * 100) : 0);

/** Minutes as "45 min" or "3 h 20 min". */
export function minutes(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

/**
 * The WhatsApp form of a number, the website's rule (`src/lib/phone.ts`): typed or stored
 * with "+" or "00", the digits after it are the country code and number (8 to 15 digits);
 * otherwise 10 digits is Indian (91 added) and 11 to 15 digits already has a country code.
 */
export function waNumber(mobile: string | null | undefined): string | null {
  const s = String(mobile ?? "").trim();
  const all = s.replace(/\D/g, "");
  const intl = s.startsWith("+") ? all : /^[\s(]*0\s*0/.test(s) && all.startsWith("00") ? all.slice(2) : null;
  if (intl !== null) return /^[1-9]\d{7,14}$/.test(intl) ? intl : null;
  const d = all.replace(/^0+/, "");
  if (d.length === 10) return `91${d}`;
  if (d.length >= 11 && d.length <= 15) return d;
  return null;
}

/** A WhatsApp link for a mobile number, Indian or with a country code. */
export function whatsapp(mobile: string): string {
  const n = waNumber(mobile);
  return n ? `https://wa.me/${n}` : `https://wa.me/${mobile.replace(/\D/g, "")}`;
}

/** How to show a number: "+91 9876543210" for an Indian one, "+971586953353" with its own country code. */
export function mobileDisplay(mobile: string | null | undefined): string | null {
  const n = waNumber(mobile);
  if (!n) return null;
  return n.length === 12 && n.startsWith("91") ? `+91 ${n.slice(2)}` : `+${n}`;
}

/** A tap-to-call link for the same number. */
export function callLink(mobile: string): string {
  const n = waNumber(mobile);
  return `tel:+${n ?? mobile.replace(/\D/g, "")}`;
}

/** Group the Needs a look students by flag, in a fixed order, biggest worries first. */
export function attentionGroups(rows: AdminStudentRow[]): { flag: AttentionFlag; label: string; detail: string; students: AdminStudentRow[] }[] {
  return FLAG_ORDER.map((flag) => ({ flag, label: FLAG_LABEL[flag], detail: FLAG_DETAIL[flag], students: rows.filter((r) => r.flags.includes(flag)) })).filter((g) => g.students.length > 0);
}

export type StudentFilters = { search: string; cohort: string; account: string; presence: "" | Presence; attention: boolean; sort: "name" | "roll" | "active" | "lectures" };
export const NO_FILTERS: StudentFilters = { search: "", cohort: "", account: "", presence: "", attention: false, sort: "name" };

/** The Students list filters, the same rules as the website's table. */
export function filterStudents(rows: AdminStudentRow[], f: StudentFilters): AdminStudentRow[] {
  const needle = f.search.trim().toLowerCase().replace(/\s+/g, " ");
  const list = rows.filter((r) => {
    if (f.cohort === "none" ? r.cohorts.length > 0 : f.cohort && !r.cohorts.some((c) => c.id === f.cohort)) return false;
    if (f.account && r.account !== f.account) return false;
    if (f.presence && r.presence !== f.presence) return false;
    if (f.attention && !r.flags.length) return false;
    if (!needle) return true;
    return `${r.name} ${r.email} ${r.rollNumber ?? ""} ${r.mobileNumber ?? ""}`.toLowerCase().includes(needle);
  });
  const by: Record<StudentFilters["sort"], (a: AdminStudentRow, b: AdminStudentRow) => number> = {
    name: (a, b) => a.name.localeCompare(b.name),
    roll: (a, b) => (a.rollNumber ?? "~").localeCompare(b.rollNumber ?? "~"),
    active: (a, b) => (b.lastSeen ?? "").localeCompare(a.lastSeen ?? ""),
    lectures: (a, b) => b.lecturesDone - a.lecturesDone,
  };
  return [...list].sort(by[f.sort]);
}

/** The list as CSV, for the share sheet (the website's Download list). */
export function studentsCsv(rows: AdminStudentRow[]): string {
  const head = ["Name", "Roll number", "Email", "Mobile", "Batches", "Account", "Last active", "Minutes (7 days)", "Lectures finished", "Lectures available", "Access", "Needs attention"];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  return [head, ...rows.map((r) => [r.name, r.rollNumber ?? "", r.email, r.mobileNumber ?? "", r.cohorts.map((c) => c.name).join("; "), accountLabel(r.account), r.lastSeen ?? "", r.minutes7, r.lecturesDone, r.lecturesAvailable, r.scope === "full" ? "Full" : "Lectures only", r.flags.map((x) => FLAG_LABEL[x]).join("; ")])]
    .map((line) => line.map(esc).join(","))
    .join("\n");
}

/** The one next step for a student, as on the website's profile. */
export function nextStep(r: AdminStudentRow): { label: string; why: string; action: "unlock" | "login-link" | "message" | "phone" | null } {
  // Removed people come back only through Reopen (it also turns their sign-in back on).
  if (r.account === "removed") return { label: "Ended", why: ACCOUNT_NEXT.removed!, action: null };
  if (r.blocked || r.account === "locked") return { label: "Resume", why: ACCOUNT_NEXT.locked!, action: "unlock" };
  if (r.account === "link-expired" || r.account === "email-failed" || r.account === "not-invited" || r.flags.includes("login")) return { label: "Send a login link", why: ACCOUNT_NEXT[r.account] ?? "Their login is stuck.", action: "login-link" };
  if (r.account === "set-up" || r.flags.includes("never-seen")) return { label: "Send a nudge", why: "They have not come in yet.", action: "message" };
  if (r.flags.includes("behind") || r.flags.includes("quiet")) return { label: "Check in", why: r.flags.includes("behind") ? "They are behind on lectures." : "Quiet for a week or more.", action: "message" };
  return { label: "Nothing to do", why: "On track.", action: null };
}

/** Which quick view of the pipeline a person falls in (a person can be in more than one). */
export function inPeopleView(p: import("./extra").PersonRow, view: import("./extra").PeopleView, now = Date.now()): boolean {
  const closed = p.stage === "not_interested";
  switch (view) {
    case "all":
      return true;
    case "not_paid":
      return !p.paid && (p.stage === "fee_shared" || p.stage === "joined");
    case "invited":
      return !!p.invitedAt && !p.isStudent;
    case "not_converted":
      return !!p.enquiredAt && !p.invitedAt && !p.isStudent && p.stage !== "joined" && !closed;
    case "quiet": {
      const last = Date.parse(p.lastTouch ?? p.enquiredAt ?? "");
      return !closed && p.stage !== "joined" && (p.stage === "no_reply" || (Number.isFinite(last) && now - last > 14 * 86400_000));
    }
    case "joined":
      return p.stage === "joined" || p.isStudent;
    default:
      return true;
  }
}

/** The phone's calendar day of a moment, as a whole number (days since 1970 on the local calendar). */
function localDay(t: number): number {
  const d = new Date(t);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400_000);
}

/**
 * "Follow up today", "Follow up in 3 d", "Follow up was due 2 d ago", by
 * calendar day on the phone (the server keeps 9am on the day). Rounding the
 * hours between called tomorrow morning "today" after 9pm.
 */
export function followUpLine(iso: string | null, now = Date.now()): string | null {
  const t = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return null;
  const d = localDay(t) - localDay(now);
  if (d === 0) return "Follow up today";
  if (d > 0) return `Follow up in ${d} d`;
  return `Follow up was due ${-d} d ago`;
}

/** The day `days` from today on the phone's calendar, as the server wants it (YYYY-MM-DD). */
export function followUpDate(days: number, now = Date.now()): string {
  const d = new Date(now);
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}

/** What stands under "The OPD team sees their number". */
export const teamNumberLine = (n: { hidden: boolean; told: boolean; asked?: string | null }, has: boolean): string => (n.asked ? "Hidden: they wrote you why. Decide in Messages" : n.hidden ? "Their team reads: Ask Kavya" : !has ? "No number yet. They are asked at the next opening" : n.told ? "Their team can call them" : "Not yet: they have not seen the page about it");
