/* Module · Applied and emerging areas, Parts I and II (Starting and Beginner levels). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: psychology at work in the world

## 1.1 Applied psychology: the map of fields [core][starting]
A nurse in Bhopal cannot get her patients to take their insulin. A bank wants to choose its officers fairly. A cricketer drops easy catches in finals. Each of them needs psychology, and none of them has a mental illness.

[[Applied psychology = using psychological theory, research and methods to solve practical problems]] is what we call this work. You already know much of what it uses: learning, memory, motivation, groups. Here you see it at work.

### A need comes first
No field began with a plan. Someone had a problem, and there was research that could help.

| Field | The problem | What it used |
|---|---|---|
| **Work and organisations** | Choosing soldiers and workers | Tests, learning |
| **Health** | Long illnesses that come from habits | Learning, beliefs, stress |
| **Law (forensic)** | Witnesses who are sure, and wrong | Memory, social pressure |
| **Community** | Far too few helpers | Support, prevention |

One date to remember: in 1917, during the First World War, the US Army tested more than a million men with the **Army Alpha** and **Army Beta** tests. It was the first time that tests were used on a large scale to choose people.

### The younger fields
| Field | The problem | What it used |
|---|---|---|
| **Environment** | Crowded cities, dirty air, disasters | Perception, stress |
| **Sport** | Doing one's best under pressure | Arousal, attention |
| **Positive psychology** | A science that knew only illness | Wellbeing, strengths |
| **Cyberpsychology** | Life moving online | Social and child psychology |

### The family tree
Five branches hold nearly all the fields. Tap each to see who sits on it.

:::widget flow
{
  "title": "The applied fields as a family tree",
  "layout": "tree",
  "nodes": [
    { "id": "ap", "label": "Applied psychology", "detail": "Theory, research and methods used to solve real problems." },
    { "id": "h", "label": "Health and wellbeing", "parent": "ap", "detail": "Health, positive, community and clinical psychology." },
    { "id": "w", "label": "Work and learning", "parent": "ap", "detail": "Organisational, educational and school, counselling and career psychology." },
    { "id": "s", "label": "Society and law", "parent": "ap", "detail": "Forensic, peace, political and cultural psychology; gender, poverty, disability and migration." },
    { "id": "e", "label": "Environments and performance", "parent": "ap", "detail": "Environmental, sports, military, traffic and aviation psychology." },
    { "id": "d", "label": "Digital life", "parent": "ap", "detail": "Cyberpsychology, digital learning and AI in psychology." }
  ],
  "caption": "Most university electives sit on one of these five branches."
}
:::

### Which field does the job belong to?
Look at the problem to be solved, not at the building where the person works.

:::widget sort
{
  "prompt": "Which applied field does each job belong to?",
  "buckets": ["Health", "Organisational", "Forensic", "Community"],
  "items": [
    { "text": "Helping a cancer patient in Mumbai cope with chemotherapy side effects", "bucket": 0 },
    { "text": "Designing a fair interview process for a bank's probationary officers", "bucket": 1 },
    { "text": "Assessing whether an accused man could understand the nature of his act", "bucket": 2 },
    { "text": "Training village volunteers in Mehsana to support people in distress", "bucket": 3 },
    { "text": "Running a smoking-cessation programme in a hospital", "bucket": 0 },
    { "text": "Testing whether a police lineup procedure leads to fewer false identifications", "bucket": 2 }
  ]
}
:::

### Scientist, practitioner, or both?
Should a psychologist do research or see people? At a meeting in **Boulder** in 1949, American psychologists answered: both. This is the [[scientist-practitioner = a psychologist trained both to do research and to use it with people]] model.

In 1973, a meeting in **Vail** accepted a second way: training mainly for practice, with research to read and use. It is the **practitioner-scholar** model, and the **PsyD** degree grew from it.

You can be both in a small clinic too. Follow the loop.

:::widget flow
{"title": "The scientist-practitioner loop", "layout": "cycle", "nodes": [{"id": "p", "label": "Practice raises a question", "detail": "A clinic notices that many clients drop out after the first session."}, {"id": "e", "label": "Check the evidence", "detail": "What does research say about dropout and how to reduce it?"}, {"id": "r", "label": "Study it locally", "detail": "Track dropout before and after adding a short call the day before the second session."}, {"id": "c", "label": "Change practice", "detail": "If the call helps, make it routine, and keep measuring."}], "edgeLabels": {"p>e": "ask", "e>r": "test", "r>c": "apply", "c>p": "new questions"}, "caption": "Boulder asked clinicians to be both scientists and practitioners. Vail later accepted practice-focused training as well."}
:::

This is what [[evidence-based = guided by the best research, by experience and by what the person wants]] practice means in daily life.

### Who may practise what in India
:::safety Know what you are allowed to call yourself
- **Clinical psychologists** must be registered with the **Rehabilitation Council of India**, the RCI. The RCI Act of 1992 says so, and the Mental Healthcare Act of 2017 builds on it.
- **Other psychologists**, such as counselling, school, sports and organisational psychologists, had no licence of their own for a long time. A law of 2021 on allied and healthcare professions now covers part of this work. Its registers are still being built.
- A student or an intern works **under supervision** and says so.
:::

Whatever the title, four things always hold: do only what you are trained for, ask for consent, protect what you are told, and say honestly what you do not know. [[Who may do what -> ethics-law/2.6]] has the details.

### Who is my client?
In a therapy room this is clear. In applied work it often is not. A court asks for a report on a man: the court is the client, not the man. A company pays you to talk with a worker. A coach wants to know why his player cries.

So ask three questions before you begin, and tell the person the answers. Who asked for this? Who will read it? What stays between us?

### Where these topics meet you
University papers often have a unit called “Emerging Areas”. It has five clusters, and all of them are in this topic:
1. Gender, poverty, disability and migration.
2. Peace and the resolution of conflict.
3. Wellbeing, strengths, resilience and growth after trauma.
4. Health behaviour, long illness, and the link between mind and immune system.
5. Digital learning, online behaviour, and how parents guide it (**parental mediation**).

:::deeper Which Indian universities teach what?
Courses change, so check the present syllabus. In recent years:
- **Delhi**: community mental health, behavioural medicine, criminal psychology, rehabilitation, biofeedback
- **IGNOU**: clinical, counselling and organisational streams, applied positive psychology
- **Calcutta** and **Mumbai**: positive psychology, organisations, counselling, forensic or community topics
- **Jamia Millia Islamia**: organisations, media, trauma, political and peace psychology
- **Central University of Punjab**: health psychology as a core paper
:::

:::recall
1. Define applied psychology. || The use of psychological theory, research and methods to solve practical problems.
2. What did the Boulder conference (1949) agree? || Clinical psychologists should be trained as scientist-practitioners.
3. What did the Vail conference (1973) lead to? || The practitioner-scholar model and the PsyD degree.
4. Name the topic clusters in the "Emerging Areas" unit. || Gender, poverty, disability, migration; peace and conflict resolution; wellbeing, strengths, resilience, PTG; health behaviour and PNI; digital learning, online behaviour, parental mediation.
5. Which body registers clinical psychologists in India? || The Rehabilitation Council of India.
:::

:::mcq
Q: The PsyD degree grew out of which model of training?
- Scientist-practitioner (Boulder)
- *Practitioner-scholar (Vail)
- Medical model
- Apprenticeship model
> The PsyD grew from Vail's practitioner-scholar model. The scientist-practitioner model of Boulder goes with the research degree. The medical model is a view of illness. The apprenticeship model means learning by working beside a master.

Q: The first large-scale use of psychological tests for selection was:
- The Hawthorne studies
- The Boulder conference
- The Binet-Simon scale in schools
- *Army Alpha and Beta tests in 1917
> The Army Alpha and Beta tests of 1917 were given to more than a million men. The Hawthorne studies looked at output in a factory. The Boulder conference was about training. The Binet-Simon scale in schools came earlier, but it was used child by child.
:::

## 1.2 Health psychology: why health is behaviour [core][starting]
A tablet works only if it is swallowed. A test finds a cancer only if the woman comes. Between medicine and health stands behaviour, and that is where this field begins.

[[Health psychology = the study of how thoughts, behaviour and social life affect health and illness]] has four aims: help people stay healthy, prevent illness, make care better, and advise those who make the rules.

### One illness, two stories
:::example The same diagnosis, two stories
Two men aged 50 are diagnosed with type 2 diabetes in Ahmedabad. Rakesh believes it is his fate, has no one to cook healthy food, works night shifts and skips follow-ups. Imran's wife joins him at the clinic, he believes small changes help, walks every evening and checks his sugar. Same disease, very different outcomes, explained by psychological and social factors.
:::

For a long time doctors looked only at the body. This is the **biomedical model**: disease is a fault in the machine. It works well for a broken bone. It cannot explain Rakesh and Imran.

### Engel's wider view
In 1977 the psychiatrist George Engel proposed the [[biopsychosocial model = the view that health and illness come from body, mind and social life together]]. Compare the two.

:::widget compare
{"title": "Biomedical or biopsychosocial?", "a": {"label": "Biomedical model", "points": ["Disease is a fault in the body", "Mind and body are separate", "The doctor treats the organ", "Cannot explain why two people with the same disease fare differently"], "summary": "Powerful for infections and fractures, weak for chronic illness, pain and recovery."}, "b": {"label": "Biopsychosocial model", "points": ["Biology, psychology and social life all matter", "They interact over time", "The clinician treats the person in context", "Explains differences in coping, adherence and outcome"], "summary": "Engel's model is the basis of health psychology: beliefs, stress, support and poverty change how illness goes."}}
:::

### The three rings
Tap each ring and think of Rakesh.

:::widget layers
{
  "title": "The biopsychosocial model",
  "shape": "rings",
  "layers": [
    { "label": "Biological", "detail": "Genes, blood sugar, blood pressure, infection, the 'thin-fat' body type common in India." },
    { "label": "Psychological", "detail": "Beliefs about the illness, mood, coping, self-efficacy, habits." },
    { "label": "Social", "detail": "Family meals, work shifts, income, access to clinics, stigma, culture." }
  ],
  "caption": "Engel's model: each ring shapes the others. The same diagnosis can follow very different paths."
}
:::

The rings push each other. Night shifts (social) bring poor sleep (biological), tiredness brings hopelessness (psychological), and so he skips the visit.

### Why this matters so much in India
About 6 in 10 deaths in India now come from [[non-communicable diseases = illnesses that do not pass from person to person, such as heart disease, stroke, diabetes and cancer]]. Habits feed them: tobacco, food, sitting, alcohol, stress.

Two numbers show the size of it. More than 1 in 4 adults used tobacco when it was last counted nationally, in 2016 to 2017. And a large study published in 2023 estimated more than **10 crore** people with diabetes. No hospital can cure this alone.

### Model 1: the Health Belief Model
In the 1950s the US health service offered free tests for tuberculosis, and few people came. Psychologists asked why. Their answer became the **Health Belief Model**. A person acts when these beliefs line up:

- **Perceived susceptibility**: could it happen to me?
- **Perceived severity**: how bad would it be?
- **Perceived benefits**: would acting help?
- **Perceived barriers**: what stands in the way?
- **Cues to action**: what gives me the push today?
- **Self-efficacy**, added later: can I do it?

Try it on yourself. When did you last see a dentist, and which of the six kept you away?

:::widget flow
{
  "title": "Health Belief Model: what tips a person into action",
  "layout": "tree",
  "nodes": [
    { "id": "act", "label": "Likelihood of acting", "detail": "For example, going for a mammogram or a TB test." },
    { "id": "threat", "label": "Perceived threat", "parent": "act", "detail": "Built from perceived susceptibility (could it happen to me?) and severity (how bad would it be?)." },
    { "id": "bal", "label": "Benefits minus barriers", "parent": "act", "detail": "Will acting help, and what stands in the way: cost, distance, lost wages, embarrassment? Barriers are often the strongest predictor." },
    { "id": "eff", "label": "Self-efficacy", "parent": "act", "detail": "Can I actually do it?" },
    { "id": "cue", "label": "Cues to action", "parent": "act", "detail": "An SMS reminder, an ASHA visit, a relative's diagnosis." }
  ],
  "caption": "Interventions work best when they target the weakest branch for that community."
}
:::

### Use it in a village
Women do not come back for the second visit. Which belief is the weak one?

:::widget decide
{
  "scene": "A primary health centre in rural Rajasthan finds that few women return for their second cervical cancer screening visit, though the test is free. Interviews show women fear the result, need their husband's permission and must give up a day's wages.",
  "ask": "Using the Health Belief Model, which change is most likely to raise attendance?",
  "choices": [
    { "label": "Put up posters about how serious cervical cancer is", "verdict": "ok", "outcome": "Fear rises a little, but attendance barely changes.", "why": "Severity is already understood; the main problem is barriers." },
    { "label": "Reduce barriers: hold screening camps in the village on market day, involve husbands and ASHAs, and offer same-day results with clear next steps", "verdict": "best", "outcome": "Return visits rise sharply.", "why": "Perceived barriers are often the strongest HBM predictor, and the cue to action through ASHAs helps." },
    { "label": "Fine women who miss appointments", "verdict": "harm", "outcome": "Trust collapses and women stop coming at all.", "why": "Punishment adds barriers and damages the relationship with the health system." }
  ]
}
:::

Posters that frighten are the usual answer, and mostly the wrong one. Across many studies **barriers** and **benefits** count most.

### Model 2: the Theory of Planned Behaviour
Icek Ajzen started closer to the act. What you do depends first on what you **intend**. And what you intend depends on three things.

:::widget flow
{
  "title": "Theory of Planned Behaviour",
  "layout": "tree",
  "nodes": [
    { "id": "beh", "label": "Behaviour", "detail": "Actually walking 30 minutes a day." },
    { "id": "int", "label": "Intention", "parent": "beh", "detail": "The closest predictor: “I plan to walk every evening.”" },
    { "id": "att", "label": "Attitude", "parent": "int", "detail": "Walking is good and pleasant (or not)." },
    { "id": "sn", "label": "Subjective norm", "parent": "int", "detail": "My family and doctor think I should." },
    { "id": "pbc", "label": "Perceived behavioural control", "parent": "beh", "detail": "How easy it feels. It shapes intention and also predicts behaviour directly." }
  ],
  "caption": "The gap between intention and behaviour is real; plans of the form “if it is 7 pm, I will walk” help close it."
}
:::

- **Attitude**: is it good or pleasant for me?
- **Subjective norm**: what do people who matter to me think?
- **Perceived behavioural control**: how easy is it? This one also works on behaviour directly.

### “I meant to”
We all know the gap between plan and act. It is called the [[intention-behaviour gap = the distance between what people plan to do and what they really do]]. Even a clear change of intention changes behaviour only a little.

What helps is a plan with a time and a place: “**If** it is 7 in the evening, **then** I put on my shoes and walk to the temple and back.” Write such a sentence with your patient, in the patient's own words. These plans are called **implementation intentions**.

### Model 3: stages of change
James Prochaska and Carlo DiClemente studied people who had stopped smoking. They saw a path with five steps. The full name is the **transtheoretical model**.

:::widget flow
{
  "title": "Stages of change, with relapse",
  "layout": "cycle",
  "nodes": [
    { "id": "pc", "label": "Precontemplation", "detail": "Not considering change. Help: information, raising awareness, no pressure." },
    { "id": "c", "label": "Contemplation", "detail": "Ambivalent. Help: weigh pros and cons, explore values." },
    { "id": "p", "label": "Preparation", "detail": "Planning soon. Help: a concrete plan, removing obstacles." },
    { "id": "a", "label": "Action", "detail": "Changing now. Help: skills, support, rewards." },
    { "id": "m", "label": "Maintenance", "detail": "Keeping it up. Help: relapse prevention, coping with triggers." },
    { "id": "r", "label": "Relapse", "detail": "Common and expected. People usually re-enter at contemplation or preparation, wiser than before." }
  ],
  "caption": "Most people cycle more than once before change lasts."
}
:::

1. **Precontemplation**: “I have no problem.”
2. **Contemplation**: “Maybe I should.” Part of me wants to, part of me does not.
3. **Preparation**: “After Diwali. I have thrown away my lighter.”
4. **Action**: doing it now.
5. **Maintenance**: keeping it up.

[[Relapse = going back to the old behaviour after a change]] is common. It is part of the path, not the end of it.

### Which stage is it?
Give help that fits the stage. A diet chart is useless to someone who sees no problem.

:::widget sort
{
  "prompt": "Which stage of change is each person in?",
  "buckets": ["Precontemplation", "Contemplation", "Preparation", "Action or maintenance"],
  "items": [
    { "text": "“Gutkha is harmless; my grandfather chewed it all his life.”", "bucket": 0 },
    { "text": "“I know I should stop drinking, but it helps me relax.”", "bucket": 1 },
    { "text": "“I've told my family I'm quitting smoking on the 1st and I've thrown away my lighters.”", "bucket": 2 },
    { "text": "“I've walked 30 minutes every day for four months now.”", "bucket": 3 },
    { "text": "“My weight isn't a problem; doctors exaggerate.”", "bucket": 0 },
    { "text": "“I stopped sugar in my tea last month and I'm reading labels.”", "bucket": 3 }
  ]
}
:::

For the way to talk with someone who is in two minds, see [[motivational interviewing -> therapies/2.3]].

:::safety Stopping alcohol suddenly can be dangerous
Someone who drinks heavily every day should not stop from one day to the next alone. Shaking, sweating, fits or confusion need a hospital at once. Send the person to a doctor **before** they stop. More in [[alcohol withdrawal -> substance/2.2]].
:::

:::deeper How good are the three models?
- The planned behaviour model explains about 39% of the differences in intention and about 27% in behaviour.
- The stages are popular, but the borders between them are drawn by hand. Help matched to the stage has not clearly beaten other help.
- Newer models look at what comes after the intention. **COM-B** is easy to remember: a **b**ehaviour needs **c**apability, **o**pportunity and **m**otivation. Ask which of the three is missing. Someone who cannot, someone who has no chance to, and someone who does not want to need different help.
:::

:::recall
1. Name the three parts of Engel's model. || Biological, psychological and social.
2. List the six HBM components. || Perceived susceptibility, severity, benefits, barriers, cues to action, self-efficacy.
3. What three factors predict intention in the TPB? || Attitude, subjective norm and perceived behavioural control.
4. Name the five stages of change. || Precontemplation, contemplation, preparation, action, maintenance.
5. What is the intention-behaviour gap? || People often fail to act on intentions; changing intention changes behaviour less than expected.
:::

:::mcq
Q: In the TPB, which factor predicts behaviour both through intention and directly?
- *Perceived behavioural control
- Attitude towards the behaviour
- Subjective norm
- Perceived severity of harm
> Perceived behavioural control works through intention and also directly, because it partly shows how much control there really is. Attitude and subjective norm work only through intention. Perceived severity belongs to the Health Belief Model.

Q: A man says, "I'll start exercising next month; I've bought shoes and joined a gym." His stage is:
- Contemplation
- Action
- *Preparation
- Maintenance
> He has a date and has taken the first steps: preparation. In contemplation he would still be weighing it up. In action he would already be exercising. Maintenance comes after months of doing it.
:::

## 1.3 Positive psychology: what makes life go well [core][starting]
Health is more than not being ill. In the same way, a good life is more than the absence of misery. For a long time psychology knew a great deal about sadness and little about joy.

### A new question
In 1998 Martin Seligman became president of the American Psychological Association. He said that psychology had learnt to repair damage and had forgotten to ask what makes life worth living. With Mihaly Csikszentmihalyi he gave the answer a name: [[positive psychology = the scientific study of what makes people, families and communities do well]].

It stands on three pillars:
1. **Positive experiences**: joy, hope, being absorbed in something.
2. **Positive traits**: strengths such as courage and kindness.
3. **Positive institutions**: families, schools and workplaces where people can grow.

It does not say “always be cheerful”. Its critics are heard in [[resilience and its critics -> applied/2.2]].

### Feeling good and living well
Rukmini, 58, nurses her husband after his stroke. She is often tired, and seldom “happy”. Yet she says, “My life is right.” There are two kinds of wellbeing here.

:::widget compare
{"title": "Two kinds of wellbeing", "a": {"label": "Hedonic: feeling good", "points": ["High life satisfaction", "Frequent positive feelings", "Few negative feelings", "Measured by questions like 'How satisfied are you with your life?'"], "summary": "Diener's subjective wellbeing: how good your life feels to you."}, "b": {"label": "Eudaimonic: living well", "points": ["Self-acceptance and growth", "Purpose in life", "Autonomy and mastery", "Positive relations with others"], "summary": "Ryff's psychological wellbeing: whether you are living in line with your potential and values. A meaningful life can include hard days."}}
:::

- [[Hedonic = to do with pleasure and feeling good]] wellbeing is **feeling good**.
- [[Eudaimonic = to do with living well, with meaning and growth]] wellbeing is **living well**. The word comes from Aristotle.

### How each kind is measured
**Ed Diener** studied the first kind and called it **subjective wellbeing**. It has three parts: being satisfied with life, often feeling good, and seldom feeling bad. His **Satisfaction With Life Scale** has five questions.

**Carol Ryff** studied the second kind, **psychological wellbeing**. It has six sides:
- self-acceptance
- positive relations with others
- autonomy, deciding for oneself
- environmental mastery, managing daily life
- purpose in life
- personal growth

### PERMA: five building blocks
In 2011 Seligman put five building blocks together. The first letters make **PERMA**. Which of the five is strongest in your life now?

:::widget layers
{"title": "PERMA: five building blocks of wellbeing", "shape": "stack", "layers": [{"label": "P: Positive emotion", "detail": "Joy, gratitude, hope. Feeling good in the present."}, {"label": "E: Engagement", "detail": "Absorption and flow in what you are doing."}, {"label": "R: Relationships", "detail": "Warm, supportive ties. Often the strongest single predictor of wellbeing."}, {"label": "M: Meaning", "detail": "Belonging to and serving something bigger than yourself."}, {"label": "A: Accomplishment", "detail": "Achievement and mastery pursued for their own sake."}], "caption": "Each element is pursued for itself and can be measured separately."}
:::

**Flow** belongs to the E. It is the state in which you are so absorbed that you forget the time. [[Flow and curiosity -> motivation-emotion/2.3]] explains when it comes. An earlier version spoke of three lives: the pleasant, the engaged and the meaningful life.

### Twenty-four strengths
A diagnosis manual lists what can go wrong. Christopher Peterson and Seligman wanted a list of what can be right. They read the great traditions, Hindu, Buddhist, Confucian, Greek and others, and found **six virtues** that nearly all of them praise. Under these stand **24 character strengths**. The list is called the **VIA classification**.

:::widget flow
{
  "title": "The VIA classification: six virtues",
  "layout": "tree",
  "nodes": [
    { "id": "v", "label": "Character", "detail": "24 strengths grouped under six virtues found across many traditions." },
    { "id": "w", "label": "Wisdom and knowledge", "parent": "v", "detail": "Creativity, curiosity, judgement, love of learning, perspective." },
    { "id": "c", "label": "Courage", "parent": "v", "detail": "Bravery, perseverance, honesty, zest." },
    { "id": "h", "label": "Humanity", "parent": "v", "detail": "Love, kindness, social intelligence." },
    { "id": "j", "label": "Justice", "parent": "v", "detail": "Teamwork, fairness, leadership." },
    { "id": "t", "label": "Temperance", "parent": "v", "detail": "Forgiveness, humility, prudence, self-regulation." },
    { "id": "tr", "label": "Transcendence", "parent": "v", "detail": "Appreciation of beauty, gratitude, hope, humour, spirituality." }
  ],
  "caption": "Your top few are your signature strengths."
}
:::

### Which virtue is it?
:::widget sort
{
  "prompt": "Which virtue does each strength belong to in the VIA classification?",
  "buckets": ["Wisdom", "Courage", "Humanity", "Transcendence"],
  "items": [
    { "text": "Curiosity", "bucket": 0 },
    { "text": "Perseverance", "bucket": 1 },
    { "text": "Kindness", "bucket": 2 },
    { "text": "Gratitude", "bucket": 3 },
    { "text": "Zest", "bucket": 1 },
    { "text": "Perspective", "bucket": 0 }
  ]
}
:::

The strengths that are most “you” are your [[signature strengths = the few strengths that are most typical of a person]]. Ask a patient: “What do people come to you for?” The answer is often the first good thing they have said about themselves in weeks.

### Why joy is useful
Fear makes the world narrow: you see only the snake. What is joy for? Barbara Fredrickson's **broaden-and-build theory** says that it does the opposite. It opens the mind (broaden). And in this open state we make friends, learn and try things that stay with us (build).

:::widget flow
{
  "title": "Broaden and build: an upward spiral",
  "layout": "cycle",
  "nodes": [
    { "id": "pe", "label": "Positive emotion", "detail": "Joy after a good conversation with a friend." },
    { "id": "br", "label": "Broadened thinking", "detail": "More open, creative and flexible attention." },
    { "id": "bu", "label": "Built resources", "detail": "New friendships, skills, ideas and resilience." },
    { "id": "wb", "label": "Better coping and wellbeing", "detail": "Resources make it easier to handle the next stress, which brings more positive emotion." }
  ],
  "caption": "Fredrickson's idea: positive emotions are not just pleasant; over time they build lasting resources."
}
:::

### Small exercises
Some short exercises have been tested in trials:
- **Three good things**: each night write down three things that went well, and why.
- **Gratitude visit**: write a letter to someone you never thanked, and read it to them.
- **A strength in a new way**: use one of your own each day.
- **Best possible self**: describe your life as it could go well.
- **Acts of kindness**.

They raise wellbeing a little. In the better studies the effect is smaller. They are an addition, not a treatment.

:::safety Not instead of treatment
Do not ask a person with serious depression to “write three good things” and leave it at that. She may feel even more of a failure. Assess mood and [[ask about suicide -> suicide/2.1]] first.
:::

### Is India unhappy?
Every year a report ranks countries by how people rate their own lives. Guess where India stood in 2026.

:::widget guess
{
  "prompt": "In the 2026 World Happiness Report (based on people's ratings of their own lives), where did India rank out of about 147 countries?",
  "min": 1,
  "max": 147,
  "unit": "th",
  "answer": [110, 122],
  "reveal": "116th. India moved up two places from 118th in 2025, but remained in the lower part of the table; Finland was first for the ninth year running. The ranking reflects average life evaluations from Gallup surveys, which critics say may not capture Indian ideas of wellbeing such as contentment and family harmony.",
  "clinician": "People place their life on a ladder from 0 to 10, and three years are averaged. Income, support, health, freedom, generosity and corruption help to explain the differences. In India people argue about who was asked, how the question was translated and whether people judge themselves in the same way everywhere."
}
:::

In Indian thought the good life has other names: **santosha**, contentment, and **ananda**, a deep joy that needs no reason. Duty and harmony at home count for much. A scale made elsewhere may miss this.

:::deeper Money, happiness and the two scales of health
**Does money help?** One famous study said: only up to a point. A later one found no such point. Then the two teams worked together. Their answer: for most people happiness goes on rising with income. Only among the least happy does it stop at some level.

**Two scales.** Corey Keyes showed that illness and wellbeing are not two ends of one line. A person may have bipolar disorder that is well treated and be **flourishing**. Another has no diagnosis and is **languishing**, empty and going nowhere.
:::

:::recall
1. Name the three pillars of positive psychology. || Positive subjective experiences, positive individual traits, positive institutions.
2. What are Diener's three components of subjective wellbeing? || High life satisfaction, frequent positive affect, infrequent negative affect.
3. Name Ryff's six dimensions. || Self-acceptance, positive relations, autonomy, environmental mastery, purpose in life, personal growth.
4. What does PERMA stand for? || Positive emotion, engagement, relationships, meaning, accomplishment.
5. How many virtues and strengths are in the VIA classification? || Six virtues, 24 strengths.
6. What does broaden-and-build theory say? || Positive emotions broaden thinking and, over time, build lasting resources.
:::

:::mcq
Q: Purpose in life and personal growth belong to:
- *Ryff's psychological wellbeing
- Diener's subjective wellbeing
- The hedonic tradition
- Broaden-and-build theory
> Purpose and growth are two of the six sides of Ryff's psychological wellbeing. Diener's subjective wellbeing is about satisfaction and feelings, and so is the hedonic tradition. Broaden-and-build theory is about what positive emotions do.

Q: In the VIA classification, gratitude and hope fall under the virtue of:
- Humanity
- Justice
- *Transcendence
- Temperance
> Gratitude and hope connect us to something larger: transcendence. Humanity holds love and kindness, justice holds fairness and leadership, and temperance holds forgiveness and self-control.
:::

## 1.4 Work and organisations: motivation and leadership at work [core][starting]
Most adults spend more waking hours at work than with their family. Work can give pride, friends and a purpose. It can also make a person ill. When you take a history, one question often opens the door: “What is a normal day at work like?”

[[Industrial-organisational psychology = the study of people at work: choosing, training, motivating and leading them]] is the long name of this field.

### From stopwatch to attention
- **Frederick Taylor** timed every movement of workers and paid by the piece. This was **scientific management**. Output rose, and people felt like parts of a machine.
- **Hugo Münsterberg** used psychology to choose tram drivers. He is often called the father of industrial psychology.
- **The Hawthorne studies** began in 1924 in a factory near Chicago. Better light, worse light, more breaks: output went up nearly every time. **Elton Mayo** read it like this: people worked better because someone took an interest in them, and because of their group.

This began the **human relations** movement. Later people went back to the old numbers and found the effect smaller than the legend. The effect of being watched is still called the [[Hawthorne effect = a change in behaviour that comes from knowing that one is being observed]].

:::widget timeline
{"prompt": "Put these milestones in the psychology of work in order, earliest first.", "events": [{"label": "Taylor's scientific management times tasks and pays by output", "when": "1911"}, {"label": "Münsterberg applies psychology to selecting tram drivers", "when": "1913"}, {"label": "The Hawthorne studies begin, leading to the human relations movement", "when": "1924"}, {"label": "Maslow's hierarchy of needs", "when": "1943"}, {"label": "Herzberg's hygiene factors and motivators", "when": "1959"}, {"label": "Adams' equity theory", "when": "1963"}, {"label": "Hackman and Oldham's job characteristics model", "when": "1976"}], "why": "The field moved from treating workers as parts of a machine, to noticing their social needs, to designing jobs that are meaningful in themselves."}
:::

### What satisfies, and what only stops complaints
Frederick Herzberg asked workers about good and bad times. He found two separate lists.

{lists}
| Hygiene factors | Motivators |
|---|---|
| Pay | Achievement |
| Company rules | Recognition |
| Supervision | The work itself |
| Working conditions | Responsibility, advancement |

Clean water stops you from falling ill, but it does not make you strong. So it is with **hygiene factors**: when they are bad, people complain. When they are good, people are only “not unhappy”. **Motivators** make people want to work.

:::widget sort
{
  "prompt": "Herzberg: hygiene factor or motivator?",
  "buckets": ["Hygiene factor", "Motivator"],
  "items": [
    { "text": "A fair salary in line with the market", "bucket": 0 },
    { "text": "Being given responsibility for a whole project", "bucket": 1 },
    { "text": "A clean, air-conditioned office", "bucket": 0 },
    { "text": "Recognition for a job well done in front of the team", "bucket": 1 },
    { "text": "Clear company leave policy", "bucket": 0 },
    { "text": "Interesting, challenging work itself", "bucket": 1 }
  ]
}
:::

### Three questions before we try: Vroom
Victor Vroom said that a worker silently asks three questions:
- **Expectancy**: if I try, will I manage it?
- **Instrumentality**: if I manage it, will I get the reward?
- **Valence**: do I want this reward?

Motivation is the three **multiplied**. Work through it with numbers.

:::widget worked
{"title": "Vroom's expectancy theory with numbers", "steps": [{"q": "Motivation is expectancy times instrumentality times valence. What do the three mean?", "a": "Expectancy: will my effort lead to good performance? Instrumentality: will good performance lead to the reward? Valence: do I value that reward? Each is rated from 0 to 1."}, {"q": "Priya believes extra effort will raise her sales (expectancy 0.8), but bonuses are often not paid (instrumentality 0.5). She values the bonus highly (valence 0.9). Her motivation?", "a": "0.8 times 0.5 times 0.9 gives 0.36."}, {"q": "Arun is sure effort pays and bonuses are always paid (0.9 and 0.9), but he cares little for money (valence 0.2). His motivation?", "a": "0.9 times 0.9 times 0.2 gives about 0.16, lower than Priya's."}, {"q": "What happens if any one term is zero?", "a": "Motivation becomes zero, because the terms multiply. If people believe rewards are never paid, no amount of skill or desire will motivate them."}], "yourTurn": [{"q": "As a manager, which term would you fix first for Priya?", "a": "Instrumentality: make sure bonuses are paid reliably and transparently. That alone raises her score to 0.8 times 0.9 times 0.9, about 0.65."}]}
:::

You know this shape already: wanting multiplied by expecting, as in [[Rotter's formula -> personality-theories/2.5]].

### Fairness and goals
**Adams' equity theory**: we compare. I look at what I give and what I get, and then at what you give and get. If it is unfair, I feel tension. I work less, ask for more, or leave. Later research adds that people can accept a bad result if the **way** to it was fair and they were treated with respect.

**Locke and Latham's goal-setting**: clear, hard goals with feedback bring more than “do your best”. This is one of the best supported findings about work. Two warnings: a new and difficult task first needs a goal to **learn**. And hard goals can tempt people to cheat.

**Maslow** and **McClelland** are used at work too: needs in an order, and the motives of achievement, belonging and power. [[Social motives -> motivation-emotion/2.2]] has more.

### Building a better job
Can the job itself motivate? J. Richard Hackman and Greg Oldham named five features.

:::mnemonic Job characteristics: "SITAF"
**S**kill variety, **I**dentity of the task, **T**ask significance, **A**utonomy, **F**eedback. Autonomy and feedback weigh most in the motivating potential score.
:::

:::widget flow
{
  "title": "Hackman and Oldham's job characteristics model",
  "layout": "chain",
  "nodes": [
    { "id": "core", "label": "Core job features", "detail": "Skill variety, task identity, task significance, autonomy, feedback." },
    { "id": "psy", "label": "Critical psychological states", "detail": "Work feels meaningful; I feel responsible for outcomes; I know how I am doing." },
    { "id": "out", "label": "Outcomes", "detail": "Higher intrinsic motivation, satisfaction and quality of work; lower absence and turnover." }
  ],
  "edgeLabels": { "core>psy": "create", "psy>out": "lead to" },
  "caption": "Growth-need strength moderates the chain: people who want growth respond most to enriched jobs."
}
:::

Compare two workers. One sticks a label on bottles all day. The other bakes bread from flour to loaf, sells it and hears “very good today”. Which features does the first one miss?

### Who is a good leader?
The answer changed five times. Go along the chain.

:::widget flow
{
  "title": "How leadership theories developed",
  "layout": "chain",
  "nodes": [
    { "id": "t", "label": "Trait", "detail": "Leaders are born with special qualities. Only modest support." },
    { "id": "b", "label": "Behavioural", "detail": "What leaders do: initiating structure and consideration; the Managerial Grid." },
    { "id": "c", "label": "Contingency", "detail": "The best style depends on the situation: Fiedler, situational leadership, path-goal." },
    { "id": "tf", "label": "Transformational", "detail": "Inspiring followers beyond self-interest through the four I's." },
    { "id": "in", "label": "Indian models", "detail": "The nurturant-task leader: care contingent on performance, moving to participation." }
  ],
  "caption": "Each stage added something the earlier one missed, from who leaders are to what they do, when, and why followers commit."
}
:::

- **Trait**: leaders are a special kind of person. The support is modest.
- **Behaviour**: leaders **do** something. The Ohio State studies found two things: **initiating structure**, which organises the task, and **consideration**, which cares for people. The Michigan studies said nearly the same: **job-centred** or **employee-centred**. Blake and Mouton's grid crosses the two, and the best style is high on both.
- **Contingency**: it depends on the situation.

### It depends: three contingency models
- **Fiedler**: task leaders do best when things are very easy or very hard for the leader. Leaders who care for relations do best in between.
- **Hersey and Blanchard**: fit the style to the follower. Four styles: **telling, selling, participating, delegating**.
- **House's path-goal theory**: the leader clears the path to the goal, by directing, supporting, asking for views or setting high aims.

:::widget decide
{
  "scene": "Neha has just been promoted to lead a team of six new graduates at an IT company in Pune. They are eager but inexperienced, and a client deadline is close.",
  "ask": "According to situational leadership, which style should she start with?",
  "choices": [
    { "label": "Delegating: give them the goal and let them decide how", "verdict": "harm", "outcome": "The team flounders and misses the deadline.", "why": "Delegating suits able and willing followers; these graduates lack the skills yet." },
    { "label": "Telling, moving to selling: give clear instructions and close supervision, explaining why, then coach as skills grow", "verdict": "best", "outcome": "The deadline is met, and within months she shifts to a more participative style.", "why": "Low-ability, high-willingness followers need direction with explanation; style should change as readiness grows." },
    { "label": "Participating: hold long meetings to reach consensus on every step", "verdict": "ok", "outcome": "Morale is good but progress is slow.", "why": "Participation suits followers with ability but low confidence; these need more direction first." }
  ]
}
:::

### Leaders who change people
James MacGregor Burns and Bernard Bass separated two kinds. A [[transactional = working by exchange: I reward you for what you deliver]] leader makes a deal. A [[transformational = inspiring people to go beyond their own interest]] leader changes what people want. He or she does it through the **four I's**:
- **Idealised influence**: lives what he says.
- **Inspirational motivation**: shows a goal worth working for.
- **Intellectual stimulation**: invites new ways of seeing old problems.
- **Individualised consideration**: sees each person.

Good leaders usually do both. The worst is the leader who does nothing.

From India comes J. B. P. Sinha's **nurturant-task leader**: warm like an elder, and the warmth goes with work well done. It fits places where people expect a leader to care and to guide, though many young workers now want more say. [[Leadership in groups -> social/2.5]] goes further.

:::recall
1. Who is often called the father of industrial psychology? || Hugo Münsterberg.
2. What did the Hawthorne studies suggest? || Output rose with attention and group norms, launching the human relations movement.
3. In Herzberg's theory, which factors create satisfaction? || Motivators: achievement, recognition, the work itself, responsibility, advancement.
4. Name the five core job characteristics. || Skill variety, task identity, task significance, autonomy, feedback.
5. What are the four I's of transformational leadership? || Idealised influence, inspirational motivation, intellectual stimulation, individualised consideration.
6. Name Hersey and Blanchard's four styles. || Telling, selling, participating, delegating.
:::

:::mcq
Q: A worker learns that a colleague with the same job and output earns much more, and starts doing less. This best fits:
- Herzberg's two-factor theory
- Maslow's hierarchy
- Goal-setting theory
- *Adams' equity theory
> She compares what she gives and gets with a colleague and finds it unfair: Adams' equity theory. Herzberg's two-factor theory separates hygiene factors from motivators. Maslow's hierarchy is about needs in an order. Goal-setting theory is about clear, hard goals.

Q: The Ohio State leadership studies identified which two dimensions?
- Task and relationship motivation
- *Initiating structure and consideration
- Transformational and transactional
- Telling and delegating
> Ohio State found initiating structure and consideration. Task and relationship motivation is Fiedler's pair. Transformational and transactional come from Burns and Bass. Telling and delegating are two of Hersey and Blanchard's four styles.
:::

## 1.5 Level check · Starting [core][starting]
Score 80% or more to open the Beginner level.

:::mcq
Q: The scientist-practitioner model was agreed at:
- *Boulder, 1949
- Vail, 1973
- Swampscott, 1965
- Hawthorne, 1924
> Boulder, 1949, agreed on both science and practice. Vail, 1973, accepted training mainly for practice. Swampscott, 1965, is where community psychology began. Hawthorne, 1924, was a factory study.

Q: Engel's biopsychosocial model was proposed as an alternative to:
- The Health Belief Model
- Positive psychology
- *The biomedical model
- Scientific management
> Engel answered the biomedical model, in which illness is only a bodily fault. The Health Belief Model and positive psychology are not views he argued against. Scientific management belongs to factories.

Q: The HBM was first developed to explain low uptake of:
- Smoking cessation help
- Seat belts in cars
- HIV testing in clinics
- *Tuberculosis screening
> Few people came for free tuberculosis screening in the 1950s. Smoking cessation, seat belts and HIV testing were studied with the model later.

Q: "My family thinks I should stop smoking" reflects which TPB component?
- Attitude
- *Subjective norm
- Perceived behavioural control
- Cue to action
> It is about what people who matter think: subjective norm. Attitude would be “smoking is bad for me”. Perceived behavioural control would be “I can stop”. A cue to action belongs to the Health Belief Model.

Q: A person who denies having any drinking problem is in which stage of change?
- Contemplation
- Preparation
- Relapse after change
- *Precontemplation
> He sees no problem, so he is in precontemplation. In contemplation he would be in two minds, and in preparation he would be planning. Relapse means going back after a change.

Q: Positive psychology was launched by Seligman during his presidency of:
- The British Psychological Society
- The National Academy of Psychology
- *The American Psychological Association
- The World Health Organization
> He was president of the American Psychological Association in 1998. The British Psychological Society, the National Academy of Psychology, which is Indian, and the WHO had no part in this start.

Q: Life satisfaction, positive affect and low negative affect together make up:
- *Subjective wellbeing
- Psychological wellbeing
- PERMA
- Flow
> These three make up Diener's subjective wellbeing. Psychological wellbeing is Ryff's six sides. PERMA has five building blocks. Flow is being fully absorbed.

Q: In PERMA, "E" stands for:
- Emotion
- *Engagement
- Self-esteem
- Efficacy
> E is engagement, being absorbed in what you do. Emotion is in the P, positive emotion. Esteem and efficacy are not in PERMA.

Q: Which is a VIA strength under the virtue of courage?
- Kindness to others
- Fairness to all
- *Perseverance
- Gratitude
> Perseverance, going on when it is hard, belongs to courage. Kindness belongs to humanity, fairness to justice, and gratitude to transcendence.

Q: According to broaden-and-build theory, positive emotions:
- Narrow attention to threats and speed up escape
- *Broaden thinking and build lasting resources
- Have no lasting effects once the feeling has passed
- Only reduce stress hormones for a short time
> They broaden thinking and build lasting resources. To narrow attention to threats is what fear does. The theory says that they do have lasting effects, and that they do far more than only reduce stress hormones.

Q: Hugo Münsterberg is best known in applied psychology for:
- *Applying psychology to selecting and training workers, as an early founder of industrial psychology
- Timing tasks with a stopwatch, so that workers could be paid by how much they produced
- The Hawthorne studies, which showed how attention from managers changes the work of a group
- Launching positive psychology, as president of the American Psychological Association
> Münsterberg applied psychology to selecting and training workers. Timing tasks with a stopwatch was Taylor. The Hawthorne studies were read by Mayo. Launching positive psychology was Seligman.

Q: In Herzberg's theory, a good salary is a:
- Motivator
- Valence
- Core job characteristic
- *Hygiene factor
> Good pay stops complaints, so it is a hygiene factor. A motivator would be recognition or responsibility. Valence is Vroom's word. A core job characteristic would be variety or feedback.

Q: In Vroom's theory, the value a person places on a reward is:
- Expectancy
- *Valence
- Instrumentality
- Equity
> How much I want the reward is valence. Expectancy is “can I manage it?” Instrumentality is “will I then get it?” Equity is about fairness compared with others.

Q: Fiedler's model is an example of which approach to leadership?
- Trait
- Behavioural
- Transformational
- *Contingency
> Fiedler says that it depends on the situation: contingency. The trait approach looks at who leaders are. The behavioural approach looks at what they do. The transformational approach looks at how they inspire.

Q: Inspiring followers to see old problems in new ways is the transformational component of:
- Idealised influence
- Individualised consideration
- *Intellectual stimulation
- Contingent reward
> New ways of seeing old problems is intellectual stimulation. Idealised influence is being a model. Individualised consideration is seeing each person. Contingent reward is part of transactional leadership.
:::

# Part II · Beginner: body, community and society

## 2.1 Body, mind and illness: PNI, chronic illness, pain and adherence [core][beginner]
Part I said that behaviour shapes health. Here we go deeper into the body. Can worry really make a wound heal slowly? Why does a rubbed elbow hurt less? And why do people stop a medicine that keeps them alive?

### The rats that learnt to be ill
In 1975 Robert Ader and Nicholas Cohen gave rats sweet water, and with it a medicine that weakens the immune system. Later they gave **only the sweet water**. The immune system went down again, and some rats died.

The body's defence had learnt a signal, as a dog learns a bell. This is [[classical conditioning -> learning-memory/1.2]]. It also proved that the brain talks to the immune system. A new field was born: [[psychoneuroimmunology = the study of how mind, nerves, hormones and the immune system affect each other]], or PNI.

### A wound, a cold, an exam
Since then people have been studied too.
- **Exams**: students' immune cells work less well in exam weeks.
- **Colds**: Sheldon Cohen's team put cold viruses into the noses of volunteers. The more stress people had reported, the more often they fell ill. More stress, more risk, step by step. This is called a [[dose-response pattern = the more of the cause, the more of the effect]].
- **Wounds**: guess the next result.

:::widget guess
{"prompt": "A small standard wound was made on the arm of women caring for a husband or parent with dementia, and of matched women who were not caregivers. How many days longer did the caregivers' wounds take to heal?", "min": 0, "max": 30, "step": 1, "unit": "days", "answer": [7, 11], "reveal": "About 9 days longer, roughly a quarter more time. Their immune cells also produced less of a signalling molecule needed early in healing. Chronic stress slows the body's repair.", "clinician": "Later studies found slower healing of oral wounds in students during exams and of surgical wounds in patients with higher pre-operative fear. This is one reason psychological preparation for surgery is part of good care."}
:::

### Two roads from worry to illness
**The direct road.** Stress keeps the [[HPA axis = the hormone chain from brain to adrenal glands that releases cortisol]] and the “fight or flight” nerves switched on. These change how immune cells work. Under long stress [[inflammation = the body's alarm reaction to injury or infection, harmful when it never stops]] rises. It is linked with heart disease and diabetes, and perhaps with depression.

**The road through behaviour.** A worried person sleeps less, smokes more and skips meals.

The traffic goes both ways. When you have a fever you feel low, tired and want to be alone. Messengers of the immune system, called **cytokines**, have reached the brain. This is **sickness behaviour**.

:::widget flow
{
  "title": "Stress and immunity: a two-way street",
  "layout": "cycle",
  "nodes": [
    { "id": "st", "label": "Chronic stress", "detail": "Caregiving, debt, exams, conflict." },
    { "id": "ax", "label": "HPA and sympathetic activation", "detail": "Cortisol and catecholamines stay high or poorly regulated." },
    { "id": "im", "label": "Immune changes", "detail": "Weaker cellular defences, more inflammation, slower wound healing, poorer vaccine responses." },
    { "id": "cy", "label": "Cytokines signal the brain", "detail": "Inflammatory messengers reach the brain." },
    { "id": "sb", "label": "Sickness behaviour", "detail": "Fatigue, low mood, withdrawal, poor sleep, which make stress harder to handle." }
  ],
  "caption": "Psychoneuroimmunology in one loop. Behaviour (sleep, diet, smoking) adds a second path at every step."
}
:::

:::trap Stress did not “cause her cancer”
Stress changes the risk of some illnesses a little. It is seldom **the** cause. Never tell a patient that they became ill because they worried too much. It is mostly untrue, and it hurts.
:::

### Explain it step by step
Practise explaining the link as you would to a family.

:::widget worked
{
  "title": "Explaining a link between stress and illness, step by step",
  "steps": [
    { "q": "Sunita, a college lecturer in Bhopal, falls ill with colds and mouth ulcers every exam season while also caring for her mother. Name the possible psychological driver.", "a": "Chronic stress from caregiving plus acute work stress during exams." },
    { "q": "What direct physiological pathway could link this to more infections?", "a": "Prolonged HPA and sympathetic activation alter immune function: cortisol and catecholamines suppress some cellular immune responses." },
    { "q": "What behavioural pathways could add to it?", "a": "Less sleep, skipped meals, less exercise, perhaps more tea and less water: all of these weaken immune defences." },
    { "q": "What would a health psychologist suggest?", "a": "Stress-management skills, protecting sleep, sharing care with relatives or respite services, and social support, while her doctor treats the infections." }
  ],
  "yourTurn": [
    { "q": "A diabetic man's blood sugar rises sharply during a family conflict, even though he eats the same food. Explain this with PNI and stress physiology in two steps.", "a": "Stress activates the HPA and sympathetic systems, and cortisol and adrenaline raise blood glucose and reduce insulin sensitivity. Stress also disrupts self-care (missed medicine, poor sleep), so both direct and behavioural pathways raise his sugar." }
  ]
}
:::

### When illness stays
A [[chronic illness = an illness that lasts for years and is managed, not cured]] such as diabetes, epilepsy or HIV asks for more than tablets. The person must accept a new fact, change daily life, keep work and love going, and live with not knowing.

Howard Leventhal saw that every patient builds a private theory of the illness. He called it the [[illness representation = the picture a patient has of an illness: what it is, why it came, how long it lasts]]. It has five parts:

- **Identity**: what is it, and what does it feel like?
- **Cause**: why me? Germs, stress, karma, the evil eye?
- **Timeline**: will it pass, or stay?
- **Consequences**: what will it do to my life?
- **Control or cure**: can something be done, and by whom?

### A wrong picture stops the tablets
“I take the BP tablet when I feel tense.” This man thinks that his blood pressure comes and goes with his mood. His picture has the wrong timeline.

:::widget flow
{
  "title": "Gate control theory of pain",
  "layout": "chain",
  "nodes": [
    { "id": "inj", "label": "Injury", "detail": "Small pain fibres fire after a bumped elbow." },
    { "id": "gate", "label": "Spinal gate (dorsal horn)", "detail": "Decides how much signal passes up. Rubbing (large-fibre input) helps close it." },
    { "id": "brain", "label": "Brain", "detail": "Pain is felt and interpreted, shaped by attention, emotion and expectation." },
    { "id": "desc", "label": "Descending control", "detail": "Messages from the brain can close the gate (distraction, calm) or open it (anxiety, focus on pain)." }
  ],
  "caption": "This is why CBT, relaxation and distraction reduce real pain, and why anxiety makes it worse."
}
:::

So before you explain, ask: “What do you think this illness is? How long will it last?” Then correct one point, not all five.

### Karma and tablets together
:::example Karma, causes and recovery
Indian research led by **Ajit Dalal** found that people after accidents and patients often explain illness through several causes at once: germs and bad luck, but also **karma**, fate or God's will. Such beliefs did not stop people from following treatment; in some studies they helped acceptance and reduced blame. A good health psychologist explores the patient's causal beliefs rather than dismissing them.
:::

### The gate in the spine
Pain does not run straight from elbow to brain. Ronald Melzack and Patrick Wall said that there is a **gate** in the spinal cord. This is the **gate control theory**.

:::widget flow
{
  "title": "Leventhal's common-sense model",
  "layout": "cycle",
  "nodes": [
    { "id": "sym", "label": "Symptoms or diagnosis", "detail": "Headache, a high BP reading, a doctor's words." },
    { "id": "rep", "label": "Illness representation", "detail": "Identity, cause, timeline, consequences, control or cure. Emotions such as fear run alongside." },
    { "id": "cop", "label": "Coping", "detail": "Taking tablets, changing diet, visiting a healer, or ignoring it." },
    { "id": "app", "label": "Appraisal of results", "detail": "“I feel fine now, so the BP is gone.” This feeds back into the representation." }
  ],
  "caption": "A wrong timeline belief (acute instead of chronic) is a common reason people stop medicines."
}
:::

- **Rubbing closes it.** Thick nerve fibres for touch push the pain signal aside.
- **The brain can close it**: when you are calm, busy, or feel safe. That is why a soldier may notice his wound only later.
- **Fear opens it**, and so does watching the pain.

Pain treated by calm breathing, distraction or therapy is **real** pain. Never say “it is only in your head”. The details of the gate have been corrected since. The main point stands: the brain can turn pain up and down. Melzack's later idea, the **neuromatrix**, says that pain is made by a network in the brain. So a leg that is no longer there can hurt: [[phantom limb pain = pain felt in a limb that has been lost]].

### Half of all patients
[[Adherence = how far a person does what was agreed about medicines, food and visits]] is a kinder word than “obeying”. In long illnesses only about **half** of patients in rich countries manage it, and fewer where money is short.

There are two reasons, and they need different help. Some **want to but cannot**. Others **decide not to**.

:::widget sort
{"prompt": "Is each case intentional or unintentional non-adherence?", "buckets": ["Unintentional: wants to, but cannot", "Intentional: decides not to"], "items": [{"text": "An elderly man forgets his evening tablet because no one reminds him", "bucket": 0, "why": "Memory problems are a common unintentional cause."}, {"text": "A woman stops her blood pressure tablets because she feels fine and thinks she is cured", "bucket": 1, "why": "Her belief about the illness leads to a decision. Address the belief, not her memory."}, {"text": "A labourer cannot afford the bus fare to collect his TB medicines", "bucket": 0, "why": "A practical barrier."}, {"text": "A young man skips antidepressants because he fears becoming 'addicted'", "bucket": 1, "why": "A concern about the treatment. Explain and discuss it."}, {"text": "A patient misunderstood 'twice daily' and took the tablets twice a week", "bucket": 0, "why": "Poor understanding: Ley's hypothesis in action. Plain words and a written note help."}]}
:::

### Say it so that it stays
Philip Ley found that adherence depends on three things: did the patient **understand**, does he **remember**, and was he **satisfied** with the talk? So:
1. Use plain words, and say the most important thing first.
2. Give it in writing or as a drawing.
3. Ask him to tell you: “So how will you explain it at home?” This is **teach-back**. You are testing your own words, not him.

:::widget decide
{
  "scene": "Ramesh, 45, a truck driver from Nashik, is on treatment for tuberculosis. After two months he feels well and stops his tablets. He says he is cured and can't afford to lose work days for clinic visits.",
  "ask": "What should the health team do?",
  "choices": [
    { "label": "Warn him firmly that he will die if he does not take his medicines", "verdict": "ok", "outcome": "He is frightened for a while but still misses doses on long trips.", "why": "Fear appeals without addressing barriers rarely sustain behaviour change." },
    { "label": "Correct the illness representation (feeling well is not cure), reduce barriers with treatment support near his routes, nutrition support and reminders, and agree a plan with him", "verdict": "best", "outcome": "He completes treatment.", "why": "This targets the timeline belief and practical barriers, the two main reasons for stopping." },
    { "label": "Discharge him as non-compliant", "verdict": "harm", "outcome": "His TB returns in a drug-resistant form and spreads to his family.", "why": "Stopping TB treatment early drives drug resistance; abandoning him harms him and others." }
  ]
}
:::

:::safety Stopping can be dangerous
Stopping TB medicines early lets the illness return in a form that resists treatment. Some psychiatric medicines, epilepsy medicines and steroids must not be stopped suddenly either. If someone has stopped, do not scold. Tell the treating doctor the same day.
:::

:::deeper What helps people who live with a long illness?
Good evidence supports courses in managing one's own illness, and cognitive therapy for lasting pain. Treating depression **together** with diabetes or heart disease also works well. In an Indian trial, trained care coordinators who were not specialists did this with good results.

India's TB programme uses treatment supporters, digital reminders and a monthly payment for food. Each answers a barrier that research had found.
:::

:::recall
1. What did Ader and Cohen's 1975 study show? || The immune system could be classically conditioned: saccharin paired with an immunosuppressive drug later suppressed immunity on its own.
2. What did Cohen's 1991 cold-virus study find? || Higher psychological stress predicted greater risk of infection and illness, in a dose-response pattern.
3. Name the five dimensions of illness representations. || Identity, cause, timeline, consequences, control or cure.
4. What does gate control theory propose? || A spinal gate modulates pain signals, opened or closed by peripheral input and brain messages (attention, emotion).
5. What are the three parts of Ley's cognitive hypothesis? || Understanding, memory, satisfaction.
:::

:::mcq
Q: Rubbing a bumped elbow reduces the pain. Gate control theory explains this through:
- *Large-fibre input closing the spinal gate
- Endorphins released in the stomach
- Classical conditioning of the immune system
- Higher cortisol levels
> Rubbing feeds touch signals through thick fibres, and this large-fibre input closes the spinal gate. Endorphins are not released in the stomach for this. Classical conditioning of the immune system was the rat study. Higher cortisol levels belong to stress.

Q: A patient stops his blood pressure tablets, saying "it has gone now, so I do not need tablets any more". This reflects a mistaken belief about the illness's:
- *Timeline
- Identity
- Cause
- Consequences
> He thinks that it is over: a wrong timeline. Identity would be what the illness is and feels like. Cause would be why he got it. Consequences would be what it can do to him.
:::

## 2.2 Resilience, growth and the critique of positive psychology [core][beginner]
Two brothers grow up with a father who drinks. One struggles for years. The other becomes a teacher and a warm father. What did he have? This section looks at people who bend and do not break, and then asks if positive psychology promises too much.

### What resilience is
[[Resilience = doing reasonably well in spite of serious hardship]] does not mean feeling no pain. And it is not something you have or lack, like blue eyes. It is a **process** between a person, a family and a place. That is good news, because a process can be helped.

### The children of Kauai
Emmy Werner followed all the children born in 1955 on Kauai, an island of Hawaii. Many had a hard start: poverty, quarrels, a parent with mental illness. About **a third** of these high-risk children became capable, caring adults.

What had helped them?
- an easy temperament as a baby
- at least **one** steady person who cared
- an adult outside the family: a teacher, a grandmother, a neighbour
- the feeling of being good at something

Remember “one steady person”. In a child's life, you may be that person for a while.

### Ordinary magic
Ann Masten called resilience **“ordinary magic”**. It comes from everyday things: a bond, a routine, solving problems, hope, faith. Not from heroes.

:::widget layers
{
  "title": "Protective factors for resilience",
  "shape": "rings",
  "layers": [
    { "label": "Individual", "detail": "Problem-solving, self-regulation, hope, humour, faith, an easy temperament." },
    { "label": "Family", "detail": "At least one warm, stable caregiver; structure and support." },
    { "label": "Community", "detail": "Good schools, mentors, safe neighbourhoods, religious and cultural groups, services." }
  ],
  "caption": "Resilience is ordinary magic: it comes from these everyday systems working together, not from rare qualities."
}
:::

The things that help are called [[protective factors = things in a person, family or community that lower the harm of a risk]]. In a case sheet, write them beside the risks. They tell you what to build on.

### What most people do after a loss
George Bonanno followed people after deaths, disasters and accidents. The **most common** path is resilience: some hard weeks, and then life works again. Others recover slowly, a few stay ill, and in a few the trouble comes late.

So do not push everyone to “let it out” right after a disaster. Forced debriefing can do harm. Offer safety, calm, contact and practical help, which is [[psychological first aid -> trauma/3.1]]. And look again after some weeks for those who are not getting better.

### Hope has two parts
“Just stay hopeful” is poor advice. C. R. Snyder showed what hope is made of.

:::widget flow
{"title": "Snyder's hope: a goal, a will and a way", "layout": "tree", "nodes": [{"id": "g", "label": "A valued goal", "detail": "Clearing the entrance exam next year."}, {"id": "a", "label": "Agency: the will", "parent": "g", "detail": "'I can do this.' The energy to start and keep going after setbacks."}, {"id": "p", "label": "Pathways: the ways", "parent": "g", "detail": "'If coaching is too costly, I can use free online lectures and a study group.' The ability to find more than one route."}], "caption": "Hope needs both. Will without ways becomes frustration; ways without will stay on paper. Hope therapy builds each one."}
:::

- **Agency**, the will: “I can do this.”
- **Pathways**, the ways: “If this road is closed, I know another.”

When a patient has lost hope, ask which one is missing. For a missing way, make a plan together. For a missing will, begin with one small success. Two cousins of hope, the general expectation of good things and the way we explain bad ones, are in [[explanatory style -> personality-theories/3.5]].

### Growth from the struggle
Some people say, years after a disaster, “I would not wish it on anyone, but I am another person now.” Richard Tedeschi and Lawrence Calhoun called this [[post-traumatic growth = a good change that comes out of the struggle with something terrible]]. They found five areas:
1. **Appreciation of life**: small things count.
2. **Relating to others**: closer and kinder.
3. **Personal strength**: “I got through that.”
4. **New possibilities**: a new path.
5. **Spiritual and existential change**: deeper questions.

:::widget sort
{
  "prompt": "Which PTG domain does each statement show?",
  "buckets": ["Appreciation of life", "Relating to others", "Personal strength", "New possibilities"],
  "items": [
    { "text": "“After my cancer treatment I notice the sky and my children's laughter in a way I never did.”", "bucket": 0 },
    { "text": "“Since the accident I'm much closer to my brother, and I'm kinder to strangers.”", "bucket": 1 },
    { "text": "“I got through the floods; I know now I'm stronger than I thought.”", "bucket": 2 },
    { "text": "“Losing my job led me to start the tailoring business I always wanted.”", "bucket": 3 },
    { "text": "“I don't take a single day for granted any more.”", "bucket": 0 },
    { "text": "“I trained as a disaster volunteer after my village was hit.”", "bucket": 3 }
  ]
}
:::

### Growth and pain live side by side
:::example Growth after a disaster
After the **2001 Gujarat earthquake** in Bhuj, many survivors lost family members and homes. Studies and accounts describe both lasting grief and stress symptoms and reports of closer community bonds, new appreciation of life and new roles in rebuilding. Some survivors became community volunteers for later disasters. Both stories are true at once.
:::

:::trap Never tell anyone to grow
“You will come out stronger” can sound like an order. Growth cannot be asked for, and many people do not feel any. That is no failure. Listen for it. If the person speaks of it, take it up.
:::

There is a second doubt. When people are asked **afterwards** if they have grown, the answer often does not match the change measured before and after. Sometimes the feeling of growth is a way of coping. That too can be useful, but it is something else.

### Four criticisms of positive psychology
1. **The tyranny of the positive.** If happiness is a duty, sad people feel guilty as well as sad.
2. **Blind to conditions.** Teaching gratitude to an underpaid worker turns a social problem into a private one.
3. **Weak science in places.** A famous number, the **positivity ratio**, said that people do well at 2.9 good feelings for each bad one. The mathematics was wrong, and that part was withdrawn.
4. **Made in the West.** Much of the early work took personal happiness and self-esteem as the goal. In many Asian cultures balance and contentment count for more.

The field has listened. A **second wave** studies how good and bad belong together, for example meaning in suffering. A **third wave** looks at groups, culture and systems.

### A diary against bad working hours?
Use the second criticism.

:::widget decide
{
  "scene": "A company in Noida introduces a daily “gratitude journal” for call-centre staff after a rise in resignations. Staff work 10-hour night shifts with rotating days off and frequent abuse from customers.",
  "ask": "What is the best critique and suggestion?",
  "choices": [
    { "label": "Gratitude journals are proven, so the company is doing the right thing", "verdict": "ok", "outcome": "A few staff like it; resignations continue.", "why": "Positive interventions have small effects and cannot offset harsh conditions." },
    { "label": "The intervention individualises a structural problem; combine optional wellbeing tools with changes to shifts, breaks, support after abusive calls and fair pay", "verdict": "best", "outcome": "Attrition falls once shift and support changes are made.", "why": "This reflects the critique of context-blind positive psychology and the systems focus of the third wave." },
    { "label": "Make the journal compulsory and check entries", "verdict": "harm", "outcome": "Staff feel surveilled and resentful.", "why": "Forcing positivity is controlling and undermines autonomy and trust." }
  ]
}
:::

:::recall
1. Define resilience. || Positive adaptation in the face of significant adversity; a process, not a fixed trait.
2. What did the Kauai study find? || About a third of high-risk children became competent adults, helped by protective factors such as a stable caregiver and a supportive adult.
3. What did Masten mean by "ordinary magic"? || Resilience arises from ordinary adaptive systems, not rare qualities.
4. What are Snyder's two components of hope? || Agency and pathways.
5. Name the five PTG domains. || Appreciation of life, relating to others, personal strength, new possibilities, spiritual and existential change.
6. What happened to the positivity ratio? || Its mathematical basis was shown to be invalid and was withdrawn.
:::

:::mcq
Q: According to Bonanno, the most common response after a potentially traumatic event is:
- Chronic PTSD: symptoms that last for many years
- Delayed distress: calm first, then a breakdown
- Post-traumatic growth in all cases
- *Resilience: stable functioning with brief disruption
> Most people keep working after a short disruption: resilience. Chronic PTSD and delayed distress happen to fewer. Post-traumatic growth in all cases is not true, and growth is something else than resilience.

Q: A main criticism of retrospective PTG reports is that:
- They are always lower than the real growth, because people are modest
- They cannot be measured, because growth has no agreed meaning
- *Perceived growth often does not match change measured before and after
- They apply only to children, because adults rarely change after trauma
> What people say afterwards often does not match change measured before and after. They are not always lower than real growth: they may be higher. They can be measured, and they do not apply only to children.
:::

## 2.3 Inside organisations: culture, HRD, OD and Indian work culture [core][beginner]
In [[motivation and leadership -> applied/1.4]] we looked at single people. Now look at the whole place. Why does a new employee learn within a week what may never be said aloud? And why do most plans for change fail?

### Why people stay, and why they help
[[Organisational behaviour = the study of how people and groups behave at work]] asks such questions. Natalie Allen and John Meyer found three reasons to stay:
- **Affective**: I **want** to stay. I like it here.
- **Continuance**: I **need** to stay. Leaving would cost me too much.
- **Normative**: I **ought** to stay. They did so much for me.

Some people do more than they must: they help a new colleague or stay to finish. This is **organisational citizenship behaviour**. You cannot order it. It grows where people are treated fairly.

### Choosing the right person
What tells us best who will do well? Many years of research agree on the top group: **structured interviews**, **samples of real work** and **tests of thinking ability**. In a structured interview all get the same questions and are scored in the same way. The free, friendly chat does poorly, and reading character from handwriting does not work at all.

:::deeper Which one is best?
For a long time tests of general thinking ability were put first, together with work samples, with a correlation of about 0.5 with later performance. In 2022 the numbers were worked out again, with fewer assumptions. Thinking ability fell to about 0.3, and structured interviews came out on top. Even good methods leave much open.
:::

### Judging work fairly
When a boss rates people, the same mistakes come back. The yearly rating is called an **appraisal**.
- **Halo**: one good point makes everything look good.
- **Leniency or severity**: all get high marks, or all get low ones.
- **Central tendency**: everyone is “average”.
- **Recency**: only the last weeks count.
- **Similar to me**: she went to my college.

You make them too, when you rate patients or trainees. What helps: write down what the person **did**, during the whole year.

### When work makes people ill
Robert Karasek compared jobs. The worst is **high demand with low control**: much to do and nothing to decide. He called it [[job strain = a job with high demands and little say in how to do it]]. It raises the risk of heart disease and [[burnout = being worn out, distant and ineffective after long stress at work]]. Support from colleagues softens it.

Johannes Siegrist looked at the balance: giving much and getting little pay, respect or safety. Both say the same to managers. Change the **job**, not only the worker. Large studies find that wellness classes for single employees bring little when nothing else changes.

### The culture under the water
Edgar Schein compared an organisation to an iceberg.

:::widget layers
{
  "title": "Schein's three levels of organisational culture",
  "shape": "iceberg",
  "layers": [
    { "label": "Artefacts", "detail": "What you can see: dress, office layout, rituals, slogans. Above the water." },
    { "label": "Espoused values", "detail": "What the organisation says it values: mission statements, stated policies." },
    { "label": "Basic underlying assumptions", "detail": "Unspoken beliefs that really guide behaviour: “never question a senior”, “mistakes are punished”." }
  ],
  "caption": "Change efforts that touch only the visible tip rarely change how people actually behave."
}
:::

The lowest level, the [[basic underlying assumptions = beliefs so deep in a group that nobody says them aloud]], is the strongest. A poster says “Speak up!” The last person who spoke up was moved to another branch. Everybody knows which message is true.

### Which level do you see?
:::widget sort
{
  "prompt": "Which level of Schein's culture model is each observation?",
  "buckets": ["Artefacts", "Espoused values", "Basic assumptions"],
  "items": [
    { "text": "Everyone wears formal shirts and the CEO's cabin is on the top floor", "bucket": 0 },
    { "text": "The website says “We value open communication”", "bucket": 1 },
    { "text": "Nobody questions a senior in meetings, because juniors “just know” it is disrespectful", "bucket": 2 },
    { "text": "A Ganesh puja is held at the start of every financial year", "bucket": 0 },
    { "text": "The annual report lists “innovation” as a core value", "bucket": 1 },
    { "text": "Staff assume that admitting a mistake will cost them their bonus", "bucket": 2 }
  ]
}
:::

### Countries differ too
Geert Hofstede compared workers of one company, IBM, in many countries. He described **power distance**, **individualism or collectivism**, **masculinity or femininity**, **uncertainty avoidance**, and later **long-term orientation** and **indulgence**.

India scores **high** on [[power distance = how far people accept that power is shared unequally]] and in the middle on individualism. So a junior may tell you “yes, sir” and mean “I don't agree”. Ask in private, and ask for problems, not for agreement. But a country is not a person: a Bengaluru start-up and a government office may be further apart than two countries.

### Developing people: HRD
[[Human resource development = planned work on people's skills, potential and wellbeing in an organisation]], or HRD, has a strong Indian story. In the mid 1970s **Udai Pareek** and **T. V. Rao** designed a whole system for the company Larsen and Toubro. Its parts:
- appraisal that helps people to grow, and is not only for pay
- a look at a person's potential, with career planning
- feedback, counselling and training
- development of the whole organisation, rewards and welfare

Did a training work? Donald Kirkpatrick asks at four levels. **Reaction**: did they like it? **Learning**: do they know more? **Behaviour**: do they do it at work? **Results**: did it help? Most trainings stop asking after the first.

### Changing a whole organisation
[[Organisation development = planned change of a whole organisation with the help of behavioural science]] is called OD. Its father is Kurt Lewin.

:::widget flow
{
  "title": "Lewin's three-step model of change",
  "layout": "chain",
  "nodes": [
    { "id": "u", "label": "Unfreeze", "detail": "Create readiness: show why change is needed, address fears, reduce restraining forces." },
    { "id": "c", "label": "Change", "detail": "Move to new ways with training, support and involvement." },
    { "id": "r", "label": "Refreeze", "detail": "Stabilise the new ways through systems, rewards and norms so people do not slide back." }
  ],
  "caption": "Force-field analysis comes first: list driving and restraining forces, then weaken the restraints."
}
:::

Before you start, draw his **force-field analysis**: what pushes for the change, and what holds it back? Mostly it is better to **weaken what holds back** than to push harder. When you push a person, they push back. It is the same in therapy.

:::widget decide
{
  "scene": "A family-run pharmaceutical company in Vadodara wants to introduce a new digital inventory system. Long-serving staff resist; they fear for their jobs and feel the owner's son is pushing it without asking them.",
  "ask": "Using Lewin's ideas, what is the best first step?",
  "choices": [
    { "label": "Announce the system will go live next month and penalise anyone who resists", "verdict": "harm", "outcome": "Resistance hardens and errors increase.", "why": "Adding driving force without reducing restraints raises tension and opposition." },
    { "label": "Do a force-field analysis with staff, address their fears (job security, training), involve senior staff as trainers, then pilot and stabilise the change", "verdict": "best", "outcome": "Staff help design training, the pilot works and the change holds.", "why": "Unfreezing by lowering restraints and involving people, then refreezing, is Lewin's model in action." },
    { "label": "Drop the idea to keep the peace", "verdict": "ok", "outcome": "Peace for now, but the company falls behind competitors.", "why": "Avoiding change is not change management." }
  ]
}
:::

### Other tools of OD
- **Action research**: diagnose, plan, act, look at the result, and begin again, together with the members.
- **Process consultation** (Schein): the helper does not solve the problem, but helps the group to see how it works.
- **Survey feedback** and **team building**: show the group its own answers, and let it work on them.
- **T-groups**: small groups in which people learn how they affect others. In India the ISABS has run them since the 1970s.
- **Appreciative inquiry** (David Cooperrider): begin with what works. Four Ds: **discover, dream, design, destiny**.

### Work in India
J. B. P. Sinha described how many Indians like to work: a **personal tie** to the boss, respect for rank, and family and individual goals side by side. His nurturant-task leader fits this.

:::widget flow
{"title": "Sinha's nurturant-task leader", "layout": "chain", "nodes": [{"id": "a", "label": "Authoritarian", "detail": "Orders without care. Common in hierarchical workplaces, and it produces fear and low initiative."}, {"id": "n", "label": "Nurturant-task", "detail": "Warm and caring, like an elder, but the care depends on the work being done. Suited to teams that value personal ties and clear direction."}, {"id": "p", "label": "Participative", "detail": "As subordinates grow in skill and confidence, the leader shares decisions with them."}], "edgeLabels": {"a>n": "add care, keep task focus", "n>p": "as the team matures"}, "caption": "Sinha saw the nurturant-task style as a bridge that fits Indian work culture, not as a final stage."}
:::

- **Family firms** mix two sets of roles. The son is also the junior manager. Who takes over, and who is trusted, are the hard questions.
- **Garg and Parikh** described managers who live between two worlds, one learnt at home and one at business school.
- **Jugaad**, making do cleverly, saves money. It can also mean cutting corners.

:::safety Harassment at work: know the law
The **POSH Act** of 2013 protects women from sexual harassment at the workplace. Every organisation with ten or more workers must have an **Internal Committee**. A complaint should normally be made in writing within three months, and the time can be extended. If someone tells you, believe her enough to act: explain this way, ask if she is safe, and let her decide the next step.
:::

:::recall
1. Name Allen and Meyer's three forms of commitment. || Affective, continuance, normative.
2. What is the halo effect in appraisal? || One good (or bad) trait colours all ratings of a person.
3. What does Karasek's model predict? || High demands with low control (job strain) raise risk of illness; support buffers it.
4. Name Schein's three levels of culture. || Artefacts, espoused values, basic underlying assumptions.
5. Who designed the L&T HRD system? || Udai Pareek and T. V. Rao.
6. Give Lewin's three steps of change. || Unfreeze, change, refreeze.
7. Name Kirkpatrick's four levels. || Reaction, learning, behaviour, results.
:::

:::mcq
Q: An employee stays in a job mainly because leaving would cost him his pension and seniority. This is:
- Affective commitment
- *Continuance commitment
- Normative commitment
- Organisational citizenship
> She stays because leaving costs too much: continuance commitment. Affective commitment would be liking the place. Normative commitment would be a feeling of duty. Organisational citizenship is helping beyond the job.

Q: The four Ds (discover, dream, design, destiny) belong to:
- Force-field analysis
- *Appreciative inquiry
- Process consultation
- Survey feedback
> Discover, dream, design, destiny are the four steps of appreciative inquiry. Force-field analysis lists forces for and against. Process consultation helps a group to see how it works. Survey feedback shows a group its own answers.
:::

## 2.4 Community and cultural psychology [core][beginner]
Organisations are one place where people live together. Villages, cities and cultures are others. This section starts from simple arithmetic: there will never be enough therapists.

### The river
You stand at a river and pull people out who are drowning. More and more come. At some point someone must walk up the river and see why they fall in.

[[Community psychology = working with whole communities to prevent problems and support wellbeing]] walks up the river. It began in 1965 at a meeting in **Swampscott** in the USA. Psychologists there said that therapy for one person at a time can never meet the need, and that bad conditions make people ill.

### Three times to help
Gerald Caplan named three kinds of prevention.
- [[Primary prevention = stopping a problem before it starts]]: before there is a problem.
- [[Secondary prevention = finding a problem early and helping at once]]: at the first signs.
- [[Tertiary prevention = limiting the harm and disability of a problem that is there]]: when the illness is there.

:::widget sort
{
  "prompt": "Primary, secondary or tertiary prevention?",
  "buckets": ["Primary", "Secondary", "Tertiary"],
  "items": [
    { "text": "A life-skills programme for all Class 9 students in Kerala", "bucket": 0 },
    { "text": "Screening new mothers for postnatal depression at immunisation visits", "bucket": 1 },
    { "text": "Vocational rehabilitation for people recovering from schizophrenia", "bucket": 2 },
    { "text": "Reducing access to pesticides in farming villages", "bucket": 0 },
    { "text": "Early counselling for students who score high on an anxiety screen", "bucket": 1 },
    { "text": "A day-care centre that helps people with chronic psychosis live in the community", "bucket": 2 }
  ]
}
:::

A newer way to sort asks **who** gets the help: everyone (**universal**), groups at higher risk (**selective**), or people with first signs (**indicated**).

:::safety Prevention that saves lives
Keeping pesticides out of easy reach is one of the best supported ways to prevent suicide in farming areas. It works because many attempts are made in a short crisis. Ask about it in every risk assessment in a village. [[Making the home safer -> suicide/3.1]] shows how.
:::

### With people, not for them
- **Ecological view**: people and places shape each other. James Kelly named four rules. All parts hang together (**interdependence**). Resources move around (**cycling**). People fit themselves to a place (**adaptation**). Places change with time (**succession**).
- [[Empowerment = people gaining control over the things that shape their lives]] (Julian Rappaport): a women's group that goes to the panchayat about the water tap has gained more than water.
- **Participatory action research**: the people studied are also the researchers.
- **Liberation psychology** (Ignacio Martín-Baró): psychology should stand with people who are oppressed.

### What makes a place a community?
Think of a lane where everybody would notice if you did not come home. David McMillan and David Chavis found four parts in this **sense of community**:
- **membership**: I belong here
- **influence**: I count, and the group counts for me
- **needs are met**: we help each other
- **shared emotional connection**: we have a history together

### Mental health care reaches the village
The last national survey, in 2015 to 2016, found about **0.75 psychiatrists for 100,000 people**, and more than 7 in 10 people with a mental disorder without treatment. So India had to think of other ways.

:::widget timeline
{"prompt": "Order these steps in community mental health care in India, earliest first.", "events": [{"label": "The National Mental Health Programme begins", "when": "1982"}, {"label": "The Bellary model brings mental health into district health services", "when": "1985"}, {"label": "The Banyan starts caring for homeless women with severe mental illness in Chennai", "when": "1993"}, {"label": "The District Mental Health Programme is launched", "when": "1996"}, {"label": "Sangath's MANAS trial shows lay counsellors can help in primary care", "when": "2010"}, {"label": "The Mental Healthcare Act gives a right to mental health care", "when": "2017"}, {"label": "Tele-MANAS, the free 24-hour helpline 14416, is launched", "when": "2022"}], "why": "A national plan, then a district pilot, then scale-up, then evidence for task sharing, then rights in law, then telehealth to reach everyone."}
:::

- The **National Mental Health Programme** of 1982 wanted mental health care inside ordinary health care.
- The **Bellary model** in Karnataka tried this out in one district from 1985. It became the **District Mental Health Programme** in 1996. How well it works differs a lot from place to place.
- **Tele-MANAS**, number **14416**, is free, day and night, in many languages. By October 2026 it had taken more than 47 lakh calls.

### Neighbours who can help
[[Task sharing = training people who are not specialists to give some of the care]] has been tested carefully, and much of the best work is Indian.
- In Goa the group **Sangath** trained lay counsellors for health centres. In its **MANAS** trial more people recovered from common mental disorders. A later trial, the **Healthy Activity Programme**, showed the same for depression.
- **Atmiyata** in Mehsana, Gujarat, trains village volunteers. They listen, give simple help and connect people with doctors and benefits.
- **The Banyan** in Chennai cares for homeless women with severe mental illness.
- In Zimbabwe trained grandmothers sit on a **Friendship Bench** and help people solve problems.

What makes it work is training, supervision and a clear way to a specialist. Without these it is not safe.

### Three ways to study culture
- **Cross-cultural psychology** compares countries. What is the same everywhere, and what is not?
- **Cultural psychology** looks at one place from inside. Richard Shweder said that culture and mind **make each other up**.
- **Indigenous psychology** builds its ideas from local ones. [[Indigenous psychology in India -> foundations/3.3]] tells how.

Common pairs of words are **individualism and collectivism**, and the [[independent and the interdependent self -> personality-theories/3.4]]. Harry Triandis added a second question: are people equal (**horizontal**) or ranked (**vertical**)? India is often called vertical and collectivist. But Indians change with the situation, and city, class and region matter as much as the country. Richard Nisbett found that some cultures look more at single things (**analytic**) and others more at the whole (**holistic**).

### Living between two cultures
Someone who moves from Tamil Nadu to Delhi, or from Punjab to Canada, faces two questions. Do I keep my old ways? Do I join the new ones? [[Acculturation = the changes that come when people live in contact with another culture]] is the word for it. John Berry put the two answers together.

:::widget flow
{
  "title": "Berry's acculturation strategies",
  "layout": "tree",
  "nodes": [
    { "id": "q", "label": "A person living in a new culture", "detail": "Two questions decide the strategy." },
    { "id": "k", "label": "Keeps heritage culture", "parent": "q", "detail": "Language, food, festivals, family ways." },
    { "id": "n", "label": "Does not keep heritage culture", "parent": "q", "detail": "Lets go of the home culture." },
    { "id": "i", "label": "Integration", "parent": "k", "detail": "Keeps heritage and joins the new culture. Usually the best adjustment." },
    { "id": "s", "label": "Separation", "parent": "k", "detail": "Keeps heritage and stays apart from the new culture." },
    { "id": "a", "label": "Assimilation", "parent": "n", "detail": "Drops heritage and joins the new culture fully." },
    { "id": "m", "label": "Marginalisation", "parent": "n", "detail": "Neither culture. Usually the worst adjustment." }
  ],
  "caption": "The receiving society's attitudes also limit which strategies are possible."
}
:::

**Integration**, keeping the old and joining the new, usually goes with the best wellbeing. **Marginalisation**, having neither, goes with the worst. But the choice is not free. Nobody can join a group that keeps the door shut.

:::widget decide
{
  "scene": "Arjun, 19, from a Tamil family, has moved to Delhi for college. He avoids all North Indian classmates, eats only at a South Indian mess and feels lonely. His counsellor suggests he try to “become a Delhi boy and forget Chennai ways”.",
  "ask": "Using Berry's model, what is the better advice?",
  "choices": [
    { "label": "Agree with the counsellor: full assimilation is best", "verdict": "ok", "outcome": "He tries, but feels he is losing himself.", "why": "Assimilation can work for some but often costs identity and family ties." },
    { "label": "Encourage integration: keep Tamil friends and food, and also join a mixed club or project to build ties with others", "verdict": "best", "outcome": "He joins the debating society, keeps his Tamil group, and feels at home.", "why": "Integration is generally linked with the best wellbeing and adjustment." },
    { "label": "Tell him to stay only with Tamil students", "verdict": "harm", "outcome": "He becomes more isolated as some friends graduate.", "why": "Separation limits support and opportunity in the new setting." }
  ]
}
:::

:::recall
1. Where and when did community psychology begin formally? || The Swampscott conference, 1965.
2. Name Caplan's three levels of prevention. || Primary, secondary, tertiary.
3. Name the four elements of sense of community. || Membership, influence, integration and fulfilment of needs, shared emotional connection.
4. What was the Bellary model? || The 1985 Karnataka pilot that became the District Mental Health Programme.
5. What did the MANAS trial show? || Lay counsellors in primary care in Goa improved recovery from common mental disorders.
6. Name Berry's four acculturation strategies. || Integration, assimilation, separation, marginalisation.
:::

:::mcq
Q: Helping a slum community form its own committee to demand clean water is an example of:
- *Empowerment
- Tertiary prevention
- Assimilation
- Indicated prevention
> The people themselves gain control: empowerment. Tertiary prevention would limit the harm of an illness that is there. Assimilation is giving up one's culture for a new one. Indicated prevention is for people with first signs.

Q: An immigrant who rejects both her heritage culture and the new culture is showing:
- Integration
- Separation
- *Marginalisation
- Assimilation
> Having neither the old nor the new is marginalisation. Integration has both. Separation keeps only the old. Assimilation keeps only the new.
:::

## 2.5 Gender, poverty, disability and migration: stigma, violence and peace [core][beginner]
What do a widow, a man in a wheelchair and a worker far from his village have in common? Where they stand in society decides a great deal about their health. This section shows how, and what can be done against prejudice and violence.

### Gender: smaller differences than we think
[[Gender = the roles, expectations and identity that a culture ties to being a man, a woman or another gender]] is not the same as **sex**, which is about the body.

Janet Hyde put together a great many studies. On most things women and men are **alike**: this is the **gender similarities hypothesis**. The few larger differences are in throwing, some parts of sexuality, and physical aggression.

Sandra Bem showed two things. A person can be high on both “masculine” and “feminine” qualities, which she called [[androgyny = having many qualities seen as masculine and many seen as feminine]]. And children learn early to sort the whole world by gender, her **gender schema theory**.

### When several burdens meet
Kimberlé Crenshaw gave us the word [[intersectionality = the idea that gender, caste, class, religion and disability act together, not one by one]]. A Dalit woman does not have “a woman's problems plus a Dalit's problems”. She has her own. So ask about **her** day, and do not guess from one label.

### Violence at home
A national survey from 2019 to 2021 asked women aged 18 to 49 who are or were married. Close to **3 in 10** had met physical or sexual violence from a husband. So you will meet them every week. Most will not say it unless you ask.

:::safety Ask alone, and ask about safety
See her without husband or in-laws. Say: “Many women I meet are hurt at home. Has this happened to you?” If yes: is she safe today? Are children at risk? Has he threatened to kill her, or choked her? Tell your senior the same day. Women's helpline 181, emergency 112. Do not advise her to go home and adjust, and do not call him in to “hear both sides”.
:::

### Gender in Indian law
- The **Protection of Women from Domestic Violence Act** of 2005 gives protection orders, a right to stay in the home, and money.
- In 2014 the Supreme Court recognised transgender people as a third gender (**NALSA**). In 2018 it ended the punishment of same-sex relations between consenting adults (**Navtej Singh Johar**).
- The **Transgender Persons (Protection of Rights) Act** followed in 2019. It was changed in 2026, and the change is before the Supreme Court. Check the present state before you advise anyone. See also [[gender and care -> more-disorders/2.7]].

### Poverty fills the mind
:::example Sugarcane farmers in Tamil Nadu
In a 2013 study, sugarcane farmers in Tamil Nadu took cognitive tests **before harvest**, when they were short of money, and **after harvest**, when they had been paid. The same farmers scored noticeably worse before harvest. The difference was not due to nutrition or work stress, but to the mental load of financial worry. Poverty can make anyone think less clearly, which challenges the idea that poor decisions cause poverty.
:::

Sendhil Mullainathan and Eldar Shafir call this [[scarcity = having too little of something, so that it takes over attention and leaves less for the rest]]. Think of a phone with too many programs open. It is not a bad phone.

So when a poor patient forgets the visit, do not think “careless”. Make it easier: one visit, one tablet, one reminder. Older Indian work on **deprivation** by Durganand Sinha, Girishwar Misra and others said the same. The lack lies in the surroundings, not in the person.

### A circle, and where to break it
Poverty brings mental illness, and mental illness brings poverty.

:::widget flow
{"title": "The poverty and mental illness cycle", "layout": "cycle", "nodes": [{"id": "p", "label": "Poverty", "detail": "Debt, insecure work, poor housing, hunger and less access to care."}, {"id": "s", "label": "Chronic stress and scarcity", "detail": "Constant worry taxes attention and self-control, and exposure to violence and loss rises."}, {"id": "m", "label": "Mental illness", "detail": "Depression, anxiety and substance use become more likely: social causation."}, {"id": "w", "label": "Lost work and costs of care", "detail": "Illness reduces earning and adds health costs, pushing families deeper into poverty: social drift."}], "edgeLabels": {"p>s": "creates", "s>m": "raises risk of", "m>w": "leads to", "w>p": "deepens"}, "caption": "Breaking the loop works from both sides: cash transfers improve mental health, and treatment helps people return to work."}
:::

Money given to very poor families improves mental health a little, and treatment helps people back to work. Ask every patient: “How will you pay for this?” Then bring in the social worker.

### Disability: what is the problem?
Farhan uses a wheelchair. The bank has three steps. What is disabling him?
- The **medical model** says: his legs.
- The **social model** says: the steps. People are disabled by barriers in society.
- The WHO's **ICF** joins both: the body, what a person can do, and the surroundings.

India's **Rights of Persons with Disabilities Act** of 2016 counts **21 conditions**. Mental illness, autism, specific learning disability and intellectual disability are among them. It forbids discrimination. Several benefits need a certificate of 40% or more, a **benchmark disability**. Many families do not know this, so tell them.

### Leaving home
The census of 2011 counted about **45 crore** people who had moved within India. Many moved for marriage or work. A move can open a life. It can also mean bad housing, no papers, no friends, and children left behind.

The lockdown of 2020 showed it to all, when workers walked home for hundreds of kilometres. Refugees often carry trauma with them. What happens **after** they arrive, such as years of waiting, can harm as much as what they fled from.

### How stigma is made
Erving Goffman described [[stigma = a mark that makes others see a whole person as less worth]]: a “spoiled identity”. Bruce Link and Jo Phelan showed the steps.

:::widget flow
{
  "title": "How stigma is built (Link and Phelan)",
  "layout": "chain",
  "nodes": [
    { "id": "l", "label": "Labelling", "detail": "A difference is noticed and named: “mental case”." },
    { "id": "s", "label": "Stereotyping", "detail": "The label is linked to negative traits: dangerous, weak, unreliable." },
    { "id": "sep", "label": "Separation", "detail": "“Us” and “them”." },
    { "id": "st", "label": "Status loss and discrimination", "detail": "Fewer jobs, marriage proposals, friendships, services." },
    { "id": "p", "label": "Power", "detail": "All of this happens only when the labelling group has social, economic or political power." }
  ],
  "caption": "Self-stigma follows when people apply these steps to themselves. Contact with people with lived experience breaks the chain best."
}
:::

- **Public stigma**: what others think. “Don't marry into that family.”
- **Self-stigma**: when the person believes it. “Why try?”
- **Structural stigma**: when it sits in rules and budgets.

What helps most is **contact**: to meet and hear someone who has lived with the illness. A lecture alone does less. You begin with words: “a person with schizophrenia”, never “a schizophrenic”.

### Three kinds of violence
Johan Galtung saw that violence is more than a blow.

:::widget flow
{
  "title": "Galtung's three forms of violence",
  "layout": "tree",
  "nodes": [
    { "id": "v", "label": "Violence", "detail": "Avoidable harm to human needs." },
    { "id": "d", "label": "Direct", "parent": "v", "detail": "Visible harm by a person or group: a beating, a riot." },
    { "id": "s", "label": "Structural", "parent": "v", "detail": "Harm built into systems: poverty, caste exclusion, unequal access to health." },
    { "id": "c", "label": "Cultural", "parent": "v", "detail": "Ideas, stories and symbols that make the other two seem normal or right." }
  ],
  "caption": "Positive peace means removing structural and cultural violence, not just stopping direct violence."
}
:::

:::widget sort
{
  "prompt": "Direct, structural or cultural violence (Galtung)?",
  "buckets": ["Direct", "Structural", "Cultural"],
  "items": [
    { "text": "A mob attack on a family", "bucket": 0 },
    { "text": "Villages in a district without a single clinic within 30 km", "bucket": 1 },
    { "text": "Proverbs and films that present wife-beating as normal discipline", "bucket": 2 },
    { "text": "Caste-based exclusion from a village well", "bucket": 1 },
    { "text": "Beliefs that one community is naturally inferior", "bucket": 2 },
    { "text": "Police beating a protester", "bucket": 0 }
  ]
}
:::

**Negative peace** means that nobody is shooting. **Positive peace** means that there is justice and cooperation too. [[The psychology of aggression -> social/3.4]] looks at the single act.

:::safety Children
Everyone who learns of sexual abuse of a child, or suspects it, **must** report it. The **POCSO Act** of 2012 says so. The report goes to the police or the Special Juvenile Police Unit. This is stronger than confidentiality. Childline: 1098. Tell your senior at once, do not question the child again and again, and keep the child safe today.
:::

### From enemies to neighbours
Two classic studies show the way.

**Gordon Allport's contact hypothesis**: meeting reduces prejudice if four things are given. The two sides have **equal status**, a **common goal**, they **work together**, and **those in charge** support it. More than 500 studies agree, and even weaker contact helps a little.

**Muzafer Sherif's Robbers Cave study**: boys in a summer camp became bitter rivals through competition. Eating together did not help. Repairing the water supply together did. This is a [[superordinate goal = a goal both groups want and neither can reach alone]]. An earlier camp had failed, because the boys refused to become enemies. [[What reduces conflict between groups -> social/3.2]] goes further.

### Finding a way out of a quarrel
Roger Fisher and William Ury give four rules:
1. Separate the people from the problem.
2. Look at **interests**, not positions. Two sisters fight for one orange. One wants the juice, the other the peel.
3. Find several ways in which both gain.
4. Use a fair measure that both accept.

### Satyagraha
Gandhi's **satyagraha** is also studied as a psychology of conflict: hold firmly to the truth, do not harm the other, and be ready to suffer in order to win him over. One strike in his own city shows how it works.

:::example Gandhi and the Ahmedabad mill strike, 1918
In 1918, textile workers in **Ahmedabad** demanded higher wages. Gandhi supported them but insisted on nonviolence and on keeping the relationship with the mill owners, led by **Ambalal Sarabhai**, whose sister **Anasuya Sarabhai** led the workers. 

When the strike weakened, Gandhi began his first public fast in India, not against the owners but to strengthen the workers' resolve. The dispute went to **arbitration** and the workers received a raise. It shows several conflict-resolution principles at once: focus on interests, keep the relationship, use objective criteria (arbitration), and refuse violence.
:::

He kept the bond with the owners, asked for a neutral judge, and used no force. Compare this with the four rules above.

:::trap No mediation when one side is afraid
These rules need two sides who can both speak freely. Where there is violence at home, talks between the two can put her in danger. Safety comes first.
:::

:::recall
1. What is the gender similarities hypothesis? || Men and women are similar on most psychological variables (2005).
2. What did the Tamil Nadu sugarcane study show? || The same farmers performed worse on cognitive tests before harvest (when poor) than after, showing scarcity's mental load.
3. Contrast the medical and social models of disability. || Medical: disability is a problem in the person. Social: people are disabled by barriers in society.
4. How many conditions does the RPwD Act 2016 recognise? || Twenty-one.
5. Name Link and Phelan's components of stigma. || Labelling, stereotyping, separation, status loss, discrimination, dependent on power.
6. Name Allport's four conditions for contact. || Equal status, common goals, intergroup cooperation, support from authorities.
7. What is structural violence? || Harm built into social systems, such as poverty or exclusion (Galtung).
:::

:::mcq
Q: Rival groups at a camp became friendly only after working together to fix the water supply. This shows the power of:
- Mere contact alone
- Cultural violence
- Self-stigma
- *Superordinate goals
> They needed each other to get water: superordinate goals. Mere contact alone, such as eating together, had not helped. Cultural violence means ideas that excuse harm. Self-stigma is turning prejudice against oneself.

Q: A person with schizophrenia stops applying for jobs because she believes "people like me can't work". This is:
- Public stigma, with fear in others
- *Self-stigma, with a "why try" effect
- Structural stigma, set in the rules
- Discrimination by an employer
> She has taken the prejudice into herself: self-stigma, with a “why try” effect. Public stigma is what others think. Structural stigma sits in rules. Discrimination by an employer would be a refusal, and nobody has refused her yet.

Q: Which statement reflects the social model of disability?
- Disability is a medical problem in the body that has to be cured
- Disability is caused by karma and has to be accepted patiently
- *A wheelchair user is disabled by the lack of ramps, not by her legs
- Disability is the same as illness and should be treated by doctors
> The missing ramp disables, not her legs: that is the social model. A medical problem to be cured is the medical model. Karma is a belief about causes. Disability is not the same as illness.
:::

## 2.6 Level check · Beginner [core][beginner]
Score 80% or more to open the Advanced level.

:::mcq
Q: Ader and Cohen's experiment showed that immune suppression could be:
- Caused by viruses only
- Reversed by exercise
- Inherited
- *Classically conditioned
> Sweet water alone brought the effect, so it was classically conditioned. It was not caused by viruses only, not reversed by exercise and not inherited: the rats had learnt it.

Q: In Cohen's 1991 study, higher stress predicted:
- *Greater risk of catching a cold after exposure
- Faster healing of small skin wounds
- A better response to a flu vaccine
- No change in the risk of catching a cold
> More stress meant a greater risk of catching a cold after exposure. Faster wound healing and a better vaccine response are the opposite of what stress does. No change in infection was not what they found.

Q: Leventhal's model is about:
- *Illness representations that guide coping
- Stages of change in a health habit
- Leadership styles and group work
- Three levels of preventing illness
> Leventhal described illness representations that guide coping. Stages of change belong to Prochaska and DiClemente, leadership styles to work psychology, prevention levels to Caplan.

Q: Which is NOT part of Ley's cognitive hypothesis of adherence?
- Understanding of advice
- Memory for advice
- *Perceived severity
- Satisfaction with care
> Perceived severity belongs to the Health Belief Model. Understanding, memory and satisfaction are Ley's three.

Q: Werner's Kauai study is best known for showing:
- That all high-risk children develop serious problems by the time they are adults
- *That many high-risk children grow into competent adults, helped by protective factors
- That resilience is purely genetic, so family and school make little difference
- That post-traumatic growth is universal in children who grow up in poverty
> About a third of the high-risk children became competent adults, helped by protective factors. So not all high-risk children develop problems. The study did not show that resilience is purely genetic, and PTG was not its subject.

Q: In Snyder's hope theory, "I can find several ways to reach my goal" reflects:
- Agency
- Optimism
- Self-efficacy
- *Pathways
> Several ways to the goal: pathways. Agency is the will. Optimism is a general expectation of good. Self-efficacy is being sure that one can do a task.

Q: Which is a domain of post-traumatic growth?
- Avoidance of reminders
- Hyperarousal
- *New possibilities
- Re-experiencing
> New possibilities is one of the five areas of growth. Avoidance, hyperarousal and re-experiencing are groups of PTSD symptoms.

Q: A worker who helps train new colleagues without being asked is showing:
- Continuance commitment to the job
- *Organisational citizenship behaviour
- Job strain from high demands
- The halo effect in teamwork
> Helping without being asked is organisational citizenship behaviour. Continuance commitment is staying because leaving costs too much. Job strain is high demand with low control. The halo effect is a mistake in rating.

Q: Karasek's model identifies the most stressful jobs as those with:
- *High demand and low control
- Low demand and high control
- High demand and high control
- Low demand and low control
> Much to do and nothing to decide: high demand and low control. Low demand and high control is a relaxed job. High demand and high control can be exciting. Low demand and low control is dull.

Q: Mapping driving and restraining forces before a change is:
- Appreciative inquiry
- Process consultation
- Survey feedback
- *Force-field analysis
> Listing what pushes and what holds back is force-field analysis. Appreciative inquiry begins with what works. Process consultation helps a group see how it works. Survey feedback shows it its own answers.

Q: Community psychology formally began at:
- *Swampscott
- Boulder
- Vail
- Hawthorne
> Swampscott, 1965. Boulder and Vail were about training clinical psychologists. Hawthorne was a factory.

Q: Screening schoolchildren for early signs of reading difficulty is:
- Primary prevention
- Tertiary prevention
- *Secondary prevention
- Empowerment only
> The signs are there and are found early: secondary prevention. Primary prevention comes before any sign. Tertiary prevention limits the harm later. Empowerment only would mean gaining control over one's life.

Q: Tele-MANAS can be reached on:
- 112
- 108
- *14416
- 1098
> 14416 is Tele-MANAS. 112 is the emergency number, 108 the ambulance in most states, and 1098 is for children.

Q: Keeping one's heritage culture while joining the new culture is:
- Assimilation
- Separation
- Marginalisation
- *Integration
> Both cultures together: integration. Assimilation gives up the old one. Separation stays out of the new one. Marginalisation has neither.

Q: Galtung's term for the presence of justice and cooperation, not merely the absence of war, is:
- Negative peace
- *Positive peace
- Structural peace
- Cultural peace
> Justice and cooperation are positive peace. Negative peace is only the absence of war. Structural and cultural are Galtung's words for kinds of violence, not of peace.
:::
`;
