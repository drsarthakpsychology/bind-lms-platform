# Writing study notes

The full guide for rebuilding a topic in `src/content/study/`. Read it once, top
to bottom, then keep the checklist at the end open.

The aim: one text that takes a student from knowing nothing to working alone.
Complete, correct, in order, and easy to read on a phone.

1. [The order of a topic](#1-the-order-of-a-topic)
2. [Sections and parts](#2-sections-and-parts)
3. [How to write a part](#3-how-to-write-a-part)
4. [Length](#4-length)
5. [Key words](#5-key-words)
6. [One text, and Go deeper](#6-one-text-and-go-deeper)
7. [Links to other topics](#7-links-to-other-topics)
8. [Pictures and activities](#8-pictures-and-activities)
9. [Boxes, criteria and tables](#9-boxes-criteria-and-tables)
10. [Questions](#10-questions)
11. [What must not change](#11-what-must-not-change)
12. [Words we do not use](#12-words-we-do-not-use)
13. [Before you commit](#13-before-you-commit)

## 1. The order of a topic

| Step | Section tag | The student can, at the end |
|---|---|---|
| Fundamentals | `[starting]` | say in plain words what it is, why it matters, and how it looks in a real person |
| Core | `[beginner]` | give the criteria, tell it apart from its neighbours, interview, check safety, plan care |
| Advanced | `[advanced]` | explain the mechanism, weigh the evidence, handle hard and mixed cases |
| Specialised | `[advanced]`, last sections before the exam zone | say what experts still argue about and what is new |

- Nothing is used before it is explained. If section 2.1 needs an idea from 3.2,
  explain it in one sentence at 2.1 and link forward.
- Each section opens by joining itself to what came before, in one sentence.
- Danger comes early: warning signs and what to do about them stand in the first
  section where a student could meet them, not at the end.
- Later sections build on earlier ones. They do not repeat them.

Order inside a section: the point in one plain sentence, a person or everyday
example, the idea in full, how it is used in OPD, then the exam wording.

## 2. Sections and parts

```
# Part II · The mental state examination
## 2.3 Mood and affect [core][beginner]
### How to ask about mood
```

- `#` names a group of sections.
- `##` is a section: one page, with a number that never changes (see 11). Tags:
  `[core]` or `[extra]`, then `[starting]`, `[beginner]` or `[advanced]`.
- `###` starts a new part: one screen on a phone, one idea. Its name is the part's
  heading and the words on the Continue button, so it says what the part teaches:
  "How to ask about mood", not "Overview" or "Introduction".

How the page cuts parts by itself:

- A `###` cuts once the text above it has 60 words or more. A shorter lead-in
  stays with the first `###`.
- Past about 200 words it cuts at the next paragraph or box, and the rest is
  headed "How to ask about mood, continued". Avoid this: add a `###` yourself.
- A second activity cuts too. One activity a part, right after its idea.
- A line ending in ":" stays with the list or table after it.

## 3. How to write a part

- **One idea a part.** If the heading needs "and", it is probably two parts.
- First sentence: the point. Then the explanation, then an example.
- Short sentences, everyday words, "you". Explain why, not only what: a reason is
  remembered, a list is not.
- Examples are Indian and concrete: a name, an age, a place, what the person said.
  Hindi or Hinglish words of a patient come with their meaning.
- Prose carries the explanation. Use a list for things that really are a list, and
  never two lists in a row without a sentence between them.
- A plain word and its case-sheet word belong together: "She says food has no
  taste. In a case sheet: anhedonia." The plain words come first, always.
- Say each thing once, in its best place. Elsewhere, link to it.

Weak: "Anhedonia is a core feature of MDD and must be assessed."
Better: "Ask what she used to enjoy, and whether she still does it. If the joy has
gone from nearly everything, that is [[anhedonia]], and it counts as much as low mood."

## 4. Length

| What | Aim | Limit |
|---|---|---|
| Sentence | 12 to 18 words | 28 |
| Paragraph | 2 to 4 sentences | 80 words |
| Part, without folds | 80 to 180 words | 200 |
| Parts in a section | 4 to 8 | 10 |
| Section, `[starting]` | 500 to 900 words | 1,300 |
| Section, `[beginner]` or `[advanced]` | 700 to 1,300 words | 1,800 |
| Part heading | 3 to 7 words | 9 |
| Key word meaning | one sentence | 20 words |
| Go deeper title | 3 to 7 words | 8 |
| Inside a fold | 60 to 150 words | 250 |
| Table | 3 to 6 rows, cells up to 12 words | 7 rows |
| List | 3 to 6 items | 8, then split it |

Depth comes from better explanation and more parts, never from longer parts. A
section over its limit: cut what repeats, then move a side road into a fold. If it
is still too long, see "a new section" in 11.

## 5. Key words

Mark a new term where it is first used in a section. It is drawn bold with a
dotted line; a tap or hover shows the meaning, on the web and in the app.

| You write | The student sees | The meaning comes from |
|---|---|---|
| `[[anhedonia]]` | anhedonia | a `:::define Anhedonia` box in the same topic (its first sentence), else the glossary |
| `[[SSRI = a medicine that keeps more serotonin in the gap between nerve cells]]` | SSRI | your words, after space, equals, space |
| `[[could not enjoy food = @anhedonia]]` | could not enjoy food | the glossary entry after the `@` |

- One plain sentence with no marks (`*`, `[`) inside it. It must make sense to
  someone who has not read the section.
- The main term of a section is explained in the text itself too. The tap is a
  reminder, not the only explanation.
- Mark 3 to 6 words a part, each once a section. Keep plain **bold** for the few
  words to remember.
- Plurals are found (`[[delusions]]` finds "Delusion").
- Works in paragraphs, lists, table cells (not the header row), boxes and folds,
  also inside **bold**. In headings, questions, answers and activities a mark
  becomes the plain word, so it never gives an answer away. Do not put one there.
- A mark with no meaning anywhere fails `study.test.ts`, which lists it. Write your
  own meaning. `src/lib/study/glossary.ts` is shared by all topics: add to it only
  if your brief says so.

## 6. One text, and Go deeper

There is one text. No Student view, no Clinician view, no "Read as". Everyone can
read all of it in order.

A closed line can hold a side road, under the idea it belongs to:

```
:::deeper How sure are we about serotonin?
Trials, debate, receptor detail.
:::
```

The student sees **Go deeper: How sure are we about serotonin?** and one tap opens
it in place.

- The title is required and says what is inside. Not "More detail".
- One fold a part at most. It comes last in the part.
- A part always has its own main text. A fold is never a part by itself.
- The main text makes sense to someone who never opens a fold.
- In an `[advanced]` section the deep text is the main text, not a fold.
- **Nothing dangerous, legal or needed in OPD may sit in a fold.**
- **No question may ask something that is only in a fold.**

Sort every old `:::clinician` and `:::student` block by this table, top row first:

| The block says | It goes to |
|---|---|
| Danger, risk, warning signs, when to refer, law, consent, keeping records, what to ask or do in clinic, screening scores | The main text, in plain words, early in the section |
| Criteria, names, and anything a question in the topic asks | The main text |
| Doses, blood checks, brands | The medicine page. Leave one line naming the medicine, and keep only what is different for this illness |
| Trial numbers, meta-analyses, the history of an argument, receptor detail, rare types | `:::deeper`, or open main text when the section is `[advanced]` |
| The same thing the main text already says | Delete it |

Not sure between the main text and a fold: main text. A dangerous fact that you
change, not only move, goes in your report for the doctor's list, with the old and
the new words.

A rebuilt topic holds no `:::clinician` and no `:::student`. Until then old
clinician blocks show as Go deeper lines and old student blocks as ordinary text.
The checks in `chunk.test.ts` hold a topic to these rules from its first `:::deeper`.

## 7. Links to other topics

```
This is the same loop as in [[how a fear is learned -> anxiety/1.2]].
```

The words before the arrow are the link. After it: topic id, slash, section number.
It opens that section; Back returns to the same part. An older app shows the words
in italics without the link.

- Link when an idea was explained elsewhere, or when the next step is elsewhere.
  One link a part, 2 to 5 a section.
- The sentence must still make sense without opening it. Say what the connection
  is: "the same loop as", "the opposite of", "you will need this for".
- The words name the idea. Never "click here", "see section 1.2" or a bare number.
- Works where key words work. A link that leads nowhere, or to its own page, fails
  `study.test.ts`.

Topic ids: `antidepressants`, `antipsychotics`, `anxiety`, `applied`, `assessment`,
`bipolar`, `brain`, `case-sheet`, `child`, `defences`, `depression`, `ethics-law`,
`exam-prep`, `foundations`, `frontiers`, `interview-mse`, `learning-memory`,
`lifespan`, `medicine-profiles`, `more-disorders`, `motivation-emotion`, `mse-deep`,
`neurocognitive`, `ocd`, `personality`, `personality-theories`, `pharmacokinetics`,
`psychodynamics`, `psychosis`, `research-methods`, `sensation-perception`, `social`,
`stabilisers`, `statistics`, `substance`, `suicide`, `therapies`,
`thinking-language`, `trauma`.

One idea has one home topic. The home explains it in full; the others give one or
two sentences and a link.

## 8. Pictures and activities

An activity is a `:::widget <kind>` block with one line of JSON in it. The kinds
and their fields: `src/lib/study/types.ts` (`WidgetKind` and below).

- Give each a `title` or `prompt` that says what it shows. One line of text before
  it says what to look for.
- Keep the working activities of a topic. Move each next to its idea.
- `guess`: `reveal` is the short plain answer. `clinician`, if used, is the fuller
  one. Both are shown, one after the other.

**A picture has one home.** Where another section needs the same picture, point to
the home copy. The student opens it in place:

```
:::widget link
{"figure":"d2-occupancy","title":"The D2 window","note":"Clozapine works *below* this window."}
:::

:::widget link
{"home":"pharmacokinetics/0.3","kind":"curve","note":"Paroxetine leaves faster, so the fall is steeper.","with":{"plan":"stop"}}
:::
```

- `figure` for a labelled figure (always with a `title`), or `home` and `kind` for
  any other picture. `note` says what is new here and is always visible.
- Never link to another `link`, or to a picture on the same page. With nothing new
  to say in `note`, write a sentence instead.
- All fields, the settings of each picture, and the list of pages that need one:
  `docs/STUDY_PICTURES.md`. It comes with the picture work (branch
  `agent/diagram-engine`). Until that is merged into your branch, `link` fails as an
  unknown widget: leave the copy where it is and list it in your report.

## 9. Boxes, criteria and tables

`:::define` `:::word` `:::trap` `:::mnemonic` `:::example` `:::sounds`
`:::analogy` `:::note` `:::safety`, each with a title on the same line, closed
by `:::` on its own line.

| Box | Holds |
|---|---|
| `define` | the definition. Its title is also a key word, so its first sentence is a full meaning |
| `word` | how to write it in a case sheet |
| `sounds` | how a patient or family says it |
| `example` | one short case |
| `trap` | a mistake students make, and the way out of it |
| `safety` | danger and what to do now |
| `mnemonic`, `analogy`, `note` | as named. Use `note` least |

Two boxes a part at most. The explanation itself stays outside boxes.

Criteria: start each on its own line, as `A. ...`, `B. ...`, `C. ...`, in our own
words. They are laid out one below the other, with the letter in bold.

Tables: one sentence before a table says what to look for. On a phone nothing
scrolls sideways; the shape is chosen from the table, or by you with one line
directly above it:

- `{compare}`: columns side by side. Chosen for 2 columns with cells up to 12
  words, and for 3 or 4 columns of short cells whose first header is empty or
  "Feature", "Question", "Clue" and the like.
- `{lists}`: two separate lists that share a table (Serious and Common, For and
  Against, Do and Don't). Each list is drawn on its own. Leave a cell empty when
  one list is shorter.
- `{rows}`: one block a row, the first cell as its heading. Used for the rest.

A table longer than 7 rows is split under two sub-headings.

## 10. Questions

```
:::recall
1. What makes a mood a disorder? || It lasts, it spreads to all of life, and it stops the person living it.
:::

:::viva
What is anhedonia? :: Losing the ability to enjoy things.
:::

:::mcq
Q: Which sign points to depression and not to sadness?
- Crying after a loss
- *No joy in anything for a month
- A bad day at work
> Crying after a loss is ordinary grief. No joy in anything for a month is a core sign. A bad day at work passes.
:::
```

- The right option starts with `*`. Three options at least. A blank line between
  questions.
- They are taken out of the reading: recall cards and case questions come back in
  the checkpoint, after the student has moved on.
- The why says what is wrong with each option by name, one sentence each. The page
  shows a student the sentence that names the option they picked.
- Everything asked is in the main text of this topic (not in a fold), in a section
  before the question.
- New questions make the student use an idea on a person, not repeat a line.
  Options are the same length and kind. No "all of the above".

## 11. What must not change

| Keep | Because |
|---|---|
| The topic `id` | everything a student did is saved under it |
| Section numbers (`2.3`) | progress, bookmarks and notes are saved under them. Never renumber, remove or reuse one |
| The order of sections, and which Part each is in | checkpoints take the sections of a Part in threes, and results are saved by checkpoint number |
| The exact words of every question that stays (`Q:` lines, recall, viva) | answers are saved under them. One changed comma makes it a new question |
| Which option is right, and the order of options | unless the key is wrong: then fix it and report it |
| The titles "Module test" and "Level check · Starting" (Beginner, Advanced), and the words "Exam zone" in that Part's name | the page finds these sections by name |

You may freely change: section titles, part headings, how parts are cut, the text,
the why under a question, and add questions.

- A question that is unclear or wrong: leave the words, and put it in your report
  with your better wording. A question on something deleted from the notes: put the
  fact back.
- A new section: almost never. Deepen an existing one with new parts. If it cannot
  be avoided, it goes at the end of its Part, takes the next free number, and may not
  move another section into a different checkpoint. The script below tells you.
- A student's place in a section is saved with the part's name, and opens on the
  part with that name, else on the nearest one. Keep a good heading when you can.

## 12. Words we do not use

- No long or short dashes. Use a comma, a full stop, or "to" for a range
  ("4 to 6 weeks"). A hyphen inside a word is fine.
- No citations, author and year pairs, journal names, web addresses or book names.
  Say what was found: "In a large US survey, about 7 in 100 adults ...". The names
  of theories, scales and manuals (Beck, PHQ-9, DSM-5-TR, ICD-11) are content, and
  stay.
- No exam names. "In an exam answer, write:" is fine.
- No `<5`, `>5`, `~5`, `≥` or arrows as signs. Write "under 5", "about 5", "leads to".
- No text about the notes themselves: "in this section we will", "as mentioned".
- No counting the content ("10 questions").
- Not "suffers from", "victim", "addict", "a schizophrenic", "committed suicide".
  Write "has", "person who uses", "person with schizophrenia", "died by suicide".
- Facts about medicines, doses, risk and law must be right. Not sure: do not guess,
  leave the old words and report it.

The text sits in a `String.raw` template: no backtick and no `${` in it.

## 13. Before you commit

1. Read each section on its own, top to bottom. Could someone who starts here,
   with only the sections before it, follow every sentence?
2. `node scripts/study-check.mjs <topic>` compares your topic with
   `agent/vibha-next`: section numbers, checkpoints, questions, right answers,
   dashes, old blocks. Every line it prints is fixed or explained in your report.
3. `bash scripts/agents/gate.sh vitest src/lib/study` checks key words, links,
   parts and folds.

Report: the sections done, questions you want reworded, keys you fixed, facts for
the doctor's list, picture copies to turn into links.

The parser: `src/lib/study/parse.ts`. The cutting into parts:
`src/lib/study/chunk.ts`. Key words and links: `src/lib/study/keywords.ts`.
