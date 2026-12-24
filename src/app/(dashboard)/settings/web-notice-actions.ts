"use server";

import { z } from "zod";
import { requireSession } from "@/lib/auth/guards";
import { rateLimitWrite } from "@/lib/rate-limit";
import { dropBrowser, saveBrowser } from "@/lib/web-push/server";

const part = (max: number) => z.string().regex(/^[A-Za-z0-9_-]+$/).max(max);
const browser = z.object({ endpoint: z.string().url().max(1000), p256dh: part(100), auth: part(40) }).strict();

/** Keep this browser for notices, for the signed-in student and this sign-in only. */
export async function saveWebNotices(input: { endpoint: string; p256dh: string; auth: string }): Promise<boolean> {
  const p = await requireSession();
  const b = browser.safeParse(input);
  if (!p?.active_session_token || p.role !== "student" || !b.success || !(await rateLimitWrite(`web:notices:${p.id}`, 30))) return false;
  return saveBrowser(p.id, p.active_session_token, b.data);
}

export async function stopWebNotices(endpoint: string): Promise<boolean> {
  const p = await requireSession();
  if (!p || typeof endpoint !== "string" || endpoint.length > 1000) return false;
  return dropBrowser(p.id, endpoint);
}
