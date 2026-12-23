import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { journalEntrySchema, listJournal, saveJournalEntry, type JournalEntry } from "@/lib/journal/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const gates = { path: "/reflect", flag: "journal" } as const;
const schema = z.object({ entries: z.array(journalEntrySchema.required({ id: true })).min(1).max(20) });

/** GET /api/app/v1/journal: the caller's own entries, newest first (the website's journal page). */
export const GET = appRoute({ auth: "bearer", gates }, async ({ user }): Promise<{ entries: JournalEntry[] }> => {
  const entries = await listJournal(await createClient(), user.profile.id);
  if (!entries) throw new ApiFail("server_error", "Couldn't open your journal. Try again.");
  return { entries };
});

/** POST /api/app/v1/journal: entries written on the phone, perhaps offline. `saved` holds the ids now stored; the phone keeps the others and sends them again. */
export const POST = appRoute({ auth: "bearer", gates }, async ({ user, body, limitWrite }): Promise<{ saved: string[] }> => {
  const { entries } = await body(schema, 700_000);
  await limitWrite(`journal:${user.profile.id}`, 30);
  const db = await createClient();
  const saved: string[] = [];
  for (const e of entries) {
    const id = await saveJournalEntry(db, user.profile.id, e);
    if (id) saved.push(id);
  }
  return { saved };
});
