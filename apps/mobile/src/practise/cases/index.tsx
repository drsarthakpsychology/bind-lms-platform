import { Redirect, useLocalSearchParams } from "expo-router";
import * as React from "react";

import { QuietEmpty } from "@/ds";
import { accentFor, AccentProvider } from "../accents";
import { caseTool } from "../catalog";
import { GameFrame } from "../frame";
import { DailyCase } from "./daily";
import { DetectiveCase } from "./detective";
import { InvestigateScreen } from "./investigate";
import { ToolCaseScreen } from "./tool";
import { RichCaseScreen } from "../player/rich";
import { SHOWN } from "@/lib/shown";

/** Case tools that became part of a game. Old links and what this phone remembers still open the right thing. */
export const MOVED_CASES: Record<string, string> = {
  "say-it": "/game/quiz?topic=words",
  landmark: "/game/quiz?topic=famous",
  ethics: "/case/wwyd?topic=law",
  "out-of-depth": "/case/wwyd?topic=refer",
  "two-minute": "/case/detective?topic=patient",
  library: "/practise",
};

/** Every case tool by its id (/case/:id). */
export function CaseRoute() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const t = caseTool(String(id));
  // The full case player, on the design sample (src/practise/player/mock.ts): hidden until the rich cases are on the website.
  if (id === "full" && SHOWN.fullCasePlayer)
    return (
      <AccentProvider value={accentFor("rich")}>
        <RichCaseScreen />
      </AccentProvider>
    );
  // Investigate any case: daily work-ups played again, kept on this phone (opened from the daily case).
  if (id === "investigate")
    return (
      <AccentProvider value={accentFor("daily")}>
        <InvestigateScreen />
      </AccentProvider>
    );
  const screen = t?.kind === "daily" ? <DailyCase /> : t?.kind === "detective" ? <DetectiveCase /> : t?.kind === "tool" && t.toolId ? <ToolCaseScreen key={t.toolId} tool={t.toolId} /> : null;
  const moved = MOVED_CASES[String(id)];
  if (moved) return <Redirect href={moved as never} />;
  if (screen) return <AccentProvider value={accentFor(String(id))}>{screen}</AccentProvider>;
  return (
    <GameFrame title="Case">
      <QuietEmpty title="No case tool by that name" body="Go back to Practise and pick one from the list." />
    </GameFrame>
  );
}
