import { z } from "zod";
import { replyFromInbox } from "@/app/(dashboard)/admin/inbox/actions";
import type { AdminReplyManyResult } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { once } from "@/lib/idempotency";

export const runtime = "nodejs";

const schema = z.object({ ids: z.array(uuid).min(1).max(20), text: z.string().trim().min(1).max(10_000) }).strict();

/** POST { ids, text }: one answer for several doubts that ask the same. Each gets its own reply and each writer their own notice. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ req, user, body }): Promise<AdminReplyManyResult> => {
  const b = await body(schema, 64_000);
  const ids = [...new Set(b.ids)];
  // `Idempotency-Key`: a second try after a lost answer posts nothing twice.
  return once({ req, userId: user.profile.id, scope: "admin-doubt-reply-many", input: b }, async () => {
    const out: AdminReplyManyResult = { sent: [], failed: [] };
    // One after the other: the reply action has its own limit for each minute.
    const key = req.headers.get("idempotency-key");
    for (const id of ids) {
      const r = await once({ key: key ? `${id}:${key}`.slice(0, 100) : null, userId: user.profile.id, scope: `admin-doubt-reply:${id}`, input: { text: b.text } }, () => replyFromInbox(id, b.text)).catch((e: unknown) => ({ error: e instanceof Error ? e.message : "Not sent." }));
      if (r.error) out.failed.push({ id, message: r.error });
      else out.sent.push(id);
    }
    return out;
  });
});
