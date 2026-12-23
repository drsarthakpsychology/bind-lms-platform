"use client";

import * as React from "react";
import type { Route } from "@/lib/meds/mechanisms";
import { ROUTE_NAME, journeyStops } from "@/lib/study/visual-data";
import { cn } from "@/lib/utils";
import { JourneyArt } from "@/components/sketch/journey-art";
import { Choice, Figure, Say } from "@/components/sketch/ink";

export function JourneySketch({ medName, target, routes, notes }: { medName: string; target: string; routes: Route[]; notes?: Record<string, string> }) {
  const [route, setRoute] = React.useState<Route>(routes[0] ?? "oral");
  const [i, setI] = React.useState(0);
  const stages = journeyStops({ drug: medName, target, notes }, route);
  const cur = stages[Math.min(i, stages.length - 1)];
  return (
    <Figure title={`${medName} through the body`}>
      {routes.length > 1 ? (
        <Choice
          label="Route"
          value={route}
          onChange={(r) => {
            setRoute(r);
            setI(0);
          }}
          options={routes.map((r) => ({ id: r, name: ROUTE_NAME[r] }))}
        />
      ) : null}
      <JourneyArt stops={stages.map((s) => s.id)} i={i} route={route} label={`${medName}: ${cur.name}`} />
      <ol className="flex flex-wrap gap-1.5 v2:gap-2" aria-label="Stages">
        {stages.map((s, k) => (
          <li key={s.id}>
            <button
              type="button"
              aria-pressed={k === i}
              onClick={() => setI(k)}
              className={cn("inline-flex min-h-10 v2:min-h-11 items-center gap-1.5 rounded-md border-2 px-2.5 text-sm font-semibold", k === i ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/30 bg-card hover:border-foreground")}
            >
              <span className="tabular-nums opacity-70">{k + 1}</span> {s.name}
            </button>
          </li>
        ))}
      </ol>
      <Say live>
        <p>
          <span className="font-semibold">
            {i + 1}. {cur.name}:{" "}
          </span>
          {cur.text}
        </p>
      </Say>
    </Figure>
  );
}
