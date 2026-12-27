/**
 * THE ONE SWITCH OF THE NEW WEBSITE. On the day Kavya says yes: write true. Nothing else, no file moves.
 *
 * false: the present homepage, /psychology-internship and /free stay. The new
 * ones can be seen at /new-home, /site/psychology-internship and /site/free;
 * /fees, /certificate, /doctors, /syllabus and /parents open by their address.
 * All of them tell search engines to stay away and are in no sitemap.
 * true: the new versions stand at the old addresses, so search engines keep
 * what they know; the trial addresses lead there; the new pages are in the sitemap.
 * Keep src/components/home/content.ts afterwards: the syllabus and other pages read it.
 */
export const FRONT_LIVE: boolean = false;

const OLD_PLACES = ["psychology-internship", "free"];

/** What next.config.ts does with the switch. Not permanent, so that turning it back leaves no trace in a browser. */
export function frontRoutes(live: boolean = FRONT_LIVE) {
  if (!live) return { redirects: [], rewrites: [] };
  return {
    redirects: [
      { source: "/new-home", destination: "/", permanent: false },
      { source: `/site/:page(${OLD_PLACES.join("|")})`, destination: "/:page", permanent: false },
    ],
    rewrites: [{ source: "/", destination: "/new-home" }, ...OLD_PLACES.map((p) => ({ source: `/${p}`, destination: `/site/${p}` }))],
  };
}

/** Said on the admin page "Your website": where visitors read the facts, today. */
export const factsPlaces = (live: boolean = FRONT_LIVE): string =>
  `${
    live
      ? "Visitors read these facts on the homepage, Fees, Certificate, Doctors, Syllabus, For parents, How the clinic works and Free self-checks. The old request form page does not use them."
      : "The present website does not use these facts yet. They stand on the new pages, which nothing links to until the new website is switched on."
  } No page shows a price or your reply hours. Students read your reply hours in the app.`;
