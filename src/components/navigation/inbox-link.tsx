import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { badgeText } from "@/app/(dashboard)/admin/inbox/logic";
import { cn } from "@/lib/utils";
import { TOP_BAR_COUNT, TOP_BAR_ICON_BTN } from "./icon-button";

/**
 * Admin top bar (next to the bell): doubts and concerns waiting for an answer, the number the
 * Doubts page shows under Waiting. Email replies are counted in Messages. The number is also in
 * the accessible name, so it is never colour-only.
 */
export function InboxLink({ count }: { count: number }) {
  const text = badgeText(count);
  const name = count ? `Doubts, ${count} waiting` : "Doubts, nothing waiting";
  return (
    <Link href="/admin/doubts?view=open" aria-label={name} title={name} className={cn(TOP_BAR_ICON_BTN, "relative")}>
      <MessageCircleQuestion className="size-5" aria-hidden />
      {text ? (
        <span aria-hidden className={TOP_BAR_COUNT}>
          {text}
        </span>
      ) : null}
    </Link>
  );
}
