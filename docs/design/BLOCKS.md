# The Blocks look (owner, 23 December 2026)

The one design for website and app. This page describes what the code does; if
they disagree, the code wins and this page gets fixed.

Where it lives:

| | Website | App |
|---|---|---|
| Colours | `src/app/globals.css`, the `[data-look="blocks"]` block | `apps/mobile/src/theme/tokens.ts` |
| Tiles | `src/components/ds/tiles.tsx` | `apps/mobile/src/ds/blocks.tsx` |
| Menus | `src/components/navigation/blocks-config.ts` | `apps/mobile/app/(student)/_layout.tsx`, `app/(admin)/(tabs)/_layout.tsx` |
| Sound, vibration | `src/lib/haptics.ts`, `src/lib/feel/` | `apps/mobile/src/lib/haptics.ts`, `sound.ts`, `quiet.ts` |

**Switch.** The app always wears Blocks. The website wears it through the
`look_blocks` flag (`src/lib/ui/look.ts`): no row means admins only,
`unlocked` means everyone, `off` means nobody. While it is off, a student's
pages keep the older look. Do not delete old styles until the owner switches it
on and says so.

## Idea

Bold tiles read at a glance: next OPD, next class, cases 2 of 8, continue the
lesson. A tile is a small label, then a big number or a few words, then at most
one quiet line. The whole tile opens the page behind it. No number and no
action means it is a row, not a tile.

## Colours

| Role | Light | Dark |
|---|---|---|
| Blue fill (main tile, current place), white words | `#2a37e8` | `#3541f0` |
| Blue words, links, icons, progress, focus ring | `#2a37e8` | `#7f8cff` |
| Lime, the one main action, words `#111111` | `#cdf24b` | `#cdf24b` |
| Page | `#ffffff` | `#0d0d0d` |
| Grey tile | `#f0f0f0` | `#1e1e1e` |
| Pale blue tile (a second thing to notice) | `#e8eafd` | `#20244f` |
| Words | `#111111` | white |

No yellow, no sky blue, no other accent. Every part of the site wears the same
blue; a place is told by its name and its tab. Screens use tokens, never hex.
Contrast is held by `src/components/ds/tokens-blocks.test.ts`.

## Tiles

- Two to a row on a phone, four from 1024px. A wide tile takes the whole row.
- Tones: `blue` (what matters most, one or two on a screen), `lime` (the main
  action, never more than one), pale blue (`wash` on the web), grey
  (`plain` on the web, `soft` in the app) for the rest. The app also has `ink`.
- A count of 12 or fewer can be drawn as one block each (`BlockMeter`, web).
- Loading shows bones in the same grid and sizes, so nothing jumps.

## Shape and type

- Corners: tiles and cards 12px; buttons and fields 10px; pills only for status,
  filters and in-page tabs.
- Flat. No hard shadows, no gradients, no line under a title.
- Archivo everywhere. Titles 800. Big tile numbers 800 to 850, tabular. The
  pixel font is for game scores and timers only. Sentence case.

## Places and tabs

- Students: **Today, Learn, Practise, Clinic, Me**. Phone bar and desktop
  sidebar are the same. A lectures-only account, or one whose batches have all
  ended, sees only what is theirs.
- Admin: **Today, Students, Clinic, Teaching, Messages, Admissions, Settings**.
  Phone bar: Today, Students, Clinic, Teaching, More.
- Old addresses keep working.
- In-page tabs (web): rounded chips, grey, the current one blue.
- The current place is marked in blue.

## Motion

Movement answers a touch or shows what changed. It never delays a task and never
runs in reading text, medicine tables or admin numbers.

- A pressed tile shrinks a little (web 0.985, app 0.97). On a computer it
  darkens a little under the pointer. No lifting.
- App: tiles rise in one after another, 40ms apart, only on first appearance,
  and counts roll up to their number (`docs/MOTION.md` in the app).
- Only transform, opacity and brightness. Reduce Motion removes the movement;
  the meaning stays.

## Sound and vibration

| | Website | App |
|---|---|---|
| Vibration | On until turned off. Android browsers only | On until turned off |
| Sound | Off until turned on. Made in the browser, nothing downloaded | Off until turned on. Small files; follows silent mode, mixes with music |
| Quiet | Reading pages, mock test, attendance scanning and marking (`isCalmPath`) | Timed test, reading, marking attendance (`useQuietFeel`); sound also stays off at clinic, lectures, assignments, interview, calm, self check, lab, journal |

Both switches are in Settings. Sound and vibration only ever answer something
the person just did, and are never the only answer: the screen shows it too.
None for opening a screen, switching tabs or scrolling.
