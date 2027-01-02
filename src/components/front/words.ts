/**
 * The fixed words of the public website. Names and addresses of the pages: ./menu.ts.
 * Everything that can change comes from src/lib/front/facts.ts.
 * Rules: no price and no college name on any public page; beside every sentence
 * about patients and corrections stands "in person".
 */

/** The headline of the first screen (Kavya, 27 December 2026). */
export const HEADLINE = ["Learn Psychology,", "Practically."] as const;
/** Read as "You ...", "Your child ..." and "A student ...". */
export const CALL_KAVYA = "can call Kavya from our team, day and night, for something urgent about the internship. This is not crisis help. In danger, call 112.";

/** How long the recordings stay (Kavya, 27 December 2026). The same stands in content/policies/attendance.md, 11.4. */
export const RECORDINGS = "for 3 months from the first day of your batch";

export const LEAD = "A psychology internship with real patients, in person in Ahmedabad. Or join live discussions, online. Led by Dr. Sarthak Dave, MD Psychiatry.";

/** The two ways to join. Patients and corrected case papers are in person only. */
export const WAYS = [
  { id: "person", title: "In person, in Ahmedabad", has: ["You interview real patients", "Case papers corrected by a psychiatrist or a clinical psychologist", "Live discussions every weekend", "Assignments and our app"], note: null, go: "/psychology-internship", say: "See a day with a patient" },
  { id: "online", title: "Online, from anywhere", has: ["Live discussions every weekend", "Assignments with written feedback", "Our app, with the recordings"], note: "Patient sessions are in person, in Ahmedabad.", go: "/online", say: "See how online works" },
] as const;

export const CALL = {
  /** Under the form. */
  promise: "We use your number only to answer you.",
  /** His own hours (Kavya, 2 January 2027). */
  thanks: "Thank you. Kavya will call you on a working day, 11 am to 5 pm.",
  /** After these three stand two links: WhatsApp and the phone number. */
  away: "That did not send. You can reach us here:",
  failed: "We are not sure that it was sent. Your words are still here. Try again, or reach us here:",
  tooMany: "Too many tries, so this one was not saved. You can reach us here:",
} as const;

/** What the training is not. Only in the answer to "Is it recognised by RCI?" and in the policies (Kavya, 28 December 2026). So no other page may hint at a recognition or a licence. */
export const NOT_RCI = "It is skills training by a private provider, not an RCI recognised qualification, a degree or a licence to practise.";
/** Who supervises the patient sessions. */
export const SUPERVISED = "Dr. Sarthak Dave, MD Psychiatry, and the psychiatrists who teach with him.";
