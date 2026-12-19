# Link checking for task hand-ins

A lecture task can ask for a LinkedIn post link (`linkedin`), any public link
(`link`), or a custom mix. This page says how a pasted link is read, which
links are accepted, when the server goes to the network, and how to change
the rules.

## The goal

1. A student's valid LinkedIn post link is never refused because its address
   has a different shape.
2. A hand-in is never blocked because LinkedIn was slow or shut its door.
3. A link that is plainly not a post is refused at once, with a sentence that
   says what to paste instead.

A link that passes is "Sent", never "verified". A person opens it in review.

## The files

| File | What it does |
| --- | --- |
| `src/lib/course/post-link.ts` | The reader. Pure: no network, no database, no imports. Used by the server, the website form and the review screens. |
| `apps/mobile/src/lecture/post-link.ts` | The app's copy. Everything below the line `// ---- shared rules: keep identical in both copies ----` is the same text, word for word. |
| `src/lib/course/post-link.cases.ts` | The table of links both tests run (over 150 rows). |
| `src/lib/course/post-link-resolve.ts` | Server only. Follows a link the address alone could not settle. |
| `src/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions.ts` (`sendLink`) | Where a hand-in is checked, followed if needed, and saved. The app's `/assignments/:id/link` and `/text` routes call the same function. |
| `src/lib/admin/submissions-review.ts` (`linkOf`, `flagsFor`) | Reads the stored link again for review and adds the note "Link not checked". |

## Step 1: reading the link (no network)

`readPostLink(raw, kind)` returns a verdict:

| Verdict | Meaning | What happens |
| --- | --- | --- |
| `post` | The address is clearly one LinkedIn post or article. | Accepted. The network is not used. |
| `cannot_tell` | A short link, or a LinkedIn address the reader does not know. | Accepted by the form; the server follows it (step 2). |
| `not_post` | LinkedIn, but a profile, company page, job, the feed, a sign-in page and the like. | Refused with a sentence. |
| `not_linkedin` | Another site. | Refused with a sentence. |
| `invalid` | Empty, not a link, too long, or an address with a user name or a port. | Refused with a sentence. |

`checkPostLink` is the short form the forms use: `ok: true` for `post` and
`cannot_tell` (with `checked: false` for `cannot_tell`), else the sentence.

### Tidying what was pasted

Before anything is judged:

- spaces, line breaks and hidden characters around the link go;
- the link is pulled out of words, brackets, quotes and chat marks
  (`Check out this post on LinkedIn https://...`, `(link)`, `*link*`);
- when the text holds several links, the first one that is a post wins;
- `https://` is added to a LinkedIn address typed without it, also in the
  middle of a sentence; `https//`, `https:/` and a doubled `https://` are
  mended;
- a link broken over two lines is joined;
- `http` becomes `https`, the host becomes `www.linkedin.com`, and tracking
  (`utm_*`, `trk`, `rcm`, `lipi`, `midToken`, `trackingId` and the rest), the
  fragment and trailing slashes are dropped from the stored link;
- the link as pasted is kept in the result as `original` (it is not stored
  in the database today).

### Hosts

- Carry posts: `linkedin.com`, `www.`, `m.`, `mobile.`, `touch.www.`, and the
  two-letter country hosts (`in.`, `uk.`, ...). Upper case and a closing dot
  are fine.
- Short links: `lnkd.in`, `www.lnkd.in`.
- Other LinkedIn sites (`business.`, `learning.`, `news.`): never a post.
- Anything else is not LinkedIn, including look-alikes
  (`linkedin.com.example.co`, `linkedln.com`, `linkedin.co`,
  `linkedin.com@example.com`).

### Accepted as a post

| Shape | Example |
| --- | --- |
| Share link | `/posts/<name>_<words>-activity-<id>-<code>` |
| Share link, other kinds | `-ugcPost-<id>-`, `-share-<id>-` in the same place |
| Post with no words | `/posts/<name>_activity-<id>-<code>` |
| Post with no name part | `/posts/activity-<id>-<code>` |
| Company, video and document posts | the same `/posts/...` shape |
| Address bar link | `/feed/update/urn:li:activity:<id>` (also `share`, `ugcPost`; colons may be encoded, once or twice) |
| Old short form | `/feed/update/activity:<id>` |
| Comment or reply link | `/feed/update/urn:li:activity:<id>?commentUrn=...` (the post in the address is the one stored) |
| Email link | `/comm/feed/update/urn:li:activity:<id>?midToken=...` |
| Embed link | `/embed/feed/update/urn:li:share:<id>` |
| Notification link | `/feed/?highlightedUpdateUrns=urn:li:activity:<id>` |
| Live video | `/video/live/urn:li:ugcPost:<id>` |
| Group post | `/feed/update/urn:li:groupPost:<group>-<id>` |
| Article | `/pulse/<title>` and `/feed/update/urn:li:linkedInArticle:<id>` |
| A post carried inside another link | a LinkedIn sign-in page, a search engine or chat app redirect whose query holds one of the links above |

An id is 15 to 20 digits. The same post pasted in different ways gives the
same key (`li:<id>`), which is how review spots the same post sent twice.

### Not a post

Profiles (`/in/`), company and school pages, a company's list of posts, jobs,
Learning, messages, search, groups, events, newsletters, hashtag pages, the
feed, the home page, sign-in pages, the share window.

### Left for the server (`cannot_tell`)

- `lnkd.in/<code>` and `linkedin.com/slink?code=<code>`;
- `/posts/...` or `/feed/update/...` with no post id in it;
- any other LinkedIn address the reader does not know (a new format).

## Step 2: following a link on the server (off by default)

### The switch

The server visits LinkedIn only when the server setting
`LINKEDIN_FOLLOW_LINKS` is `true`. It is **off by default**, and it is off on
the live site until the owner turns it on.

While it is off, nothing is ever fetched. A short link or a LinkedIn address
the reader does not know is accepted as pasted, and the reviewer sees
"Link not checked. Open it to see the post." Clear post links and plain
refusals work the same either way.

To turn it on in Vercel:

1. Open vercel.com and sign in. Click the project of the live site.
2. Click **Settings** at the top, then **Environment Variables** on the left.
3. In the box named Key type `LINKEDIN_FOLLOW_LINKS`. In the box named Value
   type `true`.
4. Leave Production ticked. Click **Save**.
5. Click **Deployments** at the top. On the newest one click the three dots,
   then **Redeploy**, then **Redeploy** again. The switch is on when that
   finishes.

To turn it off again: delete that variable (or set it to `false`) and
redeploy the same way.

### What it does when on

Only for a `linkedin` task and only when step 1 said `cannot_tell`.
Before any lookup the server asks whether this student may still send to this
task, and each student gets at most 6 lookups a minute (website and app
together). Past that the link is kept as pasted, not refused.
`resolvePostLink(url)` then follows redirects by hand and reads each new
address with the step 1 reader.

Outcomes:

| Outcome | When | Result for the student |
| --- | --- | --- |
| `post` | A redirect leads to a post address, or the page states a post as its own address (canonical link, `og:url`). | Sent. The post's clean link is stored. |
| `refuse` | The link leads off LinkedIn. For a `lnkd.in` short link only: it leads to a profile, company page or another plain not-a-post page, or LinkedIn answers 404 or 410. | Refused with a sentence. Nothing is saved. |
| `undecided` | Anything else: the switch is off, timeout, network error, status 999, 403, 429, 5xx, a sign-in or join page, the feed, a page that names no post, too many hops. Also a `www.linkedin.com` address the reader did not know that answers 404 or redirects to a profile: it may still be a real post, so it is never refused for that. | Sent. The link is stored as pasted and the reviewer sees "Link not checked. Open it to see the post." |

LinkedIn often answers servers with a sign-in page or status 999. That is
always `undecided`, never a refusal.

### Safety policy (checked again at every hop)

- https only. An http redirect to an allowed host is read as https.
- Allowed hosts: `lnkd.in`, `linkedin.com` and its subdomains. No user name,
  no password, no port. A redirect to any other host is never fetched.
- The host's addresses are looked up before each fetch. If any of them is
  private, local or reserved (10.x, 127.x, 169.254.x, 192.168.x, ::1, fc00::/7
  and the rest), nothing is fetched.
- Redirects are followed by hand: at most 5 hops, and a loop stops at once.
- 2.5 seconds per hop, 5 seconds in all, name lookups included. One check
  can never take longer.
- No cookies are sent or kept. No referrer.
- At most 64 KB of a page is read.
- An address a page states for itself is only believed when it is itself a
  LinkedIn post address.
- It never throws.

The numbers live in `RESOLVE_POLICY` in `post-link-resolve.ts`.

## The reviewer's note

No new database column. A link that was followed to a post is stored as that
post's link. A link that could not be followed is stored as pasted, so
reading the stored link again tells the two apart: `linkOf` returns
`checked: false`, and `flagsFor` adds the flag `link_not_checked` with the
text "Link not checked. Open it to see the post." The website's review list
and CSV show it. The app shows it once its build knows the flag
(`apps/mobile/src/admin/safe.ts`); older builds leave it out and keep working.

## The sentences

All in `LINK_MESSAGES` in `post-link.ts`. Each one says what to paste or copy.
Student text rules apply (`.claude/rules/student-text.md`): plain words, no
dashes.

## How to add a format

1. Add a row to `src/lib/course/post-link.cases.ts` with the real link (swap
   the name and the id) and the verdict you expect. Run the test and see it
   fail.
2. Change `readLinkedIn` in `src/lib/course/post-link.ts`. Prefer a rule
   about what the address holds (a post id in a known place) over a rule
   about its exact spelling.
3. Copy everything below the "shared rules" line into
   `apps/mobile/src/lecture/post-link.ts`. The website's test fails until the
   two match.
4. Run the tests below.

A LinkedIn address nobody has listed is `cannot_tell`, not a refusal, so a
new format is accepted (as "not checked") even before anyone adds it.

## How to run the tests

From the repo root:

```
bash scripts/agents/gate.sh vitest src/lib/course/post-link.test.ts src/lib/course/post-link-resolve.test.ts src/lib/admin/submissions-review.test.ts "src/app/(dashboard)/courses/[courseId]/lessons/[lessonId]"
bash scripts/agents/gate.sh jest __tests__/r12-task-post-link.test.ts
```

What they cover:

- `post-link.test.ts`: the table (accept and refuse), pasted text, every
  valid link the old rule refused, one key per post, the hand-written address
  reader against the real `URL`, and that the app's copy is word for word.
- `post-link-resolve.test.ts`: redirects with a pretend network, including a
  redirect that leaves the allowed hosts, a redirect to an internal address,
  a host that points to an internal address, timeouts, status 999, loops and
  the 5 hop limit.
- `actions.test.ts`: the hand-in itself (clear post with no network, the
  switch off and on, short link followed, short link kept when LinkedIn is
  shut, short link refused, the per-student limit, no lookup for a student
  who may no longer send).
- `submissions-review.test.ts`: the reviewer's note.
- `r12-task-post-link.test.ts` (app): the same table on the app's copy.
