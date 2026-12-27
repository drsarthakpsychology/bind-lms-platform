import type { FrontView } from "@/lib/front/facts";
import { INCLUDED, SAFE, STEPS } from "./words";

/**
 * THE MAP OF THE WEBSITE: every topic once. The menu, the row of topics on the
 * homepage, "Next" under every page and the places of the picture are all made
 * from this list, so they can never differ.
 *
 * id     its building in the city (public/front/city/play.js); pin: the short word on it
 * href   its own page; home: its part on the homepage
 * facts  what the place says at once; `groups` and `only`: its questions
 */
export type Topic = {
  id: string;
  label: string;
  pin: string;
  line: string;
  art: string;
  href?: string;
  home?: string;
  title: string;
  facts: (v: FrontView) => readonly string[];
  groups?: readonly string[];
  only?: readonly string[];
};

export const TOPICS: readonly Topic[] = [
  { id: "clinic", label: "The clinic", pin: "Real patients", line: "Real patients, and how a day works", art: "t-clinic", href: "/psychology-internship", home: "how", title: "How the clinic works", facts: () => STEPS, groups: ["patients"] },
  { id: "syllabus", label: "What I learn", pin: "Syllabus", line: "18 modules, disorders, therapies, medicines", art: "t-learn", href: "/syllabus", home: "learn", title: "What will I learn?", facts: () => ["18 modules, from the first interview to your final portfolio.", "For every disorder: what it looks like, what to ask, what to rule out, the therapy plan and the red flag.", "18 therapies, and how to combine them.", "The common medicines, and what to watch for. You do not prescribe."], only: ["learn", "disorders", "therapies", "mse", "tests", "why-medicines", "children", "forensic", "hypnotherapy", "order", "assessed", "own-practice"] },
  { id: "week", label: "One week", pin: "One week", line: "Days, times, exams and leave", art: "t-week", home: "week", title: "What does one week look like?", facts: (v) => [v.sessions ? `Patients: weekdays, morning from ${v.sessions.morning} or evening from ${v.sessions.evening} onwards.` : "Patients: weekdays, morning or evening.", "Live discussions: Saturday and Sunday, from 8 am onwards.", "The app: any day, when you like."], groups: ["time"] },
  { id: "online", label: "Online", pin: "Online", line: "What you get from home, and what not", art: "t-online", href: "/online", home: "online", title: "Can I join online?", facts: () => [...INCLUDED.online.map((x) => (x === "The app" ? "Our app, with practice cases and recordings" : x)), "The same certificate and letter. They say that you joined online.", "You do not meet patients online."], groups: ["online"] },
  { id: "fees", label: "Get my fee", pin: "Get my fee", line: "Your exact fee, the start and the seats", art: "t-fees", href: "/fees", home: "fees", title: "What does it cost, and when?", facts: (v) => ["Your fee depends on your college, your hours, and in person or online.", "You get your exact fee, including GST, before you decide.", "Fees are not refundable once paid.", ...(v.start ? [`${v.start}.`] : [])], groups: ["fees"] },
  { id: "certificate", label: "Certificate", pin: "Certificate", line: "The letter, hours, and your college", art: "t-certificate", href: "/certificate", home: "college", title: "Will my college accept it?", facts: () => ["So far, our students' colleges have accepted our internship letter. Ask yours before you pay.", "The certificate is signed by Dr. Sarthak Dave, MD Psychiatry.", "The letter says your name, your dates, your hours and what you did.", "It is not an RCI recognised qualification, a degree or a licence to practise."], groups: ["college"] },
  { id: "doctors", label: "Doctors", pin: "Doctors", line: "Who teaches and who corrects you", art: "t-doctors", href: "/doctors", home: "doctors", title: "Who teaches me?", facts: () => ["Dr. Sarthak Dave, MD Psychiatry, leads the teaching and supervises the patient sessions.", "More psychiatrists, a child psychiatrist, a hypnotherapist and a mindfulness teacher teach too.", "Every case discussion is led by the doctor who saw the patient."], only: ["who-teaches", "corrects", "who-supervises", "whose", "runs"] },
  { id: "parents", label: "Is it safe?", pin: "For parents", line: "For you, and to show your parents", art: "t-safety", href: "/parents", home: "safe", title: "Is it safe?", facts: () => SAFE, groups: ["safety"] },
  { id: "free", label: "Try one now", pin: "Try one", line: "A question, games, free self-checks", art: "t-try", href: "/free", home: "try", title: "Try one now", facts: () => ["One practice question, right here on this page.", "Three small games: What do you do, Spot the defence, Match the sign.", "Free self-checks and calm exercises. No sign-up. Your answers stay on your phone."], only: ["try-free", "self-check", "practise", "app", "phone"] },
  { id: "questions", label: "All questions", pin: "All questions", line: "Every answer, with search", art: "t-questions", href: "/questions", home: "questions", title: "All questions", facts: () => [], groups: ["me", "after"] },
  { id: "contact", label: "Write or call us", pin: "Contact", line: "WhatsApp, phone, address", art: "t-contact", home: "ask", title: "Write or call us", facts: (v) => [`Phone: ${v.phone.text}. Kavya answers you himself.`, "Email: admin@vibhapsychology.com", ...(v.address ? [v.address] : [])], only: ["talk-first", "call", "for-colleges", "permission", "complaint"] },
];
/** The most important first: when there is little room, the city shows the first words only. */
export const PINS = ["clinic", "fees", "questions", "certificate", "syllabus", "online", "doctors", "parents", "contact", "free", "week"] as const;
export const topic = (id: string) => TOPICS.find((t) => t.id === id)!;
/** Where a topic opens when somebody is not on the homepage. */
export const topicHref = (t: Topic) => t.href ?? `/#${t.home}`;

/** What the way back is called. */
export const BACK = "Back to the city";

/** "Next" goes through the pages in this order, and round again. */
const WAY = ["clinic", "syllabus", "online", "fees", "certificate", "doctors", "parents", "questions", "free"] as const;
export function nextOf(path: string): Topic | null {
  const i = WAY.findIndex((id) => topic(id).href === path);
  return i < 0 ? null : topic(WAY[(i + 1) % WAY.length]!);
}
