/* Module · Learning and memory, Part IV (Advanced) and the exam zone. Original text written for VIBHA School of Psychology. */
export const part4 = String.raw`
# Part IV · Advanced: mechanisms, reconstruction and the clinic

## 4.1 What is really learned: contingency, blocking and preparedness [core][advanced]
So far we said that a bell and food must come **together**. Pavlov thought so too: closeness in time, or **contiguity**, seemed to be enough. Late in the 1960s three findings showed that it is not. Animals learn what **predicts** what, and their bodies are readier for some links than for others.

### Does the signal tell you anything new?
Robert Rescorla gave two groups of rats the same number of tones followed by a shock. For one group, shocks came only after a tone. For the other, extra shocks also came with no tone.

The second group hardly feared the tone, although its pairings were the same. The tone told them nothing: a shock was as likely without it. What counts is [[contingency = how much more likely an event is with the signal than without it]].

You reason like this too. If your phone buzzes before every call, you jump at a buzz. If it buzzes all day, you stop caring.

### Kamin: a signal that comes too late to matter
Leon Kamin first taught rats that a noise means shock. Then he added a light, so that noise and light came together before the same shock. Would the rats now fear the light?

:::widget flow
{"title": "Kamin's blocking experiment", "layout": "chain", "nodes": [{"id": "a", "label": "Phase 1: noise, then shock", "detail": "Rats learn that the noise predicts shock. The noise now carries the full prediction."}, {"id": "b", "label": "Phase 2: noise plus light, then the same shock", "detail": "The light is added, but the shock is already fully predicted by the noise. Nothing about the shock is surprising."}, {"id": "c", "label": "Test: light alone", "detail": "The light produces very little fear, compared with rats that only ever had the noise-plus-light training."}, {"id": "d", "label": "Conclusion", "detail": "Pairing alone is not enough. A cue is learned about only when it adds new predictive information, that is, when there is a prediction error to reduce."}], "edgeLabels": {"a>b": "add a second cue", "b>c": "remove the noise", "c>d": "what it means"}, "caption": "Blocking was a key reason the Rescorla-Wagner model was built around surprise."}
:::

They hardly did. The noise had already said everything, so there was nothing left for the light to say. This is [[blocking = nothing is learned about a new signal because an old one already predicts the event]]. Learning needs **surprise**.

### Two relatives of blocking
- [[Overshadowing = when two signals come together, the stronger one takes most of the learning]]: a loud noise with a dim light leaves the light almost unlearned.
- [[Latent inhibition = a signal that was often met with no result is harder to learn about later]]: a tone heard a hundred times with nothing after it is slow to become a signal. The brain has filed it under "unimportant".

In blocking the old signal wins because it was **trained** first. In overshadowing one wins because it is **stronger**. In latent inhibition there is only one signal, and it was met alone too often. These three are easily confused, so look at what happened **before** the pairing.

### Surprise as a loop
Robert Rescorla and Allan Wagner put this into a rule in 1972. Before looking at the formula, follow the idea.

:::widget flow
{
 "title": "Learning driven by surprise",
 "layout": "cycle",
 "nodes": [
  {
   "id": "ex",
   "label": "Expectation",
   "detail": "The total associative strength of the cues present (sum of V): what the animal predicts."
  },
  {
   "id": "ou",
   "label": "Outcome",
   "detail": "What actually happens (lambda): food, shock, or nothing."
  },
  {
   "id": "er",
   "label": "Prediction error",
   "detail": "Outcome minus expectation. Positive: better or bigger than expected. Negative: worse than expected. Zero: nothing to learn."
  },
  {
   "id": "up",
   "label": "Update",
   "detail": "Each cue's strength changes in proportion to the error and to its salience. Then the next trial begins."
  }
 ],
 "caption": "The same loop describes dopamine neurons, as you will see in 4.2."
}
:::

The gap between what happened and what was expected is the [[prediction error = the difference between what happened and what was expected]]. A large gap brings much learning. No gap brings none.

### The formula, piece by piece
**ΔV = αβ(λ − ΣV)**

{rows}
| Sign | Say it as | What it means |
|---|---|---|
| **V** | strength | How strongly the signal predicts the event now |
| **ΔV** | change in V | How much is learned on this trial |
| **α, β** | alpha, beta | How noticeable the signal is, and how strong the event is |
| **λ** | lambda | The most that this event can teach. It is zero if the event does not come |
| **ΣV** | sum of V | What **all** the signals present predict together |

So the bracket is simply "what came, minus what was expected". The most common mistake is to use V of one signal where the sum of all signals belongs.

### Work it out once
:::widget worked
{
  "title": "Running the Rescorla-Wagner model",
  "steps": [
    { "q": "A tone is paired with food. Let αβ equal 0.3 and λ equal 1. The tone starts at V = 0. What is V after trial 1?", "a": "ΔV = 0.3 × (1 − 0) = 0.3, so V = 0.3." },
    { "q": "What is V after trial 2 and trial 3?", "a": "Trial 2: ΔV = 0.3 × (1 − 0.3) = 0.21, so V = 0.51. Trial 3: ΔV = 0.3 × (1 − 0.51) ≈ 0.15, so V ≈ 0.66. Each trial adds less: the model produces the negatively accelerated learning curve." },
    { "q": "Now explain blocking. The noise has been trained to V = 1. A light is added and the compound is paired with the same shock (λ = 1). What does the light learn?", "a": "ΣV = 1 (noise) + 0 (light) = 1. Prediction error = 1 − 1 = 0, so ΔV for the light is zero. Nothing is learned about it: blocking." },
    { "q": "How does the model explain extinction?", "a": "On CS-alone trials λ = 0, so the error (0 − V) is negative and V falls towards zero." }
  ],
  "yourTurn": [
    { "q": "A light has V = 0.8. It is now paired with a stronger shock that supports λ = 1.5. Predict the direction of learning, then calculate ΔV with αβ = 0.2.", "a": "The outcome is bigger than expected, so V rises: ΔV = 0.2 × (1.5 − 0.8) = 0.14, giving V = 0.94. A surprisingly large outcome produces new learning even for a well-trained CS." }
  ]
}
:::

### What the model can and cannot do
It explains why learning is quick first and slow later, why extinction happens, and why blocking and overshadowing occur. It also explains Rescorla's extra shocks: the room itself becomes a signal and uses up the surprise.

It fails in three places.
- **Latent inhibition.** A tone with nothing after it has no error, so nothing should be learned. Yet something was.
- **Spontaneous recovery and renewal.** The model makes extinction an unlearning. You know that the old memory survives.
- **Some effects of several signals together.**

Nicholas Mackintosh, and John Pearce with Geoffrey Hall, let **attention** to a signal change with experience, which repairs part of this. The core idea lives on. You will meet the same error signal in dopamine cells in the next section.

### Rats, sweet water and sickness
John Garcia and Robert Koelling asked whether any signal can be linked to any event. Rats drank water that was sweet, and each lick also set off a click and a flash. So taste, sound and light all came together. Then some rats were made ill, and others got a shock.

:::widget reveal
{
  "prompt": "Predict: which rats came to avoid the taste, and which came to avoid the light and noise?",
  "answer": "Rats made ill avoided the sweet taste but not the light and noise. Rats shocked avoided the light and noise but not the taste. Associations are selective: illness is readily linked to taste, pain to sights and sounds. Taste aversion also forms in a single trial and with delays of hours between taste and illness, breaking two 'laws' of conditioning. This is biological preparedness."
}
:::

This also broke two old rules. One pairing was enough, and hours could pass between taste and illness. You know it yourself if one bad plate of food has put you off a dish for years. It is called [[conditioned taste aversion = disgust for a taste after being ill once, even hours later]].

### Why snakes and not sockets
Martin Seligman spoke of [[preparedness = the idea that evolution made some links easy to learn and others hard]]. Some links are **prepared**, some **unprepared**, and some **contraprepared**, which means almost impossible to learn.

Arne Öhman showed people pictures with mild shocks. Fear of snakes and spiders faded more slowly than fear of flowers or mushrooms. So phobias gather round old dangers: snakes, heights, the dark, blood. Few people have a phobia of electric sockets or cars, which kill far more often.

The evidence is not final. Culture and stories may teach some of this too. [[Specific phobias in the clinic -> anxiety/2.5]] uses the idea.

### Protecting food during chemotherapy
Mrs Kaur cannot be argued out of her disgust, because it was never a belief. But you can choose what it attaches to.

:::widget decide
{
  "scene": "Mrs Kaur, 52, from Ludhiana, is having chemotherapy for breast cancer. After her second cycle she has developed a strong aversion to the paneer dish she had eaten the evening before treatment, and now to the hospital's smell. The oncology nurse asks the psychology trainee for advice before the next cycle.",
  "ask": "What is the best learning-informed suggestion?",
  "choices": [
    { "label": "Before each cycle, give her an unusual, non-essential 'scapegoat' food (a distinctly flavoured sweet) so that the aversion forms to it rather than to her usual foods; avoid favourite foods before treatment", "verdict": "best", "outcome": "Over later cycles, aversion forms to the novel sweet, while her regular diet is protected.", "why": "Taste aversions attach most strongly to novel tastes before illness (Bernstein's 'scapegoat' technique). Protecting nutrition matters during chemotherapy." },
    { "label": "Tell her the aversion is irrational and she should eat the paneer anyway", "verdict": "harm", "outcome": "She feels misunderstood and loses more weight.", "why": "Conditioned taste aversion is automatic and not under rational control; insight does not remove it." },
    { "label": "Nothing can be done; it is a side effect of the drugs", "verdict": "ok", "outcome": "Anti-nausea medicines help the nausea, but the learned aversions continue to spread.", "why": "Antiemetics matter, and anticipatory nausea can also be helped by relaxation and desensitisation. But the learning itself can be steered." }
  ]
}
:::

:::safety Eating and cancer treatment
Weight loss, vomiting that will not stop, or being unable to keep water down must go to the cancer team the same day. Learned sickness before treatment can be helped by relaxation and small-step exposure, together with good medicines against vomiting. The scapegoat food must be allowed by the doctors and safe for her, for example if she has diabetes.
:::

:::recall
1. What did Rescorla's (1968) contingency study show? || Learning depends on whether the CS predicts the UCS, not on the number of pairings.
2. Describe Kamin's blocking procedure and result. || Train noise to shock; then train noise plus light; the light alone elicits little fear because the noise already predicted the shock.
3. Write the Rescorla-Wagner equation and name the prediction-error term. || ΔV = αβ(λ − ΣV); the error is λ − ΣV.
4. Name two findings Rescorla-Wagner cannot explain. || Latent inhibition; spontaneous recovery and renewal.
5. What did Garcia and Koelling show? || Illness is associated with taste and shock with sights and sounds: associations are biologically selective.
:::

:::mcq
Q: In the Rescorla-Wagner model, why does a well-trained CS stop gaining strength?
- The UCS becomes weaker over trials
- Its salience falls to zero
- *The prediction error approaches zero
- Extinction trials are introduced
> The prediction error approaches zero, because the signal already predicts everything that comes. The UCS does not become weaker, it stays the same. The salience of the signal does not fall to zero in this model. Extinction trials would make strength fall, not level off.

Q: Pre-exposing a tone many times on its own slows later conditioning to it. This is:
- Blocking
- *Latent inhibition
- Sensory preconditioning
- Overshadowing
> Latent inhibition is right: the tone was met alone many times first. Blocking needs another signal that was trained first. Sensory preconditioning links two neutral signals and helps learning. Overshadowing needs a stronger signal at the same time.
:::

## 4.2 Learning theorists and the biology of learning [core][advanced]
Now two questions meet. How did the great learning theorists explain what is learned? And what changes in the brain when it happens? The theorists guessed. Later work found cells that behave much as some of them had said.

### Hull: we learn what reduces a need
Clark Hull wanted a theory as exact as physics. An animal has a need, such as hunger. The need creates a push, or **drive**. Whatever lowers the drive is learned. This is [[drive reduction = the idea that an act is learned because it lowers a need such as hunger]].

His formula says that the tendency to act equals **habit strength** (sHr) times **drive** (D) times **incentive** (K), which is the pull of the reward. Because they are multiplied, a well trained rat that is not hungry does nothing.

Its weak point: animals also learn with no drive reduced. They explore, and monkeys open puzzles just to look.

### Guthrie: we learn what we did last
Edwin Guthrie needed no reward at all. Whatever you did last in a situation, you will tend to do there again. One time is enough, which is **one-trial learning**. Practice helps only because there are so many slightly different situations.

His three ways to break a habit are still used.
- **Threshold**: begin so weakly that the old reaction does not start, then raise it slowly.
- **Fatigue**: let the reaction run until it is worn out.
- **Incompatible response**: bring the cue while the person does something that cannot go with the habit.

You can see small-step exposure in the first, flooding in the second and [[habit reversal -> learning-memory/2.5]] in the third.

### Estes and Tolman
William Estes thought in chances. A situation has a thousand small elements, and on each trial you notice only a **sample**. Those become linked to the response. As more are linked, the response becomes more likely. That is [[stimulus sampling theory = on each trial only some elements of a situation are noticed, and these become linked to the response]]. It explains slow learning curves. It also explains spontaneous recovery, because elements that were never unlearned drift back in.

Edward Tolman you know already. Rats form expectations and maps, and reward decides only what they **show**. He called his view **purposive behaviourism**.

### Who said what?
Thorndike, Skinner, Pavlov and Watson complete the list. Watson started behaviourism as a movement in 1913. Skinner's **radical behaviourism** explained behaviour with no inner causes at all.

:::widget sort
{
  "prompt": "Who said it?",
  "buckets": ["Hull", "Guthrie", "Tolman", "Estes"],
  "items": [
    { "text": "Reaction potential equals habit strength multiplied by drive", "bucket": 0 },
    { "text": "To stop a horse from bucking, put a light blanket on it, then heavier loads, until it accepts a saddle", "bucket": 1, "why": "The threshold method: present the cue below the level that triggers the habit." },
    { "text": "Rats learn the layout of the maze, not a chain of turns", "bucket": 2 },
    { "text": "Only a random sample of stimulus elements is active on any trial", "bucket": 3 },
    { "text": "Learning is complete in a single pairing of stimulus and movement", "bucket": 1 },
    { "text": "Reinforcement works by reducing a biological drive", "bucket": 0 }
  ]
}
:::

### Cells that fire together
Donald Hebb proposed in 1949 how a brain could learn. If one cell again and again helps another to fire, the link between them grows stronger. People say: "Cells that fire together wire together." This is the [[Hebbian rule = the link between two nerve cells grows stronger when one repeatedly helps the other to fire]]. Many such cells form a **cell assembly**, which stands for an idea.

Push the cell over its threshold, and notice that weak inputs work only when they come together.

:::widget neuron
{
 "title": "Firing together: the raw material of Hebbian learning",
 "myelinated": true,
 "caption": "A neuron fires only when its inputs push it past threshold. Hebb's rule says that when one cell repeatedly helps another cross that threshold, the connection between them strengthens. Long-term potentiation, next, is the mechanism."
}
:::

### A sea slug that learned
Eric Kandel shared the Nobel Prize in 2000. He chose the sea slug **Aplysia**, because it has few and very large nerve cells. Touch it, and it pulls in its gill. Repeat that, and it stops: habituation. Shock its tail, and it pulls in harder: sensitisation.

- In habituation the sensing cell releases **less** messenger.
- In short-term sensitisation [[serotonin = a chemical messenger between nerve cells, also linked with mood and sleep]] makes it release **more**.
- In long-term sensitisation genes are switched on, through a protein called CREB. **New protein** is made, and **new connections** grow.

So a short memory changes what is there. A long memory builds something new. [[The slug and the growing brain -> brain/5.5]] tells the full story.

### Long-term potentiation
Tim Bliss and Terje Lømo gave a short, fast burst of signals to a path into the rabbit's hippocampus. For hours and days afterwards the connection answered more strongly. This is [[long-term potentiation = a long-lasting strengthening of a connection between nerve cells after a burst of activity]], or LTP.

Its key is a receptor that needs two things at once.

:::widget flow
{
 "title": "How long-term potentiation strengthens a synapse",
 "layout": "chain",
 "nodes": [
  {
   "id": "g",
   "label": "Glutamate released",
   "detail": "A burst of activity in the sending neuron releases glutamate."
  },
  {
   "id": "am",
   "label": "AMPA receptors open",
   "detail": "Sodium enters and the receiving cell depolarises."
  },
  {
   "id": "mg",
   "label": "Magnesium block lifts",
   "detail": "Only when the cell is already depolarised does magnesium leave the NMDA channel."
  },
  {
   "id": "nm",
   "label": "NMDA receptors open",
   "detail": "With glutamate bound and the block removed, calcium flows in. Two conditions at once: a coincidence detector."
  },
  {
   "id": "ca",
   "label": "Calcium signals",
   "detail": "Enzymes are activated and more AMPA receptors are inserted into the membrane."
  },
  {
   "id": "st",
   "label": "Stronger synapse",
   "detail": "The same input now produces a bigger response. Late LTP needs new protein synthesis and can last for weeks."
  }
 ],
 "caption": "Hebb's rule in molecules: cells that fire together wire together."
}
:::

The [[NMDA receptor = a gate on nerve cells that opens only when the messenger glutamate is there and the cell is already active]] is therefore called a **coincidence detector**. It is Hebb's rule as a molecule. When Richard Morris blocked it in rats, they could not learn where a platform was hidden under the water of a pool.

:::widget link
{"figure":"hippocampus","title":"The path where LTP was mapped","note":"The highlighted path, called the Schaffer path, is where LTP has been studied most. The first experiment used the path that enters the hippocampus.","with":{"focus":["schaffer"]}}
:::

### Different learning, different places
There is no single learning centre. Touch each area and name one thing a person would lose with it.

:::widget brainmap
{
 "title": "Different circuits for different learning",
 "focus": [
  "cerebellum",
  "amygdala",
  "basal-ganglia",
  "hippocampus",
  "brainstem"
 ],
 "notes": {
  "cerebellum": "Delay eyeblink conditioning and the timing of learned movements.",
  "amygdala": "Conditioned fear.",
  "basal-ganglia": "Habits and stimulus-response learning.",
  "hippocampus": "Spatial learning, episodic memory and trace conditioning.",
  "brainstem": "The midbrain dopamine neurons (ventral tegmental area and substantia nigra) that signal reward prediction error."
 }
}
:::

The blink that follows a tone needs the cerebellum, as Richard Thompson showed. Learned fear needs the amygdala, as Joseph LeDoux showed. Habits need the basal ganglia. Places, events and bridging a gap in time need the hippocampus.

### Dopamine: the surprise signal
Wolfram Schultz listened to single dopamine cells in monkeys. Compare the two sides, and follow where the burst goes.

:::widget compare
{"title": "Dopamine neurons before and after learning", "a": {"label": "Before learning", "points": ["Light appears: no change in firing", "Juice arrives unexpectedly: a burst of firing", "The juice is better than expected"], "summary": "Dopamine bursts at the reward, because the reward was a surprise."}, "b": {"label": "After learning", "points": ["Light appears: a burst of firing", "Juice arrives as predicted: no change", "Juice withheld: firing dips below baseline at the expected time"], "summary": "The burst moves to the earliest reliable predictor. Dopamine signals reward prediction error, not reward itself."}, "caption": "This is the same surprise term as in the Rescorla-Wagner model, found in single cells."}
:::

So [[dopamine = a chemical messenger that signals when something is better or worse than expected]] does not simply mean pleasure. It says "better than expected" or "worse than expected". That is the bracket in Rescorla and Wagner's formula, found in living cells.

### And when the juice does not come?
:::widget guess
{
  "prompt": "After training, a light reliably predicts juice. On a test trial, the light appears but the juice is withheld. What happens to dopamine neuron firing at the moment the juice was expected, as a percentage of normal baseline?",
  "min": 0,
  "max": 200,
  "step": 10,
  "unit": "% of baseline",
  "answer": [0, 60],
  "reveal": "It drops below baseline: a negative prediction error ('worse than expected'). Unexpected reward means a burst; fully predicted reward means no change; omitted reward means a dip. Drugs of abuse cause dopamine surges that the brain cannot 'predict away', one reason they hijack learning."
}
:::

### Why this matters in illness
The signal helps us to think about several conditions. These are models, not settled facts.
- **Addiction**: a drug forces dopamine up. The brain cannot learn to expect it away, so cues grow stronger and stronger. [[Reward, tolerance and withdrawal -> substance/1.2]] builds on this.
- **Psychosis**: dopamine may fire at the wrong moments, so that ordinary things feel full of meaning.
- **Depression**: the "better than expected" signal may be weak. Findings are mixed.
- **Parkinson's disease**: medicines that raise dopamine can bring gambling, shopping or sexual urges that the person cannot control.

:::safety Ask about new urges
Ask everyone who takes a dopamine medicine for Parkinson's disease about gambling, spending, eating and sex. Ask the family too, since people feel ashamed. Report a new urge to the doctor who prescribes it. The medicine must never be stopped suddenly.
:::

:::recall
1. State Hull's formula in words. || Reaction potential equals habit strength times drive (times incentive).
2. Name Guthrie's three methods of breaking a habit. || Threshold, fatigue, incompatible response.
3. What did Kandel show about long-term memory in Aplysia? || It requires new protein synthesis (CREB) and growth of new synapses.
4. Why is the NMDA receptor called a coincidence detector? || It opens only when glutamate binds and the cell is already depolarised.
5. What do dopamine neurons signal, according to Schultz? || Reward prediction error.
:::

:::mcq
Q: Gradually introducing a feared stimulus at intensities too weak to provoke fear is Guthrie's:
- *Threshold method
- Incompatible response method
- Fatigue method
- Extinction method
> The threshold method is right: start below the level that brings the reaction, and rise slowly. In the incompatible response method the person does something that cannot go with it. In the fatigue method the reaction runs until it is worn out. Extinction is not one of Guthrie's three.

Q: Dopamine neurons fire to a cue but not to a fully predicted reward. This matches which concept?
- Drive reduction
- Contiguity
- Stimulus sampling
- *Prediction error
> Prediction error is right: a reward that was fully expected brings no error, and the cue carries the surprise. Drive reduction would need a need to be lowered. Contiguity is only closeness in time. Stimulus sampling is about which elements are noticed.
:::

## 4.3 Memory as reconstruction: schemas, eyewitnesses and false memory [core][advanced]
We like to think of memory as a video. Then two honest people describe the same quarrel in two ways, and one of them must be lying. Usually neither is. Memory keeps the main points and **rebuilds** the rest each time. This part shows how, and why it matters for courts and for therapy.

### Bartlett: every retelling changes the story
Frederic Bartlett gave students in Cambridge an old Native American tale, "The War of the Ghosts". It was strange to them. One person retold it again and again (**repeated reproduction**), or it passed from person to person (**serial reproduction**), as in a game of Chinese whispers.

:::widget compare
{"title": "What retelling does to a story", "a": {"label": "The original tale", "points": ["Unfamiliar names and places", "Canoes and seal hunting", "Puzzling ghosts and an unexplained death", "No clear moral"], "summary": "A story built on a culture the listeners did not know."}, "b": {"label": "After many retellings", "points": ["Shorter, with odd details dropped", "Canoes become boats, seal hunting becomes fishing", "Supernatural parts explained or left out", "Reorganised around one idea, sometimes with a moral"], "summary": "The story has been rebuilt to fit the listeners' own schemas. Memory stores a gist and fills in the rest."}}
:::

Four changes have names.
- **Shortening**: odd details fall away.
- **Rationalisation**: puzzling parts are explained or left out.
- **Familiarisation**: canoes become boats.
- **Reorganisation**: everything gathers round one idea.

### Schemas fill the gaps
Bartlett concluded that memory is [[reconstructive = rebuilt each time from the main points and what we already know]]. The building plans are [[schemas = organised knowledge about how things usually are, which guides what we notice and remember]]. A schema for an event is a **script**: you know what happens at a wedding before you arrive.

Schemas help, because they give order. They also deceive, because they fill the gaps with what is **usual**. A clinician has schemas too. If you expect depression, you may later "remember" that the patient mentioned poor sleep. So write notes during or straight after the interview.

### One word changes the memory
Elizabeth Loftus and John Palmer showed students a film of a car crash. Then came one question: how fast were the cars going when they ___ each other? Only the verb was different.

:::widget guess
{
  "prompt": "With the verb 'contacted', the average speed estimate was about 32 mph. What was the average estimate when the verb was 'smashed'?",
  "min": 20,
  "max": 60,
  "unit": "mph",
  "answer": [38, 44],
  "reveal": "About 41 mph. A week later, in a second experiment, 32 percent of the 'smashed' group said they had seen broken glass, compared with 14 percent of the 'hit' group and 12 percent of controls. There was no broken glass. The question did not just bias the answer; it seemed to change the memory."
}
:::

### Five verbs, five speeds
Predict the order before you look.

:::widget experiment
{"title": "Loftus and Palmer: one verb, five speeds", "question": "Everyone saw the same film of a car crash. Predict the average speed estimate for each verb in the question 'How fast were the cars going when they ___ each other?'", "unit": "mph", "max": 50, "conditions": [{"label": "smashed", "value": 40.8}, {"label": "collided", "value": 39.3}, {"label": "bumped", "value": 38.1}, {"label": "hit", "value": 34.0}, {"label": "contacted", "value": 31.8}], "why": "The more violent the verb, the faster the remembered speed. One word in a question changed what people reported, and in the follow-up study it changed what they later 'remembered' seeing."}
:::

This is the [[misinformation effect = information given after an event becomes part of the memory of it]]. The people did not lie. They remembered a sum of what they saw and what they were asked. In an interview your question can do the same. Ask "What happened then?", not "Did he hit you then?"

### What makes a witness less sure
- **Weapon focus**: a knife draws the eyes, and the face is missed.
- **Great stress** makes faces harder to recognise, though a central detail may stay clear.
- **Own-race bias**: we recognise faces of our own group more easily.
- **Time**: every week brings more forgetting and more talk with others.

And confidence? At the **first** fair test it tells you something. Later it tells you little, because it grows when someone says, "Good, you picked our suspect."

### Better ways to ask
A fair line-up has people who all fit the description. The officer running it does not know who the suspect is, and the witness hears that the culprit may not be there. The witness's confidence is written down at once.

:::example In Indian courts
The police hold a **test identification parade** under a magistrate. Courts treat it as support for other evidence, not as proof by itself. It loses weight if the witness saw the accused before, in the news, in a photo or at the police station. The law has understood how memory works.
:::

In the United States, mistaken witnesses played a part in about 70 percent of convictions that DNA later overturned. Yet witnesses to a real shooting in Canada were still accurate months later and resisted misleading questions. Memory is neither a video nor worthless. [[Psychology in the courtroom -> applied/3.2]] goes on from here.

### The cognitive interview
Ronald Fisher and Edward Geiselman turned memory research into a way of asking. The [[cognitive interview = a way of questioning witnesses that uses memory research to bring out more correct details]] has four parts.
1. **Report everything**, even if it seems unimportant.
2. **Go back in your mind** to the place, the weather and your feelings.
3. **Tell it in another order**, for example from the end.
4. **Take another view**: what would someone across the road have seen?

The first two rest on hints that match the moment of learning. The last two stop the script from filling gaps. The method brings many more correct details, with a small rise in errors.

### Remembering what never happened
- **Lost in the mall**: adults read three true stories from their childhood and one false one. About a quarter came to remember the false event, at least in part.
- **Faked photographs**: about half "remembered" a childhood balloon ride after seeing a false picture of it.
- **Word lists**: people hear bed, rest, awake, tired, dream. Many are sure that they also heard "sleep". This is the [[DRM paradigm = a test in which a list of related words makes people remember a word that was never said]], named after Deese, Roediger and McDermott.

:::widget reveal
{
  "prompt": "Why do DRM false memories matter for clinical work, and what do they tell us about the confidence of a memory?",
  "answer": "They show that a vivid, confident memory can be of something that never happened, simply because it fits the theme of what did. Confidence and vividness are therefore poor guides to accuracy, especially after suggestion, repetition or imagination. Therapists who use leading questions, guided imagery or hypnosis to 'recover' memories risk creating false ones."
}
:::

### Flashbulb memories
Where were you when you heard about a great disaster? Such pictures feel as sharp as a photo, and so Roger Brown and James Kulik named them [[flashbulb memories = vivid, confident memories of where we were when we heard shocking news]].

Researchers then asked people soon after such an event, and again years later. The stories had changed as much as ordinary ones. Only the **confidence** had stayed high. So a clear and certain memory can still be wrong.

:::safety In therapy, never search for a hidden memory
Do not use hypnosis, guided pictures or repeated leading questions to "find" abuse. They can create a memory that never happened. But false memories are no reason to doubt a person who tells you about abuse. Listen, believe that it matters, ask open questions, write down their exact words, and follow the rules on safety. If the person is under 18, sexual abuse **must** be reported by law.
:::

[[Children, abuse and the law -> ethics-law/3.1]] sets out who reports and how.

:::recall
1. Name three changes Bartlett found in reproductions of "The War of the Ghosts". || Shortening, rationalisation, familiarisation (also reorganisation around a theme).
2. What did Loftus and Palmer's second experiment show? || The word "smashed" led more people to falsely remember broken glass a week later.
3. List the four original techniques of the cognitive interview. || Report everything, reinstate context, change order, change perspective.
4. What is the DRM paradigm? || A list of words related to an unpresented lure produces false recall and recognition of the lure.
5. What did follow-up studies show about flashbulb memories? || They change over time like ordinary memories, while confidence stays high.
:::

:::mcq
Q: Witnesses asked how fast cars "smashed" into each other later falsely reported broken glass. This is best explained by:
- The weapon focus effect
- Encoding specificity
- *The misinformation effect
- The own-race bias in memory
> The misinformation effect is right: a word heard after the event became part of the memory. Weapon focus needs a weapon that draws the eyes. Encoding specificity is about hints that match learning. The own-race bias is about recognising faces.

Q: A witness confidently identifies a suspect, but only after police said "Good, that's our man" at a previous viewing. The confidence is:
- *Weak evidence, because the feedback inflated it
- Strong evidence that the identification is accurate
- Irrelevant in every case, so it should be ignored
- A sign of a flashbulb memory, which is reliable
> It is weak evidence, because the feedback inflated it. It is not strong evidence that the identification is accurate, since the praise came first. It is not irrelevant in every case, as confidence at a first fair test does count. It is no flashbulb memory, and those are not reliable either.
:::

## 4.4 The biology of memory and the amnesias [core][advanced]
Now to people who lost their memory. Each case shows what one part of the brain does, and each pattern helps you at the bedside. Two words come first. [[Anterograde amnesia = being unable to form new memories after an injury or illness]] looks **forward** from the damage. Retrograde amnesia looks **back**.

### H. M.: a man living in the present
Henry Molaison, known as H. M., had severe epilepsy. In 1953, when he was 27, the surgeon William Scoville removed the inner part of both temporal lobes, with much of the hippocampus. The seizures improved. But he could no longer keep a new memory. He met Brenda Milner, who tested him for decades, as a stranger every time.

:::widget timeline
{"prompt": "Order the key moments in the case of H. M., Henry Molaison.", "events": [{"label": "Severe epilepsy begins and medicines fail to control it", "when": "Childhood"}, {"label": "Both medial temporal lobes are removed to stop the seizures", "when": "1953"}, {"label": "Scoville and Milner report his dense anterograde amnesia", "when": "1957"}, {"label": "Milner shows he improves at mirror drawing without remembering practising", "when": "1962"}, {"label": "He dies, and his brain is sliced and studied in fine detail", "when": "2008"}], "why": "Surgery first, then the discovery of amnesia, then the finding that skill learning was spared. That last finding split memory into declarative and procedural systems."}
:::

### What he lost and what he kept
{lists}
| Lost | Kept |
|---|---|
| New memories of events and facts | A normal digit span |
| Memories of the years before the operation | Much older memories |
| | Intelligence and personality |
| | New skills, such as drawing in a mirror |
| | Priming |

In **mirror drawing** he grew better day by day, and each day he said that he had never done it. So the hippocampus is needed to **form** lasting memories of events and facts. It is not needed for skills or for holding digits. Very old memories get by without it.

:::widget link
{"figure":"hippocampus","title":"The part that H. M. lost","note":"Name the regions without the labels. Information comes in from the cortex, passes round this loop, and goes back.","with":{"quiz":true}}
:::

### Where damage takes memory away
Memory runs through a circuit, not one spot. Damage at any station can cause amnesia.

:::widget brainmap
{
 "title": "Where damage causes amnesia",
 "focus": [
  "hippocampus",
  "thalamus",
  "hypothalamus",
  "prefrontal"
 ],
 "notes": {
  "hippocampus": "Medial temporal lobe: H. M. after surgery, Clive Wearing after encephalitis, early Alzheimer's disease.",
  "thalamus": "Medial thalamus: damaged in Korsakoff syndrome and some strokes.",
  "hypothalamus": "The mammillary bodies on its underside: shrunken in Korsakoff syndrome.",
  "prefrontal": "Frontal damage adds confabulation, poor source memory and disorganised retrieval."
 }
}
:::

### From the hippocampus to the cortex
Why did his old memories survive? Over months and years a memory is slowly handed over from the hippocampus to the outer brain. This is [[systems consolidation = the slow shift of a memory over months and years from the hippocampus to the outer brain]]. It explains Ribot's law: recent memories still need the hippocampus.

Not everyone agrees. **Multiple trace theory** says that a memory with rich detail always needs the hippocampus, however old it is.

Sleep helps. In deep slow-wave sleep the brain replays the day. REM sleep has been linked with skills and emotional memory, though this is less certain.

### Opening a memory makes it soft
:::widget flow
{"title": "The reconsolidation loop", "layout": "cycle", "nodes": [{"id": "a", "label": "Consolidated, stable memory", "detail": "After learning, protein synthesis and, over longer periods, hippocampus to cortex transfer make the memory resistant to disruption. Before that, a head injury, a seizure, ECT or alcohol can wipe it."}, {"id": "b", "label": "Reactivated by a reminder", "detail": "Recalling the memory, or meeting a strong cue, brings it back into an active state."}, {"id": "c", "label": "Unstable for a short window", "detail": "In this window the memory can be updated, strengthened or weakened, for example by new safety learning, or by propranolol in research trials."}, {"id": "d", "label": "Stored again, perhaps changed", "detail": "The memory is re-saved, including whatever happened during the window. It is now the updated version that will be recalled next time."}], "edgeLabels": {"a>b": "retrieval", "b>c": "becomes labile", "c>d": "reconsolidation", "d>a": "stable again"}, "caption": "Each time we recall a memory, we may store a slightly changed version of it. This is one reason memory is reconstructive."}
:::

This is [[reconsolidation = a recalled memory becomes unstable for a short time and must be stored again]]. In rats, blocking protein production just after a fear memory was recalled weakened the fear. Without the recall, the same drug did nothing.

Could this help people with trauma? Trials gave **propranolol**, a heart medicine, together with recalling the memory. Results are mixed, and it is not standard treatment.

### Six kinds of amnesia
Ask three things of each: how fast did it begin, what is lost, and what is spared?

{rows}
| Condition | Cause | What you see |
|---|---|---|
| **Medial temporal amnesia** | Surgery, [[herpes encephalitis = an infection of the brain by the cold sore virus]], lack of oxygen | Almost no new memories. Skills stay |
| **Korsakoff syndrome** | Lack of vitamin B1, mostly with heavy drinking | No new memories, made-up answers, little drive |
| **Transient global amnesia** | Not known | Sudden, over in hours, the same question again and again |
| **After a head injury** | A blow to the head | Confusion, no new memories for a time. The longer it lasts, the worse the outlook |
| **Alzheimer's disease** | Loss of nerve cells, first near the hippocampus | Slow. New things go first, skills last |
| **Dissociative amnesia** | Severe stress or trauma | Personal past missing, new learning usually fine |

The musician Clive Wearing had herpes encephalitis. He forgot each moment as it passed, and could still play the piano and conduct. In dissociative amnesia the person may even travel away and not know who they are, which is called **dissociative fugue**.

### Forward or back?
:::widget sort
{
  "prompt": "Anterograde or retrograde? Sort each memory problem.",
  "buckets": ["Anterograde (new learning after the event)", "Retrograde (memories from before the event)"],
  "items": [
    { "text": "After a head injury, a cricketer cannot remember the overs bowled before he was hit", "bucket": 1 },
    { "text": "H. M. reads the same magazine every day as if it were new", "bucket": 0 },
    { "text": "After a course of ECT, a woman has gaps for the weeks around her admission", "bucket": 1 },
    { "text": "A patient with transient global amnesia asks the same question every few minutes", "bucket": 0 },
    { "text": "A man after encephalitis cannot recall his wedding or the births of his children", "bucket": 1 },
    { "text": "A student who took a sleeping tablet cannot remember the conversation she had an hour later", "bucket": 0 }
  ]
}
:::

### Korsakoff syndrome, and the emergency before it
Lack of [[thiamine = vitamin B1, which the brain needs to turn sugar into energy]] damages the mammillary bodies and the inner thalamus. First comes **Wernicke's encephalopathy**: confusion, unsteady walk ([[ataxia = unsteady, badly coordinated movement]]) and abnormal eye movements. Most patients do not show all three.

If it is missed, Korsakoff syndrome often follows, and much of it does not go away. Its hallmark is [[confabulation = filling memory gaps with made-up answers that the person believes, without meaning to deceive]]. The person is not lying.

:::safety Wernicke's is an emergency
Suspect it in anyone who drinks heavily, eats very little or vomits for weeks, and is confused **or** unsteady **or** has odd eye movements. Do not wait for all three. Send them to hospital at once. Thiamine goes in **by injection, with or before glucose**. If the blood sugar is low, glucose must not be delayed. Tablets are not enough at this stage.
:::

### Meet Mr Fernandes
Tick what the story really shows, not what you expect.

:::widget build
{
  "vignette": "Mr Fernandes, 48, from Goa, with a long history of heavy drinking, is admitted after a fall. He is alert. He cannot remember the doctor he met ten minutes ago, but chats fluently about 'meeting friends at the market this morning', though he has been in hospital for three days. His digit span is normal. He recalls his school days and the names of his siblings well. He walks steadily, and his eye movements are now normal after thiamine was given in the emergency room.",
  "rule": "Tick the features of Korsakoff syndrome present in the story. A typical picture needs at least four of these, including anterograde amnesia.",
  "symptoms": [
    { "label": "Anterograde amnesia (cannot retain new information)", "present": true, "core": true },
    { "label": "Confabulation", "present": true, "why": "His 'market this morning' story is a fluent false memory, offered without intent to deceive." },
    { "label": "Relatively preserved remote memories", "present": true, "why": "Retrograde loss is temporally graded; school days and family are preserved." },
    { "label": "Normal immediate (short-term) memory", "present": true, "why": "Digit span is typically normal in Korsakoff syndrome." },
    { "label": "History of heavy alcohol use or other cause of thiamine deficiency", "present": true },
    { "label": "Severe loss of general intelligence", "present": false, "why": "Intellect is relatively preserved; that helps separate Korsakoff from a global dementia." },
    { "label": "Current ataxia and eye-movement paralysis", "present": false, "why": "These are features of the acute Wernicke stage, here treated with thiamine." }
  ],
  "need": 4,
  "needCore": true,
  "verdict": "This is a Korsakoff picture: dense anterograde amnesia with confabulation, normal immediate memory and preserved remote memories, after thiamine deficiency linked to alcohol. Give thiamine early and generously to anyone at risk, because Wernicke's encephalopathy is a medical emergency and Korsakoff syndrome often does not fully recover."
}
:::

[[Alcohol and thiamine in full -> substance/2.3]] gives the treatment.

:::safety Sudden memory loss is not "just stress"
Send every sudden loss of memory to a hospital the same day, also when it looks like transient global amnesia or follows a shock. A stroke, a seizure, low blood sugar, infection and head injury can look alike. Dissociative amnesia is considered only after these are excluded, and then with a check of safety and suicide risk.
:::

:::recall
1. What was H. M.'s memory profile? || Dense anterograde amnesia, temporally graded retrograde amnesia, normal short-term memory, intact procedural learning and priming.
2. What is reconsolidation? || A reactivated memory becomes briefly unstable and must be re-stored, so it can be modified.
3. What causes Korsakoff syndrome, and what is its hallmark? || Thiamine deficiency, usually with alcohol use; anterograde amnesia with confabulation.
4. What is transient global amnesia? || A sudden episode of anterograde amnesia lasting hours, with full recovery.
5. What memory is lost first in Alzheimer's disease? || Recent episodic memory (rapid forgetting of new information).
:::

:::mcq
Q: Clive Wearing, after herpes encephalitis, could not remember events from minutes before, yet could still play the piano expertly. This shows the sparing of:
- Episodic memory
- *Procedural memory
- Semantic memory for recent events
- Short-term memory only
> Procedural memory is right, since playing the piano is a skill. Episodic memory was exactly what he had lost. Semantic memory for recent events was lost too. Short-term memory only is wrong, because piano skill is a lasting memory.

Q: The temporal gradient of retrograde amnesia (older memories spared) is best explained by:
- Proactive interference from older memories
- *Systems consolidation over time
- Levels of processing at the time of encoding
- Encoding specificity and missing retrieval cues
> Systems consolidation over time is right: old memories no longer lean on the hippocampus. Proactive interference would make newer learning harder, not older memories safer. Levels of processing says nothing about age. Missing hints would harm old memories as well.

Q: Mr Rao drinks heavily and has eaten little for weeks. He is confused and walks unsteadily. His eye movements look normal. What should you do?
- Wait, because the eye signs of Wernicke's are missing
- Test his memory first, and then decide about vitamins
- *Get medical help now, since Wernicke's is possible
- Let him sleep, and look at his walking tomorrow
> Get medical help now, because two signs in a man at risk are enough to act. Waiting for the eye signs is wrong, since most patients do not show all three. A memory test can come later, when he is safe. Letting him sleep may cost him his memory or his life.
:::

## 4.5 Learning and memory in the clinic [core][advanced]
This is where the topic pays off. Each learning idea points to a treatment, and each kind of memory problem points to a cause. You have all the pieces now.

### One idea, one treatment
Read each block as "because of this, we do that".

{rows}
| Problem | What learning adds | So we ... |
|---|---|---|
| **Phobia, panic** | Fear was learned, avoiding keeps it. In panic, body feelings became the signal | use exposure |
| **OCD** | Rituals bring relief, and relief rewards them | use exposure without the ritual |
| **PTSD** | Reminders bring the fear back, and avoiding protects it | use trauma-focused therapy |
| **Depression** | Few rewards, and a feeling that nothing helps | use behavioural activation and cognitive therapy |
| **Addiction** | The drug rewards, relieves, and trains its cues | reward staying off it, prepare for cues |
| **Tics, hair pulling** | The act relieves a tension | use habit reversal |

When fear is learned from sensations inside the body, it is called [[interoceptive conditioning = learned fear of feelings inside the body, such as a fast heartbeat]]. The patient is afraid of her own heartbeat. [[Behavioural activation -> depression/4.4]] is Peter Lewinsohn's idea turned into treatment: bring rewarding activity back first, and mood follows.

### Why an old dose can kill
Shepard Siegel asked why people with high tolerance sometimes die of their usual dose. The body learns the cues: the room, the friends, the routine. When the cues appear, it prepares by pushing the **opposite** way. This is a [[compensatory response = a learned reaction of the body that works against the effect of a drug before it arrives]]. In a new place the cues are missing, and so is the push. Guess what happened to his rats.

:::widget guess
{
  "prompt": "Siegel's rats were given a high dose of heroin after tolerance had been built in one setting. In the same setting, about 32 percent died. What percentage died when the dose was given in a different, unfamiliar setting?",
  "min": 0,
  "max": 100,
  "step": 2,
  "unit": "%",
  "answer": [58, 70],
  "reveal": "About 64 percent, double the rate. Without the usual cues, the compensatory response did not kick in. Reports from people who survived overdoses suggest the same: many overdoses happen in unfamiliar places or with an unusual routine. This is why harm-reduction advice includes taking extra care in new settings or after a break in use."
}
:::

:::safety Overdose: when the risk is highest
Risk is highest after a break: after detox, hospital or prison, when tolerance is lost, and with mixing opioids, alcohol and sedatives. It also rises in a new place or when alone. Tell people this plainly, with their family if they agree. Someone who is very drowsy, breathes slowly and has tiny pupils needs an ambulance and naloxone at once. [[Opioid overdose -> substance/2.4]] has the steps.
:::

### Medicines that change the reward
Look at how much signal each medicine gives at the same receptor. The one that blocks it takes the reward away. The one with a capped signal prevents withdrawal and craving.

:::widget receptor
{
 "receptor": "mu-opioid",
 "title": "Medicines that change the reward signal in addiction",
 "caption": "A full agonist (heroin, morphine) gives the full signal, the strongest reinforcer. A partial agonist (buprenorphine) gives a capped signal that reduces craving and withdrawal with less euphoria. An antagonist (naltrexone) blocks the receptor, so using the drug brings no reward and the learned link between using and reward can extinguish."
}
:::

:::safety Naltrexone and opioids
Naltrexone given to someone who still has opioids in the body brings on sudden, severe withdrawal. A doctor makes sure first that the person has been free of opioids long enough. After it is stopped, tolerance is low, so an old dose can kill.
:::

### Why a cue makes you crave
Compare the normal reward with what a cue does after long use.

:::widget release
{"transmitter": "dopamine", "caption": "Drug cues come to trigger this reward signal, which is why craving is so strongly conditioned."}
:::

So people learn their own cues and plan for them: another way home, a friend to call, no cash on payday. Meeting cues again and again without using, called cue exposure, sounds logical, but in studies it has done less than hoped. One reason is renewal: what is learned in the clinic stays in the clinic.

### Exposure builds a second memory
Michelle Craske and her colleagues took extinction research into therapy. Exposure does not erase fear. It builds a new memory that says "safe", and the two compete. This is [[inhibitory learning = building a new safety memory that holds the old fear memory back]].

:::widget compare
{"title": "Two ways of thinking about exposure", "a": {"label": "Habituation view", "points": ["Aim: make fear fall within each session", "Stay until anxiety drops by half", "Safety behaviours tolerated if they help", "One setting, one feared object"], "summary": "Older view: exposure works by wearing the fear down."}, "b": {"label": "Inhibitory learning view", "points": ["Aim: break a specific feared prediction", "Length set by what needs to be tested", "Safety behaviours removed", "Many settings, many versions of the feared object"], "summary": "Current view: exposure builds a new safety memory that must compete with the fear memory, so make it strong and general."}, "caption": "Fear falling during a session predicts long-term outcome less well than people once thought."}
:::

### Making the safe memory win
- **Break a prediction.** "If I stay ten minutes in the lift, I will faint." Then stay and see. This is [[expectancy violation = planning exposure so that what the person fears clearly does not happen]].
- **Leave the crutches.** Holding the rail or a water bottle lets the person think, "Only that saved me." These are [[safety behaviours = small things people do to feel safe that stop them learning they were safe anyway]].
- **Change places** and versions of the feared thing, so that renewal has less room.
- **Carry a reminder** from therapy, such as a card in the wallet.

[[Exposure in detail -> anxiety/4.3]] shows the planning step by step.

### Memory in depression
Low mood picks low memories. And when asked for one happy moment, many depressed people answer in general: "I was happy at school." This is [[overgeneral memory = answering with a general summary when asked for one particular event]], described by Mark Williams. It makes solving problems harder and goes with a longer illness. **Memory specificity training** practises finding single events.

:::widget flow
{
 "title": "How memory keeps depression going",
 "layout": "cycle",
 "nodes": [
  {
   "id": "lm",
   "label": "Low mood",
   "detail": "Sadness, tiredness, hopelessness."
  },
  {
   "id": "mc",
   "label": "Mood-congruent recall",
   "detail": "Sad memories come to mind more easily; happy ones feel distant."
  },
  {
   "id": "og",
   "label": "Overgeneral memories",
   "detail": "Memories are general summaries ('I always fail') rather than specific events, which makes problem solving harder."
  },
  {
   "id": "ru",
   "label": "Rumination",
   "detail": "Abstract 'why me?' thinking keeps rehearsing the negative material."
  },
  {
   "id": "dm",
   "label": "Deeper low mood",
   "detail": "The cycle tightens."
  }
 ],
 "caption": "Behavioural activation, memory specificity training and work on rumination each break the loop at a different point."
}
:::

Older people with depression may complain so much of poor memory that it looks like dementia. This is sometimes called depressive pseudodementia. If memory improves with treatment, that speaks for depression. But keep watching, because their later risk of dementia is higher. [[Depression or dementia? -> neurocognitive/2.6]] compares the two.

### Memory in trauma
In PTSD memory does two opposite things. Pictures, smells and sounds come back by force, as if it were happening **now**. And the story as a whole is broken and out of order. Chris Brewin's [[dual representation theory = the idea that trauma is stored twice, as raw sensory images and as a story with time and place]] says that two records exist. Trauma therapy works partly by giving the raw images a time and a place: "That was then, in that house. I am here now." [[Trauma therapies -> trauma/3.3]] shows how.

### The memory wars
In the 1990s many adults "recovered" memories of abuse in therapy, often after hypnosis or suggestive questions. Some were false. At the same time abuse is common, and many people always remembered it. Both facts are true. Professional bodies say both: a real memory can be forgotten and return, and a therapist must not go looking for one.

:::widget decide
{
  "scene": "A counsellor in Hyderabad tells you that her client, Neha, 30, has depression and “unexplained” anxiety. The counsellor believes Neha must have been abused as a child, and plans to use guided imagery and hypnosis to “help her recover the memories”. Neha has no memory of abuse.",
  "ask": "What do you advise?",
  "choices": [
    { "label": "Go ahead; recovered memories are a sign of healing", "verdict": "harm", "outcome": "Neha develops vivid images of abuse by an uncle, breaks contact with her family, and her depression worsens. Years later she is unsure whether any of it happened.", "why": "Hypnosis and guided imagery inflate confidence and can create detailed false memories. A therapist's belief plus suggestive techniques is the classic recipe for false memory." },
    { "label": "Treat the depression and anxiety she actually has, assess risk, ask open, non-leading questions about her history, and respond carefully if she discloses anything, without searching for memories she does not report", "verdict": "best", "outcome": "Neha improves with evidence-based treatment. If she ever discloses abuse, it can be taken seriously without having been planted.", "why": "This follows professional guidance: take disclosures seriously and support survivors, but avoid techniques that create memories. Treat the presenting problems, which do not need a hidden cause to be real." },
    { "label": "Tell Neha that abuse is unlikely and she should stop thinking about her past", "verdict": "ok", "outcome": "Neha feels her history is being dismissed and is less likely to share anything important later.", "why": "Neither assuming abuse nor ruling it out is right. Stay open, curious and non-leading." }
  ]
}
:::

### What treatments do to memory
- **ECT**: confusion after each session. New learning usually recovers within weeks after the course. Some memories from around that time may be lost for good. Right-sided and brief-pulse ECT lowers this. Tell people before they consent.
- **Benzodiazepines and alcohol**: gaps for what happened after taking them. They can also weaken what is learned in exposure.
- **Anticholinergic medicines**, among them some older antidepressants and bladder medicines, cloud memory, above all in older people. Long use goes along with more dementia. Ask the doctor to review them.

Nobody should stop a benzodiazepine suddenly after long use, because of seizures.

### Testing memory
At the bedside, ask for time and place, give three or five words, and ask for them again after some minutes. The MMSE, MoCA and ACE-III contain this. For more there is the Wechsler Memory Scale. In India the **PGI Memory Scale** by Dwarka Pershad and N. N. Wig has ten subtests. The Rey word list and the Rey figure are part of Indian batteries such as the one from NIMHANS.

Look for the step that fails.

{rows}
| What you see | Which step | Think of |
|---|---|---|
| Little gained from trial to trial | Getting in | Poor attention, depression, frontal problems |
| Learned well, lost after a delay | Keeping | Hippocampus, Alzheimer's disease |
| Poor recall, but recognises the words | Getting out | Depression, Parkinson's disease, small vessel disease |

### Fair testing in India
Someone who never went to school may score low and have a healthy memory. Use the person's own language, words they know, and norms for their education. Hindi and regional versions of the ACE-III exist. Ask the family about daily life: does she find her way, cook, handle money? [[Neuropsychological testing in India -> assessment/2.6]] lists the batteries.

A low score is a reason to look further, not a diagnosis.

:::recall
1. Explain conditioned drug tolerance. || Drug-related cues trigger a compensatory response that opposes the drug effect, so tolerance is partly context-specific.
2. Name three principles of exposure as inhibitory learning. || Expectancy violation, removing safety behaviours, varying contexts (also retrieval cues and occasional reinforced extinction).
3. What is overgeneral autobiographical memory? || Recalling general summaries instead of specific events, typical of depression.
4. What memory effects does ECT cause? || Temporary confusion, anterograde difficulties that recover in weeks, some lasting retrograde loss around the treatment period.
5. What does poor recall with good recognition suggest? || A retrieval problem rather than a storage problem.
:::

:::mcq
Q: A depressed man is asked to recall a specific memory to the cue "happy" and replies, "I was happy when I was in school." This illustrates:
- *Overgeneral autobiographical memory
- Retroactive interference from recent events
- Mood-congruent recall of happy events
- Confabulation to fill a gap in memory
> Overgeneral autobiographical memory is right: he gives a summary, not one event. Retroactive interference would mean that newer learning disturbs older. Mood-congruent recall would bring sad events in a sad mood. Confabulation is a false answer that the person believes, and nothing here is false.

Q: A patient scores poorly on free recall of a word list, but recognises almost all the words when shown them. This pattern suggests:
- A storage problem typical of hippocampal damage
- Normal ageing only, so no further tests are needed
- Malingering, as in every case of uneven scores
- *A retrieval problem rather than a failure to store
> It is a retrieval problem rather than a failure to store, since the words were there and only a hint was missing. A storage problem from hippocampal damage would also spoil recognition. Normal ageing only is not a safe conclusion from one test. Malingering in every case is wrong and unfair.
:::

# Part V · Exam zone

## 5.1 Q&A bank · Starting [starting]
Say your own answer aloud in one sentence. Then open the question and compare.

:::qa What is the difference between classical and operant conditioning? [starting]
### Short answer
In classical conditioning, a learner links two **stimuli**, so a signal comes to trigger a response. In operant conditioning, a learner links a **behaviour** with its **consequence**, so the behaviour becomes more or less likely.

| | Classical | Operant |
|---|---|---|
| What is linked | Stimulus and stimulus (bell and food) | Behaviour and consequence (lever press and food) |
| Learner's role | Passive: the events happen whatever it does | Active: what happens depends on what it does |
| Responses involved | Mostly reflexive and emotional (salivation, fear, nausea) | Mostly voluntary (pressing, studying, asking) |
| Key names | Pavlov, Watson | Thorndike, Skinner |
| Everyday example | Feeling anxious at the smell of a hospital | Studying harder after praise for good marks |

### They often work together
A child bitten by a dog learns to fear dogs (classical) and then avoids them because avoiding brings relief (operant). This combination is Mowrer's two-factor theory.
:::

:::qa Explain positive reinforcement, negative reinforcement, positive punishment and negative punishment with one example each. [starting]
### Short answer
Reinforcement always **increases** a behaviour; punishment always **decreases** it. "Positive" means something is **added**; "negative" means something is **removed**.

| | Something added | Something removed |
|---|---|---|
| Behaviour increases | **Positive reinforcement**: a child gets a sticker for reading, and reads more | **Negative reinforcement**: you take an antacid, the burning stops, and you take it sooner next time |
| Behaviour decreases | **Positive punishment**: a driver is fined for speeding and slows down | **Negative punishment**: a teenager loses phone time for lying and lies less |

### The common mistake
Negative reinforcement is not punishment. If the behaviour goes **up**, it is reinforcement, whatever was added or taken away.
:::

:::qa Why is extinction not the same as forgetting? [starting]
### Short answer
In extinction you learn something **new**: this signal no longer means anything. The first learning stays underneath and can come back. In forgetting, the memory itself is lost or cannot be reached.

### Evidence
1. **Spontaneous recovery**: after a rest, the extinguished response comes back.
2. **Faster relearning**: when signal and event come together again, the response is back quickly.
3. **Renewal and reinstatement**: a new place or a fresh scare brings it back too.

### Why it matters
A fear that seems "cured" by exposure can come back in a new place or after a scare. Relapse prevention plans for this rather than treating it as failure.
:::

:::qa Describe the three stages of memory processing and how failure at each looks in daily life. [starting]
### Short answer
Memory involves **encoding** (getting information in), **storage** (keeping it) and **retrieval** (getting it out). Forgetting can happen at any stage.

| Stage | What it means | Everyday failure |
|---|---|---|
| Encoding | Turning information into a usable form | You never really heard the name of the person introduced at a wedding, because you were looking at the food |
| Storage | Keeping it over time | Details of last year's lecture have faded or been overwritten by newer material |
| Retrieval | Bringing it back when needed | A name is "on the tip of your tongue"; it comes back later when a cue appears |

### Study tip
Better encoding (meaning, examples, self-testing) and better retrieval cues (practising in exam-like conditions) prevent most exam-day forgetting.
:::

:::qa Why does self-testing work better than rereading? [starting]
### Short answer
Retrieving information strengthens the memory and shows you what you really know. Rereading only makes material feel familiar.

### What happens
- **Retrieval strengthens traces**: each successful recall makes the next one easier (the testing effect).
- **Rereading builds fluency**, a feeling of ease that is mistaken for learning.
- **Testing reveals gaps**, so you know what to study next.

### The evidence
Five minutes after studying, students who had reread did slightly better. A week later, those who had tested themselves recalled about half as much again. Yet they had felt less confident.

### How to use it
Close the book and write what you remember, answer questions a day later, use flashcards, and spread these sessions over days.
:::

:::qa Define learning. Why are maturation, fatigue and drug effects excluded? [starting]
### Short answer
Learning is a relatively permanent change in behaviour, or in the capacity for behaviour, that results from experience.

### Why the exclusions
| Change | Why it is not learning |
|---|---|
| Maturation (a baby starts walking) | Driven by the body's growth, appearing on schedule with little practice |
| Fatigue (slower reactions late in a match) | Temporary; disappears with rest |
| Drugs or illness (talkative after alcohol) | Temporary state change, not from experience with the task |
| Injury | Change caused by damage, not by experience |

### Learning versus performance
Learning can be present without being shown, as when rats explored a maze without food and only revealed what they had learned once food appeared.
:::

:::qa Describe Pavlov's experiment and name the five key terms. [starting]
### The experiment
Pavlov measured dogs' saliva. A metronome or bell sounded just before food was placed in the dog's mouth. After several pairings, the sound alone produced salivation.

| Term | In Pavlov's study |
|---|---|
| Unconditioned stimulus (UCS) | Food |
| Unconditioned response (UCR) | Salivation to food |
| Neutral stimulus (NS) | Bell before training |
| Conditioned stimulus (CS) | Bell after training |
| Conditioned response (CR) | Salivation to the bell |

### Why it mattered
It gave psychology an objective, measurable way to study learning and became the basis of behaviourism.
:::

:::qa What is stimulus generalisation, and how does discrimination develop? Give a clinical example. [starting]
### Short answer
Generalisation is responding to stimuli similar to the conditioned stimulus. Discrimination is learning to respond only to the CS, because similar stimuli are never followed by the UCS.

### Example
After being bitten by a large black dog, a child fears all dogs (generalisation). With repeated safe experiences with small, friendly dogs, she learns that only some dogs are dangerous (discrimination).

### Clinical link
In anxiety disorders, fear often generalises too widely: after an accident on one road, a person fears all driving. Exposure therapy uses graded, varied situations to build discrimination between real and imagined danger.
:::

:::qa Describe Thorndike's puzzle-box experiment and state the law of effect. [starting]
### The experiment
Hungry cats were placed in boxes that opened when they pulled a loop or pressed a lever. Food waited outside. At first, cats tried many actions at random. Over trials, the useless actions dropped out and escape time fell gradually.

### The law of effect
Responses followed by satisfying consequences become more likely; responses followed by discomfort become less likely.

### Significance
- Showed **trial-and-error** learning, not sudden insight.
- Laid the foundation for Skinner's operant conditioning.
- Introduced the idea that consequences shape behaviour.
:::

:::qa What is shaping? Describe how you would shape a child with autism to say "water". [starting]
### Short answer
Shaping is reinforcing successive approximations to a target behaviour until the full behaviour appears.

### Steps
1. Reinforce any vocal sound when the child wants water (eye contact plus a sound gets a sip).
2. Then reinforce only sounds starting with "w" or "p" (for "pani").
3. Then only "wa" or "pa".
4. Then the whole word.
5. Gradually fade prompts and reinforce the word in different settings.

### Principles
- Reinforce immediately.
- Move to the next step only when the current one is reliable.
- If the child struggles, go back a step.
:::

:::qa What are the main features of sensory, short-term and long-term memory? [starting]
| Store | Duration | Capacity | Coding |
|---|---|---|---|
| Sensory | Under a second (visual) to a few seconds (auditory) | Large | Raw sensory form |
| Short-term | About 15 to 30 seconds without rehearsal | About seven items, or about four chunks | Mainly acoustic |
| Long-term | Minutes to a lifetime | Effectively unlimited | Mainly meaning |

### How information moves
Attention moves information from sensory memory into short-term memory; rehearsal and meaningful processing move it into long-term memory; retrieval brings it back.
:::

:::qa What is chunking? How does it help memory? [starting]
### Short answer
Chunking is grouping separate items into larger meaningful units, so that short-term memory holds more.

### Examples
- 9825014376 is hard; 98250 14376 is easier.
- IGNOUNCERTCBSE is hard; IGNOU, NCERT, CBSE is easy.
- A chess master sees whole patterns, not single pieces.

### Why it works
Short-term memory holds a limited number of **units**, not of individual items. Meaningful units use long-term knowledge to pack more into each slot.

### Study use
Group facts into meaningful clusters, use acronyms and tables, and link new ideas to familiar ones.
:::

:::qa Describe Ebbinghaus's forgetting curve. What practical lessons does it teach? [starting]
### The curve
Ebbinghaus learned nonsense syllables and measured savings when relearning. He lost over 40 percent within 20 minutes and over half within an hour. After a day about a third was left. Then forgetting slowed, and about a fifth remained after a month.

### Lessons
1. Forgetting is fastest soon after learning, so the first review should come early.
2. Each review flattens the curve; space later reviews further apart.
3. Meaningful material is forgotten more slowly than nonsense.
4. Overlearning (practice beyond the first perfect recall) slows forgetting.

### A study plan
Review the same day, then after a day, a few days and a week, testing yourself each time.
:::

:::qa What is the difference between recall, recognition and relearning? Which is most sensitive? [starting]
| Measure | Task | Example | Difficulty |
|---|---|---|---|
| Recall | Produce the information with few cues | Write the four schedules of reinforcement | Hardest |
| Recognition | Identify it among options | Choose "variable ratio" in an MCQ | Easier |
| Relearning (savings) | Learn it again and measure time saved | Relearning a poem you once knew | Most sensitive |

### Why relearning is most sensitive
Even when nothing can be recalled or recognised, material is often relearnt faster, showing that some trace remained. Ebbinghaus used this savings method.
:::


## 5.2 Q&A bank · Beginner [beginner]
Answer first, then open. If you were wrong, say why before you read on.

:::qa Explain the four basic schedules of reinforcement with their response patterns and examples. Why is the variable-ratio schedule so powerful? [beginner]
### Short answer
Ratio schedules reward after a number of responses; interval schedules reward the first response after a time. Each can be fixed or variable, giving four schedules with distinct patterns.

| Schedule | Rule | Pattern | Example |
|---|---|---|---|
| Fixed ratio | Every nth response | High rate, pause after each reward | Piece-rate stitching paid per 50 shirts |
| Variable ratio | After an unpredictable number | Highest, steady, no pauses | Lottery, betting apps, refreshing a feed |
| Fixed interval | First response after a fixed time | Scallop: slow, then faster near the time | Studying just before fixed exams |
| Variable interval | First response after an unpredictable time | Moderate, steady | Checking for a reply message |

### Why variable ratio is powerful
1. Faster responding brings rewards sooner, so rates are high.
2. The next reward might always be one response away, so there is no reason to pause.
3. Long runs without reward are normal, so extinction is hard to detect: the strongest partial reinforcement extinction effect.
4. This is why gambling and some app designs are so persistent.
:::

:::qa Explain Mowrer's two-factor theory and its importance for understanding phobias and OCD. [beginner]
### Short answer
Fear is first learned by **classical conditioning**; then avoiding the feared cue is maintained by **negative reinforcement** (relief). Because avoidance prevents exposure, the fear never extinguishes.

### The two factors
1. **Classical**: a cue (a dog, a lift, contamination) is paired with fear or harm.
2. **Operant**: avoidance or rituals remove the anxiety, so they are reinforced.

### Applied to disorders
| Disorder | Feared cue | Avoidance or ritual |
|---|---|---|
| Specific phobia | Dogs, heights, injections | Avoiding the situation |
| Panic disorder | Body sensations, crowded places | Avoiding exertion, carrying safety items |
| OCD | Contamination, intrusive thoughts | Washing, checking, seeking reassurance |

### Treatment that follows
Exposure (and in OCD, exposure with response prevention) blocks the avoidance so the person can learn the feared outcome does not occur.

### Critique
Many people with phobias recall no conditioning event; preparedness and observational and informational learning (seeing or being told about danger) also create fears.
:::

:::qa Evaluate Bandura's Bobo doll studies. What did they show, and what are their limitations? [beginner]
### Short answer
They showed that children learn new aggressive acts simply by watching a model, and that seeing consequences affects whether they perform, rather than whether they learn.

### Findings
1. Children who watched an adult attack a Bobo doll copied specific, novel acts; those who saw a calm model rarely did.
2. Filmed and cartoon models also produced imitation.
3. When the model was punished, children copied less, but when offered rewards, all groups copied equally: the **learning-performance distinction**.

### Strengths
- Controlled experiments with clear behavioural measures.
- Challenged the idea that all learning needs direct reinforcement.
- Led to social cognitive theory and self-efficacy.

### Limitations
- Hitting a doll designed to be hit may not be real aggression.
- Short-term effects only; artificial setting; possible demand characteristics.
- Ethical concerns about teaching young children aggression.

### Applications
Media influence, parenting, modelling in therapy (participant modelling), and Indian entertainment-education serials that model healthy behaviour.
:::

:::qa Compare the multi-store model and the working memory model of memory. [beginner]
### Short answer
The multi-store model describes a sequence of three stores. The working memory model replaces the single short-term store with several interacting parts that hold and manipulate information while we think.

| | Multi-store (Atkinson and Shiffrin) | Working memory (Baddeley and Hitch) |
|---|---|---|
| Short-term memory | One store, about seven items | Several parts: central executive, phonological loop, visuospatial sketchpad, episodic buffer |
| Main function | A waiting room on the way to long-term memory | A mental workspace for reasoning, reading and calculating |
| Key evidence | Serial position curve; H. M. and K. F.; coding differences | Dual-task studies; word length effect; articulatory suppression |
| Weakness | Too simple; overstates the role of rehearsal | The central executive is vaguely defined |

### Why working memory is preferred today
- K. F. had poor verbal short-term memory but normal visual memory, which one store cannot explain.
- Two tasks interfere only if they use the same component (two verbal tasks interfere; a verbal and a spatial task interfere less).
:::

:::qa What are proactive and retroactive interference? Describe the evidence and practical implications. [beginner]
### Short answer
Proactive interference is old learning disrupting new learning; retroactive interference is new learning disrupting old learning. Both are greatest when the materials are similar.

### Evidence
- **Underwood**: the more lists people had learned before, the more they forgot a new list.
- **Keppel and Underwood**: in short-term memory tasks, little forgetting on the first trial, more on later trials, pointing to proactive interference rather than decay.
- **Jenkins and Dallenbach**: recall was better after sleep than after the same time awake, so what happens in the interval matters.

### Practical implications
| Situation | Advice |
|---|---|
| Revising similar topics (two theories of attention) | Study them apart in time, but test them together to learn the differences |
| Learning look-alike drug names | Use distinctive cues and contrast tables |
| After learning, before an exam | Sleep, and avoid cramming similar new material |
:::

:::qa Explain the four temporal arrangements of classical conditioning and their relative effectiveness. [beginner]
| Arrangement | Timing | Effectiveness | Note |
|---|---|---|---|
| Delay | CS starts first and overlaps the UCS | Best | The CS clearly predicts the UCS |
| Trace | CS ends, a gap, then the UCS | Good with short gaps | Needs the hippocampus to bridge the gap |
| Simultaneous | CS and UCS start together | Weak | The CS predicts nothing new |
| Backward | UCS before CS | Weakest | The CS may even signal safety |

### Key point
The best interval depends on the response: about half a second for eyeblink, seconds for fear, and hours for taste aversion.
:::

:::qa What do spontaneous recovery, renewal and reinstatement tell us about extinction? Why does this matter in therapy? [beginner]
| Phenomenon | What happens | What it shows |
|---|---|---|
| Spontaneous recovery | CR returns after time passes | Extinction learning weakens with time |
| Renewal | CR returns in a different context | Extinction is tied to the place it was learned |
| Reinstatement | CR returns after an unsignalled UCS | Original learning remains |
| Rapid reacquisition | Relearning is faster | Original learning remains |

### Therapy implications
1. Do exposure in several settings and with varied stimuli.
2. Prepare clients for occasional returns of fear.
3. Use reminders of therapy (retrieval cues) in high-risk settings.
4. Avoid treating a lapse as complete failure.
:::

:::qa What is the partial reinforcement extinction effect, and how can it be explained? [beginner]
### Short answer
Behaviour learned under intermittent reinforcement takes much longer to extinguish than behaviour learned under continuous reinforcement.

### Explanations
1. **Discrimination hypothesis**: after continuous reward, the change to no reward is obvious; after partial reward, runs without reward are normal, so the change is hard to detect.
2. **Frustration theory (Amsel)**: under partial reward, the animal learns to keep responding even when frustrated by non-reward.
3. **Sequential theory (Capaldi)**: the memory of non-reward becomes a cue for responding, because reward often followed it.

### Applications
- Gambling persistence.
- Parents who "sometimes give in" to tantrums make tantrums harder to stop.
- To make a new healthy habit durable, move from continuous to intermittent praise.
:::

:::qa Contrast Tolman's and Skinner's views of learning, using latent learning as evidence. [beginner]
| | Tolman | Skinner |
|---|---|---|
| What is learned | Expectancies and cognitive maps | Responses strengthened by consequences |
| Role of reinforcement | Affects performance, not learning | Necessary for learning |
| Inner processes | Intervening variables are needed | Unnecessary to explain behaviour |
| Key evidence | Latent learning, place learning, shortcuts | Schedules, shaping, operant control |

### Latent learning
Rats that explored a maze for ten days without food made far fewer errors as soon as food was introduced, matching rats always fed. They had learned the maze without reinforcement.

### Evaluation
Latent learning challenges strict reinforcement theory and anticipates cognitive psychology, although Skinner's methods remain powerful for changing behaviour.
:::

:::qa Explain learned helplessness and its reformulation in terms of attributions. [beginner]
### Original theory
Dogs got shocks that they could not stop. Later many did not even try to escape, although it was easy. Seligman said that they had learned one thing: "Nothing I do makes a difference." He offered this as a model of depression.

### Reformulation
In humans, helplessness leads to depression when bad events are explained as:
| Dimension | Depressive style | Healthier style |
|---|---|---|
| Internal versus external | "It's me" | "The exam was unusually hard" |
| Stable versus unstable | "It will always be like this" | "This time" |
| Global versus specific | "It ruins everything" | "Only this subject" |

### Later developments
- **Hopelessness theory** put the loss of hope at the centre.
- **The brain view** turned the idea round. Long stress makes mammals passive by itself. What can be learned is control, and a region at the front of the brain detects it.
:::

:::qa Describe a token economy. What are its strengths, problems and ethical safeguards? [beginner]
### How it works
1. Define target behaviours clearly (self-care, completing tasks).
2. Give tokens immediately for each target behaviour.
3. Exchange tokens for back-up reinforcers (snacks, outings, privileges).
4. Gradually thin the schedule and shift to natural reinforcers like praise.

### Strengths
Clear, consistent, measurable; effective on wards, in special schools and in classrooms.

### Problems
- Behaviour may not generalise outside the programme.
- People may work only for tokens.
- Requires consistent staff.

### Safeguards
No basic rights (food, sleep, dignity, family contact) may be made contingent on tokens; consent where possible; regular review; plans to fade the system.
:::

:::qa Evaluate Atkinson and Shiffrin's multi-store model. [beginner]
### Strengths
- Clear distinctions in duration, capacity and coding between stores.
- Supported by the serial position curve, Glanzer and Cunitz's distractor effect, and the H. M. and K. F. dissociation.
- Generated a great deal of research.

### Weaknesses
| Problem | Evidence |
|---|---|
| Short-term memory is not one store | K. F.'s verbal deficit with intact visual memory; working memory research |
| Long-term memory is not one store | Episodic, semantic and procedural memory dissociate |
| Rehearsal is not the only route | We remember much that we never rehearsed; deep processing matters more |
| Information need not pass through short-term memory in sequence | K. F. learned new long-term information despite poor short-term memory |

### Conclusion
A useful first map, replaced in detail by working memory, levels of processing and multiple memory systems.
:::

:::qa Calculation and reasoning: a list of 20 words is read once. Sketch the serial position curve and explain the effect of a 30-second distractor and of slower presentation. [beginner]
### The curve
A U shape: high recall for the first few words (primacy), low in the middle, high for the last few (recency).

### Manipulations
| Change | Effect | Reason |
|---|---|---|
| 30-second distractor before recall | Recency disappears, primacy stays | Last items are lost from short-term memory |
| Slower presentation | Primacy increases, recency unchanged | More time to rehearse early items into long-term memory |
| Amnesic patient | Normal recency, poor primacy | Short-term memory intact, long-term transfer impaired |

### Conclusion
The two ends of the curve reflect different stores, one of the strongest arguments for separate short-term and long-term memory.
:::

:::qa What is encoding specificity? Explain context- and state-dependent memory with examples. [beginner]
### Short answer
A retrieval cue works best when it matches information present at encoding.

### Context-dependent memory
Divers learned words on land or under water. Recall was about 40 percent better when the learning and testing places matched. Recognition was not affected, because the item itself is a strong cue.

### State-dependent memory
Material learned after alcohol is recalled better after alcohol than sober. Mood works similarly: sad moods bring back sad memories.

### Practical uses
| Situation | Application |
|---|---|
| Exam revision | Practise under exam-like conditions, or vary settings so no one context is needed |
| Police interviews | Reinstating the context in the cognitive interview |
| Depression | Mood-congruent recall keeps low mood going; therapy targets it |
:::

:::qa Compare episodic, semantic and procedural memory, with brain bases. [beginner]
| | Episodic | Semantic | Procedural |
|---|---|---|---|
| Content | Personal events in time and place | Facts and knowledge | Skills and habits |
| Awareness | Conscious recollection ("I remember") | Conscious knowing ("I know") | No conscious recollection |
| Example | Your first day at college | Lithium is a mood stabiliser | Riding a scooter |
| Brain | Hippocampus, medial temporal lobe, prefrontal cortex | Lateral and anterior temporal cortex | Basal ganglia, cerebellum, motor cortex |
| Affected early in | Alzheimer's disease | Semantic dementia | Parkinson's disease, Huntington's disease |
:::


## 5.3 Q&A bank · Advanced [advanced]
These are long questions. Plan first: write three key words for your answer, then open it.

:::qa Explain the Rescorla-Wagner model. What does it explain, and where does it fail? [advanced]
### Short answer
We learn from surprise. On each trial, learning follows the **prediction error**: what came, minus what was expected. As a formula: change in V equals alpha times beta times (lambda minus the sum of V).

### The terms
- **V**: associative strength of a cue.
- **Alpha, beta**: salience of the cue and of the outcome.
- **Lambda**: the most strength the outcome can support (zero when no outcome).
- **Sum of V**: the total expectation from all cues present.

### What it explains
| Finding | Explanation |
|---|---|
| Negatively accelerated learning curve | Errors shrink as V approaches lambda |
| Extinction | Lambda is zero, so the error is negative |
| Blocking | A pretrained cue already predicts the outcome, so the error for the new cue is zero |
| Overshadowing | Salient cues take more of the shared error |
| Contingency effects | Unsignalled outcomes condition the context, reducing the cue's error |

### Where it fails
1. **Latent inhibition**: pre-exposure should do nothing (V stays zero), yet it slows learning.
2. **Spontaneous recovery and renewal**: extinction is treated as unlearning, but the original learning survives.
3. Some compound-cue effects.
Attention-based models (Mackintosh; Pearce and Hall) let salience change with experience to address these.

### Why it still matters
Dopamine cells in the midbrain carry the same kind of error signal. Computer models of learning in mental illness are built on it.
:::

:::qa "Memory is reconstructive." Discuss with reference to schemas, eyewitness testimony and false memories. [advanced]
### Short answer
Memory keeps the main points. Each time we remember, it rebuilds the details from what we know and from what we heard later. This saves space, and it leads to typical mistakes.

### Schemas
Bartlett's participants retelling "The War of the Ghosts" shortened, rationalised and familiarised it to fit their own cultural schemas.

### Eyewitness testimony
- Loftus and Palmer: the verb "smashed" raised speed estimates and led to false reports of broken glass a week later (the misinformation effect).
- Weapon focus, high stress, own-race bias and suggestive line-ups reduce accuracy.
- The cognitive interview (report everything, reinstate context, change order, change perspective) increases correct recall.
- In Indian practice, courts give less weight to identification parades if the witness saw the accused beforehand.

### False memories
- Lost-in-the-mall: about a quarter came to remember a false childhood event.
- Doctored photographs: about half "remembered" a balloon ride.
- DRM lists: confident recall of an unheard lure word.

### Evaluation
Real-life witnesses can be accurate and resist misleading questions; the key risk is suggestion, delay and repeated questioning. Confidence is a poor guide to accuracy except at a first, fair identification.

### Clinical implication
Therapists must avoid suggestive techniques (hypnosis, guided imagery) for "recovering" memories.
:::

:::qa Describe H. M.'s case and its contribution to our understanding of memory. [advanced]
### Short answer
After removal of both medial temporal lobes in 1953, H. M. could not form new declarative memories, yet kept his short-term memory, older memories, intelligence and skill learning. His case showed that memory is not one thing and that the hippocampal region is essential for forming new lasting memories.

### His profile
| Function | Status |
|---|---|
| New episodic and semantic memories | Severely impaired (anterograde amnesia) |
| Memories from years before surgery | Partly lost (temporally graded retrograde amnesia) |
| Older memories | Largely preserved |
| Short-term memory (digit span) | Normal |
| Skill learning (mirror drawing) | Improved over days without memory of practice |
| Priming | Preserved |

### Contributions
1. Memory can be separated from intelligence and perception.
2. Short-term and long-term memory are separable systems (with K. F., a double dissociation).
3. Declarative and procedural memory depend on different brain systems.
4. Old memories become less dependent on the hippocampus over time (systems consolidation).
:::

:::qa How does learning theory explain addiction, and what treatments follow from it? [advanced]
### Short answer
A drug rewards and it relieves. The places and people around it become signals that bring on craving. The dopamine signal it forces cannot be learned away, so these cues grow strong. Each step has its own treatment.

### Mechanisms
1. **Positive reinforcement**: the high.
2. **Negative reinforcement**: relief from withdrawal and from distress.
3. **Classical conditioning**: places, people and paraphernalia trigger craving.
4. **Conditioned tolerance**: cues trigger compensatory responses; in Siegel's rats, a high dose in an unfamiliar setting was about twice as likely to be fatal.
5. **Matching and choice**: drug use rises when other rewards are scarce or delayed; steep delay discounting.
6. **Dopamine**: drug-induced surges act as persistent positive prediction errors.

### Treatments
| Mechanism | Treatment |
|---|---|
| Reinforcement | Contingency management: vouchers for verified abstinence |
| Lack of alternative rewards | Community reinforcement approach; work and family involvement |
| Cue-triggered craving | Coping skills, avoiding high-risk situations early; cue exposure, with modest results |
| Context-specific tolerance | Harm-reduction advice about new settings and after breaks |
| Relapse | Marlatt's relapse prevention, building self-efficacy |
:::

:::qa How can memory be assessed in a clinical setting? How would you interpret a pattern of poor recall but good recognition? [advanced]
### Short answer
Memory is assessed with bedside screens, structured scales and neuropsychological tests that separate learning, retention and retrieval. Poor recall with good recognition suggests information is stored but hard to retrieve.

### Tools
- **Bedside**: orientation; registration and delayed recall of words (MMSE, MoCA, ACE-III); remote memory questions.
- **Scales**: Wechsler Memory Scale; PGI Memory Scale (ten subtests, widely used in India).
- **Tests**: Rey Auditory Verbal Learning Test (learning curve over trials, delayed recall, recognition); Rey Complex Figure (visual memory); both in Indian batteries.

### Interpreting patterns
| Pattern | Likely problem | Typical conditions |
|---|---|---|
| Flat learning curve across trials | Encoding or attention | Depression, ADHD, frontal problems |
| Good learning, rapid loss on delay | Storage (consolidation) | Hippocampal damage, Alzheimer's disease |
| Poor recall, good recognition | Retrieval | Subcortical conditions (Parkinson's, vascular), depression |
| Inconsistent, implausible scores | Effort or validity issue | Needs performance-validity testing |

### Indian considerations
Use familiar words, the person's language and appropriate education-adjusted norms; low literacy can be mistaken for impairment.
:::

:::qa Calculation: using the Rescorla-Wagner model with αβ = 0.25 and λ = 1, find V after three trials. Then explain what happens if a second cue is added once V reaches 1. [advanced]
### Working
| Trial | Error (λ minus V) | Change in V | New V |
|---|---|---|---|
| 1 | 1.00 | 0.25 | 0.25 |
| 2 | 0.75 | 0.19 | 0.44 |
| 3 | 0.56 | 0.14 | 0.58 |

Each trial adds less, giving the negatively accelerated learning curve.

### Adding a second cue at V = 1
The total expectation is already 1, so the error is zero. The new cue gains no strength: **blocking**.

### Exam tip
Always use the **sum** of V for all cues present on that trial when calculating the error.
:::

:::qa Explain Kamin's blocking experiment. Why was it so important for theories of conditioning? [advanced]
### Procedure
| Phase | Blocking group | Control group |
|---|---|---|
| 1 | Noise followed by shock | Nothing (or unrelated training) |
| 2 | Noise plus light followed by shock | Noise plus light followed by shock |
| Test | Light alone | Light alone |

### Result
The blocking group showed little fear of the light; the control group showed strong fear.

### Importance
1. Contiguity alone is not enough: the light was paired with shock equally often in both groups.
2. Learning occurs only when the outcome is **surprising**.
3. Led directly to the Rescorla-Wagner model and to the idea of prediction error, later found in dopamine neurons.
:::

:::qa What is biological preparedness? Discuss its relevance to phobias. [advanced]
### Short answer
Preparedness is the idea that evolution makes some associations easy to learn and others hard.

### Evidence
- Taste aversion forms after one pairing, with long delays, and links illness to taste, not to light or sound.
- Fear conditioned to snakes and spiders resists extinction more than fear conditioned to flowers.
- Monkeys learn fear of snakes, but not of flowers, by watching another monkey's fear.

### Relevance to phobias
| Observation | Explanation |
|---|---|
| Phobias cluster around ancient dangers (snakes, heights, dark, blood) | Prepared fears |
| Few phobias of guns or electric sockets, despite their danger | Unprepared |
| Phobias are irrational and persistent | Prepared learning is resistant to extinction and to reasoning |

### Critique
Some "prepared" effects may reflect cultural learning and familiarity; the evolutionary story is hard to test directly.
:::

:::qa Compare Hull, Guthrie and Tolman as learning theorists. [advanced]
| | Hull | Guthrie | Tolman |
|---|---|---|---|
| Core idea | Drive reduction; habit strength | Contiguity; one-trial learning | Expectancies; cognitive maps |
| Role of reinforcement | Essential (reduces drive) | Not needed; it only changes the situation | Affects performance, not learning |
| Method | Formal, mathematical, hypothetico-deductive | Informal, practical | Experimental with intervening variables |
| Famous contribution | Reaction potential equals habit strength times drive (times incentive) | Three ways to break habits: threshold, fatigue, incompatible response | Latent learning, place learning |
| Weakness | Learning happens without drive reduction | Vague, hard to test | Less precise predictions |

### Legacy
Hull influenced motivation research and mathematical models; Guthrie's habit-breaking methods anticipate exposure and habit reversal; Tolman paved the way for cognitive psychology.
:::

:::qa Explain Kandel's work on Aplysia. What did it reveal about short-term and long-term memory? [advanced]
### Why a sea slug?
Touch it, and it pulls in its gill. Only a few, very large nerve cells do this, so each one can be studied.

### Findings
| Learning | Mechanism |
|---|---|
| Habituation | Less neurotransmitter released by sensory neurons |
| Short-term sensitisation | Serotonin from facilitating interneurons increases transmitter release |
| Long-term sensitisation | Gene activation via CREB, new protein synthesis and growth of new synapses |

### Significance
1. Learning changes the strength of specific synapses.
2. Short-term memory modifies existing proteins; long-term memory needs new proteins and structural change.
3. The same molecular steps were later found in mammals, including in the hippocampus.
:::

:::qa Describe the major factors that affect the accuracy of eyewitness testimony, and how procedures can reduce error. [advanced]
### Factors
| Type | Factor | Effect |
|---|---|---|
| Estimator (event) | Weapon focus | Attention drawn away from the face |
| | High stress | Poorer face identification |
| | Own-race bias | Poorer identification of other-group faces |
| | Delay | More forgetting and more opportunity for contamination |
| System (procedure) | Leading questions | Misinformation incorporated into memory |
| | Biased line-ups | Suspect stands out |
| | Feedback after identification | Confidence inflated |

### Better procedures
1. Double-blind line-ups with fair fillers.
2. A warning that the culprit may not be present.
3. Record confidence immediately.
4. Use the cognitive interview; avoid repeated, suggestive questioning.
5. In Indian practice, hold identification parades promptly and prevent prior exposure to the accused.
:::

:::qa What is reconsolidation, and how might it be used clinically? [advanced]
### Short answer
When a stored memory is reactivated, it becomes briefly unstable and must be stored again. During this window it can be weakened, strengthened or updated.

### Evidence
Rats were reminded of a learned fear and then given a drug that blocks the making of protein. The fear was much weaker afterwards. The same drug without the reminder did nothing.

### Clinical uses tested
| Approach | Idea | Status |
|---|---|---|
| Propranolol after trauma memory recall | Weaken the emotional component | Mixed trial results |
| Extinction within the reconsolidation window | Update the original memory rather than create a competing one | Promising in some studies, inconsistent replication |
| Imagery rescripting in therapy | Recall and modify the meaning of a memory | Supported for some conditions |

### Caution
An opened memory can also be changed for the worse. This is one more reason not to ask leading questions. None of these uses is standard treatment yet.
:::

:::qa A 58-year-old man with heavy drinking presents with confusion, unsteady gait and abnormal eye movements. What is happening, and what must be done? [advanced]
### Diagnosis
The triad of confusion, ataxia and eye-movement abnormalities suggests **Wernicke's encephalopathy**, caused by thiamine (vitamin B1) deficiency. The full triad is present in only a minority, so suspicion should be high in anyone at risk.

### Immediate action
1. This is an emergency: get the doctor at once. **Thiamine** is given by injection, in high doses, with or before glucose. If the blood sugar is low, glucose must not be delayed.
2. Treat alcohol withdrawal and correct other deficiencies (magnesium).
3. Monitor for delirium and medical complications.

### If untreated
It can progress to **Korsakoff syndrome**: dense anterograde amnesia, temporally graded retrograde amnesia, confabulation and apathy, with damage to the mammillary bodies and medial thalamus. Recovery is often incomplete.

### Psychologist's role
Test memory once the confusion has cleared. Teach with **errorless learning**, which means giving the right answer before the person can guess wrong. Use diaries, labels and phone alarms, and support the family.
:::

:::qa How has learning research changed the practice of exposure therapy? [advanced]
### From habituation to inhibitory learning
Therapists once waited for fear to fall in every session. Research on extinction changed the aim. Exposure builds a new "safe" memory, which must win against the old fear memory.

### Principles now used
| Principle | In practice |
|---|---|
| Expectancy violation | State the feared prediction, design the exposure to test it, and review what happened |
| Remove safety behaviours | Stop holding the rail, carrying water or checking the exit |
| Vary contexts and stimuli | Different places, people and times, to reduce renewal |
| Deepened extinction | Combine feared cues once each is less frightening |
| Retrieval cues | Small reminders of therapy for difficult situations |
| Tolerate fear | Success is measured by learning, not by how low anxiety falls in the session |

### Outcome
These changes aim to reduce relapse, which older approaches did not address well.
:::


## 5.4 Long answers and short notes [core]
:::example Q1. Describe classical conditioning and its major phenomena. Discuss contemporary views with reference to Rescorla-Wagner and biological preparedness. (15 marks)
1. Definition; Pavlov's method; the five terms (draw the before, during and after diagram).
2. Phenomena: acquisition, temporal arrangements, extinction, spontaneous recovery, renewal, generalisation, discrimination, higher-order conditioning, sensory preconditioning.
3. Little Albert and Mary Cover Jones.
4. From contiguity to contingency: Rescorla's extra shocks; Kamin's blocking; the Rescorla-Wagner equation with a worked trial; strengths and failures (latent inhibition).
5. Preparedness: Garcia and Koelling; Seligman's continuum; Öhman.
6. Applications: phobias, exposure as inhibitory learning, taste aversion in chemotherapy, conditioned drug tolerance.
:::

:::example Q2. Explain schedules of reinforcement with examples, and discuss their applications. (10 marks)
1. Continuous versus partial reinforcement; the partial reinforcement extinction effect.
2. Table of FR, VR, FI and VI: rule, response pattern and one Indian example each. Draw the four lines: the pause, the steep line, the scallop and the steady slope.
3. Concurrent schedules and the matching law.
4. Applications: token economies, gambling and app design, workplace incentives, differential reinforcement in ABA.
:::

:::example Q3. Critically evaluate the multi-store model of memory, and compare it with the working memory model and levels of processing. (15 marks)
1. Atkinson-Shiffrin: the three stores with duration, capacity and coding; evidence (Sperling, Miller, Peterson and Peterson, Conrad, Baddeley 1966, the serial position curve, Glanzer and Cunitz, H. M. and K. F.).
2. Critiques: unitary stores, the role of rehearsal, K. F.
3. Working memory: the four components with evidence for each (word length, articulatory suppression, dual tasks, the episodic buffer).
4. Levels of processing: Craik and Tulving; criticisms (circularity, transfer-appropriate processing).
5. Synthesis and applications (education, clinical assessment).
:::

:::example Q4. "Memory is reconstructive." Discuss with reference to research on schemas, eyewitness testimony and false memory. (15 marks)
1. Bartlett, schemas and scripts.
2. Loftus and Palmer, and the misinformation effect.
3. What makes a witness less accurate; the cognitive interview; identification parades in India.
4. False memories: lost in the mall, faked photographs, the DRM lists. Flashbulb memories.
5. Recovered memories and what this means for therapists. Conclusion.
:::

### Short notes (5 marks each)
Pick one from each line and write five sentences: what it is, who, the evidence, a use, a criticism.
- **Signals**: spontaneous recovery, blocking, Rescorla-Wagner model, taste aversion, two-factor theory.
- **Consequences**: learned helplessness, partial reinforcement extinction effect, token economy, systematic desensitisation.
- **Knowledge**: latent learning, insight learning, Bobo doll studies, self-efficacy.
- **Stores**: Sperling's partial report, serial position effect, working memory, long-term potentiation.
- **Out again**: encoding specificity, proactive and retroactive interference, Ebbinghaus's forgetting curve.
- **Clinic and court**: Korsakoff syndrome, H. M., cognitive interview, flashbulb memory.

### Three model short notes

:::word Short note: learned helplessness
Seligman and Maier used three groups of dogs: shock they could stop, the same shock without control (yoked), and no shock. Later all could escape by jumping a low barrier. About two-thirds of the yoked dogs did not. The other groups learned quickly.

Helplessness became a model of depression. The reformulated theory added explanations: people who see bad events as internal, stable and global are at greater risk.

Criticism: dogs are not people. The authors later concluded that passivity is the body's first answer to long stress, and that what is learned is control.
:::

:::word Short note: long-term potentiation
LTP is a long-lasting strengthening of a synapse after a short, fast burst of activity. Bliss and Lømo first showed it in the rabbit hippocampus. It needs NMDA receptors. These open only when glutamate is bound **and** the receiving cell is already active, which is Hebb's rule.

Calcium then flows in, and more AMPA receptors are placed in the membrane. The late phase needs new protein. Rats with blocked NMDA receptors cannot learn the Morris water maze. LTP is the leading cell model of memory.
:::

:::word Short note: encoding specificity
A hint helps recall as far as it was present when the memory was formed (Tulving and Thomson). Divers recalled about 40 percent better when they learned and were tested in the same place. Things learned after alcohol come back better after alcohol.

Uses: the cognitive interview takes the witness back to the scene in the mind. Students can revise under exam-like conditions or in many places.
:::


## 5.5 Viva rapid-fire [core]
Cover the answers and say yours aloud. One short sentence is enough.

:::viva
Define learning. :: A relatively permanent change in behaviour or its potential due to experience.
Who discovered classical conditioning? :: Ivan Pavlov.
Best temporal arrangement for conditioning? :: Delay (forward) conditioning.
What does spontaneous recovery show? :: Extinction suppresses rather than erases learning.
Who did the Little Albert study? :: Watson and Rayner, 1920.
Who counterconditioned Peter's fear of rabbits? :: Mary Cover Jones, 1924.
Who showed contingency matters more than contiguity? :: Robert Rescorla, 1968.
Who discovered blocking? :: Leon Kamin, 1969.
What is the prediction error in Rescorla-Wagner? :: Lambda minus the sum of V.
What does Rescorla-Wagner fail to explain? :: Latent inhibition, spontaneous recovery and renewal.
Bright, noisy, tasty water study? :: Garcia and Koelling, 1966.
Who proposed preparedness? :: Martin Seligman.
Law of effect, by whom? :: Edward Thorndike.
Who built the operant chamber? :: B. F. Skinner.
Negative reinforcement does what to behaviour? :: Increases it, by removing something aversive.
Two-factor theory, by whom? :: O. H. Mowrer.
Schedule with the highest steady rate? :: Variable ratio.
Schedule producing a scallop? :: Fixed interval.
Who proposed the matching law? :: Richard Herrnstein.
Instinctive drift, by whom? :: Keller and Marian Breland.
Latent learning study? :: Tolman and Honzik, 1930.
Insight learning in chimps? :: Wolfgang Köhler.
Learning sets? :: Harry Harlow.
Four processes of observational learning? :: Attention, retention, reproduction, motivation.
Strongest source of self-efficacy? :: Mastery experiences.
Reciprocal inhibition, by whom? :: Joseph Wolpe.
First token economy on a ward? :: Ayllon and Azrin, 1968.
Guthrie's three habit-breaking methods? :: Threshold, fatigue, incompatible response.
Hull's key motivational concept? :: Drive reduction.
Stimulus sampling theory? :: William Estes.
Who discovered LTP? :: Bliss and Lømo, 1973.
Coincidence-detecting receptor? :: NMDA receptor.
Dopamine signals what? :: Reward prediction error.
Who first studied memory experimentally? :: Hermann Ebbinghaus, 1885.
Partial report technique? :: George Sperling, 1960.
Magical number? :: Seven, plus or minus two, from George Miller.
Modern estimate of STM capacity? :: About four chunks (Cowan).
What abolishes the recency effect? :: A filled delay before recall.
Four components of working memory? :: Central executive, phonological loop, visuospatial sketchpad, episodic buffer.
Levels of processing, by whom? :: Craik and Lockhart, 1972.
Episodic versus semantic distinction? :: Endel Tulving, 1972.
Divers context study? :: Godden and Baddeley, 1975.
Old learning disrupting new? :: Proactive interference.
War of the Ghosts? :: Frederic Bartlett, 1932.
Smashed versus contacted? :: Loftus and Palmer, 1974.
Lost in the mall? :: Loftus and Pickrell, 1995.
Cause of Korsakoff syndrome? :: Thiamine deficiency.
Hallmark of Korsakoff syndrome? :: Anterograde amnesia with confabulation.
Who operated on H. M.? :: William Scoville, 1953.
Ribot's law? :: Recent memories are more vulnerable than older ones.
Indian memory scale with ten subtests? :: PGI Memory Scale.
:::

## 5.6 Module test [core]
Answer every question before checking. Your best score is saved.

:::mcq
Q: In Pavlov's terms, a once-neutral stimulus that now elicits a learned response is the:
- Unconditioned stimulus
- Unconditioned response
- *Conditioned stimulus
- Conditioned response
> The conditioned stimulus is the once neutral thing that now works as a signal. The unconditioned stimulus works without learning. The unconditioned response and the conditioned response are reactions, not things in the world.

Q: Which arrangement typically produces the weakest conditioning?
- Delay
- Trace with a short gap
- *Backward
- Delay with a long CS
> Backward is weakest, because the signal comes after the event. Delay is the strongest, also with a long CS. Trace with a short gap still works well.

Q: A child afraid of a dentist's drill also becomes afraid of a kitchen mixer's whirr. This is:
- Discrimination
- *Generalisation
- Higher-order conditioning
- Latent inhibition
> Generalisation is right: the mixer sounds like the drill. Discrimination would keep the fear to the drill. Higher-order conditioning needs one signal to be paired with another. Latent inhibition is slow learning about a thing met often before.

Q: Statement I: Extinction erases the original CS-UCS association. Statement II: Renewal shows that extinction is context-dependent.
- Both statements are correct
- Neither statement is correct
- Only Statement I is correct
- *Only Statement II is correct
> Only Statement II is correct. Statement I is wrong because spontaneous recovery, renewal and reinstatement show that the first learning survives. So both statements cannot be correct, and it is not true that neither is.

Q: Rats receiving tone-shock pairings plus extra unsignalled shocks show little fear of the tone. This finding is from:
- *Robert Rescorla
- Garcia and Koelling
- Ivan Pavlov
- Leon Kamin
> Robert Rescorla did this contingency study. Garcia and Koelling studied taste and illness. Ivan Pavlov thought closeness in time was enough. Leon Kamin discovered blocking.

Q: In Kamin's experiment, prior training to a noise reduced learning about a light added later. This is:
- Overshadowing
- Sensory preconditioning
- Latent inhibition
- *Blocking
> Blocking is right: the trained noise had already predicted the shock. In overshadowing the stronger of two new signals wins. Sensory preconditioning links two neutral signals. Latent inhibition comes from meeting one signal alone many times.

Q: In ΔV = αβ(λ − ΣV), on an extinction trial λ equals:
- One
- *Zero
- The current ΣV
- The value of α
> Zero is right, because no event comes, so there is nothing to support any strength. One would be the value on a trial with the event. The current ΣV is what is expected, not what comes. The value of α is about how noticeable the signal is.

Q: Rats made ill after drinking flavoured water avoided the taste but not the accompanying light and click. This demonstrates:
- Contiguity theory
- Stimulus generalisation
- *Biological preparedness
- Learned helplessness
> Biological preparedness is right: the body links illness with taste. Contiguity theory would expect all three signals to be learned. Stimulus generalisation is spread to similar things. Learned helplessness is giving up after no control.

Q: A student studies more to avoid a scolding from her parents. The scolding being avoided acts as:
- *Negative reinforcement
- Positive punishment
- Negative punishment
- Positive reinforcement
> Negative reinforcement is right: studying keeps something unpleasant away, and she studies more. Positive punishment and negative punishment would make her study less. Positive reinforcement would add something pleasant.

Q: Match the schedule with its pattern: (a) FR, (b) VR, (c) FI, (d) VI. (i) Scallop; (ii) Post-reinforcement pause; (iii) Highest steady rate; (iv) Moderate steady rate.
- *a-ii, b-iii, c-i, d-iv
- a-ii, b-iii, c-iv, d-i
- a-iii, b-ii, c-i, d-iv
- a-i, b-iii, c-ii, d-iv
> FR gives a pause, VR the highest steady rate, FI the scallop and VI a moderate steady rate. The second choice swaps the two interval patterns. The third swaps the two ratio patterns. The last swaps the pause and the scallop.

Q: Which form of reinforcement would produce behaviour most resistant to extinction?
- Continuous
- Fixed interval
- Fixed ratio
- *Variable ratio
> Variable ratio lasts longest, since long runs without reward are normal. Continuous reward dies out fastest. Fixed interval and fixed ratio are easier to predict, so the change is noticed sooner.

Q: Assertion (A): Avoidance behaviour in phobias is very persistent. Reason (R): Avoidance is negatively reinforced by fear reduction and prevents disconfirmation of the feared outcome.
- A is true, R is false
- *Both are true, and R explains A
- A is false, R is true
- Both are true, but R does not explain A
> Both are true, and R explains A: relief rewards avoiding, and the person never finds out that it was safe. A choice that calls A or R false goes against the evidence. The last choice misses that R gives the very reason.

Q: In the original learned helplessness experiments, the critical comparison was between dogs given escapable shock and dogs given:
- No shock at all during training
- Food rewards for pressing the panel
- *Identical, inescapable (yoked) shock
- Shock only later, in the shuttle box
> Identical, inescapable (yoked) shock is the key comparison, because only control was different. No shock at all was the third group, not the critical one. Food rewards were not used. The shuttle box was the later test for everyone.

Q: Pigeons fed every 15 seconds regardless of behaviour developed rituals. Skinner called this:
- Instinctive drift
- Shaping by chance
- *Superstitious behaviour
- Learned helplessness
> Superstitious behaviour is right: food came by chance after some movement. Instinctive drift is sliding back to natural behaviour. Shaping is done on purpose, step by step. Learned helplessness is giving up.

Q: Which researcher is linked to cognitive maps?
- Hull
- Guthrie
- Estes
- *Tolman
> Tolman wrote of cognitive maps. Hull is known for drive reduction, Guthrie for one-trial learning, and Estes for stimulus sampling.

Q: Which is NOT a mark of insight learning according to Köhler?
- *A slow fall in errors over many trials
- Transfer of the solution to new problems
- A sudden solution after a pause
- Retention of the solution on later trials
> A slow fall in errors over many trials is trial and error, not insight. Transfer, a sudden solution and retention are all marks that Köhler described.

Q: Arrange in chronological order: (1) Rescorla-Wagner model, (2) Thorndike's puzzle box, (3) Bandura's Bobo doll study, (4) Pavlov's Nobel Prize.
- 4, 2, 3, 1
- *2, 4, 3, 1
- 2, 4, 1, 3
- 4, 2, 1, 3
> The order is the puzzle box around 1898, the Nobel Prize in 1904, the Bobo doll in 1961 and the model in 1972. The choices that begin with 4 put the prize before the puzzle box. The choice ending in 1, 3 puts the model before the doll.

Q: According to Bandura, self-efficacy is most strongly built by:
- *Personal mastery experiences
- Watching others succeed
- Verbal persuasion
- Reducing physiological arousal
> Personal mastery experiences are the strongest source. Watching others succeed, verbal persuasion and a calmer body help too, but less.

Q: Long-term potentiation depends critically on:
- GABA-A receptors
- *NMDA glutamate receptors
- Dopamine D2 receptors
- Nicotinic receptors
> NMDA glutamate receptors are needed, because they open only when two things happen together. GABA-A receptors quieten cells. Dopamine D2 and nicotinic receptors do other work and are not the key here.

Q: Sperling's partial report technique demonstrated that iconic memory:
- Lasts about 18 seconds without rehearsal
- Holds only about four items at a time
- *Holds most of a display but fades fast
- Codes information mainly acoustically
> It holds most of a display but fades fast. About 18 seconds belongs to the Petersons' study of short-term memory. About four items is what people could name, not what the store held. Coding by sound belongs to short-term memory.

Q: In the Petersons' study, rapid forgetting over 18 seconds was later attributed largely to:
- Decay of the memory trace with time
- Motivated forgetting of dull material
- Retroactive interference from counting
- *Proactive interference from earlier trials
> Proactive interference from earlier trials is right, since hardly anything was lost on the very first trial. That speaks against trace decay. Motivated forgetting needs a reason to forget. Counting was the same on every trial, so it cannot explain why later trials were worse.

Q: The word length effect is evidence for the:
- Central executive
- Episodic buffer
- *Phonological loop
- Visuospatial sketchpad
> The phonological loop is right, because it holds about as much as we can say in two seconds. The central executive stores nothing. The episodic buffer joins pieces together. The visuospatial sketchpad holds pictures and places.

Q: Which of these is an implicit memory?
- Recalling the name of your first school
- Knowing the capital of the state of Kerala
- Remembering your last birthday party
- *Faster completion of a word stem seen earlier
> Faster completion of a word stem seen earlier is priming, which works without remembering. Your school's name, the capital of Kerala and your last birthday party are all brought to mind and told, so they are explicit.

Q: Learning in a happy mood and recalling better in a happy mood illustrates:
- Context-dependent memory for places
- *Mood-dependent memory
- Levels of processing at encoding
- Retroactive interference from mood
> Mood-dependent memory is right: the mood at learning becomes a hint. Context-dependent memory is about places. Levels of processing is about depth of thinking. Interference is about other learning.

Q: Bartlett's participants changed "canoes" to "boats" in their retellings. This is:
- *Familiarisation
- Shortening
- Rationalisation
- Confabulation
> Familiarisation is right: a strange thing was replaced by a familiar one. Shortening drops details. Rationalisation explains puzzling parts. Confabulation is filling gaps in a memory illness.

Q: Which technique is part of the cognitive interview?
- Asking leading questions to test the witness
- *Recalling events in a different order
- Showing a photograph of the suspect first
- Hypnotising the witness
> Recalling events in a different order is one of the four techniques. Leading questions, showing a photograph of the suspect and hypnotising the witness can all change the memory.

Q: A man with long-standing alcohol use cannot learn new information and fills gaps with fluent, false stories. The likely diagnosis and cause are:
- Alzheimer's disease; amyloid
- Transient global amnesia; unknown
- *Korsakoff syndrome; thiamine deficiency
- Dissociative amnesia; trauma
> Korsakoff syndrome from lack of thiamine is right: no new learning, and made-up answers that he believes. Alzheimer's disease begins slowly and is not caused by alcohol in this way. Transient global amnesia is over within hours. Dissociative amnesia usually spares new learning.

Q: H. M. improved at mirror drawing over several days without remembering having practised. This shows:
- That his episodic memory was still intact
- That only his recency effect was preserved
- That the hippocampus is where skills are stored
- *That declarative and procedural memory dissociate
> It shows that declarative and procedural memory dissociate, since the skill grew and the practice was forgotten. His episodic memory was not intact. The recency effect is about lists. The hippocampus was gone, so it cannot be where skills are stored.

Q: Heroin-tolerant rats were more likely to die from a large dose given in a new environment. This supports:
- *Conditioned compensatory responses
- Blocking of the drug cue by the room
- Latent learning of the new environment
- Learned helplessness after injections
> Conditioned compensatory responses is right: the usual cues were missing, so the body did not prepare. Blocking needs an earlier signal that predicts the same thing. Latent learning and learned helplessness do not explain a fatal dose.

Q: Which is the best evidence-based approach for a therapist concerned that a client may have "repressed" abuse memories?
- Use hypnosis to bring the memories back
- Use guided imagery of what might have happened
- Tell the client that abuse is almost certain
- *Treat current problems; ask open questions
> Treat current problems and ask open questions. Hypnosis and guided imagery can create false memories. Telling the client that abuse is almost certain plants the idea.
:::
`;
