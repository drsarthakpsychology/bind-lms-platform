import * as React from "react";
import type { ShapeId, Stim } from "@/lib/lab/practical";
import { cn } from "@/lib/utils";

/** What a trial shows. Plain SVG and text, drawn with the page's own colours so both themes work. */

const STAR = "50,6 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38";

/** One of the four shapes, as an outline. */
export function ShapeMark({ shape, className, strokeWidth = 6 }: { shape: ShapeId; className?: string; strokeWidth?: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {shape === "circle" && <circle cx={50} cy={50} r={42} {...common} />}
      {shape === "square" && <rect x={9} y={9} width={82} height={82} {...common} />}
      {shape === "triangle" && <polygon points="50,8 94,90 6,90" {...common} />}
      {shape === "star" && <polygon points={STAR} {...common} />}
    </svg>
  );
}

/** The grid of rings for signal detection. A gap of -1 is a closed ring; otherwise the gap's angle in degrees. */
export function Rings({ gaps, covered }: { gaps: readonly number[]; covered: boolean }) {
  const cols = 4;
  const rows = Math.ceil(gaps.length / cols);
  const r = 15;
  const c = 2 * Math.PI * r;
  const gap = 9;
  return (
    <svg viewBox={`0 0 ${cols * 56} ${rows * 56}`} className="h-full max-h-44 w-full text-foreground" aria-hidden>
      {gaps.map((g, i) => {
        const cx = (i % cols) * 56 + 28;
        const cy = Math.floor(i / cols) * 56 + 28;
        if (covered)
          return (
            <g key={i} stroke="currentColor" strokeWidth={3}>
              <circle cx={cx} cy={cy} r={r} fill="none" />
              <path d={`M ${cx - 20} ${cy - 20} L ${cx + 20} ${cy + 20} M ${cx + 20} ${cy - 20} L ${cx - 20} ${cy + 20} M ${cx - 22} ${cy} L ${cx + 22} ${cy} M ${cx} ${cy - 22} L ${cx} ${cy + 22}`} />
            </g>
          );
        return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeWidth={3} strokeDasharray={g < 0 ? undefined : `${c - gap} ${gap}`} transform={g < 0 ? undefined : `rotate(${g} ${cx} ${cy})`} />;
      })}
    </svg>
  );
}

/** The Müller-Lyer figure: the standard with outward fins on top, the plain line the student sets below. */
export function MullerFigure({ standard, value }: { standard: number; value: number }) {
  const cx = 170;
  const f = 20;
  const fins = (x: number, dir: 1 | -1) => `M ${x} 45 l ${dir * f} ${-f} M ${x} 45 l ${dir * f} ${f}`;
  return (
    <svg viewBox="0 0 340 150" className="h-auto w-full max-w-xl text-foreground" role="img" aria-label="A line with fins above a plain line. Change the plain line until the two look equal.">
      <g stroke="currentColor" strokeWidth={2.5} fill="none" strokeLinecap="round">
        <line x1={cx - standard / 2} y1={45} x2={cx + standard / 2} y2={45} />
        <path d={fins(cx - standard / 2, -1)} />
        <path d={fins(cx + standard / 2, 1)} />
        <line x1={cx - value / 2} y1={115} x2={cx + value / 2} y2={115} />
      </g>
    </svg>
  );
}

/** What a screen reader hears for a stimulus (used in the untimed version). */
export function stimWords(s: Stim): string {
  switch (s.t) {
    case "word":
      return `The word ${s.text}, in ${s.inkName} ink.`;
    case "shape":
      return `The word ${s.text}, inside a ${s.shape}.`;
    case "lamp":
      return s.of === 1 ? "The lamp is lit." : `Lamp ${s.lit + 1} of ${s.of} is lit.`;
    case "rings":
      return s.target >= 0 ? "One ring has a gap." : "No ring has a gap.";
    case "squares":
      return `${s.cells.length} squares: ${s.names.join(", ")}.`;
    default:
      return "";
  }
}

/** The panel a word, shape or ring display sits in. Always the same height, so nothing jumps between trials. */
export function StimPanel({ stim, visible, covered, white }: { stim: Stim; visible: boolean; covered: boolean; white: boolean }) {
  return (
    <div
      className={cn(
        "relative grid h-44 w-full place-items-center overflow-hidden rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)]",
        // Ink colours are tuned for white, so the colour version keeps a white panel in both themes.
        white ? "bg-white text-neutral-900" : "bg-card",
      )}
    >
      {!visible ? (
        <span className={cn("text-4xl font-bold", white ? "text-neutral-400" : "text-muted-foreground")} aria-hidden>
          +
        </span>
      ) : stim.t === "word" ? (
        <span className="text-5xl font-black tracking-wide uppercase sm:text-6xl" style={{ color: stim.ink }} aria-hidden>
          {stim.text}
        </span>
      ) : stim.t === "shape" ? (
        <span className="relative grid size-40 place-items-center" aria-hidden>
          <ShapeMark shape={stim.shape} className="absolute inset-0 size-full" strokeWidth={4} />
          <span className={cn("relative text-base font-black tracking-wide uppercase", stim.shape === "triangle" && "translate-y-5", stim.shape === "star" && "text-sm")}>{stim.text}</span>
        </span>
      ) : stim.t === "rings" ? (
        <Rings gaps={stim.gaps} covered={covered} />
      ) : null}
    </div>
  );
}

/** Change detection: the coloured squares in their 6 by 4 grid. The panel stays light grey in both themes, because the colours are tuned for it. */
export function SquaresGrid({ cells, colours, label }: { cells: readonly number[]; colours: readonly string[] | null; label: string }) {
  return (
    <div role="img" aria-label={label} className="mx-auto grid aspect-[3/2] w-full max-w-md grid-cols-6 grid-rows-4 gap-2 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-neutral-200 p-3">
      {Array.from({ length: 24 }, (_, cell) => {
        const at = cells.indexOf(cell);
        return at < 0 || !colours ? <span key={cell} /> : <span key={cell} className="rounded-sm" style={{ background: colours[at] }} />;
      })}
    </div>
  );
}
