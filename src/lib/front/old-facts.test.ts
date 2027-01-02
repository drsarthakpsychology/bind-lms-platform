import { writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import { DISCIPLINES, DISORDERS, MODULES, THERAPIES, WHO_FOR } from "@/components/home/content";
import { LEARN } from "@/components/front/groups";
import { TEACHERS } from "@/components/front/pages/doctors-page";
import { INSTRUMENTS } from "@/lib/free/tests";
import { CALM_TOOLS } from "@/lib/free/calm";
import { firstFacts, frontView } from "./facts";
import { searchList } from "./search-list";
import { FRONT_PAGES, pageHtml, type FrontPath } from "./pages";
import { homeHtml } from "./render";

/**
 * NOTHING LOST: every fact of the old public website and the page where it
 * stands now, in the words that stand there. What Kavya changed or what is no
 * longer true is in GONE. Kavya, 28 December 2026, 22:46: what the training is not
 * stands only in the answer on RCI (and in the policies); what one learns stands in groups.
 * 2 January 2027: on the homepage each answer is one line; the whole answer stands on its page.
 * 2 January 2027: no counts of content on the public site, so no number of modules, therapies or disciplines.
 * 22:59: every answer short, the answer first. 23:08: hours from 30; a clinical psychologist corrects too. OLD_FACTS_TABLE=<file> also writes the list as a table.
 */
type Page = "/" | FrontPath;
const P = "/psychology-internship", C = "/certificate", F = "/fees", O = "/online", D = "/doctors", S = "/syllabus", Q = "/questions", K = "/colleges", X = "/free", W = "/waitlist";
const FACTS: [old: string, page: Page, ...words: string[]][] = [
  ["Headline (changed by Kavya)", "/", "Learn Psychology, Practically."],
  // Short on the homepage (Kavya, 28 December 2026, 22:59); the long answers stand on /questions, /fees and /doctors.
  ["Quick answer: real patients", "/", "You interview real patients, in Ahmedabad"],
  ["Quick answer: degree", "/", "No degree needed."],
  ["Quick answer: online or in person", "/", "Yes, live. Patients are in person.", "Live discussions every weekend"],
  ["Quick answer: who teaches", "/", "Dr. Sarthak Dave, MD (Psychiatry), leads the teaching."],
  ["Quick answer: cost", "/", "You get your exact fee on WhatsApp."],
  ["3+ months, or a few weeks", Q, "From a few weeks to three months or more"],
  ["Every discipline", S, "Each discipline, and how to run a practice"],
  ["All modules, in order", S, "All modules", "The modules, in order"],
  ["8 teachers, led by a psychiatrist", D, ...TEACHERS.map((t) => t.name)],
  ["90 to 400+ hours (now from 30)", P, "30 to 400 and more"],
  ["5 students in a patient group", P, "You belong to a group of five"],
  ["18 therapies, and how to mix them", S, "Therapies, how each works, and how to mix them", ...THERAPIES.map((t) => t.name)],
  ["2 live discussions every weekend", P, "Two every weekend: Saturday and Sunday"],
  ["1 certificate, signed by a psychiatrist", C, "Dr. Sarthak Dave, MBBS, MD (Psychiatry), signs the certificate"],
  ["Keep: recordings, 3 months", O, "for 3 months from the first day of your batch"],
  ["Keep: Discord community", Q, "Your batch's Discord community"],
  ["Keep: later discussions", Q, "invitations to later VIBHA discussions"],
  ["Keep: own practice", S, "Professional practice"],
  ["Discussions count as hours", P, "The discussions count too"],
  ["Letter depends on conduct", C, "With good conduct through the whole programme"],
  ["Assessed: every week, timed, exam, second try", C, "Every week", "Timed write-ups", "Final exam", "If you do not pass", "Everybody can try again, free"],
  ["What the certificate is not (his decision of 28 December: only here)", Q, "not an RCI recognised qualification, a degree or a licence to practise"],
  ["Patient session, 5 steps", P, "Two of you take the patient", "Full history, mental status examination, assessment", "Three more join the discussion", "You get corrected", "You swap", "Everyone gets equal turns"],
  ["When: weekdays, morning or evening", P, "Weekdays, morning from 11 am or evening from 5 pm"],
  ["How many cases", Q, "More hours, more patients. In person, everyone in your group gets equal turns"],
  ["Who supervises", P, "Dr. Sarthak Dave, MD Psychiatry, and the psychiatrists who teach with him"],
  ["Your college and VIBHA, 6 lines", P, "Read about depression.", "Practise the interview with a real patient.", "A psychiatrist or a clinical psychologist corrects your own plan."],
  ["What one learns, in groups", "/", ...LEARN.map((g) => g.title)],
  ["What one learns, in groups, opened", S, ...LEARN.flatMap((g) => [g.title, g.line, ...g.subs.map((x) => x.text)])],
  ["Disorder picker, 11", S, ...DISORDERS.map((d) => d.name.replace(" & ", " and "))],
  ["Therapy mixer, 3 patients, and one plan with reasons", S, "One plan in full, with the reasons"],
  ["Weekday, 6 steps", P, "You arrive at the clinic", "You write the case sheet", "Then you add the case to your log"],
  ["Weekend, 6 steps", O, "You join the psychiatrist, live", "One patient or one disorder, in depth", "What would you do?", "From years of practice", "As many questions as you want", "You get your assignment"],
  ["Weekend from 8 am", O, "Saturday and Sunday, from 8 am onwards"],
  ["What do you do when, 6", S, "What do you do when", "A patient says they want to die", "A patient asks you for medicines"],
  ["3 games", X, "What do you do?", "Spot the defence", "Match the sign"],
  ["Self-checks", X, ...INSTRUMENTS.map((t) => t.short)],
  ["Calm exercises", X, ...CALM_TOOLS.map((t) => t.title)],
  ["The doctor who saw the patient leads the discussion", D, "The doctor who saw the patient leads it, every time"],
  ["Contact for permission", D, "Chief Operating Officer. Sales and marketing.", "permission from your college"],
  ["Fee depends on", Q, "Your fee fits your college and your hours"],
  ["Exact fee before you decide", F, "He tells you your exact fee, before you decide", "GST is included"],
  ["EMI through the bank", F, "In parts through your bank (EMI)"],
  ["Group discount", F, "Joining together costs less"],
  ["How to join, 3 steps", F, "Write to us", "Talk to Kavya", "Decide, then pay"],
  ["How to join, 3 steps, at the request form", W, "Talk to Kavya", "tells you your exact fee", "Confirm your seat"],
  ["Refund", F, "Fees are not refundable once paid"],
  ["Who can join, 4 kinds", P, ...WHO_FOR.flatMap((w) => [w.title, w.text])],
  ["Colleges: what students get", K, "Direct patient interaction, supervised", "Weekend live discussions with psychiatrists", "psychiatric interview and the mental status examination (MSE), in depth", "Case sheets corrected by a psychiatrist"],
  ["Colleges: certificate and letter", K, "The letter", "The certificate"],
  ["Colleges: partnering", K, "set for each college, by the number of students", "Groups get a discount", "if the bank offers it", "with a batch or on their own", "In person or online"],
  ["7 disciplines and practice", S, ...DISCIPLINES.map((d) => d.name)],
  ["How the weeks unfold", S, "Weeks 1 to 2", "Weeks 15 to 16"],
  ["18 modules", S, ...MODULES.map((m) => m.title.replace(" (throughout)", ""))],
  ["Interview, MSE, medicines, rule out, defences, tests, red flags", S, "The psychiatric interview", "The mental status examination (MSE)", "Common names", "Rule it out first", "Defence mechanisms", "The tests", "Red flags"],
  ["Case sheet", P, "See the finished case sheet"],
  ["One case in 9 steps", P, "Take the history", "Name it, provisionally", "Steps 5 to 9"],
  ["Every disorder ends the same way", S, "Every disorder ends with the same work: a treatment plan, a therapy plan and counselling"],
  ["Question: how big is a batch", Q, "30 to 60 in a batch"],
  ["Question: leave", Q, "In person, up to 2 leaves a month. Ask on WhatsApp."],
  ["Question: medical leave", Q, "Take medical leave", "with a recent medical certificate"],
  ["Question: only the internship", Q, "With a batch, or on its own"],
  ["Question: why medicines", Q, "A prescription tells you the likely diagnosis and what to watch for"],
  ["Question: refund", Q, "No. Fees are not refundable once paid."],
  ["Question: RCI", Q, "not an RCI recognised qualification"],
  ["Question: age", Q, "From 16, with no upper limit. Under 18, a parent or guardian must agree."],
  ["Question: in person without a college", Q, "The patient sessions are open to every student"],
  ["Address, phone, email, WhatsApp", "/", "M2, Mahakant Complex, Ellisbridge, Paldi", "+91 78770 49920", "kavya@vibhapsychology.com", "Write on WhatsApp"],
  ["Policies, login, free tools", "/", "Policies", "Log in", "Free self-checks"],
  ["Internship page: where, start", P, "Mahakant Complex", "Batch 3 enrolment starts in January 2027"],
  ["Internship page: patients are in person only", O, "Patient sessions are in person, in Ahmedabad"],
  ["Request form: a call back with fee and dates", W, "Shall we call you?", "tells you your exact fee", "Batch 3 enrolment starts in January 2027"],
  ["Request form: 16 or over, guardian", W, "You must be 16 or over. Under 18, a parent or guardian must agree"],
  ["Policies: late work, complaints, data, confidentiality", Q, "What if I hand in work late?", "How do I complain?", "What happens with my data?", "May I tell others about a patient?"],
];
/** Not on the new pages, on purpose. */
const GONE: [old: string, why: string, words: RegExp][] = [
  ["Which tests are taught is decided by a poll", "Not in the policies, not in his answers. Out until he confirms it.", /\bpoll\b/i],
  ["Who founded VIBHA, and the CEO and CFO", "Not in the policies, not in his answers. Out until he confirms it.", /co-?founder|\bCEO\b|\bCFO\b|founded/i],
  ["By invitation, Cohort Two, December 2026", "Old or no longer true", /by invitation|Cohort Two|December 2026/i],
  ["Exact hours of the weekend (8 to 10, 8 to 11)", "Kavya: a long span looks tiring, so \"from 8 am onwards\"", /8 to 1[01]\b/],
  ["Stickers and the moving strip; \"Theory ends here\", \"Psychology, practised\"", "Slogans, no facts", /Theory ends here|Psychology, practised/],
  ["At the request form: email, status, message, terms and refund tick", "The form asks for name, phone and how. The refund rule is accepted at payment.", /I accept the Terms/],
];

const NOW = Date.parse("2026-12-28T12:00:00+05:30");
const facts = firstFacts(NOW);
const read = (html: string) =>
  html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/[\s\u00a0]+/g, " ").replace(/ ([.,?])/g, "$1");
const pages = new Map<Page, Promise<string>>();
const text = (p: Page) => (pages.has(p) || pages.set(p, (p === "/" ? homeHtml("/", facts, undefined, NOW) : pageHtml(p, facts, NOW)).then(read)), pages.get(p)!);

describe("nothing of the old website is lost", () => {
  it.each(FACTS)("%s: %s", async (_, page, ...words) => {
    const t = (await text(page)).toLowerCase();
    for (const w of words) expect(t.includes(w.replace(/\s+/g, " ").toLowerCase()), `"${w}" on ${page}`).toBe(true);
  });
  it("counts no content anywhere, also not for search engines; hours, age and group size stay (Kavya, 2 January 2027)", async () => {
    const number = "(?:\\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|sixteen|eighteen)\\+?";
    const counts = new RegExp(`\\b${number} (?:[a-z]+ )?(?:therap(?:y|ies)|modules?|disciplines?|disorders|teachers|games|topics|subjects|self-checks|quizzes)\\b|introduction to \\d|modules? 1 to`, "i");
    expect(["18 therapies", "All 18 modules", "Seven disciplines", "An introduction to 18", "module 1 to 18"].every((x) => counts.test(x))).toBe(true);
    for (const p of ["/", ...Object.keys(FRONT_PAGES)] as Page[]) {
      const html = await (p === "/" ? homeHtml("/", facts, undefined, NOW) : pageHtml(p, facts, NOW));
      expect(html.replace(/<style[\s\S]*?<\/style>/g, "").match(new RegExp(`.{0,40}(?:${counts.source}).{0,20}`, "gi")), p).toBeNull();
    }
    expect(JSON.stringify(searchList(frontView(facts, NOW))).match(counts)).toBeNull();
  });
  it("names what one learns as the fields are called", () => {
    const names: string[] = LEARN.map((g) => g.title);
    for (const n of ["Clinical psychology", "Neuropsychology", "Child psychology", "Geriatric psychology", "Forensic psychology", "Psychopharmacology", "Psychological testing", "Therapies"]) expect(names).toContain(n);
  });
  it("what went away is nowhere", async () => {
    for (const p of ["/", ...Object.keys(FRONT_PAGES)] as Page[]) for (const [old, , words] of GONE) expect(await text(p), `${old} on ${p}`).not.toMatch(words);
  });
});

if (process.env.OLD_FACTS_TABLE)
  writeFileSync(process.env.OLD_FACTS_TABLE, [
    "# Old facts and where they stand now", "Written by src/lib/front/old-facts.test.ts, which checks every line against the drawn pages.", "",
    "| Old fact | Page | Words that stand there |", "|---|---|---|",
    ...FACTS.map(([old, page, ...w]) => `| ${old} | ${page} | ${w.join("; ")} |`), "",
    "## Left out on purpose", "", "| Old | Why |", "|---|---|", ...GONE.map(([old, why]) => `| ${old} | ${why} |`), "",
  ].join("\n"));
