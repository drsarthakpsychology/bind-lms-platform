import "server-only";
import { createElement } from "react";
import { NotFoundPage } from "@/components/front/pages/not-found-page";
import { PLAIN_CSS } from "@/components/front/styles/plain";
import { BRAND } from "@/lib/brand";
import { frontView, readFacts, type FrontFacts } from "./facts";
import { siteHtml } from "./html";
import { FRONT_LIVE } from "./live";

/**
 * "Page not found" as plain HTML, outside the app's own not-found.tsx: Next.js
 * sends that file with every page of the app, so it must stay small.
 */
export async function notFoundHtml(facts: FrontFacts, now = Date.now()): Promise<string> {
  const { renderToStaticMarkup } = await import("react-dom/server");
  return siteHtml({ path: "/not-found", live: FRONT_LIVE, lost: true, canonical: false, css: PLAIN_CSS, title: `Page not found \u00b7 ${BRAND.shortName}`, description: "This page has moved, or the link is wrong.", nodes: [], body: renderToStaticMarkup(createElement(NotFoundPage, { v: frontView(facts, now) })) });
}

export async function notFoundResponse(): Promise<Response> {
  return new Response(await notFoundHtml(await readFacts()), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" } });
}
