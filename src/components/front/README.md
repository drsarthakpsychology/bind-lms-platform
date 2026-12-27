# The public website

Plain HTML from the server (`src/lib/front/html.ts`), one style set, one small script. Hidden until `FRONT_LIVE` in `src/lib/front/live.ts` is true.

| File | What it is |
|---|---|
| `menu.ts` | The one list of pages: name, question, line, next page, own WhatsApp message |
| `frame.tsx` | Top, laptop menu, phone bar, next, bottom, menu with search |
| `parts.tsx` | Parts of a topic page |
| `photos.ts`, `photo.tsx` | All pictures with their switch; `<Photo>` draws one or nothing |
| `words.ts`, `questions.ts` | Fixed words; every question once |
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
- Lime once on a screen: the frame has it. Further WhatsApp links are `btn-line` or words.
- Red and anything crossed out: only `case-paper.tsx`. Pale blue: only things to choose.
- "In person" beside every sentence on patients and corrections. No price, no college name.
- Captions say what happens, never who.
- Everything must read well without a picture and without a script.

- Letters may be twice as large (a setting of the visitor): sizes and widths are written in px and sent as rem and em (`grows` in `styles/site.ts`). So no fixed height around words, and rows may wrap.

## To look at it
`FRONT_CASE=show npx next dev --webpack`, then `/new-home`, `/site/psychology-internship`, `/site/free`, `/site/waitlist`, `/fees` and the others. `FRONT_PHOTOS=none` shows the pages without pictures.
The picture files are not in git (public repository). Put them into `public/front/photos` before the website is built and they are shown, nothing else to set; a number whose files are missing is left out. The folder stands in `.gitignore` until switch day. With `FRONT_LIVE` on, the build stops and names the missing pictures, unless `FRONT_PHOTOS` says otherwise. If they stand on another host, `FRONT_PHOTOS` is its address and the host must be in `img-src` in `next.config.ts`.

## Pages that take the place of older ones
`/psychology-internship`, `/free` and `/waitlist` exist already. Their new versions wait at `/site/<name>` and take the old address with `FRONT_LIVE` (`src/lib/front/live.ts`). Parts of the old homepage such as `/#curriculum` lead to their new page (`public/front/site.js`). Requests from `/waitlist` reach the admin's enquiries like those of the homepage; the app keeps its own way (`request-invitation`).

## The search
`public/front/find.js`: all words together first, then each word they missed. Add other words to `say` of a question, never a second question. How people really type stands in `find.test.ts`.
