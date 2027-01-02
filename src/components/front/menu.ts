import { feeText, seatText } from "../../../public/front/fee.js";
import type { FrontView } from "@/lib/front/facts";

/**
 * THE ONE LIST OF PAGES. The menu, the laptop bar, the bottom, the small word
 * above a title, "Next" and the links in answers all read it, so a page has one
 * name everywhere.
 * word  its name; ask: the visitor's question, the title of the page
 * line  what one finds there; next: where one goes on; wa: its own message
 */
type Item = { href: string; word: string; ask: string; line: string; next: string; wa?: string };

export const MENU = [
  { href: "/fees", word: "Fees and dates", ask: "What does it cost?", line: "Your exact fee, the start, how to pay", next: "/certificate" },
  { href: "/psychology-internship", word: "Patients", ask: "Will I only watch?", line: "How a day with a patient works, in person", next: "/fees" },
  { href: "/class", word: "In class", ask: "What happens in class?", line: "Our students ask, present, discuss", next: "/psychology-internship" },
  { href: "/certificate", word: "Certificate", ask: "Will my college accept it?", line: "The certificate, the letter, the hours", next: "/fees" },
  { href: "/online", word: "Online", ask: "Can I join online?", line: "What you get from home", next: "/certificate" },
  { href: "/doctors", word: "Doctors", ask: "Who corrects me?", line: "Who leads, who teaches", next: "/psychology-internship" },
  { href: "/syllabus", word: "Syllabus", ask: "What will I learn?", line: "What you learn, group by group", next: "/psychology-internship" },
  { href: "/parents", word: "For parents", ask: "Is it safe?", line: "Safety, who leads, whom to call", next: "/doctors", wa: "Hi VIBHA, I am a parent. My question is " },
  { href: "/colleges", word: "For colleges", ask: "Can you take our students?", line: "Send us your students", next: "/syllabus", wa: "Hi VIBHA, I write for a college.\nCollege: \nNumber of students: \nHours for each student: " },
  { href: "/questions", word: "All questions", ask: "What do you want to know?", line: "Every answer, with search", next: "/fees" },
] as const satisfies readonly Item[];

/** Smaller, below the list. With the ten above these are twelve, so 2, 3, 4 or 6 columns at the bottom are always full; the policies stand there with the contact lines. */
export const ALSO = [
  { href: "/free", word: "Free self-checks" },
  { href: "/app", word: "The app" },
] as const;
export const POLICIES = { href: "/policies", word: "Policies" } as const;

const items: readonly Item[] = MENU;
export const page = (href: string): Item | undefined => items.find((x) => x.href === href);
/** After the free help page nothing is sold: it leads on to who can help. */
const WHO_TO_SEE: Item = { href: "/free/help", word: "Who to see", ask: "Psychologist, psychiatrist or counsellor?", line: "", next: "/free" };
const CHECK_IN: Item = { href: "/free", word: "Free self-checks", ask: "Check in with yourself. Then breathe.", line: "", next: "/free/help" };
export const nextOf = (href: string): Item | undefined => (href === "/free/help" ? CHECK_IN : /^\/free(\/|$)/.test(href) ? WHO_TO_SEE : page(page(href)?.next ?? (href === "/waitlist" ? "/fees" : "")));

/** Pages with one job of their own: whoever writes from there asks for help, not for a seat. */
const CANNOT = "Hi VIBHA, I cannot log in. Please send me a link. My name is ";
const HELP: Record<string, string> = { "/login": CANNOT, "/forgot-password": CANNOT, "/setup": CANNOT, "/set-password": CANNOT };
const PLAIN = /^\/(verify|delete-account|policies|app|not-found)$/;

/** What the WhatsApp button of a page writes. On /fees public/front/fee.js puts the chosen things in. */
export const messageOf = (href: string, v: FrontView): string => page(href)?.wa ?? HELP[href] ?? (PLAIN.test(href) ? "Hi VIBHA, my question is: " : href === "/fees" ? feeText(v.batch, [-1, -1, -1]) : seatText(v.batch));
