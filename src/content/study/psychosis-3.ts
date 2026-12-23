import { qa } from "./psychosis-qa";
/* Module · Schizophrenia spectrum and catatonia, Parts IV and V (Advanced; exam zone). Original text written for VIBHA School of Psychology. */
export const part3 = String.raw`
# Part IV · Advanced: mechanisms, new medicines and the global picture

## 4.1 Dopamine and glutamate in depth [core][advanced]
In 2.1 you met two messengers in outline: too much dopamine in the striatum, and a weak NMDA receptor for glutamate. That is enough to talk to a family. It is not enough to explain why a medicine stops voices but not flatness, or why some people do not respond at all. For that you need the circuits, and what scans of living people have shown.

### Four dopamine pathways
Dopamine is made by small groups of cells deep in the [[midbrain = the upper part of the brainstem, where most dopamine cells sit]] and sent along long fibres. One messenger does four jobs, because it is delivered to four places.

| Pathway | From and to | Why it matters here |
|---|---|---|
| Mesolimbic | Ventral tegmental area to the ventral striatum | Reward. The classic site for positive symptoms |
| Mesocortical | Ventral tegmental area to the prefrontal cortex | Too little dopamine is linked to negative and cognitive symptoms |
| Nigrostriatal | Substantia nigra to the dorsal striatum | Movement. Blocking D2 here causes EPS |
| Tuberoinfundibular | Hypothalamus to the pituitary | Dopamine holds prolactin down. Blocking D2 lets it rise |

A tablet cannot choose its pathway. It blocks D2 in all four. This one fact explains most of the benefits **and** most of the side effects in 2.3.

:::widget brainmap
{"title": "The dopamine pathways", "focus": ["brainstem", "basal-ganglia", "prefrontal", "hypothalamus"], "notes": {"brainstem": "Ventral tegmental area and substantia nigra: dopamine cell bodies.", "basal-ganglia": "Striatum: mesolimbic (ventral) and nigrostriatal (dorsal) targets; raised presynaptic dopamine in the associative striatum in psychosis; D2 blockade here causes EPS.", "prefrontal": "Mesocortical target: reduced dopamine linked to negative and cognitive symptoms.", "hypothalamus": "Tuberoinfundibular pathway: dopamine inhibits prolactin; blockade raises it."}}
:::

### What scans of living people show
An early idea was simple: people with schizophrenia have too many D2 receptors. Scans did not support this well. The strongest finding, repeated many times, is on the **sending** side. The nerve ending makes and releases too much dopamine. This is called raised [[presynaptic = on the sending side of the gap between two nerve cells]] synthesis and release capacity.

Two details matter:

- **Where.** It is clearest in the [[associative striatum = the part of the striatum linked with thinking areas, not mainly with reward or movement]], and not in the reward area as textbooks used to say.
- **When.** It is already present in some people at clinical high risk who later become psychotic, and it rises as psychosis begins.

Notice what this means for treatment. The fault is before the synapse, but our medicines block the receptor after it. They hold back the effect. They do not repair the cause. This is one reason symptoms return when the medicine is stopped.

### From dopamine to a delusion
How can a chemical become "the neighbours are watching me"? The best answer we have is **[[aberrant salience = giving strong importance to things that do not matter, because dopamine is released at the wrong time]]**. Salience means "this stands out, pay attention". Dopamine normally marks what matters: food, danger, a loved face. If it is released at the wrong moments, a car's colour or a cough on the bus suddenly feels loaded with meaning.

Then the thinking mind does what it always does. It explains. The delusion is an **explanation of a strange feeling**, drawn from the person's own life and culture. That is why delusions in Patna and in Paris have the same form but different characters.

It also explains recovery. An antipsychotic turns down the salience. New signals stop arriving, but the old belief stays for a while. People often say, "I still think it happened, but it does not bother me now." The belief loses its urgency first, and fades later. This gap is where CBT for psychosis can work.

### The glutamate hypothesis
Dopamine explains positive symptoms well, and negative and cognitive ones poorly. The glutamate hypothesis tries to explain all three. It began with a clinical fact. Ketamine and PCP block the **NMDA receptor**. In healthy people they can cause positive, negative **and** cognitive symptoms for a short time, and in people with schizophrenia they make symptoms worse. Amphetamine, which releases dopamine, mainly gives the positive ones.

So the idea is [[NMDA hypofunction = NMDA glutamate receptors working too weakly]]. The receptor itself is worth a look, because it opens only when two things happen together.

:::widget link
{"figure": "nmda-receptor", "title": "The NMDA receptor", "note": "Ketamine and PCP sit inside this channel and plug it. The hypothesis says that in schizophrenia it works too weakly even without a drug."}
:::

### When the brake cells fail
Here comes a puzzle. If a "go" receptor is weak, why is the brain overactive? The answer lies in **which** cells are weak. The leading model points to [[parvalbumin interneurons = fast-firing brake cells that use GABA to keep the main cells of the cortex in rhythm]]. These cells calm and time the large [[pyramidal cells = the main output cells of the cortex, which use glutamate]]. Think of a tabla player who keeps the whole group in time.

If the brake cells get too weak a "go" signal, they brake less. The pyramidal cells fire too much and out of rhythm. The fast [[gamma rhythm = fast, regular waves of brain activity that go with attention and working memory]] breaks up, and working memory suffers.

:::widget neuron
{"title": "Interneurons and the brakes on cortex", "myelinated": true, "caption": "Fast-spiking parvalbumin interneurons release GABA to keep pyramidal neurons below threshold and in rhythm. If their NMDA receptors under-function, the brake weakens, pyramidal neurons fire too readily, gamma rhythms break down and downstream dopamine neurons become dysregulated."}
:::

### One chain from glutamate to delusion
Now join the two messengers. In this model glutamate is upstream, and dopamine is where the trouble arrives. Follow the chain, and at each step ask which symptom it could explain.

:::widget flow
{"title": "The glutamate-dopamine chain", "layout": "chain", "nodes": [{"id": "nmda", "label": "NMDA receptor hypofunction", "detail": "On parvalbumin GABA interneurons."}, {"id": "disinhib", "label": "Less inhibition", "detail": "Pyramidal neurons are disinhibited."}, {"id": "gamma", "label": "Disrupted gamma rhythms", "detail": "Working memory and cognition suffer."}, {"id": "glu", "label": "Excess glutamate output", "detail": "Downstream circuits are over-driven."}, {"id": "da", "label": "Dopamine dysregulation", "detail": "Midbrain dopamine neurons fire abnormally."}, {"id": "sal", "label": "Aberrant salience", "detail": "Irrelevant events feel significant; delusions explain them."}]}
:::

It is a model, not a proven fact. Medicines aimed straight at glutamate should have worked if it were the whole story. Two groups were tried in large trials: glycine transporter inhibitors such as bitopertin, and drugs acting on mGluR2/3 receptors. So far both have failed.

### Why D2 blockers fail some people
In some people with treatment-resistant schizophrenia, scans show **normal** dopamine production in the striatum, although the voices are strong. If there is no extra dopamine, blocking its receptor will not help much. Their illness may run by another route, perhaps glutamate.

This changes how you see the "difficult" patient. Two failed trials may not mean bad behaviour or a weak will. They may mean a different biology. It also fits with clozapine, which works in many of these people with little D2 blockade. We cannot yet use a scan to choose the medicine for one person. For now the test is clinical: two fair trials, then clozapine, as in 2.6.

### Match the finding to the path
Use the pathways as a tool. For each finding, ask where in the brain the change must be. If it is movement, think of the dorsal striatum. If it is a hormone, think of the pituitary. If it is thinking or drive, think of the prefrontal cortex. If a drug caused it, ask which receptor that drug touches.

:::widget sort
{"prompt": "Which pathway or mechanism explains each finding?", "buckets": ["Mesolimbic or associative striatum", "Mesocortical", "Nigrostriatal", "Tuberoinfundibular", "NMDA hypofunction"], "items": [{"text": "Galactorrhoea and missed periods on risperidone", "bucket": 3}, {"text": "Raised dopamine synthesis capacity in people at high risk who later develop psychosis", "bucket": 0}, {"text": "Rigidity and tremor on haloperidol", "bucket": 2}, {"text": "Ketamine producing psychosis-like symptoms in volunteers", "bucket": 4}, {"text": "Apathy and poor working memory", "bucket": 1}]}
:::

:::recall
1. Which dopamine finding in schizophrenia is most replicated? || Increased presynaptic dopamine synthesis and release capacity in the associative striatum.
2. What is aberrant salience? || Dysregulated dopamine assigning importance to irrelevant stimuli; delusions explain the resulting sense of significance.
3. Outline the interneuron model of glutamate dysfunction. || NMDA hypofunction on parvalbumin interneurons, reduced inhibition, disrupted gamma oscillations, excess glutamate, downstream dopamine dysregulation.
:::

:::mcq
Q: Why might some people with treatment-resistant schizophrenia not respond to D2 antagonists?
- They metabolise drugs too slowly, so that very little of the medicine reaches the brain
- *Their striatal dopamine synthesis may be normal, implying a non-dopaminergic mechanism
- They have too many D2 receptors, so that no safe dose can ever block enough of them
- They are non-adherent by definition, since the medicine works in all who really take it
> In a subgroup striatal dopamine synthesis seems normal, so the symptoms may come from a mechanism that is not dopamine. Slow metabolism would raise drug levels, not lower the response. Too many D2 receptors is not the consistent finding. They are not non-adherent by definition: adherence must be confirmed before the label is used.
:::

## 4.2 Antipsychotic pharmacology and the first non-dopamine drug [core][advanced]
You know that all four pathways are blocked together. Then how can a medicine calm psychosis without freezing the person? The answer is dose, measured inside the living brain. After that comes the question every student now asks: can we treat psychosis without touching D2 at all?

:::widget guess
{"prompt": "PET studies suggest antipsychotic response becomes likely at roughly what percentage of striatal D2 receptors occupied?", "min": 0, "max": 100, "unit": "%", "answer": [60, 70], "reveal": "About 65%. Above roughly 78%, stiffness and tremor become likely. The useful range is narrow.", "clinician": "Shitij Kapur's PET work found response at about 65% occupancy, hyperprolactinaemia above about 72%, and EPS above about 78%."}
:::

### The D2 occupancy window
[[Occupancy = the share of a receptor type that is filled by a medicine at a given moment]] can be measured with a PET scan, which uses a tiny radioactive marker. Three numbers came out of this work:

- about **65%** of striatal D2 filled: response becomes likely
- above about **72%**: prolactin rises
- above about **78%**: EPS become likely

So there is a window, and it is narrow. Below it, little benefit. Above it, side effects without more benefit. This is the science behind two rules you already use: low doses in a first episode, and no endless raising of the dose. These are group averages, so one person may get EPS at a lower figure.

:::widget link
{"figure": "d2-occupancy", "title": "The D2 window", "note": "Cover the numbers and name the three lines yourself. Clozapine works *below* this window, which tells us that D2 is not the whole story.", "with": {"quiz": true}}
:::

### Reading side effects from receptors
Most antipsychotics also fill other receptors. If you know the receptor, you can predict the complaint.

| Receptor blocked | What the person notices | Strong in |
|---|---|---|
| D2 in the striatum | Stiffness, tremor, restlessness | Haloperidol, high-dose risperidone |
| D2 in the pituitary | Prolactin effects | Risperidone, paliperidone, amisulpride |
| Histamine H1 | Sleepiness, weight gain | Olanzapine, clozapine, quetiapine |
| Muscarinic M1 | Dry mouth, constipation, blurred vision, confusion | Clozapine, olanzapine |
| Alpha-1 | Dizziness on standing | Clozapine, quetiapine, risperidone |
| Serotonin 5-HT2C | Weight gain | Olanzapine, clozapine |

Blocking **serotonin 5-HT2A** is different. It is mostly useful: it lowers EPS and may help negative symptoms a little. Most second-generation medicines do it.

### Why risperidone raises prolactin so easily
Risperidone fills D2 much like the others, yet its prolactin effect is among the strongest. The pituitary gland gives the clue. It lies **outside** the [[blood-brain barrier = the tight wall of cells that keeps many substances in the blood out of the brain]]. Risperidone and its active product paliperidone cross this barrier only partly. So their level around the pituitary is higher than their level in the brain.

:::widget journey
{"drug": "risperidone", "target": "dopamine D2 and serotonin 2A receptors", "routes": ["oral"], "notes": {"liver": "Converted by CYP2D6 to paliperidone, also active; fluoxetine and paroxetine raise levels.", "bbb": "Crosses the blood-brain barrier, but also acts on the pituitary, which lies outside it, so prolactin rises easily."}, "caption": "Why risperidone raises prolactin more than its brain occupancy would suggest."}
:::

### Partial agonists: a dimmer, not a switch
[[Partial agonists = medicines that switch a receptor on only part of the way, however much is given]] fill the receptor and give a small signal of their own. Where dopamine is too high, they take its place and lower the signal. Where it is low, they raise it a little. The examples are aripiprazole, brexpiprazole and cariprazine.

Because the signal never falls to zero, prolactin and stiffness stay low even when most receptors are filled. Weight gain is also less. The price is akathisia, which is common. **Cariprazine** prefers the D3 receptor and has trial evidence in people whose main problem is negative symptoms.

:::widget curve
{"kind": "dose-response", "show": "partial", "title": "Full antagonist, partial agonist and the D2 window", "caption": "Compare a full antagonist with a partial agonist such as aripiprazole: the partial agonist cannot drive the receptor to zero activity, which lowers EPS and prolactin. Response becomes likely around 65% D2 occupancy; EPS above about 78%."}
:::

### A different door: muscarinic medicines
For about seventy years every approved antipsychotic for schizophrenia acted on D2. In **September 2024** the US approved the first that does not block it directly: **xanomeline with trospium** (brand name Cobenfy). It is two medicines in one capsule, and the pair is clever.

- **Xanomeline** enters the brain and switches on [[muscarinic receptors = one of the two families of receptors for the messenger acetylcholine]] of types **M1 and M4**. M4 turns dopamine release down from upstream. M1 may help thinking.
- Alone, it also switched on the gut, and people vomited. So **trospium** was added. It blocks muscarinic receptors in the body but cannot enter the brain.

:::widget flow
{"title": "How xanomeline-trospium calms psychosis without blocking D2", "layout": "chain", "nodes": [{"id": "x", "label": "Xanomeline enters the brain", "detail": "It stimulates M1 and M4 muscarinic receptors."}, {"id": "m4", "label": "M4 activation", "detail": "On striatal and midbrain circuits, M4 turns down dopamine release indirectly."}, {"id": "da", "label": "Less striatal dopamine", "detail": "The hyperdopaminergic signal behind positive symptoms is reduced, without a D2 blocker."}, {"id": "t", "label": "Trospium stays in the body", "detail": "It blocks muscarinic receptors in gut and bladder but cannot cross the blood-brain barrier."}, {"id": "se", "label": "Fewer gut side effects", "detail": "Nausea and vomiting are reduced, though constipation and urinary retention can occur. Little weight gain, EPS or prolactin rise."}], "caption": "Two drugs in one capsule: one acts in the brain, the other guards the body."}
:::

### How good is it so far?
Short trials against placebo were positive. It causes little weight gain, sleepiness or EPS, and no rise in prolactin. The troubles are nausea, vomiting, indigestion, constipation and difficulty in passing urine.

But stay careful. When it was **added** to another antipsychotic in a large trial, it did not meet its main goal (April 2025). Long-term results are still being collected, and it is not available in India as of late 2026. How to weigh such news is taught in [[new medicines and their evidence -> frontiers/2.3]].

Of the medicines that did not make it, remember one name in particular: **ulotaront**, a TAAR1 agonist, which failed to beat placebo in 2023. And one that succeeded elsewhere: **pimavanserin** acts only on 5-HT2A as an inverse agonist, with no D2 action. It is approved in the US for psychosis in Parkinson's disease, where a D2 blocker would worsen movement.

:::deeper Three medicines that failed, and what they teach
| Medicine | Idea | Result |
|---|---|---|
| Bitopertin | Raises glycine to help the NMDA receptor | Failed in Phase 3 trials |
| Ulotaront | Switches on the TAAR1 receptor | Failed in Phase 3 trials, 2023 |
| Emraclidine | Strengthens the M4 receptor | Failed in Phase 2 trials, November 2024 |

All three had good early results. Small early trials often look better than the large ones that follow, and placebo response in schizophrenia trials has been growing. Emraclidine is the most surprising, because it aims at the same M4 receptor as xanomeline.
:::

### Choosing and changing in practice
Put receptors and the person together.

- **First episode:** a low dose of a second-generation medicine, chosen by what the person fears most.
- **High risk of diabetes or weight gain:** aripiprazole, lurasidone, cariprazine or ziprasidone. Avoid olanzapine and clozapine where possible. Metformin can limit weight gain.
- **Prolactin problems:** change to aripiprazole, or add it.
- **Akathisia:** lower the dose; propranolol; sometimes low-dose mirtazapine.
- **Tardive dyskinesia:** ask whether the medicine is still needed; change to clozapine or quetiapine; VMAT2 blockers (valbenazine, deutetrabenazine) where available.

:::safety In pregnancy
Do not stop an antipsychotic suddenly. A relapse can harm mother and baby. The psychiatrist and the obstetrician weigh the risks with her, prefer medicines with more safety data, and check for diabetes of pregnancy.
:::

:::recall
1. Give the D2 occupancy thresholds for response, prolactin rise and EPS. || About 65%, 72% and 78%.
2. Which receptor blockades cause weight gain? || H1 and 5-HT2C.
3. How does xanomeline-trospium work? || Xanomeline stimulates brain M1 and M4 receptors (indirectly lowering dopamine); trospium blocks peripheral muscarinic side effects.
4. Name a failed TAAR1 agonist. || Ulotaront.
:::

:::mcq
Q: Which statement about xanomeline-trospium is correct as of late 2026?
- It blocks D2 receptors strongly, and so it causes stiffness and restlessness as often as haloperidol does
- *It was approved in the US in 2024 as the first schizophrenia medicine without direct D2 blockade; an adjunctive trial failed in 2025
- It causes marked weight gain, much like olanzapine, and so needs a blood sugar test in every month of treatment
- It is a TAAR1 agonist, approved in the US in 2024 after both of its large trials showed a clear benefit over placebo
> It was approved in the US in 2024 without direct D2 blockade, and the add-on trial failed in 2025. It does not block D2 receptors strongly. Marked weight gain is not its problem, nausea is. The TAAR1 agonist was ulotaront.
:::

## 4.3 Genes, development and immunity [core][advanced]
In 2.1 you gave a family the outline: many small genes, a few large ones, and a brain built slightly differently. Now look at how we know, and at a surprising discovery that ties genes, the immune system and the teenage years into one story.

:::widget link
{"figure": "brain-vesicles", "title": "The early brain", "note": "Find the part that becomes the cortex. Trouble here before birth may show itself only twenty years later.", "with": {"focus": ["telen"]}}
:::

### Common variants: thousands of whispers
A [[genome-wide association study = a study that compares hundreds of thousands of gene markers in people with and without an illness]] compares the whole genome of very many people. The largest one in schizophrenia, in 2022, found **287 places** in the genome linked to it. Each one alone changes the risk by a hair.

What matters is where they point. They gather in genes that are active in nerve cells and that help build and run the **synapse**, the gap where cells talk. So schizophrenia looks less like a "chemical imbalance" and more like a problem of connection.

Added together, the common variants explain only a modest part of the risk for any one person.

### Rare variants: a few loud voices
Two kinds of rare change have large effects.

- **[[Copy number variants = pieces of a chromosome that are missing or repeated]].** The best known is the 22q11.2 deletion. Others are at 1q21.1, 15q13.3 and 16p11.2.
- **Damaging changes in single genes.** Reading the genes letter by letter showed about **10 genes** where a rare harmful change raises the risk sharply. Several work in glutamate signalling. One of them, GRIN2A, is part of the NMDA receptor itself. This gives the glutamate idea of 4.1 support from a completely different direction.

The same rare changes also raise the risk of autism, intellectual disability and epilepsy. Genes do not read our manuals. In a person with psychosis **and** learning difficulty, an unusual face or a heart defect, ask the doctor about genetic testing.

### Polygenic scores: useful, but not for diagnosis
A [[polygenic risk score = one number that adds up the tiny effects of many common gene variants]] is valuable in research on groups. In a single person it moves the chance only a little. Many people with a high score stay well, and many patients have an ordinary score. So if a company offers a family "a gene test for schizophrenia", advise them to keep their money. Think about why before you open the answer.

:::widget reveal
{"prompt": "If schizophrenia is about 80% heritable, why can't a genetic test diagnose it?", "answer": "Heritability describes how much variation in a population is due to genes, not how predictable it is for one person. Risk is spread across thousands of common variants, each tiny, plus rare variants in a minority. Polygenic scores shift probability only a little, many people with high scores never become ill, and environment and chance matter. So genetics informs mechanism and research, not individual diagnosis."}
:::

### The complement story
**[[Complement = a group of immune proteins that tag things for removal]]** normally marks germs so that immune cells can eat them. The brain uses the same system for something else: marking synapses that should go. The cells that remove them are the [[microglia = the brain's own immune and cleaning cells]].

A gene called **C4** comes in several forms. Some produce more of the protein **C4A**, and these forms are more common in people with schizophrenia. In animals, more C4A means more synapses removed.

:::widget flow
{"title": "From a gene to fewer synapses", "layout": "chain", "nodes": [{"id": "g", "label": "C4 gene variants", "detail": "Some structural forms of the gene produce more C4A protein."}, {"id": "c", "label": "More C4A", "detail": "C4A is part of the complement system, which tags things for removal."}, {"id": "t", "label": "Synapses tagged", "detail": "Complement marks synapses during development."}, {"id": "m", "label": "Microglia prune", "detail": "The brain's immune cells remove tagged synapses; in animal work, more C4A means more pruning."}, {"id": "o", "label": "Thinner cortical connections", "detail": "Excess pruning in adolescence fits the typical age at onset and the reduced synapse density seen in schizophrenia."}], "caption": "An attractive link between genes, immunity and timing. The effect of any single variant on risk is small."}
:::

See how well it fits. Pruning of the front of the brain is at its height in the teens. If too much is removed then, the illness should appear in the late teens and twenties, and it does. But it is still a hypothesis, and C4 explains only a small part of anyone's risk.

### Immunity and infection
Other clues also point to the immune system. Infection in the mother during pregnancy, and infection of the brain in childhood, raise the risk modestly. In a **subgroup** of patients, blood markers of inflammation such as CRP and IL-6 are raised. Adding anti-inflammatory medicines has given mixed results, perhaps because only that subgroup could benefit.

:::safety The one that must not be missed
Autoimmune encephalitis, above all the anti-NMDA receptor kind, can look like a first episode of schizophrenia. It has its own urgent treatment. Go back to the red flags in 1.4 in every new psychosis.
:::

Note the link. Antibodies that remove NMDA receptors cause psychosis. This is one more reason to take the NMDA receptor seriously. See [[inflammation and the brain -> brain/6.6]].

### Brain structure in groups and in one person
Compared with others **on average**, people with schizophrenia have larger [[ventricles = fluid-filled spaces inside the brain]], less grey matter in the frontal and temporal areas, and a slightly smaller hippocampus. Some of this is present at the first episode. Some comes later, and part of the later loss is linked with antipsychotic exposure as well as with the illness.

:::widget link
{"figure": "coronal-section", "title": "The brain cut from ear to ear", "note": "Find the ventricle and the hippocampus. In schizophrenia the first tends to be larger and the second smaller, on average.", "with": {"focus": ["ventricle", "hippocampus"]}}
:::

The groups overlap so much that **no scan can diagnose schizophrenia in one person**. In a first episode, a scan is done to look for something else, such as a tumour.

:::recall
1. How many loci did the 2022 schizophrenia GWAS identify? || 287.
2. What did the C4 studies suggest? || Higher C4A expression associates with schizophrenia and more synaptic pruning.
3. Why are polygenic risk scores not clinically useful yet? || They shift individual risk only slightly and cannot diagnose or predict reliably.
:::

:::mcq
Q: The 22q11.2 deletion is best described as:
- A common variant with tiny effect, found in about one in every ten healthy people
- *A rare copy number variant carrying a high risk of psychosis and other neurodevelopmental conditions
- A diagnostic test for schizophrenia, used when the interview does not give a clear answer
- Protective against psychosis, though it raises the risk of heart and learning problems
> It is a rare copy number variant with a large effect. About a quarter of carriers develop a psychotic illness, and learning and heart problems are common. It is not common with a tiny effect. It is not a test for schizophrenia, because most patients do not carry it. It raises risk, so it is not protective.
:::

## 4.4 New frameworks: ICD-11, HiTOP, RDoC and the continuum [core][advanced]
Everything so far has treated schizophrenia as one box with clear walls. But genes are shared with autism and bipolar disorder, scans overlap, and two patients with the same diagnosis may have no symptom in common. So thoughtful people ask whether the box is drawn in the right place. Four answers follow, from the most practical to the most experimental.

### ICD-11: describe, do not subtype
Older manuals divided schizophrenia into paranoid, hebephrenic, catatonic and other subtypes. These were dropped. People moved from one subtype to another over the years, doctors disagreed about them, and they did not help to choose treatment.

In their place ICD-11 uses **six symptom specifiers**. Each is rated as not present, mild, moderate or severe:

- positive
- negative
- depressive mood
- manic mood
- psychomotor
- cognitive.

So you write what this person has today, and next year you can rate it again. "Paranoid schizophrenia" told you a name. "Positive mild, negative severe, cognitive moderate" tells you what to do.

### Other ICD-11 points to keep
You met the time rules in 1.3. In short: schizophrenia needs **1 month** of symptoms, and there is no 6-month rule. Delusional disorder usually needs 3 months.

**Acute and transient psychotic disorder** has no exact partner in DSM-5-TR. It starts suddenly, its symptoms change from day to day, and it clears within about 3 months. It is relatively common in low- and middle-income countries and generally does well.

**Schizotypal disorder**, a lasting pattern of odd beliefs, odd speech and discomfort with closeness, is placed **with schizophrenia**, and not with the personality disorders. This follows the family studies: it runs in the same families. DSM-5-TR lists it in both chapters.

### HiTOP: symptoms on dimensions
**HiTOP**, the Hierarchical Taxonomy of Psychopathology, has no boxes at all. It asks which symptoms actually travel together in large groups of people, and places them on [[dimensions = scales that run from none to severe, instead of yes or no]].

- The **thought disorder** spectrum holds delusions, hallucinations, schizotypal oddness, psychosis in mood disorders and, partly, mania.
- The **detachment** spectrum holds negative symptoms, together with schizoid and avoidant traits.

This is a real insight. In HiTOP, the positive and negative symptoms of one patient lie on **two different** dimensions. That fits what you see in clinic, where one group answers to medicine and the other does not.

:::widget sort
{"prompt": "Where does each feature sit in HiTOP?", "buckets": ["Thought disorder spectrum", "Detachment spectrum"], "items": [{"text": "Persecutory delusions", "bucket": 0}, {"text": "Avolition and asociality", "bucket": 1}, {"text": "Third-person voices", "bucket": 0}, {"text": "Restricted emotional expression", "bucket": 1}, {"text": "Odd, magical beliefs of schizotypy", "bucket": 0}]}
:::

### RDoC: start from brain systems
**RDoC**, the Research Domain Criteria, is a plan for research and not for diagnosis. It starts from basic systems that every brain has, and asks how each is working. Three are studied most in schizophrenia:

- **Cognitive systems:** working memory and control.
- **Positive valence,** which means reward. Many people with negative symptoms enjoy a sweet when they eat it, but do not look forward to it. This loss of looking forward may be part of avolition.
- **Social processes:** reading faces and guessing what others think, which is called [[theory of mind = the ability to work out what another person thinks, wants or feels]].

A trial could then treat "poor reward learning" in anyone who has it, whatever the diagnosis. The wider debate is in [[the future of diagnosis -> frontiers/3.3]].

### The psychosis continuum
Around **5 to 6 in 100** people in the general population report a hallucination or a delusion-like experience at some time in their lives. For most it is brief, and they never need treatment. So psychosis may not be an on or off state. Experiences may lie on a line, from a rare odd moment to a constant and disabling illness.

:::widget curve
{"kind": "normal", "title": "Psychosis as a continuum", "caption": "Many traits and experiences are spread along a continuum in the population. Psychotic experiences are reported by about 5 to 6% of people over a lifetime; illness lies in the far tail, where experiences are frequent, distressing and disabling. Use the explorer to see how small the tail beyond a cut-off is."}
:::

This idea cuts both ways. It supports early help, because milder forms exist before the severe one. It also warns against treating every odd experience as illness. What turns an experience into a disorder is **distress, conviction and loss of functioning**, the same three questions as in 0.1.

:::trap A continuum does not mean "everyone is a little schizophrenic"
Height is also a continuum, and yet some people cannot reach the shelf. Where the line is drawn is partly a decision. The suffering beyond it is not.
:::

:::recall
1. Name the six ICD-11 symptom specifiers. || Positive, negative, depressive mood, manic mood, psychomotor, cognitive.
2. What is ICD-11 acute and transient psychotic disorder? || Sudden, polymorphic psychosis remitting within about 3 months.
3. Where does ICD-11 place schizotypal disorder? || With schizophrenia and primary psychotic disorders.
4. Which HiTOP spectrum holds negative symptoms? || Detachment.
:::

:::mcq
Q: Under ICD-11, the minimum duration of symptoms for schizophrenia is:
- 6 months
- *1 month
- 1 week
- 1 year
> ICD-11 needs symptoms for at least 1 month. The 6-month figure is the DSM-5-TR rule for continuous signs. One week is too short in both systems, and 1 year is not a rule in either.
:::

## 4.5 Schizophrenia in India and the world [core][advanced]
The biology in this Part comes mostly from rich countries, but most people with schizophrenia live elsewhere. Does the illness run the same course in a village near Agra as it does in London? This question became one of the most famous arguments in psychiatry, and Indian patients stood at its centre.

### The outcome puzzle
From the 1970s to the 1990s, the World Health Organization followed patients in many countries with the same methods, including centres in Agra and Chandigarh. The result surprised everyone: people in **lower-income countries did better** than people in rich ones, although they had fewer hospitals and medicines.

Several reasons were offered:

- families stay close and share the care
- farm and family work can bend around an illness
- there may be less pressure and less stigma
- the samples held more **acute, short psychoses**, which clear by themselves.

### The other side of the argument
Later work was more sober. It found higher death rates, long disability, chaining and neglect in some of these settings. Many patients had also been **lost to follow-up**. If those who died or disappeared are not counted, the rest look healthier than the truth.

The honest summary is this: outcome varies enormously with access to care, family, work and money. **No kind of country is better in itself.** Be careful with the romantic version, "our families are the best treatment". It can become an excuse to provide nothing.

### What Indian studies tell us
- **How common, and how untreated:** the National Mental Health Survey found schizophrenia and other psychoses in about 0.4% of adults at the time of the survey. The [[treatment gap = the share of people with an illness who are not getting treatment]] is large.
- **The long run:** the **Madras Longitudinal Study** in Chennai followed first-episode patients for decades. Many achieved remission and lived with their families. A substantial minority stayed ill.
- **What helps:** in the **COPSI trial** (2014), trained lay health workers visited people at home and supported families, in addition to the usual clinic care. Symptoms and disability improved modestly.

COPSI matters because it used people whom India has, and not specialists whom India lacks. This is called [[task-sharing = training people who are not specialists to do part of the care, under supervision]].

### Families carry most of the care
In India the family finds the tablets, sleeps beside the patient, and answers the relatives' questions. This is a great strength. It is also a heavy load. A mother of 65 asks at night, "Who will look after him when I am gone?"

So ask the carer, every time: "And how are you managing?" Look for exhaustion, debt and depression. Family education should cover what families here really ask about: black magic and karma, whether he can marry, how he can earn, and what disability benefits exist. Schizophrenia can count as a disability under Indian law, as explained in [[the disability law -> ethics-law/3.2]].

### Rights under the law
The **Mental Healthcare Act 2017** gives a person with schizophrenia, among others, these rights:

- to live in the community, and not to be kept in an institution because there is nowhere else
- protection from cruel and degrading treatment, which includes a ban on chaining
- **free treatment** in government services for those below the poverty line, even without a card to prove it
- to give or refuse **informed consent**, with support to decide where needed
- to write an **advance directive**, which says in advance how they want to be treated, and to name a representative.

:::safety When someone in relapse refuses help
A person may lack the capacity to decide at that moment. This does not cancel the right to respect. Try less restrictive ways first, involve the nominated representative, and use supported admission only when the legal conditions are met. The steps are in [[admission under the Act -> ethics-law/2.3]].
:::

### Plan care for a rural block
Now use everything: untreated time, relapse, family, task-sharing and the law. What would you build with little money?

:::widget decide
{"scene": "You are planning services for a rural block in Maharashtra with many people with untreated psychosis, one visiting psychiatrist a month, and active ASHA workers. Families travel hours to the district hospital, and many stop medicine after a few months.", "ask": "Which plan would most improve outcomes?", "choices": [{"label": "Build a long-stay psychiatric ward at the district hospital", "verdict": "harm", "outcome": "Few families can reach it; people lose community ties; the treatment gap barely changes.", "why": "Long-stay institutional care does not address access or adherence and conflicts with the right to community living."}, {"label": "Train ASHAs and lay workers to identify psychosis, support adherence and families, and link with monthly specialist clinics; provide free medicines locally, including long-acting injections where suitable, and family psychoeducation", "verdict": "best", "outcome": "More people are identified and stay on treatment; relapses and family distress fall.", "why": "Community-based collaborative care with task-sharing is supported by Indian trial evidence and matches the law's emphasis on community living."}, {"label": "Rely on faith healers, who are already trusted", "verdict": "harm", "outcome": "Many remain untreated; some are restrained.", "why": "Traditional healers can be partners in referral, but are not a substitute for treatment."}]}
:::

:::recall
1. What did WHO's international studies report, and what caveats apply? || Better outcomes in lower-income countries; later questioned because of mortality, disability, loss to follow-up and case mix.
2. What did the COPSI trial show? || Lay health worker community care added to usual care modestly improved symptoms and disability.
3. Name three rights for people with mental illness in the Mental Healthcare Act 2017. || Community living; protection from cruel or degrading treatment (no chaining); free treatment for those below the poverty line; informed consent; advance directives.
:::

:::mcq
Q: The best-supported way to improve schizophrenia care in rural India is:
- Long-stay hospitals in the cities, where patients can live for years under close care
- *Community-based care with trained lay workers, family support and specialist supervision
- Faith healing alone, since families trust it and it is close to every village
- Waiting for more psychiatrists, so that every patient can be seen by a specialist
> Community care by trained lay workers, with family support and specialist supervision, has Indian trial evidence behind it. Long-stay hospitals are far away and break community ties. Faith healing alone leaves psychosis untreated. Waiting for more psychiatrists means years of untreated illness.
:::

# Part V · Exam zone

## 5.1 Long answer and short notes [core]
A good long answer goes in the same order as good care: what it is, how it looks, why it happens, what else it could be, what to do, and what to expect. Write the headings first, then fill them.

### Model long answer: features and causes
:::example Q. Describe the clinical features, aetiology and management of schizophrenia. (15 marks)
1. **Definition and criteria.** DSM-5-TR: two of five domains for a month, one being delusions, hallucinations or disorganised speech; fall in functioning; 6 months in all; mood, substance and medical causes excluded. ICD-11: 1 month, symptom specifiers, no subtypes.
2. **How common.** Lifetime prevalence about 0.3 to 0.7%. Onset in the late teens to early thirties, earlier in men. Higher with city life and migration.
3. **Clinical features.** Positive, negative and cognitive symptoms; first-rank symptoms, with the caution that they are not specific; the four phases; suicide in about 5 to 6%.
4. **Aetiology.** Genes (twin heritability about 80%, 287 loci, copy number variants); neurodevelopment; cannabis and adversity; dopamine (raised presynaptic synthesis, aberrant salience) and glutamate (NMDA hypofunction). Join them with the stress-vulnerability model.
5. **Differential diagnosis.** Other psychotic disorders by duration, mood disorder with psychosis, substance and organic causes with their red flags, personality disorders.
:::

### Model long answer: care and outcome
The second half of the same answer earns as many marks as the first. Many students run out of time here, so keep a third of your time for it.

:::example The same answer, continued
6. **Assessment.** History with a relative's account, MSE, risk, physical examination and tests, PANSS.
7. **Management.** Engagement; antipsychotic chosen by side effects, low dose at first, a trial of 4 to 6 weeks, maintenance, long-acting injections; clozapine for resistance; CBT for psychosis, family intervention, rehabilitation with supported employment; physical health; early intervention.
8. **Prognosis.** Good and poor factors, about 15 years of life lost, Indian outcome studies.
:::

### Short note on expressed emotion
:::word Expressed emotion
Expressed emotion describes the attitudes a family shows towards a relative with mental illness. It is measured with the Camberwell Family Interview. The three parts that matter most are critical comments, hostility and emotional over-involvement. Warmth and positive remarks are also noted. High expressed emotion roughly doubles the risk of relapse in schizophrenia, and also predicts relapse in mood and eating disorders. It reflects the strain on carers and is not a cause of the illness. Family intervention, with education, communication training and problem-solving, lowers both expressed emotion and relapse, and is offered to every family in contact with the person.
:::

### Short note on clozapine
:::word Clozapine
Clozapine is a second-generation antipsychotic that acts on many receptors (D4, 5-HT2A, H1, M1, alpha-1) with relatively low D2 occupancy. It is the only one clearly superior in treatment-resistant schizophrenia, which means failure of two adequate trials. It helps about 40% of such patients and reduces suicidal behaviour. It is started at 12.5 mg and raised slowly, guided by blood levels. Serious adverse effects: agranulocytosis (so regular blood counts are needed), myocarditis, severe constipation and ileus, seizures and metabolic syndrome. Common effects: sleepiness, excess saliva and a fast pulse. Smoking lowers its level by inducing CYP1A2, and stopping smoking raises it.
:::

### Short note on catatonia
:::word Catatonia, in an exam answer
Catatonia is a syndrome of disturbed movement and behaviour. DSM-5-TR needs 3 or more of 12 signs: stupor, catalepsy, waxy flexibility, mutism, negativism, posturing, mannerism, stereotypy, agitation, grimacing, echolalia and echopraxia. It is most often seen with mood disorders, and also with schizophrenia, autism and medical conditions. It is rated with the Bush-Francis scale. Lorazepam is first-line, and a test dose often helps quickly. ECT is used if lorazepam fails, in malignant catatonia, or when life is at risk. Antipsychotics are avoided early. Complications are dehydration, clots, pneumonia and death.
:::

## 5.2 Viva rapid-fire [core]
:::viva
DSM-5-TR schizophrenia criterion A? :: Two or more of five for a month, one being delusions, hallucinations or disorganised speech.
Total duration for schizophrenia (DSM-5-TR)? :: At least 6 months.
Schizophreniform duration? :: 1 month to under 6 months.
Brief psychotic disorder duration? :: At least 1 day, under 1 month, with full recovery.
Delusional disorder duration (DSM-5-TR)? :: At least 1 month.
Schizoaffective key rule? :: Psychosis for 2 weeks or more without mood episodes, mood episodes for most of the illness.
Lifetime prevalence of schizophrenia? :: About 0.3 to 0.7%.
Suicide rate in schizophrenia? :: About 5 to 6% die by suicide.
Twin heritability? :: About 80%.
Risk with one affected parent? :: About 10%.
Three components of expressed emotion? :: Critical comments, hostility, emotional over-involvement.
D2 occupancy for response? :: About 65%.
Order of EPS onset? :: Acute dystonia, akathisia, parkinsonism, tardive dyskinesia.
NMS features? :: Fever, rigidity, altered consciousness, autonomic instability, raised CK.
Definition of treatment-resistant schizophrenia? :: Failure of two adequate antipsychotic trials with confirmed adherence.
Which antipsychotic reduces suicidal behaviour? :: Clozapine.
Effect of smoking on clozapine? :: Lowers levels via CYP1A2 induction.
First non-D2 schizophrenia medicine approved in the US? :: Xanomeline-trospium (2024).
Number of catatonia signs needed in DSM-5-TR? :: Three of 12.
First-line treatment for catatonia? :: Lorazepam; ECT if it fails.
What is aberrant salience? :: Dopamine-driven misattribution of significance to irrelevant stimuli.
ICD-11 schizophrenia duration? :: At least 1 month.
What is ICD-11 acute and transient psychotic disorder? :: Sudden, polymorphic psychosis remitting within about 3 months.
Number of loci in the 2022 schizophrenia GWAS? :: 287.
:::

${qa}
## 5.6 Module test [core]
Answer every question before looking back. Your best score is saved.

:::mcq
Q: A 24-year-old has had persecutory delusions and third-person voices for 8 months with marked decline. No mood episodes or substance use. Diagnosis:
- Schizophreniform disorder
- *Schizophrenia
- Delusional disorder
- Brief psychotic disorder
> Eight months is over 6, with two core symptoms and a clear decline, so it is schizophrenia. Schizophreniform disorder ends before 6 months. Delusional disorder does not have prominent voices. Brief psychotic disorder ends before 1 month.

Q: A woman develops sudden psychosis after her husband's death, lasting 12 days, with complete recovery. Diagnosis:
- Schizophrenia, first episode, in remission
- Schizophreniform disorder of short duration
- *Brief psychotic disorder with marked stressor
- Adjustment disorder with disturbed behaviour
> Twelve days with complete recovery after a loss is brief psychotic disorder with marked stressor. Schizophrenia and schizophreniform disorder last longer. Adjustment disorder does not include psychosis.

Q: A 50-year-old has believed for two years that his wife is unfaithful; otherwise he works and behaves normally. Diagnosis:
- Schizophrenia, paranoid
- *Delusional disorder, jealous type
- OCD with jealous thoughts
- Paranoid personality disorder
> One fixed jealous belief with normal work and behaviour is delusional disorder, jealous type. Schizophrenia would bring other symptoms and decline. In OCD the person doubts the thought and resists it. Paranoid personality disorder is lifelong mistrust without a fixed delusion.

Q: Psychotic symptoms that occur only during manic episodes indicate:
- Schizoaffective disorder, bipolar type
- *Bipolar I disorder with psychotic features
- Schizophrenia with raised mood
- Delusional disorder, grandiose type
> Psychosis only during manic episodes is bipolar I disorder with psychotic features. Schizoaffective disorder needs 2 weeks of psychosis without a mood episode. Schizophrenia and delusional disorder are not tied to mania.

Q: Which is a negative symptom?
- Thought broadcasting
- *Avolition
- Running commentary
- Flight of ideas
> Avolition is loss of drive, so it is negative. Thought broadcasting and running commentary are positive symptoms. Flight of ideas is fast, linked thinking in mania.

Q: Which red flag most suggests anti-NMDA receptor encephalitis?
- Gradual withdrawal over a year, with falling marks and a loss of interest in friends
- *Psychosis with seizures, orofacial dyskinesias and autonomic instability in a young woman
- Persecutory delusions in clear consciousness, held firmly for more than six months
- Family history of schizophrenia in a parent and in a brother, both on treatment
> Fits, face and mouth movements and unstable pulse or pressure in a young woman need an urgent work-up. Gradual withdrawal, persecutory delusions in clear consciousness and a family history of schizophrenia fit a primary illness.

Q: The most replicated dopamine finding in schizophrenia is:
- More D2 receptors in cortex, above all in the areas used for planning
- *Increased presynaptic dopamine synthesis and release capacity in the striatum
- Low dopamine everywhere, in the cortex and in the striatum alike
- No dopamine differences between patients and healthy people on scans
> The nerve endings make and release more dopamine, mainly in the associative striatum. More D2 receptors in cortex is not the finding. Low dopamine everywhere is false. "No dopamine differences" goes against many scan studies.

Q: NMDA receptor antagonists such as ketamine:
- Cure schizophrenia when they are given as a single dose
- *Produce positive, negative and cognitive symptoms in healthy people
- Only cause sedation, with no change in thought or senses
- Have no psychiatric effects at the doses used in studies
> They produce all three groups of symptoms in healthy people, which is the basis of the glutamate hypothesis. They do not cure schizophrenia. They do not only cause sedation, and they clearly have psychiatric effects.

Q: Raised prolactin on risperidone is due to D2 blockade in the:
- Mesolimbic pathway
- Nigrostriatal pathway
- *Tuberoinfundibular pathway
- Mesocortical pathway
> Dopamine in the tuberoinfundibular pathway holds prolactin down, and blocking D2 there releases it. The mesolimbic pathway concerns reward and positive symptoms, the nigrostriatal movement, the mesocortical thinking and drive.

Q: EPS become likely above about what D2 occupancy?
- 40%
- 55%
- *78%
- 95%
> EPS become likely above about 78%. At 40% or 55% even a response is less likely. At 95% they would already be expected, so it is not the threshold.

Q: Which antipsychotic is lowest in metabolic risk among these?
- Olanzapine
- Clozapine
- *Aripiprazole
- Quetiapine
> Aripiprazole has the lowest risk here. Olanzapine and clozapine have the highest. Quetiapine lies between.

Q: Restlessness with an urge to keep moving two weeks after starting an antipsychotic is:
- Tardive dyskinesia
- *Akathisia
- Acute dystonia
- NMS
> An urge to keep moving two weeks after starting is akathisia, often mistaken for agitation. Tardive dyskinesia comes after months to years. Acute dystonia is a painful spasm. NMS brings fever and stiffness.

Q: Which is TRUE of clozapine?
- It is first-line in all first episodes, because it is the most effective of all the medicines
- *It is indicated after two failed adequate antipsychotic trials and reduces suicidal behaviour
- It needs no monitoring after the first week, if the patient feels well on the same dose
- It causes marked EPS, so it is given together with trihexyphenidyl from the first day
> It is used after two failed adequate trials and reduces suicidal behaviour. It is not first-line in all first episodes. It does need monitoring, above all of blood counts. Marked EPS is not its problem.

Q: A patient on clozapine stops smoking on admission. The likely result is:
- Lower levels and relapse in some weeks
- *Rising clozapine levels with toxicity risk
- No change, since smoke has no effect on it
- Agranulocytosis within the first few days
> Without smoke the enzyme CYP1A2 slows and the level rises, so the doctor checks levels and lowers the dose. Lower levels happen when a person starts smoking. "No change" is wrong. Agranulocytosis is not caused by stopping smoking.

Q: High expressed emotion in a family most increases the risk of:
- Remission
- *Relapse
- Catatonia
- Tardive dyskinesia
> It roughly doubles relapse, and family intervention reduces it. Remission becomes less likely, not more. Catatonia and tardive dyskinesia are not caused by family criticism.

Q: In people at clinical high risk for psychosis, recommended first-line care is:
- Antipsychotics for all, to prevent the illness
- *Monitoring, CBT and treatment of comorbid problems
- ECT in a short course, before symptoms grow
- Discharge, since there is no illness to treat yet
> Most never become psychotic, so review, CBT and care of other problems come first. Antipsychotics for all would harm many. ECT has no place here. Discharge leaves them without help if things worsen.

Q: The goal of CBT for psychosis with voices is often to:
- Prove the voices do not exist, by checking the room together each time
- *Reduce distress by changing beliefs about the voices' power and intent
- Replace all medicine, once the person has learned how to answer back
- Induce more voices, so that the person gets used to hearing them
> Beliefs about the voice's power and intent drive the distress. To prove the voices do not exist would start an argument. It works alongside medicine and does not replace all medicine. It never aims to induce more voices.

Q: Xanomeline-trospium works mainly by:
- D2 antagonism in the striatum
- *Muscarinic M1 and M4 agonism in the brain
- Serotonin reuptake inhibition
- GABA-A modulation, as with sedatives
> It switches on M1 and M4 in the brain, while trospium blocks the effects in the body. It has no D2 antagonism. Serotonin reuptake inhibition belongs to SSRIs. GABA-A modulation belongs to benzodiazepines.

Q: Which TAAR1 agonist failed in Phase 3?
- Pimavanserin
- *Ulotaront
- Cariprazine
- Lurasidone
> Ulotaront failed in Phase 3 in 2023. Pimavanserin is a 5-HT2A inverse agonist. Cariprazine is a D3-preferring partial agonist. Lurasidone blocks D2 and 5-HT2A.

Q: Higher C4A expression has been linked to schizophrenia through:
- Dopamine synthesis
- *Increased synaptic pruning
- Serotonin depletion
- Thyroid dysfunction
> C4A tags synapses, and microglia then remove them, so more C4A may mean more pruning. The link is not through dopamine synthesis, serotonin depletion or thyroid dysfunction.

Q: In DSM-5-TR, catatonia requires:
- One sign at least
- *Three of 12 signs
- Five of 14 signs
- Stupor only
> Three of 12 signs are needed. One sign is not enough. "Five of 14" is not a rule in DSM-5-TR. Stupor only is a single sign.

Q: Malignant catatonia is best treated urgently with:
- Haloperidol by injection, repeated every hour
- *ECT (with benzodiazepines and supportive care)
- Watchful waiting with fluids for the first week
- An SSRI at a low dose, raised slowly over weeks
> ECT acts fast and saves lives, with benzodiazepines and body care alongside. Haloperidol can worsen it. Watchful waiting risks death. An SSRI is far too slow.

Q: ICD-11 differs from DSM-5-TR for schizophrenia by:
- Keeping paranoid and hebephrenic subtypes, and adding a new one for the young
- *Requiring 1 month of symptoms and using symptom specifiers instead of subtypes
- Requiring 2 years of symptoms, with at least one long period in hospital
- Excluding negative symptoms, and counting only the delusions and voices
> ICD-11 asks for 1 month and uses symptom specifiers. The paranoid and hebephrenic subtypes were removed, not kept. It does not require 2 years. Negative symptoms are included, not excluded.

Q: In HiTOP, negative symptoms load mainly on:
- Internalising
- *Detachment
- Disinhibition
- Somatoform
> Negative symptoms load on detachment, positive ones on thought disorder. Internalising holds anxiety and depression. Disinhibition holds impulsive problems. Somatoform holds bodily distress.

Q: Life expectancy in schizophrenia is reduced by roughly:
- 1 to 2 years, mostly from accidents
- *About 15 years, mostly from physical illness
- 40 years, mostly from suicide
- Not at all, if medicine is taken
> About 15 years are lost, mostly to physical illness, so body care is part of treatment. One to 2 years is far too low and 40 years too high. "Not at all" ignores a real gap.

Q: The COPSI trial in India showed that:
- Hospital care alone is best, and care from lay workers at home adds nothing to it
- *Community care by trained lay workers added to usual care modestly improved outcomes
- Faith healing is effective when it is given along with visits to a health centre
- Medicine is unnecessary when a trained lay worker visits the family every week
> Lay workers added to usual care brought modest gains. Hospital care alone was the comparison and did less well. The trial did not test faith healing. Medicine remained part of care for everyone.
:::
`;
