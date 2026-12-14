import { z } from "zod";
import { reportDoubt } from "@/app/(dashboard)/doubts/actions";
import { doubtError } from "@/lib/app-api/doubts";
import { appRoute, GATES } from "@/lib/app-api/route";
import type { DoubtReportResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const schema = z.object({
  doubtId: z.string().uuid(),
  replyId: z.string().uuid().nullable().optional(),
  about: z.enum(["content", "person"]).optional(),
  reason: z.string().max(500).optional(),
});

/** POST /api/app/v1/doubts/reports: report a doubt, an answer, or the person who wrote it. Files into the wall's reports list. */
export const POST = appRoute({ auth: "bearer", gates: GATES.doubts }, async ({ body }): Promise<DoubtReportResult> => {
  const input = await body(schema, 2_000);
  const r = await reportDoubt(input);
  if (r.error) throw doubtError(r.error);
  return { reported: true };
});
