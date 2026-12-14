import { LoadingFrame } from "@/components/design-system/slow-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ListLoading } from "@/components/ds/loading";
import { V2Switch } from "@/components/ds/v2";

export default function Loading() {
  return (
    <V2Switch
      next={<ListLoading title="Your record" width="reading" rows={5} sub />}
      old={
    <LoadingFrame>
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64" />
      </div>
      <Skeleton className="h-8 w-44 rounded-lg border-2 border-border" />
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-lg border-2 border-border" />
        ))}
      </div>
    </div>
    </LoadingFrame>
      }
    />
  );
}
