/**
 * The fixed words of the homepage (agreed with Kavya, 27 December 2026).
 * Everything that can change comes from src/lib/front/facts.ts.
 * Rules: no price and no college name on any public page; what is written here
 * about patients is only about coming in person.
 */
export const LINKS = {
  home: "/",
  how: "/psychology-internship",
  fees: "/fees",
  certificate: "/certificate",
  doctors: "/doctors",
  syllabus: "/syllabus",
  parents: "/parents",
  free: "/free",
  online: "/online",
  questions: "/questions",
  policies: "/policies",
  login: "/login",
} as const;

/**
 * Kavya's answers of 27 December, round nine. Each stands in one place only:
 *   the headline           HEADLINE, here (first screen and the blue end of every page)
 *   the phone promise      CALL_KAVYA, here (homepage and parents page)
 *   the two numbers, the seats and the name of the batch: FIRST in src/lib/site-facts/facts.ts;
 *   he changes them himself in the app. Seats stand only in the part about fees and dates.
 */
export const HEADLINE = ["Learn Psychology,", "Practically."] as const;
/** Read as "You ...", "Your child ..." and "A student ...". */
export const CALL_KAVYA = "can call Kavya from our team, day and night, for something urgent about the internship. This is not crisis help. In danger, call 112.";

/** How long the recordings stay (Kavya, 27 December 2026). The same stands in content/policies/attendance.md, 11.4. */
export const RECORDINGS = "for 3 months from the first day of your batch";

export const SMALL = "Psychology internship, Ahmedabad and online";
export const LEAD = "In Ahmedabad you interview real patients, and a psychiatrist corrects you. Online you join the live discussions. Led by Dr. Sarthak Dave, MD Psychiatry.";

export const STEPS = [
  "Five of you form a group.",
  "Two of you interview the patient.",
  "All five agree on a plan.",
  "The psychiatrist corrects it and says why.",
  "The next two take the next patient.",
] as const;

export const INCLUDED = {
  person: ["Patient sessions", "Corrected case papers", "Weekend discussions", "Assignments", "The app"],
  online: ["Weekend discussions", "Assignments", "The app"],
} as const;

export const DOCTORS = [
  { name: "Dr. Sarthak Dave", role: "Psychiatrist, leads the teaching", initials: "SD" },
  { name: "Dr. Ravi Soni", role: "Psychiatrist", initials: "RS" },
  { name: "Dr. Minoli Doshi", role: "Psychiatrist", initials: "MD" },
  { name: "Dr. Tejas Patel", role: "Psychiatrist", initials: "TP" },
  { name: "Dr. Sarandha Srivastava", role: "Psychiatrist", initials: "SS" },
  { name: "Dr. Aakriti Jha", role: "Child psychiatrist", initials: "AJ" },
  { name: "Dr. Ishan Pandya", role: "Psycho\u00addermatologist, hypnotherapist", initials: "IP" },
  { name: "Shrujal Shah", role: "Mindfulness teacher", initials: "SS" },
] as const;

export const SAFE = [
  "You are always in a group. No student is ever alone with a patient.",
  `You ${CALL_KAVYA}`,
  "Most of our students are women.",
  "Every patient agrees before students join.",
  "What a patient says stays private. Students may never share a name or a detail.",
  "The people in our drawings are invented. We never show a patient.",
] as const;

export const CALL = {
  /** Under the form. */
  promise: "We use your number only to answer you.",
  thanks: "Thank you. Kavya will call you.",
  /** Our side does not answer. The number follows. */
  away: "That did not send. Please write on WhatsApp, or call",
  failed: "That did not send. Your words are still here. Try again, or call",
} as const;
