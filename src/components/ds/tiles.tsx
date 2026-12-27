import * as React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { CountUp, NAV_FORWARD } from "./motion";
import { ProgressLine } from "./parts";
import { TileArt, type ArtKind } from "./tile-art";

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

/**
 * How many columns a grid of `n` half-width tiles takes on a wide screen, so
 * the last row has no hole. The odd one out is `size={2}` (see HubTileGrid).
 */
export const tileCols = (n: number): string | undefined => (n < 3 ? "lg:grid-cols-2!" : n === 5 || n === 6 ? "lg:grid-cols-3!" : n > 8 ? "lg:grid-cols-5!" : undefined);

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
  prefetch,
  external = false,
  label,
  icon,
  art,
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
  /** false: nothing of the page is fetched before the tap. For a page few people open from here. */
  prefetch?: false;
  external?: boolean;
  /** The small line at the top: what this tile is. Left out on a hub tile, where the title says it. */
  label?: React.ReactNode;
  icon?: React.ReactNode;
  /** The tile's picture (TileArt), at the right of a wide tile and in place of the icon on a hub tile. Decoration only. */
  art?: ArtKind;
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
      {art ? <TileArt kind={art} /> : null}
      <span className="ds-tile-top">
        {icon ? (
          <span aria-hidden className="shrink-0 [&_svg]:size-5">
            {icon}
          </span>
        ) : null}
        {label ? <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{label}</span> : null}
        {aside ? <span className="shrink-0 text-right font-medium">{aside}</span> : null}
      </span>
      <span className="ds-tile-body">
        {big ? <span className="ds-big" data-long={typeof big === "string" && big.length > 6 ? "" : undefined}><CountUp value={big} lead /></span> : null}
        {title ? <span className="ds-tile-title">{title}</span> : null}
        {meta ? <span className="ds-tile-meta">{meta}</span> : null}
        {children}
      </span>
    </>
  );
  const cls = cn("ds-tile", className);
  return (
    <li data-tone={tone} data-size={size} data-art={art ? "" : undefined} className="ds-tile-cell">
      {!href ? (
        <div className={cls}>{body}</div>
      ) : external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
          {body}
        </a>
      ) : (
        <Link href={href} prefetch={prefetch} transitionTypes={NAV_FORWARD} className={cls}>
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

/**
 * A count you can see: one block for each case (or student), filled ones
 * first. They land one after another. For a dozen or fewer; more than that
 * falls back to the progress line. The words beside it say the number, so the
 * blocks are hidden from screen readers unless `label` is given.
 */
export function BlockMeter({ done, total, label }: { done: number; total: number; label?: string }) {
  if (total < 1) return null;
  if (total > 12) return <TileProgress pct={(done / total) * 100} label={label} />;
  const n = Math.max(0, Math.min(total, Math.floor(done)));
  const a11y = label ? { role: "progressbar", "aria-label": label, "aria-valuenow": n, "aria-valuemin": 0, "aria-valuemax": total } : { "aria-hidden": true as const };
  return (
    <span {...a11y} className="ds-blocks">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} data-on={i < n ? "" : undefined} style={{ ["--b" as string]: i }} />
      ))}
    </span>
  );
}

/** One tile of a grid that is still coming; its neighbours are already there. */
export function TileWait({ size = 2 }: { size?: 1 | 2 }) {
  return (
    <li aria-hidden data-size={size} className="ds-tile-cell">
      <div className="ds-tile">
        <span className="ds-tile-bone w-24" />
        <span className="ds-tile-bone h-8! w-3/4" />
      </div>
    </li>
  );
}

/** Tiles while they load: the same grid and sizes, so nothing jumps when the real ones land. */
export function TileBones({ sizes, className }: { sizes: (1 | 2)[]; className?: string }) {
  return (
    <div aria-hidden className={cn("ds-tiles ds-tiles-still", className ?? tileCols(sizes.reduce<number>((n, s) => n + s, 0)))}>
      {sizes.map((n, i) => (
        <div key={i} data-size={n} className="ds-tile-cell">
          <div className="ds-tile">
            <span className="ds-tile-bone w-20" />
            <span className="ds-tile-bone h-8! w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}
