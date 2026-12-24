import * as React from "react";
import type { Metadata } from "next";
import { CalendarCheck2, ClipboardCheck, ListChecks, Route, Search, Sun, Target } from "lucide-react";
import { PageFrame, Row, RowList, Tile, TileGrid } from "@/components/ds";
import { blockedBy } from "@/lib/access/features";
import { openPlaces, type Place, type PlaceId } from "@/lib/practise/places";
import { DONE_TODAY, placeStates, type PlaceStates } from "@/lib/practise/states";
import { loadNavAccess } from "@/lib/ui/access";

export const metadata: Metadata = { title: "Practise" };

const ICON: Record<PlaceId, React.ReactNode> = { daily: <Sun />, clues: <Search />, decisions: <Route />, quiz: <Target />, mse: <ListChecks />, revise: <CalendarCheck2 />, exam: <ClipboardCheck /> };

/**
 * Practise: five games, each named for what it trains, then Revise today and
 * Exam practice. A tile opens straight on its first question. The tiles are
 * there at once; the small word on each (done, half way, how many are due)
 * follows when it is known.
 */
export default async function PractisePage() {
  const nav = await loadNavAccess();
  if (!nav) return null;
  const places = openPlaces(nav.access);
  if (!places.length) {
    return (
      <PageFrame title="Practise" area="practise" width="hub">
        <p className="type-body text-muted-foreground">Nothing to practise yet. Your games open here when your course starts.</p>
      </PageFrame>
    );
  }
  const states = placeStates(nav.profile.id);
  const games = places.filter((p) => p.kind === "game");
  const rest = places.filter((p) => p.kind !== "game");
  return (
    <PageFrame title="Practise" area="practise" width="hub">
      <div className="flex flex-col gap-6">
        <TileGrid label="Games">
          {games.map((p, i) => (
            <PlaceTile key={p.id} p={p} states={states} lead={i === 0} wide={i === 0} />
          ))}
        </TileGrid>
        <TileGrid label="Revise and exams" className="lg:grid-cols-2!">
          {rest.map((p) => (
            <PlaceTile key={p.id} p={p} states={states} />
          ))}
        </TileGrid>
        {blockedBy("/leaderboard", nav.access.blocked ?? []) ? null : (
          <RowList>
            <Row href="/leaderboard" title="Leaderboard" meta="This week in your batch" />
          </RowList>
        )}
      </div>
    </PageFrame>
  );
}

function PlaceTile({ p, states, lead = false, wide = false }: { p: Place; states: Promise<PlaceStates>; lead?: boolean; wide?: boolean }) {
  return (
    <Tile
      href={p.href}
      tone={lead ? "blue" : p.id === "revise" ? "wash" : "plain"}
      size={wide ? 2 : 1}
      icon={ICON[p.id]}
      title={p.title}
      meta={p.skill}
      aside={
        <React.Suspense fallback={null}>
          <State id={p.id} states={states} />
        </React.Suspense>
      }
    />
  );
}

async function State({ id, states }: { id: PlaceId; states: Promise<PlaceStates> }) {
  const word = (await states)[id];
  return word ? <span className={word === DONE_TODAY ? "ds-pop inline-block" : undefined}>{word}</span> : null;
}
