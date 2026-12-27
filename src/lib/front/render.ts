import "server-only";
import { createElement } from "react";
import { Home } from "@/components/front/home";
import { PICTURE } from "@/components/front/hero-picture";
import { HOME_CSS } from "@/components/front/styles/home";
import { FEE_CSS } from "@/components/front/styles/fee";
import { LEARN_CSS } from "@/components/front/styles/learn";
import { SHELL_CSS } from "@/components/front/styles/shell";
import { QUESTIONS, rooms } from "@/components/front/words";
import { BRAND } from "@/lib/brand";
import { CANONICAL_ORIGIN } from "@/lib/seo/canonical-host";
import { SHARE_IMAGE } from "@/lib/seo/page-meta";
import { faqNode, jsonLdText, leadNode, organizationNode, websiteNode } from "@/lib/seo/structured-data";
import { frontView, MEDIA, readFacts, readMedia, type FrontView, type FrontFacts, type FrontMedia } from "./facts";
import { FRONT_LIVE } from "./live";

/**
 * The homepage as one plain HTML page.
 *
 * Why not a normal page: the shared layout of the app brings about 430 KB
 * (React in the browser, the whole app's styles, four fonts) before the first
 * drawing. This page needs none of it. The parts are React, drawn on the
 * server; the visitor gets words, styles and two small fonts, and one small
 * script that is not needed to read, to ask or to send.
 */
const TITLE = "Learn Psychology, Practically: internship in Ahmedabad and online | VIBHA";
const DESCRIPTION = "Interview real patients in Ahmedabad and a psychiatrist corrects you. Led by Dr. Sarthak Dave, MD Psychiatry. Online, you join the live weekend discussions. No degree needed.";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
/** Less to send: comments and spaces between rules are for us. */
const tight = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/;}/g, "}");
const CSS = tight(SHELL_CSS + HOME_CSS + LEARN_CSS + FEE_CSS + PICTURE.css);

export type HomePath = "/" | "/new-home";

/** The school for search engines, with the number and address that stand on the page. */
function school(v: FrontView) {
  const node = organizationNode(DESCRIPTION);
  const same = (v.address ?? "").replace(/\W/g, "").includes(node.address.streetAddress.replace(/\W/g, ""));
  return { ...node, telephone: v.phone.text, contactPoint: { ...node.contactPoint, telephone: v.phone.text }, address: same || !v.address ? node.address : v.address };
}

function head(path: HomePath, v: FrontView): string {
  const live = path === "/";
  const url = `${CANONICAL_ORIGIN}/`;
  const image = `${CANONICAL_ORIGIN}${SHARE_IMAGE.url}`;
  const meta = (k: "name" | "property", name: string, content: string) => `<meta ${k}="${name}" content="${esc(content)}">`;
  return [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    `<title>${esc(TITLE)}</title>`,
    meta("name", "description", DESCRIPTION),
    meta("name", "robots", live ? "index, follow" : "noindex, nofollow"),
    live ? `<link rel="canonical" href="${url}">` : "",
    meta("name", "theme-color", "#fbfaf5"),
    '<link rel="preload" href="/front/fonts/bricolage-display.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="preload" href="/front/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>',
    // The opening plays once a day: known before the first drawing, so the door never closes again.
    '<script>try{if(localStorage.getItem("vibha-opening")===new Date().toDateString())document.documentElement.classList.add("still")}catch(e){}</script>',
    `<style>${CSS}</style>`,
    '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-icon.png"><link rel="manifest" href="/manifest.webmanifest">',
    meta("property", "og:type", "website"), meta("property", "og:site_name", BRAND.name), meta("property", "og:locale", "en_IN"),
    meta("property", "og:title", TITLE), meta("property", "og:description", DESCRIPTION), meta("property", "og:url", url),
    meta("property", "og:image", image), meta("property", "og:image:width", String(SHARE_IMAGE.width)), meta("property", "og:image:height", String(SHARE_IMAGE.height)), meta("property", "og:image:alt", SHARE_IMAGE.alt),
    meta("name", "twitter:card", "summary_large_image"), meta("name", "twitter:title", TITLE), meta("name", "twitter:description", DESCRIPTION), meta("name", "twitter:image", image),
    `<script type="application/ld+json">${jsonLdText([school(v), websiteNode(), leadNode(), faqNode(QUESTIONS)])}</script>`,
  ].join("");
}

/** The whole page. Facts and media are given, so a test can draw every state. */
export async function homeHtml(path: HomePath, facts: FrontFacts, media: FrontMedia = MEDIA, now = Date.now()): Promise<string> {
  // Loaded at call time: Next.js refuses a static react-dom/server import in an App Route.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const v = frontView(facts, now);
  const body = renderToStaticMarkup(createElement(Home, { v, media }));
  const data = JSON.stringify({ cohort: v.batch, seats: null, rooms: rooms(v).map(({ id, q, a }) => ({ id, q, a })) }).replace(/</g, "\\u003c");
  // Vercel's own visitor and speed counts, as the shared layout has them; the files exist only on Vercel.
  const counts = process.env.VERCEL ? '<script defer src="/_vercel/insights/script.js"></script><script defer src="/_vercel/speed-insights/script.js"></script>' : "";
  return `<!doctype html><html lang="en" data-picture="${PICTURE.name}"${path === "/" ? ' data-live="1"' : ""}><head>${head(path, v)}</head><body>${body}<script type="application/json" id="front-facts">${data}</script><script type="module" src="/front/page.js"></script>${counts}</body></html>`;
}

export async function homeResponse(path: HomePath = FRONT_LIVE ? "/" : "/new-home"): Promise<Response> {
  return new Response(await homeHtml(path, ...(await Promise.all([readFacts(), readMedia()]))), {
    headers: { "Content-Type": "text/html; charset=utf-8", ...(path === "/" ? {} : { "X-Robots-Tag": "noindex, nofollow" }) },
  });
}
