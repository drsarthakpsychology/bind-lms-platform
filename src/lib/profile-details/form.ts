import type { Answers, FormField, HowBase } from "@/lib/forms/fields";
import { checkDetails, LABELS, OCCUPATIONS, QUALIFICATIONS, STATES, type Details } from "./fields";

/**
 * The first details after joining as form questions. The same file on the
 * website (src/lib/profile-details) and in the app (apps/mobile/src/details),
 * with the same checks (./fields), so both ask the same things.
 */

export const DETAILS_WORDS = {
  title: "Tell us about you",
  lead: "Once, before you start. It takes about a minute.",
  confirm: "I have checked these details and they are correct.",
  private: "Only VIBHA staff can see these details. Your OPD team can see your number.",
  saved: "Saved. You won't be asked again.",
} as const;

const OUTSIDE = "Outside India";

export const DETAIL_FIELDS: FormField[] = [
  { key: "full_name", type: "text", label: LABELS.full_name, required: true, help: "This name goes on your certificate." },
  { key: "state", type: "dropdown", label: LABELS.state, required: true, options: [...STATES] },
  { key: "country", type: "text", label: LABELS.country, required: true, showIf: { key: "state", is: [OUTSIDE] } },
  { key: "city", type: "text", label: LABELS.city, required: true },
  { key: "phone", type: "phone", label: LABELS.phone, required: true },
  { key: "qualification", type: "dropdown", label: LABELS.qualification, required: true, options: [...QUALIFICATIONS] },
  { key: "institution", type: "text", label: LABELS.institution, required: true },
  { key: "occupation", type: "single_choice", label: LABELS.occupation, required: true, options: [...OCCUPATIONS] },
];

/** The answers as the server takes them (it checks and cleans them again). */
export const detailsOf = (a: Readonly<Record<string, Answers[string] | undefined>>): Details => {
  const t = (k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");
  const state = t("state");
  return { full_name: t("full_name"), phone: t("phone"), city: t("city"), state, country: state === OUTSIDE ? t("country") : "India", qualification: t("qualification"), institution: t("institution"), occupation: t("occupation") };
};

/** Each question's own rule is the server's rule, said while it is on screen. */
const rule = (k: keyof Details): HowBase => ({
  missing: { full_name: "Write your first and last name.", state: "Pick your state.", country: "Which country do you live in?", city: "Which city do you live in?", phone: "Write your mobile number.", qualification: "Pick one.", institution: "Write your college or workplace.", occupation: "Pick one." }[k],
  check: (_v, all) => {
    const r = checkDetails(detailsOf(all));
    return r.ok ? null : (r.errors[k] ?? null);
  },
});
export const DETAILS_HOW = {
  full_name: { ...rule("full_name"), max: 80, placeholder: "First and last name" },
  state: rule("state"),
  country: { ...rule("country"), max: 60, placeholder: "Country" },
  city: { ...rule("city"), max: 120, placeholder: "City or town" },
  phone: rule("phone"),
  qualification: rule("qualification"),
  institution: { ...rule("institution"), max: 120, placeholder: "Where you study or work" },
  occupation: rule("occupation"),
} satisfies Record<keyof Details, HowBase>;

/** What is known already, as first answers. "India" is not an answer to "Which country?". */
export const detailsStart = (d: Partial<Details>): Record<string, string> => Object.fromEntries(Object.entries(d).filter(([k, v]) => v && !(k === "country" && v === "India"))) as Record<string, string>;
