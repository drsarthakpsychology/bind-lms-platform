import { z } from "zod";

/** "Ask us to call you": what is typed, tidied and checked. Pure. */
export type CallFault = { field: "name" | "phone"; error: string };
export type CallInput = { name: string; phone: string; how: "person" | "online" };

/** "+91 98765 43210" from what people really type; null when it is not a phone number. */
export function tidyPhone(raw: string): string | null {
  if (/[^\d\s()+.\-/]/.test(raw)) return null;
  const plus = raw.trim().startsWith("+");
  let d = raw.replace(/\D/g, "");
  if (!plus && d.startsWith("00")) d = d.slice(2);
  else if (!plus && d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (!plus && d.length === 10) d = `91${d}`;
  if (d.startsWith("91") && d.length === 12) return /^91[6-9]/.test(d) ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : null;
  if (d.startsWith("91") && d.length < 12) return null;
  return d.length >= 8 && d.length <= 15 ? `+${d}` : null;
}

const shape = z.object({ name: z.string().max(80).default(""), phone: z.string().max(40).default(""), how: z.enum(["person", "online"]).catch("person"), website: z.string().max(300).default("") });

export function readCall(raw: Record<string, unknown>): { robot: true } | { fault: CallFault } | { input: CallInput } {
  const p = shape.safeParse(raw);
  if (!p.success) return { fault: { field: "name", error: "Write your name and your phone number." } };
  if (p.data.website) return { robot: true };
  const name = p.data.name.replace(/\s+/g, " ").trim();
  if (name.length < 2 || /https?:|www\./i.test(name)) return { fault: { field: "name", error: "Write your name." } };
  const phone = tidyPhone(p.data.phone);
  if (!phone) return { fault: { field: "phone", error: "Check your phone number. In India it has 10 digits. Outside India, start with + and your country code." } };
  return { input: { name, phone, how: p.data.how } };
}
