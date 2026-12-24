import { waitingDoubtCounts } from "@/lib/doubts/data";
import { InboxLink } from "@/components/navigation/inbox-link";

/** Server island for the top bar: doubts and concerns waiting (streams in behind a Suspense fallback). */
export async function InboxBadge() {
  const c = await waitingDoubtCounts().catch(() => ({ doubts: 0, concerns: 0 }));
  return <InboxLink count={c.doubts + c.concerns} />;
}
