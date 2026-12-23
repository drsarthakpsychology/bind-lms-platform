/* Module · Thinking, language, intelligence and creativity, Part II (Beginner level: thinking and language). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part II · Beginner: thinking, deciding and language

## 2.1 Concepts and categories [core][beginner]
In 1.1 concepts were one of the building blocks of thought. Look closer now. You see an animal you have never met, call it a dog, and at once you know that it may bark and bite. A concept lets you use old knowledge on a new thing.

But what exactly is stored in your mind under "dog"? There are four answers.

### A definition, or a best example?
The **classical view** says that a concept is a definition. A triangle is a closed figure with three straight sides. Whatever fits is in, whatever does not is out.

This works for triangles and fails for daily life. Try to find one feature that all games share. Cricket, chess and a child throwing a ball alone have only a [[family resemblance = members of a group being alike in overlapping ways, with no single feature that all share]], as **Ludwig Wittgenstein** put it.

In the 1970s **Eleanor Rosch** offered the **prototype view**. We store a [[prototype = the average or best example of a category]], and judge new things by how close they come. This explains [[typicality effects = typical members of a category being recognised faster than unusual ones]]. "A sparrow is a bird" is agreed to faster than "a penguin is a bird".

### Many cases, or a theory?
The **exemplar view** says that there is no average in the mind. You store the many dogs you have met, and compare a new animal with all of them. That explains how you know that some dogs are tiny. It asks a lot of memory.

The **theory-based view** says that a concept is part of how we explain the world. If a doctor painted a white stripe on a raccoon so that it looked like a skunk, what is it? Even children of about ten say "still a raccoon". What it is **inside** counts, not its looks.

:::widget flow
{
 "title": "Four views of how concepts are stored",
 "layout": "tree",
 "nodes": [
  {
   "id": "c",
   "label": "A concept is"
  },
  {
   "id": "cl",
   "label": "A definition",
   "parent": "c",
   "detail": "Classical view: necessary and sufficient features. Fits triangles, not birds."
  },
  {
   "id": "pr",
   "label": "A best example",
   "parent": "c",
   "detail": "Prototype view: an average; explains why a sparrow feels more 'bird' than a penguin."
  },
  {
   "id": "ex",
   "label": "Many remembered cases",
   "parent": "c",
   "detail": "Exemplar view: every member you have met; captures variety."
  },
  {
   "id": "th",
   "label": "Part of a theory",
   "parent": "c",
   "detail": "Knowledge view: what makes something what it is 'inside'."
  }
 ]
}
:::

### The level we think at
You see a thing with four legs and a back. You say "chair", not "furniture", and not "kitchen chair". Rosch found that one level comes first.

- **Superordinate**: furniture, vehicle, fruit. Wide, with little in common to picture.
- **Basic level**: chair, car, mango. Children learn these names first, and we use them most.
- **Subordinate**: kitchen chair, Alphonso mango. Fine detail.

Experts move down. A mango farmer thinks first of the variety.

:::widget sort
{
  "prompt": "Superordinate, basic or subordinate level?",
  "buckets": ["Superordinate", "Basic level", "Subordinate"],
  "items": [
    { "text": "Musical instrument", "bucket": 0 },
    { "text": "Tabla", "bucket": 1 },
    { "text": "Banarasi tabla with a brass bayan", "bucket": 2 },
    { "text": "Clothing", "bucket": 0 },
    { "text": "Saree", "bucket": 1 },
    { "text": "Kanjeevaram silk saree", "bucket": 2 }
  ]
}
:::

### How people discover a concept
**Clark Hull** taught people made-up names for Chinese characters. Those that shared a hidden part shared a name. People began to name new characters correctly and could not say why. So concepts can be learned **implicitly**, without knowing the rule.

**Jerome Bruner**, **Jacqueline Goodnow** and **George Austin** let people discover a rule, such as "two red figures", by choosing cards and hearing yes or no. They saw four strategies.

- **Simultaneous scanning**: keep every possible rule in mind and cross them off. Perfect in theory, too heavy for memory.
- **Successive scanning**: test one rule at a time.
- **Conservative focusing**: start from a "yes" card and change **one** feature each time. Safe and efficient.
- **Focus gambling**: change **several** features at once. Fast if you are lucky.

### Why this matters for diagnosis
A diagnosis is a concept too. Students often learn the prototype and miss everyone who differs from it.

:::widget decide
{
  "scene": "A trainee in a Mysuru clinic is learning to recognise catatonia. Her supervisor wants her to be able to spot it in unusual presentations, such as an older woman with medical illness, not only the textbook young man with schizophrenia.",
  "ask": "Which teaching approach best builds a flexible concept?",
  "choices": [
    { "label": "Memorise a definition with a fixed list of features", "verdict": "ok", "outcome": "She can recite the criteria but misses a mild case on the medical ward.", "why": "A classical definition helps, but clinical concepts are fuzzy, and unusual members are missed if the concept is only a list." },
    { "label": "Show one perfect textbook case many times", "verdict": "harm", "outcome": "She builds a narrow prototype and dismisses atypical cases.", "why": "A single typical case leaves out the variability that real exemplars show." },
    { "label": "Combine the criteria with many varied examples, including atypical and borderline cases, and contrast them with look-alikes such as hypoactive delirium", "verdict": "best", "outcome": "She recognises catatonia in a medical inpatient and arranges a lorazepam challenge.", "why": "Varied exemplars plus contrasting non-examples build a concept that generalises: the exemplar and prototype views both predict this." }
  ]
}
:::

So learn the criteria, and then collect cases: typical, unusual and borderline ones. Put them next to their look-alikes. Think of [[catatonia -> psychosis/3.1]] in anyone who has stopped moving and speaking, whatever the diagnosis on the file.

:::recall
1. What is a prototype, and what effect supports prototype theory? || A best example or average of a category; typicality effects.
2. How does exemplar theory differ from prototype theory? || Exemplar theory stores many individual members rather than one abstract average.
3. Which category level is "basic", and why does it matter? || The middle level (chair, mango): named first, used most, most informative.
4. Name Bruner, Goodnow and Austin's four strategies. || Simultaneous scanning, successive scanning, conservative focusing, focus gambling.
:::

:::mcq
Q: People verify "A robin is a bird" faster than "An ostrich is a bird." This is best explained by:
- *Prototype theory
- The classical view of concepts
- Conservative focusing
- Functional fixedness
> A robin is close to the prototype of a bird, so the answer comes fast. On the classical view both fit the definition and should be equally fast. Conservative focusing is a way to discover a rule. Functional fixedness is about the use of objects.
:::

## 2.2 Reasoning: deduction and induction [core][beginner]
Concepts are the bricks. Reasoning puts them together to reach something new. There are two directions.

**Deductive reasoning** goes from general statements to a conclusion that **must** follow. All mammals breathe, a whale is a mammal, so a whale breathes. **Inductive reasoning** goes from cases to a general conclusion that is **probably** true. Every crow I have seen is black, so crows are black. One white crow is enough to spoil it.

### Valid is not the same as true
We judge a deduction by its [[validity = whether the conclusion must follow if the premises are taken as true]]. Validity asks only about the form. Take this: "All psychologists are doctors. Asha is a psychologist. So Asha is a doctor." The form is right, so it is **valid**. The first statement is false, so the conclusion need not be **true**.

An argument from cases is judged by its **strength**: how well do the cases support it?

:::widget sort
{"prompt": "Ignore whether each conclusion is true in real life. Is the argument valid?", "buckets": ["Valid", "Invalid"], "items": [{"text": "All mammals can fly. Cows are mammals. So cows can fly.", "bucket": 0, "why": "Valid: the conclusion follows. It is false only because the first premise is false."}, {"text": "All flowers need water. Roses need water. So roses are flowers.", "bucket": 1, "why": "Invalid: many things need water. The believable conclusion tempts people to accept it. This is belief bias."}, {"text": "No reptiles have fur. All snakes are reptiles. So no snakes have fur.", "bucket": 0, "why": "Valid, and true as well."}, {"text": "Some students are tired. Some tired people are hungry. So some students are hungry.", "bucket": 1, "why": "Invalid: the tired students and the hungry tired people may be different people."}, {"text": "All doctors are graduates. Rekha is not a graduate. So Rekha is not a doctor.", "bucket": 0, "why": "Valid: this is denying the consequent (modus tollens)."}, {"text": "All doctors are graduates. Rekha is a graduate. So Rekha is a doctor.", "bucket": 1, "why": "Invalid: affirming the consequent. Plenty of graduates are not doctors."}]}
:::

### Two traps in syllogisms
A [[syllogism = an argument with two statements and a conclusion that is said to follow from them]] looks simple and fools nearly everybody.

- **Belief bias**: we accept a conclusion because we believe it. "All flowers need water. Roses need water. So roses are flowers." It is true and it does **not** follow.
- **Atmosphere effect**: the word "some" or "not" in the statements makes a conclusion with "some" or "not" sound right.

### If P, then Q
Most rules in clinic have the form "if P, then Q". There are four ways to use them. Two are safe.

| Form | How it runs | Valid? |
|---|---|---|
| **Modus ponens** | P is so, therefore Q | Yes |
| **Modus tollens** | Q is not so, therefore not P | Yes, though many miss it |
| **Affirming the consequent** | Q is so, therefore P | **No** |
| **Denying the antecedent** | P is not so, therefore not Q | **No** |

:::widget flow
{
 "title": "If P, then Q: four ways to argue",
 "layout": "tree",
 "nodes": [
  {
   "id": "r",
   "label": "Rule: if P then Q"
  },
  {
   "id": "v",
   "label": "Valid",
   "parent": "r"
  },
  {
   "id": "i",
   "label": "Invalid",
   "parent": "r"
  },
  {
   "id": "mp",
   "label": "Modus ponens",
   "parent": "v",
   "detail": "P is true, so Q is true."
  },
  {
   "id": "mt",
   "label": "Modus tollens",
   "parent": "v",
   "detail": "Q is false, so P is false. Valid, but people often miss it (think of the 7 card)."
  },
  {
   "id": "ac",
   "label": "Affirming the consequent",
   "parent": "i",
   "detail": "Q is true, so P is true. Wrong: Q may have other causes."
  },
  {
   "id": "da",
   "label": "Denying the antecedent",
   "parent": "i",
   "detail": "P is false, so Q is false. Wrong: Q may happen anyway."
  }
 ]
}
:::

The third form is the most dangerous one for a clinician. "Panic gives a racing heart. She has a racing heart. So it is panic." Her thyroid may be the cause.

:::widget worked
{
  "title": "Checking conditional arguments",
  "steps": [
    { "q": "'If a patient has lithium toxicity, she will have a coarse tremor. Mrs Rao has a coarse tremor. So she has lithium toxicity.' Valid as logic?", "a": "Invalid: affirming the consequent. Tremor can have other causes (anxiety, thyrotoxicosis, valproate, caffeine). But invalid logic does not mean safe. If she takes lithium, a coarse tremor is a warning: contact the doctor at once, because the lithium level and kidney function must be checked the same day." },
    { "q": "'If it rained last night, the ground is wet. The ground is not wet. So it did not rain.' Valid?", "a": "Valid: modus tollens. If P had been true, Q would have to be true; Q is false, so P is false." },
    { "q": "'If a student studies, she will pass. Neha did not study. So she will fail.' Valid?", "a": "Invalid: denying the antecedent. She might pass for other reasons." }
  ],
  "yourTurn": [
    { "q": "'If a person has major depression, they have low mood or loss of interest. Ravi has neither low mood nor loss of interest. So Ravi does not have major depression.' Name the form and say whether it is valid.", "a": "Modus tollens: valid. Because one of these two core symptoms is required, their absence rules out a major depressive episode." }
  ]
}
:::

### Four cards
**Peter Wason** put four cards on a table: **E, K, 4, 7**. Each has a letter on one side and a number on the other. The rule is, "If there is a vowel on one side, there is an even number on the other." Which cards must you turn to test it? Decide first.

:::widget guess
{
  "prompt": "The right answer is E and 7. What percentage of university students choose exactly these two cards?",
  "min": 0,
  "max": 100,
  "unit": "%",
  "answer": [4, 15],
  "reveal": "Usually fewer than 10 percent. Most choose E alone, or E and 4. Turning 4 cannot disprove the rule (the rule says nothing about what is behind an even number); only 7 can, if it has a vowel. People look to confirm, not to falsify. But when the same logic is framed as a social rule ('If a person is drinking beer, they must be over 18', cards: beer, cola, 25 years, 16 years), about three-quarters solve it."
}
:::

You must turn E, since an odd number behind it breaks the rule. You must also turn 7, since a vowel behind it breaks the rule. Turning 4 can't break anything.

Why is the beer version so easy? Perhaps we have learned [[pragmatic reasoning schemas = learned rules for permission and duty that help us reason in social situations]]. Perhaps, as **Leda Cosmides** argued, humans evolved to detect cheats. Perhaps it is only more familiar. The matter is open.

### How do we reason at all?
**Mental logic** says that we carry rules like modus ponens in our heads. **Mental models**, the theory of **Philip Johnson-Laird**, says that we picture the situations that the statements allow. Then we check whether any picture goes against the conclusion. Errors come when we stop after the first picture. Problems that need more pictures are in fact harder.

### Looking for a no
Wason told people that 2, 4, 6 fits a rule. They could test other triples. Most tried 8, 10, 12 and heard "yes". They then said, "Even numbers going up by two." Wrong. The rule was **any rising numbers**. Few tried a triple such as 1, 7, 50, which would have shown their mistake.

This is [[confirmation bias = looking for facts that support an idea and overlooking those against it]] at work. A test that can only say yes teaches you nothing. Good science, and a good interview, ask for the "no". [[Hypotheses that can be shown false -> research-methods/1.3]] rest on this.

### An Indian way to reason
Indian philosophers built their own full theory of inference, long before modern logic. It asks for a reason **and** a familiar example.

:::example Indian logic: the five-step inference
The Nyaya school of Indian philosophy described **anumana** (inference) in five members, a structure taught for over two thousand years: (1) **pratijna**, the claim ("the hill has fire"); (2) **hetu**, the reason ("because it has smoke"); (3) **udaharana**, the example with the general rule ("wherever there is smoke there is fire, as in a kitchen"); (4) **upanaya**, application ("this hill has smoke of that kind"); (5) **nigamana**, the conclusion ("so the hill has fire"). It combines deduction with an inductive example. More on this is in [[Nyaya and the ways of knowing -> foundations/2.6]].
:::

:::recall
1. Distinguish validity from truth. || Validity: the conclusion follows from the premises. Truth: the premises and conclusion match reality.
2. Name the two valid and two invalid conditional forms. || Valid: modus ponens, modus tollens. Invalid: affirming the consequent, denying the antecedent.
3. Which cards must be turned in the abstract Wason task (E, K, 4, 7)? || E and 7.
4. What is belief bias? || Judging arguments by the believability of their conclusion rather than their logic.
5. What did the 2-4-6 task show? || People test hypotheses by seeking confirmation rather than disconfirmation.
:::

:::mcq
Q: "If the patient has a UTI, she will have a fever. She has a fever. So she has a UTI." This argument:
- Is valid by the rule of modus ponens
- Is valid by the rule of modus tollens
- *Commits the error of affirming the consequent
- Commits the error of denying the antecedent
> The argument goes from Q (fever) back to P (UTI), which is affirming the consequent. Modus ponens would start from the UTI. Modus tollens would start from no fever. Denying the antecedent would start from no UTI.

Q: The mental models theory explains reasoning errors mainly by:
- A lack of formal logic rules in the mind
- *Failing to build every possible model
- Emotional interference with working memory
- Poor vocabulary for logical terms
> We stop before building every possible model, and miss the one that breaks the conclusion. Lacking formal rules is what a mental logic theorist would discuss. Emotion can disturb reasoning, but it is not the core of this theory. Poor vocabulary is not its explanation either.
:::

## 2.3 Problem solving: from insight to search [core][beginner]
Section 1.2 gave you the obstacles: mental set and functional fixedness. This section gives the great theories. The first says that solving is **seeing differently**. The second says that it is **searching**.

### Gestalt: see it differently
For the Gestalt psychologists a problem is solved by [[restructuring = seeing the parts of a problem in a new relation to each other]]. **Max Wertheimer** separated two kinds of thinking. **Productive** thinking grasps the structure, so you can solve new versions as well. **Reproductive** thinking repeats what worked before. A student who understands why a formula works has the first. One who learned it by heart has the second.

**Norman Maier** hung two strings from a ceiling, too far apart to hold both. The answer was to tie pliers to one and let it swing. When he brushed against a string "by accident", many people solved it. Few knew where the idea had come from.

### Mental set: the water jars
**Abraham Luchins** asked people to measure water with three jars. Jar A holds 21, B holds 127, C holds 3. Get exactly 100. The way is B minus A minus C twice. Five problems in a row went like this. Then came one that also had a very short way.

:::widget reveal
{
  "prompt": "Predict what most people did on the critical problem, and what happened on a later problem that could be solved only by the simple method.",
  "answer": "Most kept using the long method (B minus A minus 2C) when A minus C would do, and many failed the problem that the long method could not solve, even though it was easy. People who had not done the training problems found the simple solution at once. This rigidity is called mental set, or Einstellung. When Luchins simply wrote 'Don't be blind!' on the paper, about half of the trained group broke the set."
}
:::

### Newell and Simon: search
**Allen Newell** and **Herbert Simon** saw solving as a walk through a [[problem space = all the states a problem can be in, and the moves that lead from one to another]]. You begin in an **initial state**, want to reach a **goal state**, and have **operators**, the moves that are allowed.

A computer could try every move. People can't, so they use heuristics:

- **Means-ends analysis**: find the biggest gap between now and the goal, and reduce it. If you can't yet, make that your next, smaller goal.
- **Hill climbing**: always take the step that brings you nearer.
- **Working backwards**: start at the goal, as in a maze.
- **Analogy**: use the answer to a similar problem.

:::widget flow
{
 "title": "Means-ends analysis",
 "layout": "cycle",
 "nodes": [
  {
   "id": "c",
   "label": "Compare",
   "detail": "Find the biggest difference between where you are now and the goal."
  },
  {
   "id": "o",
   "label": "Choose an operator",
   "detail": "Pick a move that reduces that difference."
  },
  {
   "id": "s",
   "label": "Set a sub-goal",
   "detail": "If the move cannot be made yet, the new goal is to make it possible."
  },
  {
   "id": "a",
   "label": "Apply and check",
   "detail": "Make the move and compare again, until no difference remains."
  }
 ],
 "caption": "Newell and Simon's General Problem Solver ran this loop."
}
:::

### When nearer is not better
Hill climbing can trap you. In fog you climb until every step leads down, and you are on a small hill beside the mountain. Some problems need a step away from the goal first.

:::widget guess
{
  "prompt": "The Tower of Hanoi: move a stack of three discs, one at a time, from the left peg to the right peg, never putting a bigger disc on a smaller one. What is the minimum number of moves?",
  "min": 3,
  "max": 15,
  "unit": "moves",
  "answer": [7, 7],
  "reveal": "Seven. In general, the minimum is 2 raised to the number of discs, minus 1 (15 moves for four discs, 31 for five). Solving it needs a sub-goal (get the two smaller discs out of the way first) that moves you temporarily away from the goal, which is why hill climbing fails. Tower tests (Tower of London) are used to assess planning in frontal lobe damage."
}
:::

For any number of discs the fewest moves are 2 raised to that number, minus 1.

In treatment too, things may get harder before they get better. A person in [[exposure therapy -> anxiety/3.1]] first feels more fear.

### Using one answer for another problem
**Karl Duncker** asked this. A tumour can be destroyed by strong rays, but strong rays also harm healthy tissue on the way. What can the doctor do? The answer is many weak rays from different sides that meet at the tumour.

**Mary Gick** and **Keith Holyoak** first told people a story. A general split his army into small groups, which came by many roads and met at the fortress.

:::widget guess
{
  "prompt": "Without the story, about 10 percent solve the radiation problem (use several weak rays converging on the tumour). With the fortress story read first AND a hint that it might help, what percentage solve it?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [65, 85],
  "reveal": "About three-quarters. But without the hint, only about 30 percent spontaneously used the story. People tend to notice surface similarity (both about medicine), not deep structural similarity (both about converging forces). Teaching with several varied analogies, and asking students to compare them, improves transfer."
}
:::

People notice what is alike on the **surface**. They miss what is alike in **structure**. So when you study, compare two different cases and ask what is the same underneath.

### What experts have
Chess masters looked at a real game for five seconds and then rebuilt it far better than beginners. With pieces placed at random, the advantage nearly vanished. **William Chase** and **Herbert Simon** concluded that masters do not have better memories. They have thousands of stored [[chunks = groups of items that are remembered as one meaningful unit]].

:::widget compare
{"title": "How a novice and an expert see the same problem", "a": {"label": "Novice", "points": ["Sorts problems by surface features ('it has a pulley')", "Recalls few pieces from a real chess position", "Works backwards from the goal, step by step", "Holds every detail in working memory", "Slow, effortful, easily overloaded"], "summary": "The novice sees many separate details and has to reason through each one."}, "b": {"label": "Expert", "points": ["Sorts problems by deep principle ('conservation of energy')", "Recalls whole meaningful chunks, but no better for random positions", "Works forwards from a recognised pattern", "Uses large, well-organised knowledge in long-term memory", "Fast, and spots what matters first"], "summary": "Expertise is mostly organised, domain-specific knowledge, built by years of practice. It does not transfer well to other fields."}}
:::

**K. Anders Ericsson** stressed **deliberate practice**: effortful work on your weak points, with feedback. It matters. It is not everything. In one large review it explained about 12 percent of the differences between people.

### Leaving it alone for a while
[[Incubation = a break from a problem after which the solution comes more easily]] helps a little, mostly in creative problems with many good answers. Rest may be the reason, or forgetting a wrong approach. Some believe that the mind works on without our noticing.

:::recall
1. Contrast productive and reproductive thinking. || Productive: grasping the problem's structure. Reproductive: reusing old solutions.
2. What is means-ends analysis? || Reducing the largest difference between current and goal states, using sub-goals.
3. What is the minimum number of moves for an n-disc Tower of Hanoi? || 2 raised to n, minus 1.
4. What did Gick and Holyoak find about analogy? || People rarely use an analogy spontaneously unless given a hint, because they notice surface rather than structural similarity.
5. What did Chase and Simon's chess studies show? || Masters recall real positions far better than novices, but not random positions: expertise is stored chunks.
:::

:::mcq
Q: In Luchins' water-jar experiment, participants who kept using a long formula when a short one would work showed:
- Functional fixedness
- Means-ends analysis
- Incubation after a break
- *Einstellung (mental set)
> Keeping to the learned formula is Einstellung, or mental set. Functional fixedness is about the use of an object. Means-ends analysis reduces the gap to the goal. Incubation is a helpful break.

Q: A heuristic that always chooses the move bringing you closest to the goal, and can get stuck, is:
- Means-ends analysis
- Working backwards
- *Hill climbing
- An algorithm
> Hill climbing always moves nearer and can get stuck on a small hill. Means-ends analysis can set a smaller goal and step aside. Working backwards starts from the goal. An algorithm is sure to reach the answer.
:::

## 2.4 Decisions: heuristics and biases [core][beginner]
A problem has an answer to be found. A decision asks you to **choose**, often without knowing how things will turn out.

Two kinds of theory must be kept apart. A **normative** theory says how a perfectly rational person **should** choose. The main one is **expected utility**: weigh each result by its value and its chance, and take the best. A **descriptive** theory says how people **do** choose.

### Good enough is often good enough
You need a phone. Do you compare 300 models? No. You take the first one that fits your budget and needs. **Herbert Simon** called this [[satisficing = choosing the first option that is good enough instead of searching for the best]].

He did not mean it as blame. Time, facts and brain power are limited, so our rationality is **bounded**. He received the Nobel Prize in economics in 1978.

### Three shortcuts and their price
**Amos Tversky** and **Daniel Kahneman** showed that we judge chances with a few shortcuts. Each is useful, and each errs in a way you can predict.

:::widget flow
{
 "title": "From heuristic to bias",
 "layout": "tree",
 "nodes": [
  {
   "id": "h",
   "label": "Judgment heuristics"
  },
  {
   "id": "re",
   "label": "Representativeness",
   "parent": "h",
   "detail": "Judge by resemblance to a typical case."
  },
  {
   "id": "av",
   "label": "Availability",
   "parent": "h",
   "detail": "Judge by how easily examples come to mind."
  },
  {
   "id": "an",
   "label": "Anchoring",
   "parent": "h",
   "detail": "Start from a number and adjust too little."
  },
  {
   "id": "b1",
   "label": "Conjunction fallacy, base-rate neglect, gambler's fallacy",
   "parent": "re"
  },
  {
   "id": "b2",
   "label": "Overestimating vivid risks",
   "parent": "av"
  },
  {
   "id": "b3",
   "label": "Price and salary anchors; first diagnosis sticks",
   "parent": "an"
  }
 ],
 "caption": "Each shortcut saves effort and produces its own predictable errors."
}
:::

The three have long names. The next parts take them one at a time.

### Representativeness: it looks like one
We judge how likely a thing is by how much it **resembles** our picture of it.

Linda is 31, single, outspoken and very bright. As a student she cared deeply about discrimination and social justice. Which is more likely? (a) She is a bank teller. (b) She is a bank teller and active in the feminist movement.

:::widget guess
{
  "prompt": "What percentage of participants judged 'bank teller AND feminist' as more probable than 'bank teller'?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [80, 90],
  "reveal": "About 85 percent. But a conjunction of two things can never be more probable than either one alone: every feminist bank teller is a bank teller. This is the conjunction fallacy. Linda resembles our picture of a feminist, so representativeness overrides probability."
}
:::

This is the [[conjunction fallacy = judging two things together as more likely than one of them alone]].

The same shortcut gives two more errors. In [[base-rate neglect = ignoring how common something is when judging how likely it is]] we forget how rare a thing is. In the **gambler's fallacy** we think that after five reds black must be "due".

In clinic: a young man is suspicious and keeps to himself. He looks like schizophrenia. But cannabis use, trauma and social anxiety are all more common.

### Availability and anchoring
**Availability** is judging how common a thing is by how easily examples come to mind. Plane crashes come easily, so flying feels dangerous. Diabetes makes no headlines, so it feels safe.

**Anchoring** is starting from a first number or idea and not moving far enough from it.

:::widget guess
{
  "prompt": "People watched a 'wheel of fortune' land on 10 or 65, then estimated the percentage of African countries in the United Nations. Those who saw 10 gave a median of 25 percent. What did those who saw 65 give?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [40, 50],
  "reveal": "About 45 percent. A number they knew was random still dragged their estimates. Anchors work in salary negotiations, in sale prices ('MRP ₹4,999, now ₹1,999') and in clinical judgment, where the first diagnosis offered at handover anchors everyone who follows."
}
:::

In a ward the first diagnosis said at handover becomes the anchor. Everyone who follows moves only a little away from it.

### The same facts in other words
A disease threatens 600 people. The next picture gives you the same two programmes twice, once as lives saved and once as deaths. Compare what people choose.

:::widget compare
{"title": "The same choice in two frames", "a": {"label": "Gain frame", "points": ["A: 200 people will be saved", "B: one-third chance all 600 saved, two-thirds chance none saved", "72 percent choose A"], "summary": "Described as lives saved, most people take the sure thing. People are risk-averse for gains."}, "b": {"label": "Loss frame", "points": ["C: 400 people will die", "D: one-third chance nobody dies, two-thirds chance all 600 die", "78 percent choose D"], "summary": "Described as deaths, most people gamble. People are risk-seeking for losses. A equals C and B equals D: only the words changed."}, "caption": "Clinicians frame too: 'a 90 percent survival rate' and 'a 10 percent death rate' lead patients to different choices."}
:::

This is the **framing effect**. It has a moral for consent. Tell a patient both sides: "90 of 100 people live, and 10 die." [[Consent is a conversation -> ethics-law/1.2]] about facts, and a one-sided frame can push a person.

### Prospect theory
Kahneman and Tversky explained such choices in **prospect theory**. It has four ideas.

- **Reference point**: we feel gains and losses from where we stand, not the final amount.
- **Loss aversion**: a loss hurts about twice as much as an equal gain pleases.
- **Diminishing sensitivity**: the first 1,000 rupees matter more than the tenth. So we avoid risk when we can gain and take risk when we can lose.
- **Probability weighting**: tiny chances feel bigger than they are. That is why both lotteries and insurance sell.

Kahneman received the Nobel Prize in 2002. Tversky had died before.

### Four more biases
- **Sunk cost**: you go on because of what you have already spent. The money is gone either way.
- **Endowment effect**: a thing is worth more to you once it is yours.
- **Overconfidence**: you are surer than you are right.
- **Hindsight bias**: once you know the outcome, it seems that you "knew it all along".

:::widget sort
{"prompt": "Name the bias in each situation.", "buckets": ["Sunk cost", "Endowment effect", "Overconfidence", "Hindsight bias"], "items": [{"text": "Staying in an engineering course you hate because you have already paid two years' fees", "bucket": 0, "why": "Past costs cannot be recovered, so they should not decide the future."}, {"text": "Refusing ₹15,000 for your old phone when you would only pay ₹10,000 for the same model", "bucket": 1, "why": "Owning something makes it feel more valuable."}, {"text": "Being 'sure' you scored 80 in the exam and getting 58", "bucket": 2, "why": "Confidence ran ahead of accuracy."}, {"text": "After the result, saying you always knew that team would win the final", "bucket": 3, "why": "Knowing the outcome makes it feel predictable."}, {"text": "Holding on to shares that keep falling because 'I have already lost so much on them'", "bucket": 0, "why": "Throwing good money after bad."}, {"text": "A trainee who rates her own diagnoses as 95 percent correct when supervisors agree with 70 percent", "bucket": 2, "why": "Overconfidence is common, and feedback is the cure."}]}
:::

:::trap Hindsight after a tragedy
After a patient's suicide the warning signs look clear. They did not look so clear before. Families and staff often blame themselves with a knowledge they did not have. Review what was done honestly, against what was known **then**.
:::

### Are shortcuts bad?
**Gerd Gigerenzer** says no. Simple rules often work **because** the world has a structure they fit. He calls them **fast and frugal heuristics**.

Take the **recognition heuristic**. Which of two foreign cities is bigger? Guess the one whose name you know. German students did well in this way on American cities, sometimes better than Americans, who knew both names.

### Stop and ask what else
What matters is to know when a shortcut fits. In an emergency, stop for a moment.

:::widget decide
{
  "scene": "A 35-year-old woman in a Mumbai emergency room has palpitations, sweating and tremor. Her file says 'known case of panic disorder'. The resident says, “Classic panic attack; give her a benzodiazepine and send her home.”",
  "ask": "What is the best response?",
  "choices": [
    { "label": "Agree: her history makes panic disorder by far the most likely explanation", "verdict": "harm", "outcome": "She returns a week later in atrial fibrillation from untreated thyrotoxicosis.", "why": "This is anchoring plus diagnostic momentum: a label in the file shapes judgment before the evidence is weighed. Physical causes of anxiety symptoms must still be checked." },
    { "label": "Pause and consider what else could cause these symptoms (thyroid, arrhythmia, hypoglycaemia, drugs or withdrawal); do an ECG, pulse check and basic bloods before concluding it is panic", "verdict": "best", "outcome": "Her pulse is irregular and fast; thyroid tests confirm thyrotoxicosis, which is treated.", "why": "A deliberate 'diagnostic time-out' that asks 'what else could this be?' counters anchoring and premature closure, which are leading causes of diagnostic error." },
    { "label": "Admit her for a full set of every test available", "verdict": "ok", "outcome": "The cause is found, but at high cost and with incidental findings that worry her.", "why": "Ruling out key alternatives is right, but it should be targeted, not exhaustive." }
  ]
}
:::

Ask "What else could this be?" before you write the diagnosis. New anxiety symptoms need [[a look for physical causes -> anxiety/2.7]].

:::recall
1. What is satisficing? || Choosing the first option that is good enough, rather than the best possible (Simon).
2. Name Tversky and Kahneman's three heuristics. || Representativeness, availability, anchoring and adjustment.
3. What is the conjunction fallacy? || Judging a conjunction of events as more probable than one of its parts.
4. State three principles of prospect theory. || Reference dependence, loss aversion, diminishing sensitivity (also probability weighting).
5. What is the sunk cost fallacy? || Continuing an action because of past investment that cannot be recovered.
:::

:::mcq
Q: After seeing news of two plane crashes, a man decides to drive 1,500 km instead of flying, believing it safer. This illustrates:
- *The availability heuristic
- Anchoring on the first number heard
- The endowment effect for his own car
- Satisficing between travel options
> Vivid news makes crashes easy to recall, and so they seem common, which is availability. Anchoring needs a first number, and none was given. The endowment effect is about valuing what you own. Satisficing is taking what is good enough, but he believes that he chose the safer way.

Q: People prefer a sure gain of ₹5,000 to a 50 percent chance of ₹10,000, but prefer a 50 percent chance of losing ₹10,000 to a sure loss of ₹5,000. Prospect theory calls this:
- Loss aversion, with no effect of framing
- The gambler's fallacy after a run of losses
- *Risk aversion for gains, risk seeking for losses
- The recognition heuristic for familiar sums
> People took the sure gain and gambled to avoid the loss, so they avoid risk for gains and seek it for losses. Framing plays a part here, so "no effect of framing" is wrong. The gambler's fallacy needs a run of earlier results. The recognition heuristic is about known and unknown names.
:::

## 2.5 Metacognition: thinking about thinking [core][beginner]
In 2.4 you saw that the mind errs in regular ways. Can it watch itself? It can, to a degree. **Metacognition** is knowing about your own thinking and steering it. **John Flavell** gave it the name in the 1970s.

"I have read this page and taken in nothing" is metacognition. So is turning back to read it again.

### What you know, and what you do
**Metacognitive knowledge** is what you know about thinking. Flavell named three kinds:

- **Person**: "I learn better in the morning."
- **Task**: "Recalling is harder than recognising."
- **Strategy**: "Testing myself works better than reading again."

**Metacognitive regulation** is what you do with it: **planning**, **monitoring** and **evaluating**.

:::widget flow
{
 "title": "Regulating your own learning",
 "layout": "cycle",
 "nodes": [
  {
   "id": "p",
   "label": "Plan",
   "detail": "Set a goal and choose a strategy: 'I will test myself on attention models after reading'."
  },
  {
   "id": "m",
   "label": "Monitor",
   "detail": "Check understanding as you go: can I explain this without the book?"
  },
  {
   "id": "e",
   "label": "Evaluate",
   "detail": "Compare your results with your confidence. Where was I wrong?"
  },
  {
   "id": "a",
   "label": "Adjust",
   "detail": "Change the strategy or the time given to weak topics, then plan again."
  }
 ],
 "caption": "The cycle of metacognitive regulation."
}
:::

Another model, by **Thomas Nelson** and **Louis Narens**, has two levels. The lower one thinks. The upper one **monitors** it and **controls** it, for example by deciding to study a weak chapter again.

### Can you judge your own memory?
Three terms describe such judgements.

- A [[judgment of learning = a person's guess about how well he or she will remember something later]] is poor when made right after reading. Made a day later, it is far better, because you must really try to recall.
- A **feeling of knowing** says, "I know it, it is on the tip of my tongue."
- **Calibration** is how well your confidence fits the truth.

### Why rereading fools you
Read a page three times and it goes down smoothly. The mind takes this [[fluency = the feeling of ease when something is read or thought]] for knowledge. That is an **illusion of competence**. Testing yourself feels harder and teaches more.

:::widget decide
{
  "scene": "Pooja is preparing for a big psychology exam. She reads each chapter twice, highlights it, and rates herself 9 out of 10 on every topic. In her first mock she scores 41 percent and is shocked.",
  "ask": "What is the best metacognitive advice?",
  "choices": [
    { "label": "Read each chapter a third time with a different colour highlighter", "verdict": "harm", "outcome": "She feels even more confident and her next mock score barely moves.", "why": "Rereading builds fluency, which is mistaken for knowledge. Her confidence and accuracy are badly calibrated." },
    { "label": "After each topic, close the book and write or say what she remembers, test herself with questions a day later, and rate her confidence before checking answers so she learns where her judgments are off", "verdict": "best", "outcome": "Her self-ratings drop at first, then rise along with her mock scores.", "why": "Delayed self-testing gives accurate monitoring, and the retrieval itself strengthens memory. Comparing confidence with results improves calibration." },
    { "label": "Stop worrying: confidence is what matters in exams", "verdict": "ok", "outcome": "Staying calm helps, but her gaps remain.", "why": "Anxiety management is useful, but overconfidence without accurate monitoring leaves real gaps unfixed." }
  ]
}
:::

[[Why recall strengthens memory -> learning-memory/3.3]] explains the second half of this advice.

### The Dunning-Kruger effect, with care
**David Dunning** and **Justin Kruger** gave students tests in logic, grammar and humour. The weakest quarter thought they were above average. The best slightly underrated themselves. Their explanation: the skill that you need to do well is the same skill that you need to see that you did badly.

Be careful when you quote it. Part of the pattern is statistics. Extreme scores drift towards the middle when measured in another way, and most people think they are a little above average. So the effect is smaller than the internet says. And it is no name to call other people by.

### Metacognition in treatment
Beliefs about thinking can keep a person ill. "Worrying keeps my family safe." "I can't stop my worry." **Metacognitive therapy**, developed by **Adrian Wells**, works on such beliefs, and not on the content of each worry. It is used in [[generalised anxiety -> anxiety/2.1]] and depression.

**Metacognitive training** for psychosis is a group programme. People learn, with everyday puzzles, how all of us jump to conclusions and feel too sure. It has a small to moderate effect on delusions, and is given together with other care.

**Insight** in psychosis is partly metacognition: can I step back and ask whether my belief might be wrong? A clinician calls this [[cognitive insight = the ability to doubt one's own beliefs and to accept that they may be mistaken]].

:::recall
1. Name Flavell's three kinds of metacognitive knowledge. || Person, task, strategy.
2. Name the three parts of metacognitive regulation. || Planning, monitoring, evaluating.
3. Why are delayed judgments of learning more accurate? || They rely on actual retrieval rather than the fluency of just-studied material.
4. What does the Dunning-Kruger effect claim, and what is the main critique? || Low performers overestimate their skill; part of the pattern is statistical artefact.
:::

:::mcq
Q: A student stops studying a topic because it "feels familiar" after rereading, but cannot answer questions on it a week later. This shows:
- *An illusion of competence from fluency
- Accurate calibration of her learning
- The testing effect working as intended
- Functional fixedness about her notes
> Rereading made the text feel easy, and she took ease for knowledge, which is an illusion of competence. Accurate calibration would have told her that she would forget. The testing effect needs a test, and she did none. Functional fixedness is about the use of objects.
:::

## 2.6 Language and thought [core][beginner]
You often think in words. Then do the words shape the thought? A Hindi speaker must choose between "chacha" and "mama", and an English speaker says "uncle" for both. Do they think differently about family?

### Two versions of one idea
**Edward Sapir** and his student **Benjamin Lee Whorf** argued that language shapes thought. Their idea, the [[Sapir-Whorf hypothesis = the idea that the language we speak shapes the way we think]], comes in two strengths.

:::widget compare
{"title": "Two versions of the Sapir-Whorf hypothesis", "a": {"label": "Strong: determinism", "points": ["Language determines thought", "No word means no concept", "Hopi speakers could not think of time as a quantity", "Little support: the Dani remember focal colours well with only two colour terms"], "summary": "The strong version has largely been rejected."}, "b": {"label": "Weak: relativity", "points": ["Language influences thought", "Words make some distinctions easier and faster", "Berinmo speakers discriminate colours best across their own colour boundary", "Language shapes habits of attention and memory"], "summary": "The weak version has good support: language nudges perception and memory, but does not imprison thought."}}
:::

Learn to keep them apart. The strong version, **linguistic determinism**, says that language **decides** what we can think. The weak one, **linguistic relativity**, says that it **influences** how we think.

Whorf said that the Hopi people of North America had no words for time as something you count. Later fieldwork found many. The famous "hundreds of Eskimo words for snow" are an exaggeration too.

### Colour puts it to the test
The colours of the rainbow have no borders. Languages draw them in different places. That makes colour a good test.

**Brent Berlin** and **Paul Kay** compared many languages. They found from two to eleven basic colour words. New ones came in nearly the same order everywhere: black and white, then red, then green or yellow, then blue. So names do not fall just anywhere. The eye seems to guide them.

**Eleanor Rosch**, then Rosch Heider, studied the **Dani** of New Guinea, who have two colour words. They still remembered the best, purest red better than an unclear one, as English speakers do. No word, and yet a clear colour. This counts **against** the strong version.

### Where words do make a difference
Other results support the weak version.

- The **Berinmo** of New Guinea have a border between two colour words where English has none. They tell colours apart better across **their** border than within it.
- **Russian** has separate basic words for light blue and dark blue. Speakers are quicker when two blues lie on different sides of that border. In the study led by **Jonathan Winawer** the gain vanished when they had to repeat words silently at the same time. So language was helping at that very moment.

:::widget sort
{
  "prompt": "Does each finding support the strong version, support the weak version, or count against the strong version?",
  "buckets": ["Against the strong version", "Supports the weak version"],
  "items": [
    { "text": "Dani speakers, with two colour words, still remember focal colours best", "bucket": 0 },
    { "text": "Russian speakers discriminate light and dark blues faster across their naming boundary", "bucket": 1 },
    { "text": "Languages add basic colour terms in a fairly fixed order", "bucket": 0 },
    { "text": "Speakers of Kuuk Thaayorre, an Australian language that uses north, south, east and west instead of left and right, stay oriented to compass directions remarkably well", "bucket": 1 },
    { "text": "Hindi 'kal' means both 'yesterday' and 'tomorrow', yet Hindi speakers do not confuse past and future", "bucket": 0, "why": "Context does the work; one word does not stop people thinking a distinction." },
    { "text": "Berinmo speakers show better colour discrimination across their own 'nol-wor' boundary", "bucket": 1 }
  ]
}
:::

### In our own languages
:::example Kinship words in Indian languages
English has one word, "uncle". Hindi distinguishes **chacha** (father's younger brother), **tau** (father's elder brother), **mama** (mother's brother), **phupha** (father's sister's husband) and **mausa** (mother's sister's husband); Tamil and other languages make similar distinctions. Children in such language communities learn the structure of the family partly through these words, and speakers find it natural to think about who belongs to which side. English speakers can still understand the relationships; the words make them quicker and habitual. This is the weak version in everyday life.
:::

In clinic, remember that a patient's language may have no single word for "anxiety" or "depression". That does not mean that the suffering is absent. Listen for "ghabrahat", heat in the head or a heavy heart. [[Culture and language in the interview -> interview-mse/2.12]] shows how to ask.

### Which comes first in a child?
Three great names gave three answers.

| Theorist | The relation | Key idea |
|---|---|---|
| **Jean Piaget** | Thought comes first | Self-talk is **egocentric speech** and fades at about 7 |
| **Lev Vygotsky** | Separate roots, joined at about 2 | Self-talk is **private speech**, a tool for guiding oneself |
| **Noam Chomsky** | Language is a system of its own | An inborn capacity for grammar |

For Vygotsky, speech travels inwards. First others guide the child with words. Then she guides herself aloud. In the end the words go silent. That is [[inner speech = silent talking to oneself that is used to think, plan and control oneself]].

:::widget flow
{
 "title": "Vygotsky: from talking with others to thinking in words",
 "layout": "chain",
 "nodes": [
  {
   "id": "so",
   "label": "Social speech",
   "detail": "Adults talk the child through tasks: 'Put the big block at the bottom.'"
  },
  {
   "id": "pr",
   "label": "Private speech",
   "detail": "The child talks aloud to guide herself, especially on hard tasks, at about 3 to 7 years."
  },
  {
   "id": "in",
   "label": "Inner speech",
   "detail": "The talk goes silent and abbreviated: verbal thought used to plan and regulate."
  }
 ],
 "caption": "Self-talk is a step towards self-control, not a sign of immaturity."
}
:::

### A child who talks to herself
:::widget decide
{
  "scene": "In a Pune nursery, four-year-old Ira talks to herself while building a block tower: “Big one at the bottom… no, that's wobbly… slowly, slowly.” Her teacher worries she has a problem and tells her to work quietly.",
  "ask": "What would Vygotsky advise?",
  "choices": [
    { "label": "Let her talk: private speech is how young children guide their own actions, and it increases on harder tasks", "verdict": "best", "outcome": "Ira completes more complex towers, and her self-talk gradually becomes quieter over the next year or two.", "why": "Vygotsky saw private speech as a step towards inner speech and self-regulation. Research (Laura Berk and others) links more task-relevant private speech to better performance." },
    { "label": "Agree with the teacher: talking aloud shows immature, egocentric thinking that should be discouraged", "verdict": "harm", "outcome": "Ira becomes quieter, more frustrated and gives up sooner.", "why": "This is closer to Piaget's view of egocentric speech. Suppressing self-guiding speech removes a tool she is using." },
    { "label": "Refer her for a speech and language assessment", "verdict": "ok", "outcome": "The assessment finds nothing wrong, but it causes the family worry.", "why": "Self-talk at four is typical, not a sign of disorder. Referral is for delays or regression, not for this." }
  ]
}
:::

Adults do it too: "Keys, phone, purse." It is normal. It is also not the same as [[hearing voices -> interview-mse/2.5]]. In self-talk you know that the words are your own.

:::recall
1. Distinguish the strong and weak versions of the Sapir-Whorf hypothesis. || Strong: language determines thought. Weak: language influences thought.
2. What did Rosch Heider's study of the Dani show? || Despite only two colour terms, they remembered focal colours best: against the strong version.
3. What did Winawer's study of Russian blues show? || Faster discrimination across a naming boundary, removed by verbal interference: support for the weak version.
4. How did Piaget and Vygotsky differ on children's self-talk? || Piaget: egocentric speech reflecting immature thought. Vygotsky: private speech as a tool for self-regulation that becomes inner speech.
:::

:::mcq
Q: Which finding gives the clearest support for the weak version of linguistic relativity?
- Dani speakers remember focal colours as well as English speakers do
- Languages add basic colour terms in a fairly fixed order
- The Hopi language turns out to have many ways of expressing time
- *Russian speakers tell apart blues faster across their naming boundary
> Russian speakers were faster across a border that only their language draws, so language helped them to see. The Dani result shows memory without words, which speaks against the strong version. A fixed order of colour words points to the eye, not to language. Finding time words in Hopi removes an old argument and shows no influence.
:::

## 2.7 How children acquire language [core][beginner]
In 1.3 you followed the road from crying to sentences. Nobody gives a three-year-old lessons in grammar. How does she do it? Three answers were given: she **learns** it, she is **born** ready for it, she **shares** it.

### Skinner: she learns it
**B. F. Skinner** treated speech as behaviour, shaped by its results. The child imitates, is rewarded, and says it again. [[Reinforcement -> learning-memory/1.3]] does the work. He gave names to kinds of speech:

- **Mand**: a request. "Pani", and water comes.
- **Tact**: a name for something. "Doggy!", and mother smiles.
- **Echoic**: repeating what was heard.

These terms are still used every day in teaching autistic children to communicate.

### Chomsky: she is born ready
In 1959 **Noam Chomsky** wrote a famous attack on this view. His points were these:

- Children say sentences that they have **never heard**.
- What they hear is broken and limited, and yet all of them reach a rich grammar. He called this the [[poverty of the stimulus = the argument that what children hear is too limited to explain the grammar they learn]].
- They make errors that no adult models, such as "goed".
- Parents seldom correct grammar. They correct **facts**: "That's not a dog, that's a cat."

So something must be inborn. He called it the **language acquisition device**, or LAD. It holds a **universal grammar**, principles that all languages share. Experience only sets the switches, or **parameters**, such as whether the verb comes last, as in Hindi.

:::widget compare
{"title": "Skinner and Chomsky on how children learn language", "a": {"label": "Skinner: learning", "points": ["Language is verbal behaviour like any other", "Learned by imitation, reinforcement and shaping", "Mands and tacts are reinforced by results", "The environment does the teaching"], "summary": "Skinner's view explains accent, vocabulary and why children speak the language around them."}, "b": {"label": "Chomsky: nativist", "points": ["Children produce sentences they have never heard", "Input is too poor to teach grammar alone", "Errors like 'goed' show rules, not copying", "An innate universal grammar, with parameters set by experience"], "summary": "Chomsky's view explains how fast and uniformly grammar appears. Most researchers now combine both, with social interaction in the middle."}}
:::

### Deep and surface structure
He also separated **deep structure**, the meaning underneath, from **surface structure**, the words as spoken. "The dog bit the man" and "The man was bitten by the dog" differ on the surface and share the depth.

### She shares it with others
Two later thinkers put people in the centre.

**Jerome Bruner** answered Chomsky's LAD with a LASS, a **language acquisition support system**. Games, routines and [[child-directed speech = the slow, high, simple and repeated way in which adults talk to babies]] hold the child up until she can do it alone.

**Michael Tomasello** begins with **joint attention**. Baby and mother look at the same bird, and the word "bird" finds its place. A lack of joint attention is one of the early signs of [[autism -> child/2.2]].

### Babies count what they hear
Speech has no gaps between words. How does a baby know where one ends? **Jenny Saffran**, **Richard Aslin** and **Elissa Newport** played eight-month-olds a stream of nonsense syllables without a pause. Some syllables always came together, others only by chance.

:::widget guess
{
  "prompt": "How many minutes of listening did 8-month-old infants need before they could tell the 'words' from part-words, as shown by their listening times?",
  "min": 1,
  "max": 60,
  "unit": "minutes",
  "answer": [1, 3],
  "reveal": "Just 2 minutes. Infants tracked which syllables reliably followed each other (transitional probabilities) and used them to find word boundaries. Learning mechanisms are far more powerful than behaviourists or early nativists assumed, though statistical learning alone does not explain grammar."
}
:::

This is **statistical learning**. It shows that a baby can learn far more from what she hears than people had thought.

### Is there a time window?
**Eric Lenneberg** proposed a [[critical period = a limited time in life in which an ability must develop or it never fully will]] for language, ending at about puberty. The evidence comes from hard places.

- **Genie** was found at 13 after years of isolation and abuse. She learned many words and never a full grammar. She had been deprived of everything, so no single cause can be named.
- **Jacqueline Johnson** and **Elissa Newport** tested people who had moved to the United States.

:::widget guess
{"prompt": "Immigrants who arrived in the United States as children were later tested on English grammar. Up to about what age of arrival did they still reach native-like grammar?", "min": 0, "max": 20, "step": 1, "unit": "years", "answer": [6, 8], "reveal": "About 7. After that, scores fell steadily the later they arrived, and adults who arrived after their mid-teens varied a lot. Grammar and accent seem to have a sensitive period; vocabulary can grow at any age.", "clinician": "Age of arrival predicted grammar scores far better than years of exposure. This is one reason sensitive-period language is preferred over a sharp critical period, and why delayed language input in deaf children who are not offered sign language early is a real developmental risk."}
:::

Those who came before about 7 had full grammar. After that, the later they had come, the weaker it was.

- In **Nicaragua** deaf children came together in new schools and created a sign language. The younger ones made its grammar richer.

### A sensitive period, not a deadline
Most researchers now speak of a **sensitive period**: a time when learning is easiest, with no sudden end. It is clearest for grammar and accent.

This has a practical result. A deaf child needs a full language **early**, spoken with good hearing aids or implants, or signed. Waiting does harm.

### The areas in the brain
:::widget brainmap
{
 "title": "Language areas of the brain",
 "focus": [
  "broca",
  "wernicke",
  "temporal",
  "motor"
 ],
 "notes": {
  "broca": "Speech production and grammar. Damage gives slow, effortful, telegraphic speech.",
  "wernicke": "Understanding speech. Damage gives fluent but meaningless speech with poor comprehension.",
  "temporal": "Word meanings and the auditory processing of speech sounds.",
  "motor": "Moves the lips, tongue and larynx to articulate words."
 },
 "caption": "In most people these areas are in the left hemisphere."
}
:::

### Growing up with many languages
Most Indian children hear two or more languages. They mix them, and may know a little fewer words in **each**. Counted together they know as many as other children, and they reach the milestones on time.

Do two languages make a child cleverer in general? Large studies found little support. In a study in Hyderabad, people with two languages developed dementia about four and a half years later than people with one. Such a study observes and does not prove a cause.

So what do you tell parents? Speak the language in which you are warm and at ease.

:::widget sort
{
  "prompt": "Which theory does each piece of evidence support most?",
  "buckets": ["Learning (Skinner)", "Nativist (Chomsky)", "Interactionist or statistical"],
  "items": [
    { "text": "Children say 'goed' though no adult says it", "bucket": 1 },
    { "text": "Children learn the words and accent of the family they grow up in", "bucket": 0 },
    { "text": "Infants find word boundaries from syllable patterns after 2 minutes", "bucket": 2 },
    { "text": "Deaf children in Nicaragua created a full grammar no one taught them", "bucket": 1 },
    { "text": "Parents' simplified, repetitive 'motherese' helps word learning", "bucket": 2 },
    { "text": "A toddler says 'pani' more often after being given water each time she says it", "bucket": 0, "why": "A mand reinforced by its consequence." }
  ]
}
:::

:::recall
1. Name three of Chomsky's arguments against Skinner. || Productivity, poverty of the stimulus, rule-based errors, rare correction of grammar.
2. What is the LAD? || Chomsky's proposed innate language acquisition device containing universal grammar.
3. What did Saffran, Aslin and Newport show? || Infants use statistical regularities to segment words after brief exposure.
4. What did Johnson and Newport find? || Grammar proficiency declines with later age of arrival, supporting a sensitive period.
5. What is Bruner's LASS? || The language acquisition support system: social routines and child-directed speech that scaffold learning.
:::

:::mcq
Q: Chomsky's "poverty of the stimulus" argument states that:
- Poorer children learn language more slowly
- *The input is too limited to explain the grammar learned
- Children need rich reinforcement to learn grammar
- Language is acquired only by imitating adults
> The argument says that the input is too limited to explain the grammar that every child reaches. It has nothing to do with poorer families, although the name may suggest it. A need for rich reinforcement is Skinner's side. Imitation alone is what Chomsky denied.
:::
`;
