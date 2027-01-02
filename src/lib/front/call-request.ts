import { z } from "zod";
import { stripMarkup } from "@/lib/sanitize";

/** "Ask us to call you": what is typed, tidied and checked. Pure. */
export type CallFault = { field: "name" | "phone"; error: string };
/** `suspicious`: the hidden box was filled. Mostly a robot, but a browser or a password manager can do it too, so it is kept and marked. */
export type CallInput = { name: string; phone: string; how: "person" | "online"; suspicious?: true };

/** The hidden box of the form. The name says nothing, so that no browser takes it for part of an address. */
export const TRAP = "leave-empty";

/** "+91 98765 43210" from what people really type; null when it is not a phone number. */
export function tidyPhone(typed: string): string | null {
  // A number copied from a chat or a contact can bring invisible marks and other dashes along.
  const raw = typed.replace(/\p{Cf}/gu, "").replace(/\p{Pd}/gu, "-");
  if (/[^\d\s()+.\-/]/.test(raw)) return null;
  const plus = raw.trim().startsWith("+");
  let d = raw.replace(/\D/g, "");
  if (!plus && d.startsWith("00")) d = d.slice(2);
  else if (!plus && d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (!plus && d.length === 10) d = `91${d}`;
  // "+91 0 98765 43210": the 0 is only for calls inside India.
  if (/^910\d{10}$/.test(d)) d = `91${d.slice(3)}`;
  if (d.startsWith("91")) return /^91[6-9]\d{9}$/.test(d) ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : null;
  // No country code starts with 0.
  if (d.startsWith("0")) return null;
  return d.length >= 8 && d.length <= 15 ? `+${d}` : null;
}

const shape = z.object({ name: z.string().max(80).default(""), phone: z.string().max(40).default(""), how: z.enum(["person", "online"]).catch("person"), [TRAP]: z.string().default("") });

export function readCall(raw: Record<string, unknown>): { fault: CallFault } | { input: CallInput } {
  const p = shape.safeParse(raw);
  if (!p.success) return { fault: { field: "name", error: "Write your name and your phone number." } };
  const name = stripMarkup(p.data.name).replace(/\s+/g, " ").trim();
  if (name.length < 2 || /https?:|www\./i.test(name)) return { fault: { field: "name", error: "Write your name." } };
  const phone = tidyPhone(p.data.phone);
  if (!phone) return { fault: { field: "phone", error: "Check your phone number. In India it has 10 digits. Outside India, start with + and your country code." } };
  return { input: { name, phone, how: p.data.how, ...(p.data[TRAP] ? { suspicious: true as const } : {}) } };
}
