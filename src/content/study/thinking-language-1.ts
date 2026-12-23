/* Module · Thinking, language, intelligence and creativity, Part I (Starting level). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: the thinking mind

## 1.1 What thinking is, and the two speeds of thought [core][starting]
How many windows does your home have? You probably walked through the rooms in your mind and counted. Nobody saw you do it. That was thinking.

**Thinking** is working with information in the mind. We form concepts, reason, solve problems, judge and decide. The wider word is [[cognition = all the mental work of knowing, such as attending, remembering, thinking and using language]].

### What thoughts are made of
Thinking uses a few kinds of building block.

- **Mental images** are pictures in the mind, such as the walk through your home.
- **Concepts** are categories that put similar things together: "fruit", "festival", "depression".
- **Propositions** join concepts into a statement that can be true or false: "Mangoes are fruit."
- **Schemas and scripts** are organised knowledge. A [[schema = a mental framework of what we expect and know about something]] tells you what a clinic is like. A [[script = knowledge of the usual order of events in a situation]] tells you what happens there first, next and last.

:::widget flow
{
 "title": "The building blocks of thought",
 "layout": "tree",
 "nodes": [
  {
   "id": "t",
   "label": "Thinking works with"
  },
  {
   "id": "im",
   "label": "Mental images",
   "parent": "t",
   "detail": "Picture-like representations you can inspect and rotate, such as walking through your home in your mind."
  },
  {
   "id": "co",
   "label": "Concepts",
   "parent": "t",
   "detail": "Categories that group things by shared properties: fruit, festival, depression."
  },
  {
   "id": "pr",
   "label": "Propositions",
   "parent": "t",
   "detail": "Statements linking concepts that can be true or false: 'Mangoes are fruit'."
  },
  {
   "id": "sc",
   "label": "Schemas and scripts",
   "parent": "t",
   "detail": "Organised knowledge of situations and sequences: what happens at a bank, a clinic visit or a mehendi."
  }
 ]
}
:::

### Two speeds of thought
Read this: 2 plus 2. The answer came by itself. Now try 17 times 24. You had to slow down and hold numbers in mind.

Many psychologists, among them **Daniel Kahneman**, describe these as two modes. **System 1** is fast and intuitive. **System 2** is slow and deliberate, and it needs [[working memory = the small space in which we hold and work with information for a few seconds]].

:::widget compare
{"title": "Slide from System 1 to System 2", "a": {"label": "System 1", "points": ["Fast and automatic", "Mostly outside awareness", "Runs alongside other tasks", "Reads a face, finishes '2 plus 2'", "Prone to systematic biases"], "summary": "System 1 answers first, with a feeling of certainty. In the bat and ball puzzle it shouts '10 rupees'."}, "b": {"label": "System 2", "points": ["Slow and effortful", "Conscious, step by step", "Needs working memory", "Checks a sum, follows a rule", "Lazy: often just agrees with System 1"], "summary": "System 2 can catch the error, but only if it bothers to check. Tiredness, hurry and stress make it check less."}}
:::

:::widget sort
{
  "prompt": "System 1 or System 2?",
  "buckets": ["System 1 (fast, intuitive)", "System 2 (slow, deliberate)"],
  "items": [
    { "text": "Knowing your mother is upset from one word on the phone", "bucket": 0 },
    { "text": "Working out 17 × 24 in your head", "bucket": 1 },
    { "text": "Reading the word on a large hoarding while driving", "bucket": 0 },
    { "text": "Checking whether a patient meets every criterion for a diagnosis", "bucket": 1 },
    { "text": "Feeling that a stranger in a dark lane looks dangerous", "bucket": 0 },
    { "text": "Filling in your income tax return", "bucket": 1 }
  ]
}
:::

### Where the fast answer goes wrong
Give your first answer, then check it.

:::widget guess
{
  "prompt": "A cricket bat and a ball cost ₹110 together. The bat costs ₹100 more than the ball. How much does the ball cost?",
  "min": 0,
  "max": 20,
  "unit": "rupees",
  "answer": [5, 5],
  "reveal": "₹5. (Then the bat is ₹105, and together they make ₹110.) Most people's first answer is ₹10, and about half of students at leading universities gave it in one series of studies. System 1 offers the quick answer; System 2 must notice it is wrong. Questions like this form the Cognitive Reflection Test."
}
:::

The mistake is not stupidity. System 1 offers something that sounds right. System 2 could check it, and often does not bother. It checks even less when you are tired, hurried or upset.

### When to trust a gut feeling
Fast thinking is not bad thinking. A nurse with twenty years on the ward feels that a patient is getting worse, and she is often right. She has seen thousands of cases, and she found out each time what happened next. A beginner has the feeling without the cases behind it.

So use a simple rule. Listen to the feeling, then **check** it. In clinic this means looking at the pulse, the breathing and the criteria before you decide.

:::trap Two systems is a useful sketch, not a brain map
There are no two separate "systems" in the brain. The distinction describes **types of processing** that differ in speed, effort and dependence on working memory. Intuition is not always wrong: an experienced nurse's "gut feeling" that a patient is deteriorating often rests on real, learned cues.
:::

:::recall
1. Name four building blocks of thought. || Mental images, concepts, propositions, schemas and scripts.
2. Give three features of System 1 and of System 2. || System 1: fast, automatic, intuitive. System 2: slow, effortful, rule-based, limited by working memory.
3. Why do most people get the bat-and-ball problem wrong? || System 1 gives a quick, plausible answer that System 2 fails to check.
:::

:::mcq
Q: A doctor glances at a child and immediately feels "something is seriously wrong", before any test. This is best described as:
- *System 1 (intuitive) processing
- An algorithm applied step by step
- Deductive reasoning from the history
- Metacognitive planning of the visit
> A quick feeling built on many earlier cases is System 1. An algorithm would go step by step. Deductive reasoning would start from a rule and reach a conclusion on purpose. Metacognitive planning is thinking about how to think.

Q: Arjun answers a puzzle at once and feels sure. He writes the sum down and finds that he was wrong. What did writing it down do?
- It gave System 1 more time to feel the answer
- *It made System 2 check what System 1 offered
- It turned his mental image into a new concept
- It replaced his script with a better schema
> Writing the sum down made System 2 check the quick answer. System 1 does not work better with more time, because it is already finished. A mental image and a concept are building blocks, and neither was changed here. A script and a schema are knowledge of situations, not of sums.
:::

## 1.2 Solving problems: the starting picture [core][starting]
You use both speeds when something stands in your way. A **problem** exists when you have a goal and no obvious way to reach it.

### Clear problems and foggy ones
A **well-defined** problem has a clear start, a clear goal and clear rules. A Sudoku is one. So is working out a percentage.

An **ill-defined** problem is foggy. The goal is vague, or nobody can say what counts as solved. "How do I help this family stop fighting?" is one. Most problems in life and in clinic are of this kind. The first step is to make them clearer: what exactly would be different if this were solved?

:::widget decide
{
  "scene": "Meenal, a counselling student in Indore, has to choose a topic for her MA dissertation. She has spent three weeks reading everything on anxiety and still cannot decide. She feels stuck and is losing sleep.",
  "ask": "What problem-solving advice fits best?",
  "choices": [
    { "label": "Keep reading until the perfect topic becomes obvious", "verdict": "harm", "outcome": "Another month passes, and the deadline approaches.", "why": "An ill-defined problem rarely solves itself through more input. Without a clearer goal, reading becomes avoidance." },
    { "label": "Turn the ill-defined problem into well-defined steps: list her criteria (interest, data she can get, supervisor's area, time), generate several options, rate them, and pick one to test with a two-page proposal", "verdict": "best", "outcome": "She narrows to three options in a day and her supervisor approves one within a week.", "why": "Defining the goal and the criteria, generating options, then testing one quickly is how ill-defined problems are made workable." },
    { "label": "Ask a senior to choose for her", "verdict": "ok", "outcome": "She gets a topic quickly but loses interest halfway through.", "why": "Advice is useful, but a dissertation needs her own commitment. Use others for options and feedback, not for the decision itself." }
  ]
}
:::

### A sure way and a quick way
You have forgotten the code of a 3-digit lock.

You could try 000, 001, 002 and so on. That is an [[algorithm = a step-by-step procedure that is sure to give the answer if you follow it]]. You could also try birthdays first. That is a [[heuristic = a rule of thumb that is quick and usually works but gives no guarantee]].

:::widget compare
{"title": "Algorithm or heuristic?", "a": {"label": "Algorithm", "points": ["A fixed step-by-step procedure", "Guarantees an answer if followed", "Can be very slow", "Trying all 1,000 codes on a 3-digit lock"], "summary": "Use an algorithm when being right matters more than being quick, and the problem is small enough."}, "b": {"label": "Heuristic", "points": ["A rule of thumb", "Usually works, but no guarantee", "Fast and saves effort", "Trying birthdays and 1-2-3 first"], "summary": "Heuristics are how people solve most real problems. Their price is occasional, predictable error."}}
:::

We solve most real problems with heuristics. They save effort, and they sometimes fail in ways we can predict. [[Those predictable errors -> thinking-language/2.4]] have a section of their own.

### Suddenly seeing it
You struggle, give up, make tea, and there is the answer. This is [[insight = suddenly seeing the solution because the problem looks different]]. **Wolfgang Köhler** saw it in chimpanzees. One of them stopped trying to reach a banana, looked around, and then stacked boxes to climb on. [[Learning by insight -> learning-memory/2.4]] tells more.

### Three things that block us
- **Mental set**: you keep to a method that worked before, although an easier one is there now.
- **Functional fixedness**: you see a thing only in its usual use. A coin is money, so you do not think of it as a screwdriver.
- **Confirmation bias**: you look for what fits your idea and pass over what does not.

Try the most famous puzzle on this.

:::widget reveal
{
  "prompt": "Karl Duncker's candle problem: you are given a candle, a box of drawing pins and a matchbox, and asked to fix the candle to the wall so that it burns without dripping wax on the table. Think for a minute. What is the solution, and what stops people finding it?",
  "answer": "Empty the box of pins, pin the box to the wall as a shelf, and stand the candle in it. People struggle because they see the box only as a container for the pins: functional fixedness. When the pins are given beside an empty box, far more people solve it quickly."
}
:::

### How a wrong idea grows stronger
Confirmation bias feeds itself. Follow the loop once with a classmate you have just met.

:::widget flow
{"title": "How confirmation bias feeds itself", "layout": "cycle", "nodes": [{"id": "b", "label": "A belief", "detail": "'My new classmate is arrogant.'"}, {"id": "s", "label": "Search for support", "detail": "You notice every time she does not greet you, and ask friends about times she seemed rude."}, {"id": "i", "label": "Ignore the rest", "detail": "The day she helped you with notes feels like an exception, so it is forgotten."}, {"id": "c", "label": "Belief feels confirmed", "detail": "Now you feel even surer, which makes the next search even more one-sided."}], "edgeLabels": {"b>s": "look for", "s>i": "filter out", "i>c": "conclude", "c>b": "stronger"}, "caption": "The way out is to ask: what would I expect to see if I were wrong, and have I looked for it?"}
:::

The way out is one question: "What would I expect to see if I were wrong?" Ask it before every diagnosis.

:::recall
1. Distinguish well-defined from ill-defined problems. || Well-defined: clear start, goal and rules. Ill-defined: vague goals or steps.
2. Contrast an algorithm with a heuristic. || An algorithm guarantees a solution step by step; a heuristic is a quicker rule of thumb that may fail.
3. Name three obstacles to problem solving. || Mental set, functional fixedness, confirmation bias.
:::

:::mcq
Q: A student uses a long formula to solve every statistics question, even when the answer can be seen at a glance. This is:
- Functional fixedness
- Insight
- An availability heuristic
- *Mental set
> Mental set is keeping to a known method when a simpler one would do. Functional fixedness is about the usual use of an object. Insight would have shown her the short way. The availability heuristic is judging by how easily examples come to mind.

Q: Sana wants to hang a picture and has no hammer. She looks at her heavy steel tumbler and says there is nothing to use. What is holding her back?
- *Functional fixedness, as a tumbler is for drinking
- Confirmation bias, as she looks for support only
- An algorithm, as she follows every step in order
- Insight, as the answer has come to her too early
> Functional fixedness lets her see the tumbler only as something to drink from. Confirmation bias would be looking only for facts that fit a belief. An algorithm is a sure step-by-step method, and she has none. Insight would be suddenly seeing the tumbler as a hammer.
:::

## 1.3 Language: what it is and how children learn it [core][starting]
Much of our thinking happens in words. **Language** is a system of symbols, with rules for joining them, that can express endless meanings.

### What makes it special
A bee can show other bees where flowers are. It cannot tell them about last year's flowers. **Charles Hockett** listed features that set human language apart. Three matter most.

- **Arbitrariness**: the sound has no likeness to the thing. "Dog", "kutta" and "naai" do equally well.
- **Productivity**: from a limited set of words and rules we make sentences that nobody has said before.
- **Displacement**: we can talk about what is not here and not now, such as last year's monsoon or a dragon.

### Five levels, from sound to use
Every sentence can be studied at five levels. Start with the smallest.

| Level | What it studies | Example |
|---|---|---|
| **Phonology** | Sounds | "pin" and "bin" differ in one sound |
| **Morphology** | Smallest units of meaning | "un-happi-ness" has three |
| **Syntax** | The order of words | "Ram ate an apple", "Ram ne seb khaya" |
| **Semantics** | Meaning | A river bank, a bank for money |
| **Pragmatics** | Use between people | "Can you pass the salt?" is a request |

Two of the units have names you must know. A [[phoneme = the smallest unit of sound that changes a meaning]] is a sound: Hindi hears /k/ and /kh/ as two, English does not. A [[morpheme = the smallest unit of language that carries meaning]] is a piece of meaning: "ladk-on" has two.

:::widget sort
{
  "prompt": "Which level of language is involved?",
  "buckets": ["Phonology", "Morphology", "Syntax", "Pragmatics"],
  "items": [
    { "text": "A child says 'goed' instead of 'went'", "bucket": 1, "why": "Applying the past-tense morpheme '-ed' to an irregular verb." },
    { "text": "Japanese speakers struggle to hear the difference between 'r' and 'l'", "bucket": 0 },
    { "text": "'Dog bites man' and 'man bites dog' mean different things", "bucket": 2 },
    { "text": "Knowing to say 'aap' to an elder and 'tum' to a friend", "bucket": 3 },
    { "text": "Adding '-s' to make 'cat' into 'cats'", "bucket": 1 },
    { "text": "Understanding that 'It's cold in here' may mean 'please close the window'", "bucket": 3 }
  ]
}
:::

In clinic the levels tell you what is failing. A person may have perfect grammar and still miss every hint, as some autistic people do. That is pragmatics.

### Where language lives
In most people language depends mainly on the left side of the brain.

:::widget figure
{"id": "language-areas"}
:::

The front area helps to **produce** speech, the back area helps to **understand** it. [[What happens when one of them is damaged -> thinking-language/4.3]] comes later. One rule comes now: sudden trouble with speaking or understanding may be a stroke. Go to hospital at once.

### From the first cry to sentences
Children everywhere take the same road. They coo, then [[babble = say repeated syllables such as ba-ba before real words come]], then speak.

:::widget flow
{
 "title": "The road to language",
 "layout": "chain",
 "nodes": [
  {
   "id": "c",
   "label": "Crying",
   "detail": "From birth. Newborns already prefer human voices and the sound of their mother's language."
  },
  {
   "id": "co",
   "label": "Cooing",
   "detail": "About 2 to 4 months: soft vowel sounds."
  },
  {
   "id": "ba",
   "label": "Babbling",
   "detail": "About 6 to 10 months: repeated syllables that slowly take on the sounds of the home language."
  },
  {
   "id": "fw",
   "label": "First words",
   "detail": "Around the first birthday."
  },
  {
   "id": "tw",
   "label": "Two-word speech",
   "detail": "About 18 to 24 months, after a vocabulary spurt: 'Papa go', 'more milk'."
  },
  {
   "id": "gr",
   "label": "Grammar bursts",
   "detail": "2 to 5 years: sentences grow, with rule errors like 'goed' and 'mouses'."
  }
 ],
 "caption": "Ages vary a lot between children, and bilingual children reach these milestones on time."
}
:::

Two stages have names of their own. At about 18 to 24 months speech is **telegraphic**: only the words that matter, as in "Papa go". Between 2 and 5 years comes [[overregularisation = using a grammar rule on a word that is an exception, such as goed]]. A child who said "went" now says "goed". It looks like a step back. It is a step forward, because she has found the rule.

:::widget timeline
{"prompt": "Put a child's language milestones in order, from birth onwards.", "events": [{"label": "Crying, and a preference for human voices", "when": "Birth"}, {"label": "Cooing: vowel-like sounds such as 'ooo'", "when": "2 to 4 mo"}, {"label": "Babbling: 'ba-ba', 'da-da'", "when": "6 to 10 mo"}, {"label": "First words", "when": "About 1 yr"}, {"label": "Two-word speech: 'more milk'", "when": "18 to 24 mo"}, {"label": "Overregularisation: 'goed', 'mouses'", "when": "2 to 5 yrs"}], "why": "Sounds come before words, and words before grammar. Overregularisation comes late because the child has to learn a rule before over-applying it."}
:::

:::widget guess
{
  "prompt": "Roughly how many words does a typical six-year-old understand?",
  "min": 500,
  "max": 20000,
  "step": 500,
  "unit": "words",
  "answer": [8000, 14000],
  "reveal": "About 10,000, by most estimates. That means learning several new words every waking day from the age of one, mostly without being taught directly. Estimates vary widely with how 'knowing a word' is defined and with the child's home language environment."
}
:::

### When to act
Children differ, and a month early or late means little. Some signs should not wait. Refer a child who:

- does not babble or point by 12 months
- has no single words by about 16 months
- does not join two words by 2 years
- **loses** words or interest in people at any age

The first step is a **hearing test**. Two languages at home are not the cause of a delay, so do not tell parents to drop one. [[Milestones and red flags -> child/1.2]] has the full list.

:::recall
1. Name three of Hockett's design features of language. || Arbitrariness, productivity, displacement (also duality, discreteness, cultural transmission).
2. Define phoneme and morpheme. || Phoneme: smallest sound unit that changes meaning. Morpheme: smallest unit of meaning.
3. What is pragmatics? || The use of language in social context.
4. What is overregularisation? || Applying a grammatical rule to irregular words ("goed", "mouses").
:::

:::mcq
Q: A two-year-old says "Mummy shoe" to mean "That is Mummy's shoe." This is an example of:
- Babbling
- *Telegraphic speech
- Pragmatics
- Overregularisation
> Leaving out the small words, as in "Mummy shoe", is telegraphic speech. Babbling has syllables without meaning. Pragmatics is how language is used between people. Overregularisation would be a rule used on an exception, such as "foots".

Q: A three-year-old who used to say "came" now says "comed". Her father is worried. What should you tell him?
- She is losing language and needs a referral today
- She hears two languages, and one should be dropped
- *She has found a rule and is using it everywhere
- She is copying mistakes that adults make at home
> She has found the past tense rule and uses it on an exception, which is overregularisation. Losing language would mean fewer words or less talking. Two languages do not cause this and none should be dropped. Adults do not say "comed", so she is not copying.
:::

## 1.4 Intelligence and creativity: the starting picture [core][starting]
People differ in how well they reason and learn. That difference is what we try to capture with the word "intelligence". Few words in psychology are used so freely and measured so carefully.

### What intelligence means
Most experts agree on the core. **Intelligence** is the general mental ability to reason, plan, solve problems, think in abstract terms, understand complex ideas, and learn quickly and from experience.

Some add the ability to **adapt** to the world one lives in. That brings in culture. A clever farmer, a clever trader and a clever student do not show it in the same way.

### The first test had a kind purpose
In 1905 **Alfred Binet** and **Théodore Simon** in Paris made the first practical test. They wanted to find schoolchildren who needed **extra help**.

They introduced [[mental age = the age whose average child does as well on the test as this child]]. A child of 8 who does as well as a usual 10-year-old has a mental age of 10.

In 1912 **William Stern** turned this into one number, the **intelligence quotient**, or IQ: mental age divided by real age, times 100. **Lewis Terman** brought the test to America in 1916 as the **Stanford-Binet**.

:::widget timeline
{"prompt": "Put these steps in order, from the first intelligence test to the modern IQ score.", "events": [{"label": "Binet and Simon build a test to find children who need extra help, using mental age", "when": "1905"}, {"label": "Stern proposes the intelligence quotient: mental age over real age, times 100", "when": "1912"}, {"label": "Terman adapts Binet's test as the Stanford-Binet", "when": "1916"}, {"label": "Wechsler builds an adult test and the deviation IQ", "when": "1939"}], "why": "Mental age, then a ratio, then a test that spread the ratio, then the deviation IQ that works for adults too."}
:::

### Why the old formula was dropped
Mental age stops rising in the late teens. Real age goes on. See what the formula does to an adult.

:::widget worked
{"title": "Ratio IQ and why it fails for adults", "steps": [{"q": "An 8-year-old performs like a typical 10-year-old. What is her ratio IQ?", "a": "Mental age 10 divided by real age 8 is 1.25. Times 100 gives 125."}, {"q": "A 10-year-old performs like a typical 8-year-old. What is his ratio IQ?", "a": "8 divided by 10 is 0.8. Times 100 gives 80."}, {"q": "A 40-year-old performs like a typical 20-year-old adult. What does the formula give?", "a": "20 divided by 40 times 100 gives 50, which is absurd for an average adult. Mental age stops rising in the late teens, so the ratio collapses with age."}, {"q": "How does the deviation IQ fix this?", "a": "It compares you with people of your own age. The average for every age is set at 100, with a standard deviation of 15, so an adult of average ability scores 100 at any age."}], "yourTurn": [{"q": "A 6-year-old has a mental age of 9. Ratio IQ?", "a": "9 divided by 6 is 1.5, times 100 gives 150."}]}
:::

**David Wechsler** solved it with the [[deviation IQ = a score that compares a person with others of the same age, with 100 as the average]]. The average at every age is set at **100**, and the **standard deviation**, the usual unit of spread, is **15**.

### Where a score sits
Most people are near the middle.

:::widget guess
{
  "prompt": "On a test with mean 100 and standard deviation 15, what percentage of people score between 85 and 115?",
  "min": 0,
  "max": 100,
  "unit": "%",
  "answer": [66, 70],
  "reveal": "About 68 percent: one standard deviation either side of the mean on the normal curve. About 95 percent score between 70 and 130, and about 2 percent score below 70 (one of the criteria, together with problems in daily adaptive functioning, for intellectual disability)."
}
:::

:::widget curve
{
 "kind": "normal",
 "title": "Where an IQ score sits",
 "caption": "With a mean of 100 and a standard deviation of 15, about 68 percent score between 85 and 115 and about 95 percent between 70 and 130. A score of 130 is at roughly the 98th percentile."
}
:::

### What a score can't say
An IQ score helps to predict school marks and, less strongly, success at work. It does not measure kindness, wisdom, effort or worth. It comes from one day, one test and one group used for comparison. Poor sleep, low mood, an unfamiliar language or few years at school can all pull it down.

:::trap A number is never a diagnosis
A score below 70 does not by itself mean intellectual disability. There must also be real difficulty in daily life, and it must have begun during childhood. [[The full criteria -> child/2.1]] come with child psychiatry.
:::

### One ability or many?
Is a person who is good at sums likely to be good with words too? **Charles Spearman** found that, on the whole, yes. He called the common part **g**, for general ability. **Louis Thurstone**, **J. P. Guilford** and **Howard Gardner** argued for several abilities. **J. P. Das**, born in Odisha, built a theory on how the brain processes information. [[The whole debate -> thinking-language/3.1]] fills Part III.

### Creativity: new and useful
**Creativity** is making something that is both **new** and **useful** or fitting. A random splash is new, but that is not enough.

Guilford separated two ways of thinking. [[Convergent thinking = narrowing down to the one correct answer]] is what most tests ask for. [[Divergent thinking = producing many different answers to an open question]] asks, "How many uses can you find for a brick?" Creative work needs both: many ideas first, then a choice.

:::widget sort
{
  "prompt": "Convergent or divergent thinking?",
  "buckets": ["Convergent", "Divergent"],
  "items": [
    { "text": "Listing as many uses as you can for an empty plastic bottle", "bucket": 1 },
    { "text": "Choosing the one correct answer in an entrance MCQ", "bucket": 0 },
    { "text": "Thinking of ten possible titles for a short film", "bucket": 1 },
    { "text": "Solving for x in an equation", "bucket": 0 },
    { "text": "Imagining different endings for a folk tale", "bucket": 1 },
    { "text": "Finding the next number in 2, 4, 8, 16", "bucket": 0 }
  ]
}
:::

:::recall
1. Who built the first practical intelligence test, and why? || Binet and Simon, 1905, to identify children needing extra help at school.
2. How is ratio IQ calculated? || Mental age divided by chronological age, times 100.
3. Why do modern tests use a deviation IQ? || Ratio IQ fails in adults; deviation IQ compares a person with their own age group (mean 100, SD 15).
4. Define creativity. || Producing work that is both novel and useful or appropriate.
5. Contrast convergent and divergent thinking. || Convergent: one correct answer. Divergent: many possible answers.
:::

:::mcq
Q: A 10-year-old has a mental age of 8. Her ratio IQ is:
- 125
- 120
- *80
- 90
> Mental age 8 divided by real age 10, times 100, is 80. The answer 125 comes from dividing the wrong way round. The answer 120 would need a mental age of 12. The answer 90 would need a mental age of 9.

Q: Farida, 45, scores 100 on a modern test. What does that tell you?
- She answered every question on the test correctly
- *She did as well as the average person of her age
- She has the mental age of someone who is 45 years old
- She did better than all but a few people of her age
> A deviation IQ of 100 is the average for her own age group. It does not count correct answers, so it is not 100 percent. Mental age is not used in modern adult tests. Doing better than nearly everyone would give a score of about 130.
:::

## 1.5 Level check · Starting [core][starting]
Score 80 percent or more to open the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: Which is a concept?
- The script for a wedding
- The image of your school building
- The sentence "Mangoes are sweet"
- *"Vegetable"
> "Vegetable" is a category, so it is a concept. What happens at a wedding is a script. The picture of your school is a mental image. "Mangoes are sweet" is a proposition, as it can be true or false.

Q: System 2 thinking is best described as:
- Fast, automatic and effortless
- *Slow, effortful and rule-based
- Unconscious, emotional and quick
- Used only by trained experts
> System 2 is slow, takes effort and follows rules. Fast and automatic describes System 1. Unconscious and emotional is also closer to System 1. Everyone uses System 2, not only experts.

Q: A procedure that guarantees a solution if followed step by step is:
- *An algorithm
- A heuristic
- An insight
- A schema
> An algorithm guarantees the answer if you follow each step. A heuristic is quick and can fail. An insight is a sudden new view. A schema is organised knowledge.

Q: Failing to see that a coin could be used as a screwdriver shows:
- Means-ends analysis
- A sudden insight
- *Functional fixedness
- Confirmation bias
> Seeing a coin only as money is functional fixedness. Means-ends analysis is closing the gap to a goal step by step. Insight would be seeing the new use. Confirmation bias is looking only for support.

Q: Planning a family function, with vague goals and many possible solutions, is a(n):
- Well-defined problem
- *Ill-defined problem
- Algorithmic problem
- Insight problem
> Vague goals and many good solutions make it ill-defined. A well-defined problem has one clear goal and rules. An algorithm could not settle it. An insight problem needs one sudden new view.

Q: The ability of language to refer to things not present is called:
- Arbitrariness
- Productivity
- Duality
- *Displacement
> Displacement is speaking of what is not here or not now. Arbitrariness means that a word does not resemble its meaning. Productivity is making new sentences. Duality means that meaningless sounds combine into meaningful words.

Q: The smallest unit of sound that changes meaning is the:
- *Phoneme
- Morpheme
- Syllable
- Syntax
> A phoneme is the smallest sound that changes meaning, as in "pin" and "bin". A morpheme is the smallest unit that has a meaning. A syllable is a beat of speech. Syntax is the order of words.

Q: Knowing when to use polite forms of address is part of:
- Syntax
- Phonology
- *Pragmatics
- Morphology
> Choosing "aap" or "tum" is pragmatics, the use of language between people. Syntax is about word order. Phonology is about sounds. Morphology is about units of meaning.

Q: At about what age do most children say their first words?
- 4 months
- *12 months
- 6 months
- 24 months
> Most children say a first word at about 12 months. At 4 months they coo. At 6 months they begin to babble. By 24 months they usually join two words.

Q: A child saying "foots" instead of "feet" shows:
- Telegraphic speech
- Babbling
- *Overregularisation
- A phonological error
> "Foots" uses the plural rule on an exception, which is overregularisation. Telegraphic speech leaves out small words. Babbling has no meaning. A phonological error would be a wrong sound.

Q: Who introduced the term "intelligence quotient"?
- *William Stern
- Lewis Terman
- David Wechsler
- Alfred Binet
> William Stern proposed the quotient in 1912. Lewis Terman made it popular with the Stanford-Binet. David Wechsler replaced it with the deviation IQ. Alfred Binet worked with mental age, not with a quotient.

Q: On a modern IQ test, the mean and standard deviation are:
- 100 and 10
- 50 and 10
- 100 and 20
- *100 and 15
> Modern tests use a mean of 100 and a standard deviation of 15. The pair 50 and 10 belongs to T scores. A mean of 100 with 10 or with 20 is not the usual IQ scale.

Q: Who proposed a single general factor, g?
- J. P. Guilford
- Louis Thurstone
- Howard Gardner
- *Charles Spearman
> Charles Spearman proposed g. J. P. Guilford described a large number of abilities. Louis Thurstone described seven primary abilities. Howard Gardner described multiple intelligences.

Q: Thinking of many unusual uses for a brick is an example of:
- Convergent thinking
- *Divergent thinking
- Deductive reasoning
- An algorithm
> Many different answers to one question is divergent thinking. Convergent thinking looks for the single right one. Deductive reasoning draws a conclusion from rules. An algorithm is a fixed procedure.
:::
`;
