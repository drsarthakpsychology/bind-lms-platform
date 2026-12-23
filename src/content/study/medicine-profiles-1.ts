/* Module · Medicines one by one, Part I (Starting level). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: how psychiatric medicines work

## 1.1 Targets, keys and locks [core][starting]
Asha, 28, from Nagpur, holds up a strip of tablets and asks: "How can something this small change my mood?" By the end of this section you can answer her in plain words. The answer starts with how brain cells talk.

### Brain cells talk with chemicals
A nerve cell does not touch the next one. Between them lies a tiny gap, the [[synapse = the tiny gap where one nerve cell passes a message to the next]]. To cross it, the first cell lets out a chemical, called a [[neurotransmitter = a chemical that carries a message from one nerve cell to the next]]. We will often just say **messenger**.

You will meet seven messengers in this topic: serotonin, noradrenaline, dopamine, GABA, glutamate, acetylcholine and histamine. Each one fits its own [[receptors = proteins on a cell that a messenger or medicine fits into, which changes what the cell does]], as a key fits a lock.

Every psychiatric medicine works by making one of these messages stronger, weaker or longer. The cells themselves are explained slowly in [[nerve cells, messengers and receptors -> antidepressants/0.1]].

### Four places a medicine can act
Follow one message across the gap and you pass four places where a medicine can step in.

1. **Receptors**, the locks. A medicine can switch the lock on, block it, or half open it.
2. **Transporters**, the recycling pumps. They pull the messenger back into the cell that sent it, which ends the message. Block the pump, and the messenger stays longer. This pulling back is called [[reuptake]].
3. **Enzymes**, the clean-up crew. An [[enzyme = a protein that speeds up a chemical change, such as breaking a substance down]] destroys used messenger. Block it, and more messenger is left.
4. **Ion channels**, tiny gates in the cell wall. They let charged salt particles through, and so decide how easily a cell fires.

Now place each medicine. Read what it does, not its name.

:::widget sort
{"prompt": "How does each medicine mainly act? Place each.", "buckets": ["Blocks a transporter (reuptake)", "Blocks a receptor (antagonist)", "Partial agonist", "Blocks an enzyme"], "items": [{"text": "Sertraline keeps serotonin in the synapse longer", "bucket": 0}, {"text": "Haloperidol blocks dopamine D2 receptors", "bucket": 1}, {"text": "Aripiprazole partly stimulates D2 receptors", "bucket": 2}, {"text": "Donepezil stops acetylcholine being broken down", "bucket": 3}, {"text": "Methylphenidate stops dopamine and noradrenaline being taken back up", "bucket": 0}, {"text": "Buprenorphine partly stimulates opioid receptors", "bucket": 2}, {"text": "Naltrexone blocks opioid receptors", "bucket": 1}, {"text": "Moclobemide and older MAOIs stop monoamines being broken down", "bucket": 3}]}
:::

### Keys that open, and keys that block
Look at the lock itself. A medicine that sits in a receptor can do different things there.

- An **agonist** fits and turns the lock. The receptor switches **on**. Methadone does this at opioid receptors.
- An **antagonist** fits but does not turn. It fills the lock and keeps the real key out, so the receptor is **blocked**. Haloperidol does this at dopamine receptors.
- A **partial agonist** turns the lock only part of the way.

Try each one here and watch the signal.

:::widget receptor
{"receptor": "D2", "title": "Four ways a medicine can sit in a receptor", "caption": "Haloperidol is an antagonist at D2. Aripiprazole is a partial agonist there, and dopamine itself is the full agonist."}
:::

An inverse agonist goes one step further than an antagonist. Some receptors hum a little even when empty, and it turns that hum down.

### Why half a key can steady a signal
A partial agonist sounds weak, but it can do something the other two cannot.

:::analogy The dimmer switch
Picture a dimmer fixed at half light. In a dark room, half light is brighter than before. In a dazzling room, half light is dimmer than before.
:::

A partial agonist works the same way. Where the messenger is scarce, it **adds** some signal. Where there is too much messenger, it takes the messenger's place and **lowers** the signal. That is why it is called a **stabiliser**. Aripiprazole does this at dopamine receptors, and buprenorphine at opioid receptors.

:::widget link
{"figure":"partial-agonist","title":"A partial agonist in the receptor","note":"Find the half-open receptor. Ask yourself which medicine would leave it shut, and which would open it fully."}
:::

:::deeper Binding tightly is not the same as working strongly
Two words are easily mixed up. **Affinity** says how tightly a medicine holds the receptor. **Efficacy** says how much it switches the receptor on once it is there.

An antagonist can hold very tightly and still switch on nothing. Aripiprazole holds dopamine receptors tighter than dopamine itself does, yet it gives only a part of dopamine's signal. Affinity is often written as Ki, the amount needed to fill half the receptors. A **lower** Ki means a **tighter** hold.
:::

### The journey of a tablet
A tablet has a long way to go before it reaches any of these targets. Tap through the stops and look for the place where most of a dose can be lost.

:::widget flow
{"title": "From swallowing a tablet to a change in the brain", "layout": "chain", "nodes": [{"id": "a", "label": "Swallowed", "detail": "The tablet dissolves in the stomach and small intestine. Food, acidity and gut speed affect how fast."}, {"id": "b", "label": "Absorbed", "detail": "The medicine crosses the gut wall into the blood that drains to the liver."}, {"id": "c", "label": "First pass through the liver", "detail": "Liver enzymes break down part of the dose before it reaches the rest of the body. Some medicines lose most of their dose here."}, {"id": "d", "label": "Carried in the blood", "detail": "Much of the medicine travels stuck to blood proteins; only the free part can act."}, {"id": "e", "label": "Crosses into the brain", "detail": "Fat-soluble medicines pass the blood-brain barrier. Some are pumped back out, which is why a few reach the brain poorly."}, {"id": "f", "label": "Binds its target", "detail": "Receptors, transporters, enzymes or ion channels. The chemical change starts here."}, {"id": "g", "label": "The brain adapts", "detail": "Over days to weeks, receptors and connections change. Many benefits, and some side effects, come from this stage."}, {"id": "h", "label": "Removed", "detail": "Broken down by the liver and removed by the kidneys or bile. The half-life tells you how fast."}], "caption": "Problems can arise at any step: poor absorption, enzyme interactions, kidney disease, or a brain that adapts slowly."}
:::

The last step, the brain adjusting, takes the longest.

### Why the brain needs weeks
Many medicines reach their target within hours, yet the benefit can take weeks. The brain pushes back, and then settles.

- **Block a receptor for a long time**, and cells tend to make **more** of it, as if trying to hear a faint voice.
- **Flood a receptor for a long time**, and cells tend to make **fewer**, or make them less sensitive. This is [[receptor downregulation = @receptor-downregulation]].

So an antidepressant is often judged only after 4 to 6 weeks. And after years of dopamine block, extra sensitive receptors may play a part in abnormal movements, called [[tardive dyskinesia = lasting movements of the mouth, face or limbs that a person cannot stop, after long use of dopamine-blocking medicines]].

### More is not always better
As a dose rises, the effect rises and then levels off. The flat part is called a **plateau**. Side effects often do not flatten. They keep climbing. Watch where the two lines part.

:::widget curve
{"kind": "dose-response", "title": "Dose and effect: why more is not always better", "caption": "Past the flat part, extra dose buys only side effects.", "show": "harm"}
:::

So the aim is the dose with the most benefit and the fewest problems. A half-opening key has a built-in ceiling. That is one reason buprenorphine alone is safer in overdose than methadone. With alcohol or sleeping tablets, it can still stop breathing.

### When the safe gap is narrow
For most SSRIs, the gap between a helpful and a harmful dose is wide. For a few medicines it is narrow. This gap is the [[therapeutic index = @therapeutic-index]]. **Lithium** is the medicine to remember. How narrow is it?

:::widget guess
{"prompt": "For lithium, the usual target blood level for long-term prevention in bipolar disorder lies between about 0.6 and what upper value (mmol/L)?", "min": 0, "max": 3, "step": 0.1, "unit": "mmol/L", "answer": [0.8, 1.0], "reveal": "About 0.6 to 0.8 or 1.0 mmol/L, with higher levels sometimes used for acute mania. Above about 1.5 mmol/L toxicity becomes likely, and above 2.0 it can be life-threatening. That narrow gap is why lithium needs regular blood tests.", "clinician": "Maintenance typically 0.6 to 0.8 mmol/L (some guidelines 0.6 to 1.0); acute mania 0.8 to 1.0 (up to 1.2); older adults often 0.4 to 0.6 or 0.8. Levels drawn 12 hours after the last dose. Toxicity: mild 1.5 to 2.0, moderate to severe above 2.0 (coarse tremor, ataxia, dysarthria, confusion, seizures, arrhythmia); acute and chronic toxicity differ in their relation to serum level."}
:::

:::safety Medicines with little room for error
Lithium, tricyclic antidepressants, clozapine and carbamazepine have a narrow gap. A person on lithium with vomiting, loose motions or worse shaking needs a doctor the same day, before the next dose. Unsteady walking, slurred speech, confusion, great drowsiness or a fit means hospital now.
:::

### Gates that make a cell fire
A nerve cell fires when salt particles rush in through its channels. A medicine that keeps some channels shut makes firing harder.

:::widget neuron
{"title": "Ion channels: the fourth kind of target", "myelinated": true, "caption": "Switch the myelin off and see how much slower the signal becomes. A medicine that quiets channels works on this same firing."}
:::

Lamotrigine and carbamazepine quiet sodium channels. Pregabalin acts on calcium channels. Benzodiazepines help GABA open a chloride channel, which calms the cell. You will use this in [[the brain's brake, and medicines that press it -> stabilisers/0.2]].

You can answer Asha now: "It does not add happiness. It lets one of your brain's own messages last longer, and your brain slowly settles around that."

:::recall
1. Name the four main kinds of drug target. || Receptors, transporters, enzymes, ion channels.
2. What is the difference between an agonist and an antagonist? || An agonist activates a receptor; an antagonist binds and blocks it.
3. Why is a partial agonist called a stabiliser? || It adds signal when the messenger is scarce and reduces it when the messenger is in excess.
4. What does a narrow therapeutic index mean? || The helpful and harmful doses are close together, so levels need monitoring.
5. Why can a medicine reach its target in hours and still take weeks to help? || The target changes at once, but receptors and connections adjust slowly, and much of the benefit comes from that.
:::

:::mcq
Q: Aripiprazole acts at dopamine D2 receptors as a:
- Full agonist
- Pure antagonist
- *Partial agonist
- Enzyme inhibitor
> A full agonist would switch the receptor on completely, as dopamine does. A pure antagonist would block it and pass no signal. Partial agonist is right: it gives part of the signal, so it steadies dopamine. An enzyme inhibitor stops a messenger being broken down and does not sit in this receptor.

Q: Why is lithium monitored with blood tests?
- It is expensive, so no dose should be wasted
- *Its helpful and toxic levels are close together
- It never causes side effects that could warn us
- It works only at very high doses, near poisoning
> Lithium is not tested because it is expensive; it is cheap. Its helpful and toxic levels are close together, so a small rise can harm. "It never causes side effects that could warn us" is untrue: tremor and thirst are common. "It works only at very high doses, near poisoning" is also untrue: it works at a modest level, and very high levels are poisonous.

Q: Imran takes a medicine that stops a messenger from being pulled back into the cell that sent it. Which target does it act on?
- A receptor on the next cell
- An enzyme in the synapse
- An ion channel in the cell wall
- *A transporter in the sending cell
> A receptor on the next cell receives the message; it does not pull it back. An enzyme in the synapse breaks a messenger down. An ion channel in the cell wall lets salts through. A transporter in the sending cell does the pulling back, so blocking it keeps the messenger in the gap longer.
:::

## 1.2 What the body does to the medicine [core][starting]
In 1.1 a tablet had to travel to reach its target. This section follows that journey more closely. It explains why one medicine is taken once a day and another three times, and why a harmless-looking cough syrup can be dangerous.

### Two questions about every medicine
Ask two questions about any medicine.

- What does the medicine do to the body? That is [[pharmacodynamics = what a medicine does to the body, such as blocking a receptor]].
- What does the body do to the medicine? That is [[pharmacokinetics = what the body does to a medicine: takes it in, spreads it, changes it and removes it]].

The second question has four parts. Follow sertraline through them.

:::widget journey
{"drug": "sertraline", "target": "serotonin transporters in the raphe nuclei and their projections to cortex and limbic areas", "routes": ["oral"], "notes": {"liver": "Sertraline is broken down by several CYP enzymes, so few single drugs change its level much. That is one reason it is a safe first choice.", "out": "Half-life about a day, so once daily is enough and steady state comes in about five days."}, "caption": "Each stop is a place where an interaction or an illness can change what happens."}
:::

### The four steps
1. **Absorption**: getting from the gut into the blood. Food, other medicines and illness can change it. An injection under the skin or into a muscle skips the gut.
2. **Distribution**: spreading through the body. To act on the mind, a medicine must pass the [[blood-brain barrier = a tight wall of cells around brain blood vessels that keeps many substances out]].
3. **Metabolism**: being changed, mostly in the **liver**. The main workers are enzymes called [[cytochrome P450 = a family of liver enzymes, shortened to CYP, that breaks down most medicines]].
4. **Elimination**: leaving, mostly through the **kidneys** in urine, or in bile.

Everything swallowed goes to the liver before the rest of the body. The part lost there is the **first pass**. A skin patch, or a tablet that melts under the tongue, avoids much of it. That is why buprenorphine is held under the tongue and not swallowed.

### When the leftover also works
The liver does not only switch medicines off. Often it makes a new substance that works too. This is an [[active metabolite = a product the body makes from a medicine that also has an effect]].

{rows}
| Medicine | Its working product | Why you should know |
|---|---|---|
| Fluoxetine | Norfluoxetine | Stays for weeks, so the effect fades slowly |
| Risperidone | Paliperidone | Sold as a medicine of its own |
| Venlafaxine | Desvenlafaxine | Also sold on its own |
| Diazepam | Desmethyldiazepam | Builds up in older people and in liver disease |
| Amitriptyline | Nortriptyline | Also sold on its own, with milder side effects |

So one tablet may really be two medicines.

### Half-life, the number behind the timetable
The [[half-life = the time it takes for the amount of a medicine in the blood to fall by half]] tells you how long a medicine stays. If it is 6 hours, then after 6 hours half is left, after 12 hours a quarter, after 18 hours an eighth.

It explains three things.

- **How often to take it.** A short half-life means several doses a day, or a slow-release tablet.
- **How long until the level is steady.** Each dose adds to what is left of the last one. After **four to five half-lives**, what goes in equals what goes out. This is the [[steady state = the point where the amount taken in each day equals the amount removed, so the level stays even]].
- **How long until it is gone.** Again about four to five half-lives.

Take doses one after another and watch the level climb and settle.

:::widget curve
{"kind": "half-life", "title": "Half-life and steady state", "caption": "The level climbs dose by dose and then settles. A medicine with a long half-life settles late and also leaves late."}
:::

### Work out a steady state yourself
Use the rule of four to five half-lives.

:::widget guess
{"prompt": "A medicine has a half-life of about one day. Roughly how many days of regular dosing does it take to reach a steady level in the blood?", "min": 1, "max": 20, "unit": "days", "answer": [4, 5], "reveal": "About four to five days, because steady state takes about four to five half-lives. Fluoxetine's active product has a half-life of a week or more, so it takes over a month to reach steady state and stays in the body for weeks after stopping.", "clinician": "After each half-life, the concentration covers half the remaining distance to steady state: 50%, 75%, 87.5%, 93.75%, 96.9% after 1 to 5 half-lives. Norfluoxetine half-life about 4 to 16 days; hence the 5-week washout before starting an MAOI after fluoxetine. Loading doses (for example valproate in acute mania) shortcut the wait for drugs with long half-lives."}
:::

This is why a doctor waits before judging a new dose. Looking too early means looking at a level that is still rising. The full reasoning, with loading doses, is in [[half-life in plain words -> pharmacokinetics/0.3]].

### When two medicines meet
Two medicines can disturb each other in two ways.

**One changes the level of the other.** Fluvoxamine jams the liver enzyme that breaks down clozapine. Clozapine then builds up, though nobody changed its dose. Other medicines do the opposite: they make the liver build more enzyme, so the partner is cleared too fast and stops working. An **inhibitor** slows an enzyme. An **inducer** speeds it up.

**Both push the same system.** Two medicines that raise serotonin can together raise it too far. Two medicines that slow breathing can together stop it.

### Which way does the level move?
Look at each pair. Something is added or taken away. Does the level of the other medicine go up or down?

:::widget sort
{"prompt": "Raises or lowers the other medicine's level? Place each interaction.", "buckets": ["Raises the other medicine's level", "Lowers the other medicine's level"], "items": [{"text": "Fluvoxamine added to clozapine", "bucket": 0, "why": "Fluvoxamine strongly blocks CYP1A2, which breaks down clozapine."}, {"text": "Carbamazepine added to quetiapine", "bucket": 1, "why": "Carbamazepine induces CYP3A4, so quetiapine levels can fall sharply."}, {"text": "A smoker on olanzapine quits smoking", "bucket": 0, "why": "Smoke induces CYP1A2; removing it raises olanzapine and clozapine."}, {"text": "Fluoxetine added to risperidone", "bucket": 0, "why": "Fluoxetine and paroxetine strongly block CYP2D6."}, {"text": "Rifampicin (for TB) added to methadone", "bucket": 1, "why": "Rifampicin is a strong enzyme inducer; withdrawal can follow."}, {"text": "Valproate added to lamotrigine", "bucket": 0, "why": "Valproate roughly doubles lamotrigine levels, raising rash risk; halve the lamotrigine dose."}]}
:::

:::safety Ask about everything a person takes
Sleeping tablets, strong painkillers and alcohol together can stop breathing. Tramadol or some cough syrups with an antidepressant can cause serotonin poisoning. Ask about chemist tablets, syrups, herbal products and tobacco too.
:::

### Why stopping suddenly can be risky
After weeks on a medicine, the brain has adjusted to it. Take the medicine away in one day, and the adjustment is still there with nothing to balance it. What happens depends on the medicine.

{rows}
| Stopped suddenly | What can follow |
|---|---|
| Paroxetine, venlafaxine and many other antidepressants | Dizziness, "electric shock" feelings, irritability, flu-like feelings |
| Benzodiazepines, or heavy daily alcohol | Severe anxiety, no sleep, **fits** |
| Lithium | Mania may return quickly |
| Clozapine | Psychosis may return quickly, with sweating and vomiting |
| Clonidine | A dangerous jump in blood pressure |

:::safety Never stop these alone
A person who wants to stop should tell the prescriber first. The dose then comes down in steps. A fit, high fever or confusion after stopping is an emergency.
:::

You will meet the antidepressant kind again in [[discontinuation symptoms -> antidepressants/3.2]].

### When the kidneys are weak
A few psychiatric medicines leave mainly through the kidneys and hardly touch the liver. If the kidneys are weak, they build up.

Remember this short list: **lithium, amisulpride, paliperidone, pregabalin, gabapentin, memantine and acamprosate**. An older person's kidneys work more slowly even when the person feels well. So a dose that was right at 50 may be too much at 75.

### Why heat and loose motions matter
Lithium spreads through body water. When a person is dried out by heat, fever or loose motions, the same lithium sits in less water, and the kidneys hold on to it. The level climbs, although the person took exactly what was prescribed. That is why a person on lithium is told to drink enough in summer, and to call the doctor when ill with vomiting or fever.

:::deeper Medicines that change their own level
Most medicines are fair: double the dose, and the level doubles. Some are not.

**Paroxetine and fluoxetine** block the enzyme that clears them. A small rise in dose can give a larger rise in level.

**Carbamazepine** does the reverse. Over its first 2 to 4 weeks it makes the liver build more of the enzyme that clears it. The level falls although the dose is the same, so the doctor raises the dose after some weeks.

**Valproate** rides on a blood protein called albumin. When albumin is low, more valproate is free to act. The usual blood test counts bound and free together, so it can look normal while the person is drowsy.
:::

:::recall
1. What is the difference between pharmacodynamics and pharmacokinetics? || Pharmacodynamics is what the drug does to the body; pharmacokinetics is what the body does to the drug.
2. How many half-lives to reach steady state? || About four to five.
3. Name the two broad ways medicines interact. || One changes the other's level; both act on the same system.
4. Why does stopping smoking matter for clozapine? || Smoke induces CYP1A2; on quitting, clozapine levels rise.
5. Give three risks of stopping some medicines suddenly. || Discontinuation symptoms, withdrawal seizures, rebound illness, rebound hypertension.
6. Which kind of medicine makes the liver build more enzyme, and what happens to its partner? || An inducer; the partner is cleared faster, so its level falls and it may stop working.
:::

:::mcq
Q: A medicine with a short half-life is most likely to:
- Need dosing only once a week, or even less often
- *Need several doses a day or a slow-release form
- Never cause discontinuation symptoms when stopped
- Take months of daily doses to reach steady state
> Dosing once a week suits a medicine with a very long half-life, not a short one. "Several doses a day or a slow-release form" is right, because the level falls quickly between doses. "Never cause discontinuation symptoms when stopped" is the opposite of the truth: short half-lives cause more of them. "Take months of daily doses to reach steady state" is wrong, since a short half-life settles within days.

Q: Adding valproate to lamotrigine requires:
- No change to either dose, because the two medicines leave the body by completely separate paths
- Doubling the lamotrigine dose, because valproate speeds up its breakdown and the levels roughly halve
- *Halving the lamotrigine dose and titrating slowly, because levels roughly double and rash risk rises
- Stopping lamotrigine for good, because the two medicines can never be taken together by anyone
> No change to either dose would let the lamotrigine level climb. Doubling the lamotrigine dose, as if valproate sped up its breakdown and halved it, would push it even higher. Halving the lamotrigine dose and going up slowly is right, because valproate slows its breakdown and the danger is a severe rash. Stopping lamotrigine for good is not needed; the two medicines can be taken together with care.

Q: Rukhsana starts a tablet with a half-life of two days. She takes it daily. When will the level in her blood be about steady?
- After about 2 days
- After about 4 days
- *After about 9 days
- After about 40 days
> After about 2 days only one half-life has passed, so the level is halfway. After about 4 days it is two half-lives, about three quarters of the way. After about 9 days is right: four to five half-lives of two days each. After about 40 days is far longer than needed.
:::

## 1.3 Side effects come from receptors [core][starting]
You know now how a medicine reaches its target. The trouble is that it reaches everything else too. This section shows how to predict a side effect before the patient tells you about it.

### A side effect is the right key in the wrong lock
Most side effects are not random. They come about in two ways.

- The medicine fits a **second lock** it was not meant for. Olanzapine is meant for dopamine receptors, but it also blocks histamine receptors. So people feel sleepy and hungry.
- The medicine fits the **right lock in the wrong place**. Haloperidol blocks dopamine receptors where voices and fears arise. It blocks the same receptors in the movement circuit, and the person becomes stiff.

Older medicines often fit many locks at once. In the picture, name each block of a tricyclic and say what the patient would feel.

:::widget link
{"figure":"tca-synapse","title":"A tricyclic and all the locks it fits","note":"The labels are hidden. For each receptor you place, say one thing the patient would complain about.","with":{"quiz":true}}
:::

### What happens when a lock is blocked
This table is worth learning by heart. Say the right column aloud while you cover it.

{rows}
| Blocked receptor | What the person notices |
|---|---|
| **Histamine H1** | Sleepy, hungry, gaining weight |
| **Muscarinic M1** (the lock for acetylcholine) | Dry mouth, blurred near vision, constipation, trouble passing urine, fast heart, muddled thinking |
| **Alpha-1** (a lock for noradrenaline in blood vessels) | Dizzy on standing up, falls, blocked nose |
| **Dopamine D2** | Stiff, shaky, restless; raised [[prolactin = the hormone that makes breast milk; too much stops periods and lowers sexual desire]] |
| **Serotonin 5-HT2C** | More appetite, more weight |

The muscarinic row has its own name: [[anticholinergic = blocking acetylcholine, which causes dry mouth, constipation, blurred vision, trouble passing urine and confusion]] effects. Acetylcholine runs the "rest and digest" part of the body: saliva, gut, bladder. Block it, and those things slow down or dry up.

:::widget link
{"figure":"autonomic","title":"The nerves that run the body by themselves","note":"Follow the rest and digest side. Each organ it reaches is a place where an anticholinergic medicine causes trouble."}
:::

### What happens when a messenger rises
Side effects also come from too much of a messenger.

{rows}
| Raised or boosted | What the person notices |
|---|---|
| **Serotonin** | Nausea, loose motions, headache, early jitteriness, sexual problems, easier bleeding, low sodium in older people |
| **Noradrenaline** | Sweating, faster pulse, higher blood pressure, tremor |
| **Dopamine** (stimulants) | Less appetite, poor sleep, faster pulse |
| **GABA** (benzodiazepines) | Sleepy, unsteady, gaps in memory, dependence |

Notice that this table is almost the first one turned upside down. Block acetylcholine and the gut slows. Raise serotonin and the gut speeds up.

### Match the complaint to the lock
Patients do not say "alpha-1 blockade". They say "I got up at night and fell". Translate each story.

:::widget sort
{"prompt": "Which receptor action best explains each side effect?", "buckets": ["H1 blockade", "M1 (anticholinergic) blockade", "Alpha-1 blockade", "D2 blockade"], "items": [{"text": "An older man on amitriptyline cannot pass urine and becomes confused", "bucket": 1}, {"text": "A woman on quetiapine falls when she stands up quickly at night", "bucket": 2}, {"text": "A young woman on risperidone stops having periods and notices breast discharge", "bucket": 3, "why": "D2 blockade in the tuberoinfundibular pathway raises prolactin."}, {"text": "A man on mirtazapine sleeps heavily and gains weight", "bucket": 0}, {"text": "A student on haloperidol cannot sit still and paces", "bucket": 3, "why": "Akathisia."}, {"text": "A patient on chlorpromazine has a very dry mouth and constipation", "bucket": 1}]}
:::

### Where in the brain it happens
The same lock does different jobs in different places. Tap each area.

:::widget brainmap
{"title": "Where common side effects come from", "focus": ["hypothalamus", "basal-ganglia", "brainstem", "hippocampus"], "notes": {"hypothalamus": "Appetite and weight: H1 and 5-HT2C blockade here increase hunger. D2 blockade nearby, in the hypothalamus-pituitary pathway, raises prolactin.", "basal-ganglia": "Movement: D2 blockade in the striatum causes stiffness, tremor, restlessness and, long term, abnormal movements.", "brainstem": "Nausea and alertness: serotonin 5-HT3 receptors in the vomiting centre cause early SSRI nausea; histamine and noradrenaline neurons here set wakefulness.", "hippocampus": "Memory: muscarinic (acetylcholine) blockade and benzodiazepines impair forming new memories, most noticeably in older people."}, "caption": "The same receptor can have different effects depending on where it sits."}
:::

Dopamine is the clearest example. One action, dopamine block, gives relief from voices in one pathway, stiffness in another and a stopped period in a third. The pathways are drawn in 2.3.

### Which medicine blocks what
Now put names to the locks. These are the medicines you will meet most.

{rows}
| Medicine | Strongest blocks | So expect |
|---|---|---|
| Haloperidol | D2, very strong; little else | Stiffness and raised prolactin; little sleepiness |
| Chlorpromazine | H1, M1, alpha-1 and D2 | Sleepy, dry, dizzy, heavier |
| Risperidone | D2 and serotonin 2A; some alpha-1 | Prolactin, stiffness at higher doses |
| Olanzapine | H1, 5-HT2C, some M1 | Hunger, weight, sleepiness |
| Quetiapine | H1 and alpha-1; D2 only loosely | Sleepiness and falls; little stiffness |

And four that behave differently:

{rows}
| Medicine | What stands out | So expect |
|---|---|---|
| Clozapine | H1, M1 and alpha-1 strongly; D2 loosely | Sleepy, constipated, dizzy, much weight. It **stimulates** one muscarinic receptor, so the mouth waters at night |
| Aripiprazole | Half opens D2 | Restless; little weight or prolactin |
| Amitriptyline | H1, M1, alpha-1, and heart sodium channels | Dry, sleepy, dizzy; **dangerous in overdose** |
| Mirtazapine | H1, 5-HT2 and 5-HT3 | Sleepy and hungry; little nausea or sexual trouble |

### Weight and prolactin, ranked
Two side effects make people stop their tablets more than most: weight gain, and sexual or period problems. Both can be predicted.

**Weight.** Block H1 and 5-HT2C together and appetite climbs. Clozapine and olanzapine lead. Quetiapine and risperidone come next. Aripiprazole, lurasidone, ziprasidone and cariprazine cause the least.

**Prolactin.** Dopamine normally holds prolactin down. Block dopamine, and prolactin rises. Amisulpride, risperidone, paliperidone and the older medicines raise it most. Quetiapine and clozapine raise it little. Aripiprazole can bring it down.

Raised prolactin stops periods, causes milk to leak, lowers desire and can thin the bones over years. People are often too shy to say so. Ask: "Some tablets change periods or sexual feelings. Has that happened to you?"

### When small effects add up
One mildly drying medicine is a nuisance. Three together can make an older person delirious. The total is called the [[anticholinergic burden = the added-up drying and confusing effect of all the medicines a person takes]].

The usual contributors are amitriptyline, oxybutynin for the bladder, chlorpheniramine in cold tablets, promethazine, trihexyphenidyl, paroxetine, olanzapine and clozapine. A high total raises the chance of confusion, falls and poor memory. See what happens to Mr Nair.

:::widget decide
{"scene": "Mr Nair, 78, from Kozhikode, is on amitriptyline 50 mg for back pain, oxybutynin for an overactive bladder, and chlorpheniramine for an itchy rash. His daughter says he has become muddled, constipated and unsteady over the past few weeks.", "ask": "What is the most likely problem, and what do you do?", "choices": [{"label": "Start donepezil for dementia", "verdict": "harm", "outcome": "Donepezil and his anticholinergics work against each other; he stays confused and develops nausea.", "why": "This is a recent change likely caused by his medicines. Starting a cholinesterase inhibitor while giving anticholinergics makes little sense."}, {"label": "Recognise a high anticholinergic burden from three medicines; review and stop or swap them (for example a non-sedating antihistamine, an alternative for pain and bladder), check for other causes of delirium, and review his thinking afterwards", "verdict": "best", "outcome": "After the medicines are changed, his confusion and constipation clear over the following weeks.", "why": "Combined M1 blockade from several drugs commonly causes confusion, constipation, urinary problems and falls in older people. Deprescribing is the treatment."}, {"label": "Add a sleeping tablet because he is restless at night", "verdict": "harm", "outcome": "He falls at night and fractures his hip.", "why": "Adding sedatives to an anticholinergic burden increases delirium and falls."}]}
:::

### New confusion in an older person
Mr Nair's family thought he was simply ageing. This mistake is common, and it costs time.

:::trap New confusion is not "just old age"
Confusion that came within days or weeks is [[delirium = sudden confusion with changing alertness, caused by illness, medicines or withdrawal]] until proven otherwise. List every medicine first. Then look for infection, low sodium and a full bladder.
:::

### Turning a side effect into a choice
A side effect for one person can help another. A thin man who cannot sleep may do well on a medicine that brings sleep and appetite. A woman with diabetes may be harmed by the very same one.

So the question is never "which medicine is best?" It is "which side effects can this person live with?" You will practise that in [[choosing an antidepressant for the person in front of you -> antidepressants/3.3]].

As a psychologist you do not change the medicine. You are often the first to hear about the problem, and your clear sentence to the prescriber changes the plan.

:::recall
1. Which receptor blockade causes sedation and weight gain? || Histamine H1 (with 5-HT2C for weight).
2. Name four anticholinergic side effects. || Dry mouth, blurred vision, constipation, urine retention, fast heart, confusion.
3. Which receptor blockade causes dizziness on standing? || Alpha-1 adrenergic.
4. Which receptor blockade raises prolactin? || Dopamine D2.
5. Why are older people especially at risk from anticholinergic medicines? || They are prone to confusion, delirium, falls and urinary retention, and often take several such drugs.
6. A patient says his mouth waters at night on clozapine, a medicine that blocks muscarinic receptors. How can both be true? || Clozapine blocks M1 but stimulates another muscarinic receptor, M4, and swallowing is also slowed, so saliva collects.
:::

:::mcq
Q: A woman on an antipsychotic develops breast discharge and her periods stop. The receptor action responsible is:
- H1 blockade raising appetite
- *D2 blockade raising prolactin
- Alpha-1 blockade in the vessels
- M1 blockade drying the glands
> H1 blockade brings sleepiness and more appetite, not milk. D2 blockade raising prolactin is right: dopamine normally holds prolactin down, so blocking it lets prolactin rise. Alpha-1 blockade in the vessels causes dizziness on standing. M1 blockade dries the glands and causes a dry mouth and constipation.

Q: Which medicine is most likely to cause marked weight gain and sedation?
- Aripiprazole
- Haloperidol
- *Olanzapine
- Lurasidone
> Aripiprazole is among the lightest on weight and rarely sedates. Haloperidol causes stiffness more than weight gain. Olanzapine is right, because it blocks H1 and 5-HT2C strongly. Lurasidone has little effect on weight.

Q: Mr Das, 71, gets up at night to pass urine, feels the room go dark and falls. He started a new tablet last week. Which receptor block explains this best?
- *Alpha-1, in his blood vessels
- M1, in his salivary glands
- D2, in his movement circuit
- 5-HT2C, in his appetite centre
> Alpha-1, in his blood vessels, is right: the vessels cannot tighten when he stands, so his blood pressure drops. M1, in his salivary glands, would give a dry mouth. D2, in his movement circuit, would make him stiff or restless. 5-HT2C, in his appetite centre, would make him hungry.
:::

## 1.4 Using medicines well, and talking about them [core][starting]
You can now say how a medicine works and why it causes trouble. None of that helps if the tablets stay in the drawer. Many people stop within months, often without telling anyone. This section is about that conversation.

### What people believe about these tablets
Beliefs decide more than prescriptions do. These are the ones you will hear most in an Indian clinic.

{rows}
| What you hear | What is true |
|---|---|
| "These are sleeping pills. I will get addicted." | Antidepressants and antipsychotics do not cause craving. Some cause symptoms if stopped suddenly. **Benzodiazepines** can cause dependence |
| "They damage the brain and kidneys." | Most do not. A few need blood tests to stay safe: lithium for kidney and thyroid, valproate for liver, clozapine for blood cells |
| "Once I start, I can never stop." | Many people take them for a limited time. Others stay well only by continuing. It is decided together |
| "I felt better, so I stopped." | Feeling better often means it is working. Stopping early is a common cause of relapse |
| "Herbal is safer." | Not always. Some herbal products clash with medicines or contain harmful metals |

### Ask where a belief comes from
Do not argue with a belief. Ask where it came from. "Who told you that? What happened to them?" often brings out a frightening family story.

An uncle who "became a zombie" may have been given high doses of an old medicine. Say so, and say what is different now. Then ask what would make this treatment acceptable: a lower start, a fixed date to review it, or a relative joining the visit.

### Natural does not mean harmless
Ask about herbal, Ayurvedic and home remedies in a friendly voice. People hide them if they expect a scolding.

- **St John's wort** makes the liver clear many medicines faster, including contraceptive pills. It also raises serotonin, so with an SSRI it can be dangerous.
- **Ginkgo** can add to bleeding with an SSRI or a blood thinner.
- **Some rasa preparations** in Ayurveda have been found to contain lead, mercury or arsenic.
- **Ashwagandha** has rare reports of liver injury, and can affect the thyroid.

:::safety Yellow eyes, dark urine or unusual bleeding
These need a doctor the same day, whichever tablet or powder is to blame. Ask the family to bring every packet.
:::

### Meena does not want to start again
Listen to what frightens her before you explain anything.

:::widget decide
{"scene": "Meena, 34, from Indore, has her second episode of depression. She responded well to sertraline last time but stopped it after a month because she 'felt fine' and feared becoming 'dependent'. The depression returned within months. She is reluctant to restart.", "ask": "What is the most helpful conversation?", "choices": [{"label": "Tell her she must take it for life", "verdict": "harm", "outcome": "She is frightened and refuses treatment.", "why": "This is inaccurate and increases fear. The duration depends on her history and is decided together."}, {"label": "Explore her worries, explain that sertraline does not cause addiction but should be reduced slowly rather than stopped suddenly, explain why continuing for several months after recovery lowers the risk of relapse, and agree a plan together with follow-up", "verdict": "best", "outcome": "She restarts sertraline, continues it for the agreed period after recovery, and tapers it slowly with no relapse.", "why": "Addressing beliefs, giving accurate information and shared decision-making improve adherence and outcomes."}, {"label": "Switch her to a herbal remedy she prefers", "verdict": "ok", "outcome": "Her depression does not improve, and she later restarts sertraline.", "why": "Respecting preferences matters, but she has a proven response to sertraline and evidence-based options should be offered."}]}
:::

Notice the order in the best answer: her worry first, then the facts, then a plan with a date. Facts given before the worry is heard are rarely remembered.

### Habits of a good prescriber
These seven habits belong to the doctor. Knowing them helps you to support the plan and to notice when a step was missed.

1. **Explain** what it is for, how long it takes and what to expect.
2. **Start low** in older, ill or very anxious people, and go up in steps.
3. **Change one thing at a time**, or nobody will know what helped.
4. **Do the tests** the medicine needs, before and during.
5. **Ask about side effects**, sexual ones by name.
6. **Plan the end** as well as the start: how long, and how to stop.
7. **Give small supplies** to anyone at risk of overdose.

### Missed tablets: ask so people can answer
About half of the people with schizophrenia, bipolar disorder or depression miss a good part of their doses within a year. If you ask "Do you take your medicine?", most say yes.

:::sounds A better question
"Many people miss some tablets. In the last week, how many days did that happen to you?" (In Hindi: "Bahut logon se goli chhoot jaati hai. Pichhle hafte kitne din chhooti?")
:::

Then find the reason. A forgotten tablet needs a pill box or a phone alarm. A tablet stopped because of weight or sexual trouble needs a different medicine. A tablet stopped because an uncle threw it away needs a family meeting. If daily tablets do not work, a [[long-acting injection = an antipsychotic injection that releases slowly over weeks or months]] may.

### How long is long enough?
Usual advice, always fitted to the person:

{rows}
| Illness | How long, once well |
|---|---|
| First episode of depression | At least 6 to 12 months |
| Repeated depression | Often 2 years or more |
| First episode of psychosis | At least 1 to 2 years, then a careful talk about lowering |
| Bipolar disorder | Usually long term |

The count starts when the person is **well**, not when the first tablet is taken. That one sentence prevents many relapses.

### Brands, generics and the rules in India
The same medicine is sold under many names at very different prices. What matters is the **ingredient**, the **dose** and the **release form**. Jan Aushadhi stores sell generics at low cost.

When a strip looks different, check three things: same ingredient, same strength, same letters after the name, such as SR, ER or XR. Those letters mean slow release. **Lithium is the exception**: brands release it differently, so a change of brand needs a new blood level.

Psychiatric medicines need a prescription. They fall under Schedule H or H1 of the drug rules. Benzodiazepines, zolpidem-type sleeping tablets, methylphenidate and buprenorphine carry extra controls, some under the law on narcotics, the NDPS Act.

### True or not true?
Sort each statement before you check it.

:::widget sort
{"prompt": "Accurate or inaccurate? Place each statement about psychiatric medicines.", "buckets": ["Accurate", "Inaccurate"], "items": [{"text": "SSRIs cause craving and the need for ever-higher doses", "bucket": 1}, {"text": "Lithium needs regular blood tests for levels, kidneys and thyroid", "bucket": 0}, {"text": "Benzodiazepines can cause dependence with long-term daily use", "bucket": 0}, {"text": "Herbal products never interact with psychiatric medicines", "bucket": 1}, {"text": "Stopping an antipsychotic suddenly after recovery from a first psychotic episode carries a high relapse risk", "bucket": 0}, {"text": "An expensive brand of sertraline works better than a cheaper one of the same dose", "bucket": 1}]}
:::

:::recall
1. Name three common beliefs about psychiatric medicines that you should address. || Addiction, brain or kidney damage, lifelong use, herbal remedies are safer, stopping when feeling better.
2. Why make only one medicine change at a time? || To know what helped or harmed.
3. What matters more, the brand or the active ingredient and dose? || The active ingredient and dose (and whether it is slow-release).
4. Why ask about herbal products? || Some interact with medicines or contain harmful substances.
5. When does the counting of "6 to 12 months" start after a first depression? || On the day the person is well again, not on the day of the first tablet.
:::

:::mcq
Q: A patient asks whether sertraline is addictive. The most accurate answer is:
- Yes, like sleeping pills, it leads to craving and rising doses, so it should be used for a few weeks only
- *No, it does not cause craving or escalating use, but it should be reduced gradually rather than stopped suddenly
- Only at high doses, so a person on a low dose can stop suddenly on any day without symptoms of any kind
- Only in women, because hormones change how the brain adapts, so men can take it freely for as long as they like
> "Yes, like sleeping pills, it leads to craving and rising doses, so it should be used for a few weeks only" confuses sertraline with benzodiazepines. The answer that begins "No, it does not cause craving" is right, and it adds the honest part: reduce it slowly. "Only at high doses, so a person on a low dose can stop suddenly on any day without symptoms of any kind" is untrue: no dose causes craving, and stopping even a low dose suddenly can bring dizziness and nausea. "Only in women, because hormones change how the brain adapts, so men can take it freely for as long as they like" has no basis at all.

Q: The best way to reduce relapse after recovery from depression is to:
- Stop the antidepressant as soon as mood improves, so that the brain can learn to manage alone
- *Continue for several months after recovery, then taper slowly in agreement with the clinician
- Double the dose on the day of recovery, then stop all at once some weeks later
- Switch to a herbal remedy after recovery, since it protects just as well and is natural
> Stopping the antidepressant as soon as mood improves is the commonest way to relapse. Continuing for several months after recovery and then tapering slowly is right. Doubling the dose on the day of recovery and stopping all at once some weeks later adds side effects and does not prevent relapse. Switching to a herbal remedy after recovery gives up a treatment that worked for one that does not protect just as well, natural or not.

Q: Farid, 35, says he takes his tablets "mostly". Which next question will tell you the most?
- "You know they are important, don't you?"
- "Shall I ask your wife to check on you?"
- "Would you like to change to a new tablet?"
- *"How many days did you miss them last week?"
> "You know they are important, don't you?" invites only a yes. "Shall I ask your wife to check on you?" may shame him before you know the problem. "Would you like to change to a new tablet?" jumps ahead of the facts. "How many days did you miss them last week?" is right: it is specific, and it treats missing as normal.
:::

## 1.5 Level check · Starting [core][starting]
Twelve or more right out of fifteen opens the Beginner level.

:::mcq
Q: A neurotransmitter crosses the:
- Blood vessel
- *Synapse
- Skull
- Bone marrow
> A blood vessel carries blood, not brain messages. The synapse is right: it is the gap between nerve cells. The skull is bone. Bone marrow makes blood cells.

Q: A drug that blocks a receptor without activating it is:
- An agonist
- *An antagonist
- A partial agonist
- An enzyme
> An agonist switches the receptor on. An antagonist is right: it fills the receptor and passes no signal. A partial agonist passes some signal. An enzyme breaks substances down and is not a blocker.

Q: Sertraline mainly works by:
- Blocking dopamine receptors in the striatum
- *Blocking the serotonin reuptake transporter
- Blocking the enzyme that breaks serotonin down
- Opening ion channels in the sending neuron
> Blocking dopamine receptors is how haloperidol works. Blocking the serotonin reuptake transporter is right, so serotonin stays longer. Blocking the enzyme that breaks serotonin down is how MAOIs work. Opening ion channels in the neuron is not what sertraline does.

Q: A partial agonist:
- Always blocks the receptor fully, however much of the natural messenger is present
- Always activates the receptor fully, however little of the medicine has been taken
- *Adds signal when the messenger is low and reduces it when the messenger is high
- Has no effect of its own, whether the natural messenger is low or high at that time
> "Always blocks the receptor fully, however much of the natural messenger is present" describes an antagonist. "Always activates the receptor fully, however little of the medicine has been taken" describes a full agonist. Adding signal when the messenger is low and reducing it when high is right, like a dimmer at half light. "Has no effect of its own, whether the natural messenger is low or high at that time" is wrong, because it gives a steady part signal.

Q: Steady state is reached after about:
- One half-life at most
- *Four to five half-lives
- Ten to twelve half-lives
- One day for every drug
> One half-life at most takes the level only halfway. Four to five half-lives is right, because each one covers half of what is left. Ten to twelve half-lives is longer than needed. "One day for every drug" ignores that half-lives differ from hours to weeks.

Q: Most psychiatric medicines are broken down mainly in the:
- Lungs
- *Liver
- Skin
- Heart
> The lungs remove gases such as anaesthetics. The liver is right, through cytochrome P450 enzymes. The skin plays little part. The heart only pumps the medicine around.

Q: Fluvoxamine added to clozapine is likely to:
- Lower clozapine levels
- *Raise clozapine levels
- Have no effect
- Stop clozapine working
> "Lower clozapine levels" is what smoking does. "Raise clozapine levels" is right, because fluvoxamine blocks CYP1A2, which clears clozapine. "Have no effect" is dangerous to believe. "Stop clozapine working" is wrong, since the risk is too much, not too little.

Q: Stopping smoking while on clozapine can:
- Lower clozapine levels and bring relapse
- *Raise clozapine levels and cause toxicity
- Have no effect on the level of clozapine
- Cure schizophrenia in some of the people
> "Lower clozapine levels and bring relapse" happens when a person starts smoking. "Raise clozapine levels and cause toxicity" is right, because smoke no longer speeds up CYP1A2. "Have no effect on the level of clozapine" is untrue, because the level rises. "Cure schizophrenia in some of the people" is not something any habit does.

Q: H1 blockade causes:
- Stiffness and slow steps
- *Sleepiness and weight gain
- Dry mouth and constipation
- Raised prolactin and milk
> Stiffness with slow steps comes from D2 block. Sleepiness and weight gain is right, as with sedating allergy tablets. Dry mouth and constipation come from M1 block. Raised prolactin with breast milk comes from D2 block.

Q: Anticholinergic side effects include:
- Diarrhoea, excess saliva and sweating
- *Dry mouth, constipation and confusion
- Weight loss, hunger and shaking hands
- Low prolactin, brisk reflexes and fever
> Diarrhoea, excess saliva and sweating come from too much acetylcholine. Dry mouth, constipation and confusion is right, because acetylcholine is blocked. Weight loss with hunger and shaking hands is not an anticholinergic effect. Low prolactin with brisk reflexes has nothing to do with acetylcholine.

Q: Dizziness on standing is mainly due to blockade of:
- Dopamine D2 receptors
- Histamine H1 receptors
- *Alpha-1 adrenergic receptors
- Serotonin 5-HT3 receptors
> Dopamine D2 block causes stiffness. Histamine H1 block causes sleepiness. Alpha-1 adrenergic receptors is right: blood vessels cannot tighten on standing. Serotonin 5-HT3 block prevents nausea.

Q: Raised prolactin with antipsychotics is due to:
- H1 blockade
- *D2 blockade
- M1 blockade
- Alpha-1 blockade
> H1 blockade raises appetite. D2 blockade is right, since dopamine normally holds prolactin down. M1 blockade dries the mouth. Alpha-1 blockade lowers standing blood pressure.

Q: Stopping paroxetine suddenly may cause:
- Nothing at all, since the medicine leaves the body slowly over several weeks
- *Discontinuation symptoms such as dizziness and 'electric shock' sensations
- Addiction cravings and a wish to take more tablets than the doctor ordered
- Weight loss of several kilograms and poor appetite within the first few days
> "Nothing at all, since the medicine leaves the body slowly over several weeks" is wrong: its half-life is short. Discontinuation symptoms such as dizziness and "electric shock" feelings are right. Addiction cravings, with a wish for more tablets, do not occur with paroxetine. Weight loss with poor appetite is not the typical problem.

Q: Which statement is accurate?
- Expensive brands always work better than the cheaper ones
- *The active ingredient and dose matter more than the brand
- Generic medicines are unsafe because nobody checks them
- Brands never matter, not even for slow-release forms
> "Expensive brands always work better than the cheaper ones" is untrue. "The active ingredient and dose matter more than the brand" is right. "Generic medicines are unsafe because nobody checks them" is untrue; they must hold the same ingredient. "Brands never matter, not even for slow-release forms" is wrong, because release can differ, above all with lithium.

Q: Which practice improves adherence?
- Avoiding talk about side effects, sexual ones above all, so that the person is not worried before starting
- *Explaining the medicine, asking about side effects including sexual ones, and agreeing the plan together
- Changing several medicines at once, so that the person feels a difference soon and trusts the plan more
- Giving large supplies to people at risk of overdose, so that they never run out between two clinic visits
> Avoiding talk about side effects, sexual ones above all, makes people stop in silence. Explaining the medicine, asking about side effects and agreeing the plan together is right. Changing several medicines at once does not build trust, it hides what helped. Giving large supplies to people at risk of overdose is dangerous; short supplies and closer visits are safer.
:::
`;
