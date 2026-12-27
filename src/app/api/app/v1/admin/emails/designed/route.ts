import { z } from "zod";
import { sendCampaignEmail, sendTestCampaignEmail } from "@/app/(dashboard)/admin/emails/actions";
import type { DesignedCheck, DesignedSent, DesignedTest, EmailPart } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { dailyEmailLimit } from "@/lib/certificates/email-plan";
import { emailsSentToday } from "@/lib/certificates/server";
import { allRowsIn } from "@/lib/db/all-rows";
import { DESIGNED_LIMITS, prepareDesigned } from "@/lib/email/designed-html";
import { fieldProblems, partProblems, partsToHtml } from "@/lib/email/parts";
import { once } from "@/lib/idempotency";
import { audienceOf, targetOf, targetOk, targetShape } from "@/lib/notify/audience";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
// A send to a whole batch goes out a few emails a second.
export const maxDuration = 300;

const text = z.string().max(8000);
const part: z.ZodType<EmailPart> = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("heading"), text }),
  z.object({ kind: z.literal("text"), text }),
  z.object({ kind: z.literal("picture"), url: z.string().max(1000), alt: z.string().max(200).optional() }),
  z.object({ kind: z.literal("button"), label: z.string().max(80), url: z.string().max(1000) }),
]);
const schema = z.object({ action: z.enum(["check", "test", "send"]), subject: z.string().max(160), parts: z.array(part).max(40).optional(), html: z.string().max(DESIGNED_LIMITS.bytes).optional(), ...targetShape, to: targetShape.to.optional() }).strict();

/**
 * POST { action, subject, parts | html, to... }: a designed email from ready
 * parts, or a pasted design. check: the finished email and what is wrong with
 * it. test: one to himself, marked TEST. send: to the people picked, through the
 * website's own sender (cleaned again, daily allowance, the rest tomorrow, the
 * same email to the same person never twice in a day).
 */
export const POST = appRoute({ auth: "superAdmin" }, async ({ req, user, body, limitWrite }): Promise<DesignedCheck | DesignedTest | DesignedSent> => {
  const b = await body(schema, DESIGNED_LIMITS.bytes + 64_000);
  const target = b.to ? targetOf({ ...b, to: b.to }) : null;
  if (target && !targetOk(target)) throw new ApiFail("bad_request", "Pick who gets it.", { fields: ["toId"] });
  const raw = b.html ?? partsToHtml(b.parts ?? []);
  const ready = prepareDesigned(b.subject, { html: raw });
  const problems = b.html !== undefined ? [...(b.subject.trim() ? [] : ["The email has no subject."]), ...fieldProblems(`${b.subject}\n${b.html}`)] : partProblems(b.subject, b.parts ?? []);
  if ("error" in ready && b.subject.trim()) problems.push(ready.error);
  const html = "error" in ready ? "" : ready.html;

  const db = createAdminClient();
  const emails = async () => {
    if (!target) return [];
    const { ids } = await audienceOf(target);
    const r = await allRowsIn<{ email: string | null; status: string; is_test?: boolean }>(ids, (c) => db.from("profiles").select("id, email, status, is_test").in("id", c).order("id"));
    if (r.error) throw new ApiFail("server_error", "Could not read who gets this. Nothing was sent. Try again.");
    return (r.data ?? []).flatMap((p) => (p.email && p.status !== "blocked" && !p.is_test ? [p.email] : []));
  };

  if (b.action === "check") {
    const [people, sent] = await Promise.all([emails(), emailsSentToday(db).catch(() => 0)]);
    return { html, problems, people: people.length, leftToday: Math.max(0, dailyEmailLimit() - sent) };
  }
  if (problems.length) throw new ApiFail("bad_request", problems[0], { problems });
  if (b.action === "test") {
    await limitWrite(`app:email-test:${user.profile.id}`, 10);
    const r = await sendTestCampaignEmail({ subject: b.subject, html: "", designed: { html } });
    if (r.error || !r.ok) throw new ApiFail("server_error", "The test was not sent. Your design is kept.", { why: r.error ?? r.detail });
    return { sent: true, message: "Test sent to your own email." };
  }
  if (!target) throw new ApiFail("bad_request", "Pick who gets it.", { fields: ["to"] });
  await limitWrite(`app:email-send:${user.profile.id}`, 5);
  return once({ req, userId: user.profile.id, scope: "designed-email", input: b }, async (): Promise<DesignedSent> => {
    const to = await emails();
    if (!to.length) throw new ApiFail("bad_request", "Nobody to send this to.");
    const r = await sendCampaignEmail({ subject: b.subject, html: "", recipientEmails: to, templateId: "designed", designed: { html } });
    if (r.error) throw new ApiFail("server_error", r.error, { sent: r.sent });
    return { sent: r.sent, waiting: r.waiting ?? 0, failed: r.failed, alreadySent: r.alreadySent ?? 0 };
  });
});
