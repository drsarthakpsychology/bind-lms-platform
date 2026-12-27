import type { FrontView } from "@/lib/front/facts";

/**
 * The fixed words of the homepage (agreed with Kavya, 27 December 2026).
 * Everything that can change comes from src/lib/front/facts.ts.
 * Rules: no price and no college name on any public page; what is written here
 * about patients is only about coming in person.
 */
export const LINKS = {
  how: "/psychology-internship",
  fees: "/fees",
  certificate: "/certificate",
  doctors: "/doctors",
  syllabus: "/syllabus",
  parents: "/parents",
  free: "/free",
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
export const CALL_KAVYA = "can call Kavya from our team, day and night, for something urgent. In danger, call 112 first.";

export const SMALL = "Psychology internship, Ahmedabad and online";
export const LEAD = "In Ahmedabad you interview real patients, and a psychiatrist corrects you. Online you join the live discussions. Led by Dr. Sarthak Dave, MD Psychiatry.";

export type Room = { id: string; short: string; q: string; a: string; wall: string };
export function rooms(v: FrontView): Room[] {
  const when = v.start ? ` ${v.start}.` : "";
  return [
    { id: "reception", short: "What is this?", q: "What is this?", wall: "#c5d0ff", a: "In person: five students, one patient, one psychiatrist. No degree needed." },
    { id: "consulting", short: "Real patients?", q: "Do I meet real patients?", wall: "#ffd9bd", a: "Yes, in person. Two of you interview, three join to discuss. All five plan. You are never alone with the patient." },
    { id: "discussion", short: "Who corrects me?", q: "Who corrects me?", wall: "#2740e8", a: "A psychiatrist. You present your plan and learn what to change, and why. Then the next two take the next patient." },
    { id: "notice", short: "Cost and dates?", q: "What does it cost, and when?", wall: "#c3e4d8", a: `Your fee depends on your college, your hours and how you join. Ask, and get your exact fee before you decide.${when}` },
    { id: "desk", short: "Will it count?", q: "Will it count?", wall: "#d8d0ff", a: "Attend, do the work and pass for your signed certificate. The internship letter is separate. Not an RCI recognised qualification. Ask your college first." },
    { id: "doctors", short: "Who teaches me?", q: "Who teaches me?", wall: "#e6eaf8", a: "Dr. Sarthak Dave, MD Psychiatry, leads. More psychiatrists, a child psychiatrist and other specialists teach too." },
    { id: "online", short: "Not in Ahmedabad?", q: "What if I am not in Ahmedabad?", wall: "#ffc9c4", a: "Join the weekend discussions live, from 8 am onwards, and ask questions. You do not meet patients online. Want to visit us? Ask, and we try to make it possible." },
  ];
}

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

/** Also given to search engines word for word (faqNode). */
export const QUESTIONS = [
  { q: "What about college and exams?", a: "Patient sessions are on weekdays, morning or evening. There are discussions on weekends too. Tell Kavya your exam dates before you pay. Recordings of the discussions are in the app. For the certificate, attend at least half live and watch the rest." },
  { q: "How many hours can I do?", a: "90 to 400 and more. Ask your college what it needs." },
  { q: "Can I join without a degree?", a: "Yes. No degree needed, no upper age limit. You must be 16 or over. Under 18, a parent or guardian agrees." },
  { q: "There are cheaper internships. Why this one?", a: "Ask every place two things: will I interview the patient myself, and who corrects me?" },
  { q: "I join online. What do I get?", a: "The same certificate and the same internship letter. They say that you joined online. So far, colleges have accepted the online letter too. Ask yours before you pay." },
  { q: "What if I fail the last test?", a: "Everybody can try again. We show you what was missing, and you practise it first." },
  { q: "Can I pay in parts?", a: "Only through your bank, if your bank offers it. VIBHA itself does not take the fee in parts." },
  { q: "Can I take leave?", a: "Yes. Up to 2 leaves a month from patient sessions. Ask on WhatsApp the same day." },
  { q: "I am scared of saying something wrong.", a: "You learn how to start an interview. You are in a group, and the psychiatrist corrects you." },
] as const;

export const CALL = {
  /** Under the form. */
  promise: "We use your number only to answer you.",
  thanks: "Thank you. Kavya will call you.",
  /** Our side does not answer. The number follows. */
  away: "That did not send. Please write on WhatsApp, or call",
  failed: "That did not send. Your words are still here. Try again, or call",
} as const;
