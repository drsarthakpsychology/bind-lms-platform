/* Module · Trauma and stressor-related disorders, Parts 0 and I (Starting level, PTSD). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part 0 · Starting: trauma in plain words

## 0.1 What trauma is [core][starting]
In everyday talk, people call many hard things "traumatic": a breakup, a bad exam, a rude boss. Those can hurt a great deal. In clinical work, **trauma** has a narrower meaning: an event in which a person faced **death, the threat of death, serious injury, or sexual violence**, either to themselves or, in certain ways, to people close to them.

Examples:
- A road accident in which someone was badly hurt or killed.
- Physical or sexual assault, including in the home.
- An earthquake, flood, cyclone or fire.
- War, riots, terrorist attacks, torture.
- Seeing someone killed or seriously injured.
- Learning that a close family member died violently or in an accident.
- For some workers (police, ambulance staff, forensic teams), repeated exposure to the horrifying details of other people's trauma.

### What happens in the body and mind at the time
The alarm system you met in the anxiety module goes off at full strength: the heart pounds, breathing speeds up, the body prepares to fight or run. If neither is possible, some people **freeze**: they go still, feel numb, or feel as if things are unreal or happening in slow motion. Freezing is an automatic survival response, not a choice and not a weakness.

:::widget guess
{"prompt": "In large international surveys, out of every 100 people who go through a traumatic event, roughly how many go on to develop PTSD?", "min": 0, "max": 60, "unit": "in 100", "answer": [3, 10], "reveal": "Only a minority: on average about 4 to 10 in 100, depending on the event. Most people recover by themselves. The risk is much higher after rape and other deliberate violence by people, and after events that involve repeated or prolonged harm.", "clinician": "World Mental Health Survey analyses found the conditional risk of PTSD averaged about 4% across trauma types, highest after rape (about 19%) and other interpersonal violence, and lower after accidents and natural disasters."}
:::

:::analogy A wound
A traumatic event is like a deep cut. Most cuts heal by themselves if they are kept clean and protected. Some get infected and need treatment. PTSD is like a wound that has not been able to heal, often because something keeps reopening it.
:::

:::widget sort
{"prompt": "Does each event meet the clinical meaning of 'trauma' (threat of death, serious injury or sexual violence)?", "buckets": ["Clinical trauma", "Painful, but not clinical trauma"], "items": [{"text": "Being trapped in a burning building", "bucket": 0}, {"text": "Failing a university exam", "bucket": 1, "why": "Very stressful, but not a threat to life or safety."}, {"text": "Being sexually assaulted", "bucket": 0}, {"text": "A father dying peacefully of old age in hospital", "bucket": 1, "why": "A great loss and a cause of grief, but not violent or accidental death."}, {"text": "Learning that your brother was killed in a road accident", "bucket": 0, "why": "Learning about the violent or accidental death of a close family member counts."}, {"text": "Being dumped by a partner", "bucket": 1}, {"text": "Surviving a flood in which neighbours drowned", "bucket": 0}]}
:::

:::widget flow
{"title": "The survival responses", "layout": "chain", "nodes": [{"id": "detect", "label": "Danger detected", "detail": "The alarm fires before conscious thought."}, {"id": "fight", "label": "Fight", "detail": "Heart and muscles prepare to resist."}, {"id": "flight", "label": "Flight", "detail": "Prepare to escape."}, {"id": "freeze", "label": "Freeze", "detail": "If neither is possible: stillness, numbness, things feel unreal or slow."}, {"id": "after", "label": "Afterwards", "detail": "Shaking, tears, exhaustion; the body settles over hours to days."}], "caption": "None of these responses is a choice or a weakness; they are automatic."}
:::

:::widget stress
{"title": "What the body does in the moment of danger", "caption": "During a trauma this chain fires at full strength: adrenaline in seconds, cortisol in minutes. The flood of stress hormones also stamps the memory in vividly, which is one reason trauma memories can feel so raw later."}
:::

:::recall
1. What is the clinical meaning of trauma? || Exposure to actual or threatened death, serious injury or sexual violence (directly, as a witness, by learning of it in a close person, or by repeated work exposure).
2. What is the freeze response? || An automatic survival response in which the person goes still or numb when fight or flight is impossible.
3. Do most people who experience trauma develop PTSD? || No; most recover by themselves.
:::

:::mcq
Q: Which event most clearly meets the clinical definition of a traumatic event?
- Losing a job
- *Being held at knifepoint during a robbery
- Moving to a new city
- A painful divorce
> Threat of death or serious injury.
:::

## 0.2 Normal reactions, and recovery [core][starting]
In the days and weeks after a traumatic event, many people have strong reactions. These are **normal responses to an abnormal event**:
- **Re-living**: unwanted memories, nightmares, sudden images.
- **Avoiding**: not wanting to talk about it, staying away from the place.
- **Feeling changed**: numb, guilty, angry, ashamed, unable to trust.
- **On edge**: jumpy, poor sleep, irritable, unable to concentrate.
- **Body**: headaches, stomach upset, tiredness, aches.

For most people these reactions **fade gradually** as life returns to its rhythm, especially with support, safety and routine.

:::widget timeline
{"prompt": "Ravi was in a bus accident. Order how his reactions usually change if he recovers naturally.", "events": [{"label": "Shock, shaking, feeling numb or unreal", "when": "First hours"}, {"label": "Vivid memories, poor sleep, jumpy at horns", "when": "First days"}, {"label": "Reactions slowly ease as routine returns", "when": "First month"}, {"label": "Travels by bus again; remembers it without being overwhelmed", "when": "A few months on"}], "why": "Most people follow this path. If strong reactions are still there after a month and getting in the way of life, it is time for an assessment for PTSD."}
:::

### What helps natural recovery
- Being safe, and feeling safe.
- Practical help: food, shelter, medical care, information about loved ones.
- People who listen without forcing.
- Returning to routines: sleep, meals, work, prayer, school.
- Not using alcohol or drugs to cope.

### What gets in the way
- Ongoing danger (for example continuing violence at home).
- Being blamed or disbelieved.
- Losing home, income or family.
- Avoiding all reminders and thoughts completely, so the memory never gets "filed".

:::widget sort
{"prompt": "Which helps natural recovery after a trauma, and which tends to get in the way?", "buckets": ["Helps recovery", "Gets in the way"], "items": [{"text": "Getting back into a daily routine of meals and sleep", "bucket": 0}, {"text": "Drinking every night to stop the memories", "bucket": 1}, {"text": "A family that listens without pushing for details", "bucket": 0}, {"text": "Being told 'it was your own fault for going out late'", "bucket": 1}, {"text": "Continuing to live with the person who was violent", "bucket": 1, "why": "The danger is not over, so the alarm cannot settle."}, {"text": "Practical help with money and repairs after a flood", "bucket": 0}]}
:::

:::widget curve
{"kind": "inverted-u", "title": "The window of arousal", "caption": "Too little arousal leaves people numb and switched off; too much leaves them flooded and unable to think. Recovery after trauma means widening the middle zone where a person can feel, think and cope."}
:::

:::recall
1. Name the four kinds of normal reaction after trauma. || Re-living, avoiding, feeling changed (mood and beliefs), being on edge (plus body symptoms).
2. Give three things that help natural recovery. || Safety, practical help, listening support, routine, avoiding alcohol and drugs.
:::

:::mcq
Q: Two days after a bus accident, Ravi has nightmares, startles easily and keeps seeing the crash. The best view is:
- He definitely has PTSD
- *These are common early reactions; many people recover, so support him and monitor
- He needs medicine at once
- He is weak
> Early reactions are normal; PTSD is diagnosed later, if they persist and impair.
:::

## 0.3 When it doesn't fade: PTSD in plain words [core][starting]
**Post-traumatic stress disorder (PTSD)** is when the reactions after trauma **stay**, or appear later, and stop the person living their life. It has four groups of problems:
| Group | What it is like |
|---|---|
| Re-living (intrusions) | Memories that force their way in; nightmares; flashbacks, where it feels as if it is happening again; panic at reminders |
| Avoidance | Avoiding thoughts, feelings, people, places or conversations that bring it back |
| Negative changes in thinking and mood | "It was my fault", "Nobody can be trusted", "I am ruined"; constant fear, guilt or shame; feeling cut off from others; unable to feel happy |
| Being on edge | Jumpy, always on guard, angry outbursts, reckless behaviour, poor sleep and concentration |

:::example Two stories
**Sakina**, 32, from Ahmedabad, survived communal riots in which her home was burned. Years later, the smell of smoke sends her heart racing and she sees the flames again. She avoids the old neighbourhood, sleeps poorly and checks the locks many times each night.

**Mark**, 40, a firefighter in Sydney, has attended many fatal fires. He has nightmares of a child he could not save, feels numb with his own children, drinks to sleep and snaps at his wife.
:::

### A flashback is not just a memory
In an ordinary memory you know you are remembering. In a **flashback**, the past invades the present: the person may feel, see, hear or smell it as if it is happening now, and may act as if it is. Afterwards they may feel confused or exhausted.

:::widget decide
{"scene": "Your college friend Ayesha, 21, was in a serious road accident six months ago. She now refuses to travel by car, jumps at loud horns, has nightmares and says, 'I should have stopped my brother from driving so fast.' Her marks have fallen. She asks if she should 'just try to forget it'.", "ask": "What is the most helpful response?", "choices": [{"label": "'Yes, don't think about it at all; it will go away.'", "verdict": "harm", "outcome": "She avoids more and more, and the memories come back more strongly.", "why": "Trying hard not to think about trauma usually keeps PTSD going."}, {"label": "'What you're describing sounds like it might be post-traumatic stress, and it's treatable. Would you be willing to see someone at the college clinic?'", "verdict": "best", "outcome": "She is assessed and starts trauma-focused therapy. Over months she travels by car again.", "why": "You named the problem gently, offered hope and pointed her to effective help."}, {"label": "'Tell me exactly what happened, every detail, right now.'", "verdict": "harm", "outcome": "She becomes very distressed, feels overwhelmed and avoids you afterwards.", "why": "Pushing for details without training or her consent can overwhelm her. Listen to what she chooses to share."}]}
:::

:::widget flow
{"title": "How avoidance keeps PTSD going", "layout": "cycle", "nodes": [{"id": "remind", "label": "Reminder", "detail": "A smell, sound, place or thought."}, {"id": "fear", "label": "Fear and re-living", "detail": "The memory floods back as if happening now."}, {"id": "avoid", "label": "Avoidance", "detail": "Stay away, push the memory down, drink to forget."}, {"id": "relief", "label": "Short relief", "detail": "Distress drops."}, {"id": "stuck", "label": "Memory stays unprocessed", "detail": "The fear is never updated, so the next reminder hits as hard."}], "caption": "Trauma-focused therapy helps the person approach the memory safely so it can be filed as past."}
:::

:::widget compare
{"title": "An ordinary bad memory and a flashback", "a": {"label": "Ordinary memory", "points": ["You know you are remembering", "It has a beginning, middle and end", "It sits in the past: 'that was then'", "You can mostly choose when to think of it"], "summary": "A memory: painful, but clearly in the past."}, "b": {"label": "Flashback", "points": ["Feels as if it is happening now", "Comes in fragments: a smell, a sound, a picture", "The body reacts as if the danger is present", "Triggered by reminders, often without warning"], "summary": "A flashback: the past breaks into the present. Therapy helps turn it into an ordinary memory."}, "caption": "Trauma-focused therapy works on this difference: it links the fragments into a story with a time and place, so the memory can stay in the past."}
:::

:::recall
1. Name the four groups of PTSD symptoms. || Re-living (intrusions); avoidance; negative changes in thinking and mood; being on edge (arousal).
2. How does a flashback differ from a memory? || In a flashback the past feels as if it is happening now.
:::

:::mcq
Q: Which is a typical PTSD thought?
- "I'm excited about the future"
- *"It was all my fault, and the world is completely dangerous"
- "I hear voices commenting on me"
- "I must wash my hands to stay clean"
> Self-blame and a sense of current threat are central.
:::

## 0.4 Talking with someone after something terrible [core][starting]
You do not need to be a therapist to help in the first hours and days. You need to be safe, calm and kind. This is the heart of **psychological first aid**.

### Look, listen, link
- **Look**: Is the person safe? Hurt? In urgent need (water, medical care, a lost child)? Who seems most distressed?
- **Listen**: Approach gently, introduce yourself, ask about needs and worries, let them talk if they want to, and accept silence if they don't.
- **Link**: Help them reach practical support, information, loved ones and services.

### Do and don't
| Do | Don't |
|---|---|
| Stay calm and speak simply | Force someone to tell their story |
| Ask what they need | Say "I know exactly how you feel" |
| Let them talk, or not, as they choose | Say "Be strong" or "It was God's will" if it isn't their own belief |
| Give accurate information | Make promises you cannot keep |
| Help them contact family | Blame them, or ask "Why were you there?" |
| Respect culture and privacy | Take photos or share their story without consent |

:::widget decide
{"scene": "After a building collapse in Mumbai, you are volunteering at a relief camp. Mrs Gupta, 58, sits silent, holding her phone, not eating. A journalist wants to interview her about 'how it felt'.", "ask": "What do you do?", "choices": [{"label": "Encourage her to talk to the journalist; talking helps", "verdict": "harm", "outcome": "She breaks down on camera. The clip is shared widely; she feels humiliated.", "why": "Pressing survivors to recount events, especially publicly, can harm. Consent and privacy matter."}, {"label": "Gently introduce yourself, offer water and food, ask if she is waiting to hear from someone, help her contact family, and politely keep the journalist away unless she chooses to speak", "verdict": "best", "outcome": "She is trying to reach her son. You help her find him on the camp list. She eats a little.", "why": "Look, listen, link: safety and practical needs first, at her pace."}, {"label": "Leave her alone; she wants privacy", "verdict": "ok", "outcome": "She sits unnoticed for hours without knowing her son is safe in the next camp.", "why": "Respecting privacy is good, but a gentle offer of help and information would have met her real need."}]}
:::

:::widget flow
{"title": "Psychological first aid", "layout": "chain", "nodes": [{"id": "prepare", "label": "Prepare", "detail": "Learn about the event, services and safety."}, {"id": "look", "label": "Look", "detail": "Safety, urgent needs, people in severe distress."}, {"id": "listen", "label": "Listen", "detail": "Approach gently; ask about needs; let them talk or not."}, {"id": "link", "label": "Link", "detail": "Basic needs, information, loved ones, services."}]}
:::

:::recall
1. What are the three action words of psychological first aid? || Look, listen, link.
2. Give three "don'ts" when supporting a survivor. || Don't force their story, don't say you know how they feel, don't blame, don't promise what you can't deliver, don't share their story without consent.
:::

:::mcq
Q: The best first response to a distressed survivor at a disaster site is to:
- Ask them to describe exactly what happened
- *Check safety and needs, listen if they want to talk, and link them to help and loved ones
- Tell them to be strong
- Give them a sleeping tablet
> Psychological first aid is practical and paced by the survivor.
:::

## 0.5 Other reactions to stress, and what helps [core][starting]
Not every reaction to a hard event is PTSD.
| Condition | In plain words |
|---|---|
| Acute stress disorder | Severe trauma reactions in the first days to weeks after the event |
| Adjustment disorder | More distress than expected after a stressful (not necessarily traumatic) change such as job loss, divorce or illness, beginning soon after it and settling as the person adapts |
| Prolonged grief disorder | Grief after a death that stays intense and disabling for far longer than is usual in the person's culture |
| Complex PTSD | PTSD plus deep problems with emotions, self-worth and relationships, usually after long, repeated trauma such as childhood abuse or captivity |
| Attachment disorders in children | Serious problems forming or showing attachment in children who were severely neglected |

### What helps when problems persist
- **Trauma-focused talking therapies**: the person, with a trained therapist, gradually processes the memory and its meaning, and stops avoiding. Examples include trauma-focused CBT and EMDR. These are the first choice.
- **Medicines**: some antidepressants help, especially when therapy is not available or not enough.
- **Safety first**: if the danger is ongoing (for example violence at home), safety comes before memory work.

:::widget sort
{"prompt": "Which condition does each picture suggest?", "buckets": ["Adjustment disorder", "Prolonged grief", "PTSD", "Acute stress disorder"], "items": [{"text": "Low and anxious since being laid off two months ago, more than expected, struggling to apply for jobs", "bucket": 0}, {"text": "Two years after her son died, still yearns for him all day, cannot accept the death, and has stopped living her life", "bucket": 1}, {"text": "A year after an assault, still has flashbacks, avoids the area, feels to blame, and is always on guard", "bucket": 2}, {"text": "Ten days after a bomb blast, numb, dazed, with nightmares and unable to sleep", "bucket": 3}]}
:::

:::recall
1. What is adjustment disorder in plain words? || More distress than expected after a stressful change, starting soon after it, easing as the person adapts.
2. What is the first-choice treatment for PTSD? || Trauma-focused psychological therapy.
:::

:::mcq
Q: A man with PTSD from domestic violence still lives with the violent partner. The first priority is:
- Detailed memory work
- *Safety planning and protection
- Starting medicine
- Group therapy
> Memory processing comes after safety.
:::

## 0.6 Level check · Starting [starting]
Twelve or more right out of fifteen (80%) opens the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: In clinical terms, trauma means exposure to:
- Any upsetting event
- *Actual or threatened death, serious injury or sexual violence
- Criticism at work
- Exam failure
> The clinical meaning is narrower than everyday use.

Q: Learning that your sister was killed in a road accident:
- Is never a traumatic event
- *Can count as a traumatic event
- Is only grief
- Counts only if you saw it
> Learning of a close person's violent or accidental death counts.

Q: The freeze response is:
- A sign of weakness
- *An automatic survival response when fight or flight is not possible
- A symptom of schizophrenia
- A choice
> It is not voluntary.

Q: After a trauma, most people:
- Develop PTSD
- *Recover over time, especially with support and safety
- Never recover
- Need medicine
> PTSD affects a minority.

Q: Which helps natural recovery?
- Drinking alcohol to sleep
- Being blamed
- *Practical support and routine
- Avoiding all thoughts of it
> Safety, support and routine.

Q: Re-living a trauma as if it is happening now is called:
- A delusion
- *A flashback
- An obsession
- A daydream
> The past intrudes on the present.

Q: Which is an avoidance symptom?
- Nightmares
- *Refusing to travel on the road where the accident happened
- Startling at loud noises
- Feeling guilty
> Avoiding reminders.

Q: "It was my fault, and nobody can be trusted" belongs to which PTSD group?
- Re-living
- Avoidance
- *Negative changes in thinking and mood
- Being on edge
> Beliefs and mood change.

Q: Constantly scanning for danger and jumping at noises belongs to:
- Avoidance
- *Being on edge (arousal)
- Re-living
- Negative mood
> Hypervigilance and startle.

Q: The three action words of psychological first aid are:
- Ask, tell, leave
- *Look, listen, link
- Diagnose, treat, discharge
- Talk, cry, forget
> WHO's framework.

Q: When supporting a survivor, you should not:
- Offer water
- Help them contact family
- *Force them to describe the event in detail
- Let them choose whether to talk
> Pace it by the survivor.

Q: More distress than expected after a job loss, settling as the person adapts, suggests:
- PTSD
- *Adjustment disorder
- Schizophrenia
- Prolonged grief disorder
> A stressor need not be a trauma.

Q: PTSD plus deep problems with emotions, self-worth and relationships after years of abuse suggests:
- Acute stress disorder
- *Complex PTSD
- Adjustment disorder
- Normal grief
> A distinct ICD-11 diagnosis.

Q: The first-choice treatment for PTSD is:
- Sleeping tablets
- *Trauma-focused psychological therapy
- Avoiding all reminders
- Rest only
> For example trauma-focused CBT or EMDR.

Q: A survivor still lives with the person harming her. Before memory work, the priority is:
- Medicine
- *Her safety
- A diagnosis
- Group therapy
> Safety first.
:::

# Part I · PTSD

## 1.1 What counts as trauma [core][beginner]
:::define DSM-5-TR criterion A
Exposure to **actual or threatened death, serious injury, or sexual violence** in one or more of these ways:
1. Directly experiencing it.
2. Witnessing it, **in person**, as it happened to others.
3. Learning that it happened to a **close family member or close friend**; if death or threatened death, it must have been **violent or accidental**.
4. **Repeated or extreme exposure to aversive details**, as for first responders collecting remains or police repeatedly hearing details of child abuse. This does **not** apply to exposure through TV, films, pictures or electronic media unless it is **work-related**.
:::

### What does not count
- Expected death from natural causes (still a cause of grief, and possibly of prolonged grief disorder).
- Watching disaster footage on the news as a member of the public.
- Stressful but non-life-threatening events (divorce, job loss, exam failure): these can cause adjustment disorder or depression, but not PTSD by DSM rules.

:::trap Medical events
A heart attack, ICU stay, difficult childbirth or a sudden life-threatening diagnosis **can** meet criterion A if it involved actual or threatened death or serious injury. A diagnosis of a slowly progressive illness, without an acute threat, usually does not.
:::

:::widget sort
{"prompt": "Does each exposure meet DSM-5-TR criterion A?", "buckets": ["Meets criterion A", "Does not meet criterion A"], "items": [{"text": "A forensic officer who repeatedly examines bodies after train accidents", "bucket": 0, "why": "Repeated work-related exposure to aversive details (A4)."}, {"text": "A student who watched hours of news coverage of a terrorist attack at home", "bucket": 1, "why": "Media exposure counts only when work-related."}, {"text": "A woman whose husband died suddenly of a heart attack while she was out", "bucket": 1, "why": "Natural death of a close person learned about later does not count; it must be violent or accidental."}, {"text": "A man who saw a stranger fall under a train in front of him", "bucket": 0, "why": "Witnessing in person (A2)."}, {"text": "A content moderator who views violent videos of killings daily at work", "bucket": 0, "why": "Electronic media exposure counts when it is work-related."}, {"text": "A mother who nearly died of haemorrhage during childbirth", "bucket": 0}]}
:::

:::recall
1. State the four routes of exposure in criterion A. || Direct; witnessing in person; learning of a close person's (violent or accidental if death); repeated or extreme exposure to aversive details.
2. When does media exposure count? || Only when it is work-related.
3. Does an expected natural death of a parent meet criterion A? || No.
:::

:::mcq
Q: Which person meets criterion A?
- A man who saw news coverage of a flood in another state
- *A paramedic who repeatedly retrieves bodies from road accidents
- A woman whose mother died peacefully of cancer
- A student who failed an exam
> Repeated work-related exposure counts.
:::

## 1.2 The four symptom clusters [core][beginner]
:::widget guess
{"prompt": "For how long must PTSD symptoms last, at minimum, before PTSD can be diagnosed?", "min": 0, "max": 12, "unit": "months", "answer": [1, 1], "reveal": "More than 1 month. Before that, severe reactions are called acute stress disorder (if criteria are met) or normal early reactions.", "clinician": "DSM-5-TR criterion F: duration of the disturbance (criteria B, C, D and E) is more than 1 month. ICD-11 requires symptoms for at least several weeks."}
:::

| Cluster | Needed | Symptoms |
|---|---|---|
| **B. Intrusion** | 1 of 5 | Intrusive memories; distressing dreams; flashbacks (dissociative re-experiencing); distress at reminders; marked bodily reactions to reminders |
| **C. Avoidance** | 1 of 2 | Avoiding internal reminders (thoughts, feelings, memories); avoiding external reminders (people, places, conversations, activities, objects) |
| **D. Negative cognitions and mood** | 2 of 7 | Amnesia for an important part; exaggerated negative beliefs ("I am bad", "the world is completely dangerous"); distorted blame of self or others; persistent negative emotion (fear, horror, anger, guilt, shame); loss of interest; detachment from others; inability to feel positive emotions |
| **E. Arousal and reactivity** | 2 of 6 | Irritability and angry outbursts; reckless or self-destructive behaviour; hypervigilance; exaggerated startle; poor concentration; sleep disturbance |

Plus: **F** more than 1 month; **G** distress or impairment; **H** not due to substances or a medical condition.

:::mnemonic 1-1-2-2
**One** intrusion, **one** avoidance, **two** negative cognition and mood, **two** arousal. Then: more than a month.
:::

:::widget sort
{"prompt": "Which DSM-5-TR PTSD cluster does each symptom belong to?", "buckets": ["B. Intrusion", "C. Avoidance", "D. Thinking and mood", "E. Arousal"], "items": [{"text": "Nightmares about the fire", "bucket": 0}, {"text": "Stays away from the old neighbourhood", "bucket": 1}, {"text": "'It was my fault my brother died.'", "bucket": 2}, {"text": "Jumps at every loud noise", "bucket": 3}, {"text": "Will not talk about that night", "bucket": 1, "why": "Avoiding thoughts, feelings or conversations counts as avoidance."}, {"text": "Cannot feel love for his children", "bucket": 2}, {"text": "Racing heart when he hears sirens", "bucket": 0, "why": "A strong body reaction to reminders is an intrusion symptom."}, {"text": "Drives recklessly", "bucket": 3}]}
:::

### Specifiers
- **With dissociative symptoms**: persistent or recurrent depersonalisation or derealisation.
- **With delayed expression**: full criteria not met until at least 6 months after the event (though some symptoms may start earlier).
- Children **6 and younger** have separate, developmentally adjusted criteria (fewer symptoms needed; play re-enactment; avoidance and negative mood combined).

:::widget build
{"vignette": "Rohit, 34, a bank cashier in Indore, was held at gunpoint during a robbery eight months ago. He has nightmares about it most weeks and his heart races whenever a customer reaches into a bag. He now takes the long way to avoid the branch and refuses to talk about it. He tells himself he 'should have pressed the alarm' and feels ashamed. He no longer enjoys cricket and feels distant from his wife. He jumps at loud noises, sits facing the door everywhere, and sleeps four hours a night. He has taken leave from work. No alcohol or drugs.", "rule": "Tick each symptom present. PTSD needs 1 intrusion, 1 avoidance, 2 negative cognition or mood, and 2 arousal symptoms, for more than a month.", "symptoms": [{"label": "Intrusion: distressing dreams", "present": true, "core": true}, {"label": "Intrusion: bodily reaction to reminders", "present": true, "core": true}, {"label": "Avoidance: external reminders", "present": true, "core": true, "why": "Avoids the branch."}, {"label": "Avoidance: internal reminders", "present": true, "why": "Refuses to talk or think about it."}, {"label": "Mood: self-blame", "present": true, "why": "'Should have pressed the alarm'."}, {"label": "Mood: persistent shame", "present": true}, {"label": "Mood: loss of interest", "present": true}, {"label": "Mood: detachment", "present": true}, {"label": "Arousal: exaggerated startle", "present": true}, {"label": "Arousal: hypervigilance", "present": true, "why": "Sits facing the door."}, {"label": "Arousal: sleep disturbance", "present": true}, {"label": "Arousal: reckless behaviour", "present": false}], "need": 6, "needCore": true, "verdict": "Every cluster is met (intrusion 2, avoidance 2, negative cognition and mood 4, arousal 3), for eight months, with impairment and no substance cause. PTSD. Next: screen for depression, alcohol use and suicidal thoughts, and check for dissociative symptoms."}
:::

:::widget layers
{"title": "PTSD: the 1-1-2-2 rule", "shape": "stack", "layers": [{"label": "B. Intrusion: 1 of 5", "detail": "Memories, nightmares, flashbacks, distress and bodily reactions to reminders."}, {"label": "C. Avoidance: 1 of 2", "detail": "Internal reminders (thoughts, feelings) and external reminders (people, places)."}, {"label": "D. Cognition and mood: 2 of 7", "detail": "Amnesia, negative beliefs, distorted blame, negative emotion, loss of interest, detachment, no positive emotion."}, {"label": "E. Arousal: 2 of 6", "detail": "Irritability, recklessness, hypervigilance, startle, concentration, sleep."}, {"label": "F to H", "detail": "More than 1 month; distress or impairment; not due to substances or illness."}]}
:::

:::recall
1. Give the number needed in each PTSD cluster. || Intrusion 1 of 5; avoidance 1 of 2; negative cognitions and mood 2 of 7; arousal 2 of 6.
2. What is the duration rule? || More than 1 month.
3. Name the two specifiers. || With dissociative symptoms; with delayed expression.
:::

:::mcq
Q: Which symptom belongs to cluster E (arousal and reactivity)?
- Flashbacks
- Avoiding the accident site
- Persistent guilt
- *Reckless or self-destructive behaviour
> Arousal includes irritability, recklessness, hypervigilance, startle, concentration and sleep.
:::

## 1.3 Why it happens and who is at risk [core][beginner]
### The learning model
- **Fear conditioning**: cues present during the trauma (a smell, a sound, a time of day) become linked to terror; afterwards they trigger fear on their own.
- **Avoidance** prevents the person learning that the cues are now safe, so fear does not extinguish.
- **Generalisation**: fear spreads to similar cues (all men with beards, all loud bangs).

:::widget conditioning
{"kind": "classical", "title": "How a smell becomes a trigger", "caption": "For Sakina, smoke was present during the riot (pairing). Now smoke alone sets off terror (conditioned response), and the fear spreads to similar cues such as a gas stove or incense. Extinction needs safe contact with the cues, which avoidance never allows."}
:::

### The cognitive model (Ehlers and Clark)
PTSD persists when the trauma produces a **sense of serious current threat**, from two sources:
1. **Negative appraisals** of the trauma and its aftermath ("I'm going crazy", "I'll never be safe", "It was my fault").
2. **A poorly integrated memory**: fragmented, sensory, poorly linked to context and time, so it is easily triggered and feels as if happening now.
Unhelpful strategies (suppression, avoidance, rumination, safety behaviours, alcohol) keep both going.

### Risk factors
| Before | During | After |
|---|---|---|
| Female sex; prior trauma, especially in childhood; prior mental illness; family history; lower education; social disadvantage | Severity and duration; interpersonal violence (especially sexual); perceived life threat; injury; **peritraumatic dissociation**; panic at the time | **Poor social support** (one of the strongest); further stress (loss of home, job, legal battles); blame and stigma; early severe symptoms; acute stress disorder |

### Protective factors
Social support, a sense of control or meaning, good coping, getting back to routines, and fair treatment by authorities.

:::widget sort
{"prompt": "When does each risk factor act: before, during or after the trauma?", "buckets": ["Before", "During", "After"], "items": [{"text": "Childhood sexual abuse in a woman later assaulted as an adult", "bucket": 0}, {"text": "Feeling detached and unreal during the attack", "bucket": 1, "why": "Peritraumatic dissociation predicts PTSD."}, {"text": "Family who blame her for the assault", "bucket": 2}, {"text": "Being trapped and believing she would die", "bucket": 1}, {"text": "Losing her job and home in the months after the flood", "bucket": 2}, {"text": "Previous depression", "bucket": 0}]}
:::

:::widget flow
{"title": "Fear conditioning after trauma", "layout": "chain", "nodes": [{"id": "event", "label": "Trauma", "detail": "Terror during a road accident at night."}, {"id": "pair", "label": "Pairing", "detail": "Headlights, horns, darkness are present at the same time."}, {"id": "cs", "label": "Conditioned cues", "detail": "Afterwards these cues trigger fear on their own."}, {"id": "gen", "label": "Generalisation", "detail": "Fear spreads to all traffic, all night journeys."}, {"id": "avoid", "label": "Avoidance", "detail": "Never travelling at night prevents the fear from being unlearned."}]}
:::

:::widget flow
{"title": "Ehlers and Clark: why PTSD persists", "layout": "cycle", "nodes": [{"id": "app", "label": "Negative appraisals", "detail": "'I'll never be safe', 'It was my fault'."}, {"id": "mem", "label": "Poorly integrated memory", "detail": "Fragmented, sensory, easily triggered, felt as now."}, {"id": "threat", "label": "Sense of current threat", "detail": "The danger feels present, not past."}, {"id": "strat", "label": "Unhelpful strategies", "detail": "Suppression, avoidance, rumination, safety behaviours, alcohol."}, {"id": "block", "label": "Change is blocked", "detail": "Strategies stop appraisals and memory from being updated."}]}
:::

:::recall
1. What two factors create a "sense of current threat" in Ehlers and Clark's model? || Negative appraisals; a poorly integrated trauma memory.
2. Name one of the strongest post-trauma risk factors. || Poor social support.
3. What is peritraumatic dissociation, and why does it matter? || Dissociation during the trauma; it predicts later PTSD.
:::

:::mcq
Q: In Ehlers and Clark's model, a trauma memory that is fragmented and poorly linked to its time and context explains:
- Why PTSD is rare
- *Why reminders trigger re-experiencing as if the event were happening now
- Why people forget trauma completely
- Why medication works
> Poor integration leaves the memory easily triggered and "here and now".
:::

## 1.4 Assessing trauma: the trauma-informed interview [core][beginner]

Keep the window of tolerance in mind during every trauma interview. If the person tips above it (panic, anger, flashback) or below it (blank, frozen, far away), stop asking about the event and help them back with grounding first. A person outside the window cannot take in or give information, and pushing on can harm them.

:::widget figure
{"id": "window-of-tolerance"}
:::

### Principles
- **Safety**: physical and emotional; check current danger first.
- **Trust and transparency**: explain why you are asking and what happens with the information.
- **Choice and control**: the person decides how much to say and can pause or stop.
- **Collaboration**: work with, not on, the person.
- **Cultural, gender and historical awareness**: caste, religion, gender identity, displacement and stigma shape experiences and disclosure.

### What to ask, and what not to push
- Ask **whether** traumatic events happened, using plain, specific examples ("Has anyone ever hurt you physically, or forced you into sexual contact?").
- Ask about **current symptoms** and their impact.
- You **do not need full details** of the trauma at assessment. A one-line summary is enough until therapy, when detail is worked through safely.
- Always ask about **suicidal thoughts, self-harm, substance use** and **current safety**, including domestic violence.

:::widget decide
{"scene": "During an OPD assessment in Jaipur, Kavya, 24, says she was 'troubled by an uncle' as a child. She looks at the floor and goes quiet. The resident in the room wants you to 'get the full story for the case presentation'.", "ask": "What do you do?", "choices": [{"label": "Ask for a detailed account of each incident", "verdict": "harm", "outcome": "She dissociates, stares blankly and leaves without completing the assessment.", "why": "Detailed trauma accounts at first contact, driven by others' needs, can overwhelm and retraumatise."}, {"label": "Acknowledge her courage, say she does not need to share details today, ask gently about current symptoms, safety and contact with the uncle, and check how she is feeling right now", "verdict": "best", "outcome": "She describes nightmares and panic at family functions. She agrees to return; trust is building.", "why": "Trauma-informed assessment prioritises choice, safety and current impact over detail."}, {"label": "Change the subject quickly to spare her", "verdict": "ok", "outcome": "She feels relieved but also unheard; the impact is not assessed.", "why": "Avoiding the topic entirely misses an important disclosure. Acknowledge it and explore gently."}]}
:::

:::clinician
### Tools
- **PCL-5**: 20-item self-report matching DSM-5 criteria (0 to 80); a score around 31 to 33 is a common screening cut-off; useful for monitoring.
- **CAPS-5**: the clinician-administered gold-standard interview.
- **International Trauma Questionnaire (ITQ)**: ICD-11 PTSD and complex PTSD.
- **Life Events Checklist** for exposure history.
- Screen for depression, alcohol and substance use, suicidality, psychotic symptoms (trauma-related voices occur), and traumatic brain injury after assault, blast or accidents.
- **Duty to report**: child sexual abuse under POCSO; know local pathways for domestic violence and sexual assault (medico-legal examination, one-stop centres).
:::

:::recall
1. Name the principles of trauma-informed care. || Safety; trust and transparency; choice and control; collaboration; cultural, gender and historical awareness.
2. Do you need full trauma details at first assessment? || No; current symptoms, impact and safety matter more.
3. Name a self-report and a clinician-rated PTSD measure. || PCL-5; CAPS-5.
:::

:::mcq
Q: The most important first question in assessing a survivor of domestic violence is:
- "Why didn't you leave?"
- *"Are you safe now? Is the person still able to harm you?"
- "Describe the worst incident"
- "Have you forgiven him?"
> Current safety comes first.
:::

## 1.5 Trauma in children and after disasters [core][beginner]
### Children
- Young children may not describe memories; they **re-enact** in play, have frightening dreams without clear content, regress (bedwetting, clinginess, losing speech), and show tantrums or withdrawal.
- Children 6 and younger have their own PTSD criteria, needing fewer symptoms.
- Parents' own distress and responses strongly shape children's recovery.
- **Trauma-focused CBT (TF-CBT)**, with caregiver involvement, is the best-supported treatment.

### After disasters and mass violence
- Most people show resilience. Many have early distress; a minority develop PTSD, depression, grief disorders or substance problems.
- **Single-session psychological debriefing** (making everyone recount the event soon after) is **not recommended**; it may increase later PTSD in some people.
- **Psychological first aid**, restoring safety and routines, reuniting families, and screening and treating those who stay unwell are recommended.
- In India, the National Disaster Management Authority has guidelines on psychosocial support and mental health services in disasters. Experience after the 2001 Gujarat earthquake, the 2004 tsunami, floods in Kerala and Assam, and conflict in Kashmir and the North-East has shaped community-based approaches.

:::widget decide
{"scene": "After floods in Assam, an NGO plans to bring every child in a village to a hall the next day and ask each to describe what they saw, 'to get it out of their system'.", "ask": "What would you advise?", "choices": [{"label": "Support the plan: debriefing everyone prevents PTSD", "verdict": "harm", "outcome": "Several children become more frightened and have more nightmares afterwards.", "why": "Universal early debriefing is not recommended and can harm."}, {"label": "Advise psychological first aid instead: safe spaces, routine, play and school as soon as possible, support for parents, and screening later for children who remain distressed, with referral for TF-CBT", "verdict": "best", "outcome": "Most children settle within weeks. Three with ongoing nightmares and fear are identified and treated.", "why": "Restore safety and routine for all; offer evidence-based treatment to those who need it."}, {"label": "Do nothing; children forget quickly", "verdict": "ok", "outcome": "Most recover, but children who remain unwell are not identified.", "why": "Children do not simply forget; support and screening matter."}]}
:::

:::recall
1. Give three ways PTSD may show in young children. || Re-enactment in play, frightening dreams without clear content, regression, tantrums, clinginess.
2. Is single-session debriefing recommended after disasters? || No; it may increase later PTSD in some.
3. What is the best-supported treatment for childhood PTSD? || Trauma-focused CBT with caregiver involvement.
:::

:::mcq
Q: The recommended early response after a disaster is:
- Compulsory debriefing for all
- *Psychological first aid, restoring safety and routine, and later screening for those who remain unwell
- Benzodiazepines for everyone
- Waiting a year before any help
> Debriefing for all is not recommended.
:::
`;
