# Performance checks

## Motion budget (page steadiness and tap speed)

`e2e/motion-budget.mjs` opens a list of pages on a phone sized screen (360 by 800) with a processor 4 times slower and a slow mobile network. It measures:

| What | Meaning | Budget |
|---|---|---|
| load shift | how much the page jumps from first paint until it settles (skeleton to page) | 0.02 |
| visit shift | how much it jumps over the whole visit, taps included | 0.05 |
| tap p75 | time from a tap to the next paint, 75th centile over 3 taps | 200 ms |
| tap max | the slowest single tap | 500 ms |
| bad animations | running animations on a property that is not opacity, transform, colour, shadow or similar | 0 |

It prints one row per page and exits with 0 (within budget), 1 (over budget) or 2 (could not measure).

### Prove the script works (no sign in, no database)

```
node e2e/motion-budget.mjs --serve e2e/fixtures/motion-budget --routes /steady.html,/shifty.html,/slow-tap.html
```

Expected: `/steady.html` ok, `/shifty.html` over budget (animates margin), `/slow-tap.html` over budget (slow tap), exit 1. With only `--routes /steady.html` it exits 0.

### Run it on the real site

1. Start the site locally: `next dev --webpack`, or use a preview address.
2. Signed in pages need a saved sign in. In a terminal, once, run `npx playwright codegen --save-storage=auth.json http://localhost:3000/login`, sign in with a test account in the window that opens, then close it. Keep `auth.json` out of git and never share it.
3. Run:

```
node e2e/motion-budget.mjs --base http://localhost:3000 --state auth.json --routes /dashboard,/learn,/practice/daily --dev
```

The same can be given as environment variables: `MOTION_BUDGET_BASE`, `MOTION_BUDGET_STATE`, `MOTION_BUDGET_ROUTES`. The script only hands the state file path to Playwright; it never reads, prints or stores what is inside it.

`--routes` also takes a `.json` file: a list of `"/path"` or `{ "path": "/x", "tap": "button.save", "name": "Save" }` (`tap` picks the control to tap; by default it is the first enabled button).

Use `--dev` against a dev server: tap speed is then shown but never fails, because dev builds are slower than the live site. Shift and animation budgets still apply. Drop `--dev` on a production build.

If a page sends the script to the sign in page, it reports an error (exit 2): the saved sign in has expired, record it again.

Other options: `--width`, `--height`, `--cpu`, `--network none`, `--taps`, `--allow "margin-top"`, `--json out.json`, `--chrome <path>`. Run `node e2e/motion-budget.mjs` with no arguments to see what is missing.
