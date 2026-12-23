import { Redirect, useLocalSearchParams } from "expo-router";
import * as React from "react";

import { QuietEmpty } from "@/ds";
import { accentFor, AccentProvider } from "../accents";
import { GameFrame } from "../frame";
import { BlitzGame } from "./blitz";
import { DuelGame } from "./duel";
import { EscapeGame } from "./escape";
import { MseGame } from "./mse";
import { QuizGame, ReviseGame } from "./quiz";
import { WardGame } from "./ward";

/**
 * Every game by its id (/game/:id): Quick quiz, Revise today and Mental state
 * exam, and the other ways to play that open from "Change topic".
 */
export const GAMES: Record<string, React.ComponentType> = {
  quiz: QuizGame,
  revise: ReviseGame,
  mse: MseGame,
  blitz: BlitzGame,
  duel: DuelGame,
  ward: WardGame,
  escape: EscapeGame,
};

/** Games that became a topic of Quick quiz. Old links and what this phone remembers still open the right thing. */
export const MOVED_GAMES: Record<string, string> = {
  quickfire: "/game/blitz",
  rx: "/game/quiz?topic=medicines",
  sort: "/game/quiz?topic=apart",
  comorbid: "/game/quiz?topic=apart",
};

export function GameRoute() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const G = GAMES[String(id)];
  if (G)
    return (
      <AccentProvider value={accentFor(String(id))}>
        <G />
      </AccentProvider>
    );
  const moved = MOVED_GAMES[String(id)];
  if (moved) return <Redirect href={moved as never} />;
  return (
    <GameFrame title="Game">
      <QuietEmpty title="No game by that name" body="Go back to Practise and pick one from the list." />
    </GameFrame>
  );
}
