import * as React from "react";

/**
 * One picture per kind of tile, cut from the same few blocks: discs, bars and
 * rounded squares in flat colours that follow the tile (globals.css,
 * --art-1 the main shape, --art-2 its shade, --art-3 cut out of the main shape,
 * --art-4 the one dark accent). It has
 * its own place on the tile, never under the words. Decoration: hidden from
 * screen readers, never the only sign of anything.
 */
export type ArtKind =
  | "opd" | "class" | "play" | "medicine" | "scan" | "done" | "away"
  | "lectures" | "work" | "study" | "notes" | "daily" | "cases" | "games" | "target" | "spark" | "mock"
  | "folder" | "team" | "attendance" | "schedule"
  | "chart" | "award" | "mail" | "join" | "settings" | "help";

const A1 = "var(--art-1)";
const A2 = "var(--art-2)";
const A3 = "var(--art-3)";
const A4 = "var(--art-4)";
/** A line in one of the colours. */
const line = (stroke: string, w = 10) => ({ fill: "none", stroke, strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

const ART: Record<ArtKind, React.ReactNode> = {
  // A stethoscope: ear pieces, tube, disc.
  opd: (
    <>
      <path d="M22 14v26a26 26 0 0 0 52 0V14" {...line(A1, 12)} />
      <path d="M48 66v14a25 25 0 0 0 50 0V68" {...line(A2, 12)} />
      <circle cx="98" cy="52" r="18" fill={A1} />
      <circle cx="98" cy="52" r="7" fill={A3} />
    </>
  ),
  // A month of days, one of them picked.
  class: (
    <>
      {[0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3].map((x) => (x === 2 && y === 1 ? null : <rect key={`${x}${y}`} x={6 + x * 28} y={6 + y * 28} width="22" height="22" rx="6" fill={A2} />)))}
      <rect x="57" y="29" width="32" height="32" rx="9" fill={A1} />
      <path d="M65 45l6 6 11-12" {...line(A3, 5)} />
    </>
  ),
  schedule: (
    <>
      <rect x="10" y="18" width="100" height="92" rx="18" fill={A2} />
      <path d="M10 48V36a18 18 0 0 1 18-18h64a18 18 0 0 1 18 18v12z" fill={A1} />
      <path d="M38 10v18M82 10v18" {...line(A4, 9)} />
      <rect x="26" y="62" width="18" height="16" rx="5" fill={A1} />
      <rect x="51" y="62" width="18" height="16" rx="5" fill={A1} />
      <rect x="76" y="62" width="18" height="34" rx="5" fill={A4} />
      <rect x="26" y="84" width="18" height="12" rx="5" fill={A1} />
    </>
  ),
  // The button itself: press and it carries on.
  play: (
    <>
      <circle cx="60" cy="60" r="54" fill={A1} />
      <path d="M48 39.500c0-3.900 4.200-6.300 7.600-4.300l32 20.300c3 1.900 3 6.500 0 8.500l-32 20.300c-3.400 2-7.600-.4-7.600-4.300z" fill={A3} />
    </>
  ),
  // A capsule, half full, and a round tablet with its score line.
  medicine: (
    <>
      <g transform="rotate(-42 58 48)">
        <path d="M58 24h28a24 24 0 0 1 0 48H58z" fill={A1} />
        <path d="M58 24H30a24 24 0 0 0 0 48h28z" fill={A2} />
      </g>
      <circle cx="92" cy="92" r="22" fill={A1} />
      <path d="M78 92h28" {...line(A3, 6)} />
    </>
  ),
  scan: (
    <>
      <path d="M12 38V22a10 10 0 0 1 10-10h16M82 12h16a10 10 0 0 1 10 10v16M108 82v16a10 10 0 0 1-10 10H82M38 108H22a10 10 0 0 1-10-10V82" {...line(A1, 12)} />
      <rect x="34" y="34" width="22" height="22" rx="5" fill={A1} />
      <rect x="64" y="34" width="22" height="22" rx="5" fill={A2} />
      <rect x="34" y="64" width="22" height="22" rx="5" fill={A2} />
      <rect x="64" y="64" width="22" height="22" rx="5" fill={A1} />
    </>
  ),
  done: (
    <>
      <circle cx="60" cy="60" r="54" fill={A1} />
      <path d="M36 62l17 17 32-36" {...line(A3, 13)} />
    </>
  ),
  // A day crossed out.
  away: (
    <>
      <rect x="10" y="18" width="100" height="92" rx="18" fill={A2} />
      <path d="M10 48V36a18 18 0 0 1 18-18h64a18 18 0 0 1 18 18v12z" fill={A1} />
      <path d="M46 66l28 28M74 66L46 94" {...line(A4, 10)} />
    </>
  ),
  lectures: (
    <>
      <rect x="6" y="16" width="108" height="74" rx="16" fill={A1} />
      <path d="M50 39c0-3 3-4.800 5.600-3.200l22 14c2.400 1.500 2.400 5 0 6.500l-22 14c-2.600 1.600-5.600-.2-5.600-3.200z" fill={A3} />
      <rect x="6" y="100" width="108" height="10" rx="5" fill={A2} />
      <rect x="6" y="100" width="46" height="10" rx="5" fill={A1} />
    </>
  ),
  // A sheet handed in.
  work: (
    <>
      <rect x="30" y="10" width="78" height="92" rx="14" fill={A2} />
      <rect x="12" y="24" width="78" height="88" rx="14" fill={A1} />
      <path d="M32 68l14 14 24-28" {...line(A3, 11)} />
    </>
  ),
  study: (
    <>
      <path d="M56 30C44 20 26 18 10 22a6 6 0 0 0-4 6v62a6 6 0 0 0 7 6c16-3 31 0 43 9z" fill={A1} />
      <path d="M64 30c12-10 30-12 46-8a6 6 0 0 1 4 6v62a6 6 0 0 1-7 6c-16-3-31 0-43 9z" fill={A2} />
      <path d="M22 44c8-1 14 0 20 3M22 62c8-1 14 0 20 3" {...line(A3, 6)} />
    </>
  ),
  notes: (
    <>
      <rect x="14" y="8" width="80" height="104" rx="14" fill={A2} />
      <rect x="14" y="8" width="24" height="104" rx="12" fill={A1} />
      <path d="M52 36h26M52 54h26M52 72h14" {...line(A1, 8)} />
      <path d="M78 98l28-34" {...line(A4, 12)} />
    </>
  ),
  // One new patient, with the day behind.
  daily: (
    <>
      <circle cx="80" cy="40" r="34" fill={A2} />
      <circle cx="50" cy="52" r="22" fill={A1} />
      <path d="M10 112a40 34 0 0 1 80 0z" fill={A1} />
    </>
  ),
  cases: (
    <>
      <circle cx="82" cy="40" r="20" fill={A2} />
      <path d="M52 108a32 32 0 0 1 62 0z" fill={A2} />
      <path d="M12 20h50a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H40L24 82V68H12A10 10 0 0 1 2 58V30a10 10 0 0 1 10-10z" fill={A1} />
      <path d="M20 44h.1M37 44h.1M54 44h.1" {...line(A3, 9)} />
    </>
  ),
  games: (
    <>
      <rect x="44" y="8" width="68" height="68" rx="16" fill={A2} transform="rotate(12 78 42)" />
      <rect x="8" y="40" width="72" height="72" rx="17" fill={A1} />
      <path d="M28 60h.1M60 60h.1M44 76h.1M28 92h.1M60 92h.1" {...line(A3, 12)} />
    </>
  ),
  target: (
    <>
      <circle cx="56" cy="64" r="50" fill={A2} />
      <circle cx="56" cy="64" r="32" fill={A1} />
      <circle cx="56" cy="64" r="11" fill={A3} />
      <path d="M58 62l42-42M92 10v20h20" {...line(A4, 8)} />
    </>
  ),
  spark: (
    <>
      <path d="M48 14c5 30 14 39 44 46-30 7-39 16-44 46-5-30-14-39-44-46 30-7 39-16 44-46z" fill={A1} />
      <path d="M94 8c2 13 6 17 19 20-13 3-17 7-19 20-2-13-6-17-19-20 13-3 17-7 19-20z" fill={A2} />
      <path d="M98 74c1.500 9 5 12 14 14-9 2-12.500 5-14 14-1.500-9-5-12-14-14 9-2 12.500-5 14-14z" fill={A4} />
    </>
  ),
  mock: (
    <>
      <rect x="50" y="4" width="20" height="16" rx="5" fill={A2} />
      <circle cx="60" cy="66" r="48" fill={A1} />
      <circle cx="60" cy="66" r="33" fill={A2} />
      <path d="M60 46v20l14 10" {...line(A4, 9)} />
    </>
  ),
  folder: (
    <>
      <path d="M8 30a14 14 0 0 1 14-14h22a14 14 0 0 1 11 5l7 9h36a14 14 0 0 1 14 14v12H8z" fill={A2} />
      <rect x="26" y="30" width="66" height="50" rx="8" fill={A3} opacity="0.9" />
      <path d="M4 58a10 10 0 0 1 10-11h92a10 10 0 0 1 10 11l-5 40a14 14 0 0 1-14 12H23A14 14 0 0 1 9 98z" fill={A1} />
    </>
  ),
  // How far you have come.
  chart: (
    <>
      <rect x="6" y="66" width="28" height="46" rx="9" fill={A2} />
      <rect x="46" y="38" width="28" height="74" rx="9" fill={A2} />
      <rect x="86" y="10" width="28" height="102" rx="9" fill={A1} />
    </>
  ),
  award: (
    <>
      <path d="M38 66l-12 48 24-10 12 12 6-44zM82 66l12 48-24-10-12 12-6-44z" fill={A2} />
      <circle cx="60" cy="44" r="40" fill={A1} />
      <path d="M42 45l13 13 24-27" {...line(A3, 10)} />
    </>
  ),
  mail: (
    <>
      <rect x="6" y="20" width="108" height="82" rx="18" fill={A1} />
      <path d="M24 44l36 26 36-26" {...line(A3, 9)} />
      <circle cx="102" cy="24" r="16" fill={A2} />
    </>
  ),
  // Someone new comes in.
  join: (
    <>
      <circle cx="48" cy="38" r="26" fill={A1} />
      <path d="M4 112a44 40 0 0 1 88 0z" fill={A1} />
      <path d="M98 34v36M80 52h36" {...line(A2, 12)} />
    </>
  ),
  settings: (
    <>
      <path d="M12 34h96M12 86h96" {...line(A2, 14)} />
      <circle cx="42" cy="34" r="20" fill={A1} />
      <circle cx="80" cy="86" r="20" fill={A1} />
      <circle cx="42" cy="34" r="7" fill={A3} />
      <circle cx="80" cy="86" r="7" fill={A3} />
    </>
  ),
  // A hand held out to a student.
  help: (
    <>
      <circle cx="60" cy="60" r="54" fill={A2} />
      <path d="M60 92L32 64a18 18 0 0 1 28-23 18 18 0 0 1 28 23z" fill={A1} />
    </>
  ),
  team: (
    <>
      <circle cx="28" cy="46" r="17" fill={A2} />
      <path d="M0 104a28 28 0 0 1 56 0z" fill={A2} />
      <circle cx="92" cy="46" r="17" fill={A2} />
      <path d="M64 104a28 28 0 0 1 56 0z" fill={A2} />
      <circle cx="60" cy="38" r="22" fill={A1} />
      <path d="M22 112a38 38 0 0 1 76 0z" fill={A1} />
    </>
  ),
  // Days that were there, and one that was not.
  attendance: (
    <>
      {[0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => <rect key={`${x}${y}`} x={6 + x * 38} y={6 + y * 38} width="32" height="32" rx="10" fill={x + y * 3 < 7 ? A1 : A2} />))}
      <path d="M14 22l6 6 11-12M52 22l6 6 11-12M90 22l6 6 11-12" {...line(A3, 5)} />
    </>
  ),
};

export function TileArt({ kind }: { kind: ArtKind }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 120 120" className="ds-tile-art">
      {ART[kind]}
    </svg>
  );
}
