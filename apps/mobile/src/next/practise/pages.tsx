import * as React from "react";

import { Blitz } from "./blitz";
import { Any } from "./any-case";
import { Clues } from "./clues";
import { Daily } from "./daily";
import { Decisions } from "./decisions";
import { Duel } from "./duel";
import { Escape } from "./escape";
import { Empty, openTab, Screen } from "./kit";
import { Mse } from "./mse";
import { Quiz, Revise } from "./quiz";
import { Ward } from "./ward";

const GAME: Record<string, React.ComponentType> = { quiz: Quiz, revise: Revise, blitz: Blitz, duel: Duel, mse: Mse, ward: Ward, escape: Escape };
const CASE: Record<string, React.ComponentType> = { daily: Daily, detective: Clues, wwyd: Decisions, investigate: Any };
/** An address of an older app or a tool that is not open: one kind line and the way on. */
const Gone = () => (
  <Screen title="Practise" back="/practise">
    <Empty title="This one is not here any more" button="See the games" onPress={() => openTab("/practise")}>
      There are five games now.
    </Empty>
  </Screen>
);
const page = (map: Record<string, React.ComponentType>, id: string) => React.createElement(Object.hasOwn(map, id) ? map[id]! : Gone);
export const gamePage = (id: string): React.ReactElement => page(GAME, id);
export const casePage = (id: string): React.ReactElement => page(CASE, id);
