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
  { id: "person", title: "In person, in Ahmedabad", has: ["Real patients, in a group of five", "Case papers corrected by a psychiatrist", "Live discussions every weekend", "Assignments and our app"], not: null, go: "/psychology-internship" },
  { id: "online", title: "Online, from anywhere", has: ["Live discussions every weekend", "Assignments with written feedback", "Our app, with the recordings"], not: "You do not meet patients online.", go: "/online" },
] as const;

export const CALL = {
  /** Under the form. */
  promise: "We use your number only to answer you.",
  thanks: "Thank you. Kavya will call you.",
  /** Our side does not answer. The number follows. */
  away: "That did not send. Please write on WhatsApp, or call",
  failed: "We are not sure that it was sent. Your words are still here. Try again, or call",
} as const;

/** What the training is not. On Certificate, Online, For parents, For colleges and in the questions; never on Fees (Kavya: do not over explain there). */
export const NOT_RCI = "It is skills training by a private provider. It is not an RCI recognised qualification, a degree or a licence to practise.";
/** Who supervises the patient sessions. */
export const SUPERVISED = "Dr. Sarthak Dave, MD Psychiatry, and the psychiatrists who teach with him. A psychologist registered with RCI supervises too.";
