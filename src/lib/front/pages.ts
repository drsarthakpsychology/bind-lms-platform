import "server-only";
import { createElement, type FunctionComponent } from "react";
import { CallPage } from "@/components/front/pages/call-page";
import { CertificatePage } from "@/components/front/pages/certificate-page";
import { ClassPage } from "@/components/front/pages/class-page";
import { ClinicPage } from "@/components/front/pages/clinic-page";
import { CollegesPage } from "@/components/front/pages/colleges-page";
import { DoctorsPage, TEACHERS } from "@/components/front/pages/doctors-page";
import { FeesPage } from "@/components/front/pages/fees-page";
import { FreePage } from "@/components/front/pages/free-page";
import { OnlinePage } from "@/components/front/pages/online-page";
import { ParentsPage } from "@/components/front/pages/parents-page";
import { QuestionsPage } from "@/components/front/pages/questions-page";
import { SyllabusPage } from "@/components/front/pages/syllabus-page";
import { CALL_CSS } from "@/components/front/styles/call";
import { CLASS_CSS } from "@/components/front/styles/class";
import { FEE_CSS } from "@/components/front/styles/fee";
import { FREE_CSS } from "@/components/front/styles/free";
import { PATIENTS_CSS } from "@/components/front/styles/patients";
import { page } from "@/components/front/menu";
import { questionGroups } from "@/components/front/questions";
import { BRAND } from "@/lib/brand";
import { breadcrumbNode, internshipCourseNode, questionsNode, teachersNode, webPageNode } from "@/lib/seo/structured-data";
import { frontView, readFacts, type FrontFacts, type FrontView } from "./facts";
import { siteHtml } from "./html";
import { withPhotos, type PhotoPlace } from "@/components/front/photos";
import { sitePhotos } from "@/lib/site-photos/server";
import { FRONT_LIVE } from "./live";

/**
 * The pages around the homepage, each as one plain HTML page (the reason stands
 * in ./html.ts). How a page is made: src/components/front/README.md.
 */
type Page = {
  title: string;
  description: string;
  /** Its name for search engines, when it is not in the menu or the menu word would mislead them. */
  word?: string;
  body: FunctionComponent<{ v: FrontView }>;
  css?: string;
  /** Facts for search engines, only those that also stand on the page. */
  nodes?: (path: string, v: FrontView) => object[];
};

const INTERNSHIP = {
  // The title stays as it is today: search engines know this page.
  title: "Psychology Internship for Students, Ahmedabad and Online",
  description: "Supervised psychology internship, 30 to 400+ hours. In person in Ahmedabad, you interview patients under a psychiatrist. Live online discussions. For students and graduates.",
};

export const FRONT_PAGES = {
  "/psychology-internship": {
    ...INTERNSHIP,
    // "Patients" in a search result would look like a page for people who seek treatment.
    word: "Internship",
    body: ClinicPage,
    css: PATIENTS_CSS,
    nodes: () => [internshipCourseNode("Supervised psychology internship", INTERNSHIP.description)],
  },
  "/fees": {
    title: "Psychology Internship Fees and Dates",
    description: "What the psychology internship costs, what is included in person and online, refunds, seats and the next start. Get your exact fee on WhatsApp before you decide.",
    body: FeesPage,
    css: FEE_CSS,
  },
  "/certificate": {
    title: "Internship Certificate and Letter for Your College",
    description: "What the certificate and the internship letter say, how you earn them, and a ready message to ask your college. 30 to 400 hours and more, in person or online.",
    body: CertificatePage,
  },
  "/class": {
    title: "Inside a Psychology Class: Pictures of Our Students",
    description: "What happens in class at VIBHA School of Psychology, Ahmedabad: students ask, present and discuss, with psychiatrists. Pictures from our classes and talks.",
    body: ClassPage,
    css: CLASS_CSS,
  },
  "/doctors": {
    title: "The Doctors Who Teach Psychology",
    description: "Dr. Sarthak Dave, MD Psychiatry, leads the teaching in Ahmedabad and online, with psychiatrists, a child psychiatrist and other specialists.",
    body: DoctorsPage,
    nodes: (path) => [teachersNode(path, TEACHERS)],
  },
  "/syllabus": {
    title: "Clinical Psychology Training: The Full Syllabus",
    description: "What you learn, group by group: clinical, child and neuropsychology, older people, testing, therapies, medicines, families, forensic psychology and reports. 18 modules of practical training.",
    body: SyllabusPage,
  },
  "/online": {
    title: "Psychology Internship Online, with Live Discussions",
    description: "Join from home: live discussions with psychiatrists every weekend, assignments with feedback, practice cases, and the same certificate and letter. What you get from home, and how it works.",
    body: OnlinePage,
  },
  "/questions": {
    title: "All Questions about the Psychology Internship",
    description: "Every question about the psychology internship in Ahmedabad and online, with a short answer: patients, fees, certificate, college, doctors, time, safety and the app.",
    body: QuestionsPage,
    // Google shows no question boxes in its results since May 2026, but the marks are still allowed. One page only: the same question is never marked twice.
    nodes: (path, v) => [questionsNode(path, questionGroups(v).flatMap((g) => g.items))],
  },
  "/parents": {
    title: "For Parents: The Psychology Internship",
    description: "What the internship is, who leads it, how students are kept safe, what it costs, what the certificate is and how to reach us.",
    body: ParentsPage,
  },
  "/colleges": {
    title: "For Colleges: Supervised Psychology Internships",
    description: "Send your psychology students: supervised patient interviews in person in Ahmedabad, or live discussions online. What they get and whom to call.",
    body: CollegesPage,
  },
  "/waitlist": {
    // The address of every older "Request an invitation" link: both names, so that nobody thinks it is another page.
    title: "Ask for a Call, Request an Invitation",
    description: "Ask to join VIBHA School of Psychology: practical psychology training and supervised internship in Ahmedabad and online. We call you back with your fee and dates.",
    word: "Ask for a call",
    body: CallPage,
    css: CALL_CSS,
  },
  "/free": {
    title: "Free mental health self-checks and calm exercises",
    description: "Free, private self-checks used by clinicians (PHQ-9, GAD-7, WHO-5, Big Five personality, self-esteem, adult ADHD screener) plus guided breathing, grounding and muscle relaxation. Nothing you answer is stored.",
    word: "Free self-checks",
    body: FreePage,
    css: FREE_CSS,
  },
} as const satisfies Record<string, Page>;
export type FrontPath = keyof typeof FRONT_PAGES;

/** One whole page. The facts are given, so a test can draw every state. */
export async function pageHtml(path: FrontPath, facts: FrontFacts, now = Date.now(), live = FRONT_LIVE, photos?: PhotoPlace): Promise<string> {
  // Loaded at call time: Next.js refuses a static react-dom/server import in an App Route.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const p: Page = FRONT_PAGES[path];
  const v = frontView(facts, now);
  const name = "word" in p && p.word ? p.word : page(path)!.word;
  return withPhotos(photos, () => siteHtml({
    path, live, css: p.css, title: `${p.title} \u00b7 ${BRAND.shortName}`, description: p.description,
    nodes: [webPageNode({ path, name: p.title, description: p.description }), ...(p.nodes?.(path, v) ?? []), breadcrumbNode([{ name, path }])],
    body: renderToStaticMarkup(createElement(p.body, { v })),
  }));
}

export async function pageResponse(path: FrontPath): Promise<Response> {
  const [facts, photos] = await Promise.all([readFacts(), sitePhotos()]);
  return new Response(await pageHtml(path, facts, Date.now(), FRONT_LIVE, photos), {
    headers: { "Content-Type": "text/html; charset=utf-8", ...(FRONT_LIVE ? {} : { "X-Robots-Tag": "noindex, nofollow" }) },
  });
}
