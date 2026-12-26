import { z } from "zod";
import { loadNotifyBatches } from "@/lib/notify/send";
import { textToHtml } from "@/lib/email/rich-html";
import { loadRecipientData } from "@/app/(dashboard)/admin/emails/actions";
import { sendNotificationAction } from "@/app/(dashboard)/admin/emails/notify-actions";
import { audienceOf, targetOf, targetOk, targetShape } from "@/lib/notify/audience";
import { schedule } from "@/lib/notify/scheduled";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { scopeForProfile } from "@/lib/test-mode/server";
import { TEST_MODE_REFUSED } from "@/lib/test-mode/rules";
import { uuid } from "@/lib/app-api/schemas";
import { once } from "@/lib/idempotency";
import type { AdminMessages, AdminSendResult } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/messages: recent sends (how many opened them), and the cohorts and courses that can be messaged. */
export const GET = appRoute({ auth: "admin" }, async (): Promise<AdminMessages> => {
  const [{ batches, ready }, rec] = await Promise.all([loadNotifyBatches(30), loadRecipientData()]);
  return {
    v: 1,
    batches,
    ready,
    items: batches.map((b) => ({ id: b.batchId, to: b.total === 1 ? "1 student" : `${b.total} students`, title: b.title, preview: `${b.opened} of ${b.total} opened`, at: b.sentAt, unread: false })),
    cohorts: rec.cohorts.map((c) => ({ ...c, members: rec.membersByCohort[c.id]?.length ?? 0 })),
    courses: rec.courses.map((c) => ({ ...c, members: rec.enrolledByCourse[c.id]?.length ?? 0 })),
    students: rec.students.length,
  };
});

// The first version's body: { userIds, title, text, alsoEmail? }.
const legacy = z.object({ userIds: z.array(uuid).min(1).max(5000), title: z.string().trim().min(1).max(140), text: z.string().trim().min(1).max(10_000), alsoEmail: z.boolean().optional() });

const current = z
  .object({
    ...targetShape,
    title: z.string().trim().min(1).max(140),
    body: z.string().trim().min(1).max(10_000),
    alsoEmail: z.boolean().optional(),
    /** Goes tomorrow at 9 instead of now. */
    when: z.enum(["now", "tomorrow_9"]).optional(),
    /** Ask for "I have read it". */
    askRead: z.boolean().optional(),
  })
  .refine(targetOk, { path: ["toId"] });

const schema = z.union([current, legacy.transform((b) => ({ to: "students" as const, toId: undefined, date: undefined, batch: undefined, when: undefined, askRead: undefined, userIds: b.userIds, title: b.title, body: b.text, alsoEmail: b.alsoEmail }))]);

/**
 * POST /api/app/v1/admin/messages: a bell notice (and phone push, optional
 * email) to one student, picked students, a cohort, a course, an OPD team, an OPD day, or everyone.
 * With `when: "tomorrow_9"` it waits for the clock. The recipients are worked out in
 * one place (src/lib/notify/audience.ts) and sent with the website's sendNotificationAction (super admin only).
 */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ req, user, body, limitWrite }): Promise<AdminSendResult> => {
  const input = await body(schema, 256_000);
  await limitWrite(`app:message:${user.profile.id}`, 10);
  // Header only: `Idempotency-Key`. A double tap on Send must never notify (or email) everyone twice.
  return once({ req, userId: user.profile.id, scope: "admin-message", input }, async (): Promise<AdminSendResult> => {
    const target = targetOf(input);
    const { ids, label } = await audienceOf(target);
    if (!ids.length) throw new ApiFail("bad_request", "Nobody to send this to.");
    if (input.when === "tomorrow_9") {
      // In test mode only today's sends keep to the test student, so nothing is kept for tomorrow.
      if ((await scopeForProfile(user.profile))?.as === "admin") throw new ApiFail("forbidden", TEST_MODE_REFUSED);
      const kept = await schedule({ target, label, title: input.title, body: input.body, alsoEmail: Boolean(input.alsoEmail), askRead: Boolean(input.askRead), by: user.profile.id }, Date.now());
      return { sent: 0, created: 0, emailed: 0, emailFailed: 0, emailQueued: 0, batchId: null, scheduled: kept };
    }
    const r = await sendNotificationAction({ userIds: ids, title: input.title, html: textToHtml(input.body), alsoEmail: Boolean(input.alsoEmail), askRead: Boolean(input.askRead) });
    if (r.error) throw new ApiFail(/Super Admin/.test(r.error) ? "forbidden" : (r as { needsDbStep?: boolean }).needsDbStep ? "unavailable" : "bad_request", r.error);
    return { sent: r.created, created: r.created, emailed: r.emailed, emailFailed: r.emailFailed, emailQueued: r.emailQueued ?? 0, batchId: r.batchId, scheduled: null };
  });
});
