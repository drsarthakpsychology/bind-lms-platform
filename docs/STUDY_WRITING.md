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

## Student and clinician text

`:::student` and `:::clinician` show in one reading view only. A clinician
block joins the part before it, so nobody meets an empty page. First line the
point, then three to five bullets, one fact each. Do not write a part that
only has clinician text.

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
