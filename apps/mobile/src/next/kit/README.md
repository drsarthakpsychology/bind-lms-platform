# The kit of the new app

Everything a screen is made of. Import from one place: `import { Screen, Row, Button } from "@/next/kit"`.
See every part in every state: open the address `/kit` (in the preview too).

**The rule for the eye.** Blue is what is next. White waits. Lime is the one thing to press.
**The rule for taps.** Every tap changes the shared data, and every screen is drawn from it (`src/next/connections.ts`).

Five things never to do in a screen
1. Never write a colour, a font, a size or a shadow. Take them from a part or from `useLook()`.
2. Never put two things side by side with your own row. Use `Beside`. It goes one below another when words are large.
3. Never use React Native's `Text`, `Pressable`, `Modal`, `Alert`, `Switch`, or a date box of the phone. Use the parts.
4. Never cut text off (`numberOfLines`) and never set a fixed height on something with words.
5. Missing a part? Ask the kit's builder. Do not copy one into a screen.

A whole screen

```tsx
export default function Sessions() {
  const q = useSessions();
  return (
    <Screen title="4 sessions this week" back dock={<Button icon="plus" onPress={add}>Add a session</Button>} onRefresh={q.refetch}>
      <Load q={q} skeleton="rows" what="the sessions">
        {(list) => list.map((s) => <Row key={s.id} icon="people" title={s.topic} sub={s.when} onPress={() => open(`/admin/session/${s.id}`)} />)}
      </Load>
    </Screen>
  );
}
```

---

## 1. Look, words and large text

### `useLook()`
What a part needs to know. A screen seldom needs it.

| Field | What |
| --- | --- |
| `c` | colours of day or night: `page ink soft card rest blue deep word tint lime onLime hi leaf leafbg amber amberbg brick brickword brickbg line` |
| `dark` | night |
| `scale` | the phone's text size, 1 is 100 percent, never more than 2 |
| `rem` | 16 times `scale`. Words use it, so they grow fully |
| `grow(px, rem)` | a size that grows a little: `grow(12, 1.1)` is 12 plus 1.1 rem. For titles, icons, buttons |
| `fit` | `"wide"`, `"snug"` (words too large for three in a row), `"tight"` (nothing side by side any more) |
| `width`, `height` | the room of the app, not of the phone |
| `tablet` | two panes fit |
| `calm` | less movement is switched on: only fades |
| `weak` | a weak phone: big effects are off |

`useRoom()` gives the width in points that the place you are in really has. Cards and columns tell it to what is inside them.

### `T` words
`<T v="body" tone="soft">Room 2</T>`

| `v` | For | | `v` | For |
| --- | --- | --- | --- | --- |
| `h1` | title of a screen (`Screen` does it) | | `body` | normal words (the default) |
| `h2` | title of a part or a card | | `bold` | a name in a row |
| `h3` | small title | | `small` | the second line, grey |
| `display` | one huge word: a medicine, a clue | | `lead` | the line above a huge number |
| `read` | long reading, Literata | | `label` | small grey title over a group |
| `readBold`, `readItalic` | inside `read` | | `num` | a time or number in a row |

`tone`: `ink soft word good careful problem white`. On a blue card words are white by themselves.
`center`, `flex`, and all normal text props. Words inside a `T` can hold another `T`.

### `Huge` the one huge thing
`<Huge>11:00</Huge>` `<Huge>Free</Huge>` It takes the size that fits. One on a screen.

### `Mark` highlighter
`<T v="bold">Reflection <Mark>due tonight</Mark></T>` Only for a deadline, a found word, a saved line. `name` makes it draw once and then stay still.

### `Icon` and `Soch`
`<Icon name="bell" label="Notices" />` Names: `IconName`, all on the kit page. An icon always stands beside a word; alone it needs `label`. `size`: `small`, normal, `large`.
`<Soch pose="rest" width={130} />` poses `hello think win rest`. Only empty screens, wins, first day.

### `Beside` two or three things side by side
`<Beside min={8}><Quiet>Send back</Quiet><Quiet>Later</Quiet></Beside>`
`min` is the smallest width of one thing, in rem. When they do not all fit they go one below another. `grow={[2, 3]}` for unequal widths, `gap`, `tight` to keep them side by side always (only for things without words).

### `Stack` things below each other
`<Stack gap={12}>`. Normal gap 12, between groups 24. `Gap size={24}` for one gap.

---

## 2. The page

### `Screen`
| Prop | What |
| --- | --- |
| `title` | says what matters: "OPD tomorrow at 11". Double tap goes to Today |
| `over`, `onOver` | a small line above the title, for example the batch. With `onOver` it can be tapped |
| `under` | a line below the title |
| `back` | shows the arrow. `back="/admin/opd"` is the place when nothing is behind |
| `side` | up to two `Round` buttons on the right. On the five first pages search, the bell and (admin) his photo come by themselves: do not add them, and put your own actions into the page |
| `dock` | the fixed main button at the bottom. Task screens only |
| `strip` | a thin thing directly above the bar, for example `4 left` |
| `onRefresh` | pull down |
| `aside` | on a tablet this stands in a second pane, on a phone below |
| `list` | see `Rows`: the page scrolls as a long list |
| `scroll={false}` | the page does not scroll (code, papers) |

The tab bar comes by itself on the five first screens.
`stripStore.set({ on: { text: "4 left", to: "/admin/queue" } })` puts one line above the bar on all five, until `{ on: null }`.

### `TitleBar`
The title row alone, for special pages. Same props as `Screen`.

### `Rows` a list that can hold 200
`<Screen title="…" list={<Rows data={students} keyOf={(s) => s.id} row={(s) => <Row … />} head={<Search … />} empty={<Empty … />} />} />`
For more than about 20 rows. Fewer: just map them. `group={(s) => "Today"}` puts a small title over each group. `letter={(s) => s.name}` adds a rail of letters from 40 rows on. `foot={…}` is a last thing below the list.

### `Round` a round 48 button with only an icon
`<Round icon="bell" label="Notices, 3 new" dot onPress={…} />`

### `Tabs` inside a page
`<Tabs items={[{ id: "waiting", title: "Waiting", count: 6 }, { id: "sent", title: "Sent" }]} on={tab} onChange={setTab} />` The page changes at once, the mark slides. Slides sideways when there are many.

### `Segmented` one of two or three ways to look
`<Segmented items={["Simple words", "Clinical words"]} on={0} onChange={…} label="Words" />` Tabs change what you see; Segmented changes how you see the same thing.

---

## 3. Cards and rows

### `BlueCard`
The one that is next or running. At most one on a screen.
```tsx
<BlueCard icon="clinic" kind="OPD" lead="Today until 1:00" big="11:00" facts={[{ icon: "door", text: "Room 4" }, { icon: "eye", text: "Kavya sees it", undo: takeBack }]} onPress={open}>
  <Button icon="pin" onPress={reached}>I have reached</Button>
</BlueCard>
```
All props are optional. `fill` makes it take the free height so its button always stands in the same place. `tone="off"` is the brick one for cancelled. `tone="wait"` is the white one with the same shape, for the cards beside it. `onPress` grows the card into the page.

### `Card`
White, floating. `<Card>…</Card>`, `pad={false}` when rows are inside, `onPress`, `tone="careful" | "problem" | "good"` tints it. `tone="serious"` is full brick with white words, for serious effects.

### `Row`
`<Row icon="paper" title="Isha Verma" sub="Case 3 papers, 6 pages" onPress={…} />`

| Prop | What |
| --- | --- |
| `icon` or `lead` | an icon, or a thing: `<Avatar …/>`, `<T v="num">11:00</T>`, `<Block …/>` |
| `title`, `sub` | words, or a `T` |
| `more` | a third line, only if true: `<Badge tone="careful">Not opened for 9 days</Badge>` |
| `end` | on the right: a `Quiet` button, a `Badge`, a `Toggle` |
| `flat` | without its own card, inside a `Card` |
| `picked`, `onHold` | hold a row to pick many |
| `grow={false}` | do not grow into the page |

### `Group`
`<Group title="Also today">…rows…</Group>` a small title and its things.

### `Under` what is rarely needed
- `<Under title="More" sub="Letters, Saved">…</Under>` one closed row; pressed, its children open below it. Important things stand above it. Nothing inside, no row.

### `Dots` the three dots of a page
- `side={<Dots items={[{ icon: "leave", title: "I can’t come", onPress }]} />}` everything rarer than the one main button. Nothing to offer, no dots.

### `Facts`
`<Facts items={[{ icon: "clock", text: "Leave by 10:15" }, { icon: "late", text: "Late by 10 minutes", undo: fn }]} />`

### `Lines`
A plain list of sentences: `<Lines items={["…"]} icon="check" />`

### `KeyValue`
`<KeyValue items={[["Phone", "98…"], ["Batch", "Cohort 2"]]} />` name and value, below each other when large.

### `Table` for letters
`<Table head={["Kind", "Hours"]} rows={[["OPD", "48"], ["Discussions", "20"]]} foot={["Total", "68"]} />` Two or three columns. Large words turn each row into a small block.

---

## 4. Blocks, steps, stamps

- `<Blocks of={8} done={3} now={4} />` cases, with numbers. `sent={4}` or `sent={[4, 5]}` waits for a yes. `onPress={(n) => …}`.
- `<Blocks kind="pages" of={6} done={2} />` pages of a paper. `<Blocks kind="points" of={11} done={9} />` thin, without numbers.
- `<Block tone="full">4</Block>` one block.
- `<PathSteps now={2} steps={[{ id, icon, title, sub, body }]} />` the way of a day. The step you are in is a blue card with `body`, done ones have a tick, later ones wait. `onOpen(id)`.
- `<StepLine of={3} on={1} words={["Ask", "Answers", "Check"]} />` where you are in a job of some steps.
- `<DoseSteps items={[{ label: "25 mg", part: 0.25 }]} on={1} onChange={…} />`
- `<Stamp>Accepted</Stamp>` lands once. Accepted, Sent, Done. Never more than one on a screen.
- `<Badge tone="good" icon="check">Accepted</Badge>` `tone`: `good careful problem word plain`. Always icon and word (the icon comes by itself).
- `<Avatar name="Riya Shah" photo={url} size={44} />` the photo, else a drawn face with letters. Always the same one for the same name.

---

## 5. Pressing

### `Button` the lime one. One on a screen
`<Button icon="send" onPress={send}>Send papers</Button>`
- Give `onPress` a promise and it fills while it works, shows a tick and `done="Sent"`, and a second tap does nothing.
- If it fails the button comes back and `onPress` should show why.
- `soft` for a white card beside the blue one. `off="Choose an answer"` greys it and says why. `needsNet` says "Needs internet" by itself.
- `hold` never: we do not hide actions behind a long press.

### `Quiet` every other button
`<Quiet icon="leave" onPress={…}>I can’t come</Quiet>` Inside a blue card it turns dark blue by itself. `tall` puts the icon above, for three in a row. `tone="problem"` for deleting. `on` shows it pressed in (highlighter on, a vote given).

### `Link`
`<Link onPress={…}>5 papers</Link>` a word that can be tapped.

### `Undo` words: see part 8.

---

## 6. Asking and choosing

| Part | When | Example |
| --- | --- | --- |
| `Field` | typing | `<Field label="Your own words" value onChange lines={4} error="Write something first" />` keeps what was typed with `keep="reply:12"` |
| `Search` | find in this list | `<Search value onChange hint="Name or number" side={<FilterButton …/>} />` |
| `FilterButton` | many lists | `<FilterButton on={2} onPress={open} />` and under the search `<Showing onClear={…}>Showing Cohort 2, evening</Showing>` |
| `Picker` | one of many, in a panel | `<Picker label="Batch" value options={[{ id, title, sub }]} onChange />` long lists get a search by themselves |
| `Choices` | answers A B C | `<Choices items={["…"]} on={1} onChange right={2} />` `right` shows the result. Several right answers: give lists, `on={[0, 2]}` |
| `Ticks` | pick many | `<Ticks items={[{ id, title, sub }]} on={ids} onChange />` `all="Pick all"` |
| `Chips` | names already picked | `<Chips items={[{ id, title }]} onRemove onAdd />` |
| `Toggle` | on or off, at once | `<Row title="Psychology Lab" end={<Toggle on={x} onChange label="Psychology Lab" />} />` |
| `Counter` | a small number | `<Counter label="Seats" value={4} min={1} max={12} onChange />` |
| `Slider` | a value by feel, never a dose | `<Slider label="Mood" value min={0} max={10} words={(n) => …} ends={["Low", "High"]} onChange />` |
| `Calendar` | a day, or many | `<Calendar value="2026-12-29" onChange possible={(d) => true} marks={{ "2026-12-29": { word: "OPD", full: true } }} many />` |
| `Week` | six days in a row | `<Week value onChange marks />` pulls open to the month |
| `DateField`, `TimeField` | a date or time in a form | `<DateField label="First day" value onChange />` `<TimeField label="Starts at" value="17:00" onChange />` |
| `PhotoPicker` | a photo or picture | `<PhotoPicker label="Signature" value onPick why="…" />` shows our own page before the phone’s box. `page` for a sheet of paper (never cut), `wide` for a signature |

A mark can carry `small: "2"` (free places on the day itself). `onFaded={(d) => "Full"}` says why a faded day cannot be chosen.

Days are written `YYYY-MM-DD` and times `HH:MM`, in India time. Never pass a `Date`.

---

## 7. Moving things

### `SwipeRow` admin only
`<SwipeRow yes={{ word: "Approve", icon: "check", run }} more={{ run: openPanel }}><Row … /></SwipeRow>`
Right says yes, left opens more. A round button with three dots stands on the row for people who do not swipe, and the screen reader has both actions. Never for papers, letters or deleting.

iPhone: on a page with a `SwipeRow` or `Slider` the swipe back starts only at the left edge. They arrange it themselves; your own sideways gesture calls `useEdgeBack()`.

### `SwipeDeck` cards side by side
`<SwipeDeck items={cards} keyOf={(c) => c.id} row={(c, front) => <BlueCard fill … />} say={(i) => "1 of 2 today"} start={0} />` `edge={(c) => "Session tomorrow"}` shows a plain edge with that name instead of half of the next card.
Only where missing a card does no harm. The edge of the next card is seen, small blocks can be tapped, arrow keys work. `onAt(i)`.

### `Panel` slides up from below
`<Panel open={open} onClose={close} title="What should be fixed?" foot={<Button …/>}>…</Panel>` Quick choices, filters, confirming. Bigger work gets a page. Closes by pulling down, by the cross, by Back.
`<Options items={[{ icon, title, sub, onPress }]} />` the rows inside.

### `Confirm`
`<Confirm open={open} onClose={close} title="Delete this lecture?" yes="Delete it" tone="problem" onYes={…}>4 students are watching it.</Confirm>` Only before deleting and before writing to many. For everything else: do it and offer Undo.

### Opening a page
`open("/admin/paper/12")`. A double tap opens it once. When a card or row is pressed it grows into the page by itself (`Row`, `Card`, `BlueCard` do this). `openTab("/admin/students")` changes the tab. `goBack("/admin/opd")`.

### Arriving
`<Arrive i={2}>…</Arrive>` parts come one after another with a small bounce. `Screen` does it for its first children. Not on list rows.
`<Burst fire={n} />` pieces fly, for a win.

---

## 8. Telling

| Part | When |
| --- | --- |
| `say("Saved")` | one short line that goes away by itself. Not for something that can be undone |
| `later({ … })` from `src/next/undo.ts` | does it and changes the screen at once. `policy` names its line in `src/next/action-policy.ts`: sent at once, or 10 seconds of Undo. The bar shows by itself above the bar or the main button and covers neither |
| `confirmed({ … })` from `src/next/undo.ts` | asks one question when the policy says so, waits for the server, then says what happened. True when it worked |
| `<Notice tone="careful" onPress={…}>1 message did not arrive</Notice>` | a line that stays, in the page |
| `<Waiting />` | on a thing that is not sent yet: "Not sent yet" |
| `<Updated at={ms} />` | "Updated 11:40", and "No internet. You see 11:40." The frame shows the offline line by itself |
| `<Empty title="Nobody waits" button="Write" onPress={…}>New doubts come here.</Empty>` | says what will come, and one step |
| `<ErrorBox what="the students" onRetry={…} />` | "Could not load the students. Nothing is lost." |
| `<Skeleton kind="rows" n={5} />` | kinds `rows card blue text grid`. Same size as the real thing |
| `<Load q={query} skeleton="rows" what="the students" empty={…}>{(data) => …}</Load>` | all of these in the right order: saved first, shapes, "Still loading." after 3 seconds, "Try again" after 10, error, no internet |
| `<Won title="Sent, waiting for Kavya" facts={…} button="Done" onClose={…} />` | full screen after a big step |

---

## 9. For tests and pictures

Every part takes `testID`. `lookStore.set({ scale: 1.6, theme: "dark" })` changes the text size and the theme (the preview's bar and the kit page use it). `lookStore.set({ calm: true })` switches movement off.
`addMoment("OPD cancelled", () => …)` from `@/next/preview-moments`, called in a mock file, puts a moment into the preview’s menu, so Kavya can see every state.

## What the kit does by itself

- `Row`s that follow each other stand 8 apart, also straight in a `Screen` or in a `Load`; larger parts stand 12 apart.
- A `Badge` at the right of a `Row` goes below the words when it would press them into three lines.
- A number stays with its word ("5 to 6 pm", "Room 2", "Sat 26 Dec"). Write a normal space.
- `BlueCard`: with a `title` the `kind` is small. Say what it is once, not in the page title, the kind and the title.
- One short line in a `Row` shows no full stop.
