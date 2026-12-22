import { SOCH_LOOPS, type SochStep } from "./rig";

const one = ({ x = 0, y = 0, r = 0, s = 1, sx = 1, sy = 1, o = 1 }: SochStep) =>
  `transform: translate(${x}px, ${y}px) rotate(${r}deg) scale(${+(s * sx).toFixed(3)}, ${+(s * sy).toFixed(3)}); opacity: ${o};`;

/**
 * The website's loop rules, written out from the shared numbers in rig.ts.
 * soch.module.css holds this text; the test fails if it goes out of step.
 */
export function sochLoopCss(): string {
  return Object.entries(SOCH_LOOPS)
    .map(([name, { ms, steps }]) => `.${name} { animation-name: ${name}; animation-duration: ${ms}ms; }\n@keyframes ${name} { ${(steps as readonly (readonly [number, SochStep])[]).map(([at, p]) => `${Math.round(at * 100)}% { ${one(p)} }`).join(" ")} }`)
    .join("\n");
}
