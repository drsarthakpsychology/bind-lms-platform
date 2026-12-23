/* Module · antipsychotics, Part V (Advanced). Original text written for VIBHA School of Psychology. */
export const advanced = String.raw`

# Part V · Advanced: occupancy, receptors, kinetics and the new mechanisms

## 5.1 Occupancy, affinity and the fast-off idea [core][advanced]
In 1.1 you met a window: 65 to 80% of D2 receptors covered. How could anyone know that about a living brain? A [[PET scan = a brain scan that uses a weak radioactive tracer to show where a substance binds]] made it possible. The person receives a tracer that sticks to D2 receptors. Where the medicine already sits, the tracer cannot bind. The missing signal shows the share covered.

These scans turned dosing from guesswork into something that can be measured. They also explained why the huge doses of the past did more harm than good.

### What the scans showed
| D2 occupancy in the striatum | What tends to happen |
|---|---|
| Below about 60% | Many people do not respond |
| About 65 to 80% | Response, with few movement side effects |
| From about 72% | Prolactin rises |
| Above about 78 to 80% | Movement side effects become likely |

In a first episode, about 2 to 5 mg of haloperidol already reaches the window. Doctors once used doses many times higher.

These are averages from small groups. One person stiffens at 70% and another is comfortable at 82%. So the numbers guide the first dose, and the person in front of you decides the next.

### Each extra milligram does less
The curve of occupancy rises steeply and then flattens. The first milligrams cover many receptors. The next ones find few left to cover. The harm does not flatten in the same way.

:::widget curve
{"kind": "dose-response", "title": "Occupancy and response: where the window sits", "caption": "Picture the response curve levelling off near 65 to 80% occupancy, and a second, side-effect curve starting to climb steeply just after it. A high-potency drug reaches both at low milligram doses, so its safe window is narrow in milligrams.", "show": "harm"}
:::

This is why "he is still hearing voices, so double the dose" usually fails. If 10 mg covers 85% of receptors, 20 mg can add only a few percent. It adds stiffness, prolactin and distress.

### How tightly a medicine holds on
[[Affinity = how tightly a substance binds to a receptor]] is measured as [[Ki = the concentration at which a substance fills half of the receptors; a lower Ki means tighter binding]]. Most antipsychotics hold D2 more tightly than dopamine does. **Clozapine and quetiapine hold it more loosely than dopamine.**

| Medicine | Hold on D2 | Usual D2 occupancy |
|---|---|---|
| Haloperidol | Very tight | High, easily above 80% |
| Risperidone | Tight | Above 80% when the dose passes about 6 mg |
| Olanzapine | Moderate | 60 to 80% at 10 to 20 mg |
| Quetiapine | Loose | About 60% for a short time, then falls |
| Clozapine | Loose | About 40 to 60% |
| Aripiprazole | Very tight, but partial | Over 90% without stiffness |

The last three break the simple rule. Each needs its own explanation.

### Fast-off: letting dopamine through
The [[fast-off hypothesis = the idea that medicines which leave the D2 receptor quickly cause fewer movement side effects]] starts from a fact about dopamine. It arrives in short bursts. A medicine that lets go quickly makes room for each burst, and the movement circuit keeps some of its natural rhythm. A medicine that holds on for hours shuts every burst out.

This fits the low rate of stiffness and prolactin rise with clozapine and quetiapine. It is hard to test directly in people, so treat it as a good explanation, not as proof.

The other explanation is the serotonin one from 1.1. Most second-generation medicines block 5-HT2A much more strongly than D2. Risperidone has that ratio too, yet it causes stiffness above about 6 mg. So no single idea explains everything.

### Can serotonin alone cause psychosis?
Look at one medicine that never touches D2.

:::widget receptor
{"receptor": "5-HT2A", "title": "Serotonin 2A: antagonist or inverse agonist?", "caption": "Most second-generation drugs act as antagonists or inverse agonists at 5-HT2A. Pick Inverse agonist: the signal drops below background. That is pimavanserin, which blocks 5-HT2A without touching D2 and was approved in the US in 2016 for hallucinations and delusions in Parkinson's disease. It shows that serotonin 2A activity alone can drive psychosis, as psychedelics also suggest."}
:::

Pimavanserin works in Parkinson's psychosis, and drugs such as LSD cause visions through the same receptor. So 5-HT2A activity alone can drive some psychosis. In schizophrenia, blocking 5-HT2A alone has not been enough for most people.

### Reason through three patients
Answer each question in your own words before you open it.

:::widget worked
{"title": "Reading an occupancy problem", "steps": [{"q": "A first-episode patient on haloperidol 10 mg is stiff and slow but no longer hears voices. Imaging would probably show what occupancy?", "a": "Above about 80%: past the point where movement side effects start, with no extra benefit for the voices."}, {"q": "What would lowering the dose to 4 mg likely do?", "a": "Bring occupancy back into the 65 to 80% window: the voices stay controlled and the stiffness eases."}, {"q": "Why does aripiprazole reach over 90% occupancy without such stiffness?", "a": "Because it is a partial agonist: even when it fills nearly every receptor, it keeps about a quarter to a third of the normal signal, so the movement circuit still receives some dopamine-like input."}], "yourTurn": [{"q": "A man on quetiapine 600 mg has a brief rise in D2 occupancy after each dose, then a fall within hours. Why might he still improve?", "a": "The fast-off and transient occupancy model suggests that a high peak for some hours each day may be enough to calm psychosis, while low troughs spare movement and prolactin. His 5-HT2A and other receptor actions also contribute."}]}
:::

The practical rule is short. A stiff person who is still unwell does not need more D2 block. Check adherence, diagnosis and time, then think of a different medicine.

:::recall
1. Give the occupancy thresholds for response, prolactin rise and movement side effects. || About 65%; about 72%; about 78 to 80%.
2. What is the fast-off hypothesis? || Loose D2 binders let go quickly, allowing phasic dopamine through, so they cause fewer EPS and less prolactin rise.
3. Why can aripiprazole occupy over 90% of D2 receptors without EPS? || Partial agonism keeps part of the signal.
4. What does pimavanserin's success in Parkinson's psychosis suggest? || 5-HT2A activity alone can drive psychosis.
:::

:::mcq
Q: In a first-episode patient, increasing haloperidol from 4 mg to 15 mg will most likely:
- Double the antipsychotic effect, since each extra milligram blocks as much as the first
- *Push D2 occupancy past 80%, adding movement side effects with little extra benefit
- Lower prolactin and calm him, since the pituitary adapts better to a higher dose
- Reduce akathisia, since a higher dose settles the restlessness of the first weeks
> Moving from 4 mg to 15 mg pushes occupancy past 80%, which adds movement side effects with little extra benefit. It will not double the antipsychotic effect, because the curve is already flat. It will not lower prolactin and calm him: prolactin would go up. It will not reduce akathisia: a higher dose makes the restlessness worse.
:::

## 5.2 Partial agonists: the dopamine stabiliser idea [core][advanced]
One medicine in the last table filled over 90% of the receptors and caused little stiffness. How? In 0.2 you saw that aripiprazole turns the lock part of the way. Now make that exact.

A full agonist gives 100% of the effect, and dopamine is one. An antagonist gives 0%. A partial agonist lies between. The percentage it can give is its [[intrinsic activity = how much of the full effect a medicine produces once it is bound, in percent]]. For aripiprazole at D2 it is about a quarter to a third.

### One medicine, two directions
What happens depends on what was there before.

- **Where dopamine is too high,** as in the mesolimbic pathway, the medicine pushes dopamine off the receptor. The signal falls to the medicine's own level. Voices ease.
- **Where a blocker had shut the signal down,** as at the pituitary, the medicine brings back some signal. Prolactin falls.

So a partial agonist acts like a stabiliser. It pulls the signal towards the middle from either side.

:::widget receptor
{"receptor": "D2", "title": "The dimmer switch at work", "caption": "Pick Full agonist (dopamine in an overactive pathway), then Partial agonist: the signal falls. Now imagine the pituitary, where blocking drugs had pushed the signal to background: switch from Antagonist to Partial agonist and the signal rises. Same drug, opposite direction, depending on what was there before."}
:::

### Full, partial and none on one graph
:::widget figure
{"id": "partial-agonist"}
:::

Two properties are easy to confuse here. Affinity says how well the medicine holds the receptor. Intrinsic activity says what it does while it is there. Aripiprazole has high affinity and low activity, so it wins the seat from dopamine and then speaks softly.

### When the dimmer is set too bright
Partial activity also has a cost. In some people the medicine acts like a weak dopamine boost. That brings nausea, poor sleep and akathisia. Rarely it brings strong new urges to gamble, shop, eat or have sex.

:::safety Ask about new urges
People feel ashamed and do not link the urge to the tablet. Ask, and ask the family: "Since this medicine, any new habit that is hard to stop, such as betting, shopping or eating?" Tell the prescriber the same day. The urges usually fade when the medicine is lowered or stopped.
:::

### Three partial agonists compared
| | Aripiprazole | Brexpiprazole | Cariprazine |
|---|---|---|---|
| Activity at D2 | Moderate | Lower | Moderate |
| D3 receptor | Partial agonist | Partial agonist | About ten times stronger than at D2 |
| 5-HT1A | Partial agonist | Stronger partial agonist | Partial agonist |
| 5-HT2A | Blocks | Blocks more strongly | Blocks |
| Main cost | Akathisia, nausea, poor sleep | Less akathisia; mild weight gain | Akathisia; stays for weeks |

All three are approved in the US for schizophrenia and as an addition in depression. Aripiprazole is also used in mania, in irritability with autism and in Tourette's. Brexpiprazole is also approved for agitation in Alzheimer's dementia, where the warning about death still applies. Cariprazine is also approved for mania and bipolar depression.

### Moving onto a partial agonist
Months of strong D2 block teach the brain to compensate. It makes D2 receptors more numerous and more sensitive. Now replace the blocker with something that partly stimulates them. The over-ready receptors may answer too loudly: restlessness, no sleep, sometimes a return of psychosis.

The way round it is a slow cross-taper, often over weeks. If the person gets worse during such a switch, the new medicine may not be a failure. The change may have been too fast.

### Ms Ahmed wants her periods back
She is well, and afraid of losing that. The best plan changes as little as possible.

:::widget decide
{"scene": "Ms Ahmed, 32, in Mumbai, has been well for three years on risperidone 4 mg, but has stopped having periods and her prolactin is very high. She does not want to change anything that might bring back the voices. Her bone density is low for her age.", "ask": "What is the best plan?", "choices": [{"label": "Stop risperidone and start aripiprazole 15 mg the next day", "verdict": "harm", "outcome": "Within two weeks she cannot sleep, feels restless and the voices begin again.", "why": "An abrupt swap from a tight blocker to a partial agonist risks rebound from supersensitive receptors, and gives no overlap."}, {"label": "Add low-dose aripiprazole (2 to 5 mg) to risperidone and recheck prolactin; or, if she prefers a single drug later, cross-taper slowly", "verdict": "best", "outcome": "Her prolactin falls to normal and her periods return within months. She stays well.", "why": "A small dose of partial agonist occupies enough pituitary D2 receptors to restore some signal and lower prolactin, without unsettling a stable mental state."}, {"label": "Leave it; prolactin does not matter if she feels fine", "verdict": "harm", "outcome": "Over years her bone loss progresses and she has a fracture.", "why": "Long-term high prolactin lowers oestrogen and bone density, and affects fertility and sexual health."}]}
:::

:::recall
1. What is intrinsic activity? || The fraction of a full agonist's effect a partial agonist produces.
2. Why do partial agonists lower prolactin? || They keep some D2 signal at the pituitary.
3. Which partial agonist binds D3 most strongly? || Cariprazine.
4. Why cross-taper slowly onto aripiprazole? || To avoid rebound from supersensitive D2 receptors.
:::

:::mcq
Q: A man on aripiprazole develops new urges to gamble. The best explanation is:
- A personality disorder that the psychosis was hiding until the tablet worked
- *Partial agonist activity acting like a weak dopamine boost in reward circuits
- Low prolactin from the medicine, which removes the usual brake on urges
- Serotonin syndrome in a mild form, which shows first as restless spending
> Partial agonist activity can act like a weak dopamine boost in reward circuits, and new gambling is a known effect. A personality disorder that the psychosis was hiding does not fit, because the urges began with the tablet. Low prolactin is not a brake that is removed, and it does not cause urges. Serotonin syndrome, even in a mild form, brings sweating, jerks and restless muscles, not spending.
:::

## 5.3 Beyond dopamine: serotonin, glutamate and muscarinic drugs [core][advanced]
For seventy years every antipsychotic worked mainly by turning down the D2 signal. The side effects came with it. Could psychosis be treated without touching D2 at all? In September 2024 the US approved the first such medicine for schizophrenia, **xanomeline with trospium**.

:::widget timeline
{"prompt": "Put these moments in antipsychotic history in order.", "events": [{"label": "Chlorpromazine is first used to calm psychosis in Paris", "when": "1952"}, {"label": "Haloperidol is made in Belgium", "when": "1958"}, {"label": "Clozapine is withdrawn in several countries after deaths from agranulocytosis, then later brought back with blood monitoring", "when": "1970s to 1989"}, {"label": "Risperidone is approved in the US", "when": "1993"}, {"label": "Aripiprazole, the first D2 partial agonist, is approved in the US", "when": "2002"}, {"label": "Xanomeline with trospium, the first non-D2 antipsychotic, is approved in the US", "when": "September 2024"}, {"label": "A once-monthly olanzapine injection under the skin is approved in the US", "when": "October 2026"}], "why": "Seventy years of drugs that block D2 in different ways, and only recently a different mechanism."}
:::

### Quieten dopamine at its source
Think of a loud radio. D2 blockers put cotton in your ears. The new idea is to turn the volume down at the radio itself.

The knob is a receptor for [[acetylcholine = a chemical messenger used for memory, attention, gut movement and muscle]]. Its [[muscarinic receptors = one family of acetylcholine receptors, numbered M1 to M5]] include M1 and M4. **Xanomeline switches on M1 and M4.** M4 lowers dopamine release in the striatum. M1, in the cortex, may help thinking, though this is not proven.

:::widget flow
{"title": "Lowering dopamine without touching D2", "layout": "chain", "nodes": [{"id": "x1", "label": "Xanomeline crosses into the brain", "detail": "It is an agonist at M1 and M4 receptors."}, {"id": "x2", "label": "M4 switched on in the midbrain and striatum", "detail": "M4 receptors on cholinergic and other neurons act as brakes on the circuit that drives dopamine release."}, {"id": "x3", "label": "Less dopamine released in the associative striatum", "detail": "The overactive dopamine signal in psychosis is reduced upstream."}, {"id": "x4", "label": "Psychotic symptoms ease", "detail": "Trials showed clear improvement in positive and negative symptom scores over placebo within a few weeks."}, {"id": "x5", "label": "No D2 block, so no D2 side effects", "detail": "No raised prolactin, little EPS and little weight gain. Instead: nausea, vomiting, constipation, dry mouth, indigestion, raised pulse and urinary retention."}], "caption": "Compare this with the pathways widget: here dopamine is quietened at its source rather than blocked at the receptor."}
:::

### Where acetylcholine works in the brain
:::widget link
{"figure": "cholinergic-projections", "title": "Where acetylcholine comes from", "note": "These fibres reach the cortex and deep areas widely. That is why a medicine for acetylcholine receptors can affect psychosis and perhaps thinking too."}
:::

This wide reach has two sides. It gives hope for symptoms that D2 block hardly touches. It also explains why confusion and poor memory follow when acetylcholine is blocked, as with trihexyphenidyl.

### Agonist, not blocker
The direction of the action matters as much as the receptor. Watch what the full agonist does here.

:::widget receptor
{
 "receptor": "muscarinic M4",
 "title": "Xanomeline: an agonist, not a blocker",
 "caption": "Pick Full agonist. Xanomeline stimulates M1 and M4 receptors in the brain; M4 receptors on dopamine and other neurons reduce dopamine release in the striatum, so psychosis eases without any D2 block. Trospium, the partner drug, is an antagonist that cannot cross into the brain, so it soaks up the gut and bladder side effects of xanomeline outside it."
}
:::

Compare this with clozapine and olanzapine, which **block** muscarinic receptors. Same family of receptors, opposite action. This is why anticholinergic tablets, such as trihexyphenidyl, may work against xanomeline.

### Why trospium is in the capsule
Xanomeline alone also switches on receptors in the gut, sweat glands and heart. People vomited and sweated so much that early studies stopped. **Trospium** blocks the same receptors, but it **cannot cross the blood-brain barrier**. So it protects the body and leaves the brain effect alone.

:::widget journey
{"drug": "xanomeline with trospium", "target": "M1 and M4 muscarinic receptors in the striatum and cortex (xanomeline only; trospium stays outside the brain)", "routes": ["oral"], "notes": {"mouth": "One capsule holds both drugs. It is taken twice a day on an empty stomach, at least an hour before or two hours after a meal, because food lowers how much is absorbed.", "gut": "Both are absorbed. Trospium also blocks muscarinic receptors in the gut, which reduces the nausea and cramps xanomeline would cause, but can cause constipation and dry mouth.", "liver": "Xanomeline is broken down by several CYP enzymes. Trospium is barely metabolised and is mostly removed by the kidneys.", "blood": "Xanomeline would switch on muscarinic receptors in sweat glands, heart and bladder; trospium, travelling alongside, blocks them there.", "bbb": "Here the two drugs part company. Xanomeline crosses into the brain. Trospium, an electrically charged molecule, is kept out by the barrier.", "out": "Both are cleared within hours, so a dose is needed twice a day. Trospium is removed through the kidneys, so it needs care in kidney disease and in men with urinary retention."}, "caption": "Then ask: what side effects does this design avoid that D2 blockers cause?"}
:::

### Using it: dose, food and cautions
- **Dose:** 50 mg with 20 mg trospium twice a day for at least 2 days. Then 100 mg with 20 mg twice a day for at least 5 days. It may rise to 125 mg with 30 mg twice a day. Older adults rise more slowly and stop at 100 mg with 20 mg.
- **Food:** at least 1 hour before or 2 hours after a meal.
- **Side effects:** nausea, vomiting, constipation, dry mouth, indigestion, a faster pulse.

:::safety Not for everyone
It is avoided in people who cannot empty the bladder, in moderate or severe liver disease, when the stomach empties badly, and in untreated narrow-angle glaucoma. Pulse and blood pressure are watched.
:::

It was not available in India as of late 2026. It causes little stiffness, prolactin rise or weight gain.

### What the evidence does not yet say
The first trials lasted about five weeks and compared it with placebo. They did not compare it with olanzapine or risperidone. We do not know yet how well it prevents relapse over years, or whether it helps when others have failed.

As an addition to another antipsychotic it did **not** meet its main goal in a trial in 2025. So it is a true new path, and it is not yet a better one for everyone.

### Which pathways should be spared?
:::widget link
{"home": "antipsychotics/1.1", "kind": "pathways", "note": "Block D2 here and watch the movement and pituitary pathways suffer. The muscarinic approach tries to avoid exactly these two changes."}
:::

If dopamine is quietened mainly where it is too high, the movement and pituitary pathways should be left almost alone. The trials agree so far: little stiffness and no prolactin rise.

### Other paths, won and lost
| Idea | Medicine | Where it stands, late 2026 |
|---|---|---|
| 5-HT2A inverse agonist | Pimavanserin | US approved for Parkinson's psychosis, 2016 |
| 5-HT2A, D2 and glutamate together | Lumateperone | US approved for schizophrenia, bipolar depression, and as an addition in depression |
| Active form of iloperidone | Milsaperidone | US approved February 2026, schizophrenia and mania |
| Helps M4 respond better | Emraclidine | Failed two trials, November 2024 |
| [[TAAR1 = a receptor for trace amines that can calm dopamine cells]] agonist | Ulotaront | Did not beat placebo in large trials, 2023 |

Emraclidine and ulotaront had looked excellent in early, small studies. Remember them when you read a headline about a breakthrough. High improvement on placebo is one reason such trials fail.

[[Glutamate = the main exciting messenger of the brain]] is the other great hope. Ketamine blocks its NMDA receptor and can cause voices, flatness and poor thinking in healthy people. Medicines that raise this signal have been tried for many years, without a clear success so far. The theory is in [[dopamine and glutamate in depth -> psychosis/4.1]].

:::recall
1. Which receptors does xanomeline act on? || Muscarinic M1 and M4, as an agonist.
2. Why is trospium added? || It blocks muscarinic side effects in the body but cannot cross the blood-brain barrier.
3. When was xanomeline with trospium approved in the US? || September 2024.
4. Name two non-dopamine approaches that failed recently. || Emraclidine (M4 modulator, 2024) and ulotaront (TAAR1, 2023).
:::

:::mcq
Q: A drug company proposes an antipsychotic with no D2 action. Which side effect profile would you predict for a muscarinic agonist approach like xanomeline with trospium?
- High prolactin and marked EPS, with little nausea, constipation or change in the pulse
- Marked weight gain and diabetes, with sleepiness, but no nausea and little constipation
- *Nausea, constipation, dry mouth and raised pulse, with little EPS, prolactin rise or weight gain
- Agranulocytosis in the first months, so that weekly blood counts are needed as with clozapine
> Nausea, constipation, dry mouth and raised pulse fit a muscarinic medicine, with little stiffness, prolactin rise or weight gain. High prolactin and marked EPS come from D2 block, which is absent. Marked weight gain and diabetes come with olanzapine and clozapine. Agranulocytosis in the first months, with weekly blood counts, is a risk of clozapine.
:::

## 5.4 Pharmacokinetics of antipsychotics [core][advanced]
Two men take clozapine 300 mg. One has a level of 200 and is ill. The other has 900 and is having jerks. Same dose, very different blood. This section explains why, and it lets you foresee trouble before it comes. [[Pharmacokinetics = what the body does to a medicine: absorb, spread, change and remove it]] is the word for it.

### Which enzyme clears which medicine
Most antipsychotics are broken down by the liver's [[CYP enzymes = a family of liver enzymes that break down many medicines]]. Some things speed an enzyme up: they are inducers, and the level falls. Others slow it down: they are inhibitors, and the level rises.

| Medicine | Cleared by | What changes the level |
|---|---|---|
| Clozapine | CYP1A2, some 3A4 and 2C19 | Smoking lowers; fluvoxamine, ciprofloxacin and infection raise |
| Olanzapine | CYP1A2 and another route | Smoking lowers; fluvoxamine raises |
| Haloperidol | CYP2D6, 3A4 | Carbamazepine lowers; fluoxetine, paroxetine raise |
| Risperidone | CYP2D6, into paliperidone | Total effect changes less, as paliperidone is active too |
| Aripiprazole, brexpiprazole | CYP2D6, 3A4 | Halve with strong inhibitors; double with inducers |
| Quetiapine, lurasidone, cariprazine | CYP3A4 | Clarithromycin, ketoconazole raise; rifampicin, carbamazepine, phenytoin lower |
| Paliperidone, amisulpride | Kidneys | Kidney disease raises |

:::widget link
{"figure": "liver-cell-cyp", "title": "Inside a liver cell", "note": "Find the enzyme. Smoke and rifampicin make the cell build more of it, which takes days to weeks. An inhibitor jams it at once."}
:::

### Will the level rise or fall?
:::widget sort
{"prompt": "Raises or lowers the antipsychotic's level?", "buckets": ["Raises the level", "Lowers the level"], "items": [{"text": "A clozapine patient stops smoking on admission", "bucket": 0}, {"text": "Carbamazepine added to quetiapine", "bucket": 1, "why": "CYP3A4 induction can lower quetiapine levels by over 80%."}, {"text": "Fluvoxamine added to clozapine", "bucket": 0, "why": "Strong CYP1A2 inhibition."}, {"text": "A patient on olanzapine starts smoking 20 cigarettes a day", "bucket": 1}, {"text": "Pneumonia in a patient on clozapine", "bucket": 0, "why": "Inflammation suppresses CYP1A2; clozapine levels can double during a serious infection."}, {"text": "Fluoxetine added to aripiprazole", "bucket": 0}, {"text": "Rifampicin started for tuberculosis in a patient on lurasidone", "bucket": 1, "why": "Strong CYP3A4 induction; the combination is avoided."}]}
:::

One Indian example deserves special care. **Rifampicin for tuberculosis** is a very strong inducer. It can make quetiapine nearly useless and is not combined with lurasidone. When someone with psychosis starts TB treatment, the psychiatrist must know on the same day.

### Clozapine's journey, and its surprises
:::widget journey
{
 "drug": "Clozapine",
 "target": "many receptors at once: D4, 5-HT2A, a loose hold on D2, and others",
 "route": "oral",
 "notes": {
  "liver": "Broken down mainly by CYP1A2, with help from CYP3A4 and CYP2C19. Tobacco smoke (the tar, not the nicotine) speeds CYP1A2 up; fluvoxamine and ciprofloxacin slow it down.",
  "blood": "Stopping smoking, say on admission to a smoke-free ward, can raise the blood level by about half within a week or two: risk of sedation and seizures. Starting to smoke again can drop it.",
  "out": "Cleared as norclozapine and other metabolites. The clozapine to norclozapine ratio helps judge whether tablets are being taken and how fast the liver is working."
 },
 "caption": "Stop at the liver and the blood. Most clozapine level surprises in practice come from smoking, infection or another medicine changing CYP1A2."
}
:::

Three events change its level most: a change in smoking, an infection, and a new medicine that acts on CYP1A2. Ask about all three whenever someone on clozapine becomes sleepier, or when the voices return.

### How far does the level rise?
Guess first. Then read what the team does about it.

:::widget guess
{"prompt": "A smoker on clozapine stops smoking completely. By what percentage might his clozapine level rise?", "min": 0, "max": 200, "unit": "%", "answer": [40, 100], "reveal": "Often by around 50%, and sometimes it doubles, within about a week. Smoking can lower clozapine levels by up to half; removing it reverses this. Nicotine replacement does not prevent the rise, because the enzyme induction comes from the smoke, not the nicotine.", "clinician": "Take a level before stopping if possible; reduce the dose gradually over about a week to about 75% of the original; repeat the level one week later and expect further reductions. On restarting smoking, increase back over a week and recheck."}
:::

When a planned stop is coming, the doctor checks a level first. The dose is lowered over about a week, to about three quarters. The level is repeated a week later.

:::safety Infection can poison without any change in dose
Inflammation slows CYP1A2. In pneumonia the clozapine level can double. New sleepiness, jerks or a fit during an infection means: check the level and call the doctor now. Check the blood count too, because fever may also mean low neutrophils.
:::

### When a blood level helps
Measuring the blood level to guide the dose is [[therapeutic drug monitoring = measuring a medicine's blood level to guide its dose]].

| Medicine | When to measure | Useful level |
|---|---|---|
| Clozapine | Poor response, side effects, smoking change, infection | At least 350 ng/mL; fit prevention considered above about 600, above all near 1000 |
| Olanzapine | Poor response, smoking, doubt about adherence | About 20 to 40 ng/mL, 12 hours after the dose |
| Others | Adherence, interactions | Varies |

The sample is taken about 12 hours after the last dose. Taken two hours after the tablet, it looks falsely high.

:::deeper What the clozapine to norclozapine ratio tells
The laboratory also reports [[norclozapine = the main substance the body makes from clozapine]]. The ratio of clozapine to norclozapine averages about 1.25 and stays fairly steady in one person.

A rise suggests that breakdown is slowed, by fluvoxamine or infection for example. It also rises at high doses, when the enzyme is full, or when the sample was taken too soon after a dose. A fall suggests that breakdown is faster, as when smoking starts again.

How much the ratio adds in daily practice is debated, because the time of sampling changes it a lot.
:::

### Flip-flop: when the muscle sets the clock
With a tablet, the medicine enters fast, and the speed of removal sets the [[half-life = the time the blood level takes to fall by half]]. With a depot it is the reverse. It leaves the muscle so slowly that **absorption becomes the slowest step**. The half-life you see is that of the release: weeks. This swap is called [[flip-flop kinetics = when slow release from an injection, not removal by the body, sets the half-life]].

Think of a tank with a wide drain and a tap that drips. The water level depends on the tap, not on the drain.

Three rules follow. The level takes **months** to become steady, so tablets or loading injections cover the start. A dose change needs months to show, so do not keep raising it. And after the last injection, both protection and side effects last for months. The practical side is in [[starting a depot -> antipsychotics/3.2]].

:::recall
1. Which enzyme clears clozapine and olanzapine, and what induces it? || CYP1A2; tobacco smoke.
2. What does an infection do to clozapine levels? || Raises them (inflammation suppresses CYP1A2).
3. What is flip-flop kinetics? || When slow absorption from a depot, not elimination, sets the apparent half-life.
4. What does a rising clozapine to norclozapine ratio suggest? || Inhibited or saturated metabolism, or a sample taken too soon after a dose.
:::

:::mcq
Q: A woman on quetiapine 600 mg for bipolar disorder starts carbamazepine. Within weeks she becomes manic. The best explanation is:
- Carbamazepine causes mania in some people who take it
- *CYP3A4 induction has lowered quetiapine levels dramatically
- Quetiapine and carbamazepine together add too much sedation
- She stopped her tablets because carbamazepine suited her better
> Carbamazepine speeds up CYP3A4, and quetiapine levels can fall by over 80%, so the mania returned. Carbamazepine does not cause mania in people who take it, it is used to treat it. Too much sedation, added by the two together, would make her sleepy, not manic. She may have stopped her tablets, and you should ask, but nothing says carbamazepine suited her better, and the timing fits the interaction.
:::

## 5.5 Treatment-resistant schizophrenia and the science of clozapine [core][advanced]
Section 3.1 said "at least two have failed". But what is a failure? If a man took olanzapine for nine days and spat out half of it, nothing has been tested. A false label is called pseudo-resistance, and a missed one costs years. So the definition matters.

### What counts as real resistance
An international working group agreed on a minimum:

- **Two trials** of different antipsychotics, each **at least 6 weeks**, at a dose equal to at least 600 mg of chlorpromazine a day.
- **Taken:** at least 80% of the doses, checked from two sources, with a blood level at least once if possible.
- **Still ill:** at least moderate symptoms on a rating scale, and life clearly affected.

About **one third** of people with schizophrenia meet this. Before using the label, exclude the look-alikes: missed tablets, cannabis or alcohol, a wrong diagnosis, a medicine that lowers the level, or a dose that was too small.

### From the first medicine to clozapine
:::widget flow
{"title": "From first episode to clozapine and beyond", "layout": "tree", "nodes": [{"id": "f0", "label": "First antipsychotic at an adequate dose", "detail": "Most first-episode patients respond, often at low doses."}, {"id": "f1", "label": "Responds", "parent": "f0", "detail": "Continue, monitor physical health, relapse prevention plan."}, {"id": "f2", "label": "Little or no response", "parent": "f0", "detail": "Check adherence (level or depot), substances, dose and duration, and diagnosis."}, {"id": "f3", "label": "Second, different antipsychotic", "parent": "f2", "detail": "A full trial, long enough and at an adequate dose."}, {"id": "f4", "label": "Still resistant: offer clozapine", "parent": "f3", "detail": "Do not delay. Each year of delay lowers the chance of response."}, {"id": "f5", "label": "Clozapine response", "parent": "f4", "detail": "Continue with full monitoring."}, {"id": "f6", "label": "Partial response on clozapine", "parent": "f4", "detail": "Check level (at least 350 ng/mL), wait long enough, then consider augmentation: amisulpride or aripiprazole, or ECT; treat side effects."}], "caption": "The commonest error in practice is not a wrong drug but a long delay before clozapine."}
:::

The most common error on this path is delay, not a wrong medicine. In the first two steps patience is right. After the second failure, patience becomes harm.

### A different illness from the start?
Many people are **resistant from the first episode**. Others respond at first and lose the response after relapses. The first group is a clue.

Scans of [[dopamine synthesis = how much dopamine nerve cells make]] show it raised in many people who respond. In many who are resistant it is **normal**. Differences in glutamate appear instead. If dopamine was never too high, blocking it cannot be expected to help much.

These are group results. No scan can yet tell you which group the person in front of you belongs to.

### Why clozapine works: what we know
Honestly, nobody knows fully. It holds D2 weakly and lets go fast. It strongly blocks 5-HT2A, alpha-1, alpha-2, H1 and M1. Its product norclozapine partly **stimulates** M4, the receptor that xanomeline uses. It also changes glutamate signals.

No single action explains the advantage. That it helps people whose dopamine is normal suggests that its non-dopamine actions matter.

Two results are firmer. In a large trial of people at high risk, it lowered suicidal behaviour more than olanzapine did. And in studies that follow many people for years, those on clozapine die **less** often from all causes, in spite of the weight and sugar.

### Low neutrophils that are not dangerous
Many people of African, Middle Eastern and some other ancestries have the [[Duffy-null = a harmless blood group variant that goes with lifelong lower neutrophil counts]] blood group. Their neutrophils are lower all their life, and they get no more infections than others. Under strict rules they were often refused clozapine without good reason.

:::widget decide
{"scene": "Mr Abebe, 30, an Ethiopian engineer working in Pune, has treatment-resistant schizophrenia. Two antipsychotics failed. His neutrophil count has always been around 1.3 x 10^9/L, even when well. The ward team says: 'His neutrophils are too low; clozapine is impossible.'", "ask": "What do you advise?", "choices": [{"label": "Agree; clozapine is contraindicated", "verdict": "harm", "outcome": "He spends another two years unwell on a third and fourth antipsychotic.", "why": "A lifelong, stable low count in someone of East African ancestry is likely Duffy-null associated neutrophil count, which does not carry extra risk."}, {"label": "Ask a haematologist to assess for Duffy-null associated neutrophil count; if confirmed, start clozapine using adjusted thresholds and close monitoring", "verdict": "best", "outcome": "The test confirms Duffy-null status. Clozapine is started with lower but safe thresholds and he improves markedly over six months.", "why": "Recognising benign ethnic variation prevents unfair denial of the most effective treatment."}, {"label": "Start clozapine with no blood monitoring", "verdict": "harm", "outcome": "No problem arises this time, but the team breaks a key safety rule and would miss true agranulocytosis.", "why": "Adjusted thresholds, not no monitoring, are the safe answer."}]}
:::

True agranulocytosis from clozapine is different. It affects under 1 in 100, comes mostly in the first months, and is probably an immune reaction with some genetic links.

### The belly is an emergency too
:::widget decide
{"scene": "Mrs Nair, 45, in Thiruvananthapuram, has been well on clozapine 350 mg for two years. At her monthly blood test she mentions she has not opened her bowels for four days, has a swollen, painful belly and vomited this morning. Her neutrophils are normal.", "ask": "What do you do?", "choices": [{"label": "Advise a high-fibre diet and review next month", "verdict": "harm", "outcome": "She is admitted two days later with bowel obstruction and needs surgery.", "why": "Clozapine slows the whole gut. Belly pain, swelling and vomiting are an emergency: clozapine-induced gut hypomotility can be fatal. Bulk-forming fibre without movement can make it worse."}, {"label": "Send her to emergency care today for assessment of obstruction; afterwards start regular stimulant or osmotic laxatives, ask about bowels at every visit, and review other anticholinergic drugs", "verdict": "best", "outcome": "Early ileus is treated without surgery. With a laxative plan she stays well on clozapine.", "why": "Constipation kills more clozapine patients than agranulocytosis in some series. It is preventable with routine questions and laxatives."}, {"label": "Stop clozapine permanently", "verdict": "ok", "outcome": "Her bowel settles, but she relapses within months.", "why": "The bowel emergency needs urgent care, but stopping a life-changing medicine is not the first answer; prevention is."}]}
:::

In some long case series the blocked bowel killed more people on clozapine than low white cells did. The word for the slow gut is [[gut hypomotility = bowel movement so slow that it can lead to blockage]]. One question at each visit prevents most of it.

### When clozapine helps only partly
First check the simple things. Is the level at least 350 ng/mL? Has it been that high for 3 to 6 months? Has smoking changed?

If all are in order, a specialist may add amisulpride or aripiprazole, or offer **ECT**, which has some of the best evidence here. Expect modest gains. CBT for voices, family work and supported employment go on alongside, since a quieter voice is not yet a life. These are in [[treatment-resistant schizophrenia -> psychosis/2.6]].

:::recall
1. State the main criteria for treatment-resistant schizophrenia. || Two adequate trials (long enough, at least 600 mg chlorpromazine equivalent), confirmed adherence, at least moderate symptoms and impaired function.
2. What does imaging suggest about dopamine in many resistant patients? || Dopamine synthesis is often normal, not raised.
3. Name two augmentation options for partial clozapine response. || Amisulpride or aripiprazole; ECT.
4. What is Duffy-null associated neutrophil count? || A benign, lifelong lower count common in some ancestries, without extra infection risk.
:::

:::mcq
Q: Which clozapine-related problem is most often fatal in some long-term case series, yet is preventable with routine questions?
- Hypersalivation with a wet pillow every night
- *Gut hypomotility leading to bowel obstruction
- Weight gain in the first months of treatment
- Fever early in titration without other signs
> Gut hypomotility leading to bowel obstruction can kill, and regular questions and laxatives prevent it. Hypersalivation with a wet pillow is unpleasant and only rarely dangerous. Weight gain, even in the first months, harms slowly over years. Fever early in titration is often harmless, though it must always be checked.
:::

## 5.6 Metabolic harm, tardive dyskinesia and supersensitivity: the mechanisms [core][advanced]
Two harms outlast the tablet: damage to the metabolism and lasting movements. In Part II you learned to notice and treat them. Here you learn how they arise, because the mechanism tells you how to prevent them.

### Four roads to weight and diabetes
| What happens | Through | Most with |
|---|---|---|
| More hunger | H1 and 5-HT2C block in the hypothalamus | Olanzapine, clozapine, quetiapine |
| Less insulin released | M3 block on the [[beta cells = the cells of the pancreas that make insulin]] | Olanzapine, clozapine |
| [[Insulin resistance = when the body stops answering well to insulin, so sugar stays high]] | Direct effect on liver and muscle | Olanzapine, clozapine |
| Less movement | Sleepiness | Many |

Notice that only the first and last roads go through weight. The middle two raise sugar directly. In healthy volunteers olanzapine changed the answer to insulin within days, before any weight came on. So **a thin person on olanzapine still needs a sugar test.**

### Who gains most, and what protects
Weight rises fastest in the first months. The young, and those who never took such a medicine before, gain most.

:::safety Diabetes can start as an emergency
Rarely, high sugar appears within weeks as [[diabetic ketoacidosis = a dangerous state of very high sugar and acid blood]]. Great thirst, passing much urine, vomiting, belly pain, deep breathing or drowsiness in someone on an antipsychotic needs a sugar test **now**.
:::

Protection follows from the table: a lower-risk medicine, food and activity work from day one, metformin, or adding aripiprazole. In the US a tablet that joins olanzapine with samidorphan was approved in 2021. Samidorphan blocks opioid receptors and lessens the weight gain, though not every metabolic effect. It must not be given to someone taking opioids.

### How years of block change the receptor
Cover your ears for a week and small sounds feel loud when you uncover them. The striatum does something similar. Blocked for months or years, it builds more D2 receptors and makes them more sensitive. This is [[dopamine supersensitivity = when long D2 block makes receptors more numerous and more sensitive]].

:::widget link
{"home": "antipsychotics/1.1", "kind": "pathways", "note": "Look only at the movement pathway and imagine this block lasting ten years. Extra receptors appear, waiting for the day the level drops."}
:::

### Tardive dyskinesia, explained and hidden
With the older medicines, about 5 in 100 people developed tardive dyskinesia **each year** in the early years. With the newer ones it is fewer, not zero. Older people have a higher risk.

Supersensitivity is the leading theory. Loss of calming nerve cells and chemical damage to cells probably add to it.

It explains a strange fact. **Raising the dose can hide the movements,** because more receptors are covered. **Lowering it can reveal them.** So a family may say "the lower dose caused this". In truth the lower dose uncovered it.

VMAT2 inhibitors take another way. They reduce how much dopamine is packed into the small sacs of the nerve cell. Less is released onto the over-sensitive receptors, without any more D2 block. They can cause sleepiness, stiffness and **low mood**, so ask about depression and suicidal thoughts.

### The supersensitivity cycle
Start at the top and go round once. Then ask where you would step out.

:::widget flow
{"title": "The supersensitivity cycle", "layout": "cycle", "nodes": [{"id": "s1", "label": "Long-term D2 block", "detail": "Months to years of high occupancy, especially with tight binders."}, {"id": "s2", "label": "More and more sensitive D2 receptors", "detail": "The brain compensates for the blockade by making more receptors and making them more responsive."}, {"id": "s3", "label": "Dose lowered or missed", "detail": "Natural dopamine now meets an over-responsive system."}, {"id": "s4", "label": "Rebound", "detail": "Movements (withdrawal dyskinesia, tardive dyskinesia) and sometimes a rebound psychosis worse than before."}, {"id": "s5", "label": "Dose raised again", "detail": "Symptoms are masked, and the blockade deepens, feeding the cycle."}], "caption": "The way out is the lowest effective dose, slow changes, and drugs with partial or loose D2 binding where suitable."}
:::

The same process may explain some relapses. A person misses two days and becomes ill at once, or needs ever higher doses. This idea is called [[supersensitivity psychosis = a quick return of psychosis when a long-used D2 blocker is lowered or missed]]. It is debated, because the illness itself can also return. The practical lesson stands either way: use the lowest dose that works, and change it slowly.

### Where each side effect begins
Last, put the mechanisms on the map. Name the side effect that starts in each marked area before you tap it.

:::widget brainmap
{"title": "Where antipsychotic side effects begin", "focus": ["basal-ganglia", "hypothalamus", "prefrontal", "brainstem"], "notes": {"basal-ganglia": "The striatum: dystonia, parkinsonism, akathisia and tardive dyskinesia come from changes in D2 signalling here.", "hypothalamus": "Appetite (H1 and 5-HT2C block), temperature control (one of the failures in NMS), and the start of the prolactin pathway.", "prefrontal": "Blocking dopamine here may worsen apathy and slowed thinking: the 'neuroleptic-induced deficit' some patients describe.", "brainstem": "The vomiting centre (dopamine block here explains why some antipsychotics also stop nausea), and the dopamine source cells."}}
:::

:::recall
1. Name three mechanisms of antipsychotic-induced diabetes. || More appetite (H1, 5-HT2C), less insulin release (M3), direct insulin resistance.
2. What is the main theory of tardive dyskinesia? || D2 receptor supersensitivity after long-term blockade.
3. How do VMAT2 inhibitors work? || They reduce dopamine loaded into vesicles, so less is released.
4. Why might TD first appear when a dose is lowered? || The higher dose was masking it.
:::

:::mcq
Q: A man on haloperidol for ten years has his dose halved and, weeks later, develops chewing and lip-smacking movements. The best explanation is:
- A new stroke in the part of the brain that moves the mouth
- *Unmasking of tardive dyskinesia after a dose reduction
- Acute dystonia, brought on by the change of haloperidol dose
- Akathisia, showing itself in the mouth instead of the legs
> The dose reduction unmasked tardive dyskinesia that the higher dose had been hiding. A new stroke in the brain comes suddenly and usually affects one side. Acute dystonia is not brought on by a lower dose, and comes within days of a new or raised dose. Akathisia is restlessness, showing itself in the legs instead of the mouth.
:::

## 5.7 ICD-11 and guidelines say [core][advanced]
You now know the medicines and their science. The last question of this Part is practical. What do the manuals and guidelines ask you to do with all this, and where does daily practice fall short?

### What ICD-11 changed
The old subtypes of schizophrenia, such as paranoid and hebephrenic, are gone. They did not predict who would respond to what. Instead the clinician rates six groups of symptoms: positive, negative, depressive, manic, psychomotor and cognitive. These ratings are called [[symptom specifiers = ratings of how strong each group of symptoms is in one person]].

This helps treatment. If a man has mild positive and severe negative symptoms, a higher antipsychotic dose is the wrong target. The course is recorded too: first episode, several episodes or continuous, and whether the person is now in partial or full remission. That guides how long to continue. More is in [[the new frameworks -> psychosis/4.4]].

### Catatonia is treated differently
ICD-11 also makes catatonia a syndrome of its own, which can come with many illnesses. The person may be mute, still, staring or holding odd postures.

:::safety Not more antipsychotic
The first treatment is **lorazepam**, then **ECT** if it fails. Antipsychotics can worsen catatonia and raise the risk of NMS. A person who does not eat, drink or move needs hospital care the same day.
:::

How to recognise it is in [[recognising and treating catatonia -> psychosis/3.1]].

### What the guidelines agree on
- **First episode:** an antipsychotic together with psychological therapy and family work. The person helps to choose, by side effects.
- **Clozapine:** offered after two proper trials have failed, without delay.
- **Physical health:** checks at the start, early on and at least every year. They are part of prescribing.
- **Depots:** offered to anyone who might benefit, not only after many relapses.

### What Indian guidance adds
Guidance from the Indian Psychiatric Society speaks to our clinics. Think about cost, because a medicine the family cannot buy will be stopped. Involve the family. Offer a depot when tablets are missed. **Avoid routine anticholinergics** and combinations that have no reason.

The Mental Healthcare Act 2017 sets the rules for consent, for supported admission and for ECT, which must be given with anaesthesia and a muscle relaxant. The law is explained in [[the Act and your patient's rights -> ethics-law/2.1]].

### Good practice or common error?
For each card, say the reason aloud before you place it.

:::widget sort
{"prompt": "Good practice or a common error? Place each card.", "buckets": ["Good practice", "Common error"], "items": [{"text": "Adding trihexyphenidyl to every antipsychotic prescription", "bucket": 1}, {"text": "Offering clozapine after two adequate failed trials", "bucket": 0}, {"text": "Two antipsychotics at full dose for a patient who has not tried clozapine", "bucket": 1, "why": "Polypharmacy adds side effects without the benefit clozapine would bring."}, {"text": "Checking weight, glucose and lipids at baseline and after about three months", "bucket": 0}, {"text": "Raising the dose when a patient paces and cannot sit still", "bucket": 1, "why": "That is akathisia; it is made worse by more drug."}, {"text": "Offering a depot early to someone who relapses after stopping tablets", "bucket": 0}, {"text": "Haloperidol for hallucinations in Lewy body dementia", "bucket": 1}]}
:::

If you find one of these errors in a real case sheet, raise it as a question: "Could the pacing be akathisia?" A question protects the patient and keeps the team with you.

:::recall
1. What did ICD-11 replace the schizophrenia subtypes with? || Symptom specifiers rated for severity.
2. What is first-line for catatonia? || Lorazepam (and ECT).
3. Name three Indian practice points from guidelines. || Avoid routine anticholinergics and irrational combinations; involve family and consider cost; depots for poor adherence (also Mental Healthcare Act rules).
:::

:::mcq
Q: A patient with schizophrenia becomes mute, stares and holds odd postures for hours. The first-line treatment is:
- Haloperidol at a higher dose
- *Lorazepam (and ECT if needed)
- Trihexyphenidyl twice a day
- Clozapine started immediately
> Lorazepam, with ECT if needed, is the first treatment, because mute, staring and odd postures point to catatonia. Haloperidol at a higher dose can worsen it and raise the risk of NMS. Trihexyphenidyl, even twice a day, treats stiffness from medicines, not this. Clozapine is not started in this emergency.
:::

`;
