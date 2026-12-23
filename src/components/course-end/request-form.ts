import type { CourseRequestBody, CourseRequestKind } from "@/lib/app-api/contract";
import type { Answers, FormField, HowBase } from "@/lib/forms/fields";

/**
 * The questions for a letter, the printed certificate and a copy of my data.
 * Pure, and the same file on the website (src/components/course-end) and in the
 * app (apps/mobile/src/course-end). What is sent has not changed.
 */

const DELIVERY = { post: "Send by post", collect: "I will collect it" } as const;

export const REQUEST_FIELDS: Record<CourseRequestKind, FormField[]> = {
  letter: [
    { key: "purpose", type: "text", label: "What is it for?", required: true },
    { key: "addressed_to", type: "text", label: "Who is it written to?", required: true },
    { key: "needed_by", type: "date", label: "When do you need it?", required: false },
    { key: "about", type: "long_text", label: "A few lines about you", required: true },
  ],
  certificate: [
    { key: "delivery", type: "single_choice", label: "How do you want it?", required: true, options: ["post", "collect"] },
    { key: "address", type: "long_text", label: "Full address with PIN code", required: true, help: "Only the admin sees your address.", showIf: { key: "delivery", is: ["post"] } },
    { key: "phone", type: "phone", label: "Phone number for the delivery", required: true, showIf: { key: "delivery", is: ["post"] } },
  ],
  // Nothing to ask: one screen says what you get, and Send.
  data: [],
};

export const DATA_LINE = "You get one file with everything VIBHA keeps about you. It opens here for 7 days once the admin approves it.";

/** Words and limits for the questions. An address never waits in a draft (a phone number never does). */
export const requestHow = (today: string): Record<string, HowBase> => ({
  purpose: { max: 200, placeholder: "Master's in clinical psychology" },
  addressed_to: { max: 200, placeholder: "The admissions office, name of the college" },
  needed_by: { minDate: today, check: (v) => (String(v) < today ? "Pick today or a later day." : null) },
  about: { max: 1500, placeholder: "What you did here, and what you want to do next" },
  delivery: { names: DELIVERY },
  address: { max: 500, keep: false },
  phone: { check: (v) => (String(v).replace(/\D/g, "").length < 8 ? "Enter a valid phone number." : null) },
});

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** The answers as the server has always taken them. */
export function requestBody(kind: CourseRequestKind, a: Answers, clientId: string): CourseRequestBody {
  if (kind === "letter") return { kind, purpose: text(a.purpose), addressedTo: text(a.addressed_to), neededBy: text(a.needed_by) || null, about: text(a.about), clientId };
  if (kind === "data") return { kind, clientId };
  return a.delivery === "post" ? { kind, delivery: "post", address: text(a.address), phone: text(a.phone), clientId } : { kind, delivery: "collect", clientId };
}
