import "server-only";
import type { AdminTodayData } from "@/lib/app-api/contract-today";
import { ApiFail } from "@/lib/app-api/respond";
import { isSuperAdmin } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { adminCalls } from "@/lib/calls/store";
import { clinicDb } from "@/lib/clinic/db";
import { localDate } from "@/lib/clinic/time";
import { loadPipeline } from "@/lib/crm/people";
import { followUpDue } from "@/lib/crm/views";
import { unansweredDoubtCount } from "@/lib/doubts/data";
import { sendDueHeldSoon } from "@/lib/notify/hold";
import { createAdminClient } from "@/lib/supabase/server";
import { loadToday } from "@/lib/today/load";
import { CALL_SOON_MS } from "@/lib/today/order";
import { alsoRows, type AlsoRow } from "./today-rows";

/**
 * Admin Today on the website: the phone app's own queue (src/lib/today/load.ts),
 * so both show the same things in the same numbers, and beside it the few
 * counts the app keeps on other tabs. Call only after the admin check.
 */
export type AdminToday = { /** Null: the queue could not be read at all. */ data: AdminTodayData | null; also: AlsoRow[] };

const orNull = <T,>(p: Promise<T>): Promise<T | null> => p.catch(() => null);

async function repliesWaiting(): Promise<number | null> {
  const { count: n, error } = await createAdminClient().from("email_inbound").select("id", { count: "exact", head: true }).is("read_at", null).is("archived_at", null);
  return error ? null : (n ?? 0);
}

/** The Enquiries page's own numbers: nobody has dealt with them yet, and follow-ups due within a day. */
async function enquiriesWaiting(now: number): Promise<{ fresh: number; due: number }> {
  const { people } = await loadPipeline(createAdminClient());
  return { fresh: people.filter((p) => p.newEnquiry).length, due: people.filter((p) => followUpDue(p, now)).length };
}

/** Calls later today. The next half hour and the ones to write down are in the queue. */
async function callsLater(me: Profile, now: number): Promise<number> {
  const c = await adminCalls(clinicDb(), isSuperAdmin(me), now);
  return c.upcoming.filter((x) => localDate(Date.parse(x.startsAt)) === c.today && Date.parse(x.startsAt) - now > CALL_SOON_MS).length;
}

async function queue(me: Profile, cohort: string | null, now: number): Promise<AdminTodayData | null> {
  const db = clinicDb();
  // A notice whose server stopped during the ten seconds goes out now.
  sendDueHeldSoon(db, now);
  try {
    return await loadToday(me, cohort, now, { db });
  } catch (e) {
    // An old link to a batch that has ended: everything, not an error.
    if (cohort && e instanceof ApiFail && e.code === "not_found") return queue(me, null, now);
    console.error("admin today:", e instanceof Error ? e.message : e);
    return null;
  }
}

export async function loadAdminToday(me: Profile, now: number, cohort: string | null = null): Promise<AdminToday> {
  const [data, doubts, replies, enquiries, calls] = await Promise.all([queue(me, cohort, now), orNull(unansweredDoubtCount()), orNull(repliesWaiting()), orNull(enquiriesWaiting(now)), orNull(callsLater(me, now))]);
  return { data, also: alsoRows({ doubts, replies, newEnquiries: enquiries && enquiries.fresh, enquiries: enquiries && enquiries.due, calls }, isSuperAdmin(me)) };
}
