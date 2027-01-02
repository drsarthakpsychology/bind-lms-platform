"use server";

import { headers } from "next/headers";
import { askForLink, cleanAddress } from "@/lib/auth/forgot";

/** `said`: what the page shows now. The same for an address we know and one we do not. */
export type ForgotState = { said: "sent" | "no-mail" | "too-many" | "not-full" | "not-sent" | null; email?: string };

export async function askForgot(_: ForgotState, form: FormData): Promise<ForgotState> {
  const typed = String(form.get("email") ?? "").slice(0, 200);
  const email = cleanAddress(typed);
  if (!email) return { said: "not-full", email: typed };
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  const r = await askForLink(email, ip);
  if (r === "limited") return { said: "too-many", email: typed };
  return { said: r.mailed === false ? "no-mail" : "sent", email: typed };
}
