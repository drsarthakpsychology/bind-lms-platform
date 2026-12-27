import "server-only";
import { createElement, type FunctionComponent } from "react";
import { CertificatePage } from "@/components/front/pages/certificate-page";
import { ClinicPage } from "@/components/front/pages/clinic-page";
import { DoctorsPage, TEACHERS } from "@/components/front/pages/doctors-page";
import { FeesPage } from "@/components/front/pages/fees-page";
import { FreePage } from "@/components/front/pages/free-page";
import { OnlinePage } from "@/components/front/pages/online-page";
import { ParentsPage } from "@/components/front/pages/parents-page";
import { QuestionsPage } from "@/components/front/pages/questions-page";
import { SyllabusPage } from "@/components/front/pages/syllabus-page";
import { FEE_CSS } from "@/components/front/styles/fee";
import { questionGroups } from "@/components/front/questions";
import { NAV_CSS } from "@/components/front/styles/nav";
import { PAGES_CSS } from "@/components/front/styles/pages";
import { SHELL_CSS } from "@/components/front/styles/shell";
import { BRAND } from "@/lib/brand";
import { CANONICAL_ORIGIN } from "@/lib/seo/canonical-host";
import { SHARE_IMAGE } from "@/lib/seo/page-meta";
import { breadcrumbNode, internshipCourseNode, jsonLdText, questionsNode, teachersNode, webPageNode } from "@/lib/seo/structured-data";
import { frontView, MEDIA, readFacts, type FrontFacts, type FrontView } from "./facts";
import { FRONT_LIVE, trialPage } from "./live";

/**
 * The pages around the homepage, each as one plain HTML page like the homepage
 * itself (the reason is in ./render.ts: the shared layout of the app brings
 * about 430 KB before the first drawing, and these pages need none of it).
 * One small script, public/front/pages.js, is not needed to read or to write.
 */
type Page = {
  title: string;
  description: string;
  /** The page's name in the path that search engines show. */
  name: string;
  body: FunctionComponent<{ v: FrontView }>;
  css?: string;
  /** Facts for search engines, only those that also stand on the page. */
  nodes?: (path: string, v: FrontView) => object[];
};

const INTERNSHIP = {
  // Title and description stay as they are today: search engines know this page.
  title: "Psychology Internship for Students, Ahmedabad and Online",
  description: "Supervised psychology internship, 90 to 400+ hours. Interview patients in person in Ahmedabad under a psychiatrist, with live online discussions. For students, graduates and anyone curious.",
};

export const FRONT_PAGES = {
  "/psychology-internship": {
    ...INTERNSHIP,
    name: "Psychology internship",
    body: ClinicPage,
    nodes: () => [internshipCourseNode("Supervised psychology internship", INTERNSHIP.description)],
  },
  "/fees": {
    title: "Psychology Internship Fees and Dates",
    description: "What the psychology internship costs, what is included in person and online, refunds, seats and the next start. Get your exact fee on WhatsApp before you decide.",
    name: "Fees and dates",
    body: FeesPage,
    css: FEE_CSS,
  },
  "/certificate": {
    title: "Internship Certificate and Letter for Your College",
    description: "What the certificate and the internship letter say, how you earn them, and a ready message to ask your college. 90 to 400 hours and more. Not an RCI recognised qualification.",
    name: "Certificate and letter",
    body: CertificatePage,
  },
  "/doctors": {
    title: "The Doctors Who Teach Psychology",
    description: "Dr. Sarthak Dave, MD Psychiatry, leads the teaching in Ahmedabad and online, with psychiatrists, a child psychiatrist and other specialists.",
    name: "Doctors",
    body: ({ v }) => createElement(DoctorsPage, { v, photos: MEDIA.doctors }),
    nodes: (path) => [teachersNode(path, TEACHERS)],
  },
  "/syllabus": {
    title: "Clinical Psychology Training: The Full Syllabus",
    description: "All 18 modules: psychiatric interview, mental status examination, disorders, medicines, therapies, tests and reports. Practical clinical psychology training, module by module.",
    name: "Syllabus",
    body: SyllabusPage,
  },
  "/online": {
    title: "Psychology Internship Online, with Live Discussions",
    description: "Join from home: live discussions with psychiatrists every weekend, assignments with feedback, practice cases, and the same certificate and letter. What you get online, and what not.",
    name: "Join online",
    body: OnlinePage,
  },
  "/questions": {
    title: "All Questions about the Psychology Internship",
    description: "Every question about the psychology internship in Ahmedabad and online, with a short answer: patients, fees, certificate, college, doctors, time, safety and the app.",
    name: "All questions",
    body: QuestionsPage,
    // Google shows no question boxes in its results since May 2026, but the marks are still allowed. One page only: the same question is never marked twice.
    nodes: (path, v) => [questionsNode(path, questionGroups(v).flatMap((g) => g.items))],
  },
  "/parents": {
    title: "For Parents: The Psychology Internship",
    description: "What the internship is, who leads it, how students are kept safe, what it costs, what the certificate is and how to reach us.",
    name: "For parents",
    body: ParentsPage,
  },
  "/free": {
    title: "Free mental health self-checks and calm exercises",
    description: "Free, private self-checks used by clinicians (PHQ-9, GAD-7, WHO-5, Big Five personality, self-esteem, adult ADHD screener) plus guided breathing, grounding and muscle relaxation. Nothing you answer is stored.",
    name: "Free tools",
    body: FreePage,
  },
} as const satisfies Record<string, Page>;
export type FrontPath = keyof typeof FRONT_PAGES;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
/** Less to send: comments and spaces between rules are for us. */
const tight = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/;}/g, "}");

function head(path: FrontPath, p: Page, live: boolean, v: FrontView): string {
  const title = `${p.title} \u00b7 ${BRAND.shortName}`;
  const url = `${CANONICAL_ORIGIN}${path}`;
  const image = `${CANONICAL_ORIGIN}${SHARE_IMAGE.url}`;
  const meta = (k: "name" | "property", name: string, content: string) => `<meta ${k}="${name}" content="${esc(content)}">`;
  const nodes = [webPageNode({ path, name: p.title, description: p.description }), ...(p.nodes?.(path, v) ?? []), breadcrumbNode([{ name: p.name, path }])];
  return [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    `<title>${esc(title)}</title>`,
    meta("name", "description", p.description),
    meta("name", "robots", live ? "index, follow" : "noindex, nofollow"),
    `<link rel="canonical" href="${url}">`,
    meta("name", "theme-color", "#fbfaf5"),
    '<link rel="preload" href="/front/fonts/bricolage-display.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="preload" href="/front/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>',
    `<style>${tight(SHELL_CSS + NAV_CSS + PAGES_CSS + (p.css ?? ""))}</style>`,
    '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-icon.png"><link rel="manifest" href="/manifest.webmanifest">',
    meta("property", "og:type", "website"), meta("property", "og:site_name", BRAND.name), meta("property", "og:locale", "en_IN"),
    meta("property", "og:title", title), meta("property", "og:description", p.description), meta("property", "og:url", url),
    meta("property", "og:image", image), meta("property", "og:image:width", String(SHARE_IMAGE.width)), meta("property", "og:image:height", String(SHARE_IMAGE.height)), meta("property", "og:image:alt", SHARE_IMAGE.alt),
    meta("name", "twitter:card", "summary_large_image"), meta("name", "twitter:title", title), meta("name", "twitter:description", p.description), meta("name", "twitter:image", image),
    `<script type="application/ld+json">${jsonLdText(nodes)}</script>`,
  ].join("");
}

/** One whole page. The facts are given, so a test can draw every state. */
export async function pageHtml(path: FrontPath, facts: FrontFacts, now = Date.now(), live = FRONT_LIVE): Promise<string> {
  // Loaded at call time: Next.js refuses a static react-dom/server import in an App Route.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const p: Page = FRONT_PAGES[path];
  const v = frontView(facts, now);
  const body = renderToStaticMarkup(createElement(p.body, { v }));
  const counts = process.env.VERCEL ? '<script defer src="/_vercel/insights/script.js"></script><script defer src="/_vercel/speed-insights/script.js"></script>' : "";
  return trialPage(`<!doctype html><html lang="en" data-path="${path}"${live ? ' data-live="1"' : ""}><head>${head(path, p, live, v)}</head><body>${body}<script type="module" src="/front/pages.js"></script>${counts}</body></html>`, live);
}

export async function pageResponse(path: FrontPath): Promise<Response> {
  return new Response(await pageHtml(path, await readFacts()), {
    headers: { "Content-Type": "text/html; charset=utf-8", ...(FRONT_LIVE ? {} : { "X-Robots-Tag": "noindex, nofollow" }) },
  });
}
