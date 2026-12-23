/* Module · pharmacokinetics, exam zone: long answers, viva, Q&A bank and module test. Original text written for VIBHA School of Psychology. */
const exam = String.raw`

# Part VI · Exam zone

## 6.1 Long answer and short notes [core]
A long answer is a skeleton with flesh on it. Learn the skeleton first, then hang one real medicine on each bone. Two skeletons and one finished short note stand below.

### Long answer: the journey of a medicine
Write ADME down the margin, and the headings come by themselves.

:::example Q. Describe the pharmacokinetics of psychotropic drugs, with clinical examples. (15 marks)
1. **Definitions**: pharmacokinetics against pharmacodynamics; ADME.
2. **Absorption**: routes, bioavailability, first pass, food (lurasidone; xanomeline with trospium), slow-release forms, depots.
3. **Distribution**: volume of distribution (lithium against fat-soluble medicines), protein binding (valproate), blood-brain barrier, P-glycoprotein, and the areas outside the barrier.
4. **Metabolism**: Phase I and II. CYP1A2, 2D6, 2C19 and 3A4, each with what it clears, what blocks it and what induces it. Smoking. Blockers are fast, inducers slow.
5. **Excretion and the maths**: clearance, half-life, steady state, loading and maintenance doses.
6. **Levels**: lithium, clozapine, anticonvulsants.
7. **Special groups and genes**: age, pregnancy, liver, kidney; CYP2D6 and CYP2C19.
:::

A good answer gives one patient for each stage. "He stopped smoking and his clozapine rose" is worth more than a third definition.

### Long answer: receptor theory
Draw the curve first. Most of the marks can be written around it.

:::example Q. Explain receptor theory and its relevance to psychopharmacology. (15 marks)
1. **Occupancy theory**: affinity (Kd) and efficacy; occupancy = C ÷ (C + Kd).
2. **Dose-response curve**: potency (EC50), Emax, slope, therapeutic index.
3. **Four actions**: full agonist, partial agonist (aripiprazole), antagonist, inverse agonist (pimavanserin), with constitutive activity.
4. **Spare receptors**: why a partial agonist acts differently in different tissues.
5. **Allosteric modulators**: benzodiazepines and neurosteroids, and their ceiling.
6. **Signals and adaptation**: channels, G proteins, second messengers; desensitisation, down-regulation and up-regulation. Use them to explain delayed benefit, tolerance and withdrawal.
:::

### Short note: therapeutic drug monitoring
Notice the order: what it is, when it helps, when to sample, how to read it.

:::word In an exam answer, write
Therapeutic drug monitoring means measuring drug levels to guide dosing. It is most useful when the range is narrow (lithium), when people vary widely (clozapine, tricyclics), when toxicity can look like illness, or when adherence is uncertain.

Samples are usually troughs taken at steady state, about five half-lives after a change. Lithium is sampled 12 hours after the last dose. The result is read together with the clinical picture, the timing, the formulation and other factors, such as smoking, infection and pregnancy. The patient is treated, not the number.
:::

## 6.2 Viva rapid-fire [core]
Answer aloud, in one breath. If you stumble, open that section again before you go on.

:::viva
Define pharmacokinetics. :: What the body does to a drug: ADME.
Define pharmacodynamics. :: What the drug does to the body.
Define bioavailability. :: The fraction of a dose reaching the circulation unchanged.
What is first-pass metabolism? :: Loss of a swallowed drug in gut wall and liver before it reaches the body.
Half-life formula? :: 0.693 × Vd ÷ clearance.
Time to steady state? :: About 4 to 5 half-lives.
Loading dose formula? :: Target level × Vd ÷ F.
Steady-state level depends on? :: Dosing rate ÷ clearance.
Enzyme induced by smoking? :: CYP1A2.
Strong CYP1A2 inhibitor? :: Fluvoxamine (also ciprofloxacin).
Three strong CYP2D6 inhibitors? :: Fluoxetine, paroxetine, bupropion.
Strong CYP3A4 inducer used for TB? :: Rifampicin.
How long does induction take? :: Weeks, because new enzyme must be made.
What is phenoconversion? :: A medicine changing the metaboliser phenotype from what genes predict.
Brain area outside the barrier raising prolactin? :: Pituitary.
Pump limiting brain entry of paliperidone? :: P-glycoprotein.
Benzodiazepine preferred in liver disease? :: Lorazepam.
Define affinity. :: How tightly a drug binds (Kd).
Define efficacy. :: The maximum effect a drug produces.
Define potency. :: The dose needed for an effect (EC50).
What is an inverse agonist? :: A drug lowering a receptor below its resting activity.
What is a PAM? :: Positive allosteric modulator, such as a benzodiazepine at GABA-A.
G protein for D2? :: Gi.
G protein for 5-HT2A? :: Gq.
Zero-order example? :: Alcohol (also phenytoin).
Why does single-dose diazepam wear off fast? :: Redistribution into fat.
CYP2C19 increased-function allele? :: *17.
CYP2D6 activity score for a poor metaboliser? :: 0.
What does NNT mean? :: Number needed to treat for one extra benefit.
Indian drug regulator? :: CDSCO.
:::
`;

const qa = String.raw`

## 6.3 Q&A bank · Starting [core][starting]

:::qa What is the difference between pharmacokinetics and pharmacodynamics, with an example of each? [starting]
### Short answer
Pharmacokinetics is what the body does to a medicine: taking it in, spreading it, changing it and removing it. Pharmacodynamics is what the medicine does to the body: which target it acts on, and what follows.

| | Example |
|---|---|
| Kinetics | Smoke makes the liver clear clozapine faster, so its level falls |
| Dynamics | Mirtazapine blocks histamine H1 receptors, so people feel sleepy and hungry |

### Why it matters
If a medicine does not work, ask which question is at fault. Perhaps too little reaches the target. Perhaps enough reaches it, but it is the wrong target for this person. The first may need another dose, the second another medicine.
:::

:::qa What happens to a tablet from the moment it is swallowed? [starting]
### Short answer
It dissolves, passes through the gut wall and goes to the liver. What survives enters the blood, spreads, and crosses into the brain if it can. It acts there. Then the liver changes it, and the kidneys or the bile remove it.

### Step by step
1. **Absorption**, mostly in the small intestine.
2. **First pass**: the liver destroys a part.
3. **Distribution**: much of it rides on proteins; the free part enters tissue.
4. **Blood-brain barrier**: only suitable molecules cross.
5. **Action** at the target.
6. **Metabolism and excretion.**
:::

:::qa Why do injections often work faster than tablets? [starting]
### Short answer
An injection goes round the slow gut and the toll at the liver. More medicine reaches the blood, and sooner. Into a vein it is there at once.

### When speed matters
- Severe agitation: lorazepam, or haloperidol with promethazine, into a muscle.
- A long fit: lorazepam into a vein, or midazolam into the nose or cheek when no vein can be found.

### The price
Injections need trained staff and watching. They can hurt or cause sudden muscle spasm, and they cannot be taken back.
:::

:::qa What does half-life tell a patient in everyday terms? [starting]
### Short answer
How often to take the medicine, when it settles at a steady level, and how fast it leaves. It also hints at how rough a sudden stop will be.

### Plain examples
- **Hours** (alprazolam): the effect wears off between doses, and a sudden stop feels bad quickly.
- **About a day** (sertraline): one tablet a day, steady within about a week.
- **Very long** (fluoxetine): one missed dose hardly matters, and it stays for weeks.
:::

:::qa Why do some medicines interact with each other? [starting]
### Short answer
There are two ways. One medicine changes the **level** of the other, by speeding up or slowing down the liver or kidneys. Or both push in the **same direction**, and the effects add up.

### One example of each
- **Level**: fluvoxamine slows the enzyme that clears clozapine, so clozapine builds up.
- **Same direction**: alcohol and a benzodiazepine both press the GABA brake. Together they can stop breathing.
:::

:::qa What is the blood-brain barrier, and why does it matter for psychiatric medicines? [starting]
### Short answer
It is the tightly sealed lining of the brain's blood vessels. It keeps most substances out. A medicine for the mind must be able to cross, usually by being small and dissolving in fat.

### Why it matters
- What cannot cross cannot act in the brain. Sometimes this is useful. Trospium stays outside and blocks the body side effects of xanomeline.
- A few areas lie outside the barrier, such as the pituitary and the vomiting centre. This explains raised prolactin and early nausea.
:::

:::qa What do agonist, antagonist and partial agonist mean? [starting]
### Short answer
An agonist switches a receptor on. An antagonist sits there and blocks it. A partial agonist switches it on only part of the way.

| Type | Example |
|---|---|
| Full agonist | Morphine at opioid receptors |
| Partial agonist | Buprenorphine at opioid receptors, aripiprazole at D2 |
| Antagonist | Naloxone at opioid receptors, haloperidol at D2 |
| Inverse agonist | Pimavanserin at 5-HT2A: pushes below the resting level |
:::

:::qa Why can the same dose suit one person and not another? [starting]
### Short answer
People differ in how much medicine reaches the blood and stays there, and in how sensitive their brain is to it.

### Main reasons
- **Genes**: fast or slow liver enzymes.
- **Age**: slower kidneys and more body fat in older people.
- **Other medicines** that block or build enzymes.
- **Habits**: smoking, alcohol, meals.
- **Illness and pregnancy.**

So "my cousin takes 100 mg and is fine" says nothing about you.
:::

:::qa What is a drug level, and when is it worth measuring? [starting]
### Short answer
It is how much of the medicine is in the blood. It is worth measuring when the safe range is narrow (lithium), when people differ widely (clozapine), when poisoning is suspected, or when nobody is sure that the doses are taken.

### Timing matters
Most samples are taken just before the next dose, once the level is steady. Lithium is taken 12 hours after the last dose. A sample at the wrong hour can frighten or falsely reassure.
:::

:::qa Why are older adults more sensitive to medicines? [starting]
### Short answer
Their kidneys, and often their liver, clear medicines more slowly. They have more fat and less water. They often take many medicines. And their brain reacts more to anything that makes them sleepy or blocks acetylcholine.

### The rule
Start low, go slow, review often, and take away what is not needed.
:::

:::qa What is a generic medicine, and is it the same as the brand? [starting]
### Short answer
A generic holds the same active medicine as the original brand and must give nearly the same blood levels. For most medicines it works the same and costs less.

### The exception
Where the safe range is narrow, as with lithium and some medicines against fits, a small change can matter. So the person keeps to one brand, and the level is checked after a switch.
:::

:::qa What does it mean that a medicine is "potent"? [starting]
### Short answer
Only a small amount is needed. It does **not** mean stronger or better. Haloperidol works in a few milligrams and chlorpromazine needs hundreds, and both can control psychosis.

### For the family
"The number of milligrams cannot be compared between two medicines. 5 mg of one can do as much as 250 mg of another."
:::

:::qa Why do some medicines need to be taken with food and others on an empty stomach? [starting]
### Short answer
Food changes how much of some medicines gets into the blood.

| Medicine | Take it |
|---|---|
| Lurasidone, ziprasidone | With a proper meal |
| Zuranolone | With food that contains fat |
| Xanomeline with trospium | Away from meals |
| Most others | Either way; food may ease nausea |
:::

## 6.4 Q&A bank · Beginner [core][beginner]

:::qa Explain bioavailability and first-pass metabolism with psychiatric examples. [beginner]
### Short answer
Bioavailability is the share of a dose that reaches the blood unchanged. The first pass, in the gut wall and the liver, is a common reason why it is low.

{rows}
| Medicine | Share when swallowed | So |
|---|---|---|
| Ketamine | Low | Nose (esketamine) or vein |
| Asenapine | Very low | Under the tongue only |
| Buprenorphine | Very low | Under the tongue |
| Haloperidol, olanzapine | About 60% | Injected doses are smaller |
| Lithium | High | Tablets work well |
:::

:::qa How do inhibitors and inducers differ in onset, offset and clinical importance? [beginner]
### Short answer
A blocker works within days and usually ends within days. An inducer needs weeks to build up and weeks to fade, because enzyme must be made or lost.

{compare}
| Question | Inhibitor | Inducer |
|---|---|---|
| The other medicine? | Rises | Falls |
| Starts? | Days | Weeks |
| Ends? | Days; longer if it destroys the enzyme | Weeks |
| Example? | Fluvoxamine raises clozapine | Carbamazepine lowers quetiapine |
| Danger? | Poisoning | Relapse |

### The hidden danger
When an inducer **stops**, the other medicine climbs. Someone quits smoking or finishes rifampicin, and the old dose becomes too much.
:::

:::qa How does smoking affect psychiatric medicines, and what should happen when someone stops? [beginner]
### Short answer
Tar in the smoke builds CYP1A2. This lowers clozapine, olanzapine, duloxetine, agomelatine and fluvoxamine. Nicotine does not do this, so gum and patches do not keep the enzyme up. After the last cigarette the levels rise within about a week.

### Plan
- Check a clozapine level before the quit date, if possible.
- The doctor lowers clozapine by about a quarter over the first week, checks the level again, and may need to go lower.
- Watch for sleepiness, dribbling, constipation, low blood pressure and fits.
- Ask about smoking at admission, at discharge and at every review.
:::

:::qa Work through the half-life, steady state and washout of a medicine. [beginner]
### Short answer
The level halves in each half-life. With regular doses it is steady after about 4 to 5 half-lives. After stopping, it takes the same time to leave.

### Example: a half-life of 24 hours
1. Steady after about 4 to 5 days.
2. After stopping: 50% on day 1, 25% on day 2, 12.5% on day 3, about 3% on day 5.
3. Now a blocker, or a weak kidney, halves the clearance. The half-life becomes 48 hours, the steady level doubles, and it takes 8 to 10 days to get there.
:::

:::qa When and why is a loading dose used? [beginner]
### Short answer
When a medicine leaves slowly but must work soon. A larger first dose fills the body to the target. After that, ordinary doses replace what leaves.

### Examples
- Valproate in severe mania
- The two starting injections of paliperidone palmitate, a week apart
- Aripiprazole monthly, begun with two injections

### Caution
Early side effects are stronger. **Lamotrigine and clozapine are never loaded**, because their slow start is what keeps the person safe.
:::

:::qa How does pregnancy change pharmacokinetics, and what follows for psychiatric medicines? [beginner]
### Short answer
There is more body water and faster filtering by the kidneys. CYP2D6, CYP3A4 and UGT work harder, and CYP1A2 slows down. Albumin falls.

{rows}
| Medicine | In pregnancy | After delivery |
|---|---|---|
| Lithium | Falls | Rises quickly; danger of poisoning |
| Lamotrigine | Falls a lot | Rises within days to weeks |
| Clozapine, olanzapine | May rise | Falls back |
| SSRIs cleared by CYP2D6 | May fall late in pregnancy | Rises back |

### In practice
More frequent levels where they exist, a written plan for the dose after birth, and close review of mood.
:::

:::qa How should medicines be adjusted in liver disease? [beginner]
### Short answer
CYP enzymes weaken, albumin falls, and blood may flow past the liver, so the first pass shrinks. Many levels rise. The sugar-joining step holds out longer.

### Practical choices
- **Benzodiazepine**: lorazepam or oxazepam, not diazepam or chlordiazepoxide.
- **Avoid** duloxetine and agomelatine. Great care with valproate.
- **SSRIs**: start low and go up slowly.
- **Lithium** is not touched by the liver. But swelling and water tablets in liver failure make its level hard to control.
- Any sedative can push a person with liver failure into confusion.
:::

:::qa How should medicines be adjusted in kidney disease? [beginner]
### Short answer
Medicines that leave mainly through the kidneys build up. They need a lower dose, or another medicine.

{rows}
| Medicine | What is done |
|---|---|
| Lithium | Avoid, or only with a specialist and close levels |
| Paliperidone, amisulpride | Lower dose |
| Pregabalin, gabapentin | Lower dose |
| Venlafaxine, desvenlafaxine | Lower dose |
| Most SSRIs, mirtazapine | Usually possible; start low |
:::

:::qa Explain protein binding and when it matters clinically. [beginner]
### Short answer
Only the free part acts and is cleared. Binding matters when most of a medicine is bound, its safe range is narrow, and the laboratory reports only the total.

### When it matters
- Low albumin: more free valproate and phenytoin.
- High doses of valproate: the seats fill up.
- One medicine pushing another off its protein: usually a short effect, because the extra free part is also cleared faster.
:::

:::qa How would you explain a "therapeutic window" with nortriptyline? [beginner]
### Short answer
With most medicines, more helps up to a point, and then the line goes flat. With nortriptyline the best response lies in a **middle** band of levels. Below it the medicine is too weak. Above it, people may do worse again.

### Why it helps to know
If someone is not better on a high dose, the answer may be **less**, not more. A blood level shows it.
:::

:::qa What special kinetic issues apply to depot antipsychotics? [beginner]
### Short answer
The medicine leaves the muscle more slowly than it leaves the body. So the muscle sets the pace. This is flip-flop kinetics.

### What follows
- A steady level takes months.
- Extra injections or tablets are needed at the start.
- A new dose shows its effect late.
- Side effects also last long after the last injection.
- One late injection does not mean relapse tomorrow, but it must be made up.
:::

:::qa Why are drug interactions so common in Indian clinical practice? [beginner]
### Short answer
People often see several doctors who do not know of each other. They buy medicines without a prescription and take fixed mixtures. Rifampicin for tuberculosis, antimalarials, common antibiotics and tobacco are all part of daily life.

### Good practice
Ask for **every strip and bottle**, Ayurvedic and homeopathic ones too. Check for interactions, avoid mixtures that are not needed, and write to the other doctors.
:::

:::qa How do the main CYP enzymes relate to common psychiatric drugs? [beginner]
### Short answer
Learn one line for each enzyme.

{rows}
| Enzyme | Clears | Blocked by | Built up by |
|---|---|---|---|
| CYP1A2 | Clozapine, olanzapine, duloxetine, agomelatine | Fluvoxamine, ciprofloxacin | Smoke |
| CYP2D6 | Tricyclics, paroxetine, fluoxetine, aripiprazole, risperidone, vortioxetine | Fluoxetine, paroxetine, bupropion | Nothing important |
| CYP2C19 | Citalopram, escitalopram, diazepam | Fluvoxamine, omeprazole | Rifampicin |
| CYP3A4 | Quetiapine, lurasidone, cariprazine, alprazolam, carbamazepine | Clarithromycin, ketoconazole, grapefruit | Carbamazepine, rifampicin, St John's wort |
:::

## 6.5 Q&A bank · Advanced [core][advanced]

:::qa Derive and apply the relationship between half-life, volume of distribution and clearance. [advanced]
### Short answer
With first-order kinetics the share leaving per hour is k = CL ÷ Vd. The half-life is ln 2 ÷ k, so half-life = 0.693 × Vd ÷ CL.

### Using it
1. **Old age**: more fat raises Vd, and clearance falls. Diazepam stays longer.
2. **Weak kidneys**: lithium clearance falls, so its half-life and its steady level rise.
3. **Blockers**: clearance falls, with the same result.
4. **Dialysis** works when Vd is small and binding is low (lithium), not when Vd is huge (tricyclics).

### Caution
Half-life alone does not tell you clearance. Two medicines with the same half-life can be cleared at very different speeds if their Vd differs.
:::

:::qa Explain occupancy theory and how it explains the flat dose-response of SSRIs and antipsychotics. [advanced]
### Short answer
Occupancy = C ÷ (C + Kd). The curve rises steeply and then goes flat. Usual SSRI doses already fill about 80% of SERT. Antipsychotics work at about 65 to 80% of D2. More medicine adds little there, but it adds side effects.

### What follows
- In depression, doses above the usual range add little on average.
- Stiffness and restlessness become likely above about 80% of D2.
- At **low** doses the curve is steep, so the last steps of a taper must be the smallest.
- Brain scans with a tracer can link dose, level and occupancy.
:::

:::qa Distinguish affinity, efficacy and potency with examples. [advanced]
### Short answer
{rows}
| Property | Meaning | Example |
|---|---|---|
| Affinity | How tightly it holds (Kd) | Aripiprazole holds D2 very tightly |
| Efficacy | How far it switches the receptor on | Aripiprazole: low, a partial agonist |
| Potency | How much is needed for an effect | Haloperidol high, chlorpromazine low |

### The key insight
A tight grip with a weak turn, as in aripiprazole, pushes dopamine out and still keeps some signal. Potency depends on both grip and turn, and also on how much reaches the target.
:::

:::qa How do spare receptors and receptor reserve change what a partial agonist does? [advanced]
### Short answer
Where there are many spare receptors, weak turns add up, and a partial agonist acts almost like a full one. Where there are few, it gives a small response and blocks stronger agonists. So its effect depends on the tissue, and changes with illness and long treatment.

### Examples
- **Buprenorphine**: good pain relief, yet it blocks other opioids.
- **Aripiprazole**: more like an agonist at the brake receptors of the dopamine cell, more like a blocker in an overactive circuit.
- **After long D2 block**, the cell has more receptors. A switch to aripiprazole can then feel too stimulating, with restlessness or a return of symptoms.
:::

:::qa Explain inverse agonism and constitutive activity, and why they matter. [advanced]
### Short answer
Some receptors send a small signal with nothing bound: constitutive activity. An antagonist leaves this alone. An inverse agonist lowers it. In the laboratory, many medicines called antagonists turn out to be inverse agonists.

### Why it matters
- Pimavanserin, an inverse agonist at 5-HT2A, treats psychosis in Parkinson's disease.
- Many antihistamines are inverse agonists at H1.
- Long use can raise the number of receptors, with a rebound on stopping.
- Inverse agonists at the benzodiazepine site cause anxiety and fits. So GABA-A can be pushed either way.
:::

:::qa How do G protein-coupled receptor signalling and adaptation explain delayed drug effects and withdrawal? [advanced]
### Short answer
The medicine changes second messengers within seconds. These start kinases, then switches such as CREB, then genes such as the one for BDNF. That takes days to weeks. Meanwhile the cell adapts by desensitisation, down-regulation or up-regulation. The slow changes bring late benefit and tolerance. If the medicine is stopped suddenly, they are left without a partner, and that is withdrawal.

### Examples
- **SSRIs**: brake receptors (5-HT1A) grow quiet, BDNF rises, mood lifts.
- **Benzodiazepines**: GABA-A loosens its link, glutamate goes up; then withdrawal.
- **Antipsychotics**: more D2 receptors; then supersensitivity and [[tardive dyskinesia = slow, unwanted movements, often of the face, after long antipsychotic use]].
:::

:::qa Discuss non-linear pharmacokinetics in psychiatric drugs. [advanced]
### Short answer
When an enzyme or a protein is full, the level rises more than the dose. If it is the enzyme, the half-life also grows.

{rows}
| Medicine | What fills up or is blocked | In practice |
|---|---|---|
| Paroxetine, fluoxetine | They block their own CYP2D6 | Bigger jumps at higher doses |
| Valproate | Seats on albumin | The free part rises; the total misleads |
| Clozapine | Enzymes, at high levels | A small step can be a big jump |
| Alcohol, phenytoin | Enzymes, early | A constant amount leaves per hour |

### The rule
Small steps at the top of the range, and a level where there is a test.
:::

:::qa Explain redistribution and multi-compartment kinetics using benzodiazepines. [advanced]
### Short answer
A fat-soluble medicine first floods the blood and brain and then drifts into fat and muscle. The fast early fall in the brain is redistribution. The slow later fall is true leaving.

### What follows
- One dose of diazepam works for hours, although its half-life is more than a day.
- With daily doses the fat fills. Then the long half-life rules, and the medicine builds up.
- Lorazepam dissolves less in fat, so one dose lasts longer in the brain. This helps in a long fit.
- Injections that start an anaesthetic wear off for the same reason.
:::

:::qa How do mechanism-based inhibition and induction through nuclear receptors work? [advanced]
### Short answer
A mechanism-based inhibitor is changed by the enzyme into a form that destroys it. Recovery needs new enzyme, which takes days. An inducer binds a nuclear receptor in the liver cell (PXR, CAR or AhR). The cell then reads the genes for CYP enzymes and pumps more often, and over one to three weeks there is more of them.

### Examples
- **Destroyers**: paroxetine at CYP2D6, clarithromycin at CYP3A4.
- **Through PXR**: rifampicin, carbamazepine, St John's wort. More CYP3A4 and P-glycoprotein.
- **Through AhR**: tobacco smoke. More CYP1A2.

### In the clinic
The effect of a destroyer outlasts the medicine itself. An inducer needs a plan for the start **and** for the stop.
:::

:::qa Critically discuss pharmacogenomic testing in psychiatry. [advanced]
### Short answer
CYP2D6 and CYP2C19 results can guide the dose of some antidepressants and antipsychotics. HLA tests prevent severe reactions to carbamazepine. In trials, choosing antidepressants by genes gives a modest gain, mostly by avoiding a mismatch. No test tells you which medicine will work.

### Where it helps, and where not
- **Strong case**: HLA-B*15:02 before carbamazepine in people at risk.
- **Reasonable**: after several failures, or strong side effects at low doses.
- **Weak**: choosing a first antidepressant by a coloured report.
- **India**: poor metabolisers for CYP2C19 are common, so citalopram and escitalopram need care.

### Limits
Other medicines change the picture (phenoconversion). Tests cost money, reports differ between companies, and effects are small.
:::

:::qa How do you interpret a CYP2D6 activity score report? [advanced]
### Short answer
Each copy of the gene has a value: 1 for normal, 0.25 or 0.5 for weak, 0 for none. Extra copies count again. Add them. 0 is poor, 0.25 to 1 intermediate, 1.25 to 2.25 normal, and above 2.25 ultrarapid.

### Example
One normal copy (star 1) and one dead copy (star 4) give 1 + 0 = 1: intermediate. If she also takes paroxetine, a strong blocker, treat her as a poor metaboliser.

### What to do with it
Use the type, **corrected for blockers**, for medicines such as aripiprazole, vortioxetine and tricyclics.
:::

:::qa How should the size of a treatment effect be judged? [advanced]
### Short answer
Look at absolute numbers: the difference in risk, the NNT and the NNH. Look at the standardised mean difference and how certain it is. Then ask who was studied, against what, for how long, and whether the result matters to patients.

### Traps
- A relative risk makes a tiny change sound big.
- Short trials miss late harms, and also the benefit of preventing relapse.
- An average hides people with large benefit or none.
- Unpublished trials and sponsors make effects look bigger.

### Example
Antidepressants against placebo: a difference of about 0.3, NNT about 6 to 9 for response. Antipsychotics to prevent a relapse over a year: NNT about 3.
:::

:::qa How would you apply kinetic principles to a patient whose clozapine level doubled without a dose change? [advanced]
### Short answer
Something reduced the clearance. Think of: he stopped smoking, a CYP1A2 blocker was started (fluvoxamine, ciprofloxacin), an infection or inflammation, or a sick liver. Or the sample was taken too soon after a dose.

### Steps
1. Ask about cigarettes, new medicines, fever and coffee.
2. Check the hour of the sample.
3. Look at clozapine against its product norclozapine. A higher ratio suggests a blocked or full enzyme.
4. If he is ill or at risk, the doctor lowers the dose the same day. Treat the cause and check again.
5. Watch for fits, heavy sleepiness, low blood pressure and constipation.

With fever, also check the **white cell count** at once. On clozapine a fever is never "only a fever".
:::

:::qa How do regulators decide that a generic is equivalent, and why does it matter for narrow-range drugs? [advanced]
### Short answer
Volunteers take both, and two things are compared: the peak level, and the total exposure over time. The 90% confidence interval of the ratio must lie within set limits, commonly 80 to 125%.

### What this does and does not mean
It does **not** mean that a generic may hold 20% less medicine. The whole interval must fit inside the limits, so the true difference is usually only a few per cent.

### Narrow range
For lithium, carbamazepine, lamotrigine and clozapine even small shifts can matter. Some regulators set tighter limits. Clinicians avoid switching back and forth, and check the level or the patient after a change.
:::

:::qa Why do approvals of psychiatric medicines differ between the US and India, and what does that mean for students? [advanced]
### Short answer
Regulators weigh evidence and local needs differently. Companies apply at different times, and local trials may be asked for. Zuranolone (2023), xanomeline with trospium (September 2024) and a once-monthly olanzapine injection under the skin (October 2026) were approved in the US but not available in India in late 2026.

### For students
Learn how new medicines work and how good the evidence is. In practice, use what is approved and available where you are. Check the present status each time instead of trusting memory.
:::
`;

const test = String.raw`
## 6.6 Module test [core]
:::mcq
Q: Pharmacodynamics is best described as:
- What the body does to a drug
- *What a drug does to the body
- How drugs are made
- How drugs are priced
> Pharmacodynamics is what a drug does to the body. What the body does to a drug is pharmacokinetics. How drugs are made or priced is neither.

Q: Which route avoids the first pass?
- Tablet
- Oral syrup
- *Sublingual
- Capsule
> Under the tongue (sublingual), the medicine passes straight into the blood. A tablet, a syrup and a capsule are swallowed, so they meet the liver first.

Q: Asenapine must be dissolved under the tongue because:
- It tastes bitter and makes people feel sick
- *Swallowed, nearly all is lost on the first pass
- It is a depot, so it must be released slowly
- It damages the stomach lining if swallowed
> Swallowed, nearly all asenapine is lost on the first pass. It can taste bitter, but its taste is not the reason. It is not a depot, which is an injection released slowly. It does not damage the stomach lining.

Q: Lithium is efficiently removed by haemodialysis because:
- It is highly protein-bound and stays inside the blood
- *It has a small volume of distribution and no protein binding
- It is metabolised by the liver into a form that washes out
- It is fat-soluble, so the filter lets it through easily
> Lithium stays in the body's water and is not held by protein, so the machine can clear it. High protein binding would make dialysis fail. Lithium is not metabolised by the liver into any other form. It is not fat-soluble; being fat-soluble would hide it from the filter, not let it through.

Q: Which area outside the blood-brain barrier explains prolactin rise with amisulpride?
- Hippocampus
- *Pituitary
- Prefrontal cortex
- Striatum
> The pituitary lies outside the barrier and meets the full level in the blood. The hippocampus, the prefrontal cortex and the striatum all lie behind the barrier.

Q: A heavy smoker on olanzapine stops smoking. Olanzapine levels will likely:
- Fall within a day or so
- *Rise over about a week
- Stay the same as before
- Fall slowly to zero
> Without smoke, CYP1A2 fades and olanzapine rises over about a week. It would fall if he started smoking. It does not stay the same. It cannot fall to zero while he takes it.

Q: Which is a strong CYP3A4 inducer commonly used in India?
- Omeprazole
- *Rifampicin
- Paracetamol
- Metformin
> Rifampicin, used for tuberculosis, is a strong inducer of CYP3A4. Omeprazole blocks CYP2C19. Paracetamol and metformin do not induce CYP3A4 in this way.

Q: Half-life equals:
- Dose ÷ clearance × bioavailability
- *0.693 × volume of distribution ÷ clearance
- Clearance × volume of distribution
- Bioavailability ÷ total dose given
> Half-life is 0.693 × volume of distribution ÷ clearance. Dose ÷ clearance × bioavailability is about exposure, not time. Clearance × volume of distribution is not a real formula for it. Bioavailability ÷ total dose given is not one either.

Q: If clearance halves at the same dose, the steady-state level:
- Halves
- *Doubles
- Stays the same
- Becomes unpredictable always
> The steady level is the dose rate divided by clearance, so it doubles. It would halve if clearance doubled. It cannot stay the same. It is not unpredictable; this is simple arithmetic when kinetics are linear.

Q: Time to steady state depends on:
- The dose
- *The half-life
- The route only
- The brand
> Only the half-life decides, at about 4 to 5 of them. A bigger dose gives a higher level, not an earlier one. The route matters for depots, but not "only". The brand does not decide it.

Q: A loading dose is calculated as:
- Clearance × usual daily dose ÷ bioavailability
- *Target level × volume of distribution ÷ bioavailability
- Half-life × usual daily dose × bioavailability
- Usual daily dose ÷ volume of distribution
> Target level × volume of distribution ÷ bioavailability fills the body to the target. Clearance × usual dose has no such meaning. Half-life × usual dose has none either. Usual daily dose ÷ volume of distribution gives a level, not a dose.

Q: The best time to take a lithium level is:
- Two hours after a dose, when the level is highest
- *About 12 hours after the last dose, at steady state
- Any time of day, as long as it is steady state
- Immediately after a dose change, before the next dose
> About 12 hours after the last dose, at steady state, is what the target bands are made for. Two hours after a dose reads near the peak, when the level is highest. "Any time of day, as long as it is steady state" cannot be read. Immediately after a change the level has not settled.

Q: In pregnancy, lamotrigine levels usually:
- Rise, then fall quickly after delivery
- *Fall, then rise again quickly after delivery
- Stay the same until the last few weeks
- Become zero, whatever the dose taken
> UGT enzymes work harder in pregnancy, so lamotrigine falls, and it climbs again quickly after delivery. It does not rise during pregnancy, and it does not fall after delivery. It does not stay the same until the last weeks. It does not become zero, whatever dose is taken.

Q: In liver disease, the preferred benzodiazepine is:
- Diazepam
- *Lorazepam
- Chlordiazepoxide
- Alprazolam
> Lorazepam needs only the sugar-joining step, which a sick liver keeps for longer. Diazepam and chlordiazepoxide leave active products that pile up. Alprazolam depends on CYP3A4.

Q: An inverse agonist:
- Turns a receptor fully on
- Blocks it without effect
- *Lowers it below resting activity
- Destroys the receptor
> It lowers the receptor below its resting activity. Turning it fully on is a full agonist. A block without effect is an antagonist. No receptor is destroyed.

Q: A positive allosteric modulator:
- Binds the messenger site and turns the receptor fully on
- *Binds a separate site and increases the messenger's effect
- Destroys the messenger before it can reach its receptor
- Always acts alone, whether or not the messenger is there
> It binds a separate site and makes the messenger work better. Binding the messenger's own site and turning it on is an agonist. It does not destroy the messenger before it reaches the receptor. It does little alone, so "always acts alone, messenger or not" is the opposite of the truth.

Q: Potency describes:
- The maximum effect possible
- *The dose needed for an effect
- How long half of it stays
- The share that is absorbed
> Potency is the dose needed for an effect. The maximum effect is efficacy. How long half of it stays is the half-life. The share that is absorbed and arrives is bioavailability.

Q: Which receptor uses Gq signalling?
- D2
- 5-HT1A
- *5-HT2A
- Alpha-2
> 5-HT2A works through Gq, with IP3, DAG and calcium. D2, 5-HT1A and alpha-2 all work through Gi, which lowers cyclic AMP.

Q: Paroxetine shows non-linear kinetics because it:
- Is cleared unchanged by the kidneys
- *Inhibits its own CYP2D6 metabolism
- Is poorly absorbed after a meal
- Has a tiny volume of distribution
> Paroxetine blocks CYP2D6, the enzyme that clears it. It is not cleared unchanged, and the kidneys are not its main way out. It is absorbed well enough, after a meal too. Its volume of distribution is large, not tiny.

Q: Single-dose diazepam wears off quickly mainly because of:
- Rapid liver elimination
- *Redistribution into fat
- Fast kidney excretion
- Tight protein binding
> It moves from the brain into fat. Rapid elimination is wrong, because its half-life is more than a day. The kidneys do not remove it quickly. Protein binding does not end the effect.

Q: Mechanism-based inhibition means:
- An inhibitor that acts only in the gut and never in the liver
- *Permanent inactivation of the enzyme until new enzyme is made
- Induction through PXR, so that more enzyme is slowly made
- Displacement from proteins, so that more of the drug is free
> The enzyme is destroyed, so recovery waits for new enzyme. It does not act only in the gut, but in the liver too. Induction through PXR builds enzyme, the opposite. Displacement from proteins, which leaves more drug free, is a different, usually short effect.

Q: A CYP2D6 activity score of 0 indicates:
- Ultrarapid metaboliser
- Normal metaboliser
- Intermediate metaboliser
- *Poor metaboliser
> A score of 0 means that no copy works: a poor metaboliser. Ultrarapid is above 2.25. Normal is 1.25 to 2.25. Intermediate is 0.25 to 1.

Q: A normal CYP2D6 metaboliser on bupropion should be treated as:
- An ultrarapid metaboliser for all drugs
- *A poor metaboliser for CYP2D6 drugs
- A normal metaboliser, as her genes say
- Unaffected, but only at low doses
> Bupropion blocks CYP2D6, so in real life she is a poor metaboliser for its medicines. Ultrarapid is the opposite. "A normal metaboliser" reads the genes and forgets the tablet. She is not unaffected, even at low doses.

Q: An NNT of 3 means:
- Three people are harmed for each one who gets better
- *Three people must be treated for one extra good outcome
- The drug works in only 3% of the people who take it
- Three doses are needed before the drug starts to work
> Three people must be treated for one extra good outcome. It is not a count of people harmed for each one who gets better; that is the NNH. It does not mean that the drug works in 3%. It has nothing to do with how many doses are needed before it starts to work.

Q: Which body approves new drugs in India?
- US FDA
- EMA
- *CDSCO
- WHO
> CDSCO approves new medicines in India. The FDA does this in the US and the EMA in the European Union. The WHO gives advice and lists, not national approval.

Q: Why recheck levels after switching lithium brands?
- Different brands always contain different drugs
- *Release patterns differ and lithium's range is narrow
- Generics are illegal, so quality is not known
- It is never needed once the level is steady
> Release differs between brands and lithium's safe range is narrow, so a small shift matters. The active medicine is the same, so "different drugs" is wrong. Generics are not illegal, and their quality is known. "Never needed once it is steady" is unsafe.
:::
`;

export const examZone = exam + qa + test;
