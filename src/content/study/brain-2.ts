/* Module · Brain and behaviour, Parts III and IV (Advanced level and exam zone). Original text written for VIBHA School of Psychology. */
export const a5Signalling = String.raw`
## 5.1 Inside the receiving cell: signalling in depth [core][advanced]
A medicine reaches its receptor within hours, yet most psychiatric medicines take weeks to work. That gap is one of the best clues in the subject. It tells you that the first contact is not the cure. Something slower must happen **inside** the receiving cell, and you can follow it all the way to the genes. The path has a clear order, and each step is slower than the one before.

### From the receptor to a second messenger
Start with a slow switch, a receptor joined to a **G-protein**. When the messenger binds, the G-protein splits and its parts move off to turn an enzyme up or down. There are three main kinds, and their names tell you little, so learn the effect.

- **Gs** stimulates. It turns on the enzyme adenylyl cyclase, so there is **more** [[cyclic AMP = a small molecule inside the cell that carries a receptor's signal onward]].
- **Gi** inhibits the same enzyme, so there is **less** cyclic AMP.
- **Gq** turns on another enzyme, phospholipase C. It makes two products, **IP3** and **DAG**. These release calcium inside the cell and switch on protein kinase C.

Cyclic AMP, IP3, DAG and calcium are [[second messengers = small molecules inside a cell that pass on the message brought by the first messenger outside]]. One messenger outside becomes thousands inside. The signal is amplified.

:::widget figure
{"id": "gpcr-scene"}
:::

### From second messenger to gene
Second messengers switch on [[kinases = enzymes that change other proteins by adding a phosphate group to them]]. Adding a phosphate group is like turning a key in a protein: it changes shape and works differently. That part takes seconds to minutes and wears off.

Some kinases go further. They enter the nucleus and switch on [[transcription factors = proteins that turn genes on or off]] such as **CREB**. Now genes are read that were silent before. One of them makes [[BDNF = brain-derived neurotrophic factor, a protein that helps neurons grow and connect]].

So the chain is: receptor, G-protein, enzyme, second messenger, kinase, transcription factor, gene. The far end of it is a neuron with new connections, and growing takes weeks.

:::analogy Doorbell and household
The receptor is a doorbell. Ringing it once (the transmitter) sets off a chain in the house: someone walks to the door, calls others, and eventually the family rearranges the furniture. Medicines that ring the bell every day for weeks end up changing the whole layout, which is why their full effect is slow.
:::

### Six receptors and their switches
You do not need to learn the letters by force. Ask whether the receptor excites or calms the cell. The calming ones are nearly all **Gi**, which cuts cyclic AMP.

{rows}
| Receptor | Type | Effect and clinical link |
|---|---|---|
| **D1** | Gs | More cyclic AMP; working memory in the prefrontal cortex |
| **D2** | Gi | Less cyclic AMP; blocked by nearly all antipsychotics |
| **5-HT1A** | Gi | Quietens the cell; buspirone, and the delay of SSRIs |
| **5-HT2A** | Gq | Excites the cortex; switched on by psychedelics, blocked by many newer antipsychotics |
| **Alpha-2** | Gi | Brakes noradrenaline release; clonidine, mirtazapine |
| **M1** | Gq | Excites, helps memory; blocked by anticholinergic medicines |

M2 and M4, two other acetylcholine receptors, are also Gi.

### Receptors change with use
A cell does not sit passively under a medicine. It adjusts, in the direction that brings the signal back to normal.

- **Too much signal for long**: the receptors first respond less, which is [[desensitisation = a receptor responding less after being stimulated for a while]]. Then the cell keeps fewer of them, which is [[downregulation = a cell reducing the number of its receptors after long stimulation]]. This is one basis of **tolerance**.
- **Too little signal for long**: the cell makes more, which is [[upregulation = a cell adding receptors after long blockade]].

Long blocking of D2 can lead to more D2 receptors. This is one theory of **tardive dyskinesia**. It may also explain why stopping an antipsychotic suddenly can bring psychosis back harder, called *supersensitivity psychosis*. The practical rule is simple: lower antipsychotics slowly, never overnight.

### A half-key at the dopamine receptor
A partial agonist suits a system that is too high in one place and too low in another. In the overactive road it lowers the signal. Where dopamine is scarce, it lifts the signal a little. Compare haloperidol and aripiprazole at the same receptor, and watch the height of the signal, not the number of receptors filled.

:::widget receptor
{
 "receptor": "D2",
 "caption": "Compare haloperidol (antagonist) with aripiprazole (partial agonist) at a D2 receptor. When dopamine is high, the partial agonist lowers the signal; when dopamine is low, it lifts it a little. This is why aripiprazole treats psychosis with less stiffness and less prolactin rise."
}
:::

### Why an SSRI takes weeks
Serotonin neurons listen to themselves through **5-HT1A autoreceptors** on their cell bodies.

1. An SSRI blocks the pump. Serotonin rises around the cell body within hours.
2. The autoreceptors notice and **slow the neuron's firing**. Most of the gain is cancelled.
3. Over two to three weeks the autoreceptors lose their sensitivity.
4. The neuron fires normally again. Now serotonin rises at the far ends, and the slow chain to genes, BDNF and new connections can follow.

This is a good account, not a complete one. Small changes in how people read faces and events appear within days, before mood lifts.

:::widget flow
{
 "title": "Why an SSRI takes time: the autoreceptor story",
 "layout": "chain",
 "nodes": [
  {
   "id": "b",
   "label": "SSRI blocks reuptake",
   "detail": "Within hours, more serotonin near the cell bodies."
  },
  {
   "id": "a",
   "label": "Autoreceptors sense it",
   "detail": "5-HT1A autoreceptors slow the neuron's firing."
  },
  {
   "id": "n",
   "label": "Little net gain at first",
   "detail": "Release at the far terminals barely rises; side effects can appear."
  },
  {
   "id": "d",
   "label": "Autoreceptors desensitise",
   "detail": "Over the following weeks the brake weakens."
  },
  {
   "id": "r",
   "label": "Release rises, plasticity follows",
   "detail": "More serotonin at terminals, BDNF and new connections; mood improves."
  }
 ],
 "caption": "This is one reason the first weeks need encouragement and side-effect support."
}
:::

### What to tell the person who is waiting
In the first weeks side effects are present and the benefit is not. This is when people stop. The picture shows the pump and the brake together. Use it to practise explaining the delay in your own words, in two sentences, without the word "autoreceptor".

One version: "The medicine starts working on the first day, but your brain pushes back at first. After two or three weeks it stops pushing back, and that is when most people begin to notice a change."

:::widget figure
{"id": "ssri-synapse"}
:::

### Taking the foot off the brake
Not every antidepressant blocks a pump. **Alpha-2** receptors are brakes on the release of noradrenaline and serotonin. Mirtazapine blocks them. Think about what follows before you open the answer: what happens to a car when you lift your foot off the brake?

:::widget reveal
{"prompt": "Mirtazapine blocks alpha-2 receptors on noradrenaline and serotonin terminals. Using the idea of autoreceptors and brakes, predict what that does to transmitter release.", "answer": "Alpha-2 receptors are brakes. Blocking them takes the brake off, so more noradrenaline and serotonin are released. Mirtazapine raises monoamines without touching the reuptake pump, which is why it is called a noradrenergic and specific serotonergic antidepressant (NaSSA)."}
:::

### Helpers that do not turn the key
Some medicines bind at a separate place and only change how well the real messenger works. This is an [[allosteric modulator = a chemical that binds beside the main site and makes the natural messenger work better or worse]].

- **Benzodiazepines** do this at GABA-A. Without GABA they do little, so they have a ceiling. Barbiturates can open the gate directly at high doses, so they do not.
- **Neurosteroids** do it at another place on the same gate. **Allopregnanolone** is the body's own. It rises in pregnancy and falls sharply after birth. **Zuranolone**, taken by mouth for 14 days, copies it and is licensed in the United States for depression after childbirth. **Brexanolone**, given by drip, came first and is no longer sold.

Zuranolone causes sleepiness, so a mother taking it must not drive for at least 12 hours after a dose, and needs help with the baby at night.

### The NMDA gate and fast relief
The NMDA receptor opens only when glutamate binds **and** the cell is already active enough to throw out the magnesium plug. Because it needs both, it is called a [[coincidence detector = something that responds only when two events happen at the same time]].

**Ketamine** blocks the open gate, and mood can lift within hours. The leading explanation: it silences GABA cells first, so the pyramidal cells are freed and release a burst of glutamate. That burst acts on AMPA receptors, releases BDNF and grows new connections within a day. Details are still argued over, including the part played by its breakdown products and by the opioid system. More in [[fast-acting treatments -> depression/5.3]].

:::widget link
{"figure":"nmda-receptor","title":"The NMDA receptor","note":"Find the magnesium plug, then the place inside the channel where ketamine sits. Why can it only get in when the gate is open?"}
:::

### Why blocking NMDA can look like schizophrenia
Ketamine and a related drug, PCP, can give healthy volunteers suspicious ideas, flatness and muddled thinking for an hour or so. Antibodies against the same receptor cause a real psychosis. Together these gave the [[glutamate hypothesis = the idea that underactive NMDA receptors contribute to schizophrenia]] of schizophrenia. It covers withdrawal and poor thinking, which the dopamine idea explains badly.

A different road has already reached the clinic. **Xanomeline-trospium** switches on M1 and M4 receptors in the brain. The second part, trospium, stays outside the brain and blocks side effects there. It was approved in the United States in September 2024, the first antipsychotic that does not block D2 directly.

As of Nov 2026 stay balanced. A trial of adding it to an ordinary antipsychotic missed its main goal in 2025, and a related M4 medicine, emraclidine, failed in 2024. Check whether it is available before you mention it to a patient in India.

### Dr Rao and the sleepless drinker
Three sedatives, three places on one gate. Use what you know about ceilings.

:::widget decide
{
  "scene": "Dr Rao, a junior resident in Vizag, wants to add diazepam to a patient with severe insomnia who drinks half a bottle of whisky each night and was recently given a barbiturate-containing tablet by a local practitioner.",
  "ask": "What does receptor knowledge tell you to do?",
  "choices": [
    { "label": "Add diazepam; benzodiazepines are safe", "verdict": "harm", "outcome": "The patient is found unrousable with slow breathing after a heavy night.", "why": "Alcohol, barbiturates and benzodiazepines all enhance GABA-A at different sites. Together, the effects multiply and can stop breathing. Barbiturates can open the channel directly." },
    { "label": "Avoid adding a sedative, stop the barbiturate safely, assess alcohol use and treat withdrawal or dependence properly", "verdict": "best", "outcome": "A planned, supervised alcohol detoxification is arranged; insomnia is then treated with CBT-I.", "why": "The safest route avoids stacking GABA-A enhancers and treats the real driver of his insomnia." },
    { "label": "Switch the barbiturate to a higher dose of diazepam only", "verdict": "harm", "outcome": "He keeps drinking on top of high dose diazepam, and together they can stop his breathing.", "why": "Swapping one sedative for another does not help while he drinks: the combined sedation persists until the alcohol use is treated." }
  ]
}
:::

:::safety Do not stop these suddenly either
Someone who has used alcohol, barbiturates or benzodiazepines daily for weeks can have seizures if they stop at once. "Avoid adding" does not mean "stop tonight". It means a planned, supervised reduction.
:::

:::recall
1. Trace the pathway from a G-protein receptor to gene expression. || Receptor to G-protein to enzyme (adenylyl cyclase or phospholipase C) to second messenger (cAMP, IP3/DAG, calcium) to kinases to transcription factors (CREB) to genes such as BDNF.
2. Why does an SSRI take weeks to act, in autoreceptor terms? || 5-HT1A autoreceptors first slow serotonin neuron firing; they desensitise over weeks, then release rises and downstream plasticity follows.
3. Why is the NMDA receptor called a coincidence detector? || It opens only when glutamate binds and the cell is already depolarised enough to expel the magnesium block.
4. How do benzodiazepines differ from barbiturates at GABA-A? || Benzodiazepines only increase GABA's effect (allosteric); barbiturates can open the channel directly at high doses, so are more lethal.
:::

:::mcq
Q: Long-term D2 receptor blockade leading to more D2 receptors is an example of:
- Desensitisation
- *Upregulation
- Allosteric modulation
- Enzyme induction
> A cell that is blocked for long adds receptors, which is upregulation. Desensitisation is a weaker response after too much stimulation, the opposite situation. Allosteric modulation means helping or hindering from a side place. Enzyme induction happens in the liver and changes the level of medicines.

Q: Which receptor is a Gq-coupled target of psychedelic drugs?
- 5-HT1A
- 5-HT3
- *5-HT2A
- D2
> Psychedelics switch on 5-HT2A, which works through Gq. 5-HT1A works through Gi, and buspirone acts there. 5-HT3 is a fast gate with no G-protein. D2 works through Gi and is the target of antipsychotics.

Q: Zuranolone and brexanolone act mainly as:
- Antagonists of dopamine D2 receptors in the limbic system
- *Positive allosteric modulators of GABA-A receptors (neurosteroids)
- Antagonists of NMDA glutamate receptors, like ketamine
- Inhibitors of serotonin reuptake, like the SSRIs
> Zuranolone and brexanolone copy the body's own calming steroid and strengthen GABA at the GABA-A gate. D2 antagonists are antipsychotics. NMDA antagonists include ketamine. Serotonin reuptake inhibitors are the SSRIs.
:::

`;

export const a5Circuits = String.raw`
## 5.2 Circuits of symptoms [core][advanced]
You have followed one signal inside one cell. Now step back until you see groups of areas working together. A symptom is rarely the fault of one chemical or one spot. It is what a **circuit** produces when it runs wrongly. The circuits explain why two people with the same diagnosis can be so different, and why the same therapy helps several illnesses.

### Think in circuits, not in spots
A [[circuit = a group of brain areas that work together on one job]] is like the kitchen of a large wedding. If the food comes out burnt, the cook may be at fault, or the gas, or the person who should have said "enough". Looking at one worker does not tell you.

In the brain it is the same. The alarm area may be too loud, or the area that should calm it may be too quiet. From outside, both look like fear. Look at the main players first.

:::widget brainmap
{
 "title": "Circuits of symptoms",
 "focus": [
  "amygdala",
  "prefrontal",
  "basal-ganglia",
  "thalamus",
  "hippocampus"
 ],
 "notes": {
  "amygdala": "Fear and salience: overactive in anxiety and PTSD.",
  "prefrontal": "Orbitofrontal and anterior cingulate cortex in the OCD loop; ventromedial cortex for safety learning; medial cortex in the default mode network.",
  "basal-ganglia": "The nucleus accumbens for reward and craving; the caudate in OCD checking loops; the dorsal striatum for habits.",
  "thalamus": "Relays the cortico-striato-thalamo-cortical loop back to the cortex.",
  "hippocampus": "Context for fear memories."
 }
}
:::

### Fear, reward and checking
Read the third column as a sentence a patient might say.

{rows}
| Circuit | Main parts | When it runs wrongly |
|---|---|---|
| **Fear and safety** | Amygdala (alarm), [[ventromedial prefrontal cortex = the lower middle part of the prefrontal cortex, which stores the message that something is now safe]] (safety), hippocampus (place) | "I know it's over, but my body doesn't" |
| **Reward** | Ventral tegmental area, nucleus accumbens, orbitofrontal cortex | "Nothing is worth getting up for", or "I can't stop thinking of it" |
| **Checking loop** | Orbitofrontal cortex, anterior cingulate, caudate, thalamus | "I locked it. But did I?" |

The third is called the [[CSTC loop = the circle from cortex to striatum to thalamus and back to cortex, linked with habits and OCD]]. In OCD it seems to keep sending "not finished, check again". Medicines, therapy and, in rare severe cases, stimulation deep in the loop can all quieten it. More in [[circuits, habits and genes -> ocd/3.1]].

### Two networks: the wanderer and the bell
Two more circuits are wide networks.

- The [[default mode network = areas that are active when the mind turns inward and wanders]] is busy when you do nothing: daydreaming, remembering, thinking about yourself. Its main parts are the medial prefrontal cortex, the posterior cingulate and the precuneus. It has been linked with [[rumination = going over the same sad or worried thoughts again and again]] in depression.
- The [[salience network = areas that decide what is important enough to notice]] is the bell that says "look at this". Its main parts are the anterior insula and the upper front part of the cingulate.

When the bell rings for nothing, ordinary things feel loaded with meaning. This is [[aberrant salience = ordinary things feeling strangely important, thought to be a first step to delusions]]. A number plate, a cough, a song on the radio: "This is for me." The person then builds a story to explain the feeling, and the story is the delusion.

:::widget link
{"figure":"prefrontal","title":"The parts of the prefrontal cortex","note":"The labels are hidden. Find the part that says \"safe now\", the part that holds back impulses and the part that plans.","with":{"quiz":true}}
:::

### The alarm, the brake and the place
Take the fear circuit apart, because you will use it in every anxiety treatment.

- The **amygdala** learns the danger and rings the alarm.
- The **ventromedial prefrontal cortex** learns "this is safe now" and quietens the alarm.
- The **hippocampus** adds the place: *here* it was dangerous, *there* it is not.
- The **hypothalamus** turns the alarm into a fast heart and stress hormones.

In anxiety disorders and PTSD the alarm is strong and the quietening is weak. The same circle, seen from the patient's side, is in [[why anxiety happens -> anxiety/1.2]].

:::widget brainmap
{
 "title": "The fear and safety circuit",
 "focus": [
  "amygdala",
  "prefrontal",
  "hippocampus",
  "hypothalamus"
 ],
 "notes": {
  "amygdala": "The alarm: detects threat and triggers fear responses.",
  "prefrontal": "The ventromedial prefrontal cortex stores the new safety memory learned in exposure and damps the amygdala.",
  "hippocampus": "Adds context: is this place safe or dangerous? Context explains why fear can return in a new setting.",
  "hypothalamus": "Turns the alarm into a body response through the HPA axis and the sympathetic nerves."
 },
 "caption": "In anxiety and PTSD, the alarm is strong and the braking from the prefrontal cortex and hippocampus is weak. Exposure strengthens the brake."
}
:::

### Losing a fear is learning, not erasing
When a fear fades because nothing bad happens, it is called [[extinction = a learned fear fading because the feared thing keeps not happening]]. The old memory is **not** deleted. A second memory is made, "this is safe", and the two compete.

If the old memory is still there, it can come back. It does so in three ways, and each has a name.

- **Spontaneous recovery**: time passes, and some fear returns.
- **Renewal**: the **place** changes. A fear lost in the clinic returns at home.
- **Reinstatement**: a new shock or stress wakes the old fear.

Tell people this **before** it happens. Then a return of fear is an expected step, not proof of failure.

:::widget link
{"figure":"amygdala-fear","title":"The amygdala and the fear response","note":"Look at the brake that runs from the ventromedial prefrontal cortex to the amygdala. Exposure makes this brake stronger.","with":{"focus":["vmpfc","brake"]}}
:::

### Saying it to a patient
You can explain exposure in brain words: "Each time you stay with the fear and nothing bad happens, the front of your brain learns a new message: this is safe. The old alarm stays, but the new message learns to win." It is accurate, it is hopeful, and it helps a person stay in the room.

Now use it. Farah is calm in the clinic car park and wants to stop. What has her brain learned, and what has it not?

:::widget decide
{
  "scene": "Farah, 31, from Srinagar, had a car accident and now panics in cars. After six sessions of graded exposure in the clinic car park, she can sit in a car calmly. She plans to stop therapy.",
  "ask": "Knowing how fear extinction works, what is the best plan?",
  "choices": [
    { "label": "Stop now; the fear has gone", "verdict": "ok", "outcome": "A month later she panics on a highway and believes therapy failed.", "why": "Extinction learned in one setting does not automatically transfer. Renewal in new contexts is expected." },
    { "label": "Practise in varied places, times and moods (highways, night, as a passenger and driver), and plan for a possible return of fear", "verdict": "best", "outcome": "She has a small wobble on a mountain road, uses her plan, and keeps driving.", "why": "Varying contexts and preparing for spontaneous recovery strengthen the safety memory and its reach." },
    { "label": "Add a benzodiazepine before each drive to make it easier", "verdict": "harm", "outcome": "She manages drives only with tablets, and fear returns when she stops.", "why": "Sedatives can block the learning that exposure depends on, and the safety gets credited to the pill." }
  ]
}
:::

### Wanting taken over
Drugs of misuse raise dopamine in the nucleus accumbens more, and more reliably, than food or friendship. The brain learns from this. It learns too well.

At first the drug is pleasant. Later, things that **predict** it, a lane, a friend, payday, start the wanting by themselves. This pull is called [[incentive salience = the pull that cues gain when they predict a reward, felt as craving]]. Wanting and liking come apart: a person can crave intensely something they no longer enjoy. If you remember one idea about addiction, take this one.

:::widget link
{"figure":"dopamine-pathways","title":"The dopamine pathways","note":"Follow only the mesolimbic road to the nucleus accumbens. This is where cues gain their pull.","with":{"focus":["mesolimbic","accumbens"]}}
:::

### From choice to habit
With repetition three more things change.

- Control moves from the **ventral** striatum, which chooses for a goal, to the **dorsal** striatum, which runs habits. The hand reaches for the glass before the person has decided.
- The prefrontal brake weakens, so "I will stop today" is sincere and still fails.
- The baseline of pleasure falls. Without the drug, ordinary life feels flat.

This is why "just use willpower" is bad advice. It asks the weakest part to do all the work. Better: change the cues, treat withdrawal and craving, and build other rewards.

:::widget flow
{
 "title": "The addiction cycle",
 "layout": "cycle",
 "nodes": [
  {
   "id": "b",
   "label": "Binge or intoxication",
   "detail": "A big dopamine surge in the nucleus accumbens; strong reward learning."
  },
  {
   "id": "w",
   "label": "Withdrawal and negative mood",
   "detail": "Baseline reward falls and stress systems rise, so ordinary life feels flat or painful."
  },
  {
   "id": "p",
   "label": "Preoccupation and craving",
   "detail": "Cues trigger craving; prefrontal control weakens; habit takes over from choice."
  }
 ],
 "edgeLabels": {
  "b>w": "tolerance",
  "w>p": "relief-seeking",
  "p>b": "relapse"
 },
 "caption": "Each turn of the loop strengthens it. Treatments aim at different points: medicines for withdrawal and craving, cue exposure and coping skills for preoccupation, and building other rewards."
}
:::

### A new road beside the old one
:::analogy The well-worn path
A habit circuit is like a path through a field. Walk it every day for years and it becomes a road; it does not vanish when you stop walking it. Recovery is building another road and walking it until it is just as easy.
:::

So a slip after two dry years does not mean that nothing was learned. The old road was always there. It means the new one needs walking again. Say this in the first session, not after the first slip.

:::safety After a break, the old dose can kill
Tolerance falls within days to weeks without the drug. Someone who returns to their old amount of opioid after detoxification, hospital or prison may stop breathing. Warn the person and the family **before** they leave, and tell them where to get naloxone if it is available.
:::

### Match the symptom to the circuit
Ask what the person's main trouble is: alarm, wanting, not finished, turning inward, or false importance.

:::widget sort
{
  "prompt": "Which circuit is most involved?",
  "buckets": ["Fear and safety", "Reward", "CSTC (habit and checking)", "Default mode", "Salience"],
  "items": [
    { "text": "Washing hands for an hour because it never feels 'just right'", "bucket": 2 },
    { "text": "Flashbacks and startle after a bomb blast", "bucket": 0 },
    { "text": "Craving whenever passing the liquor shop on the way home", "bucket": 1 },
    { "text": "Lying awake going over every mistake of the day, again and again", "bucket": 3 },
    { "text": "A number plate seems to carry a secret message meant only for him", "bucket": 4, "why": "Aberrant salience: an ordinary stimulus is tagged as hugely meaningful, a proposed first step to delusion." },
    { "text": "No longer looking forward to anything, even her daughter's visit", "bucket": 1, "why": "Anticipatory anhedonia reflects reduced reward-circuit activity." }
  ]
}
:::

### How strong is the evidence?
Not all of these circuits are equally sure, and an advanced student should be able to say so.

- **Strongest**: fear learning and extinction, shown in animals and people. Also the dopamine signal that marks when a reward is better or worse than expected, the [[prediction error = the difference between what was expected and what happened, which drives learning]].
- **Fair**: the checking loop in OCD. It rests on scans and on treatments that act on it. Newer ideas stress an imbalance between choice and habit.
- **Weaker**: the default mode network in depression. Small studies found it over-connected. A very large one found **less** connection in people with repeated depression.

A research plan called **RDoC** studies such systems directly and leaves diagnoses aside. It has not replaced diagnosis in any clinic. See [[HiTOP and RDoC -> frontiers/3.3]].

:::deeper Delusions as an answer to a false signal
The brain constantly guesses what comes next and corrects itself when it is wrong. This is *predictive processing*. Suppose the "wrong guess" signal fires when nothing was wrong. The person feels that something important has happened and cannot say what. An idea that explains it brings relief, and it is held tightly.

This joins the dopamine account with the person's experience. It also gives a reason for not arguing. The feeling of importance is real to the person, so proof against the story does not remove what the story was built to explain.
:::

:::recall
1. Name the brain areas in the fear and safety circuit and what each adds. || Amygdala (threat alarm), ventromedial prefrontal cortex (safety and extinction), hippocampus (context).
2. Give the three ways extinguished fear returns. || Spontaneous recovery (time), renewal (new context), reinstatement (new stress or shock).
3. What happens to control in addiction over time? || It shifts from goal-directed (ventral striatum) to habitual (dorsal striatum) with weaker prefrontal control and cue-driven craving.
4. What is aberrant salience? || Ordinary stimuli are inappropriately tagged as significant (linked to excess dopamine), a proposed route to delusions.
:::

:::mcq
Q: A spider phobia treated successfully in the clinic returns when the patient sees a spider at her in-laws' house. This is:
- Reinstatement
- *Renewal
- Spontaneous recovery
- Habituation failure only
> The fear came back in a new place, so it is renewal. Reinstatement needs a new shock or stress. Spontaneous recovery comes simply with time, in the same place. Calling it habituation failure only would miss that the clinic treatment did work there.

Q: The network most associated with self-focused thought and rumination is the:
- Salience network
- *Default mode network
- Dorsal attention network
- Nigrostriatal pathway
> The default mode network is active when thought turns to oneself, as in rumination. The salience network decides what deserves notice. The dorsal attention network directs attention to the outside world. The nigrostriatal pathway is a dopamine road for movement.
:::

`;

export const a5Plasticity = String.raw`
## 5.3 Plasticity, development and genes: the overview [core][advanced]
A circuit is not fixed. It is built by genes, shaped by growing up and changed by every experience. This section gives the overview in one sweep: how a single synapse learns, how the brain changes from womb to old age, and what genes can and cannot tell you. The three sections after it take each part further.

### A synapse that learns
Learning a face, a fear or a phone number changes synapses. The best-studied change is [[long-term potentiation (LTP) = a lasting strengthening of a synapse after strong, repeated use]]. In 1973 it was shown in the hippocampus: after a short burst of strong signals, a synapse answered more strongly for hours, and in later work for weeks.

**Donald Hebb** had predicted the principle long before: when one neuron repeatedly helps to fire another, the link between them grows stronger. The short version is "cells that fire together wire together". So if coffee always comes with a cigarette, coffee alone comes to mean a cigarette.

### Four steps of LTP
Follow it at one synapse. You have met all the parts.

1. Strong, repeated input makes the receiving cell active.
2. The magnesium plug leaves the **NMDA** gate. Glutamate is already there, so the gate opens and **calcium** enters.
3. Calcium switches on kinases. They put **more AMPA receptors** into the synapse. Now it "listens harder".
4. With repetition, new proteins are made and the synapse grows, helped by BDNF. That step makes it last.

:::widget flow
{
 "title": "Long-term potentiation in four steps",
 "layout": "chain",
 "nodes": [
  {
   "id": "1",
   "label": "Strong, repeated input",
   "detail": "Glutamate binds AMPA receptors; the cell depolarises."
  },
  {
   "id": "2",
   "label": "Magnesium plug leaves NMDA",
   "detail": "Only with glutamate plus depolarisation: a coincidence detector."
  },
  {
   "id": "3",
   "label": "Calcium enters",
   "detail": "Activates kinases."
  },
  {
   "id": "4",
   "label": "More AMPA receptors, then growth",
   "detail": "The synapse 'listens harder'; with repetition, new proteins and BDNF make it lasting."
  }
 ],
 "caption": "Cells that fire together wire together."
}
:::

The reverse exists too. In [[long-term depression (LTD) = a lasting weakening of a synapse after weak or badly timed use]], weak or badly timed input makes a synapse weaker. It has nothing to do with the illness called depression. A brain that could only strengthen would soon be all noise.

### The brain from womb to old age
- **Before birth**, neurons are made, travel to their places and connect. Infection, poor nutrition, alcohol and rare genes at this stage raise the later risk of autism, intellectual disability and schizophrenia.
- **In childhood** far more synapses form than are needed. Then unused ones are removed. This is [[synaptic pruning = the removal of unused connections between neurons as the brain matures]].
- **In the teenage years** pruning and myelin reach the prefrontal cortex. This goes on into the mid-twenties.
- **In adult life and old age** change is slower but never stops. Education, two or more languages and an active life build [[cognitive reserve = the brain's spare capacity, which lets a person cope longer with damage]].

:::widget timeline
{
 "prompt": "Put these brain development events in order.",
 "events": [
  {
   "label": "Neurons are made and migrate",
   "when": "before birth"
  },
  {
   "label": "Rapid growth of synapses",
   "when": "infancy and early childhood"
  },
  {
   "label": "Pruning of unused synapses begins",
   "when": "childhood"
  },
  {
   "label": "Reward system matures",
   "when": "early adolescence"
  },
  {
   "label": "Prefrontal pruning and myelination finish",
   "when": "mid-twenties"
  }
 ],
 "why": "The gap between early-maturing reward systems and late-maturing control helps explain adolescent risk-taking and the age of onset of many illnesses."
}
:::

### Why illness begins in youth
The reward system matures early in the teens. The control system matures ten years later. For some years the accelerator is ready and the brakes are not. Friends watching make the gap wider. This is why information alone changes teenage risk so little, and why limits, sleep and good company change it more.

Most serious mental illnesses begin between about 14 and 25, in the same years. A student who withdraws and drops marks at 17 deserves a proper look, not only a lecture. See [[early intervention -> psychosis/2.4]].

### How much is in the genes?
Remember what heritability means: how much of the **difference between people** goes with genetic differences. It says nothing about how much of one person's illness is genetic. Guess the figure for schizophrenia.

:::widget guess
{
  "prompt": "Twin studies estimate how much of the variation in risk for schizophrenia in a population is due to genetic differences. What is the estimate?",
  "min": 0,
  "max": 100,
  "unit": "per cent",
  "answer": [70, 85],
  "reveal": "About 80 per cent, among the highest in psychiatry. Bipolar disorder is similar (around 60 to 85 per cent), depression much lower (around 35 to 40 per cent). But 'heritable' does not mean 'inevitable': an identical twin of a person with schizophrenia has roughly a 40 to 50 per cent chance, not 100 per cent.",
  "clinician": "Twin studies give about 79 per cent. When only the common DNA differences that can be measured are added up, the figure is about 24 per cent. The space between the two is called the missing heritability. Rare variants and limits of both methods are thought to fill part of it."
}
:::

Highly heritable does not mean untreatable either. **Phenylketonuria** is entirely genetic, and a special diet from birth prevents the damage. Poor eyesight is largely inherited, and glasses fix it.

### Thousands of small nudges
For almost every mental disorder there is **no single gene**. Risk comes from thousands of common differences in DNA, each giving a tiny nudge, plus a few rare ones that push hard. All of them act together with life.

How do we know? In a [[GWAS = a genome-wide association study, which compares the DNA of very many people with and without a condition]], the DNA of huge groups is compared. In 2022 such a study of schizophrenia found **287** linked regions, many in genes used at synapses. In 2025 a study of depression in people of many ancestries found about **700** linked variants.

The same variants often raise the risk of several disorders, such as schizophrenia, bipolar disorder and depression. Genes do not respect the chapters of our manuals.

### Rare changes that push hard
A [[copy number variant = a stretch of DNA that is missing or repeated]] is a missing or repeated piece of DNA. The one to know is the **22q11.2 deletion**. About 1 in 4 people who carry it develop a psychotic illness. The usual risk is under 1 in 100.

Think of it when psychosis comes together with a heart defect from birth, a cleft or nasal voice, low calcium, or learning difficulties. Refer to a genetic clinic, because the finding changes the medical care of the person and can matter for the family.

[[Epigenetics = chemical tags on DNA that change how genes are used without changing the code]] is a different idea. Tags on the DNA turn genes up or down without changing the letters. Early hardship can alter such tags. In people, how much this explains is still being worked out.

### What a genetic score can and cannot do
A [[polygenic risk score = one number that adds up a person's many small genetic risks]] adds up thousands of tiny risks. In research it is useful. In a clinic, as of Nov 2026, it is **not** valid for diagnosing or predicting illness in one person. Most people with a high score never become ill, and many with the illness have an ordinary score.

It works even less well in India. Most scores were built from people of European ancestry, and they lose accuracy in others.

:::trap "Gene for X" headlines
Be suspicious of any headline about "the gene for depression" or a single "warrior gene". Early candidate-gene findings (such as the serotonin transporter variant with life stress, and COMT with cannabis) mostly failed to replicate in large samples. Teach students to ask: how big was the sample, and has it been replicated?
:::

### A couple asks about their unborn child
:::widget decide
{
  "scene": "A couple in Ahmedabad, both in their thirties, ask you: 'My brother has schizophrenia. We saw an online test that gives a genetic risk score. Should we test our unborn child?'",
  "ask": "What is the most accurate guidance?",
  "choices": [
    { "label": "Yes, the score will tell you if the child will get schizophrenia", "verdict": "harm", "outcome": "They pay for a test whose result they misread as a verdict, and are frightened for years.", "why": "Polygenic scores explain only a small share of individual risk and are not validated for prenatal prediction. They can cause harm through false certainty." },
    { "label": "Explain that risk for a child with an affected uncle is only modestly raised above the general population, that current genetic scores cannot predict an individual's illness, and offer referral to a genetic counsellor if they want more", "verdict": "best", "outcome": "They feel reassured and informed, and decide not to test.", "why": "Accurate numbers, honest limits and a route to specialist counselling respect their choice." },
    { "label": "Tell them genetics plays no role", "verdict": "harm", "outcome": "They later read otherwise and stop trusting your advice.", "why": "Schizophrenia is strongly heritable; denying it is inaccurate." }
  ]
}
:::

Notice what the right answer does. It gives a number they can hold: for someone with an affected uncle or aunt the lifetime risk is about 2 to 4 in 100, against just under 1 in 100 for anyone. So at least 96 of 100 such children never have it. It is honest about the limits, and it leaves the choice with them.

:::deeper Two debates: new neurons, and the pruning gene
**Do adults make new neurons?** In adult mice the hippocampus does, and blocking this stops some effects of antidepressants. In humans the reports conflict. Some groups found none after childhood, others found them into old age. Part of the difference comes from how brain tissue was preserved. So "antidepressants work by growing new neurons" is an idea from mice, not a proven human fact.

**Why might schizophrenia begin in the teens?** The strongest common genetic signal lies in a region of immune genes. Part of it comes from **complement C4**, a protein that tags synapses for removal. More C4 may mean too much pruning, just when pruning reaches the prefrontal cortex. Brains studied after death do show fewer connections there. The pieces fit, but nobody has yet shown the whole chain in a living person.
:::

:::recall
1. Describe LTP in four steps. || Strong repeated input depolarises the cell; magnesium leaves the NMDA receptor and calcium enters; kinases insert more AMPA receptors; with repetition, structural growth via new proteins and BDNF.
2. Why are teenagers risk-takers in brain terms? || The reward system matures before prefrontal control, which keeps developing into the mid-twenties.
3. What is a polygenic risk score and what is its clinical status? || A sum of many small-effect variants; useful in research, not valid for individual diagnosis or prediction as of Nov 2026.
4. Name one copy number variant with high psychosis risk. || 22q11.2 deletion (about 25 per cent lifetime risk of psychosis).
:::

:::mcq
Q: Which statement about the heritability of schizophrenia is correct?
- It means 80 per cent of an individual's illness is caused by genes and the rest by upbringing
- *It describes how much of the variation in risk across a population relates to genetic differences
- It proves the illness cannot be treated, because nobody can change the genes a person is born with
- It means identical twins are always both affected, since they share all of their genes
> Heritability describes how much of the difference in risk across a group goes with genetic differences. It does not mean that 80 per cent of one person's illness is caused by genes. It does not prove that nothing can be done; the illness is treated every day. Identical twins are both affected in only about 40 to 50 of 100 pairs, not always.

Q: Long-term potentiation depends especially on which receptor acting as a coincidence detector?
- GABA-B
- *NMDA
- 5-HT3
- Nicotinic
> The NMDA receptor opens only when glutamate binds and the cell is already active, so it detects coincidence. GABA-B is a slow brake. 5-HT3 is a fast serotonin gate linked with nausea. Nicotinic receptors open with acetylcholine alone.
:::

`;

export const a6Imaging = String.raw`
## 6.3 Seeing and stimulating the brain [core][advanced]
You know in plain words what an EEG and a scan do. Now use them as a clinician. Which test answers which question? When does a psychiatric patient need one? And which treatments act directly on the brain with electricity or magnets?

### Match the tool to the question
Start from the question, never from the machine. "Is he bleeding?" and "Is she having seizures?" need different tools, and "Is it depression?" needs neither.

{rows}
| Tool | What it shows | Use in psychiatry |
|---|---|---|
| **EEG** | Electrical activity, by the millisecond | Epilepsy, delirium, sleep, some encephalitis |
| **CT** | Structure; quick, with X-rays | Bleeding, large stroke, tumour, head injury |
| **MRI** | Structure in fine detail, no X-rays | Small strokes, patterns of shrinkage, MS, encephalitis |
| **Functional MRI** | Blood oxygen as a sign of activity | Research only |
| **PET and SPECT** | Sugar use, blood flow or one chosen molecule | Types of dementia |

A special SPECT, the [[DAT scan = a scan that shows dopamine pumps, reduced in Parkinson's disease and Lewy body dementia]], shows the dopamine pumps. They are reduced in **Lewy body dementia** and Parkinson's disease and normal in Alzheimer's disease. That difference matters: an antipsychotic such as haloperidol can be dangerous in Lewy body dementia.

### Reading an EEG in two lines
In an awake, relaxed person with **eyes closed**, a calm rhythm appears over the back of the head. This is [[alpha rhythm = the calm brain rhythm of 8 to 13 waves a second in a relaxed person with eyes closed]]. Open the eyes and it fades.

In **delirium** the whole recording slows. You see broad slow waves, [[theta and delta = slow brain waves, normal in sleep but not in an awake adult]], in a person who is awake. This is called *diffuse slowing*. It helps when you cannot tell a withdrawn, delirious patient from a depressed one. In depression the EEG is normal.

:::widget link
{"figure":"eeg-10-20","title":"Where the EEG discs sit on the scalp","note":"Find the discs over the back of the head, marked O. This is where alpha is clearest."}
:::

Alcohol or sedative withdrawal delirium is an exception, with fast low waves. The rhythms and sleep recordings are explained in [[sleep and EEG in depth -> brain/4.4]].

### Who needs a scan?
Most people with a typical first depression or anxiety do not. A scan "to be sure" costs money, takes time and often finds harmless oddities that frighten the family. Scan when one of these is present:

- a **first** psychosis or mood episode after about 40 to 50, or with unusual features,
- **neurological signs**: weakness on one side, seizures, an odd walk, a new severe headache,
- **falling memory** or changed personality in middle or late life,
- head injury, catatonia, or no response to good treatment together with odd features.

:::safety Some signs cannot wait for a scan appointment
New confusion, a seizure, one-sided weakness, fever with odd behaviour, or a sudden worst-ever headache means the emergency department today. Say clearly in the letter what you saw and when it began.
:::

### Meena's sweet tooth
Meena is 58, and two antidepressants have not helped. Read her story and list what does not fit depression. Think back to the three frontal pictures: which ones are here?

:::widget decide
{
  "scene": "Meena, 58, in Coimbatore, has had a gradual change over a year: she has become apathetic, eats sweets compulsively, has made inappropriate comments to neighbours and lost interest in her grandchildren. Her MMSE score is normal. She was diagnosed with depression and has not improved on two antidepressants.",
  "ask": "What is the most useful next step?",
  "choices": [
    { "label": "Try a third antidepressant at a higher dose", "verdict": "ok", "outcome": "No change after another two months; the family's distress grows.", "why": "Not unreasonable in true depression, but the pattern points elsewhere and delays the right diagnosis." },
    { "label": "Detailed history from family, executive-function testing and an MRI looking for frontal and temporal atrophy; refer to a memory or neurology clinic", "verdict": "best", "outcome": "MRI shows frontal and anterior temporal atrophy, supporting behavioural variant frontotemporal dementia. The family gets an accurate explanation and support.", "why": "Late-onset personality change, disinhibition, apathy and dietary change with a normal MMSE suggest bvFTD. Imaging is genuinely useful here." },
    { "label": "Order an fMRI to confirm depression", "verdict": "harm", "outcome": "An expensive scan that cannot diagnose depression; the result is uninterpretable.", "why": "No functional scan is validated to diagnose depression or any primary psychiatric disorder." }
  ]
}
:::

The normal memory score misled people. Short memory tests hardly touch the frontal lobes. More on this illness in [[the other dementias -> neurocognitive/2.5]].

### What no scan can do
As of Nov 2026, no scan, EEG or blood test can diagnose depression, schizophrenia, ADHD or any other primary mental disorder. "Brain mapping" sold for this purpose has not been shown to work.

Two reasons are worth knowing.

- **Small effects.** Differences between groups exist, but they are tiny and overlap widely. Studies need thousands of people before such findings repeat. Many earlier studies had twenty or thirty.
- [[Reverse inference = the mistake of concluding a feeling from the activity of one brain area]]: "The amygdala lit up, so he was afraid." The amygdala also answers to happy faces, novelty and food. One area does many jobs.

If a family brings a coloured printout, be kind about the money they spent. Explain what the test cannot say, and take a good history.

### Treating with a seizure: ECT
[[Electroconvulsive therapy (ECT) = a brief, controlled seizure given under anaesthesia as a treatment]] is the most effective quick treatment for severe depression, and it can save life in catatonia or when a person has stopped eating and drinking. The patient is asleep, and a muscle relaxant keeps the body almost still.

The Mental Healthcare Act 2017 **bans** ECT without anaesthesia and muscle relaxant. For a minor it needs the guardian's consent **and** permission from the Mental Health Review Board. See [[regulated treatments -> ethics-law/2.4]].

The main cost is memory. Most people are muddled for a short time, and some lose memories from the weeks around the treatment. Placing both electrodes on the right side spares memory more.

:::widget figure
{"id": "ect-placements"}
:::

### Treating with magnets: rTMS
[[Repetitive transcranial magnetic stimulation (rTMS) = magnetic pulses given through the scalp, over many sessions, to treat depression]] is gentler. The person sits awake while a coil sends pulses, usually over the **left dorsolateral prefrontal cortex**. There is no anaesthesia, and they can drive home. Common effects are headache and scalp discomfort. A seizure is rare, but ask about epilepsy first. Metal in the head, such as a cochlear implant or an aneurysm clip, usually rules it out.

:::widget figure
{"id": "tms"}
:::

### How long does a course take?
Families need to plan travel and leave from work, so know the figure.

:::widget guess
{
  "prompt": "In a standard course of rTMS for depression, how many treatment sessions are usually given?",
  "min": 1,
  "max": 60,
  "unit": "sessions",
  "answer": [20, 36],
  "reveal": "Usually about 20 to 30 daily sessions on weekdays, each lasting from a few minutes (with newer 'theta burst' patterns) to around 40 minutes. Accelerated protocols compress this into several sessions per day.",
  "clinician": "The first approved plan used about 37 minutes a session, five days a week, for four to six weeks. The short theta burst pattern of about 3 minutes did as well in a large comparison. The five-day plan gives ten short sessions a day."
}
:::

A shorter pattern of pulses, *theta burst*, takes about 3 minutes and works as well as the long one. A still faster plan gives ten short sessions a day for **five days**, with an MRI to choose the spot. It was cleared in the United States in 2022 for depression that has not responded to medicines. First results were striking but came from small groups. Cost and access limit it in India.

### Where each treatment is aimed
Three more methods, from the most to the least invasive:

- **Deep brain stimulation (DBS)**: thin wires placed inside the brain by surgery. Well established in Parkinson's disease. In severe OCD that nothing has helped, it is used in a few specialist centres.
- **Vagus nerve stimulation**: a device under the skin of the chest sends pulses up the vagus nerve. Modest evidence in long-lasting depression.
- [[tDCS = a weak electrical current passed through the scalp, cheap and still being tested]]: a weak current through pads on the scalp. Results in depression are mixed.

Find each target on the map.

:::widget brainmap
{
 "title": "Where brain stimulation is aimed",
 "focus": [
  "prefrontal",
  "basal-ganglia",
  "thalamus",
  "brainstem"
 ],
 "notes": {
  "prefrontal": "rTMS for depression targets the left dorsolateral prefrontal cortex; accelerated protocols use imaging to pick the spot.",
  "basal-ganglia": "Deep brain stimulation for severe OCD targets the ventral capsule and ventral striatum; for Parkinson's disease, the subthalamic nucleus.",
  "thalamus": "A DBS target in tremor.",
  "brainstem": "Vagus nerve stimulation sends signals up through the brainstem."
 }
}
:::

### Slice the brain and stimulate it
Move through the slices first and find the parts you know. Then switch on each treatment and see where it lands. Carry one question into the picture. A magnet reaches only two or three centimetres deep, yet depression involves areas much deeper than that. So how can rTMS help? Because the surface area it reaches is wired to the deep ones. It rings a neighbour who has the key.

:::widget brainslicer
{"title":"Slice the brain, then stimulate it","start":"slice","caption":"Which treatment reaches deep structures directly, and which works through connections?"}
:::

:::deeper Finding the right spot for the coil
The left dorsolateral prefrontal cortex is a large area. Looking back at earlier patients, those who did best had been treated at a particular part of it. It was the part whose activity moves **opposite** to that of a deep mood area, the *subgenual cingulate*. When one goes up, the other goes down.

The five-day plan uses a resting MRI to find that spot in each person. Whether this truly beats a simple measurement on the scalp has not been settled, because the studies with careful comparison are still small.
:::

:::recall
1. Which EEG pattern suggests delirium? || Diffuse slowing, with more delta and theta activity in an awake patient.
2. Name three red flags that justify brain imaging in a psychiatric patient. || Late first onset or atypical features; neurological signs or seizures; cognitive decline or personality change in mid or late life (also head injury, catatonia, atypical non-response).
3. Where is rTMS usually applied for depression? || The left dorsolateral prefrontal cortex.
4. What can a DAT scan help diagnose? || Lewy body dementia and Parkinson's disease (reduced dopamine transporter uptake).
:::

:::mcq
Q: Which statement about functional MRI in psychiatry is correct as of Nov 2026?
- It is the standard test to diagnose depression in most large hospitals
- *It is a research tool; no fMRI test is approved to diagnose a primary psychiatric disorder
- It is required before starting antipsychotics, to rule out other brain illness
- It measures serotonin levels directly, so it can guide the choice of medicine
> Functional MRI is a research tool, and none is approved to diagnose a primary mental disorder. It is not the standard test for depression, because there is no such test. It is not required before antipsychotics; weight, sugar and an ECG are more useful. It follows blood oxygen and does not measure serotonin.

Q: Alpha rhythm is best seen:
- In deep sleep, as large slow waves over the front of the head
- *In an awake, relaxed person with eyes closed, over the back of the head
- During a seizure, as sharp rhythmic spikes over the temporal lobe
- In coma, as a steady rhythm that does not change with eye opening
> Alpha appears over the back of the head in an awake, relaxed person with eyes closed. Deep sleep shows large, slow delta waves. A seizure shows sharp, rhythmic spikes. In coma alpha of this normal kind is not expected.
:::

`;

export const a6Body = String.raw`
## 6.5 The body talks back: immunity, hormones, gut and genes [core][advanced]
So far the brain has given the orders. Here the body answers. A fever changes mood. An immune attack can look like schizophrenia. A gland can imitate mania. A single gene can turn a common tablet into a deadly one. Every topic in this section has the same lesson: the person in front of you has a body, so examine it.

### Feeling ill is a brain event
Remember your last viral fever. You wanted to lie down, you did not want food or company, and nothing was fun. This is [[sickness behaviour = tiredness, low mood and withdrawal caused by the body's immune response]]. It looks very much like depression, and it is made by the brain on purpose, to save energy for healing.

How does the brain know? Immune cells release signal proteins called [[cytokines = small proteins that immune cells use to signal to each other and to the brain]]. The message arrives through the blood, through nerves such as the vagus and through the brain's own microglia.

### Inflammation in depression
In about 1 in 4 people with depression a blood marker of inflammation, [[CRP = C-reactive protein, a blood marker that rises with inflammation]], is mildly raised. So inflammation may matter in **some** depressions, not in all.

Can you treat it with anti-inflammatory medicines? Trials have been inconsistent, and as of Nov 2026 none is a routine treatment. Researchers now test them only in people whose markers are high. Do not suggest that someone take painkillers for low mood: in ordinary use they harm the stomach and kidneys, and they raise lithium levels.

### The psychosis you must not miss
In [[anti-NMDA receptor encephalitis = an illness in which antibodies attack NMDA receptors, often starting like a psychosis]] the immune system attacks the NMDA receptor. Blocking that receptor can cause psychosis, as you saw with ketamine. So the illness often arrives at a psychiatrist first.

The usual order:

1. Fever or headache, like a flu, days to two weeks before.
2. Fear, sleeplessness, strange behaviour, then psychosis or mania. Often a young woman, but anyone can have it.
3. Seizures, chewing or twisting movements of the mouth and limbs, catatonia, sinking consciousness, swinging pulse and blood pressure.

In some women a [[teratoma = a tumour, often of the ovary, that contains several kinds of tissue, sometimes nerve tissue]] of the ovary sets it off, because it contains nerve tissue. The treatment is to calm the immune system and remove the tumour. Many people recover well if it is found **early**.

### Divya: count the red flags
Tick what points to encephalitis and not to an ordinary first psychosis. One item is true but does not help you decide. Find it.

:::widget build
{
  "vignette": "Divya, 23, an IT employee in Pune, had a fever two weeks ago. Since then she has become fearful, sleepless and convinced colleagues are plotting against her. Over three days she has had one seizure, odd chewing movements of her mouth, periods of staring and not responding, and her pulse swings between fast and slow. She is very sensitive to a small dose of haloperidol, becoming rigid.",
  "rule": "Tick the features that should make you suspect autoimmune encephalitis rather than a primary psychotic illness. Suspicion is strong with three or more red flags.",
  "symptoms": [
    { "label": "Recent viral-like illness before onset", "present": true, "why": "A prodrome of fever or headache is common." },
    { "label": "Seizure", "present": true, "core": true, "why": "Seizures are a major red flag in new psychosis." },
    { "label": "Abnormal movements of mouth and face", "present": true, "core": true, "why": "Orofacial dyskinesias are typical." },
    { "label": "Autonomic instability (pulse and blood pressure swings)", "present": true, "why": "Common as the illness progresses." },
    { "label": "Unusual sensitivity to antipsychotics (rigidity)", "present": true, "why": "Suggests an underlying encephalopathy and raises the risk of NMS-like reactions." },
    { "label": "Paranoid ideas", "present": true, "why": "Present, but common to both; on its own it does not distinguish." },
    { "label": "Gradual decline in functioning over two years", "present": false, "why": "A long prodrome would fit schizophrenia better; here onset is rapid." }
  ],
  "need": 3,
  "needCore": true,
  "verdict": "Several red flags are present: rapid onset after a viral prodrome, a seizure, orofacial dyskinesia, autonomic instability and antipsychotic intolerance. This needs urgent neurology input, MRI, EEG, lumbar puncture with NMDA receptor antibody testing, and a search for an ovarian teratoma. Paranoia alone would not raise the question."
}
:::

:::safety Red flags in a new psychosis
Psychosis that grows over **days**, a seizure, odd mouth movements, catatonia, fever, drowsiness, a swinging pulse, or severe stiffness after one small dose of an antipsychotic: send to a hospital with neurology **today**. The work-up is MRI, EEG and a spinal fluid test for antibodies. A normal MRI does not rule it out.
:::

More in [[red flags for an organic cause -> psychosis/1.4]].

### Hormones that change the mind
- **Thyroid.** Low thyroid looks like depression, high thyroid like anxiety or mania. **Lithium** often lowers thyroid function and can cause a [[goitre = a visible swelling of the thyroid gland in the neck]].
- **Hormones of the cycle, birth and menopause.** For some women the days before a period, the weeks after birth and the years around menopause are times of higher risk.
- **Cortisol.** Too much, from Cushing's disease or from steroid tablets, can bring depression, mania or psychosis. Ask about steroids, including those hidden in some "herbal" joint or asthma remedies.

:::safety Psychosis after childbirth is an emergency
It begins suddenly, usually in the first two weeks: no sleep, confusion, swinging mood, strange ideas about the baby. Mother and baby are both at risk. She needs hospital care the same day, and somebody must stay with both of them until then. With treatment most women recover fully.
:::

### The gut and the mood
The gut has a nervous system of its own, with some hundreds of millions of neurons. It talks with the brain through the vagus, through hormones and through immunity. Its bacteria make substances that may join in.

In animals the results are striking. In people they are early. As of Nov 2026 [[probiotics = live bacteria taken to improve health]] are **not** a proven treatment for depression or anxiety. Diet does go together with mood, and small trials of a diet rich in vegetables, lentils, nuts and fish were promising. So good food is sensible support, and a costly "gut-brain" powder is not treatment.

:::widget figure
{"id": "gut-brain"}
:::

### Genes that change how you handle a medicine
[[Pharmacogenomics = using a person's genes to guide the choice or dose of a medicine]] asks why the same tablet is too much for one person and nothing for another.

Two liver enzymes matter most, **CYP2D6** and **CYP2C19**. Some people inherit versions that hardly work. They are *poor metabolisers*, and medicine builds up in them. Others clear it so fast that it never reaches a useful level. They are *ultra-rapid metabolisers*.

If a gene result is already known, use it: there are published dose suggestions. But trials show only a modest benefit from testing everybody before choosing an antidepressant. A careful history, "What happened last time?", is still the first test.

### One gene test that saves lives
**Carbamazepine** can rarely cause [[Stevens-Johnson syndrome = a severe, life-threatening reaction in which skin and the lining of mouth and eyes blister and peel]]. The risk is far higher in people who carry the immune gene version **HLA-B*15:02**. It is common in East and South-East Asia and present in parts of India, with large differences between communities.

So in people from groups at risk, test **before** the first tablet. If the test is positive, avoid carbamazepine, and be equally careful with oxcarbazepine and phenytoin. A second version, **HLA-A*31:01**, is linked with carbamazepine reactions in several populations.

:::safety Rash on carbamazepine or lamotrigine
Any rash in the first two months, above all with fever, sore eyes, mouth ulcers or blisters, means: stop the medicine and get to a hospital the same day. A negative gene test does not remove the risk completely.
:::

### Follow carbamazepine through the body
At two stops the story turns: the liver, where it speeds up its own removal and that of other medicines, and the start, where the gene test belongs. Find both.

:::widget journey
{
 "drug": "carbamazepine",
 "target": "voltage-gated sodium channels in neurons",
 "routes": [
  "oral"
 ],
 "notes": {
  "gut": "Absorbed slowly and somewhat erratically.",
  "liver": "Broken down by CYP3A4, and it induces this enzyme, so its own levels fall over the first weeks and many other drugs (including oral contraceptives) are weakened.",
  "blood": "Mostly protein-bound.",
  "brain": "Stabilises over-active neurons by blocking sodium channels.",
  "elimination": "Metabolites cleared by the kidneys. Before starting in at-risk Asian groups, test for HLA-B*15:02 because of the risk of severe skin reactions."
 },
 "caption": "Find the stops where interactions and genetic risk enter the story."
}
:::

### Dr Sen in Guwahati
The test is two days away and the patient is waiting. Is two days worth it? Compare what each choice risks with what it gains.

:::widget decide
{
  "scene": "Dr Sen in Guwahati wants to start carbamazepine for a young woman with bipolar disorder who has not tolerated lithium or valproate. HLA testing is available in a lab two days away.",
  "ask": "What is the best approach?",
  "choices": [
    { "label": "Start carbamazepine today; skin reactions are rare", "verdict": "harm", "outcome": "She is exposed to a risk that could have been checked. In a carrier, the outcome could be severe.", "why": "Reactions are rare overall, but carrier risk is high, and the population in North-East India includes groups with higher HLA-B*15:02 frequency." },
    { "label": "Send HLA-B*15:02 testing and use a safe bridging option until the result; if positive, avoid carbamazepine and related drugs", "verdict": "best", "outcome": "The test is positive. A different mood stabiliser is chosen, and the result is recorded prominently in her notes.", "why": "Testing in at-risk populations prevents a potentially fatal reaction, and the result guides lifelong prescribing." },
    { "label": "Order a full commercial pharmacogenomic panel to choose every future medicine", "verdict": "ok", "outcome": "The panel arrives with colour-coded advice that partly conflicts with her clinical history.", "why": "Broad panels for antidepressant choice have limited evidence of benefit; the targeted HLA test is the high-value step here." }
  ]
}
:::

Write a positive result where nobody can miss it: on the front of the file, on a card for the patient and in the discharge letter. It holds for life, and close relatives may want the test before they are given the same medicine.

:::deeper When exactly do experts suspect autoimmune encephalitis?
The usual rule has three parts. First, a quick start, **under three months**, of poor memory, altered consciousness or psychiatric symptoms. Second, at least one of: new signs of damage in one part of the brain, seizures without another cause, extra white cells in the spinal fluid, or an MRI that suggests encephalitis. Third, other causes have been reasonably ruled out.

Antibodies are looked for in blood **and** spinal fluid. In the NMDA type the spinal fluid test is the more reliable one, and a weak positive in blood alone can mislead. Treatment often begins before the result is back, because waiting costs recovery.
:::

:::recall
1. List four red flags for autoimmune encephalitis in a new psychosis. || Rapid onset after a viral prodrome, seizures, orofacial dyskinesia or catatonia, autonomic instability, reduced consciousness, antipsychotic intolerance.
2. Which tumour is linked with anti-NMDA receptor encephalitis? || Ovarian teratoma.
3. Which gene variant should be tested before carbamazepine in at-risk Asian populations and why? || HLA-B*15:02, because it greatly raises the risk of Stevens-Johnson syndrome or toxic epidermal necrolysis.
4. What is the status of probiotics for depression as of Nov 2026? || Not an evidence-based treatment; human evidence is early and inconsistent.
:::

:::mcq
Q: A 19-year-old develops psychosis over a week after a fever, then has a seizure and abnormal mouth movements. The key next step is:
- Start clozapine, because psychosis with a seizure means a resistant illness
- *Urgent neurological work-up including antibody testing in blood and spinal fluid
- Discharge him with a sedative and arrange outpatient follow-up in a month
- Start ECT immediately, because the illness is severe and moving fast
> Psychosis over one week after a fever, with a seizure and mouth movements, points to autoimmune encephalitis, so he needs neurology and antibody tests now. Clozapine lowers the seizure threshold and treats a different illness. Going home for a month could cost his life. ECT is not the first step when the cause has not been looked for.

Q: Lithium is most likely to affect which gland?
- Adrenal
- *Thyroid
- Pineal
- Pancreas
> Lithium often slows the thyroid and may enlarge it, so thyroid tests are repeated during treatment. The adrenal gland is not its usual target. The pineal gland makes melatonin and is not checked. The pancreas is a worry with some antipsychotics, through weight and sugar.
:::

`;

export const examZone = String.raw`
# Part VIII · Exam zone

## 8.1 Long answers and short notes [core]
You know the material. Now practise giving it back in order, under time. For each question, cover the points and write your own first. Then compare: what did you leave out, and what did you put in the wrong place?

### How to build a long answer
A good long answer moves in one direction, usually from normal to abnormal to the patient. Use this order for almost any question.

1. **Define** the thing in one or two lines.
2. **Normal**: parts, pathway or steps. Draw it.
3. **What goes wrong**, with the illness each fault causes.
4. **Evidence**, for and against.
5. **In the clinic**: signs, tests, medicines, safety.
6. **End** with one line on what is still not known.

Spend the first two minutes on a plan in the margin. A reader who can see the plan can give you the marks.

### Dopamine pathways and antipsychotics (15 marks)
**1. Describe the dopamine pathways and their relevance to antipsychotic action.**

- Making dopamine; D1-like and D2-like receptors
- The four pathways: start, end, normal job
- The dopamine hypothesis and its newer form: extra release in the associative striatum, aberrant salience
- What D2 blocking does in each pathway: the wanted effect, flatness, movement effects, prolactin
- The window of receptor blocking
- How newer medicines differ: 5-HT2A blocking, quick release from D2, partial agonism
- A path without D2: muscarinic medicines
- Conclusion

### Memory and its disorders (15 marks)
**2. Neurobiology of memory and its disorders.**

- Kinds: working; explicit (episodic, semantic); implicit (procedural, priming, conditioning)
- Where each one lives
- Making a memory last: consolidation and LTP
- What Henry Molaison showed
- Amnesias: anterograde, retrograde, Ribot's law
- Illnesses: Korsakoff syndrome, transient global amnesia, dissociative amnesia, dementia
- Testing at the bedside and with formal tests

A small table of memory type, area and illness earns marks quickly here.

### Stress in psychiatric disorders (10 marks)
**3. The stress response and its role in psychiatric disorders.**

- The fast road (sympathetic nerves, adrenaline) and the slow road (HPA axis)
- Negative feedback
- Short stress against long stress; allostatic load
- Findings: failure to suppress cortisol in some depression, enhanced feedback in PTSD, early hardship
- Links to the hippocampus, immunity and sleep
- What it means for treatment

Draw the HPA loop with its brake. It takes thirty seconds.

### Pharmacokinetics with examples (10 marks)
**4. Basic principles of pharmacokinetics with clinical examples.**

- Absorption and first pass
- Distribution, protein binding, the blood-brain barrier
- Metabolism by CYP enzymes; inducers (carbamazepine, smoke) and inhibitors (fluoxetine, fluvoxamine)
- Excretion, with lithium as the example
- Half-life, steady state, wash-out
- Therapeutic index and blood levels
- Special groups: old age, pregnancy, liver and kidney disease, gene differences

Give one psychiatric medicine for each step. An example is worth more than another definition.

### Biological basis of schizophrenia (15 marks)
**5. Biological basis of schizophrenia.**

- Genes: twin, adoption and family risks, common variants, copy number variants
- The developmental idea and its evidence
- The dopamine hypothesis in its three versions
- Glutamate and GABA; other messengers
- Scans of structure and activity
- Electrical and eye-movement findings, and what an endophenotype is
- Risks from surroundings that act on biology
- One model that joins them, its limits, and a conclusion

### Biological theories of depression (15 marks)
**6. Biological theories of depression.**

- The monoamine idea and where it came from: reserpine, iproniazid, imipramine
- Evidence for and against: tryptophan depletion, the delay, the 2022 review
- Receptor sensitivity and autoreceptors
- Hormones: HPA axis and dexamethasone test, thyroid and TRH test, growth hormone
- Growth factors and glutamate, with ketamine
- Inflammation; body clock and sleep; circuits and thinking; genes
- Conclusion: several routes to one syndrome

Schildkraut, Coppen and Prange are the names tied to the monoamine idea.

### The basal ganglia (15 marks)
**7. The basal ganglia: anatomy, circuits and disorders.**

- The parts; what comes in and what goes out
- The direct and indirect pathways, with D1 and D2
- The parallel loops with the frontal lobe
- Illnesses: Parkinson's, Huntington's, hemiballismus, Wilson's disease, movement effects of medicines
- OCD, Tourette syndrome and addiction seen as loop disorders
- Deep brain stimulation; conclusion

Draw the two pathways side by side, with a plus or a minus on every arrow.

### Hypothalamus and hormone axes (15 marks)
**8. The hypothalamus and the neuroendocrine axes in psychiatry.**

- The nuclei and their jobs
- The portal blood vessels to the front pituitary; the nerve link to the back pituitary
- HPA, thyroid and sex hormone axes with feedback
- Prolactin, growth hormone, melatonin, oxytocin, vasopressin
- Challenge tests: dexamethasone, TRH, growth hormone response to clonidine
- Gland illnesses that imitate mental illness
- Medicines that disturb hormones: lithium, antipsychotics, SSRIs and low sodium
- Conclusion

### Sleep, and addiction (10 marks each)
**9. Sleep: physiology, regulation and its disorders.**

- EEG rhythms and stages; features of REM and how it was found
- The two-process model, the flip-flop switch, the REM-on and REM-off cells
- Why we dream and why we sleep; sleep across life
- Kinds of sleep disorder; sleep in depression, and treatments that use the clock

**10. Neurobiology of addiction.**

- The mesolimbic pathway as the common road; how each group of drugs reaches it
- Prediction error, craving, a falling baseline of pleasure, habit, weaker control
- Tolerance, withdrawal, and tolerance learned from the place
- Genes; what all this means for treatment

### Writing a short note
Aim for **five crisp points**, each with one example, and one line on why it matters in the clinic. Draw a labelled picture whenever you can: a synapse, the HPA axis, the dopamine pathways. A clear figure shows in seconds that you understand.

For a stronger answer add one piece of evidence **with its limits**. For example: "Scans show the best effect with about 65 to 80 per cent of D2 receptors blocked. Clozapine works with less." One such line shows more understanding than ten more facts.

### Short notes: cells, synapses and medicines
Write each in about seven minutes, with one labelled drawing where it helps. Read it back and check that every point has an example.

- Nernst and Goldman equations
- Refractory periods and saltatory conduction
- Synaptic transmission
- SNARE proteins and the toxins that act on them
- Neurotransmitter receptors: ionotropic and metabotropic
- Endocannabinoids
- Orexin and narcolepsy
- Extrapyramidal side effects

Then these:

- Lithium's mechanisms of action
- HLA-B*15:02 and carbamazepine
- Long-term potentiation
- rTMS

### Short notes: places and syndromes
For a place, give where it is, what it does and what is lost when it is hurt. For a syndrome, give the signs, the place and one look-alike.
- Frontal lobe syndromes
- Aphasias
- Brown-Séquard syndrome
- Cranial nerves with parasympathetic fibres
- Papez circuit
- Klüver-Bucy syndrome
- Hypothalamic nuclei
- Brodmann areas

And three illnesses of the ageing or inflamed brain:

- Normal pressure hydrocephalus
- Cortical and subcortical dementia
- Anti-NMDA receptor encephalitis

### Short notes: rhythms, tests and theories
- Sleep architecture and changes in depression
- Two-process model of sleep
- Dexamethasone suppression test
- TRH stimulation test
- Event-related potentials in schizophrenia

And from genes and theories:

- Fragile X syndrome
- Genomic imprinting
- Epigenetics and early life stress
- Kindling hypothesis
- Amyloid cascade hypothesis

:::recall
1. List the steps of a long answer on dopamine pathways. || Synthesis and receptors; four pathways; dopamine hypothesis and its revision; D2 blockade effects per pathway; occupancy window; atypicals; non-D2 approaches.
2. What should every short note include besides facts? || An example per point, a diagram if possible, and a line on clinical relevance.
:::

## 8.2 Viva rapid-fire [core]
Say each answer aloud in one breath, then check. If you had to stop and think, mark it and come back tomorrow. When an answer is a name or a number, add one line of your own: what does it mean for a patient?

:::viva
What is the resting membrane potential? :: About minus 70 millivolts, inside negative.
What is saltatory conduction? :: Jumping of the action potential between nodes of Ranvier along a myelinated axon.
Name the rate-limiting enzyme for serotonin synthesis. :: Tryptophan hydroxylase.
Where is the locus coeruleus and what does it make? :: In the pons; noradrenaline.
Which serotonin receptor is an ion channel? :: 5-HT3.
Name the four dopamine pathways. :: Mesolimbic, mesocortical, nigrostriatal, tuberoinfundibular.
What D2 occupancy gives antipsychotic effect without EPS? :: About 65 to 78 per cent.
What is Gerstmann syndrome? :: Agraphia, acalculia, finger agnosia and left-right disorientation from a dominant parietal lesion.
Which aphasias spare repetition? :: Transcortical motor and transcortical sensory.
What is Klüver-Bucy syndrome? :: Placidity, hyperorality, hypersexuality and visual agnosia after bilateral amygdala damage.
What is Ribot's law? :: Recent memories are lost before remote ones in retrograde amnesia.
Which vitamin deficiency causes Korsakoff syndrome? :: Thiamine.
What is the master clock of the body? :: The suprachiasmatic nucleus of the hypothalamus.
What happens to REM latency in depression? :: It shortens.
How many half-lives to steady state? :: About four to five.
Name a CYP1A2 inducer relevant to psychiatry. :: Tobacco smoke.
Which drug raises lamotrigine levels? :: Valproate.
What is a partial agonist? :: A drug that partly activates a receptor, acting as a brake or a booster depending on transmitter levels.
What test should precede carbamazepine in at-risk Asian patients? :: HLA-B*15:02.
What is the first schizophrenia medicine approved without direct D2 blockade? :: Xanomeline-trospium, a muscarinic agonist, US approval 2024.
What EEG finding suggests delirium? :: Diffuse slowing.
What is a DAT scan used for? :: Showing loss of dopamine transporters in Parkinson's disease and Lewy body dementia.
What does the sodium-potassium pump move per ATP? :: Three sodium out and two potassium in.
What is the approximate potassium equilibrium potential? :: About minus 90 millivolts.
What causes the absolute refractory period? :: Inactivation of voltage-gated sodium channels.
What is the calcium sensor for vesicle fusion? :: Synaptotagmin.
What does botulinum toxin cleave? :: SNARE proteins, blocking acetylcholine release.
What does strychnine block? :: Glycine receptors.
Which enzyme makes GABA? :: Glutamic acid decarboxylase, which needs vitamin B6.
What is the main breakdown product of serotonin? :: 5-HIAA.
Where is histamine made in the brain? :: The tuberomammillary nucleus.
Where are orexin neurons? :: The lateral hypothalamus.
What is anandamide? :: An endocannabinoid that acts retrogradely on CB1 receptors.
What does the Bell-Magendie law state? :: Dorsal roots are sensory, ventral roots motor.
Which cranial nerve exits the back of the brainstem? :: The trochlear (IV).
Which cranial nerves carry parasympathetic fibres? :: III, VII, IX and X.
What is the only output of the cerebellar cortex? :: Purkinje cells, which are GABAergic.
What lesion causes hemiballismus? :: The contralateral subthalamic nucleus.
Name the stations of Papez's circuit. :: Hippocampus, fornix, mammillary bodies, anterior thalamus, cingulate gyrus, parahippocampal cortex.
Who coined the term limbic system? :: Paul MacLean, 1952.
Which Brodmann area is primary visual cortex? :: Area 17.
Which Brodmann area is primary auditory cortex? :: Areas 41 and 42.
What is the triad of normal pressure hydrocephalus? :: Gait disturbance, urinary incontinence and dementia.
What is the DST cut-off for non-suppression? :: Cortisol above about 5 micrograms per decilitre.
What share of euthyroid depressed patients show a blunted TSH response to TRH? :: About a quarter.
What did Moruzzi and Magoun discover? :: The ascending reticular activating system.
Who discovered REM sleep? :: Aserinsky and Kleitman, 1953.
What is Process S? :: Homeostatic sleep pressure, linked to adenosine.
Which ERP is enlarged in OCD? :: The error-related negativity.
What is Gottesman's risk for the MZ co-twin of a person with schizophrenia? :: About 48 per cent.
What is the commonest inherited cause of intellectual disability? :: Fragile X syndrome.
Which syndrome follows loss of the paternal 15q11 to 13 region? :: Prader-Willi syndrome.
What did Bliss and Lømo discover? :: Long-term potentiation, in 1973.
What did Kandel study in Aplysia? :: Habituation and sensitisation of the gill-withdrawal reflex.
Who proposed the kindling hypothesis of mood disorders? :: Robert Post.
Who introduced lithium for mania? :: John Cade, in 1949.
What did Di Chiara and Imperato show? :: Most drugs of abuse raise dopamine in the nucleus accumbens.
What did Siegel show about tolerance? :: It is partly conditioned to the environment.
What correlates best with cognition in Alzheimer's disease? :: Neurofibrillary tangle burden.
:::

## 8.3 Module test [core]
Score 80% or more to complete the module.

:::mcq
Q: The parasympathetic system is responsible for:
- Widening the pupils and airways in fear
- *Slowing the heart and promoting digestion
- Releasing cortisol from the adrenal cortex
- Moving the arm and leg muscles at will
> The parasympathetic system slows the heart and helps digestion: rest and digest. Pupils widen in fear through the sympathetic system. Cortisol is released by the adrenal cortex on orders from the pituitary. Voluntary movement belongs to the somatic system.

Q: Which ion rushes into the neuron during the rising phase of the action potential?
- Potassium
- *Sodium
- Chloride
- Magnesium
> Sodium rushes in when the voltage-gated sodium channels open. Potassium leaves afterwards and ends the spike. Chloride enters when a brake signal arrives. Magnesium plugs the NMDA gate and does not carry the spike.

Q: Microglia are best described as:
- The cells that make myelin inside the brain
- *The brain's immune cells that also prune synapses
- Cells that form the blood-brain barrier alone
- Small neurons found only in the cerebellum
> Microglia are the immune cells of the brain and also remove unused synapses. Myelin is made by oligodendrocytes and Schwann cells. The blood-brain barrier is formed by vessel walls with help from astrocytes. They are not neurons, in the cerebellum or anywhere else.

Q: Which step triggers vesicles to release their transmitter?
- Potassium leaving the axon terminal
- *Calcium entering the axon terminal
- Myelin breaking down at the terminal
- Receptors upregulating on the next cell
> Calcium entering the axon terminal makes vesicles fuse and release. Potassium leaving the cell only ends the spike. Myelin does not break down to send a signal. Receptors upregulating is a slow change on the receiving side.

Q: Noradrenaline is synthesised from:
- Serotonin
- Tryptophan
- *Dopamine
- Acetylcholine
> Noradrenaline is made from dopamine by one more enzyme step. Serotonin is a separate product. Tryptophan is the starting point for serotonin. Acetylcholine is made from choline.

Q: Ondansetron reduces nausea by blocking:
- D2 receptors
- *5-HT3 receptors
- H1 receptors
- M1 receptors
> Ondansetron blocks 5-HT3, the fast serotonin gate in the gut and the vomiting centre. Blocking D2 receptors also eases nausea, but that is how other medicines work. H1 receptors are blocked by allergy and travel tablets. M1 receptors are linked with memory.

Q: A man on olanzapine gains 12 kg in six months. The receptors most responsible are:
- D2 and alpha-1
- *H1 and 5-HT2C
- 5-HT3 and nicotinic
- GABA-A and NMDA
> Blocking H1 and 5-HT2C raises appetite, and olanzapine blocks both. D2 blockade explains stiffness, and alpha-1 blockade explains dizziness on standing. 5-HT3 and nicotinic receptors are gates that olanzapine does not mainly act on. GABA-A and NMDA are not its targets.

Q: Tardive dyskinesia typically appears:
- Within hours of the first dose
- *After months to years of treatment
- Only after stopping treatment for a day
- Only in children
> Tardive dyskinesia comes late, after months to years. A reaction within hours of the first dose is acute dystonia. It does not need the medicine to be stopped for a day to appear, although stopping can unmask it. It is commoner in older people, not only in children.

Q: Raised prolactin from risperidone is explained by D2 blockade in the:
- Mesolimbic pathway
- Mesocortical pathway
- Nigrostriatal pathway
- *Tuberoinfundibular pathway
> In the tuberoinfundibular pathway dopamine holds prolactin down, so blocking it lets prolactin rise. The mesolimbic pathway is where voices and delusions ease. The mesocortical pathway is linked with drive and thinking. The nigrostriatal pathway is linked with movement.

Q: A patient can speak fluently and understands well but cannot repeat sentences. The lesion is most likely in the:
- Broca's area
- Wernicke's area
- *Arcuate fasciculus
- Occipital lobe
> The arcuate fasciculus joins hearing words to saying them, so its loss spoils repetition alone. Damage to Broca's area makes speech slow. Damage to Wernicke's area takes away understanding. The occipital lobe serves vision.

Q: A retired teacher becomes apathetic, speaks little and sits for hours without starting any activity. The most likely frontal area affected is the:
- Orbitofrontal cortex above the eyes
- *Medial frontal cortex and anterior cingulate
- Occipital cortex at the back of the head
- Primary motor cortex in the precentral gyrus
> The medial frontal cortex with the anterior cingulate starts action, and its loss gives apathy. Orbitofrontal damage gives loose, tactless behaviour. The occipital cortex serves vision. Primary motor cortex damage gives weakness, not lack of drive.

Q: Henry Molaison could still learn mirror tracing because:
- His hippocampus was intact on one side, and one side is enough to learn a new skill
- *Procedural memory depends on the basal ganglia and cerebellum, not the hippocampus
- He was faking amnesia for events, and the drawing task showed what he could recall
- Working memory stores skills for years, and his working memory was normal
> Mirror tracing is a skill, and procedural memory uses the basal ganglia and cerebellum. His hippocampus had been removed on both sides, so it was not intact. He was not faking; he truly did not recall practising. Working memory holds things for seconds and stores no skills.

Q: Confabulation is characteristic of:
- Broca's aphasia
- *Korsakoff syndrome
- Transient global amnesia
- Generalised anxiety disorder
> In Korsakoff syndrome the person fills gaps with false stories that they believe. Broca's aphasia affects speech, not memory. Transient global amnesia brings repeated questions rather than invented stories. Generalised anxiety disorder does not cause it.

Q: Which hormone signals "night" to the body?
- Cortisol
- *Melatonin
- Thyroxine
- Oxytocin
> Melatonin from the pineal gland signals night. Cortisol peaks in the early morning. Thyroxine sets the speed of the body. Oxytocin is tied to birth, milk and bonding.

Q: Sleepwalking arises mostly from:
- REM sleep (dreaming sleep)
- Stage N1 (light drowsiness)
- *Stage N3 (slow-wave sleep)
- Wakefulness (quiet rest)
> Sleepwalking comes out of N3, deep slow-wave sleep. In REM sleep the muscles are switched off, so walking is not possible. N1 is only drowsiness. In wakefulness it would not be sleepwalking.

Q: Carbamazepine lowers the level of many other medicines because it:
- Inhibits CYP enzymes, so they are cleared slowly
- *Induces CYP enzymes, including its own metabolism
- Blocks their absorption from the small intestine
- Binds them in the blood so they cannot act
> Carbamazepine induces liver enzymes, so many medicines, and carbamazepine itself, are cleared faster. If it inhibited the enzymes, the levels would rise. It does not block absorption. Binding in the blood does not explain a lasting fall.

Q: A medicine with a half-life of 24 hours, given daily, reaches steady state in about:
- About 1 day
- *4 to 5 days
- 2 weeks
- 6 weeks
> Four to five half-lives of one day make 4 to 5 days. After 1 day the level is only half way. After 2 weeks it has long been steady. Six weeks describes the wait for some medicines to work, which is a different question.

Q: Which medicine has the narrowest therapeutic index?
- Sertraline
- *Lithium
- Fluoxetine
- Escitalopram
> Lithium has the narrowest gap between helping and harming, so its level is measured. Sertraline, fluoxetine and escitalopram are SSRIs with a wide gap.

Q: The delay in SSRI benefit is best explained at first by:
- Slow absorption from the gut, so that the blood level takes several weeks to begin rising
- *5-HT1A autoreceptors initially reducing serotonin neuron firing until they desensitise
- The SSRI not reaching the brain for weeks, because the blood-brain barrier holds it back
- Liver enzymes destroying the SSRI until they are used up after two to three weeks
> Autoreceptors first slow the serotonin neurons, and only when they tire of doing so does release rise. Absorption from the gut takes hours. The medicine does reach the brain in the first days. The liver removes some of it but does not destroy it all.

Q: A fear that was extinguished in therapy returns after a frightening new life event. This is:
- Renewal
- *Reinstatement
- Habituation
- Sensitisation only
> A new frightening event woke the old fear, which is reinstatement. Renewal needs a change of place. Habituation is a fading response to something repeated. Sensitisation alone is a growing response, without an earlier treated fear.

Q: In addiction, control over drug-taking shifts over time from:
- Dorsal (habit) to ventral (goal-directed) striatum
- *Ventral (goal-directed) to dorsal (habit) striatum
- Cerebellum (timing) to occipital cortex (vision)
- Brainstem (arousal) to hippocampus (memory)
> Control moves from the ventral striatum, which acts for a goal, to the dorsal striatum, which runs habits. Dorsal to ventral is the wrong way round. The cerebellum and occipital cortex are not the main players. Nor does control pass from brainstem to hippocampus.

Q: Which is TRUE about polygenic risk scores as of Nov 2026?
- They can diagnose schizophrenia in an individual before symptoms begin
- *They are research tools with little power to predict an individual's illness
- They are recommended before all pregnancies to choose a healthy embryo
- They work equally well in people of all ancestries across the world
> The scores help research and say little about one person. They cannot diagnose schizophrenia. Nobody recommends them before all pregnancies. They work worse, not equally well, in people whose ancestry was not in the studies.

Q: A 22q11.2 deletion is important in psychiatry because it:
- Causes Down syndrome in most carriers
- *Carries a high lifetime risk of psychosis
- Protects against depression in adult life
- Causes Huntington's disease in middle age
> About 1 in 4 people with a 22q11.2 deletion develop a psychotic illness. Down syndrome comes from an extra chromosome 21. The deletion does not protect against depression. Huntington's disease comes from a repeat on chromosome 4.

Q: Which scan best supports a diagnosis of Lewy body dementia?
- Plain CT of the head without contrast
- *Dopamine transporter (DAT) SPECT
- Functional MRI during a memory task
- EEG alone, recorded while awake
> A DAT scan shows the loss of dopamine pumps found in Lewy body dementia. Plain CT may look normal or show only shrinkage. fMRI during a memory task is research. EEG alone may slow in many illnesses.

Q: rTMS for depression is usually applied over the:
- Primary visual occipital cortex
- *Left dorsolateral prefrontal cortex
- Right cerebellar hemisphere
- Upper brainstem near the pons
> The usual target is the left dorsolateral prefrontal cortex. The occipital cortex serves vision. The cerebellum is not the standard target. The brainstem lies too deep for the coil.

Q: A young woman with new psychosis, seizures and orofacial dyskinesia should be tested for:
- Antithyroid peroxidase antibodies only
- *Anti-NMDA receptor antibodies
- The HLA-B*15:02 gene variant
- Low vitamin D in the blood only
> New psychosis with seizures and mouth movements points to anti-NMDA receptor encephalitis. Thyroid antibodies only would miss it. HLA-B*15:02 is tested before carbamazepine. Vitamin D only would miss a treatable emergency.

Q: HLA-B*15:02 testing is recommended before starting which medicine in at-risk Asian patients?
- Lithium
- Valproate
- *Carbamazepine
- Sertraline
> HLA-B*15:02 predicts severe skin reactions with carbamazepine. Lithium needs kidney and thyroid tests. Valproate needs liver tests and a talk about pregnancy. Sertraline needs no gene test of this kind.

Q: Xanomeline-trospium is notable because it:
- Is a long-acting injectable form of haloperidol that is given once a month
- *Treats schizophrenia through muscarinic receptors without direct D2 blockade
- Is an NMDA antagonist that lifts depression within hours of the first dose
- Is a GABA-A modulator taken for two weeks for postpartum depression
> Xanomeline-trospium acts on muscarinic receptors without directly blocking D2. It is a capsule and has nothing to do with haloperidol injections. NMDA antagonists for depression are ketamine and esketamine. The GABA-A medicine for depression after childbirth is zuranolone.

Q: Vasopressin (ADH) is released from the:
- Anterior pituitary
- *Posterior pituitary
- Adrenal medulla
- Pineal gland
> Vasopressin is made in the hypothalamus and released from the posterior pituitary. The anterior pituitary makes ACTH, TSH, prolactin and others. The adrenal medulla makes adrenaline. The pineal gland makes melatonin.

Q: Ghrelin is best described as a:
- Fullness hormone from the fat cells
- *Hunger hormone from the stomach
- Thyroid hormone that raises body heat
- Sex hormone from the ovaries and testes
> Ghrelin comes from the empty stomach and says "eat". The fullness hormone from fat is leptin. Thyroid hormone sets the speed of the body. Sex hormones come from the ovaries and testes.

Q: A split-brain patient's left hemisphere invents a reason for an action started by the right hemisphere. This illustrates:
- The Wada test
- *The left-hemisphere interpreter
- Dichotic listening
- Anosognosia from parietal stroke
> The speaking half explains what it did not start: the interpreter. The Wada test puts one half to sleep. Dichotic listening plays different words to each ear. Anosognosia is not knowing about one's own loss.

Q: In twin studies, the influence that makes siblings different from each other is called:
- Additive genetic influence
- Shared (family) environment
- *Unique (non-shared) environment
- Assortative mating of parents
> The unique environment makes siblings differ. Additive genetics and the shared environment make them alike. Assortative mating means that people choose partners like themselves.

Q: Children of mothers with schizophrenia adopted at birth into healthy families still showed raised risk. This came from:
- Twin studies
- *Adoption studies
- Family studies alone
- Linkage studies
> Separating birth parents from the parents who raise a child is what adoption studies do. Twin studies compare two kinds of twins. Family studies alone cannot separate genes from home. Linkage studies follow pieces of DNA through families.

Q: The resting potential is closest to the equilibrium potential of:
- Sodium
- *Potassium
- Calcium
- Magnesium
> At rest potassium leaks most easily, so the voltage sits near its balance point. Sodium would pull it to about plus 60. Calcium would pull it even higher. Magnesium does not set the resting potential.

Q: Tetrodotoxin abolishes action potentials but barely changes the resting potential because it:
- Blocks potassium leak channels
- *Blocks voltage-gated sodium channels
- Stops the sodium-potassium pump
- Opens chloride channels
> Tetrodotoxin plugs voltage-gated sodium channels, and rest does not depend on them. If it blocked potassium leak channels, the resting potential would change. It does not stop the pump. It does not open chloride channels.

Q: Lambert-Eaton syndrome is caused by antibodies against:
- Postsynaptic muscle nicotinic receptors
- *Presynaptic voltage-gated calcium channels
- NMDA glutamate receptors in the brain
- Acetylcholinesterase in the synaptic gap
> The antibodies hit calcium channels on the sending side, so too little acetylcholine is released. Antibodies against nicotinic receptors on the muscle cause myasthenia gravis. Antibodies against NMDA receptors cause encephalitis. Acetylcholinesterase is blocked by pesticides.

Q: The rate-limiting enzyme in the synthesis of dopamine and noradrenaline is:
- DOPA decarboxylase
- Dopamine beta-hydroxylase
- *Tyrosine hydroxylase
- MAO-B
> Tyrosine hydroxylase does the slow first step, which sets the speed. DOPA decarboxylase works fast on the next step. Dopamine beta-hydroxylase comes later, turning dopamine into noradrenaline. MAO-B breaks dopamine down.

Q: Which receptor is a G-protein receptor coupled to Gi?
- 5-HT3
- NMDA
- *D2
- Nicotinic
> D2 works through Gi and lowers cyclic AMP. 5-HT3, NMDA and nicotinic receptors are fast gates with no G-protein.

Q: A stab wound hemisects the right side of the thoracic cord. Below the lesion there will be:
- Left weakness and loss of vibration, with right loss of pain and temperature
- *Right weakness and loss of vibration, with left loss of pain and temperature
- Bilateral weakness only, with every kind of sensation kept on both sides
- No sensory loss, with right weakness that recovers within a few hours
> Movement and vibration fibres cross in the medulla, so they are lost on the same side as the wound. Pain and temperature fibres cross in the cord, so they are lost on the other side. Left weakness with right pain loss would be a wound on the left. Bilateral weakness only would need both sides damaged. Sensation is certainly affected.

Q: Bilateral sixth nerve palsy, ataxia and confusion in a malnourished drinker suggest:
- Korsakoff syndrome only
- *Wernicke's encephalopathy
- Cerebellar stroke
- Myasthenia gravis
> Confusion, ataxia and an eye-movement palsy are Wernicke's encephalopathy: give thiamine by injection at once. Korsakoff syndrome is the lasting memory loss that may follow. A cerebellar stroke is possible, but malnutrition points to thiamine first. Myasthenia gravis does not cause confusion.

Q: In Huntington's disease, chorea arises mainly because of early loss of:
- Dopamine neurons in the substantia nigra
- *Indirect-pathway striatal neurons
- Purkinje cells
- Cholinergic basal forebrain neurons
> The indirect pathway normally holds movement back, and its striatal cells die first, so unwanted movements break through. Loss of dopamine neurons gives Parkinson's disease. Loss of Purkinje cells gives unsteadiness. Loss of cholinergic forebrain cells belongs to Alzheimer's disease.

Q: The hypothalamic nucleus that acts as the master circadian clock is the:
- Arcuate nucleus
- Paraventricular nucleus
- *Suprachiasmatic nucleus
- Ventromedial nucleus
> The suprachiasmatic nucleus is the clock and is set by light. The arcuate nucleus weighs hunger and fullness. The paraventricular nucleus starts the stress chain. The ventromedial nucleus is linked with fullness.

Q: Alexia without agraphia follows a stroke in the territory of the:
- Right middle cerebral artery
- *Left posterior cerebral artery
- Anterior cerebral artery
- Basilar artery only
> Reading is lost and writing is kept when the left occipital cortex and the back of the corpus callosum are damaged, and the left posterior cerebral artery feeds both. The right middle cerebral artery gives left weakness and neglect. The anterior cerebral artery gives leg weakness and apathy. The basilar artery feeds the brainstem.

Q: Cortisol is produced mainly by the:
- Zona glomerulosa
- *Zona fasciculata
- Zona reticularis
- Adrenal medulla
> The middle layer, the zona fasciculata, makes cortisol: salt, sugar, sex, from outside in. The zona glomerulosa makes aldosterone. The zona reticularis makes weak sex hormones. The adrenal medulla makes adrenaline.

Q: Prolactin taken soon after an event may help distinguish:
- Delirium from dementia in an elderly person with confusion
- *Epileptic seizures from functional (dissociative) seizures
- Mania from schizophrenia in a first episode of psychosis
- Depression from anxiety in a person with panic attacks
> Prolactin often rises for a short time after a generalised epileptic seizure and usually not after a functional one, so it can support the history. A normal level does not rule out epilepsy. It does not tell delirium from dementia. It does not separate mania from schizophrenia, or depression from anxiety.

Q: In chronic PTSD, the HPA axis typically shows:
- High cortisol with non-suppression after dexamethasone
- *Normal or low cortisol with enhanced negative feedback
- Absent ACTH with failure of the adrenal glands
- Raised thyroid hormone with a low ACTH level
> In long-lasting PTSD cortisol is often normal or low, with a brake that works too well. High cortisol with non-suppression is found in some severe depression. ACTH is not absent. Raised thyroid hormone is not the typical finding.

Q: Shortened REM latency is:
- Specific to depression, so finding it confirms the diagnosis in any patient
- *Found in depression but also in narcolepsy, schizophrenia and other conditions
- Never found in depression, where the first REM period always comes late
- Caused only by antidepressants, and it goes away when they are stopped
> Early REM is found in depression, narcolepsy, schizophrenia and other conditions. So it is not specific to depression. "Never found" is wrong, because it is common there. Antidepressants usually delay REM and do not shorten the wait.

Q: The protein whose variation explains part of the MHC-region signal for schizophrenia and which tags synapses for pruning is:
- Brain-derived neurotrophic factor
- *Complement component 4
- Apolipoprotein E, type 4
- Fragile X protein from FMR1
> Complement component 4 tags synapses, and microglia then remove them. BDNF helps synapses grow. APOE is linked with Alzheimer's disease. FMR1 is the gene of fragile X syndrome.

Q: Meaney's work showed that high maternal licking and grooming produces offspring with:
- More methylation of the glucocorticoid receptor gene and larger stress responses
- *Less methylation of the glucocorticoid receptor gene and smaller stress responses
- No epigenetic change, because pups inherit their stress responses from birth
- Epigenetic changes only in the liver, with no effect on the stress response
> Well-licked pups had fewer methyl tags on the stress receptor gene, a better brake and a calmer response. More methylation with larger stress responses was found in pups who were licked little. There was a clear epigenetic change. It was found in the hippocampus, not only in the liver.

Q: Antidepressant-like effects of fluoxetine in mice were abolished when researchers blocked:
- Dopamine release in the striatum
- *Hippocampal neurogenesis
- Melatonin synthesis at night
- Thyroid hormone production
> When new neurons in the hippocampus were prevented, the drug lost its effect in those mice. Dopamine release, melatonin and thyroid hormone were not what was blocked. Whether this holds in people is still debated.

Q: Volkow's raclopride PET studies of people addicted to cocaine and alcohol showed:
- Increased striatal D2 availability
- *Reduced striatal D2 receptor availability
- Absent dopamine transporters
- Increased serotonin release
> Fewer D2 receptors were available in the striatum, together with weaker activity in the orbitofrontal cortex. An increase in D2 is the opposite of the finding. Dopamine transporters were not absent. Serotonin release was not what this scan measured.

Q: The amyloid precursor protein gene is on chromosome 21, which explains early Alzheimer's pathology in:
- Fragile X syndrome
- *Down syndrome
- Turner syndrome
- Williams syndrome
> The gene for the amyloid precursor protein is on chromosome 21, and Down syndrome brings three copies. Fragile X syndrome involves the X chromosome. In Turner syndrome one X is missing. Williams syndrome is a small deletion on chromosome 7.

Q: A patient with dementia with Lewy bodies should usually avoid:
- Rivastigmine and other cholinesterase inhibitors
- *Typical antipsychotics such as haloperidol
- Sleep hygiene and regular daytime light
- Physiotherapy for balance and walking
> Haloperidol can cause severe stiffness, collapse and even death in Lewy body dementia. Rivastigmine often helps these patients. Sleep hygiene and physiotherapy are safe and useful.

Q: Interferon-alpha treatment causes depression in a substantial minority of patients, which supports:
- The monoamine hypothesis only
- *An inflammatory contribution to depression
- The dopamine hypothesis of schizophrenia
- The kindling hypothesis
> Interferon switches on the immune system, and depression often follows, so inflammation can contribute. The monoamine hypothesis only would not explain why an immune medicine does this. The dopamine hypothesis is about schizophrenia. The kindling hypothesis is about later episodes needing less stress.
:::

`;
