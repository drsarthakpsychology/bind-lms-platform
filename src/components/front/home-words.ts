import type { FrontView } from "@/lib/front/facts";

/**
 * The words of the homepage, short on purpose (Kavya, 28 December 2026, 22:59:
 * "if you do not need extra words, do not use extra words"). What an
 * interviewer does comes from INTERVIEW in src/components/home/content.ts.
 * No price, no long dash; patients and corrections are in person.
 */
/** Under the headline: a tagline and one line that says what this is (Kavya, 29 December 2026, 03:22). */
export const LEAD = { tag: "Real patients. Real practice.", text: "In person in Ahmedabad, with a psychiatrist in the room. Or live online, every weekend." } as const;
export const LED = "Dr. Sarthak Dave, MD (Psychiatry), leads the teaching.";

/** Four places to go, under the first picture. */
export const FIRST = [
  { title: "Patients", text: "You interview them, in person", go: "/psychology-internship" },
  { title: "Certificate", text: "With a letter for your college", go: "/certificate" },
  { title: "Fees and dates", text: "Your exact fee, before you decide", go: "/fees" },
  { title: "Syllabus", text: "Everything you learn", go: "/syllabus" },
] as const;

/** One session, in person. */
export const SESSION = [
  { title: "The patient agrees.", text: "Always first." },
  { title: "Two of you ask.", text: "The full history, face to face." },
  { title: "Five of you think.", text: "You agree on one draft plan." },
  { title: "Then you are corrected.", text: "By a psychiatrist or a clinical psychologist." },
  { title: "You write.", text: "Your own case sheet." },
  { title: "You change places.", text: "The next two take the next patient." },
] as const;

/** The two ways to join. */
export const JOIN = [
  { id: "person", title: "In person", points: ["You interview real patients, in Ahmedabad.", "You are five in a group", "A psychiatrist or a clinical psychologist corrects you", "Live discussions every weekend", "Assignments and our app"], go: "/psychology-internship", photo: "645" },
  { id: "online", title: "Online, from anywhere", points: ["Live discussions every weekend", "Assignments with written feedback", "Our app, with the recordings"], go: "/online", photo: "511" },
] as const;

/** Big question, tiny answer. `ids`: old addresses such as /#faculty still lead to the right one. */
export const answers = (v: FrontView): { q: string; a: string; href: string; ids: string[] }[] => [
  { q: "Will I only watch?", a: "No. You interview, in person.", href: "/psychology-internship", ids: ["patients", "programme"] },
  { q: "Who corrects me?", a: "A psychiatrist or a clinical psychologist, in person.", href: "/doctors", ids: ["doctors", "faculty"] },
  { q: "Will my college accept it?", a: "Yes. So far, every college has.", href: "/certificate", ids: ["college"] },
  { q: "Can I join online?", a: "Yes, live every weekend. Patients are in person.", href: "/online", ids: ["online"] },
  { q: "How many hours?", a: "30 to 400 and more.", href: "/certificate", ids: ["hours"] },
  { q: "When does it start?", a: v.full ? `${v.start}. Ask for the next one.` : `${v.start ?? "Ask us for the next start"}.${v.seats ? ` ${v.seats}.` : ""}`, href: "/fees#dates", ids: ["week"] },
  { q: "What does it cost?", a: "Tell us your hours. You get your exact fee on WhatsApp.", href: "/fees", ids: ["fees"] },
  { q: "Is it safe?", a: "In person, a psychiatrist is always in the room.", href: "/parents", ids: ["safe"] },
];
