import { z } from "zod";
import { idempotencyKey } from "@/lib/idempotency";
import { askDoubt } from "@/app/(dashboard)/doubts/actions";
import { loadMyCohorts } from "@/lib/cohorts/access";
import { doubtsReady, firstWordsOf, loadDoubts, loadMySpots } from "@/lib/doubts/data";
import { doubtError } from "@/lib/app-api/doubts";
import { patientFail } from "@/lib/app-api/patient";
import { PLACE_KINDS } from "@/lib/doubts/place";
import { loadConduct } from "@/lib/wall/conduct";
import { ApiFail } from "@/lib/app-api/respond";
import { doubtsClosed } from "@/lib/doubts/gate";
import { appRoute } from "@/lib/app-api/route";
import { pageParams } from "@/lib/app-api/schemas";
import type { AskDoubtResult, DoubtList } from "@/lib/app-api/contract";

export const runtime = "nodejs";

// Doubts switched off for a student closes the board; their own private concerns (?mine=1) and writing one stay open.
/** GET /api/app/v1/doubts?cohort=&mine=1: the cohort board, the website's loadDoubts (paged). ?spots=1: your own doubts asked from pages, with answers. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<DoubtList> => {
  const isAdmin = user.profile.role === "admin";
  const closed = !isAdmin && (await doubtsClosed(user.profile));
  if (closed && query.get("mine") !== "1") throw new ApiFail("access_block");
  const [cohorts, ready, conduct] = await Promise.all([loadMyCohorts(user.profile.id), doubtsReady(), loadConduct(user.profile)]);
  if (query.get("spots") === "1") return { items: ready && !isAdmin ? await loadMySpots(user.profile.id) : [], nextCursor: null, cohorts: [], ready, wall: false, conduct };
  const all = ready ? await loadDoubts({ userId: user.profile.id, isAdmin, cohortIds: cohorts.map((c) => c.id), cohortFilter: isAdmin ? query.get("cohort") : null }) : [];
  const rows = query.get("mine") === "1" ? all.filter((d) => d.mine && (!closed || d.kind === "complaint")) : all;
  const { limit, cursor } = pageParams(query);
  const start = cursor && /^\d{1,5}$/.test(cursor) ? Number(cursor) : 0;
  const page = rows.slice(start, start + limit);
  // "What you wrote" shows a few words of each private message: their titles are all alike.
  const words = query.get("mine") === "1" ? await firstWordsOf(user.profile.id, page.filter((d) => d.mine && d.kind === "complaint").map((d) => d.id)) : null;
  return { items: words?.size ? page.map((d) => (words.has(d.id) ? { ...d, start: words.get(d.id) } : d)) : page, nextCursor: start + limit < rows.length ? String(start + limit) : null, cohorts, ready, wall: false, conduct };
});

const askSchema = z.object({
  title: z.string().min(1).max(400),
  body: z.string().max(10_000),
  topic: z.string().max(120).optional(),
  cohortId: z.string().uuid().nullable().optional(),
  markAs: z.enum(["doubt", "complaint"]).optional(),
  clientId: z.string().regex(/^[A-Za-z0-9_.:-]{8,100}$/).optional(),
  acceptConduct: z.boolean().optional(),
  falseAlarm: z.boolean().optional(),
  // Checked and trimmed by askDoubt (cleanPlace).
  place: z
    .object({ at: z.enum(PLACE_KINDS), page: z.string().max(400), part: z.string().max(400).optional(), path: z.string().max(200), q: z.object({ key: z.string().max(200), text: z.string().max(4000), right: z.string().max(2000).optional(), pick: z.string().max(2000).optional() }).optional(), wrong: z.boolean().optional() })
    .optional(),
});

/** POST /api/app/v1/doubts: the website's askDoubt (it rate limits, files complaints privately, answers a resent doubt with the first one, and stores I agree on the posting rules). */
export const POST = appRoute({ auth: "bearer" }, async ({ req, body }): Promise<AskDoubtResult> => {
  const input = await body(askSchema, 32_000);
  // An `Idempotency-Key` header counts as the clientId (askDoubt answers a resent doubt with the first one).
  const r = await askDoubt({ ...input, clientId: input.clientId ?? idempotencyKey(req) ?? undefined });
  if (r.patient) throw patientFail(r.patient);
  if (r.error || !r.id) throw doubtError(r.error ?? "Couldn't post it. Try again.");
  return { id: r.id };
});
