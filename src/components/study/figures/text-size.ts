/**
 * Text size inside a figure's drawing. Sizes are written in drawing units and
 * multiplied by the figure's textScale (the --fk custom property on the
 * figure's svg), so a wide drawing can carry bigger words and stay readable
 * on a phone. The app gets the same sizes as plain numbers (figure-svg.ts).
 */
export function fz(n: number): { fontSize: string } {
  return { fontSize: `calc(${n}px * var(--fk, 1))` };
}

/** Matches one scaled size in rendered markup: font-size:calc(12px * var(--fk, 1)). */
export const FZ_RE = /font-size:\s*calc\(([\d.]+)px \* var\(--fk, 1\)\)/;
