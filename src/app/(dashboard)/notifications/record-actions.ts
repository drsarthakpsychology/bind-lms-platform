"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { decideCall } from "@/lib/calls/store";
import { clinicDb } from "@/lib/clinic/db";
import { decideRequest } from "@/lib/clinic/requests";
import { decideToday, todayDecideSchema } from "@/lib/today/decide";
import { readRecords } from "@/lib/today/record";

/** The server's plain reason when it did not go through, else null. */
type Said = Promise<string | null>;
const NO_SIGN_IN = "Only the main admin can do this.";

async function plain(work: () => Promise<unknown>): Said {
  try {
    await work();
  } catch (e) {
    if (e instanceof ApiFail) return e.message;
    console.error("record action:", e instanceof Error ? e.message : e);
    return "That did not go through. Try again.";
  }
  revalidatePath("/", "layout");
  return null;
}

/** Yes or no to a request from its notice: the same decision as on the Requests page. */
export async function answerRecord(key: unknown, yes: unknown, note?: unknown): Said {
  const me = await requireSuperAdmin();
  if (!me) return NO_SIGN_IN;
  const got = z.object({ source: z.enum(["leave", "range", "online"]), id: z.string().uuid(), note: z.string().trim().max(200).optional() }).safeParse({ source: String(key).split(":")[0], id: String(key).split(":")[1], ...(typeof note === "string" && note.trim() ? { note } : {}) });
  if (!got.success) return "Write a shorter reason.";
  return plain(() => decideRequest(clinicDb(), { ...got.data, decision: yes === true ? "approve" : "decline" }, me.id, Date.now()));
}

/** Takes the decision back: it waits again. Only what the record itself offers now. */
export async function changeRecord(key: unknown): Said {
  const me = await requireSuperAdmin();
  if (!me) return NO_SIGN_IN;
  return plain(async () => {
    const db = clinicDb();
    const [r] = await readRecords(db, me, [String(key)], Date.now());
    if (!r?.change) throw new ApiFail("conflict", "This cannot be changed any more.");
    if (r.change.path.endsWith("/calls/decide")) return decideCall(db, me.id, { id: String(r.change.body.id), action: "undo" }, Date.now());
    return decideToday(db, me, todayDecideSchema.parse(r.change.body), Date.now());
  });
}
