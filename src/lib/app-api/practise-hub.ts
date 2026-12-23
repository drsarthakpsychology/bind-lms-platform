import "server-only";
import type { Profile } from "@/lib/auth/session";
import { readFlags, type FlagStatus } from "@/lib/flags";
import { blockedList, loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { blockedBy } from "@/lib/access/features";
import { createClient } from "@/lib/supabase/server";
import { OLD_GAMES, OLD_TOOLS, shownTools, type ShownTool } from "@/lib/practise/tools";
import { openMore, openPlaces, openPractical, type PlaceId } from "@/lib/practise/places";
import { placeStates } from "@/lib/practise/states";
import { LEVELS } from "@/lib/games-sims/mse/rules";
import { DECISION_TOPICS, LAW_TOPICS } from "@/lib/learn/decision-topics";
import { FAMILIES } from "@/lib/learn/detective-rules";
import { QUIZ_TOPICS } from "@/lib/quick/types";
import { BOARDS } from "@/lib/standing/boards";
import { computePracticeStates, type SurfaceState } from "@/lib/practice/practice-state";
import { recentPracticeVisits } from "@/lib/practice/resume";
import { pickResume } from "@/lib/practice/resume-pick";
import { hubNewCasesBoth } from "@/lib/cases/hubs";
import { toAppTarget } from "./target";
import type { PlaceTopic, PractiseHubData, PractiseRow, PractiseToolId } from "./contract-practise-admin";

/**
 * The app's Practise tab (GET /practise): `places` for newer apps, and the
 * older rows for phones that do not know them. Kept apart from the tools
 * (./practise.ts) so this route does not load every tool's content on a cold
 * start. Every read starts at once: the flags and the switched-off sections
 * (already read by the guard), the per-tool states, the last practice page
 * and the new-case counts.
 */

/** Web page to app tool id, for the tools the app draws natively. */
export const TOOL_OF_HREF: Record<string, PractiseToolId> = {
  "/practice/daily": "daily",
  "/practice/mse": "mse",
  "/practice/formulation": "formulation",
  "/practice/detective": "detective",
  "/practice/two-minute-clinic": "two-minute",
  "/practice/scenarios": "wwyd",
  "/practice/terms": "terms",
  "/practice/judgment": "judgment",
  "/practice/ethics": "ethics",
  "/practice/out-of-depth": "out-of-depth",
  "/practice/osce": "osce",
  "/practice/landmark": "landmark",
  "/practice/weak-spots": "weak-spots",
  "/games/blitz": "blitz",
  "/games/sort": "sort",
  "/games/mse": "mse-lab",
  "/games/ward": "ward",
  "/games/rx": "rx",
  "/games/duel": "duel",
  "/games/escape": "escape",
  "/games/comorbid": "comorbid",
};

const CHIP: Record<string, string> = { in_progress: "In progress", done_today: "Done today", due: "Due" };

function toolRow(t: ShownTool): PractiseRow {
  const id = TOOL_OF_HREF[t.href] ?? t.href.split("/").filter(Boolean).pop() ?? t.href;
  return { id, title: t.title, meta: t.text, kind: "case", target: toAppTarget(t.href), trailing: t.state?.state ? (CHIP[t.state.state] ?? null) : null, locked: t.locked, play: TOOL_OF_HREF[t.href] ? "native" : "web" };
}

/** The topics a game's sheet offers, from the lists the website's games use. */
function topicsOf(id: PlaceId, law: boolean): PlaceTopic[] {
  if (id === "quiz") return QUIZ_TOPICS.map(({ id, label, line }) => ({ id, label, line }));
  if (id === "clues") return FAMILIES.map(({ id, label, line }) => ({ id, label, line }));
  if (id === "decisions") return DECISION_TOPICS.filter((t) => law || !LAW_TOPICS.has(t.id)).map(({ id, label, line }) => ({ id, label, line }));
  if (id === "mse") return [{ id: "all", label: "My level", line: "Gets harder after three good rounds." }, ...LEVELS.map(({ id, label, line }) => ({ id: String(id), label, line }))];
  return [];
}

/** GET /practise: the website's two hubs and Exam Prep, gated the same way. */
export async function practiseHub(profile: Profile): Promise<PractiseHubData> {
  const supabase = await createClient();
  const wordsP = placeStates(profile.id);
  const statesP = computePracticeStates(supabase, profile.id).catch(() => ({}) as Record<string, SurfaceState>);
  const visitsP = recentPracticeVisits(profile.id);
  const [flags, blocks] = await Promise.all([readFlags(), profile.role === "student" ? loadMyBlocks(profile.id) : Promise.resolve<BlocksRead>({ ready: true, blocked: [] })]);
  const blocked = blockedList(blocks);
  const isBlocked = (href: string) => Boolean(blockedBy(href, blocked));
  const learn: FlagStatus | undefined = flags.learn;
  const gamesOpen = (learn === "unlocked" || learn === "live") && !isBlocked("/games");
  const [states, visits, newCases, words] = await Promise.all([statesP, visitsP, hubNewCasesBoth(profile.id, { games: gamesOpen }), wordsP]);
  const open = shownTools(OLD_TOOLS, flags, states, isBlocked);
  const access = { scope: profile.scope as "full" | "lectures_only", showStudy: learn === "unlocked", blocked, flags: flags as Record<string, string> };
  const game = (g: (typeof OLD_GAMES)[number]): PractiseRow => ({ id: TOOL_OF_HREF[g.href] ?? g.href, title: g.title, meta: g.text, kind: "game", target: toAppTarget(g.href), trailing: null, locked: learn !== "unlocked", play: "native" });
  const prepOpen = (learn === "unlocked" || learn === "live") && !isBlocked("/prep");
  const resume = open.length ? pickResume(visits, open.map((t) => ({ href: t.href, title: t.title }))) : null;
  const board = (key: keyof typeof BOARDS, open: boolean): PractiseRow[] => (open ? [{ id: key, title: BOARDS[key].label, meta: BOARDS[key].explainer, kind: "board", target: toAppTarget(BOARDS[key].href), trailing: BOARDS[key].period, locked: false, play: "native" }] : []);
  return {
    v: 1,
    cases: open.map(toolRow),
    games: gamesOpen ? OLD_GAMES.map(game) : [],
    prep: prepOpen ? [{ id: "prep", title: "Exam practice", meta: "Questions with answers and explanations", kind: "prep", target: toAppTarget("/prep"), trailing: null, locked: learn !== "unlocked", play: "native" }] : [],
    boards: [...board("league", !isBlocked("/leaderboard")), ...board("quiz", gamesOpen), ...board("overall", !isBlocked("/leaderboard"))],
    newCases: { practice: newCases.practice, games: gamesOpen ? newCases.games : null },
    // The five games, Revise today and Exam practice: what newer apps draw.
    places: openPlaces(access).map((p) => {
      const topics = topicsOf(p.id, flags.ethics === "unlocked" && !isBlocked("/practice/ethics"));
      const more = openMore(p.id, access);
      return {
        id: p.id,
        title: p.title,
        line: p.skill,
        state: words[p.id] ?? null,
        target: toAppTarget(p.href),
        ...(topics.length ? { topics } : {}),
        ...(more ? { more: { title: more.title, choices: more.choices.map(({ id, label, line, href }) => ({ id, label, line, target: toAppTarget(href) })) } } : {}),
      };
    }),
    practical: openPractical(access).map((p) => ({ id: p.id, title: p.title, line: p.line, target: toAppTarget(p.href) })),
    resume: resume ? { title: resume.title, target: toAppTarget(resume.href) } : null,
  };
}

