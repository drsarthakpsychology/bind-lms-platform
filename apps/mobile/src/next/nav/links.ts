import { routeAt } from "./routes";

/**
 * Addresses of today's app (notices, emails, the website's links) as addresses of the new one. Student pages have
 * the same names on both sides; only Kavya's side was sorted again.
 */
const SAME: Record<string, string> = {
  "/admin/clinic": "/admin/opd",
  "/admin/clinic/day": "/admin/opd",
  "/admin/clinic/requests": "/admin/opd/requests",
  "/admin/clinic/papers": "/admin/opd/papers",
  "/admin/clinic/visits": "/admin/opd/papers",
  "/admin/clinic/board": "/admin/opd/check",
  "/admin/clinic/schedule": "/admin/sessions",
  "/admin/clinic/sessions": "/admin/sessions",
  "/admin/clinic/timetable": "/admin/sessions",
  "/admin/clinic/online": "/admin/sessions/online",
  "/admin/clinic/travel": "/admin/opd",
  "/admin/clinic/teams": "/admin/opd/teams",
  "/admin/clinic/team-updates": "/admin/messages",
  "/admin/clinic/trackers": "/admin/students",
  "/admin/clinic/settings": "/admin/opd/settings",
  "/admin/people": "/admin/enquiries",
  "/admin/people/colleges": "/admin/colleges",
  "/admin/nudge": "/admin/message/new",
  "/compose": "/admin/message/new",
  "/admin/calls": "/admin/messages",
  "/admin/doubts": "/admin/messages",
  "/admin/inbox": "/admin/messages",
  "/admin/wall-reports": "/admin/messages",
  "/admin/activity": "/admin/week",
  "/admin/insights": "/admin/students",
  "/admin/course-requests": "/admin/certificates",
  "/admin/review": "/admin/work",
  "/admin/written": "/admin/work",
  "/admin/lab": "/admin/work",
  "/admin/lessons": "/admin/lectures",
  "/admin/lecture-add": "/admin/lectures/add",
  "/admin/form-edit": "/admin/forms/edit",
  "/admin/failed-emails": "/admin/emails",
  "/admin/cohorts": "/admin/batches",
  "/admin/leaderboard": "/admin/class",
  "/admin/learning": "/admin/class",
  "/admin/switches": "/admin/open",
  "/admin/test-mode": "/admin/as-student",
  "/admin/system": "/admin/storage",
  "/admin/technical": "/admin/more",
  "/admin/devices": "/settings",
  "/admin/alerts": "/notification-settings",
  "/admin/search": "/search",
  "/clinic/availability": "/clinic/choose",
  "/admin/clinic/leaves": "/admin/opd/requests",
  "/admin/clinic/allowances": "/admin/opd/requests",
  "/admin/clinic/opd": "/admin/opd",
  "/admin/clinic/opd-day": "/admin/opd",
  "/admin/clinic/opd-hub": "/admin/opd",
  "/admin/clinic/rules": "/admin/opd/settings",
  "/admin/certificates/new": "/admin/certificates/give",
  "/admin/certificates/anyone": "/admin/certificates/give",
  "/admin/students/new": "/admin/students/add",
  "/admin/lab/experiments": "/admin/work",
};
const PARTS: [RegExp, string][] = [
  [/^\/admin\/clinic\/board\/([^/]+)$/, "/admin/opd/check"],
  [/^\/admin\/clinic\/cases\/([^/]+)$/, "/admin/student/$1/cases"],
  [/^\/admin\/lab\/([^/]+)\/([^/]+)$/, "/admin/work"],
  [/^\/admin\/clinic\/session\/([^/]+)$/, "/admin/session/$1"],
  [/^\/admin\/clinic\/code\/([^/]+)$/, "/admin/session/$1/code"],
  [/^\/admin\/clinic\/team\/([^/]+)$/, "/admin/opd/team/$1"],
  [/^\/student\/([^/]+)$/, "/admin/student/$1"],
  [/^\/admin\/person\/([^/]+)$/, "/admin/enquiry/$1"],
  [/^\/admin\/people\/colleges\/([^/]+)$/, "/admin/college/$1"],
  [/^\/admin\/(?:doubt|thread)\/([^/]+)$/, "/admin/conversation/$1"],
  [/^\/admin\/cohort\/([^/]+)$/, "/admin/batch/$1"],
  [/^\/admin\/course-letter\/([^/]+)$/, "/admin/certificates/letter/$1"],
  [/^\/admin\/learning\/([^/]+)$/, "/admin/student/$1/learning"],
];

/** A notice of Kavya leads to the card itself. Papers open as the list: after each answer it is there again. A batch in the address stays picked. */
const CARD: [RegExp, string][] = [
  [/^\/admin\/clinic\/requests$/, "/admin/queue?first=requests"],
  [/^\/admin\/clinic\/(opd-board\/)?papers$/, "/admin/waiting?kind=paper"],
  [/^\/admin\/(clinic\/)?calls$/, "/admin/queue?kind=call"],
  [/^\/admin\/(course-requests|credentials\/requests)$/, "/admin/queue?kind=letter"],
  [/^\/admin\/(remove|removal)$/, "/admin/queue?kind=deletion"],
  [/^\/admin\/(review|submissions)$/, "/admin/queue?kind=task"],
  [/^\/admin\/(written|submissions\/written)$/, "/admin/queue?kind=written"],
  [/^\/admin\/wall-reports$/, "/admin/queue?kind=doubtReport"],
];
function cardHref(href: string): string | null {
  const [path = "", query = ""] = href.split("?") as [string, string?];
  const asked = new Map(query.split("&").map((kv) => kv.split("=") as [string, string | undefined]));
  const call = asked.get("call");
  if (call && /^\/admin\/(clinic\/)?calls$/.test(path)) return `/admin/conversation/call.${call}`;
  if (path === "/admin/doubts" && asked.get("view") === "reported") return "/admin/queue?kind=doubtReport";
  const to = CARD.find(([from]) => from.test(path))?.[1];
  const batch = asked.get("cohort");
  return to ? (batch ? `${to}${to.includes("?") ? "&" : "?"}batch=${batch}` : to) : null;
}

/** A thing that waits for an answer, opened from a notice of the phone: after the answer he goes to the list of what waits, never on to the next one. */
export function noticeHref(href: string): string {
  const to = cardHref(href) ?? nextHref(href);
  return /^\/admin\/(conversation|paper|work)\/[^/?]+/.test(to) ? `${to}${to.includes("?") ? "&" : "?"}from=notice` : to;
}

/** The page of the new app for an address of today's app. An address both know stays as it is. */
export function nextHref(href: string): string {
  const [path = "/", query] = href.split("?") as [string, string?];
  const q = query ? `?${query}` : "";
  const clean = path.replace(/\/+$/, "") || "/";
  // Modules and notes were one page with two sides (src/nav/study.ts): two pages here.
  if (clean === "/library") return /(^|&)side=notes(&|$)/.test(query ?? "") ? "/notes" : "/study";
  if (SAME[clean]) return SAME[clean] + q;
  for (const [from, to] of PARTS) if (from.test(clean)) return clean.replace(from, to) + q;
  if (routeAt(clean) || !clean.startsWith("/admin/")) return href;
  // An old admin page without a place of its own: a page of the same first word, else Today.
  const known = clean.split("/").slice(0, 3).join("/");
  return routeAt(known) || /^\/admin\/(student|batch|session|lecture|course|work|form|enquiry|conversation|message|paper)$/.test(known) ? href : "/admin/home";
}
