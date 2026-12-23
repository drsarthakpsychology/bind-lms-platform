/* Module · Writing the case sheet and formulation, Parts III and IV (Advanced level and exam zone). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: synthesis, plans, records and a full case sheet

## 3.1 The summary and the formulation [core][advanced]
Up to now you have collected and described. Now you must **think on paper**. The summary makes the case short. The formulation makes it make sense.

### The summary: the case in thirty seconds
A summary is **one paragraph** for a busy reader. It holds who the person is, the main problems with their duration and course, the findings that matter, the important negatives, and the risk. It adds nothing new. If a fact is not in the case sheet, it cannot be in the summary.

:::example A summary paragraph
"Mr S, 34, a married shopkeeper from Kanpur, has had five months of slowly worsening low mood, which began around the time of a robbery at his shop. He has lost interest, wakes at 4 am, has lost 6 kg and speaks of being a burden. Ten days ago he said the family would be better off without him. No past high mood, psychosis or regular substance use.

MSE: sad affect, slowed movement, ideas of worthlessness, passive death wishes without a current plan, partial insight. Risk: needs a safety plan and early review."
:::

A [[passive death wish = a wish to be dead, without a thought of acting on it]] is written as clearly as an active one. It can change, so ask again at every meeting.

### Diagnosis and formulation are two different answers
A **diagnosis** says what this person **shares** with others: "moderate depressive episode". It points to treatments that have helped people with the same pattern.

A **[[formulation = a short explanation of why this person has this problem now, and what keeps it going]]** says what is **particular** to this person. Two men have the same diagnosis. One became low after a robbery hurt his pride as a provider. The other became low after his wife's death, and he drinks to sleep. The same name, two different stories, two different plans.

You need both. A diagnosis alone gives everyone the same plan. A formulation alone may miss a treatment that is known to work.

### The five Ps
Most Indian centres teach the formulation as **five Ps**. Each one is a question.

- **Presenting:** what is the problem now?
- **[[Predisposing = making a person more likely to become ill, long before the illness starts]]:** why this person?
- **[[Precipitating = setting off the illness at this time]]:** why now?
- **[[Perpetuating = keeping the illness going]]:** why does it not go away?
- **Protective:** what helps, and what is strong?

In the picture, time runs from top to bottom. Look at the arrows between the problem and what keeps it going. They run both ways.

:::widget figure
{"id": "formulation-5ps"}
:::

### Three areas for every P
For each P, look in three places: the body, the mind and the social world. This is the [[biopsychosocial = looking at body, mind and social life together]] way of thinking. It stops you from seeing only the side you like best.

{rows}
| P | Biological | Psychological | Social |
|---|---|---|---|
| **Predisposing** | Illness in the family | Early losses, harsh beliefs about oneself | Poverty, discrimination |
| **Precipitating** | Childbirth, a new medicine, illness | A loss that touches an old wound | Job loss, exams, quarrels |
| **Perpetuating** | Missed medicine, alcohol, untreated thyroid | Avoiding, brooding, hopelessness | Debt, conflict, stigma, isolation |
| **Protective** | Good health, past response to treatment | Insight, coping skills, motivation | Family, work, faith, friends |

An empty box is allowed. Do not invent something to fill it.

### Which P does it belong to?
:::analogy A fire
Predisposing factors are dry wood. Precipitating factors are the match. Perpetuating factors are the wind that keeps it burning. Protective factors are the water nearby. The plan works on all four.
:::

The same fact can fit two Ps. Alcohol may set off an episode and later keep it going. Ask what job the fact does **in this story, at this time**, and place it there.

:::widget sort
{
  "prompt": "Sort each factor in Mr S's story into the right P.",
  "buckets": ["Predisposing", "Precipitating", "Perpetuating", "Protective"],
  "items": [
    { "text": "Mother treated for depression", "bucket": 0 },
    { "text": "Robbery at his shop", "bucket": 1 },
    { "text": "Staying at home and not opening the shop, so income and confidence keep falling", "bucket": 2 },
    { "text": "A supportive wife who brought him for help", "bucket": 3 },
    { "text": "A lifelong belief that 'a man must provide or he is worthless'", "bucket": 0, "why": "A long-standing core belief is a psychological predisposing factor; the robbery activated it." },
    { "text": "Debt to a moneylender taken after the robbery", "bucket": 2 },
    { "text": "Responded well to treatment in a past episode", "bucket": 3 }
  ]
}
:::

### Find the loop that keeps it going
The perpetuating factors matter most for treatment. You cannot undo the robbery or change his mother's illness. You **can** change what happens this week.

These factors usually form a **loop**, where each step feeds the next. Follow Mr S round his.

:::widget flow
{
 "title": "Mr S: the perpetuating cycle",
 "layout": "cycle",
 "nodes": [
  {
   "id": "l",
   "label": "Low mood and shame",
   "detail": "After the robbery, his core belief 'a man must provide' is activated."
  },
  {
   "id": "w",
   "label": "Withdraws from the shop",
   "detail": "Feels he cannot face customers."
  },
  {
   "id": "i",
   "label": "Income and contact fall",
   "detail": "Debt grows; fewer moments of mastery or pleasure."
  },
  {
   "id": "b",
   "label": "Belief confirmed",
   "detail": "'I really am a failure as a provider.'"
  }
 ],
 "caption": "Perpetuating factors usually form a loop. The plan should break it: behavioural activation with a graded return to the shop, and help with the debt."
}
:::

Now the plan almost writes itself. If staying away from the shop feeds the belief "I am a failure", a small, planned return to the shop will test that belief. This is [[behavioural activation -> therapies/2.2]] at work. Help with the debt weakens a second link.

### Write it as a story, not a grid
A filled grid lists the parts. A **narrative formulation** joins them with words such as "because", "which" and "so". Five sentences are enough:

1. The person and the problem.
2. What made them vulnerable.
3. What set it off, and **why that event hurt this person**.
4. What keeps it going.
5. Their strengths, and what the plan will do.

:::widget worked
{
  "title": "From grid to narrative formulation",
  "steps": [
    { "q": "Start with the person and the problem.", "a": "Mr S is a 34-year-old shopkeeper presenting with a moderate depressive episode." },
    { "q": "Add vulnerability.", "a": "He may be biologically vulnerable, given his mother's depression, and psychologically vulnerable through a long-held belief that his worth depends on providing for his family." },
    { "q": "Add the trigger and why it mattered to him.", "a": "The robbery threatened exactly this belief, triggering shame and hopelessness." },
    { "q": "Add the maintaining cycle.", "a": "Withdrawal from the shop reduced income and contact, which confirmed his belief that he is a failure and deepened his low mood; debt adds ongoing stress." },
    { "q": "Add strengths and the plan link.", "a": "His supportive wife, his previous good response to treatment and his help-seeking are strengths. The plan therefore combines an antidepressant, behavioural activation with a graded return to the shop, work on his beliefs about worth, and help with debt, with risk monitoring." }
  ],
  "yourTurn": [
    { "q": "Ms T, 19 (OCD and low mood): predisposing anxious temperament and a perfectionist father; precipitated by first-year exams; perpetuated by rituals that relieve anxiety briefly and by the family doing her washing to 'help'; protective: insight, motivation, a supportive mother. Write a three-sentence narrative.", "a": "Ms T, 19, presents with obsessive-compulsive disorder and secondary low mood. An anxious temperament and high standards modelled in the family made her vulnerable, and the pressure of first-year exams triggered contamination fears. Rituals and family accommodation give short-term relief but keep the cycle going; her good insight, motivation and supportive mother are strengths, so the plan centres on exposure and response prevention with family work to reduce accommodation." }
  ]
}
:::

Words like "may" and "probably" are honest here. You are offering an explanation, not proving it.

### Make it testable, and make it together
A good formulation makes a **prediction**. "If avoiding the shop keeps his mood low, then going back step by step should lift it." In two weeks you can check. If nothing has changed, the explanation needs work, not only the patient.

Clinicians agree fairly well on the facts of a case. They agree less on the hidden causes behind them. So give your evidence for each link, and share the draft with the patient: "This is how I understand it so far. What have I got wrong?" People often correct one detail that changes the whole picture.

Finally, ask how the patient's own explanation fits in. A plan that ignores it may never be followed.

### Other ways to build a formulation
The five Ps describe. Other models go deeper into one kind of cause.

- **Cognitive behavioural.** Early experience leads to a deep belief, then to rules for living, then to an event that breaks the rule, then to a loop of thoughts, feelings and actions. [[CBT -> therapies/2.2]] uses this map.
- **Psychodynamic.** It looks at inner conflict, defences and patterns that repeat in relationships, also with the therapist. It is taught in [[the psychodynamic formulation -> psychodynamics/3.1]].
- **Cultural.** It adds identity, the family's explanation, and the meaning of the illness in the community.

Choose the model that will guide **this** treatment. For most case sheets, the five Ps with a short narrative are enough.

:::recall
1. What is the difference between a diagnosis and a formulation? || A diagnosis groups a person with others who share features; a formulation explains this person's problem: why them, why now, what maintains it and what helps.
2. Name the five Ps. || Presenting, predisposing, precipitating, perpetuating, protective.
3. What three domains cross the five Ps? || Biological, psychological, social.
4. What makes a narrative formulation better than a filled grid? || It links the factors into an explanation that leads to the plan.
:::

:::mcq
Q: A patient's continued cannabis use that worsens his paranoia is a:
- Predisposing factor
- Precipitating factor
- *Perpetuating factor
- Protective factor
> Continued cannabis use keeps the paranoia going now, so it is perpetuating. Predisposing would mean it made him vulnerable long before. Precipitating would mean it set off the start. Protective would mean it helps.

Q: The main purpose of a formulation is to:
- Replace the diagnosis with a description in everyday words
- *Explain this person's problem in a way that guides treatment
- List all symptoms in the order in which they first appeared
- Satisfy insurance rules, so that the cost of care is paid
> A formulation explains this person's problem so that treatment can be chosen. It does not replace the diagnosis, because the two work together. To list all symptoms is the job of the history. Satisfying insurance is not its purpose.
:::

## 3.2 Differential and provisional diagnosis [core][advanced]
The formulation says why. The diagnosis says **what**. To name it safely, you first list everything it could be, and then let the evidence choose.

### First describe, then name
Start with the [[syndrome = a group of symptoms that often occur together]]. "A manic syndrome with psychotic features" is a description. It does not say what caused it. Mania can come from bipolar disorder, from steroids, from a stimulant drug or from an overactive thyroid.

If you jump straight to "bipolar disorder", you stop looking. So describe the pattern first, then ask, "What are all the things that can produce this pattern?" That list is the [[differential diagnosis = a list of the conditions that could explain the picture, in order]].

### Climb the ladder from the bottom
Always go through causes in the same order. Then nothing dangerous is forgotten, even at 2 am.

:::widget flow
{
 "title": "Climbing the diagnostic ladder",
 "layout": "chain",
 "nodes": [
  {
   "id": "s",
   "label": "Describe the syndrome",
   "detail": "For example: a manic syndrome with psychotic features."
  },
  {
   "id": "o",
   "label": "Organic causes",
   "detail": "Delirium, thyroid, steroids, epilepsy, encephalitis, dementia. Must not be missed."
  },
  {
   "id": "u",
   "label": "Substance-induced",
   "detail": "Intoxication, withdrawal, prescribed medicines."
  },
  {
   "id": "p",
   "label": "Primary psychiatric disorders",
   "detail": "Most likely first, each with points for and against."
  },
  {
   "id": "r",
   "label": "Personality factors",
   "detail": "Long-standing patterns that shape or explain the picture."
  },
  {
   "id": "n",
   "label": "No disorder",
   "detail": "A normal reaction, a cultural experience, or a social problem."
  }
 ],
 "caption": "Write every rung, even when you can rule it out in a line. Examiners check the bottom rungs first."
}
:::

[[Organic = caused by a physical illness of the brain or body]] and substance causes come first. This is **not** because they are the most common. It is because they can kill or leave damage if missed, and many can be treated.

:::mnemonic The diagnostic ladder: "Organic, Substance, Psychotic, Mood, Anxiety, Personality"
Climb from the causes you must never miss (organic, substance) to those that are common, then to personality and normal reactions.
:::

### Clues that the body is the cause
Stop and look for a physical or substance cause when you see any of these:

- it started within hours or days
- the person is alert at one time and drowsy or confused at another
- they see things that are not there, more than they hear them
- a first psychosis after about age 40 to 45
- fever, fits, headache, stiffness, weakness or unsteady walking
- a new medicine, a stopped medicine, or stopped alcohol

:::safety Confusion is an emergency
New confusion that comes and goes is [[delirium = a sudden disturbance of attention and awareness caused by a physical problem]] until shown otherwise. Call a doctor now. A first psychosis with fever, fits, stiffness or strange movements also needs urgent medical review, because the brain itself may be inflamed. [[Red flags in psychosis -> psychosis/1.4]] has the full list.
:::

### Read the signs of delirium
Two features are the heart of delirium: a **sudden start with ups and downs** through the day, and **poor attention**. Add muddled thinking or a changed level of alertness, and delirium is very likely. Go through Mr J's story and tick what fits.

:::widget build
{
 "vignette": "Mr J, 62, a retired railway officer in Nagpur, has had suspiciousness, visual hallucinations of children in the room and fluctuating confusion for three days. He is worse at night, inattentive, and has a mild fever. He was started on a medicine for an overactive bladder last week.",
 "rule": "Tick the features that point to delirium. Two core features (acute onset with fluctuation, and inattention) plus one more make delirium the first diagnosis to rule out.",
 "symptoms": [
  {
   "label": "Acute onset and fluctuating course",
   "present": true,
   "core": true
  },
  {
   "label": "Inattention",
   "present": true,
   "core": true
  },
  {
   "label": "Worse at night",
   "present": true
  },
  {
   "label": "Visual hallucinations",
   "present": true
  },
  {
   "label": "Possible infection (fever)",
   "present": true
  },
  {
   "label": "New anticholinergic medicine",
   "present": true,
   "why": "Bladder medicines like oxybutynin are a common trigger in older adults."
  },
  {
   "label": "Long history of gradual personality change",
   "present": false,
   "why": "Absent; a long history would point more towards dementia."
  }
 ],
 "need": 3,
 "needCore": true,
 "verdict": "This is delirium until proved otherwise. Look for infection, review medicines (stop the anticholinergic), check bloods and urine, and treat the cause. A psychiatric differential comes only after the organic rungs are cleared."
}
:::

### What a poor list costs
Now see what happened when someone wrote Mr J's list without the first two rungs.

:::widget decide
{
  "scene": "Mr J, 62, a retired railway officer in Nagpur, has developed suspiciousness, visual hallucinations of children in the room and fluctuating confusion over three days. The trainee's differential lists 'late-onset schizophrenia, delusional disorder, psychotic depression'.",
  "ask": "What is wrong with this differential?",
  "choices": [
    { "label": "Nothing; these are the common late-life psychoses", "verdict": "harm", "outcome": "A urinary infection with delirium is missed for two days; he falls and fractures his hip.", "why": "Acute onset, fluctuating consciousness and visual hallucinations in an older adult point first to delirium. Organic causes must come first." },
    { "label": "It skips the organic and substance causes: delirium (infection, medicines, metabolic), Lewy body dementia, alcohol or sedative withdrawal must be listed first and investigated", "verdict": "best", "outcome": "Urine culture shows infection; antibiotics and supportive care clear the confusion.", "why": "Always climb the ladder from organic and substance causes. Fluctuation and new visual hallucinations are red flags." },
    { "label": "Add personality disorder", "verdict": "ok", "outcome": "Irrelevant to the acute picture.", "why": "Personality is the last rung, not the missing one here." }
  ]
}
:::

The trainee was not careless. Suspiciousness and visions do look like a psychosis. The ladder exists because our minds jump to what we know best. [[Why we jump to conclusions -> thinking-language/2.4]] is part of ordinary thinking.

### Points for, points against
For each possibility write what **supports** it and what **speaks against** it. The second is harder and more useful, because we tend to notice only what fits our first idea.

:::example Ms P's differential
**Syndrome:** a month of high mood, overactivity, little need for sleep and grand religious beliefs.

1. **Bipolar I disorder, manic episode with psychotic features.** For: the full manic syndrome; a past low episode with a brief high on an antidepressant; an uncle with bipolar disorder. Against: nothing major.
2. **Mania caused by a substance.** For: young age. Against: patient and family report no use; urine screen negative.
3. **Mania caused by a medical illness.** For: a first manic episode. Against: normal examination and thyroid test, no steroids, no nerve signs.
4. **Schizoaffective disorder.** Against: the psychotic symptoms occur only within the mood episode.
5. **Acute and transient psychotic disorder.** Against: a full manic syndrome explains the picture better.
:::

### Two rules that settle close calls
**The rule of priority.** If a substance or a medical illness fully explains the picture, that is the diagnosis. A primary psychiatric disorder comes only after those are ruled out.

**The rule of timing.** Ask which came first and what happens when the other is absent. Psychosis that appears **only during** a mood episode belongs to that mood disorder. In DSM-5-TR, schizoaffective disorder needs at least **two weeks** of delusions or hallucinations **without** a major mood episode. ICD-11's acute and transient psychotic disorder starts within two weeks and lasts no more than **three months**.

Duration also separates its neighbours, as shown in [[the ladder of psychotic disorders -> psychosis/1.3]].

### Write the provisional diagnosis
[[Provisional = the best judgement for now, open to change]] is an honest word. Diagnoses made in a first episode of psychosis often change in the next two years, as more of the story appears. So write the diagnosis, how severe it is, any special features, and **which system** you used.

For Ms P: "Bipolar I disorder, current episode manic, severe, with mood-congruent psychotic features (DSM-5-TR)." In ICD-11: "**6A60.1**, bipolar type I disorder, current episode manic, with psychotic symptoms."

Indian hospitals often still use ICD-10 codes for administration while the change to ICD-11 goes on, so follow your unit. Then add one more line that shows careful thinking: **what would change my mind?** For Ms P it would be a positive drug screen, a fever, or psychosis that stays after her mood settles.

:::recall
1. In what order should causes be listed in a differential? || Organic, substance-induced, primary psychiatric (most likely first), personality, and no disorder.
2. What should be written for each differential? || Points for and points against.
3. Why label a diagnosis "provisional"? || It is the best current judgement, to be revised with investigations and observation.
:::

:::mcq
Q: In an older adult with acute, fluctuating confusion and visual hallucinations, the first diagnosis to consider is:
- Late-onset schizophrenia
- *Delirium
- Personality disorder
- Generalised anxiety disorder
> Sudden, changing confusion with visions in an older person is delirium until shown otherwise. Late-onset schizophrenia does not come with clouded, changing attention. Personality disorder does not begin over days. Generalised anxiety disorder does not cause visions or confusion.

Q: A differential diagnosis entry should include:
- Only the name of the condition and its code
- *The condition with points for and against
- The treatment only, with doses and dates
- The family's preferred diagnosis, if any
> Points for and against let the reader check your thinking. Only the name of the condition hides the reasoning. The treatment only comes later, in the plan. The family's preferred diagnosis can be recorded in the history, but it does not decide.
:::

## 3.3 The management plan, risk and legal documentation [core][advanced]
You know what is wrong and why. The next question is simple: what will happen now, who will do it, and is everyone safe tonight?

### A plan has three areas and two time frames
The plan uses the same three areas as the formulation. It also has two clocks: **now** (the next few days) and **later** (weeks to years).

{rows}
| Area | Now | Later |
|---|---|---|
| **Biological** | Tests, medicines with dose and reason, treating withdrawal | Carrying on treatment, blood checks, physical health |
| **Psychological** | Explaining the illness, support in crisis, a safety plan | A therapy such as CBT, preventing relapse |
| **Social** | Who stays with the patient, leave from work, making the home safe | Return to work or study, money, benefits, support groups |

[[Psychoeducation = teaching the person and the family about the illness and its treatment]] belongs in every plan.

### Make every line do something
"Continue treatment, counselling, follow-up" is not a plan. Nobody knows what to do on Monday. Each line should say **what, who, when, and how we will know it works**.

Weak: "Counselling for debt."

Strong: "Social worker to meet Mr S and his wife on Tuesday and list all debts. Aim: a repayment plan he can afford by next month."

Tie each line to the formulation. If staying at home keeps the illness going, there must be a line about going out. If a line answers nothing in your formulation, ask why it is there.

Write medicines in full: name, dose, route, how often and why. Write "units" and "micrograms" as whole words, because short forms have caused tenfold errors.

:::widget sort
{
 "prompt": "Place each plan item in the right domain.",
 "buckets": [
  "Biological",
  "Psychological",
  "Social"
 ],
 "items": [
  {
   "text": "Start sertraline at a low dose",
   "bucket": 0
  },
  {
   "text": "Behavioural activation with a graded return to the shop",
   "bucket": 1
  },
  {
   "text": "Help negotiating with the moneylender",
   "bucket": 2
  },
  {
   "text": "Thyroid and blood count",
   "bucket": 0
  },
  {
   "text": "Safety plan with the patient",
   "bucket": 1
  },
  {
   "text": "Wife to stay with him this week",
   "bucket": 2
  },
  {
   "text": "Brief alcohol intervention",
   "bucket": 1
  }
 ]
}
:::

### Why "low risk" is not enough
Many case sheets end with one word: low, medium or high. That word hides everything the next person needs. Low **compared with whom**? Low **until when**? What would raise it?

Risk scales do not solve this. Many people who later die by suicide were scored "low", and most who were scored "high" do not die by suicide. So guidelines say that a scale must **not** decide who gets help or who goes home. [[Why prediction fails -> suicide/4.1]] shows the numbers.

What works better is a **risk formulation**: a short account of the danger, what drives it, what holds it back, and what we will do.

### Seven layers of a risk formulation
Build it from the top of this stack to the bottom. Tap each layer.

:::widget layers
{
 "title": "Building a risk formulation",
 "shape": "stack",
 "layers": [
  {
   "label": "What is the risk?",
   "detail": "To self, to others, from others, other risks such as driving or money."
  },
  {
   "label": "Static factors",
   "detail": "History and demographics that do not change."
  },
  {
   "label": "Dynamic factors",
   "detail": "Symptoms, substance use, stressors that can change."
  },
  {
   "label": "Protective factors",
   "detail": "Family, reasons for living, engagement with care."
  },
  {
   "label": "Current state",
   "detail": "Plan, intent, access to means, today."
  },
  {
   "label": "What would change it",
   "detail": "Triggers that would raise or lower risk."
  },
  {
   "label": "The plan",
   "detail": "Who does what, by when; safety plan; follow-up; crisis contacts."
  }
 ],
 "caption": "A rating word on its own is the top line only. A defensible entry fills every layer."
}
:::

Two words need care. [[Static factors = facts about the past that cannot change, such as an earlier attempt]] tell you who needs more watchfulness over the years. [[Dynamic factors = things that can change, such as drinking, sleep, pain or a quarrel]] tell you what to work on **today**.

Being hurt **by others** counts too. Ms P is in more danger from strangers at night than she is to anyone.

### Writing the risk entry
Read Ms Y's evening and choose what goes in the notes.

:::widget decide
{
  "scene": "At 11 pm in an emergency department in Delhi, Ms Y, 22, has taken an overdose of tablets after a fight with her partner. She has been treated, and the physician says she is medically fit. She says, 'I won't do it again.' Your colleague writes: 'Low risk. Discharge.'",
  "ask": "What should the risk entry say?",
  "choices": [
    { "label": "Leave it as 'Low risk. Discharge.'", "verdict": "harm", "outcome": "She is discharged alone at midnight, goes back to the home where the partner is, and harms herself again.", "why": "A single rating hides the reasoning, ignores dynamic factors and gives no plan. Self-harm is a strong predictor of future self-harm and suicide." },
    { "label": "Document the act, intent, circumstances, current thoughts and plans, static and dynamic risk and protective factors, a collaboratively written safety plan, who she will be with tonight, removal of medicines at home, and a follow-up appointment within a few days", "verdict": "best", "outcome": "She goes to her sister's home with a written safety plan; she attends follow-up and starts therapy.", "why": "A risk formulation with a concrete plan is safer and more defensible than a rating. Guidelines advise against relying on risk scales to decide discharge." },
    { "label": "Admit her compulsorily to be safe", "verdict": "ok", "outcome": "She feels punished and is less likely to disclose next time.", "why": "Admission may be needed in some cases, but it should follow from an assessment and her capacity and wishes, not be a default." }
  ]
}
:::

A model line for the formulation: "Risk of harming herself again is raised for the next few days, because the conflict is unresolved and she drinks at weekends. Her sister's support and her exam plans hold it back. It would rise if she returned home tonight."

### The safety plan
A [[safety plan = a short written list, made with the patient, of what to do when suicidal thoughts come]] belongs in the notes, and a copy goes home. It moves step by step:

1. My warning signs.
2. Things I can do alone to get through the next hour.
3. People and places that take my mind off it.
4. People I can ask for help.
5. Professionals and crisis numbers. In India, **Tele-MANAS is 14416**, free, day and night. In an emergency, call 112.
6. Making my surroundings safe, with someone I trust.

A promise "not to do it" is not a safety plan, and it protects nobody. [[How to make one together -> suicide/3.1]] is worth practising aloud.

:::safety When not to send someone home
Call a senior before the person leaves if any of these is true. They have a plan or intent. They cannot take part in a safety plan. They are psychotic or intoxicated. They have no safe person and place for tonight.
:::

### Capacity and consent on paper
[[Capacity = the ability to make a particular decision at a particular time]] under the MHCA rests on three abilities. The person can **understand** the information, **appreciate** what is likely to follow from the decision, and **communicate** it by speech, sign or any other way.

Everyone is presumed to have capacity. It is about **one decision, now**. Someone may be able to choose food and visitors but not yet weigh up treatment. A decision that you think unwise is not proof of lost capacity.

So write evidence, not a verdict: "Asked what may happen without treatment, she said, 'Goddesses do not fall ill.' She could not consider the possibility of illness. Lacks capacity for this treatment decision today. To be reviewed tomorrow."

For **consent**, write what was explained (benefits, risks, other choices), in which language, what the person asked, and what they decided. Add any advance directive, and the name of the nominated representative. [[Consent step by step -> ethics-law/1.2]] gives the ideas behind this.

### Admission, time limits and restraint
Write the **type of admission** and the reasons for it.

- **Independent (section 86):** the person has capacity and asks to be admitted.
- **Supported (section 89):** the person has a severe illness with serious risk and needs very high support to decide. Two professionals examine separately. It lasts up to **30 days**. Section 90 covers longer stays.
- **Emergency treatment (section 94):** up to **72 hours**, only to prevent death, serious harm or serious damage. ECT is not allowed as emergency treatment.

**Restraint** (section 97) is allowed only when it is the only way to prevent immediate harm, for the shortest time, and with the authority of the psychiatrist in charge. Write the reason, method, start, end and every check. Inform the nominated representative within 24 hours. It is never a punishment and never a way to manage a shortage of staff.

:::widget link
{"figure":"mhca-time-limits","title":"Time limits in the MHCA","note":"For the case sheet: write the **date and hour** each of these clocks started, so that everyone can see when it ends."}
:::

:::recall
1. What three domains and two time frames structure a management plan? || Biological, psychological, social; immediate and short-to-long term.
2. What seven elements make a risk formulation? || Type of risk, static factors, dynamic factors, protective factors, current state (plan, intent, means), what would change it, and the plan.
3. What three abilities show capacity under the MHCA? || Understanding information, appreciating consequences, and communicating a decision.
4. What must be recorded about restraint? || That it was necessary for imminent harm, for the shortest time, with reasons, monitoring and review.
:::

:::mcq
Q: Under the MHCA 2017, independent admission is under:
- Section 23
- *Section 86
- Section 94
- Section 115
> Section 86 is independent admission. Section 23 is confidentiality. Section 94 is emergency treatment. Section 115 is about attempted suicide.

Q: Guidelines advise that risk scales should:
- Decide who is discharged, because a number is fairer than the opinion of a tired doctor late at night
- *Not be used alone to predict suicide or to decide treatment; use a full assessment and formulation instead
- Replace interviews when the clinic is busy, since they are quicker and give the same information as talking
- Be given only to men, because men die by suicide more often and the scales were first made for them
> Scales predict poorly for one person, so they must not be used alone. To decide who is discharged with a score is exactly what guidelines warn against. To replace interviews loses the person's story. Given only to men makes no sense, because risk concerns everyone.
:::

## 3.4 Progress notes, discharge summaries and letters [core][advanced]
The first case sheet is one day's picture. Care goes on for weeks. The short notes that follow keep the picture up to date, and carry it safely to the next clinician.

### Four boxes for a daily note
A progress note answers, "What changed since last time, and what do we do about it?" The common shape is **SOAP**.

:::widget flow
{
 "title": "A SOAP note",
 "layout": "chain",
 "nodes": [
  {
   "id": "s",
   "label": "Subjective",
   "detail": "What the patient and family report since the last note, in their words."
  },
  {
   "id": "o",
   "label": "Objective",
   "detail": "MSE today, vitals, ward observations, results, scale scores."
  },
  {
   "id": "a",
   "label": "Assessment",
   "detail": "Better, same or worse; response; side effects; current risk."
  },
  {
   "id": "p",
   "label": "Plan",
   "detail": "Changes and next steps, with who and when."
  }
 ],
 "caption": "Sort each line of a progress note into one of the four boxes before you write it."
}
:::

The useful line lies between **O** and **A**. O is what anyone in the room could see or measure. A is what **you** think it means. "Slept six hours, YMRS 24" is O. "The mania is improving" is A. When the two are mixed, nobody can tell your opinion from the facts.

[[YMRS = a rating scale that measures how severe mania is]] and similar scores belong in O. [[How to read rating scales -> assessment/2.5]] explains what the numbers mean.

### Write two notes with me
Sort each fact into a box before you write. Do not leave out the risk line in A, even when the answer is "none found today".

:::widget worked
{
  "title": "Writing a SOAP note on day five of admission",
  "steps": [
    { "q": "Information: Ms P (mania) slept six hours last night (nurses' chart); says 'I feel calmer, but I still have a mission from God'; ate all meals; YMRS 24 (was 38 on admission); mild stiffness of arms; no aggression; mother visited, no conflict. Lithium level 0.7 yesterday. Write S and O.", "a": "S: Pt says she feels 'calmer' but maintains she has 'a mission from God'. Mother reports she was calm during her visit. O: Slept about six hours (nursing chart). Ate all meals. Less overactive; speech still rapid but interruptible. Grandiose religious delusion persists, less preoccupied. YMRS 24 (38 on admission). Mild cogwheel rigidity at both elbows. Serum lithium 0.7 mmol/L." },
    { "q": "Write A and P.", "a": "A: Manic episode improving (YMRS down by about a third); psychotic features persisting; mild drug-induced parkinsonism; no current risk to self or others. P: Continue lithium at the current dose; reduce antipsychotic slightly given rigidity and improvement; repeat lithium level in five days; continue psychoeducation with patient and mother; review in 24 hours." }
  ],
  "yourTurn": [
    { "q": "Write a brief SOAP note: Mr S (depression), outpatient review a month after starting sertraline. He says 'sleep is better, mood a little better'; wife says he opened the shop three days last week; PHQ-9 down from 19 to 12; nausea gone; denies death wishes now; plan agreed to increase activity.", "a": "S: Reports better sleep and slightly improved mood; wife reports he worked three days last week. O: Brighter affect, normal speech rate; no death wishes or plans; PHQ-9 12 (19 at baseline); no side effects. A: Partial response; risk reduced. P: Continue sertraline; increase behavioural activation (shop five days, one social visit); review in a month or earlier if worse." }
  ]
}
:::

Compare with the last note each time. "Better" has meaning only beside a number or an event: "slept 6 hours, was 3".

### Therapy notes
A psychologist's session note is short: date, who attended, main themes, what you did, homework, risk, and the plan for next time.

How much detail? Enough for a colleague to carry on, and no more. Private details that do not affect care, such as the name of a friend's lover, need not be there. Your own guesses and feelings about the client belong in supervision.

India has no special legal shield for therapy notes. The patient may ask for their records, and a court may call for them. So write every line as if both will read it, truthfully and kindly.

If you make a mistake in a paper record, draw **one line** through it, write the correction, and add the date and your initials. Never erase, cover or remove a page.

### The discharge summary: who, why and what happened
The reader may be a doctor in a small town, with ten minutes and no other papers. Begin with the past:

1. Name, age, dates of admission and discharge, type of admission.
2. Why the person came.
3. Diagnosis, with the code and system.
4. Key findings: tests, and the MSE at admission and at discharge.
5. Treatment given, its effect and side effects.

### The discharge summary: what must happen next
The second half keeps the patient safe:

1. Risk now, and the plan for it.
2. **Medicines to take, and medicines stopped, with the reason.**
3. Follow-up: when, where, with whom, and which tests are due.
4. What the patient and family were told: warning signs and crisis numbers.
5. Your name, signature and registration number.

:::safety The first weeks after discharge
The time just after leaving a psychiatric ward carries the highest risk of suicide. Fix the first follow-up **before** the person leaves, within the first week where possible, and write who will call if they do not come.
:::

### Medicines: say what stopped
The most dangerous gap in a discharge summary is a **silent change**. If a medicine was stopped and nobody wrote it, someone will start it again. Check the list that came in against the list that goes out. This check is called [[medicine reconciliation = comparing the old and new medicine lists so that no change is missed]].

:::widget decide
{
  "scene": "You are writing a discharge summary for Mr J (delirium, now resolved) to his general practitioner in a small town near Nagpur. The ward plan is to stop the haloperidol given during admission.",
  "ask": "What must the medicines section include?",
  "choices": [
    { "label": "List only the medicines to continue", "verdict": "ok", "outcome": "The GP's old notes still show haloperidol; it is restarted by mistake at the next visit.", "why": "Medicines stopped, and why, must also be stated to prevent accidental restarting." },
    { "label": "List each medicine to continue with dose and timing, and state clearly that haloperidol was given only for delirium, has been stopped, and should not be restarted without review", "verdict": "best", "outcome": "The GP understands the plan and the haloperidol is not restarted.", "why": "Medicine reconciliation at discharge prevents errors, especially in older adults." },
    { "label": "Write 'continue same medicines'", "verdict": "harm", "outcome": "No one knows which medicines are meant; errors follow.", "why": "Vague instructions are dangerous." }
  ]
}
:::

### Letters that get an answer
A good referral letter asks **one clear question**. Say who you are, who the patient is, what you want to know, the background that matters, medicines and allergies, and how urgent it is.

Weak: "Kindly see and do the needful."

Strong: "Mr V, 45, has had low mood for four months and now forgets recent events. Is this depression, or an early dementia? He takes sertraline 50 mg. No allergies. Please see him within two weeks."

A letter to a school or an employer is different. Get consent first, and give only what is needed. "Needs two weeks of leave for medical reasons" is usually enough. The diagnosis is not theirs to know.

:::recall
1. What do the letters of SOAP stand for? || Subjective, Objective, Assessment, Plan.
2. List the ten parts of a discharge summary. || Identification and dates; reason for admission; diagnosis; key findings; treatment and response; risk and plan; discharge medicines including stopped ones; follow-up and monitoring; advice and warning signs; signature.
3. What makes a good referral letter? || A clear question, relevant background, medicines and allergies, urgency, and who you are.
:::

:::mcq
Q: In a SOAP note, a YMRS score belongs under:
- Subjective
- *Objective
- Assessment
- Plan
> A YMRS score is a measured finding, so it is objective. Subjective is what the patient or family says. Assessment is what you conclude from the score. The plan is what you will do next.

Q: The most common serious omission in discharge summaries is:
- The patient's religion and mother tongue
- *Changes to medicines (including those stopped)
- The weather on the day of admission
- The family tree over three generations
> Changes to medicines, including those stopped, are the omission that most often leads to harm. The patient's religion rarely changes safety at discharge. The weather has no place there. The family tree stays in the case sheet.
:::

## 3.5 Special case records [core][advanced]
The five questions from the start stay the same for everyone. What changes is **who can tell the story**, and **what matters most** at that age or in that setting.

### Children and adolescents
A child rarely asks for help. An adult is worried **about** the child. So you need several storytellers: parents, teachers, sometimes grandparents, and **always the child**, in words or play that suit their age.

Add these headings:

- **Pregnancy, birth and development**, in detail
- **School:** marks, attendance, learning, friends, bullying
- **Family life:** rules, discipline, routines, screen time, quarrels
- **Temperament and play**
- **Consent and assent:** the guardian agrees, and the child's own willingness, called [[assent = a child's own agreement, given in a way that suits their age]], is noted

In the MSE, describe how the child plays, moves, and separates from the parent. More on this is in [[assessing a child's development -> child/3.1]].

### Why the teacher's view matters
:::widget reveal
{
 "prompt": "In a child's case sheet, why should you record school reports and the teacher's view, not only the parents' account?",
 "answer": "Children behave differently across settings. A teacher sees attention, learning, peer relations and behaviour in a structured group, which parents may not. Problems in only one setting suggest a setting-specific cause; problems in both support conditions like ADHD, which require impairment in more than one setting."
}
:::

Notice also what each adult wants. Parents may fear blame. A school may want a noisy child removed. Write each view with its source.

### When a child may be unsafe
Look for injuries that do not fit the story, fear of one person, sexual knowledge beyond the child's age, or sudden change. Record exact words, and who was present. Do not press for details again and again. A trained person should do the full interview.

:::safety Reporting is a duty
Under the **POCSO Act**, a sexual offence against a child must be reported, also when you only suspect it (section 19). The report goes to the Special Juvenile Police Unit or the local police. Failing to report is itself an offence (section 21). Tell your senior at once, keep the child safe, and write the time of the report and who took it.
:::

### Older adults
Here the key question is often, "What can this person **no longer do** that they could do a year ago?" Two groups of abilities show it:

- **Basic activities (ADLs):** bathing, dressing, eating, using the toilet.
- **Instrumental activities (IADLs):** harder tasks, such as money, medicines, cooking, phone and travel.

[[IADLs = the harder tasks of independent living, such as handling money and medicines]] are usually lost first. The son who says "she is fine, but I handle the bank now" has told you something important.

Ask a relative **what changed, when, and how fast**. This is the backbone of any [[dementia work-up -> neurocognitive/2.6]].

### Older adults: hidden causes and hidden harm
Also record:

- **Every medicine**, from the doctor, the chemist and the healer. Several medicines together can block acetylcholine and cloud the mind. This load is the [[anticholinergic burden = the total clouding effect of all medicines that block acetylcholine]].
- **Falls, sight and hearing.** A person who cannot hear may seem confused.
- **The carer:** who they are, and how tired they are.
- **Capacity for each decision**, such as money, property or a will, with the evidence. These notes may be read in court years later.
- **Safety from others.** Ask when the person is alone: "Does anyone hurt you, shout at you or take your money?"

### Substance use records
Start with [[the substance history you already know -> case-sheet/2.2]]. Then add four things that shape the plan:

- **Withdrawal risk.** Past seizures or [[delirium tremens = severe confusion with shaking and fever after stopping heavy drinking, which can kill]] mean that stopping needs medical care, usually in hospital.
- **Harm to the body:** liver, nerves, and with injecting, HIV and hepatitis B and C.
- **Readiness to change**, in the person's own words. "I know I should stop, but not before the wedding" tells you where to begin.
- **Legal matters.** Opioid medicines such as buprenorphine and methadone are controlled by the NDPS law, so each dose given is recorded exactly.

### The psychologist's case record
When a psychologist is the main clinician, the record grows in a different place:

- the **referral question**: what does the team want to know?
- **tests** used, with scores, their range and what they mean
- a **psychological formulation**, for example a CBT one
- **goals** agreed with the client, in words that can be checked: "take the bus alone twice a week"
- **session notes**, with a regular short measure such as [[PHQ-9]]
- a **closing summary**: what changed, what remains, how to handle a setback

Why measure at every few sessions? Therapists are often too hopeful about how a client is doing. A simple score shown to both can warn early that therapy is going off track.

### Records that may go to court
An assault, an accident, a custody fight or a disability claim can bring your notes before a judge. This is a [[medicolegal record = a medical record that may be used as evidence in a legal case]].

- Write **exact times**: arrival, examination, each statement.
- **Quote** word for word, in the person's language.
- Describe injuries by site, size and colour. Do not guess who caused them.
- Note who was present.
- Stay inside your evidence: "She says her husband hit her", not "She was hit by her husband".

:::widget reveal
{
 "prompt": "Why are word-for-word quotes so important in a medicolegal record?",
 "answer": "Courts may weigh exact words heavily, and paraphrase can change meaning. A verbatim quote with the time and who was present is the most accurate evidence of what was said, and protects both the patient and the clinician."
}
:::

### Choose the right record
Each item below is needed most in one kind of record. Sort them.

:::widget sort
{
  "prompt": "Which special record needs this heading most?",
  "buckets": ["Child and adolescent", "Older adult", "Substance use", "Clinical psychology", "Medicolegal"],
  "items": [
    { "text": "Instrumental activities of daily living", "bucket": 1 },
    { "text": "Teacher's report and school attendance", "bucket": 0 },
    { "text": "History of withdrawal seizures and delirium tremens", "bucket": 2 },
    { "text": "Agreed therapy goals and session-by-session outcome measures", "bucket": 3 },
    { "text": "Exact times and word-for-word quotes of statements", "bucket": 4 },
    { "text": "Anticholinergic burden of all medicines", "bucket": 1 }
  ]
}
:::

:::recall
1. What extra headings does a child case sheet need? || Detailed birth and development, school history, family functioning and parenting, temperament and play, safeguarding, play observation.
2. What extra headings does an older adult case sheet need? || ADLs and IADLs, informant cognitive history, falls and sensory loss, full medicine list including herbal remedies, carer situation, capacity, elder abuse screening.
3. What does a clinical psychology record add? || Referral question, assessment results, psychological formulation, therapy goals and plan, session notes with outcome measures, termination summary.
:::

:::mcq
Q: Managing money and taking medicines independently are examples of:
- Basic activities of daily living
- *Instrumental activities of daily living
- Premorbid personality traits
- MSE findings on cognition
> Money and medicines need planning, so they are instrumental activities. Basic activities are bathing, dressing, eating and using the toilet. Premorbid personality is the usual self before illness. MSE findings are what you see in the interview.

Q: In a medicolegal record, statements should be recorded:
- In your own summary words only, so that they are clear
- *Word for word, with exact times and who was present
- Only if the patient agrees with your view of the event
- Only after the trial, once the court has asked for them
> Exact words, times and witnesses keep the meaning safe for a court. In your own summary words only, the meaning may shift. That the patient agrees with your view has nothing to do with it. Only after the trial is far too late.
:::

## 3.6 A complete sample case sheet [core][advanced]
Here is everything at work in one person. Read it as the doctor on duty would, meeting Ms P for the first time. After each piece, a short note says why it was written that way.

### Who she is and who is speaking
:::example 1. Identification data
Ms P, 26, female, unmarried, Hindu, BCom graduate, accounts assistant in a textile firm, lower-middle socioeconomic status (modified Kuppuswamy class III), urban Surat, Gujarati and Hindi speaking. Brought by parents to the psychiatry emergency on GP referral. Date of assessment recorded; interview in Gujarati and Hindi, no interpreter.
:::

:::example 2. Informants
(1) **Patient:** not reliable for recent events, because of her illness and lack of insight; adequate for personal history. (2) **Mother**, 52, homemaker, lives with her: reliable and adequate. (3) **Father**, 58, shop owner, lives with her but works long hours: reliable, partly adequate.
:::

See that the patient is still listed as an informant. Her account of the last month is doubtful, but nobody else can tell you what it feels like.

### What brought her
:::example 3. Chief complaints
**Per mother, in order of onset:**

1. Sleeping much less, about one month
2. Talking too much and very fast, about 20 days
3. Spending money and giving away belongings, about 15 days
4. Says she is a goddess with a mission, about 10 days
5. Angry and aggressive when stopped, about 5 days

**Patient:** "Mujhe kuch nahi hua, main bahut khush hoon. Bhagwan ne mujhe ek kaam diya hai." (Nothing is wrong with me, I am very happy. God has given me a task.)
:::

Read only the durations, from top to bottom. You can already see the illness climb.

### The story of this illness
:::example 4. History of present illness
The patient was apparently well until about one month ago. The illness began acutely, about a week after a family wedding at which she slept very little for several nights, and it progressed quickly.

First she slept only three to four hours a night without feeling tired, and rearranged the house at night. Within days she became unusually cheerful and talkative, jumped between topics, made many calls, and began several plans (a boutique, a book).

For about 15 days she has spent about 40,000 rupees of her savings and given jewellery to neighbours. For about 10 days she has said she is an avatar of a goddess who must save the city, and that she understands what birds say.

For about 5 days she has been irritable. She shouted at her father and pushed him when he took her phone. She goes out alone late at night and talks to strangers about her mission.
:::

Each paragraph is one step up in time. The wedding is placed **near** the start, and nobody writes that it caused the illness.

### Body, negatives and impact
:::example 4. History of present illness, continued
**Biological functions:** sleep three to four hours; eats little because she is "too busy"; about 2 kg lost, per mother; possibly more sexual interest (repeated messages to a former colleague); periods regular, last one two weeks ago.

**Negative history:** no substance use (family agrees); no steroids or recent medicines; no fever, headache, seizures, head injury or medical illness; no voices; no first-rank symptoms; no suicidal ideas.

**Impact:** no work for two weeks; conflict at home.

**Help so far:** blessings at a local temple; a sleeping tablet from a GP for two nights (name not known), no benefit; then referred.
:::

Every negative here closes a door in the differential. Which detail points most strongly to mania?

:::widget reveal
{
 "prompt": "Which single detail in Ms P's HPI most supports a manic episode rather than a primary psychotic illness?",
 "answer": "Her decreased need for sleep (three to four hours without tiredness) together with elevated mood, overactivity and overspending: a full manic syndrome, with grandiose delusions that match the mood. Psychosis arising only within such a mood syndrome points to bipolar disorder."
}
:::

### What happened before
:::example 5. Past history
At 21, after her final exams, a depressive episode of about four months: low mood, crying, poor sleep, staying in her room. A GP gave escitalopram 10 mg for about three months. Her mother recalls that about a month after starting it she was "too happy and active for a week", spent on friends and slept little. This settled by itself. **Nobody told the doctor.** No admissions. No medical or surgical illness.
:::

:::example 6. Treatment history
Escitalopram 10 mg daily, about three months, age 21: good response; possible hypomanic symptoms within a month; stopped by herself once well. Sleeping tablet, two nights this month: no benefit. No ECT, no psychotherapy. **No known drug allergy.**
:::

One week, five years ago, is the most valuable line in this case sheet. It was found because someone asked the mother about [[past highs -> bipolar/1.3]].

### Do the criteria fit?
:::example 7. Substance use history
No alcohol, tobacco, cannabis or other substance (patient and both parents agree). Two to three cups of tea daily.
:::

With substances out of the picture, test the main idea against the rule for a manic episode.

:::widget build
{
 "vignette": "Ms P: elevated and irritable mood for about a month; sleeps three to four hours without tiredness; talks rapidly and is hard to interrupt; jumps between topics; distractible; started several big projects; spent her savings and gave away jewellery; believes she is a goddess with a mission.",
 "rule": "A manic episode needs elevated or irritable mood with increased energy, plus at least three further symptoms (four if mood is only irritable), lasting at least a week or needing admission.",
 "symptoms": [
  {
   "label": "Elevated or irritable mood with increased energy",
   "present": true,
   "core": true
  },
  {
   "label": "Inflated self-esteem or grandiosity",
   "present": true
  },
  {
   "label": "Decreased need for sleep",
   "present": true
  },
  {
   "label": "Pressured speech",
   "present": true
  },
  {
   "label": "Flight of ideas",
   "present": true
  },
  {
   "label": "Distractibility",
   "present": true
  },
  {
   "label": "Increased goal-directed activity",
   "present": true
  },
  {
   "label": "Risky activities (spending, giving away belongings)",
   "present": true
  }
 ],
 "need": 4,
 "needCore": true,
 "verdict": "Criteria for a manic episode are clearly met, with mood-congruent psychotic features. The past antidepressant-associated hypomania and family history support bipolar I disorder."
}
:::

### Her family and her life
:::example 8. Family history
Lives with both parents; one brother, 22, studying in Ahmedabad. **Mother's brother**, 48, has "bipolar", takes lithium, two admissions in his thirties. **Father** drinks two to three pegs most evenings. Parents not related by blood; relationship "fine but tense when father drinks". Mother is frightened and supportive. Father is angry and embarrassed ("what will people say"). Genogram drawn, diagnosis written beside the uncle.
:::

:::example 9. Personal history
Full-term normal delivery, cried at birth, milestones normal. Gujarati-medium school, average to good, no failures; BCom, second class. Accounts assistant for four years, good record. First period at 13, regular, no mood change before periods. Unmarried; parents are looking for a match, which she finds stressful. Sexual history not explored in detail at this first interview. No police or court history. Enjoys garba and serials.
:::

"Not explored" is honest. It tells the next clinician that the question is still open.

### Who she was, and her body today
:::example 10. Premorbid personality (per mother)
Quiet, responsible, a little shy. A few close friends. Generally cheerful, worries about the family. Hard-working and careful with money. Religious, but not taken up by it. Copes by praying and talking to her mother.
:::

:::example 11. Physical examination
Pulse 96, BP 124/80, temperature normal, respiratory rate 18. Weight 54 kg, height 158 cm, BMI about 21.6, waist 74 cm. No pallor, jaundice, thyroid swelling, injury or signs of self-harm. Systems normal. No tremor, normal walking and reflexes, no nerve signs.
:::

Put the two beside the HPI. Careful with money before, 40,000 rupees gone now. Shy before, talking to strangers at night now. The **change** is the evidence.

### Her mind today
:::example 12. Mental status examination
**Appearance and behaviour:** looks her age; bright clothes, heavy make-up, untidy hair; overfamiliar (calls the doctor "bhai", touches his arm); walks about and moves things on the desk; rapport easy but shallow.

**Speech:** fast, loud, a great deal; hard to interrupt; puns and rhymes.

**Mood and affect:** says "Bahut khush, sabse zyada khush" (very happy, happiest ever); affect elevated, irritable when interrupted, changes quickly, fits what she says.

**Thought:** flight of ideas, sometimes linked by sound; believes she is an avatar of a goddess who must save the city, fully certain; no persecutory belief; no passivity; no suicidal ideas.
:::

[[Passivity = the feeling that an outside force controls one's thoughts, feelings or actions]] was asked about because it would point elsewhere.

### Her senses, thinking and insight
:::example 12. Mental status examination, continued
**Perception:** says she "understands the language of birds". On asking, she hears ordinary bird sounds and no voices. She gives them a special meaning, so this is recorded as a delusional interpretation, not a hallucination.

**Cognition:** alert; oriented to time, place and person; easily distracted (stops at a sound outside); memory intact on simple testing; average intelligence by schooling; explains proverbs well.

**Insight:** complete denial of illness (grade 1).

**Judgement:** personal and social judgement impaired (spending, going out alone at night); test judgement intact.
:::

Look at the bird sentence once more. One extra question changed the name of the symptom.

### Summary
:::example 13. Summary
Ms P, 26, an unmarried accounts assistant from Surat, has a past depressive episode with a probable brief high on an antidepressant, and a maternal uncle with bipolar disorder. Her illness began about a month ago, after lost sleep at a family wedding, and grew quickly. She has high and irritable mood, little need for sleep, fast speech, overactivity and overspending. For ten days she has believed that she is a goddess with a mission. No substance use or medical illness.

MSE: elevated, changeable affect, flight of ideas, grandiose delusion, distractibility, no insight. Risks: money, sexual and other exploitation, possible aggression when stopped. No suicidal ideas.
:::

Cover the page and try to say it aloud in thirty seconds.

### Formulation
Sort her factors first, then compare with the model.

:::widget sort
{
 "prompt": "Sort Ms P's factors into the 5Ps.",
 "buckets": [
  "Predisposing",
  "Precipitating",
  "Perpetuating",
  "Protective"
 ],
 "items": [
  {
   "text": "Maternal uncle with bipolar disorder",
   "bucket": 0
  },
  {
   "text": "Several nights of lost sleep at a wedding",
   "bucket": 1
  },
  {
   "text": "No insight and no treatment yet",
   "bucket": 2
  },
  {
   "text": "Supportive, observant mother",
   "bucket": 3
  },
  {
   "text": "Father's anger and stigma about illness",
   "bucket": 2
  },
  {
   "text": "Good premorbid functioning and work record",
   "bucket": 3
  },
  {
   "text": "Past antidepressant-associated hypomania",
   "bucket": 0
  }
 ]
}
:::

:::example 14. Formulation in words
Ms P has a severe manic episode with psychotic features. She was probably vulnerable through her family (an uncle with bipolar disorder), and an earlier high on an antidepressant was a first sign. Worry about marriage plans added strain.

Several nights of lost sleep at a wedding seem to have set off this episode. It is kept going by continued sleeplessness, by having no insight and no treatment yet, and by anger and shame at home. Her mother's support, her good work record, no substance use and her earlier good response to treatment are strengths. The plan therefore begins with safety and sleep, then long-term prevention with her family.
:::

### Diagnosis and tests
:::example 15. Differential and provisional diagnosis
(1) Bipolar I disorder, manic episode with psychotic features: most likely. (2) Mania caused by a substance: unlikely, urine screen to confirm. (3) Mania caused by a medical illness: to exclude by examination and tests. (4) Schizoaffective disorder: unlikely, psychosis only within the mood episode. (5) Acute and transient psychotic disorder: unlikely, full manic syndrome.

**Provisional diagnosis:** Bipolar I disorder, current episode manic, severe, with mood-congruent psychotic features (DSM-5-TR); ICD-11 6A60.1.
:::

:::example 16. Investigations
Urine **pregnancy test**, before medicines. **Urine drug screen**, to exclude a substance cause. **Thyroid**, to exclude an overactive gland and as lithium baseline. **Kidney function, electrolytes, calcium**, lithium baseline. **Sugar, fats, blood count, liver function, ECG**, baseline for medicines. Brain scan and EEG only if there is confusion, a seizure or nerve signs.
:::

The points for and against each diagnosis are in [[Ms P's full differential -> case-sheet/3.2]].

### The legal basis for her admission
:::example 17. Management plan: legal
She lacks capacity for the treatment decision at present, because she cannot consider that she may be ill or what may follow without treatment. **Supported admission under section 89** of the MHCA 2017, on the application of her mother as nominated representative, after separate examinations by a psychiatrist and a second professional. Rights explained to her and the family. Capacity reviewed daily.
:::

What exactly is the evidence for that first sentence? Try to say it before you open the answer.

:::widget reveal
{
 "prompt": "What evidence in the case sheet supports the judgement that Ms P lacks capacity for treatment decisions now?",
 "answer": "She denies being ill (insight grade 1), believes she is a goddess on a mission, and cannot appreciate that refusing treatment could lead to harm (spending, exploitation, conflict). She can communicate a choice, but the appreciation element is missing. Record her own words as evidence and review capacity at least weekly."
}
:::

The law sets the outer limit at **every seven days**. Mania can settle faster than that, so the team looks every day.

### Treatment now and later
:::example 17. Management plan: treatment
**Biological:** a calm, low-noise room. An antipsychotic for mania and psychosis (for example olanzapine or risperidone), with a benzodiazepine for a short time if sleep and agitation need it. Lithium after the baseline tests, first level after about five days. **Valproate avoided**, because she could become pregnant. Watch sleep, food, fluids, pulse, blood pressure and side effects.

**Psychological:** calm, consistent staff; teaching about bipolar disorder, sleep and warning signs when she is able; later, a relapse prevention plan and family work.

**Social:** medical leave; a family meeting about anger and shame; protect her money, with her agreement when she is able to give it; advise waiting with marriage plans until she is well.

**Long term:** maintenance treatment with regular lithium, kidney, thyroid and calcium tests; no antidepressant on its own; regular sleep; advice before any pregnancy.
:::

Medicines and doses are the psychiatrist's decision. More is in [[treating acute mania -> bipolar/3.1]].

### Risk and outlook
:::example 18. Risk assessment and safety plan
**To self:** no suicidal ideas now; review as mania settles, because low mood can follow. **To others:** pushed her father when stopped; may be aggressive if confronted. **From others:** high risk of sexual and financial exploitation, being uninhibited and out alone at night. **Money:** overspending.

**Plan:** supervised ward, female staff available, calm approach without confrontation, visitors limited to family for now, money protected, risk and capacity reviewed daily.

**Prognosis:** good for this episode (sudden start, good functioning before, family support). High chance of another without long-term treatment.
:::

[[Prognosis = the likely course and outcome of an illness]] is written with reasons, like everything else.

:::widget reveal
{"prompt": "In this case sheet, what single historical finding most changes long-term treatment, and why?", "answer": "The probable antidepressant-associated hypomania at 21, together with the family history. It confirms a bipolar course, means antidepressant monotherapy should be avoided in future depressions, and supports long-term mood-stabiliser treatment. It was found only because the mother was asked specifically."}
:::

### Questions you should be ready for
Cover the notes and answer aloud.

- **Why section 89 and not independent admission?** She lacks capacity for this decision, is severely ill and is at serious risk.
- **Why lithium and not valproate?** She is 26 and could become pregnant. Valproate carries a high risk of harm to an unborn baby. Lithium in pregnancy also needs specialist planning.
- **Is hearing birds a hallucination?** She hears real birds and gives them a special meaning.
- **How will you prevent the next episode?** Medicine, steady sleep and daily routine, and a family that knows the early signs.
- **What would change your mind?** A positive drug screen, fever with a stiff neck, seizures, or strange movements that suggest inflammation of the brain.

:::recall
1. In the sample case, why is valproate avoided? || She is a woman of child-bearing potential; valproate is highly teratogenic.
2. What makes this a supported rather than independent admission? || She lacks capacity for treatment decisions (no insight, cannot appreciate consequences) and has a severe illness with risk.
3. Name two protective factors in the sample case. || A supportive, observant mother; good premorbid functioning; no substance use; past response to treatment.
:::

:::mcq
Q: In the sample case, "understands the language of birds" without hearing voices is best recorded as:
- An auditory hallucination, as she hears birds speak
- *A delusional interpretation, after careful enquiry
- An illusion, since the sound of the birds is real
- Normal religious belief that needs no more enquiry
> She hears real birds and gives them a special meaning, so it is a delusional interpretation. An auditory hallucination would be a voice with no source. An illusion would be a real sound heard as something else, such as words in the noise. Normal religious belief would be shared by her community.

Q: The precipitating factor in the sample case is:
- Family history of bipolar disorder
- *Sleep loss at a family wedding
- The supportive mother
- The past depressive episode
> The lost sleep came just before the illness, so it set it off. Family history of bipolar disorder made her vulnerable long before. The supportive mother protects her. The past depressive episode belongs to her vulnerability.
:::

## 3.7 Presenting a case in exams and on rounds [core][advanced]
You can write the case. Now you must **say** it, to people who are listening, judging or in a hurry. The order stays the same. What changes is how much you leave out.

### Written is complete, spoken is chosen
A case sheet holds everything. A presentation holds what the listener needs to **reach your conclusion**. Nobody can remember forty facts spoken in a row.

So before you speak, decide on your diagnosis. Then ask of each fact, "Does this support it, argue against it, or change the plan?" If not, leave it out. If the examiner wants it, they will ask, and you will know it.

In a typical long case you have about 45 to 60 minutes with the patient, then about 10 minutes to present, then questions. Check the times at your own centre.

### The long case, step by step
Give most of your time to the HPI and the MSE. Each step below prepares the listener for the next.

:::widget flow
{
 "title": "The long case in ten minutes",
 "layout": "chain",
 "nodes": [
  {
   "id": "1",
   "label": "Opening line",
   "detail": "Who, and the main problem, in one sentence."
  },
  {
   "id": "2",
   "label": "Chief complaints"
  },
  {
   "id": "3",
   "label": "HPI as a story"
  },
  {
   "id": "4",
   "label": "Relevant background only"
  },
  {
   "id": "5",
   "label": "MSE: abnormal findings first"
  },
  {
   "id": "6",
   "label": "Summary"
  },
  {
   "id": "7",
   "label": "Differential with reasons"
  },
  {
   "id": "8",
   "label": "Formulation, investigations, plan"
  }
 ]
}
:::

The **opening line** sets the scene: "Ms P is a 26-year-old accounts assistant from Surat, brought by her parents with one month of reduced sleep, high mood and overspending." In one sentence the listener has begun to think of mania.

In the MSE, give the **abnormal findings first**, then the negatives that matter. Do not read out eight headings of "normal".

### When the examiner interrupts
You practised for ten minutes and you get two. This is common, and it is not a bad sign.

:::widget decide
{
  "scene": "In your exam, the examiner interrupts after two minutes: 'Just tell me your diagnosis and why.' You have prepared a ten-minute presentation.",
  "ask": "What is the best response?",
  "choices": [
    { "label": "Continue your full presentation from the beginning", "verdict": "harm", "outcome": "The examiner becomes impatient and marks you down for not answering.", "why": "Answer the question asked. Flexibility is part of the skill." },
    { "label": "Give the provisional diagnosis in one line, then three or four key supporting features, one key negative, and your main differential", "verdict": "best", "outcome": "The examiner nods and moves to management questions, where you score well.", "why": "A concise, reasoned answer shows clinical maturity." },
    { "label": "Say you are not sure and need more time", "verdict": "ok", "outcome": "Honest, but it suggests poor preparation.", "why": "Uncertainty is fine, but give your best reasoned answer and say what would confirm it." }
  ]
}
:::

A ready shape for the short answer: "My provisional diagnosis is ... because of ... , ... and ... . There is no ... . My main alternative is ... , which is less likely because ... ."

### What examiners notice
Examiners look for safe clinicians. Small habits show it: whether you **know** your facts, whether you keep **history and MSE** apart, and whether your negatives have a purpose. They notice how you speak about the patient, and to the patient.

:::widget sort
{
 "prompt": "Will this impress or worry an examiner?",
 "buckets": [
  "Impresses",
  "Worries"
 ],
 "items": [
  {
   "text": "Listing relevant negatives for each differential",
   "bucket": 0
  },
  {
   "text": "Putting history into the MSE",
   "bucket": 1
  },
  {
   "text": "Saying what would change your diagnosis",
   "bucket": 0
  },
  {
   "text": "'I think the patient said...' about key facts",
   "bucket": 1
  },
  {
   "text": "Thanking the patient and keeping confidentiality",
   "bucket": 0
  },
  {
   "text": "Giving a diagnosis with no reasons",
   "bucket": 1
  }
 ]
}
:::

If you do not know, say so and say how you would find out: "I did not ask about past highs. I would ask her mother today, because it changes the treatment." That is a better answer than a guess.

### Questions that nearly always come
Prepare one good minute on each, for every case you see.

- Why is this not schizophrenia, or another differential?
- Which tests, and why?
- How would you assess and manage the risk?
- What does the law say about admitting this person?
- What is the outlook, and what does it depend on?
- How would you explain the diagnosis to the family?
- Which psychological treatment would you offer?

For the first one, the pattern is always the same: **what I would expect to see in the other illness, and what I see here instead**. In mania with psychosis, the strange beliefs come and go **with the mood**. In schizophrenia they stay when the mood is steady.

### Explain it to a family
This is asked often, and it matters in real life. Speak in plain words, a little at a time, and check what they heard.

"Your daughter has an illness called bipolar disorder. It makes mood and energy go very high at some times and very low at others. She is not doing this on purpose, and nobody caused it. There is good treatment. Sleep and regular medicine will matter a lot. What worries you most right now?"

It names the illness, removes blame, gives honest hope, and ends with **their** question. Do not promise a cure.

### Short stations and ward rounds
In an [[OSCE = an exam made of short timed stations, each testing one skill]] you may get a single task: assess risk, test capacity, explain a diagnosis or give bad news. Read the instruction twice and do **that** task. Greet the person, say who you are, ask permission.

On a **ward round**, everybody knows the story already. Say what has **changed**, what worries you, and which **decision** is needed today: "Slept six hours, was three. Calmer. New stiffness in both arms. Do we lower the antipsychotic?"

### When you are not sure
Real cases are often unclear, and examiners know it. Do not hide the doubt. Put it in order:

1. Say the syndrome clearly.
2. Give two or three possibilities, in order, with a reason for each.
3. Say which one you would work with today.
4. Say what would settle it: a test, time, or a call to the family.

A well-argued doubt with a plan scores better than a confident mistake. It is also safer for the patient.

:::recall
1. List the order of a long case presentation. || Opening line; chief complaints; HPI; relevant past, family, personal and premorbid; MSE abnormal findings and key negatives; summary; differential and provisional diagnosis; formulation, investigations, management.
2. What do examiners value most? || Knowing the facts, separating history from MSE, relevant negatives, reasoned diagnosis, respect for the patient.
:::

:::mcq
Q: When asked "Why not schizophrenia?" in a case of mania with psychosis, the best answer focuses on:
- The patient's age only, since schizophrenia nearly always begins before twenty and mania begins much later than that
- *The psychotic features occurring only within the mood episode, the full manic syndrome, and the family history of bipolar disorder
- The family's opinion, since they have watched the illness from its start and they know the patient better than any doctor
- The patient's religion, since beliefs with a religious theme are found in mania and are not usually found in schizophrenia
> The pattern of psychosis only within the mood episode, the full manic syndrome and the family history are what separate the two. The patient's age only does not help, because both can begin in the twenties. The family's opinion is worth hearing, but it is not evidence for a diagnosis. The patient's religion cannot tell the two apart.
:::

# Part IV · Exam zone

## 4.1 Long answers and short notes [core]
You have built the whole case sheet. Here you practise putting it into a timed answer.

### How to build a long answer
Give a one-line definition, then sub-headings, then one short example under each. For "write a case history" questions, the headings of the case sheet are your sub-headings. An example under each shows that you have met patients and not only books. Finish with how it is used in care.

**1. Describe the components of a psychiatric case history (15 marks).**

- Purpose of the case history.
- Identification; informants, with reliability and adequacy.
- Chief complaints; the elements of the HPI.
- Past, treatment and substance history; family history with a genogram.
- Personal history; premorbid personality.
- Physical examination and MSE, briefly.
- Summary, formulation, differential, investigations, plan, risk.
- Principles of good records, and the law.

### A long answer on formulation
**2. What is a formulation? Write a 5P formulation for a case of your choice (15 marks).**

- Definition, and how it differs from a diagnosis.
- Models: 5P, biopsychosocial, cognitive behavioural, psychodynamic.
- The five Ps across three areas.
- One worked case, with a narrative that joins the factors.
- How the formulation leads to the plan.
- Its limits, and making it together with the patient.

Choose a case you know well. Mr S or Ms P will do. The marks are in the **links**: why this event hurt this person, and which loop the plan breaks.

### A long answer on records and the law
**3. Documentation and the law in Indian psychiatric practice (10 marks).**

- Five purposes of records.
- MHCA 2017: capacity, consent, advance directive, nominated representative, types of admission, restraint.
- Confidentiality (section 23) and access to records (section 25).
- Duty to report sexual offences against children (POCSO).
- Medicolegal records.
- How long records are kept, safe storage, electronic records.

Give the section number **and** its meaning in practice. A number alone earns little.

### Short notes to prepare
Each is worth about five marks. Write a definition, three or four points and one example.

- Informant reliability and adequacy
- History of present illness
- Treatment history and adequate trials
- Genogram
- Premorbid personality
- The 5P formulation

### More short notes
These come from the later headings. Use the same shape.

- The diagnostic ladder
- Risk formulation and safety planning
- SOAP notes
- Discharge summary
- Child case history
- The clinical psychology case record

### Find the faults in a case sheet
You may be handed a poor case sheet and asked to criticise it. Look for these faults, in this order:

1. No **risk** formulation, or one word only.
2. No **legal status** or note on capacity.
3. **Opinions** without a source: "lazy", "manipulative".
4. **History inside the MSE.**
5. Missing **negatives**, above all past high moods.
6. Past medicines without **dose, duration and adherence**.

Name the fault, say what harm it could do, and write the better line. The third step is where most students stop too early.

:::recall
1. What are the three skeleton long answers in this module? || Components of the case history; formulation with a 5P example; documentation and the law.
2. Name five errors examiners look for in a case sheet. || Unattributed opinions, history in the MSE, missing negatives, missing treatment adequacy, no risk formulation (also missing legal status).
:::

## 4.2 Viva rapid-fire [core]
Say each answer aloud before you look. One clear sentence is enough.

:::viva
What are the purposes of a case sheet? :: Clinical care, communication, continuity, legal record, teaching and research.
Reliable versus adequate informant? :: Reliable: no reason to doubt accuracy. Adequate: enough contact to know.
How are chief complaints ordered? :: Chronologically, with durations.
Where does the HPI start? :: From the last time the patient was well.
What are biological functions? :: Sleep, appetite, weight, energy, libido, menstruation, bowel and bladder.
What is a relevant negative? :: An important absent feature that bears on the differential.
What six details does a treatment history need for each drug? :: Name and dose, duration, response, side effects, adherence, reason stopped.
Genogram symbols for male and female? :: Square and circle.
Symbol for consanguinity? :: A double line between partners.
Name the premorbid personality headings. :: Social relations, leisure, mood, attitudes to self and others, work, moral and religious standards, fantasy, reaction to stress, habits.
Eight MSE headings? :: Appearance and behaviour, speech, mood and affect, thought, perception, cognition, insight, judgement.
The five Ps? :: Presenting, predisposing, precipitating, perpetuating, protective.
Diagnosis versus formulation? :: Diagnosis is what they share with others; formulation is what is unique to them.
Order of the diagnostic ladder? :: Organic, substance, primary psychiatric, personality, no disorder.
SOAP? :: Subjective, objective, assessment, plan.
MHCA section for independent admission? :: Section 86.
MHCA section for supported admission? :: Section 89 (up to 30 days), section 90 beyond.
MHCA section on confidentiality? :: Section 23.
MHCA section on access to records? :: Section 25.
What should never be used alone to decide discharge after self-harm? :: A risk scale.
What scale is commonly used for socioeconomic status in India? :: The modified Kuppuswamy scale.
What must a discharge summary say about medicines? :: Each medicine to continue with dose and timing, and any stopped with reasons.
:::

## 4.3 Module test [core]
Score 80% or more to complete the module.

:::mcq
Q: The case sheet's legal role means:
- It can be written later from memory, if the clinician was busy on that day
- *Contemporaneous, accurate, signed records are the evidence of what was done
- Only diagnoses need to be written, as the reasons can be given in court
- Opinions should be unattributed, so that no one person can be blamed
> Contemporaneous means written at the time, and such signed records are the evidence of what was done. Written later from memory, they lose their value. That only diagnoses need to be written is wrong, because the reasons matter most. Opinions without a source weaken the record.

Q: Which identification item most changes the likely diagnosis of a first psychosis?
- Religion
- *Age
- Address
- Language
> A first psychosis late in life makes a physical cause much more likely, so age matters most. Religion, address and language give context, but they do not shift the likely diagnosis in this way.

Q: A neighbour who has known the patient for two days is likely:
- Reliable and adequate
- *Inadequate
- The best informant
- Unnecessary to record
> Two days is too little contact to know the person, so inadequate. Reliable and adequate would need long, close contact. The best informant is someone who lives with the patient. Unnecessary to record is wrong, because even a small account may help.

Q: "Wakes at 3 am and cannot sleep again" is described as:
- Initial insomnia (sleep onset type)
- Middle insomnia (broken sleep)
- *Early morning awakening (terminal insomnia)
- Hypersomnia (unrefreshing sleep)
> Waking too early and not sleeping again is early morning awakening, common in melancholic depression. Initial insomnia is trouble falling asleep. Middle insomnia is waking in the night and falling asleep again. Hypersomnia is sleeping too much.

Q: Writing "patient says 'I feel empty inside'" follows the rule of:
- Relevant negatives in the history
- *Recording the patient's own words
- Formulation in one short line
- Attribution to an informant
> The quotation marks keep the patient's own words. Relevant negatives name what is absent. Formulation explains the problem. Attribution to an informant would name another person as the source.

Q: Insidious onset means:
- Within hours of an event
- Within a day of an event
- *Gradually over weeks to months
- After a head injury only
> Insidious means slow, over weeks to months. Within hours and within a day describe an abrupt onset. After a head injury only is wrong, because the word is about speed and not about cause.

Q: In depression, asking the informant about past periods of elevated mood is done to:
- Calculate SES from past work and income
- *Exclude bipolar disorder before choosing treatment
- Draw the genogram with the right symbols
- Record premorbid personality more fully
> Past highs suggest bipolar disorder, which is treated differently, so ask before choosing treatment. To calculate SES you need education, occupation and income. The genogram shows the family. Premorbid personality is the usual self, not an episode.

Q: An adequate trial of an antidepressant requires:
- Any dose for any time, as long as the patient has tried it
- *A therapeutic dose for an adequate duration with adherence confirmed
- Only a brand-name medicine, since the others are weaker
- Hospital admission, so that each dose is seen to be taken
> A treating dose, enough time and regular use make a trial fair. Any dose for any time proves nothing. Only a brand-name medicine is not needed. Hospital admission is not needed either.

Q: "Doda post" in a substance history refers to:
- A sedative tablet, sold loose in parts of north-west India
- *Poppy husk, an opioid used in parts of north-west India
- A cannabis drink, made with milk and served at festivals
- An inhalant, used mostly by children who live on the street
> Doda post is poppy husk, an opioid. A sedative tablet is a different group of drugs. A cannabis drink is bhang. An inhalant is breathed in, such as glue or thinner.

Q: In a genogram, the index patient is shown by:
- A dotted line and a name
- *An arrow and a double outline
- A double partner line
- A diamond with shading
> The patient has an arrow and a double outline. A dotted line shows who lives together. A double partner line shows a blood relationship. A diamond shows unknown sex.

Q: Expressed emotion in families is assessed mainly because it predicts:
- IQ, especially in young children
- *Relapse, especially in schizophrenia
- Height, especially in teenagers
- Response to ECT only, not to drugs
> Criticism, hostility and over-involvement go with relapse, especially in schizophrenia. IQ and height have no link with it. Response to ECT only is not what it predicts.

Q: Age at menarche and postpartum illness belong in:
- Family history
- *Personal history
- Premorbid personality
- MSE
> First period and illness after birth are part of the life story, so personal history. Family history is about relatives. Premorbid personality is about character. The MSE is about today.

Q: Premorbid personality describes:
- The patient during the illness, as the family sees him
- *The patient's usual personality before the illness began
- The family's personalities, and how they get on
- The doctor's impression after the first interview
> It is the usual self before the illness began. The patient during the illness is described in the HPI and MSE. The family's personalities belong to family history. The doctor's impression is not personality.

Q: Weight, waist and blood pressure must be recorded before starting:
- Psychotherapy
- *Antipsychotics
- Psychological testing
- Relaxation training
> Antipsychotics can raise weight, sugar and fats, so a starting point is needed. Psychotherapy, psychological testing and relaxation training do not have these effects.

Q: Why write a reason next to each investigation?
- To lengthen the record and show hard work
- *To show reasoning and avoid unnecessary tests
- Because the law requires it for every test
- To impress the patient with your knowledge
> A reason shows your thinking and avoids tests that help nobody. To lengthen the record is no benefit. The law does not require it for every test. To impress the patient is not the aim.

Q: A formulation answers:
- Only "what is the diagnosis?", with the code and the points for and against it
- *Why this person, why this problem, why now, what keeps it going and what helps
- Only "what medicine?", with its dose, its side effects and its length of use
- Only "what is the prognosis?", with the good and the bad signs in two lists
> Formulation explains why this person, this problem and this time, and what keeps it going. "What is the diagnosis?" is answered by the differential. "What medicine?" is answered by the plan. "What is the prognosis?" is answered by the outlook.

Q: Avoidance of the shop that deepens a man's depression is a:
- Predisposing factor
- Precipitating factor
- *Perpetuating factor
- Protective factor
> Avoiding the shop keeps the depression going, so it is perpetuating. A predisposing factor was there long before. A precipitating factor set it off. A protective factor would help him.

Q: A family history of bipolar disorder is a:
- *Predisposing factor
- Precipitating factor
- Perpetuating factor
- Protective factor
> Family history was there long before the illness, so it is predisposing. A precipitating factor is a recent trigger. A perpetuating factor keeps the illness going. A protective factor helps.

Q: The first step in a differential diagnosis is to:
- Choose a treatment to start
- *Describe the syndrome clearly
- Ask the family their opinion
- Write the code in the file
> Describe the syndrome first, so that you know what must be explained. To choose a treatment comes later. The family's opinion does not define the pattern. The code comes last.

Q: Organic causes are placed first in a differential because:
- They are the most common causes in every clinic
- *They must not be missed and are often treatable
- They are the easiest to find with a quick test
- The law requires it in every hospital record
> Physical causes can be dangerous when missed, and many can be treated. They are not the most common in most clinics. They are often not the easiest to find. The law does not set this order.

Q: Under the MHCA 2017, supported admission for up to 30 days is under:
- Section 86
- *Section 89
- Section 94
- Section 23
> Section 89 is supported admission for up to 30 days. Section 86 is independent admission. Section 94 is emergency treatment, up to 72 hours. Section 23 is confidentiality.

Q: Capacity under the MHCA involves the ability to:
- Read and write in at least one language, and sign one's own name on a form
- *Understand information, appreciate consequences and communicate a decision
- Agree with the doctor, since refusing good treatment shows poor thinking
- Pay for treatment, or name a relative who has agreed to pay all of it
> Understand, appreciate and communicate are the three abilities. To read and write is not needed. To agree with the doctor is not needed, because a person with capacity may refuse. To pay for treatment has nothing to do with it.

Q: A risk entry should be:
- A single word: low, medium or high, so it is quick to read
- *A formulation with factors, current state and a concrete plan
- Left out if the patient denies risk, so as not to alarm them
- Written only by a senior, since a trainee may be mistaken
> Factors, current state and a plan tell the next person what to do. A single word hides the reasons. Left out if the patient denies risk is unsafe, because people may hide it. Everyone who sees the patient records risk, not only a senior.

Q: In SOAP, "Manic episode improving; mild drug-induced parkinsonism" belongs under:
- Subjective
- Objective
- *Assessment
- Plan
> "Improving" and "drug-induced" are your conclusions, so this is the assessment. Subjective is what the patient says. Objective is what you see and measure. The plan is what you will do.

Q: A discharge summary should state medicines that were stopped because:
- It makes the summary longer and more complete
- *It prevents them being restarted by mistake
- It is required by insurance before the bill is paid
- It is not needed, but it is a common habit
> If the letter is silent, someone may restart the medicine. That it makes the summary longer is no reason. Insurance is not the reason. That it is not needed is a dangerous belief.

Q: Instrumental activities of daily living are most important in the case record of:
- A child
- *An older adult
- A substance user only
- A medicolegal case only
> Money, cooking and medicines show how independent an older adult still is. A child is described through development and school. A substance user only, or a medicolegal case only, may need them at times, but they are not the main heading there.

Q: In medicolegal records, statements should be:
- Paraphrased in clear and formal language
- *Quoted word for word with exact times
- Omitted, unless a judge has asked for them
- Written after the trial from the notes
> Exact words and times keep the meaning safe for a court. Paraphrased words can change the meaning. Omitted statements are lost evidence. Written after the trial is too late.

Q: In an exam, when asked only for the diagnosis, you should:
- Present the whole case anyway, so that the examiner sees how much you have found out
- *Give the provisional diagnosis with key supporting features, a key negative and the main differential
- Refuse to answer until the examiner has given you time to present the full history
- Ask to see the patient again, so that you can check the findings before you commit
> Give the diagnosis, its key supports, one key negative and the main alternative. To present the whole case anyway ignores the question. To refuse to answer earns nothing. To ask to see the patient again wastes your chance to reason.
:::
`;
