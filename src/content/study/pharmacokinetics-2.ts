/* Module · pharmacokinetics, Part V (Advanced). Original text written for VIBHA School of Psychology. */
export const advanced = String.raw`

# Part V · Advanced: receptor theory, signalling, non-linear kinetics and genes

## 5.1 Receptor theory: affinity, efficacy and the shape of the curve [core][advanced]
In 0.4 a medicine was a key in a lock. Now measure it: how tightly does the key hold, how far does it turn, and how many locks must be turned before the door opens?

### Holding is not the same as turning
Two properties decide what a medicine does at its receptor.

- [[Affinity = how tightly a medicine holds on to its receptor]] is the grip.
- **Efficacy**, also called [[intrinsic activity = how strongly a medicine switches on a receptor once it is bound]], is the turn. It is high for a full agonist, middle for a partial agonist, zero for an antagonist and negative for an inverse agonist.

They do not go together. Aripiprazole grips the D2 receptor more tightly than dopamine itself, but turns it only a little. So it pushes dopamine out and leaves a small, steady signal.

### Putting a number on the grip
:::define Kd
The dissociation constant: the concentration at which half of the receptors are occupied. A **low** Kd means a **tight** grip.
:::

Laboratories often report **Ki**, a similar number measured by letting two medicines compete.

How many receptors are taken at any concentration C? One small formula tells you:

**Occupancy = C ÷ (C + Kd)**

[[Occupancy = the share of receptors that have a medicine sitting on them]] climbs fast at first and then hardly at all.

### Do the sum yourself
:::widget receptor
{"receptor": "GABA-A", "title": "Allosteric is not the same as agonist", "caption": "All of them sit in the main lock. A benzodiazepine is different: it binds a separate site and only turns up the effect of GABA that is already there. With no GABA it does little, which is one reason benzodiazepines alone rarely stop breathing, while barbiturates, which can open the channel directly at high doses, can."}
:::

This is why pushing a dose far above the usual range adds little benefit. The good target is nearly full, while the medicine starts to land on other targets and brings new side effects. For real medicines, see [[occupancy and the logic of dosing -> medicine-profiles/3.1]].

### Reading a dose-response curve
Four words describe every curve. Find each one before you play.

| Word | What it means | On the curve |
|---|---|---|
| EC50 | The concentration that gives half of the greatest effect | Position: further left is more potent |
| Emax | The greatest effect | Height |
| Hill slope | How quickly the effect grows | Steepness |
| Therapeutic index | Harmful dose ÷ helpful dose | The gap between two curves |

:::widget curve
{"kind": "dose-response", "title": "Read potency, efficacy and partial agonism off the curve", "caption": "A partial agonist's curve plateaus lower however high the dose. With a full agonist on top, the partial agonist pulls the full agonist's effect down towards its own ceiling, which is how aripiprazole lowers excessive dopamine signalling.", "show": "partial"}
:::

### Spare receptors
In some tissues a full agonist needs only a small share of the receptors to reach the greatest effect. The rest are [[spare receptors = receptors beyond the number needed for the greatest effect]]. A shop with ten counters and three customers has seven to spare.

This **reserve** changes what a partial agonist does.

- **Large reserve**: even weak turns add up. The partial agonist looks almost like a full one.
- **Small reserve**: weak turns are not enough. It mostly blocks the stronger key.

So the same tablet can act differently in two places. Aripiprazole may act more like an agonist at the brake receptors on the dopamine cell itself, where the reserve is large. It acts more like a blocker on the receiving cell in an overactive circuit. Illness and long treatment change the number of receptors, and so change this balance.

### Receptors that whisper by themselves
Some receptors send a small signal although nothing is bound. This is [[constitutive activity = a small signal that a receptor sends with nothing bound to it]]. Start with nothing bound, and see which key lowers the signal below that.

:::widget receptor
{"receptor": "D2", "title": "Constitutive activity and inverse agonism", "caption": "Start with Nothing bound: the bar shows a small resting signal, because some receptors are active on their own (constitutive activity). An antagonist leaves this resting signal unchanged; an inverse agonist pushes it down. Many drugs called antagonists are, in laboratory systems, actually inverse agonists, including several antipsychotics at D2 and 5-HT2A and many antihistamines at H1."}
:::

**Pimavanserin**, an inverse agonist at the 5-HT2A receptor, is used in the US for psychosis in Parkinson's disease. It does not block dopamine, so it does not worsen movement.

:::deeper One receptor, two messages
A receptor can pass its signal down more than one road inside the cell, for example through G proteins or through a protein called beta-arrestin. Some agonists favour one road. This is called functional selectivity, or biased agonism. Chemists hope to keep the helpful road and close the harmful one, above all for opioid and dopamine receptors. So far it has promised more than it has delivered.
:::

### A second lock on the same door
An [[allosteric = acting at a different place on the receptor from the natural messenger]] medicine does not use the main keyhole.

- A **positive** allosteric modulator (PAM) turns the messenger up, as benzodiazepines and neurosteroids do at GABA-A.
- A **negative** one (NAM) turns it down.

:::widget worked
{"title": "Occupancy arithmetic", "steps": [{"q": "A drug has a Kd of 2 nM. What fraction of receptors does a free concentration of 2 nM occupy?", "a": "C ÷ (C + Kd) = 2 ÷ 4 = **50%**."}, {"q": "At 18 nM?", "a": "18 ÷ 20 = **90%**. Nine times the concentration gave only 40 more percentage points."}, {"q": "At 198 nM?", "a": "198 ÷ 200 = **99%**. Above about 90%, enormous increases give tiny gains."}], "yourTurn": [{"q": "What concentration gives 80% occupancy for a drug with Kd 5 nM?", "a": "0.8 = C ÷ (C + 5), so C = 20 nM (four times Kd)."}], "caption": "The keys in this picture sit in the main lock. A benzodiazepine is different: it binds a separate site and only turns up the effect of GABA that is already there. With no GABA it does little. That is one reason why benzodiazepines alone rarely stop breathing, while barbiturates, which can open the channel directly at high doses, can."}
:::

:::recall
1. Define affinity and efficacy. || How strongly a drug binds (Kd); what the bound drug does to the receptor (intrinsic activity).
2. What fraction of receptors is occupied at a concentration equal to Kd? || Half.
3. What are spare receptors? || Receptors beyond those needed for a full agonist's maximal effect.
4. How does an allosteric modulator differ from an orthosteric agonist? || It binds a different site and changes the messenger's effect rather than acting alone.
:::

:::mcq
Q: In a tissue with a large receptor reserve, a partial agonist is most likely to:
- Act as if it were an inverse agonist
- *Produce an effect close to a full agonist
- Have no effect at any safe dose
- Block all of the receptors permanently
> With a large reserve even weak turns add up, so the effect comes close to that of a full agonist. It does not become an inverse agonist, since it still switches the receptor on. "No effect" is wrong where reserve is large. It does not block receptors for good.
:::

## 5.2 Targets and signalling: from receptor to gene [core][advanced]
The key has turned. What happens inside the cell? The answer explains two things patients always ask about: why the medicine takes weeks, and why stopping hurts.

### Five families of target
Read the speed column. A gate opens in a thousandth of a second. A new protein takes days.

{rows}
| Target | What it does | Speed | Examples |
|---|---|---|---|
| Channel opened by a messenger | Opens a gate | Thousandths of a second | GABA-A, NMDA, 5-HT3, nicotinic |
| [[G protein-coupled receptor = a receptor that passes its signal to a helper protein inside the cell]] | Starts a chain inside | Seconds to minutes | D2, 5-HT1A, 5-HT2A, H1, opioid |
| [[Transporter = a pump that moves a messenger across a cell wall]] | Takes the messenger back | All the time | SERT, NET, DAT; VMAT2 (valbenazine) |
| Enzyme | Builds or breaks a molecule | All the time | MAO, acetylcholinesterase, IMPase, GSK-3 |
| Channel opened by voltage | Shapes firing | Thousandths of a second | Sodium (lamotrigine), calcium (pregabalin) |

### Two targets that are not receptors
Find the pump and the enzyme in the picture. An SSRI jams the pump. An MAOI stops the enzyme. Neither medicine touches a receptor, and yet both change what receptors hear, because more messenger stays in the gap.

This is also why the two are so dangerous together. One stops the messenger from being taken back, and the other stops it from being broken down.

:::widget synapse
{"drug": "maoi", "caption": "Two non-receptor targets in one picture: the pump (transporter) that SSRIs block, and the enzyme (MAO) that MAOIs block. Neither drug touches a receptor directly, yet both change receptor signalling downstream."}
:::

### Three routes of the G protein
A [[second messenger = a small molecule inside the cell that carries the signal onward from the receptor]] takes the news inwards. Which one depends on the G protein.

| G protein | What it does | Receptors |
|---|---|---|
| **Gs** | Raises cyclic AMP | D1, 5-HT4, 5-HT6, 5-HT7, beta |
| **Gi** | Lowers cyclic AMP; opens potassium gates | D2, D3, D4, 5-HT1A, alpha-2, mu opioid, M2, M4 |
| **Gq** | Raises IP3, DAG and calcium | 5-HT2A, 5-HT2C, alpha-1, H1, M1, M3 |

To remember: **s** stimulates, **i** inhibits, and **q** is the calcium one. The Gq road is the one lithium quietens, as you saw in [[the inositol story -> stabilisers/5.1]].

See the parts in place.

:::widget figure
{"id": "gpcr-scene"}
:::

### From the surface to the genes
Follow one signal all the way in. Notice where the time goes: not at the start, but at the end.

:::widget flow
{"title": "From a receptor at the surface to a change in the nucleus", "layout": "chain", "nodes": [{"id": "g1", "label": "Messenger binds a G protein-coupled receptor", "detail": "For example serotonin at 5-HT1A, or dopamine at D2."}, {"id": "g2", "label": "G protein switches on", "detail": "The receptor swaps GDP for GTP on the G protein, which splits and acts on enzymes or channels."}, {"id": "g3", "label": "Second messengers change", "detail": "Cyclic AMP, calcium, IP3 or DAG levels rise or fall."}, {"id": "g4", "label": "Kinases act", "detail": "Protein kinase A, C and others add phosphate groups to target proteins."}, {"id": "g5", "label": "Transcription factors move", "detail": "CREB and others enter the nucleus and switch genes on or off, such as BDNF."}, {"id": "g6", "label": "The neuron changes over days", "detail": "New receptors, new synapses, changed sensitivity: the slow adaptations behind many medicines' delayed effects and their withdrawal syndromes."}], "caption": "The early steps take seconds; the last ones take days to weeks. That gap explains why many psychiatric medicines take time."}
:::

### Why the first day is not the cure
An SSRI jams the pump on the first day. If that alone lifted mood, people would be well by evening. Watch what changes at once, and then think of what has not changed yet.

:::widget release
{"transmitter": "serotonin", "title": "The first dose changes the synapse at once", "caption": "Pick SSRI: within hours serotonin stays longer in the gap. Yet mood takes weeks to lift. The brain answers the extra serotonin by making its own brake receptors less sensitive and by changing which genes are read. That slow change, not the first one you see here, goes along with recovery."}
:::

So the first tablet starts a process. When a patient says after four days, "It is not working," you can say, "The medicine has arrived. Your brain has only begun to answer."

### The brain pushes back
A cell tries to keep things as they were. It has three ways to do so.

{rows}
| Change | What happens | How long | Example |
|---|---|---|---|
| [[Desensitisation = a receptor answering less although it is still there]] | The receptor is unplugged from its G protein | Seconds to hours | Nausea on an SSRI fades |
| [[Down-regulation = a cell keeping fewer receptors on its surface]] | Fewer receptors after too much signal | Days to weeks | 5-HT1A brake receptors on an SSRI |
| [[Up-regulation = a cell putting more receptors on its surface]] | More receptors after a long block | Weeks to months | D2 receptors on an antipsychotic |

Now stop the medicine suddenly. The changes are still there, and nothing holds them. That is **withdrawal**, or, after an antipsychotic, a rebound of psychosis or movements. The slow part must be given time to change back, which is why doses are reduced slowly.

:::recall
1. Name the four main types of drug target. || Receptors (ion channel and G protein-coupled), transporters, enzymes, voltage-gated channels.
2. Which G protein does D2 use, and what does it do? || Gi; lowers cyclic AMP.
3. Which G protein do 5-HT2A, alpha-1 and H1 use? || Gq.
4. What is up-regulation, with an example? || More receptors after chronic blockade; D2 supersensitivity on antipsychotics.
:::

:::mcq
Q: Ketamine acts faster than SSRIs partly because its target is:
- A transporter, which answers faster than any receptor and quickly triggers new growth
- *A ligand-gated ion channel (NMDA), acting in milliseconds and triggering rapid plasticity
- An enzyme in the liver, which turns it at once into several active products
- A Gs receptor, acting in milliseconds through a second messenger inside the cell
> NMDA is a gate opened by a messenger. It answers in thousandths of a second and quickly sets off new growth. It is not a transporter; that is the target of SSRIs, which work slowly. It is not an enzyme in the liver that makes active products. It is not a Gs receptor, and second messengers inside the cell are slower.
:::

## 5.3 Non-linear kinetics and compartments [core][advanced]
The formulas in 1.4 had a hidden promise: double the dose, double the level. Most medicines keep it. This section is about those that do not.

### Same share, or same amount?
- [[First-order elimination = a constant share of the medicine leaves in each hour]]. The more there is, the more leaves. The half-life stays the same. Most medicines behave like this.
- [[Zero-order elimination = a constant amount of the medicine leaves in each hour, however much there is]]. The machines are all busy, so extra medicine must wait in a queue.

Think of a ticket counter that serves 20 people an hour. If 10 come, all are served. If 100 come, still only 20 are served, and the queue grows.

:::widget compare
{"title": "Linear and saturated elimination", "a": {"label": "First-order (linear)", "points": ["A fixed fraction removed each hour", "Constant half-life", "Double the dose, double the level", "Steady state after 4 to 5 half-lives", "Most medicines at usual doses"], "summary": "Predictable: dose changes give proportional level changes."}, "b": {"label": "Zero-order or saturable", "points": ["A fixed amount removed each hour", "Half-life grows as levels rise", "A small dose rise can cause a big level rise", "Steady state may take much longer or never settle", "Alcohol, phenytoin; partly paroxetine, fluoxetine and high-level clozapine"], "summary": "Unpredictable at higher doses: change slowly and measure levels where possible."}, "caption": "Which pattern explains why one extra drink at the end of an evening raises blood alcohol so much?"}
:::

### Medicines that bend the rule
- **Alcohol and phenytoin**: the enzyme is soon full. A small rise in dose gives a big rise in level.
- **Paroxetine and fluoxetine** block CYP2D6, the enzyme that clears them. So the level rises more than the dose does.
- **Valproate**: its seats on albumin fill up, so the **free** share rises at high doses.
- **Clozapine**: the enzymes can fill up at high levels. The last small increase may be the one that causes a fit.

The practical rule for all of them: smaller steps at the top of the range, and a level where there is a test.

### Why diazepam wears off so soon
Here is a puzzle. Diazepam has a half-life of more than a day. Yet one dose calms for only a few hours. Why?

First the medicine floods the blood and the organs with much blood flow, **the brain** among them. This is the [[central compartment = the blood and the organs with rich blood flow, reached first by a medicine]]. Then it drifts into fat and muscle, the [[peripheral compartment = fat, muscle and other tissue that a medicine reaches slowly]]. The brain empties, though the medicine is still in the body. This move is [[redistribution = a medicine moving from the brain into fat and muscle, so its effect ends before it leaves the body]].

In the curve, the steep first fall is mostly this move. The long tail is true leaving.

:::widget link
{"figure": "pk-single-dose", "title": "One dose, drawn as a curve", "note": "Look at the fall after the peak. For diazepam the steep early part is medicine moving into fat, not leaving the body."}
:::

### What happens on day ten
Give diazepam every day and the fat fills. Now there is nowhere left to move to. The long half-life takes over, the medicine piles up, and an older person is sleepy all day.

**Lorazepam** dissolves less in fat. It enters the brain a little more slowly, but one dose lasts longer there. That is why it is often preferred into a vein for a long fit.

So half-life alone does not tell you how long **one** dose works. For a single dose, ask how fast it moves into fat. For daily doses, ask the half-life.

### Slow in, slow out: the depot
Usually getting in is quick and getting out is slow. With a depot it is the reverse. The medicine seeps out of the muscle so slowly that this seeping sets the pace of everything. This is [[flip-flop kinetics = the rule that when a medicine is absorbed more slowly than it leaves, absorption sets the half-life]].

:::widget journey
{"drug": "Aripiprazole monthly injection", "target": "dopamine D2 receptors, as a partial agonist", "route": "depot", "notes": {"muscle": "Tiny crystals sit in the muscle and dissolve slowly over weeks. This slow release, not the liver, sets how long it lasts.", "slow": "Because release is slower than elimination, the apparent half-life is the release half-life: flip-flop kinetics. Steady state takes months.", "liver": "Once in the blood it is cleared by CYP2D6 and CYP3A4 as usual, so strong inhibitors still mean a dose change."}, "caption": "This is why oral cover is given at the start, and why a missed injection does not cause an immediate drop."}
:::

So steady state takes four to five half-lives of the **seeping**, which means months. A change of dose shows late. A side effect fades late too. Tell the patient both.

:::recall
1. Contrast first-order and zero-order elimination. || A constant fraction versus a constant amount removed per unit time.
2. Name two psychiatric drugs with self-limiting (non-linear) kinetics. || Paroxetine and fluoxetine (also valproate binding, high-level clozapine).
3. Why does a single dose of diazepam wear off quickly? || Redistribution from brain into fat, not elimination.
4. What is flip-flop kinetics? || Slow absorption sets the apparent half-life.
:::

:::mcq
Q: Paroxetine 40 mg gives more than twice the level of 20 mg mainly because:
- It is better absorbed at higher doses
- *It inhibits its own CYP2D6 metabolism
- It has a small volume of distribution
- It is renally cleared
> Paroxetine blocks CYP2D6, the enzyme that clears it, so more of it holds itself back at higher doses. It is not better absorbed at higher doses. Its volume of distribution is large, not small. The liver clears it, not mainly the kidneys.
:::

## 5.4 Interactions at depth [core][advanced]
You can now predict most mixtures without a list. Ask two questions. Does one medicine change the **level** of the other? Do both push the **same lever**? The second kind kills more often, and no blood level will show it.

### Six ways to change a level
{rows}
| How | What happens | Example |
|---|---|---|
| A blocker that lets go | It competes for the enzyme; the effect ends when it leaves | Fluvoxamine at CYP1A2 |
| A blocker that never lets go | It destroys the enzyme; the effect ends when new enzyme is built | Paroxetine at CYP2D6, clarithromycin at CYP3A4 |
| A builder | More enzyme is made | Rifampicin, carbamazepine, smoke |
| A pump is changed | More or less gets in | Verapamil and ketoconazole at P-glycoprotein |
| Pushed off its protein | A short rise of the free part, unless clearance also falls | Valproate and phenytoin |
| The kidneys hold on | Less leaves | Thiazides, NSAIDs and ACE inhibitors with lithium |

### The blocker that destroys
Paroxetine is changed by CYP2D6 into a form that sticks to the enzyme for good. This is [[mechanism-based inhibition = a blocker that destroys the enzyme, so the effect lasts until new enzyme is made]].

What does it mean for a patient? Suppose paroxetine is stopped on Monday. On Friday it may be almost gone from the blood, but the enzyme is still being rebuilt. A tricyclic started on Friday can still climb too high.

### How a builder gives its order
An inducer does not touch the enzyme. It enters the liver cell and switches on a [[nuclear receptor = a protein in the cell that switches genes on when a certain substance binds to it]].

- **PXR**, and its partner CAR: rifampicin, carbamazepine, phenytoin, St John's wort. The result is more CYP3A4 and more P-glycoprotein.
- **AhR**: the tar in smoke. The result is more CYP1A2.

New enzyme must be read from the gene and built, so it comes slowly and goes slowly.

### Two pushes on one lever
Now the second kind: two medicines that push the same lever. The level of each may be perfectly normal. In the picture, first choose the medicine that stops the enzyme, and watch the stores fill. Then imagine a second one that empties the stores all at once.

:::widget release
{"transmitter": "noradrenaline", "title": "Two pushes on the same synapse", "caption": "Pick MAOI: noradrenaline stores fill because the enzyme no longer breaks it down. Now imagine adding Amphetamine (or a decongestant, or tyramine from food): the pump reverses and those full stores are dumped into the gap at once. Each drug alone is manageable; together they can cause a hypertensive crisis. Most dangerous interactions are two drugs pushing the same lever."}
:::

### Levers that should never be pushed twice
For each row, ask your patient about the tablets in the middle column **by name**. Many are bought without a prescription.

{rows}
| Lever | Dangerous company | Risk |
|---|---|---|
| Serotonin | SSRI or SNRI with an MAOI, tramadol, linezolid, dextromethorphan; more rarely a triptan | [[Serotonin syndrome -> antidepressants/3.1]] |
| Breathing | Benzodiazepine, opioid, pregabalin or gabapentin, alcohol | Breathing stops |
| Heart rhythm (QT) | Citalopram, haloperidol, ziprasidone with methadone, ondansetron, some antibiotics and antimalarials; low potassium | [[Torsades de pointes = a dangerous fast heart rhythm that can follow a long QT interval]] |

{rows}
| Lever | Dangerous company | Risk |
|---|---|---|
| Acetylcholine blocked | Tricyclic, antihistamine, trihexyphenidyl, oxybutynin, clozapine, olanzapine | Delirium, no urine, a gut that stops |
| Bleeding | SSRI with an NSAID, aspirin or a blood thinner | Bleeding in the stomach and elsewhere |
| Fits | Bupropion, clozapine, tramadol, a high-dose tricyclic; alcohol withdrawal | Seizures |

### Mr D'Mello's heart tracing
:::widget decide
{"scene": "Mr D'Mello, 59, in Mangaluru, has schizophrenia on haloperidol 10 mg and depression on citalopram 40 mg. He is admitted with malaria and gets an antimalarial known to prolong QT, plus ondansetron for vomiting. Potassium is 3.1 mmol/L. His ECG shows a QTc of 520 ms.", "ask": "What is the best response?", "choices": [{"label": "Continue all medicines and repeat the ECG next week", "verdict": "harm", "outcome": "On the second night he develops torsades de pointes.", "why": "Four QT-prolonging drugs plus low potassium and a QTc above 500 ms is high risk."}, {"label": "Treat it as a QT emergency: cardiac monitoring, correct potassium and magnesium, replace ondansetron, reduce or hold citalopram and haloperidol (with an antipsychotic of lower QT risk if needed), choose the antimalarial with the physicians, and repeat the ECG", "verdict": "best", "outcome": "His QTc falls below 470 ms within days. He completes malaria treatment and is moved to aripiprazole and sertraline.", "why": "Pharmacodynamic stacking is managed by removing what you can, correcting electrolytes and monitoring."}, {"label": "Stop only the antimalarial", "verdict": "harm", "outcome": "His malaria worsens and his QT stays long.", "why": "The life-saving drug is the last to remove; the psychiatric drugs and electrolytes can be changed."}]}
:::

:::safety Three questions that save lives
Ask every patient.

- What else do you take, also from the chemist or a vaid?
- Do you drink alcohol?
- Did another doctor start anything new this month?

Pass the answers to the prescriber the same day. A faint, a new confusion or very slow breathing is an emergency.
:::

:::recall
1. What is mechanism-based inhibition, with an example? || Permanent enzyme inactivation lasting until new enzyme is made; paroxetine at CYP2D6.
2. Which nuclear receptor mediates most CYP3A4 induction? || PXR.
3. Name four pharmacodynamic interactions that cause harm. || Serotonergic, QT, anticholinergic, CNS and breathing depression (also bleeding, seizures).
:::

:::mcq
Q: Why does the effect of stopping paroxetine on another drug's CYP2D6 clearance take days to disappear?
- Paroxetine has a very long half-life, so it stays in the blood for weeks
- *Paroxetine permanently inactivates CYP2D6, so recovery needs new enzyme
- CYP2D6 is induced by paroxetine, so extra enzyme must first be lost
- The other drug accumulates in fat and leaks back out for several days
> Paroxetine destroys CYP2D6, so the effect ends only when new enzyme is built. Its half-life is about a day, so a "very long half-life" with weeks in the blood is not the reason. CYP2D6 is hardly induced by anything, so there is no extra enzyme to be lost. A drug that accumulates in fat and leaks out does not explain a blocked enzyme.
:::

:::mcq
Q: Paulo's clozapine level is in the usual range, and so is the level of his tricyclic. He is confused, has not passed urine since morning and his bowels have not moved for five days. How is this possible?
- It is not possible, because normal levels rule out an interaction
- *Both block acetylcholine, so their effects add up at normal levels
- The tricyclic must have made his liver clear clozapine too quickly
- The laboratory must have mixed up his sample with someone else's
> Two medicines that block acetylcholine add up, whatever each level says, and this is an emergency. Normal levels rule out only the kind of interaction that changes a level. Faster clearing would lower clozapine, which does not explain these signs. Blaming the laboratory delays help for a blocked gut and bladder.
:::

## 5.5 Pharmacogenomics in practice [core][advanced]
Two people of the same age and weight take the same dose, and one has ten times the level of the other. Part of the answer is in the genes. [[Pharmacogenomics = the study of how genes change a person's response to medicines]] turns this into something you can use, if you read it with care.

### Four kinds of people
Each person has two copies of the gene for a liver enzyme, one from each parent. A version of a gene is called an [[allele = one version of a gene]]. Together the two copies decide how fast the enzyme works.

- **Poor metaboliser**: the enzyme does not work. Levels are high.
- **Intermediate**: slow.
- **Normal**.
- **Ultrarapid**: extra or extra-fast copies. Levels are low.

One case turns this round. A **prodrug** must be changed by the enzyme before it works. Codeine is one: CYP2D6 turns it into morphine. A poor metaboliser gets little relief. An ultrarapid one can be poisoned by an ordinary dose.

### The activity score for CYP2D6
Every copy of the gene gets points: **1** for normal, **0.25 or 0.5** for weak, **0** for none. An extra copy counts again. Add them up.

| Score | Type |
|---|---|
| 0 | Poor |
| 0.25 to 1 | Intermediate |
| 1.25 to 2.25 | Normal |
| Above 2.25 | Ultrarapid |

The copies have numbers written with a star. One normal copy (star 1) and one dead copy (star 4) make 1 + 0 = 1, an intermediate metaboliser.

For **CYP2C19** the versions numbered 2 and 3 do not work, and number 17 works faster.

### Why this matters in India
In several Indian samples, roughly **one in eight to one in five** people are poor metabolisers for CYP2C19. That is much more than in Europe. Citalopram and escitalopram are cleared by this enzyme, so a standard dose can act like a high one. Poor metabolisers for CYP2D6 are fewer.

You do not need a gene test to use this. If someone has strong side effects at 5 or 10 mg of escitalopram, believe them. It may be their liver, not their nerves.

### What a result changes
{rows}
| Result | Medicines | What is usually done |
|---|---|---|
| CYP2C19 poor | Citalopram, escitalopram, sertraline | Lower dose, or another medicine |
| CYP2C19 ultrarapid | Citalopram, escitalopram | Consider another medicine |
| CYP2D6 poor | Tricyclics, paroxetine, vortioxetine, aripiprazole, brexpiprazole, atomoxetine | Lower dose; aripiprazole about half |
| CYP2D6 ultrarapid | Tricyclics, paroxetine | Another medicine, or dose by level |
| HLA-B*15:02 | Carbamazepine, oxcarbazepine | **Do not give** |
| HLA-A*31:01 | Carbamazepine | Consider avoiding |

The two HLA rows are different in kind. They are not about the level. They are about an immune attack on the skin, explained in [[why a gene decides a rash -> stabilisers/5.4]].

### When a medicine changes your type
Genes stay the same. The enzyme does not. A woman with normal genes who takes bupropion has a blocked CYP2D6. In real life she is a poor metaboliser. This is [[phenoconversion = a medicine or illness making the enzyme behave differently from what the genes predict]].

So never read a gene report without the medicine list. Follow the safe order.

:::widget flow
{"title": "Reading a pharmacogenomic report safely", "layout": "chain", "nodes": [{"id": "r1", "label": "Genotype", "detail": "The report lists the alleles found (for example CYP2C19 *2/*17)."}, {"id": "r2", "label": "Predicted phenotype", "detail": "Alleles are translated into a metaboliser type."}, {"id": "r3", "label": "Check current medicines", "detail": "Strong inhibitors (fluoxetine, paroxetine, bupropion, fluvoxamine, omeprazole) can change the real phenotype: phenoconversion."}, {"id": "r4", "label": "Check the person", "detail": "Age, liver and kidney function, smoking, pregnancy, inflammation."}, {"id": "r5", "label": "Decide the dose or drug", "detail": "Use the result to adjust starting dose and pace, or avoid a mismatched drug. It does not say which medicine will work best."}, {"id": "r6", "label": "Monitor anyway", "detail": "Side effects, response and, where useful, drug levels."}], "caption": "A gene test is one input to a clinical decision, never the decision itself."}
:::

### Rohan's red and green report
:::widget decide
{"scene": "Rohan, 26, in Pune, had an online pharmacogenomic test that labelled sertraline, escitalopram and vortioxetine 'red: do not use' and an expensive brand of desvenlafaxine 'green: best for you'. He has moderate depression and asks you to follow the report. For CYP2C19 he has one normal copy and one that does not work (intermediate). For CYP2D6 both copies are normal.", "ask": "How do you advise?", "choices": [{"label": "Follow the colour coding exactly", "verdict": "ok", "outcome": "Desvenlafaxine helps, but he pays a lot and was told, wrongly, that other options were unsafe.", "why": "The genotype does not make those drugs unsafe; it suggests careful dosing for CYP2C19 substrates."}, {"label": "Explain what the result really means: an intermediate CYP2C19 result supports a lower starting dose and slower increase for escitalopram or sertraline, and no change for vortioxetine. Choose together on the usual grounds, and monitor", "verdict": "best", "outcome": "He starts sertraline at 25 mg, increases slowly, and improves without troublesome side effects.", "why": "Commercial colour codes often overstate gene effects. The useful information is about dose, not about which drug will work."}, {"label": "Ignore the test entirely", "verdict": "ok", "outcome": "He feels dismissed and stops attending.", "why": "The result is partly useful; explaining it builds trust."}]}
:::

A gene test can say **how much** and sometimes **not this one**. It cannot say which medicine will work best.

:::recall
1. What CYP2D6 activity score defines a poor metaboliser? || 0.
2. Which allele increases CYP2C19 activity? || *17.
3. What is phenoconversion? || A medicine (or illness) changing the real metaboliser phenotype from what the genes predict.
4. What can a pharmacogenomic test not tell you? || Which medicine will work best.
:::

:::mcq
Q: A CYP2D6 normal metaboliser on bupropion is started on aripiprazole. The best approach is:
- Use the usual dose, since her genotype is normal and bupropion leaves by CYP2B6
- *Treat her as a poor metaboliser while on bupropion and halve the aripiprazole dose
- Avoid aripiprazole entirely, since no dose of it is safe together with bupropion
- Double the aripiprazole dose, since bupropion will speed up its clearance
> Bupropion blocks CYP2D6, so she behaves like a poor metaboliser, and the aripiprazole dose is halved. The usual dose trusts the genes and forgets the bupropion. There is no need to avoid aripiprazole entirely, since a lower dose is safe. To double the dose would make the level far too high, since bupropion does not speed up its clearance.
:::

## 5.6 From laboratory to clinic: how a medicine earns its place [core][advanced]
A headline says, "New drug halves relapse." A patient brings you the cutting. What should you ask? This section gives you the questions.

### The long road
It often takes more than ten years from the first idea to the chemist's shelf. Put the steps in order.

:::widget timeline
{"prompt": "Put the stages of bringing a new psychiatric medicine to patients in order.", "events": [{"label": "Target identified and molecule designed in the laboratory"}, {"label": "Animal and cell studies of effect and toxicity"}, {"label": "Phase 1: small studies in healthy volunteers for safety and kinetics"}, {"label": "Phase 2: first patient studies to find doses and signals of benefit"}, {"label": "Phase 3: large randomised trials against placebo or an active drug"}, {"label": "Regulatory review and approval (for example the US FDA, or CDSCO in India)"}, {"label": "Phase 4: post-marketing safety monitoring in the real world"}], "why": "Most molecules fail somewhere along this line, often in phase 2 or 3: recent examples are emraclidine and ulotaront in schizophrenia. Rare serious harms, such as clozapine's agranulocytosis, are often first recognised only after approval."}
:::

Healthy volunteers come first, to learn about safety and the level in the blood. Then come a few patients, then many. Harms that hit one person in some thousands are often seen only **after** approval, when very many people take the medicine. So "newly approved" also means "not yet fully known".

### "It doubles the risk"
Compare two true sentences. "Lithium in early pregnancy doubles the risk of a heart defect." "It rises from about 1 in 100 to about 2 in 100."

The first gives the [[relative risk = how many times larger a risk becomes]]. The second gives the [[absolute risk = how many people out of a given number are affected]]. Always ask for the second. A doubled tiny risk is still small, and a doubled common risk is not.

### How big is the benefit?
{rows}
| Measure | What it says | Rough examples |
|---|---|---|
| [[NNT = number needed to treat: how many people must be treated for one extra good result]] | Smaller is better | Antidepressants, response: 6 to 9. Antipsychotics, preventing one relapse in a year: about 3 |
| [[NNH = number needed to harm: how many people must be treated for one extra harm]] | Larger is better | Different for each side effect |
| [[Standardised mean difference = the gap between two groups, measured in units of the usual spread]] | 0 means no gap | Antidepressants against placebo: about 0.3 |

An NNT of 6 does **not** mean that the other five got nothing. Some of them would have improved anyway, and that is what a placebo group shows. The logic behind a fair comparison is in [[the experiment -> research-methods/2.3]].

### Four questions for any headline
1. **Compared with what?** Placebo, or a good treatment at a fair dose?
2. **In whom?** People like the one in front of you?
3. **For how long?** Six weeks says nothing about six years.
4. **Who paid, and what was not published?** Trials with bad results are more often left in the drawer.

### Why India and the US differ
New medicines in India are approved by the [[CDSCO = the Central Drugs Standard Control Organisation, which approves medicines in India]]. Companies apply in different countries at different times, and local trials may be asked for. In late 2026, xanomeline with trospium and zuranolone were approved in the US but not available in India.

India also banned hundreds of fixed mixtures of medicines in 2016 and 2018, because there was no good reason for them. Many psychiatric mixtures are still sold.

So check what is approved **today** and where you work. Do not rely on memory, or on these notes.

### Generic or brand?
A [[generic = a copy of a medicine sold after the original company's rights have ended]] must show [[bioequivalence = proof that a copy gives nearly the same blood levels as the original]]. For most medicines it works as well, and it can be far cheaper. That matters: the best medicine is one the family can pay for every month.

With a narrow safe range, small shifts count. For lithium and for some medicines against fits, keep to one brand, and check the level after a change.

:::recall
1. What is the main purpose of phase 1 trials? || Safety and kinetics in small groups, often healthy volunteers.
2. What does an NNT of 6 mean? || Six people must be treated for one extra person to benefit.
3. Which body approves new medicines in India? || CDSCO.
4. What must a generic show? || Bioequivalence to the original.
:::

:::mcq
Q: A drug doubles the risk of a side effect from 1 in 1000 to 2 in 1000. Which statement is MOST accurate?
- The risk is now high, because it has doubled in every patient
- *The relative risk doubled, but the absolute increase is 1 in 1000
- Everyone will get the side effect if they take it long enough
- The NNH is 2, because 2 in 1000 people now have the side effect
> It rose from 1 to 2 in 1000: the relative risk doubled, but the absolute rise is 1 in 1000. The risk is still low, not high, though it has doubled for the patient. Almost nobody gets it, so "everyone will get it" is wrong, however long they take it. The NNH is 1000, not 2, because 1000 people must be treated for one extra harm.
:::
`;
