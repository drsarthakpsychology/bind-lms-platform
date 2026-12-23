# Writing study notes

For anyone writing or rebuilding a topic in `src/content/study/`. The text is a
small Markdown dialect read by `src/lib/study/parse.ts`. `src/lib/study/study.test.ts`
and `chunk.test.ts` check every topic.

Order of a topic: fundamentals, then intermediate, advanced and specialised.
Order of a section: the point in one plain sentence, an everyday or clinic
example, the idea in full, then the exam wording.

## Sections and parts

```
# Part II · The mental state examination
## 2.3 Mood and affect [core][beginner]
### How to ask about mood
```

- `##` is a section (one page). Tags: `[core]`, `[extra]`, `[starting]`, `[beginner]`, `[advanced]`.
- `###` is a sub-heading. It starts a new part (one phone screen) once the text
  above it is 60 words or more. Give it a name that says what the part teaches:
  it is the part's one heading, and the name on the Continue button.
- Aim for 80 to 180 words a part. Past about 200 words the page cuts itself at
  the next paragraph or box. A part that carries on is named after its first
  box or activity, so give those titles too.
- A line that ends in ":" stays with the list or table after it.
- One activity a part: a second activity starts a new part. Put each right after
  the idea it practises.

## Key words

Mark a new term where it is first used in a section. It is drawn bold with a
dotted line; a tap or hover shows the meaning, on the web and in the app.

| You write | The student sees | The meaning comes from |
|---|---|---|
| `[[anhedonia]]` | anhedonia | a `:::define Anhedonia` box in the same topic (its first sentence), else the glossary |
| `[[SSRI = a medicine that keeps more serotonin in the gap between nerve cells]]` | SSRI | your words, after space, equals, space |
| `[[could not enjoy food = @anhedonia]]` | could not enjoy food | the glossary entry after the `@` |

- Keep a meaning to one plain sentence, 20 words or fewer, with no marks inside it.
- Plurals are found (`[[delusions]]` finds "Delusion").
- Works in paragraphs, lists, table cells (not the header row) and inside boxes,
  also inside **bold**. In headings, questions, answers and activities a mark
  becomes the plain word, so it never gives an answer away.
- A mark with no meaning anywhere fails `study.test.ts`, which lists it. Add your
  own meaning, or an entry in `src/lib/study/glossary.ts`.
- Mark 3 to 6 words a part. Keep plain **bold** for the few words to remember.
- Never put a mark in a level-check, case or module-test question.

## Boxes

`:::define` `:::word` `:::trap` `:::mnemonic` `:::example` `:::sounds`
`:::analogy` `:::note` `:::safety`, each with a title on the same line, closed
by `:::`. `define` is the definition (its title is also a key word), `word` is
how to write it in a case sheet, `sounds` is how a patient says it.

Criteria: start each on its own line as `A. ...`, `B. ...`, `C. ...`. They are
laid out one below the other, with the letter in bold.

## One text for everyone, and "Go deeper"

There is one text. No Student view, no Clinician view, no "Read as". It starts
plain and grows to specialist depth, so everyone can read all of it in order.

A closed line can hold a side road, under the idea it belongs to:

```
:::deeper How sure are we about serotonin?
Trials, debate, receptor detail.
:::
```

The student sees **Go deeper: How sure are we about serotonin?** and one tap
opens it in place. The title is required and says what is inside, in 8 words
or fewer. One fold a part at most. A part always has its own main text: a fold
is never a part by itself.

Sort every old `:::clinician` and `:::student` block by this table, top row first:

| The block says | It goes to |
|---|---|
| Danger, risk, warning signs, when to refer, law, consent, keeping records, what to ask or do in clinic, screening scores | The main text, in plain words, early in the section |
| Criteria, names, and anything a question in the topic asks | The main text |
| Doses, blood checks, brands | The medicine page. Leave one line naming the medicine, and keep only what is different for this illness |
| Trial numbers, meta-analyses, the history of an argument, receptor detail, rare types | `:::deeper`, or open main text when the section is `[advanced]` |
| The same thing the main text already says | Delete it |

- Not sure between the main text and a fold: main text.
- Nothing dangerous, legal or needed in OPD may sit in a fold.
- No question may ask something that is only in a fold.
- In an `[advanced]` section the deep text is the main text, not a fold.
- A dangerous fact that you change, not only move, goes on the doctor's list.
- A plain word and its case-sheet word belong together in one sentence: "She
  says food has no taste. In a case sheet: anhedonia."

A rebuilt topic holds no `:::clinician` and no `:::student`. Until a topic is
rebuilt, its old clinician blocks show as Go deeper lines and its old student
blocks as ordinary text. The checks in `chunk.test.ts` hold a topic to these
rules from its first `:::deeper`.

## Tables

Put one sentence before a table saying what to look for. On a phone nothing
scrolls sideways; the shape is chosen from the table, or by you with one line
directly above it:

- `{compare}`: columns side by side. Chosen for 2 columns with cells up to 12
  words, and for 3 or 4 columns of short cells whose first header is empty or
  "Feature", "Question", "Clue" and the like.
- `{lists}`: two separate lists that share a table (Serious and Common, For and
  Against, Do and Don't). Each list is drawn on its own. Leave a cell empty when
  one list is shorter.
- `{rows}`: one block a row, the first cell as its heading. Used for the rest.

Keep a table to 7 rows or fewer; split a longer one under sub-headings.

## Questions

`:::recall` (`1. Question || answer`), `:::viva` (`Question :: Answer`),
`:::mcq` (`Q:`, `- option`, `- *right option`, `> why`). They are taken out of
the reading. Write each why so it says what is wrong with each option by name:
the page shows a student the sentence that names the option they picked.

## What must not change

- **Section numbers** (`2.3`): progress, bookmarks and notes are saved under
  them. Never renumber or reuse one. A new section takes the next free number.
- **The words of a question that stays**: a student's answers are saved under
  them. Rewording it makes it a new question.
- Parts may move freely. The place a student stopped at is saved with the
  part's name, and opens on the part with that name (else the nearest number).
