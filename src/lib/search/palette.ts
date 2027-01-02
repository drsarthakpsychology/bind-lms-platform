/**
 * Search (the top bar box, ⌘K or "/"): the places in the menu, the tools
 * inside them, every Study module, every medicine, the Quick Reference and,
 * for admins, admin screens and students. Lexical, honest about what it
 * covers, and it works offline. Labels match the menu and the hub cards.
 */

import { LEADERBOARD } from "@/lib/standing/boards";
import { ADMIN_ACTIONS, ADMIN_PAGES } from "@/components/navigation/admin-places";
import { createIndex, type SearchDoc } from "./engine";

/** Nav to Admin are built into the page; the rest come from the server search (/api/search). */
export type PaletteGroup = "Nav" | "Lectures" | "Study" | "Topics" | "Notes" | "Medicines" | "Tools" | "Reference" | "Cases" | "Files" | "Admin" | "Students" | "Courses" | "Cohorts" | "Sessions";

export interface PaletteEntry {
  id: string;
  label: string;
  /** Short description shown under the label. */
  hint?: string;
  href: string;
  /** Group the result clusters under. */
  group: PaletteGroup;
  /** Keywords beyond the label, searched too (e.g. "patient", "MSE"). */
  keywords?: string[];
  shortcut?: string;
  /** A student's mobile number: the row gets a Call link. */
  mobile?: string;
  /** Feature switch(es): shown only when one of them is on ("unlocked"). */
  flag?: string | string[];
  /** Admin side: offered before anything is typed (the jobs done most days). */
  start?: boolean;
  /** Only a Super Admin may open it. */
  superOnly?: boolean;
}

/**
 * Student places, in the order of the approved menu (plan section 8), then the
 * games and tools inside Practise. Labels match the menu exactly.
 */
const TOOLS: PaletteEntry[] = [
  { id: "home", label: "Home", hint: "Your next step and today's goal", href: "/dashboard", group: "Nav", keywords: ["dashboard", "start", "continue"] },
  { id: "study", label: "Study", hint: "Every module, topic by topic", href: "/study", group: "Nav", keywords: ["course", "chapter", "module", "read", "learn", "notes"], flag: "learn" },
  { id: "lectures", label: "Lectures", hint: "Your recorded classes", href: "/courses", group: "Nav", keywords: ["video", "class", "watch", "recording", "course"] },
  { id: "medicines", label: "Medicines", hint: "Look up any medicine", href: "/practice/medicines", group: "Nav", keywords: ["drug", "dose", "psychopharmacology", "side effects", "pharmacology"] },
  { id: "prep", label: "Exam practice", hint: "Question bank, mock tests and interviews", href: "/prep", group: "Nav", keywords: ["exam", "cuet", "net", "ugc", "entrance", "mcq", "question bank", "mock", "exam prep"], flag: "learn" },
  { id: "revise", label: "Revise today", hint: "Everything due again", href: "/revise", group: "Nav", keywords: ["coach", "smart practice", "today", "review", "revise", "due", "wrong answers", "weak"], flag: "learn" },
  { id: "practise", label: "Practise", hint: "Five games and exam practice", href: "/practise", group: "Nav", keywords: ["practice", "games", "game", "play", "clinical", "skills", "cases"], flag: "learn" },
  { id: "quiz", label: "Quick quiz", hint: "Test your facts", href: "/games/quiz", group: "Tools", keywords: ["quiz", "facts", "mcq", "medicine puzzles", "rx", "terms", "words", "criteria", "sort", "quiz path"], flag: "learn" },
  { id: "progress", label: "My progress", hint: "Points, hours, strong and weak topics", href: "/progress", group: "Nav", keywords: ["my journey", "journey", "timeline", "history", "hours", "strengths", "weak", "mastery", "report"] },
  { id: "my-record", label: "My record", hint: "OPD cases, attendance and tests on one page", href: "/me/record", group: "Nav", keywords: ["record", "attendance", "cases", "pdf", "report"] },
  { id: "care", label: "Calm and self-checks", hint: "Breathe, slow down, or check how you are doing", href: "/me/care", group: "Nav", keywords: ["calm", "breathing", "grounding", "stress", "anxiety", "mood", "wellbeing", "self check", "sleep"] },
  { id: "doubts", label: "Doubts", hint: "Ask your faculty", href: "/doubts", group: "Nav", keywords: ["question", "ask", "help"] },
  { id: "achievements", label: "Achievements", hint: "Badges and certificates", href: "/achievements", group: "Nav", keywords: ["badge", "certificate"] },
  { id: "leaderboard", label: "Leaderboard", hint: LEADERBOARD.explainer, href: LEADERBOARD.href, group: "Nav", keywords: ["league", "weekly", "ranking", "rankings", "rank", "points", "xp", "level", "teams", "streak"] },
  { id: "reflect", label: "Journal", href: "/reflect", group: "Nav", keywords: ["reflection", "diary"], flag: "journal" },

  // Where saved things are found again.
  { id: "marks", label: "Bookmarks and notes", hint: "Sections you saved in Study", href: "/study#marks", group: "Nav", keywords: ["bookmark", "my notes", "saved", "highlight"], flag: "learn" },
  { id: "saved-q", label: "Saved questions", hint: "Exam questions you saved", href: "/prep/saved", group: "Nav", keywords: ["saved", "bookmark", "starred"], flag: "learn" },
  { id: "mocks", label: "Mock tests", hint: "Timed papers with marking", href: "/prep/mock", group: "Tools", keywords: ["mock", "paper", "timed", "test"], flag: "learn" },
  { id: "long", label: "Long answers", hint: "Written answers", href: "/prep/long", group: "Tools", keywords: ["essay", "written", "long answer"], flag: "learn" },
  { id: "short", label: "Short answers", hint: "Three minutes each", href: "/prep/short", group: "Tools", keywords: ["short answer", "short notes", "one line", "key points"], flag: "learn" },

  { id: "daily", label: "Daily case", hint: "One new patient a day", href: "/practice/daily", group: "Tools", keywords: ["case", "diagnose", "daily"], flag: "learn" },
  { id: "mse", label: "Mental state exam", hint: "Name what you see", href: "/games/mse", group: "Tools", keywords: ["mse", "mental status", "mse lab"], flag: "learn" },
  { id: "formulation", label: "Formulation", hint: "5P formulation", href: "/practice/formulation", group: "Tools", keywords: ["5p", "narrative"], flag: "formulation" },
  { id: "detective", label: "Guess from clues", hint: "Recognise it", href: "/practice/detective", group: "Tools", keywords: ["clues", "detective", "case file", "two minute clinic"], flag: "learn" },
  { id: "scenarios", label: "Patient decisions", hint: "Choose what to do", href: "/practice/scenarios", group: "Tools", keywords: ["scenario", "dilemma", "choice", "what would you do", "risk", "refer"], flag: "learn" },
  { id: "terms", label: "Clinical words", hint: "From what people say to what you write", href: "/games/quiz?topic=words", group: "Tools", keywords: ["terms", "words", "vocabulary", "language", "say it clinically"], flag: "learn" },
  { id: "clock", label: "Against the clock", hint: "One minute of facts", href: "/games/blitz", group: "Tools", keywords: ["blitz", "timed", "fast"], flag: "learn" },
  { id: "duel", label: "Duel", hint: "Look-alike patients, you against another player", href: "/games/duel", group: "Tools", keywords: ["duel", "1v1", "match"], flag: "learn" },
  { id: "ward", label: "One patient, a whole week", hint: "Your choices change the ending", href: "/games/ward", group: "Tools", keywords: ["ward week", "story"], flag: "learn" },
  { id: "escape", label: "Solve a case together", hint: "With your team, or alone", href: "/games/escape", group: "Tools", keywords: ["escape room", "team"], flag: "learn" },
  { id: "osce", label: "Practical exam", hint: "One task, out loud", href: "/practice/osce", group: "Tools", keywords: ["exam", "station", "osce"], flag: "osce" },
  { id: "landmark", label: "Famous cases", hint: "The story, and what it taught", href: "/games/quiz?topic=famous", group: "Tools", keywords: ["cases", "history", "gage", "rosenhan", "milgram", "landmark"], flag: "learn" },
  { id: "ethics", label: "Law and ethics", hint: "What to do, then the law behind it", href: "/practice/scenarios?topic=law", group: "Tools", keywords: ["law", "dilemma", "consent", "mha", "pocso", "rci", "referral"], flag: "ethics" },
  { id: "notes", label: "Quick Notes", hint: "Criteria, comparisons, medicines, therapies and words", href: "/study/notes", group: "Tools", keywords: ["notes", "quick reference", "summary", "revision", "glossary", "dictionary", "a-z", "lookup", "criteria", "drug", "medicine", "meaning"], flag: "learn" },
];

/** The admin side: what can be started at once, then every page of the one menu list (admin-places.ts), so search and the menu always agree. */
const ADMIN_ALL: PaletteEntry[] = [
  ...ADMIN_ACTIONS.map((a) => ({ ...a, group: "Admin" as const })),
  ...ADMIN_PAGES.map((p) => ({
    id: `am-${p.href}`,
    label: p.label,
    hint: [p.under === p.label ? null : p.under, p.hint].filter(Boolean).join(" · "),
    href: p.href,
    group: "Admin" as const,
    keywords: [...(p.keywords ?? []), p.under.toLowerCase()],
    start: p.start,
    superOnly: p.superOnly,
  })),
];

export const STATIC_ENTRIES: PaletteEntry[] = [...TOOLS, ...ADMIN_ALL];

/**
 * What this person may be offered: no tool whose switch is off (it would open
 * "Not unlocked yet"), no section switched off for them, and admin screens
 * only for admins.
 */
export function visibleEntries(
  entries: PaletteEntry[],
  { flags = {}, blocked = () => false, isAdmin = false, viewOnly = false, allowed = () => true }: { flags?: Record<string, string>; blocked?: (href: string) => boolean; isAdmin?: boolean; /** A View Admin. */ viewOnly?: boolean; /** The account's own reach (a lecture-only account: lectures, doubts, alerts). */ allowed?: (href: string) => boolean },
): PaletteEntry[] {
  return entries.filter((e) => {
    if (!isAdmin && (e.group === "Admin" || e.href.startsWith("/admin"))) return false;
    if (viewOnly && e.superOnly) return false;
    if (e.flag && ![e.flag].flat().some((f) => flags[f] === "unlocked")) return false;
    const path = e.href.split(/[?#]/)[0];
    if (e.href.startsWith("/") && !allowed(path)) return false;
    return !(e.href.startsWith("/") && blocked(path));
  });
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** `word` stands as a whole word (or words) inside `text`: "xp" is not in "experience". */
const hasWord = (text: string, word: string) => new RegExp(`(^|[^a-z0-9])${escapeRe(word)}($|[^a-z0-9])`).test(text);

/** Quick Reference entries (the index is built server-side in src/lib/reference/data.ts). */
export function referencePaletteEntries(items: { slug: string; label: string; kind: string; aliases: string[] }[]): PaletteEntry[] {
  const kind: Record<string, string> = { disorder: "Disorder", medicine: "Medicine", term: "Word" };
  return items.map((i) => ({ id: `ref-${i.slug}`, label: i.label, hint: `Quick Reference · ${kind[i.kind] ?? ""}`, href: `/study/reference/${i.slug}`, group: "Reference", keywords: i.aliases.map((a) => a.toLowerCase()) }));
}

/** Every Study module, found by its name or any of its section titles. */
export function modulePaletteEntries(mods: { id: string; num: number; title: string; sections: { title: string }[] }[]): PaletteEntry[] {
  return mods.map((m) => ({
    id: `mod-${m.id}`,
    label: m.title,
    hint: `Study · Module ${m.num}`,
    href: `/study/${m.id}`,
    group: "Study" as const,
    keywords: m.sections.map((s) => s.title.toLowerCase()).filter((t) => t.length > 3 && !/^(level check|check yourself|module test|q&a bank)/.test(t)),
    flag: "learn",
  }));
}

/** Every medicine, found by its name, brand names or class. */
export function medicinePaletteEntries(meds: { id: string; name: string; cls: string; brands: string[] }[]): PaletteEntry[] {
  return meds.map((m) => ({ id: `med-${m.id}`, label: m.name, hint: `Medicines · ${m.cls}`, href: `/practice/medicines/${m.id}`, group: "Medicines" as const, keywords: [...m.brands, m.cls].map((k) => k.toLowerCase()) }));
}

/** The few places offered before anything is typed: the menu, in order (admins: their daily pages). */
export function startEntries(entries: PaletteEntry[], admin = false): PaletteEntry[] {
  if (admin) return entries.filter((e) => e.group === "Admin" && e.start).slice(0, 12);
  return entries.filter((e) => e.group === "Nav").slice(0, 9);
}

/** Score a query against an entry: exact label hit > keyword hit > hint hit. */
export function scoreEntry(entry: PaletteEntry, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const label = entry.label.toLowerCase();
  const hint = (entry.hint ?? "").toLowerCase();
  const kws = (entry.keywords ?? []).map((k) => k.toLowerCase());
  if (label === q) return 100;
  // A page used every day, by one of its other names ("leave" opens Requests).
  if (entry.start && kws.includes(q)) return 85;
  if (label.startsWith(q)) return 80;
  // A whole word of its name ("ethics" in "Law and ethics").
  if (q.length > 3 && hasWord(label, q)) return 75;
  // One of its other names, whole ("mse lab"), before a page that only has the word somewhere.
  if (q.length > 3 && kws.includes(q)) return 70;
  if (label.includes(q)) return 60;
  // A keyword that starts with what was typed, or a whole keyword inside a longer query.
  if (kws.some((k) => k.includes(q) || (k.length > 1 && hasWord(q, k)))) return 40;
  if (hint.includes(q)) return 20;
  return 0;
}

type Indexed = { index: ReturnType<typeof createIndex<SearchDoc & { entry: PaletteEntry }>> };
const indexes = new WeakMap<PaletteEntry[], Indexed>();
function fuzzyIndex(entries: PaletteEntry[]): Indexed {
  let x = indexes.get(entries);
  if (!x) {
    x = { index: createIndex(entries.map((e) => ({ id: e.id, type: e.group, title: e.label, meta: e.hint, keywords: e.keywords, entry: e }))) };
    indexes.set(entries, x);
  }
  return x;
}

/**
 * Search the page's own entries. Exact words first (the ranking above), then,
 * while there is room, near misses: "lithum", "skizophrenia", "formulaton".
 */
export function searchPalette(entries: PaletteEntry[], query: string, max = 12): PaletteEntry[] {
  const strict = entries
    .map((e) => ({ e, score: scoreEntry(e, query) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.e.label.localeCompare(b.e.label))
    .map((x) => x.e)
    .slice(0, max);
  if (strict.length >= max || query.trim().length < 3) return strict;
  const seen = new Set(strict.map((e) => e.id));
  const near = fuzzyIndex(entries)
    .index.search(query, { limit: max, perType: max })
    .map((h) => h.doc.entry)
    .filter((e) => !seen.has(e.id));
  return [...strict, ...near].slice(0, max);
}

/** A server search result (/api/search) as a row of the palette. */
export type ServerHit = { id: string; type: string; title: string; meta: string; href: string; mobile?: string };
const SERVER_GROUP: Record<string, PaletteGroup> = { lecture: "Lectures", file: "Files", module: "Study", section: "Topics", note: "Notes", medicine: "Medicines", glossary: "Reference", case: "Cases", student: "Students" };
export function serverEntries(hits: readonly ServerHit[]): PaletteEntry[] {
  return hits.map((h) => ({ id: `srv-${h.id}`, label: h.title, hint: h.meta || undefined, href: h.href, group: SERVER_GROUP[h.type] ?? "Tools", ...(h.mobile ? { mobile: h.mobile } : {}) }));
}

/** The page's own matches and the server's, one row per page, the page's first. */
export function mergeResults(local: readonly PaletteEntry[], server: readonly PaletteEntry[], max = 24): PaletteEntry[] {
  const seen = new Set(local.map((e) => e.href));
  return [...local, ...server.filter((e) => !seen.has(e.href) && (seen.add(e.href), true))].slice(0, max);
}

/** Groups in a fixed order, so rows do not jump about as the server answers. */
export const GROUP_ORDER: readonly PaletteGroup[] = ["Nav", "Students", "Courses", "Lectures", "Cohorts", "Sessions", "Study", "Topics", "Notes", "Medicines", "Reference", "Cases", "Tools", "Files", "Admin"];
export function groupEntries(results: readonly PaletteEntry[]): { group: PaletteGroup; items: PaletteEntry[] }[] {
  const out: { group: PaletteGroup; items: PaletteEntry[] }[] = [];
  for (const g of GROUP_ORDER) {
    const items = results.filter((r) => r.group === g);
    if (items.length) out.push({ group: g, items });
  }
  return out;
}
