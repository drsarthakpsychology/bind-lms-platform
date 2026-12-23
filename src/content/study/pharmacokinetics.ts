import { act } from "@/lib/study/activities";
import type { ModuleMeta } from "@/lib/study/types";
import { advanced } from "./pharmacokinetics-2";
import { examZone } from "./pharmacokinetics-3";

export const meta: ModuleMeta = {
  id: "pharmacokinetics",
  num: 52,
  title: "How medicines move and act",
  emoji: "🧪",
  tagline: "From a tablet's journey and a receptor's lock, to half-life maths, the liver's enzymes, levels and loading doses, to receptor theory and the genes that change every dose",
  when: "Psychopharmacology",
  outcomes: [
    "Explain in plain words how a medicine is absorbed, carried, changed and removed, and how it acts on a receptor",
    "Use bioavailability, first pass, protein binding, the blood-brain barrier and CYP enzymes to predict levels and interactions",
    "Calculate half-life, steady state, loading and maintenance doses, and interpret therapeutic drug monitoring",
    "Adjust thinking for children, older adults, pregnancy, liver and kidney disease, smoking and obesity",
    "Explain receptor theory (affinity, efficacy, potency, partial and inverse agonism, allosteric modulation, spare receptors), non-linear kinetics and pharmacogenomics at postgraduate depth",
  ],
  writeTask:
    "On paper, from memory: the four ADME stages with one psychiatric example each; the half-life formula and the steady-state rule with a worked example; a table of the main CYP enzymes with two substrates, one inhibitor and one inducer each; how pregnancy, old age, liver disease and kidney disease change kinetics; the definitions of affinity, efficacy, potency and therapeutic index with a sketched dose-response curve; and the four metaboliser types with one clinical consequence each. Then check and correct in red.",
  activities: [
    act.coach("pharmacology", "Coach: pharmacology", "The medicines and effects you confuse."),
    act.lesson("ad-1", "Quiz: classes and timing", "Apply half-life and onset to real medicines."),
    act.detective("Clinic detective", "Guess the medicine from its clues."),
  ],
};

const p1 = String.raw`

# Part 0 · Starting: a medicine's journey and its lock

## 0.1 Two questions: what the body does to a medicine, and what the medicine does to the body [core][starting]
Two patients take the same tablet. One gets well. The other feels nothing, or falls asleep at work. To understand why, you need only two questions, and this whole topic grows out of them.

### Two questions
- **What does the body do to the medicine?** How does it get in, where does it go, how is it changed, how does it leave? This is [[pharmacokinetics = the study of what the body does to a medicine]]. "Kinetics" means movement.
- **What does the medicine do to the body?** Which target does it fit, and what follows? This is [[pharmacodynamics = the study of what a medicine does to the body]]. "Dynamics" means power.

Think of a guest at a wedding. The first question is how the guest gets in, how far into the hall they come and when they leave. The second is what they do once they are inside.

### Four stages of the journey
Remember them as **ADME**.

1. **Absorption**: the medicine gets into the blood.
2. **Distribution**: the blood carries it around the body.
3. **Metabolism**: the liver changes it into other forms.
4. **Excretion**: the kidneys, or the bile, take it out.

Follow one capsule of fluoxetine through all four. The stops at the liver and at the end explain why it is so forgiving when a dose is missed.

:::widget journey
{"drug": "fluoxetine", "target": "serotonin transporters (SERT) on serotonin nerve endings and raphe cell bodies", "routes": ["oral"], "notes": {"mouth": "Absorption begins: a fluoxetine capsule is swallowed.", "gut": "The capsule dissolves and fluoxetine passes through the gut wall. Food slows this a little but does not reduce the total amount absorbed.", "liver": "Metabolism begins on the first pass. The liver enzyme CYP2D6 turns fluoxetine into norfluoxetine, which also blocks SERT and lasts even longer. Fluoxetine also blocks CYP2D6 itself, so it slows the clearance of other medicines.", "blood": "Distribution: fluoxetine is very fat-soluble and spreads widely into body tissues. Only a small part stays free in the blood.", "bbb": "It crosses the blood-brain barrier easily because it is small and fat-soluble.", "out": "Excretion: the kidneys remove the water-soluble leftovers. Because fluoxetine and norfluoxetine leave so slowly, a single missed dose barely matters and the drug lingers for weeks after stopping."}, "caption": "Which stops explain why fluoxetine causes so few withdrawal symptoms?"}
:::

### The two side by side
When something goes wrong, first decide which question it belongs to. The repair is different.

{compare}
| Question | Pharmacokinetics | Pharmacodynamics |
|---|---|---|
| Asks | What the body does to the medicine | What the medicine does to the body |
| Key ideas | ADME, half-life, blood level | Target, strength, side effects |
| Typical problem | The level is too low or too high | The level is right, the effect is wrong |
| Typical repair | Change the dose or the timing; remove what disturbs it | Change the medicine |

### An example of each
Meena starts smoking again, and her olanzapine works less well. Smoke makes her liver clear it faster, so the **level** has fallen. That is kinetics.

Arun takes mirtazapine and sleeps until ten. His level is normal. The medicine blocks histamine, and that makes people sleepy. That is dynamics.

Now sort the cards. Ask of each: who is acting, the body or the medicine?

:::widget sort
{"prompt": "Pharmacokinetics or pharmacodynamics?", "buckets": ["Pharmacokinetics (the body acts on the drug)", "Pharmacodynamics (the drug acts on the body)"], "items": [{"text": "Smoking lowers olanzapine levels", "bucket": 0}, {"text": "Mirtazapine blocks histamine receptors and causes sleepiness", "bucket": 1}, {"text": "Lithium is removed by the kidneys", "bucket": 0}, {"text": "Aripiprazole turns D2 receptors partly on", "bucket": 1}, {"text": "Lorazepam is preferred in liver disease", "bucket": 0, "why": "Its simple route out does not need the liver's CYP enzymes."}, {"text": "Higher doses of an SSRI add more side effects than benefit", "bucket": 1}, {"text": "A depot injection releases drug slowly for weeks", "bucket": 0}]}
:::

:::safety Why this is not only theory
Someone in hospital stops smoking overnight. If he takes **clozapine**, its level can rise to a dangerous height within days, without any change in dose. Always tell the doctor when a person on clozapine or olanzapine stops or starts smoking.
:::

:::recall
1. What does pharmacokinetics study? || What the body does to a medicine: absorption, distribution, metabolism, excretion.
2. What does pharmacodynamics study? || What the medicine does to the body: its targets and effects.
3. Expand ADME. || Absorption, distribution, metabolism, excretion.
:::

:::mcq
Q: A patient's olanzapine level falls after she starts smoking again. This is a problem of:
- Pharmacodynamics
- *Pharmacokinetics
- Receptor theory
- Placebo response
> Smoke makes the liver clear olanzapine faster, so the body has changed the level: pharmacokinetics. Pharmacodynamics would be a change in what olanzapine does at its target. Receptor theory is part of that second question. A placebo response is an effect of expecting help, not a change in level.
:::

## 0.2 Getting in: routes and absorption [core][starting]
The first stage is getting in. The door you choose decides three things: how fast the medicine acts, how much of it reaches the blood, and how steady the level stays.

### The toll at the liver
A swallowed tablet does not go straight to the brain. Blood from the gut goes to the **liver** first, and the liver destroys a part of many medicines on the way. This loss is called the [[first pass = the part of a swallowed medicine destroyed by the gut wall and liver before it can reach the body]].

It is like a toll gate on a highway. Any road that goes round the liver saves the toll. That is why a dose by mouth is often larger than the same medicine by injection.

### One medicine, three doors
Switch between the three routes of haloperidol. Watch which one meets the liver first, and which one lasts for weeks.

:::widget journey
{"drug": "haloperidol", "target": "dopamine D2 receptors in the striatum", "routes": ["oral", "iv", "depot"], "notes": {"mouth": "Haloperidol tablets or liquid are swallowed.", "gut": "Most of the dose is absorbed over a few hours.", "liver": "On the first pass the liver removes about a third, so tablets need a higher dose than an injection for the same blood level.", "vein": "Into a vein (used only with heart monitoring, because of QT risk): the whole dose reaches the blood at once and acts within minutes.", "muscle": "Haloperidol decanoate, an oily depot, is injected deep into the buttock muscle once a month.", "slow": "The oil releases haloperidol slowly over weeks: no daily peaks and troughs.", "blood": "Haloperidol is mostly bound to blood proteins; only the free part moves on.", "out": "The liver (CYP2D6 and CYP3A4) changes it, and the kidneys and bile remove the products."}, "caption": "Switch between Tablet, Into a vein and Depot injection. Which route would you choose for a night of severe agitation, and which for someone who forgets tablets?"}
:::

### Doors that meet the liver first
Only two common ways pay the full toll. Both go through the gut.

| Route | Speed | Example |
|---|---|---|
| Tablet or capsule | Slow to medium | Most medicines |
| Melt tablet on the tongue | Like a tablet, since most of it is swallowed | Olanzapine melt |

A melt tablet is useful when someone hides tablets in the cheek or cannot swallow well. It is **not** a faster medicine. Students often get this wrong.

### Doors that go round the liver
Look at the speed column. The same trick, going round the liver, can be used for minutes or for weeks.

{rows}
| Route | Speed | Example |
|---|---|---|
| Under the tongue, or inside the cheek | Fast | Asenapine, buprenorphine, midazolam for a fit |
| Spray in the nose | Fast | Esketamine, midazolam |
| Skin patch | Slow and steady | Rivastigmine, nicotine |
| Into a muscle | Fast | Lorazepam, haloperidol with promethazine |
| Into a vein | Fastest | Lorazepam for a long fit |
| [[Depot = an injection into a muscle that releases the medicine slowly over weeks]] | Very slow and steady | Paliperidone palmitate |

### Fast is not always better
Read the last line on each side. It is the reason an injection is never "just quicker".

:::widget compare
{"title": "One medicine, two routes", "a": {"label": "Swallowed tablet", "points": ["Absorbed through the gut over hours", "Passes the liver first, losing part of the dose", "Peak level after some hours", "Easy to take at home", "Easy to stop if side effects appear"], "summary": "Slower and less complete, but simple and reversible."}, "b": {"label": "Injection into a vein", "points": ["Straight into the blood", "No first-pass loss: the whole dose arrives", "Peak level within minutes", "Needs trained staff and monitoring", "Cannot be taken back once given"], "summary": "Fast and complete, for emergencies, with closer watching."}, "caption": "The medicine is the same; only the journey differs."}
:::

A person who refuses tablets may ask for "the injection that works for a month". That is a fair wish, and you can read about it in [[long-acting injections -> antipsychotics/3.2]].

:::recall
1. Name four routes that avoid the liver's first pass. || Under the tongue, nasal, skin patch, injection (muscle, vein, depot).
2. Why are oral doses often higher than injected doses? || Part of an oral dose is lost on the first pass through the liver.
3. Which route acts fastest? || Into a vein.
:::

:::mcq
Q: Why is esketamine given as a nasal spray rather than a tablet?
- It tastes bad, and many people with depression would stop taking a bitter tablet after a few days of treatment
- *Swallowed, much of it would be destroyed on its first pass through the liver; the nose route avoids this and acts fast
- Nasal sprays have no side effects, while a tablet of the same medicine would raise blood pressure and cause dizziness
- It cannot cross the blood-brain barrier, so it has to travel along the nerves of the nose to get to the brain
> Swallowed, most of it is destroyed on the first pass; the nose goes round the liver and acts fast. It does taste bad to many people, but a bitter tablet is not the reason. Nasal sprays do have side effects, such as a rise in blood pressure with esketamine. It does cross the blood-brain barrier from the blood, so it does not have to travel along nerves to get to the brain.
:::

## 0.3 Half-life in plain words [core][starting]
The medicine is in the blood. How long will it stay? One number answers this, and it is the most useful number in the whole topic.

### Half goes, then half of the rest
The [[half-life = the time it takes for the level of a medicine in the blood to fall by half]] works like this. Say the level is 100 and the half-life is one day. After one day, 50 is left. After two days, 25. After three, 12 and a half. It never loses the same **amount** each day. It loses the same **share**.

How many half-lives until almost nothing is left?

:::widget guess
{"prompt": "After stopping a medicine, about how many half-lives until it has nearly all gone (about 97% removed)?", "min": 1, "max": 10, "unit": "half-lives", "answer": [5, 5], "reveal": "About 5. After 1 half-life half is left, then a quarter, an eighth, a sixteenth, and after 5 about a thirty-second (3%). The same rule says a regularly taken medicine reaches a steady level after about 4 to 5 half-lives.", "clinician": "Fraction remaining after n half-lives = 0.5 to the power n. Steady state reached to about 97% after 5 half-lives. This holds for first-order (linear) kinetics only."}
:::

### Doses pile up, then settle
Now take a tablet every day. The second dose lands on what is left of the first. So the level climbs, until the amount coming in equals the amount going out. That settled level is the [[steady state = the point at which the amount taken each day equals the amount leaving the body]].

It takes about **4 to 5 half-lives**. Play with the slider and watch how a long half-life makes a smooth line, but a slow start.

:::widget curve
{"kind": "half-life", "title": "Watch doses stack up to a steady level", "caption": "With a dose every day, the level climbs and settles after about 4 to 5 half-lives. A short half-life gives spiky levels; a long one gives smooth levels that take longer to settle and longer to leave."}
:::

### What the number tells you
A patient never asks for a half-life. They ask, "How many times a day?", "When will it work fully?" and "What if I forget one?" The number answers all three.

{rows}
| Medicine | Half-life, roughly | What it means |
|---|---|---|
| Alprazolam | Hours | Wears off between doses; withdrawal starts fast |
| Venlafaxine | Hours | A missed dose is felt within a day |
| Sertraline, escitalopram | About a day | Once a day; steady in about a week |
| Lithium | About a day, longer in older adults | Level checked 5 to 7 days after a change |
| Aripiprazole | About 3 days | Steady after about two weeks |
| Fluoxetine and its active product | Days to weeks | Fades by itself; stays for weeks |

### Do it in your head
:::widget worked
{"title": "Half-life in your head", "steps": [{"q": "A medicine has a half-life of 12 hours. Starting from 100 units, how much is left after one day?", "a": "One day is two half-lives: 100, then 50, then **25 units**."}, {"q": "Taken every day, about how long until it reaches steady level?", "a": "4 to 5 half-lives: about **2 to 2.5 days**."}, {"q": "If a medicine's half-life is 7 days, how long until it is steady?", "a": "4 to 5 half-lives: about a month. This is why changes to slow medicines take a long time to show."}], "yourTurn": [{"q": "A medicine with a half-life of 2 days is stopped. Roughly when is it washed out?", "a": "About 5 half-lives: around 10 days."}]}
:::

### One dose, drawn as a curve
A steady level and a full effect are not the same thing. Sertraline is steady in a week, yet mood takes several weeks, because the **brain** must adapt.

In the picture, find the peak, and then the point where the level has fallen to half of it.

:::widget figure
{"id": "pk-single-dose"}
:::

:::trap "I feel fine, so I can stop"
A person who stops a short half-life medicine can feel ill within a day or two: dizzy, anxious, sleepless. With alprazolam a sudden stop can even cause fits. Nobody should stop a daily medicine for the mind without a plan made with the doctor.
:::

:::recall
1. Define half-life. || The time for the blood level to fall by half.
2. How many half-lives to reach steady state, or to wash out? || About 4 to 5.
3. Why do short half-life medicines cause more withdrawal? || Levels fall quickly after a missed or stopped dose.
:::

:::mcq
Q: Medicine A has a half-life of 6 hours, medicine B of 6 days. Which is TRUE?
- A takes longer to reach steady state and to wash out
- *B takes longer to reach steady state and to wash out
- Both settle after one dose and wash out in a day
- Half-life affects only side effects, not timing
> Both need 4 to 5 half-lives, so B, with 6 days, takes about a month to settle and to wash out. A needs only about a day, so it does not take longer. Neither settles after one dose. Half-life affects the level, the timing and the withdrawal, not only side effects.
:::

:::mcq
Q: Joseph, 45, started sertraline six days ago. Its half-life is about a day. He says, "The level must be steady by now, so if I feel no better it has failed." What is the best answer?
- "You are right, a steady level with no benefit means it has failed"
- "The level needs about two more months before it becomes steady"
- *"The level is nearly steady, but your brain still needs weeks to adapt"
- "Take a double dose for some days, to make the level steady sooner"
> The level settles in about 4 to 5 half-lives, but the brain takes weeks to adapt, so it is too early to judge. A steady level without benefit after six days is not failure. Two months is far too long for a half-life of a day. A double dose does not bring the steady state sooner and adds side effects.
:::

## 0.4 Receptors, doses and the shape of a response [core][starting]
Getting there is half the story. Now the second question: what does the medicine do when it arrives?

### Four kinds of target
Most medicines for the mind act on one of these.

- A [[receptor = a protein on a cell that a messenger or medicine fits, like a lock and its key]].
- A **pump**, which takes a messenger back into the cell that sent it. SSRIs block one.
- An [[enzyme = a protein that speeds up one chemical step in the body]]. Lithium slows two of them.
- An [[ion channel = a tiny gate in the cell wall that lets charged particles through]]. Lamotrigine holds one shut.

Where these sit in the gap between two nerve cells is shown in [[the synapse -> antidepressants/0.2]].

### Four things a key can do
A receptor is a lock, and the body's own messenger is its key. A medicine is a copied key. It can do four things. Try them all and watch the signal.

:::widget receptor
{"receptor": "a receptor", "title": "Four ways a medicine can sit in a lock", "caption": "A full agonist turns the lock fully. A partial agonist turns it part way. An antagonist sits in the lock and turns nothing, but blocks the real key. An inverse agonist turns it backwards, below its resting activity. Every psychiatric medicine you will meet fits one of these, at one or more receptors."}
:::

- [[Agonist = a medicine that switches a receptor on]]: turns the lock fully.
- [[Partial agonist = a medicine that switches a receptor on, but only part of the way]]: turns it part of the way.
- [[Antagonist = a medicine that sits in a receptor and blocks it without switching it on]]: sits there and keeps the real key out.
- [[Inverse agonist = a medicine that pushes a receptor below its resting activity]]: turns the lock a little backwards.

### Potency: how much you need
Haloperidol works in a few milligrams. Chlorpromazine needs hundreds. So haloperidol is more [[potent = needing only a small amount to have an effect]].

Families hear "only 5 mg" and think it is a weak medicine. Or they hear "300 mg" and are afraid. Milligrams cannot be compared between two medicines. Potency tells you about the **dose**, not about how good the medicine is.

### Efficacy: how far it can go
[[Efficacy = the biggest effect a medicine can produce, however much is given]] is about the ceiling. Buprenorphine is a partial agonist. However much is given, it cannot press the opioid receptor as fully as morphine.

In the curve, potency moves the line left or right. Efficacy sets how high it goes.

:::widget curve
{"kind": "dose-response", "title": "Potency moves the curve; efficacy sets its height", "caption": "Two medicines can be equally effective but very different in milligrams.", "show": "potency"}
:::

### Potency or efficacy?
Sort the cards. If a card talks about milligrams, it is about potency. If it talks about how far the effect can go, it is about efficacy.

:::widget sort
{"prompt": "Potency or efficacy?", "buckets": ["About potency (how much is needed)", "About efficacy (how big the maximum effect is)"], "items": [{"text": "Haloperidol 5 mg works like chlorpromazine 250 mg", "bucket": 0}, {"text": "Buprenorphine, a partial agonist, cannot produce as much opioid effect as morphine however much is given", "bucket": 1}, {"text": "Clozapine helps people when other antipsychotics fail", "bucket": 1, "why": "That is greater clinical efficacy in a particular group."}, {"text": "Lorazepam 1 mg is about diazepam 10 mg", "bucket": 0}, {"text": "Aripiprazole turns D2 only part way on", "bucket": 1}]}
:::

### When a half-turned key helps
A partial agonist can look like a weak medicine. In truth it can do two opposite things. Where there is too much messenger, it takes the place of the stronger key and **lowers** the signal. Where there is too little, it **raises** it.

:::widget figure
{"id": "partial-agonist"}
:::

Aripiprazole works in this way on dopamine. You will find it again in [[partial agonists -> antipsychotics/5.2]].

:::recall
1. Name four kinds of drug target. || Receptors, transporters (pumps), enzymes, ion channels.
2. Define potency. || How much drug is needed for a given effect.
3. Define efficacy. || The maximum effect a drug can produce.
4. Which has lower efficacy: a full or a partial agonist? || A partial agonist.
:::

:::mcq
Q: Drug X needs 2 mg and drug Y needs 200 mg for the same antipsychotic effect, and both reach the same maximum benefit. Which is TRUE?
- X is more effective; their potency is similar
- *X is more potent; their efficacy is similar
- Y is more potent; X is more effective
- Y is more effective; X has fewer uses
> X needs far fewer milligrams, so it is more potent; both reach the same maximum, so their efficacy is similar. X is not more effective, since the ceiling is the same. Y is less potent, because it needs more. Y is not more effective, whatever uses X has, and however large its dose looks.
:::

## 0.5 Level check · Starting [starting]
Twelve or more right out of fifteen (80%) opens the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: Pharmacokinetics is the study of:
- What a drug does to the body
- *What the body does to a drug
- How drugs are invented
- Drug prices
> Pharmacokinetics is what the body does to the drug. What a drug does to the body is pharmacodynamics. How drugs are invented is drug development. Prices have nothing to do with it.

Q: The "M" in ADME stands for:
- Movement
- *Metabolism
- Mood change
- Membrane
> M is for metabolism, the changing of a medicine, mostly in the liver. Movement is what "kinetics" means, but it is not the M. A mood change is an effect of a medicine, not a stage. Membrane is not a stage either.

Q: Which route gives the fastest effect?
- Tablet
- Skin patch
- *Into a vein
- Depot injection
> Into a vein, the medicine is in the blood at once. A tablet must first be absorbed. A skin patch and a depot injection are slow on purpose.

Q: The first-pass effect means:
- A drug works on the first day and then loses a part of its effect each week
- *Part of a swallowed dose is broken down by the liver before reaching the body
- The first dose is always the biggest, so the body has to get used to the drug
- The kidneys remove the drug first, before the liver has had any time to act
> Part of a swallowed dose is broken down by the liver before it reaches the body. It is not that a drug works on the first day and loses its effect later. It does not mean that the first dose is always the biggest or that the body must get used to it. The kidneys do not remove the drug first; they come last, after the liver has had time to act.

Q: Which route avoids the first pass?
- Coated tablet
- *Nasal spray
- Capsule
- Oral syrup
> A nasal spray passes into the blood through the lining of the nose. A tablet, a capsule and a syrup are all swallowed, so they meet the liver first.

Q: A medicine has a half-life of 1 day. After 3 days without a dose, what fraction is left?
- Half
- A quarter
- *An eighth
- None
> Three days are three half-lives: half, a quarter, an eighth. Half is left after one day. A quarter is left after two. None is wrong, because a little always remains.

Q: Steady state is reached after about:
- 1 half-life
- *4 to 5 half-lives
- 20 half-lives
- One week always
> It takes about 4 to 5 half-lives. After 1 half-life the level is only half way there. 20 is far too many. One week is right only for a medicine with a half-life of about a day and a half.

Q: Short half-life medicines tend to cause:
- No withdrawal, even after a year of use
- *Faster and stronger withdrawal when stopped
- Longer build-up with each new dose
- More weight gain than the long ones
> The level falls quickly, so withdrawal is faster and stronger. No withdrawal is wrong. Longer build-up belongs to a long half-life. Weight gain does not depend on half-life.

Q: A full agonist:
- Blocks a receptor
- *Switches a receptor fully on
- Switches it part way on
- Lowers it below resting
> A full agonist switches the receptor fully on, like the body's own messenger. To block is what an antagonist does. Part way on is a partial agonist. Below resting is an inverse agonist.

Q: An inverse agonist:
- Turns the receptor on as far as it will go
- Sits on the receptor and has no effect at all
- *Pushes the receptor below its resting activity
- Destroys the receptor so it cannot be used
> An inverse agonist pushes the receptor below its resting activity. To turn it on as far as it will go is a full agonist. To sit there and have no effect is an antagonist. No medicine here destroys the receptor or stops it from being used again.

Q: Potency describes:
- The maximum possible effect of a drug
- *How much drug is needed for an effect
- How long the drug lasts in the body
- How safe it is in an overdose
> Potency is how much is needed for an effect. The maximum possible effect is efficacy. How long it lasts is half-life. How safe it is depends on the gap between help and harm.

Q: Efficacy describes:
- The milligram dose of the usual tablet
- *The maximum effect a drug can produce
- How long half of the drug stays there
- The price of the drug for one month
> Efficacy is the maximum effect. The milligram dose is about potency. How long half of it stays is the half-life. The price of the drug for a month is not a property of the medicine's action.

Q: Which drug is mainly removed by the kidneys without liver metabolism?
- Fluoxetine
- *Lithium
- Diazepam
- Olanzapine
> Lithium is a simple salt that the kidneys remove unchanged. Fluoxetine, diazepam and olanzapine are all changed by the liver first.

Q: Why is a depot injection useful?
- It acts in seconds, so it helps in a sudden crisis
- *It releases drug slowly for weeks, covering missed tablets
- It has no side effects, since it goes around the gut
- It avoids the brain and works only on the body
> A depot releases the medicine slowly for weeks, so a forgotten tablet does not matter. It does not act in seconds, so it is no help in a crisis. It has the same side effects as the tablets, though it goes around the gut. It does not avoid the brain; it must work there.

Q: Which is a pharmacodynamic statement?
- Smoking lowers clozapine levels by inducing an enzyme
- Lithium is removed by the kidneys, not by the liver
- *Mirtazapine blocks histamine receptors, causing sleepiness
- Fluoxetine has a long half-life and leaves slowly
> Blocking histamine receptors is something the medicine does to the body. Smoking lowers clozapine levels through an enzyme, which is about what the body does to the medicine. Lithium and the kidneys that remove it are the same kind of statement. So is the long half-life of fluoxetine.
:::

# Part I · Beginner: the numbers behind the journey

## 1.1 Absorption, bioavailability and the first pass [core][beginner]
You know that a swallowed medicine loses a part on the way. Now give that loss a number, and learn what makes it bigger or smaller.

### The share that arrives
:::define Bioavailability
The share of a dose that reaches the general blood flow unchanged.
:::

It is written **F**. A medicine given into a vein has an F of 100%, because nothing is lost. If you swallow 100 mg and 60 mg arrive, F is 60%.

Three things make it smaller.

- The tablet does not dissolve or pass through the gut wall well.
- The gut wall itself breaks some down, or pumps it back. The pump is called [[P-glycoprotein = a pump in cell walls that pushes many medicines back out]].
- The liver takes its toll, the **first pass**.

### What the number means for real medicines
Start at the bottom of the table. The lower the share, the stranger the route has to be.

{rows}
| Medicine, swallowed | F | So in practice |
|---|---|---|
| Lithium, escitalopram | High | Tablets work well |
| Olanzapine, haloperidol | About 60% | Injected doses are smaller |
| Ketamine | About 20% | Given into the nose or a vein |
| Buprenorphine | Very low | Under the tongue |
| Asenapine | Very low | Under the tongue; no food or drink for 10 minutes |

So if someone chews and swallows asenapine, they have hardly taken it. It is not "resistant illness". Always ask **how** a medicine is taken.

### Ketamine by three roads
Same molecule, three very different shares.

:::widget journey
{"drug": "ketamine and esketamine", "target": "NMDA receptors in the prefrontal cortex", "routes": ["oral", "nasal", "iv"], "notes": {"mouth": "Swallowed ketamine is cheap and easy, but watch what happens next.", "gut": "It is absorbed well from the gut.", "liver": "Then the first pass: the liver turns most of it into norketamine before it reaches the body. Only about a fifth arrives unchanged, which is why ketamine is not usually given as a tablet.", "nose": "Nasal esketamine is absorbed through the lining of the nose, skipping most of the first pass: about half the dose reaches the blood, within minutes.", "vein": "An IV infusion delivers the whole dose, and the rate can be controlled minute by minute.", "blood": "Levels peak quickly by the nasal and IV routes, which is why blood pressure and dissociation are monitored soon after a dose.", "out": "Cleared by the liver over hours."}, "caption": "Switch between Tablet, Nasal spray and Into a vein. Same molecule, three very different fractions reaching the brain: that fraction is bioavailability."}
:::

### Food can halve a dose
Some medicines need a meal to be absorbed. A meal is not tea and two biscuits.

- **With food**: lurasidone (at least 350 kcal) and ziprasidone. Zuranolone needs food with fat in it.
- **Away from food**: xanomeline with trospium.
- **No grapefruit juice** with lurasidone, buspirone and some benzodiazepines. It blocks an enzyme in the gut wall, and the level rises.

Three hundred and fifty kcal is about two chapatis with dal and a vegetable. During a fast such as Ramzan or Navratri, the timing must be planned with the doctor.

### Sort them by food
Try these from memory. Three need food, one needs an empty stomach, and with two it makes little difference to the level.

When a medicine "stops working", ask about meals before you ask for a higher dose. A new hostel, a night shift or a fast can change when a person eats, and so change the level.

:::widget sort
{"prompt": "Take it with food, or away from food?", "buckets": ["Take with a meal", "Take away from food", "Food makes little difference"], "items": [{"text": "Lurasidone", "bucket": 0, "why": "Absorption roughly doubles with a meal of at least 350 kcal."}, {"text": "Xanomeline with trospium", "bucket": 1, "why": "At least an hour before or two hours after a meal."}, {"text": "Ziprasidone", "bucket": 0}, {"text": "Sertraline", "bucket": 2, "why": "Food may ease nausea, but absorption is similar."}, {"text": "Zuranolone", "bucket": 0, "why": "A fat-containing meal increases absorption."}, {"text": "Escitalopram", "bucket": 2}]}
:::

### Slow-release tablets
Tablets marked SR, XR, ER or CR let the medicine out over many hours. Examples are lithium SR, venlafaxine XR and quetiapine XR. The peak is lower, so some side effects are milder, and one tablet a day may be enough.

:::safety Never crush or chew them
Crushing a slow-release tablet sets free the whole day's dose at once. If someone cannot swallow it, ask the doctor or chemist for another form. Do not grind it into food.
:::

:::recall
1. Define bioavailability. || The fraction of a dose reaching the circulation unchanged.
2. Name three causes of low bioavailability. || Poor absorption, gut wall metabolism and pumps, first-pass liver metabolism.
3. Which antipsychotic must be taken with a meal? || Lurasidone (also ziprasidone).
4. Why must asenapine dissolve under the tongue? || Swallowed, almost all is lost on the first pass.
:::

:::mcq
Q: A man on lurasidone takes it at bedtime on an empty stomach and his psychosis returns. The best explanation is:
- Lurasidone does not work for him, and he needs another medicine
- *Absorption is much lower without food, so his levels are too low
- He is a CYP2D6 poor metaboliser, so his levels are far too low
- He has tolerance, so the same dose no longer blocks D2 enough
> Without a meal about half the lurasidone is lost, so his level is too low. The medicine worked before, so "does not work for him" is unfair to it. Being a CYP2D6 poor metaboliser hardly matters, because CYP3A4 clears lurasidone. Tolerance, where the same dose no longer blocks D2, does not explain a return after a change in how he takes it.
:::

## 1.2 Distribution, protein binding and the blood-brain barrier [core][beginner]
The medicine has arrived in the blood. Now it spreads. Three things decide how much reaches the brain: how far it wanders, what it is stuck to, and whether the brain lets it in.

### How far it wanders
Stir a spoon of dye into a glass of water, and the water is deeply coloured. Now put a sponge in the glass. The sponge soaks up the dye, and the water looks pale. If you judge by the water alone, you will think that the glass is huge.

That is the [[volume of distribution = an imagined volume that shows how widely a medicine spreads out of the blood into the tissues]], written **Vd**. The sponge is fat and other tissue.

{rows}
| Medicine | Vd | What it means |
|---|---|---|
| Lithium | Small, about the body's water | A dry body concentrates it; dialysis removes it well |
| Most antidepressants and antipsychotics | Large | Hidden in tissue; dialysis removes little |
| Diazepam | Large, and larger with more fat | Stays longer in older and heavier people |

### Only the free part works
Many medicines ride on proteins in the blood. Those that ride are passengers in a bus: they cannot get off into the brain. Only the [[free part = the share of a medicine that is not stuck to protein, and so can act and be cleared]] acts.

This matters most in three cases.

- **Low [[albumin = the main carrier protein in the blood]]**: poor nutrition, liver disease, pregnancy, old age. More of a medicine such as valproate or phenytoin is free.
- **A full bus**: at high doses of valproate the seats run out.
- **A report that shows only the total.** It can look normal while the free part is too high.

You can meet such a patient in [[valproate, the part the test does not show -> stabilisers/5.3]].

### The brain's guarded gate
The brain's blood vessels are sealed so tightly that most substances cannot pass. This is the [[blood-brain barrier = the tightly sealed lining of the brain's blood vessels, which keeps most substances out]]. In the picture, find the vessel, and the feet of the helper cells wrapped around it.

:::widget figure
{"id": "glia", "focus": ["endfeet", "capillary"]}
:::

A medicine crosses if it is **small, dissolves in fat and carries no charge**, or if a carrier takes it across. P-glycoprotein stands at this gate as well. It throws out much of the paliperidone and risperidone, and nearly all of the loperamide, a medicine for loose motions.

### A medicine that is kept out on purpose
Domperidone blocks the same receptor as haloperidol. Why does it rarely cause stiffness? Stop at the barrier.

:::widget journey
{"drug": "Domperidone", "target": "dopamine D2 receptors in the gut and in the vomiting trigger zone, which sits outside the barrier", "route": "oral", "notes": {"bbb": "Pumped straight back out by P-glycoprotein, so very little enters the brain. That is the whole point of the drug.", "target": "Blocks D2 in the gut and the trigger zone: less nausea and faster stomach emptying, with almost no stiffness or tremor, because the movement circuits are behind the barrier.", "blood": "The pituitary also sits outside the barrier, so prolactin can still rise. At high doses it can also lengthen QT."}, "caption": "Compare this with haloperidol's journey in the section on routes. Same receptor, but the barrier decides where it acts, and so which side effects follow."}
:::

### Windows without a guard
A few small areas lie **outside** the barrier. Tap them and guess what a medicine in the blood could do there.

:::widget brainmap
{"title": "Inside and outside the barrier", "focus": ["hypothalamus", "brainstem", "prefrontal", "basal-ganglia"], "notes": {"hypothalamus": "The pituitary below it sits outside the blood-brain barrier. Drugs that enter the brain poorly can still block dopamine here and raise prolactin.", "brainstem": "The area postrema (the vomiting centre) is also outside the barrier, so it 'tastes' the blood: many drugs cause early nausea through it.", "prefrontal": "Protected by the barrier. Only drugs that cross reach the targets for mood and thinking.", "basal-ganglia": "Protected too: movement side effects need the drug to have crossed the barrier."}, "caption": "The barrier is not everywhere, and those gaps explain some surprising side effects."}
:::

This explains two common complaints. Many medicines cause **nausea** in the first days, because the vomiting centre tastes the blood. And **amisulpride**, which enters the brain poorly, still raises the hormone [[prolactin = the hormone that makes breast milk; too much stops periods and lowers sex drive]] strongly, because the pituitary gland has no guard.

:::recall
1. What does a large volume of distribution mean? || The drug spreads widely into tissues and fat, not just blood.
2. Which part of a drug in the blood is active? || The free (unbound) part.
3. What makes a drug cross the blood-brain barrier? || Small size, fat solubility, no charge, or a carrier.
4. Why does amisulpride raise prolactin so much? || The pituitary lies outside the barrier, so it sees more drug than the brain.
:::

:::mcq
Q: Haemodialysis removes lithium well but removes little sertraline in overdose. Why?
- Sertraline is more toxic, so it damages the filter; lithium is mild and passes through without any harm
- *Lithium has a small volume of distribution and no protein binding; sertraline is highly bound and mostly in tissues
- Lithium is metabolised by the liver into small pieces that pass the filter; sertraline stays whole
- Sertraline is not absorbed in an overdose, so there is nothing in the blood for the machine to remove
> Lithium stays in body water and rides on no protein, so the machine can reach it; sertraline is bound and hidden in tissue. That sertraline is more toxic and damages the filter is not the reason, and not true. Lithium is not metabolised by the liver into small pieces, so that is not how it passes the filter. Sertraline is absorbed in an overdose; little is in the blood for the machine to remove because it has moved into tissue.
:::

## 1.3 Metabolism: the CYP family, inhibitors and inducers [core][beginner]
Third stage: the liver changes the medicine so that it can leave. This section explains most of the dangerous mixtures you will ever meet. It is worth reading twice.

### Two steps in the liver
Most medicines dissolve in fat, and the kidneys can only wash out what dissolves in water. So the liver changes them.

- **Phase I** changes the molecule a little. Most of this work is done by a family of enzymes called [[CYP = cytochrome P450, a family of liver enzymes that break down most medicines]].
- **Phase II** ties on something that dissolves in water, often a sugar. This is [[glucuronidation = a liver step that joins a medicine to a sugar so that it can be washed out]], and it is done by UGT enzymes.

Lorazepam, oxazepam and lamotrigine go mostly through Phase II alone. A sick liver keeps Phase II working for longer, which is why lorazepam is chosen there.

:::widget figure
{"id": "liver-cell-cyp"}
:::

### Blockers and builders
Other substances can disturb an enzyme in two ways.

- An [[inhibitor = a substance that slows or blocks an enzyme, so other medicines build up]] jams the machine. Levels of other medicines go **up**.
- An [[inducer = a substance that makes the liver build more enzyme, so other medicines are cleared faster]] builds more machines. Levels go **down**.

Compare the timing on the two sides. It tells you on which day to worry.

:::widget compare
{"title": "An inhibitor and an inducer", "a": {"label": "Enzyme inhibitor (fluvoxamine on CYP1A2)", "points": ["Works within a day or two, as soon as levels build", "Partner drug levels rise: clozapine can climb several-fold", "Risk: toxicity, such as sedation, seizures, low blood pressure", "Reverses quickly once the inhibitor is stopped"], "summary": "Fast on, fast off; the danger is too much."}, "b": {"label": "Enzyme inducer (carbamazepine, tobacco smoke)", "points": ["Builds over one to two weeks as new enzyme is made", "Partner drug levels fall: the pill, quetiapine, haloperidol", "Risk: loss of effect, relapse, an unplanned pregnancy", "Takes about as long to wear off after stopping"], "summary": "Slow on, slow off; the danger is too little."}, "caption": "The timing explains why an inhibitor problem shows up in days, while an inducer problem often appears, or reverses, weeks later."}
:::

### Why inducers are slow
:::widget guess
{"prompt": "When a strong enzyme inducer such as carbamazepine is started, about how many weeks does its full effect on other drugs take to develop?", "min": 0, "max": 8, "unit": "weeks", "answer": [2, 3], "reveal": "About 2 to 3 weeks, because the liver must build new enzyme. The effect also takes a couple of weeks to wear off after the inducer is stopped. Inhibition, by contrast, starts within a day or two of the inhibitor reaching its level.", "clinician": "Induction requires gene transcription (via nuclear receptors such as PXR for CYP3A4, AhR for CYP1A2) and new protein synthesis: onset and offset of 1 to 3 weeks. Reversible inhibition follows the inhibitor's own kinetics; mechanism-based inhibition (paroxetine at CYP2D6, clarithromycin at CYP3A4) lasts until new enzyme is made."}
:::

Do not forget the way back. When an inducer is **stopped**, the extra enzyme fades and levels climb. A man who quits smoking, or finishes his tuberculosis treatment, may be poisoned by the dose that used to suit him.

### Four enzymes to know
Learn one medicine and one disturber for each. The rest will follow.

{rows}
| Enzyme | Clears | Blocked by | Built up by |
|---|---|---|---|
| CYP1A2 | Clozapine, olanzapine, duloxetine, agomelatine, caffeine | Fluvoxamine, ciprofloxacin | **Tobacco smoke** |
| CYP2D6 | Tricyclics, paroxetine, fluoxetine, vortioxetine, aripiprazole, risperidone, haloperidol, atomoxetine | Fluoxetine, paroxetine, bupropion | Nothing important |
| CYP2C19 | Citalopram, escitalopram, part of sertraline, diazepam | Fluvoxamine, omeprazole, fluconazole | Rifampicin, carbamazepine |
| CYP3A4 | Quetiapine, lurasidone, cariprazine, alprazolam, midazolam, carbamazepine | Clarithromycin, ketoconazole, ritonavir, grapefruit | Carbamazepine, **rifampicin**, phenytoin, St John's wort |

In India, **rifampicin** for tuberculosis matters more than any other line here. It can take away nearly all of a quetiapine dose. It also makes the contraceptive pill fail.

### Raise or lower?
A blocker raises other medicines. A builder lowers them. Sort these eight, and say the enzyme aloud when you know it.

Then add the direction of danger. After a blocker, look for **too much**: sleepiness, falls, fits. After a builder, look for **too little**: the illness comes back, or a pregnancy nobody planned.

:::widget sort
{"prompt": "Inhibitor or inducer?", "buckets": ["Inhibitor (raises other drugs)", "Inducer (lowers other drugs)"], "items": [{"text": "Fluvoxamine", "bucket": 0}, {"text": "Tobacco smoke", "bucket": 1}, {"text": "Carbamazepine", "bucket": 1}, {"text": "Paroxetine", "bucket": 0}, {"text": "Rifampicin", "bucket": 1, "why": "Very important in India, where tuberculosis treatment is common."}, {"text": "Clarithromycin", "bucket": 0}, {"text": "Bupropion", "bucket": 0}, {"text": "St John's wort", "bucket": 1}]}
:::

### Smoke, not nicotine
It is the **tar in the smoke** that builds CYP1A2. Nicotine does not. So nicotine gum, a patch or a vape does not keep the enzyme up. If a man on clozapine changes from cigarettes to gum, his level will rise.

:::safety Clozapine and stopping smoking
Clozapine can climb by half or more within about a week of the last cigarette. Watch for heavy sleepiness, dribbling, low blood pressure, constipation and **fits**. The team plans a lower dose and a blood level **before** the quit date if it can. The opposite holds when smoking starts again: the level falls and voices may return.
:::

Chewed tobacco such as gutkha is harmful in other ways, but it does not have this effect.

### Mr Bose and the antibiotic
:::widget decide
{"scene": "Mr Bose, 41, in Kolkata, is well on quetiapine 400 mg for bipolar disorder. A chest physician starts clarithromycin for pneumonia. Two days later his wife finds him very drowsy, dizzy on standing and hard to wake. His blood pressure is low.", "ask": "What happened, and what should be done?", "choices": [{"label": "The pneumonia has made him tired; continue everything", "verdict": "harm", "outcome": "He falls in the night and breaks his wrist.", "why": "Clarithromycin is a strong CYP3A4 inhibitor. Quetiapine levels can rise several times, causing heavy sedation and low blood pressure."}, {"label": "Recognise a CYP3A4 interaction: hold or sharply reduce quetiapine while on clarithromycin, or ask for a non-interacting antibiotic, monitor blood pressure, and restore the usual dose afterwards", "verdict": "best", "outcome": "On a different antibiotic and his usual quetiapine dose, he recovers from pneumonia without further problems.", "why": "Knowing which enzyme clears a drug lets you predict and prevent the interaction."}, {"label": "Stop quetiapine permanently", "verdict": "ok", "outcome": "The sedation settles, but he becomes hypomanic a month later.", "why": "The interaction was temporary; stopping a stabilising medicine has its own risk."}]}
:::

:::recall
1. What do Phase I and Phase II metabolism do? || Phase I changes the molecule (mostly CYP); Phase II attaches a water-soluble group (such as glucuronide).
2. Name the enzyme induced by smoking and two drugs affected. || CYP1A2; clozapine and olanzapine.
3. Name three strong CYP2D6 inhibitors. || Fluoxetine, paroxetine, bupropion.
4. How long does enzyme induction take to develop? || Weeks, because new enzyme must be made.
:::

:::mcq
Q: A woman on clozapine starts fluvoxamine for OCD. The most likely result is:
- Clozapine levels fall by about half
- *Clozapine levels rise several-fold
- No change, as they use other enzymes
- Fluvoxamine levels fall in a week
> Fluvoxamine blocks CYP1A2, the enzyme that clears clozapine, so the level can rise several-fold and cause fits. It does not fall; smoke does that. "No change, as they use other enzymes" is a dangerous guess, because both use CYP1A2. The fluvoxamine level is not the problem here.
:::

:::mcq
Q: Salim, 39, is well on quetiapine. He begins treatment for tuberculosis that contains rifampicin. Three weeks later he is not sleeping and hears voices again. He has missed no tablets. What is most likely?
- *Rifampicin has made his liver clear quetiapine much faster
- Rifampicin has blocked the enzyme that clears his quetiapine
- Tuberculosis treatment has made him allergic to quetiapine
- His quetiapine has lost its effect because of long-term use
> Rifampicin builds CYP3A4 over weeks, so quetiapine falls sharply and the illness returns. If it blocked the enzyme, he would be too sleepy, not ill again. An allergy brings a rash or swelling, not voices. Loss of effect with time would not fit the date so exactly.
:::

## 1.4 Excretion, clearance and half-life maths [core][beginner]
Last stage: leaving. This section has three small formulas. You do not need to like maths. You need to see what happens to a patient when one number changes.

### How fast is the blood cleaned?
[[Clearance = the amount of blood that is completely cleaned of a medicine in a given time]] is written **CL**. Think of a filter in a fish tank. It does not matter how dirty the water is. The filter cleans the same number of litres each hour.

The kidneys clean out what dissolves in water. The liver cleans out what dissolves in fat. If the filter slows, because of age, illness or another medicine, the water gets dirtier although nothing more was added.

### Three formulas worth knowing
Read each one as a sentence.

{rows}
| Formula | In words |
|---|---|
| Steady level = dose rate ÷ CL | Clean half as fast, and the level **doubles** |
| Half-life = 0.693 × Vd ÷ CL | It stays longer if it spreads wider or is cleaned more slowly |
| Time to steady state = 4 to 5 half-lives | A bigger dose does **not** get you there sooner |

The last line surprises people. A double dose gives a higher level, but it takes just as long to settle.

### Look at the climb
In the picture, compare the size of each step. The first steps are big, the later ones small, and then the line is level.

:::widget figure
{"id": "pk-steady-state"}
:::

### Use them on patients
:::widget worked
{"title": "Using clearance and half-life", "steps": [{"q": "Lithium's clearance in a young adult is normal and her level is 0.6 mmol/L. At 75 her kidney function has halved and the dose is unchanged. What happens to her level?", "a": "Steady level = dosing rate ÷ clearance. Halving clearance **doubles** the level to about 1.2 mmol/L: near toxicity."}, {"q": "What happens to the half-life?", "a": "Half-life = 0.693 × Vd ÷ CL. With clearance halved, the half-life roughly **doubles**, so she also takes twice as long to reach the new steady level."}, {"q": "An older man has more body fat. How does that change diazepam's half-life?", "a": "Diazepam is fat-soluble, so Vd rises; with similar clearance, the **half-life lengthens**, so it builds up and its effects last longer."}], "yourTurn": [{"q": "A drug's half-life is 24 hours. A CYP inhibitor halves its clearance. What is the new half-life, and how long until the new steady level?", "a": "About 48 hours; 4 to 5 half-lives is about 8 to 10 days."}]}
:::

### When the filter slows with age
Begin with the usual half-life and then double it, as when the kidneys or the liver have slowed. The level is higher, smoother and settles later.

:::widget curve
{"kind": "half-life", "title": "Change the half-life, change the wait", "caption": "Double the half-life and the steady level is reached later, and the peaks and troughs flatten. Picture this for an older adult whose kidneys or liver have slowed.", "halfLife": 24, "every": 24, "plan": "steady"}
:::

This is why an older person can look well for a week on a new dose, and be confused in the third week. Nothing new happened. The level was still climbing. So with a slow medicine, plan the next check **after** the level has settled.

:::recall
1. Write the half-life formula. || Half-life = 0.693 × volume of distribution ÷ clearance.
2. What happens to the steady-state level if clearance halves? || It doubles.
3. Does the dose change the time to steady state? || No; only the half-life does.
:::

:::mcq
Q: A patient's dose is doubled. With linear kinetics, the time to reach the new steady state is:
- Halved, because more goes in
- *Unchanged, about 4 to 5 half-lives
- Doubled, because there is more
- Instant, from the first new dose
> Time to steady state depends only on the half-life, so it stays about 4 to 5 half-lives. It is not halved, because more going in does not hurry the climb. It is not doubled either. "Instant, from the first new dose" is never true for a repeated dose.
:::

## 1.5 Loading doses and therapeutic drug monitoring [core][beginner]
If a level needs a week to settle, what do you do for a person who cannot wait? And how do you know where the level really is? Two tools answer these questions.

### Filling the tank first
A [[loading dose = a larger first dose that brings the level to its target quickly]] fills the body at once. After it, ordinary doses only replace what leaves.

- Loading dose = target level × Vd ÷ F. The size of the tank decides it.
- Maintenance dose rate = target level × CL ÷ F. The speed of the leak decides it.

Examples are valproate in severe mania, about 20 mg for each kg of body weight, and the two starting injections of paliperidone palmitate, a week apart. Aripiprazole monthly can also be begun with two injections.

:::widget curve
{"kind": "half-life", "title": "Why a loading dose saves time", "caption": "This medicine leaves slowly. With ordinary doses alone, the level creeps up for four to five half-lives. With one bigger first dose, it starts near the target, and ordinary doses keep it there. Switch between the plans and compare the first days.", "plan": "load", "halfLife": 48, "every": 24}
:::

:::safety Never hurry these two
**Lamotrigine** and **clozapine** are never loaded. Lamotrigine too fast can cause a deadly rash. Clozapine too fast can cause collapse, fits and inflammation of the heart. Here the slow climb **is** the safety.
:::

### Measuring the level
:::define Therapeutic drug monitoring
Measuring the level of a medicine in the blood to guide its dose. It is shortened to TDM.
:::

Most medicines do not need it. It helps when:

- the safe range is narrow (lithium)
- people differ widely on the same dose (clozapine, tricyclics)
- poisoning looks like the illness itself
- nobody is sure that the tablets are taken

### When to take the blood
Most ranges are set for the [[trough = the lowest level, just before the next dose]], at steady state. So the sample is taken **before** the morning dose, not after it.

{rows}
| Medicine | When | Useful range |
|---|---|---|
| Lithium | 12 hours after the last dose, 5 to 7 days after a change | 0.6 to 0.8 mmol/L for prevention |
| Clozapine | Trough, at steady state | At least 350 ng/mL |
| Valproate | Trough | 50 to 100 mg/L, a rough guide |
| Carbamazepine | Trough, after 3 to 4 weeks | 4 to 12 mg/L |
| Nortriptyline | Trough | A middle band; too high can work less well |

### Peak or trough?
The labels are hidden this time. Say aloud where you would take the sample.

:::widget link
{"figure": "pk-steady-state", "title": "The climb to a steady level", "note": "Name the peaks, the troughs and the point where the level is steady. Then choose the place for a blood sample.", "with": {"quiz": true}}
:::

A number never stands alone. Write next to it the hour of the last dose, the hour of the blood test, and anything that changed: a new medicine, an infection, cigarettes.

### Mr Rao still hears voices
:::widget decide
{"scene": "Mr Rao, 48, in Hyderabad, takes clozapine 400 mg and is still hearing voices after many months. The team plans to add a second antipsychotic. No one has checked a clozapine level. He smokes 30 cigarettes a day and drinks a lot of coffee.", "ask": "What is the best next step?", "choices": [{"label": "Add amisulpride straight away", "verdict": "ok", "outcome": "It helps a little, but he becomes stiff and his prolactin rises.", "why": "Augmentation is a reasonable later step, but the commonest cause of clozapine non-response is a low level."}, {"label": "Check a trough clozapine level first; if low (as is likely in a heavy smoker), raise the dose in steps and recheck before adding anything", "verdict": "best", "outcome": "His level is 180 ng/mL. At 550 mg his level is 410 and the voices fade over the following months.", "why": "Smoking induces CYP1A2. TDM showed the problem was kinetic, not clozapine failure."}, {"label": "Stop clozapine: it has failed", "verdict": "harm", "outcome": "He relapses badly.", "why": "Clozapine had not been given a fair trial at an adequate level."}]}
:::

:::recall
1. What does a loading dose do? || Fills the volume of distribution quickly so the target level is reached early.
2. Give the loading dose formula. || Target level × Vd ÷ F.
3. Name four drugs where TDM is useful. || Lithium, clozapine, valproate, carbamazepine (also nortriptyline).
4. When is a lithium level taken? || 12 hours after the last dose, 5 to 7 days after a change.
:::

:::mcq
Q: Why is a level drawn 2 hours after a dose misleading for most drugs?
- The lab cannot measure a drug so soon after the tablet was taken
- *It catches the peak, not the trough the reference range is based on
- It is always too low, because the drug is still in the stomach
- Drugs are not absorbed in 2 hours, so nothing is there to find
> At 2 hours the level is near its peak, and the reference range was made for the trough. The lab can measure a drug so soon after a tablet without trouble. It is usually too high, not too low, because little of the drug is still in the stomach. Most drugs are at least partly absorbed in 2 hours, so there is something to find, which is exactly the problem.
:::

## 1.6 Special populations [core][beginner]
So far "the patient" was a healthy adult of average age. Most of your patients are not. Take each stage of the journey again, and ask what is different in this body.

### Six bodies that differ
Look at the middle column and explain it to yourself with ADME.

{rows}
| Who | What changes | So |
|---|---|---|
| Children | The liver is fast for their weight | May need more per kg; more restless on SSRIs |
| Older adults | Slower kidneys, more fat, less albumin, a more sensitive brain | Start low, go slow |
| Liver disease | Weaker CYP enzymes, less protein, a smaller first pass | Lower doses; lorazepam or oxazepam; no duloxetine or agomelatine |
| Kidney disease | Medicines that leave by the kidney build up | Less lithium, paliperidone, amisulpride, pregabalin, gabapentin, desvenlafaxine |
| Smokers | More CYP1A2 | Need more clozapine or olanzapine; take care when they stop |
| Very heavy people | More fat | Diazepam stays longer |

### Twenty-five and eighty
:::widget compare
{"title": "The same tablet at 25 and at 80", "a": {"label": "Aged 25", "points": ["Kidneys clear lithium and paliperidone briskly", "Liver enzymes work at full speed", "More water and muscle, less fat", "Brain tolerates sedation and anticholinergic load"], "summary": "Usual adult doses usually fit."}, "b": {"label": "Aged 80", "points": ["Kidney clearance often halved: lithium builds up", "Some liver pathways slow, especially for diazepam", "More fat: fat-soluble drugs linger longer", "Brain more sensitive: falls, confusion and delirium"], "summary": "Start low, go slow, review often."}, "caption": "Each change on its own is modest, but together they explain why older adults need lower doses and fewer medicines."}
:::

### Mrs Krishnan's four tablets
:::widget decide
{"scene": "Mrs Krishnan, 82, in Chennai, has depression and poor sleep. She has mild kidney impairment. Her current list: amitriptyline 25 mg at night, diazepam 5 mg at night, chlorpheniramine for an itchy rash, and a bladder tablet (oxybutynin). She has become forgetful, unsteady and constipated.", "ask": "How do you apply pharmacokinetics and pharmacodynamics here?", "choices": [{"label": "Add a memory medicine for dementia", "verdict": "harm", "outcome": "Her confusion continues and she falls.", "why": "The likely cause is drug burden in an older body, not dementia."}, {"label": "Recognise high anticholinergic and sedative burden plus slower clearance with age: taper diazepam slowly, stop chlorpheniramine and oxybutynin where possible, switch amitriptyline to sertraline or mirtazapine at a low dose, and review again", "verdict": "best", "outcome": "Over six weeks her memory, balance and bowels improve, and her mood lifts.", "why": "Older people clear diazepam slowly (more fat, longer half-life) and are very sensitive to anticholinergic drugs; removing the burden treats the problem."}, {"label": "Stop every medicine today", "verdict": "harm", "outcome": "She has rebound insomnia, anxiety and a withdrawal seizure from the diazepam.", "why": "Benzodiazepines must be tapered, even when they are part of the problem."}]}
:::

### In pregnancy most levels fall
The body holds more water. The kidneys filter faster. Many liver enzymes work harder, among them CYP2D6, CYP3A4 and the UGT enzymes. So **lithium and lamotrigine fall**, month by month, and the illness can come back on the dose that used to work.

**CYP1A2 is the exception.** It slows down. So clozapine, olanzapine and caffeine can **rise**.

:::safety The days after delivery
Everything turns back within days to weeks. If a dose was raised in pregnancy, the level now climbs quickly. **Lithium can reach a poisonous level.** So the new dose for after the birth is written down before the birth. No woman should stop her medicine alone when she finds out that she is pregnant. She needs her doctor that same week.
:::

The full plan is in [[reproductive safety -> stabilisers/5.5]].

### Fatima's mood is falling
:::widget decide
{"scene": "Fatima, 28, in Bhopal, has bipolar II disorder well controlled on lamotrigine 200 mg. She is now in the third trimester and over the past month her low mood has returned. No one has changed her dose.", "ask": "What is the likely reason, and what should be planned?", "choices": [{"label": "Lamotrigine has stopped working; switch to valproate", "verdict": "harm", "outcome": "Valproate exposes the baby to serious risks, and the switch itself destabilises her.", "why": "Valproate is avoided in pregnancy, and the problem is kinetic."}, {"label": "Pregnancy speeds up lamotrigine clearance, so her level has fallen. Check a level if available, raise the dose step by step, and plan to reduce it promptly after delivery, when clearance falls back", "verdict": "best", "outcome": "On a higher dose her mood recovers. Her dose is reduced in the days after delivery and she avoids toxicity.", "why": "Glucuronidation rises in pregnancy and falls quickly after birth. Planning both changes protects her."}, {"label": "Do nothing until the baby is born", "verdict": "harm", "outcome": "Her depression deepens in the last weeks of pregnancy.", "why": "Untreated depression in late pregnancy harms mother and baby."}]}
:::

:::recall
1. Name three kinetic changes in older adults. || Lower kidney clearance, more body fat, less albumin (also more sensitive brain).
2. What happens to lamotrigine levels in pregnancy and after delivery? || They fall in pregnancy and rise quickly after delivery.
3. Which benzodiazepines are preferred in liver disease? || Lorazepam and oxazepam.
4. Name three drugs to reduce in kidney disease. || Lithium, paliperidone, amisulpride (also pregabalin, gabapentin, desvenlafaxine).
:::

:::mcq
Q: Which change in pregnancy can raise clozapine levels?
- Faster kidney clearance
- *Reduced CYP1A2 activity
- More albumin
- Induced CYP2D6
> CYP1A2 slows down in pregnancy, and it is the enzyme that clears clozapine. Faster kidney clearance would lower levels, if it mattered for clozapine at all. Albumin falls in pregnancy; it does not rise. CYP2D6 does become more active, but that would lower a level, not raise it.
:::

:::mcq
Q: Devika took lithium through her pregnancy, and the dose was raised in the eighth month. Her baby was born two days ago. She is on the same raised dose. What is the main worry now?
- Her level will fall, so the raised dose should be increased again
- Her level stays the same, since only the liver changes after birth
- Her level no longer matters, because the baby has now been born
- *Her level may climb quickly, so it must be checked and the dose cut
> After delivery the kidneys return to their usual pace within days, so lithium climbs on the raised dose and can become poisonous. It does not fall; that happens during pregnancy. The liver does not handle lithium at all. The level matters more than ever, for her own safety.
:::

## 1.7 Level check · Beginner [beginner]
Twelve or more right out of fifteen (80%) opens the Advanced level.

:::mcq
Q: Bioavailability is:
- The time a drug takes to reach its peak level in blood
- *The fraction of a dose reaching the circulation unchanged
- The time in which half of the drug leaves the body
- The fraction of a drug that is bound to blood proteins
> Bioavailability is the share of a dose that reaches the blood unchanged. The time to reach the peak level is about speed. The time in which half of it leaves is the half-life. The fraction bound to proteins is about distribution.

Q: Which drug must be taken with a meal for good absorption?
- Escitalopram
- *Lurasidone
- Lithium
- Sertraline
> Lurasidone needs a meal of at least 350 kcal. Escitalopram and sertraline are absorbed much the same with or without food. Lithium is absorbed well either way, though food can ease the stomach.

Q: A large volume of distribution means a drug:
- Stays in the blood
- *Spreads widely into tissues
- Is quickly excreted
- Cannot cross into the brain
> It spreads widely into the tissues. If it stayed in the blood, the volume would be small. It does not mean quick excretion; such medicines often stay long. Most medicines for the brain have a large volume, so they can cross.

Q: Only this part of a drug in the blood is active:
- The protein-bound part
- *The free part
- The metabolite only
- The red cell part
> Only the free part can cross into tissue and act. The protein-bound part is a passenger that cannot get off. A metabolite may be active, but it is not the only active thing. The red cell part is not what acts.

Q: Which brain area lies outside the blood-brain barrier?
- Prefrontal cortex
- Hippocampus
- *Pituitary
- Striatum
> The pituitary has no guard, so amisulpride raises prolactin there. The prefrontal cortex, the hippocampus and the striatum all lie behind the barrier.

Q: Tobacco smoke induces:
- CYP2D6
- *CYP1A2
- CYP2C19
- UGT only
> Smoke builds CYP1A2, so clozapine and olanzapine fall. CYP2D6 is hardly induced by anything. CYP2C19 is built up by rifampicin, not by smoke. "UGT only" is wrong.

Q: Which is a strong CYP2D6 inhibitor?
- Sertraline at low dose
- *Paroxetine
- Mirtazapine
- Lithium
> Paroxetine is a strong blocker of CYP2D6, like fluoxetine and bupropion. Sertraline at low dose is a weak one. Mirtazapine blocks it very little. Lithium does not meet liver enzymes at all.

Q: Rifampicin added to quetiapine will:
- Raise quetiapine levels sharply
- *Lower quetiapine levels sharply
- Not affect quetiapine levels
- Cause serotonin syndrome in days
> Rifampicin builds CYP3A4, and quetiapine falls sharply. It does not raise it. "Not affect quetiapine levels" would leave the patient without treatment. Serotonin syndrome has nothing to do with this pair.

Q: Induction of liver enzymes typically takes:
- Minutes
- Hours
- *Weeks
- Years
> New enzyme must be made, so it takes weeks. Minutes and hours are too short even for most blockers. Years is far too long.

Q: If clearance halves and the dose stays the same, the steady-state level:
- Halves
- Stays the same
- *Doubles
- Falls to zero
> The steady level is the dose rate divided by clearance, so half the clearance means double the level. It would halve only if clearance doubled. It cannot stay the same or fall to zero while the doses go on.

Q: Half-life equals 0.693 multiplied by:
- Dose ÷ clearance of the drug
- *Volume of distribution ÷ clearance
- Clearance ÷ volume of distribution
- Bioavailability ÷ total dose
> Half-life is 0.693 × volume of distribution ÷ clearance. Dose ÷ clearance is not a time. Clearance ÷ volume is upside down. Bioavailability ÷ dose has no meaning here.

Q: A loading dose is used to:
- Reduce early side effects
- *Reach the target level quickly
- Lengthen the half-life
- Avoid checking blood levels
> It reaches the target level quickly. It tends to increase early side effects, not reduce them. It does not change the half-life. It does not mean that you can avoid checking levels.

Q: A clozapine level is most useful when:
- The patient is well and takes the same dose with no concerns
- *Response is poor, toxicity is suspected, or smoking changes
- Every day of treatment, even when nothing has changed
- Never, since how the patient feels shows the level
> A level answers a question: poor response, possible poisoning, or a change in smoking. In a well person with no concerns it is less useful. Every day of treatment is pointless when nothing has changed. "Never" throws away a good tool: how the patient feels does not show the level.

Q: In liver disease, the preferred benzodiazepine is:
- Diazepam
- Chlordiazepoxide
- *Lorazepam
- Alprazolam
> Lorazepam needs only the sugar-joining step, which a sick liver keeps for longer. Diazepam and chlordiazepoxide form long-lasting active products. Alprazolam depends on CYP3A4.

Q: Which drug needs dose reduction in kidney disease?
- Olanzapine
- *Paliperidone
- Sertraline
- Mirtazapine at low dose
> Paliperidone leaves mostly unchanged through the kidneys. Olanzapine and sertraline are cleared by the liver. Mirtazapine at a low dose is usually manageable, though caution is needed when the kidneys are very weak.
:::
`;

export const text = p1 + advanced + examZone;
