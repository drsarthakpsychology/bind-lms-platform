import "server-only";
import { z } from "zod";
import type { ClinicOnlineBody, ClinicOnlineInfo } from "@/lib/app-api/contract";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { isOpen } from "./attendance";
import { must, type Db } from "./data";
import { confirm, identify } from "./scan-flow";
import { classFor } from "./session-leave";
import { toSession } from "./timetable";
import { trackingOf } from "./tracking";
import type { AttendanceRow } from "./types";

/**
 * Join and Leave for a session with a link. Opening the link proves nothing,
 * so it is only written down (clinic_session_joins) and is never attendance.
 * The code he shows in the call, typed or scanned, marks IN and OUT, with the
 * same check as in the room (scan-flow.ts): this file writes no attendance.
 */
export const onlineBodySchema = z
  .object({ action: z.enum(["join", "leave"]), attemptId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/), code: z.string().trim().min(1).max(12).optional(), token: z.string().trim().min(10).max(200).optional() })
  .strict();

type Err = { code?: string; message?: string } | null;

export async function onlineInfo(db: Db, userId: string, sessionId: string, now: number): Promise<ClinicOnlineInfo> {
  const row = await classFor(db, userId, sessionId);
  const [join, att] = await Promise.all([
    db.from("clinic_session_joins").select("joined_at").eq("session_id", sessionId).eq("user_id", userId).maybeSingle() as Promise<{ data: { joined_at: string } | null; error: Err }>,
    db.from("clinic_attendance").select("in_at, out_at").eq("session_id", sessionId).eq("user_id", userId).maybeSingle(),
  ]);
  const ready = !(join.error && tableMissing(join.error));
  const mark = must(att, null as Pick<AttendanceRow, "in_at" | "out_at"> | null);
  return {
    v: 1,
    ready,
    sessionId,
    title: row.title,
    link: row.status === "cancelled" ? null : row.online_link,
    joinedAt: join.data?.joined_at ?? null,
    inAt: mark?.in_at ?? null,
    outAt: mark?.out_at ?? null,
    open: isOpen(toSession(row), now, trackingOf(row)),
  };
}

export async function onlineTap(db: Db, userId: string, sessionId: string, b: ClinicOnlineBody, now: number): Promise<ClinicOnlineInfo> {
  const row = await classFor(db, userId, sessionId);
  if (row.status === "cancelled") throw new ApiFail("conflict", "This class was cancelled.");
  const code = b.token ? { token: b.token } : b.code ? { code: b.code } : null;
  if (b.action === "leave" && !code) throw new ApiFail("bad_request", "Type the code you see in the call.", { reason: "code_needed", fields: ["code"] });
  if (b.action === "join") {
    if (!row.online_link && !code) throw new ApiFail("conflict", "This class has no link yet.");
    const r = (await db.from("clinic_session_joins").upsert({ session_id: sessionId, user_id: userId, joined_at: new Date(now).toISOString() }, { onConflict: "session_id,user_id", ignoreDuplicates: true })) as { error: Err };
    // Before the database step the link still opens; only the note about it is missing.
    if (r.error && !tableMissing(r.error)) console.warn("class join not kept:", r.error.code, r.error.message);
  }
  if (code) {
    const seen = await identify(db, userId, code, now);
    if (seen.session.id !== sessionId) throw new ApiFail("conflict", `That code is for ${seen.session.title}.`, { reason: "other_session" });
    await confirm(db, userId, { ticket: seen.ticket, direction: b.action === "join" ? "in" : "out", attemptId: b.attemptId }, now);
  }
  return onlineInfo(db, userId, sessionId, now);
}
