import type { FetchQueryOptions, QueryKey } from "@tanstack/react-query";
import { router } from "expo-router";

import { adminQo } from "@/admin/api";
import { clinicAdminQo, clinicQo, clinicRouteReads } from "@/clinic/api";
import { addDays, mondayOf, todayIST } from "@/clinic/logic";
import { teamQo } from "@/clinic/teams";
import { session } from "@/auth";
import { prepSetPathOf, prepSetQuery, readQuery } from "@/practise/api";
import type * as C from "./contract";
import { createLaneQueue, LANE, type Lane } from "./lanes";
import { learnQo } from "./learn";
import { isQuickId, quickQo } from "@/library/quick-notes";
import { isSlow, netStore } from "./online";
import { keys, qo, queryClient } from "./queries";

/**
 * Load before it is asked for, so screens open on data that is already here
 * (docs/PERFORMANCE.md). Three moments:
 *  1. The account opens (also under the PIN screen on a cold start): the
 *     first reads of every tab, all at once, in parallel.
 *  2. A tap: the screen it opens starts loading before the navigator has
 *     even drawn it (`go`, `prefetchRoute`).
 *  3. An answer names the obvious next step (Home's Continue, Study's
 *     next module, a module's next section, the course you are on): that
 *     step is loaded too, so Continue opens at once.
 * Every read here is the same query the screen asks for (src/api/queries.ts
 * `qo`), and one that is still fresh is not asked for again. A failed
 * prefetch is silent: the screen asks again and shows its own error.
 *
 * Kind to data and battery: nothing is loaded ahead while the phone is
 * offline, and while the connection is too slow only what was tapped loads
 * (moment 2); the guesses (1 and 3) wait for a better connection.
 *
 * Guesses (1 and 3) go through a small queue (src/api/lanes.ts), a few at a
 * time, the next step first and the medicine library last, so they never take
 * every connection to the server: a tap (2) goes out at once, ahead of them.
 */

/** A ready-made query of any shape (each one's own types are checked where it is made). */
type Read = { queryKey: QueryKey };

const idOf = (r: Read) => JSON.stringify(r.queryKey);
const isHeavy = (r: Read) => r.queryKey[0] === "library" && r.queryKey[1] === "medicines";

/** Loads ahead on a guess, a few at a time (exported for tests). */
export const ahead = createLaneQueue();

/** Load now (a tap): ahead of every guess, and out of the queue if it was waiting there. */
function load(reads: (Read | null | undefined | false)[]): void {
  for (const r of reads) {
    if (!r) continue;
    ahead.drop(idOf(r));
    void queryClient.prefetchQuery(r as FetchQueryOptions);
  }
}

/** Load on a guess, through the queue. */
function guess(reads: (Read | null | undefined | false)[], lane: Lane): void {
  for (const r of reads) {
    if (!r) continue;
    // One try: a failed guess frees its place for the next (the screen asks again with its own retries).
    ahead.add(idOf(r), isHeavy(r) ? LANE.heavy : lane, () => queryClient.prefetchQuery({ ...(r as FetchQueryOptions), retry: false }));
  }
}

/** Loading ahead on a guess is worth it now (online, and not on a crawling connection). */
export function canGuess(): boolean {
  return !netStore.get().offline && !isSlow();
}

/** How many list rows to load ahead (the ones on screen first). */
export const AHEAD_ROWS = 3;

/** The first reads of the account's tabs (what each tab screen asks for when it opens). */
export function tabReads(me: C.Me | null): Read[] {
  if (!me) return [];
  if (me.role === "admin" || me.role === "view_admin") return [adminQo.home(), adminQo.students(), adminQo.activity(), adminQo.inbox(), clinicAdminQo.today()];
  const can = me.access.can;
  if (me.access.lecturesOnly) return [qo.home(), qo.courses(), qo.doubts(false)];
  const reads: (Read | false)[] = [
    qo.home(),
    // The tiles of Today and Clinic: my OPD days, the class week and the next, my team. Kept on the
    // phone, so they are there with no internet too.
    clinicQo.today(),
    clinicQo.opd(),
    clinicQo.week(mondayOf(todayIST())),
    teamQo.mine(),
    qo.achievements(),
    qo.progress(),
    can.lectures !== false && qo.courses(),
    can.study !== false && qo.study(),
    can.study !== false && quickQo.library(),
    learnQo.assignments(),
    clinicQo.week(addDays(mondayOf(todayIST()), 7)),
    // Leave balance and my attendance, for the clinic with no internet.
    clinicQo.leave(),
    clinicQo.attendance(),
    (can.practice !== false || can.games !== false) && readQuery("/practise"),
    (can.practice !== false || can.games !== false) && readQuery("/prep"),
    can.medicines !== false && qo.medicines(),
  ];
  return reads.filter((r): r is Read => !!r);
}

const seg = (s: string | undefined) => {
  try {
    return decodeURIComponent(s ?? "");
  } catch {
    return s ?? "";
  }
};

/** What the screen at this address asks for first. Unknown addresses load nothing. */
export function routeReads(href: string): Read[] {
  const path = href.split(/[?#]/)[0] ?? "";
  const p = path.split("/").filter(Boolean).map(seg);
  const [a, b, c] = p;
  if (a === "clinic" || (a === "admin" && b === "clinic")) return clinicRouteReads(p);
  switch (a) {
    case "lectures":
      return [qo.courses()];
    case "course":
      return b ? [qo.course(b)] : [];
    case "lecture":
      return b ? [qo.lecture(b)] : [];
    case "material":
      return b ? [qo.material(b)] : [];
    case "study":
      if (!b) return [qo.study()];
      if (!c) return [qo.module(b)];
      if (c === "checkpoint") {
        const n = Number(p[3]);
        return Number.isInteger(n) && n > 0 ? [qo.checkpoint(b, n), qo.module(b)] : [qo.module(b)];
      }
      if (c === "test") {
        // The test's questions too, when the module (which names the test section) is already here.
        const m = queryClient.getQueryData<C.ModuleDetail>(keys.module(b));
        const test = m?.sections?.find((x) => x.isTest);
        return test ? [qo.module(b), qo.section(b, test.id)] : [qo.module(b)];
      }
      return [qo.section(b, c), qo.module(b), learnQo.marks()];
    case "notes":
      return b ? [isQuickId(b) ? quickQo.note(b) : learnQo.note(b)] : [quickQo.library()];
    // Modules and notes.
    case "library":
      return [qo.study(), quickQo.library()];
    case "reference":
      return b ? [learnQo.term(b)] : [learnQo.terms()];
    case "assignments":
      return [learnQo.assignments()];
    case "journey":
      return [learnQo.journey()];
    case "progress":
      return [qo.progress(), qo.achievements()];
    case "certificates":
      return [qo.achievements()];
    case "notifications":
      return [qo.notifications()];
    case "notification":
      return b ? [qo.notification(b)] : [];
    case "doubts":
      return b ? [] : [qo.doubts(false)];
    case "doubt":
      return b ? [qo.doubt(b)] : [];
    case "settings":
      return [qo.settings()];
    case "prep": {
      if (!b) return [readQuery("/prep")];
      if (b === "set") {
        // The set itself (its query string says which), so the first question is there when the screen draws.
        const set = prepSetPathOf(href);
        return set ? [prepSetQuery(set)] : [];
      }
      if (b === "mock") return [readQuery("/prep/mock")];
      if (b === "long") return [];
      return [readQuery(`/prep/subjects/${encodeURIComponent(b)}`)];
    }
    case "practise":
      return [readQuery("/practise")];
    default:
      return [];
  }
}

/** Start loading what the screen at `href` shows (a tap, a link). Safe to call with anything. */
export function prefetchRoute(href: string | null | undefined): void {
  if (!href || !session.hasTokens() || netStore.get().offline) return;
  try {
    load(routeReads(href));
  } catch {
    /* a prefetch never breaks a tap */
  }
}

/** Load what the screen at `href` shows on a guess (the next step), through the queue. */
export function guessRoute(href: string | null | undefined): void {
  if (!href || !session.hasTokens() || netStore.get().offline) return;
  try {
    guess(routeReads(href), LANE.next);
  } catch {
    /* a guess never breaks anything */
  }
}

/** A second open of the same screen this soon is the same tap landing twice (a double tap). */
export const SAME_OPEN_MS = 500;
/**
 * How long an open is given to show up. A slow phone can take most of a second to draw the
 * next screen, and a second tap on the same row in that time is still a double tap: it must
 * never stack the screen twice. Only after this long with no change of screen is the first
 * open counted as lost, and the next tap on the row believed.
 */
export const LOST_OPEN_MS = 1500;
let lastOpen: { href: string; at: number; /** When the screen in front changed after this open. */ landedAt: number | null } | null = null;
/** The screen in front changed (told by the app's root on every navigation): the last open has landed. */
export function noteRouteChange(): void {
  if (lastOpen && lastOpen.landedAt === null) lastOpen.landedAt = Date.now();
}

/**
 * Push a screen at once, but only once per tap: a double tap on a row used to stack the
 * same screen twice, so Back then seemed to need two presses. Returns false when skipped.
 *
 * Only a true repeat is dropped, and a different screen always opens. The same screen again:
 *  - the first open landed (the screen in front changed): dropped for SAME_OPEN_MS after it
 *    LANDED. Counted from the landing, not from the tap: on a slow phone the screen can take
 *    a second to show, and a second tap made meanwhile is handled just after it does.
 *  - it has not landed yet: dropped until it lands or LOST_OPEN_MS has passed. After that
 *    the first open is counted as lost (the navigator let it fall while it was busy) and the
 *    tap goes through, so a lost open never needs more than one more tap. That second try
 *    goes as "navigate": if the first open was only slow and is in front by then, the
 *    navigator stays on it instead of putting the same screen on top of itself.
 */
export function pushOnce(to: Parameters<typeof router.push>[0], options?: Parameters<typeof router.push>[1]): boolean {
  const href = typeof to === "string" ? to : JSON.stringify(to);
  const now = Date.now();
  let again = false;
  if (lastOpen && lastOpen.href === href) {
    // A clock that went backwards must never swallow a tap, so a negative gap counts as "long ago".
    const since = now - (lastOpen.landedAt ?? lastOpen.at);
    if (since >= 0 && since < (lastOpen.landedAt === null ? LOST_OPEN_MS : SAME_OPEN_MS)) return false;
    again = lastOpen.landedAt === null && now - lastOpen.at >= LOST_OPEN_MS;
  }
  const before = lastOpen;
  lastOpen = { href, at: now, landedAt: null };
  try {
    if (again && typeof router.navigate === "function") router.navigate(to);
    else if (options) router.push(to, options);
    else router.push(to);
  } catch (e) {
    // The screen did not open: the next tap on it must go through.
    lastOpen = before;
    throw e;
  }
  return true;
}

/** Forget the last open (tests only: each test is a new session of taps). */
export function resetPushOnce(): void {
  lastOpen = null;
}

/** Open a screen and start loading its data in the same moment (the tap's handler). Navigation never waits for the data. */
export function go(href: string): void {
  if (!pushOnce(href)) return;
  prefetchRoute(href);
}

/** The screen an AppTarget opens, as an address (the few the prefetcher knows). */
function targetHref(t: C.AppTarget | null | undefined): string | null {
  if (!t || typeof t !== "object") return null;
  switch (t.screen) {
    case "courses":
      return "/lectures";
    case "course":
      return `/course/${encodeURIComponent(t.courseId)}`;
    case "lecture":
      return `/lecture/${encodeURIComponent(t.lessonId)}`;
    case "study":
      return "/library?side=modules";
    case "studyModule":
      return `/study/${encodeURIComponent(t.moduleId)}`;
    case "studySection":
      return `/study/${encodeURIComponent(t.moduleId)}/${encodeURIComponent(t.sectionId)}`;
    case "studyCheckpoint":
      return `/study/${encodeURIComponent(t.moduleId)}/checkpoint/${t.n}`;
    case "studyNote":
      return `/notes/${encodeURIComponent(t.noteId)}`;
    default:
      return null;
  }
}

/** The obvious next step in a fresh answer, to load ahead (moment 3). */
export function nextReads(key: QueryKey, data: unknown): string[] {
  const d = data as Record<string, unknown> | null;
  if (!d || typeof d !== "object") return [];
  const out: (string | null)[] = [];
  switch (key[0]) {
    case "home": {
      const h = d as Partial<C.Home>;
      out.push(targetHref(h.step?.target));
      break;
    }
    case "study":
      out.push(targetHref((d as Partial<C.StudyHome>).next?.target));
      break;
    case "module": {
      const m = d as Partial<C.ModuleDetail>;
      out.push(targetHref(m.next?.target));
      // Checkpoints open to take, and the module test when it is next: the questions are there on the tap.
      const id = typeof key[1] === "string" ? key[1] : "";
      if (id) {
        for (const cp of Array.isArray(m.checkpoints) ? m.checkpoints : []) if (cp?.status === "ready") out.push(`/study/${encodeURIComponent(id)}/checkpoint/${cp.n}`);
        if (m.next?.kind === "test" || m.next?.kind === "retest") out.push(`/study/${encodeURIComponent(id)}/test`);
      }
      break;
    }
    case "courses": {
      const first = (d as Partial<C.CourseList>).courses?.[0];
      if (first) out.push(`/course/${encodeURIComponent(first.id)}`);
      break;
    }
    case "course": {
      // The lecture the student is on (the one marked next, else the one started).
      const lessons = ((d as Partial<C.CourseDetail>).weeks ?? []).flatMap((w) => (Array.isArray(w?.lessons) ? w.lessons : []));
      const on = lessons.find((l) => l.openable && l.state === "next") ?? lessons.find((l) => l.openable && l.state === "started");
      if (on) out.push(`/lecture/${encodeURIComponent(on.id)}`);
      break;
    }
    case "lecture": {
      const next = (d as Partial<C.LectureDetail>).next;
      if (next?.id) out.push(`/lecture/${encodeURIComponent(next.id)}`);
      break;
    }
    case "section": {
      // The next section of the same module: reading on opens at once.
      const next = (d as { next?: { sectionId?: string } | null }).next;
      const m = typeof key[1] === "string" ? key[1] : "";
      if (m && next?.sectionId) out.push(`/study/${encodeURIComponent(m)}/${encodeURIComponent(next.sectionId)}`);
      break;
    }
    case "notes": {
      const list = (d as { notes?: { id: string; readOn?: string | null }[] }).notes ?? [];
      const next = list.find((n) => !n.readOn);
      if (next) out.push(`/notes/${encodeURIComponent(next.id)}`);
      break;
    }
    case "doubts": {
      // The first rows on screen. (Notifications are not loaded ahead: opening one marks it read.)
      for (const x of ((d as { items?: { id: string }[] }).items ?? []).slice(0, AHEAD_ROWS)) out.push(`/doubt/${encodeURIComponent(x.id)}`);
      break;
    }
    default:
      break;
  }
  return out.filter((h): h is string => !!h);
}

let opened: string | null = null;

/** Which reads the tabs of this app start with. The new app has its own list (src/next/frame/ahead.ts). */
let readsOf: (me: C.Me | null) => Read[] = tabReads;
let waitsForCopy = false;
let copyBack: () => void = () => undefined;
const copyIsBack = new Promise<void>((r) => (copyBack = r));
/** The phone's saved answers have been read back (src/api/lifecycle.ts). */
export const noteRestored = (): void => copyBack();
/** The list looks at what the phone has saved, so it is asked for once that is read back (or after 2 seconds). */
export function setTabReads(fn: (me: C.Me | null) => Read[]): void {
  readsOf = fn;
  waitsForCopy = true;
}

/**
 * Call once from the root layout. Loads the tabs as soon as an account is
 * open (or waiting for its PIN), and the next step after each fresh answer.
 * Returns the unsubscribe.
 */
export function installPrefetch(): () => void {
  const onSession = () => {
    const s = session.store.get();
    if (s.phase === "visitor" || s.phase === "loading" || !s.me) {
      if (s.phase === "visitor") {
        opened = null;
        ahead.clear();
      }
      return;
    }
    const id = `${s.me.id}:${s.me.role}:${s.me.access.lecturesOnly ? 1 : 0}`;
    if (opened === id) return;
    opened = id;
    const me = s.me;
    const start = () => {
      if (opened !== id) return;
      try {
        // Offline: nothing would arrive (the screens show their saved copies). Crawling: Home first, the rest on tap.
        if (netStore.get().offline) opened = null;
        else guess(isSlow() ? readsOf(me).slice(0, 1) : readsOf(me), LANE.tabs);
      } catch {
        /* never break the opening */
      }
    };
    if (waitsForCopy) void Promise.race([copyIsBack, new Promise<void>((r) => setTimeout(r, 2000))]).then(start);
    else start();
  };
  const offSession = session.store.subscribe(onSession);
  // Back online after opening offline: load the tabs then.
  const offNet = netStore.subscribe(() => {
    // Offline: guesses still waiting would only fail; the screens ask again themselves.
    if (netStore.get().offline) ahead.clear();
    else if (opened === null) onSession();
  });
  onSession();
  const offCache = queryClient.getQueryCache().subscribe((e) => {
    if (e.type !== "updated" || e.action.type !== "success") return;
    // Only answers from the server, not copies restored from the phone or written by a screen.
    if (e.action.manual) return;
    if (!canGuess()) return;
    for (const href of nextReads(e.query.queryKey, e.query.state.data)) guessRoute(href);
  });
  return () => {
    offSession();
    offNet();
    offCache();
  };
}
