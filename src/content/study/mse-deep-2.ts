/* Module · The MSE in depth, Parts III and IV (Advanced and exam zone). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: hard situations and writing it up

## 3.1 When the patient can't or won't talk [core][advanced]
So far the person in front of you has talked. Some do not. A silent person still has a full mental state, and now your eyes and hands must do the whole examination. The first steps for the angry or silent patient are in [[special situations -> interview-mse/1.7]]. Here you go further: what the silence may mean, and what to do in the next hour.

### Silent, or silent and still?
[[Mutism = little or no speech in someone who is awake]] means no speech. The person may still walk, eat and look at you. The causes run from fear to brain disease: catatonia, severe depression, a stroke, a [[dissociative = arising when the mind cuts off from the body or from memory, without the person doing it on purpose]] state, a frightened child who speaks only at home, or a decision not to talk.

[[Stupor = being awake but making no movement and no speech]] goes further. The person neither speaks nor moves, and hardly reacts. Often the eyes are open and **follow you around the room**. So never talk over someone in stupor as if they were absent. Many remember every word later.

### Treat the body first
A person who does not move is not eating or drinking either. Before you think about the mind, check that they are breathing well, and have temperature, pulse, blood pressure, oxygen and blood sugar measured.

:::safety Call the doctor now
A person who is mute and still needs a doctor **today**. Fever, stiffness, a racing pulse, sweating, a fit, or drowsiness that comes and goes make it a matter of minutes. Do not wait for the person to start talking.
:::

### Which kind of stupor?
Four kinds look nearly the same from the end of the bed. The tree shows the clues. Notice that the last branch, the body and the brain, must be excluded before any of the others is accepted.

:::widget flow
{"title": "A mute, still patient: which kind of stupor?", "layout": "tree", "nodes": [{"id": "r", "label": "Mute and largely motionless", "detail": "Check vital signs, hydration and consciousness first. Then look for the pattern."}, {"id": "c", "parent": "r", "label": "Posturing, waxy flexibility, negativism, echo signs", "detail": "Catatonic stupor. Screen with the Bush-Francis items; consider a lorazepam challenge."}, {"id": "d", "parent": "r", "label": "Profound slowing, sad face, history of low mood, not eating", "detail": "Depressive stupor. Often responds to ECT."}, {"id": "x", "parent": "r", "label": "Resists eye opening, avoids painful stimuli, inconsistent signs", "detail": "Possible dissociative stupor, but only after organic causes are excluded."}, {"id": "o", "parent": "r", "label": "Fever, rigidity, fluctuating consciousness, neurological signs, seizures", "detail": "Organic stupor: encephalitis (including anti-NMDAR), NMS, non-convulsive status, metabolic causes. Medical emergency."}], "caption": "These look alike from the bedside. The physical examination and tests are part of the MSE here."}
:::

Be careful with “dissociative”. Resisting when you open the eyes does not prove it. Someone with inflammation of the brain may do that too.

### What you can still write
Never leave a heading blank, and never write “uncooperative”. Nearly every heading still has something to say.

| Heading | What you can see |
|---|---|
| Behaviour | Posture, open eyes, whether they follow you, response to voice and touch |
| Speech | Mute, whispers, writes if you offer paper |
| Affect | Tears, fear, a change when a daughter comes in |
| Perception | Turns or listens, as if to a voice |
| Cognition | Awake or drowsy, follows a simple command |
| Insight, judgement | “Could not be assessed: patient mute” |

### Look for catatonia with your hands
Catatonia hides unless you test for it. Explain what you do, then lift one arm gently. Does it stay? Does it bend like warm wax? Does the person push back without a reason, which is [[negativism = resisting requests or movement for no clear reason]]? Do they copy you when you scratch your head?

:::widget decide
{
  "scene": "Pooja, 19, from Bhopal, has not spoken or eaten for three days. She lies in bed, eyes open, staring. When you lift her arm it stays raised. Her family thinks she is “possessed” and has taken her to two healers.",
  "ask": "What is the most important next step?",
  "choices": [
    { "label": "Record “uncooperative, refuses to talk” and wait for her to engage", "verdict": "harm", "outcome": "She becomes dehydrated and develops a fever; she is moved to intensive care.", "why": "Mutism, staring and posturing suggest catatonia, which can become life-threatening (dehydration, clots, malignant catatonia). Waiting is dangerous." },
    { "label": "Recognise probable catatonia: examine physically, check vital signs and hydration, look for medical causes, and consider a lorazepam challenge under medical supervision", "verdict": "best", "outcome": "After lorazepam she begins to speak within hours; a depressive illness is found and treated.", "why": "Catatonia is treatable and often responds quickly to benzodiazepines; ECT if not. Physical causes must be ruled out." },
    { "label": "Tell the family to continue with the healer", "verdict": "harm", "outcome": "Treatment is delayed further.", "why": "Respect beliefs, but catatonia is a medical emergency." }
  ]
}
:::

The **Bush-Francis** scale begins with 14 signs to look for. Two or more suggest catatonia. For the diagnosis, DSM-5-TR asks for three or more of [[its twelve signs -> psychosis/3.1]].

### The lorazepam test
[[Lorazepam = a calming medicine of the benzodiazepine group]] can free a person from catatonia within hours. A good response also supports the diagnosis. A doctor gives it, with the breathing watched throughout.

:::widget flow
{"title": "The lorazepam challenge, step by step", "layout": "chain", "nodes": [{"id": "a", "label": "Baseline", "detail": "Rate catatonic signs; record vital signs, oxygen and airway."}, {"id": "b", "label": "Give lorazepam", "detail": "A small dose by mouth, vein or muscle, under medical supervision."}, {"id": "c", "label": "Observe", "detail": "Watch for speech, movement and eating over the next hour or so; repeat if needed."}, {"id": "d", "label": "Re-rate", "detail": "Repeat the catatonia rating. A clear fall supports the diagnosis."}, {"id": "e", "label": "Plan", "detail": "Continue regular lorazepam; ECT if there is no response or catatonia is malignant; treat the underlying illness."}], "caption": "The test both supports the diagnosis and starts the treatment. Monitor breathing throughout."}
:::

A poor response does not exclude catatonia. When lorazepam fails, or there is fever and an unstable pulse, [[ECT = a brief, controlled seizure under anaesthesia, given as treatment]] works well and may save life. Antipsychotics can make catatonia worse. They are held back until [[neuroleptic malignant syndrome -> antipsychotics/2.2]], a dangerous reaction to these medicines with fever and stiffness, has been excluded.

### The angry patient
Anger is often fear that has found a voice. Your own safety comes first, because nobody is helped if you are hurt. Put the steps in order.

:::widget timeline
{"prompt": "A patient in the ward is getting angry and loud. Order the steps you take.", "events": [{"label": "Notice early signs: raised voice, clenched fists, pacing"}, {"label": "Keep yourself safe: stay near the open door, with a colleague nearby"}, {"label": "Lower your voice, sit or stand at an angle, and name the feeling"}, {"label": "Listen and offer real choices: 'Would you like to talk here or outside?'"}, {"label": "If danger continues, call for help and follow the ward protocol"}, {"label": "Afterwards, record exact words and behaviour, and review with the team"}], "why": "De-escalation starts early and with words. Medicine or restraint is a last resort, used only under the hospital's protocol when talking has failed and someone is in danger."}
:::

Name the feeling: “You seem very angry about being brought here. I would be upset too.” Offer a choice that is real. Leave sensitive questions for later. The MSE goes on all the while: you can see and hear movement, speech, mood and thought. Write threats down in the **exact words**.

### Through another person's mouth
With an interpreter you hear the patient second-hand. Relatives soften things, above all about suicide, sex and violence at home. A tidy translation can hide disordered thought completely.

:::widget sort
{
  "prompt": "In an interview through an interpreter, which practices help and which harm?",
  "buckets": ["Helps", "Harms"],
  "items": [
    { "text": "Using the patient's 12-year-old son as interpreter for questions about suicide", "bucket": 1, "why": "Burdens the child and censors the answers." },
    { "text": "Asking the interpreter to tell you if the patient's sentences don't make sense in the original language", "bucket": 0 },
    { "text": "Looking at and speaking to the patient, not the interpreter", "bucket": 0 },
    { "text": "Accepting the interpreter's summary: “She says she is fine”", "bucket": 1 },
    { "text": "Briefing the interpreter beforehand on confidentiality and exact translation", "bucket": 0 }
  ]
}
:::

Ask for every word, the odd ones too. Look at the patient and say “you”. Afterwards ask the interpreter, “Did anything sound strange in her own language?” [[Working with an interpreter -> interview-mse/4.7]] gives the steps before, during and after.

:::deeper Rare causes that every ward should remember
Three causes of a silent, odd state are missed again and again.

In **anti-NMDA receptor encephalitis** the body's defences attack receptors in the brain. A young person, often a woman, becomes psychotic within days or weeks. Then come catatonia, fits and strange movements. It can be treated.

In **non-convulsive status epilepticus** the brain is in a continuous fit without shaking. Only an EEG shows it.

In **akinetic mutism**, damage deep in the front of the brain takes away the drive to move or speak, though the person is awake.
:::

:::recall
1. List five domains you can still assess in a mute patient. || Appearance and behaviour (including catatonic signs), speech (mute, gestures), affect, hallucinatory behaviour, level of consciousness and response to commands.
2. Why can catatonia be dangerous? || Dehydration, malnutrition, clots, pressure sores and malignant catatonia.
3. Why avoid using family members as interpreters? || They may edit or soften symptoms and the patient may not disclose sensitive information.
:::

:::mcq
Q: A mute, staring patient keeps her arm raised after you lift it. The first-line treatment to consider after medical causes are reviewed is:
- A long-acting antipsychotic injection
- *A benzodiazepine such as lorazepam
- Waiting quietly for her to speak
- Psychotherapy to explore her silence
> A raised arm that stays, staring and silence are signs of catatonia. An antipsychotic can make it worse, and may bring on a dangerous reaction. A benzodiazepine such as lorazepam often helps within hours. Waiting risks dehydration and clots. Psychotherapy needs a person who can talk.

Q: Gopal, 28, has been silent and stiff since this morning. He began an antipsychotic last week. His temperature is 39.5 and his pulse is racing. What is the right move?
- Give the next dose early, since stiffness and silence show that psychosis is worse
- *Get emergency medical help now, and have the antipsychotic withheld meanwhile
- Record catatonia in the case sheet, and arrange the scale for tomorrow morning
- Ask his family about recent quarrels, since a sudden silence is often emotional
> Fever, stiffness and a racing pulse after a new antipsychotic may be neuroleptic malignant syndrome, which can kill. Another dose could make it worse. Emergency help, with the medicine withheld, comes first. A scale tomorrow is too late. Family quarrels can be asked about when his life is safe.
:::

## 3.2 Risk inside the MSE [core][advanced]
A silent patient may be in danger without telling you. So may a talkative one. Risk is not an extra examination at the end. It shows itself under every heading, and a good note says **where** you found it.

### Danger signs heading by heading: what you see
| Heading | Look or listen for |
|---|---|
| Appearance and behaviour | Fresh injuries, great restlessness, smell of alcohol, a weapon |
| Speech | Threats, talk of plans, words of goodbye |
| Mood and affect | Hopelessness, sudden calm, fierce anger, high and low mood together |

### Danger signs heading by heading: what you ask
| Heading | Look or listen for |
|---|---|
| Thought | Thoughts of suicide, intent, a plan. Thoughts of harming someone. Beliefs about one particular person. Deep guilt |
| Perception | Voices that give orders, above all if obeyed before |
| Cognition | Confusion: falls, wandering, pulling out a drip |
| Insight and judgement | Refuses all help, takes reckless risks, cannot keep safe |

### Ask about suicide in steps
Go from the general to the exact. Each question makes the next one easier.
1. “Have you felt that life is not worth living?”
2. “Have you had thoughts of ending your life?”
3. “Have you thought about how you might do it?”
4. “Have you made any preparations? Do you have what you would use?”
5. “What has stopped you so far?”

**Asking does not put the idea in someone's head.** People are usually relieved. If the person has come close, go on through [[what to establish -> suicide/2.2]].

:::safety If the answer is yes
**Any** thought of suicide: tell your senior the same day, before the person leaves. **A plan, intent or preparations:** do not leave the person alone, keep them away from anything they could use, and call your senior at once. In India, **Tele MANAS (14416 or 1-800-891-4416)** is free, day and night. Give the number **and** a plan, never the number alone.
:::

### When it is hidden behind a laugh
Few people say “I am suicidal.” They test you with half a sentence, and watch what you do with it.

:::sounds How it is said
- “Bas, ab aur nahi hota.” (That's it, I can't go on.)
- “Everyone would be better off without me.”
- “I have sorted out the papers.”
- “He keeps telling me to finish it. I have fought him for days.”
:::

:::widget decide
{
  "scene": "Mr Chen, 55, a restaurant owner in Kolkata's Tangra area, came in with insomnia. He mentions business debts. When you ask about suicidal thoughts, he says, “Sometimes I think the family would get the insurance money.” Then he laughs and changes the subject.",
  "ask": "What is the best next step?",
  "choices": [
    { "label": "Accept the laugh as a sign he is joking and move on", "verdict": "harm", "outcome": "You miss a man with a clear rationale for suicide.", "why": "A rationale such as insurance, debts, and an attempt to deflect are warning signs. Laughter can be a defence." },
    { "label": "Come back to it gently and directly: ask about thoughts, plans, means, preparations and what holds him back", "verdict": "best", "outcome": "He admits he has looked up his policy terms and has pesticide at the restaurant. A safety plan, means removal and family involvement follow.", "why": "Stepwise direct questioning, means assessment and a safety plan are the core of suicide risk work." },
    { "label": "Tell him suicide would hurt his family and change the topic", "verdict": "ok", "outcome": "He agrees politely and says nothing more.", "why": "Moralising closes down disclosure. Ask first; reasons for living come from him." }
  ]
}
:::

### Weighing a voice that commands
A [[command hallucination = a voice that orders the person to do something]] is not a risk level by itself. Many people live for years with such voices and never obey them. Ask these things, one after the other.

:::widget flow
{"title": "Command hallucinations: weighing the risk", "layout": "chain", "nodes": [{"id": "a", "label": "What does it say?", "detail": "Exact words. Harm to self, harm to others, or something minor?"}, {"id": "b", "label": "Who is it?", "detail": "A powerful, known or feared voice is harder to resist."}, {"id": "c", "label": "Have you obeyed before?", "detail": "Past compliance is the strongest clue to future compliance."}, {"id": "d", "label": "Can you resist?", "detail": "How do they cope? Are they fighting it, and for how long?"}, {"id": "e", "label": "Do the beliefs fit?", "detail": "Delusions that support the command (for example 'God wants this') raise risk."}, {"id": "f", "label": "Plan and means", "detail": "Then ask as you would about any suicidal or violent plan."}], "caption": "A command voice is a finding to explore, not a risk level in itself."}
:::

“Have you ever done what it said?” is among the most useful questions. Add, “How do you manage not to?” The answer shows you a strength on which treatment can build.

### Danger to somebody else
A persecutory belief about “people” is worrying. A belief about **one named person**, with a plan and a weapon, is an alarm. Ask: who is it? What have you done so far? What do you think you will do? Is there anything at home that you would use?

:::safety When another person may be in danger
Do not promise to keep it secret. Tell your senior **now**, because the team may have to warn or protect that person. Do not try to talk a very angry or armed person down alone. [[Risk to others -> suicide/3.3]] explains what follows.
:::

### Risk changes between two photographs
A risk assessment has a date on it, like the MSE. Compare the same woman on two days, and ask which one would worry you more at first sight.

:::widget compare
{"title": "The same patient, two MSEs", "a": {"label": "Monday", "points": ["Tearful but engaged", "'I feel low, but my daughter's wedding keeps me going'", "No plan; would tell staff if thoughts grew", "Accepts the treatment plan"], "summary": "Ongoing risk, with clear protective factors and engagement."}, "b": {"label": "Thursday", "points": ["Calm, distant, smiles little", "'It doesn't matter any more; it's all sorted'", "Has been asking how many tablets are in the ward stock", "Refuses the family meeting"], "summary": "A sudden calm, hopelessness, interest in means and withdrawal from help: risk has risen sharply. Act today."}, "caption": "Risk is a state that can change in days. Each MSE is a new snapshot, and the change between snapshots is itself a clue."}
:::

On Monday she cried, and she was safer. The **change** is the finding. This is one more reason to read the last note before you begin, and to write a full one yourself.

### A picture of risk, not a number
“Low, medium or high risk” sounds exact and helps nobody. Such labels predict badly for one person. Most people called “high” will not die by suicide, and some of those called “low” will. [[Why this must be so -> suicide/4.1]] can be shown with simple numbers.

Write a [[risk formulation = a short written picture of what raises, lowers and could change the danger, with what will be done]] in its place.

:::widget layers
{"title": "Risk as a formulation, not a score", "shape": "stack", "layers": [{"label": "The specific plan", "detail": "What, when, where, how prepared, access to means. This is what you act on today."}, {"label": "Dynamic factors", "detail": "Things that change: hopelessness, intoxication, command hallucinations, recent loss, agitation, insomnia."}, {"label": "Static factors", "detail": "Things that do not change: previous attempts, male sex, older age, chronic illness, family history."}, {"label": "Protective factors", "detail": "Reasons for living, children, faith, support, engagement with care, restricted means."}], "caption": "Write all four. Categories such as 'low, medium, high' predict poorly for individuals; the formulation tells the next clinician what to do."}
:::

The second layer is where you can work. You cannot change that somebody attempted suicide in the past. You can treat sleeplessness, sober up a drunk man, and have pesticide or stored tablets locked away. Making such things hard to reach is one of the measures that save lives.

### What Indian law says
Section 115 of the Mental Healthcare Act 2017 presumes that a person who attempts suicide is under **severe stress**. They are not to be tried or punished for it, and the government must provide care, treatment and rehabilitation. Families often fear the police more than the illness, so tell them this. The newer criminal law is explained in [[law and safe messaging -> suicide/3.2]].

:::recall
1. Give one risk clue for each of four MSE headings. || Appearance: fresh injuries; mood: hopelessness or sudden calm; thought: plans or intent; perception: command hallucinations (others acceptable).
2. Give the five steps of asking about suicide. || Life not worth living; thoughts of ending life; method; preparations and access; what has stopped them.
3. Does asking about suicide increase risk? || No; it often brings relief and allows help.
:::

:::mcq
Q: Which MSE finding most raises immediate risk to others?
- Circumstantial speech that takes ten minutes to answer a question about a neighbour
- *A persecutory delusion about a named neighbour, with a stated plan to "deal with him"
- Restricted affect with little change of expression when he talks about his family
- Poor abstract thinking, with only literal answers when asked to explain a proverb
> A persecutory belief about one named neighbour, together with a plan, points to immediate danger to that person. Circumstantial speech is a long detour and harms nobody. Restricted affect shows few feelings and says nothing about violence. Poor abstract thinking may reflect schooling or illness, and not danger.

Q: Lalita, 36, hears a voice telling her to jump. She says, "I hum a bhajan and it goes quieter. Last month I went up to the roof because of it." What matters most for tonight?
- She has a method that works, so the voice is no danger tonight
- The voice is not real, so it is unable to make her do anything
- *She has acted on it before, so she needs to be kept safe now
- She sings to herself, so her judgement is likely to be impaired
> Her bhajan is a real strength, but it did not stop her last month. A voice need not be real to be obeyed. She has already gone to the roof because of it, so she must not be alone tonight, and a senior must know now. Humming in order to cope is sensible, and no sign of poor judgement.
:::

## 3.3 Writing the MSE report [core][advanced]
Everything you noticed is lost if it stays in your head. An MSE is usually read by somebody who has never met the patient: a doctor at two in the morning, a therapist next month, a judge in three years. Write so that they can see what you saw.

### Write for the reader who was not there
Think of the furthest reader. If the note is clear to them, it is clear to everyone nearer.

:::widget layers
{"title": "Who reads your MSE", "shape": "rings", "layers": [{"label": "You, tomorrow", "detail": "You will forget the details by the next shift."}, {"label": "The team", "detail": "The night doctor, the nurse, the therapist who meets the patient next week."}, {"label": "Reviewers", "detail": "Mental Health Review Boards checking admissions and capacity decisions."}, {"label": "Courts and the future", "detail": "A lawyer or a clinician years later, who can only see the patient through your words."}], "caption": "Write for the outermost ring and everyone inside it is served."}
:::

### Build one good line
A good line grows in steps, and each step answers the reader's next question.

:::widget flow
{"title": "Building one good MSE line", "layout": "chain", "nodes": [{"id": "a", "label": "Describe", "detail": "'Spoke rapidly, hard to interrupt.'"}, {"id": "b", "label": "Quote", "detail": "'I'm going to fix the whole railway system.'"}, {"id": "c", "label": "Name", "detail": "'Pressure of speech, grandiose content.'"}, {"id": "d", "label": "Add the key negative", "detail": "'No suicidal or homicidal ideation on direct questioning.'"}, {"id": "e", "label": "Qualify uncertainty", "detail": "'Possibly responding to unseen stimuli.'"}, {"id": "f", "label": "Say what was not assessed", "detail": "'Cognition not formally tested: too distractible; to repeat.'"}], "caption": "Every line should survive the question 'how do you know?'"}
:::

The finished line reads: “Spoke rapidly and could not be interrupted: 'I'm going to fix the whole railway system.' Pressure of speech, grandiose content.” Now try the question “How do you know?” on it. The answer is already there.

### Seven rules
1. **Keep the standard order**, every time.
2. **Describe, quote, then name.**
3. **Quote in the person's own language**, with a translation.
4. **Write the important negatives.** “No suicidal ideation, plans or intent on direct questioning.”
5. **Show your doubt.** “Possibly listening to a voice” is better than a confident guess.
6. **No labels or insults.** Not “manipulative”, “attention-seeking” or “difficult”.
7. **Say what you could not assess, and why.** “Cognition not tested: too drowsy.”

A [[negative finding = something you looked or asked for and did not find]] is evidence too. Without it, nobody knows whether you found nothing or never asked.

### Good line or poor line?
Test each line against the seven rules, and say which rule it follows or breaks.

:::widget sort
{
  "prompt": "Good report line or poor report line?",
  "buckets": ["Good line", "Poor line"],
  "items": [
    { "text": "Mood: “Bahut udaas rehta hoon, kuch accha nahi lagta” (I stay very sad, nothing feels good)", "bucket": 0 },
    { "text": "Patient was manipulative and attention-seeking", "bucket": 1, "why": "Judgemental labels with no observable detail." },
    { "text": "Thought content: no suicidal ideation, plans or intent on direct questioning", "bucket": 0 },
    { "text": "Perception: hallucinations present", "bucket": 1, "why": "Which modality? Content? Second or third person? Commands? Insight?" },
    { "text": "Cognition: not formally tested as patient was drowsy after sedation at 3 pm; to repeat tomorrow", "bucket": 0 },
    { "text": "Normal MSE", "bucket": 1, "why": "Write each heading; a reader cannot tell what was actually examined." },
    { "text": "Affect: anxious, restricted in range, reactive; became tearful when discussing her daughter", "bucket": 0 }
  ]
}
:::

“Manipulative” deserves a second look. What was seen? “Told the nurse that the doctor had promised extra tablets. The doctor had not.” Now the reader can judge, and the person has not been insulted.

### Mend a weak line
“Patient psychotic, hearing voices” is four words long and leaves a dozen questions open. Work through the repair, then mend the second line by yourself.

:::widget worked
{
  "title": "Rewrite a weak MSE line, step by step",
  "steps": [
    { "q": "Weak line: “Patient psychotic, hearing voices.” What is missing?", "a": "Description of the voices (number, gender, recognised or not), location, content, person (second or third), commands, whether he acts on them, insight, and observed behaviour." },
    { "q": "What did you actually observe and hear?", "a": "He paused mid-sentence, glanced to his left, muttered. He said: “Do aadmi meri baat karte hain, kehte hain yeh pagal hai” (Two men talk about me, they say he is mad)." },
    { "q": "Now write the perception entry.", "a": "Perception: auditory hallucinations: two male voices, unrecognised, heard through his ears from the left side of the room, talking about him in the third person (“Do aadmi meri baat karte hain, kehte hain yeh pagal hai”). Denies command hallucinations. Observed pausing, glancing left and muttering during the interview. Believes the voices are real people." }
  ],
  "yourTurn": [
    { "q": "Rewrite: “Mood depressed, affect sad. Suicidal.”", "a": "Mood: “I feel heavy all day, like there is a stone on my chest” (subjective); rates 2 out of 10. Affect: sad, restricted in range, minimally reactive; tearful when speaking of her husband; congruent with mood. Thought content: thoughts that life is not worth living, and more recently of taking her mother's tablets; no preparations; says her children keep her going. (Full risk assessment in risk section.)" }
  ]
}
:::

### A note that can stand in court
In law, a note counts for what it shows. These habits protect the patient, and they protect you:
- Write **on the day**, with date, time, your name and your post, and sign it.
- Correct with one line through the mistake, your initials and the date. Never erase or cover it.
- Never copy yesterday's MSE forward, on paper or on a computer.
- Say which language was used and who interpreted.
- Keep **told** and **seen** apart: “Mother reports four nights without sleep. Today: yawning, eyes red.”

### Capacity gets its own paragraph
An admission, a treatment or the choice of a [[nominated representative = the person a patient names to support them in decisions under the Mental Healthcare Act]] may depend on [[capacity -> interview-mse/4.4]]. Write which decision it was, what you explained, what the person said, and what you concluded. “Lacks insight” does not answer that question.

A Mental Health Review Board may read these pages. This board checks admissions and the rights of patients under the [[Mental Healthcare Act 2017 -> ethics-law/2.3]].

:::recall
1. List the seven rules for writing an MSE. || Standard order; describe, quote, name; quote in the patient's language; write important negatives; qualify uncertainty; avoid labels; say what could not be assessed and why.
2. Why is "Normal MSE" a poor entry? || The reader cannot tell what was examined; each heading should be recorded.
3. What should a perception entry about voices include? || Number, gender, recognition, location, content, person, commands and whether obeyed, insight, observed behaviour.
:::

:::mcq
Q: Which is the best MSE entry for thought content in a man with no suicidal thoughts?
- Not suicidal, as he seemed cheerful and relaxed
- *No suicidal ideation, plans or intent on direct questioning
- Normal thought content, nothing special to note
- Probably fine, since he did not bring up the subject
> “Not suicidal” gives a conclusion without saying what was asked. “No suicidal ideation, plans or intent on direct questioning” tells the reader what was asked and what was found. “Normal” could mean anything, or that nobody asked. “Probably fine” is a guess about somebody's life.

Q: Which line would help a night doctor most?
- Aggressive and difficult all evening, best handled by two members of staff
- Paranoid about the food, in line with the diagnosis made on admission
- Behaviour much the same as yesterday, with no real change to report today
- *Threw his plate at 8 pm, saying "There is poison in it". Has eaten nothing
> “Aggressive and difficult” labels him and hides what happened. “Paranoid about the food” gives a term without the words behind it. “Same as yesterday” sends the reader searching. The plate, the time, the quotation and the missed meal show the behaviour, the belief and tonight's danger.
:::

## 3.4 Three full MSE reports, worked [core][advanced]
Rules are easy to nod at. Now use them on three people. Cover each answer, write your own line, then compare. If you want simpler examples first, start with [[four worked write-ups -> interview-mse/2.11]].

### Report 1: Mr Iqbal has not slept for nights
Watch how one theme, too much speed, runs through behaviour, speech, feeling and thought.

:::widget worked
{
  "title": "Report 1 · Mr Iqbal, 27, Mumbai: brought by family after many nights without sleep",
  "steps": [
    { "q": "General appearance and behaviour?", "a": "Young man, wearing a bright shiny shirt with three gold chains and sunglasses indoors; well groomed. Restless, got up four times, tried to use the examiner's phone. Over-familiar, called the examiner “boss”; rapport easily established but hard to keep on task." },
    { "q": "Speech?", "a": "Rapid, loud, hard to interrupt, increased in quantity; pressure of speech." },
    { "q": "Mood and affect?", "a": "Mood: “Ekdum mast! Never been better” (Totally great!). Affect: euphoric, labile (irritable when interrupted, then laughing), wide range; congruent with mood." },
    { "q": "Thought?", "a": "Form: flight of ideas, with clang associations (“Mumbai, Mumbai, my bhai, high, fly high”). Content: grandiose delusion that he has been chosen to become Prime Minister and has designed a new airline; no suicidal or homicidal ideation on direct questioning." },
    { "q": "Perception?", "a": "Denies hallucinations; none observed." },
    { "q": "Cognition?", "a": "Alert; oriented to time, place and person; easily distracted (could not complete months backwards because he kept talking about his airline); formal memory testing incomplete due to distractibility." },
    { "q": "Insight and judgement?", "a": "Insight grade 1: “I am not ill, my family is jealous.” Judgement impaired: has spent ₹2 lakh of family savings in four days on a car booking." }
  ],
  "yourTurn": [
    { "q": "Write the one-line summary of this MSE that you would say on a ward round.", "a": "A 27-year-old man with overactivity, pressured speech, euphoric labile affect, flight of ideas and grandiose delusions, no insight and impaired judgement with reckless spending: a picture consistent with a manic episode with psychotic features." }
  ]
}
:::

### From a list of findings to one sentence
After the headings comes a [[synthesis = one sentence that joins the findings into a pattern]]. It shows that you have understood, not only collected.

:::widget flow
{"title": "From MSE findings to a one-line synthesis", "layout": "chain", "nodes": [{"id": "a", "label": "List the abnormal findings", "detail": "Mr Iqbal: overactivity, pressured speech, elated labile affect, flight of ideas, grandiose delusions, distractibility."}, {"id": "b", "label": "Cluster them", "detail": "Speed and expansion across behaviour, speech, affect and thought."}, {"id": "c", "label": "Name the syndrome", "detail": "'Consistent with a manic episode with psychotic features.' Syndromal, not a final diagnosis."}, {"id": "d", "label": "State risk and capacity", "detail": "Financial risk, no insight, impaired judgement."}, {"id": "e", "label": "Point to the plan", "detail": "Physical checks, drug screen, safety, treatment of mania."}], "caption": "The synthesis earns marks because it shows thinking, as long as it stays descriptive."}
:::

Name the pattern and not the final diagnosis: “consistent with a manic episode with psychotic features”. Drugs, the thyroid and other causes have not been checked yet. The MSE alone cannot exclude them.

### Report 2: Mrs Thomas has committed a great sin
In this report the pattern runs the other way: everything is slow, and everything is dark. As you read, collect the danger signs.

:::widget worked
{
  "title": "Report 2 · Mrs Thomas, 61, Kottayam: “I have committed a great sin”",
  "steps": [
    { "q": "General appearance and behaviour?", "a": "Older woman, thin, clothes clean but loose; hair uncombed. Sits very still, head bowed, minimal gestures. Long latency before answers. Cooperative but withdrawn; rapport established with difficulty." },
    { "q": "Speech?", "a": "Soft, slow, monotonous, reduced in quantity; long pauses." },
    { "q": "Mood and affect?", "a": "Mood: “My heart is dead. I am finished.” Affect: depressed, flat to restricted, non-reactive, congruent." },
    { "q": "Thought?", "a": "Form: slowed, no formal thought disorder. Content: delusion of guilt (“I committed a great sin by not visiting the church on one Sunday, so God has punished my family”); nihilistic ideas (“My stomach has rotted, food goes nowhere”); passive death wishes, and thoughts of drinking pesticide, with no plan made yet." },
    { "q": "Perception?", "a": "Hears a voice in the second person at night saying “You are a sinner, you deserve to die”, heard through her ears, which she believes is God's voice; mood-congruent." },
    { "q": "Cognition?", "a": "Alert, oriented. Attention slow but intact on months backwards. Recall 1 of 3 at five minutes, with many “I don't know” answers; effort reduced." },
    { "q": "Insight and judgement?", "a": "Insight grade 1 to 2: believes her suffering is deserved punishment, not illness. Judgement impaired: eating very little." }
  ],
  "yourTurn": [
    { "q": "Which findings make this a high-risk presentation, and what should happen urgently?", "a": "Mood-congruent psychotic features, a second-person voice saying she deserves to die, nihilism with poor intake, and suicidal thoughts with a lethal method in a woman over 60. She needs urgent assessment for admission, physical review (hydration, nutrition), close observation and consideration of ECT, which is highly effective in psychotic depression." }
  ]
}
:::

### Why Mrs Thomas cannot wait
Six things come together. She has a [[delusion of guilt = being certain, without reason, that one is wicked and deserves punishment]] and a voice saying that she deserves to die. She has thoughts of suicide, and the means within reach. She eats almost nothing, and has no understanding that this is illness.

Her beliefs and her voice fit her mood, so they are called [[mood-congruent = fitting the person's mood, such as guilt in deep depression]]. This is [[psychotic depression -> depression/1.3]].

:::safety For a patient like Mrs Thomas
She must not go home alone, and must not be left alone. Call the senior doctor at once. She needs assessment for admission, someone with her all the time, and a check of fluids and food. ECT works very well in this illness and may be offered early. Ask the family to remove pesticides and tablets from the house.
:::

“My stomach has rotted” is a [[nihilistic delusion = being certain that oneself, one's organs or the world no longer exist or are destroyed]]. In its extreme form, “I am dead”, it is called Cotard's syndrome.

### Report 3: Mr Okafor is confused after a fall
Now the first heading that fails is attention. Everything written after it must be read with that in mind.

:::widget worked
{
  "title": "Report 3 · Mr Okafor, 74, London: confused after a fall",
  "steps": [
    { "q": "General appearance and behaviour?", "a": "Older man in a hospital gown, bruise on the left forehead. Drowsy at first, then picking at the bedsheets; tried to climb out of bed. Attention drifts mid-conversation." },
    { "q": "Speech?", "a": "Variable: slurred at times, rambling, occasionally incoherent." },
    { "q": "Mood and affect?", "a": "Mood: “I don't know, where's my wife?” Affect: perplexed and fearful, labile." },
    { "q": "Thought?", "a": "Form: disorganised, drifting. Content: fleeting persecutory ideas (“They've locked me in a prison”), not sustained." },
    { "q": "Perception?", "a": "Reports seeing insects on the wall; observed brushing at the sheets." },
    { "q": "Cognition?", "a": "Fluctuating consciousness; disoriented to time and place; could not do months backwards beyond December, November; digit span forward 3. Recall not testable." },
    { "q": "Insight and judgement?", "a": "Could not be meaningfully assessed due to impaired consciousness." }
  ],
  "yourTurn": [
    { "q": "What is the most likely syndrome and the two most urgent steps?", "a": "Delirium (acute, fluctuating consciousness, inattention, visual hallucinations). Urgent steps: identify causes (head injury imaging given the fall and bruise, infection, drugs including alcohol withdrawal, metabolic), and keep him safe with calm, non-drug measures and family presence." }
  ]
}
:::

### Read the bruise as well
Bleeding inside the skull can follow a fall in an older person, sometimes days or weeks later, and more easily if they take a blood-thinning medicine.

:::safety Confusion after a blow to the head
Get emergency medical help. Growing sleepiness, vomiting, a worse headache, a weak arm or leg, unequal pupils or a fit can mean bleeding that is getting larger. Do not give a sedative to “settle” the person before a doctor has examined them.
:::

Compare the three reports once more. The headings were the same each time, and still three very different people stand in front of you. That is what a good MSE does.

:::recall
1. What features in Report 1 suggest mania? || Overactivity, pressured speech, euphoric labile affect, flight of ideas, grandiose delusions, no insight, reckless spending.
2. Why is Report 2 high-risk? || Psychotic depression with a voice saying she deserves to die, nihilism, poor intake, suicidal thoughts with a lethal method, older age.
3. What does Report 3 most likely show, and what must be excluded? || Delirium; head injury (subdural haematoma), infection, drugs, metabolic causes.
:::

:::mcq
Q: In Report 2, the voice saying "You are a sinner, you deserve to die" is best described as:
- A third-person auditory running commentary
- *A second-person, mood-congruent auditory hallucination
- An illusion based on a sound in the room
- A pseudo-hallucination with preserved insight
> The voice speaks **to** her, “you are a sinner”, so it is second person. A running commentary would describe what she does, in the third person. An illusion needs a real sound that is misheard. A pseudo-hallucination would be inside her head or known to be unreal, and she hears it with her ears and takes it for God. It fits her guilt, so it is mood-congruent.

Q: Which one-line synthesis of Mr Okafor's MSE is the most useful?
- Elderly man, confused and difficult to manage at night, and in need of sedation
- *Acute fluctuating confusion with poor attention after a fall: delirium, cause sought
- Dementia with psychotic features, for long-term care and an antipsychotic medicine
- Visual hallucinations and persecutory ideas: a first episode of late schizophrenia
> “Difficult to manage” blames him, and sedation could hide a bleed in the head. Acute, fluctuating and inattentive names the pattern, and it says that the cause must be found. Dementia comes slowly, and this did not. Schizophrenia does not cloud consciousness, so visions with confusion point to the body.
:::

## 3.5 Common errors, and how examiners mark [core][advanced]
You have seen how good reports are built. It helps to know where they usually break, because nearly everyone breaks them in the same places.

### Errors in what you write
| Error | Why it matters | Do this |
|---|---|---|
| Last week's events in today's MSE | Nobody can tell what is present now | Put them in the history |
| Terms without evidence | The reader cannot check | Describe and quote |
| No negatives | Was it absent, or not asked? | Write what you asked |
| “Bizarre”, “odd”, “weird” | It tells more about you | Say what the belief is |

### Errors in what you examine
| Error | Why it matters | Do this |
|---|---|---|
| Cognition skipped | Delirium and dementia are missed | Always test orientation and attention |
| Mood and affect mixed up | A basic error, quickly noticed | Mood in their words, affect in yours |
| Insight without detail | It guides the treatment | Give the grade and the parts |
| Culture forgotten | Custom is taken for illness | Ask what is usual at home |

The two that can cost a life are skipped cognition and a missing line about suicide. If time is short, let other headings be brief, but never these.

### Show your thinking in a practical examination
In an [[OSCE = a practical exam in which you move between short stations and are marked on what you do]] the examiner can mark only what you say or do. So speak your observations kindly to the patient: “I notice that you are sitting very still. How have you been feeling?” It earns the mark, and it is good interviewing too.

Do not call out technical words over a person's head. “Affect is blunted” belongs in your summary to the examiner.

### Present in two minutes
In an oral exam, go through the headings in the standard order. Give the abnormal findings with one example each, and the important negatives. End with a one-line synthesis.

Expect one question about a **pair**: “Why circumstantial, and not tangential?” Your answer has three pieces: what the person said, what the word means, and why the neighbour does not fit. “He described the bus and the shop and then answered my question. The point was reached. In tangential talk it never is.”

### When your word was wrong
It happens to everybody. What matters is what you do next.

:::widget decide
{
  "scene": "In your MPhil viva in Bengaluru, you present: “Thought: loosening of association.” The examiner asks, “Give me an example of what the patient said.” You realise he was actually quite coherent, just slow and detailed.",
  "ask": "What is the best response?",
  "choices": [
    { "label": "Insist on your original term", "verdict": "harm", "outcome": "The examiner presses with more questions and marks you down for rigidity.", "why": "Defending an unsupported term loses more marks than correcting it." },
    { "label": "Give the actual quote, and correct yourself: the goal was reached, so it was circumstantiality rather than loosening", "verdict": "best", "outcome": "The examiner nods: “Good, that's the distinction I wanted.”", "why": "Examiners reward accurate observation and honest correction from evidence." },
    { "label": "Say you don't remember what he said", "verdict": "ok", "outcome": "The examiner moves on, but you lose the chance to show your skill.", "why": "Always have a quote ready for each abnormal finding." }
  ]
}
:::

Correcting yourself from evidence is the same skill that keeps patients safe. A clinician who defends a wrong word in an exam may one day defend a wrong diagnosis.

### Keep the pairs fresh
You will mix the pairs up again in two weeks if you read them only once. Short reviews with growing gaps, for example after 1, 3, 8 and 18 days, beat one long night before the exam.

:::widget link
{"home":"learning-memory/1.4","kind":"curve","title":"How memories fade, and how reviews help","note":"Think of circumstantial and tangential, or flight of ideas and loosening. Add a review on the days named above and compare the two lines."}
:::

An even better review is a real person. After every interview, choose one sentence that you heard and ask which of the pairs it was.

:::recall
1. Name four common MSE errors. || History in the MSE; labels without evidence; skipping cognition; missing negatives (also mood/affect confusion, overusing 'bizarre', ungraded insight, ignoring culture).
2. What should you have ready for every abnormal finding in a viva? || A verbatim example of what the patient said or did.
:::

:::mcq
Q: Which is a common error that examiners penalise in an MSE?
- Writing the mood in the patient's own words
- *Including events from last week in the MSE section
- Grading insight and saying what the grade rests on
- Recording important negatives that were asked about
> Mood in the patient's own words is correct practice. Events from last week belong to the history, because the MSE describes the present. Grading insight is expected of you. Recording important negatives shows what you asked.

Q: An examiner says, "You wrote flight of ideas. Why not loosening?" Which answer is strongest?
- "He talked very fast, and fast speech always means flight of ideas"
- "He has mania, and flight of ideas is what one finds in mania"
- *"He went from car to star to sky. I could follow each jump by sound"
- "My supervisor agreed, and loosening is a much rarer finding here"
> Speed is not the test, since loosened speech can be fast as well. Reasoning from the diagnosis back to the sign goes the wrong way round. The quotation shows links that can be followed, and that is exactly what separates the two. A supervisor's agreement, or how rare something is, tells nobody what the patient said.
:::

# Part IV · Exam zone

## 4.1 Viva rapid-fire [core]
A viva is a spoken exam. Say each answer aloud before you turn the card, in one breath. Then add one example of your own.

:::viva
Mood versus affect? :: Mood is the sustained feeling the patient reports; affect is what you observe, moment to moment.
Circumstantiality versus tangentiality? :: Goal reached versus goal never reached.
Flight of ideas versus loosening? :: Links followable versus not followable.
True hallucination versus pseudo-hallucination? :: Outer space, perceptual quality, believed real versus inner space, often with insight.
Illusion versus hallucination? :: Real stimulus misperceived versus no stimulus.
Obsession versus delusion? :: Recognised as own and resisted versus held with conviction and not resisted.
Name four catatonic signs. :: Mutism, posturing, waxy flexibility, negativism (also stupor, echophenomena, staring).
Core cognitive feature of delirium? :: Inattention, with acute onset and fluctuation.
Four parts of insight? :: Awareness, attribution, treatment acceptance, relabelling.
What is a functional hallucination? :: A hallucination triggered by, and heard alongside, a real stimulus in the same modality.
How do you record a mute patient's MSE? :: From observation: behaviour, catatonic signs, affect, hallucinatory behaviour, consciousness and responses; state what could not be assessed.
What is the first step in asking about suicide? :: "Have you felt that life is not worth living?"
:::

### When you hesitate
If you stop at one of a pair, say its deciding question and not the definition: Was the point reached? Could I follow the links? Was something really there? Is the thought wanted? The definition then comes by itself.

## 4.2 Module test [core]
Answer everything before you look back. For each question, ask what in the sentence decides it.

:::mcq
Q: Which statement about the MSE is correct?
- It records the course of the illness since its onset
- *It is a cross-sectional record of the present mental state
- It is the same as the MMSE, with a score out of 30
- It is done only after the history has been completed
> The MSE is a record of the mental state now. The course since onset is history. The MMSE is a short scored test inside one heading. The MSE runs all through the meeting, and does not wait for the history to end.

Q: Which is the best appearance entry?
- Unkempt and untidy, as he usually is when he comes to the ward
- Looks depressed, tired and as if he has given up on himself
- *Hair uncombed, same stained kurta as yesterday, sandals on the wrong feet
- Poor hygiene and strange dress, so probably schizophrenic
> Uncombed hair, yesterday's stained kurta and sandals on the wrong feet can be pictured. “Unkempt” is a bare label. “Looks depressed” is an interpretation. The last option adds a diagnosis that nobody can see.

Q: Which entry best records mood?
- Depressed, with loss of interest and a feeling of uselessness (moderate, by the examiner's rating)
- *"Mann bilkul nahi lagta, sab bekaar lagta hai" (Nothing interests me, everything feels useless)
- Affect sad, tearful at times, with little change of expression when the topic changed
- Low for several weeks, according to the family member who came with the patient
> The sentence in her own language, with its meaning, is the best record of mood. “Depressed” and “Low” are somebody else's words. “Affect sad” describes what was seen, and that is affect.

Q: A woman reports feeling "very happy" while sobbing. This is:
- Euthymic mood with tears of joy
- *Affect incongruent with stated mood
- Flat affect with happy mood
- Reactive affect, normal in range
> She says happy and she sobs, so what is seen does not match what is said: incongruent. Euthymic is a normal mood. Flat affect would show nothing. Reactive affect changes along with the topic.

Q: An inner urge to keep moving after an increase in antipsychotic dose is:
- Agitation
- *Akathisia
- Catatonia
- Tardive dyskinesia
> An inner urge that follows a higher dose is akathisia. Agitation comes from distress. Catatonia brings odd stillness or purposeless movement. Tardive dyskinesia is unwanted movement, often of the mouth, after long use.

Q: Keeping an imposed awkward posture for a long time is:
- Mannerism
- Stereotypy
- *Catalepsy
- Echopraxia
> A position that another person gave and that is kept is catalepsy. A mannerism is a purposeful act done oddly. Stereotypy is a repeated movement without purpose. Echopraxia is copying.

Q: A long, detailed reply that eventually answers the question is:
- *Circumstantial
- Tangential
- Loosening
- Flight of ideas
> The answer comes in the end, so it is circumstantial. A tangential reply never gets there. In loosening the links are lost. Flight of ideas runs fast on sounds and chance links.

Q: "I like tea, tea for two, two of you, you are blue, blue sky, I can fly!" with cheerful, rapid speech suggests:
- Loosening of association with poor attention
- *Flight of ideas with clang associations
- Thought block between two sentences
- Perseveration on a single word or idea
> Tea, two, you, blue: each jump follows a sound, with fast and cheerful speech. That is flight of ideas with clang associations. In loosening you could not follow. Thought block is a stop. Perseveration repeats one word or idea when it no longer fits.

Q: Speech whose ideas have no understandable connection is:
- Circumstantiality (over-inclusive detail)
- *Loosening of association (derailment)
- Pressure of speech (flood of words)
- Poverty of speech (very few words)
> No understandable link between ideas is loosening, also called derailment. Circumstantiality keeps its links and reaches the point. Pressure describes speed and force. Poverty of speech describes a small amount.

Q: A man fears he left the gas on, knows it is unlikely, and checks ten times. This is:
- A delusion about the gas
- *An obsession with a compulsion
- An overvalued idea of danger
- A hallucination of smell
> He knows that it is unlikely and checks all the same: an obsession with a compulsion. A delusion would be certain. An overvalued idea would not feel senseless to him. A hallucination would be something he smells or hears.

Q: A postpartum mother horrified by intrusive images of harming her baby, who avoids being alone with the baby, most likely has:
- Intent to harm
- *Obsessional thoughts
- Postpartum psychosis
- Delusion of infidelity
> She is horrified by the images and keeps herself away: obsessional thoughts. Intent would not frighten her in this way. In postpartum psychosis there may be strange beliefs or confusion. Infidelity is about a partner.

Q: "My nose ruins my life; maybe I exaggerate, but I can't stop thinking about it" is best called:
- Somatic delusion
- *Overvalued idea
- Obsession
- Hallucination
> She holds the idea strongly and can still doubt it a little: overvalued idea. A delusion leaves no doubt. An obsession is felt as senseless and is resisted. A hallucination is a perception and not a belief.

Q: A person sees a rope in dim light and mistakes it for a snake. This is:
- Hallucination
- *Illusion
- Delusional perception
- Pseudo-hallucination
> A real rope is taken for a snake: illusion. A hallucination needs no rope at all. In delusional perception the rope is seen as a rope, and is given a private meaning. A pseudo-hallucination is felt inside the mind.

Q: Hearing one's name called while falling asleep is:
- A sign of psychosis starting
- *A hypnagogic experience, often normal
- A functional hallucination of hearing
- A command hallucination without risk
> Hearing one's name at the edge of sleep is hypnagogic, and healthy people have it. By itself it is no sign of psychosis. A functional hallucination needs a real sound beside it. A command tells the person to do something.

Q: Olfactory hallucinations should prompt a search for:
- Personality disorder with odd beliefs
- *Temporal lobe pathology such as seizures
- Mania with heightened senses
- OCD with fears of contamination
> Smells that are not there can come from the temporal lobe, as in some seizures. Personality disorder, mania and OCD do not usually cause them.

Q: Which is the core bedside sign of delirium?
- Poor remote memory
- *Inattention with fluctuation
- Word-finding difficulty
- Low mood in the morning
> Poor attention that comes and goes is the core of delirium. Remote memory is lost late and in other conditions. Word-finding trouble suggests dementia or stroke. Low mood suggests depression.

Q: Which attention test is fairest for someone with little schooling?
- Serial sevens, counting down from 100 aloud
- *Days of the week backwards in their own language
- Spelling WORLD backwards in English
- Interpreting English proverbs
> Days backwards in the person's own language need the least schooling. Serial sevens need sums. The other two need English.

Q: A patient believes her illness is caused by the evil eye, as her family does, and takes her medicine regularly. Insight should be recorded as:
- Absent, because she names the evil eye as the cause instead of an illness of the mind
- *Partial, with components described: aware of illness, cultural attribution, accepts treatment
- Delusional, because belief in the evil eye is false and cannot be corrected by facts
- Grade 6, true emotional insight, because she takes her medicine regularly every day
> She knows she is ill, gives a cause that her family shares, and takes her medicine: partial insight, described part by part. “Absent” ignores all that. “Delusional” ignores her culture. Grade 6 needs a deep understanding that changes how she lives.

Q: A silent, staring patient who resists when you try to move her arm, and does not eat, should first be assessed for:
- Malingering, with a test to catch her pretending
- *Catatonia, with a physical examination and medical work-up
- Personality disorder, with questions about past relationships
- Normal shyness, with time and a friendly chat
> Silence, staring and resisting without reason suggest catatonia, so examine the body and look for a cause. Malingering, personality disorder and shyness are guesses, and each of them could cost her life while she does not eat.

Q: Which interpreter practice is best?
- Using a child from the family, who already knows the patient's words and habits
- Accepting a short summary, so that the interview does not take too long
- *Briefing a trained interpreter to translate exactly and flag speech that doesn't make sense
- Speaking only to the interpreter, so that the patient does not feel stared at
> A trained interpreter who translates exactly, and says when speech makes no sense, keeps the MSE true. A child is burdened and hears what no child should. A summary loses the detail. Speaking only to the interpreter shuts the patient out.

Q: Which MSE finding most raises suicide risk?
- Circumstantial speech that reaches the answer only after a long detour
- *A second-person voice telling the patient to die, which he has obeyed before
- Restricted affect alone, with a steady voice and few changes of expression
- Poor abstract thinking, with literal answers to two common proverbs
> A voice that tells him to die, and that he has obeyed before, is an urgent danger. Circumstantial speech, restricted affect alone and poor abstract thinking say little about suicide.

Q: Which is the best written entry about suicide when none is present?
- Not suicidal, as he seemed in good spirits today
- *No suicidal ideation, plans or intent on direct questioning
- Fine, no worries about his safety at this time
- Normal thoughts, nothing to report on this point
> “No suicidal ideation, plans or intent on direct questioning” shows what was asked and found. “Not suicidal” hides whether anyone asked. “Fine” and “Normal” say nothing that can be checked.

Q: "Patient was manipulative" is a poor MSE line because it:
- Is too long and gives the reader more detail than needed
- *Is a judgemental label without observable description
- Uses the patient's words instead of the correct clinical term
- Records a negative finding that nobody has asked about
> “Manipulative” judges the person and shows nothing that was seen. It is not too long. These are not the patient's words. It does not record a negative finding either.

Q: In a viva, an examiner asks for evidence of a thought disorder you described. The best response is:
- Insist on the label, because changing your mind in a viva looks weak
- *Give the patient's exact words, and correct the label if they don't support it
- Change the subject to a part of the case that you prepared better
- Say it was obvious to everyone who was present at the interview
> His exact words let the examiner check, and correcting the label shows honesty. Insisting on it is weaker than evidence. Changing the subject avoids the question. “Obvious” is no reason at all.
:::
`;
