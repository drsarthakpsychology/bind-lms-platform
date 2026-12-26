# The agents, and how work is split

For Kavya and for every AI model that opens this project. Rewritten on 26 December
2026 for the redesign. The older version is in git history.

## The shape

One main session plans and decides. It gives self-contained pieces to helpers. Each
helper has one job and ends with the same short report (in `CLAUDE.md`). Builders work
in their own worktree and branch. The person who made something never approves it.

## Where each thing lives

| What | Where | Read when |
|---|---|---|
| Hard rules, report shape | `CLAUDE.md` (brings in `AGENTS.md`) | always |
| The design | `docs/VIBHA_BRIEF.md` | before any screen work |
| Facts, traps, earlier failures | `docs/FACTS.md` | before touching that area |
| Every feature and its new home | `docs/FEATURE_MAP.md` | before designing a tab |
| Rules by area | `.claude/rules/*.md` (design, student-text, clinical, clinic, security, database, video) | by itself, when matching files are read |
| Helper roles | `.claude/agents/*.md` | when used |
| How to split work | `.claude/skills/worktree-workflow` | when invoked |
| Review after a round | `.claude/skills/learnings-review` | when invoked |
| Heavy checks, one at a time | `scripts/agents/gate.sh` | run by hand |
| Old styles stay away | `scripts/check-old-styles.mjs` | run by hand and on every pull request |

## The twenty helpers

| Helper | Speaks for | Can edit |
|---|---|---|
| lead | the plan, the debate, the questions to Kavya | no |
| new-student, night-student, admin-voice, outsider | the people who use it | no |
| attention, teacher | how people notice, remember and learn | no |
| colour-type, movement, words, brand | how it looks, moves and speaks | no |
| access, speed, patient-safety | nobody left out, cheap phones, nobody hurt | no |
| critic, historian, neighbour | why it should not exist, what failed before, what breaks next door | no |
| builder | one change in its own worktree | yes |
| tester | an independent PASS or BLOCK | no |
| photographer | pictures of every state | pictures only |

## How a debate runs

1. `lead` picks the helpers that fit the question, never all of them by habit.
2. Three helpers answer the same question alone.
3. Two rounds of attack, each point with a reason.
4. Each scores only finished options, 1 to 10, one sentence each.
5. `critic`, `patient-safety` and `access` may block once, with proof.
6. A close vote goes to Kavya with pictures and a suggestion.
7. The date, the choice, what lost and why go in the brief.

## Models

The model passed on the call wins, then the one in the helper's file. Use `opus` for
judgement, clinical safety and anything that crosses many files, `sonnet` for routine
work, `haiku` for listing and counting.

## Safety settings

`.claude/settings.json` asks a person before `git push`, `vercel`, `supabase db push`,
`psql` and `eas build`. It refuses `.env` files, key files, the student list and a full
build. No hooks are set, on purpose: an earlier "never stop" hook hijacked helpers.
`bootstrap-neverstop.sh`, `run-all-night.sh`, `setup-once.sh` and
`upgrade-nightwork.sh` still contain it. Do not run them.
