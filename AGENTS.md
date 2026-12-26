<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Design: read this before any UI work, whichever AI model you are

`docs/VIBHA_BRIEF.md` is the only design file. Its part "The decisions" wins over
everything else. Kavya changes it, with a date and a reason. Do not write another
design document and do not bring in an outside design skill.

- **New screens** follow the brief. None is built before Kavya picks a look.
- **Repairs to the app students use today** keep its present look: the
  `vibha-design` skill and `docs/design/BLOCKS.md`. Both go away at the switch.
- `node scripts/check-old-styles.mjs` must pass. It refuses new browser menus,
  browser date boxes, browser pop-ups and Jyo.
- Facts, traps and things that failed before: `docs/FACTS.md`.
