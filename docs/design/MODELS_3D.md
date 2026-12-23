# 3D models

One brain, one neuron, one synapse and one receptor serve every page, on the
website and in the app. Pages pass a small state; never copy a model.

- Core (plain three.js, no React): `src/components/models3d/core`. States: `states.ts`.
- Website frame: `ModelView` in `src/components/models3d/model-view.tsx`. Only the
  model nearest the middle of the screen is live (`live.ts`); others keep a picture.
- App: the same core, built into one offline page inside a web view:
  `apps/mobile/src/models3d`. Needs the `react-native-webview` package; without it,
  or if 3D fails, the still picture shows.
- Words and medicine rules shared by both: `src/lib/models`.
- Brain shape: real anatomy, see `docs/CREDITS_3D_MODELS.md`.

After a change to the core, `src/lib/models` or `brain-paths.ts`, run in order:

1. `node scripts/models/build-stills.mjs <path to Chromium>` when the look changed
2. `node scripts/models/build-app-page.mjs` always (a test fails if you forget)

Rules: a channel (GABA-A, NMDA, nicotinic, 5-HT3) is never drawn as an ordinary
receptor. A benzodiazepine is a booster, not a full agonist. An SSRI is offered
only at a serotonin synapse. With less motion asked for, models never move by
themselves. Graphs, timelines and flows stay flat.
