/* Module · Thinking, language, intelligence and creativity, Part IV (Advanced) and the exam zone. Original text written for VIBHA School of Psychology. */
export const part4 = String.raw`
# Part IV · Advanced: nature, culture and the clinic

## 4.1 Heredity, environment and the Flynn effect [core][advanced]
Part III showed that people differ on tests. Why do they differ? "Is it in the genes?" is a question that families ask and that politics has misused. You need to answer it exactly.

### What heritability means
[[Heritability = the share of the differences between people in one group that goes with differences in their genes]] is about **differences**, in **one population**, at **one time**. If it is 0.7 for IQ in a group, then 70 percent of the **variation** in that group goes with genetic variation. It does not mean that 70 percent of Asha's IQ comes from her genes.

:::widget compare
{"title": "What heritability does and does not tell you", "a": {"label": "What it says", "points": ["How much of the variation between people in one population goes with genetic variation", "True only for that population, at that time, in those environments", "Can rise when environments become more equal"], "summary": "Heritability is a statement about differences in a group."}, "b": {"label": "What it does not say", "points": ["How much of one person's IQ is 'from genes'", "That a trait cannot be changed by environment", "Anything about why two groups differ on average", "That the trait is fixed at birth"], "summary": "Height is highly heritable, yet average height rose sharply with better food. Lewontin's seeds make the same point for groups."}}
:::

It also depends on the surroundings. Give every child the same good school and food, and the heritability of marks goes **up**. Only genetic differences are then left to matter.

### Two trays of seeds
**Richard Lewontin** gave the best picture. Take a handful of mixed seeds. Sow half in rich soil and half in poor soil. Within each tray, the plants differ because of their genes. Between the trays, the difference comes only from the soil.

So high heritability **within** groups tells you **nothing** about why two groups differ on average. Anyone who says otherwise about castes, classes or nations is wrong in logic, before we even look at data.

### Twins and adopted children
Large reviews give roughly these correlations in IQ. Compare people who share genes with people who share a home.

| Pair | Correlation, about |
|---|---|
| Identical twins, raised together | 0.85 |
| Identical twins, raised apart | 0.75 |
| Fraternal twins, raised together | 0.60 |
| Brothers and sisters, raised together | 0.45 |
| Parent and child, living together | 0.40 |
| Adopted siblings in childhood | 0.30, near 0 by adulthood |

Twins raised apart are still very alike, so genes matter. Adopted siblings are somewhat alike as children, so the home matters too, but this effect fades. [[What twin studies assume -> brain/4.5]] is worth knowing before you lean on them.

### Genes matter more with age
Common sense says that experience adds up, so genes should count less in adults. The data say the opposite.

:::widget guess
{
  "prompt": "Twin studies suggest that the heritability of IQ changes with age. In adulthood it is estimated at about 0.6 to 0.8. Roughly what is it in early childhood?",
  "min": 0,
  "max": 1,
  "step": 0.05,
  "unit": "(proportion)",
  "answer": [0.2, 0.45],
  "reveal": "About 0.2 to 0.4. Heritability rises with age, a pattern called the Wilson effect. One explanation is gene-environment correlation: as children grow, they increasingly choose and shape environments that suit their genetic tendencies (a child who enjoys reading seeks out books), so genetic differences are amplified."
}
:::

The rise is called the **Wilson effect**. The reason may lie in how genes and surroundings come together. This is [[gene-environment correlation = people with certain genes tending to live in certain surroundings]].

:::widget flow
{
 "title": "How genes and environments correlate",
 "layout": "tree",
 "nodes": [
  {
   "id": "r",
   "label": "Gene-environment correlation"
  },
  {
   "id": "pa",
   "label": "Passive",
   "parent": "r",
   "detail": "Parents give both genes and a home: musical parents pass on genes and fill the house with music."
  },
  {
   "id": "ev",
   "label": "Evocative",
   "parent": "r",
   "detail": "A child's traits draw responses: a curious child gets more explanations from adults."
  },
  {
   "id": "ac",
   "label": "Active",
   "parent": "r",
   "detail": "Niche-picking: an older child seeks out friends, books and activities that suit her."
  }
 ],
 "caption": "Active correlation grows with age, one reason heritability rises from childhood to adulthood."
}
:::

As children grow, they choose more for themselves, and so the active kind grows.

### When surroundings set the limit
In some American studies heritability was much lower in poor families. Poverty may stop ability from showing. Reviews found this mostly in the United States, and not in Western Europe or Australia, where support for poor families is stronger. This is a [[gene-environment interaction = genes having a different effect in different surroundings]].

No single "gene for intelligence" exists. Thousands of variants each add a tiny bit. Scores built from them predict little for one person. They predict even less for Indians, as most of the samples were European. Do not use them to advise a family.

### What raises and lowers IQ
- **School**: each extra year adds about 1 to 5 points.
- **Rescue from neglect**: in Romania, children moved from bare orphanages to foster families gained most if they moved before about age two.
- **Iodine**: severe lack of it in pregnancy and early life lowers intelligence. India's iodised salt protects millions of minds.
- **Lead, severe anaemia and hunger** in early life lower scores.
- **Good preschool programmes**: the gain in IQ often fades, yet years later more of the children finish school and have work.

Ask about these in every child who learns slowly. Some of them can be treated.

### The Flynn effect
**James Flynn** showed that average scores **rose by about 3 points every ten years** through the twentieth century, in many countries. The rise was largest on fluid tests such as Raven's matrices.

Genes can't change so fast. So the cause lies in the surroundings: better food and health, more schooling, smaller families, a more complex world and practice with tests. Flynn said that we now wear "scientific spectacles". Asked what a dog and a rabbit have in common, a villager of 1900 said, "You hunt rabbits with dogs." We say, "Both are mammals."

In some rich countries scores have stopped rising or have begun to fall. In Norway this was seen **between brothers** in the same family, so genes are not the reason there either.

### Old norms mislead
:::widget decide
{
  "scene": "A school in Lucknow is still using a 1960s-normed intelligence test to decide which children need special education support. A child scores 76.",
  "ask": "What is the best interpretation?",
  "choices": [
    { "label": "The score is accurate; tests do not go out of date", "verdict": "harm", "outcome": "The child's needs are misjudged, and others in the school are misclassified too.", "why": "Because of the Flynn effect, old norms make today's children score higher than they would on current norms. The child's true standing may be lower than 76, and the misclassification could mean missing support or, in other settings, wrongly applying a label." },
    { "label": "Old norms inflate scores; retest with a recently normed test suitable for Indian children, and assess adaptive functioning before any decision", "verdict": "best", "outcome": "On current norms with an adaptive behaviour assessment, the child's needs are clearer and support is planned.", "why": "The Flynn effect means norms must be recent. Decisions about support and diagnosis must never rest on an IQ score alone." },
    { "label": "Subtract exactly 3 points per decade and use the corrected score", "verdict": "ok", "outcome": "A rough correction is better than none, but it is imprecise and not accepted for decisions.", "why": "Flynn effects vary by test, country and ability. Correcting old norms is a stopgap; retesting with current norms is the standard." }
  ]
}
:::

A score also has an error of measurement, usually about 5 points on either side. Report the range, the test and the year of its norms. In India a certificate for intellectual disability needs an IQ from a proper test **and** an assessment of adaptive behaviour.

:::recall
1. Define heritability and give two common misunderstandings. || The proportion of trait variation in a population associated with genetic variation. It does not apply to individuals, and it does not explain differences between groups.
2. What is the Wilson effect? || Heritability of IQ rises from childhood to adulthood.
3. Name the three kinds of gene-environment correlation. || Passive, evocative, active.
4. What is the Flynn effect, and why must its cause be environmental? || A rise of about 3 IQ points per decade; genes cannot change that quickly.
5. Name two environmental factors that reliably affect IQ. || Schooling, iodine and nutrition, lead, early deprivation.
:::

:::mcq
Q: Two groups of children differ on average in IQ, and IQ heritability within each group is 0.7. What can be concluded about the cause of the group difference?
- It is 70 percent genetic in origin
- *Nothing about its cause follows
- It is entirely genetic in origin
- It is 30 percent environmental
> Nothing follows, because heritability within groups does not explain a difference between groups. "70 percent genetic" and "30 percent environmental" use the within-group figure in the wrong place. "Entirely genetic" has no support at all here.

Q: Adoptive siblings' IQs correlate modestly in childhood but almost not at all in adulthood. This suggests that:
- *Shared family effects fade with age
- Genes have no effect at all on adult IQ
- Being adopted lowers a child's IQ
- The non-shared environment has no effect
> The likeness fades, so the shared family matters less with age. Genes do have an effect on adult IQ, as twins raised apart show. The finding does not say that adoption lowers IQ. It says nothing against experiences that siblings do not share.
:::

## 4.2 Intelligence across cultures, and the big debates [core][advanced]
In 4.1 the surroundings changed the score. Now go one step deeper. The surroundings also decide **what counts** as intelligent.

### What people mean by clever
A grandmother in a village says of a child, "He is very samajhdar." She does not mean that he is quick at puzzles. She means that he sees what others need and acts well.

:::widget compare
{"title": "Who counts as intelligent?", "a": {"label": "Typical Western idea", "points": ["Speed of thinking", "Abstract reasoning and problem solving", "Verbal fluency", "Individual achievement"], "summary": "Most standard IQ tests grew from this picture, so they reward speed and abstraction."}, "b": {"label": "Many African, Asian and Indian ideas", "points": ["Social competence and responsibility", "Self-control and obedience in children", "Buddhi: discerning right action and its consequences", "Being samajhdar: sensible and understanding"], "summary": "A test built on one picture can underrate ability in people raised with the other. This is a key reason to check test fairness."}}
:::

**J. P. Das** described the Indian idea of [[buddhi = an Indian idea of intelligence as discerning understanding that includes knowing the right action]]. It joins judgement, self-awareness and thought about consequences. It is less a fixed amount than a quality that grows with effort and guidance.

Among the Kipsigis of Kenya, the word for a clever child includes being helpful and obedient. In studies in Taiwan, people included knowing when **not** to show one's cleverness.

### Anderson: speed and modules
How can a person with intellectual disability speak well, or a savant draw a whole city from memory? **Mike Anderson** offered an answer, the **minimal cognitive architecture**.

- A **basic processing mechanism** has a certain **speed**, which differs between people. It limits thinking in words and thinking in space.
- [[Modules = specialised systems of the mind that work on their own, such as those for language or for seeing depth]] develop with age and do not depend on that speed.

So a module can be fine although the basic mechanism is slow.

:::widget neuron
{
 "title": "Processing speed and myelin",
 "myelinated": true,
 "caption": "Switch myelin off and on. Myelinated axons conduct impulses many times faster, jumping between gaps in the sheath. Myelination continues into the twenties, and individual differences in white-matter integrity are linked to processing speed, the 'basic processing mechanism' in Anderson's theory."
}
:::

### Ceci: intelligence lives in a context
**Stephen Ceci** studied men who bet on horse races. The experts weighed many facts at once in a complicated way. Their skill had **no relation to their IQ**. His **bioecological theory** says that we have several potentials, and that knowledge, motivation and setting decide what becomes of them.

You see the same in a vegetable seller who gives change in seconds and left school at ten.

### The theories side by side
These four rest mainly on test scores.

| Theory | Building block | Weak point |
|---|---|---|
| **Spearman** | g and s | Ignores the layers below g |
| **Thurstone** | Seven abilities | They correlate after all |
| **Guilford** | 180 abilities | They correlate, little practical use |
| **Cattell-Horn-Carroll** | Three layers | Describes more than it explains |

These five look to the brain and to life.

| Theory | Building block | Weak point |
|---|---|---|
| **Gardner** | Eight intelligences | Weak test evidence |
| **Sternberg** | Analytical, creative, practical | Practical part correlates with g |
| **PASS** | Four processes | Few independent studies |
| **Anderson** | Speed and modules | Modules are hard to define |
| **Ceci** | Potentials in a context | Hard to measure |

### Is the test fair?
There are several ways to be unfair.

- **Cultural loading**: a picture of an escalator means nothing to a child who has never seen one.
- **Language**: a test in the second language measures the second language.
- **Norms**: the child is compared with children who live quite differently.
- **Predictive bias**: the same score predicts different results in different groups. The large tests show little of this in the countries where they were made. That does not make them fair for people who were never in the norms.

[[Stereotype threat = doing worse because one is reminded of a negative belief about one's group]] was found in well-known studies. Larger ones found a smaller effect. Still, never remind a person of such beliefs before a test.

A **culture-fair** test such as Raven's uses few words. No test is free of culture. Sitting still and solving odd puzzles against a clock is itself something you learn.

### Assessing Laxmi
:::widget decide
{
  "scene": "A psychologist in a district hospital in Odisha must assess the intellectual functioning of Laxmi, 14, who speaks Desia (a regional language) and has had irregular schooling. The available tests are in English and Hindi, with norms from urban schoolchildren.",
  "ask": "What is the most defensible approach?",
  "choices": [
    { "label": "Use the Hindi test as it is, and report the score as her IQ", "verdict": "harm", "outcome": "Laxmi is reported as having 'moderate intellectual disability' and is excluded from her school.", "why": "Testing in a language she does not speak, against norms for urban schoolchildren, measures her language and schooling, not her abilities. The label harms her." },
    { "label": "Use mainly non-verbal and performance tasks (for example Raven's matrices or Bhatia-type tasks) with an interpreter for instructions, gather adaptive behaviour and school history from family and teachers, interpret scores cautiously as estimates, and say clearly in the report what limits validity", "verdict": "best", "outcome": "Her non-verbal reasoning is in the average range; her school difficulties are linked to missed schooling and language, and remedial support is planned.", "why": "This reduces language and knowledge bias, adds adaptive information, and is honest about limits, in line with testing ethics and the DSM requirement for clinical judgment alongside tests." },
    { "label": "Refuse to assess her because no perfect test exists", "verdict": "ok", "outcome": "Her school does not get the information needed to support her.", "why": "Imperfect tests used carefully, with stated limits, are better than no assessment. The duty is to reduce bias, not to abandon assessment." }
  ]
}
:::

The report must say in plain words what limits the result. A number without its limits will follow a child for years.

:::recall
1. What is distinctive about Indian ideas of intelligence, according to J. P. Das? || An emphasis on buddhi: discerning understanding, right action, self-awareness and social sensibility (samajh), more than speed.
2. Summarise Anderson's theory. || A basic processing mechanism (speed) limits two specific processors; separate modules mature with age.
3. What did Ceci's racetrack study show? || Complex reasoning in a domain of expertise was unrelated to IQ.
4. What is stereotype threat? || Lowered performance when people are reminded of a negative stereotype about their group.
5. Why is no test fully culture-free? || Every test assumes some culturally learned content, skills or ways of behaving in a test situation.
:::

:::mcq
Q: Which theory explains why a person with intellectual disability can have intact language or theory of mind?
- Spearman's two-factor theory
- Vernon's hierarchical model
- Thurstone's primary mental abilities
- *Anderson's minimal cognitive architecture
> Anderson's modules work apart from the basic mechanism, so language may be intact. Spearman's g would lower everything together. Vernon's tree also hangs from g. Thurstone's abilities describe tests and do not explain such a gap.

Q: Expert racetrack handicappers used complex reasoning unrelated to their IQ. This supports:
- Guilford's structure of intellect
- Spearman's g
- *Ceci's bioecological theory
- Jensen's Level I and II
> Skill tied to knowledge and setting, and not to IQ, supports Ceci. Guilford's cube is about kinds of ability. Spearman's g would predict a link with IQ. Jensen's Level I and II separate simple learning from reasoning.
:::

## 4.3 Thinking and language in the clinic [core][advanced]
Reasoning, bias and language were studied in healthy people. The same machinery is at work in illness, and in the clinician. This section looks at three things: how patients' thinking changes, how language breaks down, and how **your** reasoning can fail.

### Deciding too soon in psychosis
In the **beads task** there are two jars. One holds 85 black beads and 15 white, the other the reverse. Beads are drawn one by one from one jar. When are you sure which it is?

:::widget guess
{
  "prompt": "In the beads task, healthy volunteers typically ask to see several beads before deciding which jar they come from. On average, how many beads do many people with delusions request?",
  "min": 1,
  "max": 10,
  "unit": "beads",
  "answer": [1, 2],
  "reveal": "One or two. The style is called jumping to conclusions. It is not simply impulsiveness: these patients reason logically once the evidence is in front of them, but gather less of it before committing. It is linked to delusional conviction and predicts poorer response to some treatments."
}
:::

This is the [[jumping to conclusions = reaching a firm decision on very little evidence]] bias. About half of people with delusions show it, so it is common but not universal. Two more habits add to it. Evidence against the belief is waved away. And bad events are blamed on other people.

:::widget flow
{
 "title": "How a delusion can be maintained",
 "layout": "cycle",
 "nodes": [
  {
   "id": "ex",
   "label": "Unusual experience",
   "detail": "A strange sensation, a coincidence or a feeling that something is significant."
  },
  {
   "id": "jc",
   "label": "Jumping to conclusions",
   "detail": "A firm explanation is chosen on very little evidence ('they are watching me')."
  },
  {
   "id": "cb",
   "label": "Confirmation",
   "detail": "Ambiguous events are read as support; contrary evidence is discounted."
  },
  {
   "id": "st",
   "label": "Stronger belief",
   "detail": "Conviction grows, and attention is drawn to more 'evidence'."
  }
 ],
 "caption": "Metacognitive training and CBT for psychosis slow down the second step and open up the third."
}
:::

Therapy does not argue about the belief. It slows down the second step and gently widens the third. [[CBT for voices and beliefs -> psychosis/2.5]] shows how.

### Distortions in depression and anxiety
**Aaron Beck** listed [[cognitive distortions = regular errors in thinking that keep low mood or fear going]]. Each is a normal shortcut that has become stiff.

| Distortion | How it sounds | The reasoning error |
|---|---|---|
| **All-or-nothing** | "Not first, so a failure" | A concept with no middle |
| **Overgeneralisation** | "I failed once, I always fail" | A rule from one case |
| **Mental filter** | Only the one criticism counts | One-sided recall |
| **Catastrophising** | "A headache? A tumour!" | Forgetting how rare it is |
| **Mind reading** | "They find me boring" | A conclusion without evidence |
| **Emotional reasoning** | "I feel guilty, so I am" | A feeling taken as proof |

Try the tool that patients use.

:::widget thoughtrecord
{"situation": "My supervisor read my case report and said 'see me tomorrow'.", "thought": "I have made a terrible mistake and she thinks I am not fit for this course.", "emotion": "anxious", "traps": [{"label": "Mind reading", "right": true, "why": "You are guessing what she thinks of you without any evidence of her view."}, {"label": "Catastrophising", "right": true, "why": "A meeting has become 'not fit for the course': the worst outcome assumed from a neutral event."}, {"label": "All-or-nothing thinking", "why": "Close, but the thought is not about being perfect or a failure on one task; it is about her mind and a disaster."}, {"label": "Emotional reasoning", "why": "Anxiety is present, but the thought rests on her words, not on 'I feel it, so it is true'."}], "forEvidence": ["She did not smile when she said it."], "againstEvidence": ["She asks every trainee to meet after their first report.", "Last month she praised my history-taking.", "'See me' usually means feedback, not failure."], "balanced": "She probably wants to go through the report with me, as she does with everyone. If there are mistakes, feedback is how I learn them."}
:::

### Worry and rumination
**Worry** is a chain of "what if" in words. It keeps vivid images away for a moment, and so it feels useful. Not being able to bear uncertainty keeps it going.

**Rumination** turns backwards: "Why am I like this?" It feels like problem solving and solves nothing. A **concrete** question helps more: "What exactly happened, and what is one thing I can do next?"

### When the form of thought breaks
[[Formal thought disorder = disorganised links between ideas, heard in how a person speaks]] is about **how** ideas are joined, not what they are about.

- **Circumstantiality**: a long way round, and the point is reached.
- **Tangentiality**: the answer goes off and never comes back.
- **Derailment**: one idea slides to the next without a link. At its worst it becomes **incoherence**.
- **Clanging**: words chosen by sound.
- **Neologism**: a made-up word.
- **Perseveration**: the same answer to every new question.
- **Poverty of speech**: very little is said.

:::widget sort
{"prompt": "Name the sign of formal thought disorder in each reply.", "buckets": ["Tangentiality", "Circumstantiality", "Clanging", "Neologism", "Perseveration"], "items": [{"text": "Asked how she slept: 'Sleep is what cats do. My aunt in Kochi had cats. Kerala has many coconut trees.'", "bucket": 0, "why": "The reply goes off at a tangent and never returns to the question."}, {"text": "Asked how he got here: a ten-minute account of the auto, the driver's village, the traffic at the signal, his cousin's shop on the way, ending 'so I came by auto'.", "bucket": 1, "why": "Long and over-detailed, but it does reach the point."}, {"text": "'I am the main, the brain, the train, the rain.'", "bucket": 2, "why": "Words chosen for their sound, not their meaning."}, {"text": "'They put a thoughtsplinter in my head through the fan.'", "bucket": 3, "why": "A new, made-up word with private meaning."}, {"text": "'What is your name?' 'Ravi.' 'Where are you now?' 'Ravi.' 'What day is it?' 'Ravi.'", "bucket": 4, "why": "The same response repeated beyond its point, common in organic brain disorders."}]}
:::

### Sudden change needs a medical check
[[How to hear these in an interview -> mse-deep/2.1]] is practised elsewhere. If such speech begins suddenly, in a person who is drowsy, feverish or confused, think of delirium or stroke before you think of schizophrenia.

:::trap Proverbs do not test illness
"What does a rolling stone gathers no moss mean?" A plain, concrete answer was once taken as a sign of illness. In India it often shows only little schooling or an unknown proverb. Use one from the person's own language, such as "Jaisi karni, waisi bharni", or leave the test out.
:::

### When language itself is damaged
[[Aphasia = loss of the ability to use or understand language because of brain damage]] comes most often from a stroke. Name the areas first.

:::widget link
{"figure":"language-areas","title":"The language areas, name the parts","note":"The same picture as at the Starting level, now as a quiz. Say what is lost when each area is damaged.","with":{"quiz":true}}
:::

- **Broca's**: slow speech with few small words, understanding mostly kept.
- **Wernicke's**: smooth speech without sense, poor understanding, often no awareness of it.
- **Conduction**: repeating is the main trouble.
- **Global**: both speaking and understanding are badly lost.

A person with Wernicke's aphasia may look "confused" or psychotic. Sudden trouble with speech is an emergency. Send the person to hospital at once.

Children can have language trouble without any injury. **Developmental language disorder** is a lasting difficulty that hearing, intelligence or lack of contact does not explain. In [[dyslexia = a lasting difficulty in learning to read that schooling or intelligence does not explain]] the sounds inside words are hard to handle. It shows differently in Hindi or Kannada, where a letter stands for a syllable.

### Can this person decide?
Consent rests on reasoning. India's **Mental Healthcare Act 2017** presumes that every person can decide about his or her own mental health care. The abilities it names are:

1. to **understand** the information that matters
2. to **appreciate** what will probably follow from a decision, or from none
3. to **communicate** the decision, in speech, writing, signs or any other way

A decision that others think wrong does **not** by itself show a lack of capacity.

:::widget decide
{
  "scene": "Mr Iyer, 67, with moderate depression, refuses a recommended antidepressant. He explains that his late wife had severe side effects on a similar medicine, that he would rather try psychotherapy first, and that he understands his mood may stay low for longer. The ward team says he 'lacks capacity because his choice is irrational'.",
  "ask": "What is the correct position under the MHCA 2017?",
  "choices": [
    { "label": "He lacks capacity, because refusing an effective treatment is irrational", "verdict": "harm", "outcome": "Treatment is imposed; he loses trust in the team and disengages.", "why": "The Act states that a decision others think wrong does not mean incapacity. Capacity is about the decision-making abilities, not the outcome chosen." },
    { "label": "He has capacity: he understands the information, appreciates the consequences and communicates a reasoned choice; respect it, offer psychotherapy, and keep the medicine option open", "verdict": "best", "outcome": "He starts psychotherapy; a few weeks later he agrees to try a different medicine.", "why": "He shows understanding, appreciation and communication, and gives reasons. Capacity must be judged decision by decision, against these abilities." },
    { "label": "Ask his son to decide instead", "verdict": "ok", "outcome": "The son is happy to be involved, but the decision is not his to make.", "why": "A nominated representative or family member supports the person, but does not override a person who has capacity." }
  ]
}
:::

### One decision at one time
A much-used clinical framework adds a fourth ability, **reasoning**: comparing the options. [[The law in detail -> ethics-law/2.1]] has its own section. Capacity is judged for one decision at one time, and must be looked at again when things change.

### Your own errors
Clinicians use the same shortcuts as everyone else, and patients pay for it.

- [[Diagnostic overshadowing = blaming a physical symptom on a known mental illness and so missing its real cause]]: "He has schizophrenia, so the stomach pain is in his mind."
- **Anchoring**: the word on the referral letter decides everything.
- **Premature closure**: you stop thinking once one diagnosis fits.
- **Search satisficing**: you find one problem and look for no second.

Three habits help. Ask, "What else could this be?" Ask, "What must I not miss?" And find out later whether you were right.

:::recall
1. What is the jumping-to-conclusions bias, and how is it measured? || Deciding on little evidence; the beads task.
2. Link three of Beck's cognitive distortions to reasoning errors. || All-or-nothing (rigid categories), overgeneralisation (faulty induction), catastrophising (base-rate neglect and availability).
3. Distinguish tangentiality and circumstantiality. || Tangentiality never returns to the point; circumstantiality takes a detailed detour but reaches it.
4. Why should proverb tests be used cautiously in India? || Concrete answers often reflect education, language and unfamiliarity with the proverb, not illness.
5. State the three MHCA 2017 abilities for capacity. || Understand the relevant information, appreciate the foreseeable consequences, communicate the decision.
:::

:::mcq
Q: A patient asked "Where do you live?" talks at length about the history of her neighbourhood, the bus routes and her neighbours, and finally gives her address. This is:
- Tangentiality
- *Circumstantiality
- Flight of ideas
- Derailment
> She takes a long way and arrives, so it is circumstantiality. In tangentiality she would never give the address. Flight of ideas is fast, with pressure to speak and quick jumps between linked ideas. In derailment the ideas slide away without a link.

Q: Under the MHCA 2017, which statement about capacity is correct?
- *A decision others consider wrong does not by itself show incapacity
- A person with schizophrenia lacks capacity by definition
- Capacity is judged once for all decisions
- Family members decide whenever a patient refuses treatment
> The Act says that a decision which others consider wrong does not by itself show incapacity. A diagnosis such as schizophrenia never settles the matter. Capacity is judged for each decision, not once for all. Family members do not decide whenever a person refuses.
:::

## 4.4 Creativity, intelligence and mental illness [core][advanced]
Two old beliefs remain to be tested. One says that very clever people are the creative ones. The other says that genius and madness are neighbours. Each holds a grain of truth and a lot of error.

### Clever or creative?
**Jacob Getzels** and **Philip Jackson** compared teenagers with high IQ and those with high creativity. Both groups did equally well at school. Teachers **liked the high-IQ group better**. The creative ones were funnier and less obedient.

**Michael Wallach** and **Nathan Kogan** saw a flaw in earlier studies. Creativity had been tested like an examination. They made it a relaxed **game without a time limit**. Now creativity and intelligence had almost nothing to do with each other.

:::widget guess
{
  "prompt": "Across many studies, roughly what is the average correlation between IQ and scores on creativity (divergent thinking) tests?",
  "min": 0,
  "max": 1,
  "step": 0.05,
  "unit": "(r)",
  "answer": [0.1, 0.3],
  "reveal": "Around 0.2: positive but small. Intelligence helps creativity, but most of what makes someone creative lies elsewhere: openness to experience, intrinsic motivation, knowledge of a domain, tolerance of ambiguity and an environment that allows risk."
}
:::

### The threshold idea
The **threshold hypothesis** says that you need a certain intelligence to be creative, up to an IQ of about **120**. Above that, personality, motivation and knowledge count more.

Later studies give a mixed picture. For creative **potential**, such as having many ideas, a threshold is sometimes found, at different levels. For creative **achievement**, more intelligence goes on helping.

### What creative people are like
The trait seen most often is [[openness to experience = a personality trait of curiosity and pleasure in new ideas, art and experiences]]. With it go tolerance for unclear situations, independent judgement, inner motivation and persistence. Many are playful and disciplined at once.

They also **know** their field. Composers and scientists have often worked for about ten years before their great work. This is known as the **ten-year rule**, and it is a rough average, not a law.

### Creativity in the brain
There is no creativity centre, and "right-brained people" are a myth. Three networks work together.

- The [[default mode network = brain areas that are active when the mind wanders, remembers or imagines]] throws up ideas.
- The **executive control network** judges and improves them.
- The **salience network** switches between the two.

:::widget brainmap
{
 "title": "Creativity is a network, not a spot",
 "focus": [
  "prefrontal",
  "parietal",
  "temporal"
 ],
 "notes": {
  "prefrontal": "Executive control network: selecting, evaluating and refining ideas.",
  "parietal": "Default mode network hubs: imagination, mind-wandering and idea generation.",
  "temporal": "Memory and meaning stores that supply the material for new combinations."
 },
 "caption": "Creative thinking depends on these networks working together, switched by the salience network."
}
:::

### Genius and illness: what was found
- Studies of famous poets and artists found many with **mood disorders**, above all bipolar disorder. But the famous are not a fair sample.
- **Nancy Andreasen** interviewed writers at a workshop in Iowa. About 80 percent had had a mood disorder, against 30 percent of the comparison group. The sample was small, and she knew who was a writer.
- **Swedish registers** of over a million people showed more creative jobs among people with **bipolar disorder**. The same was true of the **healthy brothers and sisters** of people with bipolar disorder or schizophrenia. Writers had more illness and more suicide.

### What it means, and what it does not
The healthy relatives are the clue. They suggest a [[shared vulnerability = traits that can help creativity in a mild form and add to illness in a strong form]]. Unusual links between ideas, high energy and letting in more of the world may help one person and overwhelm another. Good memory and self-control may make the difference.

Hold on to three facts. **Most creative people are not ill.** Severe illness **stops** creative work. Treatment does not destroy talent, and many artists work better when they are well.

:::deeper Letting more of the world in
Most of us learn to ignore what has proved unimportant. This is called latent inhibition. In a study of very able students, the most creative ones ignored less. More of the world reached their awareness.

With good working memory, this extra material can become new ideas. With weaker control, it may feel like a flood. The same reduction is found in some people during acute psychosis. This fits the idea of a shared vulnerability, and it is still a theory.
:::

### A musician and his lithium
:::widget decide
{
  "scene": "Siddharth, 26, a promising musician in Kolkata with bipolar I disorder, is reluctant to continue lithium. He says, “When I'm high I write my best songs. Medicine will kill my creativity.”",
  "ask": "What is the best response?",
  "choices": [
    { "label": "Agree that he should stop lithium if music matters more to him than stability", "verdict": "harm", "outcome": "He stops lithium, becomes manic, loses his band and his savings, and is admitted; he writes nothing for a year.", "why": "Mania usually disrupts sustained creative work, and stopping lithium abruptly sharply raises relapse and suicide risk. This response abandons him to a false choice." },
    { "label": "Take his concern seriously: explore what helps his creativity, share evidence that most artists work better when stable, discuss dose and side effects (and alternatives if lithium dulls him), and agree a shared plan to monitor both mood and creative output", "verdict": "best", "outcome": "His dose is adjusted, he keeps a creativity and mood diary, and he finds he still writes well, with more finished songs than before.", "why": "Shared decision-making that respects his values, and that tests the belief with his own data, improves adherence and outcomes." },
    { "label": "Tell him creativity and bipolar disorder have nothing to do with each other", "verdict": "ok", "outcome": "He feels dismissed, because he knows his experience.", "why": "There is a real association at the population level. Denying it damages trust; putting it in context helps." }
  ]
}
:::

### Answering his fear
His fear deserves a real answer. Feeling dull may come from the dose, from other medicines or from depression, and each can be looked at. He should **not** stop lithium suddenly or on his own, because the risk of mania and of suicide rises. Any change is made with the prescriber, slowly and with checks. The exception is poisoning: with vomiting, a coarse tremor, unsteady walking or confusion he takes no more tablets and goes to hospital at once. More is in [[living with lithium -> stabilisers/1.5]].

:::recall
1. What did Getzels and Jackson find? || High-IQ and high-creative adolescents did equally well at school, but teachers preferred the high-IQ students.
2. How did Wallach and Kogan change creativity testing, and what did they find? || Relaxed, untimed, game-like testing; creativity and intelligence were nearly independent.
3. State the threshold hypothesis. || Intelligence is necessary for creativity up to about IQ 120; beyond it, other factors matter more.
4. What did Swedish registry studies find about relatives? || Healthy siblings of people with bipolar disorder or schizophrenia were over-represented in creative professions.
5. Name three brain networks involved in creative thinking. || Default mode, executive control and salience networks.
:::

:::mcq
Q: Wallach and Kogan found creativity and intelligence nearly independent mainly because they:
- *Tested creativity in an untimed, game-like way
- Studied only adults, not children
- Used only verbal tests of intelligence
- Excluded all high-IQ children from the sample
> They took away time pressure and the feel of an examination, and creativity came apart from intelligence. They worked with schoolchildren, not with adults only. Using only verbal IQ tests was not what mattered. High-IQ children were part of the study, not left out.
:::

# Part V · Exam zone

## 5.1 Q&A bank · Starting [starting]

:::qa What is the difference between an algorithm and a heuristic? When would you use each? [starting]
### Short answer
An algorithm is a step-by-step method that guarantees a correct answer if followed. A heuristic is a quick rule of thumb that usually works but can fail.

| | Algorithm | Heuristic |
|---|---|---|
| Guarantee | Always reaches the solution | No guarantee |
| Speed | Often slow | Fast |
| Effort | High | Low |
| Example | Trying every combination on a three-digit lock | Trying birthdays and 1-2-3 first |
| Best when | Accuracy matters and time allows (drug dose calculations) | Time is short and a good-enough answer will do (choosing a queue at the bank) |

### A clinical note
Diagnostic checklists work like algorithms; a clinician's quick pattern recognition works like a heuristic. Good practice uses the heuristic to generate ideas and the checklist to check them.
:::

:::qa What are mental set and functional fixedness? Give examples and suggest ways to overcome them. [starting]
### Short answer
Both are ways that past experience blocks a new solution. Mental set is sticking to a method that worked before; functional fixedness is seeing an object only in its usual use.

### Examples
- **Mental set**: after solving several water-jar problems with a long formula, people keep using it when a two-step method works.
- **Functional fixedness**: in Duncker's candle problem, people do not see that the box holding the pins can become a shelf.

### Ways to overcome them
1. Take a break (incubation) so the old approach fades.
2. Restate the problem in different words.
3. List an object's parts and properties, not its name ("a cardboard tray", not "a box of pins").
4. Ask someone from a different background; they do not share your set.
5. Warn yourself: simply being told "don't be blind" helped many people in the water-jar task.
:::

:::qa Describe the main milestones of language development in the first five years. [starting]
### Short answer
Children move from crying and cooing to babbling, single words, two-word phrases and then rapidly expanding grammar, at broadly similar ages across languages.

| Age (approximate) | Milestone | Example |
|---|---|---|
| Birth to 2 months | Crying; preference for human voices | Calms to the mother's voice |
| 2 to 4 months | Cooing | "Ooo", "aah" |
| 6 to 10 months | Babbling | "ba-ba", "da-da" |
| Around 12 months | First words | "Amma", "pani" |
| 18 to 24 months | Vocabulary spurt; two-word speech | "Papa go", "more milk" |
| 2 to 5 years | Grammar grows; overregularisation | "I goed", "two mouses" |

### When to be concerned
Assess a child who does not babble by 12 months, has no words by 16 months or no two-word phrases by 24 months. Loss of language at any age needs assessment soon. Always include a hearing test.
:::

:::qa What does an IQ score mean, and what are its limitations? [starting]
### Short answer
An IQ score compares a person's performance on a standardised test with others of the same age, on a scale with mean 100 and standard deviation 15. It predicts school and job performance well, but it is a sample of certain abilities on one day, not a measure of worth.

### What a score tells you
- 100 is average; about 68 percent of people score 85 to 115.
- 130 is about the 98th percentile; 70 is about the 2nd.

### Limitations
1. **Measurement error**: a score is best read as a range (roughly plus or minus 5 points).
2. **Culture and language**: tests assume particular knowledge and test-taking habits.
3. **Narrow scope**: little about creativity, wisdom, social skill or motivation.
4. **Outdated norms** inflate scores (the Flynn effect).
5. **Context**: anxiety, illness, poor sleep and unfamiliarity with testing lower scores.
:::

:::qa What is the difference between convergent and divergent thinking? How are they related to intelligence and creativity? [starting]
### Short answer
Convergent thinking narrows to one correct answer; divergent thinking generates many possible answers. IQ tests mostly measure convergent thinking, while creativity tests mostly measure divergent thinking.

| | Convergent | Divergent |
|---|---|---|
| Aim | The single best answer | Many varied answers |
| Typical task | "What comes next: 2, 4, 8, 16?" | "List all the uses of a brick" |
| Linked with | Intelligence tests, MCQs | Creativity tests |
| Scored for | Correctness | Fluency, flexibility, originality, elaboration |

### Both matter
Creative work needs divergent thinking to generate ideas and convergent thinking to choose and refine the best one.
:::

:::qa What are System 1 and System 2 thinking? Give two examples of each. [starting]
### Short answer
System 1 is fast and needs no effort. System 2 is slow, careful and limited by working memory. We use both all day.

| | System 1 | System 2 |
|---|---|---|
| Nature | Fast, automatic, intuitive | Slow, effortful, deliberate |
| Awareness | Mostly unconscious | Conscious |
| Capacity | Runs alongside other tasks | Limited by working memory |
| Examples | Recognising a friend's face; sensing anger in a voice | Solving 17 × 24; checking diagnostic criteria one by one |

### How they interact
System 1 offers quick answers; System 2 is supposed to check them but often does not, which is why the bat-and-ball problem fools so many people.

### Caution
These are types of processing, not two brain organs, and intuition built on real experience is often accurate.
:::

:::qa What is a concept? Why are concepts useful? [starting]
### Short answer
A concept is a mental category that groups objects, events or ideas sharing common properties.

### Why they are useful
1. **Economy**: we do not treat every object as new.
2. **Prediction**: knowing something is a "snake" tells us it may be dangerous.
3. **Communication**: shared concepts let us talk about the world.
4. **Reasoning**: concepts are the units we combine in propositions and arguments.

### Example
Once a child has the concept "fruit", she can expect a new fruit like a rambutan to be sweet and edible.
:::

:::qa What is insight in problem solving? How does it differ from trial-and-error? [starting]
### Short answer
Insight is a sudden new view of the problem. Trial and error is slow learning from wrong attempts.

| | Insight | Trial and error |
|---|---|---|
| How the solution comes | Suddenly, after restructuring the problem | Gradually, as wrong attempts drop out |
| Feeling | "Aha!" | No sudden moment |
| After solving | Smooth performance; transfers to similar problems | Slow improvement over trials |
| Classic study | Köhler's chimpanzees joining sticks | Thorndike's cats in puzzle boxes |

### Example
A student stuck on a puzzle takes a walk and suddenly sees a new way to arrange the pieces: insight. Another tries every arrangement until one works: trial and error.
:::

:::qa What is confirmation bias? Give an everyday and a clinical example. [starting]
### Short answer
Confirmation bias is the tendency to seek, notice and remember information that supports what we already believe, and to ignore what contradicts it.

### Examples
- **Everyday**: a cricket fan remembers every match his team won when he wore his lucky shirt and forgets the losses.
- **Clinical**: a clinician who suspects depression asks only about low mood and misses symptoms of thyroid disease.

### Reducing it
1. Ask "what evidence would prove me wrong?"
2. Actively look for alternatives.
3. Ask a colleague to argue the other side.
:::

:::qa Explain the five levels of language with examples. [starting]
### Short answer
Language can be studied as sounds, units of meaning, order of words, meaning, and use between people. Each level has its own rules and can fail on its own.

| Level | Unit | Example |
|---|---|---|
| Phonology | Phonemes, the sounds that change meaning | "Pin" versus "bin"; Hindi "kal" versus "khal" |
| Morphology | Morphemes, the smallest units of meaning | "Un-kind-ness" has three |
| Syntax | Rules for word order | Hindi: "Ram ne seb khaya" (subject, object, verb) |
| Semantics | Meaning | "Bank" of a river versus a bank |
| Pragmatics | Use in social context | "Can you pass the salt?" is a request |

### Why it matters
Language difficulties can occur at any level: a child may have a speech-sound problem (phonology) but normal understanding (semantics).
:::

:::qa What did Binet and Simon contribute to intelligence testing? [starting]
### Short answer
In 1905 they built the first practical intelligence test, to identify Paris schoolchildren who needed extra help.

### Key ideas
1. **Mental age**: the age level at which a child performs.
2. **Items arranged by age**, based on what typical children could do.
3. Tests of **judgment, reasoning and comprehension**, not just sensory speed (as Galton had used).
4. Binet saw intelligence as improvable through education, not fixed.

### What followed
Stern proposed the ratio IQ; Terman adapted the test as the Stanford-Binet; Wechsler later introduced the deviation IQ.
:::

:::qa Calculation: a 12-year-old has a mental age of 15, and an 8-year-old has a mental age of 6. Find their ratio IQs. Why is ratio IQ not used for adults? [starting]
### Working
- First child: 15 divided by 12, times 100 = **125**.
- Second child: 6 divided by 8, times 100 = **75**.

### Why not for adults
Mental age stops rising in the late teens, but chronological age keeps rising, so ratio IQ would fall every year even if ability stayed the same. Modern tests use the **deviation IQ**, comparing each person with others of the same age (mean 100, SD 15).
:::

:::qa What is the difference between fluid and crystallised intelligence? How do they change with age? [starting]
### Short answer
Fluid intelligence solves new problems and falls slowly after early adulthood. Crystallised intelligence is what we have learned, and it lasts.

| | Fluid intelligence | Crystallised intelligence |
|---|---|---|
| Meaning | Reasoning about new problems | Knowledge and skills built up through education and experience |
| Example tasks | Matrices, series, new puzzles | Vocabulary, general knowledge |
| With age | Peaks in early adulthood, then slowly declines | Rises or holds steady into later life |

### Everyday example
A young engineer may solve a new puzzle faster; an experienced judge may understand a complex legal argument better. Both are intelligent in different ways.
:::

:::qa What is creativity, and why is it more than divergent thinking? [starting]
### Short answer
Creativity is producing something both **novel** and **useful or appropriate**. Divergent thinking generates many ideas, but creative work also needs knowledge, judgment, persistence and motivation.

### What creativity needs
1. **Knowledge** of the field.
2. **Divergent thinking** to generate options.
3. **Convergent thinking** to choose and refine.
4. **Motivation**, especially interest and enjoyment.
5. **An environment** that allows risk and accepts new ideas.

### Example
A tailor who designs a new blouse pattern needs skill with cloth, many ideas, judgment about what will fit and sell, and customers willing to try it.
:::

## 5.2 Q&A bank · Beginner [beginner]

:::qa Explain the representativeness, availability and anchoring heuristics, with examples of the errors each produces. [beginner]
### Short answer
Tversky and Kahneman showed that people judge probability with three shortcuts. Each saves effort but produces predictable errors.

| Heuristic | How it works | Typical error | Example |
|---|---|---|---|
| Representativeness | Judging by resemblance to a typical case | Conjunction fallacy, base-rate neglect, gambler's fallacy | Judging Linda more likely a "feminist bank teller" than a "bank teller" |
| Availability | Judging frequency by ease of recall | Overestimating vivid, recent or reported events | Fearing flying more than driving after news of a crash |
| Anchoring | Starting from a number and adjusting too little | Estimates pulled towards irrelevant numbers | After a random wheel showed 65, estimates of African countries in the UN were higher |

### In the clinic
- Representativeness: diagnosing by how "typical" a patient looks, ignoring how common the condition is.
- Availability: overestimating a rare diagnosis seen last week.
- Anchoring: sticking to the referral diagnosis.

### Reducing errors
Consider base rates, ask what else could explain the picture, and seek disconfirming evidence.
:::

:::qa Explain prospect theory and the framing effect, using the Asian disease problem. [beginner]
### Short answer
Prospect theory says people judge outcomes as gains or losses from a reference point, feel losses about twice as strongly as gains, are risk-averse for gains and risk-seeking for losses, and overweight small probabilities. Framing the same choice as gains or losses therefore changes decisions.

### The Asian disease problem
- **Gain frame**: save 200 of 600 for sure, or a one-third chance of saving all. Most chose the sure option.
- **Loss frame**: 400 of 600 die for sure, or a one-third chance that nobody dies. Most chose the gamble.
The options are identical; only the description changed.

### Principles
| Principle | Meaning | Everyday example |
|---|---|---|
| Reference dependence | Outcomes judged relative to a starting point | A salary rise feels like a loss if a colleague got more |
| Loss aversion | Losses hurt about twice as much | Refusing a fair 50:50 bet to win or lose ₹1,000 |
| Diminishing sensitivity | Risk-averse in gains, risk-seeking in losses | Gamblers chasing losses |
| Probability weighting | Small chances overweighted | Buying lottery tickets and insurance |

### Application
Health messages framed as losses ("you lose years of life by smoking") or gains ("you gain years by quitting") work differently for prevention and for detection behaviours.
:::

:::qa Compare Piaget, Vygotsky and Chomsky on the relationship between language and thought. [beginner]
### Short answer
Piaget saw thought as coming first, Vygotsky saw thought and language merging and shaping each other through social life, and Chomsky saw language as a separate, innate system.

| | Piaget | Vygotsky | Chomsky |
|---|---|---|---|
| Direction | Thought leads; language reflects it | Separate roots, merging around age 2 | Language is a separate module |
| Children's self-talk | Egocentric speech that fades | Private speech that becomes inner speech and guides action | Not central |
| Role of others | Peers and experience challenge thinking | Adults and culture provide language tools | Input only sets parameters |
| Educational implication | Readiness; discovery learning | Scaffolding in the zone of proximal development | Language develops given exposure |

### Evaluation
Research on private speech supports Vygotsky: children use more self-talk on harder tasks and those who do so tend to perform better. The weak version of linguistic relativity shows language influences some thinking, while colour and number research shows much thought does not depend on words.
:::

:::qa Critically evaluate Gardner's theory of multiple intelligences. [beginner]
### Short answer
Gardner proposed eight relatively independent intelligences, based on neuropsychological, developmental and cultural criteria. The theory broadened ideas of talent and changed education, but its scientific support is weak.

### The eight
Linguistic, logical-mathematical, spatial, musical, bodily-kinaesthetic, interpersonal, intrapersonal, naturalistic.

### Strengths
- Draws on brain damage, savants, prodigies and development, not only test correlations.
- Values abilities that schools and IQ tests often ignore (dance, music, social skill).
- Encourages varied teaching and assessment.

### Weaknesses
1. When measured, most of the intelligences correlate with each other and with g.
2. No standard tests were provided, so the theory is hard to test.
3. Some "intelligences" may be talents or personality traits.
4. Its popular spin-off, matching teaching to "learning styles", has no evidence of benefit.

### Conclusion
A valuable educational idea and a reminder that intelligence is broader than IQ, but not a replacement for hierarchical models supported by data.
:::

:::qa Explain the PASS theory of intelligence and its applications. [beginner]
### Short answer
PASS, developed by J. P. Das with Naglieri and Kirby, and with Kar and Parrila, describes intelligence as four cognitive processes based on Luria's three functional units of the brain: Planning, Attention, Simultaneous and Successive processing.

| Process | Function | Luria's unit |
|---|---|---|
| Planning | Strategy selection, monitoring, self-correction | Third unit (frontal lobes) |
| Attention | Arousal and selective focus | First unit (brainstem, reticular system) |
| Simultaneous | Integrating parts into wholes | Second unit (occipital-parietal) |
| Successive | Processing information in serial order | Second unit (fronto-temporal) |

### Measurement
The Cognitive Assessment System measures each process with specific tasks.

### Applications
- **Learning disability**: many poor readers show weak successive processing; the PASS Reading Enhancement Programme trains it.
- **ADHD**: often weak planning and attention scores.
- **Fairer assessment**: less reliance on vocabulary and general knowledge, with smaller differences between social groups.

### Evaluation
Strong theoretical basis in neuropsychology and clear educational use; fewer independent replications than CHC-based tests, and some overlap with working memory and executive function measures.
:::

:::qa Compare the classical, prototype and exemplar views of concepts, with evidence for each. [beginner]
### Short answer
Three views say that the mind stores a definition, an average, or many remembered members. Each explains a part of what people do.

| View | A concept is | Evidence for | Evidence against |
|---|---|---|---|
| Classical | A set of defining features | Works for formal concepts (triangle, prime number) | No defining features for "game"; fuzzy boundaries; typicality effects |
| Prototype | An average or best example | Typical members verified faster, named first, learned earlier; dot-pattern studies | Ignores variability; cannot explain knowledge of unusual members |
| Exemplar | Many stored members | Captures variability; explains sensitivity to specific cases | Memory-heavy; unclear which exemplars count |

### Synthesis
People probably use prototypes for quick judgments, exemplars for unusual cases, and theories about what makes something what it is when reasoning carefully.
:::

:::qa Explain the Wason selection task and the reasons proposed for why the social version is easier. [beginner]
### Short answer
People must look for the card that could **break** the rule, and few do. When the rule is about permission, most people find it at once. Several explanations are still open.

### The abstract task
Cards: E, K, 4, 7. Rule: "If a card has a vowel on one side, it has an even number on the other." Correct choice: **E and 7**. Fewer than one in ten choose this; most choose E, or E and 4.

### The social version
"If someone is drinking beer, they must be over 18." Cards: beer, cola, 25, 16. Correct: beer and 16. About three-quarters solve it.

### Explanations
| Theory | Claim |
|---|---|
| Familiarity | Real-world experience with the rule |
| Pragmatic reasoning schemas (Cheng and Holyoak) | Learned rules for permission and obligation |
| Cheater detection (Cosmides) | An evolved mechanism for spotting violations of social contracts |
| Matching bias | In the abstract version people choose cards named in the rule |

### Lesson
Human reasoning is not purely formal logic; content and context strongly affect performance.
:::

:::qa Calculation: what is the minimum number of moves to solve a Tower of Hanoi with 4 discs? With 5? Why does hill climbing fail on it? [beginner]
### Working
Minimum moves = 2 raised to n, minus 1.
- 4 discs: 16 minus 1 = **15**.
- 5 discs: 32 minus 1 = **31**.

### Why hill climbing fails
Hill climbing always takes the move that seems closest to the goal. To move the largest disc, you must first move the smaller discs **away** from the goal peg, which looks like moving backwards. Only planning with sub-goals (means-ends analysis) solves it efficiently.

### Clinical link
Tower tasks (Tower of London) measure planning in frontal lobe conditions.
:::

:::qa Describe the major obstacles to problem solving and the classic experiments that demonstrated them. [beginner]
### Short answer
Past experience, fixed ideas about objects, looking only for support and hidden assumptions all block solutions. Each has its own famous experiment.

| Obstacle | Meaning | Experiment |
|---|---|---|
| Mental set (Einstellung) | Using a familiar method when a simpler one exists | Luchins' water jars |
| Functional fixedness | Seeing objects only in their usual function | Duncker's candle problem; Maier's two-string problem |
| Confirmation bias | Seeking supporting evidence | Wason's 2-4-6 task |
| Unnecessary constraints | Assuming rules that are not there | The nine-dot problem (lines must go outside the square) |
| Surface focus | Missing a useful analogy | Gick and Holyoak's radiation problem |

### Overcoming them
Breaks and incubation, restating the problem, listing object features, generating alternatives, and comparing several analogies.
:::

:::qa What is the difference between normative and descriptive models of decision making? Explain bounded rationality. [beginner]
### Short answer
Normative models say how we should choose, descriptive models how we do. Bounded rationality means choosing sensibly within limits of time, facts and brain power.

| | Normative | Descriptive |
|---|---|---|
| Question | How should a rational person decide? | How do people actually decide? |
| Example | Expected utility theory | Prospect theory; heuristics and biases |

### Bounded rationality
Herbert Simon argued that people have limited time, information and processing capacity, so they **satisfice**: they choose the first option that meets their needs rather than searching for the best.

### Example
Choosing a place to study: rather than comparing every one in the city, a student picks the first with good results, a reasonable fee and a convenient location.

### Gigerenzer's view
Simple heuristics can be **ecologically rational**: well matched to real environments, sometimes beating complex models.
:::

:::qa What are the main stages of children's private speech, according to Vygotsky? What does research show? [beginner]
### Short answer
Speech moves inwards: first others guide the child, then she guides herself aloud, and at last silently. Studies support this order.

### Stages
1. **Social speech**: adults guide the child's actions with words.
2. **Private speech**: the child talks aloud to guide herself, especially from about 3 to 7 years.
3. **Inner speech**: speech goes silent and abbreviated, becoming verbal thought.

### Research findings
- Children use more private speech on harder tasks.
- Children who use more task-relevant private speech often perform better.
- Private speech becomes quieter and more abbreviated with age.
- Children with ADHD may use private speech later and less effectively.

### Contrast with Piaget
Piaget called it egocentric speech, a sign of immature thought that simply fades. Vygotsky saw it as a tool for self-regulation.
:::

:::qa Explain Chomsky's arguments against Skinner's account of language. How have later researchers responded? [beginner]
### Short answer
Chomsky argued that imitation and reward can't explain grammar, so something is inborn. Later work found that babies learn from input far better than he thought, and that people around them matter.

### Chomsky's arguments
1. **Productivity**: children say sentences they have never heard.
2. **Poverty of the stimulus**: input is too limited to teach complex grammar.
3. **Rule-based errors**: "goed" and "mouses" are never modelled by adults.
4. **Little correction**: parents rarely correct grammar.
5. **Speed and uniformity**: children everywhere learn grammar fast, at similar ages.

### Later responses
| View | Response |
|---|---|
| Statistical learning | Infants extract patterns from input far better than once thought |
| Usage-based (Tomasello) | Grammar builds from joint attention and reading intentions |
| Social interactionist (Bruner) | Child-directed speech and routines scaffold learning |
| Nativist support | Nicaraguan Sign Language; critical period evidence |

### Current view
Children bring strong learning abilities, and possibly language-specific biases, to rich social input.
:::

:::qa Explain Thurstone's primary mental abilities and how his theory relates to Spearman's g. [beginner]
### Short answer
Thurstone found seven abilities where Spearman saw one. Later the seven turned out to correlate, so both views fit into one hierarchy.

### The seven abilities
Verbal comprehension, word fluency, number, space, associative memory, perceptual speed and inductive reasoning.

### Relation to g
| Spearman | Thurstone |
|---|---|
| One general factor plus specific factors | Seven separate group factors |
| Based on correlations among school tests | Based on 56 tests with a different factor method |
| Emphasised what tests share | Emphasised how abilities differ |

When Thurstone tested broader samples, his primary abilities correlated with each other, and he accepted a second-order g. The two theories describe different levels of the same hierarchy, as Vernon and later Carroll showed.
:::

:::qa Describe Guilford's structure of intellect model and evaluate it. [beginner]
### Short answer
Guilford described each ability as an operation on a content that gives a product. The cube is tidy and gave us divergent production, but the data do not support so many separate abilities.

### The model
Every ability combines three dimensions:
- **Operations**: cognition, memory (later split into recording and retention), divergent production, convergent production, evaluation.
- **Contents**: figural (later visual and auditory), symbolic, semantic, behavioural.
- **Products**: units, classes, relations, systems, transformations, implications.
The total grew from 120 to 150 to 180 abilities.

### Strengths
- Systematic and detailed.
- Introduced **divergent production**, the basis of creativity testing.

### Weaknesses
1. His own data showed many supposedly independent abilities correlated, consistent with g.
2. Many cells were never measured reliably.
3. Little practical value for prediction.
:::

:::qa What is emotional intelligence? Compare ability, mixed and trait models. [beginner]
### Short answer
Emotional intelligence is skill with feelings, one's own and others'. The ability model tests that skill. The other two mostly measure personality.

| Model | Proponents | Definition | Measure |
|---|---|---|---|
| Ability | Mayer and Salovey | Perceiving, using, understanding and managing emotions | MSCEIT, with right and wrong answers |
| Mixed | Goleman; Bar-On | A broad set including self-awareness, motivation, empathy, social skill | Self-report and 360-degree ratings |
| Trait | Petrides | Self-perceived emotional dispositions | Self-report questionnaire |

### Evaluation
- Ability EI is distinct from IQ and personality and predicts some social outcomes modestly.
- Mixed and trait models overlap strongly with personality traits.
- Claims that EI matters "more than IQ" are not supported.
:::

## 5.3 Q&A bank · Advanced [advanced]
These questions ask you to compare, to weigh evidence and to apply it to a person. Plan your answer on paper first, then open the model.

:::qa Trace the development of intelligence theories from Spearman to the Cattell-Horn-Carroll model. Is there a consensus? [advanced]
### Short answer
Factor-analytic theories moved from a single g, through multiple independent abilities, to hierarchical models in which g sits at the top of broad and narrow abilities. CHC is the closest thing to a consensus.

### The sequence
1. **Spearman**: the positive manifold explained by g plus specific factors.
2. **Thurstone**: seven primary mental abilities; later a second-order g.
3. **Guilford**: operations × contents × products, up to 180 abilities; no g.
4. **Vernon**: g, then v:ed and k:m, then minor and specific factors.
5. **Cattell and Horn**: fluid versus crystallised intelligence, then about nine broad abilities.
6. **Carroll**: three strata from reanalysis of more than 460 data sets.
7. **CHC**: Cattell-Horn and Carroll merged; basis of most modern tests.

### The consensus
| Point of agreement | Remaining debate |
|---|---|
| Abilities are hierarchical | Whether g is a real cause or a statistical summary |
| A general factor exists statistically | How many broad abilities, and which |
| Broad abilities add useful information | Whether CHC explains why these abilities exist |

### Beyond factor analysis
Gardner, Sternberg, PASS, Anderson and Ceci add neuropsychology, development and context, and explain abilities factor analysis misses.
:::

:::qa "Intelligence is largely inherited." Critically evaluate this statement. [advanced]
### Short answer
Genetic differences account for a substantial share of IQ differences within studied populations, especially in adulthood, but "largely inherited" is misleading: heritability is population-specific, environments change IQ substantially, and heritability says nothing about group differences.

### Evidence for genetic influence
- Identical twins reared apart correlate about 0.75.
- Heritability rises from about 0.2 to 0.4 in childhood to 0.6 to 0.8 in adulthood.
- Intelligence is highly polygenic.

### Evidence for environmental influence
- The **Flynn effect**: about 3 points per decade, too fast to be genetic.
- **Schooling** raises IQ by roughly 1 to 5 points per year.
- **Early adoption** from deprived orphanages raises IQ.
- **Iodine, lead and nutrition** affect IQ at population level.
- In some US samples, heritability was lower in poor families.

### Conceptual points
1. Heritability describes variation, not individuals.
2. It depends on the range of environments in the sample.
3. Lewontin's seeds: within-group heritability cannot explain between-group differences.
4. Genes and environments correlate and interact.

### Conclusion
Both genes and environments matter, and they work together. Policies on nutrition, schooling and early childhood remain powerful levers.
:::

:::qa How does the psychology of reasoning and decision making apply to clinical practice? [advanced]
### Short answer
Clinicians use the same heuristics as everyone else, and patients' disorders often involve reasoning biases. Understanding both improves diagnosis, therapy and judgments of capacity.

### Clinician reasoning
| Bias | Clinical form | Countermeasure |
|---|---|---|
| Anchoring | Sticking to the referral diagnosis | Re-derive the diagnosis from the evidence |
| Availability | Overdiagnosing a condition seen recently | Consider base rates |
| Premature closure | Stopping once one explanation fits | Ask "what else could this be?" |
| Diagnostic overshadowing | Blaming physical symptoms on known mental illness | Examine and investigate physical causes |
| Confirmation bias | Asking only questions that fit | Seek disconfirming evidence |

### Patients' reasoning
- **Psychosis**: jumping to conclusions (beads task), bias against disconfirmatory evidence, externalising attributions.
- **Depression**: overgeneralisation, all-or-nothing thinking, rumination.
- **Anxiety**: catastrophising, intolerance of uncertainty, worry as abstract "what if" chains.

### Capacity under the MHCA 2017
The person must be able to understand relevant information, appreciate consequences and communicate a decision. A choice others think wrong does not by itself show incapacity.

### Treatments that target reasoning
CBT, metacognitive therapy, metacognitive training for psychosis and problem-solving therapy.
:::

:::qa Discuss the relationship between creativity, intelligence and mental illness. [advanced]
### Short answer
Creativity relates modestly to intelligence (about 0.2), with intelligence perhaps necessary up to a threshold. Creativity is associated at the population level with mood disorders and with being a relative of people with bipolar disorder or schizophrenia, probably through shared traits, but most creative people are not ill and illness impairs creative work.

### Creativity and intelligence
- Getzels and Jackson: high-IQ and high-creative adolescents did equally well; teachers preferred the high-IQ group.
- Wallach and Kogan: under relaxed, untimed conditions, creativity and intelligence were nearly independent.
- Threshold hypothesis: intelligence matters up to about IQ 120 for creative potential; creative achievement keeps rising with intelligence.

### Creativity and mental illness
| Evidence | Finding | Caution |
|---|---|---|
| Studies of eminent writers and artists | High rates of mood disorder | Biased samples |
| Iowa Writers' Workshop | About 80 percent lifetime mood disorder | Small sample, not blind |
| Swedish population registers | Bipolar disorder and unaffected siblings over-represented in creative jobs | Association, not cause |
| Genetic risk scores | Small prediction of creative professions | Very small effects |

### Explanations
Shared traits such as openness, reduced latent inhibition and unusual associations, helpful with good cognitive control and harmful with poor control.

### Clinical implication
Treat the illness and protect the creative work. Ask about dullness, look at dose and other medicines with the prescriber, and use the person's own record of mood and output.
:::

:::qa Evaluate the Sapir-Whorf hypothesis in the light of research on colour, space and kinship. [advanced]
### Short answer
The strong version (language determines thought) is not supported. The weak version (language influences perception, memory and habits of thought) has good support in specific areas.

### Against the strong version
- Basic colour terms appear in a fairly fixed order across languages (Berlin and Kay).
- Dani speakers, with two colour terms, still remembered focal colours best.
- Whorf's claims about Hopi time were not borne out.
- Hindi "kal" means yesterday and tomorrow, yet speakers do not confuse past and future.

### For the weak version
| Domain | Finding |
|---|---|
| Colour | Berinmo speakers discriminate better across their own naming boundary; Russian speakers discriminate blues faster across "goluboy" and "siniy", an effect removed by verbal interference |
| Space | Speakers of languages using compass directions stay oriented to north, south, east and west |
| Kinship | Hindi and Tamil kinship terms make maternal and paternal relationships habitual to think about |

### Conclusion
Language works as a tool that makes some distinctions quicker and more habitual, especially when words are used during the task. It does not limit what can be thought.
:::

:::qa Compare mental logic and mental models theories of deductive reasoning. Which explains the evidence better? [advanced]
### Short answer
Mental logic says that we follow rules in the mind. Mental models says that we picture possible situations. The second explains more of the errors people make.

| | Mental logic | Mental models |
|---|---|---|
| Claim | People have formal inference rules in the mind | People build small models of possible situations and check for counterexamples |
| Proponents | Rips, Braine | Johnson-Laird |
| Difficulty predicted by | Number of rule steps | Number of models needed |
| Explains errors as | Missing or misapplied rules | Failing to build all models |

### Evidence
- Problems needing more models are harder and slower, as mental models predicts.
- People draw invalid conclusions that fit the first model they build.
- Content effects (belief bias, the social Wason task) are hard for a pure logic theory.

### Conclusion
Mental models fits more of the data, although dual-process views add that fast intuitive processes often decide before any model is built.
:::

:::qa Explain dual-process theories of reasoning. What are their strengths and criticisms? [advanced]
### Short answer
Dual-process theories separate fast, automatic thinking from slow, careful thinking. They explain many errors, but the two kinds are less neatly divided than the names suggest.

### Claim
Reasoning involves two kinds of process: Type 1 (fast, automatic, associative, independent of working memory) and Type 2 (slow, deliberate, rule-based, dependent on working memory).

### Evidence
- Belief bias increases under time pressure and with working-memory load.
- People higher in cognitive ability and in the disposition to reflect resist intuitive errors more.
- The Cognitive Reflection Test separates intuitive from reflective answers.

### Criticisms
1. Features may not cluster neatly into two types.
2. Intuition can follow logical rules (people sometimes "feel" a conflict before reasoning).
3. Risk of explaining everything after the fact.

### Applied value
Slowing down at key decisions, checklists and "consider the opposite" strategies all aim to engage Type 2 processing.
:::

:::qa How does expertise change problem solving? Discuss chunking, deliberate practice and the limits of practice. [advanced]
### Short answer
Experts have large, well-ordered knowledge and see the principle behind a problem. Practice with feedback builds this, but it does not explain all differences between people.

### What experts do differently
| Feature | Evidence |
|---|---|
| Large stores of meaningful chunks | Chess masters recall real but not random positions better |
| Classify problems by deep structure | Physics experts group by principle; novices by surface |
| Work forwards from knowledge | Novices work backwards from the goal |
| Better self-monitoring | Experts notice errors sooner |

### Deliberate practice
Focused, effortful practice with feedback aimed at weaknesses, sustained for years.

### Limits
A large 2014 meta-analysis found deliberate practice explained about 12 percent of performance differences overall, more in games and music and much less in professions. Starting age, working memory, personality and opportunity also matter.

### Clinical example
Experienced clinicians recognise patterns quickly, but this can also produce premature closure; expertise needs structured checking.
:::

:::qa What is metacognition? Explain its role in learning and in psychological disorders. [advanced]
### Short answer
Metacognition is knowing and steering your own thinking. It helps students to study what they don't know, and in illness, beliefs about thinking can keep symptoms going.

### Definition
It is knowledge about one's own thinking (person, task and strategy) together with the steering of it (planning, monitoring and evaluating).

### In learning
- Accurate monitoring decides what to restudy; immediate judgments of learning are inflated by fluency, delayed ones are accurate.
- Students often mistake familiarity for knowledge; self-testing corrects this.
- Teaching metacognitive strategies improves achievement.

### In disorders
| Condition | Metacognitive feature | Treatment |
|---|---|---|
| Generalised anxiety | Positive and negative beliefs about worry | Metacognitive therapy |
| Psychosis | Overconfidence in errors, jumping to conclusions, reduced insight | Metacognitive training |
| Depression | Rumination maintained by beliefs that it helps | Metacognitive therapy, rumination-focused CBT |
| OCD | Thought-action fusion | CBT targeting beliefs about thoughts |
:::

:::qa Discuss the critical period hypothesis for language. What evidence supports and challenges it? [advanced]
### Short answer
Language is learned most easily early in life. The decline with age is gradual, so "sensitive period" is the better name.

### The hypothesis
Lenneberg proposed that language is acquired most easily before puberty, as the brain matures.

### Supporting evidence
1. Genie, isolated until 13, learned words but not grammar.
2. Immigrants arriving before about 7 reach native-like grammar; later arrivals decline steadily.
3. Deaf children exposed to sign language late show lasting grammatical difficulties.
4. Nicaraguan Sign Language: younger children made the grammar more systematic.

### Challenges
- Genie suffered extreme abuse and deprivation, confounding the result.
- Decline with age is gradual, not a sharp cut-off.
- Adults can learn vocabulary and much grammar well; accent is most age-sensitive.

### Conclusion
A **sensitive period**, strongest for phonology and grammar, fits the evidence better than a strict critical period.
:::

:::qa Evaluate Sternberg's triarchic theory of intelligence. [advanced]
### Short answer
Sternberg added creative and practical ability to the analytical kind. The idea is useful, but the three parts have been hard to measure apart.

### The theory
- **Analytical**: metacomponents, performance and knowledge-acquisition components.
- **Creative**: dealing with novelty and automatising familiar tasks.
- **Practical**: adapting to, shaping or selecting environments; tacit knowledge.
Later reframed as **successful intelligence**.

### Strengths
- Brings in context, culture and real-world competence.
- Studies such as the Kenyan herbal-knowledge research show practical and academic skills can diverge.
- Useful for education and selection beyond IQ.

### Weaknesses
1. Measures of practical intelligence often correlate with g.
2. Some findings have not replicated.
3. The three parts are hard to measure independently.

### Conclusion
A valuable widening of the concept of intelligence, with mixed empirical support for its distinct parts.
:::

:::qa What is test bias? How should intelligence be assessed fairly in a multilingual country like India? [advanced]
### Short answer
A test is biased when a score means different things for different groups. Fair assessment uses the person's language, fitting norms, several sources and honest limits.

### Kinds of bias
| Kind | Meaning | Example |
|---|---|---|
| Content | Items assume particular knowledge | Pictures of objects unknown in a rural area |
| Language | Testing in a weaker language | A Desia-speaking child tested in English |
| Norms | Norm group unlike the person | Urban English-medium norms for a rural child |
| Predictive | Test predicts differently for groups | Same score predicting different school success |
| Situational | Unfamiliar testing setting, anxiety, stereotype threat | A child never tested under time pressure |

### Fair practice
1. Test in the person's strongest language, with an interpreter for instructions if needed.
2. Prefer recent, local norms.
3. Use non-verbal and performance measures alongside verbal ones.
4. Always assess adaptive functioning and gather history from family and school.
5. Interpret scores as ranges and state the limits in the report.
:::

:::qa A 7-year-old in Class 2 is referred for "low IQ" because she cannot read. Outline your assessment and possible explanations. [advanced]
### Short answer
Not reading is not the same as low intelligence. Check hearing, sight, language and schooling first, then test reasoning, reading and daily skills separately.

### Possible explanations
| Explanation | Clues |
|---|---|
| Specific learning disorder (reading) | Average non-verbal reasoning; weak phonological and successive processing |
| Intellectual disability | Global delay in reasoning and adaptive skills; delayed milestones |
| Hearing or vision problem | Missed sounds, squinting, poor speech |
| Language of instruction | Taught in a language not spoken at home |
| Poor or interrupted schooling | Irregular attendance, frequent school changes |
| ADHD or emotional difficulties | Inattention, anxiety, problems at home |

### Assessment
1. History: milestones, schooling, languages, family history.
2. Hearing and vision screening.
3. Intellectual assessment with Indian norms, including non-verbal measures.
4. Reading, phonological awareness and, where available, PASS processes.
5. Adaptive behaviour (for example the Vineland Social Maturity Scale).
6. Observation in class and teacher reports.

### Outcome
Make a diagnosis only when the pattern fits. Many children called "low IQ" have a specific reading difficulty that can be helped. If she has lost skills or has fits, a doctor should see her soon.
:::

:::qa Discuss the major theories of creativity and evaluate them. [advanced]
### Short answer
Some theories describe the steps of creating, some the person, and some the society that judges the work. Together they explain more than any one alone.

| Theory | Key idea | Strength | Limitation |
|---|---|---|---|
| Wallas's stages | Preparation, incubation, illumination, verification | Matches creators' accounts; incubation effect supported | Stages overlap and repeat in practice |
| Guilford's divergent thinking | Creativity as divergent production | Measurable; led to tests | Divergent thinking alone does not equal creative achievement |
| Mednick's associative theory | Remote associations; flat associative hierarchies | Testable with the Remote Associates Test | The test overlaps with verbal ability and insight |
| Amabile's componential model | Skills, creative processes, intrinsic motivation | Explains effects of rewards and environment | Interactions between components unclear |
| Investment theory | Buy low, sell high; six resources | Combines person and environment | Hard to test as a whole |
| Systems model | Individual, domain, field | Shows creativity is socially judged | Less about the creative process itself |
| Four C model | Mini-c to Big-C | Values everyday creativity | Descriptive rather than explanatory |

### Conclusion
Creativity is best understood as an interaction of cognitive processes, personality, motivation, knowledge and social context, which no single theory covers fully.
:::

## 5.4 Long answers and short notes [core]
:::example Q1. Critically discuss the major theories of intelligence from Spearman to the PASS model. (15 marks)
1. Define intelligence; the role of factor analysis.
2. Spearman's g and s; the positive manifold.
3. Thurstone's primary mental abilities; second-order g.
4. Guilford's structure of intellect (draw the cube; 120 to 180).
5. Vernon's hierarchy; Cattell-Horn Gf-Gc with age trends; Carroll's three strata and CHC.
6. Gardner's eight intelligences with criteria; Sternberg's triarchic theory and successful intelligence.
7. PASS: Luria's three functional units mapped to planning, attention, simultaneous and successive processing; CAS; applications to learning disability (PREP).
8. Comparison table; critique; Indian perspectives on buddhi; conclusion on the hierarchical consensus.
:::

:::example Q2. What are heuristics? Explain the major heuristics and biases in judgment and decision making, with examples. (15 marks)
1. Normative versus descriptive models; Simon's bounded rationality and satisficing.
2. Representativeness (Linda, base-rate neglect, gambler's fallacy); availability; anchoring (wheel of fortune).
3. Framing and prospect theory (Asian disease problem; loss aversion; diminishing sensitivity; probability weighting).
4. Other biases: sunk cost, overconfidence, hindsight, confirmation.
5. Dual-process accounts; Gigerenzer's ecological rationality.
6. Applications: clinical diagnosis (anchoring, diagnostic overshadowing), finance, health choices; debiasing.
:::

:::example Q3. Discuss the relationship between language and thought with reference to Whorf, Piaget, Vygotsky and Chomsky. (15 marks)
Strong and weak linguistic relativity; colour research (Berlin and Kay, Dani, Berinmo, Russian blues); space and kinship (Kuuk Thaayorre, Indian kinship terms); Piaget's egocentric speech; Vygotsky's separate roots, private and inner speech; Chomsky's modular view; evaluation and conclusion.
:::

:::example Q4. What is creativity? Describe its stages, measurement and its relation with intelligence. (10 marks)
Definition (novel and useful); Wallas's stages; Guilford's divergent thinking and the four scores; Torrance tests; Indian tests (Baqer Mehdi, Passi); theories (Mednick, Amabile, Sternberg and Lubart, Csikszentmihalyi, the four Cs); Getzels and Jackson; Wallach and Kogan; threshold hypothesis.
:::

### Short notes (5 marks each)
Prototype theory · Basic level categories · Wason selection task · Mental models · Means-ends analysis · Functional fixedness · Einstellung · Representativeness heuristic · Prospect theory · Satisficing · Metacognition · Linguistic relativity · Language acquisition device · Private speech · Critical period for language · Primary mental abilities · Structure of intellect · Fluid and crystallised intelligence · Triarchic theory · PASS model · Emotional intelligence · Flynn effect · Heritability · Threshold hypothesis · Torrance tests.

:::word Short note: PASS model of intelligence
J. P. Das, Jack Naglieri and John Kirby proposed, and Das, Kar and Parrila developed, a model built on Luria's three functional units of the brain. The first unit (brainstem, reticular system) supports attention-arousal; the second (occipital, parietal and temporal regions) supports simultaneous processing (integrating information into wholes) and successive processing (handling serial order); the third (frontal lobes) supports planning (strategy selection, monitoring and self-regulation). The Cognitive Assessment System measures all four. Applications include identifying the cognitive profile behind learning difficulties (for example, weak successive processing in many children with reading disability) and remediation through the PASS Reading Enhancement Programme. Strengths: a neuropsychological basis and smaller group differences than traditional IQ. Limitations: fewer independent replications and overlap with working-memory and executive-function measures.
:::

:::word Short note: prospect theory
This is Kahneman and Tversky's descriptive theory of decisions under risk. Outcomes are evaluated as gains or losses from a reference point rather than as final wealth. The value function is concave for gains (risk aversion) and convex for losses (risk seeking), and steeper for losses: losses weigh about twice as much as equal gains (loss aversion). Decision weights overweight small probabilities and underweight moderate to large ones, explaining why people buy both lottery tickets and insurance. It explains framing effects such as the Asian disease problem, the endowment effect and the disposition to hold losing investments.
:::

:::word Short note: Flynn effect
Average IQ scores rose by about 3 points per decade across the twentieth century in many countries. The rise was largest on fluid tests such as Raven's matrices. It is too fast to be genetic. Proposed causes are better nutrition and health, more schooling, smaller families, a more cognitively demanding environment and familiarity with abstract classification. Since the 1990s some countries, such as Norway, show stagnation or reversal, found within families and so environmental. Implications: tests need re-norming, outdated norms inflate scores (important in disability and legal decisions), and intelligence is strongly shaped by environment.
:::

## 5.5 Viva rapid-fire [core]
:::viva
Two systems of thinking, popularised by whom? :: Daniel Kahneman.
Who proposed prototype theory? :: Eleanor Rosch.
Wittgenstein's idea against defining features? :: Family resemblance.
Bruner, Goodnow and Austin's safest strategy? :: Conservative focusing.
Correct cards in the abstract Wason task (E, K, 4, 7)? :: E and 7.
Who proposed mental models? :: Philip Johnson-Laird.
Which task revealed confirmation bias in rule discovery? :: Wason's 2-4-6 task.
Five members of Nyaya inference? :: Pratijna, hetu, udaharana, upanaya, nigamana.
Who described productive thinking? :: Max Wertheimer.
Candle problem? :: Karl Duncker, functional fixedness.
Two-string problem? :: Norman Maier.
Water jar problem? :: Abraham Luchins, Einstellung.
General Problem Solver? :: Newell and Simon.
Minimum moves for a three-disc Tower of Hanoi? :: Seven.
Fortress and radiation analogy study? :: Gick and Holyoak.
Who coined satisficing? :: Herbert Simon.
Three heuristics of Tversky and Kahneman? :: Representativeness, availability, anchoring.
Linda problem shows which fallacy? :: The conjunction fallacy.
Loss aversion ratio? :: Losses weigh about twice as much as gains.
Who championed fast and frugal heuristics? :: Gerd Gigerenzer.
Who coined metacognition? :: John Flavell.
Strong form of Sapir-Whorf? :: Linguistic determinism.
Dani colour study? :: Eleanor Rosch Heider.
Basic colour terms study? :: Berlin and Kay.
Private speech becomes what? :: Inner speech (Vygotsky).
LAD and universal grammar? :: Noam Chomsky.
Mands and tacts? :: B. F. Skinner.
Critical period for language? :: Eric Lenneberg.
LASS? :: Jerome Bruner's language acquisition support system.
First practical intelligence test? :: Binet and Simon, 1905.
Who coined IQ? :: William Stern.
Positive manifold explained by? :: Spearman's g.
Number of Thurstone's primary abilities? :: Seven.
Guilford's three dimensions? :: Operations, contents, products.
v:ed and k:m? :: Vernon.
Gf peaks when? :: Early adulthood.
Carroll's model? :: Three-stratum theory.
Gardner's eighth intelligence? :: Naturalistic.
Sternberg's three intelligences? :: Analytical, creative, practical.
PASS stands for? :: Planning, attention, simultaneous, successive.
PASS based on whose model? :: A. R. Luria's three functional units.
Test of PASS processes? :: Cognitive Assessment System.
Four-branch EI model? :: Mayer and Salovey.
Indian adaptation of the WISC? :: MISIC (Malin).
Bhatia Battery subtests? :: Koh's block design, pass-along, pattern drawing, immediate memory, picture construction.
DSM-5-TR basis for ID severity? :: Adaptive functioning.
Renzulli's three rings? :: Ability, creativity, task commitment.
Wallas's four stages? :: Preparation, incubation, illumination, verification.
Four divergent thinking scores? :: Fluency, flexibility, originality, elaboration.
Remote Associates Test? :: Sarnoff Mednick.
Intrinsic motivation principle? :: Teresa Amabile.
Investment theory of creativity? :: Sternberg and Lubart.
Indian tests of creativity? :: Baqer Mehdi's and B. K. Passi's tests.
Threshold IQ for creativity? :: About 120.
Rate of the Flynn effect? :: About 3 IQ points per decade.
Three MHCA 2017 capacity abilities? :: Understand, appreciate, communicate.
:::

## 5.6 Module test [core]
Answer every question before checking. Your best score is saved.

:::mcq
Q: The bat-and-ball problem is used to measure:
- Divergent thinking and originality
- *Cognitive reflection
- Crystallised intelligence and vocabulary
- Successive processing of number
> The first answer, 10 rupees, must be held back and checked, which is cognitive reflection. The problem has one right answer, so it does not test divergent thinking. It needs no vocabulary or stored knowledge. It is not a matter of keeping numbers in order.

Q: A "game" has no single feature shared by all games. This argues against which view of concepts?
- The prototype view
- The exemplar view
- *The classical view
- The theory-based view
> The classical view needs a defining feature, and games have none in common. The prototype view needs only likeness to a best example. The exemplar view needs only remembered games. The theory-based view asks how we explain games, not which feature they share.

Q: Which strategy in concept attainment changes only one attribute at a time from a positive instance?
- Simultaneous scanning
- Successive scanning
- Focus gambling
- *Conservative focusing
> Conservative focusing changes one feature at a time from a "yes" card. Simultaneous scanning holds all rules in mind. Successive scanning tests one rule after another. Focus gambling changes several features at once.

Q: "If it is a mango, it is a fruit. This is not a fruit. Therefore it is not a mango." This is:
- Affirming the consequent
- Denying the antecedent
- Belief bias
- *Modus tollens
> It moves from "not a fruit" to "not a mango", which is modus tollens and valid. Affirming the consequent would start from "it is a fruit". Denying the antecedent would start from "it is not a mango". Belief bias is judging by what we believe.

Q: The drinking-age version of the Wason task is solved far more often than the abstract version. Cosmides explained this by:
- Johnson-Laird's mental models
- Cheng and Holyoak's pragmatic schemas
- *An evolved cheater-detection mechanism
- Belief bias in favour of social rules
> Cosmides proposed an evolved ability to detect cheats. Mental models are Johnson-Laird's idea. Pragmatic schemas were proposed by Cheng and Holyoak. Belief bias does not explain why the social rule is solved correctly.

Q: Match: (a) Duncker, (b) Luchins, (c) Maier, (d) Wertheimer. (i) Productive thinking; (ii) Two-string problem; (iii) Water jars; (iv) Candle problem.
- a-iii, b-iv, c-ii, d-i
- *a-iv, b-iii, c-ii, d-i
- a-iv, b-ii, c-iii, d-i
- a-i, b-iii, c-ii, d-iv
> Duncker made the candle problem (iv), Luchins the water jars (iii), Maier the two strings (ii), and Wertheimer wrote on productive thinking (i). Every other row gives at least two of them the wrong work.

Q: Means-ends analysis is best described as:
- *Cutting the gap to the goal through sub-goals
- Trying every possible move in a fixed order
- Waiting for a sudden insight after incubation
- Starting from the goal and working backwards
> Means-ends analysis reduces the gap to the goal and sets sub-goals. Trying every move in order is an algorithm. Waiting for sudden insight is incubation. Starting from the goal is working backwards.

Q: Chess masters recall real game positions much better than novices but random positions no better. This shows that expertise depends on:
- A better general memory for any material
- Faster processing speed on every task
- *Stored, meaningful chunks
- Higher fluid intelligence than novices
> Masters have stored meaningful chunks, which help only with real positions. A better general memory would help with random pieces too. Faster processing would also help with both. Higher fluid intelligence was not what the study showed.

Q: Statement I: The availability heuristic judges probability by ease of recall. Statement II: It leads people to overestimate dramatic, well-reported causes of death.
- *Both statements are correct
- Only Statement II is correct
- Only Statement I is correct
- Neither statement is correct
> Both are correct: we judge by ease of recall, and dramatic deaths are easy to recall. So the options that accept only one statement fail, and so does "neither".

Q: Programme A "saves 200 of 600" is preferred, but Programme C "400 of 600 die" is rejected, although they are identical. This is:
- Anchoring
- The endowment effect
- The sunk cost fallacy
- *A framing effect
> The outcome is the same and only the words changed, which is a framing effect. Anchoring needs a first number that pulls the estimate. The endowment effect is about owning something. The sunk cost fallacy is about money already spent.

Q: Continuing a failing business because "we've already invested ₹20 lakh" is:
- The satisficing rule
- *The sunk cost fallacy
- The planning fallacy
- The hindsight bias
> The money already spent drives the choice, which is the sunk cost fallacy. Satisficing is taking what is good enough. The planning fallacy is expecting a task to take less time and money than it will. Hindsight bias comes after the result is known.

Q: Nelson and Narens' model of metacognition has two main processes between the meta and object levels:
- Encoding and retrieval
- Planning and evaluation
- *Monitoring and control
- Fluency and accuracy
> The upper level monitors the lower one and controls it. Encoding and retrieval are stages of memory. Planning and evaluation belong to regulation in Flavell's line. Fluency and accuracy describe a judgement, not the two processes.

Q: Assertion (A): Rosch Heider's Dani study counts against strong linguistic determinism. Reason (R): Dani speakers, with two colour terms, still remembered focal colours better than non-focal colours.
- A is true, R is false
- *Both are true, and R explains A
- Both are true, but R does not explain A
- A is false, R is true
> Both are true, and memory for focal colours without words is the reason why the study speaks against determinism. So the options that call A or R false are wrong, and so is the one that denies the link.

Q: According to Vygotsky, thought and language:
- Are identical from the moment of birth
- Are both innate, separate brain modules
- Develop only through reinforcement
- *Have separate roots and merge around age 2
> For Vygotsky they have separate roots and join at about 2. He did not think them the same from birth. Inborn modules are closer to Chomsky. Growth only through reinforcement is Skinner's view.

Q: Skinner's term for a verbal response reinforced by obtaining what is asked for is a:
- *Mand
- Echoic
- Tact
- Autoclitic
> A mand is a request, rewarded by getting the thing. An echoic repeats what was heard. A tact names something. An autoclitic comments on the speaker's own words, as in "I think".

Q: Which finding supports a sensitive period for language?
- Bilinguals have smaller vocabularies in each language
- Infants babble at about six months in every culture
- *Immigrants' grammar proficiency declines with later age of arrival
- Children overregularise past tenses and say goed for went
> Grammar gets weaker the later people arrive, which fits a sensitive period. Smaller vocabularies in each language say nothing about age. Babbling everywhere shows a shared start, not a window. Overregularising shows that children use rules.

Q: Thurstone's primary mental abilities include all EXCEPT:
- *Musical ability
- Perceptual speed
- Word fluency
- Associative memory
> Musical ability is one of Gardner's intelligences. Perceptual speed, word fluency and associative memory are all among Thurstone's seven.

Q: Guilford's final structure-of-intellect model contains how many abilities?
- 120
- *180
- 150
- 7
> The last version has 180 abilities: six operations, five contents and six products. The first had 120. The middle one had 150. Seven is the number of Thurstone's abilities.

Q: Which ability typically declines most with age in adulthood?
- Vocabulary
- General information
- Well-practised skills
- *Fluid reasoning
> Fluid reasoning falls most. Vocabulary, general information and well-practised skills hold up much better.

Q: Carroll's three-stratum theory was based on:
- *Reanalysis of hundreds of data sets
- Brain-lesion studies of adults after stroke
- A single large sample of Indian schoolchildren
- Gardner's criteria for an intelligence
> Carroll worked again through more than 460 sets of data. He did not study brain lesions. He did not rely on one sample. Gardner's criteria had no part in it.

Q: Which is NOT one of Gardner's criteria for an intelligence?
- Isolation by brain damage
- Existence of savants and prodigies
- *A high correlation with g
- A distinctive developmental history
> Gardner looked for abilities that stand apart from g, so a high correlation with g is no criterion. Loss through brain damage, savants and prodigies, and an own path of development are all on his list.

Q: Sternberg's contextual subtheory concerns:
- Metacomponents and performance components
- *Adapting to, shaping and selecting environments
- Dealing with novelty and automatisation
- Simultaneous and successive processing
> The contextual part is practical: adapting, shaping and selecting. Metacomponents and performance components are the analytical part. Novelty and automatisation are the creative part. Simultaneous and successive processing are from PASS.

Q: In PASS theory, Luria's first functional unit supports:
- Planning
- Simultaneous processing
- Successive processing
- *Attention-arousal
> The first unit, with the brainstem, keeps us awake and attentive. Planning belongs to the third unit, the frontal lobes. Simultaneous and successive processing both belong to the second unit.

Q: Ability-based emotional intelligence is measured by:
- *The MSCEIT
- The TTCT
- The CAS
- Raven's matrices
> The MSCEIT has right and wrong answers about emotions. The TTCT measures creative thinking. The CAS measures the PASS processes. Raven's matrices measure g through patterns.

Q: The ICD-10 IQ band for moderate intellectual disability is:
- 50 to 69
- 70 to 84
- 20 to 34
- *35 to 49
> Moderate is 35 to 49. The band 50 to 69 is mild. The band 20 to 34 is severe. Scores of 70 to 84 are above the range for intellectual disability.

Q: In Wallas's model, the stage in which the problem is set aside is:
- Preparation
- Illumination
- *Incubation
- Verification
> Incubation is the stage of setting the problem aside. Preparation is the hard work before it. Illumination is the sudden idea. Verification is the testing after it.

Q: Arrange chronologically: (1) Gardner's multiple intelligences, (2) Spearman's g, (3) Thurstone's primary abilities, (4) Guilford's structure of intellect.
- 2, 4, 3, 1
- *2, 3, 4, 1
- 3, 2, 4, 1
- 2, 3, 1, 4
> Spearman came in 1904, Thurstone in 1938, Guilford in the 1950s and Gardner in 1983. The other orders put Guilford before Thurstone, Thurstone before Spearman, or Gardner before Guilford.

Q: Heritability of IQ is best described as:
- The share of one person's IQ caused by genes
- The cause of average differences between groups
- A fixed value across all populations and ages
- *The share of population IQ variation linked to genes
> Heritability is the share of variation in a population that goes with genes. It says nothing about one person's IQ. It does not explain differences between groups. It is not fixed, since it changes with age and surroundings.

Q: Which explanation of the Flynn effect is ruled out by its speed?
- Better nutrition and health care
- *Genetic change in the population
- More years of schooling for children
- Familiarity with tests and test formats
> Genes in a population can't change much in a few decades. Better nutrition can work within one generation. So can more schooling. Familiarity with tests can grow even faster.

Q: People with delusions often decide which jar beads come from after only one or two beads. This is:
- The belief bias in arguments
- The availability heuristic
- *The jumping-to-conclusions bias
- The functional fixedness effect
> Deciding after one or two beads is the jumping-to-conclusions bias. Belief bias is judging an argument by its conclusion. The availability heuristic uses ease of recall. Functional fixedness is about the use of objects.
:::
`;
