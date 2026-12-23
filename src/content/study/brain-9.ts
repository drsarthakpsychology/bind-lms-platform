/* Module · Brain and behaviour, Advanced sections: neuroendocrine tests, sleep and circadian biology in psychiatry, neuroimaging and psychophysiology by disorder, neuroinflammation and the gut-brain axis. Original text written for VIBHA School of Psychology. */

export const advEndocrine = String.raw`
## 6.1 Neuroendocrine tests and hormones in psychiatry [core][advanced]
Diabetes has a blood test. Why has depression none? For twenty years psychiatrists believed that hormones would provide one. They gave a small push to [[a hormone axis -> brain/4.3]] and measured the answer. The hope failed, but the tests taught us how stress systems differ between illnesses, and a few of the results still help in clinic. Learn each one in three steps: the idea, the finding, and why it is not a diagnosis.

### Which hormone tests do help today?
Start with what you will really use. In a person with new or stubborn mood symptoms, the useful tests look for a **medical cause**:

- **TSH** for the thyroid, in first episodes, in poor response, and in everyone on lithium
- **calcium** and **kidney function** in people on lithium
- **prolactin** when periods stop, milk appears or sexual function changes
- a **pregnancy test** whenever periods stop
- **cortisol tests**, ordered by a physician, when the body looks like Cushing's or Addison's disease

None of these diagnoses depression. They find something else that can be treated.

### The dexamethasone test: does the brake work?
Cortisol normally switches off its own production. **Dexamethasone** is a strong artificial steroid. Give it at night, and the pituitary should believe that there is plenty of cortisol and stay quiet for about a day. This is the [[dexamethasone suppression test = a test of whether a dose of steroid switches off the body's own cortisol]], or **DST**.

1. 1 mg of dexamethasone by mouth at 11 pm.
2. Blood cortisol the next day at 4 pm and 11 pm.
3. If cortisol is above about 5 micrograms per decilitre, it has "escaped". This is **non-suppression**: the brake is weak.

:::widget link
{"home":"brain/4.1","kind":"stress","title":"The stress loop, with the DST in mind","note":"Dexamethasone works at the pituitary like a big dose of cortisol. In a healthy person ACTH and cortisol fall and stay low. In melancholic depression cortisol escapes by the next afternoon."}
:::

### What the DST found, and why it failed
**Bernard Carroll** found non-suppression in about 40 to 60 per cent of inpatients with **melancholic** depression, and more often still in **psychotic** depression. It usually became normal with recovery. If it did not, relapse was more likely.

So why is it not used? Because a test must also be normal in people *without* the illness.

- **Many other things cause it**: dementia, mania, anorexia nervosa, alcohol withdrawal, pregnancy, severe physical illness, even a stressful week.
- **Medicines disturb it.** Carbamazepine, phenytoin and barbiturates break dexamethasone down faster, so cortisol escapes in a person who is not depressed. That is a false positive.
- **It misses most outpatients** with depression.

This is a lesson in [[specificity = how often a test is correctly negative in people without the illness]]. See how it plays out in [[screening and cut-offs -> interview-mse/2.9]].

:::trap The same test, another use
Physicians still use a 1 mg overnight DST to screen for **Cushing's syndrome**, with a much lower cut-off, about 1.8 micrograms per decilitre. Do not mix the two numbers.
:::

### PTSD runs the other way
You might expect every stressed person to have high cortisol. **Rachel Yehuda** found the reverse in many people with long-standing PTSD: cortisol normal or low, and *too much* suppression after a small dose. The brake is not weak. It is oversensitive.

:::widget compare
{
 "title": "HPA patterns: melancholic depression versus chronic PTSD",
 "a": {
  "label": "Melancholic depression",
  "points": ["High cortisol over 24 hours", "Raised CSF CRH", "Blunted ACTH response to CRH (pituitary downregulated)", "Non-suppression on the 1 mg DST", "Weak glucocorticoid receptor feedback"],
  "summary": "The brake is weak."
 },
 "b": {
  "label": "Chronic PTSD",
  "points": ["Normal or low baseline cortisol", "Raised CSF CRH (in some studies)", "More glucocorticoid receptors on white cells", "Exaggerated suppression on a low-dose DST", "Enhanced negative feedback"],
  "summary": "The brake is oversensitive."
 },
 "caption": "Both show high central CRH drive, yet opposite feedback: a reminder that 'stress hormone' findings are disorder-specific."
}
:::

So "stress raises cortisol" is only the start. The pattern depends on the illness, and results vary between studies. The story continues in [[the neurobiology of PTSD -> trauma/4.1]].

### The TRH test: is the thyroid axis tired?
Give **TRH** into a vein, 500 micrograms, and measure **TSH** at 15, 30, 60 and 90 minutes. A healthy pituitary answers with a rise of about 5 to 25 units.

| Answer | Rise in TSH | What it suggests |
|---|---|---|
| **Blunted** | Below about 5 to 7 | Found in about a quarter of depressed people with a normal thyroid |
| **Exaggerated** | Above about 25 to 35 | A thyroid that is quietly failing: [[subclinical hypothyroidism = a thyroid that is just beginning to fail, with raised TSH but normal thyroid hormone]] |

Why blunted? Perhaps because the hypothalamus shouts TRH all day, and the pituitary turns down its hearing by removing receptors. Unlike the DST, blunting often stays after recovery.

Modern TSH tests are so sensitive that nobody needs the TRH test in clinic now. Its lesson remains: a hidden thyroid failure can keep a depression from lifting.

### Two more pushes: clonidine and fenfluramine
- **Clonidine** stimulates alpha-2 receptors, and growth hormone should rise. In depression, panic disorder and generalised anxiety the rise is **small**. The receptors on the far side of the synapse seem to answer less.
- **Fenfluramine** releases serotonin, and prolactin should rise. A **small** rise was found in depression, in impulsive aggression and in people who had attempted suicide. It supported a link between low serotonin function and **impulsiveness**.

Fenfluramine was withdrawn as a slimming tablet because it damaged heart valves.

Match each person to a test result.

:::widget sort
{
 "prompt": "Which test and which finding?",
 "buckets": ["DST non-suppression", "Exaggerated DST suppression", "Blunted TSH to TRH", "Blunted GH to clonidine", "Blunted prolactin to fenfluramine"],
 "items": [
  { "text": "A 58-year-old with psychotic depression; cortisol at 4 pm after dexamethasone is high", "bucket": 0 },
  { "text": "A veteran with chronic PTSD whose cortisol falls very low after a small dexamethasone dose", "bucket": 1 },
  { "text": "A euthyroid depressed woman whose TSH barely rises after protirelin, and stays so after recovery", "bucket": 2 },
  { "text": "Evidence for reduced postsynaptic alpha-2 receptor sensitivity in depression and panic", "bucket": 3 },
  { "text": "Evidence linking low serotonin function to impulsive aggression and suicide attempts", "bucket": 4 }
 ]
}
:::

None of these can tell you who is in danger. Only [[a conversation about suicide -> suicide/2.1]] can.

### When hormones cause the trouble
Ask about hormones and hormone medicines in every history.

| Cause | What it can do |
|---|---|
| **Prednisolone and other steroids** | Mania or a mixed state in the first weeks, more likely above about 40 mg a day; depression as the dose falls |
| **Anabolic steroids** | Irritability, aggression, mania; depression and suicidal thoughts after stopping |
| **Lithium** | A slow thyroid, goitre, and raised calcium |
| **Hormonal contraception** | Low mood in a few, most often teenagers; the risk for one person is small |

Lithium needs TSH before starting and about every six months after. A slow thyroid on lithium is treated with thyroid hormone, and the lithium usually goes on.

:::safety Never stop a steroid suddenly
If a person becomes manic or psychotic on prednisolone, call the prescribing doctor the same day. Sudden stopping after weeks of use can cause collapse. The dose is lowered under supervision and the mental symptoms are treated meanwhile.
:::

### When hormones are the treatment
- **T3**, a thyroid hormone, can be added when an antidepressant alone has not worked. In a large US trial it did about as well as adding lithium and was easier to tolerate. High-dose **T4** has been used in rapid cycling. Both belong to specialists.
- **Premenstrual dysphoric disorder.** The hormone levels are **normal**. The brain is unusually sensitive to their normal rise and fall. SSRIs can help within days, even when taken only in the second half of the cycle.
- **Postpartum depression.** After birth, progesterone and its product **allopregnanolone**, which calms through GABA-A receptors, fall steeply. Two newer medicines copy it, as in [[xanomeline-trospium and zuranolone -> frontiers/2.3]].
- **Around the menopause**, oestradiol helps the mood of some women. It does not do so years later.
- **Antiandrogens** lower sexual drive in some paraphilic disorders. They are given only with real consent.

### Starvation rewrites the hormones
In anorexia nervosa the body saves energy like a phone on low battery. It switches off whatever is not needed today.

- **Low**: LH, FSH and oestrogen, so periods stop; T3; leptin; IGF-1
- **High**: cortisol, growth hormone, ghrelin

TSH is usually normal, so this is not a thyroid illness and thyroid tablets would harm. The bones thin. **Food and weight are the treatment**, and most of this returns to normal with them. Oestrogen tablets do not repair the bones without weight gain. The care itself is in [[anorexia nervosa -> more-disorders/2.1]].

### Reading a prolactin result
Prolactin is roughly **below 25 ng/mL in women and 20 in men**.

| Level | Think of |
|---|---|
| Slightly raised | Stress of the needle, pregnancy, a slow thyroid, kidney disease |
| Raised, often below about 100 | An antipsychotic; risperidone and amisulpride can go higher |
| Above about 200 | A **prolactinoma**, until shown otherwise |

Sometimes the laboratory measures **macroprolactin**, a large and inactive form. The number is high and the woman is well.

**Aripiprazole** usually lowers prolactin, so a high level in someone taking it needs another explanation. What to do about a raised level is in [[metabolic, cardiac and other effects -> antipsychotics/2.3]].

### Mr Iyer slows down
He has done well on lithium for eight years. Now he feels low. What comes first?

:::widget decide
{
 "scene": "Mr Iyer, 46, in Chennai, has bipolar disorder well controlled on lithium for eight years. He now feels slowed, cold and low; his psychiatrist plans to add an antidepressant. His last thyroid test was three years ago.",
 "ask": "What should come first?",
 "choices": [
  { "label": "Check TSH, free T4, calcium, renal function and a lithium level before changing anything", "verdict": "best", "outcome": "TSH is high: lithium-induced hypothyroidism. Levothyroxine is added, lithium continued, and his mood and energy recover without an antidepressant that might have destabilised him.", "why": "Lithium commonly causes hypothyroidism, which mimics depression; an antidepressant could trigger a switch or rapid cycling." },
  { "label": "Add an SSRI and review in a month", "verdict": "harm", "outcome": "He becomes irritable and sleepless within weeks.", "why": "Treating a hormonal cause with an antidepressant misses it and adds switch risk in bipolar disorder." },
  { "label": "Stop lithium because it is causing depression", "verdict": "harm", "outcome": "He relapses into mania two months later.", "why": "Hypothyroidism is treatable while continuing an effective mood stabiliser; abrupt lithium withdrawal raises relapse risk." }
 ]
}
:::

:::recall
1. Give the DST protocol and its cut-off. || 1 mg dexamethasone at 11 pm; cortisol at 4 pm and 11 pm next day; above about 5 micrograms per decilitre is non-suppression.
2. Why did the DST fail as a diagnostic test? || Low specificity (many conditions and drugs cause non-suppression) and low sensitivity in outpatients.
3. How do HPA findings in PTSD differ from depression? || PTSD: normal or low cortisol and exaggerated suppression (enhanced feedback); depression: high cortisol and non-suppression.
4. Describe the TRH stimulation test and its two abnormal results. || 500 micrograms TRH IV, TSH at 15 to 90 minutes; blunted rise (below about 5 to 7) in about a quarter of depressed patients; exaggerated rise (above about 25 to 35) in subclinical hypothyroidism.
5. What does a blunted GH response to clonidine suggest? || Reduced postsynaptic alpha-2 receptor sensitivity, in depression and anxiety disorders.
6. What is the endocrine picture of anorexia nervosa? || High cortisol, low T3, low LH and FSH, high GH with low IGF-1, high ghrelin, low leptin.
:::

:::mcq
Q: In the dexamethasone suppression test, a significant proportion of patients with melancholic depression show:
- Exaggerated suppression of cortisol the next day
- *Failure to suppress cortisol (escape) the next day
- No cortisol at all in the blood the next day
- A blunted prolactin response the next morning
> Exaggerated suppression is the pattern in PTSD. Failure to suppress, or escape, is right: the brake on cortisol is weak in melancholic depression. No cortisol at all would mean adrenal failure. A prolactin response is not what this test measures.

Q: A false-positive DST (non-suppression without depression) is especially likely in a patient taking:
- Sertraline
- *Carbamazepine
- Lithium
- Propranolol
> Sertraline does not speed up the breakdown of dexamethasone. Carbamazepine does: it switches on liver enzymes, dexamethasone is gone early, and cortisol escapes. Lithium and propranolol do not have this effect.

Q: Read the assertion and reason. Assertion (A): Blunted TSH response to TRH is found in about a quarter of euthyroid depressed patients. Reason (R): Excess hypothalamic TRH may downregulate pituitary TRH receptors.
- *Both A and R are true, and R is the correct explanation of A
- Both A and R are true, but R is not the correct explanation of A
- A is true, but R is false
- A is false, but R is true
> A is true: the rise in TSH is small in about a quarter. R is true and explains it, because a pituitary that hears TRH all day takes away some of its receptors. Raised TRH in the spinal fluid of some depressed people supports this.

Q: In chronic PTSD, the low-dose DST typically shows:
- Failure to suppress cortisol
- *Exaggerated suppression
- A blunted rise in TSH
- A rise in cortisol
> Non-suppression belongs to melancholic depression. Exaggerated suppression is typical of long-standing PTSD, because the brake is oversensitive. A blunted rise in TSH is a finding of the TRH test, not of this one. Cortisol falls, it does not rise.

Q: A prolactin of 280 ng/mL in a woman on a low dose of aripiprazole most suggests:
- A typical antipsychotic effect that will settle if the dose is lowered
- *A prolactinoma or other non-drug cause that needs investigation
- Normal pregnancy only, so no scan or other test will be needed
- Laboratory error that can be ignored if she has no symptoms
> Aripiprazole usually lowers prolactin, so this is not a typical antipsychotic effect. A prolactinoma or another cause has to be looked for at this level. Pregnancy is possible and must be tested, but it is not the only answer. A result like this is repeated and followed up, never ignored.
:::
`;

export const advSleep = String.raw`
## 6.2 Sleep and circadian biology for the psychiatrist [core][advanced]
Ask any person with a mental illness how they slept, and you will hear the illness. Sleep goes wrong before a relapse, during it, and often long after. It works in the other direction too: mend the sleep, and much else improves. Here you go below [[the stages and the two processes -> brain/4.4]], down to the clock inside the cell, and up to treatments that use nothing but light and timing.

### Ask about sleep in every risk assessment
**Insomnia and nightmares raise the risk of suicide**, even when depression is taken into account. Someone who has lain awake for a week is tired, hopeless and alone at 3 am. So ask:

- "How many hours did you sleep last night? And the nights before?"
- "What goes through your mind when you lie awake?"
- "Do you ever think then of ending your life?"

:::safety Two hours of sleep and full of energy
A person with bipolar disorder who sleeps little and is **not tired** may be entering mania. Call the treating team the same day. Do not wait for the next appointment.
:::

### A clock inside every cell
How can a cell know the time? With a loop that takes about 24 hours to go round. Think of a tank with a float: water fills it, the float rises and closes the tap, the tank slowly drains, the float falls, and the tap opens again.

:::widget flow
{
 "title": "The core clock loop",
 "layout": "cycle",
 "nodes": [
  { "id": "a", "label": "CLOCK and BMAL1 switch genes on", "detail": "They bind 'E-box' sequences in PER and CRY genes." },
  { "id": "b", "label": "PER and CRY proteins accumulate", "detail": "Over the day, in the cytoplasm." },
  { "id": "c", "label": "PER and CRY switch CLOCK and BMAL1 off", "detail": "Negative feedback in the nucleus." },
  { "id": "d", "label": "PER and CRY are degraded", "detail": "Kinases (casein kinase 1, GSK-3) time the breakdown. Lithium inhibits GSK-3 and lengthens the period." },
  { "id": "e", "label": "The brake lifts", "detail": "About 24 hours after the start, the loop restarts. Morning light resets the phase." }
 ],
 "caption": "Where might a mood stabiliser act on the clock? (GSK-3, at the degradation step.)"
}
:::

1. Two proteins, **CLOCK and BMAL1**, switch on the genes **PER** and **CRY**.
2. PER and CRY proteins build up and switch CLOCK and BMAL1 **off**.
3. Enzymes slowly break PER and CRY down. The brake lifts, and the loop starts again.

Every cell has this loop. The [[SCN = the suprachiasmatic nucleus, the master clock in the hypothalamus]] keeps them all in time, and morning light sets the SCN.

:::widget link
{"figure":"sleep-centres","title":"Where the master clock sits","note":"Look for two places only: the SCN, which keeps the time, and the pineal gland, which announces the night.","with":{"focus":["scn","pineal"]}}
:::

### When the clock genes differ
One of the enzymes that time step 3 is **GSK-3**. **Lithium** blocks it and makes the loop slower. This is one reason to think that lithium steadies mood partly through the clock, an idea taken further in [[from a simple ion to body-clock genes -> stabilisers/5.1]].

- A change in **PER2** runs in families with [[familial advanced sleep phase = an inherited body clock that runs early, with sleep at about 7 pm and waking at 3 am]].
- A variant of **CRY1** is linked to the opposite, a clock that runs late.
- Mice with a damaged *CLOCK* gene sleep little and chase rewards as if manic. Lithium calms them.

So a "lark" and an "owl" are partly born, not badly brought up.

### Clock and pressure, day after day
You know Process S, the pressure, and Process C, the clock. See how far apart they stand at bedtime.

:::widget link
{"figure": "two-process-sleep", "title": "Sleep pressure and the clock across the day", "note": "This time look at the distance between the two curves, not at the curves."}
:::

The gap between the two curves is your sleepiness. A night shift asks a person to work when the gap is widest and to sleep when it is closed.

### Sleep in depression
About three in four depressed people sleep badly. About one in five sleeps **too much**, more often the young and those with bipolar or atypical depression. In the sleep laboratory, four things are seen:

- **REM comes early**. The first REM period arrives within about an hour, not after 90 minutes. This is [[short REM latency = the first dream sleep comes sooner than usual after falling asleep]].
- **REM is busier**, with more eye movements: higher **REM density**.
- **Deep sleep is reduced**, above all in the first cycle.
- **Waking comes early**, typical of melancholia.

:::widget link
{"home":"brain/4.4","kind":"hypnogram","title":"A normal night, to compare","note":"In depression, imagine the first REM period moved to the left and the deep N3 blocks at the start made shorter."}
:::

:::trap Short REM latency is not a test for depression
It is also found in schizophrenia, OCD, eating disorders and alcohol withdrawal, and most strikingly in narcolepsy.
:::

### Insomnia is a cause as well as a sign
Long-lasting insomnia roughly **doubles** the risk of a later depression. So it deserves treatment of its own, not only a line in the depression notes. **CBT for insomnia** also lifts depressive symptoms, and its effect lasts when the course is over. The steps are in [[treating insomnia properly -> stabilisers/2.3]].

One step needs care. **Sleep restriction** shortens the time in bed for a while. In **bipolar disorder** the lost sleep can set off mania, and in **epilepsy** it can set off seizures. There it is changed or left out.

### A night awake that lifts mood
This sounds impossible: keep a depressed person awake for one night, and next day the mood may be clearly better. In how many?

:::widget guess
{
 "prompt": "One night of total sleep deprivation brings a rapid improvement in mood the next day in what share of people with depression?",
 "min": 0,
 "max": 100,
 "unit": "per cent",
 "answer": [40, 60],
 "reveal": "About half, often within hours. Unfortunately most relapse after recovery sleep, even a nap, which is why it is combined with phase advance, morning light and lithium to hold the gain.",
 "clinician": "Proposed mechanisms include enhanced monoaminergic and glutamatergic activity, increased synaptic potentiation (reversing a 'saturated' plasticity state in depression), and resetting of circadian phase. Response is better in melancholic and bipolar depression and in patients whose mood improves in the evening (diurnal variation)."
}
:::

The gain is mostly lost after the next sleep. To hold it, three steps are put together as [[triple chronotherapy = one night without sleep, then earlier sleep, with bright light each morning]], often with lithium in bipolar depression.

:::safety Not a home remedy
A night without sleep can set off **mania** in bipolar disorder and seizures in epilepsy, and driving after it is dangerous. It is done with a specialist team, never as advice in passing.
:::

### Light as a medicine
**Bright light therapy** means about **10,000 lux for 30 minutes soon after waking**. A bright room gives only a few hundred lux; a clear morning outdoors gives 10,000 or more. That is why a morning walk is good advice anywhere in India.

It is a first choice for **seasonal affective disorder**, winter depression first described by **Norman Rosenthal**. It also helps as an add-on in other depressions. Headache and tired eyes are the usual complaints.

Check three things first: **bipolar disorder**, because mood can switch, **eye disease** of the retina, and medicines that make eyes or skin **sensitive to light**.

**Timed melatonin** can move the clock. **Agomelatine** acts on melatonin receptors and helps mood and sleep, but it needs liver blood tests.

### Sleep loss and mania
In bipolar disorder, sleep is both alarm and trigger. **Less need for sleep** is among the earliest signs of mania. And a night lost to a flight, a wedding, an exam or a new baby can start an episode. **Thomas Wehr** described this pattern.

The [[social zeitgeber theory = the idea that upset daily routines disturb the body clock and so trigger mood episodes]] explains it. A *zeitgeber* is a time-giver: morning light, meals, the 9 am class, the evening call to a mother. When a life event breaks these routines, the clock drifts, and mood follows. **Interpersonal and social rhythm therapy**, from **Ellen Frank**, rebuilds them.

This gives families a task that is not nagging: protect the wake-up time. It belongs in [[the relapse signature -> bipolar/3.5]].

### Neha and the night shift
How do you respect her wish to work, and her illness?

:::widget decide
{
 "scene": "Neha, 24, has bipolar I disorder, stable on lithium. She has been offered a job with rotating night shifts at a call centre in Gurugram that pays well. She asks your opinion.",
 "ask": "What advice best uses circadian biology?",
 "choices": [
  { "label": "Explain that irregular sleep and night work are well-known triggers of relapse, discuss day-shift options or a stable fixed schedule, and build a plan with sleep protection and early warning signs if she accepts", "verdict": "best", "outcome": "She negotiates a fixed evening shift, keeps a regular wake time and a mood and sleep diary, and stays well.", "why": "Social rhythm disruption and sleep loss destabilise bipolar disorder; a respectful, practical plan supports her autonomy and health." },
  { "label": "Tell her she must never work", "verdict": "harm", "outcome": "She feels controlled and stops attending follow-up.", "why": "Work is protective for most people; the problem is irregular sleep, not employment." },
  { "label": "Say it makes no difference while she takes lithium", "verdict": "harm", "outcome": "Within two months of rotating nights she becomes manic.", "why": "Medication lowers but does not remove the risk from repeated sleep loss." }
 ]
}
:::

### Sleep in other disorders

| Disorder | What happens to sleep |
|---|---|
| **Schizophrenia** | Insomnia often announces relapse; **fewer sleep spindles**, also in relatives |
| **PTSD** | Nightmares of the event, broken sleep |
| **Panic disorder** | Attacks out of N2 or N3 sleep, without a dream |
| **ADHD** | The clock runs late; stimulants late in the day make it worse |
| **Alcohol use** | Falls asleep fast, wakes at 3 am; on stopping, REM comes back with nightmares |
| **Dementia** | Restless evenings (**sundowning**), day and night reversed |

Three practical notes. For trauma nightmares, **imagery rehearsal** helps: by day the person writes a new ending and practises it. **Prazosin** helped in early trials, but a large later one found no benefit. And after alcohol is stopped, insomnia can last for months and pulls people back to drinking, so tell them in advance.

### How medicines change sleep: calming ones

| Medicine | What it does |
|---|---|
| Benzodiazepines, Z-drugs | Sleep comes sooner; **less deep sleep**; tolerance; worse insomnia on stopping |
| Mirtazapine, trazodone | Sedating; more deep sleep |
| Agomelatine | Steadies rhythm; leaves REM alone |
| Orexin blockers | Help sleep with little change to its stages |
| Lithium | Less REM, more deep sleep |
| Antipsychotics | Sleepy; weight gain can bring **sleep apnoea** |

Z-drugs can make people walk, cook or drive while asleep. If that happens even once, the medicine is stopped with the doctor's help.

### Medicines that disturb sleep
- **SSRIs, SNRIs, tricyclics and MAOIs suppress REM** and make it come later, MAOIs most. On sudden stopping, REM rushes back with vivid dreams.
- The same medicines can bring out **REM sleep behaviour disorder** and worsen **restless legs**.
- **Stimulants and modafinil** delay sleep. Look at the time of the last dose before you add a sleeping tablet.

:::deeper Restless legs: what to check
Low iron stores are a common and treatable cause, so the doctor checks **ferritin**, even when haemoglobin is normal. Sedating allergy tablets, mirtazapine and many SSRIs can make it worse. Dopamine medicines help at first but can make the legs worse over the years, so other medicines are often tried before them.
:::

:::recall
1. Describe the core molecular clock loop. || CLOCK and BMAL1 activate PER and CRY; PER and CRY proteins inhibit CLOCK and BMAL1; their kinase-timed degradation restarts the cycle about every 24 hours.
2. List four sleep laboratory findings in depression. || Short REM latency, increased REM density, reduced slow-wave sleep (especially first cycle), more waking and early morning waking.
3. What is triple chronotherapy? || Total sleep deprivation plus sleep phase advance plus morning bright light (often with lithium).
4. Give the standard light therapy dose. || About 10,000 lux for 30 minutes soon after waking.
5. What is the social zeitgeber theory? || Life events disrupt daily social rhythms, destabilising the circadian system and triggering mood episodes in vulnerable people.
6. Which sleep finding in schizophrenia is a candidate endophenotype? || Reduced sleep spindles.
7. How do most antidepressants change REM sleep? || They suppress REM and lengthen REM latency.
:::

:::mcq
Q: Which of the following sleep EEG changes are classically reported in major depressive disorder?
- Longer REM latency, reduced REM density and increased slow-wave sleep
- *Shorter REM latency, increased REM density and reduced slow-wave sleep
- Absent REM sleep, with normal slow-wave sleep and few awakenings
- Increased sleep spindles only, with normal REM and slow-wave sleep
> Longer REM latency with more deep sleep is the reverse of what is found. Shorter REM latency, higher REM density and less slow-wave sleep is the classic picture. REM is not absent; it comes early. More spindles alone is not a finding in depression.

Q: Lithium's effect on the circadian clock is thought to involve inhibition of:
- CLOCK gene transcription, directly
- *Glycogen synthase kinase 3 (GSK-3)
- The enzyme that makes melatonin
- Orexin receptors (OX1 and OX2)
> Lithium does not act straight on the CLOCK gene. It blocks GSK-3, an enzyme that times the breakdown of clock proteins, and so the clock runs slower. Making melatonin and the orexin receptors are not its known target here.

Q: The most common relapse after one night of therapeutic sleep deprivation occurs:
- After several months of steady good mood
- *After the next night's recovery sleep
- Only if antidepressants are stopped early
- Never, because the effect is permanent
> Months would be good news, but the benefit is much shorter. It is usually lost after the next recovery sleep, sometimes after a nap. It does not depend on stopping antidepressants. "Never" is wrong for most people.

Q: A man with bipolar disorder sleeps only three hours for two nights after an overnight flight and then becomes elated and overactive. This illustrates:
- A seasonal pattern of mania
- *Sleep loss as a trigger for mania
- REM rebound after lost dreaming
- An antidepressant switch to mania
> A seasonal pattern follows the time of year. Sleep loss as a trigger for mania fits: two short nights after a flight, then elation. REM rebound means more dreaming after REM was held down. An antidepressant switch would need a new antidepressant.

Q: Familial advanced sleep phase syndrome has been linked to a mutation in:
- BDNF
- *PER2
- COMT
- APOE
> BDNF concerns the growth of connections. PER2 is a clock gene, and a change in it makes the clock run early in some families. COMT breaks down dopamine. APOE is linked to the risk of Alzheimer's disease.
:::
`;

export const advImaging = String.raw`
## 6.4 Neuroimaging and psychophysiology by disorder [core][advanced]
A father puts a glossy scan on your table and asks, "Can you see his depression in it?" You will hear this often. The honest answer is no. Yet scans have taught us a great deal about groups of people. [[When a scan is needed -> brain/6.3]] you know already. Now learn what each method measures, what has been found in each illness, and what the body itself reveals through sweat, heart and eyes.

### Three rules before any finding
1. **Groups, not persons.** "Smaller on average" can still mean that most people in the two groups overlap.
2. **Different is not the cause.** A small area may come before the illness, after it, or from medicines, alcohol or inactivity.
3. **Early results shrink.** Small studies found large effects. Studies with thousands of people find small ones.

So a scan in psychiatry has one job today: to **find another illness** such as a tumour, a stroke or encephalitis.

:::widget brainslicer
{"title":"Read a scan in three planes","start":"slice","caption":"Where would you look for an enlarged ventricle in schizophrenia, or a small hippocampus in depression or Alzheimer disease?"}
:::

:::deeper The dead salmon
Researchers once scanned a dead salmon while showing it photographs. Without the proper statistical correction, its brain "lit up". Test thousands of points at once, and some will look active by chance. Another study showed that linking brain scans to behaviour reliably needs thousands of people, not thirty.
:::

### Methods that show structure
Which photograph of the city do you need: the buildings, or the roads?

| Method | How it works | Use |
|---|---|---|
| **CT** | X-rays from all sides | Fast; bleeds, large strokes, wide ventricles |
| **MRI, T1** | Magnet and radio waves; fluid is **dark** | Clear anatomy |
| **MRI, T2** | The same; fluid is **bright** | Swelling |
| **FLAIR** | T2 with the free fluid turned dark | White matter damage stands out |
| **DTI** | Follows how water moves along fibres | The cables between areas |

**DTI**, or diffusion tensor imaging, gives a number called [[fractional anisotropy = how strictly water moves in one direction along a nerve cable]], or **FA**. Lower FA suggests that the cable is less intact. It is lower in many tracts in schizophrenia.

MRI uses no X-rays. Ask about metal, pacemakers and fear of narrow spaces.

### Methods that show activity and chemistry

| Method | What it measures | Known for |
|---|---|---|
| **fMRI** | Oxygen in the blood | Which areas work together |
| **PET** | A radioactive tracer | FDG for sugar use; raclopride for D2 receptors; amyloid |
| **SPECT** | A simpler tracer | Blood flow; **DaTscan** for dopamine endings |
| **MRS** | Chemicals, by their signal | Glutamate, GABA, a marker of healthy neurons |
| **EEG, MEG** | Electrical and magnetic fields | Timing to the millisecond |
| **fNIRS** | Light shone through the skull | Babies: quiet, and they may move |

:::widget sort
{
 "prompt": "Which method answers the question?",
 "buckets": ["DTI", "PET with raclopride", "MRS", "FDG-PET", "DaTscan SPECT"],
 "items": [
  { "text": "What share of striatal D2 receptors does this dose of risperidone occupy?", "bucket": 1 },
  { "text": "Is the white matter of the arcuate fasciculus less organised in people who hear voices?", "bucket": 0 },
  { "text": "Is glutamate raised in the anterior cingulate in first-episode psychosis?", "bucket": 2 },
  { "text": "Does this 66-year-old with hallucinations and parkinsonism have Lewy body dementia?", "bucket": 4 },
  { "text": "Is temporoparietal glucose use reduced, as in Alzheimer's disease?", "bucket": 3 }
 ]
}
:::

A trade-off runs through the list. fMRI knows **where**, within millimetres, but is seconds late. EEG knows **when**, but only roughly where.

### What the coloured spots really mean
An fMRI does not see thought. It sees blood. When an area works, fresh blood rushes in with more oxygen than it needs. Blood that has lost its oxygen disturbs the magnetic field, so an area with *less* of it gives a stronger signal. This is the [[BOLD signal = the fMRI signal that depends on how much oxygen the blood carries]].

To find the area for reading, researchers compare reading with a task that differs in one step only. This is the **subtraction method**. **Marcus Raichle** then noticed areas that grow *quieter* during tasks. They work when the mind wanders, and are called the **default mode network**.

### Schizophrenia: structure
In 1976 **Eve Johnstone** and her colleagues used the new CT scanner and found **enlarged ventricles** in schizophrenia. It was the first clear sign in living people that this is an illness of the brain.

Later findings, all as group averages:

- larger lateral and third ventricles, and a slightly smaller brain
- less grey matter in the **superior temporal gyrus**, more so in people who hear voices, and in the hippocampus, thalamus and prefrontal cortex
- lower FA in many white matter tracts

Some of this is there at the first episode, and some comes later, partly from medicines, smoking and an inactive life. That fits with [[an early cause and a late illness -> brain/5.4]].

### Schizophrenia: activity and dopamine
- **Hypofrontality.** During a planning task such as the Wisconsin Card Sorting Test, the prefrontal cortex works less.
- **Voices.** While a person hears a voice, speech and hearing areas are active. To the brain the voice is real. This is a good sentence for families.
- **Dopamine.** The strongest PET finding: cells in the striatum **make and release more dopamine**. The number of D2 receptors is hardly changed. It can be seen in some people at high risk before the first psychosis.

:::deeper Why some people do not respond
In some studies, people whose dopamine production is *normal* were more often resistant to ordinary antipsychotics. Their psychosis may run on another path, perhaps glutamate. It fits with [[clozapine and treatment-resistant schizophrenia -> psychosis/2.6]], but no scan is used to choose a medicine.
:::

### Mood disorders
**Depression:**

- a slightly smaller **hippocampus**, mainly after many episodes or an early start
- an **amygdala** that reacts more strongly to sad and angry faces
- less activity in the dorsolateral prefrontal cortex and more in the **subgenual cingulate**. **Helen Mayberg** showed that this balance shifts back with recovery
- a weaker answer of the reward area to good news, which is anhedonia seen from inside

:::widget link
{"figure": "prefrontal", "title": "The quiet area and the loud one", "note": "Find the dorsolateral area, too quiet in depression, and the subgenual cingulate, too loud.", "with": {"focus": ["sgacc", "dlpfc"]}}
:::

**Bipolar disorder:** more [[white matter hyperintensities = bright spots on MRI where small areas of the brain's wiring are damaged]] and a thinner frontal cortex. People on **lithium** have, on average, a larger hippocampus than those who do not take it.

### OCD: talking changes the brain too
In OCD, three stations of one loop are overactive: **orbitofrontal cortex, caudate and anterior cingulate**. They work even harder when the person faces what they fear.

**Lewis Baxter** scanned people before and after treatment. Some took fluoxetine; others did behaviour therapy, facing the fear without the ritual. In those who improved, the loop calmed down **in both groups**.

Tell this to a client who says, "But mine is chemical, talking cannot help." Therapy *is* a treatment of the brain. How it is done is in [[ERP in practice -> ocd/1.5]].

### PTSD and panic: was it there before?
In PTSD the **hippocampus** is smaller on average, the amygdala overreacts, and the inner prefrontal brake is weak. Did trauma shrink the hippocampus?

**Mark Gilbertson** studied identical twins of whom only one had been to war. The twin at **home** had a small hippocampus as well. So a small hippocampus is, at least in part, a **vulnerability that was there before**.

In **panic disorder** the body's alarm is set low. An infusion of **sodium lactate**, or breathing air rich in carbon dioxide, brings on an attack in many people with panic disorder and in few others. **Donald Klein** called it a **false suffocation alarm**.

### Addiction, ADHD, autism
- **Addiction.** With PET, **Nora Volkow** found **fewer available D2 receptors** in the striatum and a less active orbitofrontal cortex. Joy from ordinary things is weaker, and so is the brake. A mere picture of the drug releases dopamine, and that is craving.
- **ADHD.** On average a slightly smaller brain and caudate, and a cortex that matures later.
- **Autism.** Findings differ widely from person to person, and no scan can show it.

### Mr Rao's son and the coloured scan
How do you answer this offer?

:::widget decide
{
 "scene": "A private hospital in Bengaluru offers a 'SPECT brain scan package' to 'see which of seven types of ADHD or depression your child has' before choosing treatment. A worried father asks you whether to pay for it.",
 "ask": "What do you advise?",
 "choices": [
  { "label": "Explain that no scan can type or diagnose ADHD or depression, that scan-based subtypes are not validated, and that the radiation and cost bring no benefit; recommend a careful clinical assessment instead", "verdict": "best", "outcome": "The father saves money and his son receives a proper assessment with school reports and rating scales.", "why": "Group-level imaging differences overlap heavily with healthy people and cannot guide individual treatment as of Nov 2026." },
  { "label": "Recommend it, since more information is always better", "verdict": "harm", "outcome": "The report labels the boy with an 'overfocused type' and suggests supplements; the family delays effective treatment.", "why": "Unvalidated tests mislead and expose a child to radiation." },
  { "label": "Suggest an MRI instead", "verdict": "ok", "outcome": "The MRI is normal, as expected, and changes nothing.", "why": "Safer than SPECT, but still not indicated without neurological red flags." }
 ]
}
:::

### Dementias: where scans earn their place
Here pictures help, because tissue is really lost.

| Condition | What the scan shows |
|---|---|
| **Alzheimer's disease** | Small hippocampus; low sugar use at the **temples and parietal lobes** |
| **Frontotemporal dementia** | Frontal and front temporal shrinkage, often one-sided |
| **Lewy body dementia** | **Low DaTscan**; inner temporal lobe fairly well kept |
| **Vascular dementia** | Strokes and widespread white matter damage |
| **Huntington's disease** | Small caudate, so the ventricles look box-shaped |

The clinical side is in [[Alzheimer's disease -> neurocognitive/2.4]].

### Scans that mean "act today"

| Condition | What the MRI shows |
|---|---|
| **Herpes encephalitis** | Bright inner temporal and lower frontal areas, often on one side first |
| **Wernicke's encephalopathy** | Bright mammillary bodies, inner thalamus and tissue round the aqueduct |
| **Creutzfeldt-Jakob disease** | Bright ribbon along the cortex and bright basal ganglia on diffusion MRI |

:::safety Treat before the picture
In suspected **Wernicke's encephalopathy**, thiamine is given at once, and a normal MRI does not rule it out. In suspected **encephalitis**, aciclovir is started without waiting for all results. Creutzfeldt-Jakob disease cannot be cured, but its treatable look-alikes must be excluded fast.
:::

### Reading the body: sweat, heart, startle
[[Psychophysiology = measuring body signals such as sweat and heartbeat to learn about mental states]] listens to the autonomic nervous system.

| Signal | What was found |
|---|---|
| **Skin conductance**, or sweat | Settles slowly in anxiety; no response in about half of people with schizophrenia |
| **Resting heart rate** | **Low** in children and teenagers with antisocial behaviour |
| **Heart rate variability** | Lower in depression, anxiety and PTSD; better with exercise |
| **Startle blink** | Stronger when afraid, in anxiety and PTSD |
| **Prepulse inhibition** | Weaker in schizophrenia, OCD and Tourette syndrome |
| **Smooth pursuit** of the eyes | Jerky in schizophrenia and in some healthy relatives |

[[Prepulse inhibition = a soft sound just before a loud one makes you startle less]] shows how well the brain shuts out what is not needed.

### Too much alarm, too little alarm
**David Lykken** showed in 1957 that people with psychopathy learn poorly from the threat of a shock: their skin hardly sweats before it. Set this beside anxiety.

:::widget compare
{
 "title": "Fear psychophysiology: anxiety versus psychopathy",
 "a": {
  "label": "Anxiety disorders and PTSD",
  "points": ["Large skin conductance responses", "Slow habituation", "Fear-potentiated startle increased", "Fast fear conditioning, slow extinction", "Raised heart rate to reminders"],
  "summary": "An alarm that rings too easily."
 },
 "b": {
  "label": "Psychopathy and some antisocial behaviour",
  "points": ["Small skin conductance responses to threat", "Poor fear conditioning (Lykken)", "Reduced fear-potentiated startle", "Low resting heart rate", "Reduced amygdala response to distress cues"],
  "summary": "An alarm that barely rings."
 },
 "caption": "The same measures, opposite directions: a strong exam contrast."
}
:::

A caution: a slow heart does not make a child dangerous. Most such children never harm anyone, and warm, steady parenting changes the path.

### The lie detector, and the law in India
A **polygraph** measures sweat, breath and heartbeat. It detects **arousal, not lies**. An honest, frightened person can fail, and a calm liar can pass.

:::example Brain tests in Indian courts
In 2010, in Selvi versus State of Karnataka, the Supreme Court of India held that **narcoanalysis, polygraph and brain electrical activation tests cannot be given without consent**. Compulsion violates the right against self-incrimination and personal liberty. Even with consent, the results are not evidence by themselves; only material discovered later with their help may be admitted. A Pune conviction that had rested partly on an EEG "brain signature" drew sharp criticism from scientists.
:::

If someone asks you to "prove" a lie or an illness with such a test, say what it can and cannot show, and decline to go beyond it.

:::recall
1. What does DTI measure and what does reduced FA suggest? || Directional water diffusion along tracts; reduced FA suggests impaired white matter integrity.
2. What does the BOLD signal depend on? || The ratio of oxygenated to deoxygenated haemoglobin; deoxyhaemoglobin is paramagnetic and active areas are over-supplied with oxygenated blood.
3. What is the most robust dopamine PET finding in schizophrenia? || Raised presynaptic striatal dopamine synthesis capacity, with exaggerated amphetamine-induced release.
4. Who first showed ventricular enlargement in schizophrenia, and with what? || Eve Johnstone and colleagues, with CT, in 1976.
5. What did Baxter's OCD studies show? || Orbitofrontal and caudate hyperactivity normalised with response to either fluoxetine or behaviour therapy.
6. What did Gilbertson's twin study show? || Unexposed co-twins of veterans with PTSD also had small hippocampi: a pre-existing vulnerability.
7. What did Volkow's PET studies find in addiction? || Reduced striatal D2 receptor availability and reduced orbitofrontal metabolism.
8. Name two psychophysiological findings in psychopathy. || Poor fear conditioning of skin conductance; low resting heart rate (also reduced fear-potentiated startle).
:::

:::mcq
Q: The BOLD signal in functional MRI depends mainly on:
- The rate of glucose uptake by active neurons
- *The ratio of oxygenated to deoxygenated haemoglobin
- The electrical currents flowing along axons
- The amount of dopamine released at synapses
> Sugar uptake is what FDG-PET measures. The ratio of oxygenated to deoxygenated haemoglobin is right: blood without oxygen disturbs the magnetic field. Currents are measured by EEG. Dopamine release is studied with PET and raclopride.

Q: PET studies with carbon-11 raclopride are used to measure:
- Glucose metabolism in the cortex, and how it changes during a task
- *D2 receptor availability and occupancy, and dopamine release by displacement
- Amyloid plaques in the cortex, and how fast they build up with age
- Serotonin transporters, and how many of them an SSRI has blocked
> Sugar use needs FDG. Raclopride sits on D2 receptors, so it shows how many are free or occupied, and dopamine can push it off. Amyloid has its own tracers, and so do serotonin transporters.

Q: In a T1-weighted MRI, cerebrospinal fluid appears ____, and in a T2-weighted scan it appears ____.
- *Dark; bright
- Bright; dark
- Bright; bright
- Dark; dark
> Dark on T1 and bright on T2 is right. A memory aid is "World War 2: water is white on T2". The other pairs mix up the two, or make them the same.

Q: Which pattern most supports Lewy body dementia?
- Severe hippocampal atrophy on MRI with normal striatal DaTscan uptake
- *Reduced striatal DaTscan uptake with relative sparing of the medial temporal lobes
- Caudate atrophy with box-shaped ventricles and chorea in the family
- Cortical ribboning on diffusion MRI with decline over a few weeks
> Severe hippocampal shrinkage with a normal DaTscan points to Alzheimer's disease. A low DaTscan with a fairly well kept inner temporal lobe points to Lewy body dementia. A small caudate with box-shaped ventricles is Huntington's disease. A bright cortical ribbon is Creutzfeldt-Jakob disease.

Q: Reduced prepulse inhibition of the startle reflex is most consistently found in:
- *Schizophrenia
- Specific phobia only
- Healthy older adults only
- Hypothyroidism
> Schizophrenia is where it is found most steadily, though also in OCD and Tourette syndrome. Specific phobia is known for strong startle to the feared thing, not for this. Healthy older adults and people with a slow thyroid are not the typical groups.

Q: Which method is particularly suited to studying brain activity in infants?
- Positron emission tomography
- *Functional near-infrared spectroscopy
- Computed tomography of the head
- Intracranial electroencephalography
> PET needs a radioactive tracer. Functional near-infrared spectroscopy uses light, is silent, and allows movement, so it suits babies. CT uses X-rays and shows no activity. Electrodes inside the skull need surgery.
:::
`;

export const advImmune = String.raw`
## 6.6 Neuroinflammation and the gut-brain axis in depth [core][advanced]
Remember your last fever. You did not want to eat, talk or laugh. Your body was fighting a virus, and your mood fell with it. For a day or two you were very like a person with depression. That is the seed of this whole field. In [[the body talks back -> brain/6.5]] you met sickness behaviour. Here is how the message travels, what the evidence is worth, and which immune illnesses you must not miss.

### Do not miss these first
Most depression and psychosis is not caused by inflammation. A few cases are, and there the treatment is completely different.

:::safety Think of autoimmune encephalitis
Psychosis or odd behaviour that appears over **days to weeks**, with seizures, confusion, strange movements of face or limbs, fever, loss of speech, or catatonia. Also a person who becomes stiff and very ill on a small dose of an antipsychotic. Send to a hospital with neurology **the same day**. The full list is in [[red flags for an organic cause -> psychosis/1.4]].
:::

Others to know in India:

- **Syphilis of the brain and HIV**: tested by blood, with consent and counselling, in new and unusual psychosis or early dementia.
- **Sydenham's chorea**: jerky movements, tears and obsessions in a child after rheumatic fever. The heart must be checked too.
- **Lupus**: psychosis or low mood with joint pain, rash or mouth ulcers. Steroids given for lupus can cause the same symptoms.

### How a sick body tells the brain
Immune cells send messages in small proteins called [[cytokines = small proteins that immune cells use to signal danger to each other and to the brain]]. The best known are **interleukin-1 beta, interleukin-6** and **TNF-alpha**. They reach the brain in four ways:

1. **By blood**, through the few places without a barrier, or by special carriers.
2. **By nerve**: the **vagus** senses them in the belly and reports within minutes.
3. **By cell**: in stressed animals, immune cells travel to the vessels and coverings of the brain.
4. **From inside**: [[microglia = the brain's own immune cells, which guard, clean up and trim connections]] and astrocytes make cytokines themselves.

### From fever to low mood, step by step
Follow the chain and look for the fork in the road.

:::widget flow
{
 "title": "How inflammation can lower mood and motivation",
 "layout": "chain",
 "nodes": [
  { "id": "c", "label": "Cytokines rise", "detail": "IL-1 beta, IL-6, TNF-alpha from infection, obesity, chronic stress, poor sleep, smoking, autoimmune disease." },
  { "id": "i", "label": "IDO enzyme switched on", "detail": "Indoleamine 2,3-dioxygenase diverts tryptophan away from serotonin into the kynurenine pathway." },
  { "id": "k", "label": "Kynurenine metabolites", "detail": "Microglia make quinolinic acid (an NMDA agonist, toxic in excess); astrocytes make kynurenic acid (an NMDA blocker, raised in schizophrenia)." },
  { "id": "d", "label": "Less dopamine in the reward circuit", "detail": "Cytokines reduce tetrahydrobiopterin, a cofactor for monoamine synthesis, and dampen striatal dopamine release." },
  { "id": "h", "label": "HPA and plasticity changes", "detail": "Glucocorticoid resistance, less BDNF, less neurogenesis in animals." },
  { "id": "s", "label": "Symptoms", "detail": "Anhedonia, fatigue, psychomotor slowing, poor sleep and appetite, social withdrawal: sickness behaviour that can become depression." }
 ],
 "caption": "Which symptoms of depression best fit this pathway? (Anhedonia, fatigue and slowing more than guilt.)"
}
:::

The fork is an enzyme called **IDO**. The body makes serotonin from **tryptophan**. Cytokines switch IDO on, and it sends tryptophan down another road, the [[kynurenine pathway = the route that turns tryptophan into substances acting on glutamate receptors instead of into serotonin]]. The products act on NMDA receptors.

Cytokines also dampen dopamine in the reward area. So the symptoms that fit inflammation best are **no joy, no energy and slowness**, more than guilt.

:::trap "So my serotonin is low because of inflammation"
This chain is well shown in animals and in people with strong immune activation. In an ordinary depression nobody has measured it for the person in front of you, and no blood test proves it.
:::

### Evidence for a real link
- **Interferon-alpha**, a strong immune medicine, brought depression to between a third and half of those treated. An SSRI started beforehand prevented much of it. Here the inflammation came first.
- **Volunteers** who received a typhoid vaccine or a tiny dose of bacterial toxin felt low, tired and cut off from others for some hours.
- **Danish registers**: serious infections and autoimmune illness were followed by more mood disorders and schizophrenia, and more so after repeated infections.
- **Genes** that change the interleukin-6 signal also slightly change the risk of depression.

### Reasons to stay careful
- Most depressed people have **normal** markers. Only about **a quarter** show low-grade inflammation, measured by a protein called [[CRP = a blood protein that rises when there is inflammation anywhere in the body]].
- **Something else may cause both**: obesity, smoking, alcohol, poor sleep, too little movement.
- **It may run backwards**: depression itself can raise inflammation.
- Adding anti-inflammatory tablets has given **mixed results**.

You will recognise these as [[the usual threats to validity -> research-methods/2.4]].

:::deeper How often is CRP raised?
Putting many studies together, a little over a quarter of people with depression had a CRP above 3 mg/L, and more than half had a value above 1 mg/L. Healthy people often have values above 1 as well, above all with extra weight. So the number alone tells you little.
:::

### The right medicine for the wrong group?
**Infliximab** blocks TNF-alpha and is used in arthritis. It was tried in depression that had resisted treatment. Guess the result for everyone together, and then for the inflamed group.

:::widget experiment
{
 "title": "Infliximab in treatment-resistant depression",
 "question": "In a trial of the TNF-alpha blocker infliximab, patients were split by baseline CRP. Predict whether the drug beat placebo in each group, as a rough response advantage in percentage points.",
 "unit": " points",
 "max": 40,
 "conditions": [
  { "label": "All patients together", "value": 0, "note": "No overall difference from placebo." },
  { "label": "Patients with CRP above 5 mg/L", "value": 30, "note": "A clear advantage over placebo in this small subgroup (response roughly 62 versus 33 per cent)." }
 ],
 "why": "Inflammation-targeted treatment may help only people who are inflamed. In those with low CRP, placebo did slightly better. This is why trials now select patients by inflammatory markers."
}
:::

Only those with a **CRP above 5 mg/L** at the start did clearly better than with placebo.

One trial of this kind proves little on its own. But it teaches a way of thinking: a treatment may fail on average and still help a **subgroup**, or help some and harm others. It is not a treatment you can offer today. See [[inflammation, metabolism and GLP-1 medicines -> depression/6.2]].

### Sudden OCD in a child
A girl of 8 is well on Monday. By Friday she washes for hours, refuses food and has tics. Two weeks earlier she had a sore throat.

The proposed name is **PANDAS** when streptococcus is involved, and **PANS** when the trigger is something else. The idea is that antibodies against the germ also hit the basal ganglia. It is plausible, but its diagnosis and its treatment with antibiotics or immunoglobulin remain **controversial**.

What should you do? A paediatrician examines her, looks for chorea and other illness, and treats an infection that is really there. The OCD gets its proven treatment, [[exposure and response prevention -> ocd/1.4]]. If she refuses food and drink, she needs hospital.

### Microglia in schizophrenia: strong idea, mixed proof
**C4** tags synapses, and microglia remove what is tagged. After death, some brains show active microglia. So far the idea holds.

But scans that try to see active microglia in living people have **not** shown a steady increase. And **minocycline**, an antibiotic that quietens microglia, did not improve negative symptoms in the largest trial. The immune idea may be true for some people with schizophrenia, not for all. More in [[neuroinflammation: the immune system and the mind -> frontiers/3.1]].

### Four lines between gut and brain
You feel exam fear in the stomach. That is the [[gut-brain axis = the two-way traffic between the bowel, its microbes and the brain]] at work, and it runs in both directions.

:::widget link
{"figure": "gut-brain", "title": "The lines between gut and brain", "note": "The labels are hidden. Find the vagus first.", "with": {"quiz": true}}
:::

| Line | How it works | What animals showed |
|---|---|---|
| **Vagus nerve** | Fibres run from the gut wall to the brainstem | A *Lactobacillus* calmed mice; with the vagus cut, it did not |
| **Immune** | A leaky gut wall lets bacterial pieces into the blood | Cytokines rise |
| **Hormones** | Gut cells release serotonin, GLP-1 and ghrelin | **Germ-free mice** had an exaggerated stress response |
| **Products of microbes** | Bacteria make **short-chain fatty acids** from fibre | Microbes from depressed people changed the behaviour of rats |

The germ-free mice hold one more lesson: giving them bacteria normalised the stress response **only when it was done early in life**.

### From mouse to medicine: not yet
When the same *Lactobacillus* that had calmed mice was tested in healthy men, it did nothing. This happens often, and it is no failure of science. It is how science works.

As of Nov 2026, **no probiotic is a recommended treatment for any psychiatric disorder**. The effects in trials are small and uneven. In **autism**, bowel trouble is common, but the different microbes may well be the *result* of a narrow diet and not the cause. Parents spend a great deal on "gut cures", so say this kindly and early.

### Kavita wants a gut reset
What would you answer?

:::widget decide
{
 "scene": "A health influencer in Mumbai sells a 'gut reset' probiotic course, claiming it 'cures anxiety and depression in 21 days so you can stop your medicines'. Your client, Kavita, 34, on sertraline for panic disorder with good effect, wants to switch.",
 "ask": "What is the evidence-based reply?",
 "choices": [
  { "label": "Explain that the gut-brain link is real and interesting, but probiotics have only small and inconsistent effects in trials and do not replace effective treatment; a healthy, fibre-rich diet and exercise are reasonable additions", "verdict": "best", "outcome": "Kavita keeps her medicine, adds regular exercise and better meals, and feels respected rather than dismissed.", "why": "Accurate about the science, honest about the limits, and focused on her safety." },
  { "label": "Agree and help her stop sertraline", "verdict": "harm", "outcome": "She has discontinuation symptoms and a return of panic attacks.", "why": "Unproven claims should not displace effective treatment." },
  { "label": "Tell her the gut has nothing to do with the brain", "verdict": "ok", "outcome": "She feels dismissed and turns to the influencer for advice.", "why": "Factually wrong and unhelpful; the gut-brain axis is real, even if treatments are unproven." }
 ]
}
:::

### What you can honestly advise
- **Food.** People who eat vegetables, fruit, dal, whole grains and little packaged food have less depression. Cause is not proven. One small trial of a better diet as an **add-on** gave striking results and needs repeating. Dal, sabzi and roti fit this advice, and it need not be costly.
- **Movement.** Exercise lowers inflammation and helps depression to a moderate degree. It is the most practical "anti-inflammatory".
- **Sleep, and no tobacco.**

These are added to treatment. They do not replace it.

### Bowel illnesses with a mental side
- **Irritable bowel syndrome** often comes with anxiety. CBT, gut-directed hypnotherapy and a low dose of a tricyclic can help.
- **Coeliac disease**, an immune reaction to wheat, can show itself as tiredness and low mood.
- **Hepatic encephalopathy**: when the liver fails, ammonia from the gut clouds the brain.

:::safety Confused, with liver disease
Day and night reversed, slow, muddled, hands that flap when stretched out: this can be **hepatic encephalopathy**. It needs hospital the same day. Do not give a sedative, because it can push the person into coma.
:::

:::recall
1. Name four routes by which inflammation reaches the brain. || Blood-borne cytokines (circumventricular organs, transport), vagal afferents, immune cell trafficking, and microglia and astrocytes within the brain.
2. How does IDO link inflammation to depression? || It diverts tryptophan from serotonin to kynurenine; kynurenine metabolites (quinolinic acid, kynurenic acid) act on NMDA receptors.
3. What share of patients on interferon-alpha develop depression, and what prevents it? || Up to about a third to a half; SSRI pretreatment reduces it.
4. What did the infliximab trial show? || No overall benefit, but benefit in patients with baseline CRP above 5 mg/L.
5. Name four routes of the gut-brain axis. || Vagus nerve, immune (gut barrier and cytokines), endocrine and HPA, microbial metabolites.
6. What did germ-free mice show? || Exaggerated HPA responses to stress, normalised by early colonisation with Bifidobacterium.
7. What is the status of probiotics for psychiatric disorders as of Nov 2026? || Small, inconsistent effects; not a recommended treatment.
:::

:::mcq
Q: Indoleamine 2,3-dioxygenase (IDO), induced by inflammatory cytokines, shifts tryptophan metabolism towards:
- Serotonin
- Melatonin
- *Kynurenine
- Dopamine
> Serotonin gets less tryptophan, not more. Melatonin is made from serotonin, so it is not favoured either. Kynurenine is right: IDO opens that road. Dopamine is made from tyrosine, not from tryptophan.

Q: In germ-free mice, the HPA response to restraint stress is:
- Absent, and restored by early bacterial colonisation
- *Exaggerated, and normalised by early bacterial colonisation
- Normal, and unchanged by early bacterial colonisation
- Exaggerated only in old age, when the gut wall weakens
> The response is not absent. It is exaggerated, and early bacteria bring it back to normal. It is not normal without microbes. It is seen in young animals, not only in old age.

Q: Read the assertion and reason. Assertion (A): Anti-inflammatory drugs are not a routine treatment for depression as of Nov 2026. Reason (R): Only a minority of depressed patients show raised inflammatory markers, and trial results are inconsistent.
- *Both A and R are true, and R is the correct explanation of A
- Both A and R are true, but R is not the correct explanation of A
- A is true, but R is false
- A is false, but R is true
> A is true: these medicines are not routine. R is true and explains it, because only about a quarter show raised markers and the trials disagree. That is why researchers now choose patients by their markers.

Q: A child develops sudden severe OCD symptoms and tics weeks after a sore throat. The most accurate statement is:
- The link is proven, and long courses of antibiotics are now standard treatment for childhood OCD
- *An immune-triggered mechanism (PANDAS or PANS) is proposed but its diagnosis and treatment remain controversial
- Infections never affect the brain, so the sore throat is a coincidence and needs no thought
- This must be Sydenham's chorea, since sudden tics after a sore throat have no other cause
> The link is not proven, and antibiotics are not standard for OCD. A proposed but controversial immune mechanism is the accurate statement. Infections can affect the brain, so "never" is wrong. Sydenham's chorea has jerky movements after rheumatic fever; look for it, but it need not be this.

Q: In mice, the anxiety-reducing effect of a Lactobacillus strain was abolished by:
- Giving antidepressants
- *Cutting the vagus nerve
- Removing the spleen
- Feeding extra sugar
> Antidepressants were not what stopped the effect. Cutting the vagus nerve did, and so the message must travel by that nerve. Removing the spleen and feeding sugar were not part of this finding.
:::
`;
