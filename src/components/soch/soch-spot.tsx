"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { sochAlt, sochLines, sochMood, sochQuiet, type SochPlace } from "@/lib/soch/places";
import { readSochOn, subscribeSoch, writeSochOn } from "@/lib/soch/prefs";
import { Soch } from "./soch";

/** The "Show Soch" switch, live everywhere at once. */
export function useSochOn(): [boolean, (on: boolean) => void] {
  return [React.useSyncExternalStore(subscribeSoch, readSochOn, () => true), writeSochOn];
}

const never = () => () => {};
/** Little memory, few cores or data saving on: he stands still. */
function slowDevice(): boolean {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (n.deviceMemory ?? 8) <= 2 || (n.hardwareConcurrency || 8) <= 2 || n.connection?.saveData === true;
}

/** May he be here: the switch is on and this is not an area he never enters. */
export function useSochHere(): boolean {
  const [on] = useSochOn();
  const path = usePathname();
  return on && !sochQuiet(path);
}

/**
 * Soch in one of his places (lib/soch/places): the mood comes from the list,
 * he moves for a few seconds and then rests, and he is a still picture on a
 * slow device or with reduced motion. With the switch off, or in an area he
 * never enters, the `fallback` shows instead. Screen readers hear one plain
 * line about the picture; pass `alt=""` where that would only be in the way
 * (a live message).
 *
 *   <EmptyLine art={<SochSpot place="empty" />} title="Nothing saved yet" />
 */
export function SochSpot({ place, size = 88, fallback = null, alt = sochAlt(place), className }: { alt?: string;  place: SochPlace; size?: number; fallback?: React.ReactNode; className?: string }) {
  const here = useSochHere();
  const slow = React.useSyncExternalStore(never, slowDevice, () => false);
  if (!here) return fallback;
  const him = <Soch state={sochMood(place)} size={size} still={slow} brief={place !== "slow"} className={className} />;
  return alt ? (
    <span role="img" aria-label={alt} className="contents">
      {him}
    </span>
  ) : (
    him
  );
}

/** The first visit: Soch waves and names the one thing to do. Nothing at all when he is hidden. */
export function SochHello() {
  if (!useSochHere()) return null;
  return (
    <div data-soch-hello className="mt-3 flex min-w-0 items-center gap-4 rounded-[var(--ds-radius)] bg-[var(--tile-wash,var(--ds-tint))] px-4 py-3">
      <SochSpot place="welcome" size={88} />
      <p className="min-w-0 type-body font-semibold [overflow-wrap:anywhere]">{sochLines("welcome")[0]}</p>
    </div>
  );
}
