# Student: Clinic

The question of this tab: how far am I, and what is on which day? Today answers what is next; Clinic answers everything else. 26 December 2026.

| Address | One job | Main step |
| --- | --- | --- |
| `/clinic` | Cases, my week, how many sessions I can miss, the doors | what is due: send papers, write a reflection, choose my days |
| `/clinic/schedule` | The month with marks, the chosen day, what is still to come | open a day |
| `/clinic/day/[day]` | Everything on one day and what I can do about it | the way of today, papers, I can't come |
| `/clinic/cases` | Eight blocks and every case; what needs me stands first; extra OPD days | open a case |
| `/clinic/case/[n]` | The way of one case: OPD day, papers, read, reflection, complete | the step I am in |
| `/clinic/attendance` | Sessions in words, three levels; OPD beside it in cases | ask before I miss one |
| `/clinic/leave` | My requests and Kavya's answers | take one back |
| `/clinic/cant-come` | Which one, why, ask (OPD leave, leave, join online, leave early, several days) | ask |
| `/clinic/change` | Another day, morning or evening, the same weekday, something else | ask |
| `/clinic/choose` | My OPD days in steps: time, days off, good days, check | send to Kavya |
| `/clinic/team` | Messages of the lead with answers, people with call and WhatsApp, my number | answer |
| `/clinic/partner` | Who comes with me, days together; when they can't come: alone or move | I come alone |
| `/clinic/travel` | How I go back, for each OPD day | same as last time |

Built by student Today and only linked from here: `/clinic/opd`, `/clinic/papers`, `/clinic/scan`, `/clinic/session/[id]`, `/clinic/steps`, writing at `/clinic/reflection/[id]`.

## Rules

- **Sessions and OPD are never one number.** Sessions: `standingOf` in `src/next/clinic/logic.ts`. All required sessions of the course (over and to come, approved leave left out), times what the certificate allows to miss, minus what was missed. OPD: accepted cases.
- **Levels:** 2 or more left is calm, 1 is careful, 0 or less is serious. Serious moves to the top of the tab, says the cost and one step.
- **A case is complete** with accepted papers and a written reflection. The block fills with accepted papers, as the server counts today.
- **An ask is one form with one name**, so sending it again never asks twice. Without internet it waits on the phone and stands in My requests as Not sent yet.
- Taking back a request waits 10 seconds with Undo.

## Taps

| Job | Taps |
| --- | --- |
| I can't come, from the day | 3: I can't come, why, ask |
| I can't come, from the tab | 4: I can't come, which, why, ask |
| Call my partner | 3 from the tab, 2 from the day |
| Partner can't come: come alone | 2 from the tab |
| Choose OPD days, all days fine | 9: open, time, next, all days, next, two weekdays, next, send |
| How many can I still miss | 0 on the tab |
| Travel, same as last time | 2 |
