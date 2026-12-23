"use client";

import * as React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { readFeel, subscribeFeel, writeFeel } from "@/lib/feel/prefs";
import { playSound, type Sound } from "@/lib/feel/sound";
import { cn } from "@/lib/utils";

/**
 * Optional sound effects for the scenes. Off by default, the same one switch
 * as Settings (lib/feel), and a sound only ever plays in answer to something
 * the student just did.
 */
export type Sfx = Sound;
export const sfx = playSound;

export function setSound(next: boolean) {
  writeFeel("sound", next);
  if (next) sfx("good");
}

export function useSound() {
  return React.useSyncExternalStore(subscribeFeel, () => readFeel("sound"), () => false);
}

/** The switch shown on each scene card. */
export function SoundToggle() {
  const isOn = useSound();
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={() => setSound(!isOn)}
      className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-md border-2 border-foreground px-2.5 text-sm font-semibold", isOn ? "bg-foreground text-background" : "bg-card")}
    >
      {isOn ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
      {isOn ? "Sound on" : "Sound off"}
    </button>
  );
}
