import { useQuery } from "@tanstack/react-query";

import { api } from "@/auth";
import type { PointsBoard, PointsRow, PractiseHubData, PractisePlace } from "@/practise/contract";
import { readQuery, useRead } from "@/practise/api";

/**
 * Practise in the new app. The games, exam practice and the first page use the server's present routes
 * (src/practise/api.ts). Only the leaderboard has a new contract, because its rule changes:
 *
 *   GET /leaderboards/week  answers `Board`
 *
 * WAITS FOR THE SERVER (docs/BUILD_PLAN.md, "Waits for the server"): the parts "50 right answers, 25 mistakes
 * fixed, 25 helping", the all time board and the place with neighbours for everybody. Until then the live app
 * turns today's answer (GET /leaderboards/points) into this shape: the parts and their words are the server's own,
 * and what it does not have is simply not there.
 */
export type BoardPerson = { /** Null in the lower half: no number is said there. */ place: number | null; name: string; points: number; me?: boolean; /** How far they moved: "Up 14". */ note?: string };
export type BoardPart = { key: string; title: string; line: string; points: number; max: number };
export type Board = {
  /** "New week in 3 days" */
  weekLine: string;
  /** Null: no running batch, so only my own numbers. */
  batch: string | null;
  me: { week: number; max: number; allTime: number; place: number | null; /** "4 points to the next place." */ line: string | null; parts: BoardPart[]; hidden: boolean; canHide: boolean };
  notes: string[];
  top: BoardPerson[];
  /** Me with the one before and the one after. Empty when I am in the top three. */
  near: BoardPerson[];
  improved: { rows: BoardPerson[]; line: string | null; empty: string };
  all: { top: BoardPerson[]; near: BoardPerson[]; line: string | null } | null;
  /** Last week's first ones. */
  last: string[];
  empty: string;
};

const mock: typeof import("../mock/practise") | null = process.env.EXPO_PUBLIC_API_MODE === "mock" ? require("../mock/practise") : null;

const person = (r: PointsRow): BoardPerson => ({ place: r.rank, name: r.name, points: r.points, ...(r.me ? { me: true } : {}), ...(r.note ? { note: r.note } : {}) });
/** Today's answer in the new shape. Pure. */
export function boardOf(d: PointsBoard): Board {
  const of = (id: string) => d.boards.find((b) => b.id === id);
  const week = of("week");
  const better = of("improved");
  const rows = week?.rows ?? [];
  const top = rows.filter((r) => r.rank !== null && r.rank <= 3);
  const mine = rows.findIndex((r) => r.me);
  const inTop = mine >= 0 && top.includes(rows[mine]!);
  const near = mine < 0 || inTop ? [] : rows.slice(Math.max(0, mine - 1), mine + 2).filter((r) => !top.includes(r));
  return {
    weekLine: d.weekLine,
    batch: d.batch,
    me: { week: d.me.week, max: d.me.weekMax, allTime: d.me.allTime, place: mine >= 0 ? rows[mine]!.rank : null, line: week?.line ?? null, parts: d.me.parts, hidden: d.me.hidden, canHide: d.me.canHide },
    notes: d.notes,
    top: top.map(person),
    near: near.map(person),
    improved: { rows: (better?.rows ?? []).map(person), line: better?.line ?? null, empty: better?.empty ?? "" },
    all: null,
    last: d.winners.find((w) => w.id === "week")?.names ?? [],
    empty: week?.empty ?? "The board fills up as your batch practises this week.",
  };
}

export const boardKey = ["practise", "board"] as const;
export function useBoard() {
  return useQuery({ queryKey: boardKey, staleTime: 30_000, queryFn: async () => (mock ? mock.board() : boardOf(await api.get<PointsBoard>("/leaderboards/points"))) });
}
/** Show or hide my name for others. */
export async function hideMyName(hide: boolean): Promise<void> {
  if (mock) return mock.hide(hide);
  await api.put("/leaderboards/points", { hideName: hide });
}

/* ------------------------------------------------------------ first page */

export type GameId = "daily" | "clues" | "decisions" | "quiz" | "mse";
export const GAMES: { id: GameId; title: string; line: string; at: string }[] = [
  { id: "daily", title: "Daily case", line: "Work out the diagnosis", at: "/case/daily" },
  { id: "clues", title: "Guess from clues", line: "Name it from few clues", at: "/case/detective" },
  { id: "decisions", title: "Patient decisions", line: "Choose what to do", at: "/case/wwyd" },
  { id: "quiz", title: "Quick quiz", line: "Test your facts", at: "/game/quiz" },
  { id: "mse", title: "Mental state exam", line: "Name what you see", at: "/game/mse" },
];

export const useHub = () => useRead<PractiseHubData>("/practise");
export const hubKey = readQuery<PractiseHubData>("/practise").queryKey;
export const usePlaceOf = (id: string): PractisePlace | undefined => useHub().data?.places?.find((p) => p.id === id);

export type Next = { id: string; big: string; kind: string; lead: string; at: string; word: string; icon: "game" | "refresh" | "people" };
/** "12 due" as 12; 0 when nothing is due. */
export const dueOf = (places: readonly PractisePlace[]): number => Number(/^(\d+)/.exec(places.find((p) => p.id === "revise")?.state ?? "")?.[1] ?? 0);
const halfWay = (s: string | null) => !!s && /half|progress/i.test(s);
const doneToday = (s: string | null) => !!s && /done/i.test(s);

/**
 * What Start opens: today's patient until it is done (it has no other place on the page), then a round left half way, then what is due again, then a game not played
 * yet today. Only games this student can open are in `places`. Pure.
 */
export function pickNext(places: readonly PractisePlace[]): Next | null {
  const of = (id: string) => places.find((p) => p.id === id);
  const daily = of("daily");
  if (daily && !doneToday(daily.state) && !halfWay(daily.state)) return { id: "daily", kind: "Daily case", big: "A new patient", lead: "One a day. What is it?", at: "/case/daily", word: "Start", icon: "people" };
  const half = GAMES.find((g) => halfWay(of(g.id)?.state ?? null));
  if (half) return { id: half.id, kind: half.title, big: "Go on", lead: "You stopped in the middle", at: half.at, word: "Go on", icon: "game" };
  const due = dueOf(places);
  if (due > 0) return { id: "revise", kind: "Wrong answers again", big: `${due} back`, lead: due === 1 ? "You missed it before. Now it stays." : "You missed them before. Now they stay.", at: "/game/revise", word: "Start", icon: "refresh" };
  const g = GAMES.find((x) => of(x.id) && !doneToday(of(x.id)!.state) && x.id !== "daily") ?? GAMES.find((x) => of(x.id) && x.id !== "daily");
  return g ? { id: g.id, kind: "Next for you", big: g.title, lead: g.line, at: g.at, word: "Start", icon: "game" } : null;
}
export { doneToday, halfWay };
