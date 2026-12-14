import { LoadingFrame } from "@/components/design-system/slow-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ListLoading } from "@/components/ds/loading";
import { V2Switch } from "@/components/ds/v2";

export default function Loading() {
  return (
    <V2Switch
      next={<ListLoading back="Doubts" title="Wall" rows={5} sub />}
      old={
    <LoadingFrame>
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-48" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg border-2 border-border" />
        ))}
      </div>
    </div>
    </LoadingFrame>
      }
    />
  );
}
