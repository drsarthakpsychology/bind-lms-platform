/* Module · Brain and behaviour, new Beginner sections on electrical signalling, synaptic transmission and the transmitter systems. Original text written for VIBHA School of Psychology. */

export const begSignals = String.raw`
## 2.1 Electrical signals: the resting and the action potential [core][beginner]
You already know that a neuron rests at about minus 70 millivolts and fires an all-or-none spike. Now ask the next questions. Why minus 70? Which particle moves when? Why can the neuron not fire again at once? The answers explain epilepsy medicines, why vomiting can stop a heart, and why a dentist's injection works. You need no more maths than a school calculator.

### Two forces push every ion
Salts dissolved in water split into charged particles called [[ions = atoms that carry an electrical charge, such as sodium, potassium, calcium and chloride]]. Sodium, potassium and calcium are positive. Chloride is negative. All of neuron electricity is ions crossing a thin wall, the [[membrane = the thin fatty wall around every cell]].

Two forces push them:

- **Crowding.** Ions drift from where there are many to where there are few, like people leaving a packed train. This is the [[concentration gradient = the difference in crowding that makes a substance drift to where it is scarcer]].
- **Charge.** Opposites attract and likes repel. This is the [[electrical gradient = the pull between opposite charges and the push between like charges]].

Ions cannot pass through fat. They need a gate, an [[ion channel = a tiny gate in the cell wall that lets a particular ion through]]. So at any moment the voltage depends on which gates are open.

### The pump and the leak make minus 70
The [[sodium-potassium pump = a protein that pushes sodium out of the cell and pulls potassium in, using energy]] keeps the ions uneven. For each unit of fuel, called ATP, it pushes **3 sodium out** and brings **2 potassium in**. So potassium is crowded inside and sodium outside.

At rest many potassium gates, the [[leak channels = potassium gates that stay open while the neuron is at rest]], stand open, and few sodium gates do. Potassium leaks out. It leaves behind large negative proteins that cannot follow. The inside becomes negative, until that negative charge pulls potassium back as hard as crowding pushes it out.

So the resting charge comes mostly from the **leak**. The pump moves one extra positive charge out each time, which makes it *electrogenic*, but this adds only a few millivolts. Its main job is to keep the crowding ready for use.

### Four ions, four jobs
Read down the last column first. Each ion has one main job. The "balance voltage" is explained in the next part.

{rows}
| Ion | Inside and outside (mM) | Balance voltage | Main job |
|---|---|---|---|
| Potassium (K+) | about 140 in, 5 out | about minus 90 | Sets rest; ends the spike |
| Sodium (Na+) | about 15 in, 145 out | about plus 60 | Makes the spike rise |
| Chloride (Cl-) | about 10 in, 110 out | about minus 65 to minus 70 | Carries the brake signal |
| Calcium (Ca2+) | about 0.0001 in, 2 out | about plus 120 | Triggers release of messengers |

The unit **mM** (millimole per litre) only says how crowded an ion is. Notice how small 5 is for potassium outside. A change of 1 or 2 matters a great deal, and that is why doctors treat a potassium report as urgent.

### Nernst: the balance point of one ion
Picture potassium alone. Crowding pushes it out and charge pulls it in. At one exact voltage the two are equal and nothing moves overall. That voltage is the [[equilibrium potential = the voltage at which one ion's crowding and charge forces are exactly equal]].

The [[Nernst equation = the formula for the voltage at which one ion is in balance]] works it out. For an ion with one positive charge at body temperature:

**61.5 times the log of (outside divided by inside)**

The answer is in millivolts. Try it, then use it on a patient with kidney failure.

:::widget worked
{
 "title": "Using the Nernst equation",
 "steps": [
  { "q": "Potassium is 5 mM outside and 140 mM inside. Using E = 61.5 times log (outside over inside), estimate the potassium equilibrium potential.", "a": "Outside over inside is 5 divided by 140, about 0.036. Its log is about minus 1.45. 61.5 times minus 1.45 is about minus 89 mV." },
  { "q": "Sodium is 145 mM outside and 15 mM inside. Estimate its equilibrium potential.", "a": "145 divided by 15 is about 9.7; its log is about 0.99. 61.5 times 0.99 is about plus 61 mV." },
  { "q": "Why does the resting potential (minus 70) lie between these two values, much nearer to potassium's?", "a": "Goldman: the membrane potential is a permeability-weighted average. At rest potassium permeability dominates, so the potential sits near minus 90, pulled up a little by the sodium leak." }
 ],
 "yourTurn": [
  { "q": "In severe kidney failure, outside potassium rises from 5 to 15 mM. What happens to the potassium equilibrium potential and to the resting potential?", "a": "15 over 140 is about 0.107; log about minus 0.97; times 61.5 gives about minus 60 mV. The resting potential moves up (depolarises) towards threshold. At first neurons and heart cells become more excitable; if it stays depolarised, sodium channels inactivate and cells stop firing, which is why high potassium can stop the heart." }
 ]
}
:::

### Goldman: a vote among several ions
A real membrane lets several ions through at once. Each one pulls the voltage towards its own balance point. The one with the most open gates pulls hardest.

The [[Goldman equation = the formula for the real membrane voltage when several ions can cross]] gives the result. It is a weighted average of the balance points. The weights are how easily each ion can cross, its [[permeability = how easily a substance passes through a membrane]].

- **At rest**, potassium crosses 25 to 40 times more easily than sodium. So the voltage sits near potassium's minus 90, pulled up a little by sodium: about minus 70.
- **In a spike**, sodium suddenly crosses far more easily. So the voltage races towards sodium's plus 60.

That is the whole secret of the spike. Nothing new is made. The vote changes.

### Where the spike begins
:::widget link
{"figure": "neuron", "title": "The parts of a neuron", "note": "The labels are hidden this time. Find the place where the axon leaves the cell body: the spike is born there.", "with": {"quiz": true}}
:::

Small signals arrive on the dendrites and are added up at the start of the axon, the [[axon initial segment = the first stretch of the axon, also called the axon hillock region, where spikes begin]]. It is also called the **axon hillock** region. It has more [[voltage-gated = opening or closing when the voltage across the membrane changes]] sodium channels than any other part, so it reaches the trigger point first. Here the neuron decides.

### The spike, phase by phase
1. **Threshold**, about minus 55. Voltage-gated sodium channels start to open. Sodium enters, which opens more of them, which lets in more sodium. This is a chain reaction.
2. **Rising phase.** Sodium rushes in. The inside becoming less negative is called [[depolarisation = the inside of the cell becoming less negative, which moves it towards firing]].
3. **Peak**, about plus 30 to plus 40. Sodium channels [[inactivate = shut with a separate plug, so the channel cannot open again until it resets]], as if a ball on a chain plugged them. Slower potassium channels open.
4. [[Repolarisation = the voltage falling back towards rest as potassium leaves]]. Potassium flows out.
5. **Undershoot**, about minus 80. Potassium channels close late, so the voltage dips below rest for a moment.
6. **Rest** again. The whole event takes **1 to 2 milliseconds**.

### Walk through the spike
Two channels do all the work, sodium first and potassium second. At each box, name the channel and the direction before you open it. Then ask what you would see if that one channel were blocked: no spike at all, or a spike that is slow to end?

:::widget flow
{
 "title": "The action potential in order",
 "layout": "chain",
 "nodes": [
  { "id": "r", "label": "Rest, about minus 70 mV", "detail": "Potassium leak channels open; sodium mostly closed." },
  { "id": "t", "label": "Threshold, about minus 55 mV", "detail": "Summed inputs at the axon initial segment reach the trigger point." },
  { "id": "d", "label": "Rising phase", "detail": "Voltage-gated sodium channels open; sodium rushes in; positive feedback." },
  { "id": "p", "label": "Peak, about plus 30 to 40 mV", "detail": "Sodium channels inactivate; voltage-gated potassium channels open." },
  { "id": "f", "label": "Repolarisation", "detail": "Potassium flows out; the inside becomes negative again." },
  { "id": "u", "label": "Undershoot, about minus 80 mV", "detail": "Potassium channels close slowly; brief hyperpolarisation." },
  { "id": "b", "label": "Back to rest", "detail": "Leak channels and the pump restore the resting state." }
 ],
 "edgeLabels": { "t>d": "Na+ in", "p>f": "K+ out" },
 "caption": "Exams love asking which channel causes which phase."
}
:::

### Fire it yourself
Reading about a spike is like reading about cycling. Give one small push first. Then give two quick ones. Then try to fire again at once, and see what the neuron refuses to do. As the line moves, name the ion: sodium in on the way up, potassium out on the way down. If you can do that without looking at the list above, you know this part.

:::widget actionpotential
{"title":"Make a neuron fire","myelinated":true,"caption":"One small push, then two quick ones, then try to fire again at once. Name the ion moving at each phase as you watch."}
:::

### Why it cannot fire again at once
After a spike there are two short rests, the **refractory periods**. The difference between them is a favourite question.

{compare}
| | Absolute | Relative |
|---|---|---|
| When | During the spike and just after, about 1 ms | Next, during the undershoot, a few ms |
| Can it fire? | No, however strong the push | Yes, with a stronger push than usual |
| Cause | Sodium channels are inactivated | Potassium channels are still open |
| Result | One-way travel; a top speed for firing | Strong input fires it more often |

Why one-way travel? The stretch behind the spike is still in its rest, so the spike can only move forward. Think of a line of burning grass: the fire cannot turn back over what is already burnt.

### How often can it fire?
If each spike blocks the next for about a millisecond, there must be a top speed. Work it out before you look.

:::widget guess
{
 "prompt": "Because of the absolute refractory period, what is roughly the fastest a neuron can fire, in spikes per second?",
 "min": 10,
 "max": 2000,
 "step": 10,
 "unit": "spikes per second",
 "answer": [500, 1000],
 "reveal": "In theory up to about 1,000 a second (one spike per millisecond); in practice most neurons fire well below a few hundred a second. Intensity is coded within this range by rate and by how many neurons fire.",
 "clinician": "Two things code strength: how fast one neuron fires, and how many neurons join in. The absolute rest sets the ceiling for the first."
}
:::

:::deeper Why carbamazepine quietens a seizure and not your thinking
Carbamazepine, phenytoin, lamotrigine and the local anaesthetic lidocaine attach best to sodium channels that are already **inactivated**. A cell firing very fast, as in a seizure or a damaged pain nerve, has many channels in that state. A cell firing at an ordinary rate has few. So the medicine presses hardest on the cells that are overworking. This is called *use-dependent* block.
:::

### Myelin and width make it faster
Two things speed up a signal.

- **A wider axon.** A wide pipe resists the flow less. The squid has an axon half a millimetre wide. It let **Alan Hodgkin** and **Andrew Huxley** work out the ions of the spike in 1952. Their tool, the [[voltage clamp = a laboratory method that holds a membrane at a chosen voltage and measures the current]], held the voltage still while they measured the current.
- **Myelin.** The current jumps from one node of Ranvier to the next, where the sodium channels are packed. This is **saltatory conduction**. It is faster and uses far less energy.

Without myelin the spike moves point by point. That is *continuous conduction*.

:::widget link
{"figure": "myelin", "title": "Myelin and the jumping signal", "note": "The labels are hidden. Point to the nodes, and say what is packed there and why.", "with": {"quiz": true}}
:::

### Four kinds of nerve fibre
Width and myelin together sort the body's nerve fibres into types. Follow a stubbed toe down the table: touch first, then sharp pain, then the ache.

{rows}
| Fibre | Myelin | Speed | Carries |
|---|---|---|---|
| **A-alpha** | Thick | about 70 to 120 metres a second | Orders to muscles, muscle stretch |
| **A-beta** | Medium | about 30 to 70 | Touch, pressure |
| **A-delta** | Thin | about 5 to 30 | Sharp first pain, cold |
| **C** | None | about 0.5 to 2 | Dull, burning second pain, warmth, itch |

Rubbing a bumped knee helps for the same reason. Touch travels on fast A-beta fibres and partly closes the gate in the spinal cord to the slow pain that follows.

### Poisons and illnesses that prove the point
Each agent breaks one part of the machine. If you can say which part, you can predict the picture.

**Tetrodotoxin**, the puffer fish poison, plugs sodium channels. No spike is possible. Yet the resting potential hardly changes, because rest depends on potassium leak channels. The person is paralysed but awake.

[[Multiple sclerosis = an illness in which the immune system damages myelin in the brain and spinal cord]] strips myelin in the brain and cord. [[Guillain-Barré syndrome = an illness in which the immune system attacks nerves of the body, often after an infection]] does it in the nerves of the body. The second often begins as tingling and weakness climbing up the legs over days. It can reach the breathing muscles, so it needs a hospital, not reassurance.

:::widget sort
{
 "prompt": "What does each agent or condition mainly do?",
 "buckets": ["Blocks voltage-gated sodium channels", "Blocks potassium channels", "Depolarises the resting potential", "Damages myelin"],
 "items": [
  { "text": "Tetrodotoxin from the puffer fish", "bucket": 0, "why": "It plugs sodium channels from outside, abolishing spikes while leaving the resting potential almost unchanged, because rest depends on potassium." },
  { "text": "Lidocaine for a dental injection", "bucket": 0 },
  { "text": "Tetraethylammonium (TEA) in the lab", "bucket": 1, "why": "Spikes still occur but repolarise slowly and last longer." },
  { "text": "High blood potassium in kidney failure", "bucket": 2 },
  { "text": "Multiple sclerosis", "bucket": 3 },
  { "text": "Guillain-Barré syndrome after a gut infection", "bucket": 3, "why": "An immune attack on peripheral myelin; MS attacks central myelin made by oligodendrocytes." },
  { "text": "Carbamazepine in trigeminal neuralgia and epilepsy", "bucket": 0 }
 ]
}
:::

### Small signals: the neuron weighs its evidence
A spike is a decision. Before it come many small voltage changes, the [[graded potentials = small voltage changes that vary in size with the input and fade with distance]].

- An [[EPSP = a small push towards firing, usually from sodium entering]] (excitatory postsynaptic potential) pushes towards firing. Glutamate usually does this by letting sodium in.
- An [[IPSP = a small push away from firing, usually from chloride entering or potassium leaving]] (inhibitory postsynaptic potential) holds the cell back. GABA and glycine do this.

These changes fade as they travel, and they can be any size. One of them alone almost never makes a neuron fire.

### How small signals add up
They add up in two ways. In [[spatial summation = signals from many synapses at the same moment adding together]], many synapses speak at once. In [[temporal summation = quick repeated signals from one synapse adding together before each fades]], one synapse speaks again and again before its last word has faded. Ten friends each asking you once, or one friend asking ten times.

A brake close to the cell body can cancel a push from far out on a dendrite. This is *shunting inhibition*. So the place of a synapse matters as well as its strength.

:::widget compare
{
 "title": "Graded potential versus action potential",
 "a": {
  "label": "Graded (postsynaptic) potential",
  "points": ["Size varies with input", "Can depolarise (EPSP) or hyperpolarise (IPSP)", "Fades with distance", "Can summate in space and time", "No refractory period"],
  "summary": "The neuron's way of weighing evidence."
 },
 "b": {
  "label": "Action potential",
  "points": ["All-or-none, fixed size", "Always depolarising", "Travels without fading", "Cannot summate", "Has refractory periods"],
  "summary": "The neuron's decision, sent down the axon."
 },
 "caption": "A neuron is a calculator: graded potentials are the sums, the spike is the answer."
}
:::

### Potassium and the heart: Pooja's story
The heart uses the same electricity as the brain. When potassium leaves the body, by vomiting, water tablets or laxatives, the resting voltage of heart cells shifts and the rhythm can fail.

:::widget decide
{
 "scene": "Pooja, 21, a hostel student in Pune with bulimia nervosa, vomits several times a day. She comes to the counselling centre with weakness, cramps and palpitations, and asks only for help with her mood.",
 "ask": "Knowing how potassium sets the resting potential, what is the priority?",
 "choices": [
  { "label": "Start weekly therapy for mood and review in a month", "verdict": "harm", "outcome": "She collapses with an irregular heart rhythm a week later.", "why": "Repeated vomiting lowers blood potassium. Low potassium hyperpolarises muscle and nerve and disturbs the heart's rhythm, which can be fatal." },
  { "label": "Arrange same-day medical review with blood potassium and an ECG, then plan eating-disorder treatment", "verdict": "best", "outcome": "Her potassium is 2.6 mM. It is corrected safely, and she begins CBT for bulimia with medical monitoring.", "why": "Purging-related hypokalaemia is common and dangerous; the body comes first, then therapy." },
  { "label": "Advise bananas and coconut water and continue counselling", "verdict": "harm", "outcome": "Her symptoms ease a little, but her low potassium is missed and her heart stays at risk.", "why": "Diet alone is not enough when symptoms suggest significant hypokalaemia; she needs a blood test and medical care." }
 ]
}
:::

:::safety Vomiting, laxatives and starvation
Anyone who vomits often, uses laxatives or eats very little needs a blood test for potassium and an [[ECG = a tracing of the heart's electrical activity]]. Weakness, cramps, fainting or palpitations mean the same day. Restarting food after long starvation also needs medical supervision. The body's salts can fall suddenly in the first days, a danger called [[refeeding syndrome = a dangerous fall in blood salts when feeding restarts after starvation]].
:::

More on this in [[treating eating disorders -> more-disorders/3.1]].

:::deeper Low calcium, single channels and heat in MS
Low **calcium** outside the cell makes sodium channels too ready to open. The person may have tingling lips and cramps, and sometimes anxiety, irritability or psychosis. A blood test finds it.

Hodgkin and Huxley's model has separate gates for opening and for inactivation. Decades later, Neher and Sakmann recorded a single channel clicking open and shut.

In multiple sclerosis, a hot bath can make vision or strength worse for a while. Heat makes a half-stripped axon fail. This is *Uhthoff's phenomenon*, and it passes as the body cools.
:::

:::recall
1. What does the sodium-potassium pump move per ATP? || 3 sodium out and 2 potassium in.
2. What does the Nernst equation give, and what does the Goldman equation give? || Nernst: the equilibrium potential for one ion. Goldman: the actual membrane potential as a permeability-weighted average of several ions.
3. Why is the resting potential close to potassium's equilibrium potential? || At rest the membrane is far more permeable to potassium through leak channels.
4. Where does the action potential usually start? || At the axon initial segment (axon hillock region), which has the most voltage-gated sodium channels.
5. What causes the absolute refractory period? || Inactivation of voltage-gated sodium channels.
6. Distinguish spatial and temporal summation. || Spatial: many synapses at once. Temporal: repeated input from one synapse in quick succession.
7. Why does tetrodotoxin abolish spikes but not the resting potential? || It blocks voltage-gated sodium channels; rest depends mainly on potassium leak channels.
:::

:::mcq
Q: The rising phase of the action potential is caused mainly by:
- Potassium leaving the cell through leak channels
- *Sodium entering through voltage-gated channels
- Chloride entering through GABA-A channels
- The sodium-potassium pump pushing sodium inwards
> Sodium entering through voltage-gated channels makes the line rise, and each opened channel helps to open more. Potassium leaving makes it fall again. Chloride through GABA-A channels holds the cell back. The pump works slowly in the background and makes no spike.

Q: During the relative refractory period a neuron:
- Cannot fire, whatever the strength of the stimulus
- *Can fire, but only to a stronger than usual stimulus
- Fires spontaneously, without any stimulus at all
- Has a reversed resting potential, positive inside
> In the relative period some potassium channels are still open, so a stronger than usual push is needed. "Cannot fire, whatever the strength of the stimulus" describes the absolute period. The neuron does not fire spontaneously then; it is harder to fire. The resting potential is slightly lower for a moment, not reversed.

Q: Read the assertion and reason. Assertion (A): Action potentials normally travel in one direction along an axon. Reason (R): The membrane just behind the spike is in its refractory period.
- *Both A and R are true, and R is the correct explanation of A
- Both A and R are true, but R is not the correct explanation of A
- A is true, but R is false
- A is false, but R is true
> Both statements are true, and the second explains the first. Just behind the spike the sodium channels are inactivated, so the spike cannot turn back and must move forward.

Q: In a neuron, the Goldman equation predicts the resting potential as:
- The equilibrium potential of sodium alone, since sodium starts the spike
- *A weighted average of ion equilibrium potentials, weighted by permeability
- The sum of all ion concentrations on the two sides of the membrane
- Zero, because the positive and negative charges balance across the membrane
> The Goldman equation gives an average of the balance points, weighted by how easily each ion crosses. The equilibrium potential of sodium alone would be about plus 60, which is far from rest. Adding up concentrations gives no voltage. The answer is not zero, because the charges are not equal on the two sides of the wall.

Q: Which fibres carry the dull, burning "second pain" after a stubbed toe?
- A-alpha
- A-beta
- A-delta
- *C fibres
> C fibres have no myelin and carry the slow, burning ache at about 1 metre a second. A-alpha fibres carry orders to muscles. A-beta fibres carry touch. A-delta fibres carry the sharp first pain.
:::

## 2.2 The synapse in depth: release, recycling and toxins [core][beginner]
You know the five steps: make, store, release, bind, stop. Now look closely at the machinery. Poisons, immune illnesses and several medicines each break one particular part. If you know the part, you can predict what the person will look like, and often what will help.

### Two kinds of synapse
Most synapses are chemical. A few are electrical: the two cells are joined by tiny tunnels called [[gap junctions = tiny tunnels, made of connexin proteins, that join two cells directly]], and the current simply flows through. Compare what each gains and gives up.

{compare}
| | Chemical | Electrical |
|---|---|---|
| Gap | 20 to 40 nanometres | About 3 nanometres |
| How it crosses | A messenger binds receptors | Ions flow through gap junctions |
| Delay | 0.5 to 2 milliseconds | Almost none |
| Direction | One way | Usually both ways |
| Can it learn? | Yes, it can strengthen or weaken | Very little |

A nanometre is a millionth of a millimetre. Electrical synapses suit cells that must act together: heart muscle, some brainstem groups, parts of the eye. Chemical synapses are slower but can amplify, turn a go into a stop, and change with use. Learning needs the slow kind.

### From frog hearts to single gates
How did anyone find out? For years experts argued over whether the brain is one continuous net or many separate cells. **Santiago Ramón y Cajal** said separate cells, the [[neuron doctrine = the idea that the nervous system is made of separate cells, not one continuous net]]. **Camillo Golgi** said a net. They shared the Nobel Prize in 1906, and Cajal was right.

In 1921 **Otto Loewi** kept two frog hearts beating in fluid. He stimulated the vagus nerve of the first, and it slowed. Then he moved its fluid to the second heart, and that slowed too. So the nerve had released a **chemical**. It was acetylcholine.

:::widget timeline
{
 "prompt": "Put these discoveries about nerve signalling in order.",
 "events": [
  { "label": "Galvani makes frog legs twitch with electricity", "when": "1790s" },
  { "label": "Helmholtz measures the speed of a nerve signal", "when": "1850" },
  { "label": "Sherrington names the synapse", "when": "1897" },
  { "label": "Loewi's frog hearts show chemical transmission", "when": "1921" },
  { "label": "Berger records the human EEG", "when": "1929" },
  { "label": "Hodgkin and Huxley explain the action potential", "when": "1952" },
  { "label": "Katz shows transmitter is released in packets (quanta)", "when": "1950s" },
  { "label": "Neher and Sakmann record single ion channels", "when": "1976" }
 ],
 "why": "Electricity first, then the gap, then the chemistry, then the molecules: each step needed a new tool."
}
:::

### Fire a synapse, then break it
Watch one whole message before you meet the names of the parts. Fire the nerve ending and follow four events in order: calcium enters, a bubble opens, the messenger binds, the pump takes it back. Then add a drug and fire again. Ask each time which of the four events has changed, and whether the next cell heard more of the message or less.

:::widget synapse3d
{"title":"Fire a synapse, then break it","transmitter":"dopamine"}
:::

### Making and loading the bubbles
Small messengers are made in the nerve ending itself. Protein-like messengers, the [[neuropeptides = messengers made of short chains of amino acids, which act slowly and for longer]], are made in the cell body and shipped down the axon.

Then a pump loads the messenger into vesicles. The pump called [[VMAT2 = the pump that loads dopamine, noradrenaline, serotonin and histamine into vesicles]] loads dopamine, noradrenaline, serotonin and histamine. Other pumps load acetylcholine, glutamate and GABA.

**Reserpine**, an old blood pressure medicine, blocks this loading pump. The bubbles run empty, and some people who took it became depressed. In the 1950s this was one of the first hints that these messengers matter for mood. It started [[the monoamine idea of depression -> depression/2.1]].

:::safety Medicines that empty the bubbles
**Tetrabenazine** and its newer relatives block the same pump. They calm chorea and tardive dyskinesia, two kinds of unwanted movement. They can bring on depression and suicidal thoughts. Ask about mood and about thoughts of dying before they are started and at every visit.
:::

### Release in under a millisecond
1. **Dock.** Vesicles are tied to the release point, the *active zone*, by three [[SNARE proteins = three proteins that tie a vesicle to the wall and pull it open]]. One sits on the vesicle: **synaptobrevin**, also called VAMP. Two sit on the wall: **syntaxin** and **SNAP-25**.
2. **Calcium enters.** The spike opens calcium channels right beside the vesicle.
3. **Fuse.** Calcium grips a sensor called [[synaptotagmin = the protein on a vesicle that senses calcium and sets off release]]. The three SNAREs twist tight, like wringing a wet cloth, and the vesicle opens.
4. **Recycle.** The empty bubble is pulled back in, refilled and used again.

**Bernard Katz** showed that the messenger comes in fixed packets, one per vesicle. Each packet is a [[quantum = the fixed amount of messenger held in one vesicle]]. Even at rest, a single bubble opens now and then.

:::widget link
{"figure":"synapse","title":"The synapse, looking at the sending side","note":"Look only at the sending side this time: the vesicle, the place where it fuses and the calcium channel beside it.","with":{"focus":["vesicle","fusion","cachannel"]}}
:::

### The cycle, and what stops it
The same bubble is used again and again, so it helps to picture a wheel. Turn it one step at a time. At each step ask what would happen to the message if that step failed: would there be nothing in the bubble, nothing released, or nothing left for next time?

:::widget flow
{
 "title": "The vesicle cycle",
 "layout": "cycle",
 "nodes": [
  { "id": "f", "label": "Fill", "detail": "Transporters such as VMAT2 load transmitter into the vesicle. Reserpine and tetrabenazine block VMAT." },
  { "id": "d", "label": "Dock and prime", "detail": "SNARE proteins tether the vesicle at the active zone." },
  { "id": "c", "label": "Calcium enters", "detail": "The spike opens voltage-gated calcium channels. Pregabalin and gabapentin reduce calcium entry." },
  { "id": "x", "label": "Fuse and release", "detail": "Synaptotagmin senses calcium; SNAREs zip; transmitter pours out. Botulinum toxin cuts SNAREs." },
  { "id": "e", "label": "Retrieve and recycle", "detail": "The vesicle membrane is pulled back by endocytosis and refilled." }
 ],
 "caption": "Each step is a target for a toxin or a medicine."
}
:::

### Toxins on the sending side
Nerve and muscle meet at the [[neuromuscular junction = the synapse where a nerve tells a muscle to contract]]. The messenger there is acetylcholine, and this is where most of these poisons act.

:::widget figure
{"id": "nmj"}
:::

{rows}
| Agent | What it breaks | What you see |
|---|---|---|
| **Botulinum toxin** | Cuts SNAREs; no acetylcholine is released | Floppy paralysis. Tiny doses treat spasm and migraine |
| **Tetanus toxin** | Cuts synaptobrevin in the **brake** cells of the cord | Lockjaw, rigid spasms |
| **Black widow venom** | Forces a flood of acetylcholine, then none is left | Cramps and pain, then weakness |
| **Lambert-Eaton syndrome** | Antibodies against calcium channels | Weakness that eases briefly with use |

Botulinum and tetanus toxin cut the same kind of protein, yet one gives floppy muscles and the other gives rigid ones. The place explains it. Botulinum silences the nerve to the muscle. Tetanus silences the cells that hold that nerve back.

### Toxins on the receiving side
{rows}
| Agent | What it breaks | What you see |
|---|---|---|
| **Curare** | Blocks acetylcholine receptors on muscle | Paralysis. Its modern relatives relax muscles in ECT |
| **Myasthenia gravis** | Antibodies against the same receptors | Weakness that grows with use |
| **Strychnine** | Blocks glycine receptors, the brake of the cord | Convulsions with a clear mind |
| **Organophosphate pesticides** | Block the enzyme that clears acetylcholine | Too much acetylcholine everywhere |

Pesticide poisoning is a medical emergency, and in rural India it is a common one. How it looks and what to do comes in [[the section on acetylcholine -> brain/2.4]].

:::widget sort
{
 "prompt": "Which step of synaptic transmission does each one break?",
 "buckets": ["Loading vesicles", "Release (fusion or calcium)", "Receptor", "Breakdown"],
 "items": [
  { "text": "Reserpine", "bucket": 0, "why": "Blocking VMAT empties monoamine stores. Its link with depression in the 1950s helped start the monoamine hypothesis." },
  { "text": "Botulinum toxin", "bucket": 1 },
  { "text": "Lambert-Eaton antibodies", "bucket": 1 },
  { "text": "Curare", "bucket": 2 },
  { "text": "Myasthenia gravis antibodies", "bucket": 2 },
  { "text": "An organophosphate pesticide", "bucket": 3 },
  { "text": "Tetrabenazine for chorea", "bucket": 0 },
  { "text": "Strychnine", "bucket": 2 }
 ]
}
:::

### Weakness that comes and goes
Two of these illnesses are sometimes mistaken for a psychological problem, because the weakness changes from hour to hour. A woman whose eyelids droop by evening and whose voice fades on a long phone call may be told, "It is just tension."

:::widget compare
{
 "title": "Two causes of weakness at the nerve-muscle junction",
 "a": {
  "label": "Myasthenia gravis",
  "points": ["Antibodies against muscle acetylcholine receptors", "Weakness worse with repeated use and by evening", "Droopy eyelids, double vision, swallowing trouble", "Improves with acetylcholinesterase inhibitors", "Linked to the thymus gland"],
  "summary": "The receiving side is damaged."
 },
 "b": {
  "label": "Lambert-Eaton syndrome",
  "points": ["Antibodies against presynaptic calcium channels", "Strength improves briefly with repeated effort", "Leg weakness, dry mouth, reduced reflexes", "Often with small-cell lung cancer", "Less transmitter released per spike"],
  "summary": "The sending side is damaged."
 },
 "caption": "Myasthenia is sometimes misread as 'hysterical' weakness because it fluctuates. Fatigable weakness with droopy eyelids needs a neurological opinion."
}
:::

:::safety Weakness that grows with use is not "hysteria"
Drooping eyelids, double vision, trouble swallowing or a voice that fades with use need a neurologist. Trouble breathing or swallowing means hospital now. Tell the doctor about every medicine, because some common ones make myasthenia worse.
:::

### How each signal is switched off
The off switch differs by messenger, and medicines aim at it.

{rows}
| Messenger | Main way it is stopped |
|---|---|
| **Acetylcholine** | Cut up in the gap by the enzyme [[acetylcholinesterase = the enzyme in the gap that breaks down acetylcholine]] |
| **Dopamine, noradrenaline, serotonin** | Taken back by their own pumps (DAT, NET, SERT), then broken down inside by the enzyme MAO |
| **Glutamate** | Taken up mainly by astrocytes and recycled |
| **GABA** | Taken back by pumps, then broken down |
| **Neuropeptides** | No pump. Enzymes called *peptidases* slowly cut them up |

Cocaine blocks DAT, the dopamine pump. Amphetamine makes it run backwards. Both leave a flood of dopamine in the gap. Peptides have no pump, so they last longer and spread further.

### Rules about who releases what
**Dale's principle** says that a neuron releases the same messenger, or the same set of messengers, at all its endings. The words "set of" matter. One neuron can release a small messenger **and** a peptide, which is called [[co-transmission = one neuron releasing two or more messengers, often a small one and a peptide]]. The peptide usually needs fast firing.

Neurons also listen to themselves:

- An [[autoreceptor = a receptor on the sending neuron that senses its own messenger and usually slows release]] senses the neuron's **own** messenger and usually works as a brake. Examples are D2 on dopamine neurons and 5-HT1A on serotonin neurons.
- A **heteroreceptor** senses a neighbour's messenger.

Think of a speaker who hears their own voice in the microphone and lowers it. This brake helps explain [[why antidepressants take weeks -> antidepressants/1.2]].

:::deeper When is a chemical a neurotransmitter?
Five tests. It is made in the sending neuron. It is stored and released when calcium enters. It acts on receptors on the next cell. Giving it from outside copies the effect. There is a way to remove it. Gases and endocannabinoids fail the storage test, so the old definition had to be loosened.

Release is also less certain than pictures suggest. At many brain synapses a spike releases a vesicle only one to five times in ten. That uncertainty is useful: raising or lowering the chance is one way a synapse learns.
:::

:::recall
1. Name the three SNARE proteins and where each sits. || Synaptobrevin (VAMP) on the vesicle; syntaxin and SNAP-25 on the presynaptic membrane.
2. What is the calcium sensor for fast release? || Synaptotagmin.
3. How do electrical synapses differ from chemical ones? || Gap junctions of connexins; almost no delay; usually bidirectional; little capacity to amplify, invert or learn.
4. What did Loewi's experiment show? || Chemical transmission: a substance from the stimulated vagus (acetylcholine) slowed a second heart.
5. What is Dale's principle in its modern form? || A neuron releases the same transmitter or set of co-transmitters at all its terminals.
6. Contrast myasthenia gravis and Lambert-Eaton syndrome. || MG: antibodies to postsynaptic nicotinic receptors, fatigable weakness. LEMS: antibodies to presynaptic calcium channels, strength improves briefly with use, often small-cell lung cancer.
7. How are neuropeptides inactivated? || By peptidases; there is no reuptake.
:::

:::mcq
Q: Tetanus toxin causes rigid spasms, while botulinum toxin causes floppy paralysis, because tetanus toxin mainly blocks release from:
- Motor neurons ending on skeletal muscle
- *Inhibitory interneurons in the spinal cord
- Sensory neurons that begin in the skin
- Dopamine neurons of the substantia nigra
> Tetanus toxin silences the inhibitory interneurons of the cord, so motor neurons lose their brake and fire without control. Blocking the motor neurons to muscle is what botulinum does, and it makes muscles floppy. Sensory neurons in the skin would give numbness. Dopamine neurons are not its target.

Q: Match the agent with its action. Which pair is correct?
- Curare: blocks acetylcholinesterase
- *Strychnine: blocks glycine receptors
- Reserpine: blocks dopamine D2 receptors
- Botulinum toxin: blocks GABA-A receptors
> Strychnine blocks glycine receptors, the brake of the spinal cord. Curare blocks acetylcholine receptors on muscle, not acetylcholinesterase. Reserpine stops vesicles being loaded and does not block D2 receptors. Botulinum toxin cuts SNARE proteins and has nothing to do with GABA-A receptors.

Q: The main way dopamine's action in the striatum is ended is:
- Breakdown by acetylcholinesterase
- *Reuptake by the dopamine transporter
- Diffusion into the blood
- Uptake into the vesicle by synaptobrevin
> Dopamine is taken back by its transporter, DAT, which is the pump cocaine blocks. Acetylcholinesterase breaks down acetylcholine only. Diffusion into the blood removes little. Synaptobrevin ties vesicles to the wall and does not take anything up.

Q: A woman's eyelids droop and her speech fades as the day goes on; she recovers after rest. The most likely mechanism is:
- *Antibodies against muscle nicotinic receptors
- Antibodies against brain NMDA receptors
- Loss of dopamine neurons in the midbrain
- Damage to cerebellar Purkinje cells
> Weakness that grows with use and recovers with rest fits antibodies against muscle nicotinic receptors: myasthenia gravis. Antibodies against NMDA receptors cause psychosis, seizures and confusion. Loss of dopamine neurons gives slowness, stiffness and tremor. Purkinje cell damage gives clumsy, unsteady movement.
:::

`;

export const begTransmitters = String.raw`
## 2.4 Glutamate, GABA, glycine and acetylcholine [core][beginner]
The family table gave you one line for each messenger. Now take four of them slowly. For each, follow one messenger through its life: how it is made, where it works, what it binds, how it stops, and what goes wrong in a person.

### Glutamate: the main accelerator
Glutamate carries the go signal at most synapses of the brain. The big triangular cells of the cortex, the [[pyramidal cells = the large triangular neurons of the cortex that send glutamate signals over long distances]], send it.

It is never wasted. After use, astrocytes pick it up, turn it into harmless **glutamine** (enzyme: glutamine synthetase) and hand it back. The neuron turns it into glutamate again (enzyme: glutaminase). This loop is the [[glutamate-glutamine cycle = the loop in which astrocytes recycle used glutamate and return it to neurons]]. Think of steel tiffin boxes that go home empty and come back full.

Clearing it fast matters, because glutamate left lying in the gap is poisonous to cells.

:::widget figure
{"id": "neuron-types", "focus": ["pyramidal"]}
:::

### AMPA and NMDA: the gate and the double lock
Glutamate has three gate-type receptors: **AMPA**, **NMDA** and a smaller one called **kainate**.

- **AMPA** is the everyday gate. Glutamate binds, sodium enters, the cell moves towards firing.
- **NMDA** is a gate with a guard. A [[magnesium = a mineral that plugs the NMDA gate until the cell is active]] plug blocks it.

NMDA opens only when three things happen together:

1. glutamate binds,
2. a helper binds, either [[glycine = a small messenger that is a brake in the spinal cord and a helper at the NMDA gate]] or D-serine,
3. the cell is already active enough to push the magnesium out.

So NMDA notices when two things happen **at the same time**. That makes it the gate for learning. When it opens, calcium enters and tells the cell to strengthen that connection. It is [[how learning changes a synapse -> brain/5.3]].

:::widget figure
{"id": "nmda-receptor"}
:::

### Too much go: cells die of excitement
In a stroke or a very long seizure, glutamate floods out and stays. NMDA gates stand open, calcium pours in and switches on enzymes that digest the cell. This is [[excitotoxicity = nerve cells dying because too much glutamate lets in too much calcium]].

This is one reason a seizure that lasts more than **5 minutes** is an emergency. Call 112, keep the person on their side, and put nothing in the mouth.

Glutamate also has slow receptors, eight of them, called *metabotropic* glutamate receptors (mGluR1 to 8). Some excite, and most of the others turn release down.

:::deeper NMDA receptors in illness and in learning
An NMDA receptor is built from four parts: two called GluN1, and two others, often GluN2. In **anti-NMDA receptor encephalitis** the immune system attacks GluN1. The first signs can be psychosis, so it is a diagnosis not to miss.

Receptors rich in the part called GluN2B are common early in life. Mice bred to have more of it learned faster. Outside the synapse, the same kind seems to carry more of the harmful, excitotoxic signal. So "more NMDA" is not simply good or bad: place and timing decide.
:::

### GABA: the main brake
GABA is made from glutamate, in one step, by an enzyme called [[GAD = glutamic acid decarboxylase, the enzyme that turns glutamate into GABA]]. The brain makes its brake out of its accelerator. GAD needs **vitamin B6**. After use, GABA is pumped back and broken down by [[GABA transaminase = the enzyme that breaks GABA down]].

Small local neurons everywhere use GABA. So do two large outputs: the striatum, and the Purkinje cells of the cerebellum.

It has two receptors:

- **GABA-A** is a gate for **chloride**. Chloride is negative, so when it enters, the cell moves away from firing.
- **GABA-B** is a slow switch that lets potassium out and reduces release. **Baclofen**, for muscle spasm, acts here.

Too little GABA activity shows as anxiety, poor sleep and seizures. The dangerous phase of alcohol or benzodiazepine withdrawal is exactly this.

### One gate, many doors
The GABA-A gate is built from five parts around a central hole. Apart from the place where GABA fits, it has separate places for benzodiazepines, barbiturates, the body's own calming steroids, alcohol and anaesthetics.

All of these press the same brake through different doors. That is why their effects add up, and why mixing them can stop breathing.

:::widget layers
{
 "title": "The GABA-A receptor: one channel, many doors",
 "shape": "stack",
 "layers": [
  { "label": "GABA site", "detail": "Between alpha and beta subunits. GABA itself opens the chloride channel." },
  { "label": "Benzodiazepine site", "detail": "Between alpha and gamma subunits. Diazepam, lorazepam, clonazepam, and the Z-drugs (zolpidem prefers alpha-1). Flumazenil blocks it." },
  { "label": "Barbiturate site", "detail": "Prolongs opening; at high doses opens the channel without GABA, so overdose is more lethal." },
  { "label": "Neurosteroid site", "detail": "Allopregnanolone, brexanolone, zuranolone. Also acts on receptors outside synapses." },
  { "label": "Alcohol and anaesthetics", "detail": "Alcohol, propofol and some anaesthetic gases also enhance GABA-A, which is why combinations are so dangerous." }
 ],
 "caption": "Different subunits do different jobs: alpha-1 is linked to sedation and amnesia, alpha-2 and alpha-3 to calming anxiety and muscle relaxation, alpha-5 to memory."
}
:::

### More often, or for longer?
Two groups of medicines act on this gate, and the difference between them saves lives.

- [[Benzodiazepines = calming medicines such as diazepam and lorazepam that help GABA open its gate more often]] make the gate open **more often**. They need GABA to be there. So there is a ceiling to what they can do alone.
- [[Barbiturates = older sedative medicines that hold the GABA gate open longer and are dangerous in overdose]] make each opening last **longer**. At high doses they open the gate **without** GABA. There is no ceiling, so an overdose can stop breathing.

This is why benzodiazepines replaced barbiturates. "Safer" does not mean safe: with alcohol or opioids, a benzodiazepine can kill too, and stopping one suddenly after long use can cause seizures. See [[stopping them safely -> stabilisers/2.4]].

:::widget figure
{"id": "benzo-gabaa"}
:::

### Three drugs, one door, three results
**Diazepam** calms. **Flumazenil** sits in the same place, does nothing itself and blocks diazepam, so it can reverse a benzodiazepine overdose in hospital. It is used with care, because in a person who depends on benzodiazepines it can bring on a seizure. A third kind of chemical does the opposite of diazepam and causes anxiety.

Same door, three results. The door does not decide the effect. The key does.

:::widget receptor
{
 "receptor": "GABA-A benzodiazepine site",
 "caption": "At the benzodiazepine site, diazepam boosts GABA's effect (shown as the agonist), flumazenil sits in the site with no effect of its own and reverses an overdose (the antagonist), and experimental 'inverse agonists' at this site cause anxiety and even seizures. One site, three kinds of drug, three opposite results."
}
:::

### Glycine: the brake of the spinal cord
In the **spinal cord and brainstem**, glycine is the main brake. It opens its own chloride gate. The poison **strychnine** blocks it: muscles contract together, the back arches, and the mind stays clear.

In the brain glycine has a second job, almost the reverse. It is the helper that lets the NMDA gate open. Because of this, raising glycine or D-serine has been tried in schizophrenia, with mixed results so far.

### Acetylcholine: made, used and cut
Acetylcholine was the first messenger discovered, in Loewi's frog hearts. It is made from [[choline = a nutrient, found in eggs and soya among other foods, used to make acetylcholine]] by the enzyme **choline acetyltransferase (ChAT)**. The supply of choline sets the speed.

It is stopped in an unusual way. Most messengers are pumped back. Acetylcholine is cut in the gap itself, within about a millisecond, by **acetylcholinesterase**. Donepezil, a medicine for Alzheimer's disease, slows that enzyme, so what is left lasts longer.

Outside the brain, acetylcholine makes every voluntary muscle move and runs the rest and digest nerves.

### Three sources in the brain
Three groups of cells send acetylcholine through the brain.

- The **nucleus basalis of Meynert** sends it to the whole cortex: attention and learning.
- The **medial septum**, with the diagonal band beside it, sends it to the hippocampus: memory.
- The **pedunculopontine** and **laterodorsal tegmental** nuclei, in the brainstem, send it to the thalamus. They help to switch on dreaming sleep.

The first of these is lost early in Alzheimer's disease. That is why medicines that protect acetylcholine help a little with memory and attention. They ease symptoms and do not stop the illness. More in [[medicines for dementia -> neurocognitive/3.2]].

:::widget figure
{"id": "cholinergic-projections"}
:::

### Nicotinic and muscarinic
Acetylcholine has one fast receptor and one slow family, each named after a plant or mushroom chemical that fits it.

:::widget compare
{
 "title": "Nicotinic and muscarinic receptors",
 "a": {
  "label": "Nicotinic",
  "points": ["Ion channel (fast)", "Muscle, autonomic ganglia, brain", "Activated by nicotine", "Blocked by curare and muscle relaxants", "Attacked in myasthenia gravis"],
  "summary": "Fast switches for muscle and ganglia."
 },
 "b": {
  "label": "Muscarinic",
  "points": ["G-protein receptor (slow), M1 to M5", "Heart, glands, gut, eye, brain", "Activated by muscarine (a mushroom toxin)", "Blocked by atropine, trihexyphenidyl, many older medicines", "Blockade gives dry mouth, constipation, confusion"],
  "summary": "Slow switches for organs and memory."
 },
 "caption": "Anticholinergic side effects almost always mean muscarinic blockade."
}
:::

The slow family has five members. **M1, M3 and M5** excite the cell, through a G-protein called *Gq*. **M2 and M4** quieten it, through *Gi*. M1 helps memory, M2 slows the heart, M3 drives glands and gut. M4 is one target of xanomeline, the newest kind of antipsychotic.

Among nicotinic receptors, the brain type called **alpha-4 beta-2** is the one that hooks smokers. **Varenicline**, a medicine for stopping smoking, turns it partly on. That eases craving and spoils the reward of a cigarette.

### The medicine that muddles an older person
Block the muscarinic receptors and memory suffers. **Trihexyphenidyl** is given for stiffness caused by antipsychotics. It is useful when needed, but it should not be added routinely "just in case". In older people, medicines that block acetylcholine raise the risk of confusion, falls and constipation, and several small blockers add up.

Add up the whole list, including cough syrups and allergy tablets bought without a prescription. Then sort these medicines by the messenger they act on.

:::widget sort
{
 "prompt": "Which system does each medicine mainly act on?",
 "buckets": ["Glutamate", "GABA", "Acetylcholine"],
 "items": [
  { "text": "Memantine in Alzheimer's disease", "bucket": 0, "why": "A low-affinity NMDA blocker that may damp excitotoxic background activity." },
  { "text": "Donepezil", "bucket": 2 },
  { "text": "Baclofen for spasticity and in some alcohol use disorder", "bucket": 1 },
  { "text": "Ketamine and esketamine", "bucket": 0 },
  { "text": "Varenicline for quitting smoking", "bucket": 2 },
  { "text": "Zolpidem for insomnia", "bucket": 1 },
  { "text": "Acamprosate for alcohol relapse prevention", "bucket": 0, "why": "Thought to damp the glutamate overactivity of protracted alcohol withdrawal." },
  { "text": "Trihexyphenidyl for antipsychotic stiffness", "bucket": 2 },
  { "text": "Vigabatrin (blocks GABA breakdown)", "bucket": 1 }
 ]
}
:::

### Too much acetylcholine: pesticide poisoning
Organophosphate pesticides block acetylcholinesterase. Acetylcholine piles up at every synapse that uses it.

- **Muscarinic signs**: drooling, tears, sweating, wheezing with a wet chest, vomiting, loose stools, tiny pupils, slow pulse.
- **Nicotinic signs**: twitching, then weak muscles, including the muscles of breathing.

:::safety What to do
Call 112 and get the person to a hospital, even if they look well: they can worsen over hours. Do not make them vomit. Wear gloves, take off soaked clothes and wash the skin, because the poison also enters through skin. Hospital treatment is atropine, repeated until the chest is dry and the pulse is good, with oxygen and support for breathing.
:::

When it was a suicide attempt, the body comes first and the person comes straight after. Nobody goes home without a careful [[talk about safety -> suicide/2.3]].

### Sukhdev in the emergency room
:::widget decide
{
 "scene": "Sukhdev, 45, a farmer from a village near Bathinda, is brought to the emergency department after drinking a pesticide following a crop loss. He is sweating, drooling, has tiny pupils, a slow pulse, wheezing and twitching muscles.",
 "ask": "What is the mechanism and the immediate treatment?",
 "choices": [
  { "label": "Organophosphate blocks acetylcholinesterase; give atropine repeatedly until the chest is dry and the pulse is adequate, with oxygen and airway care; assess suicide risk once he is safe", "verdict": "best", "outcome": "He survives intensive care. The psychiatry team sees him before discharge and works with the family on debt stress, safe storage of pesticides and follow-up.", "why": "Excess acetylcholine at muscarinic sites (secretions, slow heart, small pupils) and nicotinic sites (twitching, weakness). Atropine blocks the muscarinic effects that kill through the lungs." },
  { "label": "Give a benzodiazepine to calm him and observe", "verdict": "harm", "outcome": "He stops breathing as secretions fill his lungs.", "why": "Sedation does not treat cholinergic crisis. This is a medical emergency first." },
  { "label": "Refer straight to psychiatry because it was a suicide attempt", "verdict": "harm", "outcome": "Valuable minutes are lost.", "why": "Medical stabilisation comes first; the psychiatric assessment follows and matters greatly." }
 ]
}
:::

What the family does next matters. Keeping pesticides locked away, or out of the house, saves lives, because many crises pass within hours.

### Three pairs students mix up
:::trap Three classic confusions
- **GAD** makes GABA from glutamate; **GABA-T** breaks it down. Do not swap them.
- **Benzodiazepines** increase **frequency** of chloride channel opening; **barbiturates** increase **duration**.
- **Acetylcholine** is broken down **in the cleft**, by an enzyme; monoamines are mostly cleared by **reuptake**.
:::

One way to keep the last point: acetylcholine is a paper cup, crushed after one use. Dopamine, noradrenaline and serotonin are steel glasses, taken back and washed.

:::deeper Why GABA excites a newborn brain
In very young neurons there is more chloride inside than later. When the GABA-A gate opens, chloride flows **out**, and the cell is excited, not calmed. As the brain matures, a different chloride pump takes over and GABA becomes a brake. This helps explain why some seizure medicines work poorly in newborn babies.

Some GABA-A gates sit outside the synapse and give a steady, low hum of braking. They respond strongly to the body's calming steroids, made in large amounts in pregnancy. The sudden fall after birth led to a new kind of medicine for depression after childbirth.
:::

:::recall
1. Describe the glutamate-glutamine cycle. || Neurons release glutamate; astrocytes take it up and convert it to glutamine (glutamine synthetase); glutamine returns to neurons and is converted to glutamate (glutaminase).
2. What three conditions open the NMDA receptor? || Glutamate binding, a co-agonist (glycine or D-serine), and depolarisation to expel the magnesium block.
3. Which enzyme makes GABA, and what vitamin does it need? || Glutamic acid decarboxylase (GAD); vitamin B6.
4. How do benzodiazepines and barbiturates differ at GABA-A? || Benzodiazepines increase the frequency of opening and need GABA; barbiturates increase duration and at high doses open the channel directly.
5. Where is glycine the main inhibitory transmitter, and what blocks it? || Spinal cord and brainstem; strychnine.
6. Name the brain's three main cholinergic sources. || Nucleus basalis of Meynert, medial septum and diagonal band, pedunculopontine and laterodorsal tegmental nuclei.
7. Which muscarinic receptors are Gq and which Gi? || M1, M3, M5 are Gq; M2 and M4 are Gi.
:::

:::mcq
Q: Glutamate-induced neuronal death after a stroke is mainly due to:
- Excess chloride entry through GABA-A receptors
- *Excess calcium entry, largely through NMDA receptors
- Loss of potassium leak channels
- Blocked acetylcholinesterase at the synapses
> Glutamate holds NMDA gates open, calcium floods in and switches on enzymes that destroy the cell. Chloride through GABA-A receptors calms a cell and does not kill it. Losing potassium leak channels is not what a stroke does. Blocked acetylcholinesterase is pesticide poisoning.

Q: Flumazenil reverses a benzodiazepine overdose because it is:
- An agonist at the GABA binding site of the GABA-A receptor
- *An antagonist at the benzodiazepine site of the GABA-A receptor
- An agonist at the GABA-B receptor of the spinal cord
- An antagonist at the channel of the NMDA receptor
> Flumazenil sits at the benzodiazepine site, does nothing itself and keeps the benzodiazepine out. A GABA-A agonist would deepen the sleep. A GABA-B agonist is baclofen. An NMDA antagonist is ketamine or memantine.

Q: Read the assertion and reason. Assertion (A): Combining alcohol with a barbiturate is more dangerous than combining alcohol with a benzodiazepine. Reason (R): Barbiturates can open the GABA-A channel directly at high doses, whereas benzodiazepines only enhance GABA's own action.
- *Both A and R are true, and R is the correct explanation of A
- Both A and R are true, but R is not the correct explanation of A
- A is true, but R is false
- A is false, but R is true
> Both statements are true, and the second explains the first. A benzodiazepine can only strengthen the GABA that is there, so alone it has a ceiling. A barbiturate can open the gate by itself, so with alcohol there is no ceiling.

Q: Which receptor is a target of varenicline?
- Muscarinic M1 acetylcholine
- *Nicotinic alpha-4 beta-2
- NMDA-type glutamate
- GABA-B (metabotropic)
> Varenicline turns the nicotinic alpha-4 beta-2 receptor partly on, which eases craving. Muscarinic M1 is linked to memory. NMDA is where memantine acts. GABA-B is where baclofen acts.

Q: Small pupils, drooling, slow pulse, wheeze and muscle twitching after drinking a pesticide suggest:
- Anticholinergic (muscarinic receptor blocker) poisoning
- *Organophosphate (acetylcholinesterase inhibitor) poisoning
- Opioid overdose alone, from tablets taken earlier
- Serotonin syndrome from two antidepressants together
> Drooling, tiny pupils, a slow pulse and twitching mean too much acetylcholine, as in organophosphate poisoning. Anticholinergic poisoning is the reverse: dry skin, wide pupils, fast pulse. Opioid overdose gives tiny pupils and slow breathing, but not drooling and twitching. Serotonin syndrome gives wide pupils, a fast pulse and jerky, overactive reflexes.
:::

## 2.5 Monoamines, peptides, cannabis-like messengers and orexin [core][beginner]
Glutamate and GABA carry the traffic. The messengers in this section set the mood of the whole city: awake or drowsy, eager or flat, calm or alarmed. The [[monoamines = dopamine, noradrenaline, adrenaline, serotonin and histamine, small messengers made from single amino acids]] come from a few tiny clusters of cells whose branches reach almost everywhere. After them come slower messengers: peptides, fats and gases.

### One production line, three products
**Dopamine**, **noradrenaline** and **adrenaline** are made on one line. Together they are the [[catecholamines = dopamine, noradrenaline and adrenaline, all made in one chain from tyrosine]]. Each neuron simply stops at a different station.

The line starts with [[tyrosine = an amino acid, a building block of protein, from which dopamine is made]], from food protein. The first enzyme, **tyrosine hydroxylase**, is the slowest. It is the [[rate-limiting step = the slowest step in a chain, which sets the speed of the whole]] for all three. Next come a decarboxylase, dopamine beta-hydroxylase (DBH) and PNMT.

:::widget flow
{
 "title": "From tyrosine to adrenaline",
 "layout": "chain",
 "nodes": [
  { "id": "ph", "label": "Phenylalanine", "detail": "From diet. Phenylalanine hydroxylase turns it into tyrosine; its absence causes phenylketonuria (PKU)." },
  { "id": "ty", "label": "Tyrosine", "detail": "Tyrosine hydroxylase is the rate-limiting step for all catecholamines." },
  { "id": "ld", "label": "L-DOPA", "detail": "Aromatic L-amino acid decarboxylase (DOPA decarboxylase) converts it. Levodopa in Parkinson's disease enters here." },
  { "id": "da", "label": "Dopamine", "detail": "Dopamine neurons stop here. Broken down to homovanillic acid (HVA)." },
  { "id": "na", "label": "Noradrenaline", "detail": "Dopamine beta-hydroxylase acts inside the vesicle. Broken down to MHPG in the brain and VMA in the body." },
  { "id": "ad", "label": "Adrenaline", "detail": "PNMT adds a methyl group, mainly in the adrenal medulla, boosted by cortisol." }
 ],
 "edgeLabels": { "ty>ld": "tyrosine hydroxylase", "ld>da": "decarboxylase", "da>na": "DBH", "na>ad": "PNMT" },
 "caption": "Name the enzyme at each arrow and the breakdown product of each transmitter."
}
:::

Levodopa for Parkinson's disease enters **after** the slow step. That is why it works: it jumps the queue.

### Two enzymes that clear up
Most of these messengers are pumped back first. Then enzymes break them down.

- [[MAO = monoamine oxidase, an enzyme inside cells that breaks down monoamines]] works inside cells. **MAO-A** prefers serotonin and noradrenaline. **MAO-B** prefers dopamine, and the Parkinson's medicines selegiline and rasagiline block it.
- [[COMT = an enzyme outside neurons that breaks down dopamine and noradrenaline]] works outside neurons. It matters most in the **prefrontal cortex**, where there are few dopamine pumps.

MAO-A in the gut also destroys [[tyramine = a substance in aged and fermented foods that can raise blood pressure]], found in aged cheese and some fermented foods.

:::safety MAO inhibitors and food
Someone taking an older MAO inhibitor who eats food rich in tyramine can have a sudden, dangerous rise in blood pressure. A sudden pounding headache on such a medicine means hospital at once. The food and medicine list is in [[MAOIs -> antidepressants/2.4]].
:::

### The footprints they leave
You cannot measure dopamine in a living brain with a simple test. Researchers measure what is left after it is broken down, its [[metabolite = what remains of a substance after the body has broken it down]].

{compare}
| Messenger | Breakdown product |
|---|---|
| Dopamine | **HVA** (homovanillic acid) |
| Noradrenaline | **MHPG** in the brain, **VMA** in urine |
| Serotonin | **5-HIAA** |

One of these is a real clinic test. A man has attacks of pounding headache, sweating, palpitations and very high blood pressure. It looks like panic. But an adrenal tumour called [[phaeochromocytoma = a rare adrenal tumour that releases bursts of adrenaline and noradrenaline]] gives the same picture, and it shows as raised breakdown products in blood or urine. Measure the blood pressure **during** an attack.

### Serotonin: made in the brain, and in the gut
Serotonin is made from [[tryptophan = an amino acid from food from which serotonin is made]]. The slow step is **tryptophan hydroxylase**. At night the [[pineal gland = a tiny gland deep in the brain that makes melatonin at night]] turns serotonin into melatonin.

In the brain, the **raphe nuclei** make it, along the midline of the brainstem. The upper ones send it to the whole forebrain, the lower ones to the spinal cord.

:::widget figure
{"id": "serotonin-projections"}
:::

### Where most of your serotonin lives
:::widget guess
{
 "prompt": "What share of the body's serotonin is found in the gut rather than in the brain?",
 "min": 0,
 "max": 100,
 "unit": "per cent",
 "answer": [85, 95],
 "reveal": "About 90 per cent is made by enterochromaffin cells in the gut lining, and most of the rest is carried by platelets. The brain makes its own, because serotonin cannot cross the blood-brain barrier. This is why SSRIs so often cause nausea and loose stools at first, and why 'gut serotonin' claims about mood need care.",
 "clinician": "The gut and the brain make serotonin with two different versions of the same enzyme, so one can change without the other. Platelets cannot make it. They collect it with the same pump that an SSRI blocks, which is why bleeding risk rises a little."
}
:::

Two results for the clinic. Early nausea and loose stools with an SSRI come from the gut, and usually settle in a week or two. And [[platelets = tiny blood cells that plug a cut and stop bleeding]] need serotonin to work, so SSRIs slightly raise the risk of bleeding. The risk is greater with painkillers such as ibuprofen, with blood thinners and in older people. Ask about them.

### Six serotonin receptors worth knowing
There are 14 types. All are slow switches **except 5-HT3**, the fast gate. Learn these six by the medicine that acts there.

{rows}
| Receptor | Job and clinical link |
|---|---|
| **5-HT1A** | The neuron's own brake, and calming in the cortex; buspirone acts here |
| **5-HT1B and 1D** | Brake at the nerve ending; triptans for migraine act here |
| **5-HT2A** | Cortex; psychedelics switch it on, many newer antipsychotics block it |
| **5-HT2C** | Appetite; blocking it adds to weight gain; agomelatine blocks it |
| **5-HT3** | Gut and vomiting centre; ondansetron blocks it |
| **5-HT7** | Body clock and mood; lurasidone and vortioxetine block it |

Two more, 5-HT4 and 5-HT6, act in gut movement and in memory.

### Noradrenaline: the alarm and the spotlight
Almost all of it comes from one place, the **locus coeruleus** in the pons. It has only some tens of thousands of cells on each side, yet it reaches the whole brain and spinal cord. A steady trickle keeps you attentive. A flood is alarm.

- **Alpha-1** tightens blood vessels and arouses. **Prazosin** blocks it and is used for some trauma nightmares.
- **Alpha-2** is the brake. **Clonidine** and guanfacine press that brake. Mirtazapine releases it.
- **Beta-1** speeds the heart. **Beta-2** opens the airways. Propranolol blocks both, so it is unsafe in asthma.

In **opioid withdrawal** the locus coeruleus loses its opioid brake and fires wildly: sweating, gooseflesh, restlessness. Clonidine or lofexidine calms it, with a check on blood pressure. See [[opioid withdrawal -> substance/2.4]].

:::widget figure
{"id": "noradrenaline-projections"}
:::

### Histamine: the wake-up messenger
Histamine is made in one place only, the **tuberomammillary nucleus** at the back of the hypothalamus. It keeps the cortex awake. That is why old allergy tablets, which block **H1**, make you sleepy, and why many psychiatric medicines that block H1 cause sleepiness and weight gain.

Its own brake is the **H3** receptor. **Pitolisant** blocks that brake, raises histamine, and treats the sleep illness narcolepsy.

Now place all these sources on the map. Small clusters, huge reach: this is why one tablet can change sleep, appetite, mood and attention at once.

:::widget brainmap
{
 "title": "Where the modulating systems start",
 "focus": ["brainstem", "hypothalamus", "basal-ganglia", "frontal"],
 "notes": {
  "brainstem": "Raphe nuclei (serotonin) along the midline; locus coeruleus (noradrenaline) in the pons; ventral tegmental area and substantia nigra (dopamine) in the midbrain; pedunculopontine nucleus (acetylcholine).",
  "hypothalamus": "Tuberomammillary nucleus (histamine, wakefulness); lateral hypothalamus (orexin, stable waking); arcuate nucleus (dopamine to the pituitary).",
  "basal-ganglia": "Nucleus basalis of Meynert sits just below, sending acetylcholine to the whole cortex; striatal interneurons also use acetylcholine.",
  "frontal": "Receives all of them: this is why one antidepressant or antipsychotic can change attention, mood, sleep and appetite at once."
 },
 "caption": "Small clusters, huge reach."
}
:::

### Match the clue to the messenger
Use everything so far: the source, the footprint and the illness.

One clue needs a word of care. Low 5-HIAA has been found in groups of people who made violent suicide attempts, and the finding has been repeated many times. But it cannot tell you about **one** person. There is no blood or spinal fluid test for suicide risk. You find out by [[asking -> suicide/2.1]].

:::widget sort
{
 "prompt": "Match each finding to its transmitter.",
 "buckets": ["Dopamine", "Noradrenaline", "Serotonin", "Histamine"],
 "items": [
  { "text": "Low 5-HIAA in the spinal fluid of people who made violent suicide attempts", "bucket": 2 },
  { "text": "Raised VMA in the urine of a man with episodes of pounding headache, sweating and very high blood pressure", "bucket": 1, "why": "Phaeochromocytoma, an adrenal tumour, can be mistaken for panic disorder." },
  { "text": "HVA in the spinal fluid as a marker of turnover", "bucket": 0 },
  { "text": "Made only in the tuberomammillary nucleus", "bucket": 3 },
  { "text": "Locus coeruleus overactivity in opioid withdrawal", "bucket": 1 },
  { "text": "Most of the body's supply is in the gut", "bucket": 2 }
 ]
}
:::

### Peptides: slow, wide and long-lasting
A neuropeptide is a short chain of amino acids. It is cut from a large parent protein in the cell body. One parent, **POMC**, gives three: the stress hormone ACTH, the natural painkiller beta-endorphin, and a signal that reduces appetite.

Peptides differ from small messengers at almost every step.

:::widget compare
{
 "title": "Small-molecule transmitter versus neuropeptide",
 "a": {
  "label": "Small-molecule transmitter",
  "points": ["Made in the terminal", "Small clear vesicles at active zones", "Released by single spikes", "Cleared by reuptake or a cleft enzyme", "Milliseconds to seconds"],
  "summary": "Fast, precise point-to-point messages."
 },
 "b": {
  "label": "Neuropeptide",
  "points": ["Made in the cell body from a large precursor", "Large dense-core vesicles", "Released by bursts of firing", "Broken down by peptidases; no reuptake", "Seconds to minutes, wider spread"],
  "summary": "Slow, broad changes in state."
 },
 "caption": "Most neurons release one of each: co-transmission."
}
:::

If a small messenger is a text message, a peptide is a notice on the village board. It arrives slowly, everyone passing can read it, and it stays up for a while.

### The body's own opioids
In the 1970s researchers found that the brain has receptors for opium. Why would it? Because it makes its own. The [[endogenous opioids = the body's own morphine-like peptides, such as endorphins]] come in three families, each with a favourite receptor.

{rows}
| Peptide | Receptor | What it does |
|---|---|---|
| **Beta-endorphin** | Mu | Pain relief, reward; morphine and heroin act here |
| **Enkephalins** | Delta, some mu | Pain control in the cord and brainstem |
| **Dynorphins** | Kappa | An unpleasant, uneasy state, and stress |

Notice the third row. Not every opioid signal feels good. Kappa is part of the misery of stress and withdrawal, so medicines that **block** kappa are being studied in depression and addiction.

### Five more peptides, one clue each
{rows}
| Peptide | Clinical link |
|---|---|
| **Substance P** | Pain and vomiting; aprepitant blocks it during chemotherapy |
| **Neuropeptide Y** | Hunger; higher levels go with coping well under stress |
| **CRH** | Starts the stress response |
| **CCK** (cholecystokinin) | Fullness; an injected piece of it can set off panic in research |
| **Oxytocin, vasopressin** | Bonding and social memory; water balance |

Be careful with oxytocin. Headlines call it the "love hormone". Its effects depend on the situation, and nasal sprays have not become a proven treatment.

### Messages sent backwards
Your brain makes its own cannabis-like chemicals, the [[endocannabinoids = the brain's own cannabis-like messengers, which travel backwards to quieten the sending neuron]]. One is **anandamide**, named from the Sanskrit *ananda*, bliss. The other is **2-AG**. They break four rules:

1. They are **fats**, not amino acids.
2. They are made **on demand**, not stored in vesicles.
3. They leave the **receiving** neuron and travel **backwards** to the sender.
4. There they bind **CB1** receptors and **reduce** release.

It is the listener putting up a hand: "Enough, speak softer." Enzymes then break them down.

**THC**, in cannabis, acts on the same CB1 receptor, but everywhere at once and for hours. Heavy use in the teenage years, above all of strong products, goes with a higher risk of [[psychosis -> substance/2.5]].

:::safety A lesson from a slimming tablet
**Rimonabant** blocked CB1 and helped weight loss. It was withdrawn because it caused depression and suicidal thoughts. Ask about mood with any medicine that acts on the brain, even when it is prescribed for the body.
:::

### Orexin: holding the brain awake
[[Orexin = a messenger from the hypothalamus that keeps the brain steadily awake, also called hypocretin]] comes from a small group of cells at the side of the hypothalamus. Two teams found it in 1998 and gave it two names, **orexin** and **hypocretin**. It holds the other wake-up systems steadily on, like a finger on a light switch.

Lose those cells and the switch flickers. That is **narcolepsy type 1**:

- sudden sleep in the daytime,
- [[cataplexy = sudden loss of muscle strength, often set off by laughter, while awake and aware]], such as knees buckling at a joke,
- being unable to move for a moment on waking, and vivid visions at the edge of sleep.

Orexin in the spinal fluid is very low. Turned the other way, medicines that **block** orexin, such as suvorexant and daridorexant, are used for sleep.

:::widget link
{"figure":"sleep-centres","title":"The sleep and wake centres","note":"Find the orexin cells. See how many wake-up systems they hold steady.","with":{"focus":["orexin"]}}
:::

### Rohan falls asleep in class
Rohan, 17, is called lazy by his teachers and possessed by a relative. He is neither. Read his story and decide what you would do. Seeing a figure **only** at the edge of sleep, and knowing afterwards that it was not real, is not psychosis. A person who may fall asleep suddenly must not drive or swim alone until treated.

:::widget decide
{
 "scene": "Rohan, 17, in Jaipur, falls asleep in class several times a day. When he laughs at a joke his knees buckle and his head drops for a few seconds, though he stays aware. At home he sometimes sees a figure in the room as he falls asleep and cannot move on waking. His teachers think he is lazy and watching phones at night; a relative suggests it is a 'possession'.",
 "ask": "What is the most likely explanation and next step?",
 "choices": [
  { "label": "Narcolepsy type 1 from loss of orexin neurons; refer for a sleep study with a daytime nap test, and explain the condition to family and school", "verdict": "best", "outcome": "Testing confirms narcolepsy. Scheduled naps and medicine help, and his school arranges support.", "why": "Excessive sleepiness plus cataplexy triggered by laughter, sleep paralysis and hypnagogic hallucinations is the classic picture of orexin deficiency." },
  { "label": "Treat as psychosis because he sees figures", "verdict": "harm", "outcome": "He is started on an antipsychotic that makes him sleepier.", "why": "Hallucinations only at sleep onset or waking, with clear insight, are typical of narcolepsy and are not psychosis." },
  { "label": "Advise better sleep habits and less phone use only", "verdict": "ok", "outcome": "His sleep habits improve but the attacks of weakness continue.", "why": "Good habits help, but cataplexy is a neurological symptom that needs proper assessment." }
 ]
}
:::

### Adenosine, coffee and a gas
**Adenosine** builds up the longer you are awake. It is the [[sleep pressure = the growing need for sleep the longer you stay awake]] signal. **Caffeine** blocks adenosine receptors, so you do not feel the pressure. The pressure is still there, and it lands on you when the coffee wears off. In an anxious patient who sleeps badly, count the cups of chai and coffee first.

**Nitric oxide** is a gas. It is made on demand and cannot be stored. It passes straight through cell walls and can carry a message backwards. It also widens blood vessels, and sildenafil works by making that effect last.

:::deeper Tests, genes and newer medicines
**COMT gene.** A common variant changes how fast the enzyme works, about three to fourfold, and so changes dopamine in the prefrontal cortex. Its effect on any one person's thinking is small.

**Disulfiram**, used in alcohol dependence, also slows the enzyme that makes noradrenaline from dopamine. That may be why it sometimes sets off psychosis.

**Narcolepsy type 1** is strongly linked to an immune gene type, HLA-DQB1*06:02, and is probably caused by an immune attack on the orexin cells. An orexin level under 110 pg/mL in spinal fluid confirms it. Newer treatments include solriamfetol for sleepiness and sodium oxybate for cataplexy.
:::

:::recall
1. Name the enzymes in order from tyrosine to adrenaline. || Tyrosine hydroxylase (rate-limiting), aromatic L-amino acid decarboxylase, dopamine beta-hydroxylase, PNMT.
2. Give the main metabolite of dopamine, noradrenaline and serotonin. || HVA; MHPG (brain) or VMA (urine); 5-HIAA.
3. Which MAO type prefers dopamine, and which drugs block it? || MAO-B; selegiline and rasagiline.
4. Where are serotonin, noradrenaline and histamine neurons located? || Raphe nuclei; locus coeruleus; tuberomammillary nucleus.
5. Which serotonin receptor is an ion channel? || 5-HT3.
6. Give four ways endocannabinoids differ from classical transmitters. || Lipid, made on demand, not stored in vesicles, released by the postsynaptic neuron and act retrogradely on CB1 to reduce release.
7. What does loss of orexin neurons cause? || Narcolepsy type 1, with cataplexy and low CSF orexin.
8. Match the opioid peptides to their receptors. || Beta-endorphin: mu; enkephalins: delta; dynorphins: kappa.
:::

:::mcq
Q: The rate-limiting enzyme for serotonin synthesis is:
- Tyrosine hydroxylase
- *Tryptophan hydroxylase
- Monoamine oxidase A
- Choline acetyltransferase
> Tryptophan hydroxylase does the slow first step from tryptophan, so it sets the speed for serotonin. Tyrosine hydroxylase is the slow step for dopamine and noradrenaline. Monoamine oxidase A breaks serotonin down. Choline acetyltransferase makes acetylcholine.

Q: Endocannabinoids such as anandamide are best described as:
- Peptide messengers stored in dense-core vesicles and released by rapid firing
- *Lipid messengers made on demand that act backwards on presynaptic CB1 receptors
- Monoamine messengers made from tyrosine and cleared by reuptake pumps
- Gas messengers that pass through membranes and act on guanylyl cyclase
> Anandamide is a fat, made on demand, that travels backwards to CB1 receptors on the sending neuron. Peptides in dense-core vesicles are messengers such as endorphin. Monoamines are cleared by reuptake pumps, and it is not one. Gases such as nitric oxide act on guanylyl cyclase.

Q: A man has sudden episodes of falling asleep and collapses at the knees when he laughs, without losing awareness. CSF testing would most likely show low:
- Dopamine (from tyrosine)
- Serotonin (5-HT)
- *Orexin (hypocretin)
- Melatonin (pineal)
> Sleep attacks with cataplexy on laughing mean narcolepsy type 1, in which orexin cells are lost. Low dopamine gives the slowness of Parkinson's disease. Low serotonin is not a test for any sleep illness. Low melatonin affects the timing of sleep and does not make the knees buckle.

Q: Caffeine promotes wakefulness mainly by:
- Releasing extra histamine
- *Blocking adenosine receptors
- Blocking orexin receptors
- Inhibiting the enzyme MAO
> Caffeine blocks adenosine receptors, so the sleep-pressure signal is not felt. It does not work by releasing histamine. Blocking orexin receptors would make you sleepy. Inhibiting MAO is how one group of antidepressants works.

Q: In the prefrontal cortex, where dopamine transporters are scarce, dopamine is cleared largely by:
- Acetylcholinesterase
- *COMT
- GABA transaminase
- Peptidases
> COMT clears much of the dopamine in the prefrontal cortex, because pumps are few there. Acetylcholinesterase breaks down acetylcholine. GABA transaminase breaks down GABA. Peptidases break down neuropeptides.

Q: Kappa opioid receptors, activated by dynorphin, are mainly linked with:
- Euphoria
- *Dysphoria and stress
- Appetite stimulation only
- Muscle contraction
> Dynorphin at kappa receptors brings an uneasy, unpleasant state and is tied to stress. Euphoria comes mostly from mu receptors. Appetite is not its only or main role. Muscle contraction depends on acetylcholine at nicotinic receptors.
:::

`;
