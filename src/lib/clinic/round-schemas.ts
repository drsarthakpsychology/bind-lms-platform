import { z } from "zod";

/** Request checks for the OPD preference round routes and server actions. */
const uuid = z.string().uuid();
const batch = z.enum(["morning", "evening"]);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const instantStr = z.string().min(10).max(40).refine((s) => !Number.isNaN(Date.parse(s)));
const timePref = z.enum(["morning", "evening", "either"]);
const weekdays = z.array(z.number().int().min(0).max(6)).max(7);
const unavailable = z.array(date).max(60);
/** Pasted emails: each string may hold many (split on the server), so the cap is on characters. */
const emails = z.array(z.string().max(128 * 1024)).max(2000);
const close = { closesAt: instantStr.optional(), closesOn: date.optional(), closesTime: hhmm.optional() };

export const prefShape = z.object({ timePref, weekdays, unavailable });
export const roundPrefSchema = prefShape.extend({ roundId: uuid });
export const changeRequestSchema = z.object({
  kind: z.enum(["date", "batch", "other"]),
  fromDate: date.optional(),
  toBatch: batch.optional(),
  reason: z.string().trim().min(2).max(300),
  cohortId: uuid.optional(),
});
export const chatLinkSchema = z.object({ link: z.string().trim().max(300).nullable(), cohortId: uuid.optional() });

export const roundOpenSchema = z.object({
  cohortId: uuid,
  startDate: date,
  endDate: date,
  ...close,
  maxUnavailable: z.number().int().min(0).max(60).optional(),
  copyFromRoundId: uuid.optional(),
  notify: z.boolean().optional(),
  fromList: z.boolean().optional(),
  emails: emails.optional(),
});
export const roundPatchSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("close") }),
  z.object({ action: z.literal("reopen"), ...close }),
  z.object({ action: z.literal("extend"), ...close }),
  z.object({ action: z.literal("cancel") }),
  z.object({ action: z.literal("leads"), leadIds: z.array(uuid).max(80) }),
  z.object({ action: z.literal("pref"), userId: uuid, pref: prefShape }),
  z.object({ action: z.literal("invite"), emails: emails.min(1) }),
  z.object({ action: z.literal("uninvite"), userIds: z.array(uuid).min(1).max(500) }),
  z.object({ action: z.literal("clearInvites") }),
  z.object({ action: z.literal("inviteAll") }),
  z.object({ action: z.literal("unlock"), userId: uuid }),
  z.object({ action: z.literal("undoPublish") }),
]);
export const roundMakeSchema = z.object({
  startDate: date.optional(),
  endDate: date.optional(),
  weekdays: weekdays.optional(),
  seatsPerSession: z.number().int().min(1).max(200).optional(),
  seats: z.object({ morning: z.number().int().min(0).max(200).optional(), evening: z.number().int().min(0).max(200).optional() }).optional(),
  caseTarget: z.number().int().min(1).max(100).optional(),
  casesPerVisit: z.number().int().min(1).max(20).optional(),
  holidays: z.array(date).max(120).optional(),
  seatChanges: z
    .array(z.object({ from: date, to: date, morning: z.number().int().min(0).max(200).nullable(), evening: z.number().int().min(0).max(200).nullable() }).refine((c) => c.to >= c.from, { message: "The last day is before the first day." }))
    .max(60)
    .optional(),
  keepTeams: z.boolean().optional(),
  reroll: z.boolean().optional(),
  keepHandMoves: z.boolean().optional(),
  allowBigTeams: z.boolean().optional(),
  oneTeam: z.boolean().optional(),
});
export const previewEditSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("move"), userId: uuid, toTeamKey: z.string().min(1).max(80) }),
  z.object({ action: z.literal("lead"), teamKey: z.string().min(1).max(80), userId: uuid }),
  z.object({ action: z.literal("swapLead"), a: z.string().min(1).max(80), b: z.string().min(1).max(80) }),
  z.object({ action: z.literal("visit"), userId: uuid, fromDate: date, toDate: date, toBatch: batch.optional() }),
  z.object({ action: z.literal("discard") }),
]);
export const publishSchema = z.object({ notify: z.boolean().optional(), holdNotices: z.boolean().optional() });
const notify = { notify: z.boolean().optional() };
export const liveEditSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("move"), userId: uuid, toTeamId: uuid, ...notify }),
  z.object({ action: z.literal("lead"), teamId: uuid, userId: uuid, ...notify }),
  z.object({ action: z.literal("swapLead"), a: uuid, b: uuid, ...notify }),
  z.object({ action: z.literal("visit"), userId: uuid, fromDate: date, toDate: date, toBatch: batch.optional(), ...notify }),
  z.object({ action: z.literal("add"), userId: uuid, toTeamId: uuid.optional(), ...notify }),
  z.object({ action: z.literal("remove"), userId: uuid, ...notify }),
  z.object({ action: z.literal("regive"), seats: z.number().int().min(1).max(200).optional(), keepUntil: date.optional(), oneTeam: z.boolean().optional(), check: z.boolean().optional(), ...notify }),
  z.object({ action: z.literal("chatLink"), teamId: uuid, link: z.string().trim().max(300).nullable() }),
]);
const students = z.array(uuid).min(1).max(20).transform((x) => [...new Set(x)]);
/** Students put on an open OPD day by hand, or an extra visit taken off again. */
export const placeSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("add"), userIds: students, date, batch, instead: z.record(uuid, date).optional(), ok: z.array(z.enum(["time", "partner", "list", "fourth"])).max(4).optional() }),
  z.object({ action: z.literal("off"), userIds: students, date }),
]);
/** The change request decision: the old body plus `apply`. */
export const changeDecisionSchema = z.object({
  decision: z.enum(["approve", "reject"]),
  note: z.string().trim().max(200).optional(),
  change: z.boolean().optional(),
  apply: z.object({ partners: z.literal("together").optional(), toDate: date.nullable().optional(), toBatch: batch.optional(), toTeamId: uuid.optional() }).optional(),
});
