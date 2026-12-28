/**
 * THE ONE SWITCH OF THE NEW WEBSITE. On the day Kavya says yes: write true. Nothing else, no file moves.
 *
 * false: the present homepage, /psychology-internship, /free and /waitlist stay. The new
 * ones can be seen at /new-home, /site/psychology-internship, /site/free and /site/waitlist;
 * the free tools at /site/free/tests/..., /site/free/calm/... and /site/free/help;
 * /fees, /certificate, /doctors, /syllabus, /parents, /colleges,
 * /online and /questions
 * open by their address, and links between them stay among the new pages (trial).
 * All of them tell search engines to stay away and are in no sitemap.
 * true: the new versions stand at the old addresses, so search engines keep
 * what they know; the trial addresses lead there; the new pages are in the sitemap.
 * Keep src/components/home/content.ts afterwards: the syllabus and other pages read it.
 */
export const FRONT_LIVE: boolean = false;

const OLD_PLACES = ["psychology-internship", "free", "waitlist"];

/** One address, as it must be before the switch day: the new homepage and not the old one. */
export function trial(href: string, live: boolean = FRONT_LIVE): string {
  if (live) return href;
  if (/^\/(#.*)?$/.test(href)) return `/new-home${href.slice(1)}`;
  return OLD_PLACES.reduce((x, p) => (x === `/${p}` || x.startsWith(`/${p}#`) || x.startsWith(`/${p}/`) ? `/site${x}` : x), href);
}
/** The same for a whole page. Addresses for search engines are whole ones (https://...) and stay as they are. */
export const trialPage = (html: string, live: boolean): string => (live ? html : html.replace(/(<a\b[^>]*? href=")(\/[^"]*)"/g, (_, a: string, href: string) => `${a}${trial(href, false)}"`));

/** What next.config.ts does with the switch. Not permanent, so that turning it back leaves no trace in a browser. */
export function frontRoutes(live: boolean = FRONT_LIVE) {
  if (!live) return { redirects: [], rewrites: [] };
  return {
    redirects: [
      { source: "/new-home", destination: "/", permanent: false },
      { source: `/site/:page(${OLD_PLACES.join("|")})`, destination: "/:page", permanent: false },
      { source: "/site/free/:path+", destination: "/free/:path+", permanent: false },
    ],
    rewrites: [{ source: "/", destination: "/new-home" }, ...OLD_PLACES.map((p) => ({ source: `/${p}`, destination: `/site/${p}` }))],
  };
}

/** Said on the admin page "Your website": where visitors read the facts, today. */
export const factsPlaces = (live: boolean = FRONT_LIVE): string =>
  `${
    live
      ? "Visitors read these facts on the homepage, Fees, Certificate, Doctors, Syllabus, For parents, For colleges, Online, All questions, Patients, Free self-checks and Ask for a call."
      : "The present website does not use these facts yet. They stand on the new pages, which nothing links to until the new website is switched on."
  } No page shows a price or your reply hours. Students read your reply hours in the app.`;
