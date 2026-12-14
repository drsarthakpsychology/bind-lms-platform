"use client";

import * as React from "react";
import Link from "next/link";

import { AdminPage, ListSkeleton, Notice, btn } from "./kit";
import { Bone, Frame } from "@/components/ds/loading";
import { LoadingFrame } from "@/components/design-system/slow-state";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Tells the admin area's loading and error screens whether the new design is
 * on (the admin layout reads the `ui_v2` switch once and passes it down).
 */
const Ctx = React.createContext(false);

export function AdminV2Provider({ value, children }: { value: boolean; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdminV2(): boolean {
  return React.useContext(Ctx);
}

/**
 * Loading screen: the old one, or v2 rows shaped like a list. Calm, like the
 * student side: still shapes that fade in once after a short wait (no pulse),
 * then the slow line and the wait drawing if it takes long (Frame).
 */
export function AdminLoading({ old, rows = 8, shape }: { old?: React.ReactNode; rows?: number; /** The page's own shape (admin/_v2/loading-shapes). Without it, a title and rows. */ shape?: React.ReactNode }) {
  const v2 = useAdminV2();
  if (!v2) return <>{old ?? <OldLoading />}</>;
  if (shape) return <>{shape}</>;
  return (
    <Frame width="wide">
      <div data-admin-v2 role="status" aria-label="Loading" className="flex min-w-0 flex-col gap-6">
        <div aria-hidden className="flex flex-col gap-2">
          <Bone className="h-7 w-48" />
          <Bone className="h-3 w-64 max-w-full" />
        </div>
        <ListSkeleton rows={rows} />
      </div>
    </Frame>
  );
}

/** The old design's loading screen, for areas that do not pass their own. */
function OldLoading() {
  return (
    <LoadingFrame>
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      </div>
    </LoadingFrame>
  );
}

/** Error screen for any admin page (v2). */
export function AdminErrorV2({ onRetry, digest }: { onRetry: () => void; digest?: string }) {
  return (
    <AdminPage title="This page did not load" lead="Nothing was changed. Try again, or go back to Today." width="default">
      <Notice tone="alert">
        <span>Something went wrong while loading this page.{digest ? ` Reference: ${digest}` : ""}</span>
      </Notice>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn.primary} onClick={onRetry}>
          Try again
        </button>
        <Link href="/admin" className={btn.quiet}>
          Go to Today
        </Link>
      </div>
    </AdminPage>
  );
}
