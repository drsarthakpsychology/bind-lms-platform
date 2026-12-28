import type { FrontView } from "@/lib/front/facts";

/**
 * The words of the homepage, short on purpose (Kavya, 28 December 2026, 22:59:
 * "if you do not need extra words, do not use extra words"). What an
 * interviewer does comes from INTERVIEW in src/components/home/content.ts.
 * No price, no long dash; patients and corrections are in person.
 */
export const LED = "Led by Dr. Sarthak Dave.";

/** Three first questions. The person is invented; no illness is named. */
export const HOOK = {
  first: "A person sits down in front of you.",
  ask: "What do you ask first?",
  note: "Tap one.",
  ways: [
    { say: "What brings you here?", back: "Almost. First ask if the person agrees to talk. Then hear the problem in their own words." },
    { say: "When did it start?", back: "Soon. First comes the problem, in the person\u2019s own words." },
    { say: "Is it all right if we talk?", back: "Yes. Privacy and consent come first." },
  ],
  on: "Now with a real patient",
} as const;

/** One session, in person. The picture beside each step: Seats in ./home-seats.tsx. */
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
  { id: "person", title: "In person", text: "You interview real patients, in Ahmedabad.", go: "/psychology-internship", photo: "645" },
  { id: "online", title: "Online", text: "Live every weekend, from anywhere. Patients are in person.", go: "/online", photo: "511" },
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
