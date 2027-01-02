import { existsSync, readdirSync } from "node:fs";
import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import { frontRoutes } from "./src/lib/front/live";

/** The pictures of the public website on a developer's computer. The real website takes them from the storage (src/lib/site-photos), never from here. */
function photosHere(dir = "public/front/photos"): string {
  const files = new Set(existsSync(dir) ? readdirSync(dir) : []);
  const whole = [...files].filter((f) => f.endsWith("-s.webp") && files.has(f.replace("-s.webp", "-l.webp"))).map((f) => f.slice(0, -7));
  return whole.flatMap((id) => (files.has(`${id}-m.webp`) ? [id, `${id}-m`] : [id])).sort().join(",");
}

const PHOTOS_HERE = process.env.NODE_ENV === "production" ? "" : photosHere();

const nextConfig: NextConfig = {
  // Looked up once, when building: afterwards the server does not have the public folder.
  env: { FRONT_PHOTOS_HERE: PHOTOS_HERE },
  // Don't advertise the framework (audit finding #8 — minor fingerprint leak).
  poweredByHeader: false,
  // The case PDF check (src/lib/clinic/papers/look-inside.ts) reads text with pdf.js: loaded as it is, not bundled.
  serverExternalPackages: ["pdfjs-dist"],
  // One id per deployment. A tab opened before a deploy then reloads on its
  // next page change instead of calling Server Actions that no longer exist
  // ("Failed to find Server Action", hundreds a week in the Vercel logs, most
  // from lecture pages, each one a lost save). With Vercel Skew Protection on,
  // Vercel sets NEXT_DEPLOYMENT_ID itself and old tabs keep working outright.
  deploymentId: process.env.NEXT_DEPLOYMENT_ID || process.env.VERCEL_DEPLOYMENT_ID || undefined,
  // Hide the dev-mode "Activity" floating indicator. In dev it sits at the
  // bottom-left corner and intercepts pointer events over real UI (e.g. the
  // session composer's "Use voice" button) — dev-only, and a genuine
  // interaction hazard, not just a test issue.
  devIndicators: false,
  // A handful of routes read repo JSON at request time via readFileSync
  // (not import) — the psychopharm knowledge base and the case-library
  // corpus. @vercel/nft's static trace usually resolves
  // `readFileSync(join(process.cwd(), "literal/path"))`, but the docs are
  // explicit that this isn't guaranteed. Named explicitly so a build
  // never silently ships a route that 500s or empties on first request.
  outputFileTracingIncludes: {
    "/practice/library": ["scripts/corpus/normalised/**/*"],
    "/tools/psychopharm/*": ["docs/psychopharm/**/*"],
    "/admin/psychopharm/editor/*": ["docs/psychopharm/**/*"],
    "/api/psychopharm/*": ["docs/psychopharm/**/*"],
    "/study/reference": ["docs/psychopharm/**/*"],
    "/study/reference/*": ["docs/psychopharm/**/*"],
    // The policy pages read content/policies/*.md at build/revalidate time via
    // readFileSync — trace the files so the serverless output keeps them.
    "/policies/*": ["content/policies/**/*"],
  },
  // Tree-shake these to their used exports (lucide icons, motion, radix all
  // export far more than any page imports). Shrinks the shared client chunk.
  experimental: {
    optimizePackageImports: ["lucide-react", "motion", "radix-ui"],
    // A tap with no network waits and retries when the connection returns,
    // instead of dropping the student onto the browser's "no internet" page.
    // Server Actions wait the same way. The save note (components/save)
    // reads the same signal and says the student is offline.
    // Off until it is tried on a preview build: with it on, every Server Action
    // waits silently while offline instead of failing with its message.
    useOffline: false,
  },
  async rewrites() {
    // The new website at the old addresses, once src/lib/front/live.ts says so.
    // Last of all, an address that is no page: the "Page not found" of the website (src/app/site/not-found/route.ts).
    return { beforeFiles: frontRoutes().rewrites, afterFiles: [], fallback: [{ source: "/:path((?!api/|_next/|front/).*)", destination: "/site/not-found" }] };
  },
  async redirects() {
    return [
      ...frontRoutes().redirects,
      {
        // The primary CTA routes to /waitlist; any previously shared link to
        // the old route keeps working via this redirect.
        source: "/enquire",
        destination: "/waitlist",
        permanent: false,
      },
      // The short address people type or guess for the internship page.
      { source: "/:page(internship|internships)", destination: "/psychology-internship", permanent: true },
      { source: "/training", destination: "/psychology-internship", permanent: false },
      // Policy deep-links: the likely-guessed URLs must never 404 — they all
      // land on the canonical /policies/* route (permanent so links keep
      // working as consumers and email templates migrate).
      { source: "/privacy", destination: "/policies/privacy", permanent: true },
      { source: "/privacy-policy", destination: "/policies/privacy", permanent: true },
      { source: "/terms", destination: "/policies/terms", permanent: true },
      { source: "/terms-and-conditions", destination: "/policies/terms", permanent: true },
      { source: "/refund-policy", destination: "/policies/refund", permanent: true },
      // Gone on 23 Dec 2026: the class wall and the points shop.
      { source: "/wall", destination: "/doubts", permanent: false },
      { source: "/leaderboard/shop", destination: "/leaderboard", permanent: false },
      // Learning moved out of Practice: Notes live at /study, games at /games.
      // Old links keep working (query strings such as ?domain= are kept).
      { source: "/study/activities", destination: "/practise", permanent: false },
      { source: "/study/play", destination: "/prep/smart/play", permanent: false },
      { source: "/study/coach", destination: "/games/quiz", permanent: false },
      { source: "/study/progress", destination: "/progress", permanent: false },
      { source: "/practice/learn", destination: "/practise", permanent: false },
      { source: "/practice/learn/play", destination: "/prep/smart/play", permanent: false },
      { source: "/practice/learn/coach", destination: "/games/quiz", permanent: false },
      { source: "/practice/learn/progress", destination: "/progress", permanent: false },
      // The five games (23 Dec 2026): each merged tool's address opens the game
      // that holds its questions now, on its own topic. One hop, and the rest
      // of the query string is kept.
      { source: "/practice", destination: "/practise", permanent: false },
      { source: "/games", destination: "/practise", permanent: false },
      { source: "/games/rx", destination: "/games/quiz?topic=medicines", permanent: false },
      { source: "/games/:tool(sort|comorbid)", destination: "/games/quiz?topic=apart", permanent: false },
      { source: "/:place(practice|games|study)/terms", destination: "/games/quiz?topic=words", permanent: false },
      { source: "/practice/learn/terms", destination: "/games/quiz?topic=words", permanent: false },
      { source: "/practice/landmark", destination: "/games/quiz?topic=famous", permanent: false },
      { source: "/practice/ethics", destination: "/practice/scenarios?topic=law", permanent: false },
      { source: "/practice/out-of-depth", destination: "/practice/scenarios?topic=refer", permanent: false },
      { source: "/practice/two-minute-clinic", destination: "/practice/detective?topic=patient", permanent: false },
      { source: "/prep/smart", destination: "/revise", permanent: false },
      { source: "/prep/smart/revise", destination: "/revise", permanent: false },
      { source: "/prep/:list(wrong|review)", destination: "/revise", permanent: false },
      { source: "/prep/smart/:tool(coach|quizzes)", destination: "/games/quiz", permanent: false },
      { source: "/games/revise", destination: "/revise", permanent: false },
      { source: "/games/:tool(coach|quizzes)", destination: "/games/quiz", permanent: false },
      { source: "/games/play", destination: "/prep/smart/play", permanent: false },
      // Older addresses of the games that kept their page.
      { source: "/games/:tool(daily|detective|scenarios)", destination: "/practice/:tool", permanent: false },
      { source: "/study/:tool(detective|scenarios)", destination: "/practice/:tool", permanent: false },
      { source: "/practice/learn/:tool(detective|scenarios)", destination: "/practice/:tool", permanent: false },
      { source: "/practice/notes", destination: "/study/notes", permanent: false },
      { source: "/practice/notes/:id", destination: "/study/notes/:id", permanent: false },
      // Pages that only sent people on (23 Dec 2026). The page files are gone; bookmarks,
      // sent emails and notices still land in the right place, query string kept.
      { source: "/today", destination: "/dashboard", permanent: false },
      { source: "/games/progress", destination: "/progress", permanent: false },
      // My journey is the top of My progress.
      { source: "/journey", destination: "/progress", permanent: false },
      { source: "/:place(games|practice)/leaderboard", destination: "/leaderboard", permanent: false },
      { source: "/leaderboard/overall", destination: "/leaderboard", permanent: false },
      { source: "/practice/modules", destination: "/courses", permanent: false },
      { source: "/practice/:tool(rounds|decode|tutor)", destination: "/practise", permanent: false },
      { source: "/prep/:tool(goal|diagnostic)", destination: "/prep", permanent: false },
      { source: "/prep/practice/:subject", destination: "/prep/:subject", permanent: false },
      { source: "/prep/:subject/long", destination: "/prep/long?subject=:subject", permanent: false },
      { source: "/prep/:subject/long/:topic/:id", destination: "/prep/written/long/:id", permanent: false },
      { source: "/study/reference", has: [{ type: "query", key: "kind", value: "disorder" }], destination: "/study/notes?type=criteria", permanent: false },
      { source: "/study/reference", has: [{ type: "query", key: "kind", value: "medicine" }], destination: "/study/notes?type=pharm", permanent: false },
      { source: "/study/reference", has: [{ type: "query", key: "kind", value: "term" }], destination: "/study/notes?type=term", permanent: false },
      { source: "/study/reference", destination: "/study/notes", permanent: false },
      // The placement quiz was turned down and never shown.
      { source: "/study/placement", destination: "/study", permanent: false },
      { source: "/tools/psychopharm", destination: "/practice/medicines", permanent: false },
      // Skills passport, supervision hours, the weekly check-in and peer role-play were never
      // opened to students. My record is the one page of what a student has done.
      { source: "/practice/:tool(check-in|supervision|passport)", destination: "/me/record", permanent: false },
      { source: "/:page(passport|record)", destination: "/me/record", permanent: false },
      { source: "/practice/role-play", destination: "/practise", permanent: false },
      // The same for the admin side. /admin/modules published a list no student page
      // reads; /admin/cards checked cards for the retired Rounds tool.
      { source: "/admin/achievements", destination: "/admin/credentials/types", permanent: false },
      { source: "/admin/activity/:id", destination: "/admin/students/:id?tab=activity", permanent: false },
      { source: "/admin/clinic/trackers/:id", destination: "/admin/students/:id?tab=clinic", permanent: false },
      { source: "/admin/cohorts/student/:id", destination: "/admin/students/:id?tab=access", permanent: false },
      { source: "/admin/clinic/leave", destination: "/admin/clinic/requests#leave", permanent: false },
      { source: "/admin/roster", destination: "/admin/students/logins", permanent: false },
      { source: "/admin/:page(calibration|idioms|corpus|modules|cards)", destination: "/admin/courses", permanent: false },
      { source: "/admin/corpus/dictate", destination: "/admin/courses", permanent: false },
      // The admin pages of those tools. AI patient sessions are at /admin/sim-review.
      { source: "/admin/:page(triage|supervision)", destination: "/admin/submissions", permanent: false },
      { source: "/admin/checkins", destination: "/admin/pulse", permanent: false },
    ];
  },
  async headers() {
    // Production drops 'unsafe-eval' (only dev's fast-refresh needs it) —
    // hardening the CSP per the security scan. 'unsafe-inline' stays for
    // script-src (Next.js RSC hydration payloads) and style-src (the design
    // system's runtime CSS); removing those requires a full nonce setup.
    const isProd = process.env.NODE_ENV === "production";
    const scriptSrc = isProd ? "'self' 'unsafe-inline'" : "'self' 'unsafe-inline' 'unsafe-eval'";
    return [
      {
        // Hashed build assets (JS/CSS/font chunks) are immutable — a year-long
        // cache makes repeat visits avoid the revalidation round-trip. Next's
        // asset URLs include the content hash, so this can never serve stale.
        source: "/_next/static/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        // 3D model files carry a version number in their name.
        source: "/models/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        // Pictures and fonts of the public pages. Their names carry no version, so a day, not a year: a changed one
        // shows after a day at most, or on the visit after that. Their scripts are still asked for each time: they
        // must fit the page they come with.
        source: "/front/:path*.:type(webp|svg|woff2)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        // Agent discovery — Link headers per RFC 8288 point machines at the
        // machine-readable resources (RFC 9727 API catalog).
        source: "/",
        headers: [
          { key: "Link", value: '</.well-known/api-catalog>; rel="api-catalog"' },
        ],
      },
      {
        // Every route gets enterprise-grade security headers.
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            // default-src 'self'; script needs the Next.js dev/eval paths,
            // style needs 'unsafe-inline' for the design system's runtime CSS.
            // media/img allow Supabase storage (signed video + submission URLs),
            // and the R2/Cloudflare stream hosts for future segmented delivery.
            value:
              "default-src 'self'; " +
              `script-src ${scriptSrc}; ` +
              "style-src 'self' 'unsafe-inline'; " +
              "img-src 'self' data: blob: *.supabase.co *.r2.cloudflarestorage.com *.cloudflarestream.com; " +
              "media-src 'self' blob: *.supabase.co *.r2.cloudflarestorage.com *.cloudflarestream.com; " +
              "connect-src 'self' *.supabase.co *.r2.cloudflarestorage.com *.cloudflarestream.com; " +
              // OPD case papers open in the reviewer's PDF viewer from a 5 minute private R2 link.
              "frame-src 'self' *.r2.cloudflarestorage.com; " +
              "object-src 'none'; " +
              "base-uri 'self'; " +
              "form-action 'self'; " +
              "frame-ancestors 'self'; " +
              "upgrade-insecure-requests",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          {
            key: "Cross-Origin-Resource-Policy",
            value: "same-origin",
          },
          {
            key: "Permissions-Policy",
            // camera=(self): the attendance scanner and the profile photo. microphone=(self): speaking to the practice patient.
            value: "camera=(self), microphone=(self), geolocation=()",
          },
        ],
      },
    ];
  },
};

// Sentry build-time wiring (source-map upload + release tagging) is ONLY
// active once a DSN is configured. Without keys this stays a plain config, so
// a key-less build is byte-identical to before. The runtime error capture
// (instrumentation.ts + sentry.server/edge.config.ts on the server, and
// src/instrumentation-client.ts loading lib/monitoring/sentry-client.ts on
// demand in the browser) is independent of this wrapper. Keep it that way:
// a sentry.client.config file would be added to every page's first script.
const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;

export default dsn
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      silent: true,
      telemetry: false,
      sourcemaps: { disable: false },
      reactComponentAnnotation: { enabled: true },
    })
  : nextConfig;
