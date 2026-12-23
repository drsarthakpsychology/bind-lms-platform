import { act } from "@/lib/study/activities";
import type { ModuleMeta } from "@/lib/study/types";
import { doseTable, medDoses, notesTable } from "@/lib/meds/study-table";
import { advanced } from "./antipsychotics-2";
import { examZone } from "./antipsychotics-3";

export const meta: ModuleMeta = {
  id: "antipsychotics",
  num: 11,
  title: "Antipsychotics",
  emoji: "🧠",
  tagline: "From what psychosis does to dopamine, to every class, its risks and clozapine, to receptor occupancy, muscarinic drugs and the newest injections",
  when: "Psychopharmacology",
  outcomes: [
    "Explain in plain words what psychosis is, what dopamine does, and how an antipsychotic travels from a tablet or injection to the brain",
    "Link each dopamine pathway to a benefit or side effect, and compare first and second generation antipsychotics with Indian brands and typical doses",
    "Recognise and treat dystonia, akathisia, parkinsonism, tardive dyskinesia and NMS, and tell NMS from serotonin syndrome",
    "Use clozapine, long-acting injections and rapid tranquillisation safely, with physical health, QT and metabolic monitoring",
    "Explain D2 occupancy, partial agonism, 5-HT2A and muscarinic mechanisms, CYP1A2 and smoking, treatment resistance and the newest US approvals",
  ],
  writeTask:
    "On paper, from memory: the four dopamine pathways with what blocking each does; a table of eight antipsychotics (class, receptor highlights, Indian brand, typical dose, two key side effects); the four movement side effects with timing and treatment; NMS against serotonin syndrome; the clozapine start-up and monitoring checklist with the smoking rule; and the occupancy window. Then check and correct in red.",
  activities: [
    act.lesson("ap-1", "Quiz: typical vs atypical", "Classes and side-effect profiles."),
    act.lesson("ap-2", "Quiz: clozapine and NMS", "The emergencies."),
    act.scenarios("antipsychotics", "Patient case: “I can't sit still”", "Spotting akathisia before it becomes a crisis."),
    act.detective("Clinic detective", "Guess the medicine from its clues."),
  ],
  noteId: "antipsychotics",
};

const p1 = String.raw`

# Part 0 · Starting: psychosis, dopamine and how the medicine gets there

## 0.1 What psychosis is, in plain words [core][starting]
Before the medicines, meet the problem they treat. [[Psychosis = losing touch with the reality that other people share]] means losing touch with shared reality. The person is not "mad" or "possessed". The brain is giving them experiences and beliefs that feel completely real to them, but that nobody else can share.

Think of Ravi, 22, from Indore. He hears his neighbours insulting him through the wall at night. The flat next door is empty. To Ravi the voices are as real as your voice is to you. If you tell him "it is nothing", he only learns that you do not believe him.

### Voices and fixed beliefs
Two experiences stand out in psychosis.

- [[Hallucinations = hearing, seeing or feeling something that is not there]] are perceptions with nothing outside to cause them. Hearing voices is the most common kind.
- [[Delusions = fixed, false beliefs held with total certainty, not explained by culture and not changed by evidence]] are fixed, false beliefs. The person is certain, the belief does not come from their culture, and evidence does not change it. "The neighbours have put a camera in my wall." "I have been chosen to save India."

One is about the senses and the other is about belief. Ravi hears the insults: that is a hallucination. He is sure the neighbours plan to kill him: that is a delusion.

:::sounds How it can sound in a clinic
"Didi, they talk about me on the TV news, they know what I'm thinking." "The voice tells me I'm useless, all day." "I don't feel like doing anything. Sab bekaar lagta hai." (Everything feels pointless.)
:::

### The quieter symptoms
Some changes are easy to miss because nothing dramatic happens. The person talks less, stops meeting friends, shows little feeling on the face and does not start things. These are [[negative symptoms = losses of something normal, such as drive, emotion, speech and social contact]]. "Negative" here does not mean bad. It means that something normal has gone missing.

Voices and delusions are [[positive symptoms = experiences added by the illness, such as voices, delusions and disorganised speech]], because something has been added.

A third group concerns thinking: poor attention, memory and planning. These are [[cognitive symptoms = problems with attention, memory and planning]]. A student with these may read one page ten times and keep nothing.

Families often call the negative symptoms laziness. Explaining that they are part of the illness can change how a whole home treats the person.

### What antipsychotics help, and what they do not
An [[antipsychotic = a medicine that reduces psychosis, mainly by turning down dopamine signals]] helps some of these symptoms much more than others. Compare the last column.

| Group of symptoms | What you notice | How well antipsychotics help |
|---|---|---|
| Positive | Voices, delusions, disorganised speech | Usually well |
| Negative | Low drive, flat emotion, withdrawal | Only a little |
| Cognitive | Poor attention, memory, planning | Little |
| Mood and anxiety | Fear, low mood | Partly |

This table explains a common disappointment. The voices stop, yet the son still sits in his room. The medicine has done its job. The rest needs therapy, family work and a slow return to activity, as in [[what helps in psychosis -> psychosis/0.5]].

### Sort the symptoms yourself
Ask one question of each card. Has something been added, has something gone missing, or is thinking itself harder?

:::widget sort
{"prompt": "Positive, negative or cognitive symptom? Place each card.", "buckets": ["Positive", "Negative", "Cognitive"], "items": [{"text": "Hears a voice commenting on everything she does", "bucket": 0}, {"text": "Sits for hours without starting anything", "bucket": 1, "why": "Loss of drive (avolition) is a negative symptom: something normal is missing."}, {"text": "Believes the electricity board is reading his thoughts", "bucket": 0}, {"text": "Cannot keep a phone number in mind long enough to dial it", "bucket": 2, "why": "Working memory problems are cognitive symptoms."}, {"text": "Face shows little emotion, voice is flat", "bucket": 1}, {"text": "Speech jumps between unrelated topics", "bucket": 0, "why": "Disorganised speech is grouped with the positive symptoms."}, {"text": "Struggles to plan a simple bus journey", "bucket": 2}]}
:::

:::recall
1. What does psychosis mean in plain words? || Losing touch with shared reality: hallucinations and delusions that feel completely real.
2. Define a delusion. || A fixed, false belief held with certainty, not explained by culture, and not changed by evidence.
3. Name the three main groups of symptoms in schizophrenia. || Positive, negative, cognitive.
4. Which group do antipsychotics help most? || Positive symptoms.
:::

:::mcq
Q: A young man has stopped bathing, no longer meets friends and shows little emotion, but has no voices or unusual beliefs now. These are mainly:
- Positive symptoms
- *Negative symptoms
- Side effects only
- Mania
> Drive, emotion and social contact have gone missing, so these are negative symptoms. Positive symptoms would be voices or unusual beliefs, and he has none now. Side effects only is wrong, because nothing says he takes a medicine. Mania brings more energy and talk, not less.
:::

## 0.2 Dopamine: the brain's "this matters" signal [core][starting]
Why should one chemical messenger have so much to do with voices and beliefs? Begin with its normal job. [[Dopamine = a chemical messenger in the brain used for movement, motivation, reward and marking what matters]] is made by small groups of cells deep in the middle of the brain. It passes signals from one nerve cell to the next.

What it does depends on where the fibres go:

- **Movement:** starting and smoothing what your body does.
- **Motivation and reward:** wanting something and working for it.
- [[Salience = how important and worth attention something feels]]: marking one thing out of thousands as "look at this".

:::widget link
{"figure": "dopamine-pathways", "title": "The dopamine pathways in the brain", "note": "For now, notice only that dopamine starts in a small place and travels to several parts of the brain. The names come later."}
:::

### When ordinary things feel too important
Imagine that dopamine is released in the wrong amount, at the wrong moment. A stranger's cough, a number plate and a news headline all seem to carry a message. This is called [[aberrant salience = ordinary things feeling strangely important because of excess dopamine signals]].

The mind cannot leave such a feeling unexplained. It looks for a reason: "They are signalling to each other about me." That explanation can harden into a delusion. A person's own thoughts, felt as loud and foreign, may be heard as voices.

:::analogy A faulty highlighter
Dopamine is like a highlighter pen that marks only what truly matters. In psychosis the highlighter leaks and everything gets marked. The person then tries to understand why all these random things feel so meaningful.
:::

### From a dopamine surge to a delusion
Tap through the steps in order. Notice that the belief comes near the end. It is the mind's answer to a strange feeling.

:::widget flow
{"title": "How too much dopamine can turn into a delusion", "layout": "chain", "nodes": [{"id": "d1", "label": "Stress, genes, cannabis, early life", "detail": "Many risk factors together make the dopamine system over-sensitive. No single cause."}, {"id": "d2", "label": "Too much dopamine released", "detail": "Brain scans show more dopamine is made and released in the striatum of people with psychosis, especially before a first episode."}, {"id": "d3", "label": "Random things feel important", "detail": "A look, a sound or a coincidence is tagged as deeply significant. This is aberrant salience."}, {"id": "d4", "label": "The mind seeks an explanation", "detail": "Feeling that something is going on, the person looks for a reason. Culture, fears and past experiences shape the story."}, {"id": "d5", "label": "A delusion forms", "detail": "'The neighbours are watching me' explains the strange feeling. Once formed, it bends new evidence to fit."}], "caption": "Antipsychotics act at step 2 to 3: they quieten the dopamine signal, so new things stop feeling so charged. Old beliefs then fade slowly, often with help from therapy."}
:::

This is one strong idea about psychosis, not the whole story. Other messengers and life events matter too, as in [[the causes of schizophrenia -> psychosis/2.1]].

### See too much dopamine, then block it
The gap between two nerve cells is called a [[synapse = the tiny gap where one nerve cell passes a chemical signal to the next]]. Dopamine crosses it and fits into a [[receptor = a protein on a cell that a messenger fits into, like a key in a lock]] on the other side. First flood the gap, then block the receptor.

:::widget release
{
 "transmitter": "dopamine",
 "title": "Too much dopamine, then a blocker",
 "caption": "Pick Amphetamine and play: the pump runs backwards and floods the gap with dopamine even without a signal. Repeated high doses can produce psychosis in healthy people, one of the clues behind the dopamine idea. Now pick Antagonist: dopamine is still released, but it cannot reach the receptor. That is, in one picture, what every older antipsychotic does."
}
:::

### What an antipsychotic does, in one sentence
Almost every antipsychotic **blocks [[dopamine D2 receptors = the type of dopamine receptor that nearly all antipsychotics act on]]**, one kind of lock that dopamine fits into. With enough of these locks covered, the signal that was too loud is turned down.

So the medicine does not remove a belief directly. It lowers the feeling that everything is important. New coincidences stop feeling charged, and the old belief slowly loses its fuel. This is why voices and fear often ease first, and firm beliefs take longer.

:::widget figure
{"id": "antipsychotic-d2"}
:::

### Block the lock, or turn it down
There are two ways to quieten the signal. An [[antagonist = a medicine that sits in a receptor and blocks it without switching it on]] covers the lock. A [[partial agonist = a medicine that switches a receptor only partly on, so it lowers a strong signal and supports a weak one]] sits in the lock and turns it part of the way.

:::widget receptor
{"receptor": "D2", "title": "Dopamine's D2 lock: three ways a medicine can sit in it", "caption": "Dopamine is the full agonist. Haloperidol, risperidone and olanzapine act as antagonists: they block the lock. Aripiprazole is a partial agonist: it turns the lock about a third of the way on. Notice how a partial agonist lowers the signal when dopamine is high, but keeps some signal when dopamine is low."}
:::

Most antipsychotics are antagonists. Aripiprazole is the best known partial agonist. You will meet it again when choosing a medicine in 1.3.

:::recall
1. Name three jobs dopamine does. || Movement, motivation and reward, salience (marking what matters).
2. What is aberrant salience? || Ordinary things feeling strangely important because of excess dopamine signalling.
3. What does almost every antipsychotic do? || Blocks dopamine D2 receptors (some are partial agonists).
:::

:::mcq
Q: Which statement about dopamine and psychosis is most accurate?
- Psychosis is caused only by too little dopamine, so medicines that raise it should help the voices
- *Excess dopamine release in the striatum can make random things feel meaningful, feeding delusions
- Dopamine controls only movement, so its link with voices and delusions is a side effect of medicines
- Antipsychotics raise dopamine signals in the striatum until random things stop feeling full of meaning
> Excess dopamine release in the striatum gives random things too much meaning, and that feeds delusions. Psychosis is not caused by too little dopamine, and medicines that raise it can make voices worse. Dopamine controls more than movement: its link with motivation, reward and salience is not a side effect of medicines. Antipsychotics do not raise dopamine signals in the striatum: they turn them down, and that is why random things stop feeling special.
:::

## 0.3 How an antipsychotic reaches the brain: tablet, injection or depot [core][starting]
You know which lock the medicine must reach. How does it get there? The way it is given decides three things: how fast it works, how steady its level stays, and what can go wrong.

Two people can take the same medicine and need different routes. Ravi's mother gives him a tablet each night and it works well. Salim, 41, stops his tablets every few months and lands in hospital each time. For him an injection that lasts a month may change his life.

### The four ways to give it
| Way given | How fast it works | Good for | Watch for |
|---|---|---|---|
| Tablet or melt | Hours; full benefit takes longer | Most people | Missed doses |
| Liquid | Hours | Swallowing problems, checking it is taken | Measuring the dose |
| Short-acting injection into muscle | Minutes to an hour | Severe agitation | Muscle spasm, low blood pressure, slow breathing with sedatives |
| Long-acting [[depot = an injection that forms a store in the body and releases medicine slowly for weeks]] | Builds over days to weeks | Relapse after stopping tablets, or personal choice | Sore injection site; cannot be taken back |

Notice that the two injections do opposite jobs. The short-acting one is for an emergency now. The depot is for staying well over months, and it does nothing for a crisis tonight.

### Follow the tablet and the depot
Choose a route and follow it to the brain. The tablet must pass the gut and the liver first. The depot skips both.

:::widget journey
{"drug": "olanzapine", "target": "dopamine D2 and serotonin 2A receptors in the striatum and cortex", "routes": ["oral", "depot"], "notes": {"mouth": "An olanzapine tablet (or a melt-in-the-mouth version that dissolves on the tongue) is swallowed.", "gut": "It is absorbed well; food makes little difference. Levels peak about five to eight hours later.", "liver": "On its first pass about 40% is broken down, mostly by the enzyme CYP1A2. Tobacco smoke speeds this enzyme up, so smokers need higher doses.", "muscle": "The monthly olanzapine depot is injected deep into the buttock muscle. A newer once-a-month version is injected under the skin of the belly or arm.", "slow": "The medicine leaks out of the muscle reservoir over weeks. Rarely, a little escapes into the blood too fast after the muscle injection and causes heavy sleepiness and confusion, so patients are watched for some hours afterwards.", "blood": "Most of the drug is carried on blood proteins. Only the free part crosses into the brain.", "bbb": "Olanzapine is fat-soluble and crosses easily.", "out": "The liver changes it into inactive products removed by kidneys and gut. Half is gone in about one and a half days, so once a day is enough."}, "caption": "Switch between Tablet and Depot injection. The tablet gives a daily peak and trough; the depot gives a steady level that keeps going even if the person forgets."}
:::

### The steady level of a depot
A tablet gives a rise and a fall every day. When it is missed for some days, the level drops and protection goes with it. A depot leaks out slowly, so the level is nearly flat.

This steadiness is also its cost. If a side effect appears, the injected dose cannot be removed. This is why a person first tries the same medicine as a tablet. If the tablet suits them, the injection probably will too.

:::widget guess
{"prompt": "A long-acting antipsychotic injection is often given once every how many weeks? (Pick the most common interval.)", "min": 1, "max": 26, "unit": "weeks", "answer": [2, 4], "reveal": "Most depots are given every 2 to 4 weeks. Some newer ones last longer: paliperidone has versions given every 3 months and every 6 months, and aripiprazole has a version given every 2 months.", "clinician": "Haloperidol decanoate every 4 weeks; fluphenazine decanoate every 2 to 5 weeks; flupentixol decanoate every 2 to 4 weeks; zuclopenthixol decanoate every 1 to 4 weeks; paliperidone palmitate monthly, 3-monthly or 6-monthly; aripiprazole monthly or 2-monthly."}
:::

### Smoking changes some levels
[[CYP1A2 = a liver enzyme that breaks down clozapine and olanzapine, and that tobacco smoke speeds up]] is one of the liver's tools for breaking down medicines. **Tobacco smoke makes it work faster.** So smokers have lower levels of olanzapine and clozapine and often need more.

The danger comes when smoking stops. The enzyme slows down, and the same tablets now give a much higher level. A man who stops bidis because he is admitted to hospital can become drowsy and unwell within days. Always ask about smoking, and tell the doctor when it changes. The full story is in [[enzymes that speed up and slow down -> pharmacokinetics/1.3]].

:::recall
1. Name four ways an antipsychotic can be given. || Tablet or melt, liquid, short-acting injection, long-acting depot.
2. Why does smoking change olanzapine and clozapine levels? || Tobacco smoke speeds up the liver enzyme CYP1A2, so levels fall.
3. Who might prefer a depot? || People who relapse after stopping tablets, or who find daily tablets hard and choose an injection.
:::

:::mcq
Q: Which statement about long-acting injections is TRUE?
- They work within minutes, so they are the first choice when someone is about to be violent
- *They give steady levels for weeks, but cannot be removed quickly if side effects occur
- They have no side effects, because the medicine goes around the stomach
- They are only for violent patients, and a court order is needed before the first dose
> The level stays steady for weeks, and that same dose cannot be taken back if side effects come. They do not work within minutes: that is a short-acting injection. They do have side effects, the same as the tablet, even though they go around the stomach. They are not only for violent patients, and no court order is needed: many calm people choose them.
:::

## 0.4 What antipsychotics do and don't do, and the side effects people notice [core][starting]
Families ask two things: "Will it cure him?" and "Will it make him a zombie?" You can now answer both honestly.

**What they do well**

- Reduce voices, delusions and disorganised talk, often within days to weeks.
- Calm the fear and agitation that come with psychosis.
- Prevent relapse when they are continued.
- Treat mania. Some also help bipolar depression, severe agitation, delirium and Tourette's.

### What they do not do
They do not change personality, and they are not addictive. Used well, they do not "knock people out" either. Heavy sleepiness is a side effect to report, not a sign that the medicine is working.

They help negative and cognitive symptoms only a little. Rehabilitation, family work and therapy carry that part.

They also do not cure. They hold the illness quiet while they are taken, much as blood pressure tablets do. This matters most when someone feels well and wants to stop.

### Why stopping is risky
Before you open the answer, make a real guess. Many students guess far too low.

:::widget guess
{"prompt": "After stopping antipsychotics following a first episode of psychosis, roughly what percentage of people relapse within a few years?", "min": 0, "max": 100, "unit": "%", "answer": [70, 90], "reveal": "Around 4 in 5 in older studies, over about five years. Continuing medicine roughly halves the risk of relapse. People still have the right to make an informed choice, and some do stay well off medicine.", "clinician": "In a well-known five-year follow-up of first-episode patients, cumulative relapse was about 80%, and stopping medicine raised the risk of relapse about fivefold. Trials of guided dose reduction after a first episode show more early relapses but mixed long-term functional results, so this remains an informed, shared decision."}
:::

Relapse rarely comes the next day. Weeks pass, nothing happens, and that seems to prove the medicine was not needed. So the message for families is: do not stop suddenly, talk to the doctor first.

### The side effects people notice
Every side effect has a plain reason. The medicine reaches other places and other receptors than the ones we want.

| What the person notices | Plain explanation |
|---|---|
| Stiffness, shaking, slowness | Dopamine blocked in the movement circuit |
| Restless legs, cannot sit still | A movement side effect called [[akathisia = a painful inner restlessness with an urge to keep moving]] |
| Hunger and weight gain | Histamine and serotonin 2C receptors blocked; sugar and fat handled differently |
| Sleepiness | Histamine receptors blocked |
| Missed periods, breast milk, low sex drive | [[Prolactin = a pituitary hormone that makes breast milk and can stop periods]] rises |
| Dizziness on standing | Alpha-1 receptors blocked, so blood pressure drops |
| Dry mouth, constipation | Acetylcholine receptors blocked |

Akathisia is the one most often missed, because it looks like agitation. Ask: "Do you feel restless inside?"

### Signs that need a doctor today
:::safety Go to hospital the same day
- **High fever with stiffness or confusion.** This may be a rare, dangerous reaction called NMS. The antipsychotic is stopped.
- **A painful spasm** of the neck, jaw, tongue or eyes.
- **Fainting,** or a fit.
- **Unbearable restlessness,** above all with thoughts of dying.
- **On clozapine:** fever or sore throat, chest pain, breathlessness, no stool for 2 to 3 days. With belly pain, swelling or vomiting, go to hospital now.
:::

Give this list to the family in their own language when the medicine is started, not after something has gone wrong. Each item is explained later, starting with [[the movement side effects -> antipsychotics/2.1]].

### Why standing up can make you dizzy
One example shows how a side effect follows from a receptor. Blood vessels must tighten when you stand, or blood falls to the legs. The alpha-1 receptor gives that order. Some antipsychotics block it.

:::widget receptor
{
 "receptor": "alpha-1",
 "title": "Dizziness on standing: an alpha-1 story",
 "caption": "Noradrenaline at alpha-1 receptors tightens blood vessels so blood pressure holds when you stand up. Pick Antagonist: that is chlorpromazine, clozapine, quetiapine or risperidone early on. The vessels cannot tighten in time, so the person feels faint on rising. Start low, rise slowly, and teach the person to sit up before standing."
}
:::

### When side effects make someone stop
Side effects are the most common reason people stop. Poor [[insight = knowing that one is ill and that treatment can help]], stigma and cost follow. So a complaint about a tablet is not "resistance". It is useful news, and it needs a quick answer.

:::widget decide
{"scene": "Rahul, 23, from a village near Nashik, started risperidone two months ago for his first episode of psychosis. The voices have stopped. His mother calls: 'He says the tablets make him feel like a zombie and his body is stiff. He has stopped taking them since four days. The baba at the temple says he needs a ritual, not medicine.' You are the team's psychology trainee.", "ask": "What do you do?", "choices": [{"label": "Tell her the baba is wrong and Rahul must take the tablets or he will be admitted", "verdict": "harm", "outcome": "The family feels judged and stops coming to the clinic.", "why": "Confrontation ignores the real side effects and the family's beliefs. It loses the relationship that keeps him safe."}, {"label": "Take his side effects seriously, explain kindly that stopping suddenly raises relapse risk, and arrange an early review with the psychiatrist to adjust the dose or change the medicine; respect that the family may also use prayer", "verdict": "best", "outcome": "The psychiatrist lowers the dose and later switches to aripiprazole. The stiffness goes. Rahul keeps visiting the temple with his mother and stays well.", "why": "Side effects are the commonest reason people stop. Listening, quick action and respect for culture protect both the relationship and his recovery."}, {"label": "Say nothing; it is his choice", "verdict": "ok", "outcome": "His choice is respected, but no one tells the team. Two months later the voices return.", "why": "Autonomy matters, but he deserved accurate information and a chance to fix the side effects first."}]}
:::

### Your role with the prescription
Doses in these pages help you understand a prescription. They are not advice to start, change or stop a medicine. Only the prescriber does that, using current guidelines.

A psychologist's part is just as real. You notice the side effect, you ask about missed tablets without blame, and you link the person back to the doctor quickly. The first sentence can be simple: "Many people miss some tablets. How is it going for you?"

:::recall
1. Name three things antipsychotics do well. || Reduce positive symptoms, calm agitation, prevent relapse (also treat mania).
2. Which symptoms do they help only a little? || Negative and cognitive symptoms.
3. Which hormone rises when dopamine is blocked at the pituitary? || Prolactin.
4. What is the commonest reason people stop antipsychotics? || Side effects (also poor insight, stigma, cost).
:::

:::mcq
Q: A woman on an antipsychotic notices milk from her breasts and missed periods. The likely cause is:
- Pregnancy only, since no medicine can bring breast milk
- *Raised prolactin from dopamine block at the pituitary
- Weight gain, which makes the breasts produce some milk
- Too little medicine, so the hormones are not controlled
> Dopamine blocked at the pituitary lets prolactin rise, which brings milk and stops periods. Pregnancy only is too narrow: do a pregnancy test, but this medicine can bring breast milk too. Weight gain does not make the breasts produce milk. Too little medicine would bring back symptoms, it would not upset the hormones.
:::

## 0.5 Level check · Starting [starting]
Get 80% right to open the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: Hearing a voice that no one else hears is a:
- Delusion
- *Hallucination
- Negative symptom
- Side effect
> A hallucination is a perception with nothing outside to cause it. A delusion is a belief, not a voice. A negative symptom is something missing. A side effect would come from a medicine.

Q: A fixed false belief held with total certainty is a:
- Hallucination
- *Delusion
- Obsession
- Phobia
> A delusion is a false belief that evidence and culture do not explain. A hallucination is a perception. In an obsession the person usually doubts or fights the thought. A phobia is a fear, and the person usually knows it is too strong.

Q: Loss of drive, flat emotion and social withdrawal are:
- Positive symptoms
- *Negative symptoms
- Cognitive symptoms
- Akathisia
> Drive, emotion and contact are missing, so they are negative symptoms. Positive symptoms are added, such as voices. Cognitive symptoms concern attention and memory. Akathisia is restlessness from a medicine.

Q: The receptor blocked by almost all antipsychotics is:
- Serotonin 5-HT3
- Histamine H1
- *Dopamine D2
- GABA-A
> Blocking dopamine D2 is what almost all antipsychotics share. Serotonin 5-HT3 is the target of medicines for vomiting. Histamine H1 is blocked by some and brings sleepiness. GABA-A is where benzodiazepines work.

Q: Aripiprazole at the D2 receptor is a:
- Full agonist
- *Partial agonist
- Pure antagonist
- Enzyme blocker
> Aripiprazole is a partial agonist: it turns the receptor partly on. A full agonist would act like dopamine itself. A pure antagonist only blocks, as haloperidol does. An enzyme blocker works on an enzyme, not on this receptor.

Q: Aberrant salience means:
- Hearing voices that comment on what you do
- *Ordinary things feeling strangely important
- Feeling sleepy and slow after a new medicine
- Being unable to move though you are awake
> Aberrant salience is ordinary things feeling strangely important. Hearing voices that comment can follow from it but is not its meaning. Feeling sleepy and slow after a medicine is a histamine effect. Being unable to move while awake is a different problem.

Q: Which group of symptoms do antipsychotics help most?
- Negative
- Cognitive
- *Positive
- All equally
> Positive symptoms, such as voices and delusions, respond best. Negative symptoms and cognitive symptoms change only a little. So all equally is wrong.

Q: Smoking tobacco lowers the level of which antipsychotic most?
- Aripiprazole
- *Clozapine
- Amisulpride
- Paliperidone
> Smoke speeds up CYP1A2, which clears clozapine. Aripiprazole is cleared by other enzymes. Amisulpride and paliperidone leave mostly through the kidneys.

Q: A long-acting injection is most useful when:
- The person takes tablets reliably and prefers them to an injection
- *The person relapses after stopping tablets, or chooses an injection
- The person has never been ill, but psychosis runs in the family
- Rapid calming is needed in minutes because of danger to others
> It helps most after relapses from stopped tablets, or when the person chooses it. Someone who takes tablets reliably and prefers them can stay on them. Someone who has never been ill needs no antipsychotic, even if psychosis runs in the family. Rapid calming within minutes, when there is danger, needs a short-acting medicine.

Q: Stiffness and shaking on an antipsychotic come from dopamine block in the:
- Pituitary gland
- *Movement circuit
- Wall of the gut
- Heart muscle
> Dopamine block in the movement circuit gives stiffness and shaking. At the pituitary it raises prolactin. In the wall of the gut, other blocks cause constipation. In the heart muscle, they can change the heart tracing.

Q: Weight gain and sleepiness on many antipsychotics come mainly from blocking:
- Dopamine D2 (in the movement circuit)
- *Histamine H1 (with serotonin 2C for appetite)
- GABA-A (with a slow fall in body heat)
- Sodium channels (in nerves and heart)
> Histamine H1 block makes people sleepy and hungry, and serotonin 2C block adds to appetite. Dopamine D2 block in the movement circuit gives stiffness. GABA-A is a target of benzodiazepines, and body heat is not the reason for weight gain. Sodium channels in nerves and heart are targets of other medicines.

Q: A restless inner feeling with an urge to keep moving is called:
- Dystonia
- *Akathisia
- Tardive dyskinesia
- Catatonia
> Akathisia is inner restlessness with an urge to move. Dystonia is a painful spasm. Tardive dyskinesia is late, repeated movement of mouth or limbs. Catatonia is a state of not moving or speaking, or of odd postures.

Q: Which is TRUE about antipsychotics?
- They are addictive if taken for many months
- They change personality in most people
- *Continuing them lowers the risk of relapse
- They cure negative symptoms such as low drive
> Continuing them lowers the risk of relapse, by about half. They are not addictive, even after many months. They do not change personality. They do not cure negative symptoms such as low drive, which they help only a little.

Q: Which pituitary hormone rises with dopamine block?
- Insulin
- *Prolactin
- Thyroid hormone
- Growth hormone
> Prolactin rises, because dopamine normally holds it down. Insulin comes from the pancreas. Thyroid hormone and growth hormone are not the ones released in this way.

Q: The best first response when a client says side effects made them stop their antipsychotic is:
- Tell them they must restart today, because any gap always brings the illness back
- *Listen, explain the relapse risk, and link them back to the prescriber quickly
- Suggest a different dose yourself, so that they do not have to wait for a doctor
- Ignore it for now, and bring it up only if the voices or fears come back again
> Listening, explaining the relapse risk and linking them back quickly keeps both trust and safety. Telling them they must restart today ignores the side effect, and a short gap does not always bring the illness back. A different dose is for the doctor to decide, so do not suggest one yourself. To ignore it until the voices or fears come back leaves them without cover.
:::

# Part I · How they work

## 1.1 Dopamine pathways [core][beginner]
In Part 0 you saw that an antipsychotic covers dopamine D2 receptors. Here is the difficulty. Dopamine travels along **four main pathways**, and the medicine reaches all four at once. We want its effect in only one. That single fact explains most of the benefit and many of the side effects.

Meera, 26, takes risperidone. Her voices have stopped, her hands feel stiff and her periods have not come for three months. Three changes, one action: D2 block in three different places.

### Four paths, four jobs
Read each row from left to right: what the pathway normally does, then what happens when its D2 receptors are blocked.

| Pathway | Runs from and to | Normal job | When D2 is blocked |
|---|---|---|---|
| **Mesolimbic** | [[Ventral tegmental area = a small group of dopamine cells in the midbrain, called VTA]] to the [[nucleus accumbens = a reward centre in the lower front part of the striatum]] and emotion areas | Reward, salience | **Voices and delusions ease** (wanted); pleasure and drive may dull |
| **Mesocortical** | VTA to the [[prefrontal cortex = the front of the brain, used for planning, attention and drive]] | Thinking, motivation | Negative and cognitive symptoms **may worsen** |
| **Nigrostriatal** | [[Substantia nigra = a midbrain area whose dopamine cells control movement]] to the [[striatum = a deep brain area that handles movement, habit and reward]] | Movement | **Stiffness, spasm, restlessness** and late movements |
| **Tuberoinfundibular** | [[Hypothalamus = a small brain area that controls hormones, hunger and sleep]] to the pituitary | Holds prolactin down | **Prolactin rises** |

The long names are only addresses. "Nigrostriatal" means from the nigra to the striatum. "Mesolimbic" means from the midbrain to the limbic, or emotion, areas.

### Name the pathways on the picture
Cover the table and try it. If you can name each path and its job, you can predict the side effects without learning a list.

:::widget figure
{"id": "dopamine-pathways", "quiz": true}
:::

### Where the pathways start and finish
The same tablet reaches every place marked here. That is why it can calm voices and stiffen the hands on the same day.

:::widget brainmap
{"title": "Where the four pathways start and finish", "focus": ["brainstem", "basal-ganglia", "prefrontal", "hypothalamus", "amygdala", "hippocampus"], "notes": {"brainstem": "The midbrain holds the two dopamine sources: the VTA (for the mesolimbic and mesocortical pathways) and the substantia nigra (for movement).", "basal-ganglia": "The striatum. Its lower front part (nucleus accumbens) is the mesolimbic target, where excess dopamine fuels psychosis; its upper part is the nigrostriatal target that controls movement.", "prefrontal": "The mesocortical target. Too little dopamine here may underlie negative and cognitive symptoms, so blocking it further can worsen them.", "hypothalamus": "Start of the tuberoinfundibular pathway, whose dopamine flows to the pituitary to hold prolactin down.", "amygdala": "A limbic target of mesolimbic fibres, tagging things with emotional weight.", "hippocampus": "Overactive in early psychosis; its output drives the VTA to release more dopamine."}, "caption": "The same drug reaches all of them, which is why one tablet can calm voices and stiffen the hands."}
:::

### What each block feels like to the person
Now turn the four pathways into four questions for every visit.

- **Mesolimbic and mesocortical:** "Do you feel flat, or slowed in your thinking?"
- **Nigrostriatal:** "Any stiffness, shaking, or restlessness inside?"
- **Tuberoinfundibular:** "Have your periods changed? Any milk from the breast? Any change in your sex life?" Ask men about the last two as well.

High prolactin for years also thins the bones. In a case sheet, milk from the breast is [[galactorrhoea = milk from the breast when not feeding a baby]] and missed periods are [[amenorrhoea = periods that have stopped]].

:::widget figure
{"id": "d2-block-pathways"}
:::

### How much block is enough
Blocking more receptors is not always better. The share of receptors covered by a medicine is called [[occupancy = the share of a receptor type that a medicine is covering, in percent]].

:::define The therapeutic window
The range of D2 occupancy that helps psychosis with few movement side effects: about **65 to 80%**. Prolactin rises from about 70%. Above about **80%** movement side effects become common.
:::

:::widget link
{"figure": "d2-occupancy", "title": "The window for D2 block", "note": "Find 65 and 80 on the scale. Raising a dose past the window adds stiffness, not benefit."}
:::

So when a person is stiff and still hears voices, a higher dose is rarely the answer. How these numbers were measured is in [[occupancy studies -> antipsychotics/5.1]].

### Why newer medicines stiffen less
Older antipsychotics are called [[first-generation antipsychotics = the older group, such as haloperidol, that mainly block D2; also called typical]]. Newer ones are [[second-generation antipsychotics = the newer group, such as olanzapine, most of which also block serotonin 2A receptors; also called atypical]]. Most of the newer ones block a serotonin receptor too, **5-HT2A**.

Serotonin at 5-HT2A normally acts as a brake on dopamine release. Block the brake, and a little more dopamine flows in the movement and prefrontal areas. It competes with the medicine there. The result is **fewer movement side effects**.

Prolactin also rises less with most of them. Three are exceptions: **risperidone, paliperidone and amisulpride**. Amisulpride has almost no 5-HT2A action. It also enters the brain poorly, while the pituitary lies outside the [[blood-brain barrier = the tight wall of cells that keeps many substances in blood out of the brain]] and meets the full amount.

### Try a blocker on all four pathways
Pick each pathway with nothing added. Then block D2, and last add the serotonin 2A block. Which pathways are rescued?

:::widget pathways
{"system": "dopamine", "title": "Block D2 and watch all four pathways change", "caption": "First pick each pathway with nothing added. Finally add serotonin 2A block (a second-generation drug) and see which pathways are rescued."}
:::

Other receptors explain other side effects. Histamine H1 block brings sleep and hunger. Muscarinic block brings dry mouth and constipation. Alpha-1 block brings dizziness on standing. The full idea is in [[side effects come from receptors -> medicine-profiles/1.3]].

:::recall
1. Name the four dopamine pathways and the effect of D2 blockade in each. || Mesolimbic: fewer positive symptoms; mesocortical: negative and cognitive worsening; nigrostriatal: EPS; tuberoinfundibular: raised prolactin.
2. What D2 occupancy is therapeutic, and above what do EPS rise? || About 65 to 80%; above about 80%.
3. Why do most second-generation drugs cause fewer EPS? || 5-HT2A blockade releases dopamine in the striatum, partly offsetting D2 block there.
4. Which three second-generation drugs still raise prolactin a lot? || Risperidone, paliperidone, amisulpride.
:::

:::mcq
Q: A young woman on risperidone stops having periods and notices milk from her breasts. The pathway responsible is:
- Mesolimbic pathway
- Mesocortical pathway
- Nigrostriatal pathway
- *Tuberoinfundibular
> The tuberoinfundibular pathway holds prolactin down, so blocking it brings milk and stops periods. The mesolimbic pathway handles reward and salience. The mesocortical pathway serves thinking and drive. The nigrostriatal pathway controls movement.

Q: Amisulpride raises prolactin strongly despite being "second generation" mainly because:
- It blocks 5-HT2A strongly, and that block lets prolactin rise in every person who takes the tablets
- *It has little 5-HT2A action and crosses poorly into the brain, so the pituitary (outside the barrier) sees much more of it
- It is a partial agonist, so it switches the prolactin cells of the pituitary on part of the way
- It is a histamine blocker, and histamine is the messenger that normally holds prolactin down
> It has little 5-HT2A action and crosses poorly into the brain, while the pituitary outside the barrier meets much more of it. It does not block 5-HT2A strongly, and such a block would lower prolactin, not let it rise. It is not a partial agonist: that would lower prolactin, not switch its cells on. It is not a histamine blocker of any strength, and dopamine, not histamine, is the messenger that holds prolactin down.
:::

## 1.2 The drugs [core][beginner]
You know the four pathways. Now meet the medicines by name, as you will see them on Indian prescriptions: brand, dose, and the one thing each is known for.

Do not try to learn a long list. Learn **one main strength and one main cost** for each. Olanzapine: strong, but weight. Aripiprazole: light on the body, but restlessness. The rest of the detail hangs on these.

### First generation: potency decides the side effects
[[Potency = how few milligrams a medicine needs for its effect]] is about the size of the dose, not about how good the medicine is. Haloperidol works at 5 mg and chlorpromazine needs 300 mg. A high-potency medicine sticks mainly to D2. A low-potency one covers many other receptors on the way.

${notesTable({ haloperidol: "High potency. Stiffness and restlessness, little sleepiness. Tablet, quick injection and depot", trifluoperazine: "High potency. Cheap, much used in India, often mixed with trihexyphenidyl", chlorpromazine: "Low potency. Sleepy, dizzy on standing, burns easily in the sun", flupentixol: "Mostly used as a depot" }, ["| Fluphenazine | Prolinate (depot) | High potency. A very cheap depot |", "| Zuclopenthixol | Clopixol | Mostly used as a depot |"])}

:::mnemonic High versus low potency
**High** potency (haloperidol): **high** movement side effects, low sleepiness. **Low** potency (chlorpromazine): low movement side effects, but more sleepiness, dry mouth, constipation and dizziness.
:::

Chlorpromazine can also cause jaundice and fits, though rarely. Tell people taking it to cover up in strong sun.

### Second generation: the common ones
Here the last column matters most, because these medicines differ more from each other than the two generations do.

${notesTable({ risperidone: "Works well. **Raises prolactin**; stiffness at higher doses", paliperidone: "The active form of risperidone. Monthly depot. **Raises prolactin**; cleared by the kidneys", olanzapine: "Works fast, sleepy. **Weight, diabetes, blood fats**", quetiapine: "Sleepy, dizzy, weight gain. Little stiffness or prolactin rise. Helps bipolar depression", aripiprazole: "Partial agonist. **Akathisia**, poor sleep, nausea. Kind to weight, lowers prolactin", amisulpride: "Low doses help negative symptoms. **Raises prolactin**; cleared by the kidneys", lurasidone: "Little weight gain. Must be taken with a meal. Akathisia, nausea" })}

### Clozapine and the rarer names
**Clozapine** (Sizopin, Skizoril, Lozapin) stands apart. It is the most effective antipsychotic when others have failed, and it lowers suicidal behaviour. It can also harm the white blood cells, the heart, the bowel and the seizure threshold. That is why it has its own sections, starting with [[who should get clozapine -> antipsychotics/3.1]].

Three more names you may meet:

- **Cariprazine:** a partial agonist. Akathisia is the main cost. It stays in the body for weeks, so effects and side effects arrive late.
- **Brexpiprazole:** a partial agonist, gentler on restlessness, with mild weight gain.
- **Ziprasidone:** little weight gain, but it lengthens the [[QT interval = the time on a heart tracing that the heart takes to recharge between beats]]. It is taken with food.

### Match the medicine to its side effect
:::widget sort
{"prompt": "Which side effect is each antipsychotic best known for?", "buckets": ["Movement side effects", "Weight and diabetes", "Raised prolactin", "Akathisia with little weight gain"], "items": [{"text": "Haloperidol", "bucket": 0}, {"text": "Olanzapine", "bucket": 1}, {"text": "Risperidone at 6 mg", "bucket": 2, "why": "Risperidone and its metabolite paliperidone raise prolactin most among the atypicals."}, {"text": "Aripiprazole", "bucket": 3}, {"text": "Clozapine", "bucket": 1, "why": "Clozapine shares olanzapine's high metabolic risk, plus many other risks."}, {"text": "Amisulpride", "bucket": 2}, {"text": "Trifluoperazine", "bucket": 0}, {"text": "Cariprazine", "bucket": 3}]}
:::

Say why for each card. "Olanzapine blocks histamine and serotonin 2C, so hunger rises" stays in memory longer than "olanzapine, weight".

### Two ends of the range
Put the oldest common medicine beside the most special one. Almost every side effect changes sides.

:::widget compare
{"title": "Haloperidol and clozapine: two ends of the spectrum", "a": {"label": "Haloperidol", "points": ["Tight, long-lasting D2 block", "High risk of dystonia, parkinsonism, akathisia and tardive dyskinesia", "Raises prolactin", "Little weight gain or sleepiness", "No regular white cell counts; cheap; injections available"], "summary": "Effective for positive symptoms and useful in emergencies, at the cost of movement side effects."}, "b": {"label": "Clozapine", "points": ["Loose, fast-off D2 binding plus many other receptors", "Few movement side effects; often chosen when tardive dyskinesia appears", "Little prolactin rise", "Marked weight gain, sleepiness, drooling, constipation", "Regular white cell counts; risk of low neutrophils and myocarditis"], "summary": "The most effective antipsychotic for treatment resistance and suicidal behaviour, with its own serious risks."}, "caption": "Notice how the side effects almost swap places."}
:::

:::trap "Atypical" does not mean "safe"
The newer medicines swap movement side effects for harm to **weight, sugar and blood fats**. Olanzapine and clozapine carry the highest risk. Everyone on any antipsychotic needs physical checks.
:::

### First-episode doses, start to maximum
A person who has never taken an antipsychotic responds to **less**, and feels side effects sooner. So the doctor starts low, rises over 1 to 2 weeks, and stops in the middle column if it works.

| Medicine | Start, a day | First episode, a day | Most, a day |
|---|---|---|---|
| Risperidone | 1 to 2 mg | 2 to 4 mg | 16 mg; above 6 mg rarely helps |
| Olanzapine | 5 to 10 mg | 10 to 15 mg | 20 mg |
| Aripiprazole | 5 to 10 mg | 10 to 15 mg | 30 mg |
| Quetiapine | 50 to 100 mg | 300 to 600 mg | 800 mg |
| Amisulpride | 200 to 400 mg | 400 to 800 mg | 1200 mg |
| Lurasidone | 40 mg with food | 40 to 80 mg | 160 mg |
| Haloperidol | 1.5 to 3 mg | 2 to 5 mg | 20 mg; above 10 mg mostly adds stiffness |

Clozapine is missing on purpose. It is not a first medicine. Its first dose is 12.5 mg, as in [[starting clozapine step by step -> antipsychotics/3.4]].

### Dose ranges, first generation
The same medicine does different jobs at different doses. Find the purpose first, then the number.

${doseTable(["haloperidol", "chlorpromazine", "trifluoperazine", "flupentixol"])}

These ranges help you read a prescription. They are adult doses for learning, and nobody should start or change a medicine from them. The prescriber checks current guidelines, age, kidneys, liver and other medicines.

### Dose ranges, second generation
Notice quetiapine. A small dose only makes people sleepy, a middle dose helps bipolar depression, and psychosis needs the highest range.

${doseTable(["risperidone", "paliperidone", "olanzapine", "quetiapine", "aripiprazole", "amisulpride", "lurasidone"])}

**Clozapine:** ${medDoses("clozapine")}.

**Cariprazine:** start 1.5 mg; usual 1.5 to 6 mg; maximum 6 mg.

### What changes the dose
- **Kidneys:** amisulpride and paliperidone leave through the kidneys, so kidney disease means less. The monthly paliperidone injection is not advised in moderate or severe kidney disease.
- **Food:** lurasidone needs a meal of at least 350 kcal, or about half is lost.
- **Smoking:** it lowers olanzapine and clozapine.
- **Other medicines:** fluoxetine and paroxetine raise risperidone and aripiprazole; aripiprazole is halved. Carbamazepine lowers most antipsychotics. Strong blockers such as clarithromycin and strong inducers such as rifampicin are **not** given with lurasidone.
- **Speed:** quetiapine is raised over about four days to 300 mg, because blood pressure drops. Risperidone rises in steps of 1 mg.

:::deeper Which receptors each medicine touches
| Medicine | Main receptors |
|---|---|
| Haloperidol, trifluoperazine | D2, little else |
| Chlorpromazine | D2, H1, M1, alpha-1 |
| Risperidone, paliperidone | D2, 5-HT2A, alpha-1 |
| Olanzapine | D2, 5-HT2A, 5-HT2C, H1, M1 |
| Quetiapine | Loose D2; H1, alpha-1, 5-HT2A |
| Clozapine | Weak D2; strong 5-HT2A, H1, M1, alpha-1 |

Four have a special pattern. Aripiprazole is a partial agonist at D2 and 5-HT1A and blocks 5-HT2A. Cariprazine is a partial agonist that prefers D3 to D2. Amisulpride picks only D2 and D3. Lurasidone blocks D2, 5-HT2A and 5-HT7, and is a partial agonist at 5-HT1A.

Quetiapine is changed in the body into norquetiapine, which blocks the noradrenaline pump. That may explain its effect on depression.
:::

:::recall
1. Compare high- and low-potency first-generation drugs. || High potency: more EPS, less sedation; low potency: sedation, anticholinergic, fewer EPS.
2. Which atypicals raise prolactin most? || Risperidone, paliperidone, amisulpride.
3. Which atypicals carry the highest metabolic risk? || Olanzapine and clozapine.
4. What is aripiprazole's typical side effect? || Akathisia.
5. Give two Indian brands for olanzapine and for risperidone. || Oleanz, Olace; Risdone, Sizodon.
:::

:::mcq
Q: Which antipsychotic is most likely to cause marked weight gain and diabetes?
- Aripiprazole
- Haloperidol
- *Olanzapine
- Amisulpride
> Olanzapine, with clozapine, carries the highest risk of weight gain and diabetes. Aripiprazole changes weight little. Haloperidol costs movement more than weight. Amisulpride is known for prolactin, with moderate weight gain.

Q: A prescription from a Pune clinic reads "Tab Sizodon 2 mg BD". The medicine is:
- Olanzapine
- *Risperidone
- Clozapine
- Haloperidol
> Sizodon is a common Indian brand of risperidone. Olanzapine is sold as Oleanz or Olace. Clozapine is sold as Sizopin, which looks alike, so read the name twice. Haloperidol is sold as Serenace.
:::

:::mcq
Q: Imran, 21, has a first episode of psychosis and has never taken an antipsychotic. The doctor chooses risperidone. Which plan fits a first episode best?
- Start 6 mg a day and rise to 10 mg within the first week
- Start 4 mg a day and add haloperidol 5 mg in week one
- *Start 1 to 2 mg a day and rise slowly to 2 to 4 mg
- Start 0.25 mg a day and stay on this dose for a year
> Starting at 1 to 2 mg and rising to 2 to 4 mg suits someone who has never had an antipsychotic. Starting at 6 mg and rising to 10 mg mostly adds stiffness and prolactin. Adding haloperidol gives two medicines before one has been tried. Staying on 0.25 mg is too little for psychosis.

Q: Sunita takes lurasidone 40 mg at bedtime, long after dinner, and is no better after four weeks. What should the team check first?
- *Whether she takes each tablet together with a proper meal
- Whether she sits in strong sun soon after each tablet
- Whether she has stopped smoking since the tablets began
- Whether she takes each tablet with enough plain water
> A proper meal, at least 350 kcal, is needed, or about half the medicine is lost. Strong sun matters with chlorpromazine. Stopping smoking changes olanzapine and clozapine, not lurasidone. Plain water does not replace food.
:::

## 1.3 Choosing, dosing and how long to treat [core][beginner]
You have met the medicines. How does a doctor choose one for the person in the room? For most people the common antipsychotics work about equally well, apart from clozapine. So the choice is made **by side effects**, together with the person.

Ask: "Which of these would trouble you most: weight gain, restlessness, sleepiness, or changes in periods and sex life?" A person who helped to choose is more likely to keep taking it.

### Match the medicine to the person
- **Already overweight, or diabetes in the family:** avoid olanzapine. Aripiprazole or lurasidone fit better.
- **A young woman worried about her periods:** avoid risperidone and amisulpride. Aripiprazole or quetiapine fit better.
- **Not sleeping for days, very frightened:** a sleepier medicine at night may help at first.
- **Heart disease or a faint:** check an ECG first, and avoid medicines that lengthen the QT interval.
- **Cannot take tablets daily:** think of one that also exists as a depot.

Then start low and go up slowly. First-episode doses are in [[the dose table -> antipsychotics/1.2]].

### When to judge the medicine
A medicine is judged on two clocks. The first asks "Is anything changing at all?" The second asks "Has it done enough?"

:::widget guess
{"prompt": "If a person shows no improvement at all on an antipsychotic at a good dose, after how many weeks is a change worth considering?", "min": 0, "max": 12, "unit": "weeks", "answer": [2, 3], "reveal": "Around 2 to 3 weeks. Early improvement is a strong predictor of later response, and a complete lack of change by then means this drug at this dose is unlikely to work. If there is partial improvement, it is worth continuing longer, because response keeps building.", "clinician": "Lack of any improvement (under 20% PANSS reduction) by 2 weeks predicts non-response well; with partial response continue to 4 to 6 weeks. A full adequate trial for treatment-resistance purposes is at least 6 weeks at a therapeutic dose, with adherence confirmed."}
:::

**No change at all by 2 to 3 weeks** at a good dose is a warning. **A fair trial lasts 4 to 6 weeks** at a treatment dose. To call an illness treatment-resistant, each trial must last at least 6 weeks. Before any of these, ask kindly whether the tablets are really being taken.

### Why a higher dose is often the wrong answer
Move along the dose. Watch benefit level off while harm keeps climbing.

:::widget curve
{"kind": "dose-response", "title": "More dose, more side effects, not more benefit", "caption": "Antipsychotic benefit levels off once D2 occupancy reaches about 65 to 80%, but movement side effects keep climbing above 80%. A drug with high potency reaches that zone at a few milligrams; a low-potency one needs hundreds.", "show": "harm"}
:::

If a proper dose has not worked, ask better questions. Is it taken? Is the diagnosis right? Are drugs or alcohol involved? Is it time to change?

### Comparing doses of different medicines
Is 10 mg of haloperidol a lot? You cannot tell from milligrams. Doctors compare each medicine with a common yardstick, 100 mg of chlorpromazine. This is a [[dose equivalent = the dose of one medicine that has about the same effect as a set dose of another]].

| Medicine | About equal to chlorpromazine 100 mg |
|---|---|
| Haloperidol | 2 mg |
| Risperidone | 1 to 2 mg |
| Olanzapine | 5 mg |
| Trifluoperazine | 5 mg |
| Aripiprazole | 7.5 mg |
| Quetiapine | 100 to 150 mg |

So haloperidol 10 mg is like chlorpromazine 500 mg, which is a high dose. These figures are approximate. They help in switching and in spotting a dose that is too high.

### Two antipsychotics together, and switching
**Two at once** usually means more side effects without clear benefit. It has a few good reasons. A low dose of aripiprazole can bring prolactin down. A specialist may add a second medicine to clozapine. And a switch needs a short overlap.

That overlap is called a [[cross-taper = slowly lowering the old medicine while slowly raising the new one]]. A sudden stop can bring relapse, poor sleep, and with clozapine or olanzapine a [[cholinergic rebound = nausea, sweating and restlessness when a medicine that blocks acetylcholine is stopped suddenly]].

### How long to continue
| Situation | Usual plan |
|---|---|
| First episode, fully recovered | At least 1 to 2 years after recovery, then a slow, watched taper if the person wishes |
| Second episode or more | Long term, often years, because relapse on stopping is common |
| Relapses that were dangerous | Long term, often as a depot |

"I am fine, so why should I take it?" is a fair question. Answer with facts, not fear. If the person still wants to stop, plan it with the doctor: slowly, with the early warning signs written down and the family watching.

### Why people stop, and the relapse circle
Up to half of people do not take the medicine as prescribed. This is about [[adherence = taking a medicine as agreed with the prescriber]], and it is common in every long illness. Ask without blame: "Many people miss doses. How often does that happen for you?"

Reasons include side effects, poor insight, stigma, cost, a complicated plan and substance use. Find the point where this circle can be cut.

:::widget flow
{"title": "The relapse cycle that adherence work tries to break", "layout": "cycle", "nodes": [{"id": "c1", "label": "Well on medicine", "detail": "Voices quiet, back at work or college. Side effects are now the most noticeable thing."}, {"id": "c2", "label": "Side effects and doubt", "detail": "Weight, stiffness, low libido, stigma, the feeling 'I'm fine now'."}, {"id": "c3", "label": "Stops or misses doses", "detail": "Often without telling anyone. Nothing happens at first, which seems to confirm the medicine was not needed."}, {"id": "c4", "label": "Early warning signs", "detail": "Poor sleep, suspicion, irritability, withdrawal over weeks."}, {"id": "c5", "label": "Relapse", "detail": "Admission, lost job or studies, family strain; each relapse may leave more lasting difficulty."}, {"id": "c6", "label": "Restarted, often at a higher dose", "detail": "More side effects, and the cycle begins again unless something changes."}], "caption": "Where can you break the circle? Fix side effects early, agree a relapse signature with the family, offer a depot, and keep the relationship strong."}
:::

What helps: one dose a day, fast action on side effects, a trusted family member, a depot, and [[talking in a way that finds the person's own reasons = a style called motivational interviewing]].

:::recall
1. What predicts later response to an antipsychotic? || Early improvement in the first couple of weeks.
2. What is 100 mg chlorpromazine equal to in haloperidol and olanzapine? || About 2 mg and 5 mg.
3. How long to continue after a first episode with full recovery? || At least 1 to 2 years after remission.
4. What is a cross-taper? || Slowly reducing the old drug while increasing the new one.
:::

:::mcq
Q: A man recovered fully from a first psychotic episode 4 months ago and wants to stop his medicine now. The best advice is:
- Stop today, since a full recovery at 4 months means that the illness has ended
- *Continue for at least 1 to 2 years after remission, then a slow, watched taper if he wishes
- Continue lifelong without discussion, since the illness always comes back in everyone
- Switch to a benzodiazepine for the next year, since it prevents relapse more gently
> At least 1 to 2 years after remission, then a slow and watched taper if he wishes, is the usual advice after a first episode. To stop today, even after full recovery at 4 months, carries a high risk of relapse. To continue lifelong without discussion ignores his voice and is not needed for everyone. To switch to a benzodiazepine calms, but it does not prevent relapse.
:::

## 1.4 Antipsychotics in special groups [core][beginner]
So far we spoke of a healthy adult. Many people you meet are pregnant, old, very young, or have another illness. The medicine is the same, but the danger changes. In each group ask two questions: what is the risk of the medicine, and what is the risk of **no** treatment?

### Older people with dementia
:::safety A warning for every antipsychotic
In older people with dementia, antipsychotics **raise the risk of stroke and death**. Use them only for severe distress or danger, after other approaches, at the lowest dose, for the shortest time, with a review date.
:::

First look for the cause of the shouting or hitting: pain, constipation, infection, a full bladder, hunger, noise, fear. Treating the cause often settles the night.

In [[Lewy body dementia = a dementia with visual hallucinations, changing alertness and stiffness like Parkinson's disease]] the danger is higher still. Even a small dose of haloperidol can cause severe stiffness, collapse or death. More is in [[the other dementias -> neurocognitive/2.5]].

### An old man who is worse after two weeks
:::widget decide
{"scene": "Mr Pillai, 84, in Kochi, has Alzheimer's dementia. At night he shouts and pushes the carer. His GP has started risperidone 0.5 mg. Two weeks later he is stiffer, more confused, and the family notice his speech is slurred and his right hand weak this morning.", "ask": "What do you do?", "choices": [{"label": "Raise risperidone to 1 mg to settle him", "verdict": "harm", "outcome": "He is admitted the next day with a stroke.", "why": "Sudden weakness and slurred speech need emergency assessment. Antipsychotics raise stroke and death risk in dementia."}, {"label": "Treat as a possible stroke now (emergency referral); afterwards stop risperidone, look for causes of agitation (pain, constipation, infection, retention, sleep, environment), and use non-drug approaches first", "verdict": "best", "outcome": "A small stroke is confirmed. Later, treating his constipation and pain and changing his evening routine settle the night-time distress without antipsychotics.", "why": "Medical emergencies first; then the antipsychotic is reviewed against its known risks, and reversible causes of agitation are treated."}, {"label": "Add trihexyphenidyl for the stiffness", "verdict": "harm", "outcome": "He becomes delirious and retains urine.", "why": "An anticholinergic in an 84-year-old with dementia adds confusion and misses the emergency."}]}
:::

The lesson has two halves. Sudden weakness or slurred speech is an emergency, whatever medicine the person takes. And a new problem after a new medicine should first make you suspect the medicine.

### Pregnancy
A relapse in pregnancy is dangerous for mother and baby. Most antipsychotics are not major causes of birth defects. So a woman who is well on her medicine usually **continues it**, at the lowest dose that works. Stopping suddenly is the greater danger.

What to watch:

- Weight, and [[gestational diabetes = high blood sugar that first appears in pregnancy]], above all with olanzapine, clozapine and quetiapine. Test sugar early.
- The newborn, for sleepiness, stiffness or poor feeding in the first days.
- A birth plan shared with the obstetrician and the family.

High prolactin can stop ovulation. After a switch to aripiprazole, fertility may return without warning, so discuss contraception first.

### Shabnam asks if she should stop today
:::widget decide
{"scene": "Shabnam, 27, in Srinagar, has schizophrenia that has been stable for two years on olanzapine 15 mg. She is two months pregnant, unplanned, and her mother-in-law says all medicines will harm the baby. She asks whether to stop today.", "ask": "What is the best plan?", "choices": [{"label": "Stop olanzapine at once to protect the baby", "verdict": "harm", "outcome": "By the second trimester she is hearing voices again, stops eating and is admitted. She misses antenatal care.", "why": "Relapse in pregnancy is dangerous for both mother and baby, and sudden stopping raises that risk."}, {"label": "Explain that the main risks of olanzapine in pregnancy are weight gain and gestational diabetes, not birth defects; continue at the lowest effective dose, screen glucose early, involve the obstetrician and family, and plan care around delivery", "verdict": "best", "outcome": "She stays well, her glucose is watched closely, and she delivers a healthy baby. The baby is checked for sleepiness in the first days.", "why": "Continuing a working antipsychotic is usually safer than relapse. The real risks are metabolic and around delivery, and both can be monitored."}, {"label": "Switch to haloperidol because older drugs are 'more studied'", "verdict": "ok", "outcome": "She becomes stiff and restless. The switch itself risks relapse.", "why": "Haloperidol has a long record in pregnancy, but switching a stable patient adds relapse and side-effect risk without a clear gain."}]}
:::

After birth, many antipsychotics allow breastfeeding while the baby is watched for sleepiness and poor feeding. **Clozapine is avoided**, because it may harm the baby's white blood cells.

### Children and adolescents
Young people gain weight faster, and get movement side effects and prolactin rise more easily. A specialist decides, doses are small, and height, weight and blood tests are followed. Risperidone and aripiprazole are used for severe irritability in autism. Parent training and school support come alongside, not after.

### Parkinson's disease
The movement problem in Parkinson's disease comes from too little dopamine. A strong D2 blocker makes it much worse. **Avoid haloperidol, the other older medicines and risperidone.** Olanzapine can also worsen movement.

When psychosis must be treated, low-dose **quetiapine or clozapine** is used, because both hold D2 loosely. Pimavanserin, which does not touch D2 at all, is used where it is available. The doctor first checks whether the Parkinson's medicines themselves are causing the voices or visions.

### Heart, fits, sugar and kidneys
| Illness | Take care with | Often better |
|---|---|---|
| Heart disease, long QT | Ziprasidone, haloperidol by drip, amisulpride | Aripiprazole, lurasidone, after an ECG |
| Epilepsy | Clozapine, chlorpromazine | Haloperidol, aripiprazole |
| Diabetes, obesity | Olanzapine, clozapine | Aripiprazole, lurasidone, ziprasidone |
| Kidney disease | Amisulpride, paliperidone | A medicine cleared by the liver |

"Take care" does not always mean "never". A person with diabetes may still need clozapine, with closer checks. The table tells you which question to raise with the doctor.

:::recall
1. What risk do antipsychotics carry in older people with dementia? || Increased stroke and death.
2. Which antipsychotics are used in Parkinson's disease psychosis? || Low-dose quetiapine or clozapine (pimavanserin where available).
3. Which antipsychotics lower the seizure threshold most? || Clozapine and chlorpromazine.
4. What is the main concern with olanzapine in pregnancy? || Weight gain and gestational diabetes.
:::

:::mcq
Q: An 82-year-old with Lewy body dementia is distressed by visual hallucinations. Which is the most dangerous choice?
- Explaining and reassuring
- A cholinesterase inhibitor
- *Haloperidol
- Low-dose quetiapine with care
> Haloperidol can cause a severe, even fatal reaction in Lewy body dementia. Explaining and reassuring is safe and comes first. A cholinesterase inhibitor often helps these hallucinations. Low-dose quetiapine with care still has risk, but less than haloperidol.
:::

# Part II · Side effects

## 2.1 Extrapyramidal side effects [core][beginner]
In Part I you saw that D2 block in the movement pathway causes trouble. Now see what that trouble looks like in a person. These movement problems are called [[extrapyramidal side effects = movement problems caused by blocking dopamine: spasm, restlessness, stiffness and late abnormal movements]], or **EPS**.

There are four. Each has its own time, its own look and its own treatment. Mixing them up does harm, because what helps one can worsen another.

### Hours, days, weeks, months
| When | Name | What you see | What helps |
|---|---|---|---|
| Hours to days | **Acute dystonia** | Painful, lasting spasm: twisted neck, eyes rolled up, locked jaw | Anticholinergic injection, now |
| Days to weeks | **Akathisia** | Cannot sit still, paces, rocks from foot to foot | Lower the dose, propranolol |
| Weeks | **Parkinsonism** | Shaking, stiff, slow, face like a mask | Lower the dose or switch |
| Months to years | **Tardive dyskinesia** | Chewing, lip smacking, tongue movements | Review, switch, VMAT2 blocker |

:::mnemonic The time tells you the name
**Hours, days, weeks, months:** dystonia, akathisia, parkinsonism, tardive dyskinesia. It is a rough guide. A person can also have two at once.
:::

:::widget link
{"figure": "basal-ganglia-circuit", "title": "The movement circuit", "note": "Dopamine normally helps this circuit let go of a movement. Block D2 here and the brakes stay on: movement becomes slow and stiff."}
:::

### Acute dystonia: a sudden, painful spasm
[[Acute dystonia = a sudden, painful muscle spasm soon after a dopamine-blocking medicine is started or raised]] comes within hours to days, most often in **young men** after haloperidol. When the eyes are forced upward it is an [[oculogyric crisis = a spasm that forces the eyes to roll upward]]. When the neck twists it is torticollis.

It is frightening. Families may think of possession, and staff may think of drama. It is neither.

:::safety Treat it at once
An **anticholinergic injection** is given into a muscle or vein: procyclidine or benztropine. In India promethazine is often what is at hand. Relief comes within minutes. Tablets are then continued for a few days, so that it does not return. **Noisy breathing or trouble swallowing** means the throat may be in spasm: this is a life-threatening emergency.
:::

### Akathisia: restless from the inside
Akathisia comes in days to weeks. The person feels a torment inside and must move. It is linked with **suicidal thoughts**, so always ask about them.

:::sounds How akathisia sounds
"Andar se bechaini hai, baith hi nahi paata, pair hilte rehte hain." (There is a restlessness inside, I can't sit, my legs keep moving.)
:::

:::trap It looks like agitation
Staff see pacing and think the psychosis is worse. They raise the dose, and the akathisia gets worse too. Before calling anyone agitated, ask: "Do you feel restless inside? Do your legs want to move?"
:::

What helps: lower the dose or switch. **Propranolol** is the usual medicine, but it is not given in asthma. A short course of a benzodiazepine, or low-dose mirtazapine, are other choices. Anticholinergics help little.

### Arjun cannot sit still
:::widget decide
{"scene": "Arjun, 20, an engineering student in Hyderabad, was started on aripiprazole 15 mg a week ago. On the ward round he paces, crosses and uncrosses his legs, and says 'I feel like jumping out of my skin'. The nurse says he is 'more agitated, needs more medicine'.", "ask": "What do you do?", "choices": [{"label": "Increase aripiprazole to 30 mg for agitation", "verdict": "harm", "outcome": "His restlessness becomes unbearable and that night he says he wants to die.", "why": "This is akathisia, which is dose-related. Raising the dose worsens it, and akathisia is linked to impulsive self-harm."}, {"label": "Recognise akathisia: reduce the dose, add propranolol, ask about suicidal thoughts, and explain to Arjun what is happening", "verdict": "best", "outcome": "On aripiprazole 10 mg with propranolol his restlessness settles within days, and his trust in the team grows.", "why": "Naming it relieves fear; lowering the dose and a beta-blocker treat it; asking about suicide is part of safe care."}, {"label": "Add trihexyphenidyl", "verdict": "ok", "outcome": "It helps a little, but he becomes forgetful and constipated.", "why": "Anticholinergics work poorly for akathisia and add their own burden."}]}
:::

Notice the order in the best answer: name it, lower the dose, treat it, ask about suicide, explain. In the case sheet write "akathisia, inner restlessness since day 5, no suicidal thoughts today", not "agitated".

### Parkinsonism: slow, stiff and shaking
Weeks into treatment the person walks with small steps, swings the arms less, and has a shaking hand. The face shows little, so people think he is depressed or that the negative symptoms are worse. Bend the elbow slowly and it may give way in small jerks: [[cogwheel rigidity = stiffness that gives way in small jerks when a joint is bent]]. Older people are most at risk.

The best answer is a lower dose or a different antipsychotic. An anticholinergic tablet such as trihexyphenidyl is used if needed, and reviewed. It is a poor choice in an old person, as you will see in 2.4.

### Tardive dyskinesia: late and sometimes lasting
[[Tardive dyskinesia = late, repeated movements that a person cannot control, often of the mouth and tongue]] appears after months to years: smacking lips, a writhing tongue, chewing, grimacing, sometimes the hands or trunk. The person may not notice. The family does. It gets worse with worry and disappears in sleep. **It may never go away**, so prevention matters most.

What to do:

- Ask whether the antipsychotic is still needed, and at what dose.
- Think of a switch. Clozapine has the lowest risk.
- [[VMAT2 inhibitors = medicines that reduce how much dopamine a nerve cell packs and releases]] such as tetrabenazine, valbenazine and deutetrabenazine reduce the movements.
- **Stop anticholinergics.** They can make it worse.

### Which movement is it?
Start at the top. Ask when it began, what it looks like, and what the person feels inside.

:::widget flow
{"title": "A patient on an antipsychotic is moving abnormally: which one is it?", "layout": "tree", "nodes": [{"id": "m0", "label": "Abnormal movement on an antipsychotic", "detail": "Ask when it started, what it looks like, and whether the person feels it from inside."}, {"id": "m1", "label": "Sudden painful spasm, eyes or neck", "parent": "m0", "detail": "Hours to days after a new drug or dose rise, often in a young man."}, {"id": "m2", "label": "Inner restlessness, cannot stay still", "parent": "m0", "detail": "The person says 'I have to move'. Legs shuffle, pacing, crossing and uncrossing."}, {"id": "m3", "label": "Slow, stiff, tremor at rest", "parent": "m0", "detail": "Weeks in; looks like Parkinson's disease."}, {"id": "m4", "label": "Writhing mouth and tongue, months or years in", "parent": "m0", "detail": "The person may not notice it; the family does. Worse when anxious, gone in sleep."}, {"id": "a1", "label": "Acute dystonia: IM anticholinergic now", "parent": "m1"}, {"id": "a2", "label": "Akathisia: lower dose, propranolol", "parent": "m2"}, {"id": "a3", "label": "Parkinsonism: lower dose, switch, anticholinergic if needed", "parent": "m3"}, {"id": "a4", "label": "Tardive dyskinesia: review, switch, VMAT2 inhibitor, stop anticholinergics", "parent": "m4"}], "caption": "Timing plus what the person feels inside sorts almost every case."}
:::

### Put them in order, then measure them
:::widget timeline
{"prompt": "Put the movement side effects in the order they usually appear after starting an antipsychotic.", "events": [{"label": "Acute dystonia", "when": "hours to days"}, {"label": "Akathisia", "when": "days onward"}, {"label": "Parkinsonism", "when": "later"}, {"label": "Tardive dyskinesia", "when": "months to years"}], "why": "Dystonia is a sudden reaction to new blockade; akathisia and parkinsonism build as blockade continues; tardive dyskinesia reflects long-term adaptation (supersensitivity). The rough rule is hours, days, weeks, months."}
:::

Good clinics measure movements before the first dose and then regularly. The [[AIMS = Abnormal Involuntary Movement Scale, a short examination that scores late abnormal movements]] is for tardive dyskinesia, and the Barnes scale is for akathisia. Without a first score, nobody can say later whether a movement is new.

:::recall
1. Name the four extrapyramidal side effects in the order they usually appear. || Acute dystonia, akathisia, parkinsonism, tardive dyskinesia.
2. What is the emergency treatment for acute dystonia? || An IM or IV anticholinergic (procyclidine, benztropine) or promethazine.
3. Which medicine helps akathisia most? || Propranolol (with dose reduction).
4. Which movement side effect can anticholinergics worsen? || Tardive dyskinesia.
:::

:::mcq
Q: Two days after starting haloperidol, a 19-year-old has painful neck twisting and his eyes roll upward. Treatment:
- A higher dose of haloperidol, since the illness is getting worse
- *An anticholinergic such as procyclidine or benztropine injection
- Propranolol by mouth, since this is restlessness from the medicine
- Stop all fluids and send him for a scan of the neck and the eyes
> An anticholinergic such as procyclidine or benztropine injection stops acute dystonia within minutes. A higher dose of haloperidol would make the spasm worse, and this is not the illness. Propranolol is for restlessness (akathisia), not for spasm. To stop fluids can harm, and a scan of the neck only delays treatment.

Q: A patient on aripiprazole paces, cannot sit still and feels restless inside. This is most likely:
- Anxiety
- *Akathisia
- Tardive dyskinesia
- Mania
> Akathisia is inner restlessness with pacing soon after a medicine is started. Anxiety brings worry, and does not by itself start with a new tablet. Tardive dyskinesia comes after months, in the mouth and tongue. Mania brings high mood and energy, not torment in the legs.
:::

## 2.2 Neuroleptic malignant syndrome [core][beginner]
The four movement problems hurt and disable. This one can kill within days. It is rare, so many people never see it, and that is why it is missed. "Neuroleptic" is an old word for antipsychotic.

:::safety The rule to carry with you
**Fever and stiffness in anyone on an antipsychotic is NMS until a doctor has ruled it out.** Stop the antipsychotic and send the person to a medical emergency unit now. Do not wait for the blood test.
:::

[[NMS = neuroleptic malignant syndrome, a rare and life-threatening reaction to dopamine-blocking medicines]] usually begins in the first days to weeks, or after the dose is raised. It can also come later.

### What you see
| Sign | What it looks like |
|---|---|
| Fever | High temperature, often with heavy sweating |
| [[Lead-pipe rigidity = severe, even stiffness of the whole body, like bending a metal pipe]] | Whole body stiff, the same all through the movement |
| Changed alertness | Confused, silent, hard to wake |
| Unstable body signs | Blood pressure swinging, fast heart, fast breathing |
| Blood tests | **Very high CK**, high white count, low iron, failing kidneys |

[[CK = creatine kinase, a substance that leaks into blood when muscle breaks down]] rises because the stiff muscles are breaking down. The broken muscle also blocks the kidneys.

:::mnemonic FEVER
**F**ever · **E**ncephalopathy (confusion) · **V**ital signs unstable · **E**levated CK (and white cells) · **R**igidity.
:::

### Who is at higher risk
Imagine a man in a hot ward in May. He has not slept or drunk for two days. He is given injection after injection of haloperidol. Every risk stands in one room:

- a **high-potency** medicine, a **fast rise** in dose, or **injections**
- **dehydration** and exhaustion
- [[catatonia = a state of not moving, not speaking or holding odd postures]]
- **lithium** given at the same time

So prevention is simple care: water, rest, slow dosing, and a temperature check when someone on an antipsychotic looks unwell.

### What the hospital does
1. **Stop the antipsychotic,** and every other dopamine blocker. Metoclopramide, a common vomiting medicine, is one.
2. **Move to a medical ward or ICU.** Fluids, cooling, and close watch on kidneys, salts and breathing.
3. **Benzodiazepines** for stiffness and agitation.
4. In severe cases **dantrolene**, which relaxes muscle, and **bromocriptine**, which acts like dopamine.
5. **ECT** if it does not settle, or if catatonia is present.

After a depot the danger lasts longer, because the medicine cannot be removed.

### NMS or serotonin syndrome?
Both bring fever, confusion and sweating, and the treatment differs. Ask what was started, and how fast the illness came.

| Feature | NMS | Serotonin syndrome |
|---|---|---|
| Cause | Dopamine blocked | Too much serotonin |
| Speed | Over days | Within hours |
| Muscles | Stiff like a pipe, slow reflexes | Jerks, [[clonus = rhythmic jerking of a muscle when it is stretched]], brisk reflexes |
| Pupils and bowel | Usually normal | Wide pupils, diarrhoea |

The other half of this comparison is in [[serotonin syndrome -> antidepressants/3.1]].

### Mr Okafor becomes stiff as a board
He takes one medicine that blocks dopamine and one that raises serotonin. Use the table above to decide.

:::widget decide
{"scene": "Mr Okafor, 35, a Nigerian student in Delhi, was admitted with mania and given haloperidol injections several times over two days, plus lithium. He is now mute, rigid 'like a board', sweating, with a temperature of 39.2 °C and blood pressure swinging. His CK is very high. He also takes sertraline from home.", "ask": "What is the most likely diagnosis and the first action?", "choices": [{"label": "Serotonin syndrome from sertraline: give cyproheptadine and continue haloperidol", "verdict": "harm", "outcome": "His rigidity and kidney function worsen.", "why": "Slow onset over days after repeated dopamine block, lead-pipe rigidity, mutism and very high CK point to NMS. Clonus and hyperreflexia would point to serotonin syndrome."}, {"label": "Neuroleptic malignant syndrome: stop haloperidol and lithium, transfer to medical care with fluids and cooling, benzodiazepines, and consider dantrolene or bromocriptine", "verdict": "best", "outcome": "He recovers over ten days. His mania is later treated with valproate and, cautiously, quetiapine.", "why": "Rapid high-potency dosing, injections, dehydration and lithium all raise NMS risk; stopping the cause and supportive care save lives."}, {"label": "Catatonia only: give more haloperidol", "verdict": "harm", "outcome": "He deteriorates and needs intensive care.", "why": "Catatonia and NMS overlap, but antipsychotics worsen both here. Lorazepam, not haloperidol, treats catatonia."}]}
:::

### Starting again after NMS
The person still has the illness, so the question of medicine returns.

:::widget guess
{"prompt": "After recovery from NMS, how many weeks should usually pass before an antipsychotic is cautiously restarted?", "min": 0, "max": 12, "unit": "weeks", "answer": [2, 2], "reveal": "At least about 2 weeks after full recovery, then a different, lower-potency drug at a low dose, rising slowly, with temperature, pulse, blood pressure and CK watched. Many people can take antipsychotics again safely.", "clinician": "Wait at least 2 weeks (longer after a depot); choose a structurally different, low-potency agent or clozapine; titrate slowly; avoid dehydration and lithium co-prescription during re-challenge; monitor CK and vital signs."}
:::

The doctor waits **at least 2 weeks** after full recovery, and longer after a depot. Then a different, lower-potency medicine is begun at a low dose and raised slowly, with temperature, pulse, blood pressure and CK watched. Write "previous NMS" in large letters on the file, and tell the family the name of the medicine.

:::recall
1. Expand FEVER for NMS. || Fever, encephalopathy, vital signs unstable, elevated CK, rigidity.
2. What is the first step in NMS? || Stop the antipsychotic.
3. Name four risk factors for NMS. || High-potency drugs, rapid dose rises, injections, dehydration (also exhaustion, catatonia, lithium).
4. Which two medicines are used in severe NMS? || Dantrolene and bromocriptine.
:::

:::mcq
Q: Five days after a haloperidol increase, a man has high fever, rigid limbs, confusion, swinging blood pressure and a very high CK. First step:
- Increase the dose, because confusion shows that psychosis is worse
- *Stop the antipsychotic and transfer for urgent medical care
- Give an anticholinergic for the stiffness and continue haloperidol
- Start lithium to steady the swinging blood pressure and the mood
> Stopping the antipsychotic and moving him for urgent medical care is the first step in NMS. To increase the dose adds to the cause, and here the confusion is not from psychosis. An anticholinergic for the stiffness while haloperidol goes on leaves the cause in place and may raise the fever. Lithium does not steady the blood pressure, and it adds to the risk of NMS.
:::

## 2.3 Metabolic, cardiac and other effects [core][beginner]
The movement effects are seen by everyone. The next ones are silent. Weight creeps up, sugar rises and the heart tracing changes, and nobody notices until harm is done. So here we do not wait for a complaint. We measure.

### A shorter life, and why
:::widget guess
{"prompt": "On average, how many years earlier do people with severe mental illness die than the general population?", "min": 0, "max": 30, "unit": "years", "answer": [10, 20], "reveal": "About 10 to 20 years earlier, mostly from heart disease, diabetes, lung disease and smoking, not from suicide alone. Antipsychotic metabolic effects are one part of this; poverty, smoking, inactivity and poor access to physical care are others.", "clinician": "Excess mortality is largely cardiovascular and respiratory. Metabolic syndrome affects about a third of people with schizophrenia. Annual physical checks and active treatment of risk factors (statins, antihypertensives, smoking cessation, metformin) are part of antipsychotic prescribing."}
:::

Most of these early deaths come from the heart, diabetes, lungs and smoking, so many can be prevented. Weight gain, high sugar, high blood fats and high blood pressure together are called [[metabolic syndrome = a cluster of large waist, high sugar, high blood fats and high blood pressure that leads to heart disease]]. A scale and a tape in your clinic protect life as surely as the tablet does.

### Weight, sugar and blood fats
Highest risk: **olanzapine and clozapine**, then quetiapine and chlorpromazine. Lowest: aripiprazole, lurasidone and ziprasidone.

Hunger can start in the first week. "I eat four rotis and I am still hungry" is the medicine talking, not weak will. Sugar can rise even before the weight does, also in a thin person. **Great thirst, passing much urine, vomiting or drowsiness** needs a sugar test the same day. Rarely, diabetes starts as an emergency within weeks.

:::widget compare
{
 "title": "Olanzapine and aripiprazole: the metabolic gap",
 "a": {
  "label": "Olanzapine",
  "points": [
   "Strong H1 and 5-HT2C block: hunger and sleepiness",
   "Large weight gain is common, often in the first months",
   "Raises glucose and fats, sometimes before weight changes",
   "Highly effective; little restlessness",
   "Needs weight, waist, sugar and lipids checked from the start"
  ],
  "summary": "Powerful, but metabolically expensive."
 },
 "b": {
  "label": "Aripiprazole",
  "points": [
   "D2 partial agonist; weak H1 and 5-HT2C effects",
   "Weight and sugar change much less",
   "Prolactin usually falls rather than rises",
   "Restlessness (akathisia) and insomnia are the common costs",
   "Still needs metabolic monitoring"
  ],
  "summary": "Kinder to the body, harder on restlessness."
 },
 "caption": "Both treat psychosis; the choice is often about which side effects this person can least afford."
}
:::

### Prolactin: the effect people do not mention
Highest: **risperidone, paliperidone, amisulpride and haloperidol**. Periods stop, milk appears, sexual interest falls, men may get breast swelling or erection problems. Over years, bones thin.

:::widget link
{"figure": "pituitary", "title": "The pituitary gland", "note": "Look at the front part. Dopamine arriving here holds prolactin down. Block it, and prolactin rises."}
:::

People rarely tell you. They feel ashamed, or do not know that the tablet is the cause. Ask everyone, in private: "This medicine can affect periods and sex life. Have you noticed any change?" A pregnancy test comes first when periods stop.

### Sleepy, dizzy, dry and constipated
| Effect | Most with | What helps |
|---|---|---|
| Sleepiness | Clozapine, olanzapine, quetiapine, chlorpromazine | Take it at night |
| Dizziness on standing | Clozapine, quetiapine, chlorpromazine, early risperidone | Raise slowly, stand up slowly |
| Dry mouth, constipation, confusion | Clozapine, olanzapine, chlorpromazine | Ask about bowels at each visit |
| Fits | Clozapine, chlorpromazine | Care in epilepsy |

In older people with dementia, every antipsychotic also raises the risk of **stroke and death**, as in [[special groups -> antipsychotics/1.4]].

### The QT interval and sudden collapse
After each beat the heart recharges. On the ECG this time is the QT interval, and [[QTc = the QT interval corrected for heart rate]] is the number doctors read. If recharging takes too long, a dangerous rhythm called [[torsades de pointes = a fast, twisting heart rhythm that can cause fainting or sudden death]] can start. A QTc above 500 ms is high danger.

**Risks add up:**

- the medicine and its dose: haloperidol by drip, ziprasidone, pimozide, sertindole, thioridazine
- a second medicine that lengthens QT, such as some antibiotics and ondansetron
- low potassium or magnesium, as after vomiting or diarrhoea
- heart disease, a slow pulse, female sex, older age

:::safety Fainting on an antipsychotic
A faint, or a racing heart with dizziness, needs an **ECG and potassium today**. Do not call it weakness or nerves.
:::

### Ms Kaur faints in the bathroom
She has been vomiting, her potassium is low, and three of her medicines can lengthen the QT interval. Now she has fainted. Count her risks again before you choose what comes first.

:::widget decide
{"scene": "Ms Kaur, 58, in Ludhiana, has schizophrenia and takes haloperidol 10 mg. She is admitted with vomiting and diarrhoea, and the medical team give ondansetron and start azithromycin. Her potassium is 3.0 mmol/L. The nurse reports she fainted in the bathroom.", "ask": "What do you do first?", "choices": [{"label": "Give her usual haloperidol and an extra IV haloperidol dose because she seems confused", "verdict": "harm", "outcome": "On the monitor she develops torsades de pointes and needs resuscitation.", "why": "Haloperidol, especially IV, plus ondansetron and azithromycin, plus low potassium and vomiting: stacked QT risk with a faint is an emergency."}, {"label": "ECG now; cardiac monitoring; correct potassium and magnesium; stop or replace the other QT drugs; hold haloperidol until the QTc is known, then choose a lower-QT option such as aripiprazole if needed", "verdict": "best", "outcome": "Her QTc is 540 ms. After electrolytes are corrected and ondansetron and azithromycin are changed, it returns to normal. She is later moved to aripiprazole.", "why": "Faint plus stacked QT risk means measure the QT, fix the reversible causes and remove what you can."}, {"label": "Reassure: fainting is just from dehydration", "verdict": "harm", "outcome": "She collapses again that night.", "why": "Fainting in a person with several QT risks must be assumed cardiac until an ECG says otherwise."}]}
:::

### What to check, and when
| When | What |
|---|---|
| Before starting | Weight, BMI, waist, blood pressure, pulse, sugar (fasting or HbA1c), blood fats, movements (AIMS), smoking, alcohol |
| Before starting, if needed | ECG with heart risk or in hospital; prolactin |
| First 6 weeks | Weight every week; blood pressure |
| At about 12 weeks | Weight, blood pressure, sugar, blood fats |
| Every year | All of these again |

[[HbA1c = a blood test that shows the average sugar over about three months]] needs no fasting, which helps people who travel far. If the first weights show a quick rise, act then. Do not wait for week 12.

:::recall
1. Which antipsychotics cause the most weight gain and diabetes? || Olanzapine and clozapine (then quetiapine, chlorpromazine).
2. Name five things that add up to QT risk. || The drug and dose, a second QT drug, low potassium or magnesium, heart disease, slow pulse (also female sex, older age).
3. List the baseline physical checks before an antipsychotic. || Weight, BMI, waist, BP, pulse, glucose or HbA1c, lipids, ECG if risk, prolactin if relevant, AIMS, smoking.
:::

:::mcq
Q: Which check is essential at baseline and regularly for someone starting olanzapine?
- EEG, eye pressure and a tracing of the nerves in the arms and legs
- *Weight, waist, blood pressure, fasting glucose or HbA1c and lipids
- Lithium level, kidney tests and a drink of water before each test
- Thyroid scan, chest X-ray and a test for stones in the gall bladder
> Weight, waist, blood pressure, sugar and lipids are the checks olanzapine needs from the start. An EEG is for fits, and eye pressure and nerve tracing are not routine checks here. A lithium level with kidney tests is for people taking lithium. A thyroid scan, a chest X-ray and a gall bladder test have no part in this.
:::

:::mcq
Q: Farida, 24, is thin and started olanzapine three weeks ago. She is very thirsty, passes a lot of urine and has been vomiting since morning. What is needed now?
- A diet sheet today and a weight check at three months
- A lower dose tonight and a phone call next week
- A tablet for vomiting and a review after two days
- *A blood sugar test at once and emergency care today
> A blood sugar test at once is needed, because diabetes can start as an emergency within weeks, even in a thin person. A diet sheet and a weight check come far too late. A lower dose and a call next week miss the danger. A tablet for vomiting hides the sign, and some such tablets also block dopamine.
:::

## 2.4 Managing side effects in practice [core][beginner]
You can now recognise the side effects. What happens next in the clinic? The doctor nearly always has the same four moves. In order, they are: **wait or change the timing, lower the dose, switch the medicine, add something to treat it.** Adding comes last, because each new tablet brings its own side effects.

Your part is to hear about the problem early. A person who says "I stopped it" was usually unhappy for weeks before.

### Weight and prolactin
**Weight gain.** Begin on day one, not after ten kilos. Talk about sweet drinks, portions, walking and sleep, in terms of this family's kitchen. If weight still rises, the doctor may switch to a lighter medicine, add **metformin**, which has the best evidence, or add aripiprazole. [[GLP-1 medicines = medicines that lower appetite and sugar, first made for diabetes and obesity]] are being studied.

**Raised prolactin.** Lower the dose, switch to aripiprazole or quetiapine, or **add low-dose aripiprazole**. As a partial agonist it gives the pituitary back some dopamine signal. If prolactin has been high for long, bones are checked.

**Sexual problems.** Ask, because people rarely tell. A lower dose or a medicine that spares prolactin often helps.

### Everyday problems, one by one
| Problem | What helps |
|---|---|
| Sleepiness | Dose at night, lower dose, switch |
| Dizziness on standing | Slow rise in dose, water, sit before standing |
| Drooling on clozapine | Towel on the pillow, chewing gum by day; hyoscine or glycopyrrolate |
| Akathisia | Lower dose; propranolol, or a short benzodiazepine, or low-dose mirtazapine |
| Tardive dyskinesia | Review the need; switch to clozapine or quetiapine; VMAT2 blocker; **stop anticholinergics** |

Hyoscine for drooling is also an anticholinergic. It can add to clozapine's constipation, so the bowels are watched even more closely.

### Trihexyphenidyl is not a vitamin
In India many people get trihexyphenidyl with every antipsychotic from the first day, often in the same strip. It is an [[anticholinergic = a medicine that blocks acetylcholine; it eases spasm and stiffness but causes dry mouth, constipation and poor memory]].

:::trap "Just in case" does harm
Anticholinergics help dystonia and parkinsonism. Given to everyone, they harm memory, slow the bowel, may worsen tardive dyskinesia, and are sometimes misused for a "high". Use them when needed, and review them.
:::

If someone has taken one for years, it is lowered **slowly**. A sudden stop brings nausea, sweating and poor sleep.

### Count the whole anticholinergic load
Mrs Rao has become forgetful. Before you think of dementia, count how many of her medicines block acetylcholine.

:::widget decide
{"scene": "Mrs Rao, 72, in Bengaluru, has had schizophrenia for 40 years. She takes trifluoperazine with trihexyphenidyl (a fixed combination), amitriptyline 25 mg at night for sleep, and an oxybutynin tablet for her bladder. Her daughter says she has become forgetful, constipated and 'not herself' over the past months. Her movements are slow.", "ask": "What is the best next step?", "choices": [{"label": "Start donepezil for dementia", "verdict": "harm", "outcome": "Her confusion continues; donepezil's effect is cancelled out by her anticholinergic medicines.", "why": "The anticholinergic burden has not been looked at, and it is a likely reversible cause."}, {"label": "Count her anticholinergic burden; taper trihexyphenidyl, replace amitriptyline and oxybutynin with safer options, consider moving to a single antipsychotic with less need for anticholinergic cover, and recheck memory", "verdict": "best", "outcome": "Over two months her memory and bowels improve. Her parkinsonism is managed by moving to a lower-EPS antipsychotic rather than adding cover.", "why": "Three or four anticholinergic drugs together are a common, fixable cause of confusion in older people."}, {"label": "Increase trihexyphenidyl for her slowness", "verdict": "harm", "outcome": "She becomes delirious and goes into urinary retention.", "why": "More anticholinergic load in an older person makes confusion worse."}]}
:::

The total from all her tablets is called the [[anticholinergic burden = the combined effect of all medicines that block acetylcholine]]. In older people it is one of the most common causes of confusion that can be reversed. You will find others in [[reversible causes of memory loss -> neurocognitive/2.6]].

### How to talk about a side effect
:::example A short conversation
"You said the tablets make you feel heavy. Tell me more." Then: "Thank you for telling me before stopping. This can usually be improved. May I tell the doctor today?" Then: "What would make it easier to continue until you meet him?"
:::

Three things happen here. The person is believed, hope is given without a false promise, and the news reaches the prescriber the same day. Do not suggest a new dose yourself.

:::recall
1. Which medicine helps antipsychotic-induced weight gain? || Metformin.
2. How can you lower prolactin without stopping risperidone? || Add low-dose aripiprazole.
3. Why avoid routine anticholinergics? || Memory problems, constipation, misuse, worsening tardive dyskinesia.
4. What helps clozapine hypersalivation? || Hyoscine or glycopyrrolate; a towel on the pillow.
:::

:::mcq
Q: A man on risperidone has put on 10 kg in 6 months. He is well and wants to stay on it. A reasonable addition is:
- A second sedating antipsychotic at night, so he sleeps and eats less
- *Lifestyle support and metformin, or adding low-dose aripiprazole
- A benzodiazepine for some months, to take away the wish to snack
- Stopping all medicines for some months, until the weight comes off
> Lifestyle support with metformin, or adding low-dose aripiprazole, treats the weight while he stays well. A second sedating antipsychotic at night would add more weight. A benzodiazepine for some months does nothing for the wish to snack and can cause dependence. Stopping all medicines until the weight comes off risks relapse, and he wants to continue.
:::

# Part III · Special uses

## 3.1 Clozapine [core][beginner]
Some people take one antipsychotic, then another, and still hear voices all day. For them there is one medicine that often works when nothing else has: **clozapine**. It is the most effective antipsychotic, and it needs the closest watch. This page says who should get it and what to fear. The practical steps follow in [[starting clozapine -> antipsychotics/3.4]].

### Who should be offered it
:::define Indications for clozapine
The situations in which clozapine is the right choice:

- **[[Treatment-resistant schizophrenia = schizophrenia that has not improved enough after two different antipsychotics, each at a proper dose for long enough]]**: at least two have failed
- lasting **suicidal behaviour** in schizophrenia
- movement side effects that cannot be borne, or tardive dyskinesia
- psychosis in Parkinson's disease, at very low doses
:::

In India and elsewhere, people often wait years for it. Doctors fear the blood tests and families fear the name. Yet each year of waiting is a year of illness. If you meet someone whose second medicine has failed, ask the team one question: "Has clozapine been discussed?"

### Four dangers to know by heart
| Danger | When | Clues |
|---|---|---|
| **[[Agranulocytosis = an almost complete loss of the white cells that fight infection]]** | Mostly the first months; about 1 in 100 or fewer | Fever, sore throat, mouth ulcers |
| **[[Myocarditis = inflammation of the heart muscle]]** | Mostly the first two months | Fever, chest pain, breathlessness, fast pulse |
| **Seizures** | With high doses or levels | Jerks, then a fit |
| **Constipation** | At any time, for as long as it is taken | No stool, swollen painful belly, vomiting |

:::safety Any of these means today, not next week
- **Fever or sore throat:** urgent blood count for [[neutrophils = the white cells that fight bacteria]].
- **Chest pain, breathlessness or a racing heart:** hospital, with heart blood tests and an ECG.
- **Belly pain, swelling or vomiting:** hospital now. The bowel may be blocked, and this can kill. **No stool for 2 to 3 days**, even without pain: see the doctor the same day.
:::

### The side effects of everyday life
Constipation is the quiet killer. People do not mention it, so **ask at every visit**, and laxatives are given early.

Other effects are less dangerous but make people stop:

- Drooling, above all at night. The pillow is wet in the morning.
- Heavy sleepiness, dizziness and a fast pulse, mostly in the first weeks.
- Weight gain and diabetes, as high as with olanzapine.

A slow rise in dose prevents much of the early trouble. Fever in the first weeks is often harmless, but nobody may assume that without checking the blood count and the heart.

### Why it hardly stiffens the body
:::widget receptor
{"receptor": "D2", "title": "Why clozapine causes so few movement problems", "caption": "Pick Antagonist, then imagine it letting go every few seconds. Clozapine binds D2 loosely and comes off quickly, so natural dopamine bursts can still get through. At usual doses it occupies only about 40 to 60% of D2 receptors, below the zone where stiffness begins. Its benefit probably comes from many other receptors too."}
:::

Loose binding explains the missing side effects. It does not explain why clozapine works better. That puzzle is in [[the science of clozapine -> antipsychotics/5.5]].

### Smoking can turn a safe dose into a poison
Tobacco smoke speeds up the enzyme CYP1A2 and can **halve** the clozapine level. So a smoker may need a high dose. When he stops, the enzyme slows within days and the same dose becomes too much.

This happens in ordinary situations: a hospital ward, a fast, a promise to the family. Nicotine patches and gum do not protect, because the smoke does it, not the nicotine.

Two medicines raise the level sharply as well: **fluvoxamine** and **ciprofloxacin**. A serious infection does the same. In each case the doctor checks the level and lowers the dose.

### Mr Thomas has a seizure after his operation
:::widget decide
{"scene": "Mr Thomas, 38, in Thrissur, has done very well on clozapine 400 mg for a year. He smoked 20 bidis a day. He is admitted for a hernia operation to a ward where smoking is forbidden. A week later he is very drowsy, drooling heavily, has myoclonic jerks and has a seizure.", "ask": "What happened, and what should have been done?", "choices": [{"label": "Infection: start antibiotics and continue clozapine at 400 mg", "verdict": "harm", "outcome": "He has another seizure.", "why": "The timing points to clozapine toxicity after stopping smoking, not infection."}, {"label": "Stopping smoking removed CYP1A2 induction, so his clozapine level rose sharply. Check the level, hold or reduce the dose and treat the seizure. Before admission the dose should have been reduced in steps over a week with a level checked", "verdict": "best", "outcome": "His level is very high. After a pause and a lower dose, the jerks stop. A plan is written for the next time he stops or restarts smoking.", "why": "Stopping smoking can raise clozapine levels by about half, sometimes double. Planning, levels and dose changes prevent this."}, {"label": "Stop clozapine for good", "verdict": "harm", "outcome": "He relapses badly within weeks.", "why": "The problem was the dose after a change in smoking, not clozapine itself."}]}
:::

One question on admission would have prevented this: "Do you smoke, and will you be able to smoke here?" Ask it for everyone on clozapine or olanzapine. Ask again on discharge, because starting to smoke again lowers the level and the voices may return.

:::recall
1. Give three indications for clozapine. || Treatment resistance, suicidal behaviour, intolerable EPS or TD (also Parkinson's psychosis).
2. Which clozapine side effect can kill quietly and must be asked about every visit? || Constipation leading to bowel obstruction.
3. What happens to clozapine levels when a patient stops smoking? || They rise, sometimes sharply.
4. Why does clozapine cause few movement side effects? || Low, loose and quickly released D2 binding; occupancy below the EPS zone.
:::

:::mcq
Q: A man who started clozapine recently has fever, a sore throat and mouth ulcers. The first test is:
- Clozapine level, taken before the next dose
- *Full blood count (neutrophils), urgently
- Chest X-ray only, to look for pneumonia
- Liver tests, repeated in one week's time
> A full blood count with neutrophils, urgently, because fever and sore throat may mean agranulocytosis. A clozapine level before the next dose does not show the white cells. A chest X-ray only would miss it, whatever it shows about pneumonia. Liver tests do not answer the urgent question, and one week is too long to wait.

Q: A clozapine patient admitted to a non-smoking ward becomes very drowsy and has a seizure a week later. The likely reason is:
- An infection caught on the ward raised his fever
- *Clozapine levels rose because he stopped smoking
- Lower adherence, because the ward routine is new
- NMS brought on by the stress of the admission
> Clozapine levels rose because he stopped smoking, and a high level brings sleepiness and seizures. An infection caught on the ward can also raise the level, but the timing points to smoking. Lower adherence on the ward would lower the level. NMS brought on now would show fever and stiffness.
:::

## 3.2 Long-acting injections (depots) [core][beginner]
In 0.3 you met the depot as a store that leaks slowly. Now look at when it is offered, which ones exist, and how each is started safely.

The usual reasons are repeated relapse after stopping tablets, trouble taking tablets every day, and **personal choice**. Many people like it: "Once a month, and I forget about the illness." Some services offer it early, even after a first episode.

It must stay an offer. An injection used as a threat or a punishment damages trust, and trust is what brings the person back next month.

### Test the medicine first
A dose in the muscle cannot be taken out. So two safety steps come first.

1. **The person takes the same medicine as a tablet** and it suits them.
2. With the older oily depots, **a small test dose** is given before the full dose.

Older oily depots are the [[decanoates = older oily depot forms of haloperidol, fluphenazine, flupentixol and zuclopenthixol]]. They are cheap and widely used in India. Their cost is stiffness and restlessness, so movements are checked at each visit.

### Follow a depot from muscle to brain
:::widget journey
{"drug": "paliperidone palmitate", "target": "D2 and 5-HT2A receptors, kept steadily blocked for a month", "routes": ["depot", "oral"], "notes": {"muscle": "The first two injections go into the shoulder (deltoid) muscle a week apart, which brings levels up faster. Later monthly doses can go into the shoulder or buttock.", "slow": "Tiny crystals of paliperidone dissolve slowly in the muscle and seep into the blood over weeks. There is no daily peak and no daily trough.", "blood": "Levels stay within a narrow band. Missing a tablet is impossible; a missed injection is noticed by the clinic, which gives an early warning.", "mouth": "The tablet form (Invega) is taken once a day. It is a slow-release tablet: do not crush it.", "liver": "Paliperidone is barely touched by the liver. It is mostly removed unchanged by the kidneys, so liver interactions are few but kidney function matters.", "out": "The kidneys remove it. After the last injection, levels fall only slowly over months, so side effects also fade slowly."}, "caption": "Compare Depot injection with Tablet. Which would suit a man who forgets tablets but never misses his monthly clinic chai with the nurse?"}
:::

Two paliperidone injections a week apart, into the shoulder, bring the level up fast. So no tablets are needed at the start. Many other depots need tablets for the first weeks, until the level has built up. This is called oral cover.

### Slow to settle, slow to leave
Move through the months. When does the level become steady?

:::widget curve
{"kind": "half-life", "title": "Why depots take months to settle, and months to leave", "caption": "The medicine leaves the muscle so slowly that the level needs months to become steady. This is why tablets or bigger first injections are needed at the start, and why side effects also fade slowly after the last injection.", "halfLife": 840, "every": 672}
:::

This has two consequences. A dose that seems weak in month one may be enough by month four, so the doctor does not rush to raise it. And a missed injection gives a few weeks to call the person before relapse. Call in the first week.

### Older depots: doses and intervals
| Depot | Brand in India | Test dose | Usual dose |
|---|---|---|---|
| Haloperidol decanoate | Senorm LA | 25 mg | 50 to 200 mg every 4 weeks; most 300 mg |
| Fluphenazine decanoate | Prolinate | 12.5 mg | 12.5 to 50 mg every 2 to 5 weeks; most 100 mg |
| Flupentixol decanoate | Fluanxol Depot | 20 mg | 20 to 40 mg every 2 to 4 weeks; some need more |
| Zuclopenthixol decanoate | Clopixol | 100 mg | 200 to 500 mg every 1 to 4 weeks |

:::trap Two injections with nearly the same name
Zuclopenthixol **decanoate** is a depot for weeks. Zuclopenthixol **acetate** acts for two to three days and is used in severe agitation. Read the full name each time.
:::

### Newer depots: doses and intervals
| Depot | Usual dose | At the start |
|---|---|---|
| Paliperidone, monthly (Invega Sustenna) | 150 mg day 1, 100 mg day 8, then 50 to 150 mg monthly | No tablets needed |
| Aripiprazole, monthly | 400 mg; 300 mg with some other medicines | Tablets for 14 days, or a two-injection start |
| Risperidone, every 2 weeks | 25 to 50 mg | Tablets for about 3 weeks |
| Olanzapine pamoate | 150 to 300 mg every 2 weeks, or 300 to 405 mg every 4 weeks | 3 hours of watching, every time |

Some last longer. Paliperidone also comes in 3-monthly and 6-monthly forms for people already stable. Aripiprazole has a 2-monthly form, and risperidone has forms given under the skin. Monthly paliperidone is not advised in moderate or severe kidney disease.

### Why olanzapine pamoate needs three hours
Rarely, some of this injection slips into the blood too fast. Within minutes to hours the person becomes very drowsy, confused or unconscious, as if they had taken an overdose. This is [[post-injection delirium sedation syndrome = sudden heavy sleepiness and confusion when olanzapine from an injection enters the blood too fast]].

:::safety After every single injection
The person stays **3 hours** under trained eyes, goes home with someone, and does not drive that day. Ten safe injections do not make the eleventh safe.
:::

In October 2026 the US approved a monthly olanzapine injection given under the skin, and its approval does not ask for this watch. It is not yet known for sure whether the sudden sleepiness can happen with it, so staff should still know the signs. Check whether it is available here before you mention it to a family.

:::recall
1. Name three reasons to offer a long-acting injection. || Poor adherence, relapse after stopping tablets, patient choice.
2. Which depot needs 3 hours of observation, and why? || Olanzapine pamoate: post-injection delirium sedation syndrome.
3. Why are the first two paliperidone injections given into the deltoid a week apart? || To bring levels up quickly without oral cover.
:::

:::mcq
Q: Which patient is the best candidate for a long-acting injection?
- A woman with first-episode psychosis who takes tablets reliably and prefers them
- *A man with repeated relapses after stopping tablets, who agrees to a monthly injection
- A man allergic to all antipsychotics, because an injection goes around the stomach
- A patient with NMS last week, because the slow release of a depot is safer for him
> A man with repeated relapses after stopping tablets, who agrees, is the best candidate. The woman who takes tablets reliably and prefers them has no need to change. A man allergic to all antipsychotics cannot have an injection either: it goes around the stomach, but not around the allergy, and a depot cannot be removed. After NMS last week no antipsychotic is given for at least 2 weeks, and the slow release of a depot is not safer but a poor choice even later.
:::

## 3.3 Rapid tranquillisation [core][beginner]
A depot works over months. This page is about the next ten minutes. A man in casualty is shouting, has thrown a chair, and moves towards the nurse. [[Rapid tranquillisation = using medicine to calm severe agitation quickly when other ways have failed and there is danger]] is the last step of a ladder, not the first.

The aim is a calm person who can still talk. It is not deep sleep, and never punishment.

### First, words and space
Most agitation settles without an injection. One person speaks, in a low voice, at a safe distance. Others step back. Ask what he needs: "You look frightened. What would help right now?" Hunger, pain, thirst, a wish to phone home, or fear of being tied are common answers.

At the same time think of the body. Low sugar, alcohol withdrawal, a head injury, infection and delirium can all look like "violent psychosis". Check sugar and temperature as soon as it is safe.

### Then tablets, then injection
Climb one step at a time.

:::widget flow
{"title": "Rapid tranquillisation: step by step", "layout": "chain", "nodes": [{"id": "r1", "label": "De-escalate", "detail": "Calm voice, space, fewer people, find out what the person needs (pain, hunger, fear, a phone call). Most situations settle here."}, {"id": "r2", "label": "Offer oral medicine", "detail": "Lorazepam, or olanzapine melt or risperidone liquid; promethazine if benzodiazepines are unsuitable."}, {"id": "r3", "label": "IM if oral refused or failed and risk is high", "detail": "Lorazepam IM, or haloperidol with promethazine IM, or olanzapine IM. Check allergies, ECG history and what was given already."}, {"id": "r4", "label": "Monitor closely", "detail": "Pulse, blood pressure, breathing rate, oxygen, temperature and level of consciousness, often every 15 minutes for the first hour."}, {"id": "r5", "label": "Review and debrief", "detail": "Was it needed? Was it legal under the Mental Healthcare Act? What could prevent it next time? Talk with the patient afterwards."}], "caption": "Each step is used only if the one before has not worked."}
:::

**By mouth:** lorazepam, olanzapine melt or risperidone liquid. Always offer this first, even to someone very angry. A choice gives back some control.

**Into the muscle,** if tablets are refused or fail and the danger is high: lorazepam, or **haloperidol 5 mg with promethazine 25 to 50 mg**, or olanzapine.

### Choosing the injection
:::widget compare
{
 "title": "Two common injections in an emergency",
 "a": {
  "label": "Lorazepam IM",
  "points": [
   "Works through GABA-A: calming and sleep",
   "No movement side effects, no ECG needed first",
   "Main risk: slowed breathing, more with alcohol or other sedatives",
   "Reversible with flumazenil",
   "Good when the cause is unclear or alcohol withdrawal is possible"
  ],
  "summary": "Safe for the heart and muscles; watch the breathing."
 },
 "b": {
  "label": "Haloperidol with promethazine IM",
  "points": [
   "Haloperidol blocks D2; promethazine adds sedation",
   "Promethazine also lowers the risk of acute dystonia",
   "Haloperidol can lengthen QT: ECG history matters",
   "Widely used and well tested in large trials in India and Brazil",
   "Watch for stiffness, low blood pressure and over-sedation"
  ],
  "summary": "Effective and familiar; check the heart first."
 },
 "caption": "Neither is better for everyone. The choice depends on the heart, breathing, alcohol, earlier reactions and what has been given already."
}
:::

Promethazine does two jobs beside haloperidol. It adds sleep, and it protects against the painful spasm you met in 2.1. Haloperidol alone is a poor choice for that reason.

### Combinations and mistakes that kill
:::safety Before the injection, check these
- **Olanzapine and a benzodiazepine are not injected together.** Leave at least 1 hour after olanzapine. Together they can stop breathing and drop blood pressure.
- **Haloperidol** needs an ECG first where possible, above all in heart disease or when nothing is known. Never into a vein without a heart monitor.
- **Alcohol, opioids or other sedatives** in the body make benzodiazepines more dangerous for breathing.
- **Never hold a person face down** with weight on the back or chest.
:::

Ask what was already given, by whom and when. Double dosing happens when staff change shift.

### After the injection, watch closely
Someone stays with the person. **Pulse, blood pressure, breathing, oxygen, temperature and alertness** are checked, often every 15 minutes in the first hour. Look for spasm too.

Flumazenil, which reverses benzodiazepines, should be at hand. It is used by a doctor with care, because it can cause fits in someone who takes benzodiazepines regularly.

### The law, and the talk afterwards
Treatment without consent is allowed only within the Mental Healthcare Act 2017, for an emergency and for a limited time. Write down what was tried first, why the injection was needed, what was given and how the person was watched. The rules are in [[emergency treatment under the Act -> ethics-law/2.3]].

When he is calm, sit with him. "Yesterday was hard. What happened from your side? What should we do differently next time?" This talk prevents the next injection more than any medicine does.

:::recall
1. Name two IM options for rapid tranquillisation. || Lorazepam; haloperidol with promethazine (also olanzapine IM).
2. Why add promethazine to haloperidol? || It sedates and protects against acute dystonia.
3. What must be monitored afterwards? || Pulse, BP, breathing, oxygen, temperature, consciousness.
:::

:::mcq
Q: After calm talk and oral medicine fail, a man is about to hit staff. Which IM option is commonly used in India?
- Haloperidol alone at high dose, repeated until he is asleep
- *Haloperidol with promethazine, or lorazepam, then monitoring
- Diazepam by IM injection, because it acts fastest that way
- Chlorpromazine IV push, because it does not lower pressure
> Haloperidol with promethazine, or lorazepam, followed by monitoring, is the usual choice in India. Haloperidol alone at high dose brings a high risk of dystonia. Diazepam by IM injection is not fastest that way: it is absorbed slowly and unevenly from muscle. A chlorpromazine IV push can drop the blood pressure dangerously.
:::

:::mcq
Q: A woman in casualty received olanzapine into the muscle ten minutes ago and is still shouting. A junior doctor picks up a lorazepam injection. What should you say?
- "Give it now, the two injections work better together."
- *"She just had olanzapine, so this must not be given yet."
- "Give half of it now and the other half in ten minutes."
- "Give it into a vein, so that it leaves the body faster."
> She just had olanzapine, and a benzodiazepine injection must wait at least 1 hour. Giving the two together can stop breathing and drop blood pressure. Half now and half later carries the same danger. Into a vein it acts faster and is more dangerous still.
:::

## 3.4 Starting clozapine step by step [core][beginner]
You know the dangers from 3.1. Now see how a team works around them. Many people in India stop clozapine because the blood tests feel endless. Explaining why each one matters is real treatment, and it is work a psychologist can do.

:::analogy The most powerful tool needs the most careful hands
Clozapine is like a powerful machine with clear safety rules. Follow the checklist and most people use it safely. Skip the checklist and it can cause great harm.
:::

### Before the first tablet
1. **Is it really resistance?** Two different antipsychotics, each at a proper dose for long enough, and truly taken. A blood level or a depot trial can settle doubt.
2. **Consent.** Explain the benefit, the blood tests and the warning signs, to the person and the family.
3. **Starting tests:** blood count with neutrophils, weight, blood pressure, pulse, temperature, ECG, sugar and blood fats.
4. **Heart tests:** [[troponin = a blood marker that rises when heart muscle is damaged]] and [[CRP = C-reactive protein, a blood marker of inflammation]].
5. **Two questions:** "How often do you pass stool?" and "Do you smoke?"

### The checks across the first year
Look at three lines. Blood counts never stop. The heart is watched most in the first two months. The bowel matters for as long as it is taken.

:::widget figure
{"id": "clozapine-monitoring"}
:::

### Start tiny, rise slowly
The body needs time to get used to clozapine. A full dose on day one could drop the blood pressure and cause collapse.

| Stage | Dose | Checks |
|---|---|---|
| Day 1 | 12.5 mg once or twice | Pulse, blood pressure lying and standing, temperature |
| Days 2 to 14 | Up by about 25 mg a day, at most 50 mg | The same every day; troponin and CRP weekly for 4 weeks |
| Weeks 2 to 3 | 200 to 300 mg, more of it at night | Weight, stool, drooling, sleepiness |
| Later | Usual 200 to 450 mg; most 900 mg | Blood level once the dose is steady |

After week 3 the dose rises by at most 50 to 100 mg a week. The blood level should reach **at least 350 ng/mL**. Smokers often need about one and a half times the usual dose. The brands in India are Sizopin, Skizoril and Lozapin.

### Blood counts: how often
A common schedule is **every week for 18 weeks, every 2 weeks until one year, then every 4 weeks** for as long as it is taken. The exact rule depends on the country and the clinic.

In many clinics clozapine is stopped if neutrophils fall **below 1.5 x 10^9/L**. Newer European rules stop it below 1.0. Follow your hospital's rule. Some healthy people have lower counts all their life, and a specialist uses other limits for them. In the US the national clozapine register ended in 2025, but blood counts are still advised.

### If doses are missed
:::safety More than 48 hours missed: back to 12.5 mg
The body forgets clozapine quickly. Someone who has missed **more than 48 hours** must not take the usual dose. It can cause collapse, a very slow heart or a fit. The doctor starts again from 12.5 mg, often rising faster than the first time.
:::

Tell the family this on the first day. It is the opposite of what common sense says, and many will "just continue". If tablets run out during a trip, they should phone before giving the next one.

### Medicines that do not mix with it
- **Carbamazepine:** avoided. It lowers the level and can also harm the white cells.
- **Fluvoxamine and ciprofloxacin:** raise the level several times over.
- **Benzodiazepines such as lorazepam:** rarely, sudden collapse or stopped breathing, most likely when the two are first combined.
- **Other anticholinergics:** add to constipation. Laxatives are given to most people from the start.

At high doses or levels, valproate may be added to prevent fits.

### How many people improve
:::widget guess
{"prompt": "When clozapine helps, about what proportion of people who did not respond to two other antipsychotics improve on it?", "min": 0, "max": 100, "unit": "%", "answer": [30, 60], "reveal": "Somewhere between about a third and a half or more, depending on the study and how long it is given. That is far more than any other medicine achieves in this group, which is why it should be offered early once treatment resistance is clear.", "clinician": "Response rates of about 30% at 6 weeks and up to 60% by one year in early landmark trials; clozapine also reduces suicidal behaviour and all-cause mortality in cohort studies. In India and worldwide it is often started years later than it should be."}
:::

Improvement can take **3 to 6 months**, so a slow start is not a failure. Clozapine also lowers suicidal behaviour. Tell families both facts. Hope with a time scale helps them through the weeks of blood tests.

### What the family must know
:::safety A card for the fridge door, in the family's language
- **Fever, sore throat, mouth ulcers:** blood count today.
- **Chest pain, breathlessness, fast heart:** hospital now.
- **Belly pain, swelling or vomiting:** hospital now. No stool for 2 to 3 days: doctor the same day.
- **Fits, or very hard to wake:** hospital now.
- **Two days of tablets missed:** phone before the next one.
- **Stopping or starting smoking:** tell the doctor.
:::

### Fever, a fast heart, and "keep going"
:::widget decide
{"scene": "Ms Bhattacharya, 29, in Kolkata, started clozapine recently and is now on 225 mg. Today she has a temperature of 38.4 °C, a pulse of 128 at rest, feels breathless walking to the bathroom, and has a mild chest ache. Her neutrophils are normal. The junior doctor says 'Clozapine fever is common early, keep going.'", "ask": "What do you do?", "choices": [{"label": "Continue the titration; benign fever is common", "verdict": "harm", "outcome": "Two days later she collapses with heart failure.", "why": "Fever is common early, but fever plus fast pulse, breathlessness and chest pain in the first weeks is myocarditis until proved otherwise."}, {"label": "Hold clozapine, check troponin, CRP, ECG and an echocardiogram urgently, and involve the cardiology team", "verdict": "best", "outcome": "Her troponin and CRP are high: clozapine myocarditis. Clozapine is stopped and she recovers. A careful re-challenge is discussed much later with specialists.", "why": "Early myocarditis is treatable if caught. Troponin and CRP monitoring in the first month exists for exactly this."}, {"label": "Stop clozapine and never use it again, without any tests", "verdict": "ok", "outcome": "She is safe, but no one knows whether it was myocarditis or a harmless fever, and she loses the one medicine that worked.", "why": "Stopping is right, but testing tells you what happened and guides the future."}]}
:::

A normal blood count does not clear the heart. Fever has two dangerous causes in these weeks, and each has its own test.

:::recall
1. Define treatment resistance before clozapine. || Two adequate trials of different antipsychotics with good adherence.
2. What is the starting dose, and when must titration restart? || 12.5 mg; after missing 48 hours.
3. What plasma level is usually needed? || At least 350 ng/mL.
4. Name four red flags for patients to report. || Fever or sore throat, chest pain or breathlessness, constipation or belly pain, fits.
:::

:::mcq
Q: A man missed 3 days of clozapine. The safe way to restart is:
- His usual full dose tonight
- *Restart titration from 12.5 mg
- Half his usual dose for a week
- Double dose to catch up
> Restart titration from 12.5 mg, because after more than 48 hours without it the body is no longer used to clozapine. His usual full dose can cause collapse and seizures. Half his usual dose is still far too much. A double dose is the most dangerous of all.
:::

## 3.5 Level check · Beginner [beginner]
Get 80% right to open the Advanced level.

:::mcq
Q: Raised prolactin from antipsychotics is due to blockade in the:
- Mesolimbic pathway
- Nigrostriatal pathway
- *Tuberoinfundibular pathway
- Mesocortical pathway
> The tuberoinfundibular pathway holds prolactin down. The mesolimbic pathway handles reward and salience. The nigrostriatal pathway handles movement. The mesocortical pathway serves thinking and drive.

Q: The D2 occupancy above which movement side effects become common is about:
- 20%
- 50%
- *80%
- 100%
> Above about 80% the movement side effects become common. At 20% or 50% there is too little block for most medicines to work. 100% is far past the point where stiffness starts.

Q: Which second-generation antipsychotic raises prolactin most?
- Quetiapine
- Aripiprazole
- *Risperidone
- Clozapine
> Risperidone raises prolactin most here, as do paliperidone and amisulpride. Quetiapine and clozapine raise it little. Aripiprazole lowers it.

Q: Which antipsychotic is weight-friendly and can lower prolactin?
- Olanzapine
- *Aripiprazole
- Clozapine
- Chlorpromazine
> Aripiprazole is a partial agonist: light on weight, and it can lower prolactin. Olanzapine and clozapine bring the most weight. Chlorpromazine brings weight and sleepiness.

Q: Acute dystonia is treated with:
- Propranolol by mouth
- *An IM anticholinergic
- Valbenazine capsules
- More haloperidol
> An IM anticholinergic relieves the spasm within minutes. Propranolol by mouth is for akathisia. Valbenazine capsules are for tardive dyskinesia. More haloperidol makes the spasm worse.

Q: A man paces and says he cannot sit still a week after starting an antipsychotic. Best treatment:
- Increase the dose for the agitation
- *Reduce the dose and add propranolol
- Add trihexyphenidyl only
- Start a second antipsychotic at night
> Reducing the dose and adding propranolol treats akathisia, which this is. To increase the dose for the agitation makes it worse. Trihexyphenidyl only helps little. A second antipsychotic adds to the cause.

Q: Tardive dyskinesia is best treated with:
- Anticholinergics such as trihexyphenidyl, long term
- *A VMAT2 inhibitor, after reviewing the antipsychotic
- Haloperidol at higher dose, to hold the movements
- Lithium, with regular blood levels and kidney tests
> A VMAT2 inhibitor after reviewing the antipsychotic is the best treatment. Anticholinergics such as trihexyphenidyl can worsen it. Haloperidol at a higher dose hides the movements for a while and deepens the problem. Lithium has no role, whatever the blood levels.

Q: The laboratory test that is very high in NMS is:
- Prolactin level
- *Creatine kinase
- Sodium in blood
- Lithium level
> Creatine kinase is very high, because stiff muscle breaks down. Prolactin rises with many antipsychotics without NMS. Sodium in the blood is not the marker. A lithium level matters only if lithium is taken.

Q: Which feature favours NMS over serotonin syndrome?
- Clonus at the ankles that keeps going
- Hyperreflexia, most of all in the legs
- *Lead-pipe rigidity developing over days
- Onset within hours of a new drug
> Lead-pipe rigidity over days points to NMS. Clonus at the ankles points to serotonin syndrome. Hyperreflexia, most of all in the legs, points the same way. So does an onset within hours of a new drug.

Q: On clozapine, the most important urgent test for fever and sore throat is:
- ECG for the heart
- *Neutrophil count
- Clozapine level
- Liver tests
> The neutrophil count comes first, because severe neutropenia must be ruled out. An ECG is needed when there is chest pain or a fast heart. The clozapine level and liver tests do not answer the urgent question.

Q: A smoker on clozapine stops smoking. His clozapine level will:
- Fall
- Stay the same
- *Rise
- Become zero
> It will rise, because smoke no longer speeds up CYP1A2. It would fall if he started smoking. It will not stay the same or become zero while he takes his tablets.

Q: Which depot needs 3 hours of observation after each injection?
- Haloperidol decanoate
- Paliperidone palmitate
- *Olanzapine pamoate
- Aripiprazole monthly
> Olanzapine pamoate needs 3 hours, because of post-injection delirium sedation syndrome. Haloperidol decanoate, paliperidone palmitate and aripiprazole monthly do not need this watch.

Q: Rapid tranquillisation with IM haloperidol is commonly combined in India with:
- Diazepam IM
- *Promethazine
- Chlorpromazine
- Ondansetron
> Promethazine adds sleep and protects against dystonia. Diazepam IM is absorbed unevenly. Chlorpromazine adds a drop in blood pressure. Ondansetron treats vomiting and can lengthen QT.

Q: In an older person with dementia, antipsychotics increase the risk of:
- Sudden hair loss
- *Stroke and death
- Mania and anger
- Low blood sugar
> Stroke and death become more likely. Sudden hair loss is not the concern. Antipsychotics treat mania, they do not cause it. Low blood sugar is not the risk: some of these medicines raise it.

Q: The main risk of olanzapine in pregnancy is:
- Major birth defects of the heart
- *Weight gain and gestational diabetes
- Neural tube defects in the baby
- Lithium-like toxicity at birth
> Weight gain and gestational diabetes are the main risk, so sugar is tested early. Major birth defects are not the main concern. Neural tube defects in the baby are linked with valproate. Lithium-like toxicity at birth does not occur.
:::

`;

export const text = p1 + advanced + examZone;
