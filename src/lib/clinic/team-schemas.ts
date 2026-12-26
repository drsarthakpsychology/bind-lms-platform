import { z } from "zod";

/** Request checks for the OPD teams routes and server actions. */
const uuid = z.string().uuid();
const batch = z.enum(["morning", "evening"]);
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const dayRequestSchema = z.object({ weekday: z.number().int().min(0).max(6), reason: z.string().trim().min(2).max(300), cohortId: uuid.optional() });
export const dayDecisionSchema = z.object({ decision: z.enum(["approve", "reject"]), note: z.string().trim().max(200).optional(), change: z.boolean().optional() });
export const buildTeamsSchema = z.object({ cohortId: uuid, batch, leadIds: z.array(uuid).max(60) });
export const teamEditSchema = z.discriminatedUnion("action", [
  z.object({ cohortId: uuid, action: z.literal("move"), userId: uuid, teamId: uuid }),
  z.object({ cohortId: uuid, action: z.literal("lead"), teamId: uuid, userId: uuid }),
  z.object({ cohortId: uuid, action: z.literal("rename"), teamId: uuid, name: z.string().trim().min(1).max(60) }),
  z.object({ cohortId: uuid, action: z.literal("remove"), teamId: uuid, userId: uuid }),
  z.object({ cohortId: uuid, action: z.literal("delete"), teamId: uuid }),
]);
export const timesSchema = z.object({ cohortId: uuid, times: z.object({ morning: z.object({ start: hhmm, end: hhmm }), evening: z.object({ start: hhmm, end: hhmm }) }) });
export const scheduleSyncSchema = z.object({ cohortId: uuid, notify: z.boolean().optional() });
export const teamMessageSchema = z.object({ cohortId: uuid, teamId: uuid, subject: z.string().trim().max(140).optional(), text: z.string().trim().min(1).max(1000), alsoEmail: z.boolean().optional() });
export const teamShareSchema = z.object({ share: z.boolean() });
export const teamPostSchema = z.object({ text: z.string().trim().min(1).max(1000) });
export const teamReplySchema = z.object({ text: z.string().trim().min(1).max(500), memberId: uuid.optional() });
