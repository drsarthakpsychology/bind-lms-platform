"use client";

import dynamic from "next/dynamic";
import { PendingRing } from "@/components/ds/save";

/**
 * Lazy wrapper around VideoPlayer. The player imports hls.js (~500KB min /
 * ~150KB gzip); deferring the whole component keeps hls.js out of the
 * lesson-page critical bundle and loads it only when the "Watch" tab actually
 * mounts the player. ssr:false lives here (a Client Component) because the
 * Next.js Server Component that renders this does not support ssr:false and
 * does not code-split dynamically-imported Client Components.
 */
const Player = dynamic(
  () => import("./video-player").then((m) => m.VideoPlayer),
  {
    ssr: false,
    // The same black 16:9 screen as the page skeleton and the player itself,
    // so there is one placeholder from the tap to the first frame. The only
    // moving thing is one quiet ring, and only if the wait runs past 600ms.
    loading: () => (
      <div aria-hidden data-player-placeholder className="flex aspect-video w-full items-center justify-center bg-black text-white">
        <PendingRing size={28} delayMs={600} />
      </div>
    ),
  },
);

export function LazyVideoPlayer({
  lessonId,
  watermarkLabel,
  nextHref,
  nextTitle,
}: {
  lessonId: string;
  watermarkLabel: string;
  nextHref?: string | null;
  nextTitle?: string | null;
}) {
  return <Player lessonId={lessonId} watermarkLabel={watermarkLabel} nextHref={nextHref} nextTitle={nextTitle} />;
}
