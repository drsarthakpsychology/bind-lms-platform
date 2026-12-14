"use client";

import type { ReactElement } from "react";
import { usePathname } from "next/navigation";
import { ArticleLoading, CourseLoading, GameListLoading, GameLoading, HubLoading, ListLoading, StatsLoading } from "@/components/ds/loading";

/** Addresses under /games and /practice that are lists, hubs or redirects, not a game. Exact matches only. */
const SHAPES: Record<string, () => ReactElement> = {
  "/games/lab": () => <ListLoading back rows={6} sub />,
  "/games/lab/cases": () => <ListLoading back rows={7} sub />,
  "/games/leaderboard": () => <ListLoading back="Games" width="reading" rows={8} lead />,
  "/games/progress": () => <StatsLoading title="Progress" numbers={2} />,
  "/practice/library": () => <GameListLoading title="Case library" rows={7} />,
  "/practice/medicines": () => <HubLoading title="Medicines" groups={2} />,
  "/practice/modules": () => <CourseLoading />,
  "/practice/passport": () => <StatsLoading title="Skills passport" />,
  "/practice/leaderboard": () => <ListLoading back="Leaderboard" width="reading" rows={8} lead />,
};

/** The shape for an address; a game gets the game frame. Pure, for tests. */
export function playShape(path: string, hub: string, title: string, cards: number): ReactElement {
  if (path === hub) return <HubLoading title={title} groups={3} cards={cards} />;
  const shape = SHAPES[path];
  if (shape) return shape();
  // One medicine: a reading page with the way back.
  if (path.startsWith("/practice/medicines/")) return <ArticleLoading back="Medicines" />;
  return <GameLoading />;
}

/**
 * Loading for /games and /practice in the new design. One loading file covers
 * the hub and every activity under it, so the shape follows the address: the
 * hub's title and cards on the hub itself, a list for the list pages (lab,
 * case library, boards), a reading page for one medicine, and the game frame
 * (Back, the name, the first choices) for a game. Nothing jumps when it lands.
 */
export function PlayLoading({ hub, title, cards }: { hub: string; title: string; cards: number }) {
  const path = usePathname();
  return playShape(path, hub, title, cards);
}
