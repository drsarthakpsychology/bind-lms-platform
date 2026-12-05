"use client";

import { usePathname } from "next/navigation";
import { GameLoading, HubLoading } from "@/components/ds/loading";

/**
 * Loading for /games and /practice in the new design. One loading file covers
 * the hub and every activity under it, so the shape follows the address: the
 * hub's title and cards on the hub itself, the game frame (Back, the name, the
 * first choices) everywhere below it. Nothing jumps when the screen lands.
 */
export function PlayLoading({ hub, title, cards }: { hub: string; title: string; cards: number }) {
  const path = usePathname();
  if (path === hub) return <HubLoading title={title} groups={3} cards={cards} />;
  return <GameLoading />;
}
