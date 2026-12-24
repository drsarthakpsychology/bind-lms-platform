---
name: vibha-design
description: The VIBHA School of Psychology design system, the Blocks look. Use for any UI work in this repo: designing, polishing, reviewing, or extending surfaces (public front door, dashboard, tools, phone app). Encodes the colours, tiles, tabs, motion, sound and vibration, plain-language rules and the process. Load before editing UI so the work lands in-system.
---

# VIBHA design: Blocks

The full spec is `docs/design/BLOCKS.md` (website and app). Read it first. The
app's kit is in `apps/mobile/docs/DESIGN.md` and `MOTION.md`. The code is the
truth. Older "peach and terracotta", "neo-brutalist", hard shadow and serif or
mono rules are retired; do not bring them back.

## The look in short

- Bold tiles read at a glance. One blue tile for what matters, one lime action.
- Blue `#2a37e8` (dark: fill `#3541f0`, words `#7f8cff`), lime `#cdf24b`,
  black `#111111`, white and greys. No yellow, no sky blue.
- Tiles and cards 12px, buttons and fields 10px, pills only for status,
  filters and in-page tabs. Flat: no hard shadows or gradients.
- Archivo everywhere; the pixel font only for game scores and timers.
- Student tabs: Today, Learn, Practise, Clinic, Me.
- The website wears Blocks through the `look_blocks` flag; the app always does.
  Do not remove the old styles while the flag can still show them.

## Rules that do not change

1. **Honest copy.** Never fabricate claims. Every claim on public pages comes
   from product truth.
2. **Plain language.** Fewest words, everyday words, obvious labels. No jargon,
   product names or engineering terms on student or admin screens. No dashes in
   student text. Explain only when someone needs it to decide.
3. **One job per button.** Never several buttons that do the same thing.
4. **Rectangle = do, pill = is, card = holds.**
5. **WCAG AA or better.** Targets 44px or more (48 in the app), visible focus,
   both themes, 320 to 1440px.
6. **Motion is reduced-motion-safe** and never delays a task
   (`references/motion.md`).
7. Reuse the shared parts (`src/components/ds`, `apps/mobile/src/ds`) before
   writing new ones.

## Process

1. Run the change through `docs/design/DECISION_FRAMEWORK.md`; the reasons are
   in `docs/design/DESIGN_INTELLIGENCE.md` (their older colours and shapes are
   replaced by Blocks).
2. Read the tokens and one finished screen before editing: Today on the website
   (`/dashboard`) and `apps/mobile/src/screens/home/home.tsx`.
3. Phone first: the owner does admin work on his phone.
4. Verify in bounded screenshot rounds, light and dark, phone and desktop:
   `node e2e/layout-defects.mjs`.
5. Checks only through `bash scripts/agents/gate.sh`.

## Reference

`references/tokens.md` (values) and `references/motion.md` (movement, sound,
vibration).
