import { act } from "@/lib/study/activities";
import type { ModuleMeta } from "@/lib/study/types";
import { doseTable, notesTable } from "@/lib/meds/study-table";
import { qaBank } from "./antidepressants-qa";

export const meta: ModuleMeta = {
  id: "antidepressants",
  num: 10,
  title: "Antidepressants",
  emoji: "💊",
  tagline: "From what a receptor is, to every class and its risks, to binding profiles, genes and the newest fast-acting treatments",
  when: "Psychopharmacology",
  outcomes: [
    "Explain in plain words what a neurotransmitter, a receptor and a synapse are, and how a tablet reaches the brain",
    "Name every antidepressant class with examples and common Indian brands, how each works, and its common and dangerous side effects",
    "Recognise and manage serotonin syndrome, discontinuation symptoms, hyponatraemia, QT risk and tricyclic overdose, and tell serotonin syndrome from NMS",
    "Choose and switch antidepressants for real patients, including pregnancy, older age, heart disease and young people",
    "Explain side effects from receptor binding profiles, use CYP2D6 and CYP2C19 results, and describe esketamine, zuranolone and the treatment-resistant depression pathway",
  ],
  writeTask:
    "On paper, from memory: a table of classes (mechanism, two examples, two Indian brands, two key side effects); the receptor that explains each of sedation, weight gain, dry mouth, dizziness on standing, nausea and sexual dysfunction; the serotonin syndrome features set against NMS; FINISH; the MAOI washout rules; and a treatment-resistant depression pathway from optimising to esketamine and ECT. Then check and correct in red.",
  activities: [
    act.lesson("ad-1", "Quiz: classes and timing", "Mechanisms, onset and how long to continue."),
    act.lesson("ad-2", "Quiz: safety and emergencies", "Serotonin syndrome, overdose, hyponatraemia."),
    act.detective("Clinic detective", "Guess the medicine from its clues."),
    act.coach("pharmacology", "Coach: pharmacology", "The medicines and effects you confuse."),
  ],
  noteId: "antidepressants",
};

const p1 = String.raw`

# Part 0 · Starting: how medicines talk to the brain

## 0.1 Nerve cells, messengers and receptors [core][starting]
A tablet for depression has no idea what sadness is. It only changes the way some cells in the brain talk to each other. So before the medicines, meet the cells.

### Nerve cells do not touch
Your brain holds about 86 billion nerve cells, called [[neurons = nerve cells: long, thin cells that carry tiny electrical signals]]. Each one carries a small electrical signal from one end to the other. In the picture, follow the signal from the branches on one side to the tips on the other.

:::widget figure
{"id": "neuron"}
:::

At the tip there is a problem. Neurons do not touch. A tiny gap lies between one and the next, and the electrical signal cannot jump it. So the first neuron lets out a chemical, and the chemical crosses. That chemical is a [[neurotransmitter = a chemical that one nerve cell releases to pass a message to the next]]. In this topic we often just say **messenger**.

### Receptors: where the message lands
The next neuron has special proteins on its surface, like small docking stations. These are [[receptors = proteins on a cell that a messenger or a medicine fits into, which changes what the cell does]]. When the right messenger fits in, the cell changes. It may become more likely to send its own signal, or less likely. It may even switch on some of its genes.

:::analogy Lock and key
The messenger is a key and the receptor is a lock. Only the right key turns the lock. Some medicines are **copied keys**: they turn the lock themselves. Others are **broken keys**: they sit in the lock, turn nothing, and keep the real key out.
:::

Receptors come in families. Some open a channel at once. Others start a slower chain of events inside the cell. Look at the two kinds here.

:::widget figure
{"id": "receptor-families"}
:::

### The messengers that matter for mood
You need seven names. Read the middle column first: it tells you what goes wrong when a medicine touches that messenger.

{rows}
| Messenger | What it helps with | Where you will meet it |
|---|---|---|
| **Serotonin** (also written 5-HT) | Mood, worry, sleep, appetite, gut movement, sexual function | Most antidepressants |
| **Noradrenaline** (also called norepinephrine) | Alertness, energy, attention, blood pressure, pain control | SNRIs, tricyclics, bupropion |
| **Dopamine** | Drive, reward, movement. Too much in some circuits is linked with psychosis | Bupropion, antipsychotics |
| **Histamine** | Staying awake, appetite, and also allergy | Sedating antidepressants block it |
| **Acetylcholine** | Memory, saliva, bowel, bladder, focusing the eye | Tricyclics block it: dry mouth, constipation |
| **GABA** | The brain's main brake: calm and sleep | Benzodiazepines, zuranolone |
| **Glutamate** | The brain's main accelerator: learning and new connections | Ketamine and esketamine |

### Three things a medicine can do
Once a medicine sits in a receptor, it can do one of three things.

- An [[agonist = a substance that turns a receptor on, as the body's own messenger does]] turns the lock fully, like the real messenger.
- A [[partial agonist = a substance that turns a receptor on only part of the way]] turns it part of the way. It is a dimmer, not an on and off switch.
- An [[antagonist = a substance that sits in a receptor, turns nothing on, and keeps the real messenger out]] turns nothing. It is a **blocker**.

Try each kind of key in the same lock, and watch how strong the signal gets.

:::widget receptor
{"receptor": "5-HT1A", "title": "Try each kind of key in a serotonin lock", "caption": "Serotonin itself is the full agonist. Buspirone, and the extra action of vilazodone and vortioxetine, are partial agonists here. Keep the inverse agonist in mind: it pushes a receptor below its resting level, which a plain blocker cannot do."}
:::

### A dimmer works both ways
The partial agonist is the one students find strange. Think of a room. If it is dark, a dimmer set to half makes it brighter. If it is blazing with light, the same half setting makes it calmer. A partial agonist does this with a signal: it lifts a weak one and holds down a strong one. In the picture, compare the height of the three curves.

:::widget figure
{"id": "partial-agonist"}
:::

You will need this idea for [[how aripiprazole works -> antipsychotics/5.2]], a medicine that is sometimes added to an antidepressant.

### One messenger, many locks
Serotonin alone has more than a dozen kinds of receptor, with names such as 5-HT1A, 5-HT2A, 5-HT2C and 5-HT3. The letters and numbers name the lock, not the key. Each kind sits in different places and does a different job.

This explains something every patient asks about. Rekha, 34, in Surat, starts a tablet for depression, and her stomach is upset for a week. The tablet has not gone to the wrong place. Serotonin works in the brain **and** in the gut, so both feel the change. The nausea comes from the 5-HT3 receptors.

Now sort the words you have met so far.

:::widget sort
{"prompt": "Messenger, receptor, or medicine action? Place each card.", "buckets": ["A messenger (neurotransmitter)", "A receptor (the lock)", "What a medicine does"], "items": [{"text": "Serotonin", "bucket": 0}, {"text": "5-HT2C", "bucket": 1, "why": "5-HT2C is one of the serotonin receptor types. The letters and numbers name the lock, not the key."}, {"text": "Blocks the receptor so the real messenger cannot act", "bucket": 2, "why": "That is an antagonist."}, {"text": "Dopamine", "bucket": 0}, {"text": "Histamine H1", "bucket": 1}, {"text": "Turns the receptor on only part of the way", "bucket": 2, "why": "That is a partial agonist, like aripiprazole at dopamine receptors."}, {"text": "Noradrenaline", "bucket": 0}, {"text": "Muscarinic M1", "bucket": 1, "why": "M1 is an acetylcholine receptor. Blocking it causes dry mouth and confusion."}]}
:::

### Where serotonin comes from
Almost all the brain's serotonin is made by a small group of cells deep in the [[brainstem = the stalk at the base of the brain that joins it to the spinal cord]]. They are called the [[raphe nuclei = small groups of cells in the brainstem that make almost all the brain's serotonin]]. Their long fibres spread upwards like the branches of a tree and reach nearly every part of the brain.

So a medicine that changes serotonin here changes it in the circuits of mood, fear, sleep and appetite, all at once. Tap each place to see what the messenger does there.

:::widget brainmap
{"title": "One small source, many destinations", "focus": ["brainstem", "prefrontal", "amygdala", "hippocampus", "hypothalamus", "basal-ganglia"], "notes": {"brainstem": "The raphe nuclei make the brain's serotonin; the locus coeruleus nearby makes its noradrenaline. Antidepressants act first on the cell bodies here.", "prefrontal": "Planning, mood control and how we judge ourselves. Serotonin and noradrenaline here shape concentration and negative thinking.", "amygdala": "The alarm centre. In depression and anxiety it over-reacts to sad or threatening faces; antidepressants calm this bias within days.", "hippocampus": "Memory and the stress brake. Long stress shrinks its connections; antidepressants raise growth factors that help them regrow.", "hypothalamus": "Sleep, appetite, body clock and stress hormones. Many early changes on antidepressants (sleep, appetite) start here.", "basal-ganglia": "Reward and drive, through dopamine. Serotonin can damp this down, which may explain emotional blunting on SSRIs."}, "caption": "Notice that the same messenger does different jobs in different places, which is why benefits and side effects arrive together."}
:::

### Use it on a person
Here is a first test of the idea. You know what histamine does, and you know what a blocker does. Put the two together before you look.

:::widget reveal
{"prompt": "A medicine blocks histamine receptors in the brain. Using what you just read, predict two things the person might notice.", "answer": "Histamine helps keep us awake and controls appetite. Block it and the person feels **sleepy** and **hungrier**, and may gain weight. This is exactly what happens with mirtazapine and many antipsychotics, and why old allergy tablets made people drowsy."}
:::

:::recall
1. What is a neurotransmitter? || A chemical messenger released by one neuron to pass a signal across the gap to the next.
2. What is a receptor? || A protein on the receiving cell that a messenger (or medicine) fits into, changing what the cell does.
3. Define agonist, partial agonist and antagonist. || Turns the receptor fully on; partly on; blocks it and turns nothing.
4. Name the messenger linked to each: drive and reward; the main calming brake; alertness and blood pressure. || Dopamine; GABA; noradrenaline.
:::

:::mcq
Q: Why can one antidepressant both help mood and cause nausea?
- It is a mild poison that damages the stomach lining while it works on mood
- *The same messenger (serotonin) acts on receptors in the gut as well as the brain
- Nausea is the sign that the medicine has reached the brain and is working
- It is absorbed too fast from the stomach, which upsets it before mood lifts
> Serotonin works on receptors in the gut as well as the brain, so both feel the extra serotonin. "It is a mild poison that damages the stomach lining while it works on mood" is wrong: the stomach is not damaged, its 5-HT3 receptors are stimulated. "Nausea is the sign that the medicine has reached the brain and is working" is wrong, because nausea and benefit come from different receptors. "It is absorbed too fast from the stomach, which upsets it before mood lifts" is wrong: the cause is the messenger, though food can soften it.
:::

## 0.2 The synapse: release, the recycling pump and the enzyme [core][starting]
You know that a chemical crosses the gap between two neurons. Every antidepressant works at or near this gap, so now look at it closely.

### The parts of the gap
The gap, together with the two cell surfaces beside it, is called a [[synapse = the tiny meeting point where one nerve cell passes its message to the next]]. The cell that sends is on one side, and the cell that receives is on the other. In the picture, find the pump on the sending cell. It matters most in this topic.

:::widget figure
{"id": "synapse", "focus": ["transporter", "mito"]}
:::

### How one message is sent
Follow one message at a serotonin synapse.

1. The sending cell keeps serotonin in tiny bags, called [[vesicles = tiny bags inside a nerve ending that store the messenger]].
2. An electrical signal arrives, and the bags empty into the gap.
3. Serotonin drifts across and fits into receptors on the other side. The message has been passed.

Watch these three steps before any medicine is added.

:::widget synapse
{"drug": "none", "caption": "No medicine yet."}
:::

### How the message is stopped
A message must also end. If serotonin stayed in the gap, the receiving cell would be stuck "on", like a doorbell with a jammed button. Two clean-up systems prevent this.

- **The recycling pump.** The sending cell sucks serotonin back in and uses it again. This is [[reuptake = taking a released messenger back into the cell that sent it]]. The pump for serotonin is called the serotonin transporter, or **SERT**.
- **The enzyme.** An [[enzyme = a protein that speeds up a chemical change, such as breaking something down]] inside the cell, [[monoamine oxidase = an enzyme that breaks down serotonin, noradrenaline and dopamine]] (**MAO**), destroys spare serotonin.

Noradrenaline and dopamine synapses work the same way, each with its own pump: **NET** for noradrenaline and **DAT** for dopamine. These three messengers are together called the [[monoamines = a chemical family of messengers that includes serotonin, noradrenaline and dopamine]].

### The brake on the sending cell
The sending cell also listens to itself. It has its own receptors, called [[autoreceptors = receptors on the sending cell that sense its own messenger and slow further release]]. They sense how much serotonin is around, and act as a brake: "There is plenty out there, so release less."

Remember this brake. It is a large part of the reason why antidepressants are slow, as you will read in [[why they take time -> antidepressants/1.2]]. Now place each card on the right side of the gap.

:::widget sort
{"prompt": "Which part of the synapse does each card describe?", "buckets": ["Sending neuron", "The gap", "Receiving neuron"], "items": [{"text": "The recycling pump (SERT)", "bucket": 0, "why": "The pump pulls serotonin back into the cell that released it."}, {"text": "Vesicles full of serotonin", "bucket": 0}, {"text": "Serotonin drifting across", "bucket": 1}, {"text": "5-HT2A receptors that pass the message on", "bucket": 2}, {"text": "Autoreceptors that act as a brake on release", "bucket": 0, "why": "Autoreceptors sit on the sender and tell it to release less."}, {"text": "Monoamine oxidase breaking serotonin down", "bucket": 0, "why": "MAO sits inside the sending neuron (on its mitochondria)."}]}
:::

### Way one: block the pump
There are two main ways to raise a messenger. The first is to jam its pump. Serotonin then stays in the gap for longer and knocks on more receptors.

Different medicines jam different pumps:

- **SSRIs** block SERT, the serotonin pump.
- **SNRIs** block SERT and NET, so they raise serotonin and noradrenaline. Tricyclics do this too.
- **Bupropion** blocks NET and DAT, so it raises noradrenaline and dopamine.

See the jammed pump in the picture.

:::widget figure
{"id": "ssri-synapse"}
:::

### What changes in hours, and what does not
Press "Add SSRI" and look at the gap. Then let time pass, and notice which changes come late.

:::widget synapse
{"drug": "ssri", "caption": "The pump is blocked and serotonin builds up in the gap within hours. Then let time pass and notice that the important changes come later."}
:::

The pump is blocked on the first day. The brain's answer to the blocked pump takes weeks. Keep these two apart, and half of this topic becomes easy.

### Way two: block the enzyme
The second way is to stop monoamine oxidase. Now less serotonin is destroyed. More is stored in the bags, and more is released with each signal. Medicines that do this are called **MAOIs**, monoamine oxidase inhibitors. They raise all three monoamines at the same time, which makes them strong, and also harder to use safely.

:::trap "The medicine makes serotonin"
No antidepressant puts serotonin into the brain, and blocking a pump does not make the cell produce more. The medicine changes **how long** the messenger stays and how much of it is saved.
:::

:::recall
1. Name the two clean-up systems at a serotonin synapse. || The recycling pump (SERT, reuptake) and the enzyme monoamine oxidase.
2. What does an autoreceptor do? || Senses the messenger level and brakes further release.
3. Which pump does each of SSRIs, SNRIs and bupropion block? || SERT; SERT and NET; NET and DAT.
:::

:::mcq
Q: A medicine stops monoamine oxidase working. What happens to serotonin?
- It falls, because it can no longer be made in the cell
- *More is preserved, so more is available to release
- Nothing changes, because reuptake clears it all anyway
- It turns into dopamine, so its own level goes down
> The enzyme normally destroys spare serotonin. Stop it, and more is kept and more can be released. "It falls, because it can no longer be made in the cell" is wrong, because this enzyme breaks serotonin down and does not make it. "Nothing changes, because reuptake clears it all anyway" is wrong, since one of the two clean-up systems has stopped. "It turns into dopamine, so its own level goes down" is wrong: the two messengers are made along separate paths.
:::

## 0.3 How a tablet reaches the brain: the plain basics [core][starting]
You have seen what a medicine does at the synapse. But a tablet swallowed in Chennai must first get there.

### The four stages of the journey
What the body does to a medicine on this journey is called [[pharmacokinetics = what the body does to a medicine: taking it in, spreading it, changing it and removing it]]. It has four stages.

1. **Absorption.** The tablet dissolves, and the medicine passes through the wall of the gut into the blood.
2. **Distribution.** The blood carries it round the body.
3. **Metabolism.** The liver changes it, usually into a form that is easier to remove.
4. **Excretion.** The kidneys remove what is left, and some leaves through bile.

:::analogy The train journey
Absorption is boarding the train. Distribution is travelling to every station. Metabolism is the ticket inspector, who changes your ticket so that you must get off. Excretion is leaving the station.
:::

The partner word is [[pharmacodynamics = what a medicine does to the body, such as blocking a pump]]: what the medicine does to the body once it arrives.

### Follow one tablet of sertraline
Follow a real tablet through all four stages. At each stop, ask what could slow it or speed it up.

:::widget journey
{"drug": "sertraline", "target": "serotonin pumps (SERT) on serotonin nerve endings in the cortex and limbic system, and on the cell bodies in the raphe", "routes": ["oral"], "notes": {"mouth": "A 50 mg sertraline tablet is swallowed, ideally after breakfast or dinner. Food does not stop it working but makes nausea less likely.", "gut": "The tablet dissolves and sertraline passes slowly through the wall of the small intestine. Levels in the blood peak several hours later, not straight away.", "liver": "On its first pass, liver CYP enzymes (several of them share the work) turn part of the dose into a much weaker leftover. Because many enzymes share the job, one blocked enzyme rarely changes sertraline levels much.", "blood": "Most of the sertraline in the blood is stuck to proteins. Only the small free part can leave the blood. It also reaches platelets, where it blocks their serotonin pump too.", "bbb": "Sertraline is fat-soluble, so it slips through the tight wall of brain blood vessels easily.", "out": "Liver changes leave a product the kidneys can remove. Half the drug is gone in about a day, so one dose a day keeps levels steady."}, "caption": "Then think: at which stops could another medicine, food or liver disease change how much arrives?"}
:::

### The strict gate at the brain
Not everything in the blood may enter the brain. The walls of the brain's blood vessels are sealed tight. This is the [[blood-brain barrier = a tight wall around the brain's blood vessels that keeps many substances out]]. Medicines that dissolve in fat slip through, and most antidepressants do. In the picture, see how the feet of helper cells wrap the blood vessel.

:::widget figure
{"id": "glia", "focus": ["endfeet", "capillary"]}
:::

### Half-life: the one number to understand
The [[half-life = the time it takes for the level of a medicine in the blood to fall by half]] of a medicine tells you how fast it leaves. Suppose it is one day. One day after the last tablet, half is left. After two days, a quarter. After three days, an eighth.

This one number answers three practical questions.

- **How often must it be taken?** A short half-life may need two tablets a day. With a long one, once a day is enough.
- **When is the level steady?** With regular tablets the level climbs, then flattens. This plateau is the [[steady state = the point where the amount taken in each day equals the amount removed]].
- **How rough is stopping?** A medicine that leaves fast gives the brain no time to adapt, so a sudden stop feels worse.

### Halve it in your head
You will use this sum in the clinic, for example when someone asks how long a medicine stays in the body. Try the steps.

:::widget worked
{"title": "Halving a dose in your head", "steps": [{"q": "A patient has 80 units of a medicine in the blood. Its half-life is 1 day. How much is left after 1 day?", "a": "Half of 80: **40 units**."}, {"q": "And after 3 days?", "a": "40, then 20, then **10 units**. Each half-life halves what is left."}, {"q": "Roughly when is it almost all gone?", "a": "After about 5 half-lives (here, about 5 days) only about 3% remains. That is the usual rule for 'washed out'."}], "yourTurn": [{"q": "A medicine with a half-life of 2 days is stopped. Roughly how long until it has washed out?", "a": "About 5 half-lives: around 10 days."}]}
:::

### Watch the level climb
Now take a tablet every day. Each new dose arrives before the last one has gone, so the level builds up. Compare a medicine that leaves fast with one that leaves slowly.

:::widget curve
{"kind": "half-life", "title": "Take a tablet every day and watch the level climb", "caption": "A short one (like venlafaxine) gives spiky levels that settle quickly and fall quickly. A long one (like fluoxetine) gives smooth levels that take a long time to settle and a long time to leave."}
:::

### How long until it is steady?
You have seen the level climb and flatten. Guess how many half-lives this takes.

:::widget guess
{"prompt": "With regular daily doses, how many half-lives does it take for a medicine to reach (nearly) steady state?", "min": 1, "max": 10, "unit": "half-lives", "answer": [4, 5], "reveal": "About 4 to 5 half-lives. After one half-life the level is half way to the plateau, after two it is three-quarters, after three seven-eighths, and after four or five it is close enough to call steady. The same rule tells you how long a medicine takes to wash out after stopping.", "clinician": "Accumulation follows 1 minus 0.5 to the power n, where n is the number of half-lives: 50%, 75%, 87.5%, 93.75%, 96.9%. Plasma levels drawn before about 4 to 5 half-lives after a dose change underestimate the eventual steady state."}
:::

### The climb and the fall in one picture
In the picture, the line reaches its plateau on this timetable. The same rule works in reverse: after the last tablet, a medicine is nearly gone in about 4 to 5 half-lives. So when the doctor changes a dose, the full effect of the change shows only after the new plateau is reached. A judgement made after two days comes too early.

:::widget figure
{"id": "pk-steady-state"}
:::

### Liver enzymes: why other medicines matter
Most of the work in the liver is done by one family of enzymes, called [[cytochrome P450 = a family of liver enzymes that change medicines so that the body can remove them]], or **CYP** (say "sip"). Each has a code name, such as CYP2D6, CYP2C19, CYP3A4 or CYP1A2. The picture shows them at work inside a liver cell.

:::widget figure
{"id": "liver-cell-cyp"}
:::

Two medicines can meet at the same enzyme. Then one changes the level of the other.

- An [[inhibitor = a medicine that slows an enzyme, so other medicines cleared by it build up]] slows the enzyme. The other medicine leaves more slowly, and its level **rises**. Side effects may follow.
- An [[inducer = a medicine or substance that speeds an enzyme up, so other medicines leave faster]] speeds the enzyme up. The other medicine leaves faster, and its level **falls**. It may stop working.

### What this means for a real patient
Some antidepressants are strong inhibitors: fluoxetine, paroxetine and fluvoxamine. Tobacco smoke is a common inducer, of CYP1A2. People also inherit faster or slower enzymes. So the same dose can be too much for one person and too little for another.

This is why one question belongs in every interview: "What else do you take, from any doctor or from the medical shop? Do you smoke?" The whole journey is told in more depth in [[the pharmacokinetics topic -> pharmacokinetics/0.3]].

:::recall
1. What are the four stages of pharmacokinetics? || Absorption, distribution, metabolism, excretion.
2. Define half-life. || The time for the blood level to fall by half.
3. How many half-lives to reach steady state, or to wash out? || About 4 to 5.
4. What does a CYP inhibitor do to another medicine's level? An inducer? || Raises it; lowers it.
:::

:::mcq
Q: Medicine A has a half-life of 6 hours; medicine B has a half-life of 4 days. Which statement is TRUE?
- A will take longer to reach steady state and to wash out after stopping
- *B will take longer to reach steady state and to wash out after stopping
- Both reach steady state after the first dose and wash out together
- Half-life does not affect how often either medicine has to be taken
> Both the climb to a steady level and the washing out take about 4 to 5 half-lives, so B, with the long half-life, is slower both ways. "A will take longer to reach steady state and to wash out after stopping" is the wrong way round: 6 hours is short. "Both reach steady state after the first dose and wash out together" is wrong, because the level needs repeated doses to build. "Half-life does not affect how often either medicine has to be taken" is wrong, since it decides how often a tablet is taken.
:::

## 0.4 What antidepressants are, and what they are not [core][starting]
Now you can say what these medicines are. **Antidepressants** are medicines that treat depression, and almost all of them raise the activity of serotonin, noradrenaline or both at synapses.

### The name is too narrow
The name tells you the first use that was found, not the only one. The same medicines help in anxiety disorders, OCD, PTSD, [[bulimia nervosa = an eating disorder with repeated binges followed by vomiting, fasting or other ways to undo them]], severe premenstrual mood changes (PMDD) and long-lasting pain.

So never guess the illness from the tablet. When you see an antidepressant on someone's prescription, ask: "Do you know what this one was given for?" The answer may be headaches.

### What they do not do
Families worry about four things. Here is the honest answer to each.

- **"Will it make her artificially happy?"** No. They are not happy pills. A well person who takes one does not feel joy.
- **"Will he become a different person?"** No. Most people who recover say, "I feel like myself again."
- **"Will she get addicted?"** Not in the way people do with alcohol. There is no craving, and no need for bigger and bigger doses. But the brain does adapt to the medicine, so stopping **suddenly** can feel very unpleasant. It is reduced slowly, with the doctor.
- **"Will he be fine tomorrow?"** No. Side effects can come first. The benefit builds slowly.

Sort these statements into myth and fact.

:::widget sort
{"prompt": "Myth or fact? Place each statement.", "buckets": ["Myth", "Fact"], "items": [{"text": "Antidepressants make anyone who takes them happy", "bucket": 0, "why": "They lift depression; they do not create euphoria in well people."}, {"text": "Side effects often come before the benefit", "bucket": 1}, {"text": "You can stop as soon as you feel better", "bucket": 0, "why": "Stopping early brings a high chance of relapse. Treatment continues for months after recovery."}, {"text": "They can cause craving, like alcohol", "bucket": 0}, {"text": "Stopping suddenly can cause dizziness and 'electric shock' feelings", "bucket": 1, "why": "These are discontinuation symptoms, not addiction."}, {"text": "They are also used for OCD, panic and some pain", "bucket": 1}, {"text": "If the first one fails, none will work", "bucket": 0, "why": "Many people who do not respond to the first respond to the next step."}]}
:::

### How soon does it help?
Many people have heard that nothing happens for a month. Make your guess first.

:::widget guess
{"prompt": "In people who will respond, how soon does some improvement usually begin after starting an antidepressant at a good dose?", "min": 0, "max": 8, "unit": "weeks", "answer": [1, 2], "reveal": "Often within the first 1 to 2 weeks, with fuller benefit building over the following weeks. Sleep, appetite and energy often improve before mood itself. The old belief that nothing happens for a month is not quite right.", "clinician": "Pooled data show most of the drug-placebo separation emerges in weeks 1 to 2; absence of any improvement (under 20% symptom reduction) by weeks 3 to 4 at a therapeutic dose strongly predicts non-response."}
:::

### Why the delay
The pump is blocked within hours, yet mood takes longer. The two cells must first [[adapt = here, to change slowly in answer to a medicine that is taken every day]]. The brake receptors quieten, the cell makes new proteins, and connections are rebuilt. The medicine gives the push, and the brain does the slow work.

:::sounds What you may hear in the first two weeks
"It has been ten days. My stomach is upset, I feel nothing good, and my mother says I should stop."
:::

This is the moment when many people give up, just before the help begins.

### Know when to call the doctor
Most early side effects fade. A few must not wait.

:::safety Call the prescriber the same day
New or stronger thoughts of dying, great restlessness, or a sudden odd "high" with little need for sleep. Young people under 25 need the closest watch in the first weeks. If there is immediate danger, call 112 or go to the nearest hospital, and do not leave the person alone.
:::

### Your place as a student
You are not the prescriber. You can still make treatment safer, because people often tell you what they hide from the doctor. What would you say to this aunt?

:::widget decide
{"scene": "Your aunt in Jaipur started sertraline for depression. After ten days she phones you: 'I feel a bit sick and jittery, and I'm not happier. These tablets are useless. I'm stopping them today.' You are a psychology student.", "ask": "What do you say?", "choices": [{"label": "'Yes, stop them. Try some herbal tea instead.'", "verdict": "harm", "outcome": "She stops, feels dizzy and low, and decides 'all medicines are bad'.", "why": "Advising someone to stop a prescribed medicine is outside your role, and early side effects often fade."}, {"label": "'Early side effects are common and often settle, and the benefit takes a little longer. Please don't stop suddenly. Can you call your doctor today and tell them exactly this?'", "verdict": "best", "outcome": "Her doctor reassures her, adjusts the timing to after food, and her nausea settles. A few weeks later she is sleeping and eating better.", "why": "You gave accurate general information, stayed in your role and sent her back to the prescriber."}, {"label": "'Double the dose so it works faster.'", "verdict": "harm", "outcome": "Her jitteriness and nausea get worse.", "why": "Never suggest dose changes. Only the prescriber decides."}]}
:::

Doses in this topic are here so that you can understand a prescription. They are not advice to take, stop or change a medicine. That decision belongs to the person and their doctor.

:::recall
1. Name four conditions besides depression treated with antidepressants. || Anxiety disorders, OCD, PTSD, chronic pain (also bulimia, PMDD).
2. Give three myths about antidepressants. || Happy pills; change personality; addictive like sleeping pills.
3. Why do antidepressants take time? || The brain must adapt: receptors, proteins and connections change after the pump is blocked.
:::

:::mcq
Q: Which statement about antidepressants is TRUE?
- They work fully on the first day, so a missed effect means the wrong medicine
- *Stopping them suddenly can cause unpleasant symptoms, so they are reduced slowly
- They cause craving and dose escalation, so they are kept for short courses
- They are only used for depression, so they have no place in treating anxiety
> The brain adapts to these medicines, so a sudden stop brings unpleasant symptoms, and the dose comes down in steps. "They work fully on the first day, so a missed effect means the wrong medicine" is wrong, because the benefit builds over weeks. "They cause craving and dose escalation, so they are kept for short courses" is wrong: that describes addiction. "They are only used for depression, so they have no place in treating anxiety" is wrong, since they also treat anxiety disorders, OCD, PTSD and some pain.
:::

## 0.5 Level check · Starting [starting]
Get 80% right, and the Beginner level opens. If you know this already, take the check now and move ahead.

:::mcq
Q: A neurotransmitter is best described as:
- A type of nerve cell that passes electrical signals from one region to another
- *A chemical messenger that carries a signal across the gap between neurons
- A brain region where signals from many neurons are collected and sorted
- A hormone made by the kidney that travels in the blood to reach the neurons
> A neurotransmitter carries the message across the gap. "A type of nerve cell that passes electrical signals from one region to another" is the neuron, which releases it. "A brain region where signals from many neurons are collected and sorted" is a place, not a chemical. "A hormone made by the kidney that travels in the blood to reach the neurons" travels in the blood and is not how neurons talk across a synapse.

Q: A receptor is:
- The gap between neurons where a messenger is released
- *A protein on a cell that a messenger or medicine fits into
- An enzyme that breaks down serotonin after it is used
- A blood vessel that carries a medicine to the neurons
> A receptor is the lock that the key fits. "The gap between neurons where a messenger is released" is part of the synapse. "An enzyme that breaks down serotonin after it is used" is monoamine oxidase. "A blood vessel that carries a medicine to the neurons" only brings the medicine near.

Q: A medicine that sits in a receptor and stops the real messenger acting is:
- An agonist
- A partial agonist
- *An antagonist
- An enzyme
> An antagonist blocks: it sits in the lock and turns nothing. "An agonist" turns the receptor fully on. "A partial agonist" turns it partly on. "An enzyme" breaks chemicals down and does not sit in the receptor.

Q: A partial agonist:
- Blocks the receptor completely and for hours
- *Switches the receptor on only part of the way
- Destroys the receptor so a new one must form
- Works only in the gut and never in the brain
> A partial agonist is a dimmer. "Blocks the receptor completely and for hours" describes an antagonist. "Destroys the receptor so a new one must form" is wrong, because the receptor stays whole. "Works only in the gut and never in the brain" is wrong: such receptors are in the brain too.

Q: What does the serotonin transporter (SERT) do?
- Makes serotonin from tryptophan inside the neuron
- *Recycles serotonin back into the sending neuron
- Breaks serotonin down inside the sending neuron
- Carries serotonin in the blood up to the brain
> SERT is the recycling pump, and SSRIs block it. "Makes serotonin from tryptophan inside the neuron" is the work of other enzymes in the cell. "Breaks serotonin down inside the sending neuron" is the work of monoamine oxidase. "Carries serotonin in the blood up to the brain" is wrong, because this pump sits in cell walls.

Q: Which enzyme breaks down serotonin, noradrenaline and dopamine inside neurons?
- CYP2D6
- *Monoamine oxidase
- Acetylcholinesterase
- Lactase
> Monoamine oxidase breaks down all three, and MAOIs block it. "CYP2D6" is a liver enzyme that changes medicines. "Acetylcholinesterase" breaks down acetylcholine. "Lactase" digests milk sugar.

Q: Autoreceptors on the sending neuron:
- Speed up release without limit once they are switched on
- *Act as a brake when plenty of messenger is around
- Are found only in the gut, where they control movement
- Are blocked by every antidepressant from the first dose
> Autoreceptors sense the level and turn release down. "Speed up release without limit once they are switched on" is the opposite of a brake. "Are found only in the gut, where they control movement" is wrong, since they sit on the sending neurons of the brain. "Are blocked by every antidepressant from the first dose" is wrong: an SSRI stimulates them first.

Q: Blocking histamine receptors in the brain usually causes:
- Alertness and weight loss
- *Sleepiness and increased appetite
- Tremor and a fast heartbeat
- Dry mouth only, with no sleepiness
> Histamine keeps us awake and holds appetite down, so a blocker brings sleep and hunger. "Alertness and weight loss" is the opposite. "Tremor and a fast heartbeat" has other causes. "Dry mouth only, with no sleepiness" comes from blocking acetylcholine.

Q: Which organ does most medicine metabolism?
- Kidney
- *Liver
- Lungs
- Spleen
> The liver holds most of the CYP enzymes. "Kidney" mainly removes what the liver has changed. "Lungs" and "Spleen" do very little of this work.

Q: A medicine's half-life is 1 day. After 2 days without a dose, what fraction is left?
- Half
- *A quarter
- An eighth
- None
> Half is left after one day, and half of that, a quarter, after two. "Half" is right for one day only. "An eighth" is right after three days. "None" is wrong, because it takes about five half-lives to be nearly gone.

Q: About how many half-lives does it take to reach steady state?
- Only one
- About two
- *Four to five
- Twenty or more
> Four to five, and the same rule tells you when it has washed out. "Only one" brings the level only half way. "About two" brings it to three quarters. "Twenty or more" is far longer than needed.

Q: A CYP inhibitor added to a patient's regular medicine will usually:
- Lower the regular medicine's level
- *Raise the regular medicine's level
- Have no effect
- Stop absorption
> The enzyme slows, less is cleared, and the level rises. "Lower the regular medicine's level" is what an inducer does. "Have no effect" is wrong when both meet at the same enzyme. "Stop absorption" is wrong, because this happens in the liver, after absorption.

Q: Which is TRUE about antidepressants?
- They are happy pills for anyone
- They change personality for good
- *Side effects can come before benefit
- They work only in mild sadness
> Side effects such as nausea often come in the first days, before the mood lifts. "They are happy pills for anyone" is a myth: a well person feels no joy from them. "They change personality for good" is a myth: people feel like themselves again. "They work only in mild sadness" is wrong: they help most in moderate to severe depression.

Q: Stopping an antidepressant suddenly is a problem mainly because:
- It is illegal without a letter from the prescriber
- *It can cause discontinuation symptoms and relapse
- It causes craving, as with alcohol and opioids
- It damages the liver, which had adapted to the dose
> The brain has adapted, so a sudden stop brings symptoms, and depression may return. "It is illegal without a letter from the prescriber" is wrong. "It causes craving, as with alcohol and opioids" belongs to addiction. "It damages the liver, which had adapted to the dose" is wrong, because stopping does not harm the liver.

Q: Which messenger is the brain's main calming brake?
- Glutamate
- Dopamine
- *GABA
- Noradrenaline
> GABA calms, and benzodiazepines and zuranolone act on its receptors. "Glutamate" is the main accelerator. "Dopamine" drives reward and movement. "Noradrenaline" raises alertness.
:::

# Part I · How they work

## 1.1 The big picture [core][beginner]
In Part 0 you met two pumps, an enzyme and a brake. Every class of antidepressant is named after what it does to one of these. 
### The first group: pump blockers
Start with the names you will see most in an Indian OPD. The brands in brackets are only examples, and brands change.

{rows}
| Class | What it does | Examples (Indian brands) |
|---|---|---|
| [[SSRIs = selective serotonin reuptake inhibitors: medicines that block the serotonin pump and little else]] | Block the serotonin pump, SERT | Sertraline (Serta, Daxid), escitalopram (Nexito, Stalopam), fluoxetine (Fludac, Prodep), paroxetine (Pexep), fluvoxamine (Fluvoxin), citalopram (Celica) |
| [[SNRIs = serotonin and noradrenaline reuptake inhibitors: medicines that block both of these pumps]] | Block SERT and NET | Venlafaxine (Venlor, Veniz XR), desvenlafaxine (D-Venlor), duloxetine (Duvanta, Dulane) |
| [[Tricyclics = older antidepressants that block two pumps and many other receptors as well]] (TCAs) | Block SERT and NET, and also several receptors nobody wanted to block | Amitriptyline (Tryptomer), imipramine (Depsonil), clomipramine (Clofranil), nortriptyline (Sensival), dothiepin |
| [[NDRI = noradrenaline and dopamine reuptake inhibitor: a medicine that blocks these two pumps, not the serotonin pump]] | Blocks NET and DAT, not SERT | Bupropion (Bupron SR, Smoquit) |

### The second group: brake, enzyme and receptor
These do not depend on a pump, or not only on a pump.

{rows}
| Class | What it does | Examples (Indian brands) |
|---|---|---|
| **Alpha-2 antagonist** (NaSSA) | Blocks the [[alpha-2 receptors = brake receptors that tell a nerve cell to release less noradrenaline and serotonin]], so more messenger is released. Also blocks 5-HT2A, 5-HT2C, 5-HT3 and H1 | Mirtazapine (Mirtaz, Mirnite) |
| [[MAOIs = monoamine oxidase inhibitors: medicines that stop the enzyme which breaks the monoamines down]] | Stop monoamine oxidase | Phenelzine, tranylcypromine. Moclobemide is **reversible** and acts on MAO-A only |
| **Serotonin modulators** | Block SERT, and also act on serotonin receptors directly | Trazodone (Trazonil), vortioxetine (Brintellix), vilazodone |
| **Melatonergic** | Turns on [[melatonin = the body's night signal, which helps to set the time of sleep]] receptors and blocks 5-HT2C | Agomelatine (Agoprex) |
| **Glutamate and neurosteroid medicines** (newer) | Block NMDA receptors, or strengthen GABA-A receptors | Esketamine, dextromethorphan with bupropion, zuranolone, brexanolone |

The last row has its own page: [[new and fast-acting medicines -> antidepressants/5.4]].

### Read a brand, find the class
A family rarely says "she takes an SSRI". They hand you a strip and say, "the Nexito one". So practise two steps. First turn the brand into the medicine: Nexito is escitalopram. Then turn the medicine into its class: escitalopram is an SSRI. Now you know what it does and what to ask about. If you do not know a brand, read the small print on the strip, where the real name must be written.

Sort these by class.

:::widget sort
{"prompt": "Place each medicine in its class.", "buckets": ["SSRI", "SNRI", "Tricyclic", "Other"], "items": [{"text": "Escitalopram", "bucket": 0}, {"text": "Duloxetine", "bucket": 1}, {"text": "Amitriptyline", "bucket": 2}, {"text": "Mirtazapine", "bucket": 3, "why": "Mirtazapine is an alpha-2 antagonist (NaSSA), not a pump blocker."}, {"text": "Fluvoxamine", "bucket": 0}, {"text": "Venlafaxine", "bucket": 1}, {"text": "Clomipramine", "bucket": 2, "why": "The most serotonergic tricyclic, used in OCD."}, {"text": "Bupropion", "bucket": 3, "why": "An NDRI: it blocks noradrenaline and dopamine pumps, not serotonin."}, {"text": "Agomelatine", "bucket": 3}, {"text": "Paroxetine", "bucket": 0}]}
:::

### Same target, different medicines
If all SSRIs block the same pump, why are there so many? Look at the shared action first.

:::widget synapse
{"drug": "ssri", "caption": "Every SSRI does this one thing at its main target."}
:::

The differences lie elsewhere: how long each one stays in the body, which liver enzymes it slows, and which extra receptors it touches. These small differences decide who should get which. One person needs a medicine that forgives a missed dose. Another takes five other tablets and needs one that disturbs nothing.

:::example Two people, one class
Imran, 22, forgets tablets. Mrs Nair, 70, takes medicines for her heart and blood pressure. Both may get an SSRI, but not the same one. You will see how to match them in [[choosing for the person -> antidepressants/3.3]].
:::

:::recall
1. Name the class and mechanism of: sertraline, venlafaxine, bupropion, mirtazapine. || SSRI (SERT block); SNRI (SERT and NET); NDRI (NET and DAT); alpha-2 antagonist.
2. Give two Indian brands each for sertraline and escitalopram. || Serta, Daxid; Nexito, Stalopam.
3. Which antidepressant is a melatonin agonist? || Agomelatine.
4. Which MAOI is reversible and MAO-A selective? || Moclobemide.
:::

:::mcq
Q: A prescription from a Delhi clinic says "Tab Nexito 10 mg OD". The medicine is:
- Sertraline
- *Escitalopram
- Fluoxetine
- Mirtazapine
> Nexito is a common Indian brand of escitalopram. "Sertraline" is sold as Serta or Daxid. "Fluoxetine" is sold as Fludac or Prodep. "Mirtazapine" is sold as Mirtaz or Mirnite.

Q: Which antidepressant does NOT act on the serotonin pump?
- Sertraline
- Venlafaxine
- Amitriptyline
- *Bupropion
> Bupropion blocks only the noradrenaline and dopamine pumps. "Sertraline" is an SSRI, so SERT is its main target. "Venlafaxine" is an SNRI and blocks SERT and NET. "Amitriptyline" is a tricyclic, and it blocks both of these pumps too.
:::

## 1.2 Why they take time, and how well they work [core][beginner]
You know that the pump is blocked within hours, and that mood lifts later. This section explains the wait, and then asks the question every family asks: do these medicines really work?

### The brake that must wear off
If more serotonin were the whole story, people would feel better on day one. They do not, and the first reason is the brake you met earlier.

When the pump is blocked, serotonin first rises around the cell bodies in the raphe nuclei. There it meets the [[5-HT1A autoreceptors = brake receptors on serotonin cells that slow the cell's own firing]]. The brake does its job: "Too much, slow down." So the cells fire less, and in the rest of the brain little changes.

With time the brake receptors become less sensitive and fewer in number. This is called [[desensitisation = a receptor answering less and less because it is stimulated all the time]]. Now the cells fire normally again **while the pump is still blocked**. Serotonin finally rises where it is needed.

:::analogy The thermostat
The autoreceptor is a thermostat. The medicine first fights the thermostat, which turns the heater down. Once the thermostat is reset, the heater can warm the room.
:::

### Two more slow steps
- **New growth.** Long stress shrinks connections between nerve cells. Antidepressants raise [[BDNF = brain-derived neurotrophic factor, a protein that helps nerve cells grow and connect]], a kind of fertiliser. New connections grow, above all in the hippocampus, the memory area. This ability to rebuild is called [[neuroplasticity = the brain's ability to change its connections]].
- **A new way of noticing.** A depressed person sees the one frown in a room of twenty faces. Within days of starting, before mood lifts, people begin to notice friendly faces and kind words more. As the world feels different, mood follows.

### The whole chain
Follow the steps from the first tablet to a better mood. Notice where the side effects come, and where the benefit comes.

:::widget flow
{"title": "From the first tablet to a lifted mood", "layout": "chain", "nodes": [{"id": "a", "label": "SERT blocked", "detail": "Within hours of the first dose, the serotonin pump is mostly blocked, both at nerve endings and around the cell bodies in the raphe."}, {"id": "b", "label": "Serotonin rises at the raphe", "detail": "Extra serotonin builds up first around the cell bodies, where 5-HT1A autoreceptors sit."}, {"id": "c", "label": "The brake bites", "detail": "The 5-HT1A autoreceptors sense the rise and slow the neurons' firing. Release in the cortex barely changes at first. Side effects from gut and spinal receptors arrive now."}, {"id": "d", "label": "The brake wears out", "detail": "With constant stimulation the autoreceptors desensitise and are reduced in number. Firing returns to normal while the pump is still blocked."}, {"id": "e", "label": "More release where it matters", "detail": "Now serotonin release in the prefrontal cortex, hippocampus and amygdala rises properly."}, {"id": "f", "label": "Genes and growth", "detail": "Changed signalling switches on genes such as BDNF. New dendritic spines and synapses grow; the hippocampus recovers some of what stress took."}, {"id": "g", "label": "Mood lifts", "detail": "Biased attention to bad news fades first, then sleep, energy and interest return, and mood follows."}], "edgeLabels": {"a>b": "hours", "c>d": "days to weeks", "e>f": "slow"}, "caption": "The early steps explain the early side effects; the later steps explain the delay in benefit."}
:::

The side effects come early because the gut feels serotonin at once. The benefit comes late because it waits for the brake and for growth. A person who knows this is less likely to stop in week two.

### The first weeks need watching
Energy can return before mood does. A few people, most of all those **under 25**, become restless in the first weeks, and suicidal thoughts can appear or grow stronger. This is uncommon, but it is the reason for the early visit.

:::safety Early review
See or call people under 30, and anyone at risk of suicide, **about one week** after starting, and often in the first month. Tell the person and the family which changes mean "call the same day": new thoughts of dying, great restlessness, no sleep, or an odd "high". What to ask is in [[how to ask about suicide -> suicide/2.1]].
:::

### When to say "this is not working"
Waiting too long is also a mistake. Some people sit for months on a tablet that does nothing. Make your guess.

:::widget guess
{"prompt": "At a good dose, if a patient has shown NO improvement at all, after how many weeks is it reasonable to say this medicine at this dose is unlikely to work?", "min": 1, "max": 12, "unit": "weeks", "answer": [3, 4], "reveal": "About 3 to 4 weeks with no improvement at all suggests that medicine at that dose will not work, so the plan should change (raise the dose or switch). If there is partial improvement, it is usually worth continuing longer, because response can keep building.", "clinician": "Non-improvement (under 20% reduction on a rating scale) at 2 to 4 weeks predicts non-response with high sensitivity. Partial response at 4 weeks: continue to 6 to 8 weeks before judging. In older adults, allow longer before deciding."}
:::

So ask at every visit: "What has changed, even a little?" A small early change is a good sign. No change at all, on a good dose taken every day, is a reason to act. The next steps are in [[when depression does not respond -> antidepressants/3.4]].

### How well do they work?
- They beat [[placebo = a dummy tablet with no medicine in it, used for a fair comparison]], and the gain is clearest in **moderate to severe** depression.
- In **mild** depression the gain over placebo is small. So psychological help and planned review come first.
- About **half** of people respond to the first antidepressant. To respond means that symptoms fall by at least half, which is not yet well. About a **third** reach [[remission = almost no symptoms left, so the person is well again]].
- Many of the others are helped by the next steps.
- Medicine **with** talking therapy works better than either alone when depression is moderate, severe or long-lasting.

:::word How to say it to a family
"This medicine helps many people, but not everyone, and we cannot know in advance. If this one does not help in a few weeks, there are other good options. We will not leave you alone with it."
:::

:::deeper Why does the average gain look so small?
In trials, people on placebo improve a lot too. They are seen often, listened to, and many would have improved with time. So the difference between the two groups is modest. An average also hides variety: some people gain a great deal, and others nothing. The gain against relapse is larger than the gain in the first weeks. People who recovered on a medicine and go on taking it relapse much less often than those who are moved to placebo.
:::

### If all are similar, how do we choose?
Between one antidepressant and another, the average difference in benefit is small. So the choice depends on the person: side effects, other medicines, other illnesses, safety if too much is taken, what helped before, and what the person prefers. Ask also what helped a brother or a parent, and what the person can pay for every month. The best tablet is one that is taken.

### Uses beyond depression: anxiety and OCD
The same medicine is used differently in different illnesses. Two rules matter most.

- **Anxiety disorders and PTSD: start at half the usual dose.** This covers panic disorder, generalised anxiety, social anxiety and PTSD. An anxious person feels every early jitter, and may take it for a new panic attack. So start low, then climb. More is in [[medicines for anxiety -> anxiety/3.2]].
- **OCD: go higher and wait longer.** Doses are often higher than in depression. Clomipramine, a tricyclic, also works.

How long must you wait in OCD before you judge the medicine? Guess.

:::widget guess
{"prompt": "OCD needs longer trials than depression. How many weeks at a good dose before judging an SSRI in OCD?", "min": 2, "max": 20, "unit": "weeks", "answer": [8, 12], "reveal": "About 8 to 12 weeks, often at the higher end of the dose range. Improvement in OCD is slower and more gradual than in depression.", "clinician": "Guidelines suggest at least 12 weeks at maximum tolerated dose before declaring SSRI non-response in OCD; doses above licensed maxima are sometimes used under specialist care."}
:::

### Other uses you will meet
Each of these can explain an antidepressant on the prescription of someone who was never depressed.

{rows}
| Use | Medicine |
|---|---|
| Bulimia nervosa | Fluoxetine, at a higher dose than in depression |
| Nerve pain, migraine prevention, tension headache | Low-dose amitriptyline; duloxetine for nerve pain |
| Premenstrual dysphoric disorder (severe mood symptoms before periods) | SSRIs, for some women only in the second half of the cycle |
| Premature ejaculation | Dapoxetine and other SSRIs: here the delay, usually a side effect, is the aim |
| Stopping smoking | Bupropion |
| Poor sleep with depression | Mirtazapine, or low-dose trazodone |

### Match the medicine to the use
Now match them. For each card, ask which extra action of the medicine is being used.

:::widget sort
{"prompt": "Which antidepressant suits each extra use?", "buckets": ["Bupropion", "Duloxetine", "Fluoxetine", "Mirtazapine"], "items": [{"text": "Stopping smoking", "bucket": 0}, {"text": "Diabetic nerve pain with depression", "bucket": 1}, {"text": "Bulimia nervosa", "bucket": 2}, {"text": "Depression with poor sleep and weight loss in an older adult", "bucket": 3}, {"text": "Depression in a teenager", "bucket": 2, "why": "Fluoxetine has the best evidence in young people."}, {"text": "Fibromyalgia with low mood", "bucket": 1}]}
:::

:::recall
1. Why does the antidepressant effect take time? || 5-HT1A autoreceptors must desensitise, and plasticity (BDNF, new synapses) takes time.
2. In which severity is the benefit over placebo clearest? || Moderate to severe.
3. Roughly what proportion respond to, and remit on, the first antidepressant? || About half respond; about a third remit.
4. How is dosing different in panic disorder and in OCD? || Panic: start at half dose. OCD: higher doses and longer trials.
5. What guides the choice between antidepressants? || Side effects, interactions, overdose safety, other illnesses, past response and preference.
:::

:::mcq
Q: A man with mild depression, no risk, wants "a quick tablet". Evidence suggests:
- Antidepressants work best in mild depression, so start an SSRI today and review later
- *The gain over placebo is small in mild depression; offer psychological help and review
- All patients need medicine; add psychological help only if two tablets have failed
- Benzodiazepines are better in mild depression; offer a short course and then review
> In mild depression the gain over placebo is small, so psychological help with a planned review comes first. "Antidepressants work best in mild depression, so start an SSRI today and review later" is the opposite of what trials show. "All patients need medicine; add psychological help only if two tablets have failed" is wrong, because many mild episodes improve without it. "Benzodiazepines are better in mild depression; offer a short course and then review" is wrong: they do not treat depression, and they can cause dependence.

Q: The receptor that first brakes serotonin firing when an SSRI is started is:
- 5-HT3 receptor
- *5-HT1A autoreceptor
- 5-HT2C receptor
- Histamine H1 receptor
> The 5-HT1A autoreceptor is the brake, and its slow desensitisation helps to explain the delay. "5-HT3 receptor" causes the early nausea. "5-HT2C receptor" is linked with early jitteriness. "Histamine H1 receptor" is linked with sleep and appetite.
:::

# Part II · The classes

## 2.1 SSRIs [core][beginner]
You know the mechanism already: an SSRI jams the serotonin pump. Now look at what that means for the person who takes it.

### Why they usually come first
SSRIs are the usual first choice for depression and for most anxiety disorders. They work for many people, one tablet a day is enough, and most people can live with the side effects. They are also much safer than the older tricyclics if too much is taken. No overdose is harmless, though, and every one needs a hospital.

Serotonin fibres reach almost everywhere, so an SSRI acts almost everywhere. Name the places in the picture, and say what each might do for mood, sleep or appetite.

:::widget figure
{"id": "serotonin-projections", "quiz": true}
:::

### One jammed pump, many effects
Play the signal with and without the SSRI. The release looks the same. Watch what happens at the pump.

:::widget release
{
 "transmitter": "serotonin",
 "title": "What an SSRI changes at the synapse",
 "caption": "Release and binding look the same; the difference is at the recycling pump, which is blocked, so serotonin stays in the gap and the message lasts longer. Every SSRI side effect comes from that extra serotonin reaching receptors in the gut, the spinal cord and elsewhere, not just the mood circuits."
}
:::

You can explain this to a patient in three sentences: "Your cells recycle this messenger very fast. The tablet slows the recycling. So the message lasts longer." Every side effect below comes from the same extra serotonin, reaching a place where it was not wanted.

### Side effects, and the receptor behind each
Read across each row: what the person feels, why, and what helps.

{rows}
| Side effect | Why | What helps |
|---|---|---|
| Nausea, loose stools | Extra serotonin at 5-HT3 receptors in the gut and brainstem | Take after food. It usually fades |
| Jitteriness, poor sleep | 5-HT2A and 5-HT2C receptors are stimulated before the brain adapts | Start low in anxiety, take in the morning |
| **Sexual problems**: low desire, late or no orgasm | 5-HT2A effects in the brain and spinal cord, and less dopamine | Common, and rarely told. Ask directly |
| Emotional blunting: "I feel nothing, good or bad" | Serotonin holds down the dopamine reward system | Tell the doctor. A lower dose or a change may help |
| Sweating, yawning | Serotonin effects in the brain | Usually mild |
| Bleeding or easy bruising | [[Platelets = tiny blood cells that stop bleeding by clumping together]] need SERT to collect the serotonin they use for clotting | Ask about aspirin, painkillers and blood thinners |
| Low sodium | The body holds on to too much water | Watch older adults and people on water tablets |

### Before the first tablet
The prescriber checks a few things, and your history can supply most of them.

- **Past highs.** Ask about days of great energy with little need for sleep. In bipolar disorder an antidepressant alone can set off [[mania = days of very high or irritable mood with great energy, little sleep and risky behaviour]].
- **Other medicines.** Painkillers such as ibuprofen or tramadol, blood thinners, migraine tablets called [[triptans = migraine medicines, such as sumatriptan, that act on serotonin receptors]].
- **Sodium**, in older adults and in people on water tablets.
- **An [[ECG = a tracing of the heart's electrical activity]]**, in heart disease, or before higher doses of citalopram or escitalopram.
- **Thoughts of suicide**, always.

:::safety Two serotonin medicines together
An SSRI with tramadol, a triptan or another serotonin medicine can push serotonin too high. Tremor, sweating, agitation and jerking legs within a day of a **new** medicine mean hospital now. This is [[serotonin syndrome -> antidepressants/3.1]]. With triptans the risk is small.
:::

### Two SSRIs at opposite ends
Fluoxetine and paroxetine block the same pump. Yet one is easy to stop and the other is not. Compare them point by point.

:::widget compare
{
 "title": "Two SSRIs at opposite ends",
 "a": {
  "label": "Fluoxetine",
  "points": [
   "Very long half-life, plus a long-lived active metabolite",
   "Missed doses barely matter; almost tapers itself",
   "Strong CYP2D6 inhibitor: raises many other medicines",
   "Long washout before an MAOI",
   "Can feel activating early on"
  ],
  "summary": "Forgiving to stop, awkward to combine."
 },
 "b": {
  "label": "Paroxetine",
  "points": [
   "Short half-life, and it slows its own breakdown",
   "Levels collapse when stopped: worst discontinuation",
   "Also a strong CYP2D6 inhibitor",
   "The most anticholinergic SSRI: dry mouth, constipation",
   "More weight gain; avoided in pregnancy"
  ],
  "summary": "Effective, but hard to come off."
 },
 "caption": "Both block the same serotonin pump."
}
:::

Fluoxetine stays so long because the liver turns it into **norfluoxetine**, which also works and leaves even more slowly. How slowly?

### How long fluoxetine stays
:::widget guess
{"prompt": "Fluoxetine's active metabolite, norfluoxetine, has a very long half-life. About how many days?", "min": 0, "max": 30, "unit": "days", "answer": [4, 16], "reveal": "Somewhere between about 4 and 16 days. That is why fluoxetine almost tapers itself when stopped, and why its effects on other medicines and its risk with MAOIs last for weeks after the last dose.", "clinician": "Fluoxetine half-life is 1 to 3 days after a single dose and 4 to 6 days with chronic use; norfluoxetine 4 to 16 days. Steady state takes about a month or more; washout before an MAOI is at least 5 weeks."}
:::

This long tail is a gift when tablets are forgotten. It is a problem when the next medicine must wait.

### Telling the SSRIs apart
Look for the one fact that makes each different.

{rows}
| SSRI | What makes it different |
|---|---|
| Fluoxetine | Very long half-life, so the mildest stopping symptoms. Slows CYP2D6 strongly. Best evidence in children and adolescents. Can make people restless |
| Sertraline | Widely used after a heart attack, in pregnancy and in breastfeeding. More loose stools |
| Escitalopram | Well tolerated, few interactions. Higher doses can lengthen the **QT interval** |
| Citalopram | QT lengthening limits the dose, more so in older adults |
| Paroxetine | Short half-life and the **worst stopping symptoms**. Dry mouth, weight gain. Avoided in pregnancy. Slows CYP2D6 strongly |
| Fluvoxamine | Used in OCD. Slows **CYP1A2** and CYP2C19 strongly, so clozapine, olanzapine, theophylline and caffeine build up |

The [[QT interval = the time on an ECG that the heart takes to recharge between beats]] matters because a heart that recharges too slowly can fall into a dangerous rhythm.

### Doses you will see on prescriptions
Usual adult doses, for reading a prescription only.

{rows}
${doseTable(["sertraline", "escitalopram", "fluoxetine", "paroxetine", "fluvoxamine", "citalopram"])}

Then the brands and what to watch:

{rows}
${notesTable({ sertraline: "Steps of 25 to 50 mg, with food", escitalopram: "ECG in heart disease or with other QT medicines", fluoxetine: "Morning. The level climbs for weeks: judge a new dose late", paroxetine: "Morning. Reduce very slowly", fluvoxamine: "Steps of 50 mg. Check clozapine, olanzapine and theophylline levels", citalopram: "Not with other medicines that lengthen QT" })}

### Sneha comes back after a few days
Early review is not a formality. How soon should a young person be seen?

:::widget guess
{"prompt": "After starting an antidepressant in someone under 30, how soon should they be reviewed?", "min": 0, "max": 8, "unit": "weeks", "answer": [1, 1], "reveal": "Within about 1 week, then often during the first month. Young people have a small rise in suicidal thinking early in treatment, so early, frequent contact is the rule.", "clinician": "NICE advises review after 1 week for those under 30 or at increased suicide risk, and after 2 weeks for others, then regularly (for example every 2 to 4 weeks) for the first 3 months."}
:::

Now decide for Sneha.

### What would you do for her?
:::widget decide
{"scene": "Sneha, 19, a first-year engineering student in Kota, has moderate depression and has been started on fluoxetine 20 mg. She returns a few days later and says she feels restless, can't sit still and has had new thoughts that 'it would be easier not to wake up'.", "ask": "What do you do?", "choices": [{"label": "Reassure her that this is normal and review in a month", "verdict": "harm", "outcome": "Days later she is taken to hospital in a suicidal crisis.", "why": "New or worse suicidal thinking and agitation early in treatment, in someone under 25, needs same-day review."}, {"label": "Assess suicide risk now, involve family with her consent, review the medicine (lower dose or change), see her again within days and limit supplies", "verdict": "best", "outcome": "Her risk is moderate. The dose is lowered, her sister keeps the tablets, and she is seen twice in the next week. The restlessness settles and her mood improves.", "why": "Activation and emergent suicidal thinking in young people is a known early risk. The answer is close monitoring and safety planning, not abandoning treatment altogether."}, {"label": "Double the dose so it works faster", "verdict": "harm", "outcome": "Her agitation worsens.", "why": "Activation is dose-related; increasing makes it worse."}]}
:::

:::recall
1. Name five common SSRI side effects and the receptor behind nausea. || Nausea, jitteriness, insomnia, sexual dysfunction, sweating; 5-HT3.
2. Which SSRI has the worst discontinuation and is avoided in pregnancy? || Paroxetine.
3. Which SSRI is first choice in adolescents, and why? || Fluoxetine: best evidence; long half-life.
4. Which SSRI strongly inhibits CYP1A2? || Fluvoxamine.
5. Which SSRIs carry a dose-related QT risk? || Citalopram and escitalopram.
:::

:::mcq
Q: A woman on fluoxetine starts a migraine medicine and within a day has tremor, sweating, agitation and twitching legs. Which medicine was most likely added?
- Paracetamol
- *Sumatriptan
- Propranolol
- Domperidone
> Sumatriptan is a triptan and acts on serotonin receptors, so with fluoxetine it can, rarely, cause serotonin syndrome. "Paracetamol" has no serotonin action of this kind. "Propranolol" slows the heart and calms tremor. "Domperidone" blocks dopamine in the gut.

Q: Why do SSRIs increase bleeding risk?
- They lower platelet count by stopping the bone marrow from making them
- *Platelets use SERT to take up serotonin for clotting, and SSRIs block it
- They thin the blood like warfarin, by blocking vitamin K in the liver
- They damage the stomach directly by removing its protective lining
> Platelets collect serotonin through SERT, and an SSRI blocks it, so they clump less well. The risk rises with aspirin, NSAIDs and blood thinners. "They lower platelet count by stopping the bone marrow from making them" is wrong: the number stays the same, the platelets work less well. "They thin the blood like warfarin, by blocking vitamin K in the liver" is wrong, because warfarin acts on clotting factors. "They damage the stomach directly by removing its protective lining" is wrong: that is what NSAIDs do.
:::

## 2.2 SNRIs, bupropion and mirtazapine [core][beginner]
SSRIs change one messenger. The three kinds of medicine here change something more, and that is why they suit different people.

### SNRIs: a second pump
An SNRI blocks the serotonin pump and the noradrenaline pump. Noradrenaline fibres start in a small blue spot in the brainstem, the [[locus coeruleus = a small group of brainstem cells that makes most of the brain's noradrenaline]], and spread widely. In the picture, follow them to the areas of attention, and down to the spinal cord.

:::widget figure
{"id": "noradrenaline-projections"}
:::

The second pump explains the extra help with energy and nerve pain. It also explains the new side effects: sweating, a faster pulse and **raised blood pressure**.

### See both pumps
In this picture the round pump carries serotonin back, and the square pump carries noradrenaline back. Find both jams.

:::widget figure
{"id": "snri-synapse"}
:::

Now both messengers stay longer in the gap. For the person this can mean more drive and less pain, and also a heart that beats a little faster. If someone on venlafaxine or duloxetine speaks of headaches or a pounding heart, pass it on to the psychiatrist the same day.

### The dose decides
Venlafaxine changes with its dose. At a low dose it works like an SSRI. Only at higher doses does it block the noradrenaline pump well. So blood pressure rises at higher doses, and it is measured at the start and after each increase. Duloxetine is different: it blocks both pumps at its usual dose. Move the dose in your mind as you look at the picture, and ask which pump is blocked first.

:::widget synapse
{"drug": "snri", "caption": "An SNRI blocks the serotonin pump and, increasingly at higher doses, the noradrenaline pump. Noradrenaline adds energy and pain relief, and also sweating, raised blood pressure and a faster pulse."}
:::

### The three SNRIs
{rows}
| Medicine | Useful when | Watch for |
|---|---|---|
| Venlafaxine | Depression, generalised anxiety, panic, social anxiety | Blood pressure at higher doses. Hard to stop: dizziness and electric feelings. Riskier than an SSRI if too much is taken, so small supplies |
| Desvenlafaxine | The same uses. It is what the body makes from venlafaxine | Blood pressure. Depends less on CYP2D6. Lower dose in kidney disease |
| Duloxetine | Depression with **pain**: diabetic nerve pain, fibromyalgia, back pain. Also generalised anxiety | Nausea, slow urine flow. **Not in liver disease or heavy drinking** |

Ask about missed doses. With venlafaxine even one late tablet can bring dizziness.

### Bupropion: the energising one
Bupropion blocks the noradrenaline and dopamine pumps, weakly, and leaves serotonin alone. So it does not cause sexual side effects or weight gain. It suits a person with tiredness, low drive and too much sleep, and it helps people **stop smoking**.

It can make anxiety and poor sleep worse, and it does not treat anxiety disorders on its own. It also slows CYP2D6 strongly.

:::safety Ask about fits first
Bupropion can cause a [[seizure = a fit: a sudden burst of electrical activity in the brain]], and the risk rises with the dose. It is **not** used in epilepsy, in bulimia or anorexia nervosa, during withdrawal from alcohol or benzodiazepines, or after a serious head injury.
:::

### Is bupropion a stimulant?
Families ask this, because it touches dopamine. Blocking a pump is mild: dopamine lingers only when the cell fires. Amphetamine makes the pump run backwards and pushes dopamine out all the time. Play both.

:::widget release
{
 "transmitter": "dopamine",
 "title": "Bupropion and amphetamine: blocking the pump or reversing it",
 "caption": "Pick SSRI to stand in for bupropion here: it blocks the dopamine and noradrenaline pumps, so released dopamine lingers, but only when the neuron fires. Now pick Amphetamine: the pump runs backwards and pushes dopamine out even without a signal. That is why bupropion is a mild, slow antidepressant and amphetamine is a strong stimulant with misuse potential."
}
:::

### Mirtazapine: the sleepy, hungry one
Mirtazapine blocks no pump. It blocks the alpha-2 brake, so cells release more noradrenaline and serotonin.

:::widget receptor
{"receptor": "alpha-2", "title": "Mirtazapine at the brake receptor", "caption": "Noradrenaline normally acts as the full agonist at its own alpha-2 brake, telling the neuron to release less. The brake signal drops to background, so the neuron releases more noradrenaline, and more serotonin too, because alpha-2 brakes also sit on serotonin nerve endings."}
:::

It blocks other receptors too, and each one explains something you will see.

- **5-HT2A, 5-HT2C and 5-HT3**: less anxiety, better sleep, little nausea, few sexual problems.
- **H1 (histamine), very strongly**: sleepiness and **weight gain**.

It suits an older person who sleeps badly and has lost weight, and it can be used in heart disease.

:::trap "A higher dose will be too sleepy"
Often it is the reverse. A low dose already blocks H1 fully. At higher doses the extra noradrenaline wakes the person a little.
:::

Very rarely it lowers the white blood cells. Tell the person: "If you get a sore throat with fever, see a doctor and have a blood test."

### Doses you will see on prescriptions
Usual adult doses for one day, for reading a prescription.

{rows}
${doseTable(["venlafaxine", "desvenlafaxine", "duloxetine", "bupropion", "mirtazapine"])}

### Brands and practice points
{rows}
${notesTable({ venlafaxine: "Raised in steps of 75 mg. Blood pressure at the start and at each increase. Reduced very slowly", desvenlafaxine: "Lower dose in kidney disease", duloxetine: "A start at 30 mg means less nausea. Not with fluvoxamine or ciprofloxacin, which raise its level", bupropion: "Doses at least 8 hours apart, to limit the risk of a seizure. Second dose not late in the day", mirtazapine: "Taken at night. Raised in steps of 15 mg. Sometimes added to an SNRI in resistant depression" })}

### Choose for Mr Iyer
Now use all of it. List his problems first, then ask which side effects would harm him and which would help him.

:::widget decide
{"scene": "Mr Iyer, 74, a retired schoolteacher in Coimbatore, has moderate depression. He sleeps three hours a night, has lost 6 kg, has type 2 diabetes with painful feet, takes a water tablet for blood pressure, and had a small heart attack last year.", "ask": "Which first choice fits his whole picture best?", "choices": [{"label": "Amitriptyline at night, for sleep and nerve pain", "verdict": "harm", "outcome": "He becomes confused, constipated, dizzy when standing and falls in the bathroom.", "why": "Tricyclics in an older man with heart disease bring anticholinergic, alpha-1 and cardiac risks."}, {"label": "Mirtazapine 7.5 to 15 mg at night, with a sodium check and pain review", "verdict": "best", "outcome": "He sleeps better within days, his appetite returns, and his mood lifts over the following weeks. Sodium stays normal.", "why": "Sedation and appetite help his main problems, it is safe after a heart attack, has little effect on sodium compared with SSRIs, and causes few interactions."}, {"label": "Duloxetine for the pain, plus his water tablet", "verdict": "ok", "outcome": "His pain eases somewhat, but his sleep is still poor and he loses more weight; his sodium drifts down.", "why": "Reasonable for pain, but it does not help sleep or appetite, and it carries an SSRI-like sodium risk with the diuretic. Sertraline or mirtazapine fit better."}]}
:::

:::recall
1. What happens to blood pressure on venlafaxine at higher doses, and why? || It rises, because noradrenaline reuptake is blocked more at higher doses.
2. Which antidepressant for depression with diabetic neuropathy? || Duloxetine.
3. Name four situations where bupropion is avoided. || Epilepsy, eating disorders, alcohol or benzodiazepine withdrawal, head injury.
4. Which receptor explains mirtazapine's sedation and weight gain? || Histamine H1.
5. Why does mirtazapine cause little sexual dysfunction or nausea? || It blocks 5-HT2A, 5-HT2C and 5-HT3 receptors rather than stimulating them.
:::

:::mcq
Q: A 30-year-old man with depression, low energy and oversleeping wants to quit smoking and is worried about sexual side effects. He had a seizure after a head injury two years ago. The best response is:
- Bupropion is ideal for all his needs, and an old seizure from an injury does not matter
- *Bupropion fits his symptoms, but the seizure history makes it unsuitable; choose another
- Mirtazapine, for energy, because it is alerting and also reduces the wish to smoke
- Paroxetine, for smoking, because it is also the SSRI with the fewest sexual side effects
> His tiredness, long sleep and smoking all fit bupropion, but a past seizure after a head injury rules it out. "Bupropion is ideal for all his needs, and an old seizure from an injury does not matter" forgets the seizure. "Mirtazapine, for energy, because it is alerting and also reduces the wish to smoke" is wrong, because it makes people sleepy. "Paroxetine, for smoking, because it is also the SSRI with the fewest sexual side effects" is wrong: it does not help people stop smoking, and it often causes sexual side effects.

Q: Which antidepressant is LEAST likely to cause sexual dysfunction?
- Paroxetine
- Venlafaxine
- *Mirtazapine
- Sertraline
> Mirtazapine blocks 5-HT2A instead of stimulating it, so sexual problems are few. Bupropion is the other well-known choice. "Paroxetine" is among the worst for this. "Venlafaxine" and "Sertraline" raise serotonin at the same receptors and often cause it.
:::

## 2.3 Tricyclics [core][beginner]
Tricyclics came before SSRIs. The name comes from the three rings in their chemical shape. They work as well as SSRIs for many people, and they are cheap and easy to find in India. So why are they second choice? The answer lies in the receptors that nobody wanted to block.

### Two pumps, and more
A tricyclic blocks SERT and NET, as an SNRI does. In the picture, count what else it blocks.

:::widget figure
{"id": "tca-synapse"}
:::

Those extra blocks give most of the side effects. Learn the four, and you can work out the rest.

:::mnemonic The four extra blocks that explain every tricyclic side effect
| Receptor blocked | Effects |
|---|---|
| Muscarinic (anticholinergic) | Dry mouth, constipation, urinary retention, blurred vision, fast pulse, confusion in older adults |
| Histamine H1 | Sedation, weight gain |
| Alpha-1 adrenergic | Dizziness on standing, falls |
| Cardiac sodium channels | Slowed heart conduction, arrhythmias: lethal in overdose |
:::

[[Muscarinic receptors = one family of receptors for acetylcholine, found in glands, gut, bladder, eye and brain]] are where dry mouth and constipation come from. Medicines that block them are called [[anticholinergic = blocking acetylcholine, which gives dry mouth, constipation, blurred sight and confusion]].

### Why the heart is at risk
Heart muscle cells pass the beat along by letting sodium in through tiny channels. Tricyclics block these channels. At usual doses a healthy heart copes. When the level is too high, the beat spreads slowly, and on the ECG the [[QRS = the tall spike on an ECG, which shows the beat spreading through the main chambers]] becomes **wide**. Dangerous rhythms can follow.

### Safety shapes the prescription
Because a high level is so dangerous, safety is planned at the first prescription and not later.

- Ask every person about suicidal thoughts before a tricyclic is started.
- For anyone at risk, the prescriber chooses another medicine.
- If a tricyclic is needed, supplies are small and a trusted person keeps them, with consent.
- Tablets are kept away from children. This includes low doses given for headache or sleep.

Dothiepin (also called dosulepin) is generally avoided for new prescriptions, for safety.

### If too much has been taken
:::safety An emergency, even if the person looks well
Call 112 or go to the nearest hospital at once, and take the packets along. Do not wait for signs. The person can worsen quickly.
:::

At the hospital, doctors look for drowsiness, dry hot skin, wide pupils, a full bladder, a slow bowel, seizures, low blood pressure and a wide QRS. They protect breathing and watch the heart. **Intravenous sodium bicarbonate** treats a wide QRS or a dangerous rhythm. Benzodiazepines treat seizures. Activated charcoal is given only early, and only if the airway is safe. Flumazenil is avoided, because it can bring on seizures.

### Practise: is this tricyclic toxicity?
Read the signs and tick what fits. Two signs are there to mislead you.

:::widget build
{"vignette": "A 26-year-old woman is brought to the emergency department. Her family fears that she has taken too much of her mother's amitriptyline. She is drowsy, her skin is hot and dry, pupils are dilated, pulse is 128, BP 88/50, and she has not passed urine. Her ECG shows a QRS of 140 ms. Her temperature is normal and she has no clonus.", "rule": "Tick every feature of tricyclic toxicity that is present. Two or more, including one core cardiac sign, means treat as severe.", "symptoms": [{"label": "Wide QRS on ECG", "present": true, "core": true, "why": "Sodium-channel block: the most important sign; predicts seizures and arrhythmia."}, {"label": "Low blood pressure", "present": true, "core": true, "why": "Alpha-1 block plus myocardial depression."}, {"label": "Dry, hot skin and dilated pupils", "present": true, "why": "Anticholinergic signs."}, {"label": "Fast pulse", "present": true}, {"label": "Urinary retention", "present": true}, {"label": "Clonus and very brisk reflexes", "present": false, "why": "That points to serotonin syndrome, not tricyclic toxicity."}, {"label": "Pinpoint pupils", "present": false, "why": "Pinpoint pupils suggest opioids."}, {"label": "Profuse sweating", "present": false, "why": "Anticholinergic toxicity gives dry skin."}], "need": 2, "needCore": true, "verdict": "This is severe tricyclic toxicity: sodium-channel block (wide QRS, hypotension) with an anticholinergic picture. Give intravenous sodium bicarbonate, monitor continuously, and be ready to treat seizures with a benzodiazepine."}
:::

### Who should not take them
They are avoided:

- after a recent heart attack, and in [[heart block = a condition in which the heart's electrical signal is slowed or stopped on its way]]
- in narrow-angle glaucoma, because eye pressure can rise suddenly
- with an enlarged prostate, because urine may stop
- in older adults where possible, because of confusion and falls

### Where they still help
Old does not mean useless. In **low doses at night**, amitriptyline (10 to 25 mg) is widely used for nerve pain, headache and poor sleep. **Clomipramine** has the strongest serotonin effect of the group and is used in OCD. **Nortriptyline** causes less dry mouth and less sleepiness than amitriptyline.

Put an SSRI and a tricyclic side by side.

:::widget compare
{"title": "An SSRI and a tricyclic, side by side", "a": {"label": "Sertraline (SSRI)", "points": ["Blocks the serotonin pump, little else", "Early nausea, loose stools, sexual side effects", "Little sedation, no dry mouth", "Safer if too much is taken, though hospital is still needed", "Usable after a heart attack and in older adults"], "summary": "First-line: as effective for most, easier to live with and far safer."}, "b": {"label": "Amitriptyline (tricyclic)", "points": ["Blocks serotonin and noradrenaline pumps plus muscarinic, H1, alpha-1 and sodium channels", "Dry mouth, constipation, sedation, weight gain, dizziness on standing", "Confusion and falls in older adults", "Dangerous to the heart if too much is taken", "Low doses still useful for pain and migraine"], "summary": "Second-line for depression; keep supplies small and avoid in heart disease and older adults."}, "caption": "The benefit for mood is similar; almost every difference comes from the extra receptors the tricyclic blocks."}
:::

### Doses you will see on prescriptions
Usual adult doses for one day. Notice how far the pain dose is from the antidepressant dose.

{rows}
${doseTable(["amitriptyline", "imipramine", "clomipramine", "nortriptyline"])}

### Brands and practice points
{rows}
${notesTable({ amitriptyline: "Raised in steps of 25 mg every few days, as tolerated. ECG over age 50 or in heart disease", imipramine: "The same steps and the same ECG rule", clomipramine: "Seizure risk rises with the dose. Strong serotonin effect, so check for other serotonin medicines", nortriptyline: "Works best within a range of blood levels, so a level is useful" })}

Many tablets sold in India mix a tricyclic with a second medicine, such as amitriptyline with chlordiazepoxide. Read the strip. Single medicines are better, because each dose can then be changed or stopped by itself.

:::recall
1. List the four receptor blocks of tricyclics with one effect each. || Muscarinic (dry mouth), H1 (sedation), alpha-1 (dizziness on standing), sodium channel (arrhythmia).
2. What is the treatment for wide QRS in tricyclic overdose? || Intravenous sodium bicarbonate.
3. Which tricyclic is used in OCD? || Clomipramine.
4. Name three conditions in which tricyclics are avoided. || Recent heart attack or heart block, narrow-angle glaucoma, prostate enlargement.
:::

:::mcq
Q: A young man on amitriptyline for back pain may have taken too much of it. The most dangerous effect to watch for is:
- Weight gain with a rise in blood sugar
- *Heart rhythm problems (wide QRS) and seizures
- Sexual dysfunction and low desire for weeks
- Hair loss and a skin rash over some days
> Blocked sodium channels in the heart widen the QRS and can cause deadly rhythms, and seizures may come too. "Weight gain with a rise in blood sugar" is a slow effect of ordinary use. "Sexual dysfunction and low desire for weeks" is troublesome but not dangerous. "Hair loss and a skin rash over some days" is not a danger here.
:::

## 2.4 MAOIs [extra][beginner]
All the classes so far leave the enzyme alone. MAOIs do the opposite: they leave the pump alone and stop the enzyme. They were the first antidepressants, and today they are rarely used in India. Specialists keep them for depression that has resisted other treatment, or for [[atypical depression = depression in which mood still lifts for good news, with more sleep, more appetite and heavy limbs]].

### The enzyme switched off
Watch what happens to the serotonin that the pump brings back. It is no longer destroyed.

:::widget synapse
{"drug": "maoi", "caption": "An MAOI does not touch the pump. It stops the enzyme that destroys serotonin, noradrenaline and dopamine, so more is stored and released. The same enzyme in the gut normally destroys tyramine from food."}
:::

More messenger is stored, so each signal releases more. This is true for serotonin, noradrenaline and dopamine together. That broad action is the strength of an MAOI. It is also the problem, because the same enzyme protects us from certain foods, as you will see below.

### Play the signal
Compare this with an SSRI. There, the pump was jammed and serotonin waited in the gap. Here the pump still turns and brings serotonin home as usual. The change is inside the cell: what comes back is kept, not destroyed, so the bags are fuller the next time a signal arrives. Watch the store, not the gap.

:::widget release
{
 "transmitter": "serotonin",
 "title": "An MAOI: the enzyme switched off",
 "caption": "Pick MAOI and play the signal. The pump still works, but the enzyme that breaks down recycled serotonin is blocked, so the stores fill and each signal releases more. In the gut the same enzyme normally destroys tyramine from food, which is why diet matters on the older, irreversible MAOIs."
}
:::

### Old and new, A and B
There are two forms of the enzyme. **MAO-A** breaks down serotonin and noradrenaline, and works in the gut too. **MAO-B** works mainly on dopamine in the brain.

- **Phenelzine and tranylcypromine** block both forms, and the block is **irreversible**: it lasts until the body makes new enzyme, about two weeks.
- **Moclobemide** blocks only MAO-A, and it lets go again. It is **reversible**, so the danger from food is much lower at usual doses.
- **Selegiline** at low doses blocks MAO-B. It is used in Parkinson's disease. In some countries a skin patch is used for depression.

Find the blocked enzyme in this picture.

:::widget figure
{"id": "maoi-synapse"}
:::

### The cheese reaction
[[Tyramine = a substance in aged and fermented food that makes nerve endings release noradrenaline]] is in many old or fermented foods. Normally MAO-A in the gut destroys it. With an irreversible MAOI it passes into the blood, and noradrenaline pours out. Blood pressure shoots up. This is a [[hypertensive crisis = a sudden, dangerous rise in blood pressure that can damage the brain and heart]].

Foods to avoid: aged cheese, cured or fermented meat and fish, soy sauce, yeast extract, broad bean pods and some draught beers. Fresh paneer, fresh milk and fresh curd are usually fine.

:::safety Pounding headache on an MAOI
A sudden pounding headache, a stiff neck and a racing heart mean hospital at once. There is a risk of stroke.
:::

### Medicines that must not be mixed
Many ordinary medicines are dangerous with an MAOI. Two different things can go wrong.

- **Too much serotonin**: other antidepressants, tramadol, pethidine, dextromethorphan (in many cough syrups), linezolid (an antibiotic), methylene blue.
- **Too much noradrenaline**: decongestants for a blocked nose, and stimulants.

So the person carries a card and shows it to every doctor, dentist and chemist.

### The waiting time
Because the block or the old medicine lingers, a gap is needed between an MAOI and any other antidepressant. This gap is the [[washout = a planned gap without either medicine, so that the first has left before the second starts]]. Guess the longest one.

:::widget guess
{"prompt": "After stopping fluoxetine, how many weeks should pass before starting an irreversible MAOI?", "min": 0, "max": 10, "unit": "weeks", "answer": [5, 6], "reveal": "At least 5 weeks, because fluoxetine and norfluoxetine linger. After most other SSRIs and SNRIs the gap is about 1 to 2 weeks. For clomipramine and imipramine it is 3 weeks, in both directions. After stopping an irreversible MAOI, wait 2 weeks before starting another antidepressant, because the body must make new enzyme.", "clinician": "Washouts: fluoxetine to MAOI at least 5 weeks; other SSRIs and venlafaxine to MAOI at least 1 week (2 weeks for sertraline per some labels); irreversible MAOI to any serotonergic drug 2 weeks; moclobemide 24 hours."}
:::

:::recall
1. What is the tyramine reaction? || A hypertensive crisis from tyramine-rich foods when MAO-A in the gut is blocked.
2. Name five foods to avoid on an irreversible MAOI. || Aged cheese, cured meats, soy sauce, yeast extract, fermented fish, broad bean pods, some draught beers.
3. Name four drugs dangerous with MAOIs. || Other antidepressants, tramadol, pethidine, dextromethorphan (also linezolid, decongestants).
:::

:::mcq
Q: A patient on phenelzine eats aged cheese and develops a sudden severe headache with very high blood pressure. This is:
- Serotonin syndrome from the cheese
- *A tyramine (hypertensive) reaction
- Neuroleptic malignant syndrome (NMS)
- A first attack of severe migraine
> Tyramine from the cheese was not destroyed, noradrenaline poured out, and blood pressure shot up. Diet rules prevent this. "Serotonin syndrome from the cheese" shows as jerking muscles, brisk reflexes and sweating, after two serotonin medicines. "Neuroleptic malignant syndrome (NMS)" follows antipsychotics and brings stiff muscles over days. "A first attack of severe migraine" does not explain very high blood pressure after cheese on an MAOI.
:::

## 2.5 The others [extra][beginner]
A few antidepressants fit none of the earlier groups. Each has one use and one warning to remember.

### Trazodone: used mostly for sleep
Trazodone blocks 5-HT2A, H1 and alpha-1 receptors, and the serotonin pump only weakly. So at a low dose it is mainly a sleeping aid. Full antidepressant doses are much higher. Alpha-1 receptors keep blood vessels tight, so blocking them brings dizziness on standing.

:::safety A painful erection that will not go
Trazodone can rarely cause [[priapism = a painful erection that lasts for hours without desire]]. It is an emergency, because the tissue can be damaged for life. Go to an emergency department **at once**. Tell men this before the first tablet, since shame makes people wait.
:::

### Vortioxetine and vilazodone: pump plus receptors
Both block the serotonin pump and also touch serotonin receptors directly. Vilazodone partly turns on 5-HT1A. Vortioxetine acts on more serotonin receptors than any other antidepressant: it turns some on and blocks others, such as 5-HT3 and 5-HT7.

The idea is to quieten the brake sooner. Try the partial key.

:::widget receptor
{"receptor": "5-HT1A", "title": "Vilazodone and vortioxetine: a pump blocker with a partial key", "caption": "Pick Partial agonist: that is vilazodone at 5-HT1A. Both medicines block SERT and also switch on 5-HT1A receptors directly. The idea is to turn the autoreceptor brake down sooner, so release rises without waiting so long. Whether this truly speeds recovery is still argued."}
:::

### What this means for the person
Vortioxetine may help thinking and concentration a little, and it causes fewer sexual problems than an SSRI. Nausea is common. Its dose is halved when a strong CYP2D6 inhibitor is added, such as bupropion, fluoxetine or paroxetine. Vilazodone must be taken with food, or too little is absorbed. Both cost more than an ordinary SSRI, and that matters when a family pays each month. A cheaper tablet taken every day does more good than a costly one that runs out.

### Agomelatine: the body-clock one
Agomelatine turns on the melatonin receptors MT1 and MT2, and blocks 5-HT2C. It is taken at bedtime and helps the timing of sleep. It has few sexual side effects, and stopping it is easy.

Its warning is the **liver**. Blood tests are done before the first tablet and again and again in the first months. It is not used in liver disease or over the age of 75.

:::safety Signs of liver trouble
Yellow eyes, dark urine, itching or pain under the right ribs: stop the tablet and see a doctor the same day.
:::

### How long the liver is watched
Families often skip the later tests because the person feels well. Guess how long the testing goes on.

:::widget guess
{"prompt": "Agomelatine needs repeated liver tests. Over roughly how many weeks after starting (or raising the dose) are they repeated?", "min": 0, "max": 52, "unit": "weeks", "answer": [24, 24], "reveal": "Tests are done at baseline and then repeatedly over about the first 24 weeks (around weeks 3, 6, 12 and 24), and again after any dose increase, then when clinically indicated.", "clinician": "Liver function tests at baseline, then at about 3, 6, 12 and 24 weeks, repeating the schedule after a dose increase. Stop if transaminases exceed 3 times the upper limit of normal or if jaundice appears."}
:::

### Doses you will see on prescriptions
Usual adult doses for one day. Look at the distance between the sleep dose and the antidepressant dose of trazodone.

{rows}
${doseTable(["trazodone", "vortioxetine", "agomelatine"])}

### Brands and practice points
{rows}
${notesTable({ trazodone: "Raised in steps of 50 mg. Warn about priapism and dizziness", vortioxetine: "Half the dose with bupropion, fluoxetine or paroxetine", agomelatine: "Liver tests before starting, at about 3, 6, 12 and 24 weeks, and again after a dose increase. Stopped if liver enzymes rise above three times the normal limit" })}

One more medicine works in a completely new way: esketamine, a nasal spray given in a clinic. Read about it in [[new and fast-acting medicines -> antidepressants/5.4]].

:::recall
1. Which antidepressant can cause priapism? || Trazodone (alpha-1 block).
2. What blood test must be monitored on agomelatine? || Liver function tests.
3. Which antidepressant has the broadest set of direct serotonin receptor actions? || Vortioxetine.
:::

:::mcq
Q: A man on trazodone for sleep has a painful erection that has lasted 4 hours. The correct advice is:
- Wait until morning and see a GP then
- Take an extra dose and try to sleep
- *Go to an emergency department now
- Drink plenty of water and lie down
> This is priapism, and hours matter for the tissue. "Wait until morning and see a GP then" risks lasting damage. "Take an extra dose and try to sleep" makes it worse, because trazodone is the cause. "Drink plenty of water and lie down" does nothing for blood that is trapped.
:::

## 2.6 Side effects that matter in practice [core][beginner]
You now know the classes. In practice a patient does not say "I have an H1 effect". She says, "I am so sleepy that I burnt the rotis." This section starts from the complaint.

### Ask, because people will not tell
Many people stop a tablet and say nothing. So ask kindly and by name:

- "Many people on this tablet notice changes in their sex life. Has that happened to you?"
- "Any dizziness when you stand up? Any falls?"
- "Do your feelings seem flat, the good ones too?"
- "Have you missed any tablets, or thought of stopping?"

### Three that can be dangerous
Look at who is at risk. That tells you when to worry.

{rows}
| Danger | Who is at risk | What to do |
|---|---|---|
| **Low sodium** | Older adults, women, people with low body weight or on water tablets. SSRIs and SNRIs | Blood test before and early on. Confusion, falls, headache or nausea: test the same day. Mirtazapine and bupropion carry less risk |
| **Bleeding** | With painkillers such as ibuprofen, aspirin or blood thinners. Older age, a past ulcer | Avoid the mix, or add a medicine that protects the stomach. Black stools: hospital |
| **Heart rhythm (long QT)** | Citalopram and escitalopram at higher doses, tricyclics. More with other QT medicines, low potassium or low magnesium | Keep to the dose limits. ECG when there are risks. Fainting: hospital |

### Two changes in the mind to watch
- **Early suicidal thoughts.** The concern is greatest **under 25** and in the first weeks. Warn the person and the family, review early and often, and keep supplies small.
- **A switch to mania.** The risk is higher with bipolar disorder in the person or the family, or when depression began young. Ask about past highs before starting. In bipolar disorder an antidepressant is not given without a [[mood stabiliser = a medicine that prevents both highs and lows, such as lithium]]. See [[treating bipolar depression -> bipolar/3.2]].

### Why sodium falls
SSRIs can raise [[ADH = antidiuretic hormone, a body signal that tells the kidneys to hold on to water]]. The kidneys keep water, and the blood becomes diluted, like dal with too much water added. The salt is the same, but the taste is weak. Doctors call this **SIADH**, the syndrome of inappropriate antidiuretic hormone. The brain suffers first, so the signs are confusion and falls.

When does it usually show?

:::widget guess
{"prompt": "SSRI-related low sodium usually appears early. Within roughly how many weeks of starting does it most often show up?", "min": 0, "max": 12, "unit": "weeks", "answer": [2, 4], "reveal": "Most cases appear within the first 2 to 4 weeks, so a sodium check at baseline and again within the first month is wise in older adults and anyone on a diuretic.", "clinician": "Hyponatraemia usually develops within 30 days of starting. Check sodium at baseline and at 2 and 4 weeks in high-risk patients (over 65, diuretics, low weight, previous hyponatraemia), and if confusion, falls or seizures occur."}
:::

### The old lady who is suddenly muddled
New confusion over days is not dementia. It is [[delirium = sudden confusion over hours or days, caused by a physical problem]] until proved otherwise, and it has a cause that can be found. What comes first here?

:::widget decide
{"scene": "Mrs D'Souza, 78, in Mangalore, takes a water tablet. She started citalopram recently. Her son says she is drowsy, muddled, and fell twice this week. The GP wonders about dementia.", "ask": "What first?", "choices": [{"label": "Increase citalopram, because her depression is worse", "verdict": "harm", "outcome": "Her sodium falls further and she has a seizure.", "why": "Confusion and falls soon after an SSRI in an older person on a diuretic must be checked for hyponatraemia first."}, {"label": "Check serum sodium today", "verdict": "best", "outcome": "Sodium is 121 mmol/L. Citalopram is stopped, fluids restricted, and she recovers over days. Later, mirtazapine is started.", "why": "SSRI-induced SIADH is common and dangerous at this age."}, {"label": "Refer for a memory clinic appointment in three months", "verdict": "harm", "outcome": "She is admitted with a fractured hip the following week.", "why": "Acute confusion is delirium until proved otherwise, and this has a reversible cause."}]}
:::

### Four that make people stop
These are not dangerous, but they decide whether the treatment lasts.

{rows}
| Complaint | Common with | What can be done |
|---|---|---|
| **Sexual problems** | SSRIs and SNRIs | Wait a little, lower the dose, or change to bupropion, mirtazapine, vortioxetine or agomelatine |
| **Weight gain** | Mirtazapine, tricyclics, paroxetine over months | Weigh at each visit, talk about food and movement, change if needed |
| **Flat feelings**: "not sad, but not happy" | SSRIs over months | Tell the doctor. A lower dose or a change |
| **Dizziness and falls** | Older adults: tricyclics, trazodone, any sedating tablet | Stand up slowly, lowest dose that works, review every tablet |

Any change goes through the prescriber. Your part is to notice, to write it down, and to make sure that it is heard.

### Dry mouth, bowel and bladder
The nerves that run glands, gut and bladder use acetylcholine. Tricyclics, and paroxetine a little, block it. Find the three places in the picture.

:::widget figure
{"id": "autonomic", "focus": ["saliva", "bladder", "gut"]}
:::

So a dry mouth, constipation and slow urine often come together. When an older man says that he cannot pass urine at all, he needs hospital the same day.

:::recall
1. Who is at highest risk of antidepressant-induced low sodium? || Older adults, women, people on diuretics, low body weight.
2. Which antidepressants cause least sexual dysfunction? || Bupropion, mirtazapine, vortioxetine, agomelatine.
3. In which age group is early suicidal thinking a particular concern? || Under 25.
4. Name four things that add to QT risk. || High-dose citalopram or escitalopram, tricyclics, other QT drugs, low potassium or magnesium.
:::

:::mcq
Q: An older woman on a water tablet becomes drowsy and confused soon after starting citalopram. The first test is:
- Brain MRI
- *Serum sodium
- Lithium level
- Lumbar puncture
> A new SSRI, older age and a water tablet all lower sodium, and a simple blood test today can show it. "Brain MRI" takes longer and does not look for the most likely cause. "Lithium level" is useful only for someone who takes lithium. "Lumbar puncture" is for a suspected brain infection.
:::

# Part III · Safety

## 3.1 Serotonin syndrome, and how it differs from NMS [core][beginner]
An antidepressant raises serotonin a little, and that helps. Two medicines that raise it together can raise it too far. This is rare, it starts fast, and it can kill. You may be the first to notice.

### What it is
:::define Serotonin syndrome
A dangerous state caused by too much serotonin activity, usually after two serotonin medicines are combined or a dose is raised.
:::

It shows in three groups of signs. Learn them as mind, body and muscles.

- **Mind**: agitation, restlessness, confusion.
- **Body**: sweating, fever, fast pulse, raised blood pressure, loose stools, wide pupils.
- **Muscles**: tremor, very brisk reflexes, and [[clonus = rhythmic jerking of a muscle that goes on when it is stretched, seen best at the ankle]]. The eyes may jerk too. The legs are stiffer than the arms.

The muscles give it away. A frightened person sweats and shakes, but does not have clonus.

### What to do
:::safety This is an emergency
Agitation, sweating and jerking or trembling legs after a **new** medicine or a higher dose: go to a hospital now, with all the medicines in a bag. Do not wait until morning. Paracetamol will not help, because the heat comes from the muscles.
:::

In hospital the team will:

1. Stop **every** serotonin medicine.
2. Give fluids, cool the body, and give a benzodiazepine for the agitation and the muscles.
3. In moderate cases, consider **cyproheptadine**, which blocks 5-HT2A receptors.
4. In severe cases, with very high temperature or stiffness, use intensive care and a breathing machine. The person is not tied down, because struggling makes more heat and damages muscle.

### Which mixtures cause it
An SSRI or SNRI is one half of the story. Ask about the other half.

- **MAOIs**: the most dangerous partner. **Linezolid**, an antibiotic, and **methylene blue** also act as weak MAOIs, and few people know it.
- **Painkillers**: **tramadol** above all, then pethidine, fentanyl and methadone.
- **From the chemist**: cough syrup with dextromethorphan, and [[St John's wort = a herbal remedy sold for low mood that raises serotonin]].
- **Others**: lithium, a second antidepressant at a high dose, and the drug MDMA ("ecstasy"). The risk is small with triptans and very small with ondansetron.

Tramadol is the one to remember in India. It is given freely after a tooth extraction or for back pain, often by someone who never asked about the antidepressant.

### How fast it comes
Guess how soon it starts after the new medicine.

:::widget guess
{"prompt": "After a serotonergic drug is added or increased, how soon does serotonin syndrome usually start?", "min": 0, "max": 72, "unit": "hours", "answer": [0, 24], "reveal": "Usually within hours: most cases begin within 24 hours, many within 6. NMS, by contrast, usually develops over days. Speed of onset is one of the best clues to tell them apart.", "clinician": "Most serotonin toxicity presents within 6 to 24 hours of a dose change or new combination, and usually resolves within 24 to 72 hours once the agents are stopped (longer with long half-life drugs or irreversible MAOIs). NMS develops over 1 to 3 days and can last 1 to 2 weeks."}
:::

### NMS: the other hot, stiff emergency
Medicines that block dopamine can cause a different emergency, called [[neuroleptic malignant syndrome = a rare, dangerous reaction to dopamine blockers, with stiff muscles, fever and confusion]], or **NMS**. The person is also hot and confused, so the two are easily mixed up. The treatment is different, so the difference matters. Compare the first three rows with care.

{compare}
| Feature | Serotonin syndrome | NMS |
|---|---|---|
| Started by | Serotonin medicines, often a new mixture | Antipsychotics, metoclopramide, or stopping a Parkinson's medicine |
| Speed | Hours | Days |
| Muscles | **Clonus, brisk reflexes**, tremor | **Stiff all over like a lead pipe**, slow, weak reflexes |
| Pupils and gut | Wide pupils, loose stools | Normal pupils, quiet gut |
| Blood tests | CK may rise in severe cases | **CK very high**, high white cells, low iron |
| Recovery | Usually fast, once stopped | Slower, over one to two weeks |

[[CK = creatine kinase, a muscle enzyme that rises in the blood when muscle is damaged]] rises when muscle breaks down. NMS has its own page in [[neuroleptic malignant syndrome -> antipsychotics/2.2]].

### Treatments that must not be swapped
Both need the cause stopped, fluids, cooling and benzodiazepines. After that they part. Cyproheptadine belongs to serotonin syndrome. Dantrolene, which relaxes muscle, or bromocriptine, which acts like dopamine, belong to severe NMS. Bromocriptine can make serotonin syndrome worse.

### Sort it out at the bedside
Someone is hot, confused and on psychiatric medicines. Open the first box, then follow the muscles.

:::widget flow
{"title": "Hot, confused and on psychiatric medicines: sorting it out", "layout": "tree", "nodes": [{"id": "r", "label": "Fever, confusion and abnormal muscles on psychiatric medicines", "detail": "Treat as a medical emergency first: airway, temperature, fluids, bloods including CK, sodium and glucose. Then use the examination to sort the cause."}, {"id": "q1", "label": "Clonus and very brisk reflexes, came on over hours", "parent": "r", "detail": "Neuromuscular excitement, worse in the legs. Look for a new serotonergic drug or dose rise."}, {"id": "q2", "label": "Lead-pipe rigidity everywhere, came on over days", "parent": "r", "detail": "Slow, stiff, mute, sweating, blood pressure swinging. Look for a dopamine blocker or a stopped Parkinson's medicine."}, {"id": "q3", "label": "Hot, dry, flushed, big pupils, full bladder, quiet bowel", "parent": "r", "detail": "Muscles normal. Look for stacked anticholinergic medicines."}, {"id": "ss", "label": "Serotonin syndrome", "parent": "q1", "detail": "Stop serotonergic drugs, benzodiazepines, cooling, cyproheptadine if moderate; intensive care if severe."}, {"id": "nms", "label": "Neuroleptic malignant syndrome", "parent": "q2", "detail": "Stop the antipsychotic, cool, fluids, benzodiazepines; dantrolene or bromocriptine in severe cases; watch kidneys."}, {"id": "ach", "label": "Anticholinergic toxicity", "parent": "q3", "detail": "Stop the culprits, catheterise if retained, cool; specialist physostigmine only in selected cases."}], "caption": "The muscles and the speed of onset sort most cases before any blood test comes back."}
:::

### Mr Khan after the dentist
The junior doctor has already decided. Do you agree?

:::widget decide
{"scene": "Mr Khan, 45, in Hyderabad, takes escitalopram 20 mg and olanzapine 10 mg. He had dental surgery yesterday and was given tramadol. This evening he is agitated, sweating heavily, temperature 38.6 °C, pulse 124, with jerking at both ankles when the feet are flexed and very brisk reflexes. His pupils are large. The junior doctor says 'He's on olanzapine and has a fever: this is NMS, start bromocriptine.'", "ask": "What is the best interpretation and plan?", "choices": [{"label": "Agree it is NMS: stop olanzapine and give bromocriptine", "verdict": "harm", "outcome": "Bromocriptine adds dopamine and serotonin effects; his agitation and clonus worsen.", "why": "Fast onset after tramadol, clonus, hyperreflexia, sweating and large pupils point to serotonin syndrome, not NMS."}, {"label": "Serotonin syndrome from tramadol plus escitalopram: stop both, give fluids, cooling and a benzodiazepine, and consider cyproheptadine; monitor closely", "verdict": "best", "outcome": "Within a day his temperature and clonus settle. Escitalopram is restarted later; tramadol is listed as an interaction to avoid.", "why": "Rapid onset after a new serotonergic drug with neuromuscular excitation (clonus, hyperreflexia) is the signature of serotonin toxicity."}, {"label": "Give paracetamol and review in the morning", "verdict": "harm", "outcome": "His temperature rises overnight and he needs intensive care.", "why": "This is a medical emergency, and antipyretics do not treat muscle-generated heat."}]}
:::

:::recall
1. Give the three groups of serotonin syndrome signs with two examples each. || Mental (agitation, confusion); autonomic (sweating, fever); neuromuscular (clonus, hyperreflexia).
2. Name five drugs that can cause it with an SSRI. || MAOIs, tramadol, pethidine, linezolid, triptans (also lithium, dextromethorphan, St John's wort, MDMA).
3. Which antidote is used in serotonin syndrome? || Cyproheptadine.
4. Give three differences between serotonin syndrome and NMS. || Fast vs slow onset; clonus and hyperreflexia vs lead-pipe rigidity; settles quickly vs slowly; CK very high in NMS.
:::

:::mcq
Q: Which sign best distinguishes serotonin syndrome from NMS?
- Fever with heavy sweating
- Confusion with restlessness
- *Clonus with very brisk reflexes
- Raised pulse and blood pressure
> Clonus with very brisk reflexes belongs to serotonin syndrome, while NMS brings lead-pipe stiffness. "Fever with heavy sweating", "Confusion with restlessness" and "Raised pulse and blood pressure" are found in both, so they cannot separate them.

Q: A patient on sertraline is given linezolid for a resistant infection. The concern is:
- Kidney damage, because both are cleared by the kidney
- *Serotonin syndrome, because linezolid is a weak MAOI
- Low blood sugar, because the two add up on insulin
- Low platelets within a day, because both destroy them
> Linezolid is an antibiotic that also blocks monoamine oxidase a little, so with sertraline serotonin can rise too far. "Kidney damage, because both are cleared by the kidney" is not the special danger of this mixture. "Low blood sugar, because the two add up on insulin" is not explained by adding serotonin to serotonin. "Low platelets within a day, because both destroy them" is wrong: platelets can fall with long use of linezolid alone, not within a day of this combination.
:::

## 3.2 Discontinuation symptoms [core][beginner]
Serotonin syndrome is too much, too fast. This is the opposite: too little, too fast. The brain has got used to the medicine, and then the medicine is gone.

### What the person feels
Farah, 27, forgot her tablets at home when she went to her cousin's wedding in Bhopal. On day two she felt dizzy, and small electric shocks ran through her head when she moved her eyes. She cried at nothing. She thought, "My depression is back."

It was not. These are [[discontinuation symptoms = unpleasant feelings that come within days when an antidepressant is stopped or missed suddenly]]. They are not addiction, because there is no craving. They are real, though, and in some people they are severe and last for months. Never tell a person that they are imagining it.

### FINISH: six groups to ask about
:::mnemonic FINISH
**F**lu-like feelings (aches, tiredness), **I**nsomnia and vivid dreams, **N**ausea, **I**mbalance (dizziness, vertigo), **S**ensory disturbances ("electric shocks", "brain zaps"), **H**yperarousal (anxiety, irritability, agitation).
:::

The electric feelings are the most typical sign, because few other illnesses cause them. So ask in plain words: "Any small shocks in your head? Any dizziness when you move your eyes?"

### When it begins
Guess the first day of trouble after a sudden stop.

:::widget guess
{"prompt": "After a sudden stop of a short half-life antidepressant, within how many days do discontinuation symptoms usually begin?", "min": 0, "max": 14, "unit": "days", "answer": [1, 5], "reveal": "Usually within a few days (often 1 to 3, almost always within 5). Relapse of depression tends to come later and more gradually, with mood symptoms rather than dizziness and 'zaps'.", "clinician": "Onset is typically within 2 to 4 days (sooner with paroxetine and venlafaxine). Symptoms usually last 1 to 2 weeks, but can persist for months in some people. Reinstating the previous dose usually relieves them within about 24 to 72 hours, which helps distinguish them from relapse."}
:::

### Is it the stopping, or the illness?
This question changes what you do next. Compare the timing first, then the kind of complaint.

{compare}
| Feature | Discontinuation | Relapse |
|---|---|---|
| Starts | Within days | Weeks to months later |
| Feels like | Dizziness, shocks, nausea, flu | Low mood, no joy, poor sleep and appetite |
| Grows | Suddenly | Slowly |
| If the medicine is taken again | Better in one to three days | Better only after weeks |

A person who does not know this may take the tablets for life out of fear, or may stop trusting them. Either way, two minutes of explanation would have helped. How to notice a true return of depression is in [[course and prognosis -> depression/4.6]].

### Which medicines are worst
Half-life decides most of it. **Paroxetine** and **venlafaxine** leave fast, and they are the worst. **Fluoxetine** leaves over weeks, and it is the easiest. The risk is also higher after long treatment and after high doses.

Watch the level after the last tablet. Then slide the half-life up and see the fall become gentle.

:::widget curve
{
 "kind": "half-life", "halfLife": 21, "every": 24, "plan": "stop",
 "title": "Why a short half-life makes stopping harder",
 "caption": "With a short half-life (paroxetine), the level falls off a cliff within a few days, and the brain feels the drop. Now set a very long half-life (fluoxetine): the level glides down on its own, a built-in taper."
}
:::

### Why paroxetine is the hardest
Half-life is not the whole answer. Paroxetine has two more reasons. Think of what else it blocks, and of what it does to its own enzyme.

:::widget reveal
{"prompt": "Why does paroxetine cause worse discontinuation symptoms than fluoxetine, even though both are SSRIs?", "answer": "Half-life. Paroxetine is cleared fast (and inhibits its own metabolism, so levels collapse sharply once stopped), so SERT occupancy drops suddenly. Fluoxetine and norfluoxetine have very long half-lives, so levels fall slowly: the drug effectively tapers itself. Paroxetine's anticholinergic action adds a cholinergic rebound."}
:::

### How to come off safely
No one should stop alone. The prescriber and the person make a plan, at a calm time, and not in the week of an exam or a wedding.

1. Go down in steps. The next step waits until the body has settled.
2. **Make the last steps the smallest.** Each step is a part of the present dose, for example 10 to 25%, and not a fixed number of milligrams.
3. For very small doses use a liquid, or parts of a tablet where that is safe. Capsules and slow-release tablets must not be crushed.
4. If symptoms are hard to bear, go back to the last comfortable dose and go down more slowly.
5. If paroxetine or venlafaxine cannot be reduced, the doctor may change to fluoxetine first. Its long tail makes the end gentle.

### Why the last steps are the smallest
Think of an almost full bus. If ten people get off, it still looks full. If only ten are left, those same ten empty the bus.

SERT is like the seats. At a high dose nearly every pump is occupied, so taking some medicine away changes little. At a low dose every milligram counts. Going from 20 mg of citalopram to 10 mg changes the pumps much less than going from 5 mg to nothing. The curve has a name, **hyperbolic**, and you can do the sum yourself in [[occupancy and the dose curve -> antidepressants/5.2]].

:::recall
1. Expand FINISH. || Flu-like, insomnia, nausea, imbalance, sensory disturbances, hyperarousal.
2. Which antidepressants cause the worst, and the least, discontinuation symptoms? || Paroxetine and venlafaxine; fluoxetine.
3. How do you tell discontinuation from relapse? || Discontinuation is early, physical, and settles quickly on reinstating; relapse is later, gradual and mood-based.
4. Why should the final taper steps be the smallest? || Occupancy changes most at low doses (hyperbolic curve).
:::

:::mcq
Q: Three days after a patient ran out of venlafaxine, she has dizziness, nausea and "electric shocks" in her head. Most likely:
- Relapse of depression
- *Discontinuation symptoms
- Serotonin syndrome
- A stroke or mini-stroke
> Three days after the last tablet, dizziness, nausea and electric feelings are typical, and venlafaxine is among the worst for this. She restarts it, and later comes down slowly. "Relapse of depression" comes later and shows as low mood. "Serotonin syndrome" follows an added medicine and brings clonus and sweating. "A stroke or mini-stroke" gives weakness, a drooping face or loss of speech, which she does not have.
:::

## 3.3 Choosing an antidepressant for the person in front of you [core][beginner]
On average the antidepressants work about equally well. For one person they are not equal at all. Choosing means matching the side effects to the life of the person.

### Five questions that decide
Ask these before looking at any table.

1. What helped before, you or a close relative?
2. Which other illnesses do you have, and which medicines do you take?
3. Which problem troubles you most: sleep, pain, tiredness, no appetite?
4. Which side effect could you not live with?
5. Have you had thoughts of ending your life?

For most adults with none of these complications, **sertraline, escitalopram or fluoxetine** is a good start.

### When there is any risk of suicide
The fifth question changes the prescription as well as the care.

:::safety Prescribing when someone is at risk
Choose a medicine that is safer if too much is taken, such as an **SSRI or mirtazapine**. Avoid **tricyclics**, and take care with **venlafaxine**. Give small supplies, a week or two at a time. A trusted person keeps them, with consent. See the person again within a week. No antidepressant is harmless in overdose: if too much may have been taken, it is always an emergency, call 112.
:::

This goes together with [[a safety plan -> suicide/3.1]], never instead of it.

### Age changes the choice
{rows}
| Person | Good choices | Avoid or take care |
|---|---|---|
| Child or adolescent | **Fluoxetine** first, then sertraline or escitalopram | Tricyclics, paroxetine, venlafaxine. Talking therapy first or alongside |
| Older adult | Sertraline, mirtazapine, or escitalopram at a lower dose | Tricyclics and paroxetine, because of confusion. Check sodium |

Fluoxetine comes first in the young because its benefit has been shown best in trials at this age. Watch restlessness and suicidal thoughts closely in the first weeks.

### Other illnesses change the choice
Read the last column first. It is where people get hurt.

{rows}
| Illness | Good choices | Avoid or take care |
|---|---|---|
| Heart disease | **Sertraline**, mirtazapine | Tricyclics. High doses of citalopram or escitalopram |
| Epilepsy | Sertraline, escitalopram | Bupropion, clomipramine, high-dose tricyclics |
| Liver disease | Sertraline or escitalopram, lower dose | Duloxetine, agomelatine |
| Kidney disease | Sertraline, escitalopram, or mirtazapine at a lower dose | Venlafaxine and desvenlafaxine need a lower dose |

### Other medicines change the choice
- **Blood thinners, aspirin or NSAIDs.** Mirtazapine is safer. An SSRI needs something to protect the stomach.
- **Tamoxifen**, taken after breast cancer. The liver must first turn it into its active form, using CYP2D6. **Fluoxetine, paroxetine and bupropion** block this enzyme, so tamoxifen may protect less. Escitalopram, venlafaxine or mirtazapine are better, and sertraline blocks the enzyme only weakly.

:::trap Forgetting the cancer tablet
A woman may say "only a hormone tablet" and not name it. Ask to see every strip.
:::

### What the person cares about
Sometimes the complaint itself points to the medicine.

{rows}
| What matters | Think of | Be careful with |
|---|---|---|
| Sex life | Bupropion, mirtazapine, vortioxetine, agomelatine | Paroxetine, other SSRIs, SNRIs |
| Poor sleep, no appetite | Mirtazapine | Bupropion and fluoxetine, which can keep people awake |
| Pain | Duloxetine, or low-dose amitriptyline if there is no risk | Heart disease and suicide risk with amitriptyline |

### QT: risks that add up
The QT interval is the time the heart takes to recharge between two beats. If it grows too long, a dangerous rhythm called [[torsades de pointes = a fast, twisting heart rhythm that can cause fainting and sudden death]] can start.

One risk alone seldom does this. Risks add up: one QT medicine, a second one, low potassium or magnesium, heart disease, older age. So count them, correct what you can, and do an ECG.

Count Mr Gill's risks before you choose.

:::widget decide
{"scene": "Mr Gill, 66, in Amritsar, takes methadone for opioid dependence and has heart failure. He is on furosemide and his potassium was low last month. He now has moderate depression.", "ask": "Which antidepressant plan is safest for his heart rhythm?", "choices": [{"label": "Citalopram 40 mg", "verdict": "harm", "outcome": "His ECG shows a QTc of 530 ms and he has an episode of fainting.", "why": "Citalopram adds dose-related QT prolongation to methadone, low potassium and heart failure, and 40 mg exceeds the older-adult maximum."}, {"label": "Sertraline at a low starting dose, after correcting potassium and with a baseline and follow-up ECG", "verdict": "best", "outcome": "His QTc stays stable and his mood improves.", "why": "Sertraline has the most reassuring cardiac data among SSRIs. Correct electrolytes and check the ECG because his other risks remain."}, {"label": "Amitriptyline at night for sleep and mood", "verdict": "harm", "outcome": "He develops a fast irregular rhythm and dizziness on standing.", "why": "Tricyclics slow cardiac conduction and are avoided in heart disease."}]}
:::

### Pregnancy: two risks, not one
Many families say, "No tablets in pregnancy." But untreated depression harms too. The mother may stop eating, miss her check-ups or think of suicide. So the question is never "medicine or safety". It is "which risk is smaller for this woman?" She decides, with her psychiatrist and her obstetrician.

- **Sertraline** is often preferred. The medicine that kept her well before is also a sensible choice.
- **Paroxetine** is avoided in the first three months, because of a small concern about the baby's heart.
- Near birth, SSRIs can make the baby jittery or slow to feed for a few days. A rare lung and circulation problem in the newborn is slightly more common, but the risk for one baby is very low.
- SSRIs do **not** carry the high risk of birth defects that [[valproate = a mood stabiliser and epilepsy medicine that can seriously harm an unborn baby]] does.
- In **breastfeeding**, sertraline is a usual choice, because very little reaches the baby.

:::safety Do not stop suddenly on a positive test
Stopping at once can bring discontinuation symptoms and a relapse. Call the doctor the same week, and keep taking the tablet until then.
:::

### Ayesha has just found out
:::widget decide
{"scene": "Ayesha, 29, from Lucknow, has just found out she is pregnant (first trimester). She has had three depressive episodes; the last was severe with suicidal thoughts. She has been well for a year on paroxetine 30 mg. She asks, 'Should I just stop it now that I'm pregnant?'", "ask": "What is the best plan?", "choices": [{"label": "Stop paroxetine today: medicines and pregnancy don't mix", "verdict": "harm", "outcome": "She has severe discontinuation symptoms, then relapses in the second trimester and stops eating.", "why": "Abrupt stopping risks discontinuation and relapse; with three past episodes, her risk of relapse off treatment is high."}, {"label": "Discuss risks of both options; plan a gradual switch to sertraline with close monitoring, involve her obstetrician and a perinatal team", "verdict": "best", "outcome": "She switches carefully over the next weeks, stays well, and delivers a healthy baby. She breastfeeds on sertraline.", "why": "Continuing treatment protects her; sertraline has more reassuring data than paroxetine; the switch is gradual and shared."}, {"label": "Continue paroxetine unchanged without discussion", "verdict": "ok", "outcome": "She stays well, but the conversation about options never happens.", "why": "Continuing a working medicine can be reasonable, but she deserved an informed discussion, and paroxetine is the SSRI most often avoided early in pregnancy."}]}
:::

:::recall
1. Which antidepressant is first choice in adolescents? || Fluoxetine.
2. Which antidepressant has the best cardiac safety data? || Sertraline.
3. Which antidepressants should be avoided with tamoxifen, and why? || Fluoxetine, paroxetine, bupropion: CYP2D6 inhibition stops tamoxifen being activated.
4. Which SSRI is avoided in early pregnancy? || Paroxetine.
5. Name four things that add up to raise QT risk. || A QT drug, a second QT drug, low potassium or magnesium, heart disease, older age.
:::

:::mcq
Q: A 15-year-old girl has moderate depression that has not improved with psychological therapy. The first-choice antidepressant is:
- Paroxetine
- Amitriptyline
- *Fluoxetine
- Venlafaxine
> Fluoxetine has the best evidence at her age that benefit is greater than risk. "Paroxetine" and "Venlafaxine" are avoided in the young, because of more agitation and suicidal thinking and weaker evidence. "Amitriptyline" does not work well at this age and is dangerous if too much is taken.
:::

## 3.4 When depression does not respond, and switching safely [core][beginner]
About half of people do not respond to the first medicine. This is common, and it is no one's failure. What you do next decides a great deal.

### First, is it really non-response?
Before adding anything, look for a simpler reason. When one is found, we speak of [[pseudo-resistance = depression that looks resistant, but the diagnosis, the tablets, the dose or another illness explains it]].

1. **Is the diagnosis right?** Think of bipolar depression, low thyroid, anaemia, low B12, alcohol, or a home where the person is being hurt.
2. **Are the tablets taken?** Ask kindly: "Most people miss some. How many in the last week?"
3. **Was the dose high enough, for long enough?**
4. **Does something lower the level?** Carbamazepine speeds up the liver. Some people are born with fast enzymes.

### Vikram, "most days"
What do you see in his story before you think of a new medicine?

:::widget decide
{"scene": "Vikram, 38, a bank manager in Pune, has taken sertraline 100 mg for some time with only slight improvement. He reports taking it 'most days', has started drinking four pegs of whisky most nights to sleep, and his thyroid has never been checked.", "ask": "What is your next step?", "choices": [{"label": "Add aripiprazole immediately: this is treatment-resistant depression", "verdict": "harm", "outcome": "He develops restlessness, keeps drinking, and his mood is unchanged.", "why": "Partial adherence, alcohol and an unchecked thyroid mean this is not yet true treatment resistance."}, {"label": "Review adherence, address alcohol, check thyroid and other bloods, then optimise the sertraline dose", "verdict": "best", "outcome": "His TSH is high: he has hypothyroidism. With thyroxine, regular doses, less alcohol and sertraline 150 mg, he improves.", "why": "Always check pseudo-resistance (adherence, substances, medical causes, dose) before escalating."}, {"label": "Switch to a tricyclic, which is stronger", "verdict": "harm", "outcome": "He gets dizzy and sedated; mixed with alcohol this is dangerous.", "why": "Tricyclics are not stronger in outpatients, and are risky with alcohol and in overdose."}]}
:::

### Then, the next steps
If the first four questions are clear, there are six ways forward. They come in a rough order, but a very ill person does not wait through the list.

1. **Raise the dose**, if there is some benefit and it is well tolerated.
2. **Switch** to another antidepressant, in the same class or a different one.
3. **Augment**: add a medicine that is not an antidepressant, such as **lithium**, **aripiprazole** or quetiapine.
4. **Combine** two antidepressants, for example mirtazapine with an SSRI or SNRI.
5. **Add a talking therapy.** This can be done at any step, and early is better.
6. **ECT** for severe, psychotic, life-threatening or resistant depression. [[rTMS = repeated magnetic pulses to the front of the brain, given awake]] and esketamine are used where available.

A useful rule: if there is **partial** benefit, add to it. If there is **none**, change it. The full pathway is in [[treatment-resistant depression -> antidepressants/5.5]].

### Three ways to switch
There are three ways to move from one medicine to another.

- **Direct switch**: stop one, and start the other the next day.
- **Taper, then start**: reduce the first to nothing, then begin the second.
- [[Cross-taper = one medicine is lowered in steps while the new one is raised in steps]]: lower one while raising the other.

Every switch has two dangers. While both medicines are present, serotonin may go too high. As the old one leaves, discontinuation symptoms may come.

### Which switch for which pair?
Two questions decide: is one of them an irreversible MAOI, and is the old one fluoxetine? Follow the branches.

:::widget flow
{"title": "Choosing how to switch", "layout": "tree", "nodes": [{"id": "s", "label": "Switching from one antidepressant to another", "detail": "First ask why: no response, side effects, or a new medical problem. The reason guides the next choice."}, {"id": "m", "label": "Is either drug an irreversible MAOI?", "parent": "s", "detail": "Phenelzine or tranylcypromine on either side changes every rule."}, {"id": "mw", "label": "Yes: full washout", "parent": "m", "detail": "Stop the first drug and wait. After fluoxetine the wait before an MAOI is long; after an irreversible MAOI, wait for the body to make new enzyme before any serotonergic drug."}, {"id": "f", "label": "No: is the old drug fluoxetine?", "parent": "s", "detail": "Its long-lived metabolite keeps working and keeps blocking CYP2D6 after the last dose."}, {"id": "fy", "label": "Yes: stop, short gap, start the new drug low", "parent": "f", "detail": "Fluoxetine tapers itself. Start the new drug at a low dose and watch for interactions and serotonin toxicity."}, {"id": "same", "label": "Same target (SSRI to SSRI, SSRI to SNRI)", "parent": "s", "detail": "Usually a direct switch or a short cross-taper: the new drug covers the old one, so discontinuation is mild."}, {"id": "diff", "label": "Different target (SSRI to mirtazapine, bupropion, agomelatine, a tricyclic)", "parent": "s", "detail": "Cross-taper: lower the old one in steps while the new one builds up. Watch for discontinuation as the old one falls, and for added side effects while both overlap."}], "caption": "Every switch has two dangers to watch: too much serotonin while both are on board, and discontinuation as the old drug leaves."}
:::

### Plan a switch, step by step
Work through Rani's switch, then plan one yourself.

:::widget worked
{"title": "Switching from an SSRI to another antidepressant", "steps": [{"q": "Rani has had no response to escitalopram 20 mg after a fair trial. You plan to switch to venlafaxine. What are the three ways to switch?", "a": "**Direct switch** (stop one, start the other the next day), **taper and switch** (reduce, then start), or **cross-taper** (reduce one while building the other)."}, {"q": "Which is usually chosen between two SSRIs, or from an SSRI to venlafaxine?", "a": "Often a **direct switch** or short cross-taper, because they act on the same target, so discontinuation is covered. Start the new drug at a low dose."}, {"q": "What must you watch for during any cross-taper of two serotonergic drugs?", "a": "**Serotonin syndrome** (both are on board) and **discontinuation symptoms** (as the old one falls)."}, {"q": "When is a cross-taper NOT allowed?", "a": "To or from an **irreversible MAOI**: a full washout is required. From **fluoxetine**, its long half-life means the new drug often starts low after a short gap, with extra care for interactions (CYP2D6) and serotonin toxicity."}], "yourTurn": [{"q": "A man on paroxetine 40 mg needs to switch to mirtazapine. Paroxetine causes bad discontinuation. Outline a safe plan.", "a": "Cross-taper: start mirtazapine 15 mg at night while reducing paroxetine slowly in steps; mirtazapine's 5-HT2A and 5-HT3 block may soften discontinuation. Watch for discontinuation symptoms and sedation; review regularly."}]}
:::

### The two that need the most care
**An irreversible MAOI** is never cross-tapered with any other antidepressant, in either direction. One must be stopped, and then a full washout follows. Two weeks after the MAOI, and at least five weeks after fluoxetine. With clomipramine or imipramine it is three weeks, in both directions.

**Fluoxetine** stays for weeks after the last tablet, and goes on blocking CYP2D6. So the next medicine may climb far higher than its dose suggests. Read the resident's note with this in mind.

:::widget decide
{"scene": "Ms Fernandes, 42, a nurse in Goa, has OCD and depression. Fluoxetine 40 mg for several months helped only a little. Her psychiatrist wants to move her to clomipramine. The resident writes: 'Stop fluoxetine tonight, start clomipramine 150 mg tomorrow.'", "ask": "What do you advise?", "choices": [{"label": "Follow the plan as written", "verdict": "harm", "outcome": "Within days she is shaky, sweating and confused, with a racing pulse. Her clomipramine level is several times the expected value, and her ECG shows a widened QRS.", "why": "Fluoxetine and norfluoxetine stay for weeks and strongly block CYP2D6, so clomipramine builds up. Two serotonergic drugs overlapping, at a full tricyclic dose from day one, risks both serotonin toxicity and tricyclic cardiotoxicity."}, {"label": "Stop fluoxetine, then start clomipramine at 25 mg after a gap, rise slowly, check an ECG and, where available, a clomipramine level, and warn her about serotonin toxicity", "verdict": "best", "outcome": "She tolerates the slow build-up. Her OCD improves over the following months on a moderate dose.", "why": "The switch respects fluoxetine's long tail: a low start, slow climb and monitoring cover the CYP2D6 interaction and the serotonergic overlap."}, {"label": "Keep fluoxetine and add clomipramine 150 mg on top", "verdict": "harm", "outcome": "She develops serotonin toxicity and is admitted.", "why": "Combining a strongly serotonergic tricyclic at full dose with an SSRI that raises its level is the worst of both options."}]}
:::

:::recall
1. List four causes of 'pseudo-resistance'. || Wrong diagnosis, poor adherence, inadequate dose or duration, substance use or medical cause (also interacting drugs).
2. Name the main next-step strategies after a first antidepressant fails. || Increase, switch, augment, combine, add therapy, ECT.
3. Name two augmenting agents with strong evidence. || Lithium and aripiprazole (also quetiapine).
4. When is a cross-taper never allowed? || To or from an irreversible MAOI.
:::

:::mcq
Q: A depressed woman on an SSRI is to be switched to phenelzine. The correct approach is:
- Cross-taper over a few days, lowering one as the other is raised
- Start phenelzine the next morning, at half of the usual dose
- *Stop the SSRI and wait for a full washout before starting phenelzine
- Combine them for a month, then stop the SSRI once mood has lifted
> The SSRI must be gone before phenelzine starts, or serotonin can rise to a deadly level. After fluoxetine this takes at least five weeks. "Cross-taper over a few days, lowering one as the other is raised" lets the two overlap, which is never allowed here. "Start phenelzine the next morning, at half of the usual dose" leaves the SSRI still in the body. "Combine them for a month, then stop the SSRI once mood has lifted" is the most dangerous choice of all.
:::

## 3.5 Level check · Beginner [beginner]
Get 80% right, and the Advanced level opens.

:::mcq
Q: Which SSRI is a strong CYP1A2 inhibitor that can raise clozapine levels?
- Sertraline
- Escitalopram
- *Fluvoxamine
- Citalopram
> Fluvoxamine slows CYP1A2 and CYP2C19 strongly, and CYP1A2 clears clozapine. "Sertraline", "Escitalopram" and "Citalopram" have little effect on CYP1A2.

Q: Which antidepressant has the most reassuring cardiac safety data?
- Amitriptyline
- Citalopram at high dose
- *Sertraline
- Venlafaxine
> Sertraline has been studied after a heart attack. "Amitriptyline" slows conduction in the heart. "Citalopram at high dose" lengthens the QT interval. "Venlafaxine" raises blood pressure and pulse.

Q: Which receptor explains SSRI-induced nausea?
- H1
- M1
- *5-HT3
- Alpha-1
> 5-HT3 receptors in the gut and brainstem cause the nausea. "H1" is linked with sleepiness and appetite. "M1" is linked with dry mouth and constipation. "Alpha-1" is linked with dizziness on standing.

Q: Which antidepressant raises blood pressure at higher doses?
- Mirtazapine
- *Venlafaxine
- Sertraline
- Agomelatine
> Venlafaxine blocks the noradrenaline pump more as the dose goes up. "Mirtazapine" has little effect on blood pressure. "Sertraline" acts almost only on the serotonin pump. "Agomelatine" acts on melatonin receptors, and its warning is the liver.

Q: A patient with epilepsy needs an antidepressant. Which should be avoided?
- Sertraline
- Escitalopram
- *Bupropion
- Mirtazapine
> Bupropion lowers the seizure threshold, and more so at higher doses. "Sertraline", "Escitalopram" and "Mirtazapine" are used in epilepsy with ordinary care.

Q: The four extra receptor blocks of tricyclics are muscarinic, H1, alpha-1 and:
- Dopamine D2 receptors
- *Cardiac sodium channels
- Serotonin 5-HT3 receptors
- GABA-A receptors
> Blocked sodium channels in the heart are what makes a high level so dangerous. "Dopamine D2 receptors" are the main target of antipsychotics. "Serotonin 5-HT3 receptors" are the nausea receptors of SSRIs. "GABA-A receptors" is where benzodiazepines act.

Q: Treatment for a wide QRS in tricyclic overdose:
- Intravenous flumazenil
- Repeated doses of naloxone
- *Intravenous sodium bicarbonate
- Intravenous physostigmine
> Bicarbonate narrows the QRS and protects against dangerous rhythms. "Intravenous flumazenil" can bring on seizures. "Repeated doses of naloxone" is for opioids. "Intravenous physostigmine" can slow or stop the heart here.

Q: Which food reaction is linked with irreversible MAOIs?
- Gluten sensitivity with diarrhoea
- *Tyramine hypertensive crisis
- Lactose intolerance and bloating
- Hypoglycaemia after sweet food
> Tyramine in aged cheese, cured meat and soy sauce releases noradrenaline, and blood pressure shoots up. "Gluten sensitivity with diarrhoea", "Lactose intolerance and bloating" and "Hypoglycaemia after sweet food" have nothing to do with this enzyme.

Q: Which sign points to serotonin syndrome rather than NMS?
- Lead-pipe rigidity of the whole body
- Very high CK only, with calm reflexes
- *Inducible clonus and hyperreflexia
- Slow onset over days to weeks
> Clonus and brisk reflexes show overexcited nerves and muscles. "Lead-pipe rigidity of the whole body" points to NMS. "Very high CK only, with calm reflexes" also points to NMS. "Slow onset over days to weeks" is NMS too, since serotonin syndrome comes in hours.

Q: Which drug commonly causes serotonin syndrome when added to an SSRI after surgery?
- Paracetamol
- *Tramadol
- Ibuprofen
- Ondansetron in a single dose
> Tramadol raises serotonin, and it lowers the seizure threshold too. "Paracetamol" and "Ibuprofen" do not raise serotonin, though ibuprofen adds to bleeding. "Ondansetron in a single dose" very rarely causes it.

Q: Which antidepressant causes the worst discontinuation symptoms?
- Fluoxetine
- *Paroxetine
- Mirtazapine
- Agomelatine
> Paroxetine leaves fast. "Fluoxetine" leaves over weeks and is the easiest. "Mirtazapine" is usually milder. "Agomelatine" causes almost none.

Q: Which antidepressant needs liver tests?
- Sertraline
- *Agomelatine
- Mirtazapine
- Escitalopram
> Agomelatine can raise liver enzymes, so tests are repeated in the first months. "Sertraline", "Mirtazapine" and "Escitalopram" need no regular liver tests in healthy people.

Q: A woman on tamoxifen needs an antidepressant. Which should be avoided?
- Venlafaxine
- Mirtazapine
- *Paroxetine
- Escitalopram
> Paroxetine blocks CYP2D6 strongly, and tamoxifen needs this enzyme to become active. "Venlafaxine", "Mirtazapine" and "Escitalopram" have little effect on it.

Q: The first step when a patient seems not to respond to an antidepressant is to:
- Add an antipsychotic at a low dose and review in a few weeks
- Start ECT, since a failed medicine shows severe illness
- *Check diagnosis, adherence, dose, substances and medical causes
- Switch to a tricyclic, because it is stronger than an SSRI
> Look for pseudo-resistance first, because a missed cause will defeat the next medicine too. "Add an antipsychotic at a low dose and review in a few weeks" and "Start ECT, since a failed medicine shows severe illness" may be right later. "Switch to a tricyclic, because it is stronger than an SSRI" brings more danger without solving a missed cause.

Q: Which switch requires a full washout?
- Sertraline to escitalopram
- Escitalopram to venlafaxine
- *Sertraline to phenelzine
- Fluoxetine to sertraline
> Phenelzine is an irreversible MAOI and may never overlap with a serotonin medicine. "Sertraline to escitalopram" and "Escitalopram to venlafaxine" act on the same pump, so a direct switch or short cross-taper is usual. "Fluoxetine to sertraline" needs a low start, not a full washout.
:::
`;

const p2 = String.raw`

# Part V · Advanced: receptors, kinetics and genes

## 5.1 Binding profiles: why each antidepressant feels different [core][advanced]
In Part II you learned side effects class by class. Now learn the rule underneath, so that you can predict them for a medicine you have never met.

### What a binding profile is
Every medicine sticks to a list of targets, some tightly and some loosely. The list is its [[binding profile = the list of pumps and receptors a medicine attaches to, and how strongly]]. How tightly it sticks is called [[affinity = how strongly a medicine binds to a receptor or pump]].

With high affinity, a small dose is enough to fill the target. With low affinity, only a large dose does it. So as a dose climbs, a medicine meets its targets **one after another**. That is why venlafaxine changes character with its dose, and why mirtazapine is sleepy from the first tablet.

:::analogy A guest at a wedding
A guest goes first to the people he loves best. Only when he has greeted them does he move to the others. A low dose reaches the favourites. A high dose reaches everyone in the hall.
:::

### Pumps and receptors that bring trouble
Start with the pumps. Each one brings some good and some trouble.

{rows}
| Pump blocked | What the person notices | Medicines |
|---|---|---|
| **SERT** | Benefit in depression, anxiety and OCD. Early nausea, jitteriness, sexual problems, bleeding, low sodium | All SSRIs and SNRIs, clomipramine, vortioxetine |
| **NET** | Energy and pain relief. Sweating, fast pulse, raised blood pressure, tremor, slow urine flow, constipation | SNRIs, tricyclics, bupropion, reboxetine |
| **DAT**, weakly | Drive, alertness, poor sleep, fewer sexual problems | Bupropion, sertraline slightly |

These four receptor blocks bring only trouble:

{rows}
| Target blocked | What the person notices | Medicines |
|---|---|---|
| **H1** | **Sleepiness, weight gain** | Mirtazapine, tricyclics, trazodone |
| **M1**, muscarinic | Dry mouth, blurred sight, constipation, urine that will not pass, fast pulse, poor memory, **delirium in older adults** | Tricyclics, amitriptyline most. Paroxetine a little |
| **Alpha-1** | **Dizziness on standing**, falls, blocked nose, priapism | Tricyclics, trazodone |
| **Sodium channels in the heart** | Nothing at first. Then a wide QRS and dangerous rhythms when the level is too high | Tricyclics. High-dose venlafaxine less so |

The dizziness has a name for the case sheet: [[orthostatic hypotension = a fall in blood pressure on standing up, which makes a person dizzy]].

### Receptor blocks that can help
{rows}
| Target blocked | What the person notices | Medicines |
|---|---|---|
| **Alpha-2** | More noradrenaline and serotonin are released: the antidepressant effect | Mirtazapine, mianserin |
| **5-HT2A** | Better sleep, less anxiety, fewer sexual problems | Mirtazapine, trazodone |
| **5-HT2C** | More dopamine and noradrenaline in the front of the brain: energy and mood. Together with H1 block: appetite and weight | Agomelatine, mirtazapine, fluoxetine weakly |
| **5-HT3** | Less nausea | Mirtazapine, vortioxetine |

The 5-HT2C row needs one more sentence. This receptor normally **holds down** the release of dopamine and noradrenaline. Block it, and the hold is released. This is called [[disinhibition = releasing something by taking away what was holding it back]].

### Histamine, up close
Try the blocker at the H1 receptor and see the waking signal fall.

:::widget receptor
{
 "receptor": "histamine H1",
 "title": "Why some antidepressants make you sleepy and hungry",
 "caption": "Histamine keeps the brain awake and curbs appetite through H1 receptors. Pick Antagonist (strictly, most of these drugs are inverse agonists): the waking signal falls. Mirtazapine, trazodone at low doses and the tricyclics block H1 strongly, so they sedate and add weight; most SSRIs barely touch it."
}
:::

Most of these medicines go one step further than a plain blocker. They push the receptor below its resting level, which makes them [[inverse agonists = substances that push a receptor's activity below its normal resting level]]. For the person the result is the same: sleep and hunger.

### Profiles of the selective medicines
Read each row as a prediction. Where the last column is short, few side effects come from other receptors.

{rows}
| Medicine | Pumps | What else it touches |
|---|---|---|
| Escitalopram | SERT strong | Almost nothing: the most selective SSRI |
| Sertraline | SERT strong | DAT weakly, and the sigma-1 receptor |
| Fluoxetine | SERT strong | 5-HT2C weakly, which may explain why it activates |
| Paroxetine | SERT strong, NET weak | M1 a little. Slows CYP2D6 strongly |
| Venlafaxine | SERT strong, NET rising with the dose | Almost nothing |
| Duloxetine | SERT strong, NET moderate at usual doses | Almost nothing |

### Profiles of the broad medicines
Here the last column is long, and so is the list of side effects.

{rows}
| Medicine | Pumps | What else it touches |
|---|---|---|
| Amitriptyline | SERT and NET moderate | H1, M1 and alpha-1, all strong. Sodium channels |
| Nortriptyline | NET strong, SERT weak | H1, M1 and alpha-1 moderate |
| Clomipramine | SERT strong, NET moderate | H1, M1 and alpha-1 moderate |
| Mirtazapine | None | H1 strong. Alpha-2, 5-HT2A, 5-HT2C, 5-HT3 |
| Trazodone | SERT weak | 5-HT2A strong. H1 and alpha-1 moderate |
| Bupropion | NET and DAT, both weak | Almost nothing |

### Predict the receptor
Go from the complaint back to the target. This is how you will use the tables in OPD.

:::widget sort
{"prompt": "Which receptor explains each side effect?", "buckets": ["H1 block", "M1 block", "Alpha-1 block", "SERT block or 5-HT stimulation"], "items": [{"text": "Weight gain and daytime sleepiness on mirtazapine", "bucket": 0}, {"text": "Constipation and urinary retention on amitriptyline", "bucket": 1}, {"text": "Dizziness on standing on trazodone", "bucket": 2}, {"text": "Delayed orgasm on sertraline", "bucket": 3}, {"text": "Blurred vision and dry mouth", "bucket": 1}, {"text": "Falls at night in an older adult on a tricyclic", "bucket": 2, "why": "Alpha-1 block drops blood pressure on standing; sedation (H1) and confusion (M1) add to it."}, {"text": "Early nausea", "bucket": 3, "why": "Extra serotonin at 5-HT3 receptors."}, {"text": "Confusion and memory slips in an 80-year-old", "bucket": 1}]}
:::

### A puzzle: more medicine, less sleepy
You met this odd fact about mirtazapine in [[SNRIs, bupropion and mirtazapine -> antidepressants/2.2]]. Now you have what you need to explain it. Try before you look.

:::widget reveal
{"prompt": "Mirtazapine is more sedating at 15 mg than at 45 mg. Use its binding profile to explain this odd fact.", "answer": "Mirtazapine has very high affinity for H1, so even 7.5 to 15 mg nearly saturates histamine receptors: full sedation. Its alpha-2 block needs more drug. As the dose rises, more alpha-2 block releases more noradrenaline, which is alerting and partly offsets the H1 sedation. The H1 effect is already maximal, so only the alerting effect grows."}
:::

### When small blocks add up
Many common medicines block muscarinic receptors a little. No single one looks dangerous. The sum of all of them is the [[anticholinergic burden = the total acetylcholine-blocking effect of all the medicines a person takes]].

Count them on any older person's prescription: tricyclics, paroxetine, chlorpheniramine and promethazine (in many cold medicines), oxybutynin for the bladder, trihexyphenidyl, chlorpromazine, clozapine, olanzapine, and some medicines for stomach cramps. There are scales that give each one a score. A high total predicts delirium, falls, constipation and trouble passing urine. After years, memory may suffer too.

### Mrs Banerjee and her four tablets
Her family thinks this is dementia. Count the acetylcholine blockers on her list first.

:::widget decide
{"scene": "Mrs Banerjee, 81, in Kolkata, has become confused over the past few days. She takes amitriptyline 50 mg at night 'for sleep and nerves', oxybutynin for bladder urgency, trihexyphenidyl started by another doctor 'for hand tremor', and chlorpheniramine for a cold. She is constipated, has not passed urine since morning, her pulse is 110 and her pupils are wide.", "ask": "What do you do first?", "choices": [{"label": "Add haloperidol at night for the confusion", "verdict": "harm", "outcome": "She becomes stiffer and more drowsy, and falls trying to get to the toilet.", "why": "This is anticholinergic delirium. Adding a medicine treats the symptom while the cause continues."}, {"label": "Recognise anticholinergic toxicity from a stacked burden: check for urinary retention (catheter if needed), stop or reduce the anticholinergic medicines, treat constipation, review the indication for each, and find safer alternatives", "verdict": "best", "outcome": "After catheterisation and stopping chlorpheniramine, trihexyphenidyl and amitriptyline (tapered), her confusion clears over a few days. Her tremor turns out to be essential tremor, and her mood is later treated with sertraline.", "why": "Four anticholinergic drugs add up. The burden, not one drug, caused the delirium."}, {"label": "Start donepezil for dementia", "verdict": "harm", "outcome": "Her urinary retention continues and she remains delirious.", "why": "Acute confusion over days is delirium until proved otherwise; here the cause is reversible."}]}
:::

:::recall
1. Name the receptor behind each: sedation, dry mouth, dizziness on standing, priapism, early nausea. || H1; M1; alpha-1; alpha-1; 5-HT3 (stimulation).
2. Why does mirtazapine cause little nausea or sexual dysfunction? || It blocks 5-HT3, 5-HT2A and 5-HT2C rather than stimulating them.
3. What does 5-HT2C antagonism do in the prefrontal cortex? || Releases dopamine and noradrenaline (the 'disinhibition' effect), helping energy and mood.
4. Name five medicines that add to anticholinergic burden. || Amitriptyline, paroxetine, chlorpheniramine, oxybutynin, trihexyphenidyl (also chlorpromazine, clozapine, olanzapine).
:::

:::mcq
Q: Which antidepressant would most worsen an older man's urinary retention from an enlarged prostate?
- Sertraline
- Mirtazapine
- *Amitriptyline
- Bupropion
> Amitriptyline blocks M1 strongly, so the bladder squeezes less, and its noradrenaline effect tightens the outlet. "Sertraline" and "Bupropion" hardly touch M1. "Mirtazapine" has very little effect on it too.

Q: Agomelatine's 5-HT2C antagonism is thought to help mood mainly by:
- Blocking serotonin reuptake at the synapse throughout the cortex
- *Disinhibiting dopamine and noradrenaline release in the prefrontal cortex
- Blocking histamine receptors, which lifts daytime energy and mood
- Activating GABA-A receptors, which calms the prefrontal cortex
> 5-HT2C receptors normally hold back dopamine and noradrenaline, so blocking them releases both. "Blocking serotonin reuptake at the synapse throughout the cortex" is what SSRIs do. "Blocking histamine receptors, which lifts daytime energy and mood" gives sleepiness. "Activating GABA-A receptors, which calms the prefrontal cortex" is how benzodiazepines and zuranolone work.
:::

## 5.2 Pharmacodynamics and pharmacokinetics: two different questions [core][advanced]
A person takes the tablet and does not improve. There are only two kinds of reason. Either the medicine did not reach the target, or it reached the target and that did not help.

### Two questions to ask
- **Did it get there?** This is **pharmacokinetics** (PK): what the body does to the medicine. Missed tablets, fast enzymes or an inducer keep the level low.
- **Did getting there help?** This is **pharmacodynamics** (PD): what the medicine does to the body. The pump is blocked as planned, but this person's depression does not answer to it.

The remedies differ. A PK problem is solved by the dose, the timing or the other medicines. A PD problem is solved by a different mechanism. The curve shows the level after a single tablet. Every PK question is a question about its shape.

:::widget figure
{"id": "pk-single-dose"}
:::

### Eighty percent at the first dose
Brain scans can count how many serotonin pumps are occupied. This share is called [[occupancy = the share of a target, such as the serotonin pump, that has medicine sitting on it]]. The usual **starting** dose of an SSRI already occupies about **80%** of the pumps.

The curve of occupancy against dose is [[hyperbolic = rising steeply at first and then flattening, so each extra step adds less]]. The first milligrams fill most of the seats. Each extra tablet finds fewer empty ones.

:::widget curve
{"kind": "dose-response", "title": "Potency, efficacy and the plateau", "caption": "Potency shifts the curve left or right (how many milligrams you need). Efficacy sets how high it can climb. For SSRIs in depression we start close to the top of the curve already, which is why doubling the dose often adds side effects more than benefit."}
:::

### What the flat curve means in practice
- **In depression**, going far above the starting dose helps some people. On average it adds more side effects than benefit.
- **In OCD**, higher doses do help more. So something beyond the pump must be involved, and we do not know exactly what.
- **When stopping**, the last few milligrams empty the most pumps. That is why the last steps are the smallest, as in [[discontinuation symptoms -> antidepressants/3.2]].

### Do the sum yourself
The numbers here are made up to keep the sum easy. The shape is the real lesson.

:::widget worked
{"title": "Why doubling the dose does not double the effect", "steps": [{"q": "A simple model: occupancy = dose divided by (dose plus D50), where D50 is the dose that gives 50% occupancy. Suppose D50 for an SSRI is 10 mg. What is the occupancy at 10 mg?", "a": "10 divided by (10 plus 10) = **50%**."}, {"q": "At 40 mg?", "a": "40 divided by 50 = **80%**. Four times the dose gave only 30 more percentage points."}, {"q": "At 80 mg?", "a": "80 divided by 90 = about **89%**. Doubling from 40 to 80 adds only 9 points."}, {"q": "Now taper from 10 mg to 5 mg, then 5 mg to 0. Which step drops occupancy more?", "a": "10 mg gives 50%; 5 mg gives 5 divided by 15, about 33%; 0 gives 0. The final step (33 to 0) is twice as big as the first (50 to 33). This is the arithmetic behind hyperbolic tapering."}], "yourTurn": [{"q": "With D50 of 10 mg, what dose gives 75% occupancy?", "a": "Occupancy 0.75 = dose divided by (dose plus 10), so dose = 30 mg."}]}
:::

### Two kinds of interaction
Two medicines can disturb each other in the same two ways. The middle row is the quickest test.

{compare}
| Question | Pharmacokinetic | Pharmacodynamic |
|---|---|---|
| What happens? | One changes the **level** of the other | Both **add up** at the same effect |
| Would a blood level show it? | Yes | No, both levels can be normal |
| What helps? | Another medicine, a new dose, a level | Avoid the pair, or watch the shared effect |

### Level changers to remember
- **Fluoxetine, paroxetine and bupropion** slow CYP2D6. Tricyclics, metoprolol, atomoxetine and some antipsychotics build up.
- **Fluvoxamine** slows CYP1A2. Clozapine, olanzapine, theophylline and caffeine rise. **Agomelatine rises many times over, so this pair is forbidden.** Ciprofloxacin, a common antibiotic, does the same.
- **Omeprazole**, the everyday acidity tablet, slows CYP2C19, and citalopram and escitalopram rise.
- **Carbamazepine** speeds enzymes up, and many antidepressants fall.

### Effects that add up
- SSRI with tramadol or an MAOI: serotonin syndrome.
- Citalopram with methadone: a longer QT interval.
- Mirtazapine with alcohol: heavy sleepiness.
- SSRI with ibuprofen or another NSAID: bleeding.

For each card, ask one question: would a blood level show it?

:::widget sort
{"prompt": "Pharmacokinetic or pharmacodynamic interaction?", "buckets": ["Pharmacokinetic (changes levels)", "Pharmacodynamic (adds effects)"], "items": [{"text": "Fluvoxamine raises clozapine levels", "bucket": 0}, {"text": "Escitalopram plus tramadol causes serotonin toxicity", "bucket": 1}, {"text": "Paroxetine reduces tamoxifen's activation to endoxifen", "bucket": 0}, {"text": "Citalopram plus ondansetron plus methadone lengthen the QT interval", "bucket": 1}, {"text": "Carbamazepine lowers sertraline levels", "bucket": 0, "why": "CYP3A4 induction."}, {"text": "Mirtazapine plus alcohol causes heavy sedation", "bucket": 1}, {"text": "Bupropion doubles vortioxetine exposure", "bucket": 0, "why": "CYP2D6 inhibition: halve the vortioxetine dose."}]}
:::

### Adaptation: the effect of time
The body also answers back. With daily use, the 5-HT1A brake becomes less sensitive, and receptors on the receiving cell change too. This one idea joins three facts you already know. Benefit is slow, because it waits for the change. Nausea fades, because its receptors adapt. A sudden stop feels bad, because the system is now set for a medicine that is no longer there.

:::recall
1. Define pharmacokinetics and pharmacodynamics in one line each. || What the body does to the drug; what the drug does to the body.
2. What SERT occupancy do usual starting SSRI doses achieve? || About 80%.
3. Why is the SSRI dose-response curve in depression fairly flat? || Occupancy is already near the plateau of a hyperbolic curve at starting doses.
4. Give one PK and one PD interaction involving SSRIs. || Fluvoxamine raising clozapine (PK); SSRI plus tramadol serotonin toxicity (PD).
:::

:::mcq
Q: A patient on escitalopram 10 mg has a partial response. Doubling to 20 mg will most likely:
- Double the SERT occupancy, so the benefit should be about twice as large
- *Add a modest increase in occupancy, helping some patients but adding side effects
- Have no effect at all, because every pump is already blocked at 10 mg
- Halve the side effects, because the body adapts faster at a higher dose
> At 10 mg most pumps are already occupied, so 20 mg adds a little. Some people gain, and side effects grow. "Double the SERT occupancy, so the benefit should be about twice as large" is impossible when it is already about 80%. "Have no effect at all, because every pump is already blocked at 10 mg" is too strong, since a minority do better. "Halve the side effects, because the body adapts faster at a higher dose" is wrong: more medicine brings more of them.

Q: Which combination is contraindicated because of a pharmacokinetic interaction?
- Sertraline and mirtazapine
- *Fluvoxamine and agomelatine
- Escitalopram and bupropion
- Venlafaxine and mirtazapine
> Fluvoxamine blocks CYP1A2, the enzyme that clears agomelatine, so its level rises many times and the liver is at risk. "Sertraline and mirtazapine" and "Venlafaxine and mirtazapine" are used together with ordinary care. "Escitalopram and bupropion" is a common combination.
:::

## 5.3 Pharmacogenomics: CYP2D6 and CYP2C19 [core][advanced]
You know that liver enzymes decide the level. Now add one fact: people are born with different versions of these enzymes. Reading those differences from a person's genes, to guide medicines, is called [[pharmacogenomics = using a person's genes to predict how they will handle a medicine]].

### Four kinds of metaboliser
Imagine four people who take the same 10 mg.

{rows}
| Type | The enzyme | What happens at a normal dose |
|---|---|---|
| Poor metaboliser | Works little or not at all | High level, more side effects |
| Intermediate metaboliser | Works slowly | Level a little high |
| Normal metaboliser | Works as usual | The usual dose fits |
| Ultrarapid metaboliser | Works very fast. For CYP2D6, extra copies of the gene. For CYP2C19, a fast form numbered 17 | Low level, may not work |

A letter in the genes does not make a person ill. It only changes how fast a medicine leaves.

### Who carries what
How common each type is differs across the world.

- **CYP2C19.** Among Europeans, only about 2 to 5 in 100 are poor metabolisers. In East and South Asia it is roughly 10 to 15 in 100. So this enzyme matters in an Indian clinic.
- **CYP2D6.** Poor metabolisers are about 5 to 10 in 100 among Europeans, and about 2 to 5 in 100 in India. Slower, intermediate forms are common in Asia. The ultrarapid type is more common in parts of North Africa and the Middle East.

These are averages of large groups. They never tell you about the one person in the chair.

### Which antidepressant needs which enzyme
- **CYP2D6**: paroxetine, fluoxetine, vortioxetine, venlafaxine (it is turned into desvenlafaxine), and tricyclics. Many antipsychotics and beta-blockers use it too.
- **CYP2C19**: citalopram, escitalopram and partly sertraline. It also turns amitriptyline into nortriptyline, and works on clomipramine.
- **CYP1A2**: agomelatine and duloxetine.

Now sort them.

:::widget sort
{"prompt": "Which enzyme matters most for each medicine?", "buckets": ["CYP2D6", "CYP2C19", "CYP1A2"], "items": [{"text": "Escitalopram", "bucket": 1}, {"text": "Paroxetine", "bucket": 0}, {"text": "Vortioxetine", "bucket": 0}, {"text": "Citalopram", "bucket": 1}, {"text": "Agomelatine", "bucket": 2, "why": "Which is why fluvoxamine and ciprofloxacin are dangerous with it."}, {"text": "Duloxetine", "bucket": 2, "why": "Duloxetine is cleared by CYP1A2 and CYP2D6; strong 1A2 inhibitors are avoided."}, {"text": "Nortriptyline", "bucket": 0}]}
:::

### The enzymes at work
Follow escitalopram, and stop at the liver. The gene changes what happens there, and nothing else.

:::widget journey
{
 "drug": "Escitalopram",
 "target": "the serotonin pump",
 "route": "oral",
 "notes": {
  "liver": "Cleared mainly by CYP2C19. A poor metaboliser clears it slowly, so a normal dose gives high blood levels and more side effects; an ultrarapid metaboliser clears it so fast that the usual dose may do too little.",
  "blood": "Blood levels for the same dose can differ several-fold between people, largely because of the liver step.",
  "target": "Blocks the serotonin pump. Occupancy, not the dose on the label, is what the brain responds to."
 },
 "caption": "The gene result does not change what escitalopram does in the brain; it changes how much arrives there."
}
:::

### Test yourself on the liver cell
:::widget link
{"figure":"liver-cell-cyp","title":"Enzymes inside a liver cell","note":"This time the names are hidden. As you place each enzyme, name one antidepressant that depends on it.","with":{"quiz":true}}
:::

A test report uses short codes. Each person has two copies of a gene, so the code has two numbers, each with a star before it. In CYP2C19, a copy numbered 1 is normal, and a copy numbered 2 does not work. So a person with two copies of number 1 is a normal metaboliser. A person with two copies of number 2 is a poor one. The report should also say this in words. If the words and the numbers do not agree, ask the laboratory.

### What the result changes
International guidance turns a result into a suggestion. The person's doctor decides.

{rows}
| Result | Medicine | Usual suggestion |
|---|---|---|
| CYP2C19 poor | Citalopram, escitalopram | About half the starting dose and slow steps, or another medicine. Respect QT limits |
| CYP2C19 ultrarapid | Citalopram, escitalopram | Another medicine, since the level may be too low |
| CYP2C19 poor | Sertraline | Lower start, slower steps |
| CYP2D6 poor | Paroxetine, vortioxetine | About half the dose. For vortioxetine, half the usual maximum |
| CYP2D6 ultrarapid | Paroxetine, vortioxetine | Another medicine |
| CYP2D6 poor or ultrarapid | Tricyclics | Avoid. If needed, adjust the dose and measure levels |

### When a medicine overrules the gene
Shalini's report says "CYP2D6 normal". She also takes paroxetine, which blocks CYP2D6. So today her enzyme hardly works, whatever her genes say. She **behaves like** a poor metaboliser. This is [[phenoconversion = when a medicine or illness makes a person clear drugs differently from what their genes predict]].

Fluoxetine and bupropion do the same. So never read a genetic report without the full list of medicines beside it.

### Is the test worth it?
Trials that used the test to guide prescribing found a **modest** gain in response and remission. Most of the gain came from avoiding a medicine that did not fit the genes. The test is not routine. It can help after several failed medicines, or when a person cannot tolerate even low doses.

Panels are sold in India, and their quality varies.

:::trap "The test shows which antidepressant will work"
It does not. It shows how a medicine will be **cleared**. Whether that medicine will lift this person's mood, no gene test can tell.
:::

### Kavita and the two failed trials
:::widget decide
{"scene": "Dr Mehta refers Kavita, 34, from Ahmedabad, who has tried escitalopram twice and stopped both times within days because of severe nausea, dizziness and palpitations at 10 mg. A pharmacogenomic report shows CYP2C19 *2/*2 (poor metaboliser) and CYP2D6 *1/*1 (normal metaboliser). She is not on other medicines.", "ask": "Which plan makes most use of the result?", "choices": [{"label": "Escitalopram 20 mg, because she 'needs a bigger dose to get through it'", "verdict": "harm", "outcome": "Her levels are very high; her QTc lengthens and she is admitted with palpitations.", "why": "As a CYP2C19 poor metaboliser, she already had high levels at 10 mg."}, {"label": "Choose an antidepressant that does not rely on CYP2C19, for example vortioxetine or a carefully started SNRI or mirtazapine, or use a much lower citalopram-type dose only if needed, and monitor", "verdict": "best", "outcome": "She tolerates vortioxetine 10 mg and improves over the following weeks.", "why": "Her intolerance has a kinetic explanation. A drug cleared mainly by a normal enzyme (CYP2D6) avoids the problem."}, {"label": "Tell her she has 'antidepressant intolerance' and stop all medicines", "verdict": "harm", "outcome": "Her depression worsens.", "why": "The test explains the problem and points to a solution."}]}
:::

:::recall
1. Name the four metaboliser types. || Poor, intermediate, normal, ultrarapid.
2. Which enzyme clears escitalopram, and which population has more poor metabolisers? || CYP2C19; East and South Asians.
3. What is phenoconversion? || A drug (such as fluoxetine or paroxetine) making a normal metaboliser behave like a poor one.
4. What does pharmacogenomic testing NOT tell you? || Which antidepressant will work; it tells you how the drug will be cleared.
:::

:::mcq
Q: A CYP2D6 normal metaboliser takes paroxetine 40 mg and is started on nortriptyline. She becomes drowsy with a dry mouth and a fast pulse. The best explanation is:
- She is really an ultrarapid metaboliser, so nortriptyline is turned into a sedating product too fast
- *Paroxetine inhibits CYP2D6, so she now behaves like a poor metaboliser and nortriptyline levels are high
- Nortriptyline does not use CYP2D6, so the signs must come from paroxetine 40 mg on its own
- Paroxetine lowers nortriptyline levels, so the signs are withdrawal from too little of the medicine
> Paroxetine blocks CYP2D6, so she now behaves like a poor metaboliser, and nortriptyline builds up. "She is really an ultrarapid metaboliser, so nortriptyline is turned into a sedating product too fast" would give a low level and no such signs. "Nortriptyline does not use CYP2D6, so the signs must come from paroxetine 40 mg on its own" is wrong, because this is its main way out. "Paroxetine lowers nortriptyline levels, so the signs are withdrawal from too little of the medicine" is the wrong direction.
:::

## 5.4 New and fast-acting mechanisms: glutamate and neurosteroids [core][advanced]
Everything so far works through serotonin, noradrenaline or dopamine, and it is slow. Two newer groups take other roads. One works through **glutamate**, the accelerator. The other works through **GABA**, the brake.

### Ketamine opens a different door
[[Ketamine = an anaesthetic medicine that blocks NMDA receptors and, in small doses, can lift depression fast]] has been used in operations for decades. In small doses it lifted depression within hours, and that surprised everyone.

Its target is the [[NMDA receptor = a glutamate receptor with a channel that opens when a cell is strongly active, important for learning]]. In the picture, find the channel that ketamine plugs.

:::widget figure
{"id": "nmda-receptor"}
:::

**Esketamine** is one of the two mirror-image halves of ketamine. It is given as a nasal spray in a clinic.

### From a blocked channel to new connections
Blocking a receptor for the accelerator should slow the brain. Here it does the reverse, because of **which** cells are blocked first. Follow the chain.

:::widget flow
{"title": "Ketamine: from a blocked channel to new synapses", "layout": "chain", "nodes": [{"id": "k1", "label": "NMDA block on interneurons", "detail": "Ketamine plugs the NMDA channel. Tonically firing GABA interneurons are hit hardest, so their brake on pyramidal neurons weakens."}, {"id": "k2", "label": "Glutamate surge", "detail": "Released from the brake, pyramidal neurons fire a burst of glutamate in the prefrontal cortex."}, {"id": "k3", "label": "AMPA receptors switch on", "detail": "The glutamate acts on AMPA receptors (the NMDA ones are blocked). Blocking AMPA in animals removes the antidepressant effect."}, {"id": "k4", "label": "BDNF release and mTOR signalling", "detail": "Calcium entry releases BDNF, which activates the mTOR pathway and protein synthesis at synapses."}, {"id": "k5", "label": "New spines within hours", "detail": "Dendritic spines lost under chronic stress regrow in the prefrontal cortex within about a day in animal studies."}, {"id": "k6", "label": "Rapid relief that fades", "detail": "Mood and suicidal thinking can ease within hours, but the new connections are fragile; without repeated dosing or other treatment, benefit usually fades within days."}], "caption": "Compare this with the slow SSRI chain earlier: here the growth step comes first and fast."}
:::

In four steps: NMDA block on the calming cells, a surge of glutamate, [[AMPA receptors = fast glutamate receptors that pass the ordinary signal]] switched on with BDNF and mTOR, then new connections. BDNF is the growth protein from Part I, and [[mTOR = a switch inside cells that starts the building of new proteins]] starts the building work. Compare this with an SSRI, where growth comes last and slowly.

:::deeper How sure are we about this chain?
The steps come mostly from animal work. Other ideas are still open. Some of the effect may come from what ketamine is broken down into, or from other receptors, including opioid ones. In trials, people can feel whether they got ketamine, so hope itself may raise the result. The chain is a good working model, not a proven fact.
:::

### Why not just a tablet?
Swallowed ketamine is mostly destroyed in its first trip through the liver. So it goes in by the nose or by a vein. Switch between the two routes.

:::widget journey
{"drug": "esketamine or ketamine", "target": "NMDA receptors on GABA interneurons in the prefrontal cortex", "routes": ["nasal", "iv"], "notes": {"nose": "Each device sprays a small dose into both nostrils; the patient waits a few minutes between devices. The medicine soaks into the blood-rich lining of the nose, so the gut and much of the liver's first pass are skipped. Swallowed ketamine, by contrast, is largely destroyed by the liver.", "vein": "Racemic ketamine for depression is given as a slow drip into a vein over about 40 minutes, in a monitored setting. All of it reaches the blood.", "blood": "Levels rise within minutes. Dissociation and a rise in blood pressure peak soon after, which is why patients stay for observation.", "out": "The liver turns it into norketamine and other products, cleared over hours. The effect on mood outlasts the drug, because the synapses it helps grow remain for a while."}, "caption": "Switch between Nasal spray and Into a vein. Both skip the gut, which is the point: oral ketamine loses most of the dose on its first pass through the liver."}
:::

### How fast, and for how long
:::widget guess
{"prompt": "When an IV ketamine infusion helps depression, how soon does the improvement usually appear?", "min": 0, "max": 72, "unit": "hours", "answer": [2, 24], "reveal": "Within hours, often by the next day. The catch is that a single dose usually wears off within days to about a week, so repeated dosing or a bridge to other treatment is needed.", "clinician": "Off-label IV racemic ketamine (commonly 0.5 mg/kg over 40 minutes) shows response from about 4 to 24 hours, with relapse typically within 1 to 2 weeks after a single infusion."}
:::

The fast effect is the promise, and the fading is the problem. So one dose is a bridge, not a treatment plan. Someone must know what comes after it: more sessions, an antidepressant, talking therapy, and a plan for the day when the effect wears off.

### Esketamine in the clinic
In the US it was approved in March 2019 for treatment-resistant depression, together with an antidepressant tablet. In 2020 this was widened to depression with acute suicidal thoughts. In January 2025 it was approved for use on its own. Rules and supply differ by country, so check what is allowed where you work.

Each session is 56 mg or 84 mg, more often at first and then less often. It is **never** taken home, for these reasons:

- [[dissociation = feeling unreal, or detached from one's body or surroundings]] and sleepiness
- a **rise in blood pressure**
- dizziness and nausea
- a risk of **misuse**

It is not given to people with an aneurysm or a past bleed in the brain, and not when blood pressure is uncontrolled.

### After each dose
How long must the person stay?

:::widget guess
{"prompt": "After each esketamine dose, the patient must be observed in the clinic before going home. For at least how many hours?", "min": 0, "max": 8, "unit": "hours", "answer": [2, 2], "reveal": "At least 2 hours, until sedation and dissociation have settled. The patient must not drive until the next day after a restful sleep. Blood pressure is checked before the dose and again about 40 minutes after, when the rise peaks.", "clinician": "Induction: twice weekly for weeks 1 to 4 (start 56 mg, then 56 or 84 mg); maintenance: weekly for weeks 5 to 8, then weekly or every 2 weeks. Observe for at least 2 hours; check BP before and about 40 minutes after dosing; if BP is above 140/90 before dosing, weigh the risk first and delay if needed. No driving until the next day."}
:::

Someone else takes the person home. This is planned before the dose, not after it.

### A cough medicine put to work
**Dextromethorphan**, the cough medicine, also blocks NMDA receptors. Alone it does little for mood, because CYP2D6 clears it within hours. **Bupropion** blocks CYP2D6. Put the two together, and dextromethorphan stays long enough to act.

So an interaction that we usually fear becomes the treatment. The combination was approved in the US in August 2022 for depression, and in April 2026 for agitation in Alzheimer's dementia. It carries the risks of both halves: seizures from bupropion, and serotonin syndrome from dextromethorphan. A cough syrup is **not** a substitute.

:::deeper How have the targets changed since the 1950s?
Put the discoveries in order. Several began as an accident that a careful doctor noticed.

:::widget timeline
{"prompt": "Put these moments in antidepressant history in order.", "events": [{"label": "Iproniazid, a tuberculosis drug, is noticed to lift mood: the first MAOI", "when": "1950s"}, {"label": "Imipramine, the first tricyclic, is found to treat depression", "when": "late 1950s"}, {"label": "Fluoxetine, the first widely used SSRI, is approved in the US", "when": "1987"}, {"label": "Esketamine nasal spray is approved in the US for treatment-resistant depression", "when": "2019"}, {"label": "Zuranolone becomes the first oral medicine approved for postpartum depression in the US", "when": "2023"}, {"label": "Lumateperone is approved in the US as an add-on in major depression", "when": "2025"}], "why": "Each step widened the targets: from enzymes, to pumps, to glutamate and GABA-A receptors. Several early discoveries were accidents noticed by careful clinicians."}
:::
:::

### Antipsychotics as helpers
Some antipsychotics are added to an antidepressant that helped only partly. In the US these are aripiprazole, quetiapine in slow-release form, brexpiprazole and, since November 2025, lumateperone. The gain is real but modest. The price can be [[akathisia = a tormenting inner restlessness, with an urge to keep moving]], weight gain, and raised sugar and fats in the blood.

Aripiprazole is a partial agonist. Set the dimmer and watch.

:::widget receptor
{
 "receptor": "dopamine D2",
 "title": "Aripiprazole as an add-on: a partial agonist",
 "caption": "Compare Full agonist (dopamine itself), Antagonist and Partial agonist. Aripiprazole sits in the middle: where dopamine is low it nudges the signal up, where it is high it holds it down. At the low doses used as an add-on in depression, that partial action, together with its serotonin effects, is thought to explain the modest extra benefit; restlessness (akathisia) is the common cost."
}
:::

### Neurosteroids: the calm of pregnancy
During pregnancy the body makes a lot of [[allopregnanolone = a natural substance made from progesterone that strengthens the brain's GABA brake]]. It strengthens GABA-A receptors. After birth its level falls sharply within days. In some women this fall may help to start [[postpartum depression = depression that begins in pregnancy or in the weeks after birth]].

Two medicines replace it. Both are [[positive allosteric modulators = substances that sit beside the main site of a receptor and make its own messenger work better]] of the GABA-A receptor. They also act on receptors outside the synapse, which keep up a steady background calm.

- **Brexanolone**: a drip over 60 hours in hospital, approved in the US in March 2019. It can cause sudden heavy sleep, so oxygen is watched all the time. The company stopped selling it at the end of 2024.
- **Zuranolone**: a capsule, approved in the US in August 2023 for postpartum depression, the first such medicine by mouth. It was **not** approved for major depression in general.

### Two journeys to the same receptor
:::widget journey
{"drug": "zuranolone and brexanolone", "target": "GABA-A receptors, including the extrasynaptic ones that set the brain's steady background calm", "routes": ["oral", "iv"], "notes": {"mouth": "Zuranolone capsules are taken in the evening with a meal that contains some fat.", "gut": "Fat in the meal clearly increases how much is absorbed, which is why the label insists on food.", "liver": "CYP3A4 does most of the work. Strong CYP3A4 blockers raise the level, so the dose is lowered; strong inducers such as rifampicin or carbamazepine drop it too far to work.", "vein": "Brexanolone is the same natural neurosteroid given as a continuous drip in hospital, because by mouth it would be destroyed quickly.", "blood": "Both are fat-soluble and largely protein-bound. Brexanolone is given with continuous oxygen monitoring because of the risk of sudden heavy sedation.", "out": "Zuranolone's half-life is long enough for once-a-day dosing, but sedation the next morning is common, so driving is not allowed for at least 12 hours after a dose."}, "caption": "Switch between Tablet and Into a vein. Same target, two very different journeys: a two-week home course versus a long hospital drip."}
:::

### Taking zuranolone safely
How long is one course?

:::widget guess
{"prompt": "How long is a single course of zuranolone for postpartum depression?", "min": 1, "max": 60, "unit": "days", "answer": [14, 14], "reveal": "14 days, taken once each evening. Improvement can appear within days, which is very different from classic antidepressants. Patients must not drive for at least 12 hours after each dose.", "clinician": "50 mg once daily in the evening with fat-containing food for 14 days; reduce to 40 mg if CNS depressant effects occur; 30 mg with strong CYP3A4 inhibitors; avoid CYP3A4 inducers. Boxed warning: no driving or hazardous activity for at least 12 hours after each dose. Brexanolone, by contrast, is a 60-hour continuous IV infusion with continuous pulse oximetry."}
:::

It is taken in the evening with a meal that has some fat. Drowsiness is the main danger: no driving for at least 12 hours, and someone else should be ready to lift and feed the baby at night. Pregnancy must be prevented during the course and for a week after it.

### Priya asks for the new pill
A new medicine is exciting. Ask first what this mother needs tonight.

:::widget decide
{"scene": "Priya, 31, in Bengaluru, delivered her first baby last month. She has severe depression, cannot sleep even when the baby sleeps, and feels she is 'a terrible mother'. She has no thoughts of harming the baby or herself. She read online about 'the new two-week pill' and asks for it. She is breastfeeding and lives alone with the baby while her husband travels for work.", "ask": "What is your approach?", "choices": [{"label": "Prescribe zuranolone and send her home", "verdict": "harm", "outcome": "She is drowsy all evening and alone with the baby; she nearly falls on the stairs carrying him.", "why": "Zuranolone may not be approved or available locally, data in breastfeeding are limited, and its sedation needs a safe home plan; she lives alone with a newborn."}, {"label": "Assess fully (risk to her and the baby, bipolarity, thyroid, support), explain the evidence and the local status of new options, and plan established treatment (for example sertraline, which is compatible with breastfeeding, plus psychological support), arranging help at home", "verdict": "best", "outcome": "Her mother comes to stay. Sertraline and weekly counselling help over the following weeks, and she keeps breastfeeding.", "why": "New medicines are exciting, but the plan must fit the person: safety, breastfeeding, availability and support all count."}, {"label": "Tell her it is just baby blues and will pass", "verdict": "harm", "outcome": "Her depression deepens over the next month.", "why": "Severe symptoms beyond the first days after birth are not baby blues."}]}
:::

:::recall
1. Explain the ketamine mechanism in four steps. || NMDA block on interneurons, glutamate surge, AMPA stimulation with BDNF and mTOR signalling, rapid synapse growth.
2. Name three side effects of esketamine that require clinic observation. || Dissociation, sedation, raised blood pressure (also dizziness, nausea).
3. Why is bupropion combined with dextromethorphan? || Bupropion inhibits CYP2D6, keeping dextromethorphan levels high enough to act.
4. What receptor do brexanolone and zuranolone act on, and how? || GABA-A, as positive allosteric modulators (including extrasynaptic receptors).
5. For what condition is zuranolone approved in the US, and what was it not approved for? || Postpartum depression; not major depressive disorder in general.
:::

:::mcq
Q: Which statement about esketamine is TRUE?
- It is an SSRI given by nose, which works faster because it reaches the brain without passing the liver
- *It blocks NMDA receptors and must be given under observation because of dissociation and blood pressure rises
- It is taken daily at home, because the dose is too low to cause dissociation or raise blood pressure
- It has no misuse potential, because the nasal form cannot cause dissociation or a pleasant feeling
> It blocks NMDA receptors, and the clinic watches for dissociation and a rise in blood pressure. "It is an SSRI given by nose, which works faster because it reaches the brain without passing the liver" is wrong, because it does not act on the serotonin pump. "It is taken daily at home, because the dose is too low to cause dissociation or raise blood pressure" is wrong and unsafe. "It has no misuse potential, because the nasal form cannot cause dissociation or a pleasant feeling" is wrong: this risk is one reason for supervision.

Q: Zuranolone differs from SSRIs because it:
- Blocks the serotonin pump more strongly, so one short course is enough
- *Enhances GABA-A receptor function as a neurosteroid, given as a short course
- Is an MAOI that works for two weeks and needs a strict diet all that time
- Must be injected into a vein over several days in a hospital bed
> Zuranolone strengthens GABA-A receptors and is taken for a short course. "Blocks the serotonin pump more strongly, so one short course is enough" describes a stronger SSRI. "Is an MAOI that works for two weeks and needs a strict diet all that time" is wrong, because it does not touch monoamine oxidase. "Must be injected into a vein over several days in a hospital bed" was true of brexanolone, while zuranolone is a capsule.
:::

## 5.5 Treatment-resistant depression: the pathway [core][advanced]
In [[when depression does not respond -> antidepressants/3.4]] you learned the first steps. Now follow the person for whom those steps were not enough.

### When is it called resistant?
:::define Treatment-resistant depression
Depression that has not responded to **at least two adequate trials** of antidepressants in the current episode.
:::

**Adequate** has three parts: the right dose, for long enough, and actually taken. If one is missing, that trial does not count. Many services also note how many treatments have failed, including added medicines and ECT, because each failure makes the next success less likely.

The words describe the treatment so far, not the person. "You have tried two medicines that did not suit you" is kinder than "you are resistant".

### The pathway in one picture
Open the first box, then the branch for partial benefit, then the branch for none.

:::widget flow
{"title": "The treatment-resistant depression pathway", "layout": "tree", "nodes": [{"id": "t0", "label": "Not better after a fair trial", "detail": "Use a rating scale to be sure. Partial response and no response lead to different next steps."}, {"id": "t1", "label": "Check for pseudo-resistance", "parent": "t0", "detail": "Wrong diagnosis (bipolar, psychotic, medical), missed doses, too low a dose or too short a time, alcohol or other substances, interacting drugs, ongoing abuse or stress."}, {"id": "t2", "label": "Partial response", "parent": "t0", "detail": "Something is working. Raise the dose if possible, then augment or combine rather than throw it away."}, {"id": "t2a", "label": "Augment", "parent": "t2", "detail": "Aripiprazole, quetiapine, brexpiprazole or lithium; in the US, lumateperone was added to this list in November 2025."}, {"id": "t2b", "label": "Combine", "parent": "t2", "detail": "Add mirtazapine to an SSRI or SNRI; or bupropion to an SSRI."}, {"id": "t3", "label": "No response at all", "parent": "t0", "detail": "Switch, often to a different class."}, {"id": "t4", "label": "Two or more failures, or severe and urgent", "parent": "t0", "detail": "Treatment-resistant depression. Consider ECT, esketamine, rTMS, a specialist review, and lithium if not yet tried. Psychological therapy runs alongside at every step."}], "caption": "The tree shows the order of thinking, not a fixed timetable: severity and risk can move a person straight to the last branch."}
:::

### Why the early steps matter most
A large US study called STAR*D gave people up to four treatments, one after another. For years it was quoted as proof that about two in three get well in the end. Later work, using the measures the study had first planned, found clearly fewer. More people also relapsed after each later step.

So do not promise, "One of these will surely work." Do the **first** steps well: the right diagnosis, a full dose, tablets that are taken, and early review.

### Build a plan
:::widget worked
{"title": "Building a treatment-resistant depression plan", "steps": [{"q": "Step 1. Before calling it resistant, what four things do you check?", "a": "**Diagnosis** (bipolar? psychotic? medical cause?), **adherence**, **dose and duration** of each trial, and **substances or interacting drugs** (alcohol, inducers)."}, {"q": "Step 2. The first trial failed despite all that. What are the options?", "a": "**Switch** (another SSRI, or a different class such as an SNRI, mirtazapine, bupropion or vortioxetine) or, after a partial response, **augment** or **combine**."}, {"q": "Step 3. Which augmenting medicines have the best evidence?", "a": "**Lithium** and second-generation antipsychotics: **aripiprazole**, **quetiapine** (extended release), **brexpiprazole**; also combining an SSRI or SNRI with **mirtazapine**. Thyroid hormone (liothyronine) has some support."}, {"q": "Step 4. What do you add at every step, not just at the end?", "a": "A **psychological therapy** (CBT, behavioural activation, interpersonal therapy), work on sleep, activity and social stressors."}, {"q": "Step 5. When severe, psychotic, life-threatening (not eating or drinking, high suicide risk) or after several failures?", "a": "**ECT**, which has the highest response rates. **Esketamine**, **rTMS** and ketamine are options where available. For chronic, highly resistant cases, specialist services consider further options."}], "yourTurn": [{"q": "A 50-year-old man has failed two SSRIs at full dose; he takes them, has no alcohol use, and his bloods are normal. He has partial response to sertraline 200 mg. Outline your next two options.", "a": "Augment sertraline with lithium (with levels and monitoring) or aripiprazole at a low dose; or combine with mirtazapine. Add CBT or behavioural activation. If severe or worsening, discuss ECT or esketamine."}]}
:::

### What to add: doses and checks
These are usual adult doses for adding to an antidepressant. They are specialist decisions, shown here so that you can follow a prescription.

{rows}
| Added medicine | Usual dose | What to watch |
|---|---|---|
| **Lithium** (Licab, Lithosun SR) | 200 to 400 mg at night at first, then guided by the blood level | Kidney, thyroid and calcium before starting. Danger with NSAIDs, ACE inhibitors and thiazides |
| **Aripiprazole** (Arip MT, Aripra) | 2 to 5 mg at first, usually 5 to 10 mg, up to 15 mg | **Akathisia**, the commonest reason to stop. Half the dose with fluoxetine, paroxetine or bupropion |
| **Quetiapine**, slow release (Qutipin, Seroquin) | 50 mg, then 150 to 300 mg at night | Sleepiness, weight, sugar, fats, dizziness on standing |
| **Brexpiprazole** | 0.5 to 1 mg, up to 2 to 3 mg | Weight. Less akathisia than aripiprazole |
| **Mirtazapine**, with an SSRI or SNRI | 15 to 45 mg at night | Sleepiness, weight, blood pressure, serotonin syndrome |
| **Liothyronine** (thyroid hormone T3) | 25 to 50 micrograms | Heart disease, thyroid tests |

### Adding lithium safely
Lithium has some of the best evidence as an added medicine, and it may lower suicide risk. The gap between a helpful level and a harmful one is small. What level do we aim for here?

:::widget guess
{"prompt": "For lithium augmentation of an antidepressant, what plasma level is usually aimed for (mmol/L)?", "min": 0, "max": 1.5, "step": 0.1, "unit": "mmol/L", "answer": [0.4, 0.8], "reveal": "Usually 0.4 to 0.8 mmol/L, lower than the level used in bipolar disorder. Levels are drawn 12 hours after the last dose and checked after each change.", "clinician": "Aim for 0.4 to 0.8 mmol/L (some responders need up to 1.0); judge response after about 4 weeks at a therapeutic level. Check levels 5 to 7 days after each dose change, 12 hours post-dose."}
:::

:::safety Lithium warning signs
Vomiting, loose stools, a coarse tremor, unsteady walking or slurred speech can mean too much lithium. Stop it and go to hospital the same day. For anyone at risk of suicide, keep supplies small and with a trusted person. More in [[lithium in depth -> bipolar/3.3]].
:::

### Akathisia is not "just restlessness"
A person on aripiprazole paces, cannot sit through a meal and says, "I want to jump out of my skin." It is easy to read this as worse depression and to raise the dose. That makes it worse. Akathisia is a torment, and it can raise suicide risk. Ask: "Is the restlessness in your mind, or do your legs have to move?" Tell the prescriber the same day.

### When ECT comes first
[[ECT = electroconvulsive therapy: a short, controlled seizure under anaesthesia, which can relieve severe depression]] has the highest response rate of all treatments for severe depression. It does not have to wait to the end of the list. It comes early when:

- the person has stopped eating or drinking
- there are delusions, or [[catatonia = a state in which a person hardly moves, speaks or reacts, or moves in odd fixed ways]]
- suicide risk is very high
- several medicines have failed.

It is usually given two or three times a week. Memory for the weeks around the treatment can suffer, and the family should be told so before it starts.

### ECT and the law in India
Under the Mental Healthcare Act 2017, ECT without anaesthesia and a muscle relaxant is **forbidden**. With both it is called **modified ECT**. The person gives informed consent, or the Act's rules for a person who needs high support are followed. ECT is not given to a minor, except with the guardian's consent **and** prior permission of the Mental Health Review Board. See [[the law on ECT -> ethics-law/2.3]].

### Mr Rao has stopped drinking
:::widget decide
{"scene": "Mr Rao, 68, in Visakhapatnam, has severe depression with psychotic features. He believes he has committed a terrible sin and must die. He has stopped eating and drinking for three days, is dehydrated, and refuses medicines. Two previous antidepressant trials in this episode failed.", "ask": "What is the most appropriate treatment now?", "choices": [{"label": "Start a third antidepressant and review after a month", "verdict": "harm", "outcome": "He develops kidney injury from dehydration within days.", "why": "Not eating or drinking with psychotic depression is life-threatening; medicines act too slowly."}, {"label": "Urgent modified ECT, with medical care for dehydration and the legal and consent safeguards required", "verdict": "best", "outcome": "After a course of ECT he begins eating, his delusions fade, and he is later maintained on an antidepressant with an antipsychotic.", "why": "ECT is the treatment of choice for psychotic depression with refusal of food and fluids: it is fast and highly effective, especially in older adults."}, {"label": "Esketamine nasal spray at home", "verdict": "harm", "outcome": "Esketamine is not suitable in active psychosis, and his dehydration continues.", "why": "Esketamine is not used in psychotic depression and is never given at home."}]}
:::

:::recall
1. Define treatment-resistant depression. || Failure of at least two adequate antidepressant trials in the current episode.
2. Name four augmenting or combining options with good evidence. || Lithium, aripiprazole, quetiapine, mirtazapine combination (also brexpiprazole, T3).
3. What is the commonest side effect that limits aripiprazole augmentation? || Akathisia.
4. When is ECT the first choice? || Severe or psychotic depression, refusal of food or fluids, high suicide risk, catatonia, or after several failures.
5. What does India's Mental Healthcare Act 2017 require for ECT? || Modified ECT, with anaesthesia and a muscle relaxant.
:::

:::mcq
Q: The main lesson of re-analyses of the STAR*D study is:
- Antidepressants never work in real clinics, so therapy should replace them
- *Each later treatment step helps fewer people, so early steps must be done well
- Everyone eventually remits if enough steps are tried one after another
- Augmentation is always better than switching once the first medicine fails
> Each later step helped fewer people than the one before, so the first steps must be done well. "Antidepressants never work in real clinics, so therapy should replace them" is wrong, because many did recover. "Everyone eventually remits if enough steps are tried one after another" is the hope that the new analysis corrected. "Augmentation is always better than switching once the first medicine fails" was not shown: the choice depends on whether there is partial benefit.
:::

## 5.6 ICD-11 and guidelines say [core][advanced]
A diagnosis tells you what the person has. A guideline tells you what usually helps. Neither tells you what **this** person wants. You need all three.

### What ICD-11 adds
[[ICD-11 = the World Health Organization's list of diseases, used for diagnosis across the world]] grades a depressive episode as mild, moderate or severe. For moderate and severe episodes it adds "with" or "without psychotic symptoms". The grade guides treatment: talking therapy first when it is mild, medicine with therapy when it is severe.

Four more points touch prescribing.

- **Mixed depressive and anxiety disorder** is a diagnosis in ICD-11 and not in DSM-5-TR. An SSRI or SNRI can treat both sides.
- **Prolonged grief disorder** stands by itself. Antidepressants do not treat grief.
- **Bodily distress disorder** covers much of what was called somatoform. A low-dose tricyclic or an SNRI is sometimes part of a wider plan for pain.
- **Treatment-resistant depression** is not an ICD-11 diagnosis. It is a clinical description.

### What the guidelines say
- **NICE** (UK, 2022) divides depression into **less severe** and **more severe**. For less severe depression it offers a menu of choices, and an antidepressant is not the routine first step unless the person prefers it. For more severe depression it suggests an individual talking therapy together with an antidepressant.
- **CANMAT** (Canada, 2023) lists SSRIs, SNRIs, bupropion, mirtazapine, vortioxetine and agomelatine as first choices. It asks for [[measurement-based care = using a rating scale at every visit and letting the score guide the next step]].
- **The Indian Psychiatric Society** puts SSRIs first. It pays attention to cost, supply and the role of the family, and supports ECT in severe and psychotic depression.

### Where they all agree
Guidelines differ in detail, but five points are the same everywhere.

1. Ask about past highs before starting.
2. Review early.
3. Treat until the person is **well**, not only better.
4. Continue after recovery.
5. Reduce slowly at the end.

If you remember only these five, you will already prevent much harm. Who says what? Sort the cards.

:::widget sort
{"prompt": "Which source says it? Place each statement.", "buckets": ["ICD-11", "Treatment guideline"], "items": [{"text": "Mixed depressive and anxiety disorder is a diagnosis", "bucket": 0}, {"text": "Use rating scales at every visit (measurement-based care)", "bucket": 1}, {"text": "Depressive episodes are graded mild, moderate or severe, with or without psychotic symptoms", "bucket": 0}, {"text": "For less severe depression, an antidepressant is not routinely first-line unless preferred", "bucket": 1}, {"text": "Prolonged grief disorder is a separate diagnosis", "bucket": 0}, {"text": "Treat to remission, then continue", "bucket": 1}]}
:::

### How long after recovery?
Most people want to stop as soon as they feel well. It is the most natural wish, and one of the commonest causes of relapse. Guess how long to go on.

:::widget guess
{"prompt": "After a first episode has fully remitted, how many months should the antidepressant usually continue at the same dose?", "min": 0, "max": 36, "unit": "months", "answer": [6, 12], "reveal": "At least 6 months, often up to a year, at the dose that worked. People with recurrent episodes or high relapse risk often continue for 2 years or more.", "clinician": "Continue for at least 6 to 9 months after remission (NICE and CANMAT); at least 2 years for those at high risk of recurrence (two or more episodes, residual symptoms, severe or psychotic episodes). Maintenance at full dose."}
:::

Say it like this: "The medicine is holding the ladder while you repair the roof. Do not let go of the ladder on the first dry day."

### Using a guideline without hiding behind it
A guideline is written for the average person in a trial. The person in your OPD may have diabetes, three children and no money for a monthly visit. So use it as a map and not as an order. If you leave the map, write down why. "Chose amitriptyline over an SSRI" needs a reason and a safety note. "Patient cannot afford vortioxetine, sertraline chosen" is good care, clearly recorded.

:::recall
1. Which mixed diagnosis exists in ICD-11 but not DSM-5-TR? || Mixed depressive and anxiety disorder.
2. How does NICE (2022) divide depression for treatment? || Less severe and more severe.
3. What does measurement-based care mean? || Using rating scales at every visit to guide changes.
4. Name four points that all guidelines agree on. || Screen for bipolarity; review early; treat to remission; continue after recovery; taper slowly.
:::

:::mcq
Q: Under NICE (2022), a man with less severe depression who prefers not to take medicine should be:
- Told an SSRI is essential before any therapy can start
- *Offered a choice of psychological and other options first
- Given a tricyclic at a low dose, as it is milder
- Referred for ECT, as he has refused the usual treatment
> For less severe depression the person's preference counts, and talking therapies and other options are offered first. "Told an SSRI is essential before any therapy can start" goes against both the evidence and his wish. "Given a tricyclic at a low dose, as it is milder" adds risk with no reason. "Referred for ECT, as he has refused the usual treatment" is for severe or life-threatening depression.
:::

# Part IV · Exam zone

## 4.1 Long answer and short notes [core]
A long answer is a skeleton with flesh on it. Learn the skeleton first, then add one patient to each bone. Two skeletons and two finished short notes stand below.

### Long answer: antidepressants and SSRIs
Cover the page and try to write the eight headings from memory.

:::example Q. Classify antidepressants. Discuss SSRIs in detail. (15 marks)
1. **Classification**, as a table: class, mechanism, examples, with Indian brands if asked.
2. **Mechanism of SSRIs**: SERT block within hours, then slow adaptation. Name the 5-HT1A autoreceptor, plasticity, and 80% occupancy at the starting dose.
3. **Differences in kinetics**: the long stay of fluoxetine. CYP2D6 slowed by fluoxetine and paroxetine, CYP1A2 by fluvoxamine. Citalopram and escitalopram cleared by CYP2C19.
4. **Uses**: depression, anxiety disorders, OCD (higher doses, longer trials), PTSD, bulimia, PMDD.
5. **Side effects with the reason for each**: nausea (5-HT3), jitteriness and sexual problems (5-HT2), bleeding (platelet SERT), low sodium (SIADH), long QT, early suicidal thoughts in the young, switch to mania.
6. **Serious reactions**: serotonin syndrome and how it differs from NMS. Discontinuation symptoms (FINISH).
7. **Special groups**: children, older adults, pregnancy and breastfeeding, heart disease, tamoxifen.
8. **Practical use**: start, early review, raising the dose, how long, switching, reducing.
:::

A good answer links each side effect to its receptor. It shows that you understand and have not only memorised.

### Long answer: resistant depression
The examiner looks for one thing first: do you check for pseudo-resistance before you add medicines?

:::example Q. Discuss the management of treatment-resistant depression. (15 marks)
1. **Definition**: two adequate trials without response in this episode. Exclude pseudo-resistance first.
2. **Optimise**: diagnosis, tablets really taken, dose, duration, alcohol and other substances, medical illness, interactions.
3. **Switch**: within the class or to another. Safe switching, and the washout for an MAOI.
4. **Augment**: lithium with blood levels, aripiprazole, quetiapine, brexpiprazole, T3. Combine with mirtazapine.
5. **Talking therapy** at every step.
6. **ECT and rTMS**: when ECT comes first, and modified ECT as required by the Mental Healthcare Act 2017.
7. **Newer options**: ketamine and esketamine, how they work and where they fall short.
8. **Evidence**: STAR*D and its later analysis. Measurement-based care.
:::

### Short note: tricyclic overdose
Notice the order: why it is dangerous, how it looks, what to do, how to prevent it.

:::word In an exam answer, write
Tricyclics are highly toxic in overdose because they block cardiac sodium channels, as well as muscarinic, histamine and alpha-1 receptors. Features are anticholinergic signs (dry flushed skin, dilated pupils, urinary retention, ileus), sedation progressing to coma, seizures, hypotension and arrhythmias. QRS widening predicts seizures and arrhythmia.

Management is hospital care in every case: airway and breathing, cardiac monitoring, activated charcoal only if early and the airway is safe, intravenous sodium bicarbonate for QRS widening or arrhythmia, and benzodiazepines for seizures. Flumazenil is avoided. Prevention: ask about suicidal thoughts, choose a safer antidepressant for a person at risk, and give small supplies.
:::

### Short note: receptors and side effects
Group the receptors: first the pumps, then the blocks that harm, then the blocks that help.

:::word In an exam answer, write
Side effects follow binding. SERT block raises serotonin, which causes early nausea (5-HT3), activation and sexual dysfunction (5-HT2), bleeding (platelet SERT) and SIADH. NET block causes sweating, tachycardia and raised blood pressure.

H1 block causes sedation and weight gain. M1 block causes dry mouth, constipation, urinary retention, blurred vision and confusion. Alpha-1 block causes orthostatic hypotension and priapism. Cardiac sodium-channel block explains why tricyclics are dangerous in overdose.

Some blocks help. Blocking 5-HT2A, 5-HT2C and 5-HT3, as mirtazapine does, means less nausea and sexual dysfunction. 5-HT2C block by agomelatine releases dopamine and noradrenaline in the prefrontal cortex.
:::

## 4.2 Viva rapid-fire [core]
Answer aloud, in one breath. If you stumble, open that section again before you go on.

:::viva
How do SSRIs work? :: Block the serotonin reuptake pump (SERT).
Why is the antidepressant effect delayed? :: 5-HT1A autoreceptor desensitisation and neuroplastic change take time.
SSRI with the longest half-life? :: Fluoxetine (with norfluoxetine).
SSRI with the worst discontinuation? :: Paroxetine.
SSRI preferred in heart disease? :: Sertraline.
SSRI that strongly inhibits CYP1A2? :: Fluvoxamine.
SSRIs with dose-related QT prolongation? :: Citalopram and escitalopram.
Receptor behind SSRI nausea? :: 5-HT3.
Receptor behind mirtazapine's sedation and weight gain? :: H1.
Receptor behind dizziness on standing with trazodone? :: Alpha-1.
Receptor behind dry mouth and constipation with amitriptyline? :: Muscarinic M1.
Antidepressant that raises blood pressure at higher doses? :: Venlafaxine.
Antidepressant for depression with neuropathic pain? :: Duloxetine.
Main risk of bupropion? :: Seizures.
Antidepressant used to stop smoking? :: Bupropion.
Antidote for wide QRS in tricyclic overdose? :: Sodium bicarbonate.
Food reaction with MAOIs? :: Tyramine hypertensive crisis.
Rare emergency with trazodone? :: Priapism.
Test to monitor with agomelatine? :: Liver function.
Key sign of serotonin syndrome? :: Clonus and hyperreflexia.
Antidote used in serotonin syndrome? :: Cyproheptadine.
Expand FINISH. :: Flu-like, insomnia, nausea, imbalance, sensory, hyperarousal.
Antidepressants to avoid with tamoxifen? :: Fluoxetine, paroxetine, bupropion.
What SERT occupancy do starting SSRI doses give? :: About 80%.
Enzyme that clears escitalopram? :: CYP2C19.
What is phenoconversion? :: A drug making a normal metaboliser behave like a poor metaboliser.
Definition of treatment-resistant depression? :: Two failed adequate trials in the current episode.
Augmenting agents with strong evidence? :: Lithium and aripiprazole (also quetiapine).
Mechanism of esketamine? :: NMDA receptor antagonist (glutamate surge, AMPA, BDNF).
Mechanism of zuranolone? :: Neurosteroid positive modulator of GABA-A receptors.
Zuranolone's approved use in the US? :: Postpartum depression.
Why add bupropion to dextromethorphan? :: CYP2D6 inhibition keeps dextromethorphan levels up.
Mental Healthcare Act 2017 rule for ECT? :: Only modified ECT (anaesthesia and muscle relaxant).
:::
`;

const p3 = String.raw`
## 4.3 Module test [core]
:::mcq
Q: A patient asks why his mood hasn't improved after 4 days on sertraline. The best answer is:
- The dose is wrong, because the right dose lifts mood within the first few days
- *The pump is blocked quickly, but the brain's adaptation that lifts mood takes longer
- Sertraline only works with therapy, so mood will not change until sessions begin
- He is resistant to SSRIs, so it is better to change to another group now
> The pump is blocked within hours, and the adaptation that lifts mood takes weeks. "The dose is wrong, because the right dose lifts mood within the first few days" cannot be judged after 4 days. "Sertraline only works with therapy, so mood will not change until sessions begin" is wrong, though the two together work better. "He is resistant to SSRIs, so it is better to change to another group now" needs two full trials that failed.

Q: Which antidepressant is an alpha-2 antagonist?
- Venlafaxine
- *Mirtazapine
- Bupropion
- Agomelatine
> Mirtazapine takes the alpha-2 brake off, so more noradrenaline and serotonin are released. "Venlafaxine" blocks two pumps. "Bupropion" blocks the noradrenaline and dopamine pumps. "Agomelatine" acts on melatonin receptors and 5-HT2C.

Q: A prescription reads "Tab Daxid 50 mg". The medicine is:
- Escitalopram
- *Sertraline
- Duloxetine
- Paroxetine
> Daxid is a common Indian brand of sertraline. "Escitalopram" is sold as Nexito or Stalopam. "Duloxetine" is sold as Duvanta or Dulane. "Paroxetine" is sold as Pexep.

Q: Which antidepressant is a melatonin agonist and 5-HT2C antagonist?
- Vortioxetine
- Trazodone
- *Agomelatine
- Mirtazapine
> Agomelatine turns on MT1 and MT2 and blocks 5-HT2C. "Vortioxetine" blocks the serotonin pump and acts on several serotonin receptors. "Trazodone" blocks 5-HT2A, H1 and alpha-1. "Mirtazapine" blocks alpha-2 and H1.

Q: A 70-year-old on a diuretic becomes confused after starting escitalopram. Check first:
- Calcium
- *Sodium
- Lithium
- Glucose only
> The SSRI makes the body hold water, and the diuretic loses salt, so sodium falls. "Calcium" is not the usual cause here. "Lithium" matters only for someone who takes it. "Glucose only" would miss the likely cause, though it is worth checking as well.

Q: Which would a prescriber avoid for someone at risk of suicide?
- Sertraline
- Mirtazapine
- *Amitriptyline
- Escitalopram
> Amitriptyline blocks sodium channels in the heart, so prescribers avoid it for anyone at risk. "Sertraline", "Mirtazapine" and "Escitalopram" are safer, but any overdose needs hospital care.

Q: A patient on phenelzine is prescribed a decongestant cough syrup with dextromethorphan. The risk is:
- None, as both are sold without a prescription
- *Hypertensive crisis and serotonin toxicity
- Low sodium only, with confusion in older people
- Hypoglycaemia, with sweating and shakiness
> The decongestant releases noradrenaline, and dextromethorphan adds serotonin. Both are dangerous with an MAOI. "None, as both are sold without a prescription" is wrong for an ordinary cough syrup here. "Low sodium only, with confusion in older people" is an SSRI problem. "Hypoglycaemia, with sweating and shakiness" is not the danger of this mixture.

Q: Which receptor explains orthostatic hypotension on tricyclics?
- Histamine H1
- M1
- *Alpha-1
- 5-HT3
> Alpha-1 receptors keep vessels tight on standing, and blocking them drops the pressure. "Histamine H1" gives sleepiness. "M1" gives dry mouth and constipation. "5-HT3" is linked with nausea.

Q: Which is NOT a feature of serotonin syndrome?
- Clonus at the ankles that is easy to bring on
- Sweating with a raised temperature and pulse
- *Lead-pipe rigidity with very slow onset over days
- Agitation that comes on within hours of a dose
> Stiffness like a lead pipe that builds over days is NMS. "Clonus at the ankles that is easy to bring on", "Sweating with a raised temperature and pulse" and "Agitation that comes on within hours of a dose" are all typical of serotonin syndrome.

Q: Which drug most commonly causes serotonin syndrome when given for pain to someone on an SSRI?
- Paracetamol
- *Tramadol
- Diclofenac
- Gabapentin
> Tramadol raises serotonin as well as easing pain. "Paracetamol", "Diclofenac" and "Gabapentin" do not raise serotonin in this way, though diclofenac with an SSRI adds to bleeding.

Q: Which antidepressant is first choice in adolescents?
- Paroxetine
- Venlafaxine
- *Fluoxetine
- Amitriptyline
> Fluoxetine has the best balance of benefit and risk at this age. "Paroxetine" and "Venlafaxine" bring more agitation and have weaker evidence. "Amitriptyline" does not work well in the young and is toxic if too much is taken.

Q: A man on fluoxetine is to start an irreversible MAOI. The washout must be:
- 1 day, because the two medicines act on different targets
- Short, a few days, the same as for every other SSRI
- *Much longer than for other SSRIs, because norfluoxetine lingers
- Not needed, because fluoxetine leaves the body slowly
> Norfluoxetine stays for weeks, so the wait is at least five weeks. "1 day, because the two medicines act on different targets" and "Short, a few days, the same as for every other SSRI" leave the two medicines together. "Not needed, because fluoxetine leaves the body slowly" has it backwards and could be fatal.

Q: The SSRI dose-response curve in depression is fairly flat because:
- SSRIs are not absorbed from the gut once the dose goes above the usual start
- *Starting doses already give about 80% SERT occupancy on a hyperbolic curve
- Higher doses block dopamine, which cancels the extra effect on serotonin
- SSRIs work only in mild depression, where there is little room to improve
> The first dose already fills about 80% of the pumps, so more tablets find few empty ones. "SSRIs are not absorbed from the gut once the dose goes above the usual start" is wrong, since they are absorbed well. "Higher doses block dopamine, which cancels the extra effect on serotonin" does not explain a flat curve. "SSRIs work only in mild depression, where there is little room to improve" is the reverse of the evidence.

Q: A CYP2C19 poor metaboliser starting escitalopram should get:
- Double the usual dose, because too little active medicine is formed
- *A lower starting dose or an alternative not mainly cleared by CYP2C19
- No change, because the gene matters only for side effects on the skin
- An MAOI instead, because all SSRIs are unsafe in poor metabolisers
> Escitalopram leaves by CYP2C19, so a poor metaboliser gets a high level from a normal dose. "Double the usual dose, because too little active medicine is formed" would push it higher still. "No change, because the gene matters only for side effects on the skin" ignores the QT risk. "An MAOI instead, because all SSRIs are unsafe in poor metabolisers" adds danger for no reason.

Q: Which interaction is pharmacodynamic?
- Fluvoxamine raising the level of clozapine
- Paroxetine reducing the activation of tamoxifen
- *Citalopram plus methadone lengthening the QT interval
- Carbamazepine lowering the level of sertraline
> Both lengthen the QT interval, so the effects add up while the levels stay the same. "Fluvoxamine raising the level of clozapine", "Paroxetine reducing the activation of tamoxifen" and "Carbamazepine lowering the level of sertraline" all work through liver enzymes, so they are pharmacokinetic.

Q: An 80-year-old on amitriptyline, oxybutynin and chlorpheniramine becomes acutely confused with urinary retention. The most likely cause is:
- Alzheimer's disease, first signs
- *Anticholinergic burden (delirium)
- Serotonin syndrome from amitriptyline
- Hyponatraemia only (low sodium)
> Three acetylcholine blockers add up to delirium and a bladder that will not empty. "Alzheimer's disease, first signs" comes on over years. "Serotonin syndrome from amitriptyline" would bring clonus and sweating. "Hyponatraemia only (low sodium)" does not explain the urinary retention.

Q: Ketamine's antidepressant action is thought to begin with:
- SERT block on the sending neuron, causing a slow rise in serotonin
- *NMDA receptor block on inhibitory interneurons, causing a glutamate surge
- Dopamine D2 block in the reward pathway, causing a weaker dopamine signal
- GABA-A modulation on glutamate neurons, causing a calming effect
> The calming cells are blocked first, so glutamate surges, then AMPA, BDNF and mTOR follow. "SERT block on the sending neuron, causing a slow rise in serotonin" is how SSRIs work. "Dopamine D2 block in the reward pathway, causing a weaker dopamine signal" is how antipsychotics work. "GABA-A modulation on glutamate neurons, causing a calming effect" is how zuranolone works.

Q: After esketamine, the patient must:
- Drive straight home before the sedation begins, and then rest in bed until the next day
- *Be observed in clinic until sedation and dissociation settle, and not drive until the next day
- Take a second dose at home the same evening, and call the clinic only if dissociation returns
- Fast for 24 hours with only sips of water, and stay in bed until the next clinic visit
> Sedation, dissociation and blood pressure must settle first, and driving waits until the next day. "Drive straight home before the sedation begins, and then rest in bed until the next day" is dangerous. "Take a second dose at home the same evening, and call the clinic only if dissociation returns" is never allowed. "Fast for 24 hours with only sips of water, and stay in bed until the next clinic visit" is not needed.

Q: Zuranolone acts by:
- Blocking NMDA receptors on calming interneurons
- *Positive allosteric modulation of GABA-A receptors
- Blocking SERT and the noradrenaline pump together
- Melatonin agonism with 5-HT2C receptor block
> It strengthens the GABA-A receptor from a site beside the main one. "Blocking NMDA receptors on calming interneurons" is esketamine. "Blocking SERT and the noradrenaline pump together" is what an SNRI does. "Melatonin agonism with 5-HT2C receptor block" is agomelatine.

Q: A woman with a severe past depression, well on paroxetine, finds she is pregnant. The best course is:
- Stop paroxetine at once and watch her mood without any medicine until the baby is born
- *Discuss risks and benefits and consider a gradual switch to sertraline with close monitoring
- Double the paroxetine to protect her from relapse, since pregnancy always lowers mood
- Start lithium in place of paroxetine, since it is the safer choice in the first three months
> She needs protection from relapse, and sertraline has more reassuring data, so the change is slow and shared. "Stop paroxetine at once and watch her mood without any medicine until the baby is born" risks discontinuation symptoms and relapse. "Double the paroxetine to protect her from relapse, since pregnancy always lowers mood" adds exposure without a reason. "Start lithium in place of paroxetine, since it is the safer choice in the first three months" brings its own risks in pregnancy and does not solve the question.

Q: The best first step when depression "doesn't respond" is:
- Add lithium immediately, since augmentation works better the earlier it starts
- *Check diagnosis, adherence, dose, duration, substances and medical causes
- ECT, since one medicine that has not worked means severe illness
- Switch to an MAOI, since it works where newer medicines have failed
> Look for a missed cause first, because it would defeat the next treatment too. "Add lithium immediately, since augmentation works better the earlier it starts" skips that check. "ECT, since one medicine that has not worked means severe illness" is for severe or life-threatening illness, or after failures. "Switch to an MAOI, since it works where newer medicines have failed" is a late, specialist step.

Q: Which augmenting agent most often causes akathisia?
- Lithium
- *Aripiprazole
- Mirtazapine
- Liothyronine
> Aripiprazole is a partial agonist at D2 receptors, and restless legs are its commonest cost. "Lithium" gives tremor and thirst. "Mirtazapine" gives sleepiness and weight gain. "Liothyronine" can cause a fast pulse.

Q: A depressed 68-year-old with nihilistic delusions has stopped eating and drinking. The best treatment is:
- A third antidepressant at full dose
- Esketamine at home twice a week
- *Urgent modified ECT with medical care
- Psychotherapy alone, every day
> Not eating or drinking with delusions is life-threatening, and modified ECT works fast. "A third antidepressant at full dose" is too slow. "Esketamine at home twice a week" is never allowed, and it is not used in psychosis. "Psychotherapy alone, every day" cannot reach him in this state.

Q: Which antidepressant needs its dose halved when bupropion is added?
- Sertraline
- *Vortioxetine
- Mirtazapine
- Escitalopram
> Bupropion slows CYP2D6, so vortioxetine roughly doubles. "Sertraline", "Mirtazapine" and "Escitalopram" depend much less on this enzyme.

Q: Which statement about pharmacogenomic testing is TRUE?
- It tells you which antidepressant will work, so there is no need to try one after another
- *It shows how a medicine will be cleared, and must be read with the current medicine list
- It is required before every prescription, because most side effects come from the genes
- It replaces clinical judgement when a patient is already taking several other medicines
> It predicts clearance, and another medicine can overrule the gene. "It tells you which antidepressant will work, so there is no need to try one after another" is the common myth. "It is required before every prescription, because most side effects come from the genes" is wrong, because it is not routine. "It replaces clinical judgement when a patient is already taking several other medicines" is wrong: it is one more piece of information.

Q: In ICD-11, which diagnosis exists that DSM-5-TR lacks?
- Major depressive disorder
- *Mixed depressive and anxiety disorder
- Persistent depressive disorder
- Premenstrual dysphoric disorder
> ICD-11 has it, and DSM-5-TR does not. "Major depressive disorder" and "Persistent depressive disorder" are DSM-5-TR names. "Premenstrual dysphoric disorder" is in both systems.

Q: Discontinuation symptoms are best distinguished from relapse by:
- Their severity, since discontinuation is always mild and relapse is always severe
- *Early onset, physical symptoms and quick relief when the medicine is restarted
- A blood test, which shows how much of the medicine is left in the body
- Their occurrence only with fluoxetine, which leaves the body fastest of all
> Discontinuation starts within days, is felt in the body, and eases quickly when the medicine is taken again. "Their severity, since discontinuation is always mild and relapse is always severe" does not help, because both can be severe. "A blood test, which shows how much of the medicine is left in the body" cannot tell them apart. "Their occurrence only with fluoxetine, which leaves the body fastest of all" is wrong, since fluoxetine causes the fewest.

Q: Venlafaxine's noradrenaline effect:
- Is strongest at the lowest dose, which is why blood pressure is checked first
- *Increases with dose, which is why blood pressure rises at higher doses
- Does not exist, because it blocks only the serotonin pump at every dose
- Causes sedation, which is why the whole dose is taken at bedtime
> Venlafaxine blocks the serotonin pump first and the noradrenaline pump at higher doses. "Is strongest at the lowest dose, which is why blood pressure is checked first" is the wrong way round. "Does not exist, because it blocks only the serotonin pump at every dose" is wrong, because it is the reason for blood pressure checks. "Causes sedation, which is why the whole dose is taken at bedtime" is wrong: noradrenaline wakes people up.
:::
`;

export const text = p1 + p2 + qaBank + p3;
