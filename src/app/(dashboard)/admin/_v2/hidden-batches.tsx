import Link from "next/link";

import { findHidden, foundHiddenLine, hiddenLine, type HiddenBatches } from "@/lib/people/hidden-batches-words";
import { cn } from "@/lib/utils";
import { link } from "./kit";

const show = (
  <Link href="/admin/cohorts#batches-i-see" className={cn(link, "inline-flex min-h-11 items-center px-1 lg:pointer-fine:min-h-0")}>
    Show
  </Link>
);

/** One line above a list that leaves students of hidden batches out. "Show" opens Batches I see. */
export function HiddenBatchesLine({ hidden }: { hidden: HiddenBatches | null }) {
  return hidden?.batches.length ? (
    <p className="type-small text-muted-foreground">
      {hiddenLine(hidden)} {show}
    </p>
  ) : null;
}

/** In an empty search: the person is there, in a hidden batch. Nothing when nobody there matches. */
export function FoundHidden({ hidden, q }: { hidden: HiddenBatches | null | undefined; q: string }) {
  const found = findHidden(hidden, q);
  return found.length ? (
    <>
      {foundHiddenLine(found)} {show}
    </>
  ) : null;
}
