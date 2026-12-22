import * as React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { CountUp, NAV_FORWARD } from "./motion";
import { ProgressLine } from "./parts";

/**
 * Tiles: the Blocks look's one card (owner, 23 Dec 2026). A tile answers one
 * question at a glance: a small label, then a big number or a few words, and
 * the whole tile opens the page behind it.
 *
 *   tone   blue   the thing that matters most here (one or two per screen)
 *          lime   the one main action of the screen, never more than one
 *          wash   blue at a whisper: a second thing to notice
 *          plain  grey, everything else
 *   size   1 (half a phone) or 2 (the full width of a phone)
 *
 * Colours are tokens (--tile-*, globals.css), light and dark. Server parts.
 */
export type TileTone = "blue" | "lime" | "wash" | "plain";

/** Two columns on a phone, four from 1024px. Tiles keep one row height, so the grid stays even. */
export function TileGrid({ label, className, children }: { label?: string; className?: string; children: React.ReactNode }) {
  return (
    <ul aria-label={label} className={cn("ds-tiles", className)}>
      {children}
    </ul>
  );
}

export function Tile({
  tone = "plain",
  size = 1,
  href,
  external = false,
  label,
  icon,
  big,
  title,
  meta,
  aside,
  className,
  children,
}: {
  tone?: TileTone;
  size?: 1 | 2;
  href?: string;
  external?: boolean;
  /** The small line at the top: what this tile is. */
  label: React.ReactNode;
  icon?: React.ReactNode;
  /** A big number or date ("5 Jan", "2/8"). */
  big?: React.ReactNode;
  /** Words where there is no number. */
  title?: React.ReactNode;
  meta?: React.ReactNode;
  /** Top right: a time, a short state. */
  aside?: React.ReactNode;
  className?: string;
  /** A progress line or a second line, at the bottom. */
  children?: React.ReactNode;
}) {
  const body = (
    <>
      <span className="ds-tile-top">
        {icon ? (
          <span aria-hidden className="shrink-0 [&_svg]:size-5">
            {icon}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{label}</span>
        {aside ? <span className="shrink-0 text-right font-medium">{aside}</span> : null}
      </span>
      <span className="ds-tile-body">
        {big ? <span className="ds-big"><CountUp value={big} lead /></span> : null}
        {title ? <span className="ds-tile-title">{title}</span> : null}
        {meta ? <span className="ds-tile-meta">{meta}</span> : null}
        {children}
      </span>
    </>
  );
  const cls = cn("ds-tile", className);
  return (
    <li data-tone={tone} data-size={size} className="ds-tile-cell">
      {!href ? (
        <div className={cls}>{body}</div>
      ) : external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
          {body}
        </a>
      ) : (
        <Link href={href} transitionTypes={NAV_FORWARD} className={cls}>
          {body}
        </Link>
      )}
    </li>
  );
}

/** Progress inside a tile. The words beside it say the number, so pass a label only when nothing else does. */
export function TileProgress({ pct, label }: { pct: number; label?: string }) {
  return <ProgressLine pct={pct} label={label} size="sm" className="mt-1" />;
}
