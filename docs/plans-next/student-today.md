# Student: Today, the OPD day and sessions

Code: `apps/mobile/src/next/day`. Student reads and shapes: `src/next/api/day.ts`. Invented days: `src/next/mock/day.ts`
(`?scene=opd` in the web preview, or More in Kavya's preview bar).

| Address | Page | Its one job |
| --- | --- | --- |
| `/home` | Today | The next three things, one button each. Below: cases, what is due, one line of the board |
| `/clinic/opd?day=` | OPD day | The way of the day: pack, on the way, at the OPD, papers, reflection |
| `/clinic/opd?first=1` | First OPD | Shown once before the first OPD, later found by search |
| `/clinic/papers?day=` | Send papers | One PDF for each case, change it until accepted, send again when it came back |
| `/clinic/reflection/<case>` | Reflection | Three short answers, due, late, change until due |
| `/clinic/steps` | Steps to the room | Photos from the gate to the room |
| `/clinic/session/<id>` | Session | What and where, come in, leave with a reason, one question after it |
| `/clinic/scan` (`?typed=1`) | Scan code | Camera or six letters |
| `/notifications`, `/notification/<id>` | Notices | What happened, and the one thing to do |

## Rules in the code
- `logic.ts` decides where a day stands. Today, the OPD day and a session draw from it, so they never disagree.
- Reached and left wait for internet. Late, codes and Join never do.
- Papers: `send.ts` keeps a copy of the PDF on the phone and calls today's `sendVisit`. The copy goes only after the
  server's yes, when the student takes it out, or at sign out.
- Pressing Send, below "Hide the patient's name, phone and address", is what tells the server `detailsRemoved`.
- "Leave by" uses the minutes the student chose once on this phone (45 to begin with).
