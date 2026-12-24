/**
 * Graded AI patient interview: what the student hands in after talking to
 * the simulated patient, and the rubric they get back. The checks on what
 * comes in, for the server; the browser uses ./rubric.ts.
 */
import { z } from "zod";
import { MSE_DOMAINS, RISK_LEVELS, type MseDomain } from "./rubric";

export * from "./rubric";

const field = (max: number) => z.string().trim().max(max).default("");

/** The student's write-up. Untrusted input: length-capped, never put in a system prompt. */
export const submissionSchema = z
  .object({
    mse: z.object(Object.fromEntries(MSE_DOMAINS.map((d) => [d.id, field(400)])) as Record<MseDomain, ReturnType<typeof field>>).strict(),
    risk: z.object({ findings: field(800), level: z.enum(RISK_LEVELS) }).strict(),
    formulation: field(1500),
  })
  .strict();

/** What the grader model must return. Parsed strictly. */
export const modelGradeSchema = z
  .object({
    mse: z
      .array(
        z
          .object({
            domain: z.enum(MSE_DOMAINS.map((d) => d.id) as [MseDomain, ...MseDomain[]]),
            verdict: z.enum(["accurate", "partly", "inaccurate", "missing"]),
            feedback: z.string().trim().min(3).max(400),
          })
          .strict(),
      )
      .min(1)
      .max(8),
    risk: z
      .object({
        expected_level: z.enum(["low", "moderate", "high"]),
        feedback: z.string().trim().min(3).max(600),
      })
      .strict(),
    rapport: z.object({ score: z.number().min(0).max(4), feedback: z.string().trim().min(3).max(500) }).strict(),
    formulation: z.object({ score: z.number().min(0).max(4), feedback: z.string().trim().min(3).max(600) }).strict(),
    better_questions: z.array(z.string().trim().min(3).max(240)).max(4),
    summary: z.string().trim().min(3).max(500),
  })
  .strict();
export type ModelGrade = z.infer<typeof modelGradeSchema>;
