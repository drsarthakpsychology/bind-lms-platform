import type { FormField } from "@/lib/forms/fields";
import { awayDates, awayItems, leaveOpenDays, leavePickedIds, type AwayDraft, type LeaveSessionLite } from "./away-cal";

/**
 * One start for every kind of time away (owner, 23 Dec 2026): "What do you
 * need?", then only the questions that kind has. Pure, and the same file on the
 * website (src/components/clinic) and in the app (apps/mobile/src/clinic).
 * What is sent has not changed: session ids and a reason.
 */

export type AskKind = "leave" | "opd" | "online" | "early";
export type AskSession = LeaveSessionLite & { kind: string };

export const ASK_NAMES: Record<AskKind, string> = { leave: "Leave", opd: "OPD leave", online: "Online", early: "Leave early" };
export const ASK_NOTES: Record<AskKind, string> = {
  leave: "I will miss a class",
  opd: "I will miss an OPD day",
  online: "I will watch the class online",
  early: "I will come, and go before the end",
};
const KINDS: AskKind[] = ["leave", "opd", "online", "early"];

export const isOpd = (s: { kind: string }) => s.kind === "opd_morning" || s.kind === "opd_evening";

/** What can be asked for now. */
export function askKinds(o: { sessions: readonly AskSession[]; online: number; early: number }): AskKind[] {
  const has: Record<AskKind, boolean> = { leave: o.sessions.some((s) => !isOpd(s)), opd: o.sessions.some(isOpd), online: o.online > 0, early: o.early > 0 };
  return KINDS.filter((k) => has[k]);
}

/** The questions. Answers with ids get their words from `names` in the form. */
export function askFields(kinds: readonly AskKind[], ids: { online: readonly string[]; early: readonly string[] }): FormField[] {
  const only = (...is: AskKind[]) => ({ key: "what", is });
  return [
    { key: "what", type: "single_choice", label: "What do you need?", required: true, options: [...kinds] },
    { key: "days", type: "long_text", label: "Which day can't you come?", required: true, showIf: only("leave", "opd") },
    { key: "reason", type: "long_text", label: "Why can't you come?", required: true, showIf: only("leave", "opd") },
    { key: "classes", type: "multiple_choice", label: "Which class?", required: true, options: [...ids.online], showIf: only("online") },
    { key: "online_reason", type: "long_text", label: "Why can't you come?", required: false, showIf: only("online") },
    { key: "session", type: "single_choice", label: "Which session?", required: true, options: [...ids.early], showIf: only("early") },
    { key: "leave_at", type: "time", label: "When will you leave?", required: true, showIf: only("early") },
    { key: "early_reason", type: "long_text", label: "Why must you leave early?", required: true, showIf: only("early") },
  ];
}

/** The days marked so far. `both`: classes and OPD days are shown together. */
export type AskDays = AwayDraft & { both?: boolean };

export function readDays(value: unknown): AskDays {
  const none: AskDays = { days: [], spans: [] };
  if (typeof value !== "string" || !value) return none;
  try {
    const d = JSON.parse(value) as Partial<AskDays> | null;
    return d && Array.isArray(d.days) && Array.isArray(d.spans) ? { days: d.days, spans: d.spans, ...(d.both ? { both: true } : {}) } : none;
  } catch {
    return none;
  }
}

/** Nothing marked reads as not answered. */
export const writeDays = (d: AskDays): string => (d.days.length || d.spans.length || d.both ? JSON.stringify(d) : "");

/**
 * The sessions the calendar shows. Every day with a class or OPD can be tapped, whichever leave was picked
 * (a class day was grey under "OPD leave", 25 Dec 2026). On a day with both, only the kind asked for is
 * taken, unless both were asked for.
 */
export function shownSessions<S extends AskSession>(sessions: readonly S[], what: unknown, days: AskDays): S[] {
  if (days.both) return [...sessions];
  const asked = (s: S) => isOpd(s) === (what === "opd");
  const has = new Set(sessions.filter(asked).map((s) => s.date));
  return sessions.filter((s) => asked(s) || !has.has(s.date));
}

/** The session ids on the marked days, earliest first: what is sent. */
export function pickedIds(sessions: readonly AskSession[], what: unknown, value: unknown): string[] {
  const d = readDays(value);
  return leavePickedIds(d, shownSessions(sessions, what, d));
}

/** "13 Jan, 20 to 22 Jan" */
export function daysWords(sessions: readonly AskSession[], what: unknown, value: unknown): string {
  const d = readDays(value);
  const open = leaveOpenDays(shownSessions(sessions, what, d));
  return awayItems({ days: d.days.filter((x) => open.includes(x)), spans: d.spans.filter((s) => awayDates({ days: [], spans: [s] }, open).length > 0) })
    .map((i) => i.words)
    .join(", ");
}

/** Why, by tap. Words are asked for only with Other; the rest may add some. */
export const REASONS = ["Not well", "Exam or college", "Family", "Travel", "Work", "Other"];

/** The reason in the form: the tapped one, a new line, the words. Text without a tapped one reads as Other. */
export function readReason(value: unknown): { pick: string; more: string } {
  const v = typeof value === "string" ? value : "";
  const cut = v.indexOf("\n");
  const pick = cut < 0 ? v : v.slice(0, cut);
  if (REASONS.includes(pick)) return { pick, more: cut < 0 ? "" : v.slice(cut + 1) };
  return { pick: v ? "Other" : "", more: v };
}
export const writeReason = (pick: string, more: string): string => (pick ? `${pick}\n${more}` : "");

/** The reason as it is sent and as the admin reads it: "Exam or college. University exam". */
export function sentReason(value: unknown): string {
  const { pick, more } = readReason(value);
  const words = more.trim();
  if (pick === "Other") return words;
  return words ? `${pick}. ${words}` : pick;
}

/** What is wrong with a reason, or null. */
export function reasonGap(value: unknown, max: number): string | null {
  if (readReason(value).pick === "Other" && sentReason(value).length < 3) return "Write a short reason.";
  return sentReason(value).length > max ? "That is too long." : null;
}

/** The most sessions one request can hold (the server's limit). */
export const ASK_MAX = 60;

/** What is wrong with the marked days, or null. */
export function daysGap(sessions: readonly AskSession[], what: unknown, value: unknown): string | null {
  const n = pickedIds(sessions, what, value).length;
  return !n ? "Pick at least one day." : n > ASK_MAX ? "That is too many days for one request. Send them in two." : null;
}

/** "I can't come" pressed on a day: that day is already picked. Null when nothing can be asked for on it. */
export function askForDay(sessions: readonly AskSession[], day: string | null | undefined): { what: AskKind; days: string } | null {
  const on = day ? sessions.filter((s) => s.date === day) : [];
  if (!day || !on.length) return null;
  const opd = on.filter(isOpd).length;
  return { what: opd === on.length ? "opd" : "leave", days: writeDays({ days: [day], spans: [], ...(opd && opd < on.length ? { both: true } : {}) }) };
}
