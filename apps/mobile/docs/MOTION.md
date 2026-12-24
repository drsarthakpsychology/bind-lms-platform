# Motion and touch kit

The look is Blocks (`DESIGN.md`): tiles rise in 40ms apart on first appearance
(`Rise` in `src/ds/blocks.tsx`), counts roll up, a pressed tile shrinks to 0.97.
Sound and vibration are at the end of this page.

Everything that moves in the app takes its numbers and parts from `src/motion`.
Import from `@/motion`. One voice: quick to react, calm to settle, bold only when
the student wins something.

## The rules

1. **Animate to explain**: where something came from, that a press landed, that
   something changed, or a real win. Owner, 23 Dec 2026: the app should also
   feel alive, so every press springs back, tiles rise in one after another,
   counts roll up, bars fill and the tab mark glides. None of it delays a task,
   and none of it runs while reading, in a mock test or while marking attendance.
2. **Transform and opacity only.** No animated `width`, `height`, `top`, `margin`.
3. **On the UI thread.** Shared values, `useAnimatedStyle`, layout animations
   (`entering`, `exiting`, `layout`). No `setInterval`, no `Animated` from
   react-native in new code, no state updates per frame.
4. **Quick.** Presses 100 to 150ms, state changes about 180ms, entries about
   260ms, exits faster than entries. Nothing blocks a task: a button never waits
   for an animation.
5. **Reduce Motion is respected everywhere.** Every part reads
   `useReducedMotion()` and keeps the meaning without the movement (the number
   still changes, the bar is still full, the tab still switches).
6. **Do not animate what people do all day by keyboard.** Search results that
   change as you type do not animate (`<RowList still>`).
7. **Never scale from 0.** Things appear from 0.9 or more, with a fade.
8. **One source of numbers.** Every duration, spring and curve comes from
   `@/motion` (`dur`, `springs`, `curves`, `shift`, `beats`, `presets`). No
   inline springs, no `motion.*` from the theme (kept only as a deprecated
   alias of `dur`), no raw `FadeIn.duration(...)`.
9. **Keyed content never blinks.** When a question, round or view changes,
   use `Swap`: the old plays out while the new plays in, never an empty frame.
10. **Budget per screen at one time**: 40 animated views, 12 SVG paths
   drawing, 3 bursts, 1 confetti of 36 pieces. Decorative loops stop after
   two cycles; only a real loader and the skeleton shimmer loop.
11. **Low-end Android** (`useMotionTier().low`): half the particles, no
   page-behind scale on sheets, no blur, screen transitions and arrivals
   become plain fades. Everything else stays.
12. **Every animated SVG path goes through `safePath` / `finite`** from
   `src/lib/svg-safe.ts`, so a NaN in data can never crash the native view.
13. **The 100ms tap rule.** A visible answer starts on press-in, on the UI
   thread, with no wait for JS, the network or navigation. If the result
   takes longer than 100ms the pressed thing shows busy; it never looks idle.
14. **Fast vs slow.** Anything the student caused uses the ladder (100 to
   260ms). Only waits the student cannot shorten (launch, a lecture getting
   ready, marking, sending) use the calm values (`calm`, `breath`).
15. **Stagger**: 40ms, 8 steps at most, the first screenful only; never on a
   refresh, never on search results, never on a list over 40 rows.
16. **UI thread only** for press, drag, sheet, scrub, shimmer, progress fill
   and every loop. JS only starts things. No core `Animated`, no
   `PanResponder` (`__tests__/motion-kit.test.tsx` checks; `src/admin/kit.tsx`
   is the one file allowed until its rebuild).
17. **Do not animate** typing results, the screens behind a tab switch (only
   the mark glides), scroll, recycled list
   cells, anything repeated many times a minute, anything under a keyboard.
18. **Reduce Motion**: movement becomes a fade or nothing; the meaning, the
   haptic and the words stay.

## Tokens (`tokens.ts`)

| Token | Value | For |
|---|---|---|
| `springs.press` | 620 / 42 / 0.35 | press feedback, chips |
| `springs.snappy` | 460 / 38 / 0.8 | moving between two places: tab pill, underline, rows closing a gap |
| `springs.bouncy` | 520 / 22 / 0.6 | a small lively settle: tab icon pop, badge, stamp |
| `springs.smooth` | 260 / 34 / 0.8 | content and list rows arriving |
| `springs.sheet` | 380 / 40 / 0.9 | bottom sheets |
| `springs.digit` | 280 / 18 / 0.3 | rolling digits |
| `springs.morph` | 420 / 40 / 0.8 | a row title gliding into its page title |
| `springs.dot`, `wave`, `art`, `room`, `dropBack`, `toggle` | see tokens.ts | PIN dots and success wave, gate art, Welcome room, drag spring back, meters and switches |
| `dur.*` | micro 100, press 120, state 180, enter 260, exit 180, fill 700, burst 560, confetti 1600, shimmer 1300 | timings |
| `dur.skeletonDelay` / `skeletonMin` | 120 / 380 | skeleton waits 120ms, then stays at least 380ms |
| `dur.swapOut` / `swapIn` | 100 / 180 | keyed content swap |
| `dur.toastIn` / `toastOut` | 180 / 140 | toast |
| `dur.tabOut` / `tabIn` | 70 / 150 | tab fade through |
| `dur.sheetIn` / `sheetOut` | 300 / 200 | sheet timing fallbacks (the sheet itself springs in) |
| `dur.settle` | 200 | something going back to rest: a hold let go early, a result band leaving |
| `dur.reflow` | 380 | two things trading space (the IN and OUT pebbles) |
| `dur.flood` | 560 | a colour flooding its area when a mark is confirmed |
| `dur.pulse` | 800 | one ring of a "live" dot; plays twice, then rests |
| `dur.head` / `body` / `bodyDelay` | 220 / 240 / 70 | screen arrival: header, then body |
| `dur.calm` / `rest` / `drift` | 600 / 900 / 2600 | slow on purpose, the calm tools only: a soft change, the pebble coming to rest, a worry floating away |
| `dur.tick` | 1000 | one second of a countdown ring, linear (the attendance code) |
| `dur.waitHint` | 1000 | a wait this long gets the brand wait (`Wait`, `useSlow`) |
| `dur.waitLate` | 4000 | a wait this long says "Still trying" (`Wait`, `StillTrying`) |
| `dur.breath` | 1800 | one slow in-and-out of the brand wait mark, ease in-out; waits only |
| `dur.splashOut` | 260 | the splash fading into the app (same as `enter`) |
| `dur.done` | 1200 | how long a button's done face stays (`useDoneFlash`) |
| `shakeMove` | steps -1, 1, -0.66, 0.42, 0 over 45, 70, 60, 55, 50ms; reach form 9, pin 12, row 6 (px) | the one "no" shake, through `shakeX(reach)` |
| `shift.*` | swapOut 6, swapIn 8, reveal 6, toast 12, tab 8, drop 14 (px) | distances |
| `beats.*` | result 0, haptic 280, particles 320, sticker 640, stats 900 (ms) | the order of a celebration |
| `curves.standard` | cubic-bezier(0.2, 0, 0, 1) | colour and opacity, button press |
| `curves.sheet` | cubic-bezier(0.32, 0.72, 0, 1) | Vaul's drawer curve |
| `curves.out` | cubic-bezier(0.23, 1, 0.32, 1) | anything entering or leaving |
| `curves.inOut` | cubic-bezier(0.77, 0, 0.175, 1) | moves on screen |
| `stagger` | 40ms a row, at most 8 steps, 10px rise | list entry |

Springs are `{ stiffness, damping, mass }` for `withSpring`.

**Which spring.** Six do almost all the work: `press` (under a thumb),
`snappy` (between two places), `bouncy` (a small lively settle), `smooth`
(content arriving), `sheet` and `layer` (big surfaces). The rest (`digit`,
`dot`, `wave`, `art`, `room`, `dropBack`, `morph`, `toggle`) each belong to
one part; reuse them only for the same kind of thing. Do not add a spring
for a new screen: pick from the six.

**The ladder.** 100 (micro) < 120 (press) < 180 (state) < 260 (enter); leaving
is 180 or less; going back to rest is 200. `__tests__/r6-shell.test.tsx` checks
the order, and that the kit, sign-in and navigation files hold no raw
`duration: 123` (add a token here first, then use it).

## Parts

### Press feedback
```tsx
<Press onPress={open} scale={0.97} feel="select" innerStyle={{ padding: 16 }}>...</Press>
const { style, handlers } = usePressScale(0.97); // for your own Pressable
<Pressable {...handlers} onPress={...}><Animated.View style={style}>...</Animated.View></Pressable>
```
The pressed look starts on the UI thread the moment the finger lands: a
gesture (`usePressFeel`, in `PressFeel`) only watches the finger and never
takes the touch, so the Pressable still decides what a press is and the look
shows even while JS is busy. For your own Pressable:
```tsx
const { style, handlers, gesture, depth } = usePressScale(0.97, false, !disabled);
<PressFeel gesture={gesture} depth={depth}>
  <Pressable {...handlers} onPress={...}><Animated.View style={style}>...</Animated.View></Pressable>
</PressFeel>
```
`handlers` alone still work (the look then starts from JS): they are the
fallback for a touch in the hit slop and for tests. A pressable thing inside
another one: only the one under the finger shows the press.

`Row`, `Card`, `Chips`, `IconButton` and `Button` already have it. `feel`:
`"none"` (default: opening things has no haptic), `"select"` (picking a
choice), `"tap"` (an action that commits). With Reduce Motion a pressed thing
dims instead of shrinking (`Press`, `usePressScale` and `Button` all do), so
a press always shows within 100ms.

### List and block entry
```tsx
<Enter i={0}>greeting</Enter>
<Enter i={1}><Hero ... /></Enter>          // arrives 40ms later
<StaggerList>{rows}</StaggerList>           // rows rise in, slide on add/remove
const entering = useEnter(i, "rise" | "fade" | "pop");
<Animated.View entering={presets.pop(200)} exiting={presets.out()} layout={presets.layout()} />
```
Presets: `rise`, `fade` (260ms), `fadeState` (180ms: controls, a revealed
block, a screen arriving), `pop`, `out`, `outUp`, `layout`, `swap(dir)` and
`swapOut` (prefer the `Swap` part), `verdict` (readable by 120ms, then the
last 16px on the smooth spring: `VerdictBand` uses it), `toast` and
`toastOut`.

### Keyed swaps
```tsx
<Swap k={q.id} dir={1} style={{ gap: space[4] }}>{question}</Swap>
```
When `k` changes, the old content stays until the new one has laid out, then
the old lifts 6px and fades (100ms) while the new fades in moving 8px from the
direction of travel (180ms). `dir`: 1 forward (from the right), -1 back, 0
rises. Works on web too. Reduce Motion: replaced in the same frame. Use it for
every question, case, round and view switch (quiz, games, prep, map practice,
medicines, widgets, PIN gate headline).
`RowList` does this by itself: the first 12 rows rise in on first appearance,
rows added or removed later fade and the others slide into place (lists over 40
rows skip the slide). `<RowList still>` turns it off.

### Loading to content
- `Skeleton` (in `@/ds`) has a soft light sweep (`Shimmer`); all skeletons on a
  screen sweep in step.
- `Loaded` and `Query` (in `@/ds`) do loading to content for every screen
  through `LoadSwap`: nothing for 120ms, then the skeleton for at least 380ms
  once shown (no grey blink), then the content rises 6px into place. Saved
  data shows at once, still. For your own screen:
  `<LoadSwap ready={!!data} skeleton={<LectureSkeleton />}>{content}</LoadSwap>`,
  or `useLoadGate(ready)` for the phase alone.
- `SkeletonIn` shows a skeleton only if loading takes longer than 120ms, so a
  fast load never flashes grey. `RowsSkeleton` and `HomeSkeleton` use it.
- `Reveal` settles freshly loaded content in with a fade and a 6px rise. Wrap
  one block, not a fragment (it is a View, so the parent's `gap` no longer
  spaces the children inside it).

### Waits: three levels by length
1. **Under 120ms**: nothing.
2. **120ms to about 1s**: a skeleton in the real shape (`Loaded`, `LoadSwap`).
   Compose the shapes from `@/ds` inside one `SkeletonGroup`, matching the
   loaded page's first screenful (heights, corners, gaps), so nothing moves
   more than 8px when content lands:
   ```tsx
   <SkeletonGroup>
     <SkeletonTitle sub />
     <SkeletonChips n={4} />
     <SkeletonStatRow n={3} />
     <SkeletonCard h={132} />
     <SkeletonTile />
     <SkeletonRow icon /><SkeletonRow i={1} />
   </SkeletonGroup>
   ```
   `RowsSkeleton` is only for screens that really are a plain list.
   Reading pages (a note, a message, a reference entry) use
   `<SkeletonReading />`: a title, then paragraphs of `SkeletonLines`.
3. **Over 1s**: the brand wait, `Wait` from `@/motion`: the pixel arrows
   running left to right while the whole mark breathes (`dur.breath`), with
   one plain line naming what is happening. `size="inline"` (a row, under a
   button or in a card) or `size="stage"` (centred, bigger: player, launch).
   `field` on the blue field. After `dur.waitLate` the line becomes "Still
   trying" (`late={false}` for waits that are long by nature: marking, an
   upload with a bar); offline it says so. Reduce Motion: a still mark, the
   same words.
   ```tsx
   {checking ? <Wait after={dur.waitHint} label="Reading your paragraph" /> : null}
   <Wait size="stage" label="Getting your lecture ready" />
   <Wait size="stage" after={600} />   // buffering: the mark alone
   ```
   Lines: launch "Opening VIBHA"; first sync "Getting your lessons ready";
   lecture "Getting your lecture ready"; marking "Marking your paper", the
   report "Reading your paragraph"; upload "Sending, 42%" with a real bar.
   `PixelLoader` and `useSlow` still import from `@/moments/parts`.
   The lecture player: the stage wait while the stream is asked for; Play
   shows the mark on the button until the picture moves; a stall over 600ms
   with the controls hidden shows the mark alone; a lecture stopped by the
   network gets ready again by itself when the phone is back online, at the
   same second, and waits for Play (it does not start playing on its own).
   The position fill animates `width`, not `scaleX`: it is absolute and
   childless (no layout pass elsewhere), and scaleX would squash its round ends.

**Stale then fresh.** Saved data shows at once and still; the refresh is
silent: no spinner, no skeleton, no reveal on fresh data; changed numbers
roll; added rows fade in. Pull to refresh is the only visible refresh.

**Progress.** Determinate whenever bytes or steps are known (`ProgressFill`),
with the percentage in words.

**One press, one action.** A `Button` with a `busy` state (and the admin
`SmallButton`) takes a press and refuses the next until the action has
settled (`usePressLock` in `src/ds/press-lock.ts`): the promise `onPress`
returned has settled, or `busy` came on and went off again. Return the
promise (`onPress={() => send()}`, not `() => void send()`): then no redraw
for another reason can release it. An action that waited on the server holds
the button for at least 500ms from the press, so a fast reply cannot let the
second tap of a double tap through. A step that was over in the same moment
holds nothing back, so a quick run of taps on "Next" is never lost. Never
longer than 20s.

**Saves.** The button goes busy at once, then shows its done face for
`dur.done`:
```tsx
const [saved, flashSaved] = useDoneFlash();
<Button label="Save" busy={m.isPending} done={saved} doneLabel="Saved" onPress={() => m.mutate(v, { onSuccess: flashSaved })} />
```
The done face (a tick that draws itself and the words) cross-fades in place,
never changes the button's size, and never blocks a press. The screen still
gives its own success haptic.

**Empty and error.** Student empty states may carry a small drawing:
`<QuietEmpty sketch="tray" .../>` or `<EmptyState sketch="book" .../>`
(`tray`, `tick`, `search`, `book`, `calendar`), plus one action wherever a
sensible next step exists. Errors stay plain with "Try again", no drawing,
no mascot. Admin screens stay plain.

### Numbers
```tsx
<RollingNumber value={86} suffix="%" v="h1" />
```
Each digit rolls into place (from 0 the first time, then from the old value),
tabular figures so nothing shifts. `Stat` uses it automatically for values such
as `"12"`, `"86%"`, `"1,240"` and `"3/12"`.

### Progress
```tsx
<ProgressRing pct={60} size={28} stroke={4}>{optional centre}</ProgressRing>
<ProgressFill pct={40} height={6} />   // ProgressLine in @/ds uses this
const v = useFill(pct, delay);          // 0..1 shared value, for your own drawings
```
Fills from empty on arrival (700ms, strong ease-out), then eases between values.

### Success moments
```tsx
<View>{ring}<Burst fire={n} reach={30} /></View>   // square sparks + ring from the centre
<Confetti fire={n} />                              // full-screen, big wins only
<Stamp fire={n} rotate={-3}>...</Stamp>            // the website's stamp-in
const n = useNewWins("achievements", ids);         // fires once per new id, with a success haptic
```
Use a counter for `fire`; each new value plays it again. Burst for a daily goal,
Confetti for a certificate or every quest done. Both draw nothing with Reduce
Motion; the haptic still plays.

```tsx
<View><ProgressRing pct={100} /><PixelBurst fire={n} bursts={2} /></View>
```
`PixelBurst`: pixel fireworks for a rare win (goal met, level up,
certificate): dotted rings of square cells in lime, blue and ink (lime, light
blue and white in dark), up to 3 bursts 380ms apart, 24 cells each, half on
low-end phones. Nothing with Reduce Motion.

### Signature moments (games and practice screens)
Each game or surface gets one small move of its own, so they feel related but
not the same. Build it from these, do not write new numbers:

| Move | Part | What it says | Reduce Motion |
|---|---|---|---|
| Settle | `entering={presets.settle(delay)}` | a card, tile or chip has just been placed: lands at 1.06 and settles on `springs.bouncy` | appears in place |
| Drop | `entering={presets.drop(delay)}` | a piece falls the last 14px into a slot or onto a pile | appears in place |
| Reveal | `entering={presets.reveal(delay)}` | something hidden is shown (the answer, the next clue): fade and 6px rise, 260ms, no spring. Calm enough for inside a case | appears in place |
| Stamp | `<Stamp fire={n} rotate={-3}>` | a verdict or a mark pressed onto the page | still |
| Draw | `<DrawInk>` / `DrawMark` | a tick, an underline or a circle drawn by hand | drawn in full |
| No | `x.set(shakeX(shakeMove.reach.row))` | wrong: five short moves, 280ms | no move: colour and words say it |
| Roll | `<RollingNumber>` | a score changing | the number changes |
| Flood | `<Flood>` | a mark confirmed: the colour takes the area | simply there |
| Close | `<ClosingRule delay={beats.sticker} />` | a result is closed: a 2px rule draws itself left to right (450ms) and ends in a lime square that pops on. `tone="field"` on the blue field | drawn in full |
| Stamp mark | `<StampMark label="Watched" />` | the rubber stamp itself (lime, double ink ring, hard 3px shadow) pressed on at a tilt. `feel="success"` only when the screen gives no haptic of its own; `decorative` when the words beside it already say it; `fire={0}` shows it pressed and still | pressed, still |
| Trace | `<Seen><SketchSheet><TraceInk .../></SketchSheet></Seen>` | a study figure's line draws itself the first time it is really on screen (880ms), a second line after the first (`from`, `to`) | drawn in full |
| Climb | `<RankUp places={n} />` (src/practise/rank-up.tsx) | "Up 2 places since you last looked": a lime arrow square drops in with six square sparks, the number rolls, one success haptic | simply there, the haptic stays |

Where each one is used (round 8):

| Screen | Moment |
|---|---|
| Checkpoint, module test, re-test result | the closing rule on the field after the score; "FULL MARKS" stamp lands with the success haptic on a perfect score |
| Any finished set, case, game or mock (`EndPanel`) | the closing rule draws after the last number has risen in |
| Lecture | "WATCHED" stamp pressed beside the title when the lecture is marked; a lecture watched before shows it still |
| Module page | "MODULE DONE" stamp and closing rule, pressed once per phone the first time the module is seen finished (`useNewWins`), still after that |
| Leaderboard | the Climb line under "You are number N", once per climb inside the same period |
| Medicines, Quick reference, Notifications, Doubts | the first screenful of rows rises in (see "Long lists") |
| Study curves, a night of sleep, the action potential, the mood line, the medicine dose picture | Trace |
| Every tab screen | rings, bars and rolling numbers fill the first time the tab is opened (see "In front") |

Rules for a signature moment:
1. One per surface, and it plays on the event the student caused (placed,
   revealed, confirmed), never on arrival by itself.
2. It finishes inside 600ms and never blocks the next tap.
3. Pass `undefined` for `entering` when `useReducedMotion()` is true (or use
   `useEnter`, which does it for you). The words and colour carry the meaning.
4. The haptic, if any, fires on the causal frame: `haptic.select()` when the
   piece is picked, `haptic.success()` or `haptic.warn()` when the result
   lands (through `useCelebrate` for a win). Never on the entrance.
5. Stagger with `staggerDelay(i)`: 40ms apart, 8 steps at most.
6. Inside a case or patient story: Reveal and Draw only. No bounce, no sparks.

### In front (`active.tsx`)
`Screen` wraps its content in `MotionActive`: inside it `useMotionActive()` is
true only while that screen has focus and the app is open.
- Loops rest while it is false: the skeleton sweep and a `Sprite` with
  `loops={-1}` (the pixel loader). Gate any new loop the same way.
- One-shot fills wait for it: `useFill` (rings, bars), `RollingNumber`,
  `ClosingRule` and `StampMark` hold their start until the screen is first in
  front (`useFirstActive`), so a tab that was drawn ahead of time fills when it
  is opened, not out of sight.
Outside a `Screen` the answer is true, as before.

### Long lists (`first-rows.tsx`)
`Screen list={...}` (FlashList) wraps each row in `RowIn`: the first 8 rows
that mount within 600ms of the list's first row rise 10px and fade in, 40ms
apart, from one shared value each. No `entering` (a recycled cell would replay
it); rows scrolled to later, rows after a filter change and recycled cells are
plain Views. Low-end Android: a fade. Reduce Motion: plain Views. A row can be
pressed from its first frame.

### Celebrations in order
```tsx
const celebrate = useCelebrate();
celebrate({ win: allRight, result: () => setShown(true), particles: () => setFire((n) => n + 1), sticker: showSticker, stats: () => setStats(true) });
```
Every win runs through `useCelebrate`, so the order is always: the result
lands (0ms), the haptic (280), particles (320), the sticker (640), the stats
(900) (`beats`). A loss gets a warn haptic and never particles. Timers are
cancelled on unmount or when a new moment starts. Reduce Motion: same order
at once, no particles. Pass a raw `[{ at, run, motion? }]` list for anything
else. Mount Confetti at the screen root, not inside a scroll.

### Motion graphics
```tsx
<Svg width={120} height={40}>
  <DrawInk k="underline" shape={{ t: "line", x1: 4, y1: 30, x2: 116, y2: 28 }} duration={260} />
</Svg>
<Sprite frames={sprites.loader} cell={6} frameMs={130} loops={-1} />
<MaskLine delay={380} h={32}><T v="display">Learn psychiatry</T></MaskLine>
```
- `DrawInk`: a rough.js shape (same props as `Ink` in src/sketch/ink.tsx)
  that draws itself on like a pen: each stroke's dash offset runs on the UI
  thread, strokes one after another (`stagger`). Lengths are worked out in JS
  (`pathLength`). Plays once on mount (`delay`, `duration`) or follows your own
  `progress` shared value (PIN shield: digits / 4). Solid fills fade in. At
  most 12 paths drawing at once. Reduce Motion: drawn in full.
- `Sprite`: a small pixel grid (up to 8x8 cells in one Svg). Frames are rows of
  `"#"` (on) and `"."` (off); one shared value picks the frame. Ready-made:
  `sprites.loader` (3x3 chevron wave), `tick`, `star`, `flame`. Loops twice by
  default; `loops={-1}` only for a loader while something really loads.
  Reduce Motion: the last frame, still.
- `MaskLine`: a line of type rising out of its own clipped box (Welcome
  headline, game titles). Transform only.

### Motion tier
```tsx
const tier = useMotionTier();          // { low, particles, pageBehind }
<Confetti count={scaled(36, tier)} />
```
Worked out once per launch: low-end is Android with about 2GB RAM or less
(`LOW_MEMORY`, 2.2GB) or Android 10 or older. Screen density no longer counts
(owner, round 12): an ordinary 720p phone gets the full motion. The rule is
`isLowEnd()` in `tier.ts`, tested for sample phones. Reduce Motion is separate.

### Tab bar and screen transitions
- `src/nav/tabs.tsx` uses `MotionTabBar` (the Layers look, docs/DESIGN.md): a
  dark bar floats over the layer and the page scrolls under it. One lime pill
  sits under the current tab and slides to the next one on `springs.snappy`
  (translateX and width of one small view, UI thread) while the neighbours
  glide aside; the current tab shows its name. Icons squish under the thumb.
  The screens themselves switch at once (`tabSceneOptions` returns no
  animation): tabs are peers used all day. Reduce Motion and low-end Android:
  the pill jumps. On a phone under 360 wide the bar tightens (12px side
  margin, 38px smallest tab) so five tabs and the open name fit; the name
  follows the phone's text size to 1.3x (1.1x on a narrow phone). The other tabs render in the background 1.2s after the first
  one settles, so a first visit never shows an empty frame. The bar slides
  down behind the keyboard frame by frame and comes back as it closes.
- **A card grows into its screen** (`src/motion/grow.tsx`): `Stone grow` notes
  where the card is, the route uses `growOr(...)` so the native transition is
  a fade of the same length, and the new screen's root starts at the card's
  place and size and opens to full on the sheet curve (420ms). Coming back the
  page fades and the card settles from 0.96 to 1. Reduce Motion and low-end
  Android: a fade only.
- **A layer rises** (`presets.layer`, used by `Screen` and `Layer`): 36px up on
  `springs.layer`, a hair of overshoot, with the content following (`presets.body`).
- **Soft press** (`Press squish`): pebbles and round buttons go wider and
  flatter under the thumb and wobble back on `springs.bouncy`.
- **Refresh**: on a field screen the wait is Jyo's flame (`Flame`) at the top
  of the field while the pull to refresh runs.
- Every stack (root, admin, visitor) takes its transitions from
  `useStackMotion()` (`src/motion/stack.ts`), one kind per route:

  | Kind | Routes | Phone | Low-end Android | Reduce Motion |
  |---|---|---|---|---|
  | `push` | every step deeper (default) | slide from the right over a parallaxed, dimmed page, 320ms; back is the exact reverse; edge swipe anywhere | fade 200ms | fade 150ms |
  | `sheet` | Ask a doubt, New message | iPhone: system page sheet (page behind steps back, swipe down). Android: slides up, 300ms | fade 200ms | fade 150ms |
  | `overlay` | Search, attendance code, the signed-out group | fade 180ms | fade 200ms | fade 150ms |
  | `play` | games, cases, tests, checkpoints, map practice, prep sets, mocks | fades up from the bottom, 260ms, no edge swipe | fade 200ms | fade 150ms |

  The account groups (student, lecture, admin) switch with no animation: the
  PIN gate lifting away is the only move.
- **Predictive back (Android 14+)**: on (`predictiveBackGestureEnabled` in
  app.config.ts). At the root of the app the system shows its back-to-home
  preview as the finger moves. Inside the app, react-native-screens 4.30 has
  no in-app predictive preview, so the gesture plays the push's reverse on
  release. Keep `BackHandler` listeners scoped to a focused screen
  (`useHardwareBack`), or the system preview at the root is lost.

### Screen arrival choreography
`Screen` plays one short sequence on arrival, on the UI thread, alongside the
native slide: the header (title and lead) fades in and lifts 10px (220ms,
`presets.head`), then the body follows 70ms behind with an 8px lift (240ms,
`presets.body`), so the screen has landed by about 310ms. Low-end Android:
fades only (180ms, the body 40ms behind). Reduce Motion: nothing moves. No
need to add your own whole-screen fade; `Enter` and `RowList` inside the body
still stagger their own rows.

### List to page continuity
```tsx
<FromRow title={page.name}><T v="display">{page.name}</T></FromRow>
const entering = useFromRow(title, presets.head()); // for your own view
```
A pressed `Row` notes its title and where it sat on screen
(`continuity.mark`, kept one second). A page whose title matches lets its
title glide from the row's height into its own place (at most 160px, from
0.94 and a light opacity, `springs.morph`) while the page slides in, so the
row reads as having opened into the page. Used by `Screen`'s title, the
medicine page, a notification, a doubt and an admin's student page. Low-end
Android: the plain header fade. Reduce Motion: still.

### Sheets
`Sheet` in `@/ds` springs up from its own measured height (`springs.sheet`, no
time spent off screen), and the scrim and the sheet move from one value, so
they always agree. Drag runs on the UI thread (gesture-handler Pan): on the
grabber always, on the whole sheet once its content is scrolled to the top. It
follows the finger 1:1 (rubber band upward), closes past 25% of its height or
on a flick over 0.4px/ms, else springs back. No haptic on open or close. With
the keyboard up it sits on top of it (`useKeyboardPad`).

### Toast
`toast.show("Saved")`. It rises 12px and fades in (180ms) and leaves the same
way (140ms); a new toast pushes the old one out. It sits above the front
screen's pinned footer and the tab bar, both measured (`Screen` and
`MotionTabBar` report them to `src/ds/bottom-chrome.ts`), and rides up with
the keyboard, so it never covers a footer button. It stays long enough to
read: 2.8s for a short line, about 60ms a letter more for a longer one, 7s at
most (`toastTime`). When the internet comes back after the offline pill, one
"Back online" toast says so.

### Pull to refresh
`Screen` handles it: pass `onRefresh` and `refreshing` as before. The spinner
only shows for the person's own pull (not for quiet background refreshes) and
stays at least 500ms. Pressing the tab you are already on scrolls a tab screen
back to the top (it jumps with Reduce Motion). No haptic (a pull is scrolling). `useRefresh(...refetch)`
gives the same for screens that do not use `Screen`.

## Performance
- All motion runs in worklets on the UI thread; JS only starts it.
- Rows are plain Views inside `RowList` (per-row layout springs switch off
  above 40 rows, entry is capped at the first 12). The long lists (medicines,
  quick reference, notifications, doubts) use FlashList through
  `Screen list`, with `RowIn` for the first screenful only.
- A `Seen` figure checks where it is on screen every 300ms until it is seen
  (40 tries at most, never while its screen is out of sight). That is a check;
  the drawing is one shared value on the UI thread.
- Bursts and confetti use one shared value each; particles compute their place
  from it (no per-particle timers).

## Web build
`presets.*` return nothing on react-native-web (the screenshot build): its CSS
emulation of layout animations left rows and badges misplaced after a
re-render. Phones get every animation. Each preset call with the same
arguments returns the same object, so re-renders never restart an animation.

## Tests
The jest mock of Reanimated reports Reduce Motion on, so components render
their still versions in tests. `__tests__/motion-kit.test.tsx` covers the
kit's helpers (path lengths, tier scaling, celebration order, toast
placement) and renders each part. Layout animation builders chain freely in the
mock (`jest.setup.ts`).

## Vibration and sound

`haptic.select | tap | success | wrong | warn` from `@/lib/haptics`, nothing
else. What each is for is written in that file. One switch in Settings. The main
`Button` gives the light `tap` by itself; a pick or a press within 80ms of
another haptic is dropped. Nothing plays in a timed test, while reading or while
marking attendance: such a screen calls `useQuietFeel()` (`@/lib/quiet`).

Sound (`src/lib/sound.ts`) has the same shape and is fed by `haptic`, so no
screen calls it. Off until switched on in Settings (Sounds); follows the phone's
silent mode and mixes with music; quiet at the clinic, in lectures, assignments,
interview, calm, self check, lab and journal pages.
The files come from `scripts/make-sounds.py`.
