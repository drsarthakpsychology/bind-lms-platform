import { z } from "zod";
import { LIMITS } from "@/lib/forms/fields";

/**
 * What the app may send when an admin makes or edits a form. The rules for
 * each question are the website's own (validateFieldDefs, inside createForm
 * and updateForm); this only keeps the size and the shape sane first.
 */
export const formDraftSchema = z.strictObject({
  title: z.string().max(LIMITS.title * 2),
  description: z.string().max(LIMITS.description * 2),
  isActive: z.boolean(),
  fields: z
    .array(
      z.object({
        key: z.string().max(80),
        type: z.string().max(40),
        label: z.string().max(LIMITS.label * 2),
        required: z.boolean(),
        options: z.array(z.string().max(LIMITS.option * 2)).max(LIMITS.options * 2).optional(),
        section: z.string().max(LIMITS.section * 2).optional(),
        help: z.string().max(LIMITS.help * 2).optional(),
        showIf: z.object({ key: z.string().max(80), is: z.array(z.string().max(LIMITS.option * 2)).max(LIMITS.options) }).optional(),
      }),
    )
    .max(LIMITS.fields * 2),
});
/** 60 questions with 50 choices each would never come from a person; this is room for any real form. */
export const FORM_BODY_MAX = 256 * 1024;
