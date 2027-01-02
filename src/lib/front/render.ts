import "server-only";
import { createElement } from "react";
import { Home } from "@/components/front/home";
import { withPhotos, type PhotoPlace } from "@/components/front/photos";
import { HOME_CSS } from "@/components/front/styles/home";
import { leadNode, organizationNode, websiteNode } from "@/lib/seo/structured-data";
import { frontView, MEDIA, readFacts, readMedia, type FrontView, type FrontFacts, type FrontMedia } from "./facts";
import { siteHtml } from "./html";
import { FRONT_LIVE } from "./live";
import { sitePhotos } from "@/lib/site-photos/server";

/** The homepage as one plain HTML page (the reason stands in ./html.ts). */
const TITLE = "Learn Psychology, Practically: internship in Ahmedabad and online | VIBHA";
const DESCRIPTION = "Interview real patients in Ahmedabad, in person. A psychiatrist or a clinical psychologist corrects you. Led by Dr. Sarthak Dave, MD Psychiatry. Online, you join the live weekend discussions. No degree needed.";

export type HomePath = "/" | "/new-home";

/** The school for search engines, with the number and address that stand on the page. */
function school(v: FrontView) {
  const node = organizationNode(DESCRIPTION);
  const same = (v.address ?? "").replace(/\W/g, "").includes(node.address.streetAddress.replace(/\W/g, ""));
  return { ...node, telephone: v.phone.text, contactPoint: { ...node.contactPoint, telephone: v.phone.text }, address: same || !v.address ? node.address : v.address };
}

/** The whole page. Facts and media are given, so a test can draw every state. */
export async function homeHtml(path: HomePath, facts: FrontFacts, media: FrontMedia = MEDIA, now = Date.now(), photos?: PhotoPlace): Promise<string> {
  // Loaded at call time: Next.js refuses a static react-dom/server import in an App Route.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const v = frontView(facts, now);
  const live = path === "/";
  // The questions are marked for search engines once, on /questions (./pages.ts).
  return withPhotos(photos, () => siteHtml({ path: "/", title: TITLE, description: DESCRIPTION, live, canonical: live, bar: "#2b261f", css: HOME_CSS, nodes: [school(v), websiteNode(), leadNode()], body: renderToStaticMarkup(createElement(Home, { v, media })) }));
}

export async function homeResponse(path: HomePath = FRONT_LIVE ? "/" : "/new-home"): Promise<Response> {
  const [facts, media, photos] = await Promise.all([readFacts(), readMedia(), sitePhotos()]);
  return new Response(await homeHtml(path, facts, media, Date.now(), photos), {
    headers: { "Content-Type": "text/html; charset=utf-8", ...(path === "/" ? {} : { "X-Robots-Tag": "noindex, nofollow" }) },
  });
}
