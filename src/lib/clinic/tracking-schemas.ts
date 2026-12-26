import { z } from "zod";

/** Request checks for the attendance tracking routes and actions (tracking-admin.ts). */
const uuid = z.string().uuid();
const note = z.string().trim().max(300);

export const trackingSchema = z.object({ action: z.enum(["start", "stop", "resume", "end", "reopen", "undo_start"]), at: z.string().datetime({ offset: true }).optional() });
const markSchema = z.object({
  userIds: z.array(uuid).min(1).max(2000),
  action: z.enum(["in", "out", "clear", "clear_out", "on_time", "late_rule", "present", "absent"]),
  at: z.string().datetime({ offset: true }).optional(),
  outAt: z.string().datetime({ offset: true }).optional(),
  note: note.optional(),
  onTime: z.boolean().optional(),
  overrideLeave: z.boolean().optional(),
});
/** Marks for the students picked, or the undo of one OPD action. */
export const bulkMarkSchema = z.union([z.object({ action: z.literal("undo"), undoId: z.string().datetime({ offset: true }) }), markSchema]);
export const onTimeAllSchema = z.object({ scope: z.enum(["checked_in", "expected"]), note: note.optional() });
export const checkOutAllSchema = z.object({ at: z.string().datetime({ offset: true }).optional(), note: note.optional() });
