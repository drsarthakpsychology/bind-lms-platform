/* Module · Psychodynamics, Parts III and IV (Advanced level and exam zone). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: formulation, brief therapy and the evidence

## 3.1 The psychodynamic formulation [core][advanced]
You now have several pairs of glasses: conflict, inner relationships, a fragile self, attachment. In front of you sits one person. How do you turn all this into something useful, on one page?

### A story that can be wrong
A **formulation** is a short explanation of **why this person has this problem now**, and of what is likely to happen in treatment. A diagnosis says **what**. The formulation says **why**, and **what next**.

A good one can turn out to be wrong. "She has low self-esteem" explains nothing, because it fits everyone. "She becomes low when she does better than her family, so she may leave therapy when it begins to help" says something you can check. The general form, used in every case sheet, is in [[the summary and the formulation -> case-sheet/3.1]]. This section shows the psychodynamic form.

### Its five parts
Tap through the tree. The branch in the middle is the heart. The others keep it honest and make it useful.

:::widget flow
{
  "title": "The five-part psychodynamic formulation",
  "layout": "tree",
  "nodes": [
    { "id": "f", "label": "Formulation", "detail": "A short, testable story: why this person, this problem, now, and what will happen in treatment." },
    { "id": "sum", "label": "1 · Summary", "parent": "f", "detail": "Who, what problem, what trigger, in two or three lines." },
    { "id": "non", "label": "2 · Non-dynamic factors", "parent": "f", "detail": "Biology, illness, substances, temperament, poverty or ongoing abuse. Named so the dynamic story does not over-explain." },
    { "id": "core", "label": "3 · Core explanation", "parent": "f", "detail": "The central conflict or deficit, how it developed, how the trigger set it off." },
    { "id": "tri", "label": "Triangles", "parent": "core", "detail": "Malan: feeling, anxiety, defence; and current, past, therapist." },
    { "id": "ccrt", "label": "CCRT", "parent": "core", "detail": "Luborsky: Wish, Response of Other, Response of Self." },
    { "id": "cd", "label": "Conflict or deficit", "parent": "core", "detail": "Two wishes clashing, or a capacity never built, or both." },
    { "id": "tr", "label": "4 · Predicted transference", "parent": "f", "detail": "How the pattern will show with the therapist, and which resistances to expect." },
    { "id": "tx", "label": "5 · Treatment implications", "parent": "f", "detail": "Expressive or supportive, brief or long, the focus, and what to watch for." }
  ],
  "caption": "Part 4 makes the formulation testable: if the predicted transference never appears, revise it."
}
:::

### Why the second part matters
**Non-dynamic factors** means everything that is not an inner conflict: illness, medicines, substances, inherited risk, temperament, debt, violence at home. Name them **before** you explain anything.

A tired, slow, low woman may have an underactive thyroid. A frightened wife may be frightened because her husband hits her. No childhood story is needed for that, and telling one would be cruel. If the danger is still going on, safety comes first and the formulation waits.

### Malan's triangle of conflict
Now the heart of the matter. Three tools help you find it. **David Malan**, in London, drew two triangles. The first shows what happens **inside** a person: a hidden feeling stirs anxiety, and anxiety calls up a defence. You know this chain from signal anxiety.

:::widget flow
{
  "title": "Malan's triangle of conflict",
  "layout": "cycle",
  "nodes": [
    { "id": "feel", "label": "Hidden feeling", "detail": "The true feeling or impulse: grief, anger, longing for closeness. It is what the work aims to reach." },
    { "id": "anx", "label": "Anxiety", "detail": "As the feeling rises, so does fear: of falling apart, of hurting someone, of being rejected." },
    { "id": "def", "label": "Defence", "detail": "Joking, changing the subject, intellectualising, smiling. It brings relief and keeps the feeling out." }
  ],
  "edgeLabels": { "feel>anx": "stirs", "anx>def": "triggers", "def>feel": "blocks" },
  "caption": "Work starts at the defence corner, eases the anxiety, and only then reaches the feeling."
}
:::

You meet the corners in the opposite order. First you see the defence, then you sense the anxiety, and last comes the feeling. So work in that order too.

### Malan's triangle of person
The second triangle shows **where** the same pattern turns up:

- with **current people**: husband, boss, friends
- with **past people**: usually the parents
- with the **therapist**, in this room

Take a man who jokes whenever grief comes near. He jokes with his wife. He joked at his father's bedside. Now he jokes with you. An interpretation that joins all three corners is the strongest, because he can feel it happening as you speak. Offer it late, and gently.

### Luborsky's CCRT
**Lester Luborsky** listened to the small stories people tell about others. He found one theme in most of them and called it the **Core Conflictual Relationship Theme**, CCRT. It has three parts: a **Wish**, the expected **Response of Other**, and the **Response of Self**. See how the three close into a circle.

:::widget flow
{
  "title": "The CCRT as a self-fulfilling loop",
  "layout": "cycle",
  "nodes": [
    { "id": "w", "label": "Wish", "detail": "'I want to be cared for.'" },
    { "id": "ro", "label": "Expected Response of Other", "detail": "'They will find me a burden.'" },
    { "id": "rs", "label": "Response of Self", "detail": "'So I go quiet, do everything myself, and feel bitter.'" },
    { "id": "real", "label": "Others' actual response", "detail": "Seeing her cope alone, others do not offer help. The expectation seems confirmed." }
  ],
  "caption": "Change in therapy usually shows first in RO and RS: the wish stays, but the expected and actual responses soften."
}
:::

Think of Kabir and his emails. He wants rest and approval, expects contempt, and works until two. When therapy goes well the wish usually stays. The expectation and the reaction become softer.

### Finding the three parts
Meera tells you about one evening. What does she want, what does she expect, and what does she do?

:::widget sort
{
  "prompt": "Meera says: “I'd love my husband to ask how my day was. But he'd only be bored, so I keep quiet, cook, and feel resentful all evening.” Sort each part into the CCRT.",
  "buckets": ["Wish", "Response of Other (expected)", "Response of Self"],
  "items": [
    { "text": "To be asked about and taken interest in", "bucket": 0 },
    { "text": "He would be bored by her", "bucket": 1 },
    { "text": "Keeps quiet and busies herself", "bucket": 2 },
    { "text": "Feels resentful all evening", "bucket": 2 }
  ]
}
:::

The quickest way to practise is to ask a client for one real evening, not for "my marriage in general".

### Conflict or something missing?
Some problems are best explained by **conflict**: two wishes that collide. Others are explained by a **deficit**: an ability that was never built, such as calming oneself. Freud and ego psychology look for conflict. Kohut and attachment researchers look for a deficit.

It changes what you do. A conflict you help to **uncover**. A missing ability you help to **build**. A man who swallows his anger may need to find it. A man who explodes ten times a day has found it, and needs something else. Many people need both.

### Four ways to go wrong
- **Wild analysis**: a deep interpretation from thin evidence. "Your headache is your hatred of your mother."
- **Explaining everything**: forgetting illness, medicines, poverty, or abuse that is still going on.
- **Ignoring culture**: calling a close joint family "enmeshed" without asking what it is like for the person.
- **A story that cannot be tested**: a formulation should predict something, for example how she will react to your holiday.

:::deeper Can two therapists agree on a formulation?
Better than you might expect, if they use a system. Trained raters agree fairly well on the parts of a CCRT.

Two larger systems exist. The German **OPD** rates a person on five lines: experience of illness, relationships, conflicts, inner structure and diagnosis. The **Psychodynamic Diagnostic Manual** describes personality styles and levels beside the symptoms. Both give a shared language. Neither replaces DSM or ICD.
:::

:::recall
1. Name the five parts of a psychodynamic formulation. || Summary, non-dynamic factors, core psychodynamic explanation, predicted transference and resistance, treatment implications.
2. Draw Malan's triangle of conflict in words. || Hidden feeling, then anxiety, then defence.
3. Name the three corners of the triangle of person. || Current people, past people, the therapist.
4. Expand CCRT and its three parts. || Core Conflictual Relationship Theme: Wish, Response of Other, Response of Self.
5. Give three pitfalls in psychodynamic formulation. || Wild analysis, explaining everything (ignoring biology and social factors), culture-blind norms, untestable stories.
:::

:::mcq
Q: In Malan's triangle of conflict, a man who smiles and jokes (A) whenever grief about his father (B) approaches, because he fears breaking down (C), shows A, B and C as:
- Feeling, defence, anxiety
- *Defence, feeling, anxiety
- Anxiety, feeling, defence
- Defence, anxiety, feeling
> Joking keeps the feeling away, so A is the defence. Grief is the hidden feeling, B. The fear of breaking down is the anxiety, C. Every other order puts one of these names on the wrong corner.

Q: Which component of a psychodynamic formulation guards against explaining everything psychologically?
- Predicted transference
- *Non-dynamic factors
- Summary statement
- Treatment implications
> Naming illness, substances, money and danger, the non-dynamic factors, stops you from explaining everything psychologically. The predicted transference tells you how the pattern will show in the room. The summary only says who and what. The treatment implications say what to do.

Q: A trainee writes, "Mrs Rao's sadness comes from deep unconscious pain." What is the main weakness of this as a formulation?
- It names a feeling, and a formulation should describe only behaviour
- *It fits anyone and predicts nothing, so it can never be shown wrong
- It mentions the unconscious, which modern therapists no longer accept
- It is too short, because a formulation should fill at least two pages
> The sentence would fit any sad person and predicts nothing, so it cannot be tested. Naming a feeling is fine and often needed. Unconscious processes are still widely accepted. Length is not the problem, because a good formulation may be short.
:::

## 3.2 Worked formulations: Indian and global cases [core][advanced]
A formulation is learned by doing, like taking blood. Here are three people. Before you open each step, say your own answer aloud. You already know every idea that is needed.

### Say how sure you are
First, one habit that makes your work trustworthy. Mark how far each sentence is from what you saw.

| Level | Example |
|---|---|
| **Observation** | "He smiled as he described the death" |
| **Small step** | "He seems to keep sadness out of view" |
| **Big step** | "He defends against grief for a father he longed for" |

All three may stand in a report. The third must sound like a guess, and it needs the first beside it. Then add one more line: what would make you change your mind?

### Case 1: depression after good news
Most depressions begin after a loss. This one began after a promotion. Keep asking why success could be dangerous.

:::widget worked
{
  "title": "Case 1 · Meera, 29, Pune: depression after a promotion",
  "steps": [
    { "q": "Summary: Meera, an IT team lead, developed low mood, poor sleep and self-criticism soon after being promoted. She says, “I don't deserve it, they'll find out I'm a fraud.” What is striking about the trigger?", "a": "It is a success, not a loss. Depression after success suggests that achievement itself carries danger for her." },
    { "q": "Non-dynamic factors?", "a": "Family history of depression in her mother; hypothyroidism ruled out; long working hours with little sleep; she lives away from family. These raise vulnerability and are treated in their own right." },
    { "q": "History: the eldest daughter; her mother was often ill and Meera ran the household from age ten. Her younger brother's needs came first. What conflict might success stir?", "a": "Guilt about surpassing others (her mother, her brother) and a belief that her own needs are selfish. Success threatens her role as the one who gives, not the one who gets. Superego anxiety: 'Who am I to have this?'" },
    { "q": "Triangle of person: where does the pattern appear now?", "a": "With her team (she takes on everyone's work), with her husband (she never asks for help), and her mother (still the carer)." },
    { "q": "Predicted transference and resistance?", "a": "She will be a 'good patient', apologise for taking time, avoid expressing needs or anger to the therapist, and may want to end early when she starts feeling better, to avoid feeling she is taking too much." },
    { "q": "Treatment implications?", "a": "Time-limited dynamic therapy focused on her conflict about deserving, alongside behavioural steps for sleep. Watch for her caretaking of the therapist; welcome any criticism she voices. Consider medication if severe." }
  ],
  "yourTurn": [
    { "q": "Write the core psychodynamic explanation for Meera in two sentences.", "a": "Meera learned early that she was valued for looking after others and that her own needs were selfish; success activates guilt about surpassing her mother and brother and a fear of being exposed as undeserving. Unable to enjoy or claim the promotion, she turns the conflict against herself as self-criticism and depression." }
  ]
}
:::

Notice the treatment. The therapist will be glad when Meera complains about something. With this pattern, a complaint is progress.

### Case 2: "I wasn't close to Dad"
Daniel gives you the answer in his first sentence, and denies it in the same breath. Keep the four adult attachment styles in mind.

:::widget worked
{
  "title": "Case 2 · Daniel, 41, London: panic after his father's death",
  "steps": [
    { "q": "Summary: Daniel, a solicitor, began having panic attacks four months after his father died. He insists, “I wasn't close to Dad. It's just stress at work.” What do you note?", "a": "The timing links the panic to the loss, while he denies emotional connection. Minimising attachment is a dismissing style." },
    { "q": "Non-dynamic factors?", "a": "Increased caffeine and alcohol since the death; no thyroid or cardiac cause found on work-up; heavy workload. Reduce caffeine and alcohol; consider CBT for panic as an equally evidence-based option." },
    { "q": "History: his father was distant and often away; his mother told him to 'be the man of the house' at age eight. What feelings may be warded off?", "a": "Grief and longing for a father he never had, and anger at being left. Showing need was not allowed." },
    { "q": "Triangle of conflict?", "a": "Feeling: grief, longing and anger. Anxiety: fear of being overwhelmed or seen as weak. Defence: intellectualising, minimising, working harder. When the defence fails, panic breaks through." },
    { "q": "Predicted transference?", "a": "He will present as self-sufficient, treat therapy as a work task, and may dismiss breaks ('Holidays don't bother me') while getting more anxious around them." }
  ],
  "yourTurn": [
    { "q": "Write one interpretation that links all three corners of the triangle of person for Daniel.", "a": "Something like: 'You've told me you didn't need your father, and you hardly mention missing your wife when she travels. I wonder whether, as with your dad, it feels safer not to need me either, and the panic is what happens when that need has nowhere to go.' Offer it tentatively and watch his response." }
  ]
}
:::

There are two good treatments for Daniel. [[Panic disorder -> anxiety/2.2]] responds well to CBT, which has more trials behind it. A dynamic therapy is a fair choice too, above all if he becomes curious about his father. He should hear about both and choose. New chest pain or breathlessness always needs a doctor first.

### Case 3: storms in relationships
Arjun has hurt himself. So the first step comes before any theory.

:::safety Safety before meaning
Ask directly about suicide, about what he did and about what he may do next. See to the wound. Make a [[safety plan -> suicide/3.1]] with him, and tell your senior the same day. Formulate when he is safe.
:::

:::widget worked
{
  "title": "Case 3 · Arjun, 22, Lucknow: storms in relationships",
  "steps": [
    { "q": "Summary: Arjun, a law student, is referred after hurting himself when his girlfriend did not reply for a day. He swings between adoring and despising his friends and teachers. Which level of personality organisation does this suggest?", "a": "Borderline organisation: identity diffusion, splitting, intact reality testing between crises." },
    { "q": "Non-dynamic factors?", "a": "Possible ADHD (school reports of impulsivity); cannabis use most weekends; financial strain at home. Assess and treat these; check suicide risk fully." },
    { "q": "History: father alcoholic and violent at night, affectionate in the mornings. Mother fearful and unpredictable. What does this suggest about his inner relationships?", "a": "An inner world of a needy self with an alternately loving and attacking other, kept apart by splitting. Closeness itself feels dangerous because the loved person may suddenly turn." },
    { "q": "Is this conflict, deficit or both?", "a": "Both: conflict (love and hate for the same people, split apart) and deficit (poor capacity to regulate feelings and to mentalise others' minds under stress)." },
    { "q": "Predicted transference?", "a": "Early idealisation of the therapist, then rage at small disappointments such as a cancelled session. The therapist may feel pulled to rescue or to retaliate." },
    { "q": "Treatment implications?", "a": "A structured, evidence-based approach for borderline patterns (MBT, TFP or DBT), a clear frame and crisis plan, attention to substances and ADHD, and supervision for the therapist's countertransference." }
  ],
  "yourTurn": [
    { "q": "Why would a classic unstructured, interpretive approach be risky here?", "a": "Deep interpretations without structure can overwhelm a fragile self, increase regression and self-harm, and feel like attacks. Models built for this group add a clear frame, focus on present feelings and mentalising, and a crisis plan." }
  ]
}
:::

His childhood was violent, so also check for [[complex PTSD -> trauma/2.2]]. A trauma view and an inner relationships view do not compete. They describe the same boy at the same door, listening to his father's steps.

### What the three have in common
In every case you did the same five things. You looked at **the moment** when it began. You named what is **not** psychological. You found one pattern in **three places**. You predicted how it would show **with you**. And you chose a treatment that fits this person, not your favourite method.

:::recall
1. Why is depression after a success a clue in Meera's case? || It suggests that achievement itself carries danger, here guilt about surpassing others and not deserving.
2. In Daniel's case, which defence fails when panic appears? || Intellectualising and minimising of grief and need.
3. Why is a structured approach preferred for Arjun? || Borderline organisation with self-harm; unstructured deep interpretation can overwhelm and increase regression.
:::

:::mcq
Q: In Case 2, Daniel says breaks in therapy "don't bother me" while becoming more anxious before each one. This best illustrates:
- Concordant countertransference, with the feeling shared
- *A predicted dismissing transference, with the need hidden
- Primary process thinking, with no sense of time
- Sublimation, with the need turned into useful work
> "Breaks don't bother me", said by a man whose anxiety rises before every break, is the dismissing pattern that was predicted, with the need hidden. Countertransference would be the therapist's feeling. Primary process is dream-like thinking. Sublimation would turn the need into something useful.

Q: When formulating, which statement shows the highest level of inference?
- "She cried when she was talking about her mother"
- "She seems to avoid talking about her mother"
- *"She defends against rage at a mother who abandoned her"
- "She is 34, works as a nurse and lives alone"
> "Defends against rage at a mother who abandoned her" goes far beyond what was seen, so it is the highest level of inference. That she cried is an observation. That she seems to avoid the subject is a small step. Her age and work are plain facts.

Q: In Meera's case, which event would best support the formulation?
- She sleeps better after two weeks of going to bed at the same hour
- She says that her colleagues in the office are friendly and helpful
- She remembers that her brother was better at cricket than at school
- *She wants to stop therapy just as she begins to feel better in it
> The formulation predicts that receiving something makes her feel guilty, so wanting to stop as therapy begins to help supports it. Better sleep could follow from the sleep steps alone. Friendly colleagues say little about guilt. Her brother's cricket has no link with her conflict.
:::

## 3.3 Short-term psychodynamic therapies [core][advanced]
Three formulations, and in real life perhaps twelve or sixteen sessions to use them. Is that enough? From the 1960s on, several therapists tried it. They kept the ideas and changed the pace.

### A river and a canal
An open-ended analysis is like a river. It goes where the land takes it. A brief dynamic therapy is a canal: the same water, a chosen direction and a known end.

:::widget compare
{
 "title": "Open-ended analysis and a brief dynamic therapy",
 "a": {
  "label": "Open-ended psychoanalytic therapy",
  "points": [
   "Several sessions a week, often for years",
   "No fixed focus; whatever comes up is followed",
   "Therapist mostly listens and interprets",
   "Transference allowed to deepen over time",
   "Aims at wide change in personality"
  ],
  "summary": "Broad and deep, slow and costly."
 },
 "b": {
  "label": "Brief dynamic therapy",
  "points": [
   "Usually weekly, with an ending date set at the start",
   "One agreed focus: a conflict, pattern or loss",
   "Therapist is active and keeps returning to the focus",
   "Transference linked early to the focus",
   "Aims at change in one key area, then follow-up"
  ],
  "summary": "Focused and time-limited, but needs careful selection."
 },
 "caption": "Both rest on the same ideas about conflict, defence and transference; they differ in pace, focus and how active the therapist is."
}
:::

### Three things brief models add
All brief models add a **focus**, a **time limit** and a **more active therapist**. The therapist also builds the alliance early, because there is no time to lose. Follow one therapy from beginning to end.

:::widget flow
{
  "title": "The arc of a brief dynamic therapy",
  "layout": "chain",
  "nodes": [
    { "id": "sel", "label": "Assessment and selection", "detail": "Is there motivation, a meaningful relationship, tolerance of feeling, and a response to a trial interpretation?" },
    { "id": "foc", "label": "Agree the focus", "detail": "One conflict, one relationship pattern or one loss, put into words both people accept." },
    { "id": "all", "label": "Build the alliance", "detail": "Agreement on goals and tasks, and a bond. Ruptures are noticed early." },
    { "id": "work", "label": "Active work on the focus", "detail": "The therapist keeps returning to the focus, works with defences and links the triangles." },
    { "id": "end", "label": "Ending as part of the work", "detail": "The known end date stirs feelings about loss and separation, which are worked with, not avoided." },
    { "id": "fu", "label": "Follow-up", "detail": "A review months later checks whether change has held and grown." }
  ],
  "caption": "Brief models keep the core ideas but add a focus, a limit and a more active therapist."
}
:::

The end is not only a date. It stirs up old partings, so it is part of the treatment.

### Who is it for?
Brief therapies that stir up feelings suit people who can bear them. Look for five things:

- **motivation** to understand, and not only to be rid of a symptom
- some [[psychological mindedness = interest in one's own mind, and the ability to think about it]]
- at least **one meaningful relationship**, now or in the past
- the ability to **bear a feeling** and go on talking
- a **focus** that you can find within a session or two

### Who needs something else first
:::safety When not to begin a brief therapy that stirs up feelings
Do not begin with one when there is a high risk of suicide now, active psychosis, or severe dependence on alcohol or drugs. These people need safety, treatment and structure first. They are not "unsuitable for help". They need other help, and often sooner than anyone else.
:::

Three referrals lie on your desk.

:::widget decide
{
  "scene": "You are screening for a brief dynamic therapy of a fixed number of sessions. Three referrals arrive: (A) Farah, 35, grieving her father, functioning at work, has close friends, and can name what she feels. (B) Mr Iyer, 45, chronically suicidal, repeated admissions, uses heroin daily. (C) Lucy, 28, depressed after a break-up, curious about why she picks unavailable partners, one stable friendship since school.",
  "ask": "Who are the best candidates for a brief, interpretive dynamic therapy?",
  "choices": [
    { "label": "Farah and Lucy", "verdict": "best", "outcome": "Both engage, find a focus quickly and finish with measurable improvement.", "why": "Both show motivation, an identifiable focus, ability to tolerate feeling and at least one meaningful relationship: the classic selection criteria." },
    { "label": "All three, since everyone deserves therapy", "verdict": "harm", "outcome": "Mr Iyer becomes more unsettled as defences are challenged, and needs an urgent admission.", "why": "Everyone deserves care, but not the same care. Active suicidality and severe substance use call for stabilisation and a structured, supportive or specialist approach first." },
    { "label": "Only Mr Iyer, because he is the most unwell", "verdict": "ok", "outcome": "He needs help urgently, but an anxiety-provoking brief model is the wrong tool.", "why": "Severity is a reason for help, not for this kind of help. Farah and Lucy would also be left without a good-fit option." }
  ]
}
:::

### The early models
Each founder made one thing the centre. Learn the names through that one thing.

{rows}
| Model | Its centre |
|---|---|
| **Brief focal psychotherapy** (David Malan) | One core conflict, the two triangles |
| **STAPP**, short-term anxiety-provoking (Peter Sifneos) | Well-functioning people, an Oedipal focus, active confrontation |
| **Time-limited psychotherapy, TLP** (James Mann) | The time limit itself, and separation |
| **ISTDP**, intensive short-term dynamic (Habib Davanloo) | Steady challenge of defences to unlock buried feeling |

An **Oedipal focus** means a conflict about rivalry and love among three people.

### The end is the treatment
Mann made the most radical choice. He told people the number of sessions on the first day, and never changed it. How many would you guess?

:::widget guess
{
  "prompt": "James Mann's time-limited psychotherapy uses a fixed number of sessions, set at the start. How many?",
  "min": 4,
  "max": 40,
  "unit": "sessions",
  "answer": [12, 12],
  "reveal": "Twelve. Mann chose a fixed, small number on purpose: the approaching end stirs up the person's lifelong feelings about separation and loss, which then become the work.",
  "clinician": "Mann's TLP: twelve sessions, with a 'central issue' framed as a chronically endured pain, and termination deliberately used to work through separation-individuation. Other brief models usually run from about 12 to 40 sessions; DIT is typically 16 sessions, and PFPP was tested as 24 twice-weekly sessions."
}
:::

### The later models
Later models have a written manual, so that they can be tested. Some are not short, but they grew from the same root.

{rows}
| Model | Its centre |
|---|---|
| **Supportive-expressive** (Lester Luborsky) | Support together with interpretation, guided by the CCRT |
| **TLDP**, time-limited dynamic (Hans Strupp, Jeffrey Binder) | A harmful circle in relationships that repeats |
| **DIT**, dynamic interpersonal (Alessandra Lemma, Mary Target, Peter Fonagy) | Depression, one relationship pattern, mentalising |
| **PFPP**, panic-focused (Barbara Milrod) | Panic linked to separation, independence and anger |

### Two models for borderline personality
Two longer treatments were built for people with borderline personality patterns. In **mentalisation-based treatment (MBT)**, by Anthony Bateman and Peter Fonagy, the person learns to keep thinking about minds when feelings are high. In **transference-focused psychotherapy (TFP)**, by Otto Kernberg's group, the split pictures of people are worked on as they appear with the therapist.

Both have a clear frame and a plan for crises. How they stand beside DBT is told in [[the structured therapies -> personality/3.3]].

:::deeper How strong is the case for each model?
Uneven. Supportive-expressive therapy and MBT have been tested for many years. The trials of ISTDP look good, but many come from a small circle of researchers who also teach it. DIT began with small studies, and a few larger ones have followed. A model without many trials is not proved useless. You simply know less, and you should say so.
:::

:::recall
1. Name four features shared by brief dynamic therapies. || Focus, time limit, active therapist, early alliance work (and careful selection).
2. Give five selection criteria for brief expressive therapy. || Motivation, psychological mindedness, at least one meaningful relationship, tolerance of feeling, a focus found quickly.
3. Match: Mann, Davanloo, Luborsky, Sifneos. || Time-limited psychotherapy; ISTDP; supportive-expressive (CCRT); STAPP.
4. Which two dynamic models were built for borderline personality? || MBT (Bateman and Fonagy) and TFP (Kernberg).
:::

:::mcq
Q: A brief therapy model where the approaching end of treatment is deliberately used to work on lifelong feelings about separation is:
- Davanloo's intensive ISTDP
- *Mann's time-limited psychotherapy
- Mentalisation-based treatment
- Supportive-expressive therapy
> Mann fixed the end on the first day and worked with what it stirs up. ISTDP is known for challenging defences. MBT is about thinking about minds under stress. Supportive-expressive therapy is guided by the CCRT.

Q: Which patient is least suitable for a brief anxiety-provoking dynamic therapy?
- A motivated student with exam anxiety and good friendships
- A widower who can name his grief and has a supportive family
- *A man with daily heroin use and a recent serious suicide attempt
- A nurse who repeats a pattern with controlling partners and is curious why
> Daily heroin use and a recent serious suicide attempt need safety and other treatment first, so he is least suitable. The student has motivation and good friendships. The widower can name his grief and has support. The nurse is curious about her own pattern.

Q: Session 10 of 12. Sushila, who has been open until now, says that therapy "was never that important" and forgets the next session. What is the best first thought?
- The focus was wrong, so a new one should be agreed for the last two weeks
- She has recovered, so the therapist should offer to end one session earlier
- *The coming end has stirred up a feeling, which can be spoken about with her
- She is not motivated, so she was the wrong person for a brief dynamic therapy
> Near a known end, making it small and staying away often guard against a feeling about parting, so this is material for the work. Nothing suggests that the focus was wrong, and there is no time for a new one. Recovery does not explain the sudden change. She was open for ten sessions, so calling her unmotivated does not fit.
:::

## 3.4 The evidence, and the debate about it [core][advanced]
"Psychodynamic therapy is unscientific." "It is as good as CBT." You will hear both, often in the same week, and both are too simple. What can a careful person say? You need only a few ideas from research to say it well.

### Ask three questions of any claim
1. **Compared with what?** Better than waiting is a low bar. Better than another real therapy is a high one.
2. **For which problem?** "Therapy works" means nothing until you say for whom.
3. **How good were the studies?** Many small, weak studies do not add up to one strong one.

A [[meta-analysis = a study that pools the results of many studies into one estimate]] helps with the third question, but only if its studies are sound. More on this in [[reading the evidence -> frontiers/1.2]].

### What the trials show
- **Short-term** dynamic therapy is **better than no treatment or waiting** for depression, for several anxiety problems, for distress felt in the body and for some personality problems.
- **Against CBT** and other established therapies, the differences are usually small.
- For **borderline personality disorder**, the structured models MBT and TFP have been tested in randomised trials. DBT has more trials.
- **Long-term** therapy may help people with complex, lasting problems. The evidence is thinner, and it is disputed.
- There are **fewer and smaller** trials than for CBT. So we are less sure.

### How sure can we be?
Tap down the ladder. Notice that the top step is quite modest, and that the bottom step is a claim you may still hear.

:::widget layers
{
  "title": "How confident can we be? Psychodynamic therapy by claim",
  "shape": "stack",
  "layers": [
    { "label": "Fairly confident", "detail": "Short-term psychodynamic therapy beats waiting list or minimal treatment for depression and several anxiety and somatic presentations." },
    { "label": "Fairly confident", "detail": "Structured dynamic treatments (MBT, TFP) help borderline personality disorder, alongside DBT and other specialist models." },
    { "label": "Moderately confident", "detail": "In head-to-head trials, results are broadly similar to CBT and other bona fide therapies for depression. True equivalence needs larger trials." },
    { "label": "Uncertain", "detail": "Gains keep growing after therapy ends. Suggested by some studies, sensitive to method and few in number." },
    { "label": "Uncertain", "detail": "Long-term therapy is better than shorter therapy for complex, chronic problems. Meta-analyses disagree." },
    { "label": "Not supported", "detail": "Psychoanalysis is the only route to lasting change; every symptom has an Oedipal cause." }
  ],
  "caption": "Confidence depends on the number, size and quality of trials, not on how persuasive the theory sounds."
}
:::

### Both sides of the argument
| Those in favour say | Those against say |
|---|---|
| Its effects are about as large as those of other therapies | Many trials are small and could mislead |
| People go on improving after it ends | Few studies show this, and the result depends on the method |
| Trials find no clear difference from CBT | Small trials find "no difference" by default |
| It reaches the personality, not only the symptom | That is harder to measure, and seldom measured |

One problem touches every school. It is called **researcher allegiance**: trials tend to favour the therapy that their authors believe in. Always look at who did the study.

### Why "no difference" proves so little
Two weighing scales show the same weight for a mango and a slightly heavier mango. Are the mangoes equal, or are the scales too rough?

A small trial is a rough scale. It misses real differences. To show that two therapies are truly **equivalent**, you need many people, and you must fix beforehand how small a gap you will ignore. A small trial that "found no significant difference" has shown neither equality nor a winner. It has shown that we need a better scale.

### Weigh these claims
:::widget sort
{
  "prompt": "How strong is each claim, as of the current evidence?",
  "buckets": ["Reasonably well supported", "Mixed or disputed", "Not supported"],
  "items": [
    { "text": "Short-term psychodynamic therapy is better than waiting list for depression", "bucket": 0 },
    { "text": "Long-term psychodynamic therapy is clearly superior to shorter therapies for complex problems", "bucket": 1, "why": "Early meta-analyses suggested this; later re-analyses and critiques found the comparisons weak." },
    { "text": "Psychoanalysis is the only therapy that produces lasting change", "bucket": 2 },
    { "text": "Structured dynamic therapies (MBT, TFP) help borderline personality disorder", "bucket": 0 },
    { "text": "Psychodynamic therapy and CBT give broadly similar results for depression in head-to-head trials", "bucket": 1, "why": "Largely true in existing trials, but few are large enough to prove true equivalence." },
    { "text": "Every psychological symptom has an Oedipal cause", "bucket": 2 }
  ]
}
:::

:::analogy The dodo bird verdict
In *Alice in Wonderland* a dodo bird ends a race with, "Everybody has won and all must have prizes." Saul Rosenzweig borrowed the line in 1936 for the finding that good therapies give similar results. It is only partly true. For phobias and OCD, facing the fear does clearly better.
:::

### What to tell a patient
A fair answer in the clinic might be: "For depression, several talking therapies help about equally. CBT has been studied the most. A dynamic therapy has also been tested, and it looks more at your relationships. What matters is what you want to work on, and what is available here."

You offer a choice, you name the difference in evidence, and you do not sell. For OCD, phobias or PTSD, first tell the person about the treatments that have clearly the best proof.

### The long-term debate
In 2008 a pooling of trials reported that long therapies do better than shorter ones for complex problems. Critics soon found faults in how the effects were worked out and in what the therapy was compared with. Another team pooled the trials differently and found no clear advantage.

A later trial in London gave about 18 months of dynamic therapy to people whose depression had resisted other treatment. At the end the two groups did not differ much. At follow-up, those who had had the therapy were doing better. That is one trial: hopeful, not decisive. The question is still **open**.

### What guidelines do with it
Guidelines weigh amount and quality of evidence, and also cost. The British depression guideline lists short-term dynamic therapy as one choice among several. It suggests that it may suit people whose difficulties in relationships feed the depression. A lower place in such a list mostly means "less tested". It does not mean "shown to be worse".

:::recall
1. Summarise the evidence for short-term psychodynamic therapy in one line. || Better than no treatment for depression and several anxiety and personality problems; usually similar to other bona fide therapies; fewer and smaller trials.
2. What is researcher allegiance? || The tendency of trials to favour the therapy the researchers prefer.
3. What is the dodo bird verdict? || The finding that different bona fide therapies tend to produce similar outcomes ("all must have prizes").
4. Why can't a small trial prove two therapies are equivalent? || Equivalence needs large samples; small trials often show "no difference" simply because they lack power.
:::

:::mcq
Q: A small trial finds no significant difference between psychodynamic therapy and CBT for anxiety. The most accurate conclusion is:
- The two therapies are proven equivalent, so no more studies are needed
- Psychodynamic therapy is superior, because it matched a stronger rival
- *The trial cannot rule out a meaningful difference; larger studies are needed
- CBT is useless for anxiety, because it did no better than another therapy
> A small trial can miss a real difference, so it cannot rule one out, and larger studies are needed. That is why equivalence is not proven. Nothing here shows that psychodynamic therapy is superior. Nothing shows that CBT is useless.

Q: Which statement about long-term psychodynamic psychotherapy (LTPP) is fairest?
- It is proven superior to all shorter treatments, so it should be offered to anyone with a complex problem
- It has no evidence at all, because nobody has ever studied a treatment that lasts longer than one year
- *Some meta-analyses support it for complex problems, but their methods were disputed and the question remains open
- It is recommended first line for all depression, because its effects have been shown to last longest
> Some poolings support it for complex problems, and their methods were disputed, so the question is open. It is not proven superior to all shorter treatments. It is wrong that there is no evidence at all. It is not the first choice for all depression.

Q: A new trial finds that one therapy is far better than CBT. All its authors invented that therapy and trained the therapists in both groups. What is your best first reaction?
- *Wait for a trial by an independent team, because allegiance may be at work
- Accept the result, because the people who invented a method know it the best
- Reject the result, because inventors of therapies are always dishonest people
- Ignore the trial, because therapies can never be compared with each other fairly
> Authors who believe in a therapy tend to find that it wins, so you wait for an independent team. Knowing the method well does not remove this bias. Allegiance is not dishonesty, since it mostly works without intention. Therapies can be compared, if experts of both sides take part.
:::

## 3.5 Indian perspectives: Bose, the family and the self [core][advanced]
Everything so far was thought out mostly in Vienna, London and Chicago. Does it fit a joint family in Kolhapur? India has asked this question for a hundred years, and its first answer came from a man who wrote to Freud and told him where he was wrong.

### Girindrasekhar Bose of Calcutta
**Girindrasekhar Bose** (1887 to 1953) was a doctor who began to treat people by listening, working out much of his method **by himself**. His thesis of 1921 was on repression. He sent it to Freud, and the two wrote to each other for many years, politely and often in disagreement.

In **1922** he founded the **Indian Psychoanalytic Society** in Calcutta and led it until he died. He taught at the University of Calcutta, which had India's first university department of psychology. He also helped to start one of the first psychiatric clinics in a general hospital. More about him is in [[the pioneers -> foundations/3.2]].

### The theory of the opposite wish
Bose's own idea is simple and strange. **Every wish comes with its opposite.** The wish to hit comes with a wish to be hit. The wish to lead comes with a wish to be led. We are aware of one side. The other is repressed, and still it presses for its turn.

:::example The son who gives orders
Harish, 45, decides everything in his house. After a minor illness he lets his wife feed him with a spoon, long after he is well. For Bose, the wish to be a cared-for child was there all along, beneath the wish to be in charge.
:::

A cure, he thought, lets a person feel **both** sides. That is close to what Klein called the depressive position: holding two opposite feelings at once.

### Where Bose and Freud parted
Freud said that in every boy there is love for the mother, rivalry with the father, and fear of being castrated as a punishment. He called this the **Oedipus complex** and believed that it was the same everywhere.

Bose doubted it. In the Indian men he treated he found less fear of castration, and a strong wish to **be like the mother**, even to be a woman. Freud did not accept this. Bose's point remains important for you: a theory made in one kind of family should be tested in another.

### Three writers on the Indian self
- **Sudhir Kakar** described a long and close early bond with the mother in many Hindu families, a father who enters later and from further off, and many caretakers around the child.
- **Alan Roland** treated patients in India, Japan and America. He wrote of a **familial self**: a self felt through relationships, rank and family honour, with a private inner self beside it.
- **J. S. Neki** described therapy on the model of guru and chela, which you met earlier.

"What will people say?" has a different weight for a familial self. It is not simply weakness.

### Use them as questions
:::trap India is not one family
A Bengali professional household, an Adivasi village in Jharkhand and a Mumbai founder who grew up in Dubai do not share one self. Kakar has been criticised for making some communities stand for all. Use these writers for **questions to ask**, never for conclusions about the person in front of you.
:::

Good questions are: "Who decided about this in your family?" "Who would you tell first?" "Whose disappointment is hardest to bear?"

### When the whole family is the patient
Psychodynamic work looks at relationships **inside** one mind. **Family systems** thinking looks at the relationships in the room. The two are neighbours. Read each idea as a sentence that you could hear at home.

{rows}
| Idea | In plain words |
|---|---|
| **Differentiation of self** (Murray Bowen) | Staying yourself while staying close |
| **Triangulation** (Bowen) | Two people in tension pull in a third, often a child |
| **Multigenerational transmission** (Bowen) | Patterns handed down from grandparents to grandchildren |
| **Enmeshment and disengagement** (Salvador Minuchin) | Borders inside the family that are too blurred, or too rigid |
| **Homeostasis** | One person's symptom may keep the whole family in balance |

How such families are helped is in [[family and systemic therapy -> therapies/2.5]].

### How a child gets pulled in
Follow a triangle as it closes. Where would you try to open it?

:::widget flow
{
  "title": "How triangulation keeps a problem going",
  "layout": "cycle",
  "nodes": [
    { "id": "t", "label": "Tension between two", "detail": "Parents disagree about money, in-laws or the father's absence." },
    { "id": "a", "label": "Anxiety rises", "detail": "Neither can bear the conflict directly." },
    { "id": "pull", "label": "A third is pulled in", "detail": "A child becomes confidant, messenger or the 'problem' everyone worries about." },
    { "id": "calm", "label": "Pair calms for now", "detail": "Talking about the child's headaches is easier than talking about the marriage." },
    { "id": "stuck", "label": "Conflict never resolved", "detail": "The real issue stays untouched, so tension builds again and the child's role hardens." }
  ],
  "caption": "Systems work aims to take the child out of the triangle and help the pair talk directly."
}
:::

### Ananya's headaches
Her headaches are real, and doctors have looked for a cause first. Which answer helps her without insulting a close family?

:::widget decide
{
  "scene": "Ananya, 17, in Jaipur, has severe headaches with no medical cause, worst on days her parents argue. Her mother tells you, in front of her, “She is my only friend. She understands me, not her father.” Her father works away and visits on weekends.",
  "ask": "What is the most useful systems-informed reading, without imposing a Western ideal?",
  "choices": [
    { "label": "Label the family as enmeshed and advise Ananya to move to a hostel to become independent", "verdict": "harm", "outcome": "The family feels judged; the mother becomes more anxious and Ananya's headaches worsen.", "why": "Closeness is not a disorder, and advice that ignores the family's values and Ananya's wishes damages the alliance." },
    { "label": "Notice possible triangulation: marital tension is being carried by Ananya, perhaps as her symptom. Explore with the family, including the father, how roles have shifted", "verdict": "best", "outcome": "In a joint session the parents speak directly to each other for the first time in months. Ananya's headaches ease.", "why": "Triangulation is a useful hypothesis; testing it in a family meeting respects Indian family structure while relieving the child of an adult role." },
    { "label": "Focus only on Ananya's headaches with relaxation training", "verdict": "ok", "outcome": "Relaxation helps a little, but the pattern at home continues.", "why": "Symptom-focused help is reasonable, but it misses the relationship context driving the symptom." }
  ]
}
:::

If anyone is being beaten at home, do not begin with a joint meeting. Speak to the person alone and look after safety first.

:::deeper Was Bose a follower or a rival?
Historians have read his letters again. Some call him a loyal pupil far from Vienna. Others, among them Ashis Nandy, see an independent thinker who built a psychoanalysis with Indian roots.

There is a gap on the side of evidence. Hardly any good trial of dynamic therapy has been done in India. That means that we do not know how well it works here, not that it fails. Therapists who use it here often explain more, are more active, and involve the family more.
:::

:::recall
1. When and where did Bose found the Indian Psychoanalytic Society? || Calcutta, 1922.
2. State Bose's theory of the opposite wish. || Every wish is paired with its opposite; repression hides one side while the other is expressed.
3. How did Bose disagree with Freud about the Oedipus complex? || He questioned its universality in Freud's form and emphasised Indian men's wish to identify with the mother.
4. What is Roland's "familial self"? || A self experienced through family relationships, hierarchy and honour, alongside a private inner self.
5. Define triangulation and differentiation of self. || Two people in tension pull in a third to lower anxiety; staying oneself while emotionally close to family (Bowen).
:::

:::mcq
Q: Which statement about Girindrasekhar Bose is correct?
- He trained in Vienna under Freud and brought the method back to Calcutta after the First World War
- *He developed an analytic method independently and founded the Indian Psychoanalytic Society in 1922
- He rejected the idea of the unconscious and explained symptoms by habits learned in childhood
- He founded behaviour therapy in India and set up its first training clinic in Calcutta
> Bose worked out his method by himself and founded the society in 1922. He did not train in Vienna, since he knew Freud mainly through letters. He did not reject the unconscious, because his thesis was about repression. Behaviour therapy was not his field.

Q: A couple in conflict both confide in their son and use him as a messenger. In Bowen's terms this is:
- Differentiation
- *Triangulation
- Disengagement
- Sublimation
> Two people in conflict who pull in a third are triangulating. Differentiation is staying oneself while close. Disengagement is too much distance. Sublimation is a defence inside one person, not a pattern among three.

Q: Nasreen, 24, turns down a job abroad and says, "My happiness is in my family's happiness." Which response shows the best use of ideas about the Indian self?
- Explain that she has poor differentiation and should learn to decide alone
- Agree at once, because Indian women have a familial self and prefer to stay
- *Ask what the choice means to her, and whether any part of her wants to go
- Ask her parents to come, because the decision belongs to the family and not her
> Asking what it means to her, and whether another part wants something else, uses the idea as a question. Calling it poor differentiation measures her by a foreign norm. Agreeing at once because she is an Indian woman is a stereotype. Handing the decision to her parents takes her own voice away.
:::

# Part IV · Exam zone

## 4.1 Long answers, short notes and viva [core]
A long answer is a well-ordered explanation, with one person in it to prove that you understand. Before each skeleton, cover it and write your own headings for two minutes.

### Long answer: object relations
**Q1. Describe object relations theory with reference to Klein and Winnicott. Add its clinical relevance. (15 marks)**

1. **Open** with the meaning of "object", and the three parts of an inner relationship: self, other, feeling.
2. **Klein**: unconscious phantasy, then the two positions side by side. Add splitting, reparation, envy, and projective identification with its three uses.
3. **Winnicott**: good-enough mother, holding, transitional object, true and false self, the capacity to be alone.
4. **Next steps**: Bion's container, and Kernberg's three levels with the row on reality testing.
5. **In the clinic**: splitting in borderline patterns, your own feelings as information, a steady frame, TFP and MBT.
6. **Judge it**: the claims about babies cannot be tested, and the help in the clinic is great. Say who else, besides a mother, may care for a child in India.

### Long answer: write a formulation
**Q2. Write a psychodynamic formulation for a given case. (15 marks)**

Use the five parts as headings: summary, non-dynamic factors, core explanation, predicted transference and resistance, treatment. In the core, use one triangle **or** the CCRT, not everything you know. Mark your guesses as guesses. If the case mentions self-harm or violence, put safety in the first lines of the treatment plan. End with one sentence on what would make you change your mind.

### Long answer: judge the evidence
**Q3. Critically evaluate the evidence for psychodynamic psychotherapy. (15 marks)**

1. Say which therapies you mean: short, long, and the structured ones for borderline personality disorder.
2. Go through the findings **by problem**, and name the comparison each time.
3. Compare with CBT, and explain why "no difference" in a small trial is not equality.
4. Describe the debate on long-term therapy, with both sides.
5. Name the problems of method: small trials, weak quality, allegiance.
6. Conclude in two sentences that a fair opponent would accept.

### Short notes
For each, write a definition, the main points, one example and one line of evaluation. Practise with these:

- transference and countertransference, and resistance
- selfobjects, and projective identification
- the Adult Attachment Interview
- Malan's two triangles
- selection for brief dynamic therapy
- Girindrasekhar Bose

:::viva
What is the difference between a stage and a Kleinian position? :: A position is a mode of experiencing that adults move in and out of throughout life; a stage is passed through once.
Name three uses of projective identification. :: Communication, evacuation, control.
What does the Adult Attachment Interview score? :: Coherence of the narrative, not the events.
What is the transmission gap? :: The part of parent to infant attachment transmission not explained by sensitivity.
Kohut's three selfobject needs? :: Mirroring, idealising, twinship.
How does Kernberg separate borderline from psychotic organisation? :: Reality testing is preserved in borderline, lost in psychotic.
Concordant versus complementary countertransference? :: Feeling with the patient versus feeling like the patient's important other.
Five sources of resistance according to Freud? :: Repression, transference, secondary gain, id, superego.
What is the CCRT? :: Luborsky's Core Conflictual Relationship Theme: Wish, Response of Other, Response of Self.
Who described the guru-chela relationship in therapy? :: J. S. Neki.
What is Bose's key theory? :: The theory of the opposite wish.
What does "flight into health" mean? :: A sudden improvement as painful material approaches, a form of resistance.
:::

## 4.2 Module test [core]
:::mcq
Q: Which of the following is NOT one of the distinctive features of psychodynamic sessions identified in process research?
- Focus on affect
- Exploring avoidance
- Focus on the therapy relationship
- *Setting graded homework tasks
> Graded homework tasks belong to CBT, so this is the one that does not fit. A focus on affect, exploring what is avoided, and attention to the therapy relationship are three of the features that mark psychodynamic sessions.

Q: In Freud's structural model, the agency that works on the reality principle is the:
- Id
- *Ego
- Superego
- Unconscious
> The ego follows the reality principle and works between wishes, conscience and the outer world. The id follows the pleasure principle. The superego judges. The unconscious is a depth of awareness, not an agency of the structural model.

Q: A student's dream of falling from a high building merges her fears about exams, her parents' expectations and a recent breakup into one scene. This illustrates:
- Secondary revision
- *Condensation
- Reaction formation
- Repression
> Several fears squeezed into one scene is condensation. Secondary revision tidies a dream into a story on waking. Reaction formation shows the opposite of a feeling. Repression keeps something out of awareness.

Q: According to signal anxiety theory, what does anxiety do?
- Causes psychosis directly
- *Warns the ego and triggers defences
- Is always caused by physical illness
- Replaces the superego
> Anxiety warns the ego, and the ego switches on a defence. It does not cause psychosis directly. It is not always caused by physical illness, although illness must be checked. It does not replace the superego.

Q: Which caregiving feature did Ainsworth find most linked to secure attachment?
- Strict, steady discipline from the first months of life
- *Sensitive, prompt and fitting responses to the infant's signals
- Constant physical holding, by day and through the night
- Early training in independence and in playing alone
> Sensitive, prompt and fitting responses were most linked to security. Strict discipline, holding all the time and training for early independence were not what made babies secure.

Q: Hartmann's "conflict-free sphere" refers to:
- The superego's ideals, which grow once the Oedipal conflict is settled
- *Ego functions such as perception, memory and language that develop without conflict
- Dreams without wishes, which appear when the day has been free of worry
- The latency stage, in which sexual conflicts rest until puberty
> Hartmann meant functions such as perception, memory and language, which grow without conflict. The ideals of the superego, dreams and the latency stage are other Freudian ideas.

Q: Which defence belongs to the highest adaptive level?
- Splitting others
- Denial of facts
- *Anticipation
- Acting out
> Anticipation keeps the feeling in view and prepares for it, so it is a high adaptive defence. Splitting is major image-distorting. Denial belongs to disavowal. Acting out belongs to the action level.

Q: In Klein's theory, reparation belongs to:
- The paranoid-schizoid position
- *The depressive position
- The oral stage
- The latency period
> Reparation needs a whole person whom one has hurt and loves, and that is the depressive position. In the paranoid-schizoid position the fear is of being attacked. The oral stage and latency are Freud's terms.

Q: A patient fills the therapist with despair she cannot express, and the therapist feels it strongly. This is projective identification used for:
- Control
- Evacuation
- *Communication
- Sublimation
> The feeling reaches the therapist because the patient has no words for it, so its use is communication. Control would steer the therapist into a role. Evacuation would only get rid of the feeling. Sublimation is a separate defence.

Q: Winnicott's "good-enough mother":
- Never fails her infant, so that the child never meets frustration
- *Adapts closely at first, then fails in bearable ways that help the child grow
- Is emotionally distant, so that the child learns early to cope alone
- Always uses strict routines, so that the child knows what comes next
> She fits the baby closely at first, then fails in ways that can be borne, and the child grows. A mother who never fails would leave nothing to learn. Emotional distance and strict routines are not what Winnicott meant.

Q: Kernberg's borderline personality organisation includes all EXCEPT:
- Identity diffusion
- Primitive defences such as splitting
- *Loss of reality testing
- Unstable relationships
> Reality testing is broadly kept in borderline organisation, so its loss is the exception. Identity diffusion, splitting and unstable relationships are all part of the picture.

Q: Kohut's "transmuting internalisation" follows:
- Severe trauma in the early years of life
- *Small, repaired failures by selfobjects
- Interpretation of envy by the therapist
- Behavioural conditioning by the parents
> Small failures that are repaired let the self take over the job. Severe trauma damages the self. Interpreting envy is Kernberg's approach. Conditioning belongs to learning theory.

Q: The infant attachment pattern most associated with later dissociation is:
- Secure
- Insecure-avoidant
- Insecure-ambivalent
- *Disorganised
> Disorganised attachment is the one linked to later dissociation. Secure, avoidant and ambivalent babies each have an organised way of dealing with fear.

Q: On the AAI, a long, angry account that drifts into current grievances with the mother suggests:
- Dismissing
- *Preoccupied
- Secure-autonomous
- Unresolved
> A long, angry story that slides into today's quarrels is preoccupied. A dismissing speaker would be brief and say that nothing mattered. A secure-autonomous speaker would be clear and balanced. An unresolved speaker would lose the thread at a loss or trauma.

Q: In Bartholomew's model, positive self and negative other is:
- Secure
- Preoccupied
- *Dismissing
- Fearful
> "I am fine, others are not to be relied on" is dismissing. Secure is positive about both. Preoccupied doubts the self and trusts others. Fearful is negative about both.

Q: Feelings of romantic attraction a patient develops towards the therapist should be:
- Reciprocated if genuine, once some months of therapy have passed
- Ignored completely, so that the patient is not embarrassed
- *Explored with care within firm boundaries, never acted on
- Treated as a reason to end therapy immediately
> Loving feelings are explored with care, inside firm limits, and never acted on. Returning them is a serious violation. Ignoring them loses something important. Ending at once would punish the patient for a feeling.

Q: Winnicott's paper "Hate in the countertransference" describes:
- Concordant countertransference: feeling just what the patient is feeling
- *Objective countertransference: reactions most people would have to the patient
- Transference neurosis: old conflicts coming alive around the therapist
- Superego resistance: the patient feels too guilty to allow any improvement
> Winnicott described the objective kind, a reaction that most people would have to this patient. Concordant means feeling as the patient feels. A transference neurosis and superego resistance are things on the patient's side.

Q: "When you say you were 'fine', what did that feel like in your body?" is an example of:
- *Clarification
- Confrontation
- Interpretation
- Working through
> Asking for more about her own words is clarification. Confrontation would point to something she has not noticed. An interpretation would add a hidden meaning. Working through is the long repetition of an insight.

Q: In the CCRT, "I expect people will find me boring" is the:
- Wish of the Self
- *Response of Other
- Response of Self
- Defence of the Self
> What I expect others to feel about me is the Response of Other. The Wish would be "I want them to be interested". The Response of Self would be what I do then, such as going quiet. "Defence" is a corner of Malan's triangle, not a part of the CCRT.

Q: Which brief model relentlessly challenges defences to unlock feelings?
- Mann's TLP
- *Davanloo's ISTDP
- DIT
- Supportive-expressive therapy
> Davanloo's ISTDP is known for steadily challenging defences. Mann's TLP works with the time limit. DIT looks at one relationship pattern in depression. Supportive-expressive therapy joins support with interpretation.

Q: Which statement about the evidence base is most accurate?
- Psychodynamic therapy has more high-quality trials than CBT, and most of them show that it is the stronger treatment
- *Short-term psychodynamic therapy beats no treatment for several disorders and is broadly comparable to other therapies in available trials
- No randomised trials of psychodynamic therapy exist, because what happens in it cannot be compared between patients
- Long-term therapy has been proven superior to all brief therapies, whatever the disorder being treated
> Short-term dynamic therapy beats no treatment for several disorders and is broadly similar to other therapies in the trials we have. CBT has more high-quality trials, not fewer. Randomised trials of dynamic therapy do exist. That long therapy is superior to every brief one is not proven.

Q: Researcher allegiance means:
- Patients tend to stay longer in the therapy they prefer
- *Results tend to favour the therapy the researchers prefer
- Therapists in a trial tend to follow their manuals strictly
- Studies tend to be larger when the government funds them
> Allegiance means that results tend to favour the therapy the researchers believe in. What patients prefer, following a manual and who pays for the study are other matters.

Q: Bose's "theory of the opposite wish" states that:
- All wishes are sexual at first; the opposite feeling appears only after puberty
- *Each wish has an opposite; one side is repressed while the other is expressed
- Wishes are learned through conditioning; the opposite wish comes from punishment
- Only the superego has wishes; the ego and the id act on needs alone
> Each wish has its opposite, and one side is repressed while the other shows. Bose did not say that all wishes are sexual, or that they are learned by conditioning. Wishes do not belong only to the superego.

Q: Roland's term for an Indian self experienced through family relationships and hierarchy is:
- False self
- *Familial self
- Grandiose self
- Collective unconscious
> Roland's word is the familial self. The false self is Winnicott's. The grandiose self is used by Kohut and Kernberg. The collective unconscious is Jung's.

Q: A mother and daughter are so close the daughter cannot make any decision without her, and the father is left out. Minuchin's term for the mother-daughter relationship is:
- Disengaged
- *Enmeshed
- Differentiated
- Triangulated only by the father
> So close that she cannot decide alone, with blurred borders: Minuchin's word is enmeshed. Disengaged would be too distant. Differentiated would mean close and still herself. Triangulation needs two people in tension pulling in a third. Ask what this closeness is like for them before you call it a problem.

Q: Before a therapist's holiday, a patient who idealised her writes, "You are like all the rest, you only pretend to care." Which first response is best?
- "I did tell you about my holiday four weeks ago, so this is not quite fair."
- "You are splitting me into good and bad, which is a very common defence."
- "I will cancel the holiday, because I can see how much this is hurting you."
- *"My going away hurts, and it seems to say I don't care. Tell me about that."
> Naming the hurt and asking about it lets her be angry and stay connected. Reminding her of the notice defends the therapist and misses the feeling. Using the word splitting is a label, not understanding. Cancelling the holiday rescues her and teaches that anger is too dangerous to be survived.

Q: A trainee explains a man's tiredness and slow thinking as "turning anger against himself". No one has examined him or asked about medicines. What is missing first?
- The triangle of person, to show where else he hides his anger
- *The non-dynamic factors, such as illness, medicines and alcohol
- The predicted transference, to know how he will treat the therapist
- The time limit, so that the work can begin without any further delay
> Tiredness and slow thinking can come from illness, medicines or alcohol, so the non-dynamic factors must come first. The triangle of person and the predicted transference may follow later. A time limit is part of a treatment, and he has not been properly assessed.
:::
`;
