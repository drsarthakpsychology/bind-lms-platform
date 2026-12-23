import { act } from "@/lib/study/activities";
import type { ModuleMeta } from "@/lib/study/types";
import { doseTable, medChecks, medDoses, medHalfLife } from "@/lib/meds/study-table";
import { advanced } from "./stabilisers-2";
import { examZone } from "./stabilisers-3";

export const meta: ModuleMeta = {
  id: "stabilisers",
  num: 12,
  title: "Mood stabilisers, anxiolytics and sleep medicines",
  emoji: "⚖️",
  tagline: "From what keeps mood steady and what calms the brain, to lithium, valproate, lamotrigine, benzodiazepines and safer sleep, to ions, channels, genes and pregnancy",
  when: "Psychopharmacology",
  outcomes: [
    "Explain in plain words what a mood stabiliser is, what GABA does, and how lithium and a benzodiazepine travel through and leave the body",
    "Use lithium safely: levels, monitoring, side effects, toxicity and interactions, with Indian brands and typical doses",
    "Know the key risks of valproate, carbamazepine and lamotrigine, including HLA testing, titration and the rules for women and girls",
    "Explain how benzodiazepines, Z-drugs and newer sleep medicines work, when to use them, and how to stop them safely; treat insomnia with CBT-I first",
    "Explain lithium's renal handling and mechanisms, anticonvulsant channel pharmacology, GABA-A receptor subtypes, kinetic interactions and reproductive safety at postgraduate depth",
  ],
  writeTask:
    "On paper, from memory: lithium levels, the monitoring schedule, five side effects, the signs of toxicity by severity and five things that raise levels; one key danger and one key test each for valproate, carbamazepine and lamotrigine, with the lamotrigine titration and its two big interactions; the GABA-A receptor and where benzodiazepines, Z-drugs, alcohol and flumazenil act; a benzodiazepine taper using diazepam equivalents; and the five parts of CBT-I. Then check and correct in red.",
  activities: [
    act.lesson("ms-1", "Quiz: lithium", "Levels, toxicity and monitoring."),
    act.lesson("ms-2", "Quiz: valproate, lamotrigine and benzos", "The other mood stabilisers and sedatives."),
    act.scenarios("stabilisers", "Patient case: the summer of lithium", "A patient on lithium with a stomach bug."),
    act.detective("Clinic detective", "Guess the medicine from its clues."),
  ],
  noteId: "stabilisers",
};

const p1 = String.raw`

# Part 0 · Starting: steady moods, a calm brain and how these medicines travel

## 0.1 What a mood stabiliser is [core][starting]
Some medicines lift a low mood. The medicines in this topic do a different job. They keep mood **steady**, so that it neither climbs too high nor sinks too low.

### The illness they were made for
In [[bipolar disorder = an illness with episodes of very high mood and, in most people, episodes of depression too]], mood swings into episodes that last days, weeks or months. You met them in [[two poles of mood -> bipolar/0.1]].

- [[Mania = a severe high, with little sleep, racing ideas and risky actions, that seriously disrupts life]] can bring days of little sleep, racing thoughts, spending and risky plans. Sometimes the person loses touch with reality.
- A milder high is called **hypomania**.
- **Depression** is the low end. It can be long, deep and dangerous.

Between episodes many people are fully well. That is the time to protect.

### What the medicine does
A [[mood stabiliser = a medicine that treats mania, depression or both, and helps to prevent new episodes]] has two jobs. It treats the episode that is here now. More important, it **prevents the next one**.

:::analogy Shock absorbers
Life sends bumps: stress, lost sleep, a festival season of late nights, a fight at home. A healthy mood rides over them. In bipolar disorder the shock absorbers are worn, so a bump can throw the car into a ditch. A mood stabiliser is a new set of shock absorbers. It does not choose the road. It keeps the ride steady.
:::

### The three groups
You will meet each of these by name later. For now, learn where they come from.

- **Lithium**, a simple salt. It is the oldest and the best proven.
- **Medicines first used for epilepsy**: valproate, carbamazepine and lamotrigine. A medicine that stops fits is called an [[anticonvulsant = a medicine that prevents or stops epileptic fits]].
- **Several antipsychotics**, such as quetiapine, olanzapine and aripiprazole. They were made for [[psychosis = losing touch with what is real, for example hearing voices or holding fixed false beliefs]], and they also treat or prevent mood episodes.

They act in different places in the brain. A labelled picture is in [[how the mood stabilisers work -> bipolar/4.2]].

### See the pattern they aim to flatten
Zero is the person's usual mood. Look at how high the line goes, how low it falls, and whether it comes back to the middle.

:::widget moodline
{"prompt": "Here is one person's mood over two years, rated monthly (0 is their usual self). Which pattern is it?", "series": [0, 2.4, 2.8, 1.2, 0, -0.5, -2.2, -2.6, -2.4, -1, 0, 0.2, 0, 2.5, 2.9, 1, 0, -2, -2.5, -1.5, 0, 0, 0.2, 0], "labels": ["Jan", "Apr", "Jul", "Oct", "Jan", "Apr", "Jul", "Oct"], "options": ["Ordinary ups and downs", "Recurrent depression only", "Episodes of mania and depression with well periods: bipolar disorder", "A single long depression"], "answer": 2, "why": "The line rises well above the high line, falls well below the low line, and returns to normal in between. That is the classic bipolar pattern that mood stabilisers aim to flatten."}
:::

### What they are not
Families often misunderstand these tablets. Three corrections help.

- **Not sleeping pills.** Some of them make people sleepy, but that is not how they work.
- **Not quick fixes.** You judge prevention over months and years. "I felt nothing after one week" does not mean the medicine has failed.
- **Not interchangeable.** Each one has its own strength and its own danger. A tablet that suits a man of 50 may harm the baby of a woman of 20.

One rule holds for all of them: nobody should stop one suddenly without the doctor. The illness can come back hard.

:::recall
1. What is the main job of a mood stabiliser? || To treat episodes and, above all, prevent new ones.
2. Name the oldest and best-proven mood stabiliser. || Lithium.
3. Name three anticonvulsants used as mood stabilisers. || Valproate, carbamazepine, lamotrigine.
:::

:::mcq
Q: Which statement about mood stabilisers is TRUE?
- They work in one dose, so they are taken only on the days when mood is too high
- *They are judged mainly by how well they prevent new episodes over months and years
- They are all the same, so they all prevent mania and depression equally well
- They are tranquillisers, so they are judged by how calm and sleepy a person feels
> They are judged by prevention, because the aim is fewer and milder episodes over months and years. They do not work in one dose, and they are taken every day; most need days to weeks. They are not all the same: lithium, valproate and lamotrigine do not prevent mania and depression equally well. They are not tranquillisers judged by how calm a person feels, even if some cause sleepiness.
:::

## 0.2 GABA: the brain's brake, and medicines that press it [core][starting]
Mood stabilisers work slowly, over weeks. The second family in this topic works within an hour. These medicines calm fear, bring sleep and stop fits. To understand them you need one idea: the brain has a brake.

### An accelerator and a brake
Nerve cells either fire or stay quiet. Two chemical messengers push them each way.

- [[Glutamate = the brain's main messenger for making the next cell fire]] is the accelerator.
- [[GABA = the brain's main messenger for keeping the next cell quiet]] is the brake.

You need both. Too much accelerator brings a fit. Too much brake brings sleep, then coma. The gap where messengers cross from one cell to the next is explained in [[the synapse -> antidepressants/0.2]].

### How the brake works
GABA lands on a [[receptor = a protein on a cell that a messenger or medicine fits, like a lock and its key]] called the **GABA-A receptor**. This receptor has a tiny gate through its middle. When GABA lands, the gate opens and [[chloride = a small particle with a negative charge, one half of common salt]] flows into the cell. The cell becomes harder to fire.

In the picture, find the gate first. Then find the place where a calming medicine sits, a little away from GABA.

:::widget figure
{"id": "benzo-gabaa"}
:::

### A second lock on the same receptor
[[Benzodiazepines = calming medicines such as diazepam and lorazepam that make GABA work harder]] do not open the gate themselves. They sit in their own place on the receptor, the benzodiazepine site, and make each GABA signal stronger. No GABA, no effect.

Try the different keys at that second lock.

:::widget receptor
{"receptor": "GABA-A (benzodiazepine site)", "title": "Four kinds of key at the benzodiazepine site", "caption": "The benzodiazepine site is a second lock on the GABA-A receptor. Diazepam acts like a full agonist there: it makes GABA work much harder. Flumazenil is an antagonist: it sits in the site and blocks benzodiazepines, which is why it reverses an overdose. Some experimental compounds are inverse agonists: they make GABA work less and cause anxiety and seizures. Partial agonists were tried as calming drugs with less dependence."}
:::

A blocker at this site undoes a benzodiazepine. It is called [[flumazenil = a medicine that sits at the benzodiazepine site and blocks it, so it reverses a benzodiazepine]]. It is used only in hospital, because it can bring on fits in some people.

### Medicines that strengthen the brake
Read the last column first. It tells you when each group is worth its risk.

{rows}
| Group | Examples | Main use |
|---|---|---|
| Benzodiazepines | Lorazepam, clonazepam, diazepam, alprazolam, chlordiazepoxide | Short-term severe anxiety, alcohol withdrawal, fits, agitation, [[catatonia = a state in which a person may stop moving, speaking or responding, although awake]] |
| Z-drugs | Zolpidem, zopiclone | Short-term sleeplessness |
| Neurosteroids | Zuranolone, brexanolone | Depression after childbirth, in a few countries |
| Others that press the brake | Alcohol, barbiturates | Not treatments of choice, and dangerous in a mixture |

:::safety Never together
A benzodiazepine with **alcohol** or with an **opioid** (such as morphine, tramadol or heroin) can stop a person's breathing. Someone who cannot be woken, or who breathes very slowly, needs an ambulance at once: 112 or 108 in India.
:::

### Where they act in the brain
The brake is everywhere, so the effects are everywhere. Tap each place and match a wanted effect with an unwanted one.

:::widget brainmap
{"title": "Where calming medicines act", "focus": ["amygdala", "prefrontal", "thalamus", "hypothalamus", "cerebellum", "hippocampus"], "notes": {"amygdala": "The alarm centre. Benzodiazepines quieten it quickly, easing fear.", "prefrontal": "Judgement and planning. Sedatives dull it, so reaction time and decisions suffer, which is why driving is unsafe.", "thalamus": "The relay that keeps the cortex awake; GABA here helps switch on sleep.", "hypothalamus": "The sleep and wake switch, and the orexin cells that newer sleep medicines block.", "cerebellum": "Balance. Sedatives and lithium toxicity both make people unsteady, which is why falls rise.", "hippocampus": "Memory. Benzodiazepines can blank out memories formed while the drug is acting."}, "caption": "The same calming effect that relieves panic also slows reactions, dulls memory and causes falls."}
:::

### Why a stronger brake has a price
The brain adapts. After weeks of help, two things happen.

- The same dose does less. This is [[tolerance = needing more of a substance to get the same effect]].
- The body comes to rely on it. This is [[physical dependence = a state in which the body has adapted to a drug, so stopping brings withdrawal]].

Now imagine that Rohan, 34, has taken alprazolam every night for a year and his strip runs out on a Sunday. The extra brake is suddenly gone, while his brain is still pushing the accelerator. He is anxious, shaking and cannot sleep. After long or heavy use, a sudden stop can cause **fits**.

So these medicines are for short use, and long use is ended slowly. The way to do it is in [[stopping benzodiazepines safely -> stabilisers/2.4]].

:::recall
1. Name the brain's main accelerator and brake. || Glutamate; GABA.
2. What does a benzodiazepine do at the GABA-A receptor? || Makes GABA work more strongly (more chloride channel opening).
3. What reverses a benzodiazepine, and how? || Flumazenil, an antagonist at the benzodiazepine site.
4. Define tolerance and dependence. || Less effect with time; the body comes to need the drug, with withdrawal on stopping.
:::

:::mcq
Q: Why are alcohol and benzodiazepines dangerous together?
- They cancel each other out, so neither has its full effect on the brain
- *Both strengthen the brain's GABA brake, and together they can stop breathing
- Alcohol blocks benzodiazepines, so the illness being treated comes back fast
- They cause serotonin syndrome, because both of them raise serotonin quickly
> Both press the same brake, so together they can stop breathing. They do not cancel each other out; neither loses its effect, and the effects add up. Alcohol does not block benzodiazepines, so the illness coming back is not the danger. Serotonin syndrome comes from medicines that raise serotonin, and neither of these does that.
:::

## 0.3 How these medicines travel, and how they leave [core][starting]
You now know the two families: steadiers and brakes. Their dangers come less from what they do in the brain than from how they **leave the body**. Lithium leaves through the kidneys. Most of the others leave through the liver.

### Lithium: a salt, not a complicated molecule
Lithium is a small charged particle, a close relative of [[sodium = the main part of common salt, kept in careful balance by the kidneys]]. The liver does nothing to it. The **kidneys** remove it, and they treat it much as they treat sodium.

That one fact explains most of lithium's dangers. When the body is short of water or salt, the kidneys hold on to sodium. They hold on to lithium with it. The dose has not changed, and still the level climbs.

### Follow a lithium tablet
Watch two stops. At the liver nothing happens. At the last stop, everything is decided.

:::widget journey
{"drug": "lithium", "target": "enzymes inside neurons (inositol monophosphatase and GSK-3) that tune signalling and body-clock genes", "routes": ["oral"], "notes": {"mouth": "A lithium carbonate tablet, often a slow-release one such as Lithosun SR or Intalith CR, is swallowed, usually once at night.", "gut": "Lithium is absorbed almost completely. Slow-release tablets spread this over hours, which lowers the peak and some side effects.", "liver": "Nothing happens here. Lithium is not metabolised at all, so liver disease and liver enzyme interactions do not matter.", "blood": "Lithium is not bound to proteins. It spreads through body water, so dehydration concentrates it.", "bbb": "It crosses into the brain slowly. Brain levels lag behind blood levels, which is why toxicity can persist after the blood level falls.", "out": "The kidneys filter lithium and take most of it back, just as they take back sodium. When the body is short of salt or water (heat, vomiting, diarrhoea, fever, water tablets, ibuprofen), the kidneys hold on to more lithium, and the level climbs."}, "caption": "At the last stop, imagine a hot Chennai afternoon, two days of loose motions, and a strip of ibuprofen: three things that all make the kidney keep more lithium."}
:::

:::safety Know this before you meet your first patient on lithium
Vomiting, loose motions, fever or a day in fierce heat can push lithium to a poisonous level. If a person on lithium has any of these, call the doctor **the same day** and ask before the next dose. Shaking badly, walking unsteadily, slurred speech or confusion: hospital **now**.
:::

### Follow a benzodiazepine
These medicines dissolve in fat, so they slip into the brain quickly. The route is chosen by one question: how fast is calm needed?

:::widget journey
{"drug": "a benzodiazepine (diazepam, lorazepam or midazolam)", "target": "the benzodiazepine site on GABA-A receptors throughout the brain", "routes": ["oral", "iv", "nasal"], "notes": {"mouth": "Diazepam tablets are absorbed fast; calm can begin within half an hour.", "liver": "Diazepam is changed by the liver into long-lasting active products, so its effect can linger for days, especially in older people. Lorazepam is simply joined to a sugar and removed, so it is preferred in liver disease.", "vein": "In a long seizure, a doctor or nurse gives lorazepam or diazepam into a vein. It reaches the brain within minutes.", "nose": "Midazolam sprayed into the nose or placed inside the cheek stops seizures at home or in an ambulance when there is no vein access.", "blood": "Most benzodiazepines are highly bound to blood proteins and are very fat-soluble.", "bbb": "Fat-soluble molecules cross quickly: this is why diazepam acts fast. It then spreads into body fat, which is why a single dose wears off sooner than its long half-life suggests.", "out": "Removed by the liver and kidneys. Half-lives range from a few hours (alprazolam, midazolam) to days (diazepam with its active metabolites)."}, "caption": "Switch between Tablet, Into a vein and Nasal spray. The route depends on how fast calm is needed and whether a vein can be found."}
:::

Lorazepam is the gentler choice for a weak liver, because the liver has only one simple step to do. Diazepam is turned into other active forms, which can stay for days.

### Half-life decides how it feels
The [[half-life = the time it takes for the level of a medicine in the blood to fall by half]] of a benzodiazepine shapes the whole day.

- **Short**, as with alprazolam: calm comes and goes. Fear returns between doses. This return is called [[rebound = the old symptom coming back, often stronger, as a medicine wears off]].
- **Long**, as with diazepam: the level stays smooth, but the medicine piles up over days. An older person may become drowsy and fall.

The curve opens on a short one. Slide the half-life up towards 40 hours and watch the zigzag turn smooth.

:::widget curve
{"kind": "half-life", "title": "Short or long half-life: rebound or build-up", "caption": "With a half-life of about 12 hours, like alprazolam, the level rises and falls each day, so anxiety can return between doses. With about 40 hours, like diazepam, the level is smooth and withdrawal is gentler, but the medicine builds up over days, which matters in older people.", "halfLife": 12, "every": 8, "plan": "steady"}
:::

:::recall
1. How is lithium removed from the body? || Almost entirely by the kidneys, handled like sodium.
2. Why does dehydration raise lithium levels? || The kidneys hold on to more sodium and lithium when the body is short of salt and water.
3. Which benzodiazepine is preferred in liver disease, and why? || Lorazepam: no active metabolites, simple removal.
4. Which route of midazolam is used for seizures at home? || Nasal or inside the cheek (buccal).
:::

:::mcq
Q: A man on lithium has liver cirrhosis. Which statement is TRUE?
- Lithium is dangerous because the liver breaks it down and the damaged liver cannot
- *Lithium is not metabolised by the liver; kidney function and fluid balance matter more
- Lithium levels fall in liver disease; the dose must be raised to keep the same effect
- Lithium cannot be used at all in liver disease, however healthy the kidneys are
> The liver does not touch lithium, so his kidneys and his fluid balance matter more than the cirrhosis. It is not broken down by the liver at all, so that cannot be the danger. Liver disease by itself does not make the levels fall, so the dose is not raised for that; swelling, water tablets and weak kidneys can push it up or down. It is wrong that it cannot be used at all: it can, with healthy kidneys, extra care and closer blood tests.
:::

## 0.4 Level check · Starting [starting]
Twelve or more right out of fifteen (80%) opens the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: The main purpose of a mood stabiliser is to:
- Cause sleep during a manic phase
- *Treat episodes and prevent new ones
- Cure anxiety between the episodes
- Replace therapy and other support
> A mood stabiliser treats episodes and, above all, prevents new ones. Causing sleep in a manic phase is at most a side effect. Curing anxiety is not its job. It does not replace therapy; the two work side by side.

Q: The oldest and best-proven mood stabiliser is:
- Valproate
- *Lithium
- Clonazepam
- Zolpidem
> Lithium, a simple salt, is the oldest and best proven. Valproate came later, from epilepsy. Clonazepam is a benzodiazepine. Zolpidem is a sleeping tablet.

Q: Lithium is removed from the body mainly by the:
- Liver
- *Kidneys
- Lungs
- Skin
> The kidneys remove lithium and treat it much like sodium. The liver does nothing to it. The lungs do not remove it. The skin loses only a little in sweat, and heavy sweating raises the level by drying the body.

Q: Which of these is most likely to raise a lithium level?
- Drinking more water in the summer
- *Two days of vomiting and diarrhoea
- Eating more salt with every meal
- Taking paracetamol for a cold
> Two days of vomiting and diarrhoea dry the body, so the kidneys hold on to lithium. Drinking more water protects. Eating more salt tends to lower the level. Paracetamol for a cold does not change it, unlike ibuprofen.

Q: The brain's main calming messenger is:
- Glutamate
- Dopamine
- *GABA
- Serotonin
> GABA is the brake. Glutamate is the accelerator. Dopamine is about drive and reward. Serotonin has many roles in mood, but it is not the main calming messenger.

Q: Benzodiazepines act at:
- The dopamine D2 receptor
- *A site on the GABA-A receptor
- The serotonin pump, SERT
- The NMDA glutamate receptor
> They sit at their own site on the GABA-A receptor and make GABA work harder. The dopamine D2 receptor is the target of antipsychotics. The serotonin pump, SERT, is the target of SSRIs. The NMDA glutamate receptor is the target of ketamine.

Q: Flumazenil reverses benzodiazepines because it is:
- A full agonist at the benzodiazepine site
- *An antagonist at the benzodiazepine site
- A stimulant that wakes the brain stem
- A GABA blocker that closes the channel
> Flumazenil is an antagonist: it fills the benzodiazepine site and does nothing there, so the benzodiazepine cannot act. A full agonist would add to the effect. It is not a stimulant that wakes the brain. It is not a GABA blocker, and it does not close the channel itself.

Q: Taking a benzodiazepine every night for months often leads to:
- Better sleep for good
- *Tolerance and dependence
- Weight loss and thirst
- Mania or hypomania
> The brain adapts, which brings tolerance and dependence. Better sleep for good is the hope, not the result. Weight loss is not an effect. Mania or hypomania is not caused by regular use.

Q: Stopping a long-used benzodiazepine suddenly can cause:
- Nothing, if the person has been calm for months
- *Rebound anxiety, insomnia and sometimes seizures
- Mania only, and only in bipolar disorder
- Low blood pressure only, with some dizziness
> The brake fails suddenly, so anxiety and sleeplessness rebound and fits can follow. "Nothing, if the person has been calm" is a dangerous belief. "Mania only" is wrong, in bipolar disorder too. Low blood pressure only is wrong too; blood pressure tends to rise.

Q: Which benzodiazepine is preferred in liver disease?
- Diazepam
- *Lorazepam
- Chlordiazepoxide
- Clonazepam
> Lorazepam needs one simple step in the liver and leaves no active products. Diazepam and chlordiazepoxide turn into long-lasting active products. Clonazepam is long acting and depends more on the liver.

Q: A benzodiazepine with a short half-life tends to cause:
- Build-up over days and a long, slow withdrawal
- *Rebound symptoms between doses and faster withdrawal
- No dependence, since it leaves the body so fast
- Longer sleep the next day and a heavy hangover
> A fast fall between doses brings rebound and quick withdrawal. Build-up over days belongs to long half-lives. "No dependence" is false: leaving the body fast makes short ones the worst for it. Longer sleep and a hangover the next day also belongs to long half-lives.

Q: Which medicine is NOT a mood stabiliser?
- Lithium
- Lamotrigine
- *Alprazolam
- Valproate
> Alprazolam is a benzodiazepine: it calms, but it does not prevent episodes. Lithium, lamotrigine and valproate are all mood stabilisers.

Q: Bipolar disorder is best described as:
- Ordinary mood ups and downs that follow good and bad days and pass in hours
- *Episodes of mania or hypomania and depression, often with well periods between
- Depression only, which comes back many times with well periods in between
- A personality type in which a person is quick to anger and changes their mind
> Bipolar disorder means episodes at both ends, often with well periods between. Ordinary mood ups and downs follow good and bad days and pass in hours. Depression only, even when it comes back many times, is a different illness. It is an illness with episodes, not a personality type that is quick to anger.

Q: Why does driving become unsafe on sedatives?
- They cause blindness in the dark
- *They slow reactions and dull judgement
- They raise blood pressure at the wheel
- They cause hunger on long journeys
> Sedatives slow reactions and dull judgement, and the person may not notice. They do not cause blindness. They do not raise blood pressure. Hunger on long journeys is not the problem.

Q: Which route of midazolam can stop a seizure at home?
- Into a vein, given by a relative
- *Into the nose or inside the cheek
- Onto the arm, as a skin patch
- Into the eye, as drops
> The lining of the nose and cheek takes midazolam up fast, without a needle. Into a vein also works, but it needs trained staff, not a relative. A skin patch on the arm is far too slow. Drops into the eye are not used for this.
:::

# Part I · Mood stabilisers

## 1.1 Lithium [core][beginner]
You know lithium as a simple salt that leaves through the kidneys. Now you learn to use that knowledge: to read a blood level, to spot poisoning early, and to teach a patient how to stay safe.

### What lithium is good for
Lithium prevents mania and also depression, though it is stronger against mania. It treats mania that is already there. It can be added to an antidepressant that has not worked well enough. And people who take it die by suicide **less often**, although [[how strong that effect is -> suicide/3.4]] is still debated.

No other mood stabiliser has all four. That is why doctors still choose a medicine that is more than 70 years old and needs regular blood tests.

### A narrow road
Lithium has a [[narrow therapeutic range = the helpful blood level is close to the harmful one]]. In the picture, compare the curve for help with the curve for harm, and see how small the space between them is.

:::widget curve
{"kind": "dose-response", "title": "Lithium: a narrow road between too little and too much", "caption": "With lithium the gap is small: a level that protects mood is not far below one that causes tremor, confusion and kidney harm. That is why small changes, such as a fever, a hot day or a new painkiller, can push a stable person into toxicity.", "show": "harm"}
:::

So nobody doses lithium by counting tablets alone. The **blood level** decides.

### Reading the level
The level is given in [[mmol/L = millimoles per litre, a way to count how much of a salt is in the blood]]. Start in the middle, at the usual band, and then read up and down.

:::widget figure
{"id": "lithium-levels"}
:::

- **Prevention, most adults**: about **0.6 to 0.8**, and 0.8 to 1.0 if relapses continue.
- **Acute mania**: about 0.8 to 1.0, with close checks.
- **Older adults**: often 0.4 to 0.6.

Use the bands to understand a report. Never change a dose yourself.

### The right hour and the right day
:::define Lithium level
The amount of lithium in the blood, measured **12 hours after the last dose**. The target bands are true only for a sample taken at that hour.
:::

After each tablet the level climbs, peaks and falls. A sample at 4 hours catches the high part and looks frighteningly large. Someone who takes tablets at 10 at night gives blood at 10 in the morning, before any morning dose.

That is the hour. Now the day: how long after a change of dose does the level settle?

:::widget guess
{"prompt": "After starting lithium or changing the dose, about how many days should pass before a level is checked?", "min": 0, "max": 21, "unit": "days", "answer": [5, 7], "reveal": "About 5 to 7 days. Lithium's half-life is about a day, so it takes about five days to settle at a new steady level. A level checked sooner underestimates where it will end up. The sample is taken about 12 hours after the last dose.", "clinician": "Half-life about 18 to 36 hours (longer in older adults and with kidney impairment); steady state at about 5 days. Draw a 12-hour trough; once-daily night dosing gives levels about 10 to 25% higher at 12 hours than divided dosing."}
:::

The settled level is called the [[steady state = the point at which the amount taken each day equals the amount leaving the body]]. If you test on day two, you will think the dose is too low.

### What pushes the level up
The dose stays the same and still the level climbs. Learn these causes by heart, because you will meet them in ordinary talk: "Doctor sahab, bas pet kharab tha" ("Doctor, it was only an upset stomach").

- **Losing water**: heat, fever, vomiting, loose motions, fasting without fluids.
- **[[NSAIDs = common painkillers such as ibuprofen and diclofenac]]**. Paracetamol is the safer choice.
- **Blood pressure tablets**: [[ACE inhibitors and ARBs = blood pressure tablets such as ramipril and losartan]], and [[thiazides = water tablets such as hydrochlorothiazide]].
- **Too little salt**, weak kidneys and older age.

:::mnemonic Lithium's enemies: DANT
**D**ehydration · **A**CE inhibitors and ARBs · **N**SAIDs · **T**hiazides.
:::

### Toxicity: the signs and the first steps
Poisoning is common above about 1.5 mmol/L. It can also happen inside the usual range, above all in older people. So **look at the person, not only at the number**.

:::safety Lithium toxicity
- **Early to moderate**: coarse shaking, vomiting, loose motions, unsteady walking ([[ataxia = clumsy, unsteady movement, as if drunk]]), slurred speech, muscle twitching.
- **Severe**: confusion, drowsiness, fits, a dangerous heart rhythm, coma, kidney failure.
- **What to do**: stop lithium and go to hospital the same day. There the team checks the level, kidneys, salts and ECG, and gives saline into a vein. [[Haemodialysis = cleaning the blood with a machine that does the work of the kidneys]] is for severe poisoning or failing kidneys.
:::

### Which shaking is dangerous?
A fine, fast tremor of the fingers is a common side effect. A coarse, jerky shaking that spills the tea is a warning. Tap through the three paths.

:::widget flow
{"title": "Lithium toxicity: from the first sign to the right response", "layout": "tree", "nodes": [{"id": "l0", "label": "A person on lithium is unwell", "detail": "Ask: vomiting, loose motions, fever, heat, new tablets, less to drink? Then the level, kidney function, sodium and an ECG are checked."}, {"id": "l1", "label": "Fine tremor, thirst, level in range", "parent": "l0", "detail": "Usual side effects. Review dose timing, fluids and caffeine; propranolol can help tremor."}, {"id": "l2", "label": "Coarse tremor, vomiting, diarrhoea, unsteady, slurred", "parent": "l0", "detail": "Moderate toxicity, even if the level looks only a little high. Hospital the same day."}, {"id": "l3", "label": "Confusion, drowsy, jerks, fits, arrhythmia", "parent": "l0", "detail": "Severe toxicity: an emergency at any level."}, {"id": "a1", "label": "Continue with adjustments", "parent": "l1"}, {"id": "a2", "label": "Stop lithium, IV saline, recheck level and kidney function, find the cause", "parent": "l2"}, {"id": "a3", "label": "Emergency care: stop lithium, fluids, cardiac monitoring, haemodialysis", "parent": "l3"}], "caption": "Symptoms count more than the number: an older person can be toxic within the usual range."}
:::

### Mr Patel in May
:::widget decide
{"scene": "Mr Patel, 62, a shopkeeper in Ahmedabad, has taken lithium for bipolar disorder for 15 years. In May the temperature is 44 °C. He has had loose motions for two days and has been taking diclofenac for knee pain from a local pharmacy. His son brings him in: he is shaky, vomiting, slurring his words and walking unsteadily. His lithium level is 1.9 mmol/L.", "ask": "What do you do?", "choices": [{"label": "Tell him to skip tonight's dose and drink more water at home", "verdict": "harm", "outcome": "By morning he is drowsy and has a seizure. His kidneys are failing.", "why": "These are signs of moderate to severe toxicity with dehydration and an NSAID. Home care is not safe."}, {"label": "Stop lithium and diclofenac, admit for IV saline, check kidney function, electrolytes and ECG, repeat the level, and involve the medical team about dialysis if he worsens or kidneys fail", "verdict": "best", "outcome": "With fluids his level falls over two days and he recovers fully. He leaves with written sick-day rules and paracetamol for his knee.", "why": "Stop the drug, rehydrate, monitor heart and kidneys, and remove the causes: heat, diarrhoea and an NSAID."}, {"label": "Give activated charcoal and send him home", "verdict": "harm", "outcome": "His level stays high because charcoal does not bind lithium.", "why": "Charcoal is useless for lithium. He needs fluids and monitoring."}]}
:::

### Tests before and during lithium
Each test looks at an organ that lithium can harm, or that can make lithium harmful.

{rows}
| When | What |
|---|---|
| Before the first tablet | Kidneys (creatinine and [[eGFR = an estimate of how much blood the kidneys clean each minute]]), thyroid (TSH), calcium, weight, pregnancy test; ECG if over 40 or with heart disease |
| Early | A level 5 to 7 days after starting and after every change, until it is stable |
| First year | A level about every 3 months |
| Later | A level every 3 to 6 months; kidneys, thyroid, calcium and weight every 6 months |

### Side effects, early and late
Early effects are felt. Late ones are silent, and only the blood tests find them.

{lists}
| Early and common | Later |
|---|---|
| Thirst and passing a lot of urine | **Underactive thyroid**, usually treated with thyroxine while lithium goes on |
| Fine tremor | **Kidneys** that save less water, or slowly lose function |
| Nausea, loose stools | High calcium, from overactive [[parathyroid glands = four tiny glands in the neck that control calcium]] |
| Weight gain, acne, psoriasis getting worse | Slower heart rhythm in some people |
| Metallic taste | |

In early pregnancy lithium slightly raises the risk of a heart defect in the baby. Section 1.6 shows how this is weighed.

### What to tell the patient
Say it when the person is well, and give it in writing.

:::word Patient advice line
"Take it at the same time daily. Drink enough water, more in summer or if you have fever, vomiting or loose motions. Don't take painkillers like ibuprofen or diclofenac without asking. Vomiting, loose motions, fever, or shaking that gets worse: contact the doctor the same day and ask before taking the next dose. Very unsteady, confused, very drowsy or having a fit: go to hospital now. Never stop it suddenly on your own: that can bring back mania."
:::

Starting doses, brands and how to stop are in [[lithium in practice -> stabilisers/1.5]].

:::recall
1. When do you take a lithium level, and what is the maintenance range? || 12 hours after the last dose, 5 to 7 days after a change; about 0.6 to 0.8 mmol/L.
2. List the baseline tests before lithium. || Kidney, thyroid, calcium, weight, ECG if indicated, pregnancy test.
3. Name the signs of mild and severe lithium toxicity. || Coarse tremor, vomiting, diarrhoea, ataxia, slurred speech; confusion, fits, arrhythmia, coma.
4. What raises lithium levels? || Dehydration, ACE inhibitors and ARBs, NSAIDs, thiazides, low salt.
:::

:::mcq
Q: A woman on lithium has a level of 0.8 mmol/L taken 4 hours after her morning dose. What do you conclude?
- Her level is right in range, so nothing needs to change until next year
- *The sample was taken at the wrong time; repeat it 12 hours after the last dose
- She is toxic; stop lithium today and send her to the emergency department at once
- She is not taking it every day, because the level would be much higher at 4 hours
> The sample was taken at the wrong time, because the bands are true only 12 hours after the last dose; at 4 hours the level is still near its peak. You cannot say it is right in range and leave it until next year, since her true level is probably lower. She is not shown to be toxic, so there is no reason to stop lithium today. You cannot say she is not taking it every day, because this level at 4 hours fits with daily tablets.

Q: A man stable on lithium is started on ibuprofen for back pain by his GP. The main risk is:
- Lithium level falls below the range
- *Lithium level rises toward toxicity
- No interaction, only more sleepiness
- Kidney stones only, after some years
> Ibuprofen is an NSAID: the kidneys clear less lithium, so the level rises toward toxicity. The level does not fall below the range. There is a well-known interaction, so "no interaction" is unsafe. Kidney stones are not the main worry here.
:::

:::mcq
Q: Harish, 58, takes lithium. In June he has had loose motions since yesterday. His hands shake a little more than usual, but he walks and talks normally. It is 11 in the morning. What do you advise?
- Take tonight's dose as usual and book a visit for next week
- Stop drinking so much water until the loose motions settle
- *Call his doctor today, and ask before he takes the next dose
- Take an extra tablet, because some lithium was lost in the stool
> Losing water raises lithium, so he calls his doctor today and asks before the next dose. To take the dose as usual and wait a week risks poisoning. To drink less makes it worse. An extra tablet adds lithium to a level that is already climbing.
:::

## 1.2 Valproate [core][beginner]
Lithium is slow, and it is weaker when highs and lows come mixed together. **Valproate**, a medicine from epilepsy, is strong exactly there. It also carries the gravest danger of all the mood stabilisers, so start with that.

### The danger that comes first
:::safety Valproate in women and girls
Taken in pregnancy, valproate harms the baby's body in about **1 in 10** pregnancies. One example is [[spina bifida = a birth defect in which the spine does not close, which can cause paralysis]]. It also harms the developing brain: up to **3 or 4 in 10** children have lower IQ, autism or ADHD.

**It must not be used in girls and women who could become pregnant**, unless nothing else works and a pregnancy prevention plan is in place. A woman who becomes pregnant on it needs her specialist urgently. She should not stop it on her own.
:::

### Why "no plans for a baby" is not enough
The harm to the spine happens in the first weeks, often before a woman knows she is pregnant. Many pregnancies are not planned. So "she is not planning a baby now" does not make valproate safe for her.

Men are not free of rules either. UK regulators advise that a man on valproate and his partner use reliable contraception, during treatment and for three months after. In the UK two specialists must agree before anyone under 55 starts it. Rules in India may differ.

### What it is good at
Valproate works in **acute mania**, in [[mixed states = episodes in which manic and depressive signs are present together]] and in [[rapid cycling = four or more mood episodes in a year]]. It also treats epilepsy and prevents migraine.

It calms overactive cells in three ways. It blocks [[sodium channels = tiny gates that let sodium into a nerve cell so that it can fire]]. It raises GABA, the brake you know. And it changes which genes are switched on, which may explain effects that build over weeks. More on this in [[channels, GABA and genes -> stabilisers/5.2]].

### Side effects and checks
The common ones trouble people every day, and they are a frequent reason for stopping. The rare ones are dangerous.

{lists}
| Common | Rare and serious |
|---|---|
| **Weight gain** | **Liver injury**, most of all in very young children |
| Tremor | **Pancreatitis** (inflamed pancreas): strong belly pain with vomiting |
| Hair loss | Low [[platelets = the blood cells that stop bleeding]] |
| Nausea, sleepiness | High ammonia: drowsiness and confusion |
| Irregular periods, [[polycystic ovaries = a hormone condition with irregular periods, acne and extra body hair]] | |

Liver tests and a blood count are done before starting and in the first months. Weight and periods are asked about at every visit. In a person on valproate who becomes confused, think of **ammonia**, even when the liver tests are normal.

### Pooja's follow-up visit
:::widget decide
{"scene": "Pooja, 19, a college student in Jaipur, has had two manic episodes. In the emergency department she was started on valproate (Encorate Chrono) by a junior doctor. She has a boyfriend, does not use contraception, and her family wants her married soon. She comes for follow-up.", "ask": "What is the best plan?", "choices": [{"label": "Continue valproate; she is not planning a pregnancy now", "verdict": "harm", "outcome": "Eight months later she is pregnant, in the first trimester. The baby is born with spina bifida and later has learning difficulties.", "why": "Half of pregnancies are unplanned. Valproate's harm happens in the first weeks, often before a woman knows she is pregnant."}, {"label": "Explain the risks clearly and kindly; switch to an alternative such as an antipsychotic with evidence in mania (for example aripiprazole or quetiapine), or lithium with contraception advice, and plan long-term prevention with her", "verdict": "best", "outcome": "She chooses aripiprazole, stays well, and knows to talk to the team before trying for a baby.", "why": "Valproate should be avoided in girls and women who could become pregnant when other effective options exist. Shared decisions respect her future."}, {"label": "Continue valproate and tell her to take folic acid", "verdict": "harm", "outcome": "Folic acid does not prevent valproate's effects on brain development.", "why": "Folic acid lowers neural tube risk a little but does not make valproate safe."}]}
:::

### Its journey, and whom it disturbs
Stop at the blood and at the liver. Most of its interactions begin there.

:::widget journey
{"drug": "Valproate", "target": "sodium channels, GABA levels and gene-switching enzymes inside neurons", "route": "oral", "notes": {"blood": "Most of it rides on albumin in the blood; only the free part acts. When albumin is low, as in liver disease, old age or pregnancy, the free part rises even if the measured level looks normal.", "liver": "Broken down by the liver in several ways. It also slows the breakdown of other medicines, so lamotrigine levels roughly double when valproate is added.", "target": "Calms overactive firing by blocking sodium channels, raising GABA and changing which genes are switched on."}, "caption": "Follow valproate and stop at the blood and the liver: that is where most of its interactions, and its liver and ammonia problems, begin."}
:::

Remember one pair above all: valproate **doubles** the level of lamotrigine.

### Doses and Indian brands
These doses are for learning, not advice to take or change anything.

{rows}
| Point | Detail |
|---|---|
| Indian brands | Valparin, Encorate (Chrono), Dicorate ER |
| Start | 500 to 750 mg a day, in divided doses or once a day as slow release |
| Faster start in severe mania, in hospital | About 20 mg for each kg of body weight; some plans go up to 30 mg per kg a day |
| Usual | 1000 to 2000 mg a day, raised every few days as needed; 2500 mg at most, by a specialist |
| Level | 50 to 100 mg/L as a rough guide, up to 125 in mania |
| Interactions | Doubles lamotrigine; raises free phenytoin; meropenem and similar antibiotics make valproate fall sharply |

### Lithium or valproate for the long run?
Slide between the two and look for the lines that would decide it for a woman of 24, and then for a man of 60 with weak kidneys.

:::widget compare
{"title": "Lithium and valproate for long-term prevention", "a": {"label": "Lithium", "points": ["Best evidence for preventing mania and depression", "Lowers suicide", "Blood levels, kidney, thyroid and calcium tests", "Toxic with dehydration, NSAIDs, thiazides, ACE inhibitors", "Small rise in heart malformation risk in pregnancy"], "summary": "First choice for most people with classic bipolar I disorder who can have regular blood tests."}, "b": {"label": "Valproate", "points": ["Good for mania and mixed states", "Weight gain, hair loss, tremor, polycystic ovaries", "Liver and blood count tests; rarely pancreatitis", "Doubles lamotrigine levels", "Highly harmful to an unborn baby"], "summary": "Useful in men and older women, especially with mixed features, but avoided in girls and women who could become pregnant."}}
:::

:::recall
1. Name four common side effects of valproate. || Weight gain, hair loss, tremor, nausea (also sedation, polycystic ovaries).
2. Name two serious organ toxicities of valproate. || Liver toxicity and pancreatitis.
3. Why avoid valproate in women who could become pregnant? || Neural tube defects and lower IQ, autism and ADHD in exposed children.
:::

:::mcq
Q: A 22-year-old woman with bipolar disorder who may want children asks for valproate because a friend takes it. The key advice is:
- It is the safest mood stabiliser in pregnancy, so it is a good choice for her as it was for her friend
- *Valproate carries a high risk of birth defects and of lower IQ and autism in the child; choose another medicine
- It is fine with any contraception, because a pregnancy is then impossible and the child is never at risk
- Only the dose matters, so she can take it safely in pregnancy on the lowest dose that keeps her well
> Valproate brings a high risk of birth defects and of lower IQ and autism, so another medicine is chosen. It is the least safe mood stabiliser in pregnancy, not the safest. Contraception lowers the chance of pregnancy, and with it the risk to a child, but can fail, so "fine with any contraception" is wrong. It is not true that only the dose matters: no dose, even the lowest that keeps her well, can be taken safely in pregnancy.
:::

## 1.3 Carbamazepine and oxcarbazepine [core][beginner]
Sometimes lithium and valproate fail, or cannot be used. **Carbamazepine** is a second choice for mania. It works, but it changes almost every other medicine the person takes, and it can cause a dangerous rash.

### It makes the liver work faster
Carbamazepine is an [[enzyme inducer = a substance that makes the liver break down medicines faster]]. The liver builds more of its breaking-down machines, and other medicines are cleared before they can work. The contraceptive pill may fail. An antipsychotic that kept someone well may stop working.

It even speeds up its own breakdown. This is called [[auto-induction = a medicine speeding up its own breakdown, so its level falls after some weeks]]. A dose that was right in week one is too small by week four. How the liver does this is in [[enzymes, blockers and inducers -> pharmacokinetics/1.3]].

Sort the cards. Ask of each one: does the liver break it down?

:::widget sort
{"prompt": "Carbamazepine is a strong enzyme inducer. Which medicines will it lower?", "buckets": ["Level falls with carbamazepine", "Not much affected"], "items": [{"text": "The combined contraceptive pill", "bucket": 0, "why": "The pill may fail. Another method is needed."}, {"text": "Quetiapine", "bucket": 0}, {"text": "Lithium", "bucket": 1, "why": "Lithium is not metabolised by liver enzymes, though the two together can add neurotoxicity."}, {"text": "Haloperidol", "bucket": 0}, {"text": "Carbamazepine itself, after a few weeks", "bucket": 0, "why": "Auto-induction: the dose often needs raising after the first weeks."}, {"text": "Paliperidone", "bucket": 1, "why": "Mostly removed unchanged by the kidneys, though carbamazepine can still lower it to some degree."}, {"text": "Warfarin", "bucket": 0}]}
:::

### The rash that must not be missed
:::safety See a doctor the same day
A new rash, above all with fever, sore eyes, mouth sores or blisters, can be the start of [[Stevens-Johnson syndrome = a severe reaction in which skin and the lining of the mouth and eyes blister and peel]]. Its worst form is [[toxic epidermal necrolysis = the most severe form, in which large sheets of skin come off]]. Both can kill. The doctor stops the medicine at once. Most cases begin in the first two months.
:::

The risk is far higher in people who carry a gene type called **HLA-B*1502** (also written HLA-B*15:02). It is less common in India than in South East Asia. Still, the reaction is so serious that the test is advised **before** the first tablet, wherever it is available.

### Other harms, and the checks
- **Common**: dizziness, double vision, unsteady walking, nausea.
- **Low sodium** ([[hyponatraemia = too little sodium in the blood, which can cause headache, confusion and fits]]).
- **Low blood cells**, rarely severe. Fever, a sore throat or easy bruising needs a blood count at once.
- **Liver injury**, rarely.
- **Harm to an unborn baby**, including the spine.

So blood count, sodium and liver tests are done before and early in treatment. It is not combined with clozapine, because both can lower white cells.

### Two close cousins
**Oxcarbazepine** was made to be easier. Look at what got better, and at the one thing that got worse.

:::widget compare
{"title": "Carbamazepine and oxcarbazepine: close cousins", "a": {"label": "Carbamazepine", "points": ["Strong enzyme inducer: lowers the pill, antipsychotics and itself", "Auto-induction: dose often needs raising after a few weeks", "Toxic epoxide metabolite: dizziness, double vision", "Rare blood disorders; blood counts needed", "Better evidence in mania"], "summary": "Effective, but the interactions travel with it."}, "b": {"label": "Oxcarbazepine", "points": ["Weaker induction, fewer interactions", "No epoxide metabolite", "Low sodium is more common: check it, especially in older adults", "Still lowers the contraceptive pill at higher doses", "Weaker evidence in mania"], "summary": "Easier to combine, watch the sodium."}, "caption": "Both carry the skin risk linked to HLA-B*15:02, so the test applies to both."}
:::

### Doses
These doses are for learning, not advice to take or change anything.

${doseTable(["carbamazepine", "oxcarbazepine"])}

Carbamazepine is sold as Tegretol, Mazetol and Zen Retard, and oxcarbazepine as Oxetol and Trioptal. The carbamazepine level is kept at about 4 to 12 mg/L. It is checked again after 3 to 4 weeks, because of auto-induction.

:::recall
1. What does carbamazepine do to other drugs' levels? || Lowers many of them by inducing liver enzymes, including its own (auto-induction).
2. Which gene test matters before carbamazepine in Indian patients? || HLA-B*1502 (risk of SJS and TEN).
3. Which electrolyte falls on carbamazepine and oxcarbazepine? || Sodium.
:::

:::mcq
Q: Before starting carbamazepine in a patient of Indian origin, which test lowers the risk of a life-threatening rash?
- HLA-B*5801
- *HLA-B*1502
- TPMT
- G6PD
> HLA-B*1502 marks people at high risk of Stevens-Johnson syndrome with carbamazepine. HLA-B*5801 belongs to allopurinol, a gout medicine. TPMT is tested before azathioprine. G6PD matters for some malaria medicines.
:::

## 1.4 Lamotrigine [core][beginner]
The medicines so far are strongest against mania. Yet many people with bipolar disorder spend far more of their life depressed than high. **Lamotrigine** is for them.

### Its one strength
Lamotrigine **prevents bipolar depression**. It does little against mania, so it cannot calm someone who is high now.

It is easy to live with. It rarely causes weight gain or sleepiness, and routine blood levels are not needed. In pregnancy it is one of the safer choices, far safer than valproate.

### Its one great danger
That danger is a **serious rash**, the same [[Stevens-Johnson syndrome = a severe reaction in which skin and the lining of the mouth and eyes blister and peel]] you met with carbamazepine. It is rare. The risk is highest in the first eight weeks and when the dose climbs too fast.

:::safety Teach this sentence
"If you get a new rash, stop the tablet and see a doctor **today**. Do not wait to see if it goes away."
:::

### The slow climb
Because of the rash, the dose goes up in small steps. How long does the climb take?

:::widget guess
{"prompt": "Lamotrigine is built up slowly to avoid rash. Starting at 25 mg a day, about how many weeks does it take to reach the usual 200 mg target?", "min": 1, "max": 12, "unit": "weeks", "answer": [5, 6], "reveal": "About 5 to 6 weeks: 25 mg for two weeks, 50 mg for two weeks, then 100 mg, then 200 mg. With valproate it is slower still, and the target is lower. If lamotrigine is stopped for more than about five days, the build-up starts again from the beginning.", "clinician": "Monotherapy: 25 mg daily for weeks 1 to 2, 50 mg for weeks 3 to 4, 100 mg in week 5, 200 mg from week 6. With valproate: 25 mg on alternate days for weeks 1 to 2, 25 mg daily for weeks 3 to 4, 50 mg in week 5, 100 mg from week 6. With carbamazepine (without valproate): 50 mg for weeks 1 to 2, 100 mg for weeks 3 to 4, then 200, 300 and 400 mg."}
:::

### Put the steps in order
Each step is held for a set time before the next.

:::widget timeline
{"prompt": "Put the steps of a standard lamotrigine build-up (without valproate or carbamazepine) in order.", "events": [{"label": "25 mg a day"}, {"label": "50 mg a day"}, {"label": "100 mg a day"}, {"label": "200 mg a day, the usual target"}], "why": "25 mg and 50 mg are held for two weeks each, and 100 mg for about a week. Going faster, or adding valproate without halving the plan, raises the risk of serious rash."}
:::

:::trap The missed week
Asha forgot her lamotrigine during a week at her cousin's wedding, and then took her usual 200 mg. This is not safe. After about **five missed days** the protection of the slow climb is lost. The doctor starts again from 25 mg.
:::

### Three plans, not one
Other medicines change how fast the liver clears lamotrigine. So there are three plans. Compare the first row in all three.

| Weeks | Alone | With valproate | With carbamazepine |
|---|---|---|---|
| 1 to 2 | 25 mg a day | 25 mg every other day | 50 mg a day |
| 3 to 4 | 50 mg a day | 25 mg a day | 100 mg a day |
| 5 | 100 mg a day | 50 mg a day | 200 mg a day |
| Usual target | 200 mg a day | 100 mg a day | Up to 400 mg a day |

The carbamazepine column is for people who do not also take valproate, and doses above 50 mg in it are split in two. Indian brands are Lametec, Lamitor and Lamictal. These doses are for learning only.

### What moves the level
- **Valproate doubles it.** The lamotrigine dose is halved and raised even more slowly.
- **Carbamazepine lowers it.**
- **The combined pill**, which contains [[oestrogen = a female sex hormone, found in the combined contraceptive pill]], can halve it. In the pill-free week it climbs again.
- **Pregnancy lowers it** step by step. After delivery it rises quickly, so the dose must come down again.

So one question belongs in every review: "Have you started or stopped any other tablet, including the pill?"

### The four side by side
Learn one strength and one danger for each. The rest will hang on those two hooks.

{rows}
| Medicine | Best for | Biggest danger | Key checks |
|---|---|---|---|
| Lithium | Mania, prevention, lowering suicide | Poisoning | Level, kidneys, thyroid, calcium |
| Valproate | Mania, mixed states, rapid cycling | Harm to an unborn baby; liver, pancreas | Liver, blood count, weight |
| Carbamazepine | Mania, second choice | Rash (HLA-B*1502), low blood cells, interactions | Blood count, sodium, liver |
| Lamotrigine | Preventing bipolar depression | Rash | Slow climb; watch the skin |

:::recall
1. Which pole does lamotrigine mainly prevent? || Depression.
2. What does valproate do to lamotrigine levels? || Doubles them.
3. What must happen if lamotrigine is stopped for more than about five days? || Restart the slow titration from the beginning.
4. What lowers lamotrigine levels? || Carbamazepine, the combined oestrogen pill, pregnancy.
:::

:::mcq
Q: A patient on valproate is started on lamotrigine. The correct approach is:
- Usual lamotrigine dose with the usual steps
- *Halve the lamotrigine dose and titrate more slowly
- Double the lamotrigine dose and titrate more quickly
- Stop valproate first always, then wait for a month
> Valproate slows the clearing of lamotrigine and doubles its level, so the dose is halved and raised more slowly. The usual dose would act like a double one and invite a rash. Doubling the dose makes that worse. Valproate need not always be stopped first; the two can be used together with care.
:::

:::mcq
Q: Leela has taken lamotrigine 200 mg for a year. She was ill at her village and missed nine days. She asks if she can simply restart. What is the safest answer?
- *"See your doctor first; the slow start has to begin again"
- "Yes, go straight back to 200 mg, your body knows it well"
- "Take 400 mg for two days, to make up for the missed doses"
- "Leave it out for good, because one gap means it has failed"
> After about five missed days the slow start begins again, because a full dose could bring a serious rash. To go straight back to 200 mg carries exactly that risk. 400 mg is more dangerous still. Leaving it out for good takes away her protection against depression.
:::

## 1.5 Lithium in practice: who responds, starting, stopping, kidney and thyroid [core][beginner]
You can now read a lithium level. In OPD four more questions come up again and again. Will it work for this person? How is it begun? How is it ended? What if a kidney or thyroid test comes back wrong?

### Who responds best
Lithium suits some patterns of illness better than others. Compare each row with the person in front of you.

{compare}
| Clue | Better response | Weaker response |
|---|---|---|
| The highs | Classic happy, [[euphoric = feeling extremely good, on top of the world]] mania | Mixed features, rapid cycling |
| The order | Mania, then depression, then a well interval | Depression, then mania, then a well interval |
| Between episodes | Full recovery | Symptoms remain |
| Family | Bipolar disorder, above all a relative who did well on lithium | None known |
| History | Few episodes so far | Many episodes; alcohol or drug use |

The best order is often written **M-D-I**: mania, depression, interval. These are clues, not a test. A person with a "weak" pattern may still do well.

### Starting it: doses and brands
These doses are for learning, not advice to take or change anything.

{rows}
| Point | Detail |
|---|---|
| Indian brands | Licab, Lithosun SR, Intalith CR. Tablets are 300, 400 or 450 mg |
| Start | 300 to 400 mg at night; 200 mg or less in older adults or with weaker kidneys |
| Raise | By 200 to 300 mg at a time, with a level 5 to 7 days after each change |
| Usual | About 600 to 1200 mg a day, but people differ widely. The level decides |
| Added to an antidepressant | A lower level, 0.4 to 0.6 mmol/L; up to 0.8 only if needed |

One dose at night is common. It is easier to remember, and it may be kinder to the kidneys. **Keep the same brand.** Slow-release tablets differ in how they let lithium out, so a new brand needs a new level.

### Never stop suddenly
:::safety Stopping lithium
A sudden stop can bring [[rebound mania = a new manic episode soon after a medicine is stopped suddenly]] and raises the risk of suicide. Outside poisoning, the dose comes down over **at least 4 weeks**, and better over about 3 months.
:::

People stop for good reasons as they see them: "I have been fine for two years", "I miss my energy", "My mother-in-law says these tablets are heating". Ask about this calmly at every visit. A person who feels able to say "I want to stop" can be helped to do it safely.

Protection against suicide is one reason lithium stays a first choice. After stopping, watch closely for low mood and hopelessness, not only for highs.

### Thirst, urine and the kidneys
Follow lithium through the kidney, and see at each step how a sick day can go wrong.

:::widget flow
{"title": "How the kidney handles lithium, and why sick days matter", "layout": "chain", "nodes": [{"id": "k1", "label": "Filtered", "detail": "Lithium in the blood is freely filtered into the kidney tubules, like sodium."}, {"id": "k2", "label": "Taken back with sodium", "detail": "Most of it is taken back into the blood, through the same routes as sodium and water. Only the rest leaves in the urine."}, {"id": "k3", "label": "Short of salt or water", "detail": "Heat, sweating, vomiting, diarrhoea, fasting, a low-salt diet or a thiazide make the kidney grab more sodium, and lithium comes back with it."}, {"id": "k4", "label": "Less blood flow to the kidney", "detail": "NSAIDs and ACE inhibitors reduce filtering pressure, so less lithium is cleared."}, {"id": "k5", "label": "Level rises", "detail": "A stable level can climb into the toxic range within days, without any change in dose."}], "caption": "Every step is a chance for a sick-day rule: with vomiting, loose motions or fever, contact the doctor the same day and ask before the next dose; drink enough, and avoid NSAIDs."}
:::

### When the kidneys stop saving water
A hormone called [[ADH = the hormone, also called vasopressin, that tells the kidneys to save water]] comes from the back part of the pituitary gland. Lithium makes the kidneys deaf to it. The person passes litres of pale urine and is always thirsty. This is [[nephrogenic diabetes insipidus = kidneys that no longer save water, so the person passes litres of dilute urine]]. It has nothing to do with sugar.

:::widget link
{"figure": "pituitary", "title": "Where ADH comes from", "note": "Find the back (posterior) part. The signal leaves it normally. On lithium it is the kidney that does not answer.", "with": {"focus": ["posterior", "son"]}}
:::

It is common and usually not dangerous, as long as the person can drink freely. The danger is a day without water, such as a fast, an operation or a long journey. Never advise "drink less". A specialist may add [[amiloride = a water tablet that keeps lithium out of the kidney's water-saving cells]].

### A falling kidney number
In some people the eGFR falls slowly over many years. One lower result is not an emergency. It is repeated, and causes such as dehydration or painkillers are looked for.

If the fall is steady, the person, the psychiatrist and a physician decide together. They may choose a lower target level, a single daily dose, or a different medicine. Do not let anyone stop lithium in panic over a single report.

### Thyroid and calcium
Lithium can slow the thyroid. The person feels tired and cold, gains weight and may seem depressed. So in a patient on lithium with "new depression", **check TSH** first. The usual answer is to add [[thyroxine = the thyroid hormone, given as a tablet]] and **go on with lithium**.

The parathyroid glands sit behind the thyroid. If they work too hard, calcium rises, with thirst, constipation, low mood and kidney stones.

:::widget link
{"figure": "endocrine", "title": "Thyroid and parathyroid glands", "note": "Two glands in the neck, two blood tests: TSH for the thyroid, calcium for the parathyroids.", "with": {"focus": ["thyroid", "parathyroid"]}}
:::

:::analogy A narrow mountain path
Lithium works on a narrow path: a little too low and it does nothing, a little too high and it is toxic. Anything that pushes the patient sideways (fever, vomiting, a painkiller, a new blood pressure tablet) can tip them off. That is why levels and patient education matter so much.
:::

:::recall
1. Give three predictors of good lithium response. || Euphoric mania, M-D-I pattern, full inter-episode recovery (also family history of response).
2. What is the risk of stopping lithium abruptly? || Rebound mania and suicide.
3. What do you do if lithium causes hypothyroidism? || Add thyroxine and usually continue lithium.
4. Why do thiazides raise lithium levels? || The kidney reabsorbs more sodium, and lithium with it.
:::

:::mcq
Q: Which patient is most likely to respond well to lithium?
- Rapid cycling with cannabis use, many short episodes a year, no relative with the illness
- *Classic euphoric mania, full recovery between episodes, a parent who did well on lithium
- Mixed episodes with residual symptoms, much anxiety, and several years of heavy drinking
- First episode at 60 after a stroke, with no earlier mood episode and no family history
> Classic euphoric mania, full recovery between episodes and a parent who did well on lithium are the three strongest clues to a good response. Rapid cycling with cannabis use predicts a weaker one. Mixed episodes with residual symptoms, anxiety and heavy drinking do too. A first episode at 60 after a stroke, with no earlier episode or family history, suggests that the brain injury is the cause, which needs its own work-up.
:::

## 1.6 Choosing a mood stabiliser [core][beginner]
You have met the medicines one by one. In real life the question is the other way round. A person sits in front of you, and one medicine must be chosen **with** them.

### Why antipsychotics often come first in mania
Lithium and valproate need days to weeks. A person who has not slept for five nights cannot wait. Antipsychotics calm mania within days. Pick each key in the picture and see why.

:::widget release
{"transmitter": "dopamine", "title": "Why antipsychotics calm mania quickly", "caption": "In mania, dopamine signalling runs high, much as it does when you pick Amphetamine here. Now pick Antagonist: the receptors are covered, so the overactive signal cannot get through. This acts within days, faster than lithium or valproate, which is why antipsychotics are often the first step in acute mania."}
:::

The full plan for a manic episode is in [[acute mania -> bipolar/3.1]].

### Which antipsychotic treats which pole
Some work only at the top, some at the bottom, some at both. Look for the medicines with a "Yes" under bipolar depression. There are few.

| Medicine | Mania | Bipolar depression | Prevention |
|---|---|---|---|
| Quetiapine | Yes | **Yes** | Yes |
| Olanzapine | Yes | With fluoxetine | Yes, but weight and sugar rise |
| Aripiprazole | Yes | No | Prevents mania |
| Risperidone | Yes | No | Long-acting injection prevents mania |

{rows}
| Medicine | Mania | Bipolar depression | Prevention |
|---|---|---|---|
| Lurasidone | No | **Yes** | Limited evidence |
| Cariprazine | Yes | **Yes** | Some evidence |
| Lumateperone | No | **Yes** (approved in the US) | Limited evidence |
| Haloperidol | Yes, for a short time | No | No |

Aripiprazole can also be given as a monthly injection for prevention.

### Starting doses in mania
These doses are for learning, not advice to take or change anything. Adults only; older people need less.

| Medicine | Start | Usual a day |
|---|---|---|
| Olanzapine | 10 to 15 mg | 10 to 20 mg |
| Risperidone | 2 mg | 2 to 6 mg |
| Quetiapine | 100 mg on day 1, up by 100 mg a day | 400 to 800 mg |
| Aripiprazole | 15 mg | 15 to 30 mg |
| Haloperidol | 5 mg | 5 to 15 mg, short term |

**Lithium** starts at about 400 mg at night (200 mg in older people) and is raised every few days by level, towards 0.8 to 1.0 mmol/L. **Valproate** starts at 500 to 750 mg a day. **Lorazepam**, 1 to 2 mg, up to about 4 mg a day, may help sleep and agitation for a few days.

Brands you will see: Oleanz (olanzapine), Sizodon and Risdone (risperidone), Qutipin (quetiapine), Arip MT (aripiprazole), Serenace (haloperidol), Ativan (lorazepam). Side effects are in [[the antipsychotic medicines -> antipsychotics/1.2]].

### Doses in bipolar depression
The doses here are different from those in mania. Notice that quetiapine needs less.

{rows}
| Medicine | Dose |
|---|---|
| Quetiapine | At night: 50 mg, then 100, 200 and 300 mg on days 1 to 4. Usual target 300 mg; some need up to 600 mg |
| Lurasidone | From 20 mg a day **with a meal** of at least 350 kcal; up to 60 to 120 mg |
| Olanzapine with fluoxetine | At night: olanzapine 6 to 12 mg with fluoxetine 25 to 50 mg |
| Cariprazine | 1.5 mg a day, up to 3 mg |
| Lumateperone | 42 mg once a day |
| Lamotrigine | The slow climb in section 1.4 |

An **antidepressant alone** is not used in bipolar disorder. It can push the person into mania.

### Start from the person
First ask which pole has done the most harm. Then ask about the body. Then ask about plans, above all for children.

:::widget flow
{"title": "Choosing for long-term prevention", "layout": "tree", "nodes": [{"id": "p0", "label": "Bipolar disorder needing prevention", "detail": "Start from the person's history: which pole dominates, past response, health, plans for pregnancy, preference."}, {"id": "p1", "label": "Mostly manic relapses", "parent": "p0", "detail": "Lithium first; or aripiprazole, quetiapine, olanzapine, a long-acting injection."}, {"id": "p2", "label": "Mostly depressive relapses", "parent": "p0", "detail": "Lamotrigine, quetiapine, lithium; lurasidone for acute episodes."}, {"id": "p3", "label": "Could become pregnant", "parent": "p0", "detail": "Avoid valproate and carbamazepine; plan with her."}, {"id": "p4", "label": "Kidney disease or unable to have blood tests", "parent": "p0", "detail": "Avoid lithium; antipsychotic or lamotrigine."}, {"id": "p5", "label": "Weight, diabetes", "parent": "p0", "detail": "Avoid olanzapine, clozapine and valproate where possible."}], "caption": "Most people fit more than one branch, and the choice is a balance agreed with them."}
:::

### Matching the medicine to the person
Cover the right-hand column and try to name the medicine to avoid.

{rows}
| Situation | Reasonable choice | Avoid |
|---|---|---|
| Classic mania, relative did well on lithium | **Lithium** | |
| Mixed features or rapid cycling | An antipsychotic, or valproate if pregnancy is not possible | Antidepressants |
| Mostly depressive episodes | Lamotrigine, quetiapine, lurasidone or lithium | Antidepressant alone |
| Could become pregnant | An antipsychotic, lamotrigine or lithium, planned with her | **Valproate**, carbamazepine |

{rows}
| Situation | Reasonable choice | Avoid |
|---|---|---|
| Kidney disease | An antipsychotic or lamotrigine | **Lithium** |
| Obesity or diabetes | Lithium, lamotrigine, aripiprazole, lurasidone | Olanzapine, clozapine, valproate |
| Often misses tablets | Long-acting antipsychotic injection | Lithium taken on and off |
| Severe, dangerous mania | Antipsychotic with lithium or valproate; ECT if needed | Waiting for one slow medicine |

### In pregnancy
There are two risks to weigh, not one: the medicine's risk to the baby, and the illness's risk to both. A relapse in pregnancy is dangerous too.

{rows}
| Medicine | What to know |
|---|---|
| Lithium | Small extra risk of a heart defect; a detailed heart scan of the baby is offered. Levels fall in pregnancy and **rise quickly after delivery** |
| Valproate | **Avoid**: spine and other defects, lower IQ, autism |
| Carbamazepine | Defects of the spine and face |
| Lamotrigine | One of the safer choices; its level falls |
| Quetiapine, olanzapine, aripiprazole | Among the safer choices; test for diabetes of pregnancy |

A woman on an anticonvulsant who plans a baby is offered [[folic acid = a vitamin that lowers the risk of spine defects in a baby]], often in the higher dose of 5 mg. It does not make valproate safe.

### Meenal wants a baby
:::widget decide
{"scene": "Meenal, 30, an IT engineer in Bengaluru, has bipolar disorder kept well on lithium for six years after two severe manic episodes. She and her husband want a baby. Her mother-in-law has told her to 'stop all tablets before trying'.", "ask": "What is the best plan?", "choices": [{"label": "Stop lithium now and try for a baby", "verdict": "harm", "outcome": "She relapses into mania in the first trimester, is admitted, and needs high-dose antipsychotics in pregnancy.", "why": "Stopping lithium, especially suddenly, carries a high relapse risk; relapse in pregnancy and after birth is dangerous."}, {"label": "Plan together: discuss the small heart risk with lithium against the high relapse risk without it; options include continuing lithium with folic acid, early fetal heart scanning and frequent levels, or a planned switch; arrange perinatal care and a written plan for delivery and the weeks after", "verdict": "best", "outcome": "She chooses to continue lithium. Levels are checked monthly, then weekly late in pregnancy. The dose is reduced at delivery and she is seen often after birth. She and the baby are well.", "why": "A planned, shared decision weighing both sets of risks, with close monitoring around delivery when lithium levels can surge, protects mother and baby."}, {"label": "Switch to valproate because it is 'easier to monitor'", "verdict": "harm", "outcome": "The pregnancy is exposed to the most teratogenic mood stabiliser.", "why": "Valproate is the option to avoid most in pregnancy."}]}
:::

### After the birth
The weeks after delivery carry the highest risk of relapse in a woman's life with bipolar disorder. The worst form is [[postpartum psychosis = a sudden, severe illness soon after birth, with confusion, false beliefs or very high or low mood]]. It is an emergency for mother and baby. So the plan is written **before** the birth: who watches, who helps at night, whom to call.

Breastfeeding is part of that plan.

- **Lithium** passes into milk. It is usually avoided, or used only under a specialist with blood tests for the baby.
- **Lamotrigine, carbamazepine** and most antipsychotics are usually possible. The baby is watched for sleepiness, poor feeding and rash.
- **Valproate** reaches milk only in small amounts, but the next pregnancy is the danger. Reliable contraception is a must.

:::recall
1. Which antipsychotics treat bipolar depression? || Quetiapine, lurasidone, cariprazine, lumateperone (and olanzapine with fluoxetine).
2. Which mood stabiliser is avoided in women who could become pregnant? || Valproate.
3. What happens to lithium levels after delivery? || They rise sharply.
4. Which mood stabiliser is avoided in kidney disease? || Lithium.
:::

:::mcq
Q: A man with bipolar disorder has obesity and diabetes. For maintenance, which is the least suitable?
- Lithium
- Lamotrigine
- Aripiprazole
- *Olanzapine
> Olanzapine raises weight and blood sugar, so it is the least suitable for him. Lithium can cause some weight gain but does not usually worsen sugar. Lamotrigine does not change weight. Aripiprazole has little effect on weight and sugar.
:::

# Part II · Anxiolytics and hypnotics

## 2.1 Benzodiazepines [core][beginner]
Mood stabilisers keep the long road steady. Now come the medicines that act tonight. Benzodiazepines calm within an hour, and for that reason they are given too often and for too long. You will meet people taking them in almost every OPD.

### How they work
You already know the [[brake -> stabilisers/0.2]]. Here is the same idea in the words of a textbook.

:::define Positive allosteric modulator
A medicine that sits at its own place on a receptor and makes the natural messenger work better there.
:::

Benzodiazepines are positive allosteric modulators of the GABA-A receptor. They sit between two of its pieces, the alpha and the gamma. When GABA lands, the chloride gate then opens **more often**. Without GABA they do nothing. That limit is why, taken alone, they are safer than the old [[barbiturates = older sedatives that can open the gate by themselves, so an overdose easily stops breathing]].

:::widget link
{"figure": "benzo-gabaa", "title": "The GABA-A receptor, labels hidden", "note": "Test yourself: where does GABA sit, where does the medicine sit, and what flows through the gate?", "with": {"quiz": true}}
:::

### One action, many uses
The brake works all over the nervous system, so one medicine has many effects.

{rows}
| Effect | Used for |
|---|---|
| Calms fear | Severe anxiety for a short time; a bridge while an SSRI starts to work |
| Brings sleep | Sleeplessness in a crisis, for a few nights |
| Stops fits | A fit that will not stop |
| Relaxes muscles | Painful spasm |
| Blurs memory | Before a medical procedure |
| Steadies withdrawal | [[Alcohol withdrawal -> substance/2.3]], with chlordiazepoxide, diazepam or lorazepam |

Three more uses belong to psychiatry: [[catatonia = a state in which a person may stop moving, speaking or responding, although awake]] (lorazepam), acute agitation, and [[akathisia = an unbearable inner restlessness, with an urge to keep moving]].

### The names on Indian prescriptions
What separates them is not the target. It is how long they stay.

{rows}
| Medicine and brands | Stays | Remember |
|---|---|---|
| Alprazolam (Alprax, Restyl, Trika) | Short | Strong rebound; the one most often misused |
| Lorazepam (Ativan, Larpose) | Short to medium | Safer for a weak liver; catatonia |
| Clonazepam (Rivotril, Lonazep, Petril) | Long | Panic, akathisia; very widely prescribed |
| Diazepam (Valium, Calmpose) | Long, with active products | Fits; the usual medicine for coming off |
| Chlordiazepoxide (Librium) | Long | Alcohol withdrawal |

Also know **etizolam** (Etizola, Etilaam). It acts at the same place, is common in India and carries the same risk of dependence.

### Same lock, different journeys
Compare the first and the last line on each side. They explain why one is a poor daily tablet and the other is a good way out.

:::widget compare
{"title": "Alprazolam and diazepam: same receptor, different journeys", "a": {"label": "Alprazolam", "points": ["Short half-life", "Fast calm, fast wear-off", "Rebound anxiety between doses", "Sharp withdrawal; strong misuse potential", "Hard to taper directly"], "summary": "Avoided for new prescriptions where possible."}, "b": {"label": "Diazepam", "points": ["Long half-life with active metabolites", "Smooth levels", "Gentle withdrawal", "Builds up in older people and in liver disease", "Used as the vehicle for tapering"], "summary": "Preferred for planned withdrawal regimens, with care in older adults."}, "caption": "The receptor action is the same; the half-life decides how dependence and withdrawal feel."}
:::

### What goes wrong
- **Tolerance and dependence**, which can begin within weeks. Misuse can follow.
- **Withdrawal** if the medicine is cut or stopped: anxiety, sleeplessness, shaking, sweating, sounds that seem too loud. After long use, a sudden stop can cause **fits**.
- **Dull thinking**: poor memory, slow reactions, road accidents.
- **Falls and broken hips** in older people.
- **The opposite effect** in some people: restless, angry or disinhibited. It is commoner in children, older adults and people with intellectual disability.

:::safety Breathing
With **alcohol**, **opioids** or **pregabalin**, or in lung disease and [[sleep apnoea = breathing that stops again and again during sleep, usually with loud snoring]], a benzodiazepine can stop breathing. Taken alone it is rarely fatal. If someone cannot be woken or breathes slowly, call 112 or 108. In hospital the team supports breathing first. **Flumazenil** can reverse the medicine. But it can set off fits in a dependent person or in a mixed overdose, above all with tricyclics.
:::

### The rules of a good prescription
:::define Good benzodiazepine prescribing
The lowest dose, for the shortest time, **2 to 4 weeks at most**, with the end date agreed on the first day.
:::

Tell the person about dependence **before** the first tablet, not after the third refill. "This is a crutch for a few weeks. We are starting the real treatment today as well." For anxiety, that treatment is an SSRI or [[therapy -> anxiety/3.1]]. Someone who has taken a benzodiazepine for months comes off it **gradually**.

### Doses and half-lives
These doses are for learning, not advice to take or change anything. Read the half-life first, because it tells you how the medicine will feel.

{rows}
| Medicine | Half-life | Doses |
|---|---|---|
| Lorazepam | ${medHalfLife("lorazepam")} | ${medDoses("lorazepam")} |
| Clonazepam | ${medHalfLife("clonazepam")} | ${medDoses("clonazepam")} |
| Diazepam | ${medHalfLife("diazepam")} | ${medDoses("diazepam")} |
| Alprazolam | ${medHalfLife("alprazolam")} | ${medDoses("alprazolam")} |
| Chlordiazepoxide | ${medHalfLife("chlordiazepoxide")} | ${medDoses("chlordiazepoxide")} |

The brand **Libotryp** is not plain chlordiazepoxide. It also holds amitriptyline, a tricyclic, so it is not used for alcohol withdrawal.

### Mrs Gupta sees people in her room
:::widget decide
{"scene": "Mrs Gupta, 79, in Lucknow, cannot sleep since her husband died. Her family doctor has given her promethazine at night, and a neighbour shared some alprazolam. She also takes oxybutynin for her bladder. Over two weeks she has become muddled, fell in the bathroom at night, and her daughter found her talking to people who are not there.", "ask": "What is your approach?", "choices": [{"label": "Add haloperidol for the hallucinations", "verdict": "harm", "outcome": "She becomes stiffer and falls again, fracturing her wrist.", "why": "This is delirium driven by sedative and anticholinergic burden. Another sedating drug adds to it."}, {"label": "Recognise delirium from stacked anticholinergic and sedative medicines: stop promethazine and oxybutynin, taper the alprazolam carefully rather than stopping it abruptly, check for infection, retention and sodium, and support her grief and sleep without tablets", "verdict": "best", "outcome": "Within a week her confusion clears. Grief counselling and a regular daily routine help her sleep.", "why": "Older people are very sensitive to anticholinergic drugs (promethazine, oxybutynin) and benzodiazepines; together they cause confusion, falls and delirium."}, {"label": "Switch her to zolpidem at night", "verdict": "harm", "outcome": "She sleepwalks, falls and is admitted.", "why": "Z-drugs carry similar risks of falls and confusion in older adults."}]}
:::

:::recall
1. How do benzodiazepines work? || Positive allosteric modulation of GABA-A, increasing chloride channel opening frequency.
2. Give five uses of benzodiazepines. || Short-term anxiety, insomnia, seizures, alcohol withdrawal, catatonia (also agitation, akathisia).
3. What is the usual maximum duration, and why? || A few weeks at most, because of tolerance and dependence.
4. What is the antidote, and its risk? || Flumazenil; it can trigger seizures in dependence or mixed overdose.
:::

:::mcq
Q: A 70-year-old on clonazepam for years has had two falls and is confused at night. Most likely contribution:
- None, benzodiazepines are safe at any age
- *Benzodiazepine sedation and poor balance
- Low mood, since clonazepam improves memory
- Dementia only, in an early stage
> Clonazepam slows reactions, weakens balance and clouds thinking, and an older body clears it slowly, so it fits the falls and the night-time confusion. "Benzodiazepines are safe at any age" is a common and costly belief. Clonazepam harms memory; it does not improve it. Dementia in an early stage may be present too, but you cannot say so until the medicine has been dealt with.
:::

## 2.2 Other anxiolytics and hypnotics [core][beginner]
If benzodiazepines are for a few weeks only, what else is there? Two new words help. An [[anxiolytic = a medicine that reduces anxiety]] calms fear. A [[hypnotic = a medicine that brings sleep]] brings sleep. Many medicines do one of these, and each has its own catch.

### Medicines for anxiety
For an anxiety disorder that lasts, **SSRIs and SNRIs** come first, as you saw in [[medicines for anxiety -> anxiety/3.2]]. They take weeks, but they treat the illness. The others fill gaps. Doses are for learning only.

{rows}
| Medicine | Usual dose | Fits | Catch |
|---|---|---|---|
| Buspirone (Buspin) | Start 5 mg two or three times a day; 30 to 60 mg a day | [[GAD = generalised anxiety disorder: constant, hard to control worry about many things]] | Takes weeks; no use in a panic attack |
| Pregabalin (Pregeb, Lyrica) | Start 75 mg twice a day; 150 to 600 mg a day | GAD | Misuse; dangerous with opioids; never stop suddenly |
| Propranolol (Ciplar, Inderal) | 10 to 20 mg an hour before | A single performance | **Not in asthma**; very dangerous in overdose |
| Hydroxyzine (Atarax) | 50 to 100 mg a day; 50 mg at most in older people | Short use | Sleepy; heart rhythm |

### Why buspirone disappoints at first
**Buspirone** does not touch GABA. It is a [[partial agonist = a medicine that switches a receptor on, but only part of the way]] at a serotonin receptor called 5-HT1A. Choose that key in the picture.

:::widget receptor
{"receptor": "5-HT1A", "title": "Buspirone: a partial key at the serotonin brake", "caption": "Pick Partial agonist. Buspirone acts at 5-HT1A receptors, not at GABA. It does not sedate or cause dependence. But it takes weeks to help and does nothing for a sudden panic attack, so someone who used to take a benzodiazepine often feels that it is not working."}
:::

So prepare the person. "You will not feel this tablet working tonight. We will judge it in four weeks."

### Z-drugs: not a safe version
**Zolpidem** (Nitrest, Zolfresh, Stilnoct) and **zopiclone** are called [[Z-drugs = sleeping tablets such as zolpidem that act on the same receptor as benzodiazepines]]. They look different, but they press the same brake. They bring sleep and do little for anxiety. Zolpidem is given as 5 mg in women and older people and 10 mg at most in men, for 2 to 4 weeks at most.

They also cause falls, confusion, poor driving the next morning and dependence.

:::safety Asleep, but acting
Some people walk, cook, eat or even **drive** while asleep, and remember nothing. This is a [[complex sleep behaviour = doing things such as walking, eating or driving while not fully awake, with no memory of it]]. It can happen after one tablet. The medicine is stopped and not given again.
:::

### Other medicines used for sleep
Each has a narrow place. None is a cure for sleeplessness.

{rows}
| Medicine | Place | Catch |
|---|---|---|
| Melatonin (Meloset) | Falling asleep too late, jet lag, older adults, some children with autism or ADHD | Small effect; timing matters |
| Orexin blockers: suvorexant, lemborexant, daridorexant | Block the brain's **wake** signal | Drowsy next day; not sold everywhere |
| Low-dose sedating antidepressants: mirtazapine, trazodone, doxepin | Sleeplessness with depression | Weight gain, dizziness |
| Promethazine (Phenergan) | A few nights | Hangover, dry mouth; **avoid in older people**, as it confuses |

Older people are told that promethazine is "only an allergy tablet". Mrs Gupta in the last section shows what it can do.

:::recall
1. Name a complex sleep behaviour linked to Z-drugs. || Sleepwalking or sleep-driving (also sleep-eating).
2. How do orexin antagonists work? || They block the brain's wake-promoting orexin signal.
3. Why does buspirone not help an acute panic attack? || It acts slowly at 5-HT1A, not at GABA-A.
4. Which anxiolytic has misuse potential with opioids? || Pregabalin.
:::

:::mcq
Q: A man with GAD wants something without dependence risk that he can take long-term. A reasonable option is:
- Alprazolam twice daily
- Zolpidem at night
- *Buspirone or an SSRI
- Diazepam when needed
> Buspirone or an SSRI can be taken for long periods without craving or dose creep, and both treat GAD. An SSRI is still reduced slowly when it ends. Alprazolam taken twice daily brings strong dependence. Zolpidem is a sleeping tablet, with dependence too. Diazepam stays longer, but regular use still leads to dependence.
:::

## 2.3 Treating insomnia properly [core][beginner]
You now know what each sleeping tablet costs. The better news is that the best treatment for long-lasting sleeplessness is not a tablet at all, and a psychologist can give it.

### When is it a disorder?
Everyone sleeps badly before an exam. That passes.

:::define Insomnia disorder
Trouble falling asleep, staying asleep or waking too early, on at least **3 nights a week for at least 3 months**, despite enough chance to sleep, with trouble in the day.
:::

The last two parts matter. A nurse with only five hours between shifts has too little **chance** to sleep. Someone who sleeps five hours and feels fresh has no disorder.

### Look for a cause first
A sleeping tablet can hide a treatable illness, or make it worse. Ask about:

- **Mood and worry**: low mood, anxiety, bad dreams. Early waking points towards depression.
- **Too little need for sleep**, with high energy. That is not insomnia. Think of [[mania -> bipolar/1.1]].
- **Breathing**: loud snoring, pauses, sleepiness in the day. This may be sleep apnoea, and sedatives are risky in it.
- **Legs** that must move in the evening: [[restless legs = an unpleasant urge to move the legs, worse at rest and at night]].
- **Pain, passing urine, shift work.**
- **Tea, coffee, alcohol, phone in bed, and other medicines.**

More on these is in [[sleep disorders -> more-disorders/2.3]].

### Why it goes on after the cause has gone
Savitri, 45, stopped sleeping when her father was dying. That was two years ago. She still lies awake. Follow the loop, and notice that every step from the third onward is something she does to **help** herself.

:::widget flow
{"title": "How short-term insomnia becomes long-term: the 3P model", "layout": "cycle", "nodes": [{"id": "i1", "label": "Predisposed: a tendency", "detail": "A worrier, a light sleeper, a family history of insomnia."}, {"id": "i2", "label": "Precipitated: a trigger", "detail": "An exam, a bereavement, a new baby, a night shift job: sleep breaks down."}, {"id": "i3", "label": "Perpetuated (kept going): more time in bed", "detail": "Going to bed early and lying in late to 'catch up' makes sleep shallow and broken."}, {"id": "i4", "label": "Perpetuated: worry and clock-watching", "detail": "'I'll never sleep' raises arousal; the bed becomes a place of struggle."}, {"id": "i5", "label": "Perpetuated: naps, caffeine, tablets", "detail": "Daytime naps and evening tablets or alcohol keep the cycle going."}, {"id": "i6", "label": "Insomnia keeps itself going", "detail": "The original cause has gone, but the habits and fears remain."}], "caption": "CBT-I targets the perpetuating loop, which is why it works long after the course ends, while tablets work only while taken."}
:::

This is called the **3P model**: predisposing, precipitating, perpetuating. The third P is the one you can treat today.

### CBT-I, the first choice
[[CBT-I = cognitive behavioural therapy for insomnia, a short treatment that changes the habits and worries that keep a person awake]] comes **before** medicines. It has five parts.

1. **Stimulus control.** The bed is only for sleep (and sex). If you are awake for about 20 minutes, get up and sit somewhere dull. Get up at the same time every day.
2. **Sleep restriction.** Stay in bed only as long as you really sleep. Widen this window as sleep improves.
3. **Sleep hygiene.** No caffeine after midday, little alcohol, a dark quiet room, daylight and movement in the day.
4. **Work on the worry.** "If I do not sleep 8 hours, I will fail." Is that true? What happened last time?
5. **Relaxation**, such as slow breathing.

Sleep hygiene alone is rarely enough. The first two parts do most of the work.

### Sleep restriction for Savitri
A sleep diary shows that she is in bed for 9 hours and asleep for about 5 and a half. So her time in bed is cut to 5 and a half hours: 12:30 to 6:00. For some days she is more tired. Then sleep becomes deep and unbroken, and the window grows by about 15 minutes a week.

:::safety Not for everyone
The window is never shorter than about 5 hours. Sleep restriction can trigger **mania** in bipolar disorder and **fits** in epilepsy, so in these it is not used without a specialist. Someone who drives or works with machines must know that the first weeks bring sleepiness.
:::

### Tablet or therapy?
Read each pair of lines. Which side looks better on night one? Which looks better after six months?

:::widget compare
{"title": "A sleeping tablet or CBT for insomnia?", "a": {"label": "A sleeping tablet", "points": ["Works from the first night", "Benefit fades as tolerance builds", "Morning hangover, falls and memory gaps, worse in older adults", "Rebound insomnia and dependence after regular use", "Nothing changes in the habits that keep insomnia going"], "summary": "Fast relief, short-lived benefit."}, "b": {"label": "CBT for insomnia", "points": ["Slower start; the first nights of sleep restriction feel worse", "Gains grow and last after treatment ends", "No hangover, no dependence", "Treats the perpetuating habits and worry directly", "Works in older adults and alongside depression or pain"], "summary": "Harder at first, better for the long run."}, "caption": "Tablets can bridge a crisis for a few nights; CBT for insomnia is the treatment that changes the course."}
:::

:::recall
1. Define insomnia disorder. || At least 3 nights a week for at least 3 months, with daytime impairment.
2. Name the five parts of CBT-I. || Stimulus control, sleep restriction, sleep hygiene, cognitive work, relaxation.
3. What keeps insomnia going in the 3P model? || Perpetuating factors: extra time in bed, worry, naps, caffeine, tablets.
:::

:::mcq
Q: A woman sleeps badly for 6 months, lies in bed for 10 hours awake, and naps in the afternoon. The first-line treatment is:
- Zolpidem nightly for some months, until the habit of sleep returns
- *CBT for insomnia: fixed wake time, sleep restriction, stimulus control
- A sedating antihistamine an hour before bed, on most nights
- Alcohol at bedtime in a small amount, so that she falls asleep sooner
> CBT for insomnia fits: ten hours in bed and an afternoon nap are exactly the habits it changes. Zolpidem nightly for some months brings tolerance, and the habit of sleep does not return. A sedating antihistamine before bed on most nights brings a hangover and soon works less. Alcohol at bedtime, even a small amount that makes her fall asleep sooner, breaks up the second half of the night.
:::

:::mcq
Q: Imran, 27, has slept three hours a night for six days. He is not tired, talks fast and has started two businesses this week. He asks you for sleep restriction. What do you do first?
- Begin sleep restriction tonight, with five hours allowed in bed
- Teach sleep hygiene and see him again after three or four weeks
- Suggest a sedating antihistamine from the chemist for some nights
- *Think of mania, ask about it, and arrange a psychiatric review now
> Little sleep without tiredness, with fast talk and new plans, points to mania and needs a review now. Sleep restriction can make mania worse. Sleep hygiene with a wait of weeks lets the episode grow. An antihistamine hides the sign and treats nothing.
:::

## 2.4 Stopping benzodiazepines safely [core][beginner]
Many people you meet are far past the "few weeks". A doctor began the tablet for "tension", nobody reviewed it, and eight years have passed. They are not weak and not to blame. They need a slow way out, and you can help them to walk it.

### What must never happen
:::trap "I threw the strip away"
Someone who takes large doses and stops suddenly can have **fits, confusion with hallucinations, and psychosis**. Willpower does not protect the brain. If a person has already stopped and is shaking, sweating or confused, they need a hospital now.
:::

Some people should come off the tablets **in hospital** from the start. These are people who take high doses, have had a fit before, or also use alcohol or other drugs.

### Changing to a long-acting one
Alprazolam falls sharply between doses, so every cut hurts. Diazepam falls gently. The picture opens on the fast one after the last dose. Slide the half-life to 40 hours and compare.

:::widget curve
{"kind": "half-life", "title": "Why switch alprazolam to diazepam before tapering", "caption": "With a short half-life, like alprazolam, the level drops steeply and the person feels it within hours. With a long one, like diazepam and its long-lived active product, the same cut lowers the level gently over days.", "halfLife": 12, "every": 8, "plan": "stop"}
:::

So the doctor often changes the short one to an equal dose of diazepam first. In older people and in liver disease diazepam builds up, so another plan may be safer.

### How much equals how much
These figures are rough. People differ, so the doctor watches for sleepiness after each change.

| Medicine | About equal to 10 mg diazepam |
|---|---|
| Alprazolam | 0.5 mg |
| Clonazepam | 0.5 mg |
| Lorazepam | 1 mg |
| Chlordiazepoxide | 25 mg |
| Zolpidem | 20 mg |

Notice how strong alprazolam is. Someone on "only 3 mg" is taking the equal of about 60 mg of diazepam.

### The plan, step by step
1. **Agree.** Explain why, and let the person set a pace they can manage. Say that symptoms during a taper are expected and pass.
2. **Change** a short-acting tablet to an equal dose of a long-acting one, one dose at a time.
3. **Reduce slowly**: about **5 to 10% of the current dose at a time, every 2 to 4 weeks**. Hold each step until it settles.
4. **Slow down at the end.** The last steps feel the biggest, so they are the smallest.
5. **If it is hard, pause.** Hold the dose. Try not to go back up.
6. **Support**: CBT for the anxiety and the sleep, and regular contact.

A taper after years of use takes **many months**. That is normal, not failure.

### Work out Ravi's taper
:::widget worked
{"title": "Converting alprazolam to diazepam", "steps": [{"q": "Ravi takes alprazolam 0.5 mg three times a day (1.5 mg a day). Using the table, what is his diazepam-equivalent dose?", "a": "0.5 mg alprazolam is about 10 mg diazepam, so 1.5 mg is about **30 mg diazepam** a day."}, {"q": "Do you switch all at once?", "a": "No. Swap one dose at a time over about a week, for example the night dose first (0.5 mg alprazolam to 10 mg diazepam), then the morning, then the afternoon."}, {"q": "How do you then reduce 30 mg diazepam?", "a": "By about 5 to 10% of the dose at a time: 1.5 to 3 mg at first, then steps of 1 mg or less from about 10 mg, and about 0.5 mg near the end. Each step is held for 2 to 4 weeks, until he settles. He pauses if withdrawal is hard."}, {"q": "Roughly how long might this take?", "a": "Many months, sometimes more than a year. A slow, steady taper that the person controls succeeds more often than a fast one."}], "yourTurn": [{"q": "A woman takes clonazepam 1 mg at night. What is the diazepam equivalent?", "a": "About 20 mg diazepam (0.5 mg clonazepam is about 10 mg). Clonazepam is already long-acting, so many people simply taper the clonazepam itself in small steps."}]}
:::

### Withdrawal, or the old illness?
Halfway down, the person says, "See, I am anxious again. I need it." Ask two questions.

- **When did it start?** Withdrawal comes within days of a cut and then fades. The old anxiety returns slowly, over weeks, and stays.
- **Is anything new?** Tingling, twitching, or light and sound that feel too strong point to withdrawal.

If it is withdrawal, hold the step and wait. If it is the old illness, treat the illness.

### The problem in India
Alprazolam, clonazepam and nitrazepam are easy to get and often misused, sometimes with opioids or codeine cough syrup. Many people buy them without a valid prescription, or repeat an old one for years.

Good care is simple: a clear diagnosis, a short course, a written end date and a review. When you take a history, ask "Do you take anything for sleep or tension?" People often do not count these as medicines.

:::recall
1. How much clonazepam roughly equals 10 mg diazepam? || 0.5 mg.
2. Why switch alprazolam to diazepam before tapering? || A long half-life gives smoother withdrawal.
3. How fast should a long-term benzodiazepine be reduced? || About 5 to 10% at a time, each step held until settled, slower at the end.
4. When is inpatient detoxification needed? || High doses, seizure history, alcohol or other drug use.
:::

:::mcq
Q: A man on alprazolam 3 mg a day for 4 years wants to stop. Which plan is safest?
- Stop today and use propranolol for shaking, since a daily dose of 3 mg is too low for danger
- *Switch gradually to an equal dose of diazepam, then reduce by about a tenth at a time, step by step
- Halve the dose every week, so that he is free of it within a month or a little longer
- Swap to zolpidem on the same day, since it works on another receptor and can be stopped at once
> A gradual change to diazepam and then small cuts of about a tenth let his brain adjust step by step. To stop today, even with propranolol, can cause fits after four years, and 3 mg is not a low dose. To halve the dose every week so that he is free of it within a month is far too fast. To swap to zolpidem on the same day changes nothing: it works on the same receptor and cannot be stopped at once either.
:::

:::mcq
Q: Gita, 61, is cutting down diazepam. Three days after the last cut she feels tingling, and sounds seem too loud. She never had these before. Which plan fits best?
- Return to her first dose for good, because her anxiety is back
- *Hold this dose, explain withdrawal, and wait until it settles
- Make the next cut early, so that the bad time is over sooner
- Stop all of it now, since the tablets are clearly harming her
> New signs within days of a cut are withdrawal, so she holds this dose until they settle. It is not her old anxiety, so going back for good is not needed. An early cut adds withdrawal to withdrawal. To stop all of it now can cause fits.
:::

## 2.5 Level check · Beginner [beginner]
Twelve or more right out of fifteen (80%) opens the Advanced level.

:::mcq
Q: The usual maintenance lithium level is about:
- 0.1 to 0.3 mmol/L
- *0.6 to 0.8 mmol/L
- 1.5 to 2.0 mmol/L
- 3 to 4 mmol/L
> 0.6 to 0.8 is the usual band for prevention. 0.1 to 0.3 is too low to protect. 1.5 to 2.0 is poisonous. 3 to 4 is life-threatening.

Q: A lithium level is taken:
- Two hours after the morning dose
- *About 12 hours after the last dose
- At any time, with food or without
- Only when toxic signs appear
> The bands hold only for a sample about 12 hours after the last dose. Two hours after the dose reads falsely high. At any time gives a number nobody can interpret. Only when toxic signs show in the person is too late, since the test is there to prevent that.

Q: Which is NOT a cause of a rising lithium level?
- Taking a thiazide water tablet
- Diarrhoea for two or three days
- Regular ibuprofen for back pain
- *Drinking more water in summer
> Drinking more water in summer protects. A thiazide water tablet makes the kidneys hold on to lithium. Diarrhoea for some days does the same, and so does regular ibuprofen for pain.

Q: Coarse tremor, vomiting and slurred speech on lithium suggest:
- Usual side effects
- *Toxicity
- Hypothyroidism
- Mania
> Coarse tremor, vomiting and slurred speech are toxicity, a same-day emergency. The usual side effect is a fine tremor. Hypothyroidism is slow, with tiredness and cold. Mania brings energy, not an unsteady tongue.

Q: Lithium-induced hypothyroidism is usually managed by:
- Stopping lithium
- *Adding thyroxine
- Adding carbimazole
- Raising lithium
> Thyroxine is added and lithium goes on. Stopping lithium risks a relapse for a problem that is easy to treat. Carbimazole is for an overactive thyroid. Raising lithium would make it worse.

Q: Valproate is avoided in women who could become pregnant mainly because of:
- Weight gain and a higher risk of diabetes in her
- *Birth defects and lower IQ and autism in the child
- Hair loss that does not grow back in most women
- Low sodium with confusion in the first weeks
> The gravest harm is to an unborn child: birth defects, lower IQ and autism. Weight gain and a higher risk of diabetes happen, but they are not the main reason. Hair loss happens too, and it often grows back. Low sodium with confusion in the first weeks belongs to carbamazepine and oxcarbazepine.

Q: Carbamazepine lowers the level of the combined pill because it:
- Blocks absorption
- *Induces liver enzymes
- Is a diuretic
- Binds the hormone
> It induces liver enzymes, which clear the hormones faster. It does not block absorption. It is not a diuretic. It does not bind the hormone.

Q: HLA-B*1502 testing before carbamazepine reduces the risk of:
- A fall in white cells
- *Stevens-Johnson syndrome
- Sudden liver failure
- Rapid weight gain
> People with this gene type are at high risk of Stevens-Johnson syndrome. A fall in white cells is watched for with blood counts. Liver failure is watched for with liver tests. Weight gain has nothing to do with it.

Q: Lamotrigine's dose must be built up slowly to reduce:
- Weight gain
- *Serious rash
- Hand tremor
- Great thirst
> A slow climb lowers the risk of a serious rash. Weight gain is not a problem with lamotrigine. Hand tremor belongs to lithium. Great thirst belongs to lithium too.

Q: Adding valproate to lamotrigine:
- Lowers lamotrigine levels by half
- *Roughly doubles lamotrigine levels
- Has no effect on lamotrigine
- Causes serotonin syndrome
> Valproate slows the clearing of lamotrigine, so its level roughly doubles and the dose is halved. It does not lower it; carbamazepine does. "No effect" is dangerous here. Serotonin syndrome is not involved.

Q: Which antipsychotic treats bipolar depression but not mania?
- Haloperidol
- Risperidone
- *Lurasidone
- Aripiprazole
> Lurasidone works in bipolar depression but is not used for mania. Haloperidol, risperidone and aripiprazole treat mania and do not treat bipolar depression.

Q: The usual maximum length of a benzodiazepine course for anxiety or insomnia is:
- A single night only
- *A few weeks at most
- About six months
- Lifelong, if needed
> A few weeks at most, because dependence can begin within weeks. A single night is shorter than is often needed in a crisis. About six months leads to dependence. Lifelong use does too.

Q: Which benzodiazepine is most associated with rebound anxiety and misuse?
- Diazepam
- Chlordiazepoxide
- *Alprazolam
- Clonazepam
> Alprazolam is strong and short acting, so fear returns between doses. Diazepam, chlordiazepoxide and clonazepam all leave more slowly.

Q: First-line treatment for chronic insomnia is:
- Zolpidem nightly
- *CBT for insomnia
- Promethazine
- Alcohol at night
> CBT for insomnia treats what keeps the problem going. Zolpidem helps only while it is taken. Promethazine brings a hangover and confuses older people. Alcohol breaks up sleep.

Q: About how much diazepam equals alprazolam 0.5 mg?
- 1 mg
- 5 mg
- *10 mg
- 50 mg
> 0.5 mg of alprazolam equals about 10 mg of diazepam. 1 mg and 5 mg are too little, so withdrawal could follow the change. 50 mg is far too much and could be dangerous.
:::
`;

export const text = p1 + advanced + examZone;
