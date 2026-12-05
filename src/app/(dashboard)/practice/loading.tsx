import { LoadingFrame } from "@/components/design-system/slow-state";
import { Skeleton } from "@/components/ui/skeleton";
import { V2Switch } from "@/components/ds/v2";
import { PlayLoading } from "@/components/play/play-loading";

/**
 * /practice loading state: card-shaped skeletons, never a spinner (B5).
 * Matches the browse grid: a wide recommended card + a 3-column card grid.
 * New design: the hub's cards on the hub, the game frame under it (PlayLoading).
 */
export default function PracticeLoading() {
  return (
    <V2Switch
      next={<PlayLoading hub="/practice" title="Practice" cards={1} />}
      old={
        <LoadingFrame>
    <div className="mx-auto max-w-5xl">
      <Skeleton className="h-7 w-40" />
      <Skeleton className="mt-3 h-8 w-72" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />

      {/* recommended card skeleton */}
      <Skeleton className="mt-8 h-28 w-full" />

      {/* weak-spots banner skeleton */}
      <Skeleton className="mt-4 h-12 w-full" />

      {/* card grid skeletons */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className="h-36 w-full" />
        ))}
      </div>
    </div>
    </LoadingFrame>
      }
    />
  );
}
