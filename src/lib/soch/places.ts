/**
 * Where Soch may appear, in which mood, and what he says. The one list for the
 * website and the app: the app keeps an exact copy at
 * apps/mobile/src/soch/places.ts (src/lib/soch/places.test.ts fails if they
 * differ). No imports from React or from either platform.
 *
 * The rules (owner, 23 Dec):
 * - He helps or he is not there: answers, finished rounds, streaks and rest
 *   days, empty pages, waits, the first welcome.
 * - Never near suicide, self-harm, trauma or other heavy content, beside a
 *   patient's story, in a timed test, while marking attendance, on admin
 *   screens, certificates, or an error about lost work.
 * - Quiet most of the time. Kind when an answer is wrong, never mocking.
 */
import type { SochState } from "./rig";

type Place = {
  mood: SochState;
  /** The picture in plain words, for screen readers. */
  alt: string;
  /** What he says in the pop-up, or the words that go beside him. */
  lines?: readonly string[];
};

export const SOCH_PLACES = {
  // While answering
  right: { mood: "right", alt: "Soch with a thumbs up", lines: ["Yes. That is the one.", "Clear thinking.", "You knew that.", "Right. On to the next."] },
  run: { mood: "streak", alt: "Soch holding a small flame", lines: ["Right again. You are in rhythm.", "That is a good run.", "Steady. Keep going."] },
  comeback: { mood: "right", alt: "Soch with a thumbs up", lines: ["There it is.", "You stayed with it. That worked.", "Back on track."] },
  near: { mood: "thinking", alt: "Soch thinking", lines: ["Close. One small thing to fix.", "Most of it is right.", "Nearly. Read the why once."] },
  wrong: { mood: "wrong", alt: "Soch with open hands and a kind smile", lines: ["That is okay. Read the why, then go on.", "No rush. Take the next one slowly.", "A miss now helps it stick later.", "Tricky one. The reason is right there."] },
  // A finished lesson, quiz or game
  "finish-win": { mood: "win", alt: "Soch in sunglasses, smiling", lines: ["Great round. Enjoy this one.", "Shades on. You earned it.", "That was strong work."] },
  "finish-good": { mood: "right", alt: "Soch with a thumbs up", lines: ["Good round. It is adding up.", "Done, and done well.", "Nice work. Take a breath."] },
  "finish-low": { mood: "reading", alt: "Soch reading a book", lines: ["Round done. Read the missed ones once more.", "Hard round, and you finished it.", "One more look and these will settle."] },
  // Days in a row
  streak: { mood: "streak", alt: "Soch holding a small flame" },
  rest: { mood: "resting", alt: "Soch asleep", lines: ["Yesterday was your rest day. Your count is safe."] },
  // Pages
  welcome: { mood: "team", alt: "Soch waving with two friends", lines: ["Hi, I am Soch. Start with the first lecture. The rest can wait."] },
  empty: { mood: "empty", alt: "Soch looking out of an empty box" },
  clear: { mood: "resting", alt: "Soch asleep" },
  slow: { mood: "waiting", alt: "Soch nodding to music while he waits" },
  offline: { mood: "offline", alt: "Soch holding a loose plug" },
} as const satisfies Record<string, Place>;
export type SochPlace = keyof typeof SOCH_PLACES;

export const sochMood = (place: SochPlace): SochState => SOCH_PLACES[place].mood;
export const sochAlt = (place: SochPlace): string => SOCH_PLACES[place].alt;
export function sochLines(place: SochPlace): readonly string[] {
  const p: Place = SOCH_PLACES[place];
  return p.lines ?? [];
}

/**
 * The rounds he may join. Everything else (patient cases, interviews, the
 * ward, duels, timed rounds, mock tests) stays without him.
 */
export const SOCH_ROUNDS = ["quiz", "lesson", "recall", "prep", "map"] as const;
export type SochRound = (typeof SOCH_ROUNDS)[number];

/** Whole areas he never enters, whatever a component asks for (website and app addresses). A heavy topic in the address counts too. */
const QUIET = new Set([
  "admin", "attendance", "scan", "clinic", "opd", "admin-preview",
  "mock", "blitz", "duel", "selfcheck", "placement", "osce",
  "case", "cases", "casebook", "interview", "sim", "simulator", "ward", "escape", "daily", "detective", "casefile", "judgment", "mse", "roleplay",
  "calm", "reflect", "journal",
  "certificate", "certificates", "verify",
]);
export function sochQuiet(path: string | null | undefined): boolean {
  const at = (path ?? "").toLowerCase().split(/[?#]/)[0]!;
  return isHeavy(at) || at.split("/").some((s) => QUIET.has(s));
}

const HEAVY = /suicid|self[- ]?harm|self[- ]?injur|nssi|overdos|lethal|trauma|ptsd|abus|rape|sexual assault|assault|violen|molest|incest|homicid|murder|death|dying|\bdie[ds]?\b|\bdead\b|\bkill|grief|griev|bereave|stillb|miscarr|disaster|crisis|emergenc|postvention|neglect|tortur|bully|bullie|refugee|terminal(ly)? ill|palliative|hopeless|end(ing|ed)? (his|her|their|my|your|one's) (own )?life|(hurt|cut|harm|hang|burn|poison)(s|ed|ing|ting)? (him|her|them|my|your)sel/i;
/** Suicide, self-harm, trauma, death and the like. */
export const isHeavy = (text: string): boolean => HEAVY.test(text);

/** Everything a question holds, as one text to look through: words, choices, even its id. */
export const aboutOf = (...parts: unknown[]): string => parts.map((p) => (typeof p === "string" ? p : (JSON.stringify(p) ?? ""))).join(" ");

const PATIENT = /"(vignette|case|passage|lines)":|\b\d{1,3}[- ]?(year|yr|month|week)s?[- ]?old\b|\b(patient|client|he|she|his|her|him)\b|\b(mr|mrs|ms|miss)\.? [A-Z]|\b(a|an|the|this) (\w+ )?(man|woman|boy|girl|child|student|mother|father|person)\b/i;
/** Reads like a patient's story. Errs on the side of yes: he simply stays away. */
export const isPatientStory = (text: string): boolean => PATIENT.test(text);

/** He does not come back within this long, except to close a round. */
export const SOCH_GAP_MS = 45_000;
/** He leaves by himself after this long. */
export const SOCH_SHOW_MS = 4_500;
/** With "Funny reactions" on, a cat or dog now and then takes his turn. */
export const PET_RATE = 1 / 6;

export type SochAsk = {
  /** Why something would show at all (lib/reactions/trigger), or "end" for a finished round. */
  why: "first-right" | "streak" | "surprise" | "wrong-run" | "random" | "end";
  round?: SochRound;
  /** The question's words, or the round's topics. Without it he stays away. */
  about?: string;
  /** A finished round: the words shown on that same screen (the missed questions). A patient among them, and he stays away. */
  beside?: string;
  sochOn: boolean;
  funnyOn: boolean;
  /** When he last showed (0 if never). */
  lastSochAt: number;
  now: number;
  rand: () => number;
};

/** May a finished round's screen hold him: nothing heavy in it, and no patient's story on it. */
export const sochMayClose = (about: string, beside = ""): boolean => !isHeavy(`${about} ${beside}`) && !isPatientStory(beside);

/** Who shows up: Soch, a cat or dog sticker, or nobody. */
export function whoShows({ why, round, about, beside = "", sochOn, funnyOn, lastSochAt, now, rand }: SochAsk): "soch" | "sticker" | null {
  if (isHeavy(`${about ?? ""} ${beside}`)) return null;
  const may = sochOn && round !== undefined && !!about && !isPatientStory(why === "end" ? beside : about);
  if (!may) return funnyOn ? "sticker" : null;
  // An ordinary answer passes without a word; a pet turns up only rarely.
  if (why === "random") return funnyOn && rand() < PET_RATE ? "sticker" : null;
  if (why !== "end" && lastSochAt > 0 && now - lastSochAt < SOCH_GAP_MS) return null;
  return funnyOn && rand() < PET_RATE ? "sticker" : "soch";
}

type Mood = "right" | "streak" | "surprise" | "near" | "wrong";
/** The reaction mood (lib/reactions) as one of his places. */
export function sochPlaceFor(mood: Mood, end: boolean): SochPlace {
  if (end) return mood === "streak" ? "finish-win" : mood === "right" || mood === "surprise" ? "finish-good" : "finish-low";
  return mood === "streak" ? "run" : mood === "surprise" ? "comeback" : mood;
}

let lastLine = "";
/** One of his lines for a place, never the same one twice running. */
export function sochLine(place: SochPlace, rand: () => number): string {
  const all = sochLines(place);
  const fresh = all.filter((l) => l !== lastLine);
  const list = fresh.length ? fresh : all;
  return (lastLine = list[Math.floor(rand() * list.length) % Math.max(1, list.length)] ?? "");
}

/** The leaderboard's week: the day after a rest day he rests; with today done and three or more days he holds the flame. */
export function sochStreakPlace(s: { days: number; todayDone: boolean; week: readonly { state: string }[] }): "rest" | "streak" | null {
  if (s.days > 0 && s.todayDone) return s.days >= 3 ? "streak" : null;
  const today = s.week.findIndex((d) => d.state === "today");
  return s.days > 0 && today > 0 && s.week[today - 1]?.state === "rest" ? "rest" : null;
}
