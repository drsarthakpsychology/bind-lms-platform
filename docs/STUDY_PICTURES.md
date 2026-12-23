# Pictures in Study text: how to use them

For people who write `src/content/study/*.ts`. One picture has one home. Anywhere
else, point to it. `npx vitest run src/lib/study/visual-data.test.ts` (through
`scripts/agents/gate.sh`) fails when a name in the text matches nothing in its picture.

## 1. Point to a picture instead of repeating it

Write a `link`. The student sees one closed line, "Same picture: ...". Tapping it opens
the same picture right there, so nobody loses their place. Works on the website and in the app.

A labelled figure needs only its id and a title:

```
:::widget link
{"figure":"d2-occupancy","title":"The D2 window","note":"Clozapine works *below* this window."}
:::
```

Any other picture needs its home, `module/section`, and its kind:

```
:::widget link
{"home":"pharmacokinetics/0.3","kind":"curve","note":"Paroxetine has a shorter half-life, so the fall is faster.","with":{"plan":"stop"}}
:::
```

| Field | Needed | What it does |
|---|---|---|
| `figure` | one of the two | figure id (list: `src/components/study/figures`) |
| `home` + `kind` | one of the two | module id / section number (`brain/6.3`), and the kind of picture there |
| `n` | when the home page has several of that kind | 1 = the first, 2 = the second (order on the page) |
| `title` | always with `figure` | the words on the closed line; other kinds use the home title |
| `note` | best with every link | what is NEW here, shown above the line, always visible |
| `with` | no | changes for this place only: `{"focus":["hippocampus"]}`, `{"plan":"miss"}`, `{"quiz":true}` |

Rules: never link to another `link`. Never link to a picture on the same page. If there is nothing
new to say (`note`), a sentence without a link is better. Before removing a copy, move
anything only it said into the home copy or into the text.

## 2. Turning a copy into a link

Replace the whole `:::widget <kind> ... :::` block by the link block; put the old caption in `note`
(shortened to what is new). The LINK rows of the audit name the home copy of each.

## 3. What each picture accepts now

Everything not listed is as before. All settings are optional.

### curve
| kind | setting | effect |
|---|---|---|
| `half-life` | (none) | four medicines to compare: lithium, methylphenidate, fluoxetine, a monthly injection |
| | `"halfLife": 21, "every": 24` | one medicine: hours for the level to halve, hours between doses |
| | `"plan": "steady"`, `"miss"`, `"stop"`, `"load"` | what it opens on: every dose taken, one missed, doses stopped, bigger first dose |
| `normal` | `"second": 0.3` | two groups that far apart, with their overlap and an effect-size slider |
| | `"sample": true` | averages of samples, with a "people in each sample" slider |
| `sdt` | `"common": 2` | how common the condition is (per 100), true and false alarms per 1,000 people |
| | `"low": true` | a LOW score means the condition (memory tests): "yes" is on the left |
| | `"groups": ["well","impaired"]` | names of the two curves: without it first, with it second |
| `dose-response` | `"show": "potency"`, `"partial"`, `"antagonist"`, `"harm"` | what it opens on; the student can always switch between the four |
| `forgetting` | (none) | flattens at about 21% after a month, as measured; reviews on days 1, 3, 8 and 18 |

The axes no longer change when the half-life slider moves, so text may say "watch the level fall".
A bigger first dose is offered only in the general picture or with `"plan":"load"`.

### conditioning
`kind`: `classical`, `operant` or the new `relief` (something bad stops: avoidance, compulsions,
self-harm, drinking to stop withdrawal). Always give the case its own words:

```
:::widget conditioning
{"kind":"relief","title":"Why the compulsion gets stronger","cue":"a door handle","event":"fear of germs","response":"washing hands"}
:::
```

| kind | `cue` | `event` | `response` | the student |
|---|---|---|---|---|
| `classical` | what becomes the signal ("smell of diesel") | what works by itself ("the crash") | the reaction ("terror") | says which one works by itself, then pairs, gives the cue alone, waits a day |
| `operant` | not shown | what follows ("a sweet") | the behaviour ("the tantrum") | chooses what follows: every time, sometimes, nothing |
| `relief` | what sets it off | the bad feeling ("fear of germs") | what brings relief, ending in -ing ("washing hands") | gives in or stays, and sees the urge grow or weaken |

Use short words, no capital at the start (names excepted). Do not write "press Next" or "step 3":
there are no steps any more.

### journey
- `route` / `routes`: `oral`, `iv`, `nasal`, `depot`, and new `sublingual` (skips gut and liver).
  The picture opens on `route`, or else the first of `routes`.
- `notes` keys are the stops: `mouth gut liver blood bbb target out` (oral), `vein` (iv), `nose` (nasal),
  `muscle slow` (depot), `mouth blood bbb target out` (sublingual). A key on no offered route fails the test.
  Old names still work: `brain` is `target`, `elimination` is `out`, and `liver` on a route with no first pass joins `out`.
- "100 mg given. How much reaches the blood?" appears by itself for medicines listed in `REACH`
  (`src/lib/study/visual-data.ts`). Add one only with a checked value, in both copies of the file.

### memoryflow, stress, compare, moodline
- `memoryflow`: the student chooses (attend or not, repeat, link to meaning) and sees where the number is lost. No settings beyond `title` and `caption`.
- `stress`: nerves and hormones are now separate, with the inner and outer adrenal gland. For choices over a day or under lasting stress, use `hpaloop`.
- `compare`: points are shown in pairs. Write point 1 of `a` to answer point 1 of `b`, and so on; keep each under about 12 words.
- `moodline`: `series` from -3 (major depression) to 3 (mania).

### figure
- `eeg-1020` is now `eeg-10-20`, and `ect-from-above` is `ect-placements`. The old ids still draw the kept figure; use the new ones.
- Do not use both a figure and the interactive picture of the same thing. Keep the interactive one:

| Instead of figure | Use |
|---|---|
| `conservation-liquid` | `conservation` |
| `muller-lyer`, `ponzo` | `illusion` with that `kind` |
| `ames-room` | `amesroom` |
| `hypnogram` | `hypnogram` (the widget) |
| `forgetting-curve` | `curve`, `"kind":"forgetting"` |

## 4. Settings to put on pages that have them today

These pages' words describe something their picture does only with the setting below.

| Page | Picture | Add |
|---|---|---|
| anxiety 1.2 | How a fear is learned | `cue`, `event`, `response` from the case |
| anxiety 2.8 | Why avoidance is so hard to give up | `"kind":"relief"` and the case words |
| ocd 0.2 | Why the compulsion gets stronger | `"kind":"relief"` and the case words |
| ocd 1.5 | Fear of germs, learned and unlearned | the case words |
| trauma 1.3 | How a smell becomes a trigger | the case words |
| trauma 3.3 | Why avoiding reminders keeps PTSD going | `"kind":"relief"` and the case words |
| substance 1.2 | Why the old bar makes you crave | the case words |
| substance 1.1 | How a drug trains the person who takes it | the case words (relief if the text is about withdrawal) |
| substance 2.6 | Why gambling grips so hard | `event` "a win", `response` "placing a bet" |
| personality 3.2 | What follows self-harm | `"kind":"relief"` if the text is about relief from feelings, and the case words |
| child 2.6 | How tantrums are taught by accident | `event` "a sweet", `response` "the tantrum" |
| child 2.8 | The bedwetting alarm | the case words |
| more-disorders 2.3 | The bed becomes a cue for being awake | the case words |
| depression 2.2 | When the rewards dry up | the case words |
| antidepressants 3.2 | Short half-life, harder stopping | `"halfLife":21,"every":24,"plan":"stop"` |
| ocd 1.4 | Fluoxetine forgives missed doses | `"halfLife":216,"every":24,"plan":"miss"` |
| antipsychotics 3.2, psychosis 2.3 | Depots | `"halfLife":840,"every":672` (add `"plan":"stop"` or `"miss"` to match the text) |
| pharmacokinetics 1.5 | Loading dose | `"plan":"load"` |
| stabilisers 5.3 | Auto-induction | `"halfLife":36,"every":12` (the student slides it down to 15) |
| medicine-profiles 1.1 and 2.4, stabilisers 1.2, antipsychotics 1.3 and 5.1 | Harm curves | `"show":"harm"` |
| medicine-profiles 2.3 and 3.1, brain 2.7, pharmacokinetics 5.1 | Partial agonists and blockers | `"show":"partial"` or `"antagonist"` |
| frontiers 1.2 | An effect size of 0.3 | `"second":0.3` |
| research-methods 2.1 or statistics 2.2 (keep one, link the other) | Sample means | `"sample":true` |
| suicide 4.1 | The high-risk line | `"common":2,"groups":["no attempt","attempt"]` |
| interview-mse 2.9 | A screening cut-off | `"low":true,"groups":["well","impaired"]` |
| depression 3.2, assessment 2.1 | Screening | `"common"` with the true figure for that setting, and `groups` |
| substance 3.2 | Buprenorphine journey | `"routes":["sublingual","iv"]` |

After changing a picture, read its caption again: it must describe what the student now sees.
