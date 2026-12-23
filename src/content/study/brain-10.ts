/* Module · Brain and behaviour, Advanced Part VII: biological theories of the major disorders. Original text written for VIBHA School of Psychology. */

export const advTheories = String.raw`
## 7.1 Biological theories of schizophrenia [core][advanced]
Six blind people touch an elephant. One finds a rope, one a wall, one a tree. The theories of schizophrenia are like that: dopamine, glutamate, genes, early development, immunity. Each touched something real. In this section you hold the parts one by one, ask what each explains and what it cannot, and then put the animal together.

### What a theory is for
A family asks "Why him?" A good theory helps you in three ways. It tells you what to say, it suggests a treatment, and it admits what it does not know.

For schizophrenia, this much can be said to any family: "It is an illness of the brain with many causes together. Some were there early, some came later. Nobody in this room caused it. And it can be treated."

:::trap One cause, one cure
Be careful with any sentence that begins "Schizophrenia is caused by". No single gene, chemical, parent or drug causes it. When someone sells a cure for "the cause", protect the family's money and the person's medicine.
:::

### First idea: too much dopamine
In the 1960s **Arvid Carlsson** noticed that antipsychotics act on dopamine. Then **Philip Seeman**, and separately **Ian Creese, David Burt and Solomon Snyder**, made the finding everyone quotes. The more tightly a medicine holds the **D2 receptor**, the smaller the dose that works. Also, amphetamine and levodopa, which raise dopamine, can bring on psychosis.

So the first version was simple: **too much dopamine makes psychosis**. Name the roads before you go on.

:::widget link
{"figure": "dopamine-pathways", "title": "The dopamine roads", "note": "The labels are hidden. Two of the four roads matter for the next idea: which ones?", "with": {"quiz": true}}
:::

### Second idea: too much here, too little there
If dopamine is simply too high, why are many people with schizophrenia flat, slow and without drive? **Kenneth Davis** and his colleagues answered in 1991: it depends on the road.

- **Too much** in the deep, [[mesolimbic pathway = the dopamine road from the midbrain to the reward areas]]: voices and delusions
- **Too little** in the [[mesocortical pathway = the dopamine road from the midbrain to the prefrontal cortex]]: little drive, poor planning

Block D2 in the model and watch both roads.

:::widget pathways
{
 "system": "dopamine",
 "caption": "Use the toggles to illustrate Version II: block D2 and watch positive symptoms ease in the mesolimbic road while the already low mesocortical road falls further. Add 5-HT2A block and see why second-generation drugs were hoped to spare negative symptoms and movement."
}
:::

The problem of medicine is now plain: what quietens the first road can starve the second. The roads themselves are explained in [[dopamine pathways and what blocking them does -> brain/2.6]].

### Third idea: when everything seems to matter
**Oliver Howes and Shitij Kapur** joined the pieces in 2009. Many different hits, such as genes, birth, stress and cannabis, meet at one point: cells in the striatum **make and release too much dopamine**. They called it the **final common pathway**.

What does that feel like? Dopamine marks what is important. When it fires without reason, ordinary things glow with meaning. This is [[aberrant salience = neutral things feel charged with personal meaning]]. The number plate, the neighbour's cough, the colour of a sari: it must be about *me*. A **delusion** is then an attempt to explain it.

Use this in OPD. The person is not foolish. He is making sense of a strange experience. That is why arguing fails, and why [[talking therapy for voices and beliefs -> psychosis/2.5]] starts from the experience.

### What dopamine cannot explain
- Medicines block D2 within hours, but the voices fade over days to weeks.
- **Negative and thinking symptoms** hardly change with D2 blockers.
- About **a third** of people do not respond well enough. Many of them make a **normal** amount of dopamine. This is where [[clozapine -> psychosis/2.6]] comes in.

So dopamine explains the storm, but not the whole climate.

### Glutamate: the drug that copies the whole picture
Amphetamine copies the voices and suspicions. **Phencyclidine** and **ketamine** copy more: suspicions, *and* flatness, *and* muddled thinking. Both block the **NMDA receptor** for glutamate.

A second clue is the illness [[anti-NMDA receptor encephalitis = antibodies remove NMDA receptors, causing psychosis, seizures and strange movements]]. Take these receptors away, and psychosis and catatonia follow.

How could *less* glutamate signal end in *more* dopamine? Follow the chain.

:::widget flow
{
 "title": "How NMDA hypofunction leads to dopamine excess",
 "layout": "chain",
 "nodes": [
  { "id": "n", "label": "NMDA receptors weakened", "detail": "Genes (GRIN2A, others), antibodies, ketamine or PCP, kynurenic acid." },
  { "id": "p", "label": "Parvalbumin interneurons fire less", "detail": "Less GABA brake on cortical pyramidal cells; reduced GAD67 and parvalbumin post-mortem." },
  { "id": "d", "label": "Cortex disinhibited", "detail": "Disorganised firing, poor gamma rhythms: cognitive symptoms and disorganisation." },
  { "id": "h", "label": "Hippocampus overactive", "detail": "Drives the ventral striatum and midbrain." },
  { "id": "s", "label": "Striatal dopamine release rises", "detail": "Aberrant salience, then positive symptoms." }
 ],
 "caption": "This sequence (developed by Anthony Grace and others) links the glutamate, GABA and dopamine hypotheses into one circuit."
}
:::

The weak link is a set of GABA cells that keep time for the cortex, the **parvalbumin interneurons**. When they slacken, the cortex and hippocampus fire without order, and the hippocampus drives the dopamine cells. So the two theories are **one story told from two ends**.

:::widget link
{"figure":"nmda-receptor","title":"The NMDA receptor","note":"Find the place where ketamine and phencyclidine sit: inside the channel, like a cork."}
:::

A fair warning: several medicines designed on this theory have failed in large trials.

### Three more messengers
- **GABA**: after death, the timekeeper cells show less of the enzyme that makes GABA.
- **Serotonin**: LSD and psilocybin act on the **5-HT2A** receptor and bring visions. Many newer antipsychotics block it.
- **Acetylcholine**: **xanomeline** stimulates muscarinic receptors and treats psychosis **without blocking D2**. It is the first of its kind, as you read in [[the first non-dopamine drug -> psychosis/4.2]].

Most people with schizophrenia smoke. How many, would you say?

:::widget guess
{
 "prompt": "In many countries, what share of people with schizophrenia smoke tobacco?",
 "min": 0,
 "max": 100,
 "unit": "per cent",
 "answer": [55, 75],
 "reveal": "Roughly 60 to 70 per cent in Western samples, two to three times the general population; rates in India are also high, especially among men, including smokeless tobacco and bidis. Nicotine briefly improves sensory gating and attention, which may be one reason. Smoking also lowers clozapine and olanzapine levels by inducing CYP1A2.",
 "clinician": "Heavy smoking contributes to the 15 to 20 year mortality gap in schizophrenia. Varenicline and bupropion are effective and safe for cessation in stable patients; adjust clozapine dose when smoking stops."
}
:::

:::safety When a person on clozapine stops smoking
Tobacco smoke makes the liver clear **clozapine** and **olanzapine** faster. If the person stops smoking, for example on admission, the clozapine level can climb to a dangerous height within days. Tell the prescriber **before** the last cigarette. Nicotine gum does not prevent this, because the smoke does it and not the nicotine.
:::

### Life around the brain
These are not "soft" factors. They act on the same dopamine system.

| Factor | What was found |
|---|---|
| **Cannabis** | Heavy early use in Swedish conscripts: about six times the later risk. Strong cannabis every day: about five times the odds |
| **City childhood** | About double the risk |
| **Migration, discrimination** | About two to three times the risk in many groups |
| **Before and at birth** | Famine, infection, lack of oxygen |
| **Infection and immunity** | Traces of *Toxoplasma*; the C4 gene |

Do people who are becoming ill simply drift into cities? Some do. But the risk goes with where a person **grew up**, long before the illness, so drift alone cannot explain it.

### A threshold for everyone
**Joseph Zubin and Bonnie Spring** gave the most useful model for the clinic. Everyone has a threshold. The higher the inherited vulnerability, the less stress it takes to cross it. This is the [[stress-vulnerability model = an episode comes when stress rises above a person's own limit]].

Think of a vessel that already holds some water. For one person an exam fills it, for another a bereavement, for a third nothing ever does.

You can work on both sides: lower the stress (sleep, no cannabis, a calm home) and strengthen the vessel (medicine, skills, company). A home with much criticism raises the risk of relapse. Families need help with this, not blame.

### Which finding supports which idea?

:::widget sort
{
 "prompt": "Which hypothesis does each finding mainly support?",
 "buckets": ["Dopamine", "Glutamate", "Neurodevelopmental", "Immune"],
 "items": [
  { "text": "Antipsychotic potency correlates with D2 affinity", "bucket": 0 },
  { "text": "Ketamine causes negative symptoms and cognitive deficits in healthy volunteers", "bucket": 1 },
  { "text": "Minor physical anomalies and childhood motor delay in people who later develop the illness", "bucket": 2 },
  { "text": "Raised F-DOPA uptake in people at clinical high risk who later convert", "bucket": 0 },
  { "text": "The strongest common genetic signal lies in the MHC region, partly through complement C4", "bucket": 3 },
  { "text": "Reduced mismatch negativity", "bucket": 1 },
  { "text": "Enlarged ventricles at the first episode without gliosis", "bucket": 2 }
 ]
}
:::

### Aman asks: was it the cannabis?

:::widget decide
{
 "scene": "Aman, 23, from Ludhiana, has recovered from a first psychotic episode. He used high-potency cannabis daily for three years before it began. He asks: 'Did the cannabis cause it? My friends smoke more and they are fine.'",
 "ask": "What is the most accurate and helpful answer?",
 "choices": [
  { "label": "Explain that cannabis, especially strong daily use in the teens, raises the risk several times but does not act alone; genes and other factors make some people more vulnerable, and continuing use roughly doubles the chance of relapse", "verdict": "best", "outcome": "Aman understands his personal risk and engages with a cannabis-reduction plan.", "why": "Honest about causation (a contributory cause in a vulnerable person), and focused on what he can change." },
  { "label": "Say cannabis is the only cause, so stopping guarantees he will never be ill again", "verdict": "harm", "outcome": "He stops cannabis but feels betrayed when he later has a stress-related relapse.", "why": "Overstates a single cause and makes a promise no one can keep." },
  { "label": "Say cannabis is harmless and unrelated", "verdict": "harm", "outcome": "He resumes daily use and relapses within months.", "why": "Contrary to strong epidemiological evidence." }
 ]
}
:::

### The elephant, whole
Here is the story in one breath, as you would write it in an answer:

1. **Genes and early hazards** disturb the growth of the brain's timekeeper cells.
2. In adolescence, **pruning** and stress expose the weakness.
3. **NMDA receptors** work too little, and cortex and hippocampus lose their rhythm. That gives poor thinking and flatness.
4. The hippocampus drives **dopamine** too hard. Things gain false meaning. That gives delusions and voices.
5. **Cannabis, stress and isolation** push at every step.

End with the limits: resistance with normal dopamine, failed glutamate medicines, small differences on scans, and **no diagnostic test** as of Nov 2026.

:::recall
1. Who showed that antipsychotic potency correlates with D2 affinity? || Seeman, and Creese, Burt and Snyder, in 1975 to 1976.
2. State Davis's revised dopamine hypothesis. || Subcortical dopamine excess causes positive symptoms; prefrontal dopamine deficit causes negative and cognitive symptoms.
3. What is Version III of the dopamine hypothesis? || Howes and Kapur: many risk factors converge on presynaptic striatal dopamine dysregulation, producing aberrant salience.
4. Give two lines of evidence for the glutamate hypothesis. || PCP and ketamine reproduce positive, negative and cognitive symptoms; anti-NMDA receptor encephalitis causes psychosis (also reduced MMN and GRIN2A genetics).
5. How does NMDA hypofunction lead to dopamine excess? || Weakened interneurons disinhibit cortex and hippocampus, which then drive midbrain dopamine neurons and striatal release.
6. State the stress-vulnerability model. || Zubin and Spring: episodes occur when stress exceeds an individual's vulnerability threshold.
:::

:::mcq
Q: The finding that best supports the original dopamine hypothesis is that:
- Clinical potency of antipsychotics correlates with how much they raise serotonin
- *Clinical potency of antipsychotics correlates with their D2 receptor binding affinity
- Dopamine levels are high in the blood of patients and fall as they recover
- All patients respond to D2 blockade if the dose is high enough
> Raising serotonin is what many antidepressants do. The match between a medicine's strength and its hold on D2 is the classic support. Dopamine in the blood tells us nothing about the brain. Not all people respond to D2 blockade, which is a point against the theory.

Q: Unlike amphetamine, ketamine in healthy volunteers produces:
- Only positive symptoms, such as voices
- *Positive, negative and cognitive symptoms
- No psychological effects at a low dose
- Only euphoria that passes in minutes
> Only positive symptoms is closer to amphetamine. Positive, negative and cognitive symptoms together are what ketamine brings, so it models more of the illness. It certainly has psychological effects. Euphoria alone does not describe them.

Q: Patients with treatment-resistant schizophrenia often show:
- Very high striatal dopamine synthesis capacity
- *Normal striatal dopamine synthesis capacity
- Absent D2 receptors
- High serotonin transporter binding
> Very high dopamine production is more typical of those who respond. Normal production is often found in treatment resistance, and it suggests that another path is at work. D2 receptors are not absent. Serotonin transporter binding is not the finding here.

Q: Read the assertion and reason. Assertion (A): Childhood urban upbringing is associated with higher schizophrenia risk. Reason (R): People with schizophrenia drift into cities only after illness begins.
- Both A and R are true, and R is the correct explanation of A
- Both A and R are true, but R is not the correct explanation of A
- *A is true, but R is false
- A is false, but R is true
> A is true: a childhood in the city goes with about double the risk. R is false, because the word "only" is wrong. Some people do move after they fall ill, but the risk is tied to birth and childhood, long before.
:::

## 7.2 Biological theories of depression and bipolar disorder [core][advanced]
"Doctor said I have a chemical imbalance." You will hear this sentence every week. It is not a lie, and it is not the truth either. This section shows where it came from, what is right about it, and what has taken its place. Then it turns to bipolar disorder and to the strange success of a simple salt, lithium.

### How to answer "Is it a chemical imbalance?"
Try this: "Chemistry is part of it, but nobody can measure an imbalance in you, and we do not need to. Depression changes sleep, stress hormones, thinking and the links between brain cells. Medicine and therapy can each move that whole system."

It is honest. It does not shake trust in the tablet. And it leaves room for therapy. A person who has understood it is less likely to stop suddenly after reading a headline, which can cause [[discontinuation symptoms -> antidepressants/3.2]].

### Two accidents started it
Nobody designed the first antidepressants. A tuberculosis medicine, **iproniazid**, made patients in the ward cheerful. A blood pressure medicine, **reserpine**, emptied nerve cells of their messengers, and some patients became depressed. Put the story in order.

:::widget timeline
{
 "prompt": "Put the origins of the monoamine hypothesis in order.",
 "events": [
  { "label": "Reserpine, used for high blood pressure, depletes monoamines and is linked with depression in some patients", "when": "early 1950s" },
  { "label": "Iproniazid, a tuberculosis drug and MAO inhibitor, lifts patients' mood", "when": "1950s" },
  { "label": "Roland Kuhn reports the antidepressant effect of imipramine", "when": "1957" },
  { "label": "Joseph Schildkraut's catecholamine hypothesis", "when": "1965" },
  { "label": "Alec Coppen's serotonin (indoleamine) hypothesis", "when": "1967" },
  { "label": "Fridolin Sulser and colleagues: chronic antidepressants downregulate beta receptors", "when": "late 1970s" }
 ],
 "why": "Medicines discovered by chance shaped the theory, not the other way round, which is one reason the theory proved too simple."
}
:::

From this came the [[monoamine hypothesis = the idea that depression comes from too little serotonin, noradrenaline or dopamine]]. **Joseph Schildkraut** (1965) stressed noradrenaline. **Alec Coppen** (1967) stressed serotonin.

Notice the direction. The medicine came first, and the theory was read backwards from it. Paracetamol lowers fever, but fever is not a lack of paracetamol.

### For and against the monoamine idea
{lists}
| For | Against |
|---|---|
| Medicines that raise monoamines treat depression | The pump is blocked in hours; relief takes weeks |
| Lowering tryptophan brings quick relapse in people who recovered on an SSRI | It does **not** make never-depressed people depressed |
| A serotonin breakdown product was low in violent suicide | Cocaine raises monoamines and is no antidepressant |
| Reserpine lowered mood in some | A large review in 2022 found no steady proof of a serotonin lack |

Read the second line twice, because it holds the key. **Tryptophan depletion** shows that serotonin helps to *keep* some people well. It does not show that a lack of it *made* them ill.

:::trap "So antidepressants do not work"
That does not follow. The theory of *how* they work was too simple. *That* they help many people with moderate and severe depression rests on trials, not on the theory. See [[how well they work -> antidepressants/1.2]].
:::

### Mending the old theory
Three thinkers repaired parts of it.

- **Arthur Prange**, the **permissive hypothesis**: low serotonin *permits* mood to swing. Noradrenaline then decides the direction: low gives depression, high gives mania.
- **Fridolin Sulser**, the **receptor sensitivity hypothesis**: over weeks, antidepressants and ECT lower the number of **beta-adrenergic** and 5-HT2 receptors, and the brakes on serotonin cells loosen. That slow change fits the slow relief.
- **David Janowsky**, the **cholinergic-adrenergic balance**: too much acetylcholine in depression, too much noradrenaline in mania.

The common step forward is this: look at the **receptors and their adaptation**, not at the amount of messenger.

### Newer ideas: stress, growth and inflammation

| Idea | In plain words | Best clue |
|---|---|---|
| **Stress hormones** | The brake on cortisol is weak | Cushing's syndrome brings depression |
| **Neurotrophic** | Stress prunes branches; treatment helps them regrow | BDNF rises with treatment |
| **Glutamate** | Lost synapses can be rebuilt fast | Ketamine works within hours |
| **Inflammation** | Immune signals switch off joy | Interferon brings depression |
| **Body clock** | A disturbed clock unsettles mood | One night awake can lift it |

Each of them fits **some** people. A woman with a slow, morning-heavy, sleepless depression and a man with obesity, fatigue and high CRP may share a diagnosis and not a biology.

### Newer ideas: learning and circuits
**Catherine Harmer** found something surprising. After a **single dose** of an antidepressant, long before mood improves, people notice more friendly faces. The medicine seems to tilt the lens first. Mood follows as life is seen through it, week by week. That is why medicine works best when there is some life to see: a walk, a friend, a task.

**Martin Seligman** once explained depression by [[learned helplessness = giving up after bad events that one could not control]]. Later work with **Steven Maier** turned it round. **Passivity is the default** answer to long, uncontrollable stress. What must be *learned* is **control**, and the prefrontal cortex learns it. So a small success is not a small thing. It is the active ingredient in [[behavioural activation and other therapies -> depression/4.4]].

**Helen Mayberg** showed the circuit: subgenual cingulate too loud, dorsolateral prefrontal cortex too quiet.

### Which findings fit melancholia?
Choose what classic research would expect.

:::widget build
{
 "vignette": "A 52-year-old man in Kanpur has had severe depression for two months with early morning waking, worse mood in the mornings, marked weight loss, psychomotor slowing and intense guilt. A research team plans biological tests.",
 "rule": "Tick the findings that would be expected in melancholic depression according to classic biological research. A typical picture shows at least four.",
 "symptoms": [
  { "label": "Shortened REM latency on a sleep study", "present": true, "core": true, "why": "The best-known sleep marker of depression." },
  { "label": "Non-suppression of cortisol after 1 mg dexamethasone", "present": true, "core": true, "why": "Found in about half of melancholic inpatients." },
  { "label": "Blunted TSH response to TRH", "present": true, "why": "In about a quarter of euthyroid depressed patients." },
  { "label": "Blunted growth hormone response to clonidine", "present": true, "why": "Suggesting reduced alpha-2 receptor sensitivity." },
  { "label": "Increased slow-wave (N3) sleep", "present": false, "why": "Slow-wave sleep is usually reduced." },
  { "label": "Exaggerated cortisol suppression on a low-dose test", "present": false, "why": "That pattern belongs to chronic PTSD." },
  { "label": "A blood test showing low serotonin that confirms the diagnosis", "present": false, "why": "No such diagnostic test exists." }
 ],
 "need": 4,
 "needCore": true,
 "verdict": "Short REM latency, DST non-suppression, blunted TSH to TRH and blunted GH to clonidine are the classic findings. None is diagnostic: each is found in only a proportion of patients and in other conditions."
}
:::

Each is found in only part of the people, and in other illnesses too. None belongs in your clinic as a test. What does belong there is a question about [[suicide -> depression/3.4]], because intense guilt with sleepless early mornings is a dangerous mixture.

### Bipolar disorder: what is different?
- **Genes** weigh more: heritability of about 60 to 85 per cent, much of it shared with schizophrenia.
- **Dopamine** seems high in mania and low in bipolar depression. Amphetamine and levodopa can set off mania, and antipsychotics treat it.
- **The clock** is fragile: a lost night can start an episode, as in [[sleep loss and mania -> brain/6.2]].
- **Energy supply** in the cell, the work of the mitochondria, may be disturbed.

:::widget compare
{
 "title": "Unipolar depression versus bipolar disorder: biological contrasts",
 "a": {
  "label": "Unipolar depression",
  "points": ["Heritability about 35 to 40 per cent", "HPA overactivity in melancholic forms", "Inflammation in a subgroup", "Responds to antidepressants, ECT, ketamine", "Fewer white matter hyperintensities"],
  "summary": "A common, moderately heritable, stress-linked disorder."
 },
 "b": {
  "label": "Bipolar disorder",
  "points": ["Heritability about 60 to 85 per cent", "Strong circadian and sleep sensitivity", "Kindling-like course in some", "Antidepressants alone can trigger switches", "Lithium is very effective and may lower suicide"],
  "summary": "A highly heritable disorder of mood regulation and rhythm."
 },
 "caption": "Shared features (short REM latency, DST non-suppression in depressive phases) make biology a poor guide to telling them apart in one patient."
}
:::

:::safety An antidepressant alone can light the fuse
In bipolar disorder an antidepressant without a mood stabiliser can bring on mania or rapid cycling. Before anyone starts one, ask the person **and the family**: "Was there ever a time of little sleep and great energy, when others were worried?"
:::

### Does each episode make the next one easier?
Make a small fire in the same grass again and again, and at last a spark is enough. **Robert Post** borrowed this picture from epilepsy. In the [[kindling hypothesis = each episode leaves the brain more sensitive, so the next one needs a smaller trigger]], the first episodes follow big stresses, and later ones come after small ones, or none.

It gives a good reason to treat early and to prevent relapse. The proof is **mixed**: in many people the intervals do not get shorter. So do not tell a person that every episode damages the brain. Say, "Preventing the next one is worth the effort."

### Lithium: a salt with many targets
In 1949 the Australian psychiatrist **John Cade** noticed that lithium made guinea pigs calm. He tried it in mania, and it worked. We are still learning why.

:::widget figure
{"id": "lithium-neuron"}
:::

| Target | What lithium does there |
|---|---|
| **Inositol** recycling | Blocks **inositol monophosphatase**, so overactive cells run short of a signal: **Michael Berridge's inositol depletion hypothesis** |
| **GSK-3** | Blocks it: affects clock, survival and growth of cells |
| **Protein kinase C** | Turns it down |
| **Protection** | Raises BCL-2 and BDNF; grey matter is better preserved on average |
| **Messengers** | Less dopamine and glutamate, more serotonin |

One effect stands out: lithium is **linked with fewer suicides**, perhaps partly by calming impulsiveness. One large trial found no benefit, so the size of the effect is debated. But an overdose of lithium is dangerous, so the supply at home is planned with the family. More in [[lithium in depth -> bipolar/3.3]].

### Writing it as one answer
Start with monoamines and the two accidents. Give the case for and against. Show the repairs. Then bring stress, growth, inflammation, clock and circuits, each with one clue. Finish with a person:

*Meena, 41, has a mother who had depression. She lost her job, sleeps four hours, and has stopped seeing friends. Genes set the threshold, the loss crossed it, cortisol and lost sleep keep it going, and with no friends there is nothing for a tablet to tilt the lens towards.*

That is an integrated answer: every level is there, and each one suggests something to do.

:::recall
1. Who proposed the catecholamine and the indoleamine hypotheses of depression? || Schildkraut (1965) and Coppen (1967).
2. What does tryptophan depletion show? || Rapid relapse in recovered SSRI-treated patients, but no depression in never-depressed people: serotonin is involved in maintaining response, not a simple cause.
3. State Prange's permissive hypothesis. || Low serotonin permits mood disorder; noradrenaline level decides depression versus mania.
4. What is the receptor sensitivity hypothesis? || Chronic antidepressants act by downregulating beta and 5-HT2 receptors and desensitising autoreceptors, matching the delay in effect.
5. Describe Post's kindling hypothesis. || Early mood episodes need major stressors; sensitisation makes later episodes need smaller triggers or arise spontaneously, with shorter intervals.
6. Name three proposed mechanisms of lithium. || Inositol monophosphatase inhibition (inositol depletion), GSK-3 beta inhibition, neuroprotection via BCL-2 and BDNF (also PKC, clock effects).
7. Who introduced lithium for mania and when? || John Cade, in 1949.
:::

:::mcq
Q: Reserpine, used in the 1950s for high blood pressure, was linked with depression because it:
- Blocks serotonin receptors on the receiving neuron
- *Depletes monoamines by blocking vesicular storage
- Inhibits MAO, so that monoamines build up
- Blocks the reuptake of monoamines at the synapse
> It does not block serotonin receptors. It stops the packing of monoamines into vesicles, so the stores run empty. MAO inhibitors do the opposite for mood. Blocking reuptake is how many antidepressants work.

Q: Chronic antidepressant treatment and ECT both lead to:
- Upregulation of beta-adrenergic receptors
- *Downregulation of beta-adrenergic receptors
- Loss of all types of serotonin receptors
- No lasting change in any receptors
> The receptors do not increase in number; they fall. This lowering of beta-adrenergic receptors takes weeks, like the relief itself. Serotonin receptors are not all lost. And there clearly are changes.

Q: Berridge's inositol depletion hypothesis explains the action of:
- Valproate
- *Lithium
- Lamotrigine
- Fluoxetine
> Valproate has other main actions. Lithium blocks inositol monophosphatase, so the signal runs short, and that is Berridge's idea. Lamotrigine acts mainly on sodium channels. Fluoxetine blocks the serotonin pump.

Q: The kindling hypothesis of mood disorders was proposed by:
- Schildkraut
- *Robert Post
- John Cade
- Martin Seligman
> Schildkraut gave the catecholamine hypothesis. Robert Post brought kindling from epilepsy to mood disorders. John Cade introduced lithium for mania. Martin Seligman described learned helplessness.

Q: Maier and Seligman's later neuroscience of learned helplessness concluded that:
- Helplessness must be learned through repeated failure, and the prefrontal cortex stores it
- *Passivity is the default response to uncontrollable stress, and the prefrontal cortex learns control
- Serotonin plays no part, and passivity comes from the loss of dopamine neurons alone
- Helplessness cannot be reversed once the prefrontal cortex has learned to be passive
> Helplessness learned through failure was the original account. The later one reverses it: passivity is the default, and control is what the prefrontal cortex learns. Serotonin does play a part, from the raphe nucleus. Helplessness can be reversed, which is why the idea matters in therapy.

Q: Sunil, well on an SSRI, reads that serotonin theory is "disproved". He wants to stop tonight. Best reply?
- "Then stop tonight, since the theory behind it was wrong."
- "Never read such things about medicines. Just keep taking it."
- *"How it works is debated; that it helps you is not. Let us plan."
- "The article is false; serotonin is low in you. Carry on."
> Stopping tonight could bring discontinuation symptoms and a relapse. Forbidding him to read insults him and ends the talk. Separating how it works from whether it helps is honest, and a planned, slow reduction stays possible. To say his serotonin is low claims something nobody has measured.
:::

## 7.3 Biological theories of anxiety, OCD and PTSD [core][advanced]
Three people cannot rest. One is sure he is dying, one checks the gas for the twentieth time, one is back in the flood each night. All three have an alarm that does not stop, but it is stuck in a different place. You know [[the circuits of symptoms -> brain/5.2]]. Now see what is known about each alarm, and what follows for treatment.

### Rule out the body first
Before you explain anxiety with a theory, remember what can copy it: an overactive thyroid, low blood sugar, an irregular heartbeat, asthma, a clot in the lung, too much caffeine, alcohol withdrawal, and medicines such as salbutamol. The list is in [[medical and substance causes -> anxiety/2.7]].

:::safety Not every "panic attack" is panic
Chest pain that spreads to the arm or jaw, fainting, blue lips, a first attack after 40, or breathlessness after a long journey or surgery: send the person to emergency care first. Panic can be named later. A missed heart attack cannot be taken back.
:::

### The alarm centre and its fuel
You met the amygdala as a smoke alarm. The bell that it rings is the **locus coeruleus**, which floods the brain with noradrenaline.

:::widget link
{"figure":"amygdala-fear","title":"The fear pathways","note":"Follow the arrow that leaves the central nucleus for the brainstem. That is the way to a racing heart.","with":{"quiz":true}}
:::

The evidence comes from switching the bell on and off:

- Stimulating the locus coeruleus frightened monkeys, as **Eugene Redmond** showed.
- **Yohimbine**, which raises noradrenaline, provokes panic in people with panic disorder.
- **Clonidine**, which lowers it, dampens the symptoms.

### GABA and serotonin: brake and balance
**GABA** is the general brake, and benzodiazepines press it. A strange finding is that **flumazenil**, which does nothing in healthy people, can provoke panic in panic disorder. The brake seems to be set differently.

**Serotonin** does two things, according to **Bill Deakin and Frederico Graeff**. In the amygdala it **increases** worry about what may come. In the periaqueductal grey it **holds back** panic.

This explains a common complaint: "The new tablet makes me more anxious." In the first days of an SSRI, worry may rise before panic falls. So the prescriber starts low, and you warn the person beforehand. If anyone becomes very restless or has new thoughts of suicide in those days, the doctor must hear of it the same day.

### The suffocation alarm
Why do so many people in a panic attack say, "I cannot breathe"? **Donald Klein** proposed a **false suffocation alarm**. Deep in the brainstem a sensor watches carbon dioxide. In panic disorder it is set too low and shouts "no air" in a room full of air.

Test the idea. Who panics when lactate runs into a vein?

:::widget experiment
{
 "title": "Provoking panic in the laboratory",
 "question": "In classic studies, people with panic disorder and healthy controls received an intravenous sodium lactate infusion. Predict the share of each group who had a panic attack.",
 "unit": "%",
 "conditions": [
  { "label": "Panic disorder", "value": 70, "note": "Most studies report roughly 60 to 80 per cent." },
  { "label": "Healthy controls", "value": 10, "note": "Usually 0 to 20 per cent." }
 ],
 "why": "First shown by Ferris Pitts and James McClure in 1967. Lactate and 35 per cent carbon dioxide provoke panic far more often in panic disorder, supporting a hypersensitive body alarm, and successful treatment reduces the response."
}
:::

Air rich in **carbon dioxide** does the same. This has a use in therapy: in [[treatment for panic -> anxiety/3.1]] the person breathes fast or spins on a chair on purpose, until the body's signals are only signals.

### Two doors into the same room
**Jack Gorman** drew panic as a network around the amygdala. **Medicine enters from below** and calms the brainstem. **Therapy enters from above**, through the prefrontal cortex and hippocampus, and teaches the alarm what is safe. Both can work, and together they are not rivals.

Some children show the setting early. **Jerome Kagan** found that about 15 to 20 per cent of toddlers are wary of anything new, with faster hearts. He called it [[behavioural inhibition = a shy, watchful temperament that shows itself in the first years of life]]. It raises the risk of later social anxiety. Most of these children do well, above all when parents encourage small brave steps and do not remove every fear.

**Jeffrey Gray** described a system around the hippocampus that says "stop and check" when two goals conflict. Anxiety medicines quieten it.

### OCD: a loop that never says "done"
You lock the door, hear the click, and a small feeling says *finished*. In OCD that feeling does not come. The loop from **orbitofrontal cortex** to **caudate** to thalamus and back keeps repeating "not yet".

:::widget link
{"figure":"prefrontal","title":"Where the loop starts","note":"Find the orbitofrontal cortex above the eyes and the anterior cingulate on the inner side.","with":{"focus":["mofc","lofc","acc"]}}
:::

This is the [[CSTC loop = the circuit from cortex to striatum to thalamus and back to cortex]]. After successful treatment, with an SSRI **or** with behaviour therapy, it becomes quieter. **Claire Gillan** adds that in OCD the brain leans on **habit**: the hand washes although the person knows that it is clean.

So "Just stop, it is silly" misses the point. He knows. The signal for "done" is what is missing.

### Why serotonin, and what else?
The famous clue is a comparison of two sister medicines. **Clomipramine**, strong on serotonin, helps OCD. **Desipramine**, strong on noradrenaline, does not. SSRIs help too, but at higher doses and over a longer time than in depression, as described in [[OCD treatment -> ocd/1.4]].

Other messengers take part:

- **Dopamine**: a small dose of an antipsychotic can be added, above all when there are **tics**.
- **Glutamate**: some genes and some spinal fluid studies point to it. Medicines are being tested.
- **Animals**: mice without a protein called **SAPAP3** groom until they bleed. **Fluoxetine** stops it.

For the few who stay severely ill after every good treatment, surgeons can target the loop itself, for instance with **deep brain stimulation**.

### Which clue belongs to which theory?

:::widget sort
{
 "prompt": "Which theory does each finding support?",
 "buckets": ["Panic: noradrenergic", "Panic: suffocation alarm", "OCD: serotonin", "OCD: CSTC circuit"],
 "items": [
  { "text": "Yohimbine provokes panic attacks", "bucket": 0 },
  { "text": "35 per cent carbon dioxide provokes panic attacks", "bucket": 1 },
  { "text": "Clomipramine works but desipramine does not", "bucket": 2 },
  { "text": "Orbitofrontal and caudate hyperactivity falls after successful treatment", "bucket": 3 },
  { "text": "Deep brain stimulation of the ventral capsule and striatum helps severe cases", "bucket": 3 },
  { "text": "Clonidine reduces panic symptoms", "bucket": 0 }
 ]
}
:::

### PTSD: why some and not others?
After a terrible event, most people recover. Roughly 1 in 10 to 1 in 5 develop PTSD, depending on the event. So we ask two questions: what was different **before**, and what went wrong **after**?

:::widget flow
{
 "title": "From trauma to PTSD: where biology adds risk",
 "layout": "chain",
 "nodes": [
  { "id": "p", "label": "Before the trauma", "detail": "Genetic risk, a smaller hippocampus, earlier childhood adversity, FKBP5 variants." },
  { "id": "t", "label": "During the trauma", "detail": "A surge of noradrenaline and adrenaline; peritraumatic dissociation." },
  { "id": "c", "label": "Hours after", "detail": "Low cortisol may fail to restrain the stress response and memory consolidation." },
  { "id": "f", "label": "Weeks after", "detail": "Avoidance prevents extinction learning; sleep disruption impairs emotional memory processing." },
  { "id": "d", "label": "Chronic PTSD", "detail": "Amygdala overactivity, weak prefrontal control, enhanced HPA feedback, hyperarousal." }
 ],
 "caption": "Each step suggests a window for prevention: early psychological help, sleep protection, and research treatments such as hydrocortisone."
}
:::

**Before**: genes (about 30 to 40 per cent), a smaller hippocampus, hardship in childhood.

**During**: a flood of adrenaline. **James McGaugh** showed that adrenaline **strengthens memory**. That is why the wedding day and the accident are both sharp for ever.

**After**: the memory should be filed as "past" and "over". For this the hippocampus must supply the *when and where*, and the prefrontal cortex the *safe now*. If they are weak, the smell of diesel is enough for it to be happening again.

### What PTSD biology teaches you to do
- **Avoidance blocks healing.** The alarm can only learn "safe" by meeting the reminder. That is why [[trauma-focused therapy -> trauma/3.2]] comes first, before medicines.
- **Sleep matters** in the first weeks.
- **Do not force the story** in the first days. A single forced debriefing does not prevent PTSD and may harm.
- **No tablet prevents PTSD** in ordinary practice. Propranolol after the event gave mixed results. Early hydrocortisone is still research.
- **Benzodiazepines** do not prevent it either, and may make things worse.

:::deeper Two medicines that rose and fell
**Prazosin** for nightmares looked good in small trials and failed in a large one with veterans, though some doctors still try it. **MDMA-assisted therapy** was not approved in the United States in 2024, because the regulator asked for better trials. Both stories show why [[one good study is not enough -> frontiers/1.1]].
:::

### When the brake is too strong
Not everyone with PTSD is on fire. Some go **numb**. They feel unreal, watch themselves from outside, and lose time. In this **dissociative subtype** the prefrontal cortex presses *too hard* on the emotional areas. It is called [[overmodulation = the thinking brain shuts emotion down too strongly]].

The two pictures need a different start. With the first person you help to calm the alarm. With the second you first help to **come back**: "Feel your feet on the floor. Name five things you can see." Only then does the memory work begin.

:::recall
1. Give three lines of evidence for a noradrenergic theory of panic. || Locus coeruleus stimulation causes fear in monkeys; yohimbine provokes panic; clonidine reduces it.
2. What is Klein's false suffocation alarm theory? || Panic reflects an oversensitive brainstem detector of suffocation, shown by CO2 and lactate sensitivity.
3. What is the dual role of serotonin in anxiety (Deakin and Graeff)? || It increases anticipatory anxiety via the amygdala but inhibits panic in the periaqueductal grey.
4. What is the key pharmacological clue for the serotonin hypothesis of OCD? || Clomipramine is effective but desipramine is not.
5. Which circuit is hyperactive in OCD? || Orbitofrontal cortex, caudate, anterior cingulate and thalamus (CSTC loop).
6. Why does adrenaline at the time of trauma matter? || It enhances memory consolidation, strengthening the trauma memory.
7. What is the dissociative subtype of PTSD in brain terms? || Prefrontal overmodulation of limbic responses.
:::

:::mcq
Q: Sodium lactate infusion provokes panic attacks in:
- *Most people with panic disorder and few healthy controls
- Most healthy controls and few people with panic disorder
- Only people with OCD, and not those with panic disorder
- Nobody, as long as they are told what to expect
> Most people with panic disorder and only a few healthy people panic during the infusion, and this points to an oversensitive body alarm. Most healthy people do not. It is not limited to OCD; in fact that is not the group it is known for. "Nobody" is plainly wrong.

Q: The drug whose superior efficacy in OCD led to the serotonin hypothesis is:
- Desipramine
- *Clomipramine
- Bupropion
- Diazepam
> Desipramine acts mostly on noradrenaline and does not help. Clomipramine acts strongly on serotonin and does, which is the clue. Bupropion acts on noradrenaline and dopamine. Diazepam acts on GABA and does not treat OCD.

Q: Which finding suggests that a small hippocampus can be a pre-existing risk factor for PTSD?
- PTSD patients have larger amygdalae than veterans who saw the same combat
- *Unexposed identical co-twins of veterans with PTSD also have small hippocampi
- Hippocampal volume increases with trauma and shrinks again with recovery
- PTSD has no genetic component, since it always needs a traumatic event
> Larger amygdalae would say nothing about the hippocampus. The unexposed identical twin with the same small hippocampus shows that it was there before the trauma. The hippocampus does not grow with trauma. PTSD does have a genetic part.

Q: Mice lacking SAPAP3 groom excessively until injured, a behaviour reversed by:
- Haloperidol
- *Fluoxetine
- Diazepam only
- Lithium only
> Haloperidol is not the medicine that reversed it. Fluoxetine did, just as SSRIs help people with OCD. Diazepam and lithium were not shown to be the answer in these mice.
:::

## 7.4 Biological theories of addiction and dementia [core][advanced]
Why put these two together? Because they are mirror images. In addiction the machinery of learning works *too well*, for the wrong teacher. In dementia the machinery itself falls apart. In both, families say, "He is not the same person." You can explain to them why, and what still helps.

### Addiction is not weak will
Tell the family what the science says. The substance has trained the oldest learning system in the brain. That system does not listen to promises. This does not remove responsibility. It shows where help must work: on cues, on withdrawal, on the empty hours, and sometimes with medicine.

:::safety Two things that kill
Stopping **alcohol or benzodiazepines** suddenly after heavy daily use can cause seizures and delirium, so it needs medical care. And using **opioids** again after a break, at the old dose, can stop the breath. Both are explained below.
:::

### Many doors, one room
**Gaetano Di Chiara and Assunta Imperato** found that most drugs that people misuse do one thing in common: they **raise dopamine in the nucleus accumbens**, often more than food or sex. Each comes through its own door.

:::widget link
{"figure":"dopamine-pathways","title":"The road from the midbrain to the accumbens","note":"Only one road matters here: from the ventral tegmental area to the nucleus accumbens.","with":{"focus":["vta","accumbens"]}}
:::

| Drug | Its door |
|---|---|
| **Cocaine** | Blocks the dopamine pump |
| **Amphetamines** | Turn the pump **backwards** and empty the vesicles |
| **Opioids, cannabis** | Silence the GABA cells that hold dopamine cells back |
| **Benzodiazepines** | Press on those same GABA cells, so the dopamine cells are freed |
| **Nicotine** | Excites dopamine cells directly |
| **Alcohol** | Boosts GABA, blocks NMDA, frees the body's own opioids |

Silencing a brake is called [[disinhibition = freeing a cell by silencing the cell that held it back]]. See the difference between a blocked and a reversed pump.

:::widget release
{
 "transmitter": "dopamine",
 "caption": "Compare amphetamine (pushes dopamine out) with a reuptake blocker and with an antagonist. In the accumbens, a surge like this, larger and faster than any natural reward, teaches the brain that the drug 'matters more than anything'."
}
:::

### The signal that says "better than expected"
**Wolfram Schultz** recorded single dopamine cells in monkeys. They fired at an **unexpected** sip of juice. After training they fired at the *lamp* that announced the juice, and not at the juice. If the juice did not come, they fell silent. This is the [[reward prediction error = the difference between the reward you got and the one you expected]].

A drug cheats here. It forces dopamine up by chemistry, every time. So the brain concludes, again and again, "even better than I thought". The value of every cue grows without limit: the street corner, the lighter, the friend's ringtone.

That is why he can be well for months and shake at the sight of a syringe. It is the same learning as in [[reward, tolerance and withdrawal -> substance/1.2]].

### Wanting more, liking less
"I do not even enjoy it any more." **Terry Robinson and Kent Berridge** explain this with [[incentive sensitisation = repeated drug use makes wanting stronger while pleasure does not grow]]. **Wanting** runs on dopamine and becomes ever more sensitive. **Liking** runs on the brain's own opioids and stays the same or fades.

**George Koob** adds the dark side. With long use the reward system sinks below normal, and stress signals rise. The person no longer uses to feel good but to stop feeling bad. In learning terms this is **negative reinforcement**.

So the question changes with time. Early on, ask: "What does it give you?" Later, ask: "What happens if you do not take it?"

### From choice to habit
**Barry Everitt and Trevor Robbins** showed that control moves from the lower to the **upper striatum**, from *choosing* to *doing without thinking*. At the same time, as **Nora Volkow** found, D2 receptors are fewer and the orbitofrontal brake is weaker.

Inside the cells, a protein called **delta-FosB** builds up and stays for weeks, and glutamate traffic is disturbed. **Eric Nestler** and **Peter Kalivas** see here the reason why relapse can come long after the last dose.

For your work this means: plan for cues, not only for motives. Change the route home. Delete the number. Fill the hour when he used to drink.

### Tolerance: four different things

| Kind | What happens |
|---|---|
| **Metabolic** | The liver clears the drug faster |
| **In the cell** | Receptors become fewer or less sensitive |
| **Conditioned** | In the usual place, the body prepares itself for the drug |
| **Reversed** (sensitisation) | With stimulants, small doses do *more*, above all suspicion and psychosis |

**Withdrawal** is the adapted brain without its drug. After alcohol, GABA is weak and glutamate too strong: tremor, sweating, seizures, [[delirium tremens -> substance/2.3]]. After opioids, the locus coeruleus runs free: sweating, gooseflesh, cramps, diarrhoea. Opioid withdrawal is miserable but rarely kills healthy adults. Alcohol withdrawal can.

### The room that kept him alive
**Shepard Siegel** gave rats a large dose of heroin. Those that received it in a **new room** died about twice as often as those in their usual room. In the familiar room, their bodies had prepared for the dose. This is **conditioned tolerance**.

Firoz has been away from heroin for two months. What makes his old dose so dangerous?

:::widget decide
{
 "scene": "Firoz, 27, in Kolkata, has used heroin for five years, always at home. After two months of abstinence in a rehabilitation centre he relapses at a friend's flat, using his old usual dose.",
 "ask": "Why is he at especially high risk of fatal overdose, and what should the service have done?",
 "choices": [
  { "label": "His tolerance has fallen during abstinence, and conditioned tolerance tied to his home is absent in a new place; services should warn about this, provide naloxone and offer opioid agonist treatment (methadone or buprenorphine) on discharge", "verdict": "best", "outcome": "On his next admission he leaves with buprenorphine and naloxone, and his family is trained to use it.", "why": "Lost tolerance plus a new setting (Siegel's conditioned tolerance) make the old dose dangerous; the weeks after release from rehabilitation or prison carry very high overdose risk." },
  { "label": "There is no special risk because he used his usual dose", "verdict": "harm", "outcome": "He is found unconscious with pinpoint pupils and slow breathing.", "why": "Tolerance is lost within weeks, and context matters." },
  { "label": "Only abstinence-based rehabilitation should be offered again", "verdict": "ok", "outcome": "He relapses again; the cycle continues.", "why": "Abstinence is a valid goal, but agonist treatment and naloxone clearly reduce deaths." }
 ]
}
:::

The weeks after rehabilitation, hospital or prison are the most dangerous of all. **Naloxone** reverses an opioid overdose, but it can wear off before the opioid does. So an ambulance is needed even if the person wakes up. Practical steps are in [[opioid overdose and withdrawal -> substance/2.4]].

### Genes that load the dice, genes that protect
Addiction is about **50 per cent heritable**. Some genes protect. Many people of East Asian descent have a slow form of the enzyme **ALDH2**. After a drink, a poison called acetaldehyde collects: the face goes red, the heart races, the stomach turns. Few of them develop alcohol use disorder.

**Disulfiram** copies this on purpose by blocking the same enzyme. It is given only with the person's **full knowledge**. Families sometimes mix it secretly into food. That is dangerous and it breaks trust, so say this clearly.

### Alzheimer's disease: plaques and tangles
Two kinds of rubbish collect in the brain. Outside the cells lie [[plaques = clumps of amyloid protein between nerve cells]]. Inside the cells are [[tangles = twisted threads of tau protein inside dying nerve cells]].

The **amyloid cascade hypothesis** of **John Hardy and Gerald Higgins** puts them in order.

:::widget flow
{
 "title": "The amyloid cascade",
 "layout": "chain",
 "nodes": [
  { "id": "a", "label": "APP cut by beta- then gamma-secretase", "detail": "Presenilin is the core of gamma-secretase; APP, PSEN1 and PSEN2 mutations cause familial disease." },
  { "id": "b", "label": "Amyloid-beta 42 builds up", "detail": "It aggregates into soluble clumps (oligomers), then plaques; APOE e4 slows its clearance." },
  { "id": "t", "label": "Tau tangles spread", "detail": "Entorhinal cortex, then hippocampus and limbic areas, then neocortex (Braak stages)." },
  { "id": "i", "label": "Microglia and inflammation", "detail": "TREM2 variants alter the microglial response." },
  { "id": "s", "label": "Synapse and neuron loss", "detail": "Hippocampal and temporoparietal atrophy; cholinergic loss." },
  { "id": "d", "label": "Dementia", "detail": "Episodic memory first, then language, visuospatial and executive skills." }
 ],
 "caption": "At which step do anti-amyloid antibodies act, and why might they help only early? (At amyloid build-up; once tau and neuron loss are widespread, removing plaques changes less.)"
}
:::

Two enzymes, **beta-secretase** and **gamma-secretase**, cut a long protein, **APP**, into sticky **amyloid-beta 42**. Tangles, inflammation and cell death follow.

One finding surprises many students: **tangles match the loss of memory better than plaques do.** Tangles spread in a fixed order that **Heiko Braak** described: first the gate to the hippocampus, then the limbic areas, then the cortex. That is why memory for events goes first.

### Is amyloid really the cause?
{lists}
| For | Against, or not so simple |
|---|---|
| All genes for rare early family forms (*APP, PSEN1, PSEN2*) raise amyloid-beta 42 | Many healthy older people have plaques |
| Down syndrome, with three copies of *APP*, brings the changes by about 40 | Tangles fit the symptoms better |
| A rare form of *APP* that makes less amyloid protects | Most early anti-amyloid medicines failed |
| Clearing amyloid slows decline a little | Vessels, inflammation and mixed disease are common |

**APOE e4** is different. It is a **risk gene**, not a cause. One copy means about three times the risk, two copies about eight to twelve times. Many people who carry it never become ill, so it is not used to predict a healthy person's future.

### Treatments that follow from it
- **Cholinesterase inhibitors.** Cells in the **nucleus basalis of Meynert** die early, and acetylcholine falls. These medicines save what is left. They help a little and do not stop the disease.
- **Memantine** protects against too much glutamate in the moderate and severe stages.
- **Lecanemab** and **donanemab** are antibodies that clear plaques. In early disease they slowed decline by about a quarter to a third over 18 months. The price is high: infusions, repeated MRI, and swelling or small bleeds in the brain, most often in people with APOE e4. In India few people can get them.

:::widget link
{"figure":"cholinergic-projections","title":"Where acetylcholine comes from","note":"Find the nucleus basalis. It is small, and it supplies almost the whole cortex.","with":{"focus":["nbm"]}}
:::

Doses and checks are in [[medicines for dementia -> neurocognitive/3.2]]. For most families, the best treatment is still a planned day, a safe home and a carer who gets some sleep.

:::deeper The disease starts long before the forgetting
Amyloid can be seen on scans 15 to 20 years before symptoms. A blood test for a form of tau, **p-tau217**, was cleared in the United States in 2025 for people who already have memory problems. It is not a test for worried healthy people.
:::

### Other dementias, other proteins

| Dementia | What goes wrong | Clue |
|---|---|---|
| **Lewy body** | Clumps of **alpha-synuclein**; acetylcholine very low | Good and bad hours, detailed visions, stiffness |
| **Frontotemporal** | Tau, TDP-43 or FUS; sometimes the *C9orf72* gene | Loss of tact and empathy, sweet craving |
| **Vascular** | Strokes, damaged small vessels | Steps downwards, slow, apathetic |
| **Creutzfeldt-Jakob** | A misfolded **prion** protein bends others | Gone in months, sudden jerks |

Frontotemporal dementia often begins before 65 and is mistaken for mania, depression or a "midlife crisis".

:::safety Visions, stiffness and falls: no haloperidol
In **Lewy body dementia** an antipsychotic can cause sudden stiffness, confusion, collapse and death. Haloperidol is the classic mistake. Write a warning on the file and tell the family to show it in every hospital. Rivastigmine often helps the visions.
:::

### Does a hint help?
Give a person three words, wait, and ask. If they are gone, offer a hint: "One was a fruit." What happens next tells you where the damage lies.

:::widget compare
{
 "title": "Cortical versus subcortical dementia",
 "a": {
  "label": "Cortical (Alzheimer's disease)",
  "points": ["Amnesia from failed storage: cues do not help", "Aphasia, apraxia, agnosia", "Normal speed of thinking early", "Mood often relatively preserved early", "Motor system normal until late"],
  "summary": "The four A's."
 },
 "b": {
  "label": "Subcortical (Huntington's, Parkinson's, HIV, small vessel disease)",
  "points": ["Forgetfulness from failed retrieval: cues help", "Language largely preserved", "Marked slowing of thought (bradyphrenia)", "Apathy and depression prominent", "Motor signs early"],
  "summary": "Slow, apathetic, with movement problems."
 },
 "caption": "A simplification from the 1970s and 1980s, still loved by examiners and useful at the bedside."
}
:::

In [[cortical dementia = dementia that harms the brain's surface, with early loss of memory storage, language and skills]] the word was never stored, so the hint does not help. In **subcortical** dementia it was stored but cannot be fetched, so the hint brings it back. Real illness is often mixed, so use this as a clue and not as a verdict. How to do it at the bedside is in [[cognitive testing in depth -> neurocognitive/3.1]].

:::recall
1. What did Di Chiara and Imperato show? || Most drugs misused by humans increase dopamine in the nucleus accumbens.
2. How do opioids and cannabis raise VTA dopamine? || By disinhibition: opioids via mu receptors and cannabis via CB1 receptors on GABA inputs to dopamine neurons.
3. Distinguish wanting and liking. || Wanting (incentive salience) is dopamine-based and sensitised by drugs; liking (pleasure) is opioid-based and does not grow.
4. What is Koob's allostatic model? || Repeated use lowers reward function and raises stress systems, shifting drug use to negative reinforcement.
5. What did Siegel show? || Conditioned tolerance: a usual heroin dose in a new environment was far more often fatal.
6. State the amyloid cascade hypothesis. || APP cleavage by beta- and gamma-secretase produces amyloid-beta 42, which aggregates and triggers tau tangles, inflammation, synapse loss and dementia.
7. Which correlates better with cognition in Alzheimer's, plaques or tangles? || Tangles.
8. Contrast cortical and subcortical dementia. || Cortical: storage amnesia, aphasia, apraxia, agnosia, normal speed. Subcortical: retrieval deficit, slowing, apathy, depression, motor signs.
:::

:::mcq
Q: Cocaine and amphetamine both increase synaptic dopamine. The key difference is that amphetamine also:
- Blocks D2 receptors and so keeps dopamine from being recycled
- *Reverses the dopamine transporter and releases dopamine from vesicles
- Inhibits acetylcholinesterase and raises acetylcholine in the cortex
- Activates mu opioid receptors and releases the brake on dopamine
> Neither of them blocks D2 receptors; antipsychotics do. Reversing the pump and emptying the vesicles is what amphetamine does in addition, while cocaine only blocks the pump. Acetylcholinesterase is blocked by dementia medicines. Mu receptors are the door for opioids.

Q: Siegel's research on morphine and heroin tolerance showed that overdose deaths were more likely when a usual dose was given:
- In the usual environment
- *In a new environment
- With food
- At night
> The usual environment protected the rats, because their bodies prepared for the dose. A new environment took that preparation away, and more of them died. Food and time of day were not the point of the study.

Q: The incentive sensitisation theory holds that with repeated drug use:
- Liking grows steadily while wanting falls
- *Wanting is sensitised while liking does not grow
- Wanting and liking both fade away
- Only fear of withdrawal keeps use going
> Liking increasing while wanting falls is the reverse of the theory. Wanting becomes sensitive while liking does not grow: that is why people crave what they no longer enjoy. The two do not both disappear. Withdrawal matters, but it is not the core of this theory.

Q: Early-onset familial Alzheimer's disease is caused by mutations in all of the following EXCEPT:
- APP
- PSEN1
- PSEN2
- *APOE
> APP, PSEN1 and PSEN2 each raise amyloid-beta 42 and cause the rare early family form. APOE is the exception. Its e4 form raises the risk of the common late form but does not decide it.

Q: A 72-year-old with fluctuating confusion, well-formed visual hallucinations of children and parkinsonism becomes rigid and confused after a small dose of haloperidol. The most likely diagnosis is:
- Alzheimer's disease
- *Dementia with Lewy bodies
- Frontotemporal dementia
- Vascular dementia
> Alzheimer's disease usually starts with forgetting, without early visions or stiffness. Dementia with Lewy bodies fits all four signs, and the bad reaction to haloperidol is a strong clue. Frontotemporal dementia starts with changed behaviour. Vascular dementia goes down in steps.

Q: In subcortical dementia, memory testing typically shows:
- Storage failure that cues and recognition cannot help
- *Retrieval failure that cues and recognition improve
- Normal memory with aphasia and loss of word meaning
- Loss of remote memory first, with recent memory spared
> Storage failure that hints cannot help is the cortical pattern, as in Alzheimer's disease. Retrieval failure that hints improve is the subcortical pattern. Aphasia belongs to cortical illness. Losing old memories first is not typical of either.

Q: Mr Pillai, 74, sees children in his room, is stiff and falls. At night he shouts. What must staff avoid?
- Keeping a light on in his room at night
- Asking the family about his sleep habits
- *Giving haloperidol to calm him down fast
- Checking him for infection or for pain
> A night light lowers fear and falls. Asking about sleep may reveal that he acts out his dreams, another clue. Haloperidol is the danger: visions, stiffness and falls suggest Lewy body dementia, and it can cause collapse. Infection and pain are exactly what should be looked for when he becomes worse.
:::
`;
