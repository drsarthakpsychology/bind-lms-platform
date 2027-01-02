# The public website

Plain HTML from the server (`src/lib/front/html.ts`), one style set, one small script. Hidden until `FRONT_LIVE` in `src/lib/front/live.ts` is true.

| File | What it is |
|---|---|
| `menu.ts` | The one list of pages: name, question, line, next page, own WhatsApp message |
| `frame.tsx` | Top, laptop menu, phone bar, next, bottom, menu with search |
| `parts.tsx` | Parts of a topic page |
| `photos.ts`, `photo.tsx` | All pictures with their switch; `<Photo>` draws one or nothing |
| `words.ts`, `questions.ts` | Fixed words; every question once |
| `home.tsx`, `home-words.ts` | The homepage, in the order people know: picture with four places to go, short answers, you with a patient, class and faces, two ways, what you learn, app, Kavya, address. At most seven phone screens. Its words are short on purpose; pictures stand in even grids |
| `styles/home.ts`, `public/front/home.js` | Its look. Pictures settle by a few percent (`MOVES`), by the browser alone; the script only gives the top its white ground on a laptop |
| `groups.ts` | What one learns, in groups: the homepage and `/syllabus`. Disorders stand only inside a group |
| `call-form.tsx` | "Ask for a call": name, phone, how. On the homepage and on `/waitlist` |
| `styles/site.ts` | Colours, type, frame, parts. `home`, `fee`, `patients`, `free`, `call` only where they are used |
| `case-paper.tsx` | The red pen. Waits for the doctor's yes (`CASE_PAPER_AGREED`) |

## How a topic page is made
1. Its line stands in `menu.ts`. Its title for search engines in `src/lib/front/pages.ts`, its address in `src/app/<name>/route.ts` and `new-paths.ts`.
2. `<Frame v={v} path="/name">` around everything. It chooses the message of the WhatsApp buttons and the next page.
3. `<Head path photo caption answer lead />`: the picture with the blue sign. Without `title` the sign asks the question of `menu.ts`. `answer` takes two lines on a phone; do not say it again below.
4. `<Part title note>` for each section: `Facts`, `Steps` (only a real order), `Ticks`, `Fold`, a `p-table`. One `note` (margin box) on a page, for limits.
5. `<More ids={[...]} />` for folded questions, only where people ask more.
6. One wide picture between two parts: `<Photo id className="p-wide" sizes="100vw" caption />`, a landscape one.

## Rules
- On the homepage lime is the one lit thing of a screen, and blue one full moment (the bar of four places). The space between two parts is twice `--gap`. Nothing may start invisible or need the script to be read: look at it with less movement, without a script and with letters twice as large.
- Lime once on a screen: the frame has it. Further WhatsApp links are `btn-line` or words.
- Red and anything crossed out: only `case-paper.tsx`. Pale blue: only things to choose.
- "In person" beside every sentence on patients and corrections. No price, no college name.
- What the training is not (`NOT_RCI`) stands only in the answer on RCI and in the policies (Kavya, 28 December 2026). So nothing else may hint at a recognition, a licence or patients online.
- No counts of content ("18 modules"): hours, age and group size are the only numbers about the course. A group in `groups.ts` carries the real name of its field.
- Captions say what happens, never who.
- Everything must read well without a picture and without a script.

- Letters may be twice as large (a setting of the visitor): sizes and widths are written in px and sent as rem and em (`grows` in `styles/site.ts`). So no fixed height around words, and rows may wrap.

## To look at it
`FRONT_CASE=show npx next dev --webpack`, then `/new-home`, `/site/psychology-internship`, `/site/free`, `/site/waitlist`, `/fees` and the others. `FRONT_PHOTOS=none` shows the pages without pictures.
The picture files are never in git (public repository: a face would stay in its history). On the real website they come from the storage: Kavya sends one zip on the dashboard under "Your website", "Photos", and hides a picture or a person there (`src/lib/site-photos`). The same page says which pictures are still missing; the build does not stop for them. On your computer put the files into `public/front/photos`; with `next dev` they are shown, a number without both files is left out.
**The zip**: files directly in it, no folder. `<number>-s.webp` and `<number>-l.webp`, `<number>-m.webp` when there is a middle size (a page names it only when it was sent), `share-home.jpg`, and `people.json` with codes, never names: an example is `docs/website-people.example.json`. A number that is left out keeps the people it had. `share-home` is made of 350: give both the same codes; they are hidden and shown together. Notes of the camera (place, time, phone) are taken out of every file on the way in.
**When something is hidden** no page keeps a hole: `closeUp` (rows of /class), `columns` (wall), `.h-four` (homepage), the list of names on Teachers. A new row of pictures needs the same care. New kinds of names: `idOfFile` in `src/lib/site-photos/rules.ts`.

## Pages that take the place of older ones
`/psychology-internship`, `/free` and `/waitlist` exist already. Their new versions wait at `/site/<name>` and take the old address with `FRONT_LIVE` (`src/lib/front/live.ts`). Parts of the old homepage such as `/#curriculum` lead to their new page (`public/front/site.js`). Requests from `/waitlist` reach the admin's enquiries like those of the homepage; the app keeps its own way (`request-invitation`).

The pages behind `/free` (self-checks, calm exercises, who to see) need React in the browser: `pages/free-tools.tsx` puts the same frame, parts and styles around the tools of `src/components/free`, which wear `site.module.css` here and `free.module.css` in today's look and in the app's Me. Trial: `/site/free/tests/phq-9`, `/site/free/calm/breathing`, `/site/free/help`.

## The search
`public/front/find.js`: all words together first, then each word they missed. Add other words to `say` of a question, never a second question. How people really type stands in `find.test.ts`.
