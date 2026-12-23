/** The brain map on the shared 3D brain: the website's parts, words and views (src/components/study/brain-map.tsx). */
import * as React from "react";

import type { BrainMapData } from "@/api/contract";
import { Button } from "@/ds/button";
import { Chips } from "@/ds/parts";
import { T } from "@/ds/text";
import { Model3D } from "@/models3d/model";
import type { BrainViewId, RegionId } from "@/models3d/shared/brain-info";
import { BRAIN_PART, bestView, isDeep, partName, partsInPlay } from "@/models3d/shared/brain-parts";
import type { BrainLook } from "@/models3d/shared/states";
import { BrainStill } from "@/models3d/still";
import { StepText } from "./engine";
import { WidgetFrame } from "./frame";

export const BRAIN_TABS: { id: BrainViewId; name: string }[] = [
  { id: "side", name: "Side" },
  { id: "inside", name: "Inside" },
  { id: "middle", name: "Cut in half" },
  { id: "below", name: "Below" },
];

export function BrainMapWidget({ d }: { d: BrainMapData }) {
  const focus = partsInPlay(d);
  const [pick, setPick] = React.useState<string | null>(focus[0] ?? null);
  const [view, setView] = React.useState<BrainViewId>(bestView(focus[0] ?? null));
  const [hurt, setHurt] = React.useState(false);
  const name = pick ? partName(pick) : null;
  const choose = (id: string) => {
    if (!(focus as string[]).includes(id)) return;
    setPick(id);
    setView((v) => (isDeep(id) ? (v === "inside" || v === "middle" ? v : "inside") : v === "inside" ? bestView(id) : v));
  };
  const look: BrainLook = { focus: focus, pick: pick as RegionId | null, view, marks: focus.length > 1, name: name ?? undefined };
  const wrong = pick ? BRAIN_PART[pick as RegionId]?.hurt : undefined;
  return (
    <WidgetFrame label="The brain" title={d.title} caption={d.caption} testID="w-brainmap">
      <Model3D kind="brain" state={look} onPick={choose} label={`The brain in 3D${name ? `, ${name} picked` : ""}`} flat={<BrainStill focus={focus} pick={pick} inside={view === "inside" || view === "middle"} onPick={choose} label="The brain from the left side" />} />
      <Chips scroll label="Look from" options={BRAIN_TABS} value={view} onChange={setView} />
      {focus.length ? <Chips label="Brain parts" options={focus.map((id, k) => ({ id, name: `${k + 1} ${partName(id)}` }))} value={pick ?? ""} onChange={choose} /> : null}
      {pick ? <StepText text={`**${name}${isDeep(pick) ? " (deep inside)" : ""}:** ${d.notes?.[pick] ?? ""}${wrong && hurt ? `\n\n**If it is hurt:** ${wrong}` : ""}`} k={`${pick}-${hurt}`} /> : <T tone="muted">Tap a numbered part.</T>}
      {wrong ? <Button kind="text" label={hurt ? "Hide what goes wrong" : "What if it is hurt?"} onPress={() => setHurt((h) => !h)} testID="brain-hurt" /> : null}
    </WidgetFrame>
  );
}
