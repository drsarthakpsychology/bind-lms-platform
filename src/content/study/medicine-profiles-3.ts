/* Module · Medicines one by one, Part III (Advanced level). Original text written for VIBHA School of Psychology. */
export const part3 = String.raw`
# Part III · Advanced: receptors, enzymes, genes and risk

## 3.1 Occupancy, intrinsic activity and the logic of dosing [core][advanced]
Dr Arora, a trainee in Delhi, has a patient who still hears voices on risperidone 6 mg. He wants to double the dose. Part II told you which receptor risperidone blocks. To answer him you need three finer questions: how many receptors are covered, how strongly each one still signals, and how fast the medicine lets go.

### How many receptors are covered
A [[PET scan = a brain scan that uses a weak radioactive tracer to show where a substance binds]] can show the share of D2 receptors that a medicine covers in a living person. That share is the [[occupancy = the share of a receptor type that a medicine is covering, in percent]]. The same pattern came up in many studies.

{rows}
| D2 occupancy in the striatum | What usually follows |
|---|---|
| Below about 60% | Response is unlikely |
| About **65 to 80%** | The useful window for most people |
| Above about 72% | Prolactin rises |
| Above about 78 to 80% | Stiffness and restlessness become likely |

Haloperidol 2 to 5 mg, risperidone 2 to 4 mg or olanzapine 10 to 20 mg a day already reaches the window. These are averages. One person stiffens at 70%, another is comfortable at 82%.

### Why doubling the dose disappoints
Occupancy does not rise in a straight line. The first milligrams find many free receptors. Later ones find few. Such a curve is called **hyperbolic**: steep at first, then nearly flat.

Suppose 4 mg covers 75%. Doubling to 8 mg does not give 150%. It gives about 86%. The benefit has hardly moved, and the person has crossed the line for stiffness. If the window is reached and voices remain, the problem is not too little block.

How these numbers were measured is told in [[occupancy, affinity and the fast-off idea -> antipsychotics/5.1]].

### What an antagonist does to the curve
On a dose curve, three different things can change. Try each setting and say which one moved.

:::widget curve
{"kind": "dose-response", "title": "Potency, efficacy and the partial agonist ceiling", "caption": "A more potent medicine moves the curve left. A partial agonist has a lower ceiling. An antagonist moves the messenger's curve to the right, so more messenger is needed for the same effect.", "show": "antagonist"}
:::

- **Potency**: how many milligrams are needed. Haloperidol is more potent than chlorpromazine. That does not make it better.
- **Efficacy**, also called [[intrinsic activity = how strongly a medicine switches a receptor on once it has bound, from none to full]]: how high the effect can go.
- **Antagonism**: how much the messenger's own effect is pushed back.

### Ninety percent covered, and no stiffness
Aripiprazole, brexpiprazole and cariprazine cover **90% or more** of D2 receptors. By the table above, everyone should be stiff. They are not. Set the receptor to a partial agonist and see why.

:::widget receptor
{"receptor": "D2", "title": "Why a partial agonist can occupy most receptors without parkinsonism", "caption": "Set the receptor to partial agonist and imagine 90% of receptors filled this way. Each still passes some signal, so movement circuits keep working, while the excess dopamine signal of psychosis is reduced. Compare with an antagonist at the same occupancy."}
:::

Each covered receptor still passes part of the signal. So the movement circuit keeps running. The price is different: restlessness, not rigidity.

### From full signal to none
Place the medicines on one ladder of intrinsic activity. Open each step from the top.

:::widget layers
{"title": "The spectrum of intrinsic activity at D2 receptors", "shape": "stack", "layers": [{"label": "Full agonist (dopamine itself, bromocriptine)", "detail": "Maximal signalling. Too much in the mesolimbic pathway is linked with psychosis."}, {"label": "Partial agonist with higher activity (older experimental agents)", "detail": "Too much intrinsic activity: can worsen psychosis. Never marketed as antipsychotics."}, {"label": "Aripiprazole", "detail": "About a quarter to a third of dopamine's activity. Stabilises; more akathisia, little prolactin or parkinsonism."}, {"label": "Brexpiprazole and cariprazine", "detail": "Lower intrinsic activity than aripiprazole (brexpiprazole), or D3 preference (cariprazine). Slightly less akathisia, a little more like an antagonist."}, {"label": "Silent antagonist (haloperidol, risperidone)", "detail": "No signalling. Blocks dopamine fully at high occupancy: effective, but movement and prolactin effects."}], "caption": "The 'Goldilocks' zone for antipsychotic action is between too much and none."}
:::

Too high on the ladder, and the medicine feeds psychosis. At the bottom, it treats psychosis but stiffens. The useful middle zone is narrow. More is in [[partial agonists -> antipsychotics/5.2]].

### Letting go quickly
Clozapine and quetiapine break the window in the other direction. They work at **low** occupancy, often below 60%. They also leave the receptor fast. Dopamine comes in short bursts, and a medicine that lets go quickly leaves room for each burst. So the movement circuit and prolactin are spared.

That fast release cannot be the whole story of clozapine. It helps people whom other medicines do not, so other targets must matter too.

**Amisulpride** offers a third surprise. In low doses it blocks mainly the receptors on the **sending** cell, which act as a brake on release. Block the brake, and a little more dopamine is released. This may explain why 50 to 300 mg can help a person who is flat and withdrawn.

### What serotonin 2A adds
Most second-generation medicines block 5-HT2A more strongly than D2. These receptors act as a brake on dopamine release in the movement circuit and the front of the brain. Block the brake, and some dopamine returns where it is needed. In the picture, find both receptors.

:::widget link
{"figure":"antipsychotic-d2","title":"An antipsychotic at the dopamine synapse","note":"First find the D2 block. Then picture extra dopamine arriving because a serotonin brake was lifted. The two compete for the same receptor."}
:::

**Pimavanserin** acts on 5-HT2A alone and never touches D2. It eases the hallucinations of Parkinson's disease without worsening movement. It is an **inverse agonist**, so it pushes the receptor's signal below its resting level. In schizophrenia, blocking 5-HT2A alone has not been enough.

### An antipsychotic that does not block dopamine
[[Xanomeline-trospium = the first schizophrenia medicine that works on acetylcholine receptors and does not block dopamine receptors]] was approved in the US in September 2024. One molecule works in the brain, and the other protects the body. Follow both.

:::widget flow
{"title": "How xanomeline-trospium splits brain and body", "layout": "chain", "nodes": [{"id": "a", "label": "Xanomeline enters the brain", "detail": "Stimulates M1 and M4 muscarinic receptors."}, {"id": "b", "label": "M4 in the striatum", "detail": "Muscarinic M4 activation reduces dopamine release from midbrain neurons projecting to the striatum, lowering the excess dopamine linked to psychosis, without blocking D2."}, {"id": "c", "label": "M1 in the cortex", "detail": "May support cognition and modulate cortical circuits."}, {"id": "d", "label": "Xanomeline also acts in the body", "detail": "Peripheral muscarinic stimulation causes nausea, vomiting, sweating and salivation."}, {"id": "e", "label": "Trospium blocks the body's receptors", "detail": "A quaternary amine that stays out of the brain, it blocks peripheral muscarinic receptors and reduces those side effects."}, {"id": "f", "label": "Remaining side effects", "detail": "Constipation, dyspepsia, raised pulse, urinary retention risk; little weight gain, prolactin or EPS."}], "caption": "Two molecules, one designed for the brain and one designed to stay out of it."}
:::

### How good is the proof so far?
Be honest about the evidence. Short trials in acute schizophrenia were positive. A 2025 trial that **added** it to another antipsychotic missed its main goal. Other muscarinic medicines have had mixed results. As of November 2026 it is not sold in India.

Its side effects follow from acetylcholine: nausea, vomiting, constipation, a faster pulse and trouble passing urine. It adds little weight and raises prolactin little. It is taken twice a day on an empty stomach. The mechanism is told more fully in [[beyond dopamine -> antipsychotics/5.3]].

:::deeper Two ideas that did not work out, and one that explains why
**TAAR1 agonists** (ulotaront, ralmitaront) promised psychosis treatment without D2 block. In large phase 3 trials they did no better than placebo.

**Why some people never respond to D2 block** has a possible answer. Scans suggest that most people with schizophrenia make too much dopamine. Many of those with treatment-resistant illness make a normal amount. Their voices may arise from another system, perhaps glutamate. Blocking dopamine harder would not help them.
:::

### Dr Arora's plan
You now have everything needed to advise him.

:::widget decide
{"scene": "Dr Arora, a trainee in Delhi, has a patient with schizophrenia who has only partly responded to an adequate trial of risperidone 6 mg with good adherence. He proposes raising risperidone to 12 mg 'to push D2 occupancy higher'.", "ask": "What does receptor pharmacology suggest?", "choices": [{"label": "Raise to 12 mg; more occupancy means more response", "verdict": "harm", "outcome": "The patient develops marked parkinsonism and galactorrhoea, with no gain in response.", "why": "At 6 mg risperidone D2 occupancy is already at or above the therapeutic window. Further increases add side effects, not efficacy."}, {"label": "Check adherence and plasma level if possible, consider comorbid substance use, then switch to a different antipsychotic; if two adequate trials fail, offer clozapine", "verdict": "best", "outcome": "The level confirms adequate exposure. After a trial of olanzapine fails, clozapine produces a clear response.", "why": "Non-response at adequate occupancy points to a different neurobiology (for example normal striatal dopamine synthesis in treatment-resistant schizophrenia), which further D2 blockade does not address."}, {"label": "Add a second antipsychotic of the same kind indefinitely", "verdict": "ok", "outcome": "Little benefit; side effects increase.", "why": "Antipsychotic polypharmacy has limited evidence except for specific combinations such as clozapine plus aripiprazole or amisulpride."}]}
:::

:::recall
1. What is the usual striatal D2 occupancy window for antipsychotic effect? || About 65% to 80%.
2. Above what occupancy do movement side effects become likely? || About 78% to 80%.
3. Why can aripiprazole occupy over 90% of D2 receptors without parkinsonism? || As a partial agonist, each occupied receptor still transmits some signal.
4. How does xanomeline reduce psychosis without blocking D2? || M4 muscarinic agonism reduces striatal dopamine release.
5. Why is trospium added to xanomeline? || To block peripheral muscarinic side effects without entering the brain.
6. A dose of 4 mg covers 75% of receptors. Roughly what does 8 mg cover, and what follows? || About 86%, not 150%. Little extra benefit, and stiffness becomes likely.
:::

:::mcq
Q: A patient on haloperidol 20 mg has severe parkinsonism and no further improvement over 10 mg. The best explanation is:
- Haloperidol is not a true antipsychotic; it only makes people calm and stiff for a while
- *D2 occupancy was already in the therapeutic window; extra dose mainly adds side effects
- Tolerance to haloperidol has built up; the dose must be raised again to get the same effect
- Haloperidol is a partial agonist; at a high dose it starts to act like dopamine by itself
> Haloperidol is one of the best-known antipsychotics, so "not a true antipsychotic" is untrue. "D2 occupancy was already in the therapeutic window" is right: the curve is flat there, and only harm grows. Tolerance to haloperidol, where a dose must be raised for the same effect, would not explain the stiffness. Haloperidol is a full blocker, not a partial agonist that can act like dopamine.

Q: Which drug treats Parkinson's disease psychosis through selective 5-HT2A inverse agonism?
- Haloperidol
- *Pimavanserin
- Risperidone
- Amisulpride
> Haloperidol blocks D2 and would worsen Parkinson's disease. Pimavanserin is right: it acts on 5-HT2A and leaves D2 alone. Risperidone blocks both and can worsen movement. Amisulpride blocks D2 and D3.

Q: A woman takes aripiprazole. A scan shows 92% of her D2 receptors covered, yet she moves freely. What explains this best?
- The scan must have been read wrongly
- Aripiprazole acts only on serotonin
- *Each covered receptor still passes some signal
- She has more receptors than most people
> The scan can be right, since partial agonists do cover this many. Aripiprazole acts on serotonin too, but D2 is its main target. "Each covered receptor still passes some signal" is right, so her movement circuit keeps working. The number of her receptors would not explain a share of 92%.
:::

## 3.2 Enzymes, genes and blood levels [core][advanced]
Two sisters take the same 10 mg of escitalopram. One feels nothing, and the other is sick for weeks. The dose is equal, but the levels in their blood may not be. This section shows how to work out why, from first principles.

### Five enzymes to know
Most interactions go through a handful of liver enzymes. Learn each one by its best-known pair.

{rows}
| Enzyme | Clears, among others | Slowed by | Speeded up by |
|---|---|---|---|
| **CYP1A2** | Clozapine, olanzapine, duloxetine, agomelatine, caffeine | Fluvoxamine, ciprofloxacin | **Tobacco smoke** |
| **CYP2D6** | Tricyclics, risperidone, aripiprazole, haloperidol, atomoxetine, venlafaxine, vortioxetine | **Fluoxetine, paroxetine, bupropion**; duloxetine less | Hardly anything |
| **CYP3A4** | Quetiapine, lurasidone, cariprazine, alprazolam, buprenorphine, methadone | Clarithromycin, ketoconazole, ritonavir, grapefruit | **Carbamazepine**, phenytoin, rifampicin, St John's wort |
| **CYP2C19** | Escitalopram, citalopram, sertraline in part, diazepam | Fluvoxamine, omeprazole, fluoxetine | Rifampicin |
| **UGT**, a joining enzyme | Lamotrigine, valproate, lorazepam | Valproate, for lamotrigine | Carbamazepine, oestrogen pills |

In smoke, tar compounds called polycyclic aromatic hydrocarbons speed up the enzyme, not nicotine. So nicotine patches do not keep clozapine down.

### Five steps for any interaction
You need not memorise hundreds of pairs. The medicine whose level may change is the **victim**. The one that causes the change is the **perpetrator**. Tap through the steps.

:::widget flow
{"title": "Predicting an interaction step by step", "layout": "chain", "nodes": [{"id": "a", "label": "Name the victim drug", "detail": "The drug whose level may change. Is its therapeutic index narrow (clozapine, lithium, tricyclics, carbamazepine)?"}, {"id": "b", "label": "Find its main clearance route", "detail": "Which enzyme, or the kidney? For clozapine, CYP1A2 (with 3A4 and 2C19)."}, {"id": "c", "label": "Name the perpetrator", "detail": "Does the new drug or habit inhibit, induce, or compete for that route? Fluvoxamine strongly inhibits 1A2; smoke induces it."}, {"id": "d", "label": "Predict direction and timing", "detail": "Inhibition raises levels within days. Induction lowers levels more slowly, as new enzyme is made, and wears off just as slowly after stopping."}, {"id": "e", "label": "Decide and monitor", "detail": "Avoid, adjust dose, or monitor levels and clinical signs; tell the patient what to watch for."}], "caption": "Every interaction question can be answered with these five steps."}
:::

Timing deserves a pause. Jamming an enzyme works **within days**. Building new enzyme takes **one to three weeks**, and so does losing it again. So when carbamazepine is stopped, quetiapine or clozapine can climb to a poisonous level two weeks later, when nobody is looking.

### Rise or fall?
Name the victim and its enzyme before you place each card.

:::widget sort
{"prompt": "Will the level of the first medicine rise or fall?", "buckets": ["Rises", "Falls"], "items": [{"text": "Quetiapine when carbamazepine is added", "bucket": 1}, {"text": "Risperidone when fluoxetine is added", "bucket": 0}, {"text": "Clozapine when ciprofloxacin is added", "bucket": 0}, {"text": "Lamotrigine when an oestrogen-containing contraceptive is started", "bucket": 1}, {"text": "Aripiprazole when paroxetine is added", "bucket": 0, "why": "Halve the aripiprazole dose with strong CYP2D6 inhibitors."}, {"text": "Methadone when rifampicin is started for tuberculosis", "bucket": 1, "why": "Withdrawal may follow; dose increases are often needed."}, {"text": "Lurasidone when clarithromycin is added", "bucket": 0, "why": "Strong CYP3A4 inhibitors are contraindicated with lurasidone."}, {"text": "Olanzapine when a heavy smoker is admitted to a no-smoking ward", "bucket": 0}]}
:::

:::safety Numbers worth remembering
When a person on clozapine stops smoking, the level rises by about **half within a week**. Doctors often cut the dose by a quarter to a third and check the level. With a strong CYP2D6 blocker, aripiprazole is **halved**.
:::

### Medicines that must be switched on
Some medicines are swallowed inactive. A liver enzyme turns them into the working form. This is a [[prodrug = a medicine that is inactive until the body changes it into its working form]]. Here a jammed enzyme means **too little** effect, not too much.

- **Codeine** becomes morphine through CYP2D6. With fluoxetine or paroxetine it gives little pain relief.
- **Tramadol** needs CYP2D6 too. With an SSRI it also adds the danger of serotonin toxicity and fits.
- **Tamoxifen**, after breast cancer, needs CYP2D6. Paroxetine and fluoxetine are avoided with it.
- **Clopidogrel**, after a heart stent, needs CYP2C19. Omeprazole and fluoxetine can weaken it.

### Genes: slow and fast livers
Enzymes are built from genes, and genes differ. A [[poor metaboliser = a person whose gene makes little or no working enzyme, so the medicine builds up]] gets more side effects from a normal dose. An [[ultrarapid metaboliser = a person with extra working enzyme, who clears a medicine very fast]] may get no benefit. With codeine it is the reverse: the ultrarapid person makes too much morphine, and breathing can slow.

Poor metabolisers of **CYP2C19** are more common in South Asia, about 1 to 2 in 10 people or more. That may be the story of our two sisters, since this enzyme clears escitalopram. For **CYP2D6** the figure in India is about 2 to 5 in 100.

A gene test guides the dose of some medicines. It does not tell you which antidepressant will work. It is most useful after repeated bad reactions, or when good doses keep failing.

### When a gene result matters less than it seems
A poor CYP2D6 result on a report looks alarming for risperidone. Follow the medicine, and see why it often is not.

:::widget journey
{"drug": "Risperidone", "target": "dopamine D2 and serotonin 2A receptors", "route": "oral", "notes": {"liver": "CYP2D6 converts risperidone into 9-hydroxyrisperidone, which is paliperidone and almost as active. A poor metaboliser makes less of it but keeps more risperidone, so the total active amount changes less than you might expect.", "blood": "The useful number is the sum of the two, the active moiety.", "out": "Paliperidone leaves mainly through the kidneys, so kidney disease, not CYP2D6, is what most changes it."}, "caption": "Stop at the liver and then at the exit. A gene result matters most when it changes the total amount of active drug, not just which molecule carries it."}
:::

The lesson is general. Ask whether the **total** of active medicine changes, not only the part on the report.

### Genes that warn of a skin reaction
Another kind of gene does not change the level at all. It changes how the immune system sees the medicine. **HLA-B*15:02** greatly raises the risk of Stevens-Johnson syndrome with **carbamazepine**. The risk is smaller with oxcarbazepine, phenytoin and lamotrigine.

About 10 to 15 in 100 people carry it in parts of South East Asia. In India it varies: rarer in most groups, higher in some north-eastern communities. Another variant, HLA-A*31:01, is linked with carbamazepine reactions in several peoples.

### Ms Lalthlamuani and carbamazepine
Her family comes from Mizoram. Decide what should happen before the first tablet.

:::widget decide
{"scene": "Ms Lalthlamuani, 27, of Mizo ancestry, has bipolar disorder and epilepsy. Her neurologist suggests carbamazepine. She has never had a severe drug reaction.", "ask": "What should happen before starting carbamazepine?", "choices": [{"label": "Start at once; skin reactions are rare", "verdict": "harm", "outcome": "Soon after, she develops blistering of the skin and mouth (Stevens-Johnson syndrome) and is admitted to a burns unit.", "why": "People of Southeast Asian and some South Asian ancestry have higher rates of HLA-B*15:02, which sharply increases the risk of SJS and TEN with carbamazepine."}, {"label": "Test for HLA-B*15:02 if available; if positive or if testing is not possible and risk is high, choose an alternative (for example lithium for bipolar disorder or levetiracetam for epilepsy after discussion with the neurologist)", "verdict": "best", "outcome": "She tests positive. Alternatives are chosen; she stays well without a skin reaction.", "why": "Pre-emptive HLA testing prevents a large share of carbamazepine-induced SJS and TEN in at-risk populations."}, {"label": "Start carbamazepine with an antihistamine to prevent rash", "verdict": "harm", "outcome": "The antihistamine does not prevent the immune reaction.", "why": "SJS and TEN are T-cell mediated, not prevented by antihistamines."}]}
:::

A negative test lowers the risk. It does not remove it, so any rash still needs a doctor the same day.

### When to measure a level
[[Therapeutic drug monitoring = measuring the amount of a medicine in the blood to guide the dose]] answers three questions. Is it too much? Is it too little? Is it being taken? Take the blood just before the next dose, or 12 hours after the last dose of lithium.

{rows}
| Medicine | Usual range | When |
|---|---|---|
| **Lithium** | 0.6 to 1.0 mmol/L, by illness and age | Always |
| **Clozapine** | At least 350 micrograms per litre | Poor response, side effects, smoking change |
| Olanzapine | About 20 to 40 micrograms per litre | Poor response |
| Valproate | 50 to 125 mg per litre | Mania often needs 80 to 125 |
| Carbamazepine | 4 to 12 mg per litre | After the first weeks |
| Nortriptyline | 50 to 150 nanograms per millilitre | Higher doses |

A low level with a poor response means the medicine never had its chance. A good level with a poor response means it is the wrong medicine. That one distinction can save months.

:::deeper What gene guidelines actually advise
International groups publish dose advice by gene result. For a CYP2C19 poor metaboliser they suggest about half the usual dose of escitalopram or sertraline, or a different medicine. For CYP2D6 there is advice on tricyclics, atomoxetine, aripiprazole, brexpiprazole, pimozide and vortioxetine.

Should everyone be tested before the first tablet? Trials show a small gain on average, mostly in people whose result really changes the choice. Whether it is worth the cost for everyone is still argued. The kinetics behind it are in [[pharmacogenomics in practice -> pharmacokinetics/5.5]].
:::

:::recall
1. Which enzyme does tobacco smoke induce, and which antipsychotics does that affect? || CYP1A2; clozapine and olanzapine.
2. Name three strong CYP2D6 inhibitors. || Fluoxetine, paroxetine, bupropion.
3. Name three strong enzyme inducers. || Carbamazepine, phenytoin, rifampicin (also St John's wort).
4. Why do induction interactions take longer than inhibition interactions? || New enzyme has to be made, and later lost, which takes time.
5. Which medicines need regular blood levels? || Lithium (essential), clozapine, valproate, carbamazepine, nortriptyline when indicated.
6. Carbamazepine is stopped in a man who also takes quetiapine. What is the danger, and when? || Over the next one to three weeks the extra enzyme disappears and quetiapine rises, with sleepiness and falls.
:::

:::mcq
Q: A patient on clozapine is prescribed ciprofloxacin for a urinary infection. The likely effect is:
- Lower clozapine levels, with a risk that the voices come back
- *Higher clozapine levels, with risk of sedation and seizures
- No change, because antibiotics do not touch liver enzymes
- Agranulocytosis directly caused by ciprofloxacin within days
> Lower clozapine levels follow smoking or carbamazepine. Higher clozapine levels is right: ciprofloxacin blocks CYP1A2, and infection adds to the rise. "No change, because antibiotics do not touch liver enzymes" is a dangerous guess. Agranulocytosis comes from clozapine itself, not directly from ciprofloxacin.

Q: Codeine gives little pain relief to a patient on fluoxetine because:
- Fluoxetine blocks opioid receptors, so codeine cannot reach them
- *Fluoxetine inhibits CYP2D6, which activates codeine to morphine
- Codeine induces fluoxetine metabolism, so both leave very fast
- They compete for the kidney, so codeine leaves in the urine
> Fluoxetine does not block opioid receptors, so codeine can reach them. "Fluoxetine inhibits CYP2D6" is right, so codeine is not turned into morphine. Codeine does not induce the metabolism of fluoxetine or make both leave fast. They do not compete for the kidney in any important way, and little codeine leaves in the urine.

Q: Thomas takes clozapine and wants to quit smoking with nicotine patches. What should the team expect?
- The patches will hold the clozapine level steady
- *The clozapine level will rise in spite of patches
- The clozapine level will fall as tar leaves him
- The patches will jam CYP1A2 and stop clozapine
> Patches hold nicotine steady, not the enzyme. A rise in spite of patches is right: tar, not nicotine, had been speeding up CYP1A2. The level will not fall; it falls when a person starts smoking. Nicotine patches do not jam CYP1A2.
:::

## 3.3 Dangerous syndromes and how to tell them apart [core][advanced]
A person on psychiatric medicines is hot, confused and shaking. Four or five different emergencies look like this, and the treatment of one can kill in another. This section gives you an order for sorting them. Everyone in this section needs a hospital. Your task is to notice, to say what was taken and when, and to send.

### The first sort: speed, muscles, skin
Three clues do most of the work. How **fast** did it come? What are the **muscles** doing? Is the **skin** wet or dry? Open each branch.

:::widget flow
{"title": "A hot, confused patient on psychiatric medicines: first sorting", "layout": "tree", "nodes": [{"id": "r", "label": "Hot, confused, on psychotropics", "detail": "Check airway, breathing, circulation, temperature, glucose. Then look at the muscles, pupils, skin and the drug history."}, {"id": "ss", "label": "Serotonin toxicity", "detail": "Onset within hours of adding or increasing a serotonergic drug. Clonus (inducible, ocular), hyperreflexia worse in the legs, tremor, agitation, sweating, diarrhoea, dilated pupils.", "parent": "r"}, {"id": "nms", "label": "Neuroleptic malignant syndrome", "detail": "Onset over days, often after starting or raising an antipsychotic or stopping a dopamine agonist. Lead-pipe rigidity, slow responses, fever, autonomic instability, very high creatine kinase.", "parent": "r"}, {"id": "ach", "label": "Anticholinergic toxicity", "detail": "Hot, dry, flushed skin; dilated pupils; urinary retention; absent bowel sounds; delirium with picking behaviour; no sweating.", "parent": "r"}, {"id": "li", "label": "Lithium toxicity", "detail": "Coarse tremor, ataxia, dysarthria, myoclonus, vomiting and diarrhoea, confusion; check the lithium level and kidney function.", "parent": "r"}, {"id": "mh", "label": "Malignant hyperthermia", "detail": "During anaesthesia with volatile agents or suxamethonium; rigidity and rapidly rising temperature; treated with dantrolene in theatre.", "parent": "r"}, {"id": "inf", "label": "Infection, delirium, withdrawal", "detail": "Always consider sepsis, encephalitis, alcohol or benzodiazepine withdrawal, thyroid storm and heat stroke too.", "parent": "r"}], "caption": "Pace of onset, the muscle signs and the drug history do most of the sorting."}
:::

:::safety Before you sort, act
Fever with confusion, stiffness, jerking or a fit is an emergency. Call for medical help, give no more of the suspect medicine, and send every strip, syrup and packet with the person.
:::

### Three syndromes side by side
Cover one column and try to say it from the other two.

{compare}
| Clue | Serotonin toxicity | NMS | Anticholinergic |
|---|---|---|---|
| **Onset** | Hours | Days | Hours |
| **Muscles** | Jerking, brisk reflexes | Rigid like a lead pipe | Normal |
| **Skin** | Sweaty | Sweaty | Hot and dry |
| **Pupils** | Large | Normal | Large |
| **Bowel** | Loose, noisy | Normal or slow | Silent |
| **Mind** | Agitated | Slow, mute | Confused, picks at the air |

[[Clonus = a rhythmic jerking of a muscle, for example when the foot is pushed up quickly]] is the sign to look for in serotonin toxicity. It is found best at the ankles, and sometimes the eyes jerk too.

### Serotonin toxicity: fast, jerky and wet
It follows a **new or added** serotonin medicine, usually within hours. Common pairs are an SSRI with tramadol, or an MAOI with almost anything. Compare it with NMS point by point.

:::widget compare
{"title": "Serotonin toxicity and NMS at the bedside", "a": {"label": "Serotonin toxicity", "points": ["Starts within hours of a new or added serotonergic drug", "Shivering, sweating, diarrhoea, dilated pupils", "Clonus and brisk reflexes, worse in the legs", "Restless and agitated", "Usually settles within a day once the drugs stop"], "summary": "Fast, jerky and wet."}, "b": {"label": "Neuroleptic malignant syndrome", "points": ["Develops over days after starting or raising a dopamine blocker", "Lead-pipe rigidity, slow movements, mute", "Reflexes normal or reduced; no clonus", "High creatine kinase, often very high", "Takes a week or more to settle"], "summary": "Slow, stiff and still."}, "caption": "Both bring fever, a fast heart and confusion, so look at the speed of onset and at the muscles: clonus points one way, rigidity the other."}
:::

Doctors use the **Hunter criteria**. The person has taken a serotonin medicine, and has one of these:

- clonus that comes by itself
- clonus on testing, or jerking eyes, together with agitation or sweating
- tremor with brisk reflexes
- stiff muscles and a temperature above 38 degrees, with clonus

Treatment: stop the medicines, cool the body, give benzodiazepines. **Cyproheptadine**, a serotonin blocker, may be given as 12 mg, then 2 mg every 2 hours, up to about 32 mg a day. Very high fever needs intensive care. The person is not tied down, because struggling against straps raises the temperature.

### NMS: slow, stiff and hot
[[Neuroleptic malignant syndrome = a rare, life-threatening reaction to dopamine-blocking medicines, with rigidity, fever and confusion]], or **NMS**, affects about 1 or 2 in 10,000 people on antipsychotics. It builds over days. It also follows when Parkinson's medicine is suddenly **stopped**, because that too starves the brain of dopamine.

What points to it:

- a dopamine blocker taken within the last 72 hours
- high temperature, with sweating
- rigidity of the whole body
- confusion, silence or stupor
- fast pulse, fast breathing, blood pressure that swings
- [[creatine kinase = a muscle enzyme that leaks into the blood when muscle is damaged]] at least **4 times** the upper limit

Risk is higher with dehydration, exhaustion, restraint, fast dose increases, strong injections, lithium taken together, catatonia and low iron.

### Mr Pradeep is mute and stiff
He could be taken for catatonic, or for "calm at last". What do you do?

:::widget decide
{"scene": "Mr Pradeep, 33, from Bhubaneswar, was admitted with mania and given haloperidol 10 mg IM twice yesterday plus oral olanzapine 20 mg. He has not drunk much. Today he is mute and stiff, his temperature is 39.2 degrees, his pulse is 132 and his blood pressure swings between high and low. His creatine kinase is 9,800.", "ask": "What do you do?", "choices": [{"label": "Give more haloperidol IM because he seems withdrawn and catatonic", "verdict": "harm", "outcome": "He develops kidney failure from muscle breakdown and needs dialysis.", "why": "This is neuroleptic malignant syndrome. More antipsychotic worsens it. Rapid escalation, IM high-potency drugs and dehydration are risk factors."}, {"label": "Stop all antipsychotics, transfer to medical high-dependency care, cool him, give IV fluids, check kidney function, give lorazepam, and consider bromocriptine or dantrolene with the medical team", "verdict": "best", "outcome": "His temperature and creatine kinase fall over several days. After recovery, a low-potency antipsychotic is restarted cautiously after a safe gap, with slow titration.", "why": "Stopping the cause and supportive care are the core. Benzodiazepines help rigidity and catatonic features. Rechallenge is possible later with care."}, {"label": "Give paracetamol and continue the same treatment", "verdict": "harm", "outcome": "He deteriorates.", "why": "Fever in NMS is central, not peripheral; antipyretics alone do little."}]}
:::

### Treatment, and what comes after
The core is to stop the medicine, cool, give fluids and protect the kidneys. Doctors may use bromocriptine, 2.5 mg two or three times a day and up, or dantrolene by drip. [[ECT]] helps when these fail. Fewer than 1 in 10 now die, because it is recognised earlier. Another antipsychotic is tried only after **at least two weeks** of full recovery, slowly, with a gentler medicine and good fluids. The story is told from the start in [[neuroleptic malignant syndrome -> antipsychotics/2.2]].

### Anticholinergic toxicity: hot, dry and confused
Too much acetylcholine block, often from several medicines together. Tricyclics, sedating allergy tablets and trihexyphenidyl are common causes. In India, seeds of **datura** are another.

:::mnemonic Six animals and objects
Hot as a hare, dry as a bone, red as a beet, blind as a bat, mad as a hatter, full as a flask. That is fever, no sweat, flushed skin, large pupils, confusion, and a bladder that cannot empty.
:::

Treatment is mostly care: stop the cause, cool, empty the bladder, watch the heart. An antidote called physostigmine exists. It is used only by specialists, and **never after a tricyclic overdose**, because the heart may stop.

In a tricyclic overdose, the heart tracing shows a wide QRS, the part made when the main chambers fire. Above 100 milliseconds, fits become likely, and above 160, dangerous rhythms. The treatment is **sodium bicarbonate** by vein, with support of breathing.

### Sort the patients
Use speed, muscles and skin. Then check the medicine list.

:::widget sort
{"prompt": "Which syndrome? Place each patient.", "buckets": ["Serotonin toxicity", "Neuroleptic malignant syndrome", "Anticholinergic toxicity"], "items": [{"text": "On sertraline, given tramadol for a fracture; within hours: shivering, sweating, ankle clonus, agitation", "bucket": 0}, {"text": "Four days after haloperidol was increased: rigid, mute, fever 39.5 degrees, creatine kinase 18,000", "bucket": 1}, {"text": "Elderly man on amitriptyline and chlorpheniramine: hot, dry, flushed, urinary retention, picking at the air", "bucket": 2}, {"text": "On an MAOI, took a cough syrup with dextromethorphan: tremor, hyperreflexia, temperature rising", "bucket": 0}, {"text": "Man with Parkinson's disease whose levodopa was stopped on admission: rigid, feverish, unstable blood pressure", "bucket": 1, "why": "A neuroleptic malignant-like syndrome from dopamine withdrawal; restart dopaminergic treatment."}, {"text": "Young man after eating datura seeds: delirious, dry mouth, very dilated pupils, fast heart", "bucket": 2}]}
:::

### The heart: QT and torsades
Some medicines make the heart recharge slowly. If a beat falls too early, a wild rhythm called [[torsades de pointes = a dangerous fast heart rhythm that can cause fainting or sudden death]] can start.

**Medicines to remember**: haloperidol into a vein, ziprasidone, pimozide, citalopram and high-dose escitalopram, tricyclics, methadone. **People to remember**: older age, female sex, heart disease, slow pulse, low potassium or magnesium, vomiting in eating disorders, or a family history of sudden death.

A corrected QT, the **QTc**, above 450 milliseconds in men or 470 in women calls for a review. **Above 500**, or a jump of more than 60, is urgent: the cause is stopped and salts are corrected. The danger adds up when two such medicines meet.

:::safety Fainting on these medicines
A faint without warning, or during effort, needs a heart tracing the same day. Do not call it anxiety first.
:::

### Skin, blood, liver and sodium
Four slower dangers come with ordinary complaints. The complaint is the clue.

{rows}
| Complaint | Think of | Likely medicines |
|---|---|---|
| Fever, sore throat | Too few white cells | Clozapine; rarely carbamazepine, mirtazapine |
| Rash with fever, sore mouth or blisters | Severe skin reaction | Carbamazepine, lamotrigine, phenytoin, oxcarbazepine |
| Rash, fever, swollen glands and face, 2 to 8 weeks after starting | **DRESS**, an allergic reaction with liver injury | The same four |
| Confusion, nausea, a fit | Low sodium | SSRIs, SNRIs, carbamazepine, oxcarbazepine |
| Yellow eyes, dark urine | Liver injury | Valproate, agomelatine, duloxetine, chlorpromazine, disulfiram, high-dose naltrexone |

Each of these means **a doctor the same day**. Blisters, a fit or confusion means hospital now. Do not wait for the next appointment, and do not give the next tablet before asking.

:::recall
1. Which muscle sign points to serotonin toxicity rather than NMS? || Clonus and hyperreflexia (versus lead-pipe rigidity in NMS).
2. Which test is markedly raised in NMS? || Creatine kinase.
3. How does anticholinergic toxicity differ from serotonin toxicity on the skin? || Hot and dry in anticholinergic toxicity; sweaty in serotonin toxicity.
4. Name four risk factors for NMS. || Dehydration, rapid titration, IM high-potency antipsychotics, agitation and restraint, lithium, catatonia.
5. Name four factors that raise the risk of torsades de pointes. || Several QT drugs, high doses, low potassium or magnesium, bradycardia, heart disease, congenital long QT.
6. Why should a person with severe serotonin toxicity or NMS not be tied down? || Struggling makes heat and damages muscle, which raises the temperature and the danger further.
7. A woman on carbamazepine has a rash, fever and a swollen face in week five. What is it, and what happens next? || Possible DRESS: hospital, stop the medicine under medical care, and check blood count and liver.
:::

:::mcq
Q: A woman on fluoxetine starts tramadol and within hours has agitation, sweating, diarrhoea and inducible ankle clonus. The diagnosis is:
- Neuroleptic malignant syndrome
- *Serotonin toxicity
- Anticholinergic toxicity
- Malignant hyperthermia
> Neuroleptic malignant syndrome builds over days, with rigidity. Serotonin toxicity is right: hours after adding tramadol, with sweating and clonus. Anticholinergic toxicity gives dry skin and a silent bowel. Malignant hyperthermia follows certain anaesthetic medicines.

Q: In suspected tricyclic overdose with a widened QRS, which treatment is used?
- Physostigmine with cooling and fluids
- *Sodium bicarbonate with supportive care
- Flumazenil by slow, repeated injection
- Haloperidol with heart monitoring
> Physostigmine with cooling and fluids is dangerous in a tricyclic overdose. Sodium bicarbonate with supportive care is right, because it helps the heart's sodium channels to work again. Flumazenil by injection may set off fits here. Haloperidol, even with heart monitoring, can disturb the heart rhythm further.

Q: Mohan, 45, had his haloperidol raised five days ago. He is now silent, sweating, hot and stiff all over. Which blood test helps most to confirm the suspicion?
- *Creatine kinase, from damaged muscle
- Prolactin, from the blocked pituitary
- Thyroid hormone, from the neck gland
- Lithium level, taken 12 hours after a dose
> Creatine kinase is right: rigid muscle breaks down, and the value is very high in NMS. Prolactin is raised in many people on haloperidol who are quite well. Thyroid hormone is slow and does not explain rigidity after a dose rise. A lithium level helps only if he takes lithium.
:::

## 3.4 Special populations [core][advanced]
So far the patient has been an adult with healthy organs. Most real patients are not so simple. She may be pregnant, or 80, or have one weak kidney. The medicine is the same, but the sum of benefit and risk changes.

### Pregnancy: two risks, not one
Families often say: "Stop everything, for the baby." It sounds safe. But a relapse of severe depression, mania or psychosis also harms mother and baby. She may stop eating, miss check-ups, use alcohol, or be in danger of suicide. So there are always two risks to compare. Work down through the layers.

:::widget layers
{"title": "Thinking through a medicine in pregnancy", "shape": "pyramid", "layers": [{"label": "The mother's and baby's overall safety", "detail": "The goal at the top. Both untreated illness and medicines carry risk; the decision weighs both."}, {"label": "Illness history", "detail": "How severe were past episodes? How quickly did relapse follow stopping before? Postpartum risk in bipolar disorder can be very high."}, {"label": "What has worked before", "detail": "A medicine that kept her well is often the best choice, rather than switching to a 'safer' drug that may not work."}, {"label": "The medicine's evidence", "detail": "Malformation risk, neonatal effects, long-term development, breastfeeding data."}, {"label": "Dose and timing", "detail": "Lowest effective dose, single agent, monitoring levels across pregnancy, planning around delivery."}, {"label": "The woman's informed choice", "detail": "The foundation. She decides with full information, ideally before conception."}]}
:::

:::safety Never stop suddenly because of a positive test
A woman who finds she is pregnant should call her doctor **that day**, before changing anything. On **valproate** this is urgent. Stopping alone can bring back mania or fits.
:::

### Which medicines in pregnancy
{rows}
| Medicine | What is known |
|---|---|
| **Valproate** | Highest risk of birth defects and learning problems. Avoid |
| **Carbamazepine** | Some risk, mainly of the spine. Avoid if possible |
| **SSRIs** | Generally acceptable. Sertraline is much used. Paroxetine is avoided if possible |
| **Lithium** | Heart defects in about 2 in 100 babies, against about 1 in 100 without it. The risk is higher at higher doses. Special heart scan of the baby |
| **Antipsychotics** | Mostly reassuring. Watch for diabetes of pregnancy with olanzapine and quetiapine |
| **Lamotrigine** | Among the safer mood stabilisers. Its level falls in pregnancy |

After late SSRI use, about 2 to 3 in 10 newborns are jittery or feed poorly for some days. It passes. A rare lung problem of the newborn rises from about 2 to about 3 in 1,000. Slightly heavier bleeding after birth is possible. After late antipsychotic use, a baby may be stiff or sleepy, so the ward should know.

### Lithium around birth
In pregnancy the kidneys work harder, so the lithium level **falls**. After birth they slow down within hours, and the level **jumps**. A dose that was right on Monday can be poisonous on Wednesday.

So levels are checked every month, then every week from about 36 weeks. The team lowers or pauses lithium when labour starts, and checks the level within 12 to 24 hours after birth. Good fluids matter. The baby is checked for floppiness and for thyroid and water balance.

The weeks after birth are the highest-risk time of all for bipolar disorder. Protecting the mother's **sleep** is treatment. Plan it with the family before the birth.

### Breastfeeding
Most medicines pass into milk in small amounts. A useful measure is the share of the mother's dose that reaches the baby, adjusted for weight. Below about 10% is usually accepted.

- **Low levels**: sertraline, paroxetine, olanzapine.
- **Avoid**: clozapine. Lithium too, unless a specialist plans it with blood tests in the baby, because the share can be 10 to 50%.
- **Any sedating medicine**: watch for a sleepy baby who feeds poorly. The mother should not sleep with the baby in her bed.

### Older people: small steps, but reach the goal
Start low and go slow, but **do reach a dose that works**. Many older people stay for years on a dose that never helped them.

Five things hit harder with age: dryness and confusion, falls, low sodium, the QT interval and sleepiness. So check sodium 2 to 4 weeks after starting an SSRI. Sertraline, mirtazapine and escitalopram, at most 10 mg, are usual choices. Tricyclics, long-acting benzodiazepines and drying medicines are avoided.

:::safety Antipsychotics in dementia
They raise the risk of **stroke and death**. They are kept for severe distress or danger, after other steps have failed, at the lowest dose and for a short time. In [[Lewy body dementia = a dementia with clear visions, changing alertness and stiffness, and great sensitivity to antipsychotics]] even one dose can be dangerous.
:::

### Weak kidneys, weak liver
Ask one question: which organ clears this medicine?

{lists}
| Kidneys weak: lower or avoid | Liver weak: lower or avoid |
|---|---|
| Lithium, usually avoided in severe disease | Duloxetine and agomelatine: avoid |
| Amisulpride, reduced or avoided | Valproate: avoid in severe disease |
| Paliperidone tablets reduced; the monthly injection is not advised below a kidney score (eGFR) of 50 | Diazepam and chlordiazepoxide: use lorazepam |
| Pregabalin and gabapentin, reduced | Most antidepressants and antipsychotics: lower doses |
| Memantine, 10 mg in severe disease | High-dose naltrexone: avoid |

In severe liver disease any sedative can tip the brain into confusion, because the liver no longer clears the body's own waste.

### Heart disease and epilepsy
**Heart.** After a heart attack, sertraline is the usual choice and tricyclics are avoided. Look twice at any two QT medicines together. New chest pain or breathlessness on clozapine is myocarditis until proven otherwise.

**Epilepsy.** Many psychiatric medicines make a fit slightly easier. The risk is highest with **clozapine, bupropion, clomipramine, maprotiline and chlorpromazine**. SSRIs are generally safe. Depression itself raises the risk of fits, so leaving it untreated is not the safe option. ECT is not forbidden in epilepsy.

### Children and young people
A child is not a small adult. Young people get more **restlessness and new suicidal thoughts** early on SSRIs, so they are seen within a week. They gain far **more weight** on antipsychotics. On stimulants, height, weight, pulse and blood pressure are followed at every visit. Doses and choices are in [[treating children -> child/3.4]].

### Sort eight decisions
Say the reason before you place each one.

:::widget sort
{"prompt": "Which choice fits each special situation best?", "buckets": ["Reasonable choice", "Poor choice"], "items": [{"text": "Sertraline for depression in a breastfeeding mother", "bucket": 0}, {"text": "Valproate for a 20-year-old woman with bipolar disorder who does not use contraception", "bucket": 1}, {"text": "Amitriptyline 75 mg for depression soon after a heart attack", "bucket": 1}, {"text": "Lorazepam rather than diazepam for alcohol withdrawal in liver failure", "bucket": 0}, {"text": "Full-dose amisulpride in severe kidney failure", "bucket": 1}, {"text": "Continuing lithium through pregnancy in a woman with severe past postpartum mania, with monitoring and fetal echocardiography", "bucket": 0}, {"text": "Bupropion for a man with uncontrolled epilepsy", "bucket": 1}]}
:::

:::recall
1. Which mood stabiliser has the highest risk in pregnancy? || Valproate.
2. Why can untreated illness also be a risk in pregnancy? || Relapse of severe depression, bipolar disorder or psychosis harms mother and baby.
3. What happens to lithium levels after delivery? || They rise sharply as kidney clearance falls, so dose and monitoring must be planned.
4. Which antidepressant is generally preferred after a heart attack? || Sertraline.
5. Name three psychiatric medicines with the highest seizure risk. || Clozapine, bupropion, clomipramine (also chlorpromazine and other tricyclics).
6. A pregnant woman's family wants her to stop all tablets today. What is your first sentence? || Something like: "I hear that you want to protect the baby. Stopping suddenly can harm both of them, so let us call her doctor today and plan it."
:::

:::mcq
Q: In a woman with severe past postpartum mania who is stable on lithium and wants to become pregnant, the best approach is:
- Stop lithium immediately and switch to valproate before conception, since valproate needs fewer blood tests and is easier to carry on after delivery
- *Plan before conception: discuss continuing lithium with monitoring, fetal echocardiography and a delivery plan, or carefully considered alternatives
- Stop all medicine during pregnancy and start again only if severe mania comes back, since every medicine is a greater risk to the baby than mania
- Tell her that lithium is completely safe without monitoring in pregnancy, so the same dose can go on and nothing has to change around delivery
> Stopping lithium immediately and switching to valproate before conception is the worst choice, since valproate harms the baby most. Planning before conception is right: it compares her high relapse risk with a small risk to the baby. Stopping all medicine during pregnancy leaves her open to severe mania, and that illness is a greater risk to the baby than many medicines. It is untrue that lithium is completely safe without monitoring in pregnancy: levels change, most of all around delivery.

Q: Which drug should be avoided in significant liver disease?
- Lorazepam
- *Duloxetine
- Lithium
- Amisulpride
> Lorazepam is the benzodiazepine preferred in liver disease. Duloxetine is right, because it can injure the liver. Lithium leaves through the kidneys. Amisulpride also leaves mainly through the kidneys.

Q: Rehana was steady on lithium through pregnancy. Two days after birth she is shaky, vomiting and unsteady. What is the most likely reason?
- She has a normal reaction to losing sleep
- Her mania is returning, as it did last time
- Her thyroid has become overactive after birth
- *Her kidneys have slowed and lithium has jumped
> Losing sleep does not cause vomiting and unsteady walking. Returning mania brings energy and fast talk, not a stagger. An overactive thyroid could cause shaking, but not this picture in two days. Slower kidneys and a jump in lithium is right: check the level now, and treat it as an emergency.
:::

## 3.5 New and emerging medicines, as of Nov 2026 [core][advanced]
Mr Kumar, 41, a bank officer in Chennai, has read that "ketamine cures depression in one day". Patients now arrive with headlines. For each new medicine you should be able to say three things: how it works, how good the proof is, and whether it can be had in India.

Most new medicines are approved in some countries and not in India. "Approved in the US" and "available here" are two different facts. Always say which one you mean, or a family may spend its savings chasing something that no chemist can legally sell.

### Beyond serotonin and dopamine
For sixty years nearly every new medicine worked on the same few messengers. That has changed. Open each branch and note which messenger it uses.

:::widget flow
{"title": "New mechanisms in psychiatric medicines", "layout": "tree", "nodes": [{"id": "r", "label": "Beyond classic reuptake and D2 blockade", "detail": "Newer medicines target glutamate, GABA, muscarinic, orexin and other systems."}, {"id": "glu", "label": "Glutamate", "detail": "NMDA receptor antagonists with rapid antidepressant effects.", "parent": "r"}, {"id": "esk", "label": "Esketamine nasal spray", "detail": "For treatment-resistant depression and depression with acute suicidal thinking; given under supervision with blood pressure and dissociation monitoring.", "parent": "glu"}, {"id": "dxb", "label": "Dextromethorphan-bupropion", "detail": "NMDA antagonist and sigma-1 agonist, with bupropion to block its breakdown by CYP2D6. Approved in the US for depression.", "parent": "glu"}, {"id": "gaba", "label": "GABA-A neurosteroids", "detail": "Positive allosteric modulators at synaptic and extrasynaptic GABA-A receptors.", "parent": "r"}, {"id": "zur", "label": "Zuranolone", "detail": "A 14-day oral course for postpartum depression in the US; sedation and driving impairment.", "parent": "gaba"}, {"id": "mus", "label": "Muscarinic", "detail": "Xanomeline-trospium for schizophrenia (section 3.1).", "parent": "r"}, {"id": "orx", "label": "Orexin", "detail": "Antagonists for insomnia (daridorexant, lemborexant, suvorexant); an agonist (oveporexton) for narcolepsy type 1, approved in the US in 2026.", "parent": "r"}, {"id": "psy", "label": "Psychedelics", "detail": "5-HT2A agonists such as psilocybin, studied with psychological support; a US application for psilocybin in treatment-resistant depression was in progress in 2026.", "parent": "r"}, {"id": "amy", "label": "Anti-amyloid antibodies", "detail": "Lecanemab and donanemab for early Alzheimer's disease; donanemab launched in India in 2026 (see the Delirium and dementia module).", "parent": "r"}], "caption": "Most are approved in some countries but not yet in India."}
:::

### Esketamine: how a fast antidepressant works
[[Esketamine = one half of the ketamine molecule, given as a nasal spray in a clinic for hard-to-treat depression]] blocks **NMDA receptors**, which are locks for glutamate. Follow the spray, and compare it with ketamine through a vein.

:::widget journey
{"drug": "esketamine", "target": "NMDA glutamate receptors on inhibitory interneurons in the prefrontal cortex", "routes": ["nasal", "iv"], "notes": {"nose": "The spray is absorbed through the nasal lining within minutes, skipping the gut and much of the liver's first pass. Peak levels come quickly, which is why dissociation and blood pressure rise during the session.", "target": "Blocking NMDA receptors on interneurons releases a burst of glutamate, activates AMPA receptors and triggers growth of new synaptic connections within hours."}, "caption": "Compare the nasal route of esketamine with intravenous ketamine. Both reach the brain fast; both need monitoring."}
:::

Here is the chain, step by step. It blocks the cells that normally hold glutamate back. A burst of glutamate follows and switches on another lock, the **AMPA receptor**. The cell then releases [[BDNF]], a growth protein. New connections grow within hours. An ordinary antidepressant seems to reach a similar point by a slower road.

:::widget link
{"figure":"nmda-receptor","title":"The NMDA receptor","note":"Find the channel in the middle. Ketamine sits inside it like a cork. That is a different place from where glutamate binds."}
:::

### What a session is like
The person sits in a clinic, sprays, and rests under watch for **about two hours**. Many feel [[dissociation = a feeling of being cut off from one's body or surroundings]], dizzy or sick for a while. Blood pressure rises, so it is measured before, at about 40 minutes and before going home. Nobody drives until the next day, after a night's sleep.

The usual plan is 56 mg on the first day, then 56 or 84 mg twice a week for four weeks, then less often. It is not given with a weak bulging artery or after a bleed in the brain. It can be misused, so it is **never a take-home spray**.

In the US it was approved in 2019 with a tablet, in 2020 for depression with acute suicidal thoughts, and in 2025 on its own. In India the spray is hard to get. Some centres give ketamine through a vein, 0.5 mg per kilogram over 40 minutes, outside its official use.

### What do you tell Mr Kumar?
He is worn out, he has hope, and part of what he read is true.

:::widget decide
{"scene": "Mr Kumar, 41, a bank officer in Chennai, has had severe depression for three years despite three antidepressants and psychotherapy. He has read that 'ketamine cures depression in one day' and asks to buy esketamine spray to use at home.", "ask": "What is the most responsible response?", "choices": [{"label": "Prescribe it for home use", "verdict": "harm", "outcome": "He uses it daily, develops dissociation and craving, and his blood pressure spikes.", "why": "Esketamine must be given under supervision with monitoring because of dissociation, blood pressure effects and abuse potential."}, {"label": "Explain the evidence (rapid but often partial and temporary benefit, needing continued sessions), the risks and the supervised clinic setting; review whether his previous trials were adequate; discuss options such as augmentation (lithium or an antipsychotic), ECT, and referral to a centre that offers supervised esketamine or ketamine", "verdict": "best", "outcome": "After review, lithium augmentation is tried first; when that fails he is referred for ECT, to which he responds. Esketamine remains an option for future relapse.", "why": "Treatment-resistant depression has several evidence-based options. New treatments should be offered honestly, in the right setting, alongside established ones."}, {"label": "Tell him ketamine is just a party drug with no medical use", "verdict": "ok", "outcome": "He loses trust and searches online for illegal sources.", "why": "Ketamine and esketamine have genuine evidence; dismissal is inaccurate and risky."}]}
:::

The wider pathway for him is in [[treatment-resistant depression -> antidepressants/5.5]].

### Neurosteroids after childbirth
In pregnancy the body makes a lot of [[allopregnanolone = a natural calming substance made from the hormone progesterone, which strengthens GABA]]. After birth it drops sharply. In some women that fall may set off depression.

Two medicines copy it. **Brexanolone** was given by drip over 60 hours, under constant watch because of sudden heavy sleep. **Zuranolone** is a capsule: 50 mg each evening with a fatty meal, for 14 days. It was approved in the US in 2023 for postpartum depression, but **not** for depression in general.

It causes sleepiness, so the woman must not drive for at least 12 hours after a dose, and someone should help with the baby at night. Like benzodiazepines, these medicines strengthen GABA, but they also reach receptors outside the synapse.

### Psychedelics: the honest picture
**Psilocybin** is turned into psilocin in the body, which switches on serotonin 2A receptors. Compare the full key with a blocker.

:::widget receptor
{"receptor": "serotonin 5-HT2A", "title": "Psilocybin: switching a receptor on", "caption": "Most psychiatric medicines block or dampen receptors. Pick Full agonist, then Partial agonist: psilocybin is turned into psilocin in the body, which strongly stimulates 5-HT2A receptors in the cortex. That is what produces the altered perception of a session. Compare with Antagonist: several antipsychotics block the same receptor and can cut a psychedelic experience short."}
:::

In two phase 3 trials in hard-to-treat depression, it did better than the comparison. About 4 in 10 people on the higher dose still had a response at 26 weeks. A US application was in progress in 2026. One weakness remains: people can tell what they were given, and hope itself lifts scores.

**MDMA-assisted therapy** for PTSD was **turned down** in the US in 2024. The regulator asked for another trial, because of doubts about blinding, data and safety reports.

:::safety Not outside research
Neither is approved in India. Unsupervised use can bring panic, accidents, and psychosis or mania in people at risk. With other serotonin medicines, MDMA can cause serotonin toxicity.
:::

### Other arrivals, and useful failures
{rows}
| Medicine | For | Status |
|---|---|---|
| Dextromethorphan with bupropion | Depression | US, 2022. Bupropion slows the breakdown of its partner |
| Daridorexant, lemborexant, suvorexant | Insomnia | Block orexin, the "stay awake" signal |
| Oveporexton | Narcolepsy type 1 | US, August 2026. Switches orexin receptors on |
| Centanafadine | ADHD | US, July 2026. Blocks three pumps |
| Donanemab | Early Alzheimer's disease | Launched in India in 2026; needs brain scans for swelling and bleeding |

Semaglutide, the weight-loss medicine, did not slow early Alzheimer's disease in large trials reported in 2025. TAAR1 medicines failed in schizophrenia, and kappa-opioid blockers failed in depression. A good idea in the laboratory is still only an idea.

### Fact or headline?
Judge each line as a careful reader would.

:::widget sort
{"prompt": "Status as of Nov 2026: place each statement.", "buckets": ["Accurate", "Inaccurate"], "items": [{"text": "Esketamine nasal spray is given under supervision with observation after each dose", "bucket": 0}, {"text": "MDMA-assisted therapy was approved for PTSD in the US in 2024", "bucket": 1, "why": "The US regulator declined approval and requested a further trial."}, {"text": "Zuranolone is a short oral course for postpartum depression in the US", "bucket": 0}, {"text": "Xanomeline-trospium blocks D2 receptors like other antipsychotics", "bucket": 1, "why": "It works through muscarinic receptors without D2 blockade."}, {"text": "Psilocybin therapy is approved and available in Indian clinics", "bucket": 1}, {"text": "Dextromethorphan is combined with bupropion partly because bupropion blocks its breakdown", "bucket": 0}]}
:::

:::recall
1. How does esketamine produce rapid antidepressant effects? || NMDA blockade on interneurons, a glutamate surge, AMPA activation, BDNF release and rapid synaptogenesis.
2. Why must esketamine be given under supervision? || Dissociation, raised blood pressure, sedation and abuse potential.
3. What natural neurosteroid do brexanolone and zuranolone mimic? || Allopregnanolone.
4. What was the US regulatory outcome for MDMA-assisted therapy in 2024? || Not approved; a further trial was requested.
5. Why is bupropion combined with dextromethorphan? || It inhibits CYP2D6, slowing dextromethorphan's breakdown (and adds its own antidepressant effect).
6. A cousin sends a headline: "New drug approved for depression." Which three questions do you ask? || How does it work, how good are the trials, and is it approved and available in India?
:::

:::mcq
Q: Esketamine's main side effects during a session include:
- Weight gain and diabetes over weeks
- *Dissociation and raised blood pressure
- Agranulocytosis and mouth ulcers
- Tardive dyskinesia of face and hands
> Weight gain and diabetes belong to some antipsychotics. Dissociation and raised blood pressure is right, which is why the person is watched for about two hours. Agranulocytosis with mouth ulcers belongs to clozapine. Tardive dyskinesia of the face follows long dopamine block.

Q: Zuranolone is approved in the US for:
- Chronic schizophrenia
- *Postpartum depression
- ADHD in adults
- Alcohol use disorder
> Chronic schizophrenia is not treated with zuranolone. Postpartum depression is right: a 14-day course that strengthens GABA. ADHD in adults has other new medicines. Alcohol use disorder is not one of its uses.

Q: Nisha read that psilocybin "beat placebo in phase 3". What is the best reason for caution?
- The trials used animals and not people
- *People could guess which treatment they had
- It works by blocking serotonin 2A receptors
- It is a tablet that must be taken every day
> The trials were in people, not animals. "People could guess which treatment they had" is right: strong effects give the dose away, and hope can lift the scores. Psilocybin switches 2A receptors on; it does not block them. It was given once or twice, not every day.
:::
`;
