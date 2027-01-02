import "server-only";
import { grows, SITE_CSS } from "@/components/front/styles/site";
import { BRAND } from "@/lib/brand";
import { CANONICAL_ORIGIN } from "@/lib/seo/canonical-host";
import { sharePicture } from "@/components/front/photos";
import { SHARE_IMAGE } from "@/lib/seo/page-meta";
import { jsonLdText } from "@/lib/seo/structured-data";
import { trialPage } from "./live";

/**
 * One whole public page as plain HTML: the homepage (./render.ts) and the pages
 * around it (./pages.ts).
 *
 * Why not a normal page: the shared layout of the app brings about 430 KB
 * (React in the browser, the whole app's styles, four fonts) before the first
 * drawing. These pages need none of it. The parts are React, drawn on the
 * server; the visitor gets words, styles, one font and one small script that is
 * not needed to read, to ask or to send.
 */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
/** Less to send: comments and spaces between rules are for us. */
const tight = (css: string) => grows(css).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/;}/g, "}");

const NO_SCRIPT = ".s-find,.h-else,.p-letter .p-pick,[data-copy],#games{display:none!important}.p-letterText[hidden]{display:block!important}";

/** Words that belong together stay on one line: 11 am, Dr. Sarthak, MD Psychiatry. Only text between tags. */
const glue = (html: string) => html.replace(/>[^<]+/g, (t) => t.replace(/(\d) (am|pm)\b/g, "$1\u00a0$2").replace(/\bDr\. (?=[A-Z])/g, "Dr.\u00a0").replace(/\bSarthak Dave/g, "Sarthak\u00a0Dave").replace(/\bMD Psychiatry/g, "MD\u00a0Psychiatry"));

export function siteHtml(p: { path: string; title: string; description: string; live: boolean; /** The colour of the browser's own bar. */ bar?: string; css?: string; nodes: object[]; body: string; /** Search engines get no address for a trial of the homepage. */ canonical?: boolean; /** An address that is no page: not for search engines, not counted, and a signed-in person stays to read it. */ lost?: boolean }): string {
  const url = `${CANONICAL_ORIGIN}${p.path}`;
  const door = sharePicture();
  const image = door ? (door.startsWith("/") ? `${CANONICAL_ORIGIN}${door}` : door) : `${CANONICAL_ORIGIN}${SHARE_IMAGE.url}`;
  const imageAlt = door ? "The open door of a hospital ward, a psychology class behind it" : SHARE_IMAGE.alt;
  const meta = (k: "name" | "property", name: string, content: string) => `<meta ${k}="${name}" content="${esc(content)}">`;
  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    `<title>${esc(p.title)}</title>`,
    meta("name", "description", p.description),
    meta("name", "robots", p.live && !p.lost ? "index, follow" : "noindex, nofollow"),
    p.canonical === false ? "" : `<link rel="canonical" href="${url}">`,
    meta("name", "theme-color", p.bar ?? "#ffffff"),
    '<link rel="preload" href="/front/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>',
    `<style>${tight(SITE_CSS + (p.css ?? ""))}</style>`,
    // Without a script nothing stands there that needs one, and what a script would switch is simply all there.
    `<noscript><style>${tight(NO_SCRIPT)}</style></noscript>`,
    '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-icon.png"><link rel="manifest" href="/manifest.webmanifest">',
    meta("property", "og:type", "website"), meta("property", "og:site_name", BRAND.name), meta("property", "og:locale", "en_IN"),
    meta("property", "og:title", p.title), meta("property", "og:description", p.description), meta("property", "og:url", url),
    meta("property", "og:image", image), meta("property", "og:image:width", String(SHARE_IMAGE.width)), meta("property", "og:image:height", String(SHARE_IMAGE.height)), meta("property", "og:image:alt", imageAlt),
    meta("name", "twitter:card", "summary_large_image"), meta("name", "twitter:title", p.title), meta("name", "twitter:description", p.description), meta("name", "twitter:image", image),
    `<script type="application/ld+json">${jsonLdText(p.nodes)}</script>`,
  ].join("");
  // Vercel's own visitor and speed counts, as the shared layout has them; the files exist only on Vercel.
  const counts = process.env.VERCEL ? '<script defer src="/_vercel/insights/script.js"></script><script defer src="/_vercel/speed-insights/script.js"></script>' : "";
  return trialPage(`<!doctype html><html lang="en" data-path="${p.path}"${p.live && !p.lost ? ' data-live="1"' : ""}><head>${head}</head><body>${glue(p.body)}<script type="module" src="/front/site.js"></script>${counts}</body></html>`, p.live);
}
