import { badgeText } from "@/app/(dashboard)/admin/inbox/logic";
import { TOP_BAR_COUNT } from "@/components/navigation/icon-button";
import { waitingDoubtCounts } from "@/lib/doubts/data";
import { cn } from "@/lib/utils";

/** The menu, on Messages: doubts and concerns waiting for an answer (streams in behind a Suspense fallback). The words are for screen readers, through `id`. */
export async function DoubtsBadge({ id }: { id: string }) {
  const c = await waitingDoubtCounts().catch(() => ({ doubts: 0, concerns: 0 }));
  const n = c.doubts + c.concerns;
  const text = badgeText(n);
  return text ? (
    <span className={cn(TOP_BAR_COUNT, "top-1 right-1")}>
      <span aria-hidden>{text}</span>
      <span id={id} className="sr-only">
        {n === 1 ? "1 doubt or concern waiting" : `${n} doubts and concerns waiting`}
      </span>
    </span>
  ) : null;
}
