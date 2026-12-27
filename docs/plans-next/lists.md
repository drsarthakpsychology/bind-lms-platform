# Lists: where things came one at a time

Checked 27 December 2026 in the new app (`apps/mobile/src/next`). "Before" is what the owner met, "now" is what is built.
Rule: wherever more than one thing can wait, all of them stand below each other one tap away, each opens exactly itself, and after the answer the list is there again at the same place.

## The two lists

- **`/admin/waiting`** (`today/waiting.tsx`, `WaitList`): everything that waits on Today. Same page as `/admin/queue` (`today/queue.tsx`, `Queue`). On top: One by one, or List. The choice is kept on the phone (`today/view.tsx`).
- **Messages** (`messages/list.tsx`): doubts, private concerns, emails, team messages, calls, reports. The same switch, with the list as the first choice.

A line says: who (batch when more run), what kind, the first words, how long it waits, and a mark when it is urgent (`lineOf` in `today/words.ts`). The order is the server's (`src/lib/today/order.ts`), so both views agree. A private concern has no words, and on Today's list no name.

`one=1` in an address means "chosen from a list": after the answer the page goes back instead of on to the next.

## Kavya's side

| Place | Before | Now |
|---|---|---|
| Today, waiting card (`today/home.tsx`, `Waits`) | One card, "3 more after this one" led to the next one | "See all 5 as a list" below it. "Next" opens exactly that one |
| Today, doubts and emails | Not named on Today at all | A line with the number, to Messages |
| Queue (`today/queue.tsx`) | One by one only | Switch on top |
| All that waits (`today/waiting.tsx`) | Behind "2 more" or "done today". Grouped by kind, no words, no waiting time. A press began the one by one queue there | The list above. Filter by kind and batch, search from 7 on, swipe or dots for Later, missing parts are named |
| Messages (`messages/list.tsx`) | The first in a large blue card, the others under it. Questions that ask the same were one line, so the others could not be seen or answered alone | Every question its own line, "2 others asked the same" on it |
| One conversation (`messages/conversation.tsx`, `AlsoAsked`) | Only that question. The others of the same student were not shown | "Riya also asked", each New, Wrote again, Later or Answered, with "Answer this one" |
| All with one student (`WithStudent`) | Only what waits, answered questions were missing | Waiting, answered and sent, each its own line |
| Later in Messages (`messages/waits.ts`) | Not there | In the dots. A doubt, an email and a team message are put off on this phone. Concerns, calls and reports have Later on Today, and it counts here too |
| Papers (`opd/papers.tsx`, `today/paper.tsx`) | A list already. From Today's list the next paper came by itself | From the list it goes back to the list |
| A day with several cases (`today/paper.tsx`) | Buttons for case 1, 2, 3 | The same |
| Work to check (`teaching/work.tsx`, `teaching/piece.tsx`) | A list already, but a press on one began the row of all | A press answers that one and goes back. "Start checking" goes on as before. Several at once stays |
| OPD requests (`opd/requests.tsx`) | All below each other, the search stood under them | Search first |
| Leaves, calls, letters, deletion requests, reports | One by one in the queue | Lines in the list, filter by kind |
| A student's page, what they asked (`students/learning.tsx`) | A private concern showed its title, and every doubt said "Waits for an answer", also answered ones | "Private concern" only, the true state, what waits first, the answer leads back |
| Search (`today/find.tsx`) | Three things of a student that wait, the others were not named | "Show 2 more"; the answer leads back to the search |
| OPD requests, answered (`opd/requests.tsx`) | The newest 40, the others were not named. The title counted requests as students | "Show 12 more", and "3 wait for you" |
| Students in no team (`opd/teams.tsx`) | 30, the others were not named | "Show 12 more" |
| Enquiries, forms, failed emails (`students/enquiries.tsx`, `messages/form.tsx`, `messages/emails.tsx`) | Lists already | The same |

## The student's side

| Place | Before | Now |
|---|---|---|
| Today, travel partner (`day/today.tsx`) | Only the first question | Each question its own line, and it opens that one |
| Today, tasks | Two, the others were not named | "3 more tasks to send" |
| Today, reflections | Three and "2 more to write" | The same |
| Reflection, others to write (`day/reflection.tsx`) | Three, the others were not named | "2 more to write" |
| Help, what you wrote (`me/help.tsx`) | Three, the others were not named | "Show all 6" |
| Calls before (`me/calls.tsx`) | Five, the others were not named | "Show all 9" |
| Lectures only, Today (`me/lectures-only.tsx`) | One answered doubt | That one, and "See all 4" |
| My doubts, tasks, papers sent back, notices, requests | Lists already (`learn/doubts.tsx`, `learn/tasks.tsx`, `day/papers.tsx`, `today/notices.tsx`, `clinic/requests.tsx`) | The same |

## Numbers

- Today: the mark on the tab, the title and the list all read `counts.waiting` of `GET /admin/today`.
- Messages: the mark on the tab, the title and the Waiting tab all read `useTalks` (`messages/waits.ts`). It counts questions, not people.
- A concern, call or report answered in Messages leaves Today in the same moment, and comes back with Undo.

Server, repaired:
- `src/lib/doubts/data.ts`: only the newest 300 doubts were read, so the question that waited longest could fall off. Now every open one is read, and for a student every own one.
- `src/app/(dashboard)/admin/inbox/data.ts`: newest 400 open ones, and 1000 answers. Now all.
- `src/lib/today/load.ts`: papers done outside the OPD stopped at 200 for a batch. Now every page is read.
