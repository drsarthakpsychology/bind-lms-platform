/* Module · Theories of personality, Part III (Advanced) and the exam zone. Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: biology, evolution, Indian views and the self

## 3.1 Biological personality: brain systems and genes [core][advanced]
Eysenck gave traits a body: a cortex that is more or less awake. [[His arousal idea -> personality-theories/1.3]] did not hold up fully. Those who came after him asked two better questions. What does this person's brain chase, and what does it flee? And how much of that is inherited?

### Go, stop and run
Imagine three animals inside you. One sees food and goes. One stops at a rustle and looks around. One sees the snake and runs. Jeffrey Gray, a student of Eysenck, built personality on systems like these. His idea is [[reinforcement sensitivity theory = Gray's idea that people differ in how strongly they react to reward, conflict and threat]], or RST.

{rows}
| System | What wakes it | A person with a lot of it |
|---|---|---|
| **BAS**, behavioural approach system | Signs of a reward | Impulsive, seeks rewards, cheerful |
| **BIS**, behavioural inhibition system | **Conflict**: I want to, and I am afraid to | Anxious, worries, weighs every risk |
| **FFFS**, fight, flight, freeze system | A clear threat | Fearful, runs or freezes |

In an early version the BIS answered to signs of punishment. In the revised theory of 2000 it answers to conflict, and clear threat belongs to the FFFS. Use the revised one.

### Go or stop: which one is stronger?
Compare the first two systems, and look at what each becomes when it is extreme.

:::widget compare
{"title": "Gray's approach and inhibition systems", "a": {"label": "BAS: approach", "points": ["Tuned to signals of reward", "Dopamine pathways", "High BAS: impulsive, reward-seeking, upbeat", "Linked to mania and addiction when extreme"], "summary": "The 'go' system pulls you towards rewards."}, "b": {"label": "BIS: inhibition", "points": ["Tuned to conflict between approach and avoidance", "Septo-hippocampal system", "High BIS: anxious, watchful, ruminating", "Linked to generalised anxiety"], "summary": "The 'stop and check' system makes you cautious. Fear of a clear threat belongs to the separate fight-flight-freeze system."}}
:::

### Fear is not anxiety
This is the most useful idea in Gray's theory.
- **Fear** (FFFS) takes you **away** from a danger that is there. You see the snake and run.
- **Anxiety** (BIS) comes when you must go **towards** something that may be dangerous. You have to cross the field where a snake was seen, so you walk slowly and look at every stick.

A panic attack or a phobia is closer to fear. The endless worry of generalised anxiety is closer to anxiety. Medicines that calm anxiety act more on the careful kind than on flight. [[Fear and anxiety in the clinic -> anxiety/1.1]] builds on this.

:::widget sort
{
  "prompt": "Gray's revised RST: which system is most active?",
  "buckets": ["BAS (approach)", "BIS (conflict, anxiety)", "FFFS (fear)"],
  "items": [
    { "text": "A trader excitedly chases a big win after a small profit", "bucket": 0 },
    { "text": "A student circles the exam hall door, wanting to go in and dreading it", "bucket": 1, "why": "Approach-avoidance conflict with cautious risk assessment is BIS." },
    { "text": "A woman runs from a snake on a forest path", "bucket": 2 },
    { "text": "A man lies awake ruminating about whether to propose", "bucket": 1 },
    { "text": "A teenager can't resist trying every new street food stall", "bucket": 0 },
    { "text": "A soldier freezes at a sudden gunshot", "bucket": 2 }
  ]
}
:::

### Where the three systems live
Tap the three areas. Each belongs to one system.

:::widget brainmap
{
 "title": "Where Gray's three systems are thought to live",
 "focus": [
  "basal-ganglia",
  "hippocampus",
  "amygdala"
 ],
 "notes": {
  "basal-ganglia": "BAS: dopamine reward pathways through the striatum drive approach and reward seeking.",
  "hippocampus": "BIS: the septo-hippocampal system detects conflict between approach and avoidance and drives anxious risk assessment.",
  "amygdala": "FFFS: with the periaqueductal grey, drives fear, escape and freezing in the face of clear threat."
 },
 "caption": "Fear (FFFS) gets you away from danger; anxiety (BIS) makes you approach it cautiously. Anxiolytic medicines act more on BIS-type anxiety."
}
:::

:::deeper How sure is the map in the brain?
Much of it comes from animal studies and from the effects of medicines. In people, a small study in 2010 linked the Big Five to the size of brain areas. A study of more than 1,100 people in 2020, checked in further groups, found no reliable link between brain structure and the five traits.

So systems of reward and threat are well supported. “A neurotic brain looks like this” is not. Treat single small brain studies with care.
:::

### Cloninger: temperament and character
Robert Cloninger, a psychiatrist, split personality in two. **Temperament** is what we are born with: our automatic feelings. **Character** is what we make of it: our aims and values. His test is the **Temperament and Character Inventory**, or TCI.

:::widget flow
{"title": "Cloninger's seven dimensions", "layout": "tree", "nodes": [{"id": "p", "label": "Personality", "detail": "Cloninger split personality into inherited temperament and learnt character."}, {"id": "t", "label": "Temperament: inherited", "parent": "p", "detail": "Early, emotional, automatic responses."}, {"id": "c", "label": "Character: learnt", "parent": "p", "detail": "Self-concepts and values that mature through life."}, {"id": "ns", "label": "Novelty seeking", "parent": "t", "detail": "Exploratory and impulsive. Originally tied to dopamine."}, {"id": "ha", "label": "Harm avoidance", "parent": "t", "detail": "Worrying and shy. Originally tied to serotonin."}, {"id": "rd", "label": "Reward dependence", "parent": "t", "detail": "Warm and sensitive to approval. Originally tied to noradrenaline."}, {"id": "pe", "label": "Persistence", "parent": "t", "detail": "Keeps going despite frustration."}, {"id": "sd", "label": "Self-directedness", "parent": "c", "detail": "Responsibility and purpose."}, {"id": "co", "label": "Cooperativeness", "parent": "c", "detail": "Empathy and helpfulness."}, {"id": "st", "label": "Self-transcendence", "parent": "c", "detail": "Feeling part of a larger whole."}], "caption": "Low self-directedness and low cooperativeness together point to a personality disorder. The one-transmitter-per-temperament links have not held up well."}
:::

- **Four temperaments**: novelty seeking (dopamine), harm avoidance (serotonin), reward dependence (noradrenaline) and persistence. He first tied one brain messenger to each of the first three. That simple match has not held up.
- **Three characters**: self-directedness, cooperativeness and self-transcendence.

When self-directedness **and** cooperativeness are both low, think of a personality disorder. This fits today's view, in which the core of a personality disorder is [[trouble with self and with others -> personality/3.1]]. Harm avoidance is raised in depression and anxiety, partly because a low mood itself makes people cautious. So do not judge temperament while someone is ill.

### Who seeks a thrill, and who shies away?
Two more names belong here.

**Marvin Zuckerman** studied **sensation seeking**, the need for new, strong and varied experience. It has four parts:
- thrill and adventure seeking
- experience seeking
- disinhibition (letting go, for example at parties)
- boredom susceptibility (getting bored fast)

High scorers more often drive dangerously and use substances.

**Jerome Kagan** studied babies. About one in five cried and kicked at new sights and sounds at four months. Many of these became shy, careful toddlers. This is [[behavioural inhibition = a child's early tendency to be shy, watchful and slow with anything new]]. As adults, they still showed a stronger alarm response in the brain to unknown faces.

Most of these children grow less shy. Their risk of social anxiety stays higher. Tell parents to encourage in small steps. Neither pushing nor hiding the child helps.

### How twins answer the question
Identical twins share nearly all their genes, other twins about half. Both kinds usually share a home. So if identical twins are much more alike, genes matter.

:::widget flow
{
 "title": "How twin studies estimate heritability",
 "layout": "chain",
 "nodes": [
  {
   "id": "a",
   "label": "Measure the trait in MZ and DZ twin pairs",
   "detail": "Identical twins share almost all genes; non-identical twins about half."
  },
  {
   "id": "b",
   "label": "Compare the correlations",
   "detail": "If MZ twins correlate much more than DZ twins, genes matter."
  },
  {
   "id": "c",
   "label": "Estimate heritability",
   "detail": "A rough rule doubles the difference: 2 x (MZ correlation minus DZ correlation). For personality this gives about 40%."
  },
  {
   "id": "d",
   "label": "Split the environment",
   "detail": "Shared environment (what siblings have in common) comes out near zero; non-shared environment and error are large."
  }
 ],
 "caption": "Adoption studies and twins reared apart check the same conclusions with different assumptions."
}
:::

The result is called [[heritability = how much of the difference between people in a group goes with differences in their genes]]. For personality it is about 40 to 50%.

### Twins who grew up apart
There is an even harder test. Some identical twins were separated as babies and grew up in different homes.

:::widget decide
{
  "scene": "The Minnesota Study of Twins Reared Apart, led by Thomas Bouchard, found identical twins separated in infancy and raised in different families, sometimes different countries, and compared them with identical twins raised together.",
  "ask": "Predict how similar the separated twins were in personality.",
  "choices": [
    { "label": "Much less similar than twins raised together, because family environment shapes personality", "verdict": "ok", "outcome": "That is the intuitive guess, but not the result.", "why": "If the shared home mattered a lot, being raised together should make twins much more alike." },
    { "label": "About as similar as identical twins raised together", "verdict": "best", "outcome": "Correct. On personality questionnaires, MZ twins reared apart correlated about as highly (around 0.5) as MZ twins reared together.", "why": "Genes contribute substantially; and growing up in the same family adds surprisingly little to similarity. The rest is non-shared environment and error." },
    { "label": "Not similar at all", "verdict": "ok", "outcome": "They were clearly similar.", "why": "Correlations of around 0.5 are substantial for personality measures." }
  ]
}
:::

Three conclusions follow, and they are often linked with Robert Plomin:
1. Most traits are moderately heritable.
2. The home that children share explains little of adult personality.
3. What each child meets alone explains a lot.

:::trap What the second point does not say
It does not say that parents do not matter. Cruelty and neglect do great harm. It says that, among ordinary homes, growing up together does not make two children alike. And a heritable trait can still change, as you saw in [[do traits last? -> personality-theories/2.1]].
:::

### The hunt for “the gene”
In 1996 two studies linked novelty seeking to one form of a dopamine receptor gene, **DRD4**. The newspapers loved it. Larger studies could not find the link again. The same happened with a serotonin gene, **5-HTTLPR**, and neuroticism.

Today we know why. Personality is [[polygenic = influenced by very many genes, each with a tiny effect]]. Studies of hundreds of thousands of people find hundreds of gene variants for neuroticism, and each does almost nothing by itself. Many of the same variants also play a part in depression and anxiety.

If a family asks for a gene test for “anxious nature”, the honest answer is that no such test exists. [[What gene tests can and cannot tell -> frontiers/3.2]] goes further.

### Check the circle once more
Cover the labels and place the four old temperaments on Eysenck's two scales. Gray turned these same two axes by about 30 degrees to get his own.

:::widget figure
{"id": "eysenck-circle", "quiz": true}
:::

:::recall
1. Name the three systems in Gray's revised RST. || BAS (approach), BIS (conflict and anxiety), FFFS (fight-flight-freeze, fear).
2. Name Cloninger's four temperaments and their proposed transmitters. || Novelty seeking (dopamine), harm avoidance (serotonin), reward dependence (noradrenaline), persistence.
3. Name Cloninger's three character dimensions. || Self-directedness, cooperativeness, self-transcendence.
4. Name Zuckerman's four sensation-seeking subscales. || Thrill and adventure seeking, experience seeking, disinhibition, boredom susceptibility.
5. What did the Minnesota twins-reared-apart study find? || Identical twins reared apart were about as similar in personality as those reared together.
6. What happened to the DRD4-novelty seeking link? || It failed to replicate.
:::

:::mcq
Q: A worried student keeps weighing the pros and cons of approaching her supervisor, unable to decide. In Gray's revised theory, this most reflects:
- BAS activity
- FFFS activity
- Low harm avoidance
- *BIS activity
> Wanting to go and being afraid to go at the same time is conflict, so it is BIS activity. BAS activity would push her straight in. FFFS activity would make her run away. Low harm avoidance would mean that she hardly worries at all.

Q: In behaviour-genetic studies of adult personality, which source of variation is usually the smallest?
- Genes
- The non-shared environment
- *The shared family environment
- Measurement error in questionnaires
> The shared family environment is smallest: brothers and sisters raised together are little more alike than those raised apart. Genes explain about 40 to 50%. The non-shared environment is large. Measurement error in questionnaires is counted together with it, and is not small.
:::

## 3.2 Evolutionary personality [extra][advanced]
The last section asked **how** genes and brain make a trait. This one asks **why** such traits exist at all. If nature selects what works best, why are we not all the same?

### Why these five traits?
David Buss gives a simple answer. For thousands of years people had to solve the same problems: find a partner, make allies, gain rank, avoid danger, raise children. These are [[adaptive problems = problems that decided, over many generations, who survived and had children]].

To solve them you must read others well. Buss says that each of the Big Five answers a question that mattered:
- Who is active and takes the lead? **Extraversion**.
- Who will cooperate? **Agreeableness**.
- Who can be relied on? **Conscientiousness**.
- Who stays calm? **Emotional stability**, the low end of neuroticism.
- Who has ideas? **Openness**.

This would also explain why languages have so many words for exactly these traits.

### Every trait has a price
Then why do people still differ? Daniel Nettle's answer: because no level is best everywhere. Each trait helps and costs.

{rows}
| Trait | What it gives | What it costs |
|---|---|---|
| **Extraversion** | Partners, allies, new places | Accidents, less stable families |
| **Neuroticism** | Notices danger early, strives | Stress, depression, poorer health |
| **Openness** | New ideas, charm | Strange beliefs, sometimes odd experiences |
| **Conscientiousness** | Planning, health, long life | Rigid, misses quick chances |
| **Agreeableness** | Trust, cooperation | Can be used by others |

This table is useful in the clinic. When Lakshmi is ashamed of being a worrier, you can truthfully say: worry also protects. The goal is less of it, not none.

### Four reasons why we stay different
1. **Trade-offs**: gain in one place, loss in another. The long name is balancing selection.
2. **Frequency-dependent selection**: a way of living pays while it is rare. One cheat in an honest village does well. When everyone cheats, nobody can.
3. **Changing surroundings**: a harsh, uncertain place rewards other traits than a safe one.
4. **Mutation-selection balance**: small harmful gene changes arise all the time, faster than selection can remove them.

### Fast lives and slow lives
**Life history theory** says that living things divide a limited store of energy. A **fast** strategy means early maturity, more partners, less care for each child and more risk. It suits harsh places where nobody knows about tomorrow. A **slow** strategy means late maturity, few children and long planning.

Some researchers have applied this to people's personality. Newer work has weakened it. The traits do not hang together as neatly as predicted, and the link with a hard childhood is small. Never use it to explain a poor family's choices.

### Jealousy: a famous and disputed finding
David Buss's team asked students what would hurt more: that a partner **loves** someone else, or **sleeps** with someone else. Men chose the second more often than women did. Buss explained it by the past: a man could not be sure that a child was his, and a woman needed a partner who stayed and helped.

How strong is that? Judge it as if you had to write the answer.

:::widget decide
{
  "scene": "You are writing a 15-mark answer on evolutionary explanations of sex differences in jealousy, using the finding of Buss's team.",
  "ask": "Which evaluation is strongest?",
  "choices": [
    { "label": "This proves men and women evolved different jealousy modules", "verdict": "harm", "outcome": "The answer loses marks, because it claims too much.", "why": "One forced-choice finding cannot prove an evolved module." },
    { "label": "Report the finding, then note that the difference depends heavily on the forced-choice method, shrinks with continuous ratings, varies across cultures, and can be explained by beliefs that one type of infidelity implies the other; present the evolutionary account as one plausible explanation", "verdict": "best", "outcome": "A balanced, high-scoring answer.", "why": "Critics (DeSteno, Harris and others) showed the effect is method-dependent. Good answers weigh evolutionary, social-role and cognitive explanations." },
    { "label": "Dismiss evolutionary psychology as unscientific", "verdict": "ok", "outcome": "Too sweeping.", "why": "Some evolutionary predictions are testable and supported; the problem is overclaiming from weak data." }
  ]
}
:::

:::safety Jealousy in the clinic
An evolutionary story never excuses control or violence. When a partner checks the phone, follows or threatens, ask the other person alone whether they are safe. A fixed belief that the partner is unfaithful, with no reason, can be a [[delusion = a false belief held with full certainty, whatever the evidence]]. It carries a risk of violence, so tell your senior the same day.
:::

### Animals have personalities too
People who know them well can rate chimpanzees, hyenas and even octopuses, and they agree with one another. Traits like boldness, nervousness and friendliness turn up again and again. Bold fish go close to look at a hunter. They learn more, and get eaten more. That is a trade-off you can watch in a tank.

### How far to trust these stories
The danger is the [[just-so story = a neat explanation invented after the fact that nobody can test]]. We cannot go back and watch our ancestors. And “it evolved” is easily misused to say “it is right”, for example about men and women. That does not follow.

The idea of trade-offs has the best support. In large Swedish registers, creative work was more common in people with bipolar disorder and in their healthy relatives. A trait that is costly in one form may be useful in a milder one.

:::recall
1. What is Buss's explanation of why the Big Five exist? || They are the most important differences people track in others when solving adaptive problems such as mating and alliances.
2. Give three reasons variation in traits persists. || Trade-offs (balancing selection), frequency-dependent selection, environmental variation, mutation-selection balance.
3. Give one benefit and one cost of extraversion. || Benefit: mating success or social allies. Cost: physical risk or family instability.
4. What is a fast life history strategy? || Early maturity, more partners, less parental investment, more risk-taking.
5. Give one critique of the Buss jealousy finding. || It depends on the forced-choice method and shrinks with continuous ratings.
:::

:::mcq
Q: Cheaters do well when they are rare but poorly when common. This explanation of trait variation is:
- *Frequency-dependent selection
- Mutation-selection balance
- Kin selection among relatives
- Life history theory
> The gain depends on how rare the cheat is: frequency-dependent selection. Mutation-selection balance is about small harmful gene changes. Kin selection among relatives is about helping one's own family. Life history theory is about living fast or slow.
:::

## 3.3 Indian views of personality: the gunas, prakriti and the self [core][advanced]
Long before the word personality theory existed, Indian thinkers described kinds of persons and layers of the self. Many of your patients think in these words. You need to know the ideas well, and to know what has been tested and what has not.

They were made for a different purpose: to live well and to become free (moksha). They were not made to predict behaviour in a laboratory. So first understand them on their own terms. Then ask what the evidence says.

### The three gunas
In **Samkhya** philosophy all of nature, called [[prakriti = in Samkhya, all of nature, including body and mind; in Ayurveda, a person's constitution]], is woven of three strands. The mind belongs to nature too. The strands are the [[gunas = the three qualities, sattva, rajas and tamas, that make up nature and mind]]. The **Bhagavad Gita** describes them in chapters 14, 17 and 18.

{rows}
| Guna | Its quality | In a person |
|---|---|---|
| **Sattva** | Light, clear, calm, harmonious | Truthful, content, steady in gain and loss |
| **Rajas** | Active, full of desire, restless | Ambitious, driven, easily agitated |
| **Tamas** | Heavy, dull, dark, slow | Careless, confused, puts things off |

For the philosophy behind it, see [[Samkhya and Yoga -> foundations/2.4]].

### Not three types of people
This is where most students go wrong. The gunas are not boxes.
- **All three are in everyone.** What differs is the balance.
- **The balance moves.** Food, company, habits and practice shift it. You can feel tamas after a heavy lunch and sattva after a morning walk.
- **The goal is not sattva.** Even goodness can become an attachment. The highest state is to go beyond all three, which is [[gunatita = the state of having gone beyond all three gunas]].

### The gunas in food and giving
The Gita finds the three in almost everything: in faith, work, food and happiness.

:::widget layers
{
 "title": "The three gunas in the Bhagavad Gita",
 "shape": "stack",
 "layers": [
  {
   "label": "Sattva",
   "detail": "Clarity, calm, knowledge, harmony. Food: fresh and nourishing. Charity: given quietly, expecting nothing."
  },
  {
   "label": "Rajas",
   "detail": "Activity, passion, desire, restlessness. Food: very spicy, sour, hot. Charity: given for show or return."
  },
  {
   "label": "Tamas",
   "detail": "Inertia, dullness, confusion. Food: stale. Charity: given to the unworthy, at the wrong time."
  }
 ],
 "caption": "All three are present in everyone in a changing balance; the ideal is to go beyond them (gunatita)."
}
:::

Fresh food is sattvic, very spicy or sour food rajasic, stale food tamasic. It is the same with giving: the act is one, the spirit differs.

:::widget sort
{
  "prompt": "Which guna dominates in each description?",
  "buckets": ["Sattva", "Rajas", "Tamas"],
  "items": [
    { "text": "Remains calm and fair whether she wins or loses the election", "bucket": 0 },
    { "text": "Works day and night for promotion, restless and irritable when others succeed", "bucket": 1 },
    { "text": "Sleeps until noon, keeps postponing tasks and feels heavy and confused", "bucket": 2 },
    { "text": "Gives charity to show off at a public function", "bucket": 1, "why": "In the Gita, charity given expecting return or recognition is rajasic." },
    { "text": "Gives charity quietly, to a worthy person, at the right time, expecting nothing", "bucket": 0 },
    { "text": "Clings stubbornly to a mistaken belief and refuses to look at the facts", "bucket": 2 }
  ]
}
:::

### Can the gunas be measured?
Psychologists have made questionnaires, among them the **Vedic Personality Inventory** and the **Mysore Triguna Scale**. The results fit what you might expect:
- **Sattva** goes with calm, conscientiousness, agreeableness and well-being.
- **Rajas** goes with extraversion and some neuroticism.
- **Tamas** goes with neuroticism and low conscientiousness.

Be careful with this. The groups studied are often small. Some questions are almost the same as Big Five questions, so of course they agree. Several scales have not been checked well. They may be used in research, not to decide about a patient.

### How this differs from trait theory
{compare}
| Feature | Trait models | Triguna |
|---|---|---|
| **Stability** | Fairly stable | A moving balance |
| **Values** | Neutral description | Some states are better than others |
| **Aim** | Describe and predict | Grow, and go beyond |

Neither is a poor copy of the other. They answer different questions.

### Prakriti and the three doshas
In Ayurveda, prakriti means a person's own constitution. It is described by three **doshas**:
- **Vata** (air and space): quick, changeable, creative. Out of balance: anxious.
- **Pitta** (fire): sharp, intense, ambitious. Out of balance: irritable.
- **Kapha** (earth and water): steady, calm, loyal. Out of balance: sluggish.

A research programme called **Ayurgenomics** has found some differences in blood tests and gene activity between people of clearly different types. This is early work. It does not show that prakriti is a proven way to classify personality.

:::trap Two meanings of prakriti
In Samkhya, prakriti is all of nature. In Ayurveda, it is one person's constitution. Say which one you mean.
:::

### Five sheaths around the self
The **Taittiriya Upanishad** pictures the person in layers, called the [[pancha kosha = the five sheaths, from body to bliss, that surround the true self]]. At the centre is the **atman**, the true self. Tap from the outside in.

:::widget layers
{
 "title": "The pancha kosha: five sheaths around the self",
 "shape": "rings",
 "layers": [
  {
   "label": "Atman (the self)",
   "detail": "The true self at the centre, beyond all sheaths."
  },
  {
   "label": "Anandamaya kosha",
   "detail": "The sheath of bliss."
  },
  {
   "label": "Vijnanamaya kosha",
   "detail": "Intellect, discrimination and judgment."
  },
  {
   "label": "Manomaya kosha",
   "detail": "The mind of perception, feeling and desire."
  },
  {
   "label": "Pranamaya kosha",
   "detail": "Vital energy and breath."
  },
  {
   "label": "Annamaya kosha",
   "detail": "The physical body, 'made of food'."
  }
 ],
 "caption": "Yoga-based therapies in India often use this model to organise practices from body to breath to mind."
}
:::

:::mnemonic The five koshas, outside in
"**A**ll **P**eople **M**ust **V**alue **A**nanda": annamaya, pranamaya, manomaya, vijnanamaya, anandamaya.
:::

Yoga programmes in India use this picture to order their practices: posture for the body, breathing, then the mind. Yoga has shown some promise as an addition to treatment for depression and schizophrenia. The trials are uneven in quality. It does not replace medicines.

### The four workers of the mind
Vedanta also describes an inner instrument, the [[antahkarana = the inner instrument of the mind, with four functions]]. It has four functions. Watch them as Leela hears a phone ring at night:
- **Manas** takes it in and doubts. “Is that my phone? Should I get up?”
- **Buddhi** decides. “It is the hospital. Answer it.”
- **Chitta** stores and brings back. “Last time it was bad news.”
- **Ahamkara** says “I” and “mine”. “Why do they always call **me**?”

In this view, we are unhappy because we take the outer layers and the “I” to be the true self.

Buddhist thought disagrees about the centre. It teaches **anatta**: there is no lasting self. A person is a changing mixture of five **skandhas**: form, feeling, perception, mental formations and consciousness. [[Buddhist and Sufi ideas -> foundations/2.5]] tells more.

### Modern Indian work
- **Naidu and Pande** measured [[anasakti = non-attachment: acting fully without clinging to the result]]. People high in it were less harmed by stress.
- **Durganand Sinha** and **Girishwar Misra** asked for concepts of self and well-being that grow from Indian life.
- **Anand Paranjpe** compared Erikson's identity with the self of Vedanta.
- **J. B. P. Sinha and R. C. Tripathi** showed that Indians hold individual **and** family values side by side, and choose by the situation. They called it a coexistence of opposites.

[[The family and the self in Indian psychoanalysis -> psychodynamics/3.5]] adds Kakar and Roland.

### A triguna score in a clinical report?
Here everything comes together. What would you write?

:::widget decide
{
  "scene": "A psychologist in Pune wants to include a triguna score in a clinical report for a man with depression, writing: “Patient is tamasic by nature; prognosis poor.”",
  "ask": "What is the best professional judgment?",
  "choices": [
    { "label": "Write it; triguna is part of Indian tradition, so it is valid", "verdict": "harm", "outcome": "The report labels the patient in a way that sounds fixed and moralising, and may lower expectations of recovery.", "why": "Depression itself raises 'tamasic' qualities (lethargy, heaviness). The gunas are dynamic in the tradition itself, and the scales are not validated for prognosis." },
    { "label": "If used at all, report it as a research measure describing current state, note that guna balance is dynamic, and base prognosis on validated clinical evidence", "verdict": "best", "outcome": "The report respects the patient's cultural framework without overstating the science.", "why": "Culturally meaningful concepts can aid engagement and formulation; claims in reports must match the evidence." },
    { "label": "Never mention Indian concepts in any clinical work", "verdict": "ok", "outcome": "You may lose a way to connect with patients who think in these terms.", "why": "Using the patient's own language can help engagement; the problem is misuse, not the concept." }
  ]
}
:::

If a family says “uska swabhav hi tamasic hai” (his very nature is tamasic), do not argue. Ask since when he has been like this. If he changed three months ago, it is not his nature. It may be depression, and that can be treated.

:::recall
1. Name the three gunas with two qualities each. || Sattva (clarity, calm), rajas (activity, desire), tamas (inertia, dullness).
2. Which Gita chapters describe the gunas? || Chapters 14, 17 and 18.
3. How does the triguna model differ from Western trait models? || The balance is dynamic and changeable, it has moral and spiritual meaning, and the aim is to go beyond all three.
4. Name the five koshas from outer to inner. || Annamaya, pranamaya, manomaya, vijnanamaya, anandamaya.
5. Name the four functions of the antahkarana. || Manas, buddhi, chitta, ahamkara.
6. What does anasakti mean, and what did research find? || Non-attachment; it buffered the effect of stress on well-being.
:::

:::mcq
Q: In Vedantic psychology, the function of the inner instrument that decides and discriminates is:
- Manas
- Chitta
- *Buddhi
- Ahamkara
> Buddhi judges and decides. Manas takes in and doubts. Chitta stores memories and impressions. Ahamkara makes the “I” and claims things as mine.

Q: Which statement about the gunas is most consistent with the Bhagavad Gita?
- Each person has only one guna for life
- *All three are in everyone, in a shifting balance
- Tamas is the highest guna to cultivate
- The gunas apply only to food and diet, not to the mind
> All three are in everyone, in a balance that shifts with food, company and practice. That each person has only one guna for life is the common mistake. Tamas is not the highest guna: the aim is to go beyond all three. The gunas apply to mind, faith and action, not only to food and diet.
:::

## 3.4 The self and self-concept [core][advanced]
Rogers spoke of the picture a person has of herself. Vedanta asked who is looking at the picture. This section brings the research: how the picture is made, how we judge it, and what happens when it hurts.

Two words first. The [[self-concept = the whole set of beliefs a person has about who they are]] is **what** I believe about myself. [[Self-esteem = how much a person values and accepts themselves]] is **how much I like** what I see.

### The I and the Me
Say: “I am thinking about myself.” There are two in this sentence. William James separated them.
- The **I** is the one who looks: the self as knower.
- The **Me** is the one who is looked at: the self as known.

The Me has three parts. The **material self** is my body, my things and my family. The **social self** is how others know me, and I have as many as there are people who know me. The **spiritual self** is my inner thoughts and values.

James also gave a formula: **self-esteem = success divided by pretensions**. Pretensions are what we claim or hope for. So there are two ways to feel better: achieve more, or ask for a little less.

### We see ourselves in others' eyes
- **Charles Cooley** spoke of the [[looking-glass self = seeing ourselves as we imagine that others see us]]. Note the word “imagine”. A boy who thinks that everyone laughs at his voice stays silent, though nobody laughs.
- **George Herbert Mead** showed how it grows. Children play mother, teacher, shopkeeper. They learn to look at themselves from another's place, and in the end from everyone's: the **generalised other**.

### The self as a filing system
A **schema** is an organised bundle of knowledge. Hazel Markus found that we have [[self-schemas = organised beliefs about oneself in one area, which steer what one notices and remembers]]. If “I am independent” matters to you, you notice every event that fits, react faster and remember it better. This is one reason why a low self-image is so hard to move: it collects its own proof.

She also described **possible selves**: who I hope to become, and who I am afraid to become. A student may work because of the doctor she sees in herself, or because of the jobless cousin she fears to be.

### Two gaps, two kinds of pain
E. Tory Higgins compared the **actual self** with two standards. This is **self-discrepancy theory**, and a discrepancy is a gap.

:::widget flow
{
 "title": "Higgins's self-discrepancy theory",
 "layout": "tree",
 "nodes": [
  {
   "id": "a",
   "label": "Actual self compared with..."
  },
  {
   "id": "i",
   "label": "Ideal self (hopes and wishes)",
   "parent": "a",
   "detail": "Gap brings dejection: sadness, disappointment, depression. Linked to a promotion focus on gains."
  },
  {
   "id": "o",
   "label": "Ought self (duties and obligations)",
   "parent": "a",
   "detail": "Gap brings agitation: anxiety, guilt, fear. Linked to a prevention focus on avoiding losses."
  }
 ],
 "caption": "Ask a client which kind of gap hurts: it guides whether to work on hopes or on duties."
}
:::

- Actual against **ideal**, who I hope to be: **dejection**. Sadness, disappointment.
- Actual against **ought**, who I should be: **agitation**. Worry, guilt, fear.

:::widget sort
{
  "prompt": "Self-discrepancy theory: which feeling is most likely?",
  "buckets": ["Dejection (actual versus ideal)", "Agitation (actual versus ought)"],
  "items": [
    { "text": "Nisha always dreamed of becoming a singer but works in a call centre", "bucket": 0 },
    { "text": "A son feels he has failed his duty by moving abroad and leaving his ageing parents", "bucket": 1 },
    { "text": "A doctor hoped to publish research but never found the time", "bucket": 0 },
    { "text": "A daughter-in-law believes she should cook for the whole family daily but cannot manage with her job", "bucket": 1 },
    { "text": "A runner wished to finish the marathon in under four hours and didn't", "bucket": 0 },
    { "text": "A trainee feels he should never make mistakes in front of the consultant", "bucket": 1 }
  ]
}
:::

Listen for the verb. “I wanted to...” points to the first gap. “I should...” points to the second. Later Higgins spoke of two styles of living: **promotion** focus, towards gains and hopes, and **prevention** focus, towards duty and safety.

### Does self-esteem bring success?
Schools once tried to raise marks by raising self-esteem. The test used most often is the **Rosenberg Self-Esteem Scale**, with 10 questions. In 2003 Roy Baumeister and colleagues went through the research. High self-esteem goes with **feeling happier** and with **trying again after failure**. It does **not cause** better marks, better work or healthier habits. More often it is the other way round: success raises self-esteem.

For depression it does matter. People with low self-esteem are more likely to become depressed later. The effect that way round is stronger than the reverse.

:::trap High self-esteem is not narcissism
A person with secure self-esteem does not need applause. In narcissism the self-view is blown up and easily hurt, and needs constant admiration. [[Narcissistic patterns -> personality/2.3]] shows the difference.
:::

### What self-esteem is for
Mark Leary's **sociometer theory** says that self-esteem is a gauge, like the fuel needle in a car. It shows how accepted we are by others. When we feel shut out, the needle falls. Then it makes little sense to push the needle. Fill the tank: help the person to belong.

Jennifer Crocker asked what a person's worth **hangs on**. If it hangs on marks, looks or praise, it goes up and down every day. These are **contingencies of self-worth**. They are close to [[Rogers's conditions of worth -> personality-theories/2.2]].

A newer path is [[self-compassion = treating oneself in failure as kindly as one would treat a good friend]]. It protects without comparing us to anyone.

### Showing oneself, and being confirmed
- **Self-monitoring** (Mark Snyder): some people read the room and adjust. They are high self-monitors. Low self-monitors are the same with the boss as with a friend.
- **Self-verification** (William Swann): we want others to see us as we see ourselves, even when that view is bad.

The second explains something puzzling in OPD. Praise a depressed man warmly, and he may trust you less: “She doesn't really know me.” Understand first, then point to one small fact that does not fit his view.

### Me, or us?
Complete the sentence “I am ...” five times. Did you write “funny, honest”? Or “a daughter, a Gujarati, a nurse”? Markus and Shinobu Kitayama described two ways of being a self.

:::widget compare
{"title": "Independent and interdependent selves", "a": {"label": "Independent self", "points": ["'I am honest, ambitious and funny'", "Defined by personal traits", "Goal: stand out, express yourself", "Self-esteem from personal success"], "summary": "Common in North America and western Europe."}, "b": {"label": "Interdependent self", "points": ["'I am a daughter, a teacher, a member of my community'", "Defined by relationships and roles", "Goal: fit in, meet obligations, keep harmony", "Self-worth from fulfilling roles well"], "summary": "Common in India, East Asia and much of the world. Most people, and most Indian urban youth, combine both."}}
:::

India does not fit neatly into one side. The same young man in Pune may choose his job by himself and his marriage with his family. So do not assume. Ask: “Who else has a say in this?”

:::deeper Do all people think well of themselves?
Some researchers found little self-praise in Japan. They argued that thinking well of oneself is a Western habit. Others answered that people everywhere do it, but about what their culture values: being capable in one place, being a good family member in another. In India both patterns are seen, depending on the area of life.

The link between each gap in Higgins's theory and its own feeling is also weaker in later studies than in the first ones. Use it as a guide for listening, not as a test.
:::

:::recall
1. Distinguish James's I and Me. || I: the self as knower. Me: the self as known (material, social, spiritual).
2. Give James's formula for self-esteem. || Success divided by pretensions.
3. What feelings follow actual-ideal and actual-ought discrepancies? || Actual-ideal: dejection. Actual-ought: agitation.
4. What did Baumeister's 2003 review conclude? || High self-esteem relates to happiness and persistence but does not cause better performance or health.
5. What is sociometer theory? || Self-esteem is a gauge of social acceptance.
6. Contrast independent and interdependent selves. || Independent: separate and defined by personal traits. Interdependent: defined by relationships and roles.
:::

:::mcq
Q: A depressed man feels more comfortable with a friend who agrees he is "a failure" than with one who praises him. This is predicted by:
- Self-enhancement theory of motivation
- Sociometer theory
- Self-monitoring
- *Self-verification theory
> He prefers the friend who confirms his view of himself: self-verification theory. Self-enhancement theory of motivation would predict that he prefers praise. Sociometer theory is about feeling accepted or shut out. Self-monitoring is about adjusting behaviour to the situation.
:::

## 3.5 Explanatory style and learned helplessness [core][advanced]
Rotter asked whether people feel in control. This section follows one question from there: what happens to a living being when nothing it does makes any difference? It began with dogs, went on to people, and after fifty years its authors turned it upside down.

### The experiment that started it
Martin Seligman and Steven Maier wanted to separate two things: pain, and having no control over pain. Predict before you look.

:::widget decide
{
  "scene": "Seligman and Maier used three groups, a 'triadic' design. One group of dogs received shocks they could stop by pressing a panel. A second, 'yoked' group received exactly the same shocks but nothing they did could stop them. A third group got no shocks. Later, all dogs were placed in a shuttle box where they could escape shock simply by jumping over a low barrier.",
  "ask": "Predict what the yoked dogs did in the shuttle box.",
  "choices": [
    { "label": "They learnt to jump fastest, because they had the most experience of shock", "verdict": "ok", "outcome": "The opposite happened.", "why": "Exposure to shock alone did not explain the result: the escape group had the same shocks." },
    { "label": "Most of them lay down and whined, and failed to escape, while most dogs in the other two groups learnt quickly", "verdict": "best", "outcome": "Correct. Dogs that had experienced uncontrollable shock became passive.", "why": "The key variable was not shock but lack of control. Seligman called this learned helplessness and proposed it as a model of depression." },
    { "label": "All three groups behaved the same", "verdict": "ok", "outcome": "The yoked group was clearly different.", "why": "Controllability, not the shock itself, produced passivity." }
  ]
}
:::

Two groups had exactly the same shocks. Only one of them could stop the shocks. So **control** made the difference, not pain. The giving up was called [[learned helplessness = giving up trying after learning that nothing one does makes a difference]]. A researcher named Hiroto found something similar in people. After a loud noise that they could not stop, they were slower to find the switch that would have stopped the next one.

Such experiments with animals would hardly be allowed today. [[Research ethics -> research-methods/3.3]] explains the rules.

### Why do some people not give up?
After the same failure one student gives up and another opens the book. Lyn Abramson, Seligman and John Teasdale found the missing piece: it depends on how we **explain** the bad event. This habit is our [[explanatory style = the usual way a person explains to themselves why things happen]].

{rows}
| Question we answer | Pessimistic answer | Optimistic answer |
|---|---|---|
| Because of whom? | **Internal**: “It's me” | **External**: “It was the situation” |
| For how long? | **Stable**: “It will always be so” | **Unstable**: “It was this once” |
| How much of life? | **Global**: “It ruins everything” | **Specific**: “It is only this one thing” |

The **pessimistic style** explains bad events as internal, stable and global. Remember it as: me, always, everything. The words come from [[how we explain behaviour in others -> social/1.3]].

### From the event to helplessness
Follow the chain and look at the second box. That is where help can come in.

:::widget flow
{
 "title": "From a bad event to helplessness: the reformulated model",
 "layout": "chain",
 "nodes": [
  {
   "id": "a",
   "label": "Bad event",
   "detail": "Failing first-year anatomy."
  },
  {
   "id": "b",
   "label": "Explanation",
   "detail": "Internal (“I'm stupid”), stable (“always”), global (“at everything”)."
  },
  {
   "id": "c",
   "label": "Expectation",
   "detail": "“Nothing I do will make a difference”: hopelessness."
  },
  {
   "id": "d",
   "label": "Helplessness and depression",
   "detail": "Passivity, low mood, low self-esteem, giving up."
  }
 ],
 "caption": "CBT and attribution retraining work on the second box: realistic, specific, changeable explanations."
}
:::

A later version is the **hopelessness theory**. In it, one feeling opens the door to depression: the certainty that bad things will come, and that I can do nothing about it.

:::safety Hopelessness is a warning sign
Hopelessness is closely linked with suicide. If someone says “nothing will ever change”, ask plainly whether they have thought of ending their life. Exam results and rejections are times to be alert. If the answer is yes, do not leave them alone, and call your senior now.
:::

### How style is measured
- The **Attributional Style Questionnaire**, or ASQ, describes events (“you do badly in an interview”) and asks for the cause.
- **CAVE** stands for content analysis of verbatim explanations. Raters score letters, speeches or diaries. So you can study people who never filled in a form.

You can do a small CAVE by ear. Write down the patient's “because” sentences word for word.

### Scoring a sentence, then changing it
Work through Aman's sentence step by step.

:::widget worked
{
  "title": "Spotting and reframing explanatory style: Aman fails his first MBBS anatomy exam",
  "steps": [
    { "q": "Aman says: “I failed because I'm stupid; I'll never be a doctor; I'm useless at everything.” Score it on the three dimensions.", "a": "Internal (“I'm stupid”), stable (“never”), global (“everything”): the classic pessimistic style." },
    { "q": "What would a more realistic but still honest explanation sound like?", "a": "“I failed anatomy this time (unstable) because I left revision too late and anatomy needs a lot of memorising (partly internal, but about effort and strategy, not ability). I'm doing fine in physiology (specific).”" },
    { "q": "Why aim for 'realistic', not just 'optimistic'?", "a": "Making every failure external (“the examiner was unfair”) removes responsibility and the chance to change. Seligman's 'flexible optimism' keeps accountability for controllable causes." },
    { "q": "What practical step follows from the new explanation?", "a": "A revision plan with spaced practice and a study group, which tests and builds self-efficacy." }
  ],
  "yourTurn": [
    { "q": "Priya's marriage proposal is rejected. She says: “It's because I'm dark-skinned; nobody will ever want me.” Score it, and say what makes it particularly painful.", "a": "Internal, stable and global. It is also tied to a social prejudice (colourism), so a good response validates the real unfairness while challenging the 'nobody ever' generalisation; it is not only a thinking error." }
  ]
}
:::

:::trap Optimistic does not mean “blame others”
If every failure is the examiner's fault, there is nothing to learn. Aim for an explanation that is **true**, and that leaves something you can do.
:::

### Try it with a thought record
A [[thought record = a written exercise that catches a painful thought, tests it and finds a fairer one]] is a tool from cognitive therapy. Which thinking traps are “always” and “everything”?

:::widget thoughtrecord
{"situation": "I failed my driving test because I stalled on the hill start.", "thought": "I am useless. I fail at everything I try, and I will never be able to drive.", "emotion": "hopeless", "traps": [{"label": "Overgeneralisation", "right": true, "why": "One failed test has become 'I fail at everything'. That is a global explanation."}, {"label": "Fortune telling", "right": true, "why": "'I will never be able to drive' predicts a permanent future from one event: a stable explanation."}, {"label": "Mind reading", "why": "The thought is about yourself and the future, not about what others think."}, {"label": "Personalisation", "why": "Close, since it is internal, but the main errors are making it global and permanent."}], "forEvidence": ["I did stall on the hill start."], "againstEvidence": ["I passed the theory test first time.", "Most people stall on hills while learning.", "I can practise hill starts and retake the test."], "balanced": "I failed one part of one test. Hill starts are a skill I can practise, and many people pass on the second try."}
:::

[[Beck's work on depression -> therapies/2.2]] uses the same material. His negative view of self, world and future is close to internal, global and stable.

### What the style foretells
- **Depression** after bad events, in adults and in children.
- **Health**: researchers scored essays that men had written at 25. Those with a pessimistic style had poorer health between 45 and 60.
- **Work**: optimistic insurance sellers sold more and stayed longer in the job.

These links are real but modest. A pessimistic style is one risk among many. School programmes that teach a better style, such as the **Penn Resiliency Program**, lower low mood a little, and the gain tends to fade.

**Dispositional optimism** is a cousin, not the same. It is the general expectation that good things will come, whatever the reason. Its test is the **Life Orientation Test**, or LOT-R.

### The theory turned upside down
Fifty years later Maier and Seligman looked at the brain and corrected themselves. **Passivity is not learnt.** It is the default: the first, automatic answer to long lasting trouble, driven by serotonin cells in the brainstem. What is learnt is **control**. When an action helps, the [[medial prefrontal cortex = the inner front part of the brain, which among other things notices that one has control]] notices it and switches the passivity off.

So do not only talk with a passive patient about thoughts. Give them the **experience** of control. One small task today that succeeds: water the plant, walk to the gate, phone one friend. This is the heart of [[behavioural activation -> therapies/2.1]].

### Fate, karma and other explanations
“It was written.” Is that helplessness? It depends on what the sentence does. For one mother it ends all effort. For another it ends self-blame after a stillbirth and helps her to live on. Do not judge the belief. Ask: “When you think of it like this, what does it help you to do?”

And sometimes the bad explanation is partly true. A person who is refused because of skin colour, caste or disability has met real injustice. Say so. Then look together at “never” and “nobody”.

:::recall
1. What was the key variable in Seligman and Maier's triadic study? || Controllability of the shock, not the shock itself.
2. Name the three dimensions of explanatory style. || Internal-external, stable-unstable, global-specific.
3. Describe the pessimistic explanatory style. || Bad events explained as internal, stable and global.
4. What is CAVE? || Content analysis of verbatim explanations: scoring explanatory style from written or spoken material.
5. What did Peterson, Seligman and Vaillant find? || Pessimistic style at 25 predicted poorer health from 45 to 60.
6. What did Maier and Seligman's 2016 revision say? || Passivity is the default; what is learnt is control, detected by the medial prefrontal cortex.
:::

:::mcq
Q: After losing his job, Ravi says, "It was the company's restructuring; it's a bad year for the industry, but my skills are still good for other work." His explanation is:
- *External, unstable, specific
- Internal, stable, global
- Internal, unstable, specific
- External, stable, global
> The company is the cause (external), it is a bad year (unstable), and his other skills are fine (specific). Internal, stable, global would be “I am useless and always will be”. Internal, unstable, specific would be “I did not try this time”. External, stable, global would be “no company will ever hire anyone”.
:::

## 3.6 Moral character: Kohlberg, Gilligan and moral intuitions [core][advanced]
We often mean goodness when we speak of character: “She has character.” How do people decide what is right? One answer says: by thinking. Another says: by caring. A third says: by a feeling that comes before any thought. How this grows in children is told in [[morality, temperament and the early self -> defences/3.1]].

### Kohlberg: not what, but why
Lawrence Kohlberg told people a story. Heinz's wife is dying. One chemist has the medicine and asks far too much for it. Should Heinz steal it?

He did not care whether they said yes or no. He listened to the **reason**. From the reasons he built three levels with two stages each.

:::widget flow
{
 "title": "Kohlberg's six stages",
 "layout": "chain",
 "nodes": [
  {
   "id": "s1",
   "label": "1. Punishment and obedience",
   "detail": "Avoid punishment."
  },
  {
   "id": "s2",
   "label": "2. Instrumental exchange",
   "detail": "Serve your own interests; fair deals."
  },
  {
   "id": "s3",
   "label": "3. Good interpersonal relationships",
   "detail": "Be seen as a good person."
  },
  {
   "id": "s4",
   "label": "4. Law and order",
   "detail": "Keep the social system going."
  },
  {
   "id": "s5",
   "label": "5. Social contract",
   "detail": "Laws serve welfare and rights and can be changed."
  },
  {
   "id": "s6",
   "label": "6. Universal principles",
   "detail": "Self-chosen principles of justice and dignity. Later dropped from scoring as too rare."
  }
 ],
 "caption": "Preconventional (1, 2), conventional (3, 4), postconventional (5, 6). The order is invariant; few adults reach 5."
}
:::

The three levels show where the rule comes from:
- [[Preconventional = judging right and wrong by what happens to me]]: from what happens to **me**. Stages 1 and 2.
- [[Conventional = judging right and wrong by what my group and the law expect]]: from what **others** expect. Stages 3 and 4.
- [[Postconventional = judging right and wrong by principles that stand above any one law]]: from **principles** that stand above the law. Stages 5 and 6.

### The same dilemma in six voices
Each stage can say yes or no. Hear the reason.

**Preconventional and conventional**

| Stage | A voice |
|---|---|
| **1. Punishment and obedience** | “Don't steal, you will go to jail.” |
| **2. Instrumental exchange** | “Steal. He needs her, and she would do it for him.” |
| **3. Good relationships** | “A good husband would do it.” |
| **4. Law and order** | “If everyone stole, society would fall apart.” |

**Postconventional**

| Stage | A voice |
|---|---|
| **5. Social contract** | “Laws should serve people. Life comes before property.” |
| **6. Universal principles** | “Every life has the same worth, whatever the law says.” |

### Which stage is speaking?
Ask: is he afraid of something, does he want to please, or does he follow a principle?

:::widget sort
{
  "prompt": "Which Kohlberg stage best fits each answer to the Heinz dilemma?",
  "buckets": ["Stage 1", "Stage 2", "Stage 3", "Stage 4", "Stage 5"],
  "items": [
    { "text": "“He shouldn't steal because the police will beat him.”", "bucket": 0 },
    { "text": "“He should steal; one day his wife can do the same for him.”", "bucket": 1 },
    { "text": "“His family and friends would think he was heartless if he let her die.”", "bucket": 2 },
    { "text": "“Duty to the law matters, or there would be chaos; he must find a legal way.”", "bucket": 3 },
    { "text": "“A law that lets a person die for profit fails its purpose; the right to life is more basic.”", "bucket": 4 },
    { "text": "“The chemist will be angry and might hurt him.”", "bucket": 0 }
  ]
}
:::

### What Kohlberg claimed
He said that the stages come in a fixed order (**invariant**), are the same in all cultures (**universal**), and that each is better than the last (**hierarchical**). He used the **Moral Judgment Interview**. James Rest later made a written test, the **Defining Issues Test**, whose P score shows how much a person uses principles.

:::trap High reasoning is not good behaviour
A man may argue at stage 5 and still cheat. The link between reasoning and action is only modest. How much being a good person **matters** to someone foretells more. So does feeling for others. When a young person harms others without guilt or pity, that tells you more than any dilemma.
:::

### Gilligan: the voice of care
Kohlberg's first group were all boys. Carol Gilligan noticed that many women in her studies spoke in another way. They did not ask “Who is right?” They asked “Who will be hurt, and who looks after them?” She called this the **ethic of care**, next to Kohlberg's **ethic of justice**. It has three levels:
1. **Survival**: I look after myself.
2. **Goodness as self-sacrifice**: I look after others and forget myself.
3. **Morality of non-violence**: I hurt nobody, and that includes me.

Many women in OPD live at the second level and are worn out by it. The step to the third is often the work of therapy.

Was she right about men and women? Sara Jaffee and Janet Hyde's review of many studies found only **small** differences. Both use both voices, and the problem at hand decides which one.

### Is the ladder the same everywhere?
A review covered studies from 27 countries. Stages 1 to 4 turned up nearly everywhere. Stage 5 was rare, and was found mostly among educated city people. So the top of the ladder may be less “the highest” than “the Western, educated”.

### Bhubaneswar and Chicago
Richard Shweder, with Manamohan Mahapatra and Joan Miller, asked people in Bhubaneswar, Odisha, and in Chicago about daily customs. Is it wrong if a widow eats fish? Or if the eldest son eats chicken the day after his father's death? In Chicago most called that a private matter. Many Hindus in Odisha called it a serious **moral** wrong.

Shweder concluded that there are three languages of morality:
- **Autonomy**: harm, rights, justice.
- **Community**: duty, loyalty, respect for elders.
- **Divinity**: purity, the sacred order.

In a similar way, Joan Miller and David Bersoff found that Indians saw helping a friend in need as a **duty**. Americans saw it more as a personal choice.

### Autonomy, community or divinity?
Most real quarrels in families are between two of these languages. Listen for which one each side speaks.

:::widget sort
{"prompt": "Which of Shweder's three ethics is each moral judgement mainly using?", "buckets": ["Autonomy", "Community", "Divinity"], "items": [{"text": "'He must not cheat his customers. They have a right to fair treatment.'", "bucket": 0, "why": "Harm, rights and justice."}, {"text": "'A son should look after his parents in their old age. It is his duty.'", "bucket": 1, "why": "Duty and loyalty to the family."}, {"text": "'You must not enter the temple kitchen without bathing first.'", "bucket": 2, "why": "Purity and the sacred."}, {"text": "'Everyone should be free to choose whom they marry.'", "bucket": 0, "why": "Individual choice and rights."}, {"text": "'A student should not argue with the guru in front of others.'", "bucket": 1, "why": "Respect for hierarchy and roles."}, {"text": "'Treat the body as a temple; do not pollute it.'", "bucket": 2, "why": "Sanctity and degradation."}]}
:::

:::note Understanding is not approving
You can understand a custom and still see that it harms someone. A widow who goes hungry because of a rule needs help. Your task is her health and her rights, with respect for what she believes.
:::

### Haidt: the feeling comes first
Jonathan Haidt told people a story about something strange that harmed nobody. “That's wrong!” they said at once. Why? Every reason they gave was shown not to fit. “I can't explain it. It is just wrong.” He called this [[moral dumbfounding = being sure that something is wrong without being able to say why]].

:::widget flow
{"title": "Haidt's social intuitionist model", "layout": "chain", "nodes": [{"id": "e", "label": "An event", "detail": "You hear that a brother and sister had a secret, consensual relationship with no harm done."}, {"id": "i", "label": "Fast intuition", "detail": "An instant gut feeling: 'That is wrong.'"}, {"id": "j", "label": "Judgement", "detail": "The verdict is reached before any reasoning starts."}, {"id": "r", "label": "Reasoning afterwards", "detail": "Reasons are searched for to justify the verdict, like a lawyer, not a judge. If they are knocked down, the verdict often stays: moral dumbfounding."}, {"id": "s", "label": "Others' intuitions", "detail": "Your reasons may in turn change other people's intuitions. Reasoning mostly works socially."}], "caption": "Kohlberg put reasoning first; Haidt puts intuition first. Most researchers now think both play a part."}
:::

This is the **social intuitionist model**: a fast [[intuition = a judgement that is simply there, without thinking]] judges, and thinking mostly defends it afterwards. We think like a lawyer, not like a judge.

With Jesse Graham he then listed the roots of such feelings, the **moral foundations**: care, fairness, loyalty, authority, sanctity and liberty. They fit well with Shweder's three. How many there really are is open. The questionnaire does not work equally well in all countries, India included.

### Is Kohlberg's theory culturally biased?
Now weigh it all, as in an oral exam.

:::widget decide
{
  "scene": "In an MA viva, the examiner asks: “Is Kohlberg's theory culturally biased? Use Indian evidence.”",
  "ask": "Which answer would score best?",
  "choices": [
    { "label": "“Yes; Kohlberg is irrelevant to India.”", "verdict": "ok", "outcome": "The examiner asks you to justify such a sweeping claim.", "why": "Stages 1 to 4 appear widely across cultures, so the theory is not irrelevant." },
    { "label": "“Partly. Lower stages appear across cultures, but stage 5 is rare outside educated Western samples. Shweder's Bhubaneswar studies and Miller and Bersoff show Indians moralise duty, community and purity, which Kohlberg's justice focus misses. Haidt's foundations and Gilligan's care ethic widen the picture.”", "verdict": "best", "outcome": "The examiner nods and moves on to Gilligan's levels.", "why": "Balanced, evidence-based and Indian-specific." },
    { "label": "“No; justice is the same everywhere.”", "verdict": "ok", "outcome": "You have ignored the main cross-cultural evidence.", "why": "Universality of justice concerns doesn't mean universality of Kohlberg's scoring." }
  ]
}
:::

:::recall
1. Name Kohlberg's three levels and six stages. || Preconventional (punishment-obedience, instrumental exchange); conventional (interpersonal, law and order); postconventional (social contract, universal principles).
2. What did Gilligan argue? || Kohlberg undervalued an ethic of care, with three levels: survival, goodness as self-sacrifice, non-violence.
3. What did Jaffee and Hyde's meta-analysis find? || Only small gender differences in care and justice reasoning.
4. Name Shweder's three ethics. || Autonomy, community, divinity.
5. What does the social intuitionist model say? || Moral judgments come mostly from fast intuitions; reasoning usually follows to justify them.
:::

:::mcq
Q: An elder in Bhubaneswar says it is a serious wrong for a widow to eat fish, because it violates sacred order and purity. In Shweder's scheme, this is the ethic of:
- Autonomy
- *Divinity
- Community
- Care
> Purity and the sacred order belong to the ethic of divinity. Autonomy would speak of harm and rights. Community would speak of duty and one's place in the family. Care is Gilligan's word and not one of Shweder's three.
:::
`;

export const exam = String.raw`
## 4.4 Long answers, short notes and viva [core]
Write each answer first, then compare it with the outline. A good answer explains, gives evidence and then judges. For the shape of an answer, see [[writing frameworks -> exam-prep/3.3]].

### Comparing the trait theories
**Q1. Compare the trait theories of Allport, Cattell and Eysenck. How does the five-factor model integrate them? (15 marks)**
1. Define a trait, and say how it differs from a type.
2. **Allport**: the dictionary work; cardinal, central and secondary dispositions; common and personal; proprium; functional autonomy; interest in the single person.
3. **Cattell**: L, Q and T data; surface and source traits; 16PF; ability, temperament and dynamic traits; the specification equation.
4. **Eysenck**: P, E and N; the hierarchy; arousal and the limbic system; EPQ; the four temperaments; the weak P scale and the unsafe disease papers.
5. **The Big Five**: two roads, five factors with facets, five-factor theory, how far it is universal, HEXACO.
6. **Judge**: the person and situation debate, averaging over occasions, stability, heritability, what traits foretell. Then conclude.

### Judging the humanistic approach
**Q2. Critically evaluate the humanistic approach to personality with reference to Rogers and Maslow. (15 marks)**
1. **Rogers**: actualising tendency, self-concept, conditions of worth, incongruence, distortion and denial, the fully functioning person, the six conditions, Q-sort findings.
2. **Maslow**: the needs, D-needs and B-needs, self-actualising people, the Jonah complex, who really drew the pyramid, the study in 123 countries.
3. **For**: a hopeful view, the base of counselling, good evidence for empathy and warmth.
4. **Against**: hard to test, a hand-picked sample, the single person at the centre, the core conditions are not enough for every disorder.
5. An Indian view: shared decisions in the family, self-transcendence, moksha.

### Explaining the social-cognitive theories
**Q3. Explain social-cognitive theories of personality. (15 marks)**
1. **Bandura**: reciprocal determinism, four steps of modelling, self-efficacy with its four sources, moral disengagement.
2. **Rotter**: the formula, locus of control, the I-E and IPC scales.
3. **Mischel**: the personality coefficient, delay of gratification with the later, weaker findings, the five units, if-then signatures.
4. **Kelly**: constructive alternativism, the postulate and corollaries, the Rep test, fixed-role therapy.
5. **Judge**: easy to test and close to therapy. It says less about biology and strong feelings.

### Two shorter answers
**Q4. Discuss Indian perspectives on personality. (10 marks)**
1. The three gunas: Samkhya, the Gita's chapters 14, 17 and 18, the moving balance, how they are measured.
2. Doshas and early gene studies; the five koshas and the antahkarana; anatta in Buddhism.
3. Modern work: anasakti, individual and family values side by side.
4. Compare with trait models, and say what is not yet proven.

**Q5. Explain learned helplessness and explanatory style. (10 marks)**
1. The three groups of dogs, and the noise study with people.
2. The three dimensions; hopelessness theory; ASQ and CAVE.
3. Findings on depression, health and work, with their modest size.
4. The later correction: control is what is learnt. What this means for treatment.

### Short notes to practise
Take one, set a clock to seven minutes, and write: what it is, who it is from, an example, one criticism.
- **Traits**: functional autonomy, Cattell's 16PF, Eysenck's biological theory, HEXACO, the person-situation debate
- **Growth and meaning**: conditions of worth, Q-sort, B-needs, paradoxical intention
- **Social-cognitive**: self-efficacy, locus of control, CAPS, repertory grid
- **Biology and India**: Gray's RST, Cloninger's TCI, the triguna, pancha kosha
- **Self and character**: self-discrepancy theory, explanatory style, Gilligan's ethic of care, Shweder's three ethics

:::viva
What is the lexical hypothesis? :: Important individual differences become encoded as words in language.
What is the specification equation? :: Cattell's formula: behaviour equals the sum of traits weighted by their relevance to the situation.
Why did Eysenck say introverts avoid stimulation? :: Their cortical arousal is already high.
What is the personality coefficient? :: Mischel's ceiling of about 0.30 for trait-behaviour correlations in one situation.
What resolved the person-situation debate? :: Aggregation, interactionism, strong versus weak situations, density distributions and if-then signatures.
What is unconditional positive regard? :: Acceptance of the person without conditions of worth.
Who drew Maslow's pyramid? :: Charles McDermid, a consultant, in 1960.
Name Frankl's three sources of meaning. :: Creative, experiential, attitudinal.
What is dereflection? :: Turning attention away from oneself towards something meaningful outside.
Self-efficacy versus outcome expectancy? :: Belief I can do it versus belief that doing it brings the result.
What does a higher Rotter I-E score mean? :: A more external locus of control.
What is constructive alternativism? :: There are always alternative ways to construe events.
Which gene finding for novelty seeking failed to replicate? :: DRD4.
What is the gunatita ideal? :: Going beyond all three gunas.
What feelings follow an actual-ought discrepancy? :: Agitation: anxiety, guilt, fear.
What does the 2016 revision of learned helplessness say? :: Passivity is the default; control is what is learnt.
:::

## 4.5 Module test [core]
:::mcq
Q: "Dynamic organisation within the individual of those psychophysical systems that determine his characteristic behaviour and thought" is the definition of personality by:
- Raymond Cattell
- Hans Eysenck
- *Gordon Allport
- Walter Mischel
> This is Gordon Allport's definition. Raymond Cattell defined personality as what lets us predict behaviour. Hans Eysenck is known for three superfactors. Walter Mischel questioned traits.

Q: Match the theorist with the concept: (a) Allport (b) Cattell (c) Eysenck (d) Kelly. (1) ergs and sentiments (2) repertory grid (3) functional autonomy (4) ascending reticular activating system.
- a-1, b-3, c-4, d-2
- *a-3, b-1, c-4, d-2
- a-3, b-4, c-1, d-2
- a-2, b-1, c-4, d-3
> Allport goes with functional autonomy (a-3), Cattell with ergs and sentiments (b-1), Eysenck with the arousal system (c-4) and Kelly with the repertory grid (d-2). Only a-3, b-1, c-4, d-2 has all four right.

Q: Q-data in Cattell's system refers to:
- Ratings by others
- Behaviour in objective tests
- Life records such as school reports
- *Self-report questionnaires
> Q stands for questionnaire: self-report questionnaires. Ratings by others and life records such as school reports are L-data. Behaviour in objective tests is T-data.

Q: Statement I: Eysenck's P scale is the most reliable of his three scales. Statement II: The Big Five splits Eysenck's psychoticism into low agreeableness and low conscientiousness.
- Both are true
- Both are false
- Statement I is true, II is false
- *Statement I is false, II is true
> P is his weakest scale, so statement I is false. The Big Five does split it into low agreeableness and low conscientiousness, so II is true. That is why neither “both are true” nor “both are false” can be right.

Q: In the NEO-PI-R, "angry hostility" is a facet of:
- *Neuroticism
- Agreeableness
- Extraversion
- Conscientiousness
> Angry hostility is about being easily upset, so it is a facet of neuroticism. Agreeableness sounds likely, but in the NEO it holds trust and altruism. Extraversion holds warmth and activity. Conscientiousness holds order and dutifulness.

Q: The sixth factor added by the HEXACO model is:
- Religiosity
- *Honesty-Humility
- Intellect
- Emotional intelligence
> The H stands for Honesty-Humility. Religiosity, intellect and emotional intelligence have been suggested by others, but they are not in HEXACO.

Q: Funder and Ozer's reply to Mischel showed that classic situational effects:
- Were far larger than trait effects
- Could not be converted to correlations at all
- *Were about the same size as trait effects
- Disappeared on replication
> Turned into correlations, both were about the same size as trait effects. They were not far larger than trait effects. They could be converted, since that was the whole study. It was not about whether they disappeared on replication.

Q: Rank-order stability of personality peaks at about which age range?
- Early childhood
- The college years
- Around age 30
- *Between 50 and 70
> People keep their place most firmly between 50 and 70. In early childhood it is about 0.3, in the college years about 0.5, and around age 30 about 0.6.

Q: A child learns to hide her anger because her parents show love only when she is "sweet". Rogers would call this:
- An organismic valuing process
- *A condition of worth
- A peak experience
- Self-actualisation
> Love with a price is a condition of worth. An organismic valuing process is her own inner compass, which she is losing. A peak experience is a moment of joy. Self-actualisation is growth, the opposite of hiding.

Q: Which statement about Maslow's hierarchy is best supported by Tay and Diener's 123-country study?
- *Needs are universal but not met in strict order
- Needs must be met in strict order
- Only physiological needs relate to any form of well-being
- The needs do not exist outside the West
> The needs were found nearly everywhere, but not in strict order. People felt good from friendship even when needs lower down were not met, so needs need not be met in strict order. Not only physiological needs relate to well-being. The needs do exist outside the West.

Q: Assertion (A): May distinguished normal from neurotic anxiety. Reason (R): Normal anxiety is proportionate to a real threat and can be used constructively.
- *Both A and R are true, and R explains A
- Both are true, but R does not explain A
- A is true, R is false
- A is false, R is true
> Both are true, and R explains A, because proportion and use are exactly what separates the two kinds. So neither “A is true, R is false” nor “A is false, R is true” fits, and R is more than a separate fact.

Q: Frankl's "tragic triad" consists of:
- Death, freedom and isolation
- Anxiety, guilt and shame
- Love, will and destiny
- *Pain, guilt and death
> Pain, guilt and death. Death, freedom and isolation are three of Yalom's givens. Anxiety, guilt and shame are feelings, not his triad. Love, will and destiny are May's themes.

Q: A student gains confidence in giving injections after watching a classmate of similar skill succeed. Bandura calls this source:
- Mastery experience of her own
- Verbal persuasion
- *Vicarious experience
- Physiological state
> She watched someone like herself: vicarious experience. A mastery experience of her own would be giving the injection. Verbal persuasion would be a teacher saying that she can. A physiological state would be how she reads her pounding heart.

Q: Rotter's formula predicts behaviour from:
- *Expectancy and reward value
- Traits and situations
- Drives and habits
- Self-efficacy and outcome expectancy
> His formula has expectancy and reward value. Traits and situations is closer to interactionism. Drives and habits belong to older learning theory. Self-efficacy and outcome expectancy are Bandura's two beliefs.

Q: Levenson's IPC scale divides the external locus into:
- Fate and karma
- *Powerful others, chance
- Luck and effort
- Family and wider society
> P stands for powerful others and C for chance. Fate and karma are not separate scales. Luck and effort mixes external with internal. Family and wider society are not in the scale.

Q: Arrange Mischel's work in time order: (1) CAPS (2) the 1968 critique of traits (3) the large marshmallow replication (4) Bing Nursery delay studies.
- 4, 2, 1, 3
- 2, 1, 4, 3
- *2, 4, 1, 3
- 1, 2, 4, 3
> First the critique of traits, then the delay studies, then CAPS, and last the large replication: 2, 4, 1, 3. The other orders put CAPS or the delay studies before the critique, or CAPS before the delay studies.

Q: Kelly defined threat as:
- Events outside the range of convenience of one's constructs
- Being dislodged from one's core role
- *An imminent comprehensive change in core constructs
- Forcing evidence for a failed prediction
> Threat is an imminent, broad change in core constructs. Events outside the range of convenience cause anxiety. Being dislodged from one's core role is guilt. Forcing evidence for a failed prediction is hostility.

Q: In Gray's revised RST, the system that handles approach-avoidance conflict is:
- BAS
- FFFS
- ARAS
- *BIS
> The BIS deals with wanting and fearing at once. BAS only approaches. FFFS runs, fights or freezes at a clear threat. ARAS belongs to Eysenck's arousal idea.

Q: Cloninger linked harm avoidance mainly with:
- *Serotonin
- Dopamine
- Noradrenaline
- Acetylcholine
> He tied harm avoidance to serotonin. Dopamine went with novelty seeking and noradrenaline with reward dependence. Acetylcholine was not in his model. The simple match has not held up.

Q: Which statement about personality genetics is most accurate today?
- A single gene controls each of the Big Five traits fully
- Shared family environment explains most variation
- *Traits are polygenic: many tiny genetic effects
- DRD4 reliably predicts novelty seeking
> Many tiny genetic effects: traits are polygenic. No single gene controls any of them. The shared family environment explains little. The DRD4 finding could not be repeated.

Q: Nettle's trade-off account says high neuroticism persists partly because it brings:
- Better mating success
- Longer life
- Greater creativity
- *Vigilance to danger
> The gain is vigilance to danger, and the price is stress. Better mating success goes with extraversion, longer life with conscientiousness, and greater creativity with openness.

Q: In Samkhya and the Gita, the guna of activity, passion and restlessness is:
- Sattva
- *Rajas
- Tamas
- Prakriti
> Activity, passion and restlessness are rajas. Sattva is clear and calm. Tamas is heavy and dull. Prakriti is nature as a whole, which holds all three.

Q: The sheath of the intellect and discrimination in the pancha kosha model is:
- *Vijnanamaya kosha
- Manomaya kosha (the mind)
- Pranamaya kosha
- Anandamaya kosha
> Vijnana means knowing: vijnanamaya kosha is intellect and judgement. Manomaya kosha (the mind) holds perception and feeling. Pranamaya kosha is breath and energy. Anandamaya kosha is bliss.

Q: According to Higgins, a gap between the actual self and the ought self mainly produces:
- Dejection, such as sadness and disappointment
- *Agitation (anxiety, guilt)
- Pride
- Boredom
> “I should” brings agitation: anxiety and guilt. Dejection, such as sadness and disappointment, comes from the gap to the ideal self. Pride and boredom are not part of his theory.

Q: Baumeister's 2003 review concluded that high self-esteem:
- Causes better school grades and exam results
- Prevents adolescent smoking and drinking
- Is the same thing as narcissism, only milder
- *Goes with happiness but doesn't cause success
> It goes with happiness but does not cause success. It does not cause better school grades and exam results, and does not prevent adolescent smoking and drinking. It is not the same thing as narcissism, which is blown up and easily hurt.

Q: A pessimistic explanatory style explains bad events as:
- External, unstable and specific
- Internal, unstable and specific
- *Internal, stable and global
- External, stable and global
> Me, always, everything: internal, stable and global. External, unstable and specific is the optimistic style. Internal, unstable and specific is a hopeful way of taking responsibility. External, stable and global sees the whole world as bad.

Q: In Kohlberg's theory, "I must obey the law, otherwise society will fall apart" reflects stage:
- 2
- 3
- *4
- 5
> Keeping society in order is stage 4. Stage 2 is about fair exchange, stage 3 about being a good person in others' eyes, and stage 5 about laws that serve people and can be changed.

Q: Gilligan's highest level of the ethic of care is:
- *The morality of non-violence
- Orientation to individual survival
- Goodness as self-sacrifice
- Universal ethical principles
> Hurting nobody, including oneself, is the morality of non-violence. Orientation to individual survival is her first level and goodness as self-sacrifice her second. Universal ethical principles are Kohlberg's stage 6.
:::
`;
