# Agent learnings

A short holding list for lessons about how helpers and the main session work in
this repo. It is not loaded into every session; the `learnings-review` skill
reads it after each round.

Promotion rule: an entry moves into a real config file only when it happened at
least twice (or once with real damage) AND it was verified. It then lives in
exactly one place (rule, agent file, skill, or CLAUDE.md) and is removed from
Open. Never paste every observation into CLAUDE.md.

Format: `YYYY-MM-DD | seen in | lesson | proposed home`

## Open

- 2026-11-22 | orchestr audit | Turbopack fails in worktrees because packages are symlinked; use `next dev --webpack` | already in CLAUDE.md
- 2026-11-22 | orchestr audit | A Stop or SubagentStop hook that keeps sessions going can hijack helpers and stop them returning their report | docs/agents/README.md (hooks section)

- 2026-11-22 | orchestr tests | Headless sessions ignore project allow rules until the folder is trusted interactively once | docs/agents/README.md
- 2026-11-29 | r4 APK build | The APK workflow runs `npx eslint .` in apps/mobile; tsc-app and jest do not catch react-hooks lint errors, so the build failed after merge | added `gate.sh eslint-app`; run it before merging app changes
- 2026-11-29 | r4 reviews | clinical-checker has no Write tool, so it cannot save its review file; the main session saves the fix list from the report | docs/agents/README.md (clinical-checker brief: "return the fix list in the report")
- 2026-11-29 | r4 cases | Adding cases to a pool indexed by day (dailyIndex(day, count)) changes today's item for everyone on merge day; use a dated pool table | already fixed with DAILY_POOL; note in the games section of docs if repeated
- 2026-11-29 | r4 npm | `npm audit fix --omit=dev` prunes dev packages from node_modules and widens upgrades; upgrade the named package only | docs/agents/README.md
- 2026-12-15 | r15 admin worktree (seen in earlier rounds too; noted in the r15 brief) | `gate.sh tsc` runs out of memory at 3 GB in a fresh worktree (no tsbuildinfo yet: "Aborted", exit 134). Fix: run once `bash scripts/agents/gate.sh run env NODE_OPTIONS=--max-old-space-size=5120 npx tsc --noEmit -p .`, then the plain `gate.sh tsc` passes. Verified 15 Dec: first run aborted, primed run exit 0, plain gate then exit 0 | seen twice and verified, so ready to promote: scripts/agents/gate.sh (retry once with 5 GB when there is no tsbuildinfo) or the worktree-workflow skill's "make a worktree" step

## Promoted

- 2026-11-22 | heavy-check lock, SQL-to-pending, video rule, react-dom/server rule, owner text rules, design precedence | moved from the session scratchpad into CLAUDE.md, `.claude/rules/`, `scripts/agents/gate.sh`
