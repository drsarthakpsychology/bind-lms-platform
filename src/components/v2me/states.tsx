"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import { ListLoading, StatsLoading } from "@/components/ds/loading";
import { cn } from "@/lib/utils";
import { primaryButton, quietButton, SkeletonMotion, HAS_VIEW_TRANSITION, PageMotion } from "@/components/ds";

/**
 * The shared student states in the new design: loading, a page that did
 * not load, and page not found. Plain type on the page, left aligned where the
 * page's own title would be, one action in lime and one quiet way out.
 */

/**
 * A page while it loads: a title line, then rows with hairlines (the shape of
 * most v2 screens). The shared ListLoading (or StatsLoading with `numbers`)
 * from the loading kit: still shapes that fade in once, no pulse. Prefer the
 * route's own shape (components/ds/loading.tsx); this is the fallback.
 */
export function LoadingV2({ rows = 5, numbers = false }: { rows?: number; numbers?: boolean }) {
  return <SkeletonMotion>{numbers ? <StatsLoading numbers={2} rows={rows} /> : <ListLoading rows={rows} sub />}</SkeletonMotion>;
}

function StateFrame({ title, children, actions, note, heading = "h1", alert = false }: { title: string; children: React.ReactNode; actions: React.ReactNode; note?: React.ReactNode; heading?: "h1" | "h2"; /** Read out at once (an error that replaced the page). */ alert?: boolean }) {
  const H = heading;
  return (
    <PageMotion>
    <div className={cn(!HAS_VIEW_TRANSITION && "ds-page", "mx-auto flex min-h-[50vh] w-full min-w-0 max-w-5xl flex-col justify-center gap-6 px-1 sm:px-0")}>
      <div role={alert ? "alert" : undefined} className="flex min-w-0 max-w-xl flex-col gap-2">
        <H className="type-h1 [overflow-wrap:anywhere]">{title}</H>
        <p className="type-body text-muted-foreground">{children}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">{actions}</div>
      {note ? <p className="type-caption text-muted-foreground [overflow-wrap:anywhere]">{note}</p> : null}
    </div>
    </PageMotion>
  );
}

/** An uncaught error inside the app. Try again leads; Home is the way out. */
export function ErrorV2({ onRetry, digest, homeHref }: { onRetry: () => void; digest?: string; homeHref?: string }) {
  return (
    <StateFrame
      alert
      title="This did not load"
      note={
        digest ? (
          <>
            Code for support: <span className="type-num">{digest}</span>
          </>
        ) : undefined
      }
      actions={
        <>
          <button type="button" onClick={onRetry} className={cn(primaryButton, "w-full sm:w-fit sm:min-w-48")}>
            <RotateCcw aria-hidden /> Reload
          </button>
          {homeHref ? (
            <Link href={homeHref} className={cn(quietButton, "min-h-[3.25rem] w-full sm:w-fit")}>
              Back to Today
            </Link>
          ) : null}
        </>
      }
    >
      {digest ? "Reload the page. If it happens again, send us the code below." : "Reload the page. If it happens again, tell the VIBHA team."}
    </StateFrame>
  );
}

/** A page that does not exist, inside the app: Home leads, Search is the quiet way on. */
export function NotFoundV2() {
  return (
    <StateFrame
      title="Page not found"
      actions={
        <>
          <Link href="/go/home" className={cn(primaryButton, "w-full sm:w-fit sm:min-w-48")}>
            Back to Today
          </Link>
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("plms:open-search"))} className={cn(quietButton, "min-h-[3.25rem] w-full sm:w-fit")}>
            <Search aria-hidden /> Search
          </button>
        </>
      }
    >
      This page has moved, or the link is wrong.
    </StateFrame>
  );
}
