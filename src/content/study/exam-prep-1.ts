/* Module · Exam prep, Parts I and II (Starting and Beginner). Exam patterns checked December 2026; always confirm with the official notice. Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: know your exam

## 1.1 The exams at a glance [core][starting]
Exams differ in their form much more than in their content. The same psychology is asked everywhere. What changes is how many questions there are, how much time you have, and what a wrong answer costs.

So the first job is not to open a textbook. It is to find out which exam you are preparing for.

### Start from your goal
Students in India meet four kinds of psychology exam. Each opens a different door.

- **The national teaching eligibility exam** lets you apply to teach in a college, to receive a research fellowship, or to enter a PhD.
- **Clinical psychology entrances** lead to the professional training that makes you a clinical psychologist.
- **The national master's entrance** leads to an MA or MSc at central and many other universities.
- **University semester exams** decide whether you pass the course you are in now. They are mostly written answers.

Start at the top of the tree with your own goal, and follow it down to the exam.

:::widget flow
{
  "title": "Which exam is for which goal?",
  "layout": "tree",
  "nodes": [
    { "id": "g", "label": "Your goal", "detail": "Start from what you want to do next, not from which exam friends are taking." },
    { "id": "ma", "label": "MA or MSc admission", "parent": "g", "detail": "Central and many state universities admit through one national master's entrance; some universities run their own tests." },
    { "id": "cuet", "label": "National master's entrance", "parent": "ma", "detail": "Objective, negative marking. Undergraduate-level breadth." },
    { "id": "teach", "label": "Teaching, research fellowship or PhD eligibility", "parent": "g", "detail": "Assistant Professor eligibility, a Junior Research Fellowship, or PhD admission eligibility." },
    { "id": "net", "label": "National teaching eligibility exam", "parent": "teach", "detail": "A general paper (teaching and research aptitude) plus a psychology paper, taken together." },
    { "id": "clin", "label": "Clinical psychology training", "parent": "g", "detail": "The RCI-recognised professional route to practise as a clinical psychologist." },
    { "id": "inst", "label": "Clinical institute entrances", "parent": "clin", "detail": "MCQ papers heavy on psychopathology, assessment and research methods, often followed by an interview." },
    { "id": "uni", "label": "Pass your current course", "parent": "g", "detail": "University semester exams: mostly written answers." },
    { "id": "sem", "label": "Semester exams", "parent": "uni", "detail": "Short notes, long answers and case vignettes; structure and evaluation earn the marks." }
  ],
  "caption": "One curriculum prepares you for all of them; the exam changes the format, not the core content."
}
:::

### The two national exams
Both are run by the national testing body, and both are [[objective papers = papers where you choose the right answer from a list and write nothing yourself]]. This is how they stood in December 2026.

| | Teaching eligibility exam | Master's entrance |
|---|---|---|
| Held | Twice a year | Once a year, in spring |
| Questions | 50 general, 100 psychology | 75 |
| Marks | 100 and 200 | 300 |
| Time | 3 hours for both papers, no break | 90 minutes |
| Right answer | 2 marks | 4 marks |
| Wrong answer | No loss | Minus 1 |

The 50 questions of the general paper have nothing to do with psychology. They test teaching, reasoning, numbers and current knowledge, and they have [[their own topic -> net-paper1/1.1]].

### How many marks are enough?
In the teaching eligibility exam you must sit both papers. Your marks in the two are added up. The total must reach **40 percent** in the general and EWS categories, or **35 percent** in the other reserved categories.

That is only the door. About **6 in 100** of those who sat both papers then qualify to teach, taken from the top of each list. The research fellowship needs still higher marks. So plan for a good rank, not for the pass mark.

:::widget guess
{
  "prompt": "In the national teaching eligibility exam, the psychology paper has how many questions?",
  "min": 25,
  "max": 200,
  "step": 5,
  "unit": "questions",
  "answer": [100, 100],
  "reveal": "One hundred questions, 200 marks, worth twice the general paper. The general paper has 50. Both are taken together in three hours, so pace matters: roughly a minute per question.",
  "clinician": "Qualifying for Assistant Professor or a research fellowship depends on category-wise cut-offs and the aggregate of both papers; cut-offs and the PhD-only category rules are published per session by the conducting body. Check the bulletin for the current year."
}
:::

### The clinical institutes
Each institute sets its own test. These two are examples, the first as reported for 2026, the second for 2025.

| | A large national institute | Another central institute |
|---|---|---|
| Questions | 100 | 100 |
| Time | 90 minutes | 60 minutes |
| Right answer | 1 mark | 1 mark |
| Wrong answer | Minus a quarter mark | No loss |
| After the test | Interview for the PhD | Interview or practical |

Look at the time row. A hundred questions in 60 minutes leaves 36 seconds for each. That is a different skill from 90 minutes, and it needs its own practice.

Other institutes and universities vary. Some add written questions, and many add an interview.

### What a wrong answer costs
Taking marks away for wrong answers is called [[negative marking = losing marks for a wrong answer, so that blind guessing pays less]]. It changes how you should behave when you are unsure, so learn it first for your exam.

:::widget sort
{
  "prompt": "From the table (as reported for recent cycles), which exams penalise wrong answers?",
  "buckets": ["Negative marking", "No negative marking reported"],
  "items": [
    { "text": "National master's entrance", "bucket": 0 },
    { "text": "National teaching eligibility exam", "bucket": 1 },
    { "text": "The large clinical institute's entrance", "bucket": 0 },
    { "text": "The other clinical institute's entrance (2025 cycle)", "bucket": 1 }
  ]
}
:::

### Clinical training is changing
For years the way in was the **MPhil in Clinical Psychology**, a two-year degree after the master's. National education policy has ended the MPhil. The [[RCI = the Rehabilitation Council of India, the body that approves clinical psychology training and registers clinical psychologists]] now runs the training as a two-year **Master in Clinical Psychology**.

Entry has changed too. You usually need a four-year degree in psychology, or a three-year degree with one more year of approved study.

In July 2026 a High Court ordered that the MPhil be opened again for students who were already on the old path. How many seats this will bring was still unclear in December 2026. [[How the training routes changed -> ethics-law/2.6]] has the full story.

:::safety Check before you pay
Before you pay a college, find the course **and** the college on the RCI's own list for this year. A degree without RCI approval does not make you a clinical psychologist.
:::

### Read the official notice first
Patterns change, sometimes from one year to the next. The numbers here are a starting point, not a promise.

The one text that counts is the current [[information bulletin = the official booklet for this year's exam, with its dates, pattern, marking and rules]]. The national testing body publishes it for the national exams, and each institute publishes its own prospectus.

Read four things in it: who may apply, the pattern, the marking, and the last date. Rohan from Nashik trusted a senior's advice and practised for a paper without negative marking. His paper had it. Ten minutes with the bulletin would have saved him.

### The psychology syllabus in ten units
The official syllabus of the teaching eligibility exam has ten units. Every later topic you read belongs to one of them.

- **Units 1 to 3**: how psychology began, with Indian thought; research methods and statistics; psychological testing.
- **Units 4 to 6**: the biological basis of behaviour; attention, perception, learning and memory; thinking, intelligence and creativity.
- **Units 7 and 8**: personality, motivation, emotion, stress and coping; social psychology.
- **Units 9 and 10**: human development and interventions; emerging areas such as health, positive and environmental psychology.

Coaching sites often rename the units, so take the names from the official syllabus.

:::recall
1. Where do you find the current pattern of any exam? || The current official information bulletin from the conducting body.
2. How many questions are there in the teaching eligibility exam's general paper and psychology paper? || 50 and 100.
3. What is the master's entrance marking scheme, as reported? || +4 for a correct answer, minus 1 for a wrong answer, 75 questions in 90 minutes.
4. What is changing in clinical psychology training in India? || RCI is replacing the MPhil with new professional master's and doctoral programmes, with changed entry rules.
:::

:::mcq
Q: Before finalising your preparation strategy for an entrance exam, the most reliable source of the exam pattern is:
- The pattern poster that a large coaching institute prints each year
- What a senior who topped the exam remembers of last year's paper
- *The current official information bulletin from the conducting body
- A widely shared social media post with the pattern in a picture
> The current bulletin comes from the body that sets the paper, so it is the only source that must be right. A coaching poster is an advertisement. A senior remembers last year's paper, and patterns change. A social media post may copy an old or wrong figure.
:::

## 1.2 How to study: what the evidence says [core][starting]
You know now what your exam asks for. The next question is how to prepare, and here most students choose the weakest methods. They read the chapter again and colour the lines.

### Why rereading fools you
When you read a page for the third time, it feels easy. You take that ease for knowledge. It is only [[familiarity = the feeling of having seen something before, which is not the same as being able to recall it]].

An exam does not ask "have you seen this before?" It asks you to pull the answer out of your own memory. That is a different act, and it has to be practised.

Highlighting has the same weakness. It marks what is important, but your memory has done no work.

### The two methods that work best
**Practice testing** means answering from memory, then checking. Pulling something out of memory makes it easier to pull out the next time. This is called the [[testing effect = recalling something from memory fixes it better than reading it again]].

**Spaced practice** means coming back to a topic after a gap, and then after a longer gap. Two hours spread over four days teach more than two hours in one evening.

Both feel harder than rereading. The effort is what makes the memory strong.

:::example The same hour, spent two ways
Farah reads the chapter on attachment three times. Imran reads it once, closes the book, writes down all he can remember, and checks. The next evening Farah feels more sure of herself. A week later Imran remembers more.
:::

### Useful helpers, and weak habits
| Good support | Weak on its own |
|---|---|
| **Interleaving**: mixing topics in one session | Rereading |
| Asking "why is this true?" | Highlighting |
| Explaining each step to yourself | Writing summaries, for most students |

[[Interleaving = mixing different topics or kinds of problem in one session]] matters most for objective papers. If you practise one kind of question at a time, you never have to decide which kind it is. The exam makes you decide every time.

:::widget sort
{
  "prompt": "Sort each study habit by how well research supports it.",
  "buckets": ["Strongly supported", "Weakly supported"],
  "items": [
    { "text": "Doing 30 mixed MCQs from memory, then checking every explanation", "bucket": 0 },
    { "text": "Reading the same chapter three times in one evening", "bucket": 1 },
    { "text": "Revisiting attachment theory after a few days, then again after a longer gap", "bucket": 0 },
    { "text": "Highlighting every important line in four colours", "bucket": 1 },
    { "text": "Writing a 15-mark answer from memory, then comparing with the textbook", "bucket": 0 },
    { "text": "Watching a lecture video at double speed and feeling you understood", "bucket": 1, "why": "Fluency while watching is not the same as being able to recall it later." }
  ]
}
:::

### Come back before it fades
We forget fast at first and then more slowly. Each time you recall something just as it is fading, it lasts longer.

:::widget link
{"home":"learning-memory/1.4","kind":"curve","note":"Watch what a few short reviews, each after a longer gap, do to the line."}
:::

A simple rhythm is the next day, then a few days later, then after two or three weeks. [[Why we forget -> learning-memory/3.4]] explains what is happening underneath.

### Plan in phases, not by the calendar
Nobody has the same hours in a day. So move on when a phase has reached its goal, and not when a date arrives. The five phases are **map, build, mix, mock, polish**. Tap each one to see when it is done.

:::widget flow
{
  "title": "The exam strategy pathway",
  "layout": "chain",
  "nodes": [
    { "id": "map", "label": "1 · Map", "detail": "Read the official syllabus. Tick what you know, circle what you don't. Collect past papers. Done when every unit has a tick or a circle." },
    { "id": "build", "label": "2 · Build", "detail": "Learn each unit, then test yourself on it the next day and again a few days later. Done when you can answer unit questions from memory." },
    { "id": "mix", "label": "3 · Mix", "detail": "Mixed-topic question sets. Keep an error log: the question, your answer, why it was wrong, the rule. Done when your mixed-set scores are steady." },
    { "id": "mock", "label": "4 · Mock", "detail": "Full-length timed papers in exam conditions, each reviewed fully. Done when scores and pacing are stable across several mocks." },
    { "id": "polish", "label": "5 · Polish", "detail": "Only your error log and weak units. Sleep well before the exam. Done when the error log has no repeat mistakes." }
  ],
  "edgeLabels": { "build>mix": "after every unit", "mix>mock": "when steady" },
  "caption": "Move on when you meet a phase's goal, not when a date arrives."
}
:::

### Turn mistakes into rules
A wrong answer shows you exactly what you do not know. Most students look at it, feel bad and turn the page.

Write it down instead, in an [[error log = a list of your wrong answers, with the reason for each and the rule to remember]]. Each entry has four things: the question, your answer, why it was wrong, and the rule.

:::widget flow
{
  "title": "The error-log loop",
  "layout": "cycle",
  "nodes": [
    { "id": "try", "label": "Attempt from memory", "detail": "Answer under time, without notes." },
    { "id": "check", "label": "Check every answer", "detail": "Including the ones you got right by luck." },
    { "id": "log", "label": "Log the error", "detail": "Question, your answer, the correct answer, why you went wrong (did not know, misread, confused a look-alike, ran out of time)." },
    { "id": "rule", "label": "Write the rule", "detail": "One line you could teach a friend: 'Fregoli is strangers in disguise; Capgras is a familiar person replaced.'" },
    { "id": "retest", "label": "Retest after a gap", "detail": "Redo logged questions a few days later. A question leaves the log only when you get it right twice." }
  ],
  "caption": "Your error log is the most valuable revision material you own: it is a list of exactly what you do not yet know."
}
:::

### Mend a weak plan
Read Neha's plan, and ask which of her hours make her recall something.

:::widget decide
{
  "scene": "Neha, a final-year BA student in Jaipur, has three months before her master's entrance. Her plan: read all her semester notes twice, then attempt one mock test the week before the exam.",
  "ask": "What would most improve her plan?",
  "choices": [
    { "label": "Add a third reading of the notes to be safe", "verdict": "harm", "outcome": "She feels familiar with everything but freezes on applied questions in the mock.", "why": "Rereading builds a feeling of knowing, not the ability to retrieve and apply under time pressure." },
    { "label": "Replace much of the rereading with self-testing from the start, spaced revisits, mixed question sets, an error log and several timed mocks", "verdict": "best", "outcome": "Her mock scores rise steadily; she knows which units to fix.", "why": "Practice testing and spacing are the two best-supported techniques. Mocks also train pacing and negative-marking decisions." },
    { "label": "Skip the syllabus and only do mocks", "verdict": "ok", "outcome": "She improves at test-taking but has gaps in whole units.", "why": "Mocks are vital, but without learning the content first, testing has little to retrieve." }
  ]
}
:::

### Sleep is part of the work
While you sleep, the brain settles what you learned in the day. This is called [[consolidation = the process in which a fresh memory becomes stable, much of it during sleep]].

A whole night of revision before the exam costs you twice. The new material is not fixed, and you arrive tired, slow and careless.

:::deeper What the comparisons of study methods found
A large review compared ten common study methods. Practice testing and spaced practice came out on top, because they helped learners of different ages, with different material and different tests. Rereading, highlighting and summarising came out low.

In a well-known pair of experiments, students read a short text. Some read it again and others tried to recall it. After five minutes the rereaders were ahead. After a week the students who had recalled it remembered clearly more, although they had felt less sure.

Mixing the kinds of problem has a strange pattern too. During practice, students who mix make more mistakes. On the later test they do better, because they have practised choosing the method.
:::

:::recall
1. Name the two techniques with the strongest evidence. || Practice testing and spaced practice.
2. Why does rereading feel effective but work poorly? || It builds familiarity, not the ability to retrieve information.
3. Name the five phases of preparation. || Map, build, mix, mock, polish.
4. What goes in an error log? || The question, your answer, why it was wrong, and the rule to remember.
:::

:::mcq
Q: Which study method has the strongest research support for long-term retention?
- Rereading your notes until they feel familiar
- Highlighting the key lines in two colours
- *Testing yourself from memory, with spacing
- Copying your notes neatly into a fresh book
> Testing yourself makes you pull the answer out of memory, and spacing makes you do it again as it fades. Rereading only builds a feeling of knowing the page. Highlighting marks the line without any recall. Copying notes neatly keeps the hand busy and the memory idle.
:::

## 1.3 Exam-day strategy and the maths of negative marking [core][starting]
Good preparation can still be lost in the hall. Two things decide how much of what you know turns into marks: how you use the time, and what you do when you are unsure.

### Know your seconds per question
Divide the time by the questions before the day of the exam.

| Paper | Time for each question |
|---|---|
| Teaching eligibility exam, both papers | 72 seconds |
| Master's entrance | 72 seconds |
| 100 questions in 90 minutes | 54 seconds |
| 100 questions in 60 minutes | 36 seconds |

You will not spend the same time on each. A fact you know takes ten seconds. The time you save there pays for the hard ones.

### Go through the paper twice
**First round**: answer what you know, quickly. Mark the rest for review and move on. Never spend three minutes on one question in this round.

**Second round**: return to the marked questions, with the easy marks already safe.

The order matters because every question carries the same marks. Leaving five easy ones unread at the end, because one hard one took ten minutes, is the most expensive mistake in the hall.

### A little nervousness helps
Your heart is beating fast before the paper. Up to a point that is useful, because some [[arousal = how alert and activated the body and mind are]] sharpens attention. Too much narrows it, and answers you know will not come.

:::widget link
{"home":"motivation-emotion/1.2","kind":"curve","note":"For hard questions the best point comes earlier, at a calmer level."}
:::

To come down a little, breathe out for longer than you breathe in, for a minute or two. For the reason, see [[how the body's alarm works -> motivation-emotion/1.4]].

### What a guess is worth
A single guess is right or wrong. Over many guesses there is an average, and that average is called the [[expected marks = the average number of marks a guess earns if you make it many times]]. You find it in one line:

**chance of being right × marks gained, minus chance of being wrong × marks lost**

Take a paper with four options, plus 4 for a right answer and minus 1 for a wrong one.

- A blind guess is right 1 time in 4. That gives 1 minus 0.75, which is **+0.25**.
- With one option ruled out, you choose from three. That gives about **+0.67**.
- With two ruled out, it is **+1.5**.

:::widget guess
{
  "prompt": "The master's entrance pattern (+4 right, minus 1 wrong, 4 options). You can rule out two options and must pick between the last two. On average, how many marks does guessing earn you per question?",
  "min": -1,
  "max": 4,
  "step": 0.25,
  "unit": "marks",
  "answer": [1.5, 1.5],
  "reveal": "+1.5 marks on average: half the time you gain 4, half the time you lose 1. Eliminating even one or two options turns guessing into a strongly positive bet.",
  "clinician": "Expected value per item = p(correct) × reward minus p(wrong) × penalty. Guessing is favourable whenever this is above zero. With four options and a quarter-mark penalty on a one-mark item, blind guessing is only marginally positive, so a risk-averse student may skip truly blind items; partial-knowledge guesses remain clearly favourable."
}
:::

### The same sum in a stricter paper
Now take plus 1 and minus a quarter mark, with four options.

- A blind guess gives 0.25 minus 0.19, which is about **+0.06**. That is almost nothing.
- With one option ruled out, you get about **+0.17**.
- With two ruled out, you get **+0.375**.

The lesson is the same in both papers. What pays is **partial knowledge**, which means knowing enough to throw out an option. Think about Sameer's fifteen questions.

:::widget decide
{
  "scene": "In a clinical institute entrance (+1, minus 0.25), Sameer reaches a question on a test he has never heard of. All four options look equally possible. He has 15 such questions.",
  "ask": "What is the most sensible approach?",
  "choices": [
    { "label": "Guess all 15 blindly to maximise marks", "verdict": "ok", "outcome": "On average he gains about one mark in total, but with real variation either way.", "why": "Blind guessing is very slightly positive here, so it is not wrong, but the gain is tiny and uncertain." },
    { "label": "Skip truly blind questions, but guess wherever he can eliminate even one option", "verdict": "best", "outcome": "He answers 9 after eliminating options and skips 6; his net score is better than average.", "why": "Partial-knowledge guesses carry a clear positive expectation; pure blind guesses add little. This balances gain and risk." },
    { "label": "Leave every uncertain question blank", "verdict": "harm", "outcome": "He throws away the marks he could have earned from the questions where he knew enough to eliminate options.", "why": "Over-caution wastes partial knowledge, which is where most guessing gains come from." }
  ]
}
:::

### Guess or skip?
Follow the tree from the top. If the paper has no negative marking, the first step ends it: never leave a blank.

:::widget flow
{
  "title": "Guess or skip? A decision tree for negative marking",
  "layout": "tree",
  "nodes": [
    { "id": "q", "label": "Unsure of an answer", "detail": "First, is there negative marking in this exam?" },
    { "id": "no", "label": "No negative marking", "parent": "q", "detail": "Always answer. A blank earns nothing; a guess can only help." },
    { "id": "yes", "label": "Negative marking", "parent": "q", "detail": "Work out how many options you can rule out with a real reason." },
    { "id": "e2", "label": "Ruled out two", "parent": "yes", "detail": "Answer. Expected marks are clearly positive in every common Indian pattern." },
    { "id": "e1", "label": "Ruled out one", "parent": "yes", "detail": "Answer. Still positive: about +0.67 with +4 and minus 1." },
    { "id": "e0", "label": "Truly blind", "parent": "yes", "detail": "Small expected gain (+0.25 with +4 and minus 1; about +0.06 with +1 and minus 0.25). Guess if you are comfortable with risk; skipping is reasonable when the penalty is relatively large." }
  ],
  "caption": "Partial knowledge is where guessing pays; pure blind guesses add little."
}
:::

### Read the question before the options
A small word turns a question around. Watch for **NOT, EXCEPT, LEAST, MOST and FIRST**, and mark the word with your finger before you look at the options.

When a question asks for the right combination of statements, judge each statement alone first. Then look at the combinations.

**Should you change an answer?** Yes, if you have a clear reason, such as a word you had missed. When researchers counted the changes on answer sheets, more went from wrong to right than from right to wrong. A vague bad feeling is not a reason.

:::recall
1. How do you calculate the expected marks of a guess? || Probability correct times reward, minus probability wrong times penalty.
2. With +4 and minus 1 and four options, what is the expected value of a blind guess? || +0.25 marks.
3. Should you change an answer on review? || Yes, if you have a clear reason; changes more often go from wrong to right.
:::

:::mcq
Q: In an exam with +1 for correct and minus 0.25 for wrong, with four options, which guess has the highest expected value?
- A blind guess among all four options
- *A guess after eliminating two options
- Leaving the question blank to be safe
- A guess after eliminating one option
> With two options ruled out you are right half the time, so the average is +0.375. After ruling out one it is about +0.17. A blind guess among four is worth about +0.06. A blank earns exactly zero.

Q: Zoya's paper has no negative marking. With one minute left, six questions are still blank and she has not read them. What should she do?
- Leave them blank, because blind guesses are careless
- Read one of them slowly and answer that one well
- *Mark an answer for all six before the time runs out
- Go back and check her first six answers instead
> With no penalty, six quick marks can only add to her score, and on average one or two will be right. Leaving them blank earns nothing for certain. Reading one slowly gives up the chance on the other five. Checking old answers rarely gains as much in one minute.
:::

## 1.4 Level check · Starting [core][starting]
Score 80 percent or more to open the Beginner level.

:::mcq
Q: In the national teaching eligibility exam, the psychology paper has:
- 50 questions
- *100 questions
- 150 questions
- 200 questions
> The psychology paper has 100 questions for 200 marks. The figure 50 belongs to the general paper. The figure 150 is both papers together. The figure 200 is the marks, not the questions.

Q: In the national teaching eligibility exam, the general paper tests:
- Psychology alone, from its schools of thought to research methods
- *General teaching and research aptitude, reasoning and related areas
- English grammar and vocabulary only, with one essay on education
- Clinical skills such as history taking, diagnosis and case notes
> The general paper tests teaching and research aptitude, reasoning, numbers and general knowledge of education. It does not test only psychology, which has its own paper. English grammar is not its aim, though you must read well. Clinical skills belong to clinical training.

Q: As reported for recent cycles, which exam awards +4 and deducts 1 per wrong answer?
- The national teaching eligibility exam
- *The national master's entrance
- The other clinical institute's entrance (2025 cycle)
- Semester exams
> The national master's entrance gives plus 4 and minus 1. The teaching eligibility exam gives 2 marks and takes none away. The other clinical institute was reported to take nothing away. Semester exams usually have no negative marking.

Q: Which body regulates professional training in clinical psychology in India?
- The national testing body that sets the exam
- *Rehabilitation Council of India (RCI)
- National Medical Commission (NMC)
- Each university alone, by its own rules
> The Rehabilitation Council of India approves the courses and keeps the register. The national testing body only holds exams. The National Medical Commission looks after doctors. A university alone cannot make its degree a professional licence.

Q: The best source for the current exam pattern is:
- Coaching notes from a known centre
- *The official information bulletin
- A friend who passed it last year
- Last year's question paper alone
> The official information bulletin is written for this year's exam. Coaching notes may repeat old rules. A friend may be wrong or out of date. Last year's paper shows the style, but the pattern may have changed since.

Q: Which technique has the strongest evidence for durable learning?
- Highlighting text
- Rereading notes
- *Practice testing
- Summarising a page
> Practice testing has the strongest support, because recall itself strengthens memory. Highlighting and rereading give a feeling of knowing. Summarising helps only students who have been trained to do it well.

Q: Spaced practice means:
- Studying in a quiet space, away from people and phones
- *Returning to a topic after gaps of increasing length
- Cramming the whole topic the night before the exam
- Leaving empty space in your notes to add points later
> Spaced practice means coming back after gaps that grow longer. A quiet room is pleasant, but it is not spacing. Cramming the night before is the opposite of spacing. Empty space in your notes has nothing to do with it.

Q: Interleaving means:
- Studying one topic until it is perfect, then the next
- *Mixing different topics or problem types in one session
- Writing short notes between the lines of your textbook
- Studying with friends who are strong in other subjects
> Interleaving mixes topics or kinds of problem, so you must choose the method each time. Staying on one topic until it is perfect is called blocked practice. Writing between the lines and studying with friends are other things.

Q: An error log should include:
- Only the correct answer, copied neatly from the answer key
- *The question, your answer, why it was wrong, and the rule
- Your score only, so that you can see whether it goes up
- Nothing, because errors are best forgotten before the next mock
> The question, your answer, the reason and the rule turn a mistake into something you can use. The correct answer alone does not show why you went wrong. A score alone tells you nothing about the gap. Forgetting your errors means repeating them.

Q: With +4 for right, minus 1 for wrong and four options, a blind guess earns on average:
- Minus 1
- Zero
- *+0.25
- +1
> You gain 4 marks a quarter of the time, which is 1, and lose 1 mark three quarters of the time, which is 0.75. That leaves +0.25. Minus 1 is what one wrong guess costs, not the average. Zero would need a larger penalty. +1 forgets the penalty.

Q: Eliminating options before guessing:
- Lowers your expected score
- *Raises your expected score
- Makes no difference
- Is not allowed
> With fewer options left, you are right more often, so the average rises. It cannot lower your score. It does make a difference, from +0.25 to +0.67 for one option in a plus 4, minus 1 paper. It is of course allowed.

Q: On a first pass through an MCQ paper you should:
- Spend as long as needed on each question before the next one
- *Answer known questions quickly and mark the rest for review
- Start from the last question, because the hard ones are there
- Guess everything fast, so that no question can be left empty
> Take the sure marks first and mark the rest for review. Spending as long as you like on each one leaves easy questions unread. Starting from the last question gains nothing. Guessing everything wastes what you know.

Q: Words that most often trap readers in MCQs include:
- Psychology and behaviour
- *NOT, EXCEPT and LEAST
- Patient and doctor
- Theory and research
> NOT, EXCEPT and LEAST turn the question around, and a fast reader misses them. The other pairs are ordinary topic words and change nothing in the logic of a question.

Q: All-night revision before an exam usually:
- Improves memory, because the facts are fresh in the morning
- *Harms performance because sleep supports memory consolidation
- Has no effect, if you have studied well in the weeks before
- Is recommended by memory researchers for the last revision
> Sleep fixes the memories of the day, so losing it harms you. It does not improve memory. It does have an effect, on recall and on attention. Nobody who studies memory recommends it.
:::

# Part II · Beginner: high-yield content, in exam style

## 2.1 The high-yield map [core][beginner]
You have a way to study. Now you need an order. Some areas come up in every paper, and others appear once in a few years. Topics that bring many marks for the hours you put in are called [[high-yield = bringing many marks for the time spent, because the topic is asked often]].

### Two areas come first
**Research methods and statistics**, and **psychological testing**, are asked in every exam, every year. They are also the fairest part of the paper. The questions repeat a small number of patterns, and the answers do not depend on opinion.

Students who fear numbers often leave them for the end. Turn that around, and begin there.

:::widget layers
{
  "title": "Where to spend your hours first",
  "shape": "stack",
  "layers": [
    { "label": "Top priority: every exam, every year", "detail": "Research methods and statistics; psychological testing and psychometrics. Predictable questions, reliable marks." },
    { "label": "High priority", "detail": "Cognitive processes (attention, perception, learning, memory); personality and motivation; social psychology; developmental theories." },
    { "label": "High for clinical entrances", "detail": "Psychopathology and diagnosis (DSM-5-TR and ICD-11), assessment tools, therapies, mental health law and ethics." },
    { "label": "Steady marks", "detail": "Schools and history, biological basis, intelligence and creativity, Indian psychology and Indian contributors." },
    { "label": "Finish with", "detail": "Applied and emerging areas: positive, health, organisational, environmental and community psychology." }
  ],
  "caption": "Order your Build phase from the top down, then mix all levels in practice sets."
}
:::

### What the general papers ask
The teaching eligibility exam and the master's entrance both cover the whole of psychology.

| Area | What comes up most |
|---|---|
| Schools and history | Structuralism to cognitive psychology, Indian ideas of self and mind |
| Research and statistics | Designs, sampling, scales, the normal curve, choosing a test |
| Testing | Reliability, validity, norms, main tests, Indian tests |
| Brain and body | Neurons, messengers, brain areas, hormones, sleep |
| Attention, perception, learning, memory | Filters, Gestalt laws, conditioning, memory models |

### What the general papers ask, second half
| Area | What comes up most |
|---|---|
| Intelligence and creativity | Spearman to Gardner, PASS, stages of creativity |
| Personality, motivation, emotion | Freud, traits, Rogers, Maslow, theories of emotion, stress |
| Social | Attribution, attitudes, conformity, obedience, groups, prejudice |
| Development | Piaget, Vygotsky, Erikson, Kohlberg, attachment, ageing |
| Applied areas | Positive, health, work, community and environmental psychology |

If a name in these tables is new to you, that is your map working. Circle it and find its topic.

### What the clinical entrances add
Clinical papers ask the same general psychology and then go deeper in four places.

- **Psychopathology**: the signs, the criteria and the look-alikes, from schizophrenia to dementia. Know both manuals, DSM-5-TR and ICD-11.
- **Assessment**: intelligence, personality and brain-function tests, and rating scales.
- **Therapies**: who began each one, and one method that belongs to it.
- **Law and ethics**: the Mental Healthcare Act 2017, the RCI Act 1992 and the Rights of Persons with Disabilities Act 2016. [[The laws at a glance -> ethics-law/1.5]] is a good first page.

:::widget sort
{
  "prompt": "Which exam is each topic most associated with?",
  "buckets": ["Both general and clinical exams", "Clinical entrances especially"],
  "items": [
    { "text": "Scales of measurement and the normal curve", "bucket": 0 },
    { "text": "Mental Healthcare Act 2017 provisions", "bucket": 1 },
    { "text": "Piaget's stages", "bucket": 0 },
    { "text": "Schneider's first-rank symptoms", "bucket": 1 },
    { "text": "MMPI-2 validity scales", "bucket": 1, "why": "Asked in general exams too, but at depth in clinical entrances." },
    { "text": "Theories of emotion", "bucket": 0 }
  ]
}
:::

### Put the history in order
"Arrange in sequence" is a favourite kind of question. Fix the first and the last event, and the middle becomes easy.

:::widget timeline
{
 "prompt": "Arrange in sequence: put these milestones in the history of psychology in order.",
 "events": [
  {
   "label": "Wundt opens the first psychology laboratory in Leipzig",
   "when": "1879"
  },
  {
   "label": "Binet and Simon publish the first practical intelligence scale",
   "when": "1905"
  },
  {
   "label": "Watson calls for psychology as the science of behaviour",
   "when": "1913"
  },
  {
   "label": "Rorschach introduces the inkblot test",
   "when": "1921"
  },
  {
   "label": "Skinner describes operant conditioning",
   "when": "1938"
  },
  {
   "label": "Rogers sets out client-centred therapy",
   "when": "1951"
  },
  {
   "label": "The cognitive revolution: memory and mind return to centre stage",
   "when": "1956"
  },
  {
   "label": "Beck develops cognitive therapy for depression",
   "when": "1960s"
  }
 ],
 "why": "Anchor the ends first: Wundt is always earliest, and cognitive therapy comes after the cognitive revolution. Then place the middle by school: testing and behaviourism early in the century, humanistic and cognitive ideas after the Second World War."
}
:::

For the story behind these dates, see [[how the first schools of psychology argued -> foundations/2.1]].

:::recall
1. Name five high-yield areas for a general psychology paper. || Research methods and statistics, testing, cognitive processes, personality and motivation, social psychology (also schools, biological basis, intelligence, development).
2. Name three laws often asked in clinical entrances. || Mental Healthcare Act 2017, RCI Act 1992, Rights of Persons with Disabilities Act 2016.
:::

:::mcq
Q: Which area is consistently heavy in both general psychology papers and clinical psychology entrances?
- Industrial safety regulations
- *Research methods and statistics
- Astrology and birth chart reading
- Medical pharmacology dosing
> Research methods and statistics are tested in every psychology exam in India. Safety rules in industry are a small corner of one applied area. Astrology is not part of psychology. The dosing of medicines belongs to medical exams.
:::

## 2.2 Practice set A: research methods and statistics [core][beginner]
This is the first of the two areas at the top of your map. Every study does the same few things: it measures something, chooses people, compares them, and then asks whether the result could be chance. The questions follow the same path.

### Four scales of measurement
How much a number tells you depends on its scale. Ask three questions in order. Is there an order? Are the steps equal? Is there a true zero?

| Scale | What it adds | Example |
|---|---|---|
| **Nominal** | Only names | Gender, blood group, city |
| **Ordinal** | Order | First, second and third in class |
| **Interval** | Equal steps, no true zero | Temperature in Celsius |
| **Ratio** | A true zero | Reaction time, height |

"True zero" means that zero is none at all. Zero seconds is no time. Zero degrees Celsius is not "no temperature". More in [[measurement in research -> research-methods/2.2]].

### What the normal curve tells you
Measure the height of a thousand adults, and most will stand near the middle, with fewer at each end. That bell shape is the [[normal curve = the bell-shaped pattern in which most scores lie near the average and few lie far from it]].

The [[standard deviation = a measure of how far scores typically lie from the average]] is its ruler. Learn three numbers. About **68 percent** of people lie within one standard deviation of the average, **95 percent** within two, and **99.7 percent** within three.

:::widget curve
{
  "kind": "normal",
  "title": "The normal curve: z, percentile and p",
  "caption": "68, 95 and 99.7% of scores fall within one, two and three standard deviations; a z of 1.96 cuts off 2.5% in each tail; IQ and T-scores map onto the same curve."
}
:::

### Two ways to be wrong
A study starts from the [[null hypothesis = the starting claim that there is no real difference or link]]. Then it asks whether the data make that claim hard to believe. It can go wrong in two ways.

- **Type I error**: there was no effect, and you said there was. A false alarm. You reject a null hypothesis that is true.
- **Type II error**: there was an effect, and you missed it. You fail to reject a null hypothesis that is false.

**Power** is the chance of finding an effect that is really there. It is 1 minus the chance of a Type II error. A bigger sample gives more power.

A smoke alarm helps you remember. Ringing for burnt toast is Type I. Staying silent in a real fire is Type II.

### Choosing people for a study
Who is in the study decides whom the result speaks for.

In **simple random sampling** every person in the population has an equal chance, as in a lottery. This is the basis of all [[probability sampling = choosing people by chance, so that each person's chance of being picked is known]].

Other ways are easier and weaker. **Quota** sampling fills fixed numbers, such as 50 men and 50 women, with whoever is at hand. **Snowball** sampling asks each person to bring the next, which helps with hidden groups. **Purposive** sampling picks people for a reason, such as nurses who have worked in a pandemic. See [[who you study -> research-methods/2.1]].

### Which design is it?
Ask two things. Did the researcher change something? Were people put into groups by chance?

Yes to both is a **true experiment**. A change without chance is a **quasi-experiment**. If nothing was changed and two things were only measured, the study is **correlational**.

:::widget sort
{
 "prompt": "Name the design. Sort each study.",
 "buckets": [
  "True experiment",
  "Quasi-experiment",
  "Correlational",
  "Case study"
 ],
 "items": [
  {
   "text": "Students are randomly assigned to sleep 4 or 8 hours before a memory test",
   "bucket": 0,
   "why": "The researcher manipulates sleep and assigns people at random."
  },
  {
   "text": "Exam scores are compared between two existing colleges, one of which adopted a new teaching method",
   "bucket": 1,
   "why": "There is a manipulation, but no random assignment: the groups already existed."
  },
  {
   "text": "Hours of phone use and loneliness scores are measured in 500 adolescents in Pune",
   "bucket": 2,
   "why": "Nothing is manipulated; two variables are measured and related."
  },
  {
   "text": "A detailed study of one man who lost the ability to form new memories after surgery",
   "bucket": 3,
   "why": "One person studied in depth."
  },
  {
   "text": "Depression scores are compared before and after a flood in one district, with no control group",
   "bucket": 1,
   "why": "A naturally occurring event, no random assignment."
  },
  {
   "text": "Patients are randomly given CBT or a waiting list, and anxiety is rated blind",
   "bucket": 0
  }
 ]
}
:::

### Following people over time
To study age, you can follow the same children for ten years. That is a **longitudinal** design. Or you can test children of 5, 10 and 15 on one day, which is **cross-sectional** and much faster. A **cross-sequential** design does both: it follows several age groups for a few years.

### When the study changes the people
Being measured can change people. Workers in a factory near Chicago seemed to produce more simply because someone was studying them. That is the **Hawthorne effect**.

A test before the study can teach people what to expect. The **Solomon four-group design** catches this. Two of its four groups get no first test, so the effect of the first test itself can be seen.

Two neighbours are easy to confuse. In the **Pygmalion effect** a teacher's hopes lift the pupil. In the **halo effect** one good quality colours the whole judgement.

### Can you trust the score?
**Reliability** means the score is steady. **Validity** means the test measures what it says it measures. A weighing scale that always shows 2 kilograms too much is reliable and not valid.

| Kind of reliability | Its question | Its number |
|---|---|---|
| Test-retest | Same result next month? | Correlation |
| Split-half | Do the two halves agree? | Spearman-Brown formula |
| Internal consistency | Do all the items hang together? | Cronbach's alpha |
| Inter-rater | Do two scorers agree? | Kappa |

Half a test is less reliable than a whole one. The **Spearman-Brown** formula corrects for that, and gives the figure for the full test. [[Reliability in depth -> assessment/1.2]] has more.

### Choosing a statistical test
This question comes every year. You do not need the formulas for it, only the path. Start at the top of the tree.

:::widget flow
{
  "title": "Choosing a test: the decision tree",
  "layout": "tree",
  "nodes": [
    { "id": "r", "label": "What is the question?", "detail": "A difference between groups or conditions, or a relationship between variables?" },
    { "id": "cat", "label": "Counts in categories", "parent": "r", "detail": "Chi-square (goodness of fit for one variable; test of independence for two)." },
    { "id": "diff", "label": "Difference, numeric outcome", "parent": "r", "detail": "How many groups, and are they independent or related?" },
    { "id": "two", "label": "Two groups", "parent": "diff", "detail": "Independent: t-test (or Mann-Whitney U). Related: paired t-test (or Wilcoxon signed-rank)." },
    { "id": "three", "label": "Three or more groups", "parent": "diff", "detail": "Independent: one-way ANOVA (or Kruskal-Wallis). Related: repeated-measures ANOVA (or Friedman). Two or more factors: factorial ANOVA." },
    { "id": "rel", "label": "Relationship", "parent": "r", "detail": "Two interval variables: Pearson's r. Ranks: Spearman's rho. Predicting one from others: regression." }
  ],
  "caption": "The non-parametric option, in brackets, is for ranked data or when assumptions such as normality fail."
}
:::

The tests in brackets are [[non-parametric = tests that work on ranks or counts and do not need a normal curve]]. Use them when the data are ranks, or when the curve is badly out of shape. So for three or more separate groups on ranked data, the answer is **Kruskal-Wallis H**.

### Work through two cases
Answer each question in order, then try the two at the end alone.

:::widget worked
{
  "title": "Choosing the right statistical test",
  "steps": [
    { "q": "What type of data is the outcome: categories (nominal), ranks (ordinal), or numbers on an interval or ratio scale?", "a": "This decides parametric versus non-parametric, and chi-square for categories." },
    { "q": "How many groups or conditions are being compared?", "a": "Two groups: t-test (or Mann-Whitney U if non-parametric). Three or more: ANOVA (or Kruskal-Wallis)." },
    { "q": "Are the groups independent or the same people measured twice (related)?", "a": "Related two conditions: paired t-test (or Wilcoxon signed-rank). Related three or more: repeated-measures ANOVA (or Friedman)." },
    { "q": "Is the question about a relationship rather than a difference?", "a": "Two interval variables: Pearson's r. Ranks: Spearman's rho. Predicting one variable from others: regression." }
  ],
  "yourTurn": [
    { "q": "A researcher compares anxiety scores (interval) of the same 30 students before and after a mindfulness course. Data are normally distributed. Which test?", "a": "A paired (related samples) t-test." },
    { "q": "She compares the number of men and women (counts) who choose counselling, face-to-face therapy or no help. Which test?", "a": "Chi-square test of independence." }
  ]
}
:::

For the reasons behind the path, see [[choosing the right test -> statistics/3.8]].

:::mcq
Q: Gender (male, female, other) is measured on which scale?
- Ordinal
- *Nominal
- Interval
- Ratio
> Gender only names groups, so it is nominal. An ordinal scale needs an order, and there is none here. An interval scale needs equal steps. A ratio scale needs a true zero as well.

Q: In a normal distribution, roughly what percentage of scores lie within one standard deviation of the mean?
- 50%
- *68%
- 95%
- 99.7%
> About 68 percent lie within one standard deviation. The figure 95 percent is for two and 99.7 percent is for three. The figure 50 percent is the share above the average, not within one standard deviation.

Q: A Type I error is:
- Accepting a false null hypothesis
- *Rejecting a true null hypothesis
- A measurement error
- A sampling error only
> A Type I error rejects a null hypothesis that is true, which is a false alarm. Accepting a false null hypothesis is a Type II error. A measurement error is a wrong reading of one score. A sampling error is the ordinary difference between a sample and its population.

Q: The power of a statistical test is:
- The probability of a Type I error, set before the study begins
- *The probability of correctly rejecting a false null hypothesis
- The size of the sample that is needed for a significant result
- The level of significance that the researcher chose beforehand
> Power is the chance of correctly rejecting a false null hypothesis. The probability of a Type I error is alpha. The size of the sample changes power, but is not power. The level of significance is alpha again.

Q: Which test compares three or more independent groups on ranked data?
- Mann-Whitney U
- Wilcoxon signed-rank
- *Kruskal-Wallis H
- Paired t-test
> Kruskal-Wallis H compares three or more separate groups on ranks. Mann-Whitney U does the same for only two groups. Wilcoxon signed-rank is for two related sets of scores. The paired t-test needs numbers, not ranks, and only two sets.

Q: Cronbach's alpha estimates:
- Test-retest reliability
- *Internal consistency
- Predictive validity
- Inter-rater reliability
> Cronbach's alpha shows how well the items hang together, which is internal consistency. Test-retest reliability needs two occasions. Predictive validity needs a later outcome. Inter-rater reliability needs two scorers, and its number is kappa.

Q: The Spearman-Brown formula is used to:
- Convert raw scores to percentiles with the help of norms
- *Estimate full-test reliability from split-half reliability
- Calculate validity by comparing a test with a criterion
- Compute correlation from ranks when data are not normal
> Half a test is less reliable, and the Spearman-Brown formula gives the figure for the full length. Turning raw scores into percentiles needs norms. Validity needs an outside measure. Correlation from ranks is Spearman's rho, a different Spearman idea.

Q: In the Solomon four-group design, the extra groups control for:
- Experimenter bias in rating people
- *The effect of the pre-test itself
- Attrition, or people dropping out
- Placebo effects of the treatment
> Two of the four groups skip the first test, so its own effect can be seen. Experimenter bias is handled by keeping the researcher blind. Attrition means people dropping out. Placebo effects need a placebo group.

Q: Assertion (A): A test can be reliable without being valid. Reason (R): Reliability is about consistency; validity is about measuring what the test claims to measure. Choose the correct option.
- Both A and R are false
- A is true, R is false
- *Both A and R are true, and R explains A
- Both A and R are true, but R does not explain A
> Both statements are true, and the second says why the first is so: steady is not the same as correct. The options that call A, R or both false are wrong, because each is a standard fact. The option that denies the link misses that R explains A.

Q: Workers become more productive simply because they know they are being studied. This is the:
- Pygmalion effect
- *Hawthorne effect
- Placebo effect
- Halo effect
> People change because they know they are being studied, which is the Hawthorne effect. In the Pygmalion effect another person's expectations lift them. A placebo effect comes from believing in a treatment. The halo effect is one good quality colouring a judgement.

Q: A researcher studies the same children at ages 5, 10 and 15. The design is:
- Cross-sectional
- *Longitudinal
- Cross-sequential
- Case study
> The same children are seen again at 5, 10 and 15, so it is longitudinal. A cross-sectional study would test three different groups on one day. A cross-sequential study follows several age groups together. A case study looks at one person in depth.

Q: Which sampling method gives every member of the population an equal chance of selection?
- Quota sampling
- Snowball sampling
- *Simple random sampling
- Purposive sampling
> Simple random sampling gives everyone an equal chance. Quota sampling fills fixed numbers with whoever is at hand. Snowball sampling uses people's own contacts. Purposive sampling chooses people for a reason.

Q: Meera compares the exam stress of 40 students in one hostel before and after a yoga month. There is no other group. Stress falls. What is the safest thing she can say?
- Yoga caused the fall, because the stress scores were lower afterwards
- *Stress fell, but something else in that month could explain it
- The result must be a Type II error, because the sample was small
- The scale was not reliable, because the second scores were different
> With no comparison group, the end of exams or a holiday could have lowered stress as well. So she can report the fall, but not say that yoga caused it. A Type II error means missing an effect, and she found a change. Different scores do not show a poor scale, since real change also gives different scores.
:::

## 2.3 Practice set B: cognitive, biological and developmental [core][beginner]
From how we study people, we turn to what was found. Much of this set is names tied to ideas. A name alone is quickly lost, so hold each one with a picture.

### The smallest difference you can notice
Add one candle to a room with ten, and you see it. Add one to a hall with a thousand, and you do not. The step you just notice is the [[just-noticeable difference = the smallest change in a stimulus that a person can detect]].

**Weber's law** says that this step is a constant share of what you started with. If you need 2 grams more on 100, you need 20 grams more on 1,000.

### Seeing the signal, or saying yes
Two guards listen for a faint alarm. One says "I heard it" at the smallest noise. The other waits until he is sure. Their ears may be equally good. Their readiness to say yes is not.

**Signal detection theory** keeps the two apart. [[Sensitivity = how well a person can tell the signal from the noise]] is written d prime. The [[criterion = the point at which a person is ready to say yes, also called response bias]] is the readiness. A loose criterion brings more hits and also more false alarms.

:::widget link
{"home":"sensation-perception/2.2","kind":"curve","note":"Move only the criterion. Hits and false alarms rise together, and the ears have not improved."}
:::

### Where is the filter of attention?
At a wedding you follow one voice among many. What happens to the others?

| Who | What happens to the voices you ignore |
|---|---|
| **Broadbent** | Blocked early, before their meaning is known |
| **Treisman** | **Attenuated**, which means turned down and not cut off |
| **Deutsch and Deutsch** | All get their meaning; the choice comes late |

Your own name still reaches you from another table. A complete block could not explain that, so Treisman turned the wall into a volume knob. More in [[where the filter sits -> sensation-perception/2.5]].

The Gestalt psychologists asked how we join what we see. **Closure** fills a gap, so a broken circle looks whole. **Proximity** groups what is near, and **similarity** groups what is alike.

### Learning in four words
A child is frightened by a loud noise while he plays with a white rat. Later he fears a white rabbit as well. The fear has spread to similar things, which is **stimulus generalisation**. Reacting to the rat alone would be **discrimination**.

In learning from rewards, ask when the reward comes. After a changing number of tries, as in gambling, the schedule is **variable ratio**. It is the hardest to unlearn, because the next try might always be the winning one. See [[schedules of reward -> learning-memory/2.3]].

### The working desk of memory
**Working memory** is the desk where you hold and use a few things at once. Baddeley and Hitch gave it parts. The **phonological loop** holds sounds, the **visuospatial sketchpad** holds pictures, and the **central executive** directs attention. In 2000 Baddeley added the **episodic buffer**, which joins these pieces with each other and with long-term memory.

Behind the desk is the long store. Tulving split it in two. **Episodic** memory holds your own events, such as your first day at college. **Semantic** memory holds general knowledge, such as the capital of Assam.

### Which memory got in the way?
You move house, and the new PIN code pushes out the old one. That is **retroactive** interference: the new disturbs the old. Or you keep writing the old PIN code on forms. That is **proactive** interference: the old disturbs the new.

A hook for it: **pro** goes forward in time, **retro** goes back.

Ebbinghaus measured forgetting on himself, with meaningless syllables. He also measured **savings**, which means how much faster he relearned a list the second time.

### Memory can be changed by a word
Memory is built again each time you recall it. Guess the effect of a single verb, then check.

:::widget experiment
{
 "title": "Leading questions and memory",
 "question": "People watched a film of a car crash, then were asked how fast the cars were going when they '___' each other. Average estimate, by the verb used?",
 "unit": "mph",
 "max": 50,
 "conditions": [
  {
   "label": "smashed",
   "value": 41
  },
  {
   "label": "collided",
   "value": 39
  },
  {
   "label": "bumped",
   "value": 38
  },
  {
   "label": "hit",
   "value": 34
  },
  {
   "label": "contacted",
   "value": 32
  }
 ],
 "why": "One word shifted the estimate by about 9 mph. A week later, more of the 'smashed' group falsely remembered broken glass. Exams ask this as evidence that memory is reconstructive and that leading questions matter in eyewitness testimony."
}
:::

### Three areas to know cold
Damage teaches what an area does. After damage to **Broca's area**, speech is slow and hard, while understanding is mostly kept. After damage to **Wernicke's area**, speech flows easily but makes little sense, and understanding is poor.

The **hippocampus** makes new lasting memories. A man known as H.M. lost it on both sides. He could no longer store new events, yet his hand still learned a new skill.

:::widget brainmap
{
  "title": "High-yield brain areas for objective papers",
  "focus": ["broca", "wernicke", "hippocampus", "amygdala", "occipital", "cerebellum", "hypothalamus", "corpus-callosum"],
  "notes": {
    "broca": "Left frontal. Damage: non-fluent, effortful speech with fairly preserved comprehension (expressive aphasia).",
    "wernicke": "Left temporal. Damage: fluent but empty speech with poor comprehension (receptive aphasia).",
    "hippocampus": "Forming new explicit memories. H.M., after removal of both medial temporal lobes, could not form new long-term memories but learned new skills.",
    "amygdala": "Fear learning and emotional memory. Kluver-Bucy syndrome follows damage to both temporal lobes including the amygdala.",
    "occipital": "Primary visual cortex. Damage can cause cortical blindness; nearby damage causes face blindness (prosopagnosia).",
    "cerebellum": "Balance, coordination and timing; also some motor learning.",
    "hypothalamus": "Hunger, thirst, temperature, sleep timing (the suprachiasmatic nucleus) and the HPA stress axis.",
    "corpus-callosum": "Links the hemispheres. Split-brain studies showed left-hemisphere language dominance in most people."
  },
  "caption": "Match-the-following questions often pair a region, a function and a classic case."
}
:::

### How a nerve cell fires
A nerve cell fires fully or not at all. This is the **all-or-none** rule. A fatty coat called [[myelin = a fatty layer around a nerve fibre that makes the signal travel faster]] lets the signal jump from gap to gap, so it travels much faster.

:::widget link
{"home":"brain/1.2","kind":"neuron","note":"Exams ask two things here: what the threshold does, and what changes when the myelin is gone."}
:::

### One intelligence, or many?
**Spearman** found that people who do well on one test tend to do well on others. He called the shared part **g**. The rest of the story is about how to divide it.

| Who | The idea |
|---|---|
| **Thurstone** | About seven primary abilities |
| **Cattell and Horn** | **Fluid**: solving what is new. **Crystallised**: knowledge gained by experience |
| **Guilford** | Many small abilities; **convergent** and **divergent** thinking |
| **Gardner** | Several separate intelligences |
| **Sternberg** | Analytical, creative and practical |
| **J. P. Das** | PASS: planning, attention, simultaneous and successive processing |

Convergent thinking looks for the one right answer. **Divergent** thinking looks for many answers, and it is linked with creativity. A grandmother who solves family problems by experience shows crystallised ability.

### The four stages of a new idea
Wallas described how a creative idea comes. First **preparation**: you work on the problem. Then **incubation**: you leave it alone. Then **illumination**: the idea arrives, perhaps in the bath. Last **verification**: you check whether it is right.

:::widget sort
{
  "prompt": "Match each concept to its area.",
  "buckets": ["Attention and perception", "Memory", "Intelligence"],
  "items": [
    { "text": "Attenuation model", "bucket": 0 },
    { "text": "Episodic buffer", "bucket": 1 },
    { "text": "PASS model", "bucket": 2 },
    { "text": "Signal detection theory", "bucket": 0 },
    { "text": "Retroactive interference", "bucket": 1 },
    { "text": "Fluid versus crystallised", "bucket": 2 },
    { "text": "Weber's law", "bucket": 0 },
    { "text": "Savings method", "bucket": 1, "why": "Ebbinghaus measured how much faster relearning was." }
  ]
}
:::

### What comes first in an emotion?
You meet a snake on the path. Four theories disagree about the order.

- **James-Lange**: the body reacts first, and we feel the emotion because we notice it. "We are afraid because we tremble."
- **Cannon-Bard**: the body and the feeling start at the same time.
- **Schachter-Singer**: arousal plus the name you give it. This is the **two-factor** theory.
- **Lazarus**: first you judge what the event means for you. The judging is called [[appraisal = judging what an event means for you and whether you can cope with it]].

Lazarus explained stress in the same way. Stress comes from how you judge the demand and your means to meet it, and not from the event alone.

The **Yerkes-Dodson law** joins arousal to performance. Performance is best at a middle level, and that level is lower for hard tasks. See [[emotion and thinking -> motivation-emotion/2.5]].

### Four names in development
| Who | What grows, and the word to know |
|---|---|
| **Piaget** | Thinking, in stages. **Conservation**: the amount stays the same when only the shape changes |
| **Vygotsky** | Thinking, through others. **Zone of proximal development**: what a child can do with help |
| **Kohlberg** | Moral reasoning. The highest level, **post-conventional**, rests on principles |
| **Erikson** | The self, through eight crises across life |

Below Kohlberg's highest level lie the **pre-conventional**, which looks at punishment and gain, and the **conventional**, which looks at approval and law.

### Erikson's eight crises in order
Adolescence is the fifth, with its question "who am I?". Erikson called it identity or role confusion. Place the ends first, then the middle.

:::widget timeline
{
 "prompt": "Arrange Erikson's psychosocial stages in order, from infancy to old age.",
 "events": [
  {
   "label": "Trust or mistrust",
   "when": "infancy"
  },
  {
   "label": "Autonomy or shame and doubt",
   "when": "toddler"
  },
  {
   "label": "Initiative or guilt",
   "when": "preschool"
  },
  {
   "label": "Industry or inferiority",
   "when": "school age"
  },
  {
   "label": "Identity or role confusion",
   "when": "adolescence"
  },
  {
   "label": "Intimacy or isolation",
   "when": "young adulthood"
  },
  {
   "label": "Generativity or stagnation",
   "when": "middle adulthood"
  },
  {
   "label": "Integrity or despair",
   "when": "late adulthood"
  }
 ],
 "why": "A quick check: the first four match Freud's oral, anal, phallic and latency periods; identity sits at adolescence; the last three cover adult life, which Freud's scheme did not."
}
:::

:::mcq
Q: Weber's law states that the just-noticeable difference is:
- A fixed amount that stays the same for all stimuli
- *A constant proportion of the original stimulus intensity
- Equal to the absolute threshold for that one sense
- Unrelated to stimulus size, and different each time
> The step you just notice is a constant share of the starting strength. If it were a fixed amount, one candle would be as clear in a bright hall as in a dark room. The absolute threshold is the faintest thing you can detect at all. The law ties the step to stimulus size, so it is not unrelated.

Q: Signal detection theory separates sensitivity from:
- Attention to the signal
- *Response bias (criterion)
- Memory for the signal
- Motivation to do well only
> The theory separates how well you detect from how ready you are to say yes, which is response bias. Attention and memory are other processes. Motivation can shift the criterion, but it is not the second measure itself.

Q: Treisman's model of attention proposes that unattended messages are:
- Completely blocked by an early filter
- *Attenuated (weakened) rather than blocked
- Processed fully, up to their meaning
- Stored in long-term memory unnoticed
> Treisman said that ignored messages are turned down. Completely blocked is nearer to Broadbent's filter. Processed fully is the late-selection view. Nobody claimed that ignored messages go straight into long-term memory.

Q: The component added to Baddeley and Hitch's working memory model in 2000 was the:
- Phonological loop
- Visuospatial sketchpad
- Central executive
- *Episodic buffer
> The episodic buffer came in 2000 and joins the parts with long-term memory. The phonological loop, the sketchpad and the central executive were in the first model.

Q: New learning interfering with recall of older information is:
- Proactive interference
- *Retroactive interference
- Decay of the memory trace
- Motivated forgetting
> New learning that disturbs the old is retroactive interference. Proactive interference is the old disturbing the new. Decay is fading with time. Motivated forgetting is pushing away something painful.

Q: Match List I (theorist) with List II (concept). A. Vygotsky B. Piaget C. Kohlberg D. Erikson. i. Zone of proximal development ii. Conservation iii. Post-conventional morality iv. Identity versus role confusion.
- A-ii, B-i, C-iv, D-iii
- *A-i, B-ii, C-iii, D-iv
- A-iii, B-iv, C-i, D-ii
- A-iv, B-iii, C-ii, D-i
> Vygotsky has the zone of proximal development, Piaget conservation, Kohlberg post-conventional morality and Erikson identity. The option beginning A-ii swaps Vygotsky and Piaget. The options beginning A-iii and A-iv give all four theorists a wrong idea.

Q: Arrange Wallas's stages of creativity in order.
- Illumination, preparation, verification, incubation
- *Preparation, incubation, illumination, verification
- Incubation, preparation, verification, illumination
- Verification, illumination, incubation, preparation
> You prepare, leave it, get the idea, and then check it. The order that starts with illumination puts the idea before the work. The one that starts with incubation rests before anything was done. The one that starts with verification checks an idea that does not exist yet.

Q: The PASS theory of intelligence was proposed by:
- Howard Gardner at Harvard
- *J. P. Das and colleagues
- Robert Sternberg at Yale
- Raymond Cattell and Horn
> J. P. Das and his colleagues built PASS on the work of Luria. Gardner proposed multiple intelligences. Sternberg proposed the triarchic theory. Raymond Cattell separated fluid from crystallised ability.

Q: Crystallised intelligence refers to:
- Speed of solving novel problems without any help
- *Knowledge and skills built up through experience
- Musical ability, such as pitch, rhythm and melody
- Emotional understanding of oneself and of others
> Crystallised intelligence is knowledge and skill gathered by experience. Speed in solving new problems is fluid. Musical ability is one of Gardner's intelligences. Emotional understanding belongs to emotional intelligence.

Q: Damage to Broca's area typically produces:
- Fluent speech that makes little sense, with poor comprehension
- *Non-fluent, effortful speech with relatively preserved comprehension
- Loss of vision in one half of the visual field, with normal speech
- Inability to recognise faces, although sight and speech are normal
> Broca's area gives slow, effortful speech with understanding mostly kept. Fluent speech with poor understanding is Wernicke's area. Loss of vision comes from the back of the brain. Not recognising faces comes from damage lower down, between vision and memory.

Q: The Schachter-Singer theory says emotion depends on:
- Bodily arousal alone, which differs for each emotion
- Thalamic signals alone, sent to the body and cortex
- *Physiological arousal plus a cognitive label for it
- Facial expression alone, which the brain then reads
> Emotion needs arousal and a name for it. Bodily arousal alone is close to James and Lange. Thalamic signals belong to Cannon and Bard. Facial expression alone is the facial feedback idea.

Q: According to the Yerkes-Dodson law, performance on a complex task is best at:
- Very low arousal
- *Moderate arousal
- Very high arousal
- Any level of arousal
> A complex task goes best at a moderate level. Very low arousal leaves you dull. Very high arousal narrows attention. If any level would do, the curve would be flat, and it is not.

Q: Asha moved from Hindi to English medium. In her English essays she keeps putting the verb at the end, as in Hindi. Which kind of interference is this?
- Retroactive, because the English rules are disturbing her Hindi
- *Proactive, because the older language disturbs the newer one
- Decay, because she has not used her English for a long time
- Motivated forgetting, because English lessons make her anxious
> The old habit works forward into the new language, which is proactive. It would be retroactive if her Hindi were getting worse. Decay would be a loss through time, and she uses English daily. Motivated forgetting pushes away painful material, and word order is not that.
:::

## 2.4 Practice set C: personality, social psychology and testing [core][beginner]
The last set moved inside one mind. This one asks how people differ from each other, how they act among others, and how we measure them. Learn each classic study as a small story, and its name will stay.

### Traits: three, five or sixteen
A [[trait = a lasting way in which a person tends to think, feel and act]] is a scale on which everybody has a place. Theorists disagreed on how many we need.

- **Cattell** found sixteen, and measured them with the **16PF**.
- **Eysenck** used three: **p**sychoticism, **e**xtraversion and **n**euroticism, or PEN.
- The **Big Five** are openness, conscientiousness, extraversion, agreeableness and neuroticism, or OCEAN.

**Conscientiousness** is the one exams like most. It means being organised, dependable and working towards goals. [[The Big Five in full -> personality-theories/1.4]] shows what each foretells.

### Maslow and Bandura
**Maslow** put human needs in order. The top is **self-actualisation**, which means becoming what one is able to be.

:::widget layers
{
  "title": "Maslow's hierarchy, as examiners ask it",
  "shape": "pyramid",
  "layers": [
    { "label": "Self-actualisation", "detail": "Becoming what one can be. Maslow's self-actualisers showed acceptance, spontaneity, problem-centring and peak experiences. Self-transcendence was added in his later writing." },
    { "label": "Esteem", "detail": "Respect from others and self-respect: competence, recognition." },
    { "label": "Love and belonging", "detail": "Friendship, family, intimacy, being part of a group." },
    { "label": "Safety", "detail": "Security, stability, freedom from fear." },
    { "label": "Physiological", "detail": "Food, water, sleep, warmth. The lower four are deficiency needs; the top is a growth need." }
  ],
  "caption": "For evaluation marks: needs are broadly universal, but research does not support a strict order, and the ordering reflects individualistic values."
}
:::

**Bandura** asked what shapes behaviour, and answered that three things shape each other. A shy boy avoids debates. So he gets no practice, and the class stops asking him. That makes him shyer. Person, behaviour and environment act on one another, and Bandura called this **reciprocal determinism**.

### Why did he do that?
We explain behaviour all day. The search for a cause is called [[attribution = deciding what caused a person's behaviour, something in the person or something in the situation]].

**Kelley** said that we use three clues. Take Ravi, who laughs at a comedian. Do others laugh too? That is **consensus**. Does Ravi laugh only at this one? That is **distinctiveness**. Does he laugh every time? That is **consistency**. If all three are high, the cause is outside Ravi: the comedian is funny.

In real life we are less careful. We blame the person and forget the situation. "He is late because he is lazy", we say, and never think of the flooded road. This is the **fundamental attribution error**.

### When actions change attitudes
Students did a very dull task. Then they were paid either 1 dollar or 20 dollars to tell the next person that it was fun. Later, who liked the task better? Those with 1 dollar.

Twenty dollars is a good reason for a lie. One dollar is not. So these students felt a strain between "I said it was fun" and "it was dull", and they removed it by coming to like the task. Festinger called the strain [[cognitive dissonance = the discomfort of holding two thoughts that do not fit together, which pushes us to change one]]. [[Dissonance in full -> social/2.1]] has more.

### Going along with the group
In **Asch's** study people judged the length of lines, while the others in the room, all actors, gave the same wrong answer. Guess how often people went along.

:::widget experiment
{
 "title": "Asch: how big must a majority be?",
 "question": "Participants judged which line matched a standard, after others (all actors) gave a clearly wrong answer. On what share of these trials did people go along with the wrong answer?",
 "unit": "%",
 "conditions": [
  {
   "label": "Alone, no group (control)",
   "value": 1,
   "note": "Errors under 1%: the task is easy."
  },
  {
   "label": "One actor giving the wrong answer",
   "value": 4
  },
  {
   "label": "Two actors",
   "value": 14
  },
  {
   "label": "Three actors",
   "value": 32
  },
  {
   "label": "A unanimous group of seven to nine",
   "value": 37,
   "note": "The famous figure: about a third of trials."
  },
  {
   "label": "Same group, but one partner gives the right answer",
   "value": 6,
   "note": "One ally breaks the pressure."
  }
 ],
 "why": "Conformity rises steeply up to three people, then levels off, and collapses when unanimity is broken. Most participants conformed at least once, but most answers overall were still correct."
}
:::

That is **conformity**, which means yielding to a group. **Milgram** studied something else: **obedience**, which means doing what a person in authority orders. In his basic study about two in three people went on to the highest shock on the machine. The shocks were not real, but they did not know that.

**Zimbardo's** prison study is still asked. Know its claim, that roles change people, and know that its methods are now heavily criticised.

### When nobody helps
**Latané and Darley** asked why a crowd may watch and do nothing.

:::widget experiment
{
 "title": "Darley and Latane: the bystander effect",
 "question": "Students in separate booths heard another student apparently having a seizure over an intercom. What share went for help before the seizure ended?",
 "unit": "%",
 "conditions": [
  {
   "label": "Believed they were the only listener",
   "value": 85
  },
  {
   "label": "Believed one other person could hear",
   "value": 62
  },
  {
   "label": "Believed four others could hear",
   "value": 31
  }
 ],
 "why": "The more bystanders a person believes are present, the less likely and slower they are to help: diffusion of responsibility. Those who did not help were not callous; most were visibly anxious and conflicted."
}
:::

Each person feels less responsible when others could act too. This is the [[bystander effect = a person is less likely to help when others are present]]. If you ever need help, point to one person: "You in the blue shirt, call the ambulance."

### Groups that think badly
- **Groupthink**: a close group wants to agree so much that nobody voices a doubt. Janis described it.
- **Social loafing**: people work less hard in a group than alone, as in many a group project.
- **Superordinate goals**: goals that two hostile groups can reach only together. In **Sherif's** Robbers Cave camp, contact alone did not end the fighting between two groups of boys. Working together on a shared problem did.

### Indian names worth marks
| Who | Known for |
|---|---|
| **Durganand Sinha** | A psychology rooted in Indian life |
| **Janak Pandey** | Social psychology and its surveys in India |
| **Udai Pareek** | Work and organisations, human resource development |
| **J. P. Das** | The PASS theory of intelligence |

[[The pioneers of Indian psychology -> foundations/3.2]] tells you who they were.

### Which ruler is it?
A raw mark means little until you know the average and the spread. **Standard scores** fix both, so marks from different tests can be compared.

A **z-score** has an average of 0 and a standard deviation of 1. A **T-score** has 50 and 10. A **Wechsler IQ** has 100 and 15.

:::widget sort
{
  "prompt": "Which standard score is it?",
  "buckets": ["Mean 100, SD 15", "Mean 50, SD 10", "Mean 0, SD 1"],
  "items": [
    { "text": "Wechsler IQ", "bucket": 0 },
    { "text": "T-score", "bucket": 1 },
    { "text": "z-score", "bucket": 2 },
    { "text": "MMPI-2 clinical scale scores", "bucket": 1, "why": "MMPI scales are reported as T-scores." }
  ]
}
:::

### Is it a good question?
**Item analysis** checks each question of a test. The **difficulty index**, written p, is the share of people who got it right. So a high p means an **easy** item, which is the opposite of what the name suggests. The **discrimination index** asks whether strong students got it right more often than weak ones.

### Tests made for India
**MISIC** is Malin's Indian version of the Wechsler scale for children. The **Bhatia Battery**, by C. M. Bhatia, is a **performance test**: you do tasks with your hands, such as copying patterns with blocks. It was made for people who may not read. [[Intelligence tests and their Indian versions -> assessment/2.2]] lists the others.

:::mcq
Q: The Big Five factor that describes organised, dependable and goal-directed behaviour is:
- Openness to experience
- *Conscientiousness
- Agreeableness
- Neuroticism
> Conscientiousness is being organised, dependable and goal-directed. Openness is curiosity and imagination. Agreeableness is warmth towards others. Neuroticism is a tendency to worry and low mood.

Q: Eysenck's three-factor model includes:
- Openness, conscientiousness, agreeableness
- *Psychoticism, extraversion, neuroticism
- Id, ego, superego
- Warmth, reasoning, dominance
> Eysenck's three are psychoticism, extraversion and neuroticism. Openness, conscientiousness and agreeableness come from the Big Five. Id, ego and superego are Freud's. Warmth, reasoning and dominance are among Cattell's sixteen.

Q: Bandura's reciprocal determinism describes interaction between:
- Id, ego and superego, in conflict
- *Person, behaviour and environment
- Genes, hormones and the brain
- Stimulus and response only
> Person, behaviour and environment shape each other. Id, ego and superego are parts of Freud's model. Genes and hormones are biology alone. Stimulus and response only is the older behaviourist view that Bandura went beyond.

Q: In Kelley's covariation model, high consensus, high distinctiveness and high consistency lead to attributing behaviour to:
- The person's own character
- *The situation or stimulus
- Chance on that one day
- Luck only, good or bad
> If everyone reacts so, only to this thing and every time, the cause lies in the situation or the thing itself. The person would be the cause if consensus and distinctiveness were low. Chance or luck would show as low consistency.

Q: People's tendency to over-explain others' behaviour by personality and under-weight the situation is the:
- Actor-observer bias
- *Fundamental attribution error
- Self-serving attribution bias
- False consensus effect
> We see the person and overlook the situation, which is the fundamental attribution error. The actor-observer bias compares how we explain ourselves and others. The self-serving bias takes credit for success. False consensus is believing that others think as we do.

Q: Festinger and Carlsmith's study ($1 versus $20 for lying that a task was interesting) supports:
- Social learning theory
- *Cognitive dissonance theory
- Drive reduction theory
- Self-perception only
> The small payment left a strain, and people removed it by changing their attitude, which is cognitive dissonance. Social learning is learning by watching. Drive reduction is about bodily needs. Self-perception is a rival explanation, not the theory the study was built to test.

Q: The bystander effect was first studied systematically by:
- Solomon Asch
- Stanley Milgram
- *Latané and Darley
- Muzafer Sherif
> Latané and Darley began the experiments on bystanders. Asch studied conformity. Milgram studied obedience. Sherif studied conflict between groups.

Q: Janis described the faulty decision-making of cohesive groups as:
- Social loafing
- Group polarisation
- *Groupthink
- Deindividuation
> Groupthink is the wish to agree pushing out doubt. Social loafing is working less in a group. Polarisation is a group moving to a more extreme view. Deindividuation is losing the sense of oneself in a crowd.

Q: Sherif's Robbers Cave study showed that intergroup hostility can be reduced by:
- Mere contact, such as eating together
- *Superordinate goals requiring cooperation
- Competition for prizes between the groups
- Separation of the groups for a few weeks
> Goals that both groups needed made them work together. Mere contact, such as eating in one hall, led to more fights. Competition had created the hostility. Separation keeps the peace for a time and changes nothing.

Q: T-scores have a mean and standard deviation of:
- 100 and 15
- *50 and 10
- 0 and 1
- 5 and 2
> T-scores use 50 and 10. The pair 100 and 15 belongs to Wechsler IQ. The pair 0 and 1 belongs to z-scores. The pair 5 and 2 belongs to stanines, a nine-step scale.

Q: In item analysis, the difficulty index (p) of an item is:
- The correlation of the item with the total score
- *The proportion of test-takers answering it correctly
- The number of options that the item offers
- The time taken by an average person to answer it
> The difficulty index is the share of people who answered correctly. The correlation with the total score is a measure of discrimination. The number of options and the time taken are not used for it.

Q: Which is an Indian adaptation of the Wechsler intelligence scale for children?
- Raven's Progressive Matrices in the coloured form
- *Malin's Intelligence Scale for Indian Children (MISIC)
- Thematic Apperception Test in its Indian version
- MMPI in its Hindi translation for young people
> MISIC is Malin's adaptation of the Wechsler scale for children. Raven's matrices are a non-verbal test from Britain. The Thematic Apperception Test uses pictures and stories. The MMPI measures personality and symptoms in adults.

Q: The Bhatia Battery is a:
- Projective personality test with unclear pictures
- *Performance test of intelligence developed in India
- Depression rating scale for use in Indian languages
- Neuropsychological battery for dementia only
> The Bhatia Battery is a performance test of intelligence made in India. It asks for tasks and not for stories, so it is not projective. It does not rate depression. It was not made for dementia.

Q: At a hostel meeting everyone praises a plan for a night trek. Nikhil thinks it is unsafe but says nothing, because the group is so united. What is this closest to?
- Social loafing, because he puts in less effort than he could
- Obedience, because he follows an order from an authority
- The bystander effect, because others in the room could speak
- *Groupthink, because the wish to agree silences his doubt
> A close group that wants to agree has silenced a real doubt, which is groupthink. He is not working less, so it is not loafing. Nobody gave an order, so it is not obedience. The bystander effect is about not helping in an emergency.
:::

## 2.5 Level check · Beginner [core][beginner]
Score 80 percent or more to open the Advanced level.

:::mcq
Q: Which test compares means of two independent groups with normally distributed data?
- Paired t-test
- *Independent samples t-test
- Chi-square goodness of fit
- Wilcoxon signed-rank
> Two separate groups and numbers on a normal curve need the independent samples t-test. The paired t-test is for the same people twice. Chi-square is for counts. Wilcoxon signed-rank is for two related sets of ranks.

Q: The non-parametric equivalent of the paired t-test is:
- Mann-Whitney U test
- *Wilcoxon signed-rank test
- Kruskal-Wallis test
- Pearson's r correlation
> Wilcoxon signed-rank does the paired job with ranks. Mann-Whitney U is for two separate groups. Kruskal-Wallis is for three or more separate groups. Pearson's r measures a link and not a difference.

Q: Test-retest reliability measures:
- Agreement between raters
- *Stability of scores over time
- Item homogeneity in one test
- Construct validity of a test
> The same test on two occasions shows whether scores are stable over time. Agreement between raters is inter-rater reliability. Item homogeneity is internal consistency. Construct validity is about what the test measures.

Q: A Type II error is:
- Rejecting a true null
- *Failing to reject a false null
- A calculation mistake in the data
- Using the wrong test by mistake
> A Type II error misses an effect that is there. Rejecting a true null is Type I. A calculation mistake and using the wrong test are blunders by the researcher, not these two errors.

Q: A test that predicts later job performance shows:
- Face validity, as it looks right
- Content validity of its items
- *Predictive (criterion) validity
- Internal consistency of items
> The score foretells something later, which is predictive validity, one kind of criterion validity. Face validity is only how the test looks. Content validity is how well the items cover the subject. Internal consistency is a kind of reliability.

Q: Broadbent's model of attention is a:
- Late selection model
- *Early selection filter model
- Attenuation model
- Feature integration model
> Broadbent's filter works early, before meaning. Late selection is the view of Deutsch and Deutsch. The attenuation model is Treisman's, where ignored messages are turned down. Feature integration is Treisman's account of how we search.

Q: Old learning interfering with new learning is:
- *Proactive interference
- Retroactive interference
- Repression
- Decay
> Old learning reaching forward is proactive interference. Retroactive is the new disturbing the old. Repression keeps painful material out of awareness. Decay is fading with time.

Q: The concept of the zone of proximal development belongs to:
- Piaget
- *Vygotsky
- Bruner
- Erikson
> The zone of proximal development is Vygotsky's. Piaget described stages that a child builds alone. Bruner wrote about scaffolding, which grew from Vygotsky's idea. Erikson described crises of the self.

Q: Sternberg's triarchic theory includes analytical, creative and:
- Musical intelligence
- *Practical intelligence
- Emotional intelligence
- Fluid intelligence
> Sternberg's three are analytical, creative and practical. Musical intelligence is Gardner's. Emotional intelligence comes from Salovey and Mayer. Fluid intelligence is Cattell's.

Q: Damage to Wernicke's area typically causes:
- Non-fluent, effortful speech with good comprehension
- *Fluent but meaningless speech with poor comprehension
- Blindness in one half of the visual field
- Paralysis of the opposite arm and lower face
> Wernicke's area gives speech that flows but means little, with poor understanding. Non-fluent speech points to Broca's area. Blindness and paralysis come from the visual and the movement areas.

Q: The James-Lange theory holds that:
- Emotion and arousal occur simultaneously and separately
- *We feel emotion because we perceive our bodily changes
- Cognition alone produces emotion, without the body
- Emotion comes from the thalamus, which alerts the cortex
> We feel the emotion because we notice the body's change. Emotion and arousal at the same time is Cannon and Bard. Cognition alone leaves out the body. The thalamus also belongs to Cannon and Bard.

Q: Cattell's personality test is the:
- MMPI
- *16PF
- EPQ
- TAT
> The 16PF measures Cattell's sixteen factors. The MMPI measures symptoms and personality in clinics. The EPQ is Eysenck's. The TAT asks for stories about pictures.

Q: When people put in less effort in a group than alone, this is:
- Social facilitation
- *Social loafing
- Groupthink
- Conformity
> Putting in less effort in a group is social loafing. Social facilitation is doing an easy task better when watched. Groupthink is about bad decisions. Conformity is yielding to the group's view.

Q: Milgram's studies are mainly about:
- Conformity to group norms
- *Obedience to authority
- Bystander apathy
- Attitude change
> Milgram studied obedience to a person in authority. Conformity to a group was Asch's subject. Bystander apathy was studied by Latané and Darley. Attitude change was Festinger's.

Q: Wechsler IQ scores have a mean of:
- 50
- *100
- 0
- 500
> Wechsler IQ has a mean of 100. A mean of 50 belongs to T-scores, and 0 to z-scores. A mean of 500 is used by some large entrance tests abroad.
:::
`;
