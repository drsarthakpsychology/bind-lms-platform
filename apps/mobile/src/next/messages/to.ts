/** Who a message is for, in words, and the checks before it goes. Pure. */
import type { Design, To } from "@/next/api/messages";
import { names } from "./talks";

const people = (n: number) => `${n} ${n === 1 ? "student" : "students"}`;
/** How many get it. */
export const reach = (to: To | null): number => (!to ? 0 : "count" in to ? to.count : to.ids.length);

/** "Riya Shah", "5 students", "Team A", "Cohort 2, evening", "everybody". `day` gives the words of a date. */
export function toWords(to: To, nameOf: (id: string) => string | undefined, day: (d: string) => string): string {
  switch (to.kind) {
    case "people":
      return to.ids.length === 1 ? (nameOf(to.ids[0]!) ?? "1 student") : people(to.ids.length);
    case "team":
      return to.name;
    case "day":
      return `OPD ${day(to.date)}`;
    case "batch":
    case "course":
      return to.name;
    case "everyone":
      return "everybody";
    case "owes":
      return to.ids.length === 1 ? (nameOf(to.ids[0]!) ?? "1 student") : people(to.ids.length);
    case "form":
      return to.count === 1 ? "1 person" : `${to.count} people`;
  }
}
/** The button always says the number. */
export const sendWord = (to: To | null, tomorrow: boolean): string => {
  const n = reach(to);
  const who = to?.kind === "form" ? `${n} ${n === 1 ? "person" : "people"}` : people(n);
  return n ? `${tomorrow ? "Send tomorrow to" : "Send to"} ${who}` : "Send";
};
/** Asks once more: a batch, a course or everyone. Never for some people, a team or one OPD day. */
export const asksFirst = (to: To): boolean => to.kind === "batch" || to.kind === "course" || to.kind === "everyone";

export type Words = { title: string; text: string };
/** A message needs no title of its own. The subject of an email to people who answered a form does. */
export const titleOr = (title: string): string => title.trim() || "Message from VIBHA";
/** Why it can not go yet, or null. */
export function problem(to: To | null, w: Words, design: Design | null): string | null {
  if (!to || !reach(to)) return "Pick who gets it";
  if (design) return designProblems(design)[0] ?? null;
  if (to.kind === "form" && !w.title.trim()) return "Write a subject first";
  if (!w.text.trim()) return "Write the message first";
  return null;
}
/** Emails that fit today, and those that wait for the morning. */
export function mailWords(n: number, left: number): string {
  if (n <= left) return `${left} emails left today`;
  if (!left) return `Today’s emails are used. All ${n} go tomorrow morning`;
  return `${left} go today, ${n - left} tomorrow morning`;
}

const FIELDS = new Set(["first_name", "name"]);
export const fill = (t: string, name: string): string => t.replaceAll("{first_name}", name.split(" ")[0] ?? name).replaceAll("{name}", name);
/** What is wrong with a designed email, in words. */
export function designProblems(d: Design): string[] {
  const out: string[] = [];
  if (!d.subject.trim()) out.push("Write the subject first");
  if (!d.parts.some((p) => (p.kind === "heading" || p.kind === "text") && p.text.trim())) out.push("Write a heading or a text first");
  for (const p of d.parts) {
    if (p.kind === "button" && !p.text.trim()) out.push("One button has no words");
    if (p.kind === "button" && !/^https?:\/\/\S+\.\S+/.test(p.link.trim())) out.push("One button has no link");
    if (p.kind === "picture" && !p.uri) out.push("One picture is missing");
  }
  const words = [d.subject, ...d.parts.flatMap((p) => ("text" in p ? [p.text] : p.kind === "facts" ? p.rows.flatMap((r) => [r.name, r.value]) : []))].join(" ");
  const odd = [...words.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]!).find((f) => !FIELDS.has(f));
  if (odd !== undefined) out.push(`{${odd}} would stay as it is. Use the name button`);
  return out;
}
export const whoLine = (list: string[]): string => names(list, 3);
