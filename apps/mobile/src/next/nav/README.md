# Going and Back

| Move | When | Behind it |
| --- | --- | --- |
| `open(href)` | a press opens something | the page of the press, at the same place |
| `goBack(home)` | the page is done, or the arrow | `home` only when nothing is behind (a link, a notice) |
| `leaveTo(href)` | the page is done and another one follows | that page when it is already behind, else it takes this place |
| `openTab(first page)` | "Back to Today", a press on the bar | nothing: all pages above the first five are put away |

- `leaveTo` a page about somebody else than the one behind (session B from session A): A stays, B takes the place in front.
- "The next one" inside a page: `router.setParams({ id })`, so Back still leads to the list.
- A first page opened from a page above it (the students of a batch) lies on top, so Back returns to the batch. A press on the bar clears it.
- `open` never stacks the same address twice: the first one comes to the front.
- `AskLeave` for words that would be lost. A page that keeps its words does not need it.
- `useBack(on, close)` for a panel or a step inside a page; it is quiet while another page is in front.
- Never `router.push`, `router.replace` to a page that can be behind, or `router.dismissTo`: on a first page the last one does nothing.
- Every page needs a line in `routes.ts` with the page it belongs to (`back`). Old addresses: `links.ts`.

Tests: `__tests__/next-nav-chains.test.tsx` (the real router), `scripts/nav-walk.py` (presses the real pages in the preview).
