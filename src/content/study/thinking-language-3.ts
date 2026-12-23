/* Module · Thinking, language, intelligence and creativity, Part III (Beginner level: intelligence and creativity). Original text written for VIBHA School of Psychology. */
export const part3 = String.raw`
# Part III · Beginner: intelligence and creativity

## 3.1 From one g to a hierarchy: the factor theories [core][beginner]
In 1.4 you met the big question: one ability or many? For about eighty years psychologists tried to answer it with numbers. They gave many tests to many people and looked at which scores go up and down together.

The tool is [[factor analysis = a statistical method that finds a few hidden abilities behind many test scores]]. If scores in vocabulary, reading and grammar rise together, one hidden **factor** may lie behind all three. [[How the method works -> statistics/3.7]] belongs to statistics.

### Spearman: one g
In 1904 **Charles Spearman** saw that children who did well in one school subject tended to do well in the others. All mental tests correlate positively. This is the [[positive manifold = the finding that people who do well on one mental test tend to do well on others]].

He explained it with a **two-factor theory**:

- **g**, general ability, takes part in every test.
- **s**, a specific factor, belongs to one test alone.

Tests that measure g best ask you to see a relation and use it. Hot is to cold as tall is to what?

**E. L. Thorndike** disagreed. He spoke of abstract, mechanical and **social** intelligence.

### Thurstone: seven abilities
**Louis Thurstone** gave 56 tests to university students and used another way of calculating. He found about seven **primary mental abilities**.

| Ability | Example |
|---|---|
| **Verbal comprehension** | Knowing what words mean |
| **Word fluency** | Many words with "s" in one minute |
| **Number** | Quick, correct sums |
| **Space** | Turning a shape in the mind |
| **Associative memory** | Remembering pairs of words |
| **Perceptual speed** | Spotting small differences fast |
| **Inductive reasoning** | Finding the rule in a series |

:::mnemonic Thurstone's seven: "Very Wise Nerds Sit And Play Riddles"
**V**erbal comprehension, **W**ord fluency, **N**umber, **S**pace, **A**ssociative memory, **P**erceptual speed, **R**easoning.
:::

Then he tested more mixed groups, and the seven correlated with one another. So he accepted a g above them. The quarrel became a question of **levels**.

### Guilford: a cube with no g
**J. P. Guilford** threw g out. In his **structure of intellect** each ability joins three things.

- An **operation**, what you do: cognition, memory, divergent production, convergent production, evaluation.
- A **content**, what you do it with: figural, symbolic, semantic, behavioural.
- A **product**, what comes out: units, classes, relations, systems, transformations, implications.

Five times four times six gives **120** abilities. He later split some of them, which made 150 and finally **180**.

:::widget worked
{
  "title": "Placing a task in Guilford's cube",
  "steps": [
    { "q": "Task: 'List as many uses as you can for a newspaper.' What is the operation?", "a": "Divergent production: generating many answers." },
    { "q": "What is the content?", "a": "Semantic: meanings and ideas expressed in words." },
    { "q": "What is the product?", "a": "Units (each separate use) or, if scored for categories of use, classes. Guilford classified 'unusual uses' as divergent production of semantic units, or of semantic classes when flexibility is scored." }
  ],
  "yourTurn": [
    { "q": "Task: 'Which number comes next: 3, 6, 12, 24, ...?' Name the operation, content and product.", "a": "Convergent production (one correct answer), symbolic content (numbers), and a relation or system (the doubling rule). Many textbooks call this 'convergent production of symbolic relations'." }
  ]
}
:::

Many cells of the cube were never measured, and his "separate" abilities do correlate. What has lasted is **divergent production**, the root of creativity tests.

### Vernon: a family tree
**Philip Vernon** put the pieces into a tree. At the top is g. Below it are two large groups: **v:ed**, verbal and educational, and **k:m**, practical, mechanical and spatial. Below these come smaller groups, and at the bottom the specific factors.

:::widget flow
{
 "title": "Vernon's hierarchy",
 "layout": "tree",
 "nodes": [
  {
   "id": "g",
   "label": "g (general ability)"
  },
  {
   "id": "v",
   "label": "v:ed (verbal-educational)",
   "parent": "g",
   "detail": "Verbal, numerical and educational abilities."
  },
  {
   "id": "k",
   "label": "k:m (practical-mechanical-spatial)",
   "parent": "g",
   "detail": "Spatial, mechanical and practical abilities."
  },
  {
   "id": "v1",
   "label": "Minor groups: verbal, number",
   "parent": "v"
  },
  {
   "id": "k1",
   "label": "Minor groups: spatial, mechanical, psychomotor",
   "parent": "k"
  }
 ],
 "caption": "Specific factors sit below the minor groups. Vernon showed that Spearman and Thurstone were describing different levels of one structure."
}
:::

So Spearman had described the top of the tree and Thurstone the middle.

### Fluid and crystallised
**Raymond Cattell** split g in another way.

- [[Fluid intelligence = the ability to reason about new problems without relying on what you have learned]] (**Gf**) peaks in early adulthood and then slowly falls.
- [[Crystallised intelligence = the knowledge and skills gathered through schooling and life]] (**Gc**) keeps growing or holds steady well into later life.

A young man learns a new phone faster. His grandmother knows more words and more about people. In Cattell's **investment theory** fluid ability is spent on learning and becomes crystallised knowledge. **John Horn** later lengthened the list to about nine broad abilities.

:::widget sort
{
  "prompt": "Fluid (Gf) or crystallised (Gc)?",
  "buckets": ["Fluid", "Crystallised"],
  "items": [
    { "text": "Solving a matrix puzzle with abstract shapes", "bucket": 0 },
    { "text": "Knowing the meaning of 'ephemeral'", "bucket": 1 },
    { "text": "Working out the rule in a new card game", "bucket": 0 },
    { "text": "Knowing who wrote the Indian Constitution's first draft", "bucket": 1 },
    { "text": "A retired judge's skill in interpreting a complex law", "bucket": 1, "why": "Expert knowledge built over decades is crystallised, and often grows with age." },
    { "text": "Spotting the pattern in a series of unfamiliar symbols", "bucket": 0 }
  ]
}
:::

This helps in clinic. In an early dementia, vocabulary often holds while new reasoning and memory fall. So a rich vocabulary can hide a real decline.

### Carroll and the model used today
**John Carroll** worked through more than 460 old sets of data. He found three layers, or strata: g at the top, about eight **broad** abilities below it, and about 70 **narrow** ones at the bottom.

:::widget layers
{
 "title": "Carroll's three strata",
 "shape": "pyramid",
 "layers": [
  {
   "label": "Stratum III: g",
   "detail": "One general ability shared by all tests."
  },
  {
   "label": "Stratum II: about eight broad abilities",
   "detail": "Fluid and crystallised intelligence, memory and learning, visual and auditory perception, retrieval, cognitive speed and decision speed."
  },
  {
   "label": "Stratum I: about 70 narrow abilities",
   "detail": "For example induction, vocabulary, memory span, spatial relations and perceptual speed."
  }
 ],
 "caption": "Modern tests report scores at all three."
}
:::

**Kevin McGrew** joined this with Cattell and Horn. The result is the **Cattell-Horn-Carroll** theory, or **CHC**. Most modern tests are built or read with it.

:::recall
1. What is the positive manifold, and how did Spearman explain it? || All mental tests correlate positively; a general factor g common to all.
2. List Thurstone's seven primary mental abilities. || Verbal comprehension, word fluency, number, space, associative memory, perceptual speed, inductive reasoning.
3. What are Guilford's three dimensions, and how many abilities in the final model? || Operations, contents, products; 180.
4. Contrast fluid and crystallised intelligence, including age trends. || Fluid: novel reasoning, peaks in early adulthood and declines. Crystallised: acquired knowledge, rises or holds into later life.
5. Name the three strata in Carroll's model. || g; about eight broad abilities; about 70 narrow abilities.
:::

:::mcq
Q: Which theorist proposed v:ed and k:m as major group factors?
- *Vernon
- Thurstone
- Spearman
- Carroll
> Vernon placed v:ed and k:m just below g. Thurstone had seven primary abilities. Spearman had only g and specific factors. Carroll's middle layer has about eight broad abilities.

Q: In Guilford's model, generating many different solutions to an open problem is classified as which operation?
- Cognition
- Convergent production
- Evaluation
- *Divergent production
> Many answers to an open problem is divergent production. Cognition is knowing or recognising. Convergent production leads to one right answer. Evaluation is judging how good an answer is.
:::

## 3.2 Beyond factors: Gardner, Sternberg, PASS and emotional intelligence [core][beginner]
The theories in 3.1 all began with test scores. But what if the tests leave out the dancer, the trader and the healer? From the 1980s, new theories began with the brain, with culture and with daily life.

### Gardner's many intelligences
**Howard Gardner** said that there is no single intelligence, but several, each with its own history. As evidence he pointed to abilities that brain damage can take away alone, and to [[savants = people with one outstanding ability alongside general difficulties]].

| Intelligence | Who shows it |
|---|---|
| **Linguistic** | A poet, a lawyer in court |
| **Logical-mathematical** | Srinivasa Ramanujan |
| **Spatial** | An architect, a kolam artist |
| **Musical** | A Carnatic singer |
| **Bodily-kinaesthetic** | A Kathak dancer, a surgeon |
| **Interpersonal** | A counsellor who reads others |
| **Intrapersonal** | A person who knows herself deeply |

In the 1990s he added an eighth, **naturalistic**: the farmer who reads soil and sky. He has considered a ninth, about the great questions of life, without fully accepting it.

:::widget sort
{"prompt": "Which of Gardner's intelligences does each person show most?", "buckets": ["Linguistic", "Spatial", "Bodily-kinaesthetic", "Interpersonal"], "items": [{"text": "A radio jockey who can talk wittily for an hour with no script", "bucket": 0, "why": "Skill with words and their sound and meaning."}, {"text": "A woman who draws a perfect kolam freehand on her doorstep each morning", "bucket": 1, "why": "Seeing and holding patterns in space."}, {"text": "A fast bowler who adjusts his run-up and wrist without thinking", "bucket": 2, "why": "Fine control of the body."}, {"text": "A school counsellor who senses which student is upset before anyone speaks", "bucket": 3, "why": "Reading other people's moods and intentions."}, {"text": "A taxi driver who never needs a map in a city of 20 million", "bucket": 1, "why": "Spatial: mental maps and routes."}, {"text": "A village leader who settles family disputes so both sides feel heard", "bucket": 3, "why": "Understanding and influencing others."}]}
:::

### What to think of Gardner
Teachers love the theory, and it reminds us that talent has many forms. As science it is weak. Most of the abilities correlate when they are measured. He gave no standard tests. Some would call dance a **talent** and not an intelligence.

:::trap Learning styles are not the same thing, and they do not work
Many schools teach children as "visual" or "auditory" learners. Studies do not show that matching the teaching to a style improves learning. Good explanation, examples and practice help everyone.
:::

### Sternberg's three sides
**Robert Sternberg** described three sides in his **triarchic theory**.

- **Analytical** (componential) is close to IQ. It has **metacomponents** that plan and check, **performance components** that carry out steps, and **knowledge-acquisition components** that learn.
- **Creative** (experiential) deals with what is new and makes the familiar automatic.
- **Practical** (contextual) means adapting to a setting, changing it, or leaving for a better one. It uses [[tacit knowledge = practical know-how that is rarely taught or put into words]].

:::widget flow
{
 "title": "Sternberg's triarchic theory",
 "layout": "tree",
 "nodes": [
  {
   "id": "s",
   "label": "Successful intelligence"
  },
  {
   "id": "a",
   "label": "Analytical (componential)",
   "parent": "s",
   "detail": "Metacomponents plan and monitor; performance components carry out steps; knowledge-acquisition components learn."
  },
  {
   "id": "c",
   "label": "Creative (experiential)",
   "parent": "s",
   "detail": "Handling novelty and automatising the familiar."
  },
  {
   "id": "p",
   "label": "Practical (contextual)",
   "parent": "s",
   "detail": "Adapting to, shaping or selecting environments, using tacit knowledge."
  }
 ]
}
:::

Later he spoke of **successful intelligence**: reaching your own goals, in your own society, by using all three.

:::widget reveal
{
  "prompt": "Sternberg's team tested rural Luo children in Kenya on their knowledge of the natural herbal medicines used in their villages, and on conventional school-based tests of vocabulary. Predict the correlation between the two.",
  "answer": "It was negative: children with more practical herbal knowledge scored lower on school-type tests. In their community, investing in local practical knowledge, not schooling, was what mattered for adult life. Practical and academic intelligence can diverge, and 'intelligence' partly means adapting to what your setting values. Similarly, Brazilian children selling goods on the street did complex calculations correctly in the market but struggled with the same sums written as school problems."
}
:::

### PASS: a theory born in India and Canada
**J. P. Das**, born in Odisha, began with the brain. The Russian neuropsychologist **Alexander Luria** had described three working units in it. With **Jack Naglieri** and others Das turned them into four processes. The first letters give the name **PASS**.

| Process | What it does | Main regions |
|---|---|---|
| **Planning** | Choosing a way, checking, correcting | Frontal lobes |
| **Attention** | Staying awake, resisting distraction | Brainstem, with frontal links |
| **Simultaneous** | Seeing parts together as one whole | Occipital and parietal |
| **Successive** | Keeping things in order | Frontal and temporal |

:::widget brainmap
{
 "title": "PASS processes and Luria's three units",
 "focus": [
  "brainstem",
  "occipital",
  "parietal",
  "temporal",
  "prefrontal"
 ],
 "notes": {
  "brainstem": "First unit, with the reticular system: attention-arousal.",
  "occipital": "Second unit: simultaneous processing, together with the parietal lobe.",
  "parietal": "Second unit: simultaneous processing, integrating parts into wholes.",
  "temporal": "Second unit: successive processing, keeping information in serial order (with frontal regions).",
  "prefrontal": "Third unit: planning, strategy and self-monitoring."
 }
}
:::

Simultaneous processing reads a map. Successive processing repeats a phone number.

:::widget sort
{
  "prompt": "Which PASS process does each task mainly use?",
  "buckets": ["Planning", "Attention", "Simultaneous", "Successive"],
  "items": [
    { "text": "Repeating a string of digits in the same order", "bucket": 3 },
    { "text": "Choosing the best strategy to find all the numbers in a grid quickly", "bucket": 0 },
    { "text": "Crossing out every target shape on a page full of distractors", "bucket": 1 },
    { "text": "Understanding a diagram showing how parts of a machine fit together", "bucket": 2 },
    { "text": "Sounding out the letters of an unfamiliar word in order", "bucket": 3 },
    { "text": "Answering 'The circle is under the square; which is on top?'", "bucket": 2, "why": "Grasping a spatial relationship as a whole is simultaneous processing." }
  ]
}
:::

### What PASS is used for
The **Cognitive Assessment System**, or CAS, measures the four processes. It relies less on what was learned at school.

It asks **why** a child fails and not only **how far**. Many children who read poorly are weak in successive processing, since sounding out a word means keeping sounds in order. The **PREP** programme trains this. More on [[learning disorders -> child/2.4]] is in child psychiatry.

### Emotional intelligence
Is it also intelligent to notice that a friend is hurt? Three different things go by one name here.

- **Ability model** (**Peter Salovey** and **John Mayer**): emotional intelligence is a skill with four branches: **perceiving, using, understanding** and **managing** emotions. The MSCEIT tests it.
- **Mixed model** (**Daniel Goleman**): his popular book added motivation, empathy and social skills.
- **Trait model** (**K. V. Petrides**): how emotionally able people **think** they are, asked by questionnaire.

As a skill it helps to predict some results in work and friendship, but only a little beyond IQ and personality. The other two overlap a great deal with personality. The slogan that "EQ matters more than IQ" has no good support.

:::widget timeline
{"prompt": "Put the theories of intelligence in the order they were first put forward.", "events": [{"label": "Spearman: one general factor, g, plus specific factors", "when": "1904"}, {"label": "Thurstone: about seven primary mental abilities", "when": "1938"}, {"label": "Vernon: a hierarchy with g at the top", "when": "1950"}, {"label": "Guilford: the structure of intellect cube", "when": "1955"}, {"label": "Gardner: multiple intelligences", "when": "1983"}, {"label": "Sternberg: the triarchic theory", "when": "1985"}, {"label": "Carroll: the three-stratum theory", "when": "1993"}], "why": "The field moved from one g, to many abilities, to hierarchies that hold both, and then broadened what counts as intelligence. Carroll's strata now anchor the CHC model behind most modern tests."}
:::

:::recall
1. Name Gardner's eight intelligences. || Linguistic, logical-mathematical, spatial, musical, bodily-kinaesthetic, interpersonal, intrapersonal, naturalistic.
2. Name Sternberg's three aspects of intelligence. || Analytical (componential), creative (experiential), practical (contextual).
3. What does PASS stand for, and whose model of the brain is it based on? || Planning, Attention, Simultaneous, Successive; Luria's three functional units.
4. Which test measures PASS processes? || The Cognitive Assessment System (CAS), by Naglieri and Das.
5. Name the four branches of the Mayer-Salovey model. || Perceiving, using, understanding and managing emotions.
:::

:::mcq
Q: In PASS theory, remembering a phone number digit by digit in order relies mainly on:
- Planning
- Attention
- *Successive processing
- Simultaneous processing
> Keeping digits in their order is successive processing. Planning is choosing a way to do a task. Attention is needed too, but it does not hold the order. Simultaneous processing takes in a whole at once.

Q: Sternberg's componential subtheory includes which three kinds of component?
- Fluid, crystallised and visual-spatial
- *Meta, performance and knowledge-acquisition
- Planning, attention and successive coding
- Linguistic, spatial and musical abilities
> The componential side has metacomponents, performance and knowledge-acquisition components. Fluid, crystallised and visual-spatial belong to the Cattell-Horn line. Planning, attention and successive coding are from PASS. Linguistic, spatial and musical are Gardner's.
:::

## 3.3 Measuring intelligence: tests, disability and giftedness [core][beginner]
Theories become real when a child sits in front of you and the family asks, "Is he slow?" An intelligence test can help to answer. Used badly, it can harm for years. So this section is about tests **and** about care.

### The tests you will hear about
| Test | What to know |
|---|---|
| **Stanford-Binet** | Ages 2 to old age, five factors, verbal and non-verbal |
| **Wechsler scales** | WAIS for adults, WISC for children, WPPSI for the youngest |
| **Raven's Progressive Matrices** | Patterns with a missing piece, no words, strong in g |
| **Kaufman battery (KABC)** | For children, based on Luria and CHC |
| **Cognitive Assessment System** | The four PASS processes |

The first two have a mean of 100 and a standard deviation of 15. A Wechsler report gives a full-scale IQ and index scores, such as verbal comprehension and working memory. Read the indexes. An average can hide one strong side and one weak side.

### Tests made or adapted in India
A test compares a person with a group, its [[norms = the scores of a large comparison group that give meaning to one person's score]]. If the group is American, the score of a child from Nashik means little.

- **Bhatia Battery**: for Indians with little schooling. Its five parts are Koh's block design, pass-along, pattern drawing, immediate memory and picture construction.
- **Binet-Kamat test**: an Indian form of the Stanford-Binet.
- **MISIC**, or Malin's scale: an Indian form of the Wechsler scale for children.
- **Vineland Social Maturity Scale**, Indian form: daily living skills, not IQ.

Many of these norms are decades old. Ask for the year of the norms, and be careful near any cut-off. [[Choosing an intelligence test in India -> assessment/2.2]] goes further.

### Intellectual disability: three conditions
**DSM-5-TR** asks for all three.

1. **Intellectual deficits**, confirmed by clinical assessment **and** an individual test. The score is usually about two standard deviations below the mean, roughly 65 to 75 when the error of measurement is counted.
2. **Adaptive deficits**: the person needs support in daily life. This covers the **conceptual** area (money, time, reading), the **social** and the **practical**.
3. **Beginning in the developmental period**.

:::widget flow
{
 "title": "Deciding on intellectual disability",
 "layout": "chain",
 "nodes": [
  {
   "id": "sc",
   "label": "Rule out other causes",
   "detail": "Hearing, vision, language of testing, missed schooling, emotional problems."
  },
  {
   "id": "iq",
   "label": "Intellectual functioning",
   "detail": "Clinical assessment plus an individual standardised test with appropriate norms; about two standard deviations below the mean."
  },
  {
   "id": "ad",
   "label": "Adaptive functioning",
   "detail": "Conceptual, social and practical skills, measured with a scale such as the Vineland and information from family and school."
  },
  {
   "id": "on",
   "label": "Onset in childhood",
   "detail": "Delays present during the developmental period."
  },
  {
   "id": "sv",
   "label": "Severity",
   "detail": "Set by adaptive functioning: mild, moderate, severe or profound."
  }
 ],
 "caption": "Every step is needed. An IQ score alone never makes the diagnosis."
}
:::

Before you decide, check hearing, sight, schooling and the language of the test. The word "retardation" is out of date and hurts people. Do not use it.

### How severe?
In DSM-5-TR the level depends on **adaptive functioning**, not on the IQ. It asks how much support the person needs.

**ICD-11** calls the condition **disorder of intellectual development** and looks at intellectual and adaptive behaviour together. Mild is about 2 to 3 standard deviations below the mean, and moderate about 3 to 4. Severe and profound lie more than 4 below and are told apart by adaptive behaviour.

Older papers and many certificates still use the bands of ICD-10.

| Level | IQ in ICD-10 | A typical adult |
|---|---|---|
| **Mild** | 50 to 69 | Often works and lives with some support |
| **Moderate** | 35 to 49 | Learns self-care and simple work, with supervision |
| **Severe** | 20 to 34 | Speaks little, needs a lot of support |
| **Profound** | under 20 | Needs constant care |

About 85 in 100 people with the condition are in the mild group.

### Work through a case
:::widget build
{
  "vignette": "Arjun, 9, from a village near Nashik, is in Class 3 and cannot yet read simple words or add two-digit numbers. On an individually given test with Indian norms his IQ is 62. He dresses and bathes himself, but cannot buy things at the shop or travel alone to school as his younger cousin does. His mother says he was late to walk and talk. He has attended school regularly, speaks Marathi at home and was tested in Marathi.",
  "rule": "Tick what is present for DSM-5-TR intellectual disability. All three criteria are needed: intellectual deficit, adaptive deficit, and onset in the developmental period.",
  "symptoms": [
    { "label": "Intellectual deficit confirmed by standardised testing (about 2 SD below the mean)", "present": true, "core": true, "why": "An IQ of 62 on a properly normed test in his own language." },
    { "label": "Deficits in adaptive functioning (conceptual and practical)", "present": true, "core": true, "why": "Academic skills, money and travel independence lag well behind same-age peers." },
    { "label": "Onset during the developmental period", "present": true, "core": true, "why": "Delayed milestones and current age 9." },
    { "label": "Poor schooling or testing in an unfamiliar language as the explanation", "present": false, "why": "He attended regularly and was tested in his home language, which makes this explanation less likely." },
    { "label": "Severity set mainly by the IQ score", "present": false, "why": "In DSM-5-TR, severity is set by adaptive functioning." }
  ],
  "need": 3,
  "needCore": true,
  "verdict": "All three DSM-5-TR criteria are met, consistent with mild intellectual disability (severity judged by his adaptive functioning). Next: check hearing and vision, screen for causes (genetic, perinatal, iodine deficiency, lead), plan special educational support, and help the family apply for a disability certificate under the RPwD Act 2016 to access benefits."
}
:::

Tell the family what he **can** do and what comes next. If a child has lost skills, has fits or has an unusual head size or face, a doctor should look for the cause soon. People with intellectual disability also face more abuse and more illness that nobody notices, so ask about both.

### Gifted children
From 1921 **Lewis Terman** followed over 1,500 bright children in California into old age. On average they were healthier and more successful than others. The "mad, frail genius" is a myth. But none of them won a Nobel Prize, and two children who had just missed his cut-off did.

:::widget guess
{"prompt": "IQ tests are scaled to a mean of 100 and a standard deviation of 15. Roughly what percentage of people score above 130, two standard deviations above the mean?", "min": 0, "max": 20, "step": 0.5, "unit": "percent", "answer": [1.5, 3], "reveal": "About 2 percent (2.3 percent on a perfect normal curve). That is about 1 child in 44. Many schemes for gifted children use 130 as a cut-off, but ability, creativity and commitment together predict achievement better than an IQ score alone.", "clinician": "The same symmetry gives about 2 percent below 70, which is why about 70 has long been used as a guide, together with adaptive deficits, for intellectual disability. Remember the standard error of measurement: a score of 72 has a 95 percent band of roughly 66 to 78."}
:::

So IQ is not enough. **Joseph Renzulli** drew **three rings**: above-average ability, **creativity** and **task commitment**. Giftedness lies where all three meet. **Françoys Gagné** separated a **gift**, which is natural, from a **talent**, which has been developed.

A [[twice-exceptional = gifted and also having a disability, such as autism or a learning disorder]] child is easily missed. The gift hides the difficulty, and the difficulty hides the gift.

:::recall
1. What are the three DSM-5-TR criteria for intellectual disability? || Intellectual deficits confirmed by testing, adaptive deficits, onset in the developmental period.
2. How is severity determined in DSM-5-TR? || By adaptive functioning, not IQ.
3. Give the ICD-10 IQ bands for mild, moderate, severe and profound. || 50 to 69; 35 to 49; 20 to 34; below 20.
4. Name the five subtests of the Bhatia Battery. || Koh's block design, pass-along, pattern drawing, immediate memory, picture construction.
5. State Renzulli's three-ring model. || Giftedness is the overlap of above-average ability, creativity and task commitment.
:::

:::mcq
Q: Which Indian test is an adaptation of the Wechsler Intelligence Scale for Children?
- Bhatia Battery
- Binet-Kamat test
- Vineland Social Maturity Scale
- *MISIC
> MISIC is Malin's Indian form of the Wechsler children's scale. The Bhatia Battery was made in India as a set of performance tests. The Binet-Kamat test comes from the Stanford-Binet. The Vineland scale measures daily living skills, not IQ.
:::

## 3.4 Creativity: process, person and product [core][beginner]
Intelligence tests ask for the right answer. Creativity asks for a **new** and **useful** one. In 1.4 you met divergent thinking. Now see how an idea is born, how it is measured and what helps it to grow.

### Four stages of an idea
**Graham Wallas** described them in 1926: **preparation, incubation, illumination** and **verification**.

:::widget flow
{
 "title": "Wallas's four stages of creative thought",
 "layout": "chain",
 "nodes": [
  {
   "id": "p",
   "label": "Preparation",
   "detail": "Hard, conscious work: defining the problem and gathering knowledge."
  },
  {
   "id": "i",
   "label": "Incubation",
   "detail": "Setting it aside; misleading approaches fade and processing continues."
  },
  {
   "id": "il",
   "label": "Illumination",
   "detail": "The sudden insight, often preceded by a feeling it is coming."
  },
  {
   "id": "v",
   "label": "Verification",
   "detail": "Testing, checking and refining the idea."
  }
 ],
 "caption": "Real creative work loops back through these stages many times."
}
:::

The mathematician **Henri Poincaré** had worked on a problem for weeks. The answer came as he stepped on to a bus. It seemed to come from nowhere, but the weeks of work had come first.

:::example Ramanujan and illumination
Srinivasa Ramanujan said that formulae came to him in dreams, given by the goddess Namagiri of Namakkal. Psychologists read such accounts as illumination after years of intense **preparation**: he had filled notebooks with calculations since his teens. The stages describe an experience; they do not mean ideas arrive without work.
:::

### How ideas are counted
**Guilford** asked, "How many uses can you find for a brick?" Answers get four scores.

- **Fluency**: how many ideas.
- **Flexibility**: how many different **kinds** of idea.
- **Originality**: how rare they are.
- **Elaboration**: how much detail.

:::widget worked
{
  "title": "Scoring a divergent thinking response",
  "steps": [
    { "q": "Asked for uses of a newspaper, Rohan writes: read news, wrap fish, wrap vegetables, wrap gifts, make a paper boat, swat a fly. What is his fluency score?", "a": "6: the number of relevant ideas." },
    { "q": "What is his flexibility score, if categories are: reading, wrapping, craft, and hitting?", "a": "4 categories: reading (1), wrapping (3), craft (1), hitting (1)." },
    { "q": "Which ideas are likely to score for originality, and why?", "a": "Originality depends on how rare a response is in the norm group. 'Read news' and 'wrap things' are common and score zero; 'paper boat' and 'swat a fly' are moderately common; a truly rare idea (for example 'shred it as bedding for a pet rabbit') would score highest." }
  ],
  "yourTurn": [
    { "q": "Priya lists ten ways to use a brick, all of them building something (a wall, a step, a bench, a barbecue, and so on). Comment on her fluency and flexibility.", "a": "High fluency (10) but low flexibility (one category: building). She generates many ideas but stays within one frame: a sign of mental set in creative thinking." }
  ]
}
:::

### Other ways to measure it
- The **Torrance Tests of Creative Thinking** use words and pictures, such as making drawings out of circles. Childhood scores predicted creative work in adult life to some degree.
- **Sarnoff Mednick's** **Remote Associates Test** gives three words and asks for the one that links them. Cottage, Swiss, cake: cheese.
- In the [[consensual assessment technique = experts rate real products independently, and their agreement is used as the score]] judges rate real poems or collages.
- In India, tests by **Baqer Mehdi** and **B. K. Passi** are widely used in research on schools.

Divergent thinking is not the whole of creativity. A person may list fifty uses for a brick and never make anything.

### Mednick, and Sternberg with Lubart
Why are some people more creative? Mednick said that they link **distant** ideas. Say "table". Most people think at once of "chair" and then of little else. A creative person has many weaker links: table, plateau, water level, timetable. He called this a **flat associative hierarchy**.

**Robert Sternberg** and **Todd Lubart** used a picture from the market. Creative people **buy low and sell high**. They take up an idea that nobody wants, make it accepted, and move on to the next. They need six resources: ability, knowledge, thinking style, personality, motivation and a good environment.

### Amabile: the wish must come from inside
In **Teresa Amabile's** **componential model** three things must meet: skill in the field, creative ways of working, and [[intrinsic motivation = doing something because it is interesting or enjoyable in itself]].

:::widget reveal
{
  "prompt": "Amabile asked creative-writing students to write a short poem, then to rank reasons for writing. One group ranked extrinsic reasons (getting published, impressing teachers); another ranked intrinsic ones (enjoying words, expressing feelings). Then they wrote a second poem. Predict what experts thought of the second poems.",
  "answer": "The extrinsic group's second poems were rated as less creative than their first, while the intrinsic group's stayed the same. Simply thinking about external rewards for a few minutes lowered creativity. This supports the intrinsic motivation principle, though later work shows that rewards that inform and support autonomy can help."
}
:::

Pressure and rewards that control people can reduce creativity. Rewards that inform and encourage need not. [[Self-determination -> motivation-emotion/2.1]] explains why.

### It takes a field to say so
A new idea counts as creative only when somebody accepts it. **Mihaly Csikszentmihalyi** described a system of three: the **individual**, the **domain** with its knowledge and rules, and the **field**, the people who decide what gets in. Van Gogh painted the same pictures before and after the field changed its mind.

**James Kaufman** and **Ronald Beghetto** remind us that creativity comes in sizes. This is the **four C model**.

:::widget layers
{
 "title": "The four Cs of creativity",
 "shape": "pyramid",
 "layers": [
  {
   "label": "Big-C",
   "detail": "Eminent, field-changing creativity: Ramanujan's mathematics, Tagore's poetry."
  },
  {
   "label": "Pro-c",
   "detail": "Professional creativity from years of expertise: an architect, a researcher, a composer."
  },
  {
   "label": "Little-c",
   "detail": "Everyday creativity: a new recipe, a clever way to arrange a small flat."
  },
  {
   "label": "Mini-c",
   "detail": "Personal insights while learning: suddenly understanding why d′ and the criterion are separate."
  }
 ],
 "caption": "Most creativity lives at the base, and all of it counts."
}
:::

In therapy the small sizes matter. A patient who finds a new way to get through a bad evening has been creative.

:::recall
1. Name Wallas's four stages. || Preparation, incubation, illumination, verification.
2. Name the four classic scores in divergent thinking tests. || Fluency, flexibility, originality, elaboration.
3. What does Mednick's Remote Associates Test measure? || The ability to find a word linking three remote words (associative creativity).
4. State Amabile's intrinsic motivation principle. || People are most creative when driven by interest and enjoyment rather than external pressure.
5. Name Csikszentmihalyi's three elements. || Individual, domain, field.
:::

:::mcq
Q: In divergent thinking scoring, the number of different categories of response is called:
- Fluency
- *Flexibility
- Originality
- Elaboration
> Flexibility counts the different kinds of idea. Fluency counts all the ideas. Originality asks how rare they are. Elaboration asks how detailed they are.

Q: The idea that creative people pursue undervalued ideas and abandon them once they become popular comes from:
- Mednick's associative theory of creativity
- Amabile's componential model of creativity
- *Sternberg and Lubart's investment theory
- Wallas's four-stage model of creative thought
> "Buy low, sell high" is the investment theory of Sternberg and Lubart. Mednick's theory is about distant links between ideas. Amabile's model stresses inner motivation. Wallas described four stages in time.
:::

## 3.5 Level check · Beginner [core][beginner]
Score 80 percent or more to open the Advanced level.

:::mcq
Q: The basic level of categorisation is the level that:
- *Is named first and is the most informative
- Is the level children learn last of all
- Is the most abstract and inclusive level
- Is the level that contains only one member
> The basic level, such as chair or mango, is named first and tells you most. Children learn it first, not last. The most abstract level is the superordinate one. A level with only one member is no category at all.

Q: Which argument form is valid?
- Affirming the consequent
- Denying the antecedent
- Belief bias
- *Modus tollens
> Modus tollens is valid: if Q is not so, P can't be so. Affirming the consequent goes backwards from Q. Denying the antecedent goes from not P to not Q. Belief bias is an error of judgement, not a form of argument.

Q: In the Wason selection task (E, K, 4, 7), most people fail to choose:
- *7
- K
- 4
- E
> Turning 7 could show a vowel behind it and break the rule, yet few choose it. K has nothing to do with the rule. The 4 is often chosen, although it can't break the rule. E is chosen by nearly everyone, and rightly.

Q: Herbert Simon's term for choosing an option that is good enough is:
- Optimising
- Anchoring
- *Satisficing
- Framing
> Satisficing is taking what is good enough. Optimising is looking for the very best. Anchoring is staying close to a first number. Framing is the effect of how a choice is worded.

Q: Judging that Linda is more likely to be a feminist bank teller than a bank teller shows:
- Anchoring on her age and job
- *The conjunction fallacy
- Availability of bank tellers in memory
- Loss aversion about her career
> Two things together can't be more likely than one of them, so this is the conjunction fallacy. Anchoring would need a starting value. Availability is about how easily examples come to mind. Loss aversion is about losses and gains.

Q: The finding that losses weigh more heavily than equal gains is part of:
- Expected utility theory
- The recognition heuristic
- *Prospect theory
- Mental models theory
> Loss aversion belongs to prospect theory. Expected utility theory treats gains and losses alike. The recognition heuristic is about known names. Mental models theory explains reasoning.

Q: According to Flavell, "I am better at remembering faces than names" is metacognitive knowledge about:
- Tasks
- *Persons
- Strategies
- Planning
> It is about yourself, so it is knowledge of persons. Knowledge of tasks is about how hard a task is. Knowledge of strategies is about what helps. Planning belongs to regulation, not to knowledge.

Q: Which researcher studied private speech as a tool for self-regulation?
- Piaget
- Chomsky
- Skinner
- *Vygotsky
> Vygotsky saw private speech as a tool that later becomes inner speech. Piaget called it egocentric and expected it to fade. Chomsky wrote about inborn grammar. Skinner wrote about verbal behaviour and reinforcement.

Q: Which concept is linked to Chomsky?
- *The language acquisition device
- Mands and tacts
- The zone of proximal development
- Egocentric speech
> The language acquisition device is Chomsky's. Mands and tacts are Skinner's. The zone of proximal development is Vygotsky's. Egocentric speech is Piaget's.

Q: Thurstone's work led him to propose:
- *About seven primary mental abilities
- A single g with no group factors
- 180 structure-of-intellect abilities
- Eight multiple intelligences
> Thurstone found about seven primary abilities. A single g without groups is Spearman's view. The 180 abilities are Guilford's. The eight intelligences are Gardner's.

Q: Crystallised intelligence:
- Peaks in adolescence and falls sharply
- Is measured best by abstract matrices
- Is unaffected by education
- *Rises or holds steady well into later adulthood
> Crystallised knowledge holds or grows well into later life. It does not peak in adolescence. Abstract matrices measure fluid intelligence. Education affects it strongly, as it is made of what we learn.

Q: In PASS theory, which process depends mainly on the frontal lobes?
- Simultaneous
- *Planning
- Attention
- Successive
> Planning depends mainly on the frontal lobes. Simultaneous processing uses occipital and parietal areas. Attention begins with the brainstem. Successive processing uses frontal and temporal areas together.

Q: Which test of intelligence is non-verbal and highly g-loaded?
- Torrance Tests of Creative Thinking
- Vineland Social Maturity Scale
- *Raven's Progressive Matrices
- MSCEIT
> Raven's matrices use patterns without words and measure g well. The Torrance tests measure creative thinking. The Vineland scale measures daily skills. The MSCEIT measures emotional intelligence.

Q: In DSM-5-TR, the severity of intellectual disability is based on:
- The full-scale IQ
- The age at diagnosis
- *Adaptive functioning
- The number of failed subtests
> DSM-5-TR sets the level by adaptive functioning, the support a person needs. The full-scale IQ helps the diagnosis but not the level. Age at diagnosis plays no part. Failed subtests are not counted.

Q: The four Cs of creativity (Kaufman and Beghetto) are:
- Convergent, creative, critical, curious
- Copy, change, combine, create
- Cognition, content, context, culture
- *Mini-c, little-c, Pro-c and Big-C
> Mini-c, little-c, Pro-c and Big-C run from a personal insight to work that changes a field. The other three lists use words with c, but they are not from this model.
:::
`;
