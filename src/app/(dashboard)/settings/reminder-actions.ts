"use server";

import { z } from "zod";
import { requireSession } from "@/lib/auth/guards";
import type { ReminderPrefs } from "@/lib/app-api/contract";
import { savePrefs } from "@/lib/app-api/prefs";
import { rateLimitWrite } from "@/lib/rate-limit";
import { saveReminderPrefs } from "@/lib/reminders/prefs";

const schema = z.object({ opdDay: z.boolean(), sessionSoon: z.boolean(), scanOut: z.boolean(), caseLog: z.boolean(), leaveLow: z.boolean() }).partial().strict();

/** Turn one or more clinic reminders on or off, for the signed-in person only. */
export async function saveReminders(patch: Partial<ReminderPrefs>): Promise<{ ok: true; prefs: ReminderPrefs; synced: boolean } | { ok: false; error: string }> {
  const p = await requireSession();
  if (!p) return { ok: false, error: "Sign in again." };
  const parsed = schema.safeParse(patch);
  if (!parsed.success) return { ok: false, error: "That setting was not saved. Reload the page and change it again." };
  if (!(await rateLimitWrite(`web:reminder-prefs:${p.id}`, 30))) return { ok: false, error: "Too many changes. Wait a minute." };
  const r = await saveReminderPrefs(p.id, parsed.data);
  return { ok: true, ...r };
}

const study = z.object({ on: z.boolean(), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/) }).strict();

/** The daily study reminder: on or off, and at what time. The server sends it. */
export async function saveStudyReminder(input: { on: boolean; time: string }): Promise<boolean> {
  const p = await requireSession();
  const parsed = study.safeParse(input);
  if (!p || !parsed.success || !(await rateLimitWrite(`web:reminder-prefs:${p.id}`, 30))) return false;
  return (await savePrefs(p.id, { studyReminder: parsed.data.on, studyReminderTime: parsed.data.time, studyReminderBy: "server" })).synced;
}
