---
paths:
  - "src/app/**/*.{tsx,css}"
  - "src/components/**/*.{tsx,css}"
  - "apps/mobile/src/**/*.tsx"
---

# Design

1. New screens: `docs/VIBHA_BRIEF.md`. Its decisions win over everything.
2. Repairs to today's app and website: keep the present look (`vibha-design` skill,
   `docs/design/BLOCKS.md`, `apps/mobile/docs/DESIGN.md` and `MOTION.md`). Never mix
   the two looks on one screen.
3. Light and dark, contrast, visible focus, less movement, 320 to 1440 wide, text at
   twice the size. Website layout check: `node e2e/layout-defects.mjs`.
4. `node scripts/check-old-styles.mjs` must pass.
