import * as React from "react";

/**
 * One large flat shape per kind of tile, cut from the same blocks: squares,
 * discs, bars. Drawn in the tile's own ink at a whisper (globals.css,
 * .ds-tile-art), so words over it stay readable. Decoration: hidden from
 * screen readers, never the only sign of anything.
 */
export type ArtKind = "opd" | "class" | "play" | "medicine" | "scan" | "done" | "away";

const R = 7;
const ART: Record<ArtKind, React.ReactNode> = {
  // A stethoscope: two ear pieces, the tube, the disc.
  opd: (
    <g fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round">
      <path d="M20 14v30a27 27 0 0 0 54 0V14" />
      <path d="M47 71v10a26 26 0 0 0 52 0V68" />
      <circle cx="99" cy="52" r="15" fill="currentColor" stroke="none" />
    </g>
  ),
  // A month of days, one of them picked.
  class: (
    <g fill="currentColor">
      {[0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3].map((x) => (x === 2 && y === 1 ? null : <rect key={`${x}${y}`} x={6 + x * 28} y={6 + y * 28} width="20" height="20" rx={R - 1} opacity="0.55" />)))}
      <rect x="57" y="29" width="30" height="30" rx={R + 2} />
    </g>
  ),
  play: <path d="M30 18.5c0-7 7.6-11.3 13.6-7.800l58 34c6 3.5 6 12.1 0 15.600l-58 34c-6 3.5-13.6-.8-13.600-7.800z" fill="currentColor" />,
  // A capsule, half full, and a round tablet with its score line.
  medicine: (
    <g>
      <g transform="rotate(-42 60 50)">
        <path d="M62 27h26a23 23 0 0 1 0 46H62z" fill="currentColor" />
        <path d="M56 33H34a17 17 0 0 0 0 34h22z" fill="none" stroke="currentColor" strokeWidth="12" />
      </g>
      <path d="M81 78a21 21 0 0 1 38 0zM81 88a21 21 0 0 0 38 0z" fill="currentColor" />
    </g>
  ),
  scan: (
    <g fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 36V12h24M84 12h24v24M108 84v24H84M36 108H12V84M34 60h52" />
    </g>
  ),
  done: <path d="M16 64l28 28 60-64" fill="none" stroke="currentColor" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />,
  // A day with a line through it.
  away: (
    <g fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round">
      <rect x="14" y="20" width="92" height="86" rx="16" />
      <path d="M42 48l36 34M78 48L42 82" />
    </g>
  ),
};

export function TileArt({ kind }: { kind: ArtKind }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 120 120" className="ds-tile-art">
      {ART[kind]}
    </svg>
  );
}
