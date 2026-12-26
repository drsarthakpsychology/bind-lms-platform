# Building the new app: the running plan

One place for what is built, by whom, and what is left. The design is in `VIBHA_BRIEF.md`; every feature and its new home in `FEATURE_MAP.md`; the screen plans in `docs/plans-next/`. The main session keeps this page true.

## How the new app stands beside the old one

- The new app is its own tree: routes in `apps/mobile/app-next/`, code in `apps/mobile/src/next/`. `VIBHA_LOOK=next` makes the build use it (the expo-router `root` setting in `app.config.ts`). Without it the app is exactly today's.
- It shares with today's app: `src/api` (client, queries, offline queue), `src/auth`, `src/push`, `src/lib`, `src/study` and other logic without a look. It never imports `src/ds`, `src/theme` or a screen of the old app. If logic sits inside an old screen, move it to a plain file both can use.
- At the switch the old tree is stored for a week, then deleted.
- Kavya sees it as a web build with the mock server: `EXPO_PUBLIC_API_MODE=mock VIBHA_LOOK=next npx expo export -p web`. Invented people only.

## Rules for every builder

1. Own worktree, own files. The kit (`src/next/kit`) belongs to one builder; ask for a missing part, do not copy one into a screen.
2. A screen is done when it has: loading, empty, error, no internet, one item, many items, very long names, night, large text (100, 130, 160 and 200 percent), 320 to 430 wide, tablet, less movement, screen reader names.
3. Every action changes all places it belongs to (`docs/plans-next/connections.md`). Queries to refresh are named in one shared list, not in the screen.
4. Words come from the plans. Medicines and case text are never retyped.
5. Something the server can not do yet: build the screen against a typed contract in `src/next/api/`, with the mock answering, and write it in the table "Waits for the server" below. Never pretend in the live mode: the part is hidden there until the server has it.
6. Checks: `gate.sh tsc-app`, `gate.sh jest` for your files, `gate.sh eslint-app`, pictures opened and judged.

## Order

| Step | What | State |
| --- | --- | --- |
| 1 | Kit, frame, tab bars, web preview | started 26 December |
| 2 | Kavya's side: Today, OPD, Students, Teaching and sessions, Messages, More | after the kit |
| 3 | Student side: Today, OPD day, sessions, Clinic, Learn, Medicines, Practise, Me | after his yes to step 2 |
| 4 | Phone browser, then computer | later |

## Server work

| # | What | State |
| --- | --- | --- |
| 1 | A clock that keeps time | being built |
| 2 | A notice also refreshes the open app | waits |
| 3 | One number "something changed" | waits |
| 4 | Notices wait 10 seconds | started |
| 5 | Reached, left, late | started |
| 9 | No OPD Present without papers, except his 0 cases | started |
| 10 | One queue for his Today | started |
| others | See `docs/plans-next/connections.md`, part G | waits |

## Waits for the server

| Screen | Part | Contract file |
| --- | --- | --- |
