import { z } from "zod";
import { isDate } from "../time";

/** Request checks for the OPD planner routes and server actions (docs/app/API_CONTRACT_CLINIC.md, "Adaptive OPD"). */
const uuid = z.string().uuid();
const date = z.string().refine(isDate, "date");
const batch = z.enum(["morning", "evening"]);
const shift = z.enum(["morning", "evening", "both"]);
const durationKey = z.enum(["1m", "2m", "3m", "other"]);
const reason = z.string().trim().max(500);
const dates = z.array(date).max(120);

export const rulesSchema = z
  .object({
    cohortId: uuid,
    mode: z.enum(["off", "review", "auto"]).optional(),
    holdDays: z.number().int().min(0).max(14).optional(),
    noticeDays: z.number().int().min(0).max(14).optional(),
    changeBudget: z.number().int().min(0).max(7).optional(),
    minGainDays: z.number().int().min(1).max(14).optional(),
    maxPerWeek: z.number().int().min(1).max(6).optional(),
    bump: z.enum(["off", "high_only"]).optional(),
    expectedCasesPerVisit: z.number().min(0.5).max(10).optional(),
    weeklyRunDay: z.number().int().min(0).max(6).optional(),
    weeklyRunTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
    autoTopUps: z.boolean().optional(),
    docGraceDays: z.number().int().min(0).max(14).optional(),
    offlineDocDays: z.number().int().min(1).max(90).optional(),
    paperMaxMb: z.number().int().min(1).max(20).optional(),
    docKinds: z.array(z.enum(["case", "mmcq"])).min(1).max(2).optional(),
    choicesLockOn: date.nullable().optional(),
    choicesLockAt: z.string().datetime({ offset: true }).nullable().optional(),
    startDate: date.optional(),
    endDate: date.optional(),
  })
  .strict();

export const prefsUndoSchema = z.object({ cohortId: uuid }).strict();

export const startRulesSchema = z.object({ cohortId: uuid, rules: z.array(z.object({ durationKey, startDate: date.nullable() })).min(1).max(4) });

export const runSchema = z.object({ cohortId: uuid, version: z.number().int().min(0).optional() });

export const studentPatchSchema = z
  .object({
    cohortId: uuid,
    priority: z.enum(["high", "normal", "low"]).optional(),
    status: z.enum(["active", "on_hold", "finished_by_admin", "withdrawn"]).optional(),
    shift: shift.nullable().optional(),
    durationKey: durationKey.nullable().optional(),
    durationWeeks: z.number().int().min(1).max(52).nullable().optional(),
    startOverride: date.nullable().optional(),
    endOverride: date.nullable().optional(),
    casesPerVisit: z.number().min(0.5).max(10).nullable().optional(),
    away: dates.optional(),
    blocked: dates.optional(),
    note: z.string().max(500).nullable().optional(),
    unlockDetails: z.boolean().optional(),
    onList: z.boolean().nullable().optional(),
    clearPrefs: z.literal(true).optional(),
    reason: reason.optional(),
  })
  .strict();

export const dayActionSchema = z.object({
  cohortId: uuid,
  action: z.enum(["add", "remove", "move", "pin", "unpin", "fill", "restore"]),
  userId: uuid,
  date,
  batch,
  toDate: date.optional(),
  toBatch: batch.optional(),
  blockDate: z.boolean().optional(),
  allowOver: z.boolean().optional(),
  version: z.number().int().min(0),
  reason: reason.optional(),
  restore: z
    .object({
      userId: uuid,
      date,
      batch,
      pinned: z.boolean(),
      origin: z.enum(["legacy", "round", "engine", "admin"]),
      unblock: z.boolean(),
      awayBefore: z.object({ reason: z.string().max(300).nullable(), createdBy: uuid.nullable() }).nullable(),
    })
    .optional(),
});

export const availabilitySchema = z
  .object({
    cohortId: uuid.optional(),
    shift: shift.optional(),
    durationKey: durationKey.optional(),
    durationWeeks: z.number().int().min(1).max(52).nullable().optional(),
    away: dates.optional(),
  })
  .strict();

export const completeSchema = z.object({ complete: z.literal(true).optional(), reopen: z.literal(true).optional(), reason: reason.optional() }).refine((b) => Boolean(b.complete) !== Boolean(b.reopen), { message: "complete or reopen", path: ["complete"] });

const rangeStatus = z.enum(["approved", "pending", "declined"]);
/** POST /clinic/opd/away-ranges */
export const awayRangeSchema = z.object({ cohortId: uuid.optional(), from: date, to: date, reason: z.string().trim().max(300).optional(), ask: z.boolean().optional() }).strict();
/** POST /clinic/admin/opd/away-ranges */
export const adminAwayRangeSchema = z.object({ cohortId: uuid, userId: uuid, from: date, to: date, status: rangeStatus.optional(), reason: z.string().trim().max(300).optional() }).strict();
/** PATCH /clinic/admin/opd/away-ranges/:id */
export const adminAwayRangePatchSchema = z.object({ cohortId: uuid, from: date.optional(), to: date.optional(), status: rangeStatus.optional(), reason: z.string().trim().max(300).nullable().optional() }).strict();
/** POST /clinic/admin/opd/pairs: two to four students by id or roll number (an admin only). */
export const pairSchema = z
  .object({ cohortId: uuid, userIds: z.array(uuid).max(4).optional(), rolls: z.array(z.string().trim().min(1).max(40)).max(4).optional() })
  .strict()
  .refine((b) => (b.userIds?.length ?? 0) + (b.rolls?.length ?? 0) >= 1, "Pick the students who travel together.");

/** POST /clinic/admin/opd/prefs-clear: the cohort and its name typed again. */
export const prefsClearSchema = z.object({ cohortId: uuid, confirmName: z.string().trim().min(1).max(200) }).strict();

/** POST /clinic/admin/opd/list: put students on the OPD list (or take them off), by id or email. */
export const opdListSchema = z
  .object({ cohortId: uuid, onList: z.boolean(), userIds: z.array(uuid).max(500).optional(), emails: z.array(z.string().trim().toLowerCase().email().max(200)).max(500).optional() })
  .strict()
  .refine((b) => (b.userIds?.length ?? 0) + (b.emails?.length ?? 0) > 0, { message: "Pick at least one student.", path: ["userIds"] });
