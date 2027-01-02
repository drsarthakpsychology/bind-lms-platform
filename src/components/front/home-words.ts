import type { FrontView } from "@/lib/front/facts";

/**
 * The words of the homepage, short on purpose (Kavya, 28 December 2026, 22:59:
 * "if you do not need extra words, do not use extra words").
 * No price, no long dash; patients and corrections are in person.
 */
/** Under the headline: one sentence (Kavya, 2 January 2027: "least possible words"). */
export const LEAD = ["Real patients in Ahmedabad.", "Or live online."] as const;
export const LED = "Dr. Sarthak Dave, MD (Psychiatry), leads the teaching.";

/** Four places to go, under the first picture. */
export const FIRST = [
  { title: "Patients", text: "You interview them", go: "/psychology-internship" },
  { title: "Certificate", text: "With a letter", go: "/certificate" },
  { title: "Fees and dates", text: "Your exact fee", go: "/fees" },
  { title: "Syllabus", text: "What you learn", go: "/syllabus" },
] as const;

/** You with a patient, in person: one photo and three short lines. */
export const PATIENT = ["You ask the patient.", "A psychiatrist or a clinical psychologist corrects you.", "You write the case."] as const;

/** The two ways to join: three ticks each. */
export const JOIN = [
  { id: "person", title: "In person", points: ["You interview real patients, in Ahmedabad", "Five in a group", "Live discussions every weekend"], go: "/psychology-internship", photo: "645" },
  { id: "online", title: "Online, from anywhere", points: ["Live discussions every weekend", "Assignments with written feedback", "Our app, with the recordings"], go: "/online", photo: "511" },
] as const;

/** The six questions asked first; each answer is one line on a phone. All others: /questions. `ids`: old addresses such as /#faculty still lead to the right one. */
export const answers = (v: FrontView): { q: string; a: string; href: string; ids: string[] }[] => [
  { q: "Will I only watch?", a: "No. You interview, in person.", href: "/psychology-internship", ids: ["programme"] },
  { q: "Who corrects me?", a: "A psychiatrist or a clinical psychologist.", href: "/doctors", ids: ["doctors", "faculty", "safe"] },
  { q: "Will my college accept it?", a: "Yes. So far, every college has.", href: "/certificate", ids: ["college", "hours"] },
  { q: "Can I join online?", a: "Yes, live. Patients are in person.", href: "/online", ids: ["online"] },
  { q: "When does it start?", a: v.full ? `${v.start}. Ask for the next one.` : `${v.start ?? "Ask us for the next start"}.${v.seats ? ` ${v.seats}.` : ""}`, href: "/fees#dates", ids: ["week"] },
  { q: "What does it cost?", a: "You get your exact fee on WhatsApp.", href: "/fees", ids: ["fees"] },
];
