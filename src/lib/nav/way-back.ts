/**
 * Back goes where the person came from, with the same batch, tab, filter, date
 * and scroll place (owner, 27 Dec 2026). A back link still names a real parent
 * page and works as a plain link; when that page is already behind us in this
 * tab, pressing it steps back to it instead of opening a bare copy.
 *
 * Plain functions over the tab's own history (the browser's Navigation API),
 * so the rules are tested in one place. The component is
 * components/navigation/way-back.tsx.
 */

/** The addresses behind this page, oldest first (path and query, this site only). */
export type Behind = string[];

const pathOf = (url: string) => (url.split(/[?#]/)[0] ?? "").replace(/(.)\/$/, "$1") || "/";
const queryOf = (url: string) => new URLSearchParams(url.split("#")[0]?.split("?")[1] ?? "");

/** Words in an address that open one thing on a list's own page: the list with one open is not the list. */
const ONE_OPEN = ["id", "paper", "student", "lesson"];

/** Same page, and nothing the link asks for is different there (another batch is another place). */
function samePlace(behind: string, href: string): boolean {
  if (pathOf(behind) !== pathOf(href)) return false;
  const was = queryOf(behind);
  const ask = queryOf(href);
  for (const [k, v] of ask) if (was.has(k) && was.get(k) !== v) return false;
  return ONE_OPEN.every((k) => was.get(k) === ask.get(k));
}

/** The nearest page behind us that this link means, or null. */
export function behindFor(behind: Behind, href: string): string | null {
  for (let i = behind.length - 1; i >= 0; i--) if (samePlace(behind[i]!, href)) return behind[i]!;
  return null;
}

/** The page we came from: not this page with another tab or filter, not a page inside it, not the one before it in the same queue. */
export function cameFrom(behind: Behind, here: string): string | null {
  const me = pathOf(here);
  const kind = ONE.find(([re]) => re.test(me))?.[0];
  for (let i = behind.length - 1; i >= 0; i--) {
    const p = pathOf(behind[i]!);
    if (p === me || p.startsWith(`${me}/`) || kind?.test(p)) continue;
    return behind[i]!;
  }
  return null;
}

/** Plain names of the pages Back may name. A page that is not here (a form being filled, a game being played) is never offered. */
const NAMES: Record<string, string> = {
  "/admin": "Today",
  "/admin/emails": "Messages",
  "/admin/inbox": "Inbox",
  "/admin/nudge": "Nudge students",
  "/admin/calls": "Calls",
  "/admin/doubts": "Doubts and concerns",
  "/admin/courses": "Courses and lectures",
  "/admin/submissions": "Submitted work",
  "/admin/submissions/written": "Written answers",
  "/admin/forms": "Forms",
  "/admin/students": "Students",
  "/admin/students/logins": "Logins",
  "/admin/cohorts": "Batches",
  "/admin/activity": "Activity",
  "/admin/pulse": "Students who need help",
  "/admin/people": "Enquiries",
  "/admin/clinic": "Clinic",
  "/admin/clinic/opd-board": "OPD",
  "/admin/clinic/opd-board/papers": "OPD attendance",
  "/admin/clinic/opd-day": "OPD",
  "/admin/clinic/schedule": "OPD schedule",
  "/admin/clinic/teams": "OPD teams",
  "/admin/clinic/team-updates": "Team updates",
  "/admin/clinic/requests": "Requests",
  "/admin/clinic/travel": "Travel",
  "/admin/clinic/allowances": "Leaves allowed",
  "/admin/clinic/timetable": "Sessions",
  "/admin/clinic/attendance": "Attendance",
  "/admin/clinic/trackers": "Clinic progress",
  "/admin/credentials/issued": "Certificates given",
  "/admin/credentials/requests": "Letters, certificates, data",
  "/admin/lab": "Lab work",
  "/notifications": "Notifications",
  "/dashboard": "Today",
  "/learn": "Learn",
  "/practise": "Practise",
  "/clinic": "Clinic",
  "/opd": "My OPD days",
  "/team": "My team",
  "/attendance": "Attendance",
  "/assignments": "Assignments",
  "/me": "Me",
  "/me/requests": "My requests",
  "/my-words": "My words about VIBHA",
  "/progress": "My progress",
  "/doubts": "Doubts",
  "/study": "Study",
  "/study/notes": "Quick Notes",
  "/study/map": "Your map",
  "/prep": "Exam practice",
  "/prep/saved": "Saved",
  "/revise": "Revise today",
  "/practice/medicines": "Medicines",
  "/clinic/travel": "Travel",
  "/prep/mock": "Mock tests",
  "/prep/long": "Long answers",
  "/prep/short": "Short answers",
  "/achievements": "Certificates",
};
const ONE: [RegExp, string][] = [
  [/^\/admin\/clinic\/session\/[^/]+$/, "the session"],
  [/^\/admin\/students\/[^/]+$/, "the student"],
  [/^\/admin\/cohorts\/[^/]+$/, "the batch"],
  [/^\/admin\/doubts\/[^/]+$/, "the question"],
  [/^\/admin\/people\/[^/]+$/, "the enquiry"],
  [/^\/admin\/courses\/[^/]+$/, "the course"],
  [/^\/admin\/submissions\/(?:review|written)\/[^/]+$/, "the answer"],
  [/^\/admin\/forms\/[^/]+$/, "the form"],
  [/^\/courses\/[^/]+$/, "the course"],
  [/^\/courses\/[^/]+\/lessons\/[^/]+$/, "the lecture"],
  [/^\/study\/(?:notes|reference)\/[^/]+$/, "the note"],
  [/^\/study\/(?!notes$|map$)[^/]+$/, "the module"],
  [/^\/practice\/medicines\/class\/[^/]+$/, "the medicine group"],
  [/^\/practice\/medicines\/[^/]+$/, "the medicine"],
];

/** The plain name of a page behind us, or null when Back must not offer it. */
export function placeName(url: string): string | null {
  const p = pathOf(url);
  if (NAMES[p]) return NAMES[p];
  if (/\/(?:new|add|edit)$/.test(p)) return null;
  return ONE.find(([re]) => re.test(p))?.[1] ?? null;
}

/** True for one thing's own page (a student, a session), not a list or a tab. */
export const isOneThing = (url: string) => !NAMES[pathOf(url)] && placeName(url) !== null;
/** The addresses `placeName` knows, for the test that each is a real page. */
export const NAMED_PLACES = Object.keys(NAMES);

/**
 * What one back link does: where it goes, what it says.
 * - the page we came from is its own parent: that page as it was left;
 * - we came from another page we can name: that page, by its name;
 * - otherwise (an email, a notice, a new tab): the parent.
 */
export function wayBack(behind: Behind, here: string, parent: { href: string; label: string }): { href: string; label: string; step: boolean } {
  const came = cameFrom(behind, here);
  // A part of this same page (My cases inside My OPD days): up to the whole page when that was the last thing open.
  if (pathOf(parent.href) === pathOf(here)) {
    const up = behind.lastIndexOf(parent.href);
    if (up >= 0 && up > (came ? behind.lastIndexOf(came) : -1)) return { ...parent, step: true };
  }
  if (came && samePlace(came, parent.href)) return { href: came, label: parent.label, step: true };
  const name = came && pathOf(came) !== pathOf(parent.href) ? placeName(came) : null;
  if (came && name) return { href: came, label: name[0]!.toUpperCase() + name.slice(1), step: true };
  const older = behindFor(behind, parent.href);
  return older ? { href: older, label: parent.label, step: true } : { ...parent, step: false };
}
