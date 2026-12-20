import { z } from "zod";
import { isDate } from "./time";

/** Request checks for the online attendance routes and server actions. */
const uuid = z.string().uuid();
const date = z.string().refine(isDate, "date");
const clientId = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).optional();

export const onlineRequestSchema = z.object({ sessionIds: z.array(uuid).min(1).max(60), reason: z.string().trim().max(500).optional(), cohortId: uuid.optional(), clientId });
export const onlineDecideSchema = z.object({ ids: z.array(uuid).min(1).max(500), decision: z.enum(["approve", "decline"]), note: z.string().trim().max(300).optional() });
export const onlineAssignSchema = z
  .object({
    cohortId: uuid,
    userIds: z.array(uuid).min(1).max(2000),
    sessionIds: z.array(uuid).max(500).optional(),
    rule: z.object({ weekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7), from: date, to: date }).optional(),
    reason: z.string().trim().max(300).optional(),
    dryRun: z.boolean().optional(),
  })
  .refine((b) => Boolean(b.sessionIds?.length) || Boolean(b.rule), { message: "sessions or rule", path: ["sessionIds"] });
export const onlineUndoSchema = z.object({ batchId: uuid });
