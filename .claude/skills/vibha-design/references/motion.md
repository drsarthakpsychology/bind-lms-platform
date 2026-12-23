# Motion, sound and vibration (Blocks)

The rules and the sound and vibration table are in `docs/design/BLOCKS.md`.

## Website tokens (`src/app/globals.css`)

| Token | Value | Use |
|---|---|---|
| `--ds-press` | 120ms | press |
| `--ds-state` | 180ms | hover, state change |
| `--ds-page` | 200ms | page change |
| `--ds-sheet-in` / `--ds-sheet-out` | 300ms / 200ms | sheets |
| `--ds-fill` | 600ms | progress filling |
| `--ds-ease`, `--ds-ease-out` | see the CSS | standard and entering |

Signature moments and their tokens: `docs/design/MOTION_2026_11.md` (timing
still applies; its old shadows do not under Blocks).

## Rules

- Transform, opacity and brightness only.
- Press: the thing shrinks a little. No hover lift, no growing shadow.
- Put movement inside `@media (prefers-reduced-motion: no-preference)` or remove
  it under `reduce`. Server rendered content is visible without JavaScript.
- No loops unless they show a state (live, loading). No particles outside game
  and success moments. No scroll hijacking.
- App: `apps/mobile/docs/MOTION.md` and `src/motion`.
- Sound and vibration: call `haptic()` (web `@/lib/haptics`, app
  `@/lib/haptics`); never play either straight from a screen.
