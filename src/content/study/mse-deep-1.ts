/* Module · The MSE in depth, Parts I and II (Starting and Beginner). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: learning to look and listen

## 1.1 What you are really doing in an MSE [core][starting]
The **mental status examination (MSE)** is a careful description of how a person's mind is working today, in this room. If the word is new to you, read [[the MSE in plain words -> interview-mse/0.3]] first. There you learn the headings. Here you learn the skill behind them: noticing, telling two similar signs apart while the person is still talking, and writing it so that a stranger could see what you saw.

### Why knowing the list is not enough
You can know every heading and still miss the patient in front of you. It is like cooking. A recipe tells you to fry the onions until golden, but only your eyes and nose tell you when that is.

Three things turn the list into a skill:
- **Noticing.** Seeing the small thing, such as a glance at an empty corner.
- **Telling apart.** Knowing which of two similar signs this one is.
- **Writing.** Putting it in words that another person can check.

The headings themselves are always the same, and always in the same order. Tap each one to see what belongs under it.

:::widget flow
{"title": "The MSE sequence", "layout": "chain", "nodes": [{"id": "a", "label": "Appearance", "detail": "Dress, grooming, build, scars, eye contact, expression. Starts at the door."}, {"id": "b", "label": "Behaviour", "detail": "Psychomotor activity, rapport, attitude, abnormal movements."}, {"id": "c", "label": "Speech", "detail": "Rate, volume, quantity, flow, articulation."}, {"id": "d", "label": "Mood", "detail": "What the patient tells you, in their words."}, {"id": "e", "label": "Affect", "detail": "What you see: quality, range, reactivity, congruence, appropriateness."}, {"id": "f", "label": "Thought form", "detail": "How ideas connect, judged from speech."}, {"id": "g", "label": "Thought content", "detail": "Preoccupations, delusions, obsessions, suicidal and homicidal ideas."}, {"id": "h", "label": "Perception", "detail": "Hallucinations, illusions, other perceptual changes."}, {"id": "i", "label": "Cognition", "detail": "Consciousness, orientation, attention, memory, abstraction."}, {"id": "j", "label": "Insight", "detail": "Awareness, attribution, treatment acceptance, relabelling."}, {"id": "k", "label": "Judgement", "detail": "What the person is actually doing about risks and responsibilities."}], "caption": "The order moves from what anyone can see towards what you must infer. Use the same order every time so readers know where to look."}
:::

### Start at the door
The MSE begins before your first question. How does the person walk in? Who comes with them? Who sits closest to you, and who answers first? People have not yet prepared a face for you, so the first minute is honest.

Meera, 24, comes to an OPD in Surat with her mother. You ask Meera her name. Her mother gives it. Meera looks at her mother before she nods. You have asked one question, and you already know something about how things work in this family. You do not yet know why.

### Describe first, name later
Write what you saw and heard, in plain words. Then add the clinical word, if you are sure of it.

An [[observation = something you saw or heard yourself, which anyone in the room could confirm]] is not the same as an [[interpretation = the meaning you give to what you saw, which may be wrong]]. “Sat with her head down and answered in two words after long pauses” is an observation. “Seems depressed” is an interpretation. Both may be right. Keep them apart, because the first stays true even if the second turns out to be wrong.

A **bare label** is worse than either. “Weird” or “schizophrenic” gives the reader nothing to check, and it reduces a person to a word.

:::widget sort
{
  "prompt": "Sort each line from a student's notes: is it an observation, an interpretation, or a bare label?",
  "buckets": ["Observation (what was seen or heard)", "Interpretation (a reasoned inference)", "Bare label (no evidence given)"],
  "items": [
    { "text": "Shirt buttoned wrongly, unshaven, smell of stale sweat", "bucket": 0 },
    { "text": "Appears to have neglected self-care over some days", "bucket": 1 },
    { "text": "Schizophrenic", "bucket": 2, "why": "A diagnosis is not an MSE finding, and gives the reader nothing to check." },
    { "text": "Looked repeatedly at the empty corner, paused mid-sentence, then nodded", "bucket": 0 },
    { "text": "Possibly responding to unseen stimuli", "bucket": 1 },
    { "text": "Weird", "bucket": 2 },
    { "text": "Said: “Mera dimaag koi aur chala raha hai” (Someone else is running my mind)", "bucket": 0 }
  ]
}
:::

### Five steps from eye to word
Going straight from “she looks odd” to a clinical term is the commonest beginner's mistake. Put these steps in between. The last one matters most: ask what else it could be.

:::widget flow
{"title": "From what you see to the technical word", "layout": "chain", "nodes": [{"id": "a", "label": "Observe", "detail": "Watch and listen: posture, pauses, glances, exact words."}, {"id": "b", "label": "Describe", "detail": "Plain words another clinician can picture: 'sat on the edge of the chair, wringing her dupatta'."}, {"id": "c", "label": "Quote", "detail": "The patient's own words, in their language, with a translation."}, {"id": "d", "label": "Name", "detail": "Add the term only now, if you are sure: 'agitation'."}, {"id": "e", "label": "Check the alternative", "detail": "Could it be culture, a side effect, fear of the setting, or something else?"}], "caption": "Never jump straight from Observe to Name. The middle steps are what make your note checkable."}
:::

One question tests every line you write: **could another clinician picture the person from this line alone?** “Anxious” fails. “Sat on the edge of the chair, wringing her dupatta, voice shaky, asked twice whether she would be admitted” passes.

### A photograph, not a film
The history is a film of the illness over months. The MSE is a photograph of **now**. A man who was in [[mania]] last week and is calm today has a calm MSE today.

So the MSE is done again at every visit, and each one carries its date and time. Yesterday's findings are never copied into today's note. Yesterday belongs to the story, and today needs a new photograph.

:::widget decide
{
  "scene": "Mr Shaikh, 45, was admitted three days ago with mania. Today, on your ward round in Pune, he is calm, speaks at a normal pace and laughs appropriately. A colleague writes in today's MSE: “Pressure of speech, grandiose delusions.”",
  "ask": "What is wrong, and what should the note say?",
  "choices": [
    { "label": "Nothing; the admission findings still apply", "verdict": "harm", "outcome": "The team keeps him on a high dose, and he becomes over-sedated.", "why": "Copying old findings into today's MSE misleads everyone. The MSE records what is present now." },
    { "label": "Record today's findings as observed (normal rate, no grandiosity elicited today) and note the change from admission in the progress notes", "verdict": "best", "outcome": "The team sees the improvement and adjusts the plan.", "why": "The MSE is cross-sectional; change over time belongs in the progress note or history." },
    { "label": "Leave the MSE blank because he looks better", "verdict": "ok", "outcome": "There is now no record of his mental state today.", "why": "A normal MSE still needs writing; normal findings are evidence too." }
  ]
}
:::

### What you see and what you must ask for
Some findings lie on the surface. Others stay hidden until you ask, kindly and in private. Look at the lowest layer of the iceberg: it holds the things that can cost a life.

:::widget layers
{"title": "What you see and what you infer", "shape": "iceberg", "layers": [{"label": "Seen and heard directly", "detail": "Appearance, behaviour, speech, facial expression: anyone in the room could record these."}, {"label": "Told to you", "detail": "Mood, thoughts, perceptions: you depend on what the patient chooses to say."}, {"label": "Inferred carefully", "detail": "Thought form from how speech connects; hallucinations from glances and pauses; insight from how they explain things."}, {"label": "Hidden until asked", "detail": "Suicidal plans, shameful thoughts, abuse. These often stay below the surface unless you ask directly and privately."}], "caption": "The deeper the layer, the more your note should show where the evidence came from."}
:::

This is why “he did not mention it” is not the same as “it is not there”. Write “denied on direct questioning” only if you did ask.

:::deeper Do two examiners see the same thing?
Not as often as you would hope. When each examiner works in their own way, agreement on many MSE items is only modest. It is weakest for the showing of feeling, for how thoughts connect, and for insight.

It gets better when every item is tied to behaviour that can be seen and to the person's exact words. Tools do this for you. The Present State Examination, now part of SCAN, covers most of the MSE. The Bush-Francis scale covers catatonia, and the Confusion Assessment Method covers delirium. Reading their definitions improves your notes even if you never score anyone. More is in [[how agreement is measured -> interview-mse/4.3]].
:::

:::recall
1. Name three habits of a good MSE examiner. || Start at the door; describe, then name; separate observation from conclusion.
2. Why is the MSE repeated at every review? || It is a cross-sectional snapshot of the present state, which changes.
3. What test can you apply to every line you write? || Could another clinician picture the patient from this line alone?
:::

:::mcq
Q: Which line is the best MSE entry for appearance?
- Looks schizophrenic, with the typical strange and empty appearance of the illness
- Poor hygiene, much worse than one would expect in a patient of this age
- *Hair matted, clothes stained with food, strong body odour, barefoot in a cold ward
- Unkempt, and has clearly not been looking after himself for quite some time
> “Looks schizophrenic” is a guess about a diagnosis, and nobody can see a diagnosis. “Poor hygiene” and “Unkempt” are bare labels: true perhaps, but the reader cannot picture anything. The matted hair, the stained clothes and the bare feet in a cold ward can be pictured and checked.

Q: Farida, 40, was admitted on Sunday, crying all day. On Wednesday she is calm and eats with the others. Which line belongs in Wednesday's MSE?
- Tearful through the whole day, not eating, stayed alone in her bed
- Has fully recovered from her depression and can be sent home today
- *Calm, eating with other patients, not tearful at any time in the interview
- Calm today, although her crying is likely to come back by the evening
> Crying all day is Sunday's finding, and it belongs to the story. “Has fully recovered” is a conclusion that one calm hour cannot support. Calm, eating and not tearful is what was seen on Wednesday. A guess about the evening is a forecast, and the MSE describes only what is there now.
:::

## 1.2 Appearance, behaviour and rapport, in the room [core][starting]
Looking comes first, because it is the one part of the MSE that you can always do, even when nobody speaks. The full list of sub-headings is in [[general appearance and behaviour -> interview-mse/2.1]]. Here you practise using your eyes.

### What to notice in the first minute
Let your eyes travel from the whole person to the details. Read the last column as a clue to follow, never as an answer.

| Look at | For example | It may point to |
|---|---|---|
| Clothes and grooming | Bright mismatched layers and heavy make-up in a hot clinic | Very high mood, or simply her style: ask |
| Build and health | Thin, sunken cheeks, yellow eyes, shaking hands | Poor eating, liver disease, alcohol withdrawal |
| Skin | Healed cuts in a row on the forearm | Past self-harm: ask gently, in private |
| Face | Hardly moves, blinks little | Depression, or stiffness caused by a medicine |

### Eyes, posture and who speaks first
Now watch how the person deals with you and with the room.

| Look at | For example | It may point to |
|---|---|---|
| Eye contact | Looks away, or stares without a break | Shyness, respect, fear, suspicion |
| Posture and walk | Slumped and still, or pacing, or small shuffling steps | Low mood, inner tension, a medicine's side effect |
| Who speaks first | A mother answers every question for her son of 28 | Family habit, worry, or a son who cannot answer |

Each row has more than one meaning. That is the reason for describing first and naming later.

### Too slow and too restless
[[Psychomotor = to do with how the state of the mind shows in the body's movement]] activity means movement that mirrors the mind. It can slow down or speed up.

- **[[Retardation = a visible slowing of movement, speech and thinking]].** The person moves little, uses few gestures, and answers after long pauses. “I feel I am walking through mud.”
- **[[Agitation = restless, distressed movement that serves no purpose]].** The person paces, wrings the hands, and cannot stay in the chair. “If I sit, my heart races.”

Both occur in depression. Agitation with despair is a reason to ask about suicide at once, because the person has both the pain and the energy.

:::widget compare
{"title": "Slowed down or wound up?", "a": {"label": "Psychomotor retardation", "points": ["Slow to start moving and to answer", "Long pauses before replies", "Few gestures, a fixed gaze", "Quiet, flat voice", "Typical of severe, melancholic depression"], "summary": "Retardation: everything slows. At the extreme it reaches depressive stupor."}, "b": {"label": "Psychomotor agitation", "points": ["Cannot sit still; gets up and paces", "Wrings hands, picks at skin or clothes", "Restless, pleading, repetitive talk", "Tense, distressed face", "Seen in agitated depression, mixed states, delirium and akathisia"], "summary": "Agitation: purposeless, distressed overactivity. Always check for akathisia if on an antipsychotic."}, "caption": "Describe what you see, in plain words, before you name it. Both can occur in depression, and both raise risk."}
:::

### The whole range of movement
Between slow and restless lies ordinary movement. Beyond them lie two extremes, and both are urgent. Open the top and the bottom layer first.

:::widget layers
{"title": "The psychomotor spectrum", "shape": "stack", "layers": [{"label": "Excitement", "detail": "Purposeless, extreme overactivity, as in catatonic excitement or severe mania."}, {"label": "Agitation", "detail": "Restless, pacing, hand-wringing, driven by anxiety or mood."}, {"label": "Normal", "detail": "Movements fit the conversation."}, {"label": "Retardation", "detail": "Slow movements, long pauses, few gestures."}, {"label": "Stupor", "detail": "Mute and nearly motionless, often with eyes open and following you."}], "caption": "Akathisia sits apart from this scale: an inner urge to move, usually from a medicine."}
:::

[[Stupor = being awake but making no movement and no speech]] and extreme excitement can both be part of **catatonia**, a severe disturbance of movement and response. It has its place in [[the silent patient -> mse-deep/3.1]].

### Akathisia: the restlessness you must not miss
[[Akathisia = a distressing inner urge to keep moving, usually caused by a medicine]] looks like anxiety from outside. Inside, it feels different: the person **has to** move. It usually begins within days or weeks of starting or raising an antipsychotic. Some antidepressants and anti-vomiting medicines can also cause it.

:::sounds How people describe it
- “Baitha nahi jaata, pair chalte rehte hain.” (I can't sit, my legs keep going.)
- “It is inside me, like ants in my legs.”
:::

:::safety Ask one question, and tell the doctor today
Ask, “Is it a feeling inside that forces you to move?” Akathisia can be so unbearable that it brings thoughts of suicide. If it is mistaken for illness and the dose is raised, it gets worse. Tell the doctor the same day. [[What the doctor can do -> antipsychotics/2.1]] is explained with the medicines.
:::

### Which kind of restlessness is it?
“Restless” is a description. To find the right name, ask what it feels like, when it began, and which medicines are new.

:::widget flow
{"title": "A restless patient: which kind?", "layout": "tree", "nodes": [{"id": "r", "label": "The patient cannot stay still", "detail": "Ask what it feels like, and check medicines and timing."}, {"id": "ak", "parent": "r", "label": "Inner urge, legs 'won't stay still', after a new antipsychotic", "detail": "Akathisia. Rate it, review the medicine; it can drive distress and even suicidal thoughts."}, {"id": "ag", "parent": "r", "label": "Worry, fear, hand-wringing", "detail": "Agitation from anxiety or depression."}, {"id": "ma", "parent": "r", "label": "Goal-directed, cheerful or irritable, little sleep", "detail": "Manic overactivity."}, {"id": "ca", "parent": "r", "label": "Purposeless, odd, with posturing or echo signs", "detail": "Catatonic excitement: screen for catatonia."}, {"id": "de", "parent": "r", "label": "Fluctuating confusion, worse at night", "detail": "Delirium: look for a medical cause."}], "caption": "Restlessness is a description, not a diagnosis. The tree helps you choose the right word."}
:::

One branch cannot wait. Restlessness with confusion that comes and goes is [[delirium = sudden confusion with poor attention, caused by an illness, a medicine or a substance]] until a doctor has shown otherwise.

### Practise the four patterns
Now sort these people. Two of the cards show a single sign of catatonia: holding a limb where someone else put it is [[catalepsy = keeping a limb in the position where another person placed it]], and copying your movements is [[echopraxia = copying another person's movements]].

:::widget sort
{
  "prompt": "Sort each observation by the most likely psychomotor pattern.",
  "buckets": ["Retardation", "Agitation", "Akathisia (drug-induced)", "Catatonic sign"],
  "items": [
    { "text": "Takes 15 seconds to answer each question, voice flat, barely moves", "bucket": 0 },
    { "text": "Paces the room, wrings her hands, keeps asking, “What will happen to me?”", "bucket": 1 },
    { "text": "Shifts from foot to foot while standing, says his legs “won't stay still”, started after a new injection", "bucket": 2 },
    { "text": "Holds his arm raised above his head for minutes after the examiner lifts it", "bucket": 3, "why": "Maintaining an imposed posture is catalepsy." },
    { "text": "Repeats the examiner's gestures exactly", "bucket": 3, "why": "Echopraxia." },
    { "text": "Rocks rapidly, picks at her skin, cannot settle in the chair, says she has not slept for two nights from worry", "bucket": 1 }
  ]
}
:::

### Rapport and attitude
[[Rapport = the feeling of ease and trust between you and the person]] grows between two people. So it says something about both of you and about the setting. Write how it went, not whether you liked the person: “Guarded at first, answered in single words, spoke more freely after we talked about his children.” That sentence even tells the next clinician how to begin.

For attitude, give the word and the evidence together: *guarded* (asked three times why you want to know), *hostile* (raised his voice, refused to sit), *over-familiar* (called you “boss” and took your phone).

### The same behaviour in another world
Behaviour gets its meaning from the place it comes from. In many Indian families a woman lowers her eyes before a strange man, as a sign of respect. A relative may speak for the patient out of care. Neither is a symptom by itself.

:::widget decide
{
  "scene": "Sunita, 38, from a village near Nashik, keeps her eyes on the floor throughout the interview and answers softly. Her husband sits beside her. Your new colleague writes: “Poor eye contact, possibly depressed or psychotic.”",
  "ask": "How should you interpret and record this?",
  "choices": [
    { "label": "Keep the note; poor eye contact is a sign of illness", "verdict": "harm", "outcome": "Her MSE suggests pathology that may simply be cultural modesty, and the team over-reads it.", "why": "In many Indian communities, a woman lowering her gaze before a male stranger or in front of her husband is expected respect, not a symptom." },
    { "label": "Describe it neutrally, consider culture and setting, and if possible speak with her alone, with a female colleague, before deciding what it means", "verdict": "best", "outcome": "Alone with a female doctor she makes good eye contact and describes violence at home.", "why": "The context changes the behaviour. Seeing a patient alone is also essential for safety questions." },
    { "label": "Ask the husband why she won't look at you", "verdict": "ok", "outcome": "He answers for her, and you learn nothing about her state.", "why": "Informants help with history, but the MSE is about her, and his presence may be part of the picture." }
  ]
}
:::

:::safety See the person alone
Make some time alone a routine for everyone: “I speak with each person by themselves for a few minutes.” Violence at home is seldom told while the family listens. Never ask about it in front of the person who may be causing it.
:::

### Signs that belong to the body
Your eyes may be the first to find a physical illness. Tell the doctor if you see any of these:
- shaking and sweating in someone who has stopped alcohol
- yellow eyes, a swollen neck, or sudden weight loss
- stiffness, a shuffling walk, or lips and tongue that move by themselves in someone on an antipsychotic
- drowsiness, or a person who seems clear one hour and confused the next.

The slow movements of the mouth and tongue are [[tardive dyskinesia = unwanted movements, often of mouth and tongue, after long use of an antipsychotic]]. They come late, usually after months or years. Akathisia comes early.

:::deeper Scales that make looking more exact
Three short scales turn watching into numbers. The Barnes scale rates akathisia, and it asks about the inner feeling as well as the movement. The AIMS rates involuntary movements, best watched while the person is busy with something else, such as counting on their fingers. The Bush-Francis scale rates catatonia.

One rare illness is worth knowing. In Wilson's disease copper collects in the body. A young person develops shaking, changes in personality, and sometimes a brown-green ring at the edge of the iris. It can be treated, so a young patient with new movement problems needs a doctor's examination.
:::

:::recall
1. Name five things to notice in the first minute. || Dress and grooming, build and health, scars and marks, eye contact, facial expression (also posture, who speaks first).
2. How does akathisia differ from agitation? || Akathisia is an inner urge to move, often drug-induced, felt "inside"; agitation is restlessness from anxiety or mood.
3. Why should poor eye contact be interpreted with caution in India? || It may be cultural respect or modesty, especially in women with male strangers or family present.
:::

:::mcq
Q: A man started on haloperidol injections three days ago now cannot stay seated, shifts his weight constantly, and says his legs feel "full of ants". The most likely finding is:
- Psychomotor retardation
- *Akathisia
- Catatonic excitement
- Tardive dyskinesia
> Retardation is slowing, and this man cannot stop moving. Akathisia fits everything: a new antipsychotic, shifting weight, and an urge he feels inside his legs. Catatonic excitement has no purpose and comes with other odd signs such as posturing or copying. Tardive dyskinesia appears after months or years, not three days, and mostly affects the mouth and tongue.

Q: Rekha, 45, paces the ward and wrings her hands. She takes no medicines. She says, "Something terrible will happen to my children." What fits best?
- Akathisia, because she is unable to stay in one place
- *Agitation, because fear and worry are driving her movement
- Catalepsy, because the same movement is seen again and again
- Retardation, because severe worry slows a person's movement
> Akathisia is an inner urge to move, nearly always after a medicine, and she takes none. Agitation is restlessness driven by distress, and she names the fear herself. Catalepsy means keeping a limb where someone placed it, which is the opposite of pacing. Retardation is slowing, and she is not slow.
:::

## 1.3 Mood versus affect, as you hear and see them [core][starting]
You have watched the body. The next thing it shows you is feeling. A feeling reaches you by two roads: the person tells you, and the person shows you. The MSE keeps the two apart.

**Mood** is the lasting feeling that the person **tells** you about. Write it in their words. **Affect** is the feeling that you **see** from moment to moment, in the face, the voice and the hands. Write it in your words. Both are defined with all their terms in [[mood and affect -> interview-mse/2.3]].

### Ask without putting words in their mouth
A [[leading question = a question that already contains the answer you expect]] gets you agreement, not information. “You're feeling depressed, aren't you?” will often get a polite yes.

Start wide: “How have you been feeling in yourself?” or “Aapka mann kaisa rehta hai?” Then wait. People need a few seconds to find words for a feeling. Follow the steps in the picture, and notice where the last one leads.

:::widget flow
{"title": "Asking about mood without leading", "layout": "chain", "nodes": [{"id": "a", "label": "Open question", "detail": "'How have you been feeling in yourself?' or 'Aapka mann kaisa rehta hai?'"}, {"id": "b", "label": "Their words", "detail": "Write them down exactly: 'Andar se khaali lagta hai.'"}, {"id": "c", "label": "A number", "detail": "'From 0 (worst ever) to 10 (best ever), where are you today?'"}, {"id": "d", "label": "How it varies", "detail": "Through the day, with events, over recent days."}, {"id": "e", "label": "Link to thoughts", "detail": "'When you feel like that, what goes through your mind?' This often opens the door to hopelessness and risk."}], "caption": "The patient names their mood; you never name it for them."}
:::

A number helps later. “Two out of ten today, four last week” shows a change that words can hide.

### Five questions about affect
To describe affect, put five questions to yourself.

| Dimension | Ask yourself | Words to use |
|---|---|---|
| **Quality** | Which feeling shows? | Sad, anxious, irritable, joyful, puzzled |
| **Range** | How many feelings show? | Full, restricted, blunted, flat |
| **Reactivity** | Does it move with the talk? | Reactive, non-reactive |
| **Congruence** | Does it match their words? | Congruent, incongruent |
| **Appropriateness** | Does it fit the situation? | Appropriate, inappropriate |

A finished line reads like this: “Affect sad, restricted, reactive (smiled briefly at the mention of her grandson), congruent, appropriate.”

### The five, one at a time
Tap each layer and say an example of your own before you read on. The last two are often mixed up, so give them more time.

:::widget layers
{"title": "Five dimensions of affect", "shape": "stack", "layers": [{"label": "Quality", "detail": "Which feeling shows: sad, anxious, irritable, euphoric, perplexed."}, {"label": "Range", "detail": "How much it varies: full, restricted, blunted, flat."}, {"label": "Reactivity", "detail": "Does it move with the conversation, for example a brief smile at a joke?"}, {"label": "Congruence", "detail": "Does it match what they say and think? Laughing while saying 'I feel very low' is incongruent."}, {"label": "Appropriateness", "detail": "Does it fit the situation? Laughing while describing a funeral is inappropriate."}], "caption": "Go through all five for every patient and your affect line writes itself."}
:::

[[Incongruent = not matching what the person says or thinks]] compares affect with the person's **own words**. [[Inappropriate = not fitting the situation]] compares it with the **setting**. A man who says “I feel very low” while he jokes is incongruent. A man who laughs at a funeral is inappropriate. Sometimes both are true.

### Mood or affect: sort the notes
Ask one thing of each card. Did the person say it, or did you see it?

:::widget sort
{
  "prompt": "Mood or affect? Sort each note.",
  "buckets": ["Mood (what the patient reports)", "Affect (what you observe)"],
  "items": [
    { "text": "Says: “I feel empty, like nothing matters.”", "bucket": 0 },
    { "text": "Tearful when talking about her son; smiled briefly at a joke", "bucket": 1 },
    { "text": "Rates his mood as 2 out of 10", "bucket": 0 },
    { "text": "Restricted range, sad, reactive", "bucket": 1 },
    { "text": "Reports feeling “on top of the world”", "bucket": 0 },
    { "text": "Laughed loudly while describing her father's funeral", "bucket": 1, "why": "This is affect, and it is inappropriate to the content." }
  ]
}
:::

### When calm is a warning
Most of the time, calm is good news. There is one exception that you must know from your first day.

:::safety Sudden calm after great distress
Someone who has suffered for weeks may suddenly seem peaceful. If they also give things away, write letters or put papers in order, they may have decided to die. Ask directly and kindly, now: “Have you been thinking of ending your life?” Asking does not plant the idea. Do not leave them alone. Call your senior at once.
:::

### Arjun gives his books away
:::widget decide
{
  "scene": "Arjun, 31, a chartered accountant in Gurugram, tells you calmly and with a slight smile that he has “sorted everything out”, written letters to his family and given away his books. When asked about mood he says, “Fine, actually. Peaceful.”",
  "ask": "What is the most important reading of this mental state?",
  "choices": [
    { "label": "Mood euthymic, affect pleasant: no concerns", "verdict": "harm", "outcome": "He is discharged. The family later finds him after a serious attempt.", "why": "Sudden calm with final acts (letters, giving away possessions) can mean a decision to die has been made. Affect and stated mood are incongruent with his actions." },
    { "label": "Record his words and the incongruent calm, and urgently assess suicidal intent and plans", "verdict": "best", "outcome": "On direct questioning he discloses a plan for that night. He is kept safe and treated.", "why": "Incongruence between calm affect and preparatory acts is a red flag. Ask directly; asking does not increase risk." },
    { "label": "Write “mood: fine” and move on to cognition", "verdict": "harm", "outcome": "The key finding is missed.", "why": "Mood in his words is recorded correctly, but the context demands a risk assessment." }
  ]
}
:::

[[How to ask, step by step -> suicide/2.1]] is worth learning by heart before you meet your next patient.

### When the face misleads you
A quiet face does not prove a quiet mind. Before you write “blunted”, think of three other reasons:
- **A stiff face.** Some medicines and Parkinson's disease stop the face from moving, although the person feels a lot.
- **Politeness.** Many people smile at a doctor while telling something painful. That is manners.
- **A way of speaking.** Some people tell you about the body and not about sadness: “Sir bhaari rehta hai” (My head stays heavy).

So ask: “Your face is calm. How is it inside?”

:::trap Restricted, blunted, flat
Books do not use these words in quite the same way. As a guide, *restricted* is a narrow range, *blunted* is much weaker feeling, and *flat* is almost none. Always add what you saw: “Little change in face or voice, even when he spoke of his mother's death.”
:::

### Tears and laughter without the feeling
Some people cry or laugh in sudden bursts that do not fit what they feel. “I'm not sad, it just comes.” This can follow a stroke or another illness of the brain, and it is called [[pseudobulbar affect = bursts of crying or laughing that do not match the feeling inside]]. It needs a doctor who examines the nervous system, and it can be treated.

In [[mixed features]], affect can change within minutes between tears, anger and laughter, because high and low mood are present together. Such a state carries a high risk of suicide. Later you will meet [[what it looks like in the MSE -> mse-deep/5.3]].

:::recall
1. Define mood and affect in one line each. || Mood: the sustained feeling the patient reports. Affect: the feeling the examiner observes, moment to moment.
2. Name the five dimensions of affect. || Quality, range, reactivity, congruence, appropriateness.
3. Why is sudden calm in a depressed patient a concern? || It may follow a decision to die; it calls for a direct suicide risk assessment.
:::

:::mcq
Q: A woman says she feels "very low" but laughs and jokes throughout the interview. This is best described as:
- Restricted affect throughout the interview
- *Affect incongruent with stated mood
- Flat affect with low mood
- Euthymic mood with full affect
> Restricted affect means that few feelings show, and she laughs and jokes freely. Her words say “very low” and her face says the opposite, so affect does not match stated mood: incongruent. Flat affect would show almost nothing. “Euthymic” means a normal, steady mood, and she tells you that hers is very low.

Q: Joseph, 50, says in a level voice, "I feel all right." His face hardly moves, his arms are stiff, and he started an antipsychotic last month. What should you do before writing "blunted affect"?
- Write it at once, since an unmoving face can only mean blunted affect
- Ask his wife to tell you which feeling he is hiding behind that face
- *Ask how he feels inside, and have a doctor check for a medicine effect
- Change his recorded mood to "depressed", because his face looks sad
> An unmoving face has several causes, so “can only mean” is wrong. His wife can help with the history, but she cannot see inside him either. Stiff arms and a still face after a new antipsychotic suggest a side effect, so ask about the inner feeling and get him examined. Mood is recorded in his words, and he said “all right”.
:::

## 1.4 Level check · Starting [core][starting]
Score 80% or more to open the Beginner level.

:::mcq
Q: The MSE begins:
- After the history is complete and written down
- *From the first moment of contact, at the door
- Only when the patient agrees to questions
- With the MMSE, before any other questions
> Observation starts when you first see the person, at the door. Waiting for the history to end, or for permission to ask questions, loses the most natural minutes. The MMSE is a short memory and thinking test that fits inside one heading of the MSE.

Q: Which is an observation rather than an interpretation?
- Seems paranoid about the room and about the people outside it
- *Looked behind the door twice and asked whether the room was recorded
- Probably psychotic, and hiding it from the interviewer
- Uncooperative personality, with little interest in getting help
> Looking behind the door and asking about recording can be seen and heard by anyone in the room. “Seems paranoid” and “Probably psychotic” are meanings somebody gave to it. “Uncooperative personality” is a judgement about the whole person.

Q: The MSE describes:
- The course of the patient's illness over the past year
- *The patient's mental state at the time of the examination
- The mental illnesses found in the patient's family
- Only cognition, such as memory and orientation
> The MSE is a photograph of the mental state now. The past year belongs to the history of the illness. The family has its own heading in the history. Cognition is only one part of the MSE.

Q: A patient seen yesterday with pressured speech is calm and normal today. Today's MSE should say:
- Pressured speech, as seen this week
- *Speech normal in rate and volume today
- Speech not assessed today
- Speech same as yesterday
> Today's speech is normal, so that is what today's note says. “Pressured speech” and “Same as yesterday” would report a finding that is gone. “Not assessed” is untrue, because you heard him talk.

Q: Which is the best way to record mood?
- Depressed, or another single clinical word that sums it up
- *In the patient's own words, for example "I feel empty all the time"
- As the examiner's impression only, for example "looks low"
- As a diagnosis, for example "moderate depressive episode"
> Mood is the person's own feeling, so their own words are the best record. “Depressed” and a diagnosis are your conclusions. The examiner's impression can be added, but it does not replace the quotation.

Q: An inner urge to move after starting an antipsychotic is:
- Agitation
- *Akathisia
- Catatonia
- Retardation
> The urge is felt inside and followed an antipsychotic: akathisia. Agitation comes from worry or mood. Catatonia brings odd postures, silence or copying. Retardation means slowing.

Q: A patient keeps an arm raised in an odd position for minutes after the examiner positions it. This is:
- Echopraxia
- *Catalepsy
- Mannerism
- Akathisia
> Keeping a position that someone else gave the limb is catalepsy. Echopraxia is copying movements. A mannerism is an odd version of a purposeful act. Akathisia is a need to move, the very opposite of staying still.

Q: Copying the examiner's movements is:
- Echolalia
- *Echopraxia
- Perseveration
- Stereotypy
> “Praxia” has to do with action, so echopraxia is copying movements. “Lalia” has to do with talking, so echolalia is repeating words. Perseveration is being stuck on one's own earlier answer. Stereotypy is one's own repeated movement without purpose.

Q: Lowered gaze in a young Indian woman interviewed with her husband present should first be:
- Recorded as psychotic withdrawal, and followed up with questions about voices
- *Described neutrally and interpreted in cultural context, ideally after seeing her alone
- Ignored, since eye contact has no place in the mental state examination
- Treated as hostility towards the interviewer, and pointed out to her at once
> A lowered gaze before a stranger or a husband is often respect, so describe it and see her alone if you can. Calling it psychotic withdrawal or hostility gives it a meaning without evidence. Ignoring it could miss fear or violence at home.

Q: Affect that does not fit what the patient is saying is called:
- Restricted
- *Incongruent
- Reactive
- Euthymic
> “Incongruent” means that the shown feeling does not match the words. Restricted means that few feelings show. Reactive means that affect moves with the talk. Euthymic describes a normal mood.

Q: Laughing while describing a parent's death is best described as:
- Blunted affect
- *Inappropriate affect
- Normally reactive affect
- Euthymic mood
> Laughter does not fit a parent's death, so it is inappropriate to the situation. Blunted affect would show very little feeling. Reactive affect changes with the topic in a way that fits. Euthymic mood is a steady, normal mood that the person reports.

Q: A depressed man who has given away his belongings says he feels "peaceful". The priority is:
- Recording euthymia and praising his recovery
- *Direct assessment of suicidal intent and plans
- Cognitive testing for early memory loss
- Discharge, since his distress has now lifted
> Giving things away and a sudden peace can mean a decision to die, so ask directly now. Writing down a normal mood would hide the danger. Cognitive testing can wait. Sending him home could cost his life.

Q: Which is the best open question about mood?
- "You're depressed, aren't you?"
- *"How have you been feeling in yourself lately?"
- "Are you happy with your life these days?"
- "Rate your depression from one to ten for me"
> “How have you been feeling in yourself lately?” leaves the answer open. “You're depressed, aren't you?” suggests the answer. “Are you happy with your life these days?” allows only yes or no. “Rate your depression” assumes that depression is there.
:::

# Part II · Beginner: the confusable pairs, by ear

## 2.1 Speech and thought form: hearing the difference [core][beginner]
You can now describe what you see. Next comes what you hear. Nobody can see a thought, so you judge a person's thinking from the way their sentences follow each other. That is called **thought form**: how ideas are linked, whatever they are about. The words themselves are defined in [[stream and form of thought -> interview-mse/2.4]]. Here you learn to catch them in live speech.

### Ask an open question and follow the road
Imagine that each answer is a journey. Your question names the destination. While the person talks, watch two things only: **do they arrive**, and **can you follow the road**?

A yes or no question shows you nothing, because the journey is one step long. Ask, “What brought you here?” and stay silent for a full minute.

### Two kinds of detour
Some people reach the point after many needless details. That is [[circumstantiality = talking through needless detail but finally reaching the point]]. Others leave the road, and the question is never answered. That is [[tangentiality = drifting away from the question and never coming back to it]].

One question separates them: **did they arrive?** So do not interrupt too soon. If you stop a circumstantial person after a minute, you will take him for a tangential one.

Circumstantial talk is often no illness at all. Many older people, teachers and careful people talk like this.

:::widget decide
{
  "scene": "You ask Mr Pillai, 68, a retired teacher in Thrissur, why he stopped taking his tablets. He spends four minutes describing the pharmacy, the price rise, his late wife's routine with medicines, and a conversation with his son, then says, “So that is why I stopped: I couldn't remember which ones without her.”",
  "ask": "How should this be recorded?",
  "choices": [
    { "label": "Tangential thinking, suggestive of psychosis", "verdict": "harm", "outcome": "The team considers an antipsychotic for an older man who is simply detailed and grieving.", "why": "He reached the goal. That is circumstantiality, common in older people, obsessional personalities and some neurological conditions, and often normal." },
    { "label": "Circumstantial, goal reached; note the content (grief, memory difficulty) and screen cognition", "verdict": "best", "outcome": "The cognitive screen shows mild memory problems; a pill organiser and his son's help solve the adherence issue.", "why": "Accurate labelling plus attention to the content that matters." },
    { "label": "Formal thought disorder", "verdict": "harm", "outcome": "An inaccurate label follows him through the system.", "why": "Circumstantiality is not considered formal thought disorder in the psychotic sense." }
  ]
}
:::

### Flight of ideas or loosening?
When ideas jump, ask the second question: **can you follow the road** from one idea to the next?

In [[flight of ideas = fast talk that jumps between ideas, where each jump can still be followed]], you can. The steps go by rhyme, by a double meaning, or by a word just heard. In [[loosening of association = talk in which one idea follows another without any link a listener can find]], you cannot, however slowly you go through it. Another name for loosening is *derailment*.

:::widget compare
{"title": "Flight of ideas or loosening of association?", "a": {"label": "Flight of ideas", "points": ["Fast, pressured speech", "Each link can be followed: by sound, puns or nearby ideas", "The goal is lost, but the steps make sense", "Typical of mania"], "summary": "Flight of ideas: rapid jumps you can trace. 'Car, star, I'm a star, stars in the sky.'"}, "b": {"label": "Loosening of association", "points": ["Speed may be normal", "The links between ideas cannot be followed", "Even the listener cannot reconstruct the path", "Typical of schizophrenia"], "summary": "Loosening: the bridges between ideas are missing. 'The window went yellow because of my brother's electricity.'"}, "caption": "The test is whether you can follow the bridge between one idea and the next, not how fast the person speaks."}
:::

Write the sentence down word by word. Later, on paper, you can test each jump calmly. Speed alone decides nothing: some people with loosening speak quite slowly.

### Four replies to one question
Four people were asked, “What brought you to hospital?” For each, ask first whether he arrives, then whether you can follow.

:::widget sort
{
  "prompt": "Each line is a reply to the question “What brought you to hospital?” Sort them.",
  "buckets": ["Circumstantial", "Tangential", "Flight of ideas", "Loosening of association"],
  "items": [
    { "text": "“Well, on Monday I woke at six, as usual, made tea, my wife was at her sister's, the milk had gone off, so I went to the shop, the shopkeeper's son is studying medicine, anyway, then my chest hurt and my neighbour brought me here.”", "bucket": 0, "why": "Many details, but he got there." },
    { "text": "“Hospitals. Hospitals in Delhi are crowded. My cousin works in Dubai, the airport there is very modern, they have gold machines.”", "bucket": 1, "why": "Drifted off and never returned to the question." },
    { "text": "“I came by car, car, star, I'm a star, stars in the sky, sky-high prices, prices of onions, I'll fix the economy!”", "bucket": 2, "why": "Fast, with sound and word links you can follow." },
    { "text": "“The window went yellow because of my brother's electricity, and so the tables are for counting.”", "bucket": 3, "why": "No understandable link between the ideas." }
  ]
}
:::

### Too few words, or too little in them
**Poverty of speech** means few words: “Yes.” “No.” “Don't know.” **Poverty of content** means many words that tell you almost nothing. A test for the second: after two minutes, look at your notes. If you have filled a page and still cannot say what the answer was, that is poverty of content.

Few words can mean many things. The person may be depressed, frightened, sleepy from a medicine, or speaking a language that is not their own. Look at the face and ask about mood before you decide.

### When the flow suddenly stops
In [[thought block = a sudden stop in the flow of thought, which leaves the mind empty]] the person halts in mid-sentence. The thread is gone. Do not rush to fill the silence. Ask, “What happened just then?”

The answer decides the word:
- “It just went.” Write *thought block*.
- “Someone took it out of my head.” Write *thought withdrawal*.

[[Thought withdrawal = the experience that an outside force has taken a thought out of one's mind]] is a [[passivity experience = feeling that one's thoughts, feelings or movements are controlled from outside]]. It is far more specific to [[psychosis = a state in which a person loses touch with what is real]] than a pause is. Tiredness and great anxiety can also stop a sentence. Such experiences belong to the [[first-rank symptoms -> interview-mse/4.2]].

### The whole path in one picture
Four questions sort most of what you will hear. Try the picture with the last person who talked to you for a long time.

:::widget flow
{"title": "The thought form decision path", "layout": "tree", "nodes": [{"id": "r", "label": "Listen to how the answer travels", "detail": "Thought form is judged from speech. Ask a simple, open question and listen."}, {"id": "g", "parent": "r", "label": "Did they reach the point?", "detail": "Ask this first."}, {"id": "g1", "parent": "g", "label": "Yes, after many details", "detail": "Circumstantiality. Often normal in older or very detailed people."}, {"id": "g2", "parent": "g", "label": "No, drifted off and never returned", "detail": "Tangentiality."}, {"id": "l", "parent": "r", "label": "Can you follow the links?", "detail": "Ask this when ideas jump."}, {"id": "l1", "parent": "l", "label": "Yes, fast, by sound or pun", "detail": "Flight of ideas: think mania."}, {"id": "l2", "parent": "l", "label": "No, links cannot be followed", "detail": "Loosening of association (derailment)."}, {"id": "b", "parent": "r", "label": "Did the flow stop suddenly?", "detail": "Thought block. Ask whether the thought felt taken away (thought withdrawal)."}, {"id": "p", "parent": "r", "label": "Lots of words, little information?", "detail": "Poverty of content. Very few words at all is poverty of speech."}], "caption": "Four questions sort most thought form findings. Always keep a quote that shows which branch you chose."}
:::

### How speech sounds
Besides the links, listen to the speed and the shape of speech.

| What you hear | Write | Often seen in |
|---|---|---|
| Fast, loud, impossible to interrupt | Pressure of speech | [[Mania]] |
| A long wait before each answer | Increased latency | Depression, catatonia, sleepiness from a medicine |
| A made-up word with a private meaning | Neologism | Schizophrenia, or damage to language areas |
| Slurred, unclear sounds | Dysarthria | Alcohol, medicines, stroke, other brain disease |

### When it is the brain and not the mind
Damage to the language areas can sound like disordered thought. This loss of language is [[aphasia = losing the ability to use or understand words because of brain damage]].

:::safety Sudden change in speech
Slurred, jumbled or missing words that began within minutes or hours may be a stroke. Look at the face and arms, note the time it began, and send the person to emergency at once.
:::

:::widget brainmap
{"title": "Language areas: when it is aphasia, not thought disorder", "focus": ["broca", "wernicke", "prefrontal", "temporal"], "notes": {"broca": "Damage here gives halting, effortful speech with good understanding. Do not mistake it for poverty of speech or thought block.", "wernicke": "Damage here gives fluent speech full of wrong or invented words with poor understanding. It can sound like loosening of association; check comprehension, naming and repetition.", "prefrontal": "Planning and organising speech. Frontal problems can give poverty of speech, perseveration and disinhibited talk.", "temporal": "Language comprehension and memory. Temporal lobe problems can also cause olfactory and complex hallucinations."}, "caption": "If speech suddenly becomes jumbled in an older person, or after a head injury or stroke, think of the brain before thinking of psychosis."}
:::

Three small tests help. Can the person name a pen and a watch? Can they repeat a sentence? Can they follow a simple request? A person with loosening usually can. A person with aphasia usually fails at least one.

:::deeper Rating thought disorder, and two languages
The Thought, Language and Communication scale defines 18 kinds of disturbance, so that two raters can agree. It uses *tangentiality* for an answer that misses a question, and *derailment* for drifting in free talk. Many teachers use the words more loosely, so say which you mean.

People who speak two or three languages mix them all day. “Kal I was feeling thoda low” is ordinary speech, not disorder. Judge thought form in the person's strongest language. If you use an interpreter, ask whether the talk made sense in the original.
:::

:::recall
1. What single question separates circumstantiality from tangentiality? || Did they reach the goal?
2. How does flight of ideas differ from loosening of association? || In flight of ideas the links (sound, puns, associations) can be followed; in loosening they cannot.
3. What is thought block, and what should you ask next? || Sudden stopping mid-thought; ask whether they feel the thought was taken away (thought withdrawal).
:::

:::mcq
Q: "I came on the bus, the bus was red, red like blood, blood bank, bank loans, loans are a trap!" said rapidly with a cheerful face. This is:
- Circumstantiality
- Loosening of association
- *Flight of ideas
- Perseveration
> Circumstantial talk would come back to an answer, and this does not. In loosening you could not follow the jumps. Here you can: red, blood, blood bank, bank loans. Followable links, high speed and a cheerful face make it flight of ideas. Perseveration means repeating the same word or idea when it no longer fits.

Q: A patient answers every question with a long, colourless account full of irrelevant detail but always reaches the point. This is:
- Tangentiality
- *Circumstantiality
- Thought blocking
- Derailment of thought
> In tangentiality the point is never reached, and he always reaches it. That makes it circumstantiality. Thought block is a sudden stop, and he does not stop. Derailment would leave you unable to follow, and he is only long and detailed.

Q: Sushil, 33, stops in the middle of a sentence. You ask what happened. He says, "They pulled the thought out, as they did this morning." How should you record it?
- Thought block, because he stopped talking in mid-sentence
- Poverty of speech, because he said less than you expected
- Circumstantiality, because he did not finish his answer
- *Thought withdrawal, because he says others removed it
> The stop by itself would be thought block, but he explains it: other people removed the thought. That experience is thought withdrawal. Poverty of speech is a lasting shortage of words, not one stop. Circumstantial talk takes long detours and then arrives.
:::

## 2.2 Thought content: delusions, overvalued ideas and obsessions [core][beginner]
You have listened to **how** ideas are joined. Now listen to **what** they say. Three kinds of idea are easily mixed up, and the mix-up can do harm. A loving mother may be treated as dangerous, or a dangerous belief may be missed. Their definitions stand in [[content and possession of thought -> interview-mse/2.4b]].

### Ask how the belief is held
The topic of a belief rarely settles anything. Dirt, God, a neighbour or one's own nose can appear in all three. What settles it is **how** the person holds the idea. Two questions do most of the work: “How sure are you?” and “Do you want this thought?”

| | Delusion | Overvalued idea | Obsession |
|---|---|---|---|
| Sure of it? | Completely | Strongly, with some doubt | Knows it is too much |
| Wants the thought? | Accepts it as true | Lives by it | No, pushes it away |
| Shared by others? | No | Often understandable | It is not a belief, but an intrusion |

### Hear the three voices
- **[[Delusion = a false belief held with total certainty, which evidence cannot shift and the person's community does not share]].** “My neighbours put a chip in my tooth to read my thoughts.” Ask for proof, and the answer is ready: “The tooth hums at night.”
- **[[Overvalued idea = an understandable belief, full of feeling, that takes over a person's life but is less fixed than a delusion]].** “My nose is ugly and it has ruined my life.” Asked whether others see it so, she says, “Maybe not, but I can't stop.”
- **[[Obsession = an unwanted thought, image or urge that keeps returning and that the person knows is their own]].** “I keep thinking that I'll shout something dirty in the temple. I hate these thoughts.”

The word for the last one is [[ego-dystonic = felt as unwanted and against one's own wishes and values]]. The person fights it. Nobody fights a delusion, because to them it is simply the truth.

### Sort the beliefs
For each card, ask: how sure, and is it wanted? One card carries a danger to another person. See whether you notice it.

:::widget sort
{
  "prompt": "Delusion, overvalued idea, or obsession?",
  "buckets": ["Delusion", "Overvalued idea", "Obsession"],
  "items": [
    { "text": "“The TV newsreader sends me messages about my mission to save India.” Fully convinced.", "bucket": 0 },
    { "text": "“I must be thin; my worth depends on it.” Accepts others disagree but won't change.", "bucket": 1, "why": "Typical of the weight and shape beliefs in anorexia nervosa." },
    { "text": "“What if I didn't lock the door and my family gets robbed? I know I locked it. I check eight times.”", "bucket": 2 },
    { "text": "“My wife is having an affair; I know because the curtains were left half open.” Unshakeable.", "bucket": 0, "why": "A delusion of infidelity with a bizarre basis, and a risk to the wife." },
    { "text": "“I keep seeing images of stabbing my baby. I'm horrified; I'd never do it.”", "bucket": 2, "why": "Ego-dystonic, resisted, horrifying to the person: a classic postpartum obsession, not intent." },
    { "text": "“My hair loss is a disaster, everyone is staring.” Holds strongly; partly accepts it may be exaggerated.", "bucket": 1 }
  ]
}
:::

The man who is certain about his wife may put her at risk. With any belief about one particular person, ask what he has done and what he plans to do. Speak with that person alone, and tell your senior the same day.

### Explore without arguing
You will not talk anyone out of a delusion. If you argue, the person learns to keep quiet, and you lose your best source. If you agree, you make the belief stronger. Be curious instead.

:::widget flow
{"title": "Exploring a belief without arguing", "layout": "chain", "nodes": [{"id": "a", "label": "Open door", "detail": "'Has anything strange or puzzling been happening?'"}, {"id": "b", "label": "Curiosity", "detail": "'How did you come to know this? What makes you sure?'"}, {"id": "c", "label": "Gentle test", "detail": "'Is there any chance it could be something else?' Note how firmly they hold on."}, {"id": "d", "label": "Action and distress", "detail": "'Have you done anything to protect yourself? How much does it worry you?'"}, {"id": "e", "label": "Cultural fit", "detail": "'Would your family see it the same way?'"}], "caption": "You are mapping the belief, not winning an argument. Arguing makes people hide what they believe."}
:::

:::word A sentence that neither argues nor agrees
“I have not seen this myself, but I can see how frightening it is for you. Please help me understand how you came to know it.”
:::

### Write more than “delusion present”
A belief has several sides, and each can change with treatment. Record how **sure** the person is, how much of the day it fills, how much it **distresses** them, and what they have **done** because of it.

“Sure that food at home is poisoned. Thinks of it most of the day, very frightened. Has eaten only packed biscuits for four days.” The last sentence tells the team what to do this evening. The belief may be old, but not eating is today's emergency.

### One path through all four possibilities
A fourth possibility must stand beside the three: a belief that the person's whole community shares. Follow the branches from the top.

:::widget flow
{"title": "Delusion, overvalued idea, obsession or shared belief?", "layout": "tree", "nodes": [{"id": "r", "label": "A strongly held or troubling idea", "detail": "Ask how they know, how sure they are, and what others in their community think."}, {"id": "o", "parent": "r", "label": "Recognised as their own, unwanted and resisted?", "detail": "Obsession. The person knows it is excessive and tries to push it away."}, {"id": "c", "parent": "r", "label": "Shared by their family and community, held in the usual way?", "detail": "A cultural belief, not a delusion. Ask whether the patient's version goes further than the shared one."}, {"id": "v", "parent": "r", "label": "Strong, emotionally charged, partly open to reason?", "detail": "Overvalued idea, as in weight and shape beliefs in anorexia."}, {"id": "d", "parent": "r", "label": "Fixed, not changed by evidence, not shared?", "detail": "Delusion. Then rate conviction, preoccupation, distress and action."}], "caption": "The questions are about how the belief is held, not only what it says."}
:::

Someone may start from a shared belief and go beyond it. The whole village fears the evil eye. Only he is sure that it is sent to him through the television. Ask the family, “Does this sound usual to you?”

### When the line is not sharp
In [[obsessive-compulsive disorder -> ocd/1.1]] most people know that their fear is too much. Some are less sure, and a few are completely certain. The diagnosis stays the same, and you write how good the insight is. The same rule holds for [[body dysmorphic disorder = being tormented by a flaw in one's looks that others hardly see]] and for hoarding.

:::widget layers
{"title": "The insight dial for intrusive beliefs", "shape": "stack", "layers": [{"label": "Good or fair insight", "detail": "'I know it's ridiculous, but I keep thinking my hands are dirty.' Typical obsession."}, {"label": "Poor insight", "detail": "'It's probably true that my hands are contaminated.'"}, {"label": "Absent insight or delusional belief", "detail": "'I am completely sure the germs are there.' In OCD and body dysmorphic disorder this is still recorded as OCD or BDD with absent insight, not as a psychotic disorder."}], "caption": "In OCD, body dysmorphic disorder and hoarding, insight is a dial rather than a switch."}
:::

### Frightening thoughts after a birth
Many new mothers have sudden pictures of harming the baby. In an obsession the mother is horrified and does everything to protect the child.

:::widget decide
{
  "scene": "Mrs Nair, 32, two months after the birth of her first baby in Kochi, says in a whisper: “I keep getting pictures of the baby falling from the balcony, of me dropping her. I've stopped going near the balcony. Am I going mad? Will they take her away?”",
  "ask": "What is the most likely nature of these thoughts, and the right response?",
  "choices": [
    { "label": "These are thoughts of harming the baby; inform child protection and separate them", "verdict": "harm", "outcome": "She is terrified, stops disclosing, and her OCD worsens.", "why": "Ego-dystonic, resisted, horrifying images with avoidance are obsessions. They are not linked to increased risk of harm. Separation causes harm." },
    { "label": "Recognise likely postpartum obsessions: reassure her that these thoughts are common in OCD and do not mean she wants to act, assess for psychosis and depression, and offer treatment", "verdict": "best", "outcome": "She cries with relief and begins CBT with exposure and response prevention; mother and baby stay together.", "why": "Accurate recognition protects the mother and baby. Always still check for psychosis, where risk is different." },
    { "label": "Tell her everyone has such thoughts, so no treatment is needed", "verdict": "ok", "outcome": "She feels better briefly, but the obsessions and avoidance grow.", "why": "Normalising helps, but distressing obsessions with avoidance merit treatment." }
  ]
}
:::

She needs relief, treatment and her baby near her. She also needs a careful check, because another condition can look similar at first.

### When it is an emergency
Look at the same thought from the mother's side. Is it unwanted, or does it seem right to her?

| Ask or look for | Obsession | Postpartum psychosis |
|---|---|---|
| Her view of the thought | Horrified, fights it | It seems true, or necessary |
| Beliefs about the baby | Loves and fears for it | The baby is evil, or must be saved by death |
| Her state | Anxious, clear in mind | Confused, mood changes fast, hardly sleeps |

:::safety Postpartum psychosis: act within the hour
Strange beliefs about the baby, confusion or swiftly changing mood in the first weeks after a birth are an **emergency**. Do not leave mother and baby alone together. Stay with her, call your senior, and get her to hospital the same day.
:::

:::deeper Putting numbers on a belief
The PSYRATS is a rating scale for voices and delusions. For a delusion it scores how much of the day the belief takes and how long each spell lasts. It also scores how sure the person is, how much it distresses them, and how much it disturbs their life. Certainty may stay high while distress falls. That is real progress, and the single word “delusional” would hide it.
:::

:::recall
1. Name the key feature that separates an obsession from a delusion. || Obsessions are recognised as one's own and resisted; delusions are held with conviction and not resisted.
2. Give five steps to explore a belief without arguing. || Ask openly; ask how they know; gently test conviction; ask about action and distress; ask about cultural fit.
3. How do postpartum harm obsessions differ from postpartum psychosis? || Obsessions are unwanted, resisted and lead to avoidance; psychosis involves delusions, confusion and changing mood, and is an emergency.
:::

:::mcq
Q: A man says, "I know it's ridiculous, but I keep thinking my hands are contaminated, and I wash them 50 times a day." This is:
- A delusion of contamination
- *An obsession with a compulsion
- An overvalued idea of dirt
- A hallucination of touch
> He says himself that the thought is ridiculous, so it is not a delusion, which is held with certainty. He is driven to wash by an unwanted thought: an obsession with a compulsion. In an overvalued idea he would largely agree with the thought. A hallucination is something seen, heard or felt that is not there, and he describes a thought.

Q: Harish, 52, says his brother is poisoning the well. Tests of the water were clean. "They bribed the laboratory," he says. He now carries an iron rod. What should you do first?
- *Ask what he plans to do, tell your senior today and think of the brother's safety
- Show him the laboratory report again and explain slowly how the test was done
- Record an overvalued idea, because disputes between brothers are very common
- Tell him that you agree about the well, so that he will go on trusting you
> The belief is certain, it survives the evidence, it names one person, and he has armed himself: ask about his plans and act today. Another look at the report will not shift a delusion. An overvalued idea would leave some doubt, and he explains every doubt away. Agreeing with him makes the belief stronger, and the brother less safe.
:::

## 2.3 Perception: true and pseudo-hallucinations, illusions and more [core][beginner]
A belief is about what someone **thinks**. Perception is about what they **hear, see, smell, taste or feel**. The signs are defined in [[perception -> interview-mse/2.5]]. The difficulty in the room is that people seldom use your words. They say “I hear things”, and it is your work to find out what that means.

### Four questions that sort almost everything
Ask them in this order.
1. **Is something real there?** If a real thing is taken for something else, it is an [[illusion = a real thing perceived as something else]]. If nothing is there, it may be a [[hallucination = seeing, hearing or feeling something, as if real, when nothing is there]].
2. **Where is it?** Out in the world, or inside the head?
3. **When does it come?** Only while falling asleep or waking up?
4. **Is a real sound going on at the same time?**

:::widget flow
{"title": "Sorting a perceptual experience", "layout": "tree", "nodes": [{"id": "r", "label": "The person describes an unusual perception", "detail": "Work through the questions in order."}, {"id": "s", "parent": "r", "label": "Is there a real stimulus?", "detail": "Yes and misperceived: illusion. Yes, with a separate voice heard alongside it: functional hallucination."}, {"id": "n", "parent": "r", "label": "No stimulus: where is it experienced?", "detail": "Out in the world through the senses: true hallucination. Inside the head, often with insight: pseudo-hallucination."}, {"id": "t", "parent": "r", "label": "Only when falling asleep or waking?", "detail": "Hypnagogic or hypnopompic: usually normal."}, {"id": "m", "parent": "r", "label": "Which sense?", "detail": "Visual, olfactory and gustatory hallucinations point towards organic causes; look for delirium, seizures, drugs."}], "caption": "Describe location, vividness, control and insight separately; the labels are used inconsistently."}
:::

### Outside or inside the head
A **true hallucination** seems as real as a friend's voice across the table. It comes from the corner, the window, the next room. The person may turn to look. A [[pseudo-hallucination = a vivid experience like a hallucination, but felt inside one's own mind or known not to be real]] is heard “in my mind's ear”, often with the knowledge that it is one's own.

Do not ask, “Is it real?” Ask, “Do you hear it with your ears, the way you hear me now, or is it inside your head?”

:::widget compare
{"title": "True hallucination or pseudo-hallucination?", "a": {"label": "True hallucination", "points": ["Felt as coming from outside: 'from the corner of the room'", "As real and solid as a normal perception", "Not under the person's control", "Often seen in psychosis"], "summary": "True hallucination: in outer space, with the full quality of a real perception."}, "b": {"label": "Pseudo-hallucination", "points": ["Experienced in inner space: 'inside my head'", "Vivid, but lacks the solid quality of real perception", "May be recognised as not quite real", "Seen in grief, trauma, dissociation and some personality disorders, as well as psychosis"], "summary": "Pseudo-hallucination: vivid inner experience. It is not proof of psychosis, and not proof against it."}, "caption": "Ask: 'Where do you hear it: through your ears, or inside your head?' Then judge it in the context of the whole MSE."}
:::

### “Pseudo” does not mean fake
The voice inside the head is a real experience, and the person is not pretending. It also does not mean “harmless”. Grace's voice is inside her head. Look at what it tells her to do.

:::widget decide
{
  "scene": "Grace, 26, a nurse in Shillong, describes a voice that tells her she is useless and should cut herself. She says it is “like my own thoughts but in someone else's voice, inside my head”. She has a history of childhood abuse and self-harm, and no other psychotic features.",
  "ask": "What is the most useful way to record and respond?",
  "choices": [
    { "label": "Write “pseudo-hallucinations, not psychotic, low risk” and move on", "verdict": "harm", "outcome": "The command content is not assessed. She self-harms that night.", "why": "Whatever the location of the voice, commands to self-harm need a full risk assessment. 'Pseudo' does not mean harmless." },
    { "label": "Record the voice's location, character and commands in her words, assess risk and whether she acts on commands, and consider trauma-related causes alongside psychosis", "verdict": "best", "outcome": "A safety plan is made and she is referred for trauma-focused care.", "why": "Describe precisely, assess risk, and keep the differential open. Voices are common in trauma-related conditions." },
    { "label": "Diagnose schizophrenia because she hears voices", "verdict": "harm", "outcome": "She is started on antipsychotics without a full assessment and feels misunderstood.", "why": "Hearing voices alone does not make schizophrenia. The whole picture matters." }
  ]
}
:::

:::safety Any voice that gives orders
Wherever the voice is, ask, “Does it tell you to do things? Have you ever done them?” If it orders harm to the person or to someone else, do not leave them alone. Call your senior at once, and do a full risk assessment. More is in [[weighing a voice that commands -> mse-deep/3.2]].
:::

### At the edge of sleep, and beside the fan
Two special forms sound alarming and are easy to recognise once you know them.

Hearing your name as you drop off to sleep is [[hypnagogic = happening while falling asleep]]. If it happens while waking up, it is [[hypnopompic = happening while waking up]]. Healthy people have both.

In a [[functional hallucination = a voice or other false perception that comes only together with a real sound, and is heard beside it]] a real sound and a false one are heard together. While the ceiling fan runs, he hears the fan **and** a voice. If the fan's hum had **turned into** a voice, it would be an illusion. Count what the person hears: one thing or two?

### Sort six experiences
Some of these people need treatment, and some need only a kind word. Decide which question settled each one for you.

:::widget sort
{
  "prompt": "Sort each experience.",
  "buckets": ["True hallucination", "Pseudo-hallucination", "Illusion", "Normal or near-normal experience"],
  "items": [
    { "text": "Hears two men's voices outside the window discussing his every move; looks out to find them", "bucket": 0 },
    { "text": "In a dark corridor, a coat on a hook looks like a person for a second", "bucket": 2 },
    { "text": "Hears her dead father's voice “inside my head”, knows it is her own mind, finds it comforting", "bucket": 1, "why": "Experienced in inner space with insight. Brief experiences of a dead loved one are also common in normal grief." },
    { "text": "Hears her name called just as she is falling asleep", "bucket": 3, "why": "Hypnagogic experiences are common and usually normal." },
    { "text": "Smells burning rubber before a seizure", "bucket": 0, "why": "An olfactory hallucination as part of a focal seizure aura; ask about neurological symptoms." },
    { "text": "After 36 hours awake on exam duty, briefly sees the floor ‘ripple’", "bucket": 2, "why": "A perceptual distortion of a real stimulus under fatigue." }
  ]
}
:::

### How to ask about voices
Many people hide their voices because they fear being called mad. So begin by making the experience ordinary: “When people are under great stress, some hear things that others can't hear. Has that happened to you?”

If the answer is yes, go on step by step. One voice or more? Man or woman? Does the person know the voice? Does it talk **to** them or **about** them? What does it say, word for word? What do they think it is?

And watch. Someone who pauses, tilts the head, looks at an empty corner or smiles at nothing may be listening while you speak. Write that under behaviour, even if the person denies voices.

### The sense is a clue to the cause
Voices are the commonest hallucination in mental illness. When someone **sees, smells or tastes** what is not there, think of the body and the brain first.

:::widget brainmap
{"title": "Where perception goes wrong", "focus": ["temporal", "occipital", "thalamus", "wernicke"], "notes": {"temporal": "Auditory cortex is active when people hear voices. Temporal lobe seizures can cause smells, tastes, deja vu and complex scenes.", "occipital": "Visual cortex. Visual hallucinations suggest delirium, Lewy body disease, Parkinson's disease, drugs, or visual loss (Charles Bonnet syndrome).", "thalamus": "The sensory relay. Disturbed filtering of input is one theory of hallucinations.", "wernicke": "Language areas are active during verbal hallucinations, supporting the idea that voices can be inner speech experienced as coming from outside."}, "caption": "The sense involved is a clue to the cause. Voices are commonest in psychiatric illness; sight, smell and taste raise the chance of a brain or body cause."}
:::

:::safety Seeing things while confused
Visions together with confusion or drowsiness mean [[delirium = sudden confusion with poor attention, caused by an illness, a medicine or a substance]] until a doctor has shown otherwise. In a person who stopped heavy drinking in the last few days, it may be alcohol withdrawal, which can kill. Get medical help now.
:::

An older person with failing eyesight and a clear mind may see detailed little people or patterns. This is [[Charles Bonnet syndrome = seeing detailed things that are not there because of failing eyesight, with a clear mind]]. Hearing that they are not going mad is a great relief.

### How a mind can hear a voice in noise
Think of waiting for an important call. In the shower you hear the phone ring, and it did not. The brain was expecting it, so it accepted a weak signal. Tired, frightened or lonely people accept weak signals more easily still. This may be one part of how voices arise.

:::widget link
{"home":"sensation-perception/2.2","kind":"curve","title":"Hearing a signal in the noise","note":"Move the line so that the listener says yes more easily. Real calls are missed less, and calls that never came are heard more. It is a way to think about voices, and it is not a test for them."}
:::

:::deeper Why experts doubt the word pseudo-hallucination
Two classical meanings compete. One goes by **place**: inside the head and without the solid feel of a real perception. The other goes by **insight**: the person knows that it is not real. The same voice can be “pseudo” by one rule and “true” by the other.

There is a second problem. Voices in borderline personality disorder and after trauma turn out to be much like the voices in schizophrenia when they are compared carefully. So the place of a voice cannot carry a diagnosis. Many experts now ask you to write four things separately: place, vividness, control and insight. In an exam answer, define the term and then say that it is disputed.
:::

:::recall
1. Which question separates illusion from hallucination? || Is there a real stimulus?
2. How does a pseudo-hallucination differ from a true hallucination? || Experienced in inner space, often with insight, lacking the concrete external quality of a perception.
3. Name two normal or near-normal perceptual experiences. || Hypnagogic and hypnopompic experiences; brief experiences of a dead loved one in grief.
4. What should visual hallucinations prompt? || A search for organic causes (delirium, Lewy body disease, drugs, visual loss).
:::

:::mcq
Q: A man hears a voice commenting on his actions only when the ceiling fan is on, and hears both the fan and the voice together. This is a:
- Reflex hallucination
- *Functional hallucination
- Illusion
- Hypnopompic hallucination
> In a reflex hallucination something in one sense sets off a hallucination in **another** sense, and here both are heard. Fan and voice are heard side by side, and only together: a functional hallucination. In an illusion the hum itself would become the voice. A hypnopompic experience comes while waking up.

Q: Shanti, 68, sees small animals on her bed since last night. This morning she was clear, and now she dozes and does not know where she is. What comes first?
- A psychiatrist's opinion on late schizophrenia, by next week
- Comforting her family, since old people often see such things
- *An urgent medical check, because this looks like delirium
- An eye test, because she must have Charles Bonnet syndrome
> Late schizophrenia does not make a person confused within a day, and next week is too late. Comfort alone would miss an illness that may kill her. Sudden onset, ups and downs, confusion and visions point to delirium, so a doctor must look for the cause now. In Charles Bonnet syndrome the mind stays clear, and hers does not.
:::

## 2.4 Cognition at the bedside [core][beginner]
Until now you have mostly watched and asked. [[Cognition = the mind's working tools, such as being alert, paying attention, remembering and reasoning]] has to be **tested**. It is the part most often rushed, or skipped because the patient “seems fine”. The tests and how to record them are described in [[cognition in the MSE -> interview-mse/2.6]]. This is about doing them in the right order, and about the condition you must never miss.

### Why the order is half the test
Each ability stands on the one below it. A sleepy person cannot pay attention. Without attention, words do not get in, so they cannot come back out. A failed memory test then says nothing about memory.

So go upwards, one step at a time, and stop to think where the first step fails.

:::widget flow
{"title": "The bedside cognitive sequence", "layout": "chain", "nodes": [{"id": "a", "label": "Consciousness", "detail": "Alert, drowsy or fluctuating? If clouded, everything else is affected."}, {"id": "b", "label": "Orientation", "detail": "Time, place and person."}, {"id": "c", "label": "Attention", "detail": "Months backwards, digit span, serial sevens if numerate."}, {"id": "d", "label": "Registration and recall", "detail": "Three words now; recall after five minutes."}, {"id": "e", "label": "Remote memory", "detail": "Verifiable personal and public events."}, {"id": "f", "label": "Language and praxis", "detail": "Naming, a three-step command, copying a figure."}, {"id": "g", "label": "Abstraction", "detail": "Similarities, or local proverbs used with care."}], "caption": "Attention comes before memory: an inattentive patient will fail memory tests for the wrong reason."}
:::

### What to say for each step
Tell the person first: “I ask everyone these questions. Some are easy and some are hard.”

| Step | You say or do |
|---|---|
| Consciousness | Watch: awake, sleepy, or changing while you talk? |
| Orientation | “What day is it? Which month and year? Where are we?” |
| Attention | “Say the months of the year backwards, from December.” |
| New memory | “Remember three words: mango, bus, lamp.” Ask again after five minutes |
| Old memory | Wedding year, names of children, checked with the family |
| Language and action | “Take this paper, fold it, and put it on the table.” |
| Abstract thinking | “How are an apple and a banana alike?” |

### Attention in numbers
The simplest test of attention is the [[digit span = how many digits a person can repeat back in the right order]]. Say the digits one second apart, in an even voice.

:::widget guess
{
  "prompt": "Forward digit span: how many digits in a row can a typical healthy adult repeat back correctly?",
  "min": 1,
  "max": 15,
  "unit": "digits",
  "answer": [5, 9],
  "reveal": "Usually five to nine (the famous 'seven, plus or minus two'). Fewer than five in an alert person points to an attention problem, which is the core of delirium.",
  "clinician": "Forward span below five in an alert, cooperative adult suggests impaired attention; backward span is normally about one to two digits less. Education, anxiety, hearing and language of testing affect performance, so interpret against the patient's background."
}
:::

Three or four digits in someone who is awake and trying should make you stop. Is the person in pain, frightened, hard of hearing, or tested in the wrong language? If not, attention is failing, and you must ask since when.

### See where each test sits
Once you know that attention is the first gate, the results make sense together.

:::widget link
{"home":"interview-mse/2.6","kind":"memoryflow","title":"What the memory tests in the MSE examine","note":"This time, choose **not** to attend and see what is lost. That is a person with delirium. She cannot give back your three words because they never went in."}
:::

### Fair tests
A test is unfair when it measures schooling and not the mind. Taking 7 away from 100 again and again is hard for someone who never learned sums. “Spell WORLD backwards” is a test of English.

Fairer choices are the days of the week or the months backwards, **in the person's own language**. Counting back from 20 works too. For abstract thinking, ask how two things are alike. A proverb such as “Naach na jaane aangan tedha” is fair only to someone who grew up with it.

Always write years of schooling and the language used beside the result. A score means something only when it is compared with people of the same age and schooling, as [[norms -> assessment/1.4]] do.

### Shapes and clocks
Drawing brings out problems that talk can hide. Give a blank sheet and a pencil, and watch how the person plans.

:::widget link
{"figure":"copy-and-clock","title":"Copied shapes and drawn clocks","note":"Notice **how** a drawing goes wrong. Numbers crowded on one side point to poor planning. One half left empty points to a person who does not notice that side of the world."}
:::

A person who has seldom held a pencil will also draw poorly. Ask before you judge.

### Delirium: the one you must not miss
Delirium is sudden confusion caused by something in the body. It starts within hours or days. It **comes and goes**, and it is often worse at night. **Attention** fails first and most. A person may be restless and see things, or may lie quiet and sleepy. The quiet form is often mistaken for depression, and it is just as dangerous.

### Mr Hughes in the evening
:::widget decide
{
  "scene": "Mr Hughes, 79, a retired engineer in Manchester, recovering from hip surgery, was chatting normally this morning. Tonight he is pulling at his drip, insists the nurses are soldiers, and cannot say the months backwards. His daughter says, “He's never been like this.”",
  "ask": "What should you do first?",
  "choices": [
    { "label": "Start a regular antipsychotic for his new psychosis", "verdict": "harm", "outcome": "He becomes oversedated and falls. The cause, a urinary infection with opioid toxicity, is found two days later.", "why": "Sudden fluctuating confusion with inattention is delirium until proven otherwise. Treat the cause first." },
    { "label": "Recognise probable delirium: screen formally, look for causes (infection, drugs, pain, retention, dehydration, electrolytes), and use calm, non-drug management", "verdict": "best", "outcome": "A urinary infection and opioid excess are found and treated; he is back to himself in a few days.", "why": "Acute onset, fluctuation and inattention are the key features. Identifying and treating causes is the main treatment." },
    { "label": "Diagnose dementia and plan a care home", "verdict": "harm", "outcome": "A reversible condition is treated as permanent.", "why": "Dementia is gradual; this was sudden." }
  ]
}
:::

:::safety Sudden confusion is a medical emergency
Call a doctor now. Common causes are infection, low sugar, a head injury, too little fluid, a full bladder, pain, a new medicine, and stopping alcohol. Stay with the person, keep the light on, and let the family sit close. [[What the team does next -> neurocognitive/2.2]] is a topic of its own.
:::

### Delirium, dementia or depression?
Three conditions make people seem forgetful. Ask the family two questions: “When did it start?” and “Does it change during the day?”

| | Delirium | Dementia | Depression |
|---|---|---|---|
| Start | Hours to days | Months to years | With the low mood |
| Course | Comes and goes, worse at night | Slowly worse | Moves with mood |
| Attention | Very poor | Fair at first | Little effort |
| Awake and clear? | Changing | Yes, early on | Yes |
| Own view | Often unaware | Plays it down | Complains loudly |

:::widget flow
{"title": "A confused patient: delirium, dementia or depression?", "layout": "tree", "nodes": [{"id": "r", "label": "The patient seems confused or forgetful", "detail": "Ask the family how it started and how it changes through the day."}, {"id": "d1", "parent": "r", "label": "Sudden onset, fluctuating, inattentive", "detail": "Delirium until proven otherwise. Look for infection, drugs, withdrawal, pain, retention, metabolic causes."}, {"id": "d2", "parent": "r", "label": "Slow decline over months, attention fairly kept early", "detail": "Dementia. Screen formally and look for treatable contributors."}, {"id": "d3", "parent": "r", "label": "Followed low mood; 'I don't know' answers; complains loudly", "detail": "Depression with cognitive complaints. Treat and re-test; follow up."}, {"id": "d4", "parent": "r", "label": "More than one?", "detail": "Common in older people: delirium on top of dementia is frequent and often missed."}], "caption": "Onset, course and attention decide most cases at the bedside."}
:::

### Depression or early dementia?
This pair is the hardest, because both come slowly in older people. Listen to who worries. In depression the **patient** complains. In early dementia it is more often the **family**.

:::widget compare
{"title": "Depression with memory complaints or early dementia?", "a": {"label": "Depression with cognitive complaints", "points": ["Complains a lot about poor memory", "'I don't know' answers, with little effort", "Onset with mood change, often fairly quick", "Low mood, guilt and poor sleep are obvious", "Improves when the depression is treated"], "summary": "Depression: the patient worries about memory more than the tests show."}, "b": {"label": "Early dementia", "points": ["Often unaware of the problem, or plays it down", "Tries hard, gives near misses or makes up answers", "Slow, gradual onset over months to years", "Mood may be normal or low", "Gets steadily worse over time"], "summary": "Dementia: the family worries more than the patient does."}, "caption": "The two often overlap in older adults, and late-life depression can be an early sign of dementia. Treat the depression and recheck cognition afterwards."}
:::

Do not close the case after one visit. Treat the depression, then test again. In older people, poor memory during a depression can be the first sign of a dementia that shows itself years later. The full comparison is in [[depression versus dementia -> neurocognitive/2.6]].

:::deeper Short tools for finding delirium
The **4AT** takes about two minutes. It scores alertness, four quick orientation questions, the months backwards, and a sudden or changing course. A score of 4 or more suggests delirium.

The **CAM** asks for a sudden start with ups and downs **and** poor attention, together with either muddled thinking or a changed level of alertness. A version called CAM-ICU works for patients who cannot speak because of a breathing tube.

For people with little or no schooling, the Hindi Mental State Examination was made in India. The MMSE and the MoCA also need cut-offs suited to schooling.
:::

:::recall
1. Give the seven steps of the bedside cognitive sequence. || Consciousness, orientation, attention, registration and recall, remote memory, language and praxis, abstract thinking.
2. What is the core cognitive feature of delirium? || Impaired attention, with acute onset and fluctuation.
3. Why may serial sevens be unfair? || They depend on numeracy and education; use months or days backwards instead.
:::

:::mcq
Q: Which feature most clearly distinguishes delirium from early dementia?
- Memory complaints noticed first by the family
- Being over 65, with other illnesses in the body
- *Acute onset with fluctuating attention and consciousness
- Word-finding difficulty in ordinary conversation
> Both conditions bring memory complaints, so these separate nothing. Both are commoner after 65. A start within hours or days, with attention and alertness that come and go, is what marks delirium. Trouble finding words is frequent in dementia, and can appear in delirium too.

Q: Babulal, 70, a farmer who never went to school, fails at taking 7 from 100. He says the days of the week backwards without a mistake, in Bhojpuri. What do you conclude?
- His attention is badly impaired, as the sums show
- He has early dementia, as sums are lost at the start
- He made little effort, so his answers do not count
- *His attention is adequate, and the sums tested school
> Sums need schooling, which he never had, so failing them proves nothing about attention. Dementia cannot be read from one unfair test. He did the other task without a mistake, so effort was there. Days backwards in his own language is a fair test, and he passed it.
:::

## 2.5 Insight, explanatory models and judgement [core][beginner]
You have looked at how the person thinks, perceives and remembers. The last question is how the person sees all this. [[Insight = how far a person knows and understands that they are ill, and what that means for them]] is usually written as [[a grade from 1 to 6 -> interview-mse/2.7]]. The grade is needed, but a single number hides a lot. Two people with grade 3 may need quite different help.

### Four parts instead of one number
Ask about each part with one ordinary question.

:::widget layers
{"title": "Four parts of insight", "shape": "stack", "layers": [{"label": "Awareness of change", "detail": "'Have you noticed anything different in yourself?'"}, {"label": "Attribution to illness", "detail": "'What do you think is causing it?' A cultural explanation can sit beside a medical one."}, {"label": "Accepting treatment", "detail": "'Do you think treatment could help?'"}, {"label": "Relabelling experiences", "detail": "'Could the voices be part of an illness?'"}], "caption": "Record each part. A single grade hides the detail that guides treatment."}
:::

A person can have one part and lack another. Someone may say, “Nothing is wrong with me,” and still take a tablet every night, “because it helps me sleep.” That small yes is where your work begins.

### Hear the four parts
Which part does each sentence show?

:::widget sort
{
  "prompt": "Sort each finding by the part of insight it shows.",
  "buckets": ["Awareness of change", "Attribution to illness", "Accepts treatment", "Relabels experiences"],
  "items": [
    { "text": "“I've become very short-tempered and can't sleep. That's new.”", "bucket": 0 },
    { "text": "“I think my mind is ill, like my mother's was.”", "bucket": 1 },
    { "text": "“I'll take the tablets if they help me sleep.”", "bucket": 2 },
    { "text": "“Maybe the voices are my illness talking, not real people.”", "bucket": 3 }
  ]
}
:::

In the case sheet, give the grade and then the parts: “Grade 3. Aware of change. Blames black magic. Takes his tablets. Believes the voices are real people.” This is more useful than “partial insight”.

### Every person has an explanation
People do not wait for a clinic to explain an illness. They already have a story of what is wrong and why. It is called an [[explanatory model = a person's own story of what the illness is, what caused it and what will help]].

In India you will hear of *jaadu-tona* (sorcery), *nazar* (the evil eye), spirits, *karma*, *garmi* (heat), *kamzori* (weakness) and *dhat* (fear of losing strength through semen). Such explanations are shared by family and community, and are held in the usual way. They are **beliefs of a culture and not delusions**.

Many people hold two explanations at once, and see no quarrel between them.

### Ramesh, the healer and the tablets
:::widget decide
{
  "scene": "Ramesh, 35, from a village near Gaya, has schizophrenia. He says his illness is from a neighbour's black magic and he visits a healer every Tuesday. He also takes his tablets every day and says, “Doctor's medicine stops the voices; the baba's work removes the magic.”",
  "ask": "How should his insight be recorded?",
  "choices": [
    { "label": "Insight absent: he believes it is black magic", "verdict": "harm", "outcome": "The team treats him as non-adherent and considers an injection he does not need.", "why": "He recognises illness, accepts treatment and adheres to it. A cultural explanation alongside medical treatment is common and not poor insight." },
    { "label": "Describe each part: aware of illness, attributes it to sorcery (shared in his community), accepts and adheres to medicine; work with both models", "verdict": "best", "outcome": "The team respects his views, and he continues both. His family becomes an ally in treatment.", "why": "Breaking insight into parts gives a truer, more useful picture. Collaboration with explanatory models improves engagement." },
    { "label": "Tell him black magic is nonsense and he must stop seeing the healer", "verdict": "harm", "outcome": "He feels insulted and stops coming to the clinic.", "why": "Attacking a culturally held belief damages trust. Ask only about practices that cause harm (for example chaining, fasting, stopping medicine)." }
  ]
}
:::

### Work with the story, not against it
Ask, “What do you call this problem? What do you think caused it? What do you fear most about it? What kind of help do you want?” Then ask who else in the family has a view, because the patient seldom decides alone.

:::widget layers
{"title": "Explanatory models around the patient", "shape": "rings", "layers": [{"label": "The patient", "detail": "Their own words for the problem: 'tension', 'kamzori', 'jaadu-tona', 'my mind is ill'."}, {"label": "The family", "detail": "Shared explanations, fears about marriage and reputation, who decides about treatment."}, {"label": "The community and healers", "detail": "Temple, dargah or church, a local healer, neighbours' views."}, {"label": "The clinic", "detail": "The medical model you bring. It works best alongside the others, not against them."}], "caption": "Ask about each ring; challenge only practices that cause harm."}
:::

You need not agree that it is magic. Say, “Your family's prayers can go on. The tablet is for sleep and for the voices. Shall we do both?”

:::safety When a practice does harm
Some practices are dangerous whatever the belief behind them: chaining, beating, burning, starving, or stopping a needed medicine. Do not stay silent. Tell your senior the same day. In India it is against the law to chain a person with mental illness.
:::

### Judgement shows in real life
[[Judgement = the ability to size up a situation and act sensibly in it]] is often tested with a question: what would you do with a stamped letter lying in the street? The answer shows that the person knows a rule. It does not show how they are living.

So look at the last week. What about money, driving, sex, alcohol, food, and the children? “Spent two lakh rupees of family savings in four days” tells the reader more than any letter.

### Insight, judgement and the right to decide
Poor insight does not take away a person's right to decide. [[Capacity = being able to make one particular decision at one particular time]] is a separate question. Under the Mental Healthcare Act 2017 you ask three things about **this** decision **today**:
1. Can the person understand the information?
2. Can they appreciate what is likely to follow from deciding, or from not deciding?
3. Can they communicate the decision, in any way at all?

Everyone is presumed to have capacity. A man who blames black magic may understand very well what a blood test is for, and may say no to it. Write insight and capacity on separate lines. [[The full assessment of capacity -> interview-mse/4.4]] shows each step.

:::deeper Where the parts of insight come from
A well-known model of insight in psychosis has three parts: knowing that one is ill, relabelling strange experiences as part of the illness, and accepting treatment. “Awareness of change” is split off here because it is often the first to return.

The Schedule for Assessment of Insight and the Scale to Assess Unawareness of Mental Disorder score such parts. For the person's own explanation, the DSM-5-TR offers the [[Cultural Formulation Interview -> interview-mse/1.7]], a set of ready questions.
:::

:::recall
1. Name the four parts of insight to assess. || Awareness of change, attribution to illness, acceptance of treatment, relabelling of experiences.
2. When is a belief in sorcery a cultural explanation rather than a delusion? || When it is shared by family and community and held in the usual way, without idiosyncratic elaboration.
3. Why assess judgement from real life? || What the patient is actually doing (spending, driving, care of children) is more valid than hypothetical tests.
:::

:::mcq
Q: A woman attributes her depression to "nazar" (the evil eye), as does her family, and takes her antidepressant regularly. Her insight is best described as:
- Absent: she blames the evil eye, so she does not know that she is ill
- *Present in parts: aware of illness, cultural attribution, accepts treatment
- Delusional: a belief in the evil eye is false and firmly held
- Grade 6: true emotional insight, shown by taking her medicine every day
> She knows that she is ill and takes her medicine, so insight is not absent. Her explanation is shared by the family, so it is a cultural belief and not a delusion. Present in parts describes her fairly: awareness, a cultural explanation, and treatment accepted. Grade 6 would need a deep understanding that changes how she lives, and nothing here shows that.

Q: Kiran, 29, says he is not ill. He understands what the blood test is for, knows what may happen if he refuses, and says no. What do you write?
- No insight, so he lacks the capacity to refuse the blood test
- *Poor insight, and he has capacity for this one decision today
- Good insight, because he is able to explain what the test is for
- Insight cannot be judged, because he has refused the blood test
> Insight and capacity are separate, so poor insight does not remove capacity. He understands, he sees the consequences and he tells you his decision: he has capacity for this decision, and his insight is poor. Explaining a test is not the same as understanding one's illness. A refusal does not stop you from judging insight, since he has told you his view.
:::

## 2.6 Level check · Beginner [core][beginner]
Score 80% or more to open the Advanced level.

:::mcq
Q: A patient gives a long answer full of detail but finally reaches the point. This is:
- Tangentiality
- *Circumstantiality
- Flight of ideas
- Loosening
> The point was reached, so it is circumstantiality. In tangentiality it never is. Flight of ideas jumps fast by sound or chance links. In loosening the links between ideas cannot be found.

Q: A patient's answer drifts away from the question and never returns to it. This is:
- *Tangentiality
- Circumstantiality
- Perseveration
- Thought block
> He left the question and did not return: tangentiality. Circumstantial talk comes back in the end. Perseveration repeats an old answer. Thought block is a sudden stop.

Q: Rapid speech with links by rhyme and pun that can be followed suggests:
- Loosening of association
- *Flight of ideas
- Poverty of speech
- Neologism
> Rhymes and puns are links that you can follow, and the speech is rapid: flight of ideas. In loosening no link can be found. Poverty of speech means few words. A neologism is one made-up word.

Q: A patient stops mid-sentence and says the thought was "taken out" of his head. This is:
- Thought block only, a gap in the flow
- *Thought withdrawal, a passivity experience
- Circumstantiality, a long detour in speech
- An obsession, an unwanted thought
> He does not only stop, he says that the thought was taken out, so “thought block only” is not enough. It is thought withdrawal, a passivity experience. Circumstantiality is a long detour. An obsession is an unwanted thought that is there, not one that is taken away.

Q: Which is most typical of an obsession?
- Held with total conviction, whatever the evidence
- *Recognised as one's own, unwanted and resisted
- Shared by the person's family and culture
- Experienced as put in from outside
> Unwanted, resisted and known to be one's own: that is an obsession. Total conviction belongs to a delusion. A belief shared by the culture is ordinary. A thought that seems to come from outside is thought insertion.

Q: A mother has horrifying intrusive images of dropping her baby, avoids the balcony and fears she is "going mad". The most likely explanation is:
- Postpartum psychosis
- *Postpartum obsessions (OCD)
- Delusion of infidelity
- Intent to harm the baby
> She is horrified by the images and avoids the balcony to protect the baby: postpartum obsessions. In postpartum psychosis she might believe strange things about the baby, or be confused. A delusion of infidelity concerns a partner. Avoiding the place shows the opposite of intent to harm.

Q: An overvalued idea differs from a delusion in that it is:
- Always bizarre, impossible in real life and held with complete certainty
- *Strongly held and feeling-charged but less fixed, often understandable in context
- Resisted like an obsession, and felt by the person to be senseless
- A perception without a stimulus, heard or seen as if it were real
> An overvalued idea is strong and full of feeling, yet less fixed, and often understandable. It need not be bizarre. It is not resisted as an obsession is. A perception without a stimulus is a hallucination.

Q: A coat on a hook seen as a person in dim light is:
- Hallucination
- *Illusion
- Pseudo-hallucination
- Delusional perception
> A real coat was taken for a person: an illusion. A hallucination needs no object at all. A pseudo-hallucination is felt inside the mind. In delusional perception the coat would be seen correctly and given a private meaning.

Q: Hearing a voice "inside my head" while knowing it comes from one's own mind is best called:
- A true hallucination
- *Pseudo-hallucination
- An illusion of hearing
- A delusion of control
> Inside the head, and known to be one's own mind: pseudo-hallucination. A true hallucination seems to come from outside and to be real. An illusion needs a real object. A delusion is a belief and not a voice.

Q: Visual hallucinations in an older person should first prompt:
- A diagnosis of late-onset schizophrenia and the start of an antipsychotic medicine
- *A search for organic causes such as delirium, Lewy body disease, drugs or visual loss
- Reassurance only, since seeing things is a normal part of growing old
- An IQ test, to find out whether the person has always had low ability
> Visions in an older person point to the body, the brain, medicines or failing eyesight, so look there first. Schizophrenia rarely begins with visions in old age. Reassurance alone could miss delirium. An IQ test answers a different question.

Q: A forward digit span of 3 in an alert adult suggests:
- Normal attention for an adult
- *Impaired attention, as in delirium
- High intelligence with low interest
- Depression only, with no other cause
> Healthy adults manage about five to nine digits, so three in an alert person suggests poor attention, as in delirium. It is not normal, and it is no sign of high intelligence. Depression can lower the result, but “only” would stop you from looking for delirium.

Q: Which feature best distinguishes delirium from dementia?
- Memory loss for recent events
- *Acute onset with fluctuating attention
- Older age when the illness begins
- Poor sleep with waking at night
> A sudden start with attention that comes and goes marks delirium. Memory loss occurs in both. Older age is common to both. Poor sleep occurs in both.

Q: For a patient with little schooling, the fairest attention test is:
- Serial sevens, counting down from 100 without any help
- *Months or days of the week backwards in their own language
- Explaining the meaning of abstract proverbs in English
- Spelling WORLD backwards in English, letter by letter
> Months or days backwards in the person's own language need little schooling. Serial sevens need arithmetic. English proverbs and spelling WORLD both need English, and schooling too.

Q: A man attributes his illness to black magic, as his family does, but takes his medicines and says they help. His insight is:
- Absent; belief in black magic shows that he does not know he is ill
- *Partly present; describe awareness, attribution and treatment acceptance separately
- Delusional; belief in black magic is false whatever his family thinks
- Not assessable; insight cannot be judged when a belief comes from culture
> He takes his medicines and says that they help, so insight is not absent. His family shares the explanation, so it is not a delusion. He has told you what he thinks, so it can be assessed. Describe awareness, explanation and acceptance of treatment one by one.

Q: Which is a part of insight in the multidimensional model?
- Orientation to time, place and person
- Repeating a digit span forwards and backwards
- *Relabelling unusual experiences as part of an illness
- Abstract thinking, such as explaining a proverb
> Seeing strange experiences as part of an illness is one of the parts of insight. Orientation, digit span and abstract thinking all belong to cognition.
:::
`;
