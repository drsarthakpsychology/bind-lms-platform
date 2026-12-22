import { z } from "zod";

/** Request checks for the OPD extra / voluntary days routes and server actions. */
const uuid = z.string().uuid();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const batch = z.enum(["morning", "evening"]);
const capacity = z.number().int().min(1).max(200);

export const extraSlotSchema = z.object({ date, batch, capacity });
export const extraCreateSchema = z.object({
  cohortId: uuid,
  title: z.string().trim().min(1).max(140),
  note: z.string().trim().max(500).optional(),
  slots: z.array(extraSlotSchema).min(1).max(120),
});
export const extraPatchSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("open") }),
  z.object({ action: z.literal("close") }),
  z.object({
    action: z.literal("edit"),
    title: z.string().trim().min(1).max(140).optional(),
    note: z.string().trim().max(500).optional(),
    slots: z.array(extraSlotSchema).min(1).max(120).optional(),
  }),
]);
export const extraAllocateSchema = z.object({ userId: uuid, date, batch });
export const extraReleaseSchema = z.object({ assignmentId: uuid });
export const extraDecideSchema = z.object({ userId: uuid, decision: z.enum(["accept", "decline"]) });
export const extraInterestSchema = z.object({ interested: z.boolean() });
