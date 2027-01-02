
import type { AppTarget, Me } from "@/api/contract";
import { prefetchRoute, pushOnce } from "@/api/prefetch";
import { CALM_TOOLS } from "@/calm/data";
import { toast } from "@/lib/toast";
import { openWebsite } from "@/lib/open";
import { STUDY_MODULES, STUDY_NOTES } from "./study";

/** Practise case tools the app has (src/practise/catalog.ts), and the website's names for them. */
const CASE_TOOLS = new Set(["daily", "detective", "wwyd", "judgment", "osce", "mse-trainer", "formulation", "weak-spots"]);
const WEB_TOOL: Record<string, string> = { scenarios: "wwyd", mse: "mse-trainer" };
/** Practice pages that became part of one of the five games: the same places the website sends them. */
const MOVED: Record<string, string> = {
  "practice/terms": "/game/quiz?topic=words",
  "practice/landmark": "/game/quiz?topic=famous",
  "practice/ethics": "/case/wwyd?topic=law",
  "practice/out-of-depth": "/case/wwyd?topic=refer",
  "practice/two-minute-clinic": "/case/detective?topic=patient",
  "practice/library": "/practise",
  "games/rx": "/game/quiz?topic=medicines",
  "games/sort": "/game/quiz?topic=apart",
  "games/comorbid": "/game/quiz?topic=apart",
  "games/coach": "/game/quiz",
  "games/quizzes": "/game/quiz",
  "games/revise": "/game/revise",
};

/** The first tab for this account. */
export function homeHref(me: Me | null): string {
  if (me?.role === "admin" || me?.role === "view_admin") return "/admin/home";
  if (me?.access?.lecturesOnly || me?.scope === "lectures_only") return "/lo/home";
  return "/home";
}

/** Which tab group this account belongs in. */
export function groupFor(me: Me | null): "(student)" | "(lecture)" | "(admin)" {
  if (me?.role === "admin" || me?.role === "view_admin") return "(admin)";
  if (me?.access?.lecturesOnly || me?.scope === "lectures_only") return "(lecture)";
  return "(student)";
}

const enc = encodeURIComponent;

/**
 * Website pages whose app screen is more exact than the server's target kind.
 * The server sends every /prep, /tools and /practice page as "practice" with
 * the second word as the tool, and /journey as "progress", so without this a
 * Prep "Carry on", a smart practice nudge or a medicine compare link landed on
 * the Practise tab, and clinic notices for /leave or /opd opened the browser.
 * Null when the page has no better screen.
 */
export function nativeFor(web: string | undefined): string | null {
  const [raw = "", qs = ""] = (web ?? "").split("#")[0]!.split("?");
  const p = raw.replace(/\/+$/, "");
  const q = new Map(qs.split("&").filter(Boolean).map((kv) => {
    const [k = "", v = ""] = kv.split("=");
    try {
      return [decodeURIComponent(k), decodeURIComponent(v.replace(/\+/g, " "))] as const;
    } catch {
      return [k, v] as const;
    }
  }));
  const seg = p.split("/").filter(Boolean).map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
  const [a, b, c, d, e] = seg;
  if (a === "prep") {
    if (!b) return "/prep";
    if (b === "smart" && c === "play" && q.get("lesson")) return `/prep/smart/play?lesson=${enc(q.get("lesson")!)}`;
    if (b === "smart" && (c === "coach" || c === "quizzes")) return "/game/quiz";
    if (b === "smart" || b === "review" || b === "wrong") return "/game/revise";
    if (b === "saved") return "/prep/set?list=saved";
    if (b === "mock") {
      if (c === "result" && d) return `/prep/mock/result/${enc(d)}`;
      return c ? `/prep/mock/${enc(c)}` : "/prep/mock";
    }
    if (b === "long" || b === "short") return `/prep/${b}${q.get("subject") ? `?subject=${enc(q.get("subject")!)}` : ""}`;
    if (b === "written") return (c === "long" || c === "short") && d ? `/prep/written?kind=${c}&id=${enc(d)}` : c === "open" && q.get("kind") === "short" ? "/prep/short" : "/prep/long";
    // Off on the website too (it sends these back to /prep).
    if (b === "diagnostic" || b === "goal") return "/prep";
    if (b === "interview") return "/interview";
    if (b === "practice") return c ? `/prep/${enc(c)}` : "/prep";
    if (c === "long") return `/prep/long?subject=${enc(b)}${d ? `&topic=${enc(d)}` : ""}${d && e ? `&id=${enc(e)}` : ""}`;
    if (c) return `/prep/set?subject=${enc(b)}&topic=${enc(c)}${q.get("set") ? `&set=${enc(q.get("set")!)}` : ""}`;
    return `/prep/${enc(b)}`;
  }
  if (a === "tools" && b === "psychopharm") {
    if (c === "compare") return "/medicine/compare";
    if (c && c !== "learn") return `/medicine/${enc(c)}`;
    return "/medicines";
  }
  if (a === "revise") return "/game/revise";
  const moved = b ? MOVED[`${a}/${b}`] : undefined;
  if (moved) return moved;
  /** The game, on the topic, the note or the one patient the link asks for. */
  const on = (href: string, ...keys: string[]) => {
    const kept = keys.flatMap((k) => (q.get(k) ? [`${k}=${enc(q.get(k)!)}`] : []));
    return kept.length ? `${href}?${kept.join("&")}` : href;
  };
  if (a === "practice") {
    if (b === "daily" && q.get("investigate")) return "/case/investigate";
    if (b === "scenarios") return on("/case/wwyd", "topic", "note", "item");
    if (b === "detective") return on("/case/detective", "topic");
    if (b === "medicines") return c === "class" && d ? `/medicine/class/${enc(d)}` : c ? `/medicine/${enc(c)}` : "/medicines";
    if (b === "testing") return "/testing";
    if (b === "leaderboard") return "/game/leaderboard";
    return null;
  }
  if (a === "games") {
    if (b === "quiz") return on("/game/quiz", "topic");
    if (b === "leaderboard") return "/game/leaderboard";
    if (b === "progress") return "/progress";
    if (b === "lab") return c === "cases" ? (d ? `/casebook/${enc(d)}` : "/casebook") : c ? `/lab/${enc(c)}` : "/lab";
    return null;
  }
  // Self-checks and calm (the website's free pages).
  if (a === "free") {
    if (b === "calm") return c ? `/calm/${enc(c)}` : "/calm";
    return b ? `/selfcheck/${enc(b)}` : "/selfcheck";
  }
  // The same ones inside the website's Me.
  if (a === "me" && b === "care") return !c || c === "bubbles" ? "/calm" : CALM_TOOLS.some((t) => t.id === c) ? `/calm/${enc(c)}` : `/selfcheck/${enc(c)}`;
  if (a === "leaderboard") return "/game/leaderboard";
  if (a === "journey") return "/journey";
  // The website's own clinic pages (the app keeps them under /clinic).
  if (a === "opd" && q.get("view") === "papers") return "/clinic/papers";
  if (a === "leave" || a === "opd") return `/clinic/${a}`;
  if (a === "schedule") return "/clinic/schedule";
  if (a === "team") return "/clinic/team";
  if (a === "attendance") return b === "scan" ? "/clinic/scan" : "/clinic/attendance";
  if (a === "calls") return q.get("open") === "problem" || q.get("open") === "call" ? `/calls?open=${q.get("open")}` : on("/calls", "call");
  if (a === "me" && b === "requests") return "/requests";
  if (a === "me" && b === "record") return "/record";
  // A notice about one call names it.
  if (a === "admin" && b === "calls") return on("/admin/calls", "call");
  if (a === "admin") return adminFor(seg.slice(1));
  return null;
}

/** Website admin pages under another name in the app. Those with the same name are in SAME_ADMIN. */
const ADMIN_PAGE: Record<string, string> = {
  "credentials/requests": "/admin/course-requests",
  "clinic/leave": "/admin/clinic/requests",
  "clinic/online": "/admin/clinic/requests",
  "clinic/opd-board": "/admin/clinic/board",
  "clinic/opd-board/papers": "/admin/clinic/papers",
  "submissions": "/admin/review",
  "submissions/written": "/admin/written",
};
const SAME_ADMIN = new Set(["clinic", "clinic/requests", "clinic/schedule", "clinic/travel", "clinic/teams", "clinic/team-updates", "clinic/timetable", "clinic/trackers", "students", "people", "nudge", "calls", "doubts", "inbox", "activity", "remove"]);

/** The app screen for a website admin page (the words after /admin); null when the app has none, and the website opens. */
function adminFor(seg: string[]): string | null {
  const page = seg.join("/");
  if (ADMIN_PAGE[page]) return ADMIN_PAGE[page]!;
  if (SAME_ADMIN.has(page)) return `/admin/${page}`;
  const [a, b, c, d] = seg;
  if (a === "clinic" && b === "session" && c) return d === "code" ? `/admin/clinic/code/${enc(c)}` : `/admin/clinic/session/${enc(c)}`;
  if (a === "submissions" && b === "written" && c) return `/admin/written?id=${enc(c)}`;
  if (seg.length !== 2 || !b) return null;
  if (a === "people") return `/admin/person/${enc(b)}`;
  if (a === "students" && b !== "add" && b !== "logins") return `/student/${enc(b)}`;
  if (a === "doubts") return `/admin/doubt/${enc(b)}`;
  return null;
}

/** The app screen for a server target; null when this version has no screen for it. */
export function hrefFor(t: AppTarget): string | null {
  // "settings" too: servers before 24 Dec 2026 sent /me/requests and /me/record as Settings.
  if (t.screen === "practice" || t.screen === "game" || t.screen === "progress" || t.screen === "settings" || t.screen === "unknown") {
    const own = nativeFor(t.web);
    if (own) return own;
  }
  switch (t.screen) {
    case "home":
      return "/";
    case "courses":
      return "/lectures";
    case "course":
      return `/course/${encodeURIComponent(t.courseId)}`;
    case "lecture":
      return `/lecture/${encodeURIComponent(t.lessonId)}${t.tab ? `?tab=${t.tab}` : ""}`;
    case "material":
      return `/material/${encodeURIComponent(t.materialId)}${t.courseId ? `?course=${encodeURIComponent(t.courseId)}` : ""}`;
    case "study":
      return STUDY_MODULES;
    case "studyModule":
      return `/study/${encodeURIComponent(t.moduleId)}`;
    case "studySection":
      return `/study/${encodeURIComponent(t.moduleId)}/${encodeURIComponent(t.sectionId)}`;
    case "studyCheckpoint":
      return `/study/${encodeURIComponent(t.moduleId)}/checkpoint/${t.n}`;
    case "studyNote":
      return `/notes/${encodeURIComponent(t.noteId)}`;
    case "doubts":
      return "/doubts";
    case "doubt":
      return `/doubt/${encodeURIComponent(t.doubtId)}`;
    case "notifications":
      return "/notifications";
    case "notification":
      return `/notification/${encodeURIComponent(t.notificationId)}`;
    case "achievements":
      return "/certificates";
    case "certificate":
      return `/certificate/${encodeURIComponent(t.credentialId)}`;
    case "progress":
      return "/progress";
    case "settings":
      return "/settings";
    case "practice":
      if (!t.tool) return "/practise";
      if (t.tool === "prep") return "/prep";
      if (t.tool === "medicines") return "/medicines";
      if (t.tool.startsWith("case-") || CASE_TOOLS.has(t.tool)) return `/case/${encodeURIComponent(WEB_TOOL[t.tool] ?? t.tool)}`;
      if (WEB_TOOL[t.tool]) return `/case/${WEB_TOOL[t.tool]}`;
      return "/practise";
    case "game":
      return t.game ? `/game/${encodeURIComponent(t.game)}` : "/practise";
    default:
      return t.screen === "unknown" ? learnPathFor(t.web) : null;
  }
}

/** Website paths for Learn and Me screens the server does not have a target for yet. */
function learnPathFor(web: string | undefined): string | null {
  const p = (web ?? "").split("?")[0]!.replace(/\/+$/, "");
  let m: RegExpExecArray | null;
  if (p === "/journey") return "/journey";
  if (p === "/study/notes") return "/notes";
  if ((m = /^\/study\/notes\/([^/]+)$/.exec(p))) return `/notes/${m[1]}`;
  if (p === "/study/reference") return "/reference";
  if ((m = /^\/study\/reference\/([^/]+)$/.exec(p))) return `/reference/${m[1]}`;
  if (p === "/assignments") return "/assignments";
  if (p === "/study/map") return "/map";
  if (p === "/study/map/practice") return "/map/practice";
  if (p === "/wall") return "/doubts"; // the class wall is gone
  // Clinic notices (leave decided, a session moved, OPD days published) link to /clinic: the schedule.
  if (p === "/clinic" || p === "/clinic/schedule" || p === "/dashboard/clinic") return "/clinic/schedule";
  if ((m = /^\/clinic\/(leave|opd|attendance|scan|travel)$/.exec(p))) return `/clinic/${m[1]}`;
  return null;
}

/** Open whatever a row, a button or a notification points at. */
export function openTarget(t: AppTarget | null | undefined): void {
  let href: string | null = null;
  try {
    href = t && typeof t === "object" ? hrefFor(t) : null;
  } catch {
    href = null;
  }
  if (href) {
    // Its data starts loading now, while the screen is still on its way.
    if (pushOnce(href)) prefetchRoute(href);
  }
  // Not in the app yet: open the same page on the website rather than a dead end.
  else if (t && typeof t === "object" && typeof t.web === "string" && t.web) openWebsite(t.web);
  else toast.show("This part arrives in the next update of the app.");
}

/**
 * A website address (or vibha:// link) to the app screen that shows the same
 * thing. Used for links that open the app from outside: the setup email,
 * a shared certificate, a notification link.
 */
export function pathFromLink(input: string): string {
  // Read by hand, not with URL: React Native's URL only understands http(s), so
  // on a phone vibha://lecture/l5 came out as "/" and opened Home.
  let path = input.split("#")[0] ?? "";
  const scheme = /^([a-z][a-z0-9+.-]*):\/\/([^/?]*)(.*)$/i.exec(path);
  if (scheme) {
    const [, proto = "", host = "", rest = ""] = scheme;
    // vibha://lecture/l5: "lecture" is where a web address has its host.
    path = proto.toLowerCase() === "vibha" ? `/${host}${rest}` : rest || "/";
  } else if (/^[a-z][a-z0-9+.-]*:/i.test(path)) {
    return "/";
  }
  path = `/${path.replace(/^\/+/, "")}`;
  const [rawPath = "/", query = ""] = path.split("?");
  const p = rawPath.replace(/\/+$/, "") || "/";
  const q = query ? `?${query}` : "";
  let m: RegExpExecArray | null;
  if (p === "/setup" || p === "/set-password") return `/setup${q}`;
  const learn = learnPathFor(p);
  if (learn) return learn === "/map/practice" ? learn + q : learn;
  const own = nativeFor(p + q);
  if (own) return own;
  if (p === "/" || p === "/dashboard") return "/";
  if (p === "/login") return "/sign-in";
  if (p === "/waitlist") return "/request";
  if (p === "/courses") return "/lectures";
  if ((m = /^\/courses\/([^/]+)\/lessons\/([^/]+)$/.exec(p))) return `/lecture/${m[2]}${q}`;
  if ((m = /^\/courses\/([^/]+)$/.exec(p))) return `/course/${m[1]}`;
  if ((m = /^\/study\/([^/]+)\/checkpoint\/(\d+)$/.exec(p))) return `/study/${m[1]}/checkpoint/${m[2]}`;
  if ((m = /^\/doubts\/([^/]+)$/.exec(p))) return `/doubt/${m[1]}`;
  if ((m = /^\/notifications\/([^/]+)$/.exec(p))) return `/notification/${m[1]}`;
  if ((m = /^\/verify\/([^/]+)$/.exec(p))) return `/verify/${m[1]}`;
  if (p === "/achievements") return "/certificates";
  if (p === "/reflect") return "/journal";
  // The certificate email's "View" link and a certificate notice open the certificate itself.
  if ((m = /^\/achievements\/([^/]+)$/.exec(p))) return `/certificate/${m[1]}`;
  if (p === "/practise" || p === "/practice") return "/practise";
  if (p === "/practice/medicines") return "/medicines";
  if ((m = /^\/practice\/medicines\/([^/]+)$/.exec(p))) return `/medicine/${m[1]}`;
  if (p === "/practice/prep" || p === "/exam-prep") return "/prep";
  if (p === "/games/leaderboard" || p === "/practice/leaderboard") return "/game/leaderboard";
  if ((m = /^\/games\/([^/]+)$/.exec(p))) return `/game/${m[1]}`;
  if ((m = /^\/practice\/([^/]+)$/.exec(p)) && (CASE_TOOLS.has(m[1]!) || WEB_TOOL[m[1]!])) return `/case/${WEB_TOOL[m[1]!] ?? m[1]}`;
  if (p === "/prep") return "/prep";
  if (p === "/learn" || p === "/me") return p;
  // The old Modules page and the old Notes tab: both are the Study tab now.
  if (p === "/study") return STUDY_MODULES;
  if (p === "/library") return q ? `/library${q}` : STUDY_NOTES;
  // Website pages the app opens (App Links) but has no screen of its own for: the nearest tab, never a dead end.
  if (p.startsWith("/dashboard/")) return "/";
  if (p === "/tools" || p.startsWith("/tools/")) return "/practise";
  if (p.startsWith("/clinic/")) return "/clinic/schedule";
  if (p === "/leaderboard" || p.startsWith("/leaderboard/")) return "/game/leaderboard";
  // Paths that are the same in the app: /study, /study/m02, /study/m02/s1, /doubts, /notifications, /progress, /settings, /lecture/..., /course/...
  return p + q;
}
