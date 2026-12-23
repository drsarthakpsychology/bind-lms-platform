/* Module · stabilisers, Part V (Advanced). Original text written for VIBHA School of Psychology. */
export const advanced = String.raw`

# Part V · Advanced: ions, channels, receptors, kinetics and reproductive safety

## 5.1 How lithium works: from a simple ion to body-clock genes [core][advanced]
You can already use lithium safely. This section asks the harder question: how can a salt with no receptor of its own steady a mood?

### An ion in the wrong seat
Lithium is a small [[ion = an atom that carries an electric charge]]. It is close in size to **magnesium**, and many enzymes need magnesium to work. An [[enzyme = a protein that speeds up one chemical step in the body]] holds its magnesium in a small pocket. Lithium takes that seat, and the enzyme slows down.

So lithium does not knock at the door of the cell. It enters through sodium channels and works **inside**. Its benefit builds over days to weeks, which fits a change in the cell's machinery better than a quick signal at a receptor.

:::widget figure
{"id": "lithium-neuron", "quiz": true, "title": "Lithium inside the nerve cell: name the parts"}
:::

### Two enzymes to remember
- **Inositol monophosphatase (IMPase)** recycles [[inositol = a sugar-like building block that cells use to make messengers]]. Lithium blocks it.
- **GSK-3 beta** is a [[kinase = an enzyme that switches other proteins on or off by adding a phosphate]] with a hand in growth, survival and the body clock. Lithium blocks it directly, by taking the place of magnesium. It also does so indirectly, through a protein called Akt.

Nearly every theory of lithium starts from one of these two.

### The inositol story
Many receptors speak to the inside of the cell through one chain. They split a fat in the cell wall, called PIP2, into two messengers, **IP3** and **DAG**. To keep going, the cell must rebuild PIP2 from recycled inositol. Follow the loop and find where lithium breaks it.

:::widget flow
{"title": "Inositol depletion: why lithium hits the busiest neurons hardest", "layout": "cycle", "nodes": [{"id": "n1", "label": "Receptor fires", "detail": "Many receptors (serotonin 2A, muscarinic, alpha-1) signal by splitting a membrane lipid (PIP2) into two messengers, IP3 and DAG."}, {"id": "n2", "label": "Messengers act", "detail": "IP3 releases calcium inside the cell; DAG switches on protein kinase C."}, {"id": "n3", "label": "Recycling", "detail": "IP3 is broken down step by step back to inositol, which is used to rebuild PIP2. The last step needs the enzyme IMPase."}, {"id": "n4", "label": "Lithium blocks IMPase", "detail": "Inositol is not recycled. Neurons that fire a lot use up their inositol first."}, {"id": "n5", "label": "Overactive signalling slows", "detail": "Without new PIP2, the overactive pathway quietens; quiet pathways barely notice. A selective brake on the circuits most driven in mania."}], "caption": "Inositol passes poorly from the blood into the brain, which is why brain cells depend on recycling."}
:::

This is the [[inositol depletion hypothesis = the idea that lithium quiets overactive cells by stopping them from recycling inositol]]. Its beauty is that it explains **selectivity**. A quiet cell needs little inositol and hardly notices. A cell firing wildly runs out first. That is just what you would want in mania.

### GSK-3, growth and the body clock
When GSK-3 is held back, two things follow.

- **Growth and protection.** A protein called beta-catenin builds up. So do BDNF, which feeds nerve cells, and Bcl-2, which protects them from [[apoptosis = the orderly self-destruction of a cell]]. Scans show larger grey matter volumes in people on lithium.
- **The clock.** GSK-3 helps to time the clock genes. Lithium lengthens and steadies the daily rhythm. This matters, because lost sleep and broken routine often come just before a relapse. The clock itself is explained in [[stress, sleep and the body clock -> brain/4.1]].

Lithium also damps too much glutamate and dopamine signalling, which may help to calm mania.

:::deeper How strong is the evidence for each theory?
Each theory has a gap. Giving extra inositol does not reliably undo lithium's benefit. Other GSK-3 blockers have not become mood stabilisers. Larger grey matter on a scan may partly reflect water shifts, or the fact that well people stay on treatment. The likely answer is that lithium nudges several linked pathways at once.
:::

### Lithium and suicide: weigh the evidence
Pooled older trials found far fewer suicides on lithium than on placebo, by more than half. Large studies of patient records also find fewer suicides during lithium treatment than during other mood stabilisers. The effect may not depend only on mood, since lithium may reduce impulsive aggression.

Now the other side. Suicide is rare in trials, so the numbers are small. People who keep taking lithium may differ from those who stop. And a large trial in veterans with recent suicidal behaviour found **no** benefit from adding lithium.

A fair conclusion: this is a good reason to favour lithium in a person at risk, never a reason to rely on it alone. Lithium is itself dangerous in overdose, so a [[safety plan -> suicide/3.1]] and small supplies still matter.

:::deeper Lithium in drinking water
Some regions have tiny natural amounts of lithium in the water, and several studies found lower suicide rates there. These studies compare places, not people. Places also differ in income, health care and much else, so they cannot prove that the lithium is the cause.
:::

### Who will respond?
About a third of people with bipolar disorder do extremely well on lithium. Good response runs in families, so genes play a part. Large international studies link it with a few common gene variants, and with a lower genetic load for schizophrenia.

Nerve cells grown from patients' own skin or blood cells are also being studied, to predict response before months of trial and error. None of this is a clinic test yet. For now the clues in [[who responds best -> stabilisers/1.5]] are all you have.

:::recall
1. Name two enzymes inhibited by lithium. || Inositol monophosphatase and GSK-3 beta.
2. What is the inositol depletion hypothesis? || Blocking IMPase starves the most active neurons of inositol, quietening overactive phosphoinositide signalling.
3. Which ion does lithium compete with at enzyme sites? || Magnesium.
4. How does lithium affect body clocks? || Through GSK-3, it lengthens and stabilises circadian rhythms.
:::

:::mcq
Q: Why is lithium thought to affect overactive neurons more than quiet ones?
- It binds more receptors on busy neurons than on quiet ones
- *Busy neurons use up inositol fastest once IMPase is blocked
- It is concentrated by dopamine inside the busiest neurons
- It only enters active neurons and never reaches quiet ones
> Busy neurons use up inositol fastest once IMPase is blocked, so they are quietened first. Lithium does not work because it binds receptors, so "more receptors" cannot explain it. It is not concentrated by dopamine. It does not only enter active neurons, it reaches the quiet ones too; they simply need less inositol.
:::

## 5.2 Anticonvulsants: channels, GABA and genes [core][advanced]
Lithium works on enzymes. The three medicines from epilepsy start somewhere else, at the gates of the nerve cell. Yet all of them end up steadying mood, and why this is so is still an open puzzle.

### Three medicines, three routes
Look at the last column first, and then ask how the middle column could explain it.

{rows}
| Medicine | Main actions | Strongest effect |
|---|---|---|
| Valproate | Blocks sodium channels; raises GABA by slowing its breakdown; weakens T-type calcium channels; blocks [[histone deacetylase = an enzyme that packs DNA tightly, so that genes stay switched off]] | Mania, mixed states |
| Carbamazepine | Holds sodium channels in their inactivated state, so they cannot reopen | Mania, second choice |
| Oxcarbazepine | Much the same | Weaker evidence in mania |
| Lamotrigine | Blocks sodium channels and reduces glutamate release | Preventing bipolar depression |

### A gate with three states
A [[voltage-gated sodium channel = a gate in the nerve cell that opens when the voltage changes and lets sodium in]] is not simply open or shut. It goes round a cycle.

1. **Resting**: closed, but ready.
2. **Open**: sodium rushes in and the cell fires.
3. **Inactivated**: blocked for a moment, and not ready.

Carbamazepine and lamotrigine bind mainly to the **inactivated** state and keep it there longer. A cell that fires fast is in that state more often, so it is blocked more. This is [[use-dependent block = a block that grows stronger the more often a cell fires]]. A normal, slow cell is hardly touched.

You have seen this shape before. Lithium also spares the quiet cell and slows the busy one, by a different road.

### Not every anticonvulsant steadies mood
If "less firing" were enough, every epilepsy medicine would treat mania. They do not. **Topiramate** and **gabapentin** failed in controlled trials in mania, and levetiracetam has no good evidence.

So the mood effect must come from something else. The best guess is shared pathways deeper in the cell. Lithium and valproate both act, by different routes, on GSK-3 and on [[protein kinase C = an enzyme inside cells that passes on strong signals and is overactive in mania]].

:::trap "It is an anticonvulsant, so it is a mood stabiliser"
Gabapentin is still written for bipolar disorder for this reason. The trials say no. Ask of every medicine: was it tested in **this** illness?
:::

### Match the mechanism
:::widget sort
{"prompt": "Match each mechanism to its medicine.", "buckets": ["Lithium", "Valproate", "Lamotrigine", "Carbamazepine"], "items": [{"text": "Inhibits inositol monophosphatase", "bucket": 0}, {"text": "Inhibits histone deacetylase", "bucket": 1, "why": "This changes how genes are read, and is also why valproate is being studied in cancer."}, {"text": "Reduces presynaptic glutamate release", "bucket": 2}, {"text": "Induces its own metabolism over weeks", "bucket": 3}, {"text": "Competes with magnesium at GSK-3", "bucket": 0}, {"text": "Raises brain GABA by slowing its breakdown", "bucket": 1}, {"text": "Prevents depression more than mania", "bucket": 2}]}
:::

:::recall
1. What is state-dependent sodium channel block? || Drugs bind the inactivated channel, so fast-firing neurons are blocked more.
2. Which anticonvulsants failed in mania? || Topiramate and gabapentin (also levetiracetam).
3. Which mood stabiliser inhibits histone deacetylase? || Valproate.
:::

:::mcq
Q: A colleague suggests gabapentin for acute mania "because all anticonvulsants stabilise mood". The best reply is:
- Agree, since a medicine that calms fits in the brain will calm mania in the same way
- *Trials show gabapentin does not treat mania; the mood effect is not shared by all anticonvulsants
- Gabapentin is better than lithium in mania, since it needs no blood tests and acts faster
- Only if combined with lamotrigine, and only in the first weeks
> Trials show that gabapentin does not treat mania, so the mood effect is not shared by all anticonvulsants. To agree that a medicine for fits will calm mania would leave a manic person untreated. Gabapentin has never been shown to be better than lithium, with or without blood tests. Gabapentin only in the first weeks and combined with lamotrigine does not help, since lamotrigine does not treat mania either.
:::

## 5.3 Kinetics and interactions in depth [core][advanced]
Most accidents with these medicines are accidents of **level**. Something changed how fast the medicine left, and nobody noticed. This section follows each one to the place where it is cleared. The basic words are in [[clearance and half-life -> pharmacokinetics/1.4]].

### Lithium in the first part of the kidney
Lithium is filtered freely. About **80%** is then taken back into the blood, most of it in the [[proximal tubule = the first stretch of the kidney's tiny tubes, where most salt and water is taken back]], side by side with sodium.

Now each interaction makes sense.

- **Dehydration and low salt**: the proximal tubule grabs more sodium, and lithium with it.
- **Thiazides** cause salt loss further down. The proximal tubule makes up for it by taking back more. Lithium typically rises by about a quarter to two fifths.
- **NSAIDs, ACE inhibitors and ARBs** reduce filtering. The size of the rise varies and is hard to predict.
- **Loop diuretics** such as furosemide have a smaller, less certain effect.
- **Caffeine and theophylline** lower lithium a little. So someone who suddenly stops drinking a lot of tea or coffee may see the level rise.

### Lithium in the last part of the kidney
Further down is the [[collecting duct = the last stretch of the kidney's tubes, where the final amount of water is saved]]. Here lithium slips into the cells through a sodium gate called **ENaC**. Inside, it disturbs the water channels, and the kidney stops answering ADH. This is how nephrogenic diabetes insipidus begins.

**Amiloride** blocks ENaC. Lithium cannot get in, and the person passes less urine. An ordinary thiazide would also reduce the urine, but it raises the lithium level. That is why amiloride is preferred.

### Predict the new level
:::widget worked
{"title": "Predicting a lithium level after a new blood pressure tablet", "steps": [{"q": "Mrs Iyer's lithium level is 0.7 mmol/L. Her GP starts a thiazide for blood pressure. If the level rises by about a third, what might it reach?", "a": "0.7 plus a third of 0.7 (about 0.23) is about **0.93 mmol/L**."}, {"q": "Is that dangerous?", "a": "Not yet toxic, but higher than intended, and in a 70-year-old it could cause tremor and unsteadiness. A second insult, such as a stomach bug, could push it past 1.2."}, {"q": "What is the safer plan?", "a": "Ask the GP for a non-thiazide option (for example a calcium channel blocker such as amlodipine), or, if a thiazide is essential, lower the lithium dose and recheck the level in 5 to 7 days."}], "yourTurn": [{"q": "A man's level is 0.8 mmol/L. He starts regular ibuprofen and the level rises by a quarter. What is the new level?", "a": "0.8 plus 0.2 = about 1.0 mmol/L. Advise paracetamol instead and recheck."}]}
:::

### Valproate: the part the test does not show
About 90% of valproate rides on [[albumin = the main carrier protein in the blood]]. Only the **free** part reaches the brain. Two things raise the free share.

- **Low albumin**: poor nutrition, liver disease, pregnancy, old age.
- **High doses**: the seats on albumin fill up, so the extra medicine stays free. This is called [[saturable binding = binding that fills up, so any extra medicine stays free]].

An ordinary report gives the **total**. In a thin, sleepy, trembling man with low albumin, a "normal" total can hide a toxic free level. Where it is available, a free level is measured. Otherwise, believe the patient and not the paper.

Valproate also slows two clearing steps for other medicines. One is [[glucuronidation = a liver step that joins a medicine to a sugar so that it can be washed out]], and so lamotrigine rises. The other is the step that clears the active epoxide of carbamazepine.

### Carbamazepine: a half-life that shrinks
Carbamazepine switches on CYP3A4, the liver enzyme that clears many medicines, itself included. Its half-life is about 36 hours after the first doses and falls towards 15 hours in a few weeks. Slide it down and watch the level drop, though the dose has not changed.

:::widget curve
{"kind": "half-life", "title": "Auto-induction: when the half-life itself changes", "caption": "Slide the half-life from 36 down to about 15 hours, as happens over the first weeks. With the same dose, the steady level drops. A carbamazepine level that was fine early can fall out of range a month later.", "halfLife": 36, "every": 12, "plan": "steady"}
:::

The liver turns carbamazepine into an active product, the **10,11-epoxide**. It causes much of the dizziness and double vision. Valproate slows its removal. So a person taking both may look poisoned while the carbamazepine level is normal.

### Lamotrigine: everything hangs on one step
Lamotrigine is cleared by glucuronidation, through an enzyme called UGT1A4. Stop at the liver in this journey.

:::widget journey
{"drug": "Lamotrigine", "target": "sodium channels on overactive neurons, reducing glutamate release", "route": "oral", "notes": {"liver": "Cleared by glucuronidation. Valproate blocks this step, so lamotrigine levels double; carbamazepine, phenytoin and oestrogen speed it up, so levels halve.", "blood": "In pregnancy the liver clears it faster and the level falls. Within days to weeks after delivery the level climbs back, so a dose that was raised in pregnancy must be cut.", "target": "Holds sodium channels in their inactivated state and dampens glutamate release. Better at preventing bipolar depression than mania."}, "caption": "Stop at the liver. Almost every lamotrigine dosing rule, including the slow start to avoid rash and the halved dose with valproate, comes from this one step."}
:::

### Three women, one enzyme
- Meera adds **valproate**. The step slows and her level doubles. Rash risk.
- Farah starts the **combined pill**. The step speeds up and her level falls by about half. Relapse risk. In the pill-free week it rises again.
- Kavita is **pregnant**. Her level falls month by month, and the dose is raised. After delivery it climbs back quickly. If nobody cuts the dose, she becomes dizzy, sees double and walks unsteadily.

So write in the notes not only the dose, but also **what else changed** that month. The enzymes themselves are shown here.

:::widget link
{"figure": "liver-cell-cyp", "title": "Inside a liver cell", "note": "Two kinds of step live here. Carbamazepine speeds up both. Valproate mainly slows the second kind, where a sugar is joined on."}
:::

:::recall
1. Where is most lithium reabsorbed in the kidney? || The proximal tubule, with sodium.
2. How does amiloride help lithium-induced polyuria? || It blocks ENaC, the route lithium uses to enter collecting duct cells.
3. Why can a normal total valproate level hide toxicity? || Saturable albumin binding: the free fraction rises when albumin is low.
4. What happens to lamotrigine clearance in pregnancy and after delivery? || It rises during pregnancy, then falls back quickly after delivery.
:::

:::mcq
Q: A woman on lamotrigine 200 mg starts a combined oestrogen pill. The most likely result is:
- Lamotrigine levels double, with a high risk of rash
- *Lamotrigine levels fall by about half, with risk of relapse
- No change, since the pill is not cleared by the liver
- Serotonin syndrome, since oestrogen raises serotonin
> Oestrogen speeds up glucuronidation, so her lamotrigine falls by about half and depression may return. The level does not double and bring a rash; that is what valproate does. "No change, since the pill is not cleared by the liver" would leave her unprotected without anyone knowing. Serotonin syndrome with serotonin rising has nothing to do with these two.
:::

:::mcq
Q: Balwant, 70, is thin and has low albumin. On valproate he is sleepy and trembling. His total valproate level is in the usual range. What explains this best?
- His level is normal, so valproate cannot be the cause of this
- Low albumin makes the kidneys clear valproate much more quickly
- *Less albumin leaves more free valproate, which the total hides
- Valproate has made his liver faster, so the level must be falling
> With little albumin, more valproate stays free and active, and the total does not show it. A normal total does not clear valproate of blame. The liver clears valproate, not mainly the kidneys. Making the liver faster is what carbamazepine does, and it would cause less effect, not more.
:::

## 5.4 Toxicity at depth: lithium, valproate and the skin [core][advanced]
Now you can explain why a level climbs. Next: why do two people with the same level look so different, and what does a hospital team do about it?

### The brain fills slowly, and empties slowly
Lithium crosses into the brain with a delay. In someone who has never taken it, the blood can be full while the brain is still nearly empty. In someone who has taken it for years, the brain is already loaded. That is the key to three patterns.

{rows}
| Pattern | What happened | Typical picture |
|---|---|---|
| Acute | A large amount in someone not on lithium | High blood level; vomiting and loose motions first; the brain may be affected later |
| Acute on chronic | A large amount in someone already on lithium | Brain signs at lower blood levels |
| Chronic | A slow build-up: dehydration, NSAIDs, weak kidneys | Confusion, unsteadiness, jerks, even when the level is only a little high |

**Chronic** poisoning is the one you are most likely to meet in OPD, and the easiest to miss. The family says, "He is just getting old."

### What the hospital does
:::safety Severe lithium poisoning
Lithium is stopped and saline is given into a vein. The team repeats the level every few hours, and watches sodium, kidneys and heart rhythm.

**Haemodialysis is advised** for reduced consciousness, fits or a life-threatening heart rhythm, **at any level**. It is also advised above about **4.0 mmol/L** when the kidneys are weak. It is **suggested** above about 5.0, with marked confusion, or when the level is not expected to fall below 1.0 within about a day and a half.
:::

Dialysis works well because lithium is small and rides on no protein. Afterwards the level can **rise again**, as lithium moves out of the cells into the blood. So one good result is not the end.

### Why not charcoal?
Charcoal is the usual first thought in a poisoning. Guess how well it works here.

:::widget guess
{"prompt": "Activated charcoal binds many drugs in overdose. How much lithium does it remove?", "min": 0, "max": 100, "unit": "%", "answer": [0, 5], "reveal": "Almost none. Lithium is a small charged ion that charcoal cannot bind. Fluids, stopping lithium and, when needed, haemodialysis are the treatments.", "clinician": "Charcoal is not indicated for isolated lithium ingestion (it may be used for co-ingestants). Whole-bowel irrigation with polyethylene glycol can be considered for large slow-release ingestions presenting early with a protected airway."}
:::

For a large amount of slow-release tablets, the team may wash the whole bowel with a special fluid.

### When damage stays
:::define SILENT
The syndrome of irreversible lithium-effectuated neurotoxicity: brain signs that remain at least two months after lithium has been stopped.
:::

Most people recover fully. A few are left with an unsteady walk, slurred speech, poor memory or abnormal movements, often because the [[cerebellum = the part at the back of the brain that controls balance and smooth movement]] was injured. There is no cure. It is the strongest reason to teach sick-day rules well.

### Valproate: confused, with normal reports
Rekha, 38, takes valproate and topiramate. She is drowsy, vomits and gives odd answers. Her liver tests are normal, and so is her valproate level. The missing test is **ammonia**.

[[Hyperammonaemic encephalopathy = confusion and drowsiness caused by too much ammonia reaching the brain]] is likelier with topiramate, with low [[carnitine = a substance that helps cells to use fat, and that valproate can use up]], and in inherited [[urea cycle disorders = rare inherited conditions in which the body cannot clear ammonia]]. Valproate is stopped in hospital. L-carnitine may help.

Two more valproate emergencies:

- **Liver failure**: rare in adults. The risk is highest under two years of age, on several anticonvulsants, and in mitochondrial disease with changes in the **POLG** gene.
- **Pancreatitis**: severe belly pain with vomiting. Amylase or lipase is checked.

### Why a gene decides a rash
Every cell shows small pieces of protein on its surface, held by [[HLA = proteins on cells that show pieces of protein to the immune system]] molecules. [[T cells = white blood cells that find and destroy cells that look foreign]] check them. With certain HLA types, carbamazepine sits in the holder and makes the body's own skin look foreign. T cells attack.

{rows}
| Gene type | Medicines | Reaction | Found in |
|---|---|---|---|
| HLA-B*15:02 | Carbamazepine, oxcarbazepine, phenytoin; weaker link with lamotrigine | Stevens-Johnson syndrome, toxic epidermal necrolysis | South East Asia above all; also some people in India and East Asia |
| HLA-A*31:01 | Carbamazepine | [[DRESS = a drug reaction with fever, rash, swollen glands, raised eosinophils and organ damage]]; also Stevens-Johnson syndrome | Europe, Japan and many other groups |

A negative test lowers the risk. It does not remove it. Every patient still needs the same-day rule for a new rash.

:::recall
1. Why is acute-on-chronic lithium toxicity the most dangerous pattern? || The brain is already loaded, so neurotoxicity is severe at lower blood levels.
2. Why does dialysis work well for lithium? || It is small, water-soluble and not protein-bound.
3. Name a valproate toxicity that can occur with normal liver tests. || Hyperammonaemic encephalopathy.
4. Which HLA variant links carbamazepine to SJS in Asian populations? || HLA-B*15:02 (HLA-B*1502).
:::

:::mcq
Q: A woman on valproate and topiramate becomes drowsy and confused. Her valproate level and liver tests are normal. Which test is most useful next?
- Lithium level
- *Blood ammonia
- Thyroid function
- HLA typing
> Ammonia can be high while the valproate level and liver tests are normal, and topiramate makes this likelier. A lithium level is useless, as she does not take lithium. Thyroid function would not explain a quick change. HLA typing is about rash, not confusion.
:::

:::mcq
Q: Two people have a lithium level of 2.0 mmol/L. Anil took it by mistake once and has never been on it. Bela has taken it for ten years and has been dry for a week. Who is likely to have the worse brain signs now, and why?
- Anil, because a person new to lithium has no tolerance to it at all
- *Bela, because her brain has been filling with lithium for some time
- Both the same, because the same blood level means the same danger
- Neither, because brain signs do not begin until the level passes 4.0
> Bela's brain is already loaded, so the same blood level does more harm. Anil's brain is still nearly empty, though he must be watched, since it can fill later. The same blood level does not mean the same danger. Brain signs can come far below 4.0, above all in chronic poisoning.
:::

## 5.5 Reproductive safety in depth [core][advanced]
You have met the rules. Here are the numbers behind them, and the plan that follows. Numbers help, because fear and false comfort both do harm in this conversation.

### Valproate: what the numbers show
- **Body**: major birth defects in about **10%** of exposed pregnancies. They include the spine, heart, limbs and palate. The background figure is about 2 to 3%.
- **Brain**: lower IQ, autism, ADHD or learning difficulties in up to **30 to 40%** of exposed children.
- **Dose**: both risks rise with dose. No dose is known to be safe.
- **Time**: the spine forms in the first weeks. The brain grows for all nine months, so harm to development is possible throughout.

Folic acid lowers spine defects in general. It does **not** protect the developing brain from valproate.

### The rules, and an open question about fathers
In the UK a girl or woman who must take valproate follows a [[pregnancy prevention programme = a formal plan of reliable contraception, yearly review and signed information for anyone who could become pregnant]]. Since 2024 two specialists must agree before anyone under 55, man or woman, starts it.

For men the evidence is still argued about. One set of studies suggested a small extra risk of developmental problems in children fathered on valproate. An analysis in 2026 found no increase. While this is open, UK advice is reliable contraception during treatment and for three months after.

### Lithium: an old fear, revised
In the 1970s a register of reported cases made people fear [[Ebstein's anomaly = a rare heart defect in which one heart valve sits too low]]. Reports of bad outcomes were more likely to be sent in, so the risk looked huge.

Large modern studies give a calmer figure. Heart defects rise from about **1 in 100** to about **2 in 100** exposed pregnancies. The risk is higher at higher doses. A detailed heart scan of the baby is offered.

How you say this matters. "It doubles the risk" frightens. "98 out of 100 babies have no heart defect" is the same fact.

### The level through pregnancy
In pregnancy the kidneys filter more, so lithium clears faster and the level **falls**. The dose is often raised to keep the mother well. At delivery, filtering drops back within days while the higher dose goes on. The level can **double**.

So many teams reduce or pause lithium at the start of labour and give enough fluid. They check the level within a day of delivery. NSAIDs for pain after birth are avoided.

Put the steps in order.

:::widget timeline
{"prompt": "Put these points in a planned pregnancy on lithium in order.", "events": [{"label": "Review the medicine and start folic acid before trying to conceive"}, {"label": "Early booking and a detailed fetal heart scan"}, {"label": "More frequent lithium levels as pregnancy advances"}, {"label": "Lithium dose reduced or held at the start of labour, with fluids"}, {"label": "Level checked within a day of delivery"}, {"label": "Close review in the weeks after birth, when relapse risk is highest"}], "why": "Risk to the baby is highest early; risk of toxicity peaks at delivery; risk of relapse peaks after birth. The plan follows those three peaks."}
:::

### The plan on one page
Each step lowers either the risk to the baby or the risk of relapse. Tap through and ask which.

:::widget flow
{"title": "Planning pregnancy with bipolar disorder", "layout": "chain", "nodes": [{"id": "g1", "label": "Before conception", "detail": "Review the medicine: switch away from valproate and carbamazepine; discuss lithium, lamotrigine or an antipsychotic; folic acid; plan care."}, {"id": "g2", "label": "First trimester", "detail": "Early booking, glucose screening if on antipsychotics, detailed fetal heart scan if on lithium."}, {"id": "g3", "label": "Second and third trimesters", "detail": "More frequent levels (lithium monthly, then weekly near term; lamotrigine as needed); doses often rise."}, {"id": "g4", "label": "Delivery", "detail": "Lithium dose reduced or held at the start of labour; fluids; level within a day; paediatric team aware."}, {"id": "g5", "label": "First weeks after birth", "detail": "Highest relapse risk. Protect sleep, family support, early review, lamotrigine dose reduced, breastfeeding plan."}], "caption": "Each step reduces either the risk to the baby or the risk of a relapse."}
:::

### Sunita, two days after delivery
:::widget decide
{"scene": "Sunita, 33, in Patna, has bipolar disorder and is nearly at full term in pregnancy on lithium 1000 mg, with a level of 0.7 mmol/L. She goes into labour overnight. The labour ward, not used to lithium, keeps her usual dose going, gives little fluid, and she has a long labour. Two days after delivery she is shaky, confused and vomiting.", "ask": "What went wrong, and what should happen now?", "choices": [{"label": "This is postpartum psychosis: start an antipsychotic and continue lithium", "verdict": "harm", "outcome": "Her confusion deepens and she has a seizure.", "why": "Confusion, coarse tremor and vomiting soon after delivery on lithium are toxicity until proved otherwise."}, {"label": "Lithium clearance fell abruptly at delivery while the dose and dehydration continued, so the level rose. Stop lithium now, give IV fluids, check the level, kidney function and the baby; restart at a lower dose once safe, with a postpartum plan", "verdict": "best", "outcome": "Her level is 1.9 mmol/L. With fluids she recovers in two days. She restarts at a lower dose and stays well.", "why": "Delivery is a high-risk moment for lithium toxicity. A written labour plan (reduce or hold the dose, fluids, early level) prevents it."}, {"label": "Stop lithium permanently and discharge her", "verdict": "harm", "outcome": "Three weeks later she develops postpartum mania.", "why": "The postpartum period is when she most needs protection from relapse."}]}
:::

### Relapse after birth
About **a third** of women with bipolar disorder relapse in the weeks after birth. Among those who stopped their medicine in pregnancy, the figure is much higher.

Postpartum psychosis can develop within hours, and the mother may seem well in between. The baby may be drawn into her false beliefs. It needs **admission the same day**, if possible with the baby. More on this is in [[bipolar disorder in special groups -> bipolar/2.4]].

Sleep is a treatment here. In the first weeks somebody else takes one night feed.

:::recall
1. What proportion of valproate-exposed children have neurodevelopmental problems? || Up to about 30 to 40%.
2. How large is the heart malformation risk with lithium in modern studies? || About 2 in 100 exposed pregnancies, against about 1 in 100.
3. What happens to lithium levels at delivery? || They can rise sharply as clearance falls.
4. About what proportion of women with bipolar disorder relapse after birth? || About a third, more if medication was stopped.
:::

:::mcq
Q: Which statement about lithium in pregnancy is MOST accurate today?
- It causes Ebstein's anomaly in 1 in 10 pregnancies, so any woman who conceives on it should expect a baby who needs a heart operation
- *It slightly raises the risk of heart malformations, about 2 in 100 versus 1 in 100, so a planned, monitored choice may be reasonable
- It is safer than every other option in every case, so other medicines should be changed to it before a pregnancy
- It must always be stopped in the first trimester, on the day of the test, whatever happened in earlier episodes
> About 2 in 100 against 1 in 100 is what large modern studies find, so continuing with careful monitoring may be reasonable. Ebstein's anomaly in "1 in 10 pregnancies" comes from the old fear, not from good data. It is not safer than every other option in every case, and other medicines are not changed to it before pregnancy; lamotrigine and some antipsychotics have lower risks. It need not always be stopped in the first trimester, and a sudden stop can bring relapse, most of all after bad earlier episodes.
:::

## 5.6 GABA-A receptor science, dependence and newer sleep medicines [core][advanced]
In 0.2 the GABA-A receptor was one lock. In truth it is a family of locks. That explains why zolpidem brings sleep without calm, why alcohol kills, and how a new medicine can help after childbirth.

### One receptor, many forms
The receptor is a ring of **five pieces**, called [[subunits = the separate pieces that join to make one receptor]], around the chloride gate. Most often there are two alpha, two beta and one gamma. GABA sits between alpha and beta. Benzodiazepines sit between **alpha and gamma2**. Which kind of alpha is there decides what the medicine does.

{rows}
| Alpha type | Mostly in | What a benzodiazepine does there |
|---|---|---|
| Alpha1 | Cortex, thalamus, cerebellum | Sleepiness, memory gaps, part of the effect on fits; linked to dependence |
| Alpha2 and alpha3 | Fear circuits, spinal cord | Calms fear, relaxes muscles |
| Alpha5 | Hippocampus | Affects learning and memory |
| Alpha4 and alpha6, with delta | Outside the synapse, in thalamus and cerebellum | Almost nothing; these answer to neurosteroids |

### Three medicines explained by one table
- **Zolpidem** prefers alpha1. It brings strong sleepiness and little calm.
- **[[Neurosteroids = steroid-like substances that act on brain receptors, such as allopregnanolone]]** use another place on the receptor. They also reach the receptors outside the synapse, and so give a steady background calm. Zuranolone and brexanolone work this way. They are used after childbirth, in [[fast-acting treatments -> depression/5.3]].
- **Barbiturates** and a very large amount of alcohol can open the gate **by themselves**, without GABA. A benzodiazepine cannot. That is why barbiturates kill in overdose far more often.

Chemists have tried for years to make a medicine for alpha2 and alpha3 only: calm without sleepiness. Results so far are mixed.

### Four keys at the benzodiazepine site
:::widget receptor
{"receptor": "GABA-A", "title": "Full, partial and inverse at the benzodiazepine site", "caption": "Full agonist (diazepam): GABA's effect is boosted strongly. Partial agonist: a smaller boost, which researchers hoped would calm with less dependence. Inverse agonist: GABA's effect is reduced, bringing anxiety and even fits. Antagonist (flumazenil): it only blocks the site."}
:::

**Flumazenil** has no effect of its own in most people. In a dependent person it pushes the benzodiazepine off all at once. That is sudden withdrawal, and it can cause fits.

### How dependence builds
Three changes happen when the brake is pressed every day.

1. **Uncoupling**: the link between the benzodiazepine site and the GABA site weakens.
2. **New pieces**: the cell makes fewer sensitive subunits and more insensitive ones.
3. **A stronger accelerator**: the glutamate system turns itself up.

Follow the loop. The cruel part is the last step, where relief feels like proof that the tablet is needed.

:::widget flow
{"title": "Benzodiazepine dependence: the adaptation loop", "layout": "cycle", "nodes": [{"id": "b1", "label": "Regular benzodiazepine", "detail": "The GABA brake is strengthened every day."}, {"id": "b2", "label": "The brain compensates", "detail": "Receptors uncouple and change subunits; glutamate activity rises."}, {"id": "b3", "label": "Less effect", "detail": "Sleep and calm need more drug: tolerance."}, {"id": "b4", "label": "Dose missed or reduced", "detail": "The brake weakens while the accelerator is still turned up."}, {"id": "b5", "label": "Withdrawal", "detail": "Anxiety, insomnia, tremor, sensitivity to light and sound, and after long or high use, seizures. Taking the drug relieves it, which feels like proof that it is needed."}], "caption": "A slow taper lets the brain reverse each adaptation step by step."}
:::

### Why the timing of tolerance matters
Tolerance does not come evenly. Sleepiness fades within days to weeks. The calming effect fades more slowly. **Memory gaps and unsteadiness may never fully fade**, above all in older people.

So after two years, Mr Rao, 74, may get no better sleep from his tablet and still be at risk of falling. Ask what the tablet does for him now, not what it did in the first week.

Reversing the three changes takes time, and this is the reason behind the slow pace in [[stopping benzodiazepines safely -> stabilisers/2.4]].

### What sedatives do to the night
Sleep has stages, which you can read about in [[sleep in plain words -> more-disorders/1.2]]. Compare the deep stage before and after.

This is why someone can say, "I slept eight hours on the tablet, and I still feel tired." The hours are there. Part of the deep sleep is not. When the tablet stops, dreams can come back strongly for some nights. Warn the person, because it passes.

:::widget hypnogram
{"title": "What a sleeping tablet does to the night", "caption": "Benzodiazepines and Z-drugs mostly add light stage N2 sleep. Benzodiazepines also shave off deep N3 and some REM, so the night is longer but not the same. Orexin blockers switch off the wake signal instead and change the stages much less."}
:::

### Turning off the wake signal
Cells in the [[hypothalamus = a small area deep in the brain that runs sleep, hunger, temperature and hormones]] make **orexin**, also called hypocretin. It holds you awake. In [[narcolepsy = a brain disorder with sudden sleep attacks, often because orexin cells are lost]] these cells are lost.

**Dual orexin receptor antagonists** block both orexin receptors: suvorexant, lemborexant and daridorexant. Daridorexant was approved in the US in January 2022. They do not press the brake. They let go of the accelerator of wakefulness. There is less rebound and less dependence than with Z-drugs. Still, people can be drowsy the next day and have vivid dreams, and they are **not used in narcolepsy**.

:::recall
1. Between which subunits do benzodiazepines bind? || Alpha and gamma2.
2. Which alpha subunit mediates sedation, and which anxiety relief? || Alpha1; alpha2 and alpha3.
3. Why are barbiturates more dangerous than benzodiazepines in overdose? || They can open the chloride channel directly, without GABA.
4. How do orexin antagonists promote sleep? || They block the hypothalamic wake signal.
:::

:::mcq
Q: Zolpidem is strongly sedating but a weak anxiolytic mainly because it:
- Blocks histamine receptors in the cortex
- *Prefers alpha1-containing GABA-A receptors
- Acts on orexin receptors that keep us awake
- Is an inverse agonist at the GABA-A receptor
> Zolpidem prefers receptors with alpha1, which carry sleepiness, and has little effect at alpha2 and alpha3, which carry calm. Blocking histamine is how promethazine works. Orexin receptors are the target of daridorexant, which stops them keeping us awake. An inverse agonist would cause anxiety and wakefulness.
:::

## 5.7 ICD-11 and guidelines say [core][advanced]
Mechanisms explain. Guidelines decide what is reasonable on Monday morning in OPD. Here is what changes in ICD-11 and what most guidelines agree on.

### What ICD-11 says
- **Bipolar type I** needs at least one manic or mixed episode. A **single** manic episode is enough. In ICD-10 it was only "manic episode", and the bipolar name came with the second one.
- **Bipolar type II** needs at least one hypomanic and one depressive episode.
- **Mixed episodes** stand as a type of their own. They tend to do less well on lithium and better on valproate or an antipsychotic.
- **Insomnia** has a place in a separate chapter on sleep and waking. It is a condition in itself, not only a sign of something else.
- **Dependence on sedatives and withdrawal from them** are coded, and withdrawal can be marked as coming with fits, with false perceptions or with delirium.

The full comparison is in [[beyond DSM -> bipolar/5.4]].

### What guidelines agree on for bipolar disorder
- **Lithium** is the first choice for long-term prevention in most international guidelines.
- **Valproate** is not started in girls and women who could become pregnant. The only exception is when nothing else works or suits, with a pregnancy prevention programme.
- **Lamotrigine** is mainly for preventing depression.
- **Antidepressants alone** are not advised in bipolar I disorder.

### What they agree on for anxiety and sleep
- **Benzodiazepines**: short courses only. New prescriptions of alprazolam are best avoided. People who have taken one for a long time are reviewed and offered a supported taper, never cut off.
- **Insomnia**: CBT-I first, also in online form. Medicines only for a short time.

### What is different in India
Guidance from the Indian Psychiatric Society fits these rules to real clinics.

- Lithium is **cheap**, but it needs a laboratory. In a town without one, that can decide the choice.
- The **HLA-B*15:02** test is advised before carbamazepine where it can be had.
- Benzodiazepines are bought **over the counter**, so always ask about them.

Think of Lakshmi, who lives four hours from the nearest laboratory. "First choice" on paper may not be the safest choice for her. Say so openly, and write down why.

### Good practice, or a common error?
:::widget sort
{"prompt": "Good practice or a common error?", "buckets": ["Good practice", "Common error"], "items": [{"text": "Starting valproate in a 20-year-old woman with no contraception plan", "bucket": 1}, {"text": "Giving written sick-day rules to everyone on lithium", "bucket": 0}, {"text": "Prescribing alprazolam every night for two years", "bucket": 1}, {"text": "Testing HLA-B*1502 before carbamazepine in a patient of Indian ancestry", "bucket": 0}, {"text": "Halving lamotrigine when valproate is added", "bucket": 0}, {"text": "Giving activated charcoal for a lithium overdose", "bucket": 1, "why": "Charcoal does not bind lithium."}, {"text": "Offering CBT-I before any sleeping tablet", "bucket": 0}]}
:::

:::recall
1. Which mood stabiliser do most guidelines put first for long-term bipolar treatment? || Lithium.
2. What is first-line for chronic insomnia? || CBT-I.
3. Can ICD-11 bipolar I be diagnosed after a single manic episode? || Yes.
:::

:::mcq
Q: Which statement reflects current guidance on benzodiazepines?
- Use alprazolam first for panic disorder long-term, if the panic attacks stay away
- *Short courses only, avoid new alprazolam prescriptions, and offer supported tapering to long-term users
- Stop all long-term users abruptly, since a taper only makes withdrawal longer
- They are first-line for insomnia ahead of CBT-I, as long as the lowest dose is taken every night
> Short courses, no new alprazolam where it can be avoided, and a supported taper for long-term users is what guidance says. To use alprazolam first and long-term goes against it, even if panic attacks stay away. To stop all long-term users abruptly can cause fits, while a taper makes withdrawal milder, not only longer. CBT-I, not a tablet every night, is first-line for insomnia.
:::
`;
