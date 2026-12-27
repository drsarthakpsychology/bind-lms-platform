# Student: Learn

Two separate places, Lectures and Subjects, then the doors to look up and to ask. Built in `apps/mobile/src/next/learn`, contract in `src/next/api/learn.ts`, samples (real course text, invented people) in `src/next/mock/learn.ts`.

| Page | Address | The one thing | States of its own |
| --- | --- | --- | --- |
| Learn | `/learn` | Carry on where I stopped | first lecture, no lecture, lectures only account |
| Lectures | `/lectures`, `/lo/lectures` | Carry on, then this week open | one course, several courses, week not open yet |
| Course | `/course/[id]` | Its weeks | empty course |
| Lecture | `/lecture/[id]` | Play. Then: I have watched it, Next lecture | full screen, still watching, missed, stopped, refused, recorded screen, no video, task first |
| File | `/material/[id]` | Read it | PDF, picture, sound, video, link, other |
| Tasks | `/assignments` | What is still to send (found by search) | none |
| Task | `/assignment/[lessonId]` | Send | words, link, file, photo, recording, questions; sent, again, accepted, not accepted, closed |
| Subjects | `/subjects`, `/study` | Go on reading, then ten families | find a subject |
| One subject | `/study/[id]` | One minute, then the next step | Start, Read, Notes and medicines, Practice, Doubts |
| Section | `/study/[id]/[section]` | Read down, I have read it at the end | highlighter, my note, meaning of a word |
| Quick check, test | `/study/[id]/checkpoint/[n]`, `/study/[id]/test` | One question at a time | carried on, result, all right |
| All notes | `/notes`, `/reference` | Find by name or by what stands inside | kind and topic filter |
| Note, word | `/notes/[id]`, `/reference/[slug]` | Read | simple and clinical words |
| Your map | `/map`, `/map/practice` | Start a mixed round | topic panel, round, result |
| Saved | `/saved` | By kind: lines, sections, my notes, questions and cases | each kind empty |
| Doubts | `/doubts`, `/lo/doubts`, `/doubts/ask`, `/doubt/[id]` | Ask | mine, answered, solved, report, patient detail found, rules |
| Search | `/search` | Everything for a student | recent, nothing found, offline |

**Asking from any page.** `AskHere` from `@/next/learn/ask-here` with a `DoubtPlace`, or open `/doubts/ask?place=<DoubtPlace as JSON>`.

**Player.** Stream, protection, watermark, quality: `src/lecture/stream.tsx`, moved word for word out of today's player, which now only holds its own look. The new look is `src/next/learn/player.tsx`.

**Still to redraw.** The moving drawings (synapse, brain, receptors, curves, about 25 kinds) are today's, through one door: `src/next/learn/drawn.tsx`.
