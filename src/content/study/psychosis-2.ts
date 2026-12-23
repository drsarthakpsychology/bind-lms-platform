/* Module · Schizophrenia spectrum and catatonia, Parts II and III (causes, course and treatment; catatonia; Beginner level check). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part II · Why it happens and how it runs

## 2.1 Causes [core][beginner]
"Why did this happen to my son?" Every family asks it, and many already have a wrong answer ready: a curse, a failed love affair, or something the mother did. You need an honest one. Schizophrenia has no single cause. **Many small influences add up over years**: genes, the way the brain was built before and after birth, and later life events.

Take them in the order in which they act on a life.

### Genes raise the chance
Genes are the instructions we inherit. In schizophrenia they matter a great deal. The closer the relative who has it, the higher the risk:

| Who has schizophrenia? | Rough risk for the person |
|---|---|
| Nobody in the family | Under 1 in 100 |
| One parent, or a brother or sister | About 10 in 100 |
| Both parents | About 40 to 50 in 100 |
| An identical twin | About 40 to 50 in 100 |

Turn the second row round, because this is what families need to hear. With one affected parent, about 90 in 100 children do **not** get the illness. And most people with schizophrenia have no affected parent.

Twin studies give a [[heritability = how much of the difference between people in a population is due to differences in their genes]] of about 80%. This is a fact about groups. It does not mean one person has an 80% chance.

### What identical twins teach us
Identical twins share almost all their genes. If genes decided everything, then when one twin had schizophrenia the other always would. Guess what really happens.

:::widget guess
{"prompt": "If one identical twin has schizophrenia, roughly what is the chance that the other twin also develops it?", "min": 0, "max": 100, "unit": "%", "answer": [40, 50], "reveal": "About 40 to 50%. Very high, but not 100%, even with identical genes. Something beyond genes (development, environment, chance) decides whether illness appears.", "clinician": "Concordance in monozygotic twins is roughly 40 to 50% versus about 10 to 15% in dizygotic twins; twin heritability estimates are around 80%."}
:::

So what are these genes? There is no "schizophrenia gene". Thousands of common gene differences each add a tiny amount. A few rare changes add a lot. In the [[22q11.2 deletion = a small missing piece of chromosome 22, which can also cause heart defects and learning difficulty]], about 1 person in 4 develops a psychotic illness. The advanced story is in 4.3.

### The brain is built differently, early
Schizophrenia shows itself at 20, but part of it begins before birth. This is the [[neurodevelopmental = to do with the way the brain grows and is built]] idea. The clues are:

- **Trouble in pregnancy or birth:** too little oxygen, low birth weight, infection or poor food in pregnancy.
- **Birth in winter or spring:** a small effect, perhaps because of infections in that season.
- **Small differences in childhood:** some children who later become ill walked or spoke a little late, or were awkward with others.

Then why the long wait? In the teens the brain removes connections it does not need, as a gardener cuts branches. This is **synaptic pruning**. The front of the brain, which plans and controls, is pruned last. If the network was thin to begin with, or if too much is cut, a hidden weakness may now show. See [[how the brain is built and trimmed -> brain/5.4]].

### Life events and cannabis
Some things that happen later push the risk up:

- **Cannabis,** above all when it is strong, frequent and started in the teens.
- **Growing up in a big city.**
- **Migration, or being in a minority** that faces insult and exclusion.
- **Childhood adversity,** such as abuse, neglect or bullying.

Cannabis matters most to you as a clinician, because it is the one a person can change. Regular use raises the risk by about two to four times. Daily use of strong cannabis raises it more. How much more?

:::widget guess
{"prompt": "Compared with people who never use cannabis, how many times more likely is psychosis in those who use high-potency cannabis every day?", "min": 1, "max": 20, "step": 0.5, "unit": "times", "answer": [4, 6], "reveal": "About five times. Risk rises with how often, how strong and how young. Most cannabis users never become psychotic, but at a population level cannabis accounts for a real share of new cases where strong cannabis is common."}
:::

### The brain chemicals, in outline
Two chemical messengers matter most.

**[[Dopamine = a brain messenger that marks things as important and worth acting on]].** In psychosis, too much is released in a deep part of the brain called the [[striatum = a deep part of the brain that helps with movement, habit and deciding what matters]]. Ordinary things then feel full of meaning. Nearly all antipsychotics work by blocking one dopamine receptor, called D2.

**[[Glutamate = the brain's main "go" messenger between nerve cells]].** One of its receptors, the NMDA receptor, seems to work too weakly. We suspect this because ketamine and PCP, two drugs that block it, can give healthy people voices, flatness and poor thinking for a short time. The dopamine change may come after this one.

:::widget link
{"figure": "dopamine-pathways", "title": "Where dopamine travels in the brain", "note": "Find the path that ends in the striatum. Too much dopamine there goes with voices and delusions."}
:::

### How stress and vulnerability add up
How do we join genes, birth, cannabis and stress into one idea? With the **stress-vulnerability model**. Everyone carries some vulnerability. Everyone meets some stress. Illness appears when the two **together** cross a line. Think of a clay pot: how much water it holds depends on how thick the walls are, and also on how much you pour.

:::widget layers
{"title": "The stress-vulnerability model", "shape": "stack", "layers": [{"label": "Illness threshold", "detail": "When vulnerability plus stress cross this line, psychosis appears."}, {"label": "Stress", "detail": "Cannabis, migration, discrimination, trauma, sleep loss, conflict."}, {"label": "Vulnerability", "detail": "Genes, obstetric complications, neurodevelopment."}], "caption": "A highly vulnerable person may become ill with little stress; a less vulnerable person only with a lot."}
:::

This model is the best answer to give a family. It removes blame: nobody caused this. It also gives hope, because stress, sleep and cannabis can be changed even when genes cannot.

### Sort the causes
Now place each clue in its group. For each one ask: is it inherited, did it affect how the brain was built, or did it come from life outside? Some could fit in two groups, because genes and life work on each other. Choose the best fit.

:::widget sort
{"prompt": "Gene, development or environment?", "buckets": ["Genetic", "Neurodevelopmental", "Environmental"], "items": [{"text": "22q11.2 deletion", "bucket": 0}, {"text": "Low birth weight after maternal malnutrition", "bucket": 1}, {"text": "Daily high-potency cannabis from age 15", "bucket": 2}, {"text": "Growing up in a large city", "bucket": 2}, {"text": "Delayed motor milestones and social awkwardness in childhood", "bucket": 1}, {"text": "A parent with schizophrenia", "bucket": 0, "why": "Shared genes, though family environment also contributes."}]}
:::

:::recall
1. What is the twin heritability of schizophrenia? || About 80%.
2. Give the approximate risk for a child of one affected parent and for an identical co-twin. || About 10%; about 40 to 50%.
3. Name three environmental risk factors. || Adolescent cannabis, urban upbringing, migration and minority status, childhood adversity.
:::

:::mcq
Q: The stress-vulnerability model proposes that schizophrenia appears when:
- Stress alone is severe enough to cause it
- Genes alone are present in enough numbers
- *Stress acts on an underlying vulnerability
- Parents are cold in the first years of life
> Stress acting on an underlying vulnerability is the model. Stress alone is not enough for most people, and genes alone are not either, as identical twins show. Cold parents do not cause schizophrenia. That old idea did great harm to mothers.
:::

## 2.2 Course and prognosis [core][beginner]
After "why?", a family asks "what will happen now?" The honest answer is that it varies, and that some things that change the outcome are in our hands. Schizophrenia moves through phases, and each asks something different of you.

:::widget figure
{"id": "schizophrenia-phases"}
:::

### Four phases
1. **Premorbid,** which means before the illness. Often nothing is visible, or there are small differences in childhood.
2. **Prodrome.** Over months or years the person withdraws, falls behind, sleeps badly and becomes suspicious. Your task: notice, and refer early.
3. **Acute phase.** Voices, delusions and disorganised speech are strong. Your task: check safety, start treatment, support the family.
4. **Stable or residual phase.** The loud symptoms fade. Negative and cognitive symptoms may stay. Your task: rebuild skills and plan for relapse.

The bracket in the picture marks the untreated time, from the first psychotic symptom to the first proper treatment. It is the piece of the whole course that you can shorten most.

### How people do in the long run
Outcomes are more varied than people think. Some have one episode and recover. Many have [[relapses = returns of the illness after a time of being better]], with partial recovery between them. A smaller group is ill most of the time.

If you ask for the strictest kind of recovery, with few symptoms **and** good social life for years, only about 1 in 7 reach it. But that is a doctor's yardstick. Many more live lives they value while some symptoms remain. This is called [[personal recovery = building a life one finds meaningful, even if some symptoms remain]]. Ask the person what recovery would look like for them. It may be a job in a shop, or being trusted with the house keys.

### The body matters too
People with schizophrenia die about **15 years** earlier than others. Most of this gap comes from the body and not from the mind: heart disease, diabetes, lung disease and smoking. Accidents and suicide add to it.

Several things meet here. Some antipsychotics raise weight and sugar. Poverty and low drive make exercise hard. And doctors may dismiss a chest pain as "part of his illness".

:::safety Never explain away a body complaint
Chest pain, breathlessness, or severe constipation in a person with schizophrenia needs a medical examination like anyone else's. Ask about weight, smoking, sugar and blood pressure at follow-up visits.
:::

### Signs of a better or harder course
Some features make a good outcome more likely. Read across each row, because most are opposites.

| | Better outlook | Harder outlook |
|---|---|---|
| How it began | Suddenly, after a clear stress | Slowly, with no trigger |
| Age | Later | Early, above all in the teens |
| Main symptoms | Mood symptoms | Negative symptoms |
| Life before | Good work and friends | Poor functioning |
| Untreated time | Short | Long |
| Since then | Takes treatment | Drugs, or stops treatment |

Four more facts count. Being female, being married or well supported, and having a family history of **mood** disorder point to a better course. Being male, being isolated, and having a family history of **schizophrenia** point to a harder one.

These are averages. They never tell you what will happen to the one person in front of you. Use them to decide who needs more help, not who deserves hope.

:::widget sort
{"prompt": "Good or poor prognostic factor?", "buckets": ["Good prognosis", "Poor prognosis"], "items": [{"text": "Sudden onset after a bereavement", "bucket": 0}, {"text": "Gradual onset over years in a socially isolated teenager", "bucket": 1}, {"text": "Prominent depressive symptoms during the episode", "bucket": 0}, {"text": "Continued daily cannabis use", "bucket": 1}, {"text": "Untreated psychosis for three years before first treatment", "bucket": 1}, {"text": "Married, working, supportive family", "bucket": 0}]}
:::

### Expressed emotion at home
Two people leave the ward on the same medicine. One goes to a calm home and one to a tense home. The second is about **twice** as likely to relapse. The name for this tension is [[expressed emotion = the level of criticism, hostility and over-involvement a family shows towards the ill person]]. It has three parts:

- **Critical comments:** "You never help. You only sleep."
- **Hostility:** "You are a curse on this house."
- **Emotional over-involvement:** a mother who feeds a man of 28 by hand and weeps when he goes out.

The third looks like love, and it is. But it leaves him no room to recover.

Do not blame the family. High expressed emotion usually comes from fear, exhaustion and not knowing. **Family intervention**, which means learning about the illness, talking differently and solving problems together, lowers relapse. Offer it to every family in contact with the person.

### Ramesh's second recovery
Listen for the three parts of expressed emotion in this family. Then choose what would help most.

:::widget decide
{"scene": "Ramesh, 28, is recovering from his second episode. His mother, devoted and anxious, does everything for him, checks on him constantly and cries when he goes out alone. His father often says, 'He is just lazy, he could work if he tried.'", "ask": "What would most reduce his risk of relapse?", "choices": [{"label": "Increase his antipsychotic dose", "verdict": "ok", "outcome": "He becomes drowsy; the family tension continues and he relapses within a year.", "why": "Medicine matters, but high expressed emotion is a separate, treatable relapse risk."}, {"label": "Offer family intervention: education about the illness, reducing criticism and over-involvement, and teaching communication and problem-solving, alongside continued medicine", "verdict": "best", "outcome": "The father stops calling him lazy; the mother lets him take the bus alone. He stays well and starts part-time work.", "why": "Family interventions targeting expressed emotion reduce relapse."}, {"label": "Advise him to cut contact with his parents", "verdict": "harm", "outcome": "He moves out, stops medicine and relapses.", "why": "The family is a resource; the aim is to change patterns, not to remove support."}]}
:::

### Breaking the relapse cycle
A relapse is rarely sudden. It goes round a cycle: medicine stops, stress rises, sleep breaks, and the old fears return. Each turn makes the next one easier.

:::widget flow
{"title": "The relapse cycle", "layout": "cycle", "nodes": [{"id": "stop", "label": "Medicine stopped or cannabis resumed", "detail": "Often because of side effects or feeling well."}, {"id": "stress", "label": "Stress and conflict", "detail": "High criticism or over-involvement at home."}, {"id": "warn", "label": "Early warning signs", "detail": "Poor sleep, suspiciousness, withdrawal."}, {"id": "relapse", "label": "Relapse", "detail": "Admission, lost work, more family strain."}, {"id": "burden", "label": "More family stress", "detail": "Which raises the risk of the next relapse."}], "caption": "Family intervention, adherence support and an early-warning plan break the cycle."}
:::

Every person has their own early signs, and they tend to repeat. For one it is two nights without sleep. For another it is covering the mirror. Sit with the person and the family while things are calm and write a **relapse plan**: what are our early signs, whom do we call, what do we do that day. The same idea is used in [[the relapse signature in bipolar disorder -> bipolar/3.5]].

:::recall
1. Name the four phases of schizophrenia. || Premorbid, prodrome, acute, residual or stable.
2. Give five good prognostic factors. || Acute onset, later onset, precipitant, mood symptoms, good premorbid function, female, married, short DUP.
3. What are the three components of expressed emotion? || Critical comments, hostility, emotional over-involvement.
4. By how much is life expectancy reduced in schizophrenia? || About 15 years.
:::

:::mcq
Q: Which factor predicts a poorer prognosis?
- Acute onset over some days
- Clear precipitant at the start
- *Prominent negative symptoms
- Married status before the illness
> Prominent negative symptoms predict poorer work and social life, and medicine helps them least. Acute onset, a clear precipitant and married status all point to a better outlook.
:::

## 2.3 Assessment and treatment [core][beginner]
You can now recognise the illness and explain it. What do you do with the person in front of you? Assessment and treatment begin together, in the first minute, because the way you listen decides whether they come back.

### What to assess
Cover these, over more than one meeting if needed:

- **The story,** from the person and also from someone who knows them. This second account is called a collateral history. Psychosis can hide itself, and the family has the dates.
- **The mental state,** and above all the exact words of voices and beliefs.
- **Risk,** in four directions: to self, to others, from others, and from self-neglect.
- **The body:** examination, red flags and the first tests, as in 1.4.
- **Substances,** including cannabis and alcohol.
- **Life:** family, money, work and marriage, and **what the person wants**.

To measure severity and change, clinics use the [[PANSS = a 30 item rating scale for positive, negative and general symptoms of schizophrenia]]. It has 7 positive items, 7 negative and 16 general. A shorter choice is the BPRS, the Brief Psychiatric Rating Scale.

### Ask about risk early
:::safety Four questions about risk
- **To self:** thoughts of dying, past attempts, voices that order self-harm.
- **To others:** does he fear a named person? Has he carried something to protect himself, or acted on the belief?
- **From others:** is he beaten, cheated, locked up or chained? Is she being abused?
- **Neglect:** is he eating, drinking, washing, taking his other medicines?
:::

Most people with psychosis are not violent. Still, a frightened person may defend himself against a danger that only he can see. So ask about fear, not about violence. "What do you do to keep yourself safe from them?" tells you more than "Are you violent?" If there is danger today, do not leave the person alone, and call your senior. More is in [[risk to others -> suicide/3.3]].

### Six principles of treatment
Medicine is one part of six. A plan that has only medicine is not finished.

1. **Engage.** Win the trust of the person and the family, and agree on shared goals.
2. **Antipsychotic medicine,** at the lowest dose that works.
3. **Psychological and family work:** CBT for psychosis and family intervention.
4. **Rehabilitation:** work, study, social skills and housing.
5. **Physical health:** weight, sugar, blood fats, blood pressure and smoking.
6. **Relapse prevention:** a plan for early signs, and continued treatment.

:::example Goals in the person's own words
Ravi did not want "symptom control". He wanted to run his uncle's phone shop again. That became the goal. Medicine, a steady sleep time and practice with customers were the steps to it. He came to every appointment.
:::

### Choosing the first antipsychotic
For most people, the common antipsychotics work about equally well on voices and delusions. Clozapine is the exception, and it comes later (2.6). What differs is the **side effects**. So the choice is made with the person: "Which would trouble you most, weight gain, restlessness, sleepiness, or changes in periods or sex life?"

You will hear of two groups, older and newer. Compare them, and note the warning under the picture.

:::widget compare
{"title": "First and second generation antipsychotics", "a": {"label": "First generation (haloperidol, chlorpromazine)", "points": ["Strong D2 block", "More stiffness, tremor, restlessness and tardive dyskinesia", "More prolactin rise (also with risperidone)", "Cheaper; long-acting injections widely available"], "summary": "Older drugs: more movement side effects."}, "b": {"label": "Second generation (olanzapine, risperidone, aripiprazole)", "points": ["D2 block plus serotonin 2A block", "Fewer movement side effects overall", "More weight gain, diabetes and lipid problems, especially olanzapine and clozapine", "Aripiprazole is a partial agonist with less weight gain and low prolactin"], "summary": "Newer drugs: fewer movement problems, more metabolic risk. They differ a lot among themselves."}, "caption": "The real choice is drug by drug, not generation by generation. Match the side-effect profile to the person."}
:::

### First-episode doses are low
A brain that has never met an antipsychotic is sensitive to it. In a first episode **lower doses work, and side effects come more easily**. The doctor starts low and rises over 1 to 2 weeks.

| Medicine | First episode, a day | Usual dose, a day |
|---|---|---|
| Risperidone | 2 to 4 mg | 4 to 6 mg |
| Haloperidol | 2 to 5 mg | 5 to 10 mg |

Compare the two columns. In a first episode the doctor stops at about half the usual dose, because more medicine would mostly add stiffness and restlessness. The reason lies in how many dopamine receptors are filled, which comes in 4.2.

These numbers help you to understand a prescription. They are not for anyone to start or change a medicine alone. The other medicines, with their ranges, brands and cautions, are in [[the antipsychotic medicines one by one -> antipsychotics/1.2]].

### How soon should it work?
Families often stop a medicine in the first week because "nothing happened". Others wait a year on a medicine that never helped. Both lose time. So when should you expect to see something?

:::widget guess
{"prompt": "In first-episode schizophrenia, if an antipsychotic is going to help, by about how many weeks should at least some improvement usually show?", "min": 0, "max": 12, "unit": "weeks", "answer": [2, 4], "reveal": "Often within the first 2 to 4 weeks. Most improvement happens early. If there is no improvement at all after several weeks at an adequate dose, a change is usually considered, rather than waiting months.", "clinician": "Improvement typically begins in the first 1 to 2 weeks; lack of any improvement by 2 to 4 weeks at an adequate dose predicts non-response. An adequate trial is usually about 4 to 6 weeks at a therapeutic dose with confirmed adherence."}
:::

Remember two time points. **No improvement at all by 2 to 4 weeks**, on a proper dose that is really being taken, is a warning that this medicine may not work. **A fair trial lasts 4 to 6 weeks** at a treatment dose. Before calling it a failure, ask kindly whether the tablets are being taken. Many are not.

### Side effects on movement
Blocking dopamine in the movement path of the brain causes [[extrapyramidal side effects = movement problems caused by blocking dopamine, such as spasm, restlessness, stiffness and late abnormal movements]], or EPS. They come in a typical order:

| When | Name | What you see | What helps |
|---|---|---|---|
| Hours to days | Acute dystonia | Painful spasm: neck twisted, eyes rolled up | An anticholinergic medicine, quickly |
| Days to weeks | [[Akathisia = a painful inner restlessness with an urge to keep moving]] | Cannot sit still, paces | Lower the dose, propranolol |
| Weeks | Parkinsonism | Slow, stiff, shaking, mask-like face | Lower the dose or change |
| Months to years | [[Tardive dyskinesia = late, repeated movements one cannot control, often of the mouth and tongue]] | Chewing, tongue movements | Review the medicine; VMAT2 blockers where available |

Akathisia is the one most often missed. It looks like agitation, and someone may wrongly raise the dose. It is deeply unpleasant and has been linked with suicidal thoughts, so ask: "Do you feel restless inside?" More is in [[movement side effects in full -> antipsychotics/2.1]].

### Neuroleptic malignant syndrome
:::safety An emergency: stop the antipsychotic and go to hospital
[[Neuroleptic malignant syndrome = a rare, life-threatening reaction to antipsychotics with fever, stiffness and confusion]], or NMS, shows as:

- **high fever**
- **severe stiffness,** like a lead pipe
- **confusion** or reduced alertness
- **unstable** pulse and blood pressure, with sweating
- a raised [[CK = creatine kinase, a blood marker that rises when muscle is damaged]]

It usually comes within days or weeks of starting or raising the medicine. It needs a medical ward or ICU at once.
:::

NMS is rare, but it can kill, and it is easily mistaken for an infection or for worse psychosis. The rule to carry with you: **fever and stiffness in anyone on an antipsychotic is NMS until a doctor has ruled it out.** Give the family this rule too. Step by step care is in [[recognising and treating NMS -> antipsychotics/2.2]].

### Side effects on the rest of the body
- **Weight, sugar and blood fats** rise, most with olanzapine and clozapine. Diabetes can follow.
- **Prolactin** rises, most with risperidone, amisulpride and haloperidol. Periods stop, breasts swell or leak milk, sex becomes difficult, and over years bones thin.
- **Heart and blood pressure:** a longer QT interval, which is a change on the ECG that can lead to a dangerous rhythm. There may also be a fast pulse, or dizziness on standing.
- **Others:** sleepiness, dry mouth, constipation and, mainly with clozapine, fits.

People rarely tell you about sexual problems. They just stop the tablets. Ask directly and kindly.

What is checked, and when: weight each week for the first 6 weeks, then at 12 weeks and yearly. Sugar and blood fats at the start, at 12 weeks and yearly. An ECG at the start when there is heart risk, and prolactin if there are symptoms.

### How long to continue
"He is fine now. Can we stop?" This is the most common question after recovery, and the riskiest moment. In studies over one year, about **27 in 100** relapsed when they stayed on medicine. On placebo, a dummy tablet, it was about **64 in 100**.

So after a first episode, treatment is usually advised for at least **1 to 2 years** after the person is well. After several episodes it is longer. If someone still wants to stop, do not quarrel. It should be done slowly, with the doctor, with a relapse plan and with the family watching for early signs. Sudden stopping is the dangerous way.

### Injections that last for weeks
Taking a tablet every day for years is hard for anyone. [[Long-acting injections = antipsychotic injections that release medicine slowly over weeks, also called depots]] are given every few weeks and lower the risk of relapse. Examples are paliperidone palmitate, aripiprazole, flupentixol, fluphenazine and haloperidol decanoate. Offer them early, as a choice, and not as a punishment for missed tablets. How the medicine waits in the muscle is shown in [[long-acting injections -> antipsychotics/3.2]].

:::widget curve
{"kind": "half-life", "halfLife": 840, "every": 672, "plan": "miss", "title": "One late injection: the level falls slowly", "caption": "The medicine leaves the muscle over weeks, so one late injection lowers the level only slowly and there is time to call the person back. Daily tablets missed for several days drop much faster. This is one reason injections reduce relapse."}
:::

:::recall
1. Name the six principles of treatment. || Engage; antipsychotic; psychological and family work; rehabilitation; physical health; relapse prevention.
2. What predicts non-response early in treatment? || No improvement by about 2 to 4 weeks at an adequate dose.
3. Give the four extrapyramidal side effects in order of onset. || Acute dystonia, akathisia, parkinsonism, tardive dyskinesia.
4. Roughly what were 1-year relapse rates on maintenance versus placebo? || About 27% versus 64%.
:::

:::mcq
Q: A young man develops a painful backward twisting of the neck and upward eye deviation a day after his first haloperidol injection. This is:
- Tardive dyskinesia
- Akathisia
- *Acute dystonia
- Neuroleptic malignant syndrome
> A painful spasm of neck and eyes within a day is acute dystonia. Treat it quickly with an anticholinergic such as procyclidine, or with promethazine. Tardive dyskinesia takes months to years. Akathisia is restlessness, not spasm. Neuroleptic malignant syndrome brings fever, stiffness and confusion.
:::

## 2.4 Early intervention and the at-risk mental state [core][beginner]
In 2.2 you saw that a shorter untreated time goes with a better outcome. This raises two questions. How should a service look if it takes the first episode seriously? And can we step in even earlier, before the first episode?

### Early intervention services
A young person in a first episode does badly in a crowded general clinic. So special teams were built around that age, usually 14 to 35. They see the person quickly and stay for about three years. They bring everything together:

- low-dose medicine
- family work and CBT for psychosis
- help to return to college or a job
- care of weight, sugar and smoking.

These teams lower relapse and admissions, and more young people stay in study or work. In most of India such teams do not exist yet. But you can copy the idea: see the new patient this week, involve the family in the first visit, and ask about college before you ask about side effects.

### Who is at high risk?
Some young people are not psychotic, but are not well either. This is called the **at-risk mental state**, or **clinical high risk**. There are three ways to meet it:

1. **Weaker psychotic symptoms.** Whispers, odd ideas or suspicion that the person can still doubt. The term is [[attenuated psychotic symptoms = psychosis-like experiences that are milder, briefer or still doubted by the person]].
2. **Short bursts of real psychosis** that stop by themselves within days. They are called [[BLIPS = brief limited intermittent psychotic symptoms: true psychosis that lasts days and clears without treatment]].
3. **Family risk with a fall in functioning.** A parent, brother or sister with psychosis, or a schizotypal personality, together with falling marks or lost friends.

It applies to people who are distressed and seek help. It is assessed with special interviews, the **CAARMS** or the **SIPS**.

### At risk, or already psychotic?
The line runs through **doubt** and **time**. A person at risk says, "Maybe it is my mind." A person in psychosis says, "I know." This line decides the treatment, so look closely at both sides.

:::widget compare
{"title": "At-risk mental state or first-episode psychosis?", "a": {"label": "Clinical high risk", "points": ["Odd ideas held with some doubt: 'Maybe it is my mind'", "Fleeting voices or shadows", "Brief psychotic spells that settle by themselves in days", "Falling marks and pulling away from friends"], "summary": "At risk: symptoms below full psychotic strength, with insight partly kept. Most never become psychotic."}, "b": {"label": "First-episode psychosis", "points": ["Beliefs held with full conviction", "Clear, persistent hallucinations", "Symptoms that do not settle on their own", "Acts on the beliefs"], "summary": "Psychosis: conviction is full and symptoms persist. Needs prompt treatment, usually with an antipsychotic."}, "caption": "Antipsychotics are not first line for the at-risk state. Psychological help, treating depression or anxiety, and close follow-up come first."}
:::

### How many go on to psychosis?
The name "high risk" frightens families. They hear "he will get schizophrenia". What do the numbers say?

:::widget guess
{"prompt": "In early studies of young people meeting clinical high-risk criteria, roughly what percentage developed psychosis within about 2 to 3 years?", "min": 0, "max": 100, "unit": "%", "answer": [20, 30], "reveal": "Roughly 20 to 30% in early studies, lower (often 15 to 20%) in more recent cohorts. So most do not develop psychosis, though many have ongoing depression, anxiety or poor functioning and need help regardless.", "clinician": "A 2012 meta-analysis reported transition of about 22% at 1 year, 29% at 2 years and 36% after 3 years; later cohorts show lower rates, possibly from earlier referral and dilution of samples."}
:::

So the label is about risk, not fate. Most of these young people never become psychotic. But many have depression, anxiety or trouble at college, and those problems need help today, whatever comes later.

### What to offer at high risk
- **Regular review,** with a clear plan: what to watch for, and whom to call.
- **CBT** for the frightening experiences.
- **Treatment of what is there now:** depression, anxiety, poor sleep, substance use.
- **Advice to stay away from cannabis.**

**Antipsychotics are not routinely recommended to prevent psychosis.** Most people would carry the side effects for an illness they were never going to have. Fish oil (omega-3) looked helpful in one early trial, but larger trials did not confirm it.

:::safety When to act faster
If the doubt disappears, voices become clear and lasting, or the person begins to act on the ideas, this may now be a first episode. Arrange a psychiatric assessment within days. If they talk of dying, act the same day.
:::

### Nisha and the worried parents
Nisha's parents want certainty. You cannot give that. Decide what you can give.

:::widget decide
{"scene": "Nisha, 18, from Bhubaneswar, says that for two months she has heard faint whispers when she is alone and feels people on the street may be looking at her for a reason, though she can see this might be her imagination. Her studies have slipped. Her uncle has schizophrenia. Her parents demand 'an injection so she never gets schizophrenia'.", "ask": "What is the best plan?", "choices": [{"label": "Start an antipsychotic to prevent schizophrenia", "verdict": "harm", "outcome": "She gains weight and feels dulled, stops the tablets and avoids services.", "why": "Antipsychotics are not routinely recommended at clinical high risk; most never develop psychosis."}, {"label": "Explain the at-risk state honestly and without alarm; offer regular monitoring, CBT, help with study stress and low mood, advice to avoid cannabis, and a clear plan if symptoms worsen", "verdict": "best", "outcome": "She stays engaged. Her symptoms settle over months and she returns to college.", "why": "Monitoring plus psychological support is the evidence-based approach; it treats current distress and catches transition early."}, {"label": "Reassure them it's nothing and discharge", "verdict": "harm", "outcome": "Six months later she is admitted with full psychosis after a long delay.", "why": "Clinical high-risk states need follow-up."}]}
:::

:::recall
1. Name the three ways young people meet clinical high-risk criteria. || Attenuated psychotic symptoms; BLIPS; genetic risk with functional decline.
2. Are antipsychotics routinely recommended at clinical high risk? || No.
3. What do early intervention in psychosis services provide? || Rapid assessment, low-dose medicine, family work, CBTp, education and work support, physical health care.
:::

:::mcq
Q: Which statement about clinical high-risk states is correct?
- Almost all develop schizophrenia within a year or two of the first visit
- *Most do not develop psychosis, but many need help for other problems
- Antipsychotics are first-line, and should be started at the first visit
- They are diagnosed by brain scan, well before any symptom can be seen
> Most do not develop psychosis, yet many need help for depression, anxiety or study problems. "Almost all develop schizophrenia" is false. Antipsychotics are not first-line here. No brain scan can diagnose it: it is found by a careful interview.
:::

## 2.5 Talking therapy for voices and beliefs [core][beginner]
For a long time students were told, "You cannot talk to a delusion." This was wrong. You cannot argue it away, but you can talk about what it does to the person, how it began and what they have noticed. That is the ground on which **CBT for psychosis** stands, or CBTp. It is the ordinary [[CBT = cognitive behavioural therapy, a talking therapy that works on the links between thoughts, feelings and actions]] you meet in [[CBT and how it works -> therapies/2.2]], changed for psychosis.

### What CBT for psychosis tries to do
The aim is **less distress and more life**, not "no voices". The therapist and the person work on four things:

- **A shared story.** How did this begin? Often there was stress, a trauma, sleepless nights or a drug. An experience that has a story is less terrifying.
- **A fresh look at the evidence.** "What makes you feel sure? Has anything not fitted?" The therapist is curious, and never cross-examines.
- **A new relation to the voice.** Its power is tested, not its existence.
- **Coping and small steps out.** Music, naming the voice, a short walk.

Its effect on symptoms is modest but real. It can also help those whose symptoms stay in spite of medicine, and those who decline medicine.

### Why a voice stays powerful
Two people hear the same words: "You will die." One shrugs. One locks himself in for a week. The voice is the same. The **belief about the voice** is different: how strong is it, does it mean harm, must I obey? That belief makes the fear. And the things the person does to stay safe keep the belief alive. They are called [[safety behaviours = things a person does to prevent a feared harm, which stop them from learning that it would not have happened]].

:::widget flow
{"title": "What keeps a frightening voice powerful", "layout": "cycle", "nodes": [{"id": "v", "label": "The voice", "detail": "'Do it, or your mother will die.'"}, {"id": "b", "label": "Belief about the voice", "detail": "'It is all-powerful and knows everything about me.'"}, {"id": "f", "label": "Fear and distress", "detail": "Terror, low mood and shame."}, {"id": "s", "label": "Safety behaviours", "detail": "Obeying in small ways, staying at home, shouting back."}, {"id": "n", "label": "No chance to disconfirm", "detail": "Nothing bad happens, and he credits the obeying. The belief in the voice's power grows."}], "caption": "CBT for psychosis targets the beliefs about the voice, not only the voice itself. Testing whether it can really carry out its threats often reduces fear and obedience."}
:::

It is the same trap as in [[how avoidance keeps fear alive -> anxiety/2.8]]. If you always obey, you never find out that nothing would have happened.

### Working with Ravi's voice
Here is one piece of therapy, step by step. Try to answer each question before you open it. Notice that nobody ever tells Ravi that the voice is not real.

:::widget worked
{"title": "Working with a frightening voice in CBTp", "steps": [{"q": "Ravi, 30, hears a voice saying, 'If you go out, they will kill you.' What is the first step?", "a": "Engage and understand: when did it start, what does it say, how powerful does Ravi believe it is (0 to 100%), what does he do in response (stays in)."}, {"q": "What beliefs about the voice drive his distress?", "a": "'The voice is powerful, knows everything and will make it happen.' Rate belief: 90%."}, {"q": "How might you gently test the belief?", "a": "Review the evidence together: how many times has the voice made threats? What happened? Has it ever been right? Design a small experiment: a short walk to the corner shop with the therapist."}, {"q": "What happened, and what changed?", "a": "The walk happened; nothing bad occurred, and the voice got quieter. Belief in the voice's power fell to 50%, and Ravi planned a longer walk."}]}
:::

:::trap Testing too early
An experiment comes after trust and a shared story, not in the first session. And never test a voice that orders harm by "seeing what happens" when the risk is high. Check safety first, with your supervisor.
:::

### Sentences you can use
You do not need full training to be useful. These lines are safe for a beginner:

- "How long has this been with you? What was life like when it began?"
- "What does the voice want from you? What happens when you do not do it?"
- "Are there times when it is quieter? What are you doing then?"
- "I can see it differently and still take you seriously."

What to avoid is just as clear. Do not say "there is no voice", do not laugh, and do not pretend that you hear it. If the person becomes more frightened as you talk, slow down, change to something ordinary, and come back another day.

### Other approaches that help
Each of these has its own target. Match it to the person's problem.

| Approach | What happens | Mainly helps |
|---|---|---|
| Family intervention | Learning, talking and problem-solving with the family | Relapse |
| Cognitive remediation | Coached practice of attention, memory and planning | Thinking skills, most when joined with rehabilitation |
| Social skills training | Practising daily conversations | Life with others |
| Supported employment | A real job first, with support that continues | Work |
| Peer and hearing voices groups | Sharing with others who know it from inside | Hope and coping |

The full name of the employment model is **Individual Placement and Support**, or IPS. It turns the old order round. Instead of years of training before a job, the person starts a real job soon, and a worker supports them there.

### Talking back to a computer face
In **AVATAR therapy** the person builds a face and voice on a computer that match their persecuting voice. The therapist speaks as this avatar. The person practises answering it: "You do not decide for me." Over a few sessions the avatar gives way and becomes less hostile, and the person gains a sense of control.

Trials so far are promising. It needs trained therapists and special software, so it is still rare. But look at the idea inside it. It is the same as in Ravi's therapy: the voice may stay, and its **power** can shrink.

:::recall
1. Name three goals of CBT for psychosis. || Shared understanding, re-evaluating distressing beliefs, changing beliefs about voices, reducing safety behaviours and avoidance, coping.
2. What is AVATAR therapy? || Dialogue with a computer avatar of one's persecutory voice to build power and control.
3. What is IPS? || Individual Placement and Support: rapid supported job search.
:::

:::mcq
Q: In CBTp, which belief would therapy most likely target to reduce distress from voices?
- That the voices exist, although no one else can hear them
- *That the voice is all-powerful and must be obeyed
- That the person has an illness that needs some treatment
- That medicine is unnecessary once the voices are quieter
> The belief that the voice is all-powerful and must be obeyed drives the fear, so therapy works there. Whether the voices exist is not argued. Beliefs about having an illness or about medicine may be discussed, but they do not make the voice frightening.
:::

## 2.6 Clozapine and treatment-resistant schizophrenia [core][beginner]
In 2.3 you learned what a fair trial of a medicine is. Now meet the people for whom two fair trials have not worked. There are many of them, about a quarter to a third of all people with schizophrenia. They are often told that nothing more can be done. This is not true.

:::define Treatment-resistant schizophrenia
Clear symptoms that continue after at least two antipsychotics, each at a proper dose, for long enough, and really taken. "Long enough" is usually at least 6 weeks for each.
:::

### Is it really resistance?
Before you write "resistant", check four things, because each has another answer:

- **Was the medicine taken?** Missed tablets are the commonest reason for "failure". A trial of an injection or a blood level can settle the question.
- **Was the dose and the time enough?**
- **Is something keeping it going,** such as cannabis, alcohol, or a very tense home?
- **Is the diagnosis right?** Look again at mood, trauma and the red flags in 1.4.

If all four are clear, do not try a third and a fourth ordinary antipsychotic. The chance that they help is small. It is time for **clozapine**.

### Why clozapine is different
Clozapine is the only antipsychotic that is clearly better than the others in treatment-resistant schizophrenia. It also **lowers suicidal behaviour** in schizophrenia, which no other antipsychotic has been clearly shown to do. Yet it is often started years too late, because doctors and families fear it. Guess how many people it helps.

:::widget guess
{"prompt": "Of 100 people with treatment-resistant schizophrenia who take clozapine at a good level, about how many improve meaningfully?", "min": 0, "max": 100, "unit": "people", "answer": [30, 60], "reveal": "Roughly 30 to 60. That is far more than any other antipsychotic achieves in this group, which is why clozapine is offered after two failed antipsychotics.", "clinician": "In the classic trial about 30 percent responded at 6 weeks versus 4 percent on chlorpromazine; with longer trials (6 to 12 months) and adequate plasma levels (often above about 350 micrograms per litre) the figure rises to around 60 percent."}
:::

So of those who did not respond to other medicines, around 40 in 100 do respond to clozapine. For a person who has heard voices every day for nine years, that is a very good chance.

### Dangers you must know
Clozapine's risks are real, and they are watchable. That is why it is given with a plan and not avoided.

:::safety Clozapine: act the same day
- **Fever, sore throat or mouth ulcers.** The white cells that fight infection may have fallen. This is [[agranulocytosis = a dangerous fall in the white blood cells that fight infection]]. It affects under 1 in 100, mostly in the first 18 weeks. An urgent blood count is needed.
- **Chest pain, breathlessness, a fast pulse or fever in the first two months.** The heart muscle may be inflamed, which is called [[myocarditis = inflammation of the heart muscle]].
- **No stool for days, belly pain, swelling or vomiting.** The bowel can stop. This can kill, and it is missed because nobody asks.
- **A fit,** more likely at higher doses.
- **Fever with stiffness and confusion.** Think of NMS.
:::

Ask about the bowels at **every** visit, by name. Embarrassment has cost lives.

### Common side effects
These are not dangerous by themselves, but they decide whether the person stays on it: sleepiness, a lot of saliva at night, weight gain with diabetes and raised blood fats, a fast pulse, dizziness on standing, passing urine in bed, and a mild fever early on.

Many of them can be eased. A towel on the pillow, a dose at night, stool softeners from the start, and food and walking plans from week one all help. Tell the person beforehand. A wet pillow is frightening if nobody warned you.

A fever in the first weeks is often harmless, but you cannot know that at home. Always get the blood count and check the heart first.

### Starting it safely
Clozapine is started very low, because a fast start can drop the blood pressure or cause a fit. Day 1 is 12.5 mg, once or twice. The dose rises step by step over 2 to 3 weeks to about 300 mg a day. Many people settle between 300 and 450 mg. A blood level of about 350 ng/mL or more is a common target.

:::widget flow
{"title": "Starting clozapine safely", "layout": "chain", "nodes": [{"id": "confirm", "label": "Confirm resistance", "detail": "Two adequate antipsychotic trials, adherence confirmed."}, {"id": "base", "label": "Baseline", "detail": "Blood count, ECG, weight, glucose, lipids, smoking status."}, {"id": "titrate", "label": "Slow titration", "detail": "12.5 mg, rising gradually towards about 300 mg."}, {"id": "monitor", "label": "Monitor", "detail": "Blood counts; myocarditis signs in the first two months; constipation; seizures."}, {"id": "levels", "label": "Check levels", "detail": "Aim around 350 ng/mL or more; adjust for smoking changes."}, {"id": "review", "label": "Review response", "detail": "Give an adequate trial before judging."}]}
:::

Blood counts are commonly weekly for the first 18 weeks, then every two weeks until one year, then monthly. Rules differ between countries and have been relaxed in some since 2025, so follow your hospital's schedule. The full plan is in [[starting clozapine step by step -> antipsychotics/3.4]].

:::safety Missed for more than 48 hours
Do not restart at the old dose. The body has lost its tolerance, and the full dose can cause collapse. The doctor starts again from 12.5 mg.
:::

### Smoking changes the dose
This surprises everyone. Tobacco smoke makes a liver enzyme called [[CYP1A2 = a liver enzyme that breaks down clozapine and caffeine]] work faster, and that enzyme breaks down clozapine. So a smoker has a **lower** clozapine level, by up to about half.

Now think of admission to a no-smoking ward. He stops smoking, the enzyme slows, and on the **same dose** his level climbs, sometimes sharply. He becomes drowsy, drools and may have a fit. So always tell the doctor when a person on clozapine starts or stops smoking. Two medicines raise the level in the same way: **fluvoxamine** and the antibiotic **ciprofloxacin**.

:::widget journey
{"drug": "clozapine", "target": "multiple receptors: D4, 5-HT2A, muscarinic, alpha-adrenergic and histamine, with low D2 occupancy", "routes": ["oral"], "notes": {"liver": "Broken down mainly by CYP1A2: smoking speeds this up and lowers levels; stopping smoking or adding fluvoxamine or ciprofloxacin raises them."}, "caption": "Why smoking status changes the clozapine dose."}
:::

### When clozapine helps only partly
First check the level, the smoking and whether it is being taken. Then give it time, because some people go on improving for 6 to 12 months. If it is still not enough, the psychiatrist may add aripiprazole or amisulpride, or offer [[ECT]]. The evidence for these additions is weaker than for clozapine itself. Psychological and family work continue all the way through.

:::deeper Why does clozapine work when others fail?
Nobody knows for certain. Clozapine holds D2 receptors loosely and acts on many others. One idea is that some people with resistant illness do not have extra dopamine at all, so blocking dopamine cannot help them. This is taken up in 4.1.
:::

### Deepa after nine years
Use everything from this section. Has she had fair trials? Is adherence confirmed? What else in her story points to one medicine?

:::widget decide
{"scene": "Deepa, 32, from Nagpur, has had schizophrenia for nine years. She has taken risperidone 6 mg, olanzapine 20 mg and haloperidol, each for months, with confirmed adherence (including an injection). She still hears constant voices and has tried to harm herself twice.", "ask": "What is the best next step?", "choices": [{"label": "Combine two other antipsychotics at high doses", "verdict": "harm", "outcome": "She becomes stiff and sedated; the voices continue.", "why": "High-dose combinations have weak evidence and more side effects. Clozapine is indicated."}, {"label": "Offer clozapine with careful titration and blood monitoring, explain benefits and risks, and continue psychological and family support", "verdict": "best", "outcome": "After three months on clozapine her voices are much quieter, and she has no further suicidal behaviour.", "why": "She meets criteria for treatment-resistant schizophrenia; clozapine is the evidence-based choice and reduces suicidal behaviour."}, {"label": "Accept that nothing more can help", "verdict": "harm", "outcome": "Her voices go on, and she remains at risk.", "why": "Clozapine has not been tried."}]}
:::

:::recall
1. Define treatment-resistant schizophrenia. || Persistent symptoms despite two adequate antipsychotic trials with confirmed adherence.
2. Name four serious clozapine side effects. || Agranulocytosis, myocarditis, severe constipation or ileus, seizures (also NMS).
3. How does smoking affect clozapine levels? || Smoking lowers levels via CYP1A2 induction; stopping raises them.
:::

:::mcq
Q: Which antipsychotic reduces suicidal behaviour in schizophrenia?
- Haloperidol
- *Clozapine
- Quetiapine
- Amisulpride
> Clozapine has been shown to reduce suicidal behaviour in schizophrenia. Haloperidol, quetiapine and amisulpride can treat psychosis, but none has clearly shown this effect.
:::

# Part III · Catatonia

## 3.1 Recognising and treating catatonia [core][beginner]
In 1.1 the fourth domain was abnormal movement, and its extreme form is catatonia. It deserves its own section for three reasons. It is common in hospital, it is often missed, and it can usually be treated within days. A person who has not spoken for a week may ask for tea two hours after the right medicine.

:::define Catatonia
A state in which movement, speech and response to others go wrong: the person may freeze, hold strange postures, resist without reason, or move without purpose.
:::

### It is not only schizophrenia
Students link catatonia with schizophrenia. In fact it occurs **most often with mood disorders**, that is, depression and bipolar disorder. It also occurs with schizophrenia, with autism, and with many illnesses of the body and brain.

So catatonia is a sign, like fever. When you see it, you treat it and also search for the cause. DSM-5-TR writes it in three ways: added to a mental disorder ("with catatonia"), as catatonic disorder due to another medical condition, or as unspecified catatonia. ICD-11 gives catatonia a group of its own.

:::example A silent woman in Jaipur
Lata, 34, has not spoken for three days. Her husband thinks she is angry with him. She sits with one hand raised, does not blink much, and holds food in her mouth. Six weeks earlier she had become sad and stopped sleeping. This is catatonia, probably with depression.
:::

### The twelve signs
DSM-5-TR needs **3 or more of 12**. Learn them in three groups.

**Too little**
- **[[Stupor = no active movement and no response to what is happening around]]:** does not move or relate to the surroundings.
- **[[Mutism = little or no speech, although the person can speak]]:** says nothing or almost nothing.
- **[[Negativism = resisting or not responding to requests, for no clear reason]]:** resists, or does not respond to, what is asked.

**Strange postures**
- **[[Catalepsy = holding a position in which someone else has placed the limb]]:** you lift the arm, and it stays up.
- **[[Waxy flexibility = a slight, even resistance when the limb is moved, like bending a candle]]:** the limb bends like warm wax.
- **Posturing:** takes up a strange position alone and holds it.

### The other six signs
**Odd or copied actions**
- **[[Mannerism = a normal action done in an odd, exaggerated way]]:** salutes each time before drinking.
- **[[Stereotypy = a movement repeated again and again without purpose]]:** rubs a button for hours.
- **Grimacing:** pulls faces for no reason.
- **[[Echolalia = repeating another person's words]]:** you ask "Name?" and he says "Name?".
- **[[Echopraxia = copying another person's movements]]:** you scratch your head and he scratches his.
- **Agitation** that nothing around the person explains.

Three pairs are easily mixed. In catalepsy **you** place the limb, in posturing **the person** does. A mannerism has a purpose, a stereotypy has none. Echolalia is words, echopraxia is movement: think of "lalia" as talking and "praxia" as doing.

### Slow, excited and malignant forms
- **Slowed (stuporous) form.** Silent, still, staring, stiff. Refuses food and water.
- **Excited form.** Restless without purpose, impulsive, sometimes striking out. It is often taken for mania or for "bad behaviour".
- **Malignant form.** Catatonia **with fever and an unstable pulse or blood pressure**.

:::safety Malignant catatonia can kill within days
Fever, sweating, a racing pulse or swinging blood pressure in a catatonic person needs a hospital ward or ICU **now**. ECT is often needed urgently. It overlaps with neuroleptic malignant syndrome, so any antipsychotic is stopped.

Even without fever, a person who is not eating or drinking is in danger. Dehydration, kidney injury, clots in the legs and lungs, pneumonia and pressure sores can follow. **Do not wait for them to start talking.**
:::

### How to examine
Catatonia hides unless you look for it. Explain each step aloud, because the person may hear and remember everything.

1. **Watch** for some minutes: movement, blinking, faces, posture.
2. **Talk:** ask simple questions. Is there an answer, or an echo?
3. **Move the arm gently.** Does it stay? Is there waxy resistance? Do they push back as hard as you push? This last sign is called [[gegenhalten = resistance that grows with the force you use to move the limb]].
4. **Scratch your head** in a clear way. Do they copy?
5. **Check obedience.** Do they follow even odd requests like a machine (automatic obedience)? Does the hand grasp yours when you stroke the palm (grasp reflex)?
6. **Ask the nurse** about food, water, urine and stool.

The **Bush-Francis Catatonia Rating Scale** has 23 items. The first 14 are used for screening. The full scale shows change after treatment.

### Look for the cause
While treatment starts, the doctor searches. The usual suspects are:

- **mood disorder** and schizophrenia
- **brain:** encephalitis, including the anti-NMDA receptor kind, and fits that do not show as shaking, seen only on an EEG
- **body:** infection, salt or sugar imbalance, liver or kidney failure
- **stopping a medicine suddenly,** mainly benzodiazepines or clozapine
- **neuroleptic malignant syndrome,** in anyone on an antipsychotic.

Safety checks go along with this: temperature, pulse, blood pressure, fluids, kidney tests, CK, skin and signs of clots.

### Catatonia or NMS?
Both can be silent and stiff. The questions that part them are: was an antipsychotic started or raised, and is there high fever? Compare them, and read the note under the picture about where they meet.

:::widget compare
{"title": "Catatonia or neuroleptic malignant syndrome?", "a": {"label": "Catatonia", "points": ["Stupor, mutism, posturing, negativism, echo phenomena", "Temperature usually normal", "Can arise in depression, mania, schizophrenia or medical illness", "Lorazepam test dose often helps within hours"], "summary": "Catatonia: a motor syndrome that responds to benzodiazepines and ECT."}, "b": {"label": "Neuroleptic malignant syndrome", "points": ["After starting or raising an antipsychotic", "High fever and severe 'lead-pipe' rigidity", "Unstable pulse and blood pressure, sweating, confusion", "Very high CK and raised white cells"], "summary": "NMS: a medical emergency. Stop the antipsychotic, cool, rehydrate and transfer to medical care."}, "caption": "They overlap, and malignant catatonia can look identical. This is why antipsychotics are avoided until NMS is excluded."}
:::

### Lorazepam first, then ECT
1. **[[Lorazepam = a calming medicine of the benzodiazepine group]].** A test dose, for example 1 to 2 mg, often brings clear improvement within hours. This helps the person, and it also supports the diagnosis. Then it is given regularly. Many respond to up to about 4 mg a day. Some need 8 to 24 mg a day, under close watch in hospital, because high doses can weaken breathing.
2. **[[ECT]].** It is used when lorazepam does not work, in malignant catatonia, or when life is at risk because the person does not eat or drink. It is highly effective.
3. **Body care all the time:** fluids, food, prevention of clots, turning in bed.
4. **Treat the cause.**

:::safety Do not start an antipsychotic early
Antipsychotics, above all strong D2 blockers such as haloperidol, can worsen catatonia and bring on NMS. They wait until NMS is ruled out and the catatonia is improving.
:::

ECT in India has legal rules, such as anaesthesia and a muscle relaxant being compulsory. See [[regulated treatments under the Act -> ethics-law/2.4]].

### The whole plan in order
The order matters. Keeping the body safe comes before finding the cause, because dehydration and clots do not wait. The test dose of lorazepam comes early, because it can end the danger within hours. ECT is planned from the start and not kept as a last hope. Open each step, and say what could go wrong if it were left out.

:::widget flow
{"title": "Managing catatonia", "layout": "chain", "nodes": [{"id": "rec", "label": "Recognise", "detail": "3 of 12 signs; examine actively; Bush-Francis scale."}, {"id": "med", "label": "Medical safety", "detail": "Fluids, nutrition, clot prevention, CK, renal function, temperature."}, {"id": "cause", "label": "Search for causes", "detail": "Mood disorder, encephalitis, seizures, withdrawal, NMS."}, {"id": "loraz", "label": "Lorazepam", "detail": "Test dose, then regular doses."}, {"id": "ect", "label": "ECT", "detail": "If no response, malignant catatonia or life at risk."}, {"id": "avoid", "label": "Avoid antipsychotics early", "detail": "Until NMS is excluded and catatonia improves."}]}
:::

### Mr Kumar in emergency
A colleague offers something "to calm him". Think about what you have just read, then choose.

:::widget decide
{"scene": "Mr Kumar, 45, with a history of depression, is brought to emergency in Patna: mute and motionless for four days, not eating or drinking, staring, with an arm held in an odd position. His temperature is normal; CK is mildly raised. A colleague suggests haloperidol 'to calm him'.", "ask": "What is the best plan?", "choices": [{"label": "Give haloperidol", "verdict": "harm", "outcome": "He becomes rigid and febrile with rising CK: neuroleptic malignant syndrome.", "why": "Antipsychotics can worsen catatonia and precipitate NMS."}, {"label": "Give a lorazepam test dose, start regular lorazepam, rehydrate, start clot prevention, investigate medical causes, and plan ECT if he does not respond quickly", "verdict": "best", "outcome": "Within hours of lorazepam he begins to speak and drink. His underlying depression is then treated.", "why": "Benzodiazepines first, ECT if needed, with medical support and a search for causes."}, {"label": "Wait for him to start talking", "verdict": "harm", "outcome": "He becomes dehydrated with acute kidney injury.", "why": "Catatonic stupor is a medical emergency."}]}
:::

:::recall
1. How many of the 12 DSM-5-TR catatonic signs are needed? || Three.
2. With which condition is catatonia most commonly associated? || Mood disorders.
3. What is the first-line treatment, and what if it fails? || Lorazepam; ECT.
4. Why avoid antipsychotics early in catatonia? || They can worsen it and precipitate NMS.
:::

:::mcq
Q: Malignant catatonia is distinguished by:
- Mutism only, with normal pulse and temperature
- *Fever and autonomic instability, making it life-threatening
- Response to haloperidol within the first few hours
- Hallucinations, mostly of voices that give orders
> Fever and autonomic instability, meaning an unstable pulse and blood pressure, make it life-threatening. Mutism only can occur in any catatonia. Response to haloperidol is wrong, because haloperidol may worsen it. Hallucinations are not part of the definition.
:::

## 3.2 Level check · Beginner [beginner]
A score of 80% or more opens the Advanced level.

:::mcq
Q: Criterion A of schizophrenia requires two or more symptoms, including at least one of:
- Negative symptoms or catatonia
- *Delusions, hallucinations or disorganised speech
- Depression or mania in the same month
- Cognitive impairment shown on testing
> At least one must be delusions, hallucinations or disorganised speech. Negative symptoms or catatonia count towards the two, but cannot stand alone. Depression or mania points to a mood disorder. Cognitive impairment is common but is not in criterion A.

Q: Total duration of continuous signs for DSM-5-TR schizophrenia is at least:
- 1 month
- 3 months
- *6 months
- 12 months
> Six months in all, with at least 1 month of active symptoms. One month is the ICD-11 rule. Three months would be schizophreniform disorder. Twelve months is not a rule in either system.

Q: Psychosis for 3 months with no mood episodes is:
- Brief psychotic disorder
- *Schizophreniform disorder
- Schizophrenia
- Schizoaffective disorder
> Three months lies between 1 and 6, so it is schizophreniform disorder. Brief psychotic disorder ends before 1 month. Schizophrenia needs 6 months. Schizoaffective disorder needs mood episodes.

Q: Brief psychotic disorder lasts:
- *At least 1 day but less than 1 month
- 1 to 6 months, with full recovery
- 6 months or more, with some decline
- Less than a day, often a few hours only
> At least 1 day but less than 1 month, with full return to the earlier level. From 1 to 6 months is schizophreniform disorder. At 6 months or more think of schizophrenia. Less than a day is too short.

Q: Schizoaffective disorder requires delusions or hallucinations without a mood episode for at least:
- 1 day
- *2 weeks
- 6 months
- 1 year
> Two weeks without a mood episode, with mood episodes for most of the illness. One day is too short to count. Six months belongs to schizophrenia. One year is not a rule here.

Q: Which suggests an organic cause of psychosis?
- Third-person voices heard in clear consciousness
- *Seizures, dyskinesias and fluctuating consciousness
- Gradual withdrawal over a year or longer
- Family history of schizophrenia in a parent
> Seizures, abnormal movements and fluctuating consciousness suggest encephalitis or delirium. Third-person voices in clear consciousness, gradual withdrawal over a year and a family history of schizophrenia all fit a primary illness.

Q: The twin heritability of schizophrenia is about:
- 10%
- 30%
- 50%
- *80%
> It is about 80%, among the highest in psychiatry. The figures 10%, 30% and 50% are too low. Do not confuse it with the twin's own risk, which is about 40 to 50%.

Q: Which is a poor prognostic factor?
- Acute onset over a few days or a week
- Prominent mood symptoms from the start
- *Long duration of untreated psychosis
- Good premorbid functioning at work
> A long duration of untreated psychosis predicts a worse outcome. Acute onset, prominent mood symptoms and good premorbid functioning all predict a better one.

Q: High expressed emotion includes:
- Warmth and praise, given often and in front of others
- *Critical comments, hostility and emotional over-involvement
- Silence at meals, with little talk between the members
- Religious belief that shapes how the illness is seen
> The three parts are criticism, hostility and over-involvement, and together they roughly double relapse. Warmth and praise protect. Silence and religious belief are not part of the measure.

Q: The earliest-onset extrapyramidal side effect is:
- Tardive dyskinesia
- Parkinsonism
- *Acute dystonia
- Akathisia
> Acute dystonia comes within hours to days. Akathisia follows in days to weeks, parkinsonism in weeks, and tardive dyskinesia after months to years.

Q: Fever, rigidity, confusion and raised CK on an antipsychotic suggest:
- Akathisia from a high dose
- *Neuroleptic malignant syndrome
- Tardive dyskinesia, early
- Serotonin syndrome
> This is neuroleptic malignant syndrome, an emergency. Akathisia is restlessness without fever. Tardive dyskinesia is late mouth and tongue movement. Serotonin syndrome follows serotonin medicines and shows jerks and brisk reflexes.

Q: Antipsychotics for clinical high-risk young people are:
- First-line
- *Not routinely recommended
- Required by law
- Given to all with a family history
> They are not routinely recommended: review and CBT come first. So they are not first-line, not required by law, and not given to all with a family history.

Q: Treatment-resistant schizophrenia is defined by failure of at least:
- One antipsychotic for 1 week at a normal dose
- *Two adequate antipsychotic trials with confirmed adherence
- Three antipsychotics including clozapine
- Psychotherapy alone, after ten or more sessions
> Two adequate trials with confirmed adherence, and then clozapine. One antipsychotic for 1 week is no trial at all. Three including clozapine describes a later stage. Psychotherapy alone is not part of the definition.

Q: Stopping smoking in a patient on clozapine is likely to:
- Lower clozapine levels
- *Raise clozapine levels
- Have no effect
- Cause neutropenia directly
> Smoke speeds up the enzyme CYP1A2, so stopping lets levels rise. Levels are not lowered, and "no effect" is wrong. Neutropenia is not caused directly by stopping smoking.

Q: First-line treatment for catatonia is:
- Haloperidol
- *Lorazepam
- Lithium
- Sertraline
> Lorazepam comes first, and ECT if it fails. Haloperidol can worsen catatonia. Lithium and sertraline may treat an underlying mood disorder later, but not the catatonia itself.
:::
`;
