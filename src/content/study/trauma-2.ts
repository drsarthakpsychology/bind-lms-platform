/* Module · Trauma and stressor-related disorders, Parts II to IV (other disorders, helping, Beginner level check, Advanced). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part II · The other trauma and stressor disorders

## 2.1 Timing tells them apart [core][beginner]
You can now recognise PTSD. In 0.5 you met its relatives in plain words. Here come the exact rules. Two questions do almost all the work: **what kind of event was it, and how long ago?**

### Acute stress disorder: the first month
Reactions in the first two days are expected, and it is too early to give them a name. After that, very severe reactions can be named even before the month that PTSD needs. When does this window open and close?

:::widget guess
{"prompt": "Acute stress disorder covers severe reactions in the window after a trauma. From how many days to how long after the trauma?", "min": 0, "max": 60, "unit": "days", "answer": [3, 30], "reveal": "From 3 days to 1 month. Reactions in the first two days are expected and too early to label. After a month, PTSD is considered instead.", "clinician": "The full rule for acute stress disorder is 3 days to 1 month after the trauma, with nine or more of 14 symptoms."}
:::

The rules for [[acute stress disorder = severe trauma reactions that last from 3 days to 1 month]] are these.

- The event is a trauma by criterion A, the same as in PTSD.
- **Nine or more of 14** symptoms are present. They come from five groups: intrusion (4), negative mood (1), [[dissociation = feeling cut off from oneself, one's memory or the world]] (2), avoidance (2) and arousal (5).
- They last from **3 days to 1 month** after the trauma.

### What it does and does not predict
Does acute stress disorder mean that PTSD will follow? Only sometimes. Many people with it recover. And many who later have PTSD never had acute stress disorder at all.

So it is a reason to help now, and to look again after a month. It is not a prophecy. Tell the person, "This is a severe reaction, it can be treated, and I want to see you again in two weeks." Trauma-focused CBT offered in this first month lowers the chance of PTSD later.

### Adjustment disorder: any stressor
Not every person who breaks down has met a trauma. Adjustment disorder follows an [[identifiable stressor = a clear event or change that set the problem off]] of any kind: a transfer, a divorce, a diagnosis, a failed exam.

- It begins **within 3 months** of the stressor.
- The distress is out of proportion to the stressor, allowing for culture and circumstances, or it clearly gets in the way of life.
- It is not another mental disorder, and not ordinary grief or prolonged grief.
- It ends **within 6 months** after the stressor and its consequences are over.

The last rule has a catch. If the stressor goes on, so may the disorder. A man in a court case for two years can have an adjustment disorder for two years. It is called acute under 6 months and persistent after that.

In a case sheet you add how it shows: with depressed mood, with anxiety, with both, with [[disturbance of conduct = breaking rules or the rights of others, such as fighting or skipping school]], with mixed emotions and conduct, or unspecified.

### Do not hide a depression behind it
:::trap "He has a reason to be sad"
A clear stressor does not rule out depression. If the person meets the full criteria for a [[major depressive episode -> depression/1.2]], that is the diagnosis, whatever came before it. Adjustment disorder is for distress that does **not** meet the rules of another disorder. And people with adjustment disorder can be suicidal, so ask.
:::

Think of **Deepak**, 35, from Surat, whose shop closed. If he is low and worried but still laughs with his children, adjustment disorder may fit. If for a month nothing gives him joy, he wakes at four and thinks he is worthless, call it depression and treat it.

### The four side by side
Read the table by its columns: first the event, then the start, then the length.

{rows}
| Disorder | Stressor | Onset | Duration rule |
|---|---|---|---|
| Acute stress disorder | Trauma (criterion A) | Straight after | 3 days to 1 month |
| PTSD | Trauma (criterion A) | Any time. Delayed if the full criteria come after 6 months | More than 1 month |
| Adjustment disorder | Any identifiable stressor | Within 3 months | Ends within 6 months after the stressor ends |
| Prolonged grief disorder | Death of a close person | Since the death | At least 12 months after the death in adults, 6 months in children |

:::widget sort
{"prompt": "Which diagnosis fits, judged mainly by timing and stressor?", "buckets": ["Acute stress disorder", "PTSD", "Adjustment disorder", "Prolonged grief disorder"], "items": [{"text": "Two weeks after an assault: flashbacks, numbness, feeling unreal, avoiding, poor sleep", "bucket": 0}, {"text": "Four months after a car crash: nightmares, avoidance, guilt and jumpiness, unable to work", "bucket": 1}, {"text": "Six weeks after failing her UPSC attempt, low, tearful, and stopped studying, more than expected", "bucket": 2, "why": "A stressor, not a trauma, with onset within 3 months."}, {"text": "Eighteen months after her husband's death, intense yearning, disbelief, and unable to resume any part of life, beyond what her community expects", "bucket": 3}]}
:::

### Deciding in the clinic
In a real clinic you start with the event and walk down. Trace each path once, and say the reason aloud at every fork.

:::widget flow
{"title": "Which stress-related diagnosis?", "layout": "tree", "nodes": [{"id": "root", "label": "After a stressful or traumatic event", "detail": "Start with the type of event, then timing."}, {"id": "trauma", "label": "Criterion A trauma", "detail": "Death, serious injury or sexual violence.", "parent": "root"}, {"id": "asd", "label": "3 days to 1 month", "detail": "Acute stress disorder (9 of 14 symptoms).", "parent": "trauma"}, {"id": "ptsd", "label": "More than 1 month", "detail": "PTSD (1-1-2-2).", "parent": "trauma"}, {"id": "stress", "label": "Any other stressor", "detail": "Job loss, divorce, exams.", "parent": "root"}, {"id": "adj", "label": "Onset within 3 months", "detail": "Adjustment disorder; resolves within 6 months after the stressor ends.", "parent": "stress"}, {"id": "death", "label": "Death of a close person", "detail": "Bereavement.", "parent": "root"}, {"id": "pgd", "label": "12 months or more, disabling", "detail": "Prolonged grief disorder (adults).", "parent": "death"}]}
:::

What if the event is a trauma, but the symptoms never reach the PTSD count, even after a month? DSM-5-TR then allows adjustment disorder. The person still needs care.

:::recall
1. What is the duration window for acute stress disorder? || 3 days to 1 month.
2. How many symptoms does acute stress disorder require? || Nine or more of 14.
3. Give the onset and end rules for adjustment disorder. || Onset within 3 months of the stressor; resolves within 6 months after the stressor ends.
:::

:::mcq
Q: Ten days after a train accident, a woman has flashbacks, numbness, a sense of unreality, avoidance and severe insomnia. The best diagnosis is:
- PTSD
- *Acute stress disorder
- Adjustment disorder
- Prolonged grief disorder
> Ten days after a trauma, severe symptoms fall in the window of 3 days to 1 month, so acute stress disorder fits. PTSD needs more than a month. Adjustment disorder is for reactions that do not meet the rules of another disorder. Prolonged grief disorder needs a death, and at least a year in adults.
:::

## 2.2 Complex PTSD [core][beginner]
PTSD was first described in people who had lived through one war or one disaster. But some traumas are not one event. They are a childhood, a marriage, or years in captivity. When harm goes on for years, and there is no way out, it shapes the person who is growing up inside it.

### What long, inescapable trauma does
A child who is hurt by the person who should protect them learns three lessons. Feelings are dangerous. I am bad, or this would not happen. People who come close will hurt me.

These lessons helped the child survive. In adult life they become the illness. ICD-11, the manual of the World Health Organization, gave it its own name: **complex PTSD**. DSM-5-TR does **not** have this diagnosis. There, some of the features fall under cluster D, or under PTSD with dissociative symptoms.

### The rule: PTSD plus three
:::define ICD-11 complex PTSD
PTSD after an extremely threatening event, most often long or repeated and hard to escape, **plus** severe and lasting problems in three areas. Typical events are torture, slavery, genocide, long domestic violence, and repeated sexual or physical abuse in childhood. The three areas together are called **disturbances in self-organisation (DSO)**.
1. **Affect dysregulation.** Emotions explode or go dead. There may be violent outbursts, reckless acts, or dissociation under stress.
2. **Negative self-concept.** The person feels diminished, defeated or worthless, with deep shame or guilt.
3. **Difficulties in relationships.** They find it hard to keep relationships and to feel close to anyone.
:::

[[Affect dysregulation = great difficulty in managing the strength of one's emotions]] is the word for a volume knob that has only two settings, zero and full.

Remember the first half of the rule. All the core features of PTSD must be there too. Shame and stormy relationships alone are not complex PTSD.

### Hearing it in a person
**Rukhsana**, 29, from Hyderabad, was beaten by her stepfather from the age of six until she left home. She has nightmares of his footsteps (PTSD). A small criticism at work makes her shout, and then she feels nothing for hours (affect dysregulation). She says, "I am spoilt goods" (negative self-concept). When a friend comes too close, she stops answering the phone (relationships).

:::widget sort
{"prompt": "Which part of complex PTSD does each describe?", "buckets": ["Core PTSD", "Affect dysregulation", "Negative self-concept", "Relationship difficulties"], "items": [{"text": "Nightmares and flashbacks of years of abuse", "bucket": 0}, {"text": "Explosive rage at small slights, then complete numbness", "bucket": 1}, {"text": "\"I am dirty and worthless, I deserved it\"", "bucket": 2}, {"text": "Cannot let anyone close, ends friendships when they deepen", "bucket": 3}, {"text": "Always on guard, sits with her back to the wall", "bucket": 0}]}
:::

A single event more often leads to PTSD than to complex PTSD. But it can happen, especially in someone who was already hurt early in life.

### Complex PTSD or borderline personality disorder?
The two look alike from a distance: strong emotions, difficult relationships, often a painful childhood. [[Borderline personality disorder -> personality/2.4]] is about a self that keeps **changing**. In complex PTSD the self is painfully **steady**: always bad.

:::widget compare
{"title": "Complex PTSD or borderline personality disorder?", "a": {"label": "Complex PTSD", "points": ["Trauma is required, usually prolonged and inescapable", "Self-image is stably negative: 'I am worthless'", "Pulls away from closeness", "Self-harm is less central", "PTSD symptoms are always present"], "summary": "Complex PTSD: PTSD plus a stable sense of being damaged, and withdrawal from others."}, "b": {"label": "Borderline personality disorder", "points": ["Trauma is common but not required", "Self-image keeps shifting", "Intense, stormy relationships with fear of abandonment", "Repeated self-harm is common", "PTSD symptoms may or may not be present"], "summary": "BPD: instability of self, mood and relationships."}, "caption": "The two can co-occur. The key questions: is the self-image stable or shifting, and does the person pull away or cling?"}
:::

Relationships differ too. One person fears being left and clings. The other fears being hurt and stays away. Repeated self-harm is more typical of the borderline picture, but it can occur in both. Some people have both conditions. Ask every one of them about self-harm and suicide.

### Treating complex PTSD
Trauma-focused therapy is still the centre of treatment. For severe cases many clinicians work in **phases**.

1. **Safety and skills.** The person learns to handle strong emotions and closeness. One programme for this is [[STAIR = skills training for managing emotions and relationships, given before trauma work]].
2. **Trauma processing.** The memories and their meanings are worked through.
3. **Reintegration.** Work, love and a life that is more than the trauma.

How long should the first phase last? Shorter than was once thought. Many people can start trauma work early, and long waiting can tell them, "You are too broken for this." Skills and trauma work can also overlap.

:::widget layers
{"title": "Phased treatment for complex PTSD", "shape": "stack", "layers": [{"label": "Reintegration", "detail": "Relationships, work, meaning, identity beyond the trauma."}, {"label": "Trauma processing", "detail": "Trauma-focused therapy: memories and meanings."}, {"label": "Stabilisation and skills", "detail": "Safety, emotion regulation, relationship skills (for example STAIR)."}], "caption": "Many people can start trauma processing sooner than once thought; the phases overlap."}
:::

### What to say to the person
Many people with complex PTSD have collected labels for years: "difficult", "dramatic", "borderline", "depressed". A clear explanation can be a relief.

You might say, "What you learned as a child kept you alive. You learned to go numb, to expect blame and to keep people away. It made sense there. Now it is getting in your way, and it can be unlearned."

Then be steady. Keep to the time you promised. Say in advance when you will be on leave. If something goes wrong between you, speak about it. For someone who was hurt inside a relationship, a reliable, ordinary relationship with you is part of the treatment.

:::recall
1. What are the three disturbances in self-organisation in complex PTSD? || Affect dysregulation, negative self-concept, relationship difficulties.
2. What type of trauma typically underlies complex PTSD? || Prolonged or repeated trauma from which escape is difficult.
3. Give two differences between complex PTSD and borderline personality disorder. || Stable negative self versus unstable identity; avoidant versus intense unstable relationships; self-harm less central.
:::

:::mcq
Q: Complex PTSD is a diagnosis in:
- DSM-5-TR only
- *ICD-11
- Both DSM-5-TR and ICD-11
- Neither
> Complex PTSD is an ICD-11 diagnosis. "DSM-5-TR only" is the wrong way round. "Both" is wrong, because DSM-5-TR places such features under PTSD. "Neither" is wrong, because ICD-11 does include it.
:::

## 2.3 Childhood attachment disorders [extra][beginner]
In complex PTSD a child was hurt by what somebody did. Here the harm comes from what nobody did. A baby needs one or two people who come when it cries. This bond is called [[attachment = the bond through which a child seeks safety and comfort from a caregiver]].

### When nobody comes
Two disorders follow [[severe social neglect = a lasting lack of the comfort, attention and affection that a young child needs]]. It may mean that basic comfort was missing. It may mean that the caregivers changed again and again. Or the child grew up in a place with far too few adults, such as a poorly staffed institution.

Without this history, neither disorder can be diagnosed. That matters, because the behaviour alone can look like something else.

### Two opposite pictures
Imagine a children's home. A new visitor comes in, and two four-year-olds look up.

**Golu** does not move. If he falls he does not cry, and if you pick him up he stays stiff. This is [[reactive attachment disorder = a withdrawn child who rarely seeks or accepts comfort, after severe neglect]], or RAD.

**Pinky** runs to the visitor, climbs into his lap and is ready to leave with him. This is [[disinhibited social engagement disorder = a child who is overly familiar with strangers, after severe neglect]], or DSED.

One child has stopped reaching for anyone. The other reaches for everyone. Both have missed the same thing: one person who was special.

### Telling them apart, and from others
Compare the two columns row by row.

{compare}
| Feature | RAD | DSED |
|---|---|---|
| Core picture | Withdrawn. Rarely seeks or accepts comfort | Overly familiar. Goes off with strangers without checking back |
| Emotions | Little joy, with unexplained irritability, sadness or fear | No fixed pattern required |
| Age | Developmental age at least 9 months, seen before age 5 | Developmental age at least 9 months |
| With good care | Often improves | May last even after a secure bond forms |
| Do not confuse with | Autism | ADHD |

A child with [[autism -> child/2.2]] has social difficulties without needing a history of neglect, and has repetitive behaviour or narrow interests. In [[ADHD -> child/2.3]] the child is impulsive in everything, not only with strangers.

### What helps: one steady person
The treatment is not a medicine. It is a **stable, family-based home**, with a caregiver who is taught to respond warmly and in the same way every day. Children in badly staffed institutions are at risk, and so are children in families overwhelmed by illness, migration or poverty.

:::safety A child who goes with anyone
A child with DSED will follow a stranger. Tell the caregivers plainly that this child needs closer watching than others, at school, at fairs and at home. If you suspect neglect or abuse, act on it the same day. Childline is 1098.
:::

Punishing the child for being "too friendly" or "cold" does not help. Both are what the child learned when nobody came.

:::recall
1. What experience is required for RAD and DSED? || Severe social neglect or insufficient care.
2. Contrast RAD and DSED. || RAD: inhibited, withdrawn, rarely seeks comfort. DSED: indiscriminate, overly familiar with strangers.
:::

:::mcq
Q: A 4-year-old raised in a large orphanage happily walks off with any stranger and climbs into strangers' laps. The most likely diagnosis is:
- Reactive attachment disorder
- *Disinhibited social engagement disorder
- Autism spectrum disorder, mild
- Separation anxiety disorder
> Walking off with any stranger after an upbringing with too few caregivers is disinhibited social engagement disorder. Reactive attachment disorder is the opposite picture, withdrawn and not seeking comfort. Autism does not explain sudden closeness with every stranger after neglect. In separation anxiety disorder the child clings to a known person and fears leaving them.
:::

## 2.4 Prolonged grief disorder [core][beginner]
The last relative begins with a death. Grief is not a disorder. It is the price of love. In most people it softens over time, though it comes back in waves around anniversaries and festivals. For a minority it stays as sharp as on the first day, and life stops.

### What ordinary grief looks like
Here is one woman's mood over two years. Before you choose, look at the shape: how deep are the dips, and do they change?

:::widget moodline
{"prompt": "Here is Mrs Rao's mood over the two years after her husband died. Which pattern fits best?", "series": [-2.6, -2.4, -1.6, -2.2, -1, -0.6, -1.4, -0.3, 0, -0.8, 0, 0.2], "labels": ["Death", "Year 1", "Year 2"], "options": ["Ordinary grief: deep at first, then waves that become smaller and further apart", "Prolonged grief disorder", "Bipolar disorder", "Depression that has not changed"], "answer": 0, "why": "The line starts very low, then rises in waves. The dips are around anniversaries, festivals and reminders, and each is shallower than the last. That is the usual shape of grief. In prolonged grief disorder the line would stay very low and flat beyond 12 months."}
:::

Ordinary grief moves. There are tears and there is laughter, sometimes in the same hour. Many people hear the voice of the one who died, or feel them in the room, and this alone is not psychosis. [[Grief beside depression -> depression/1.4]] is explained in the depression topic too.

### When is it too long?
Both manuals now have the diagnosis of **prolonged grief disorder**. Each needs a waiting time, so that ordinary mourning is not called an illness. Guess the one in DSM-5-TR.

:::widget guess
{"prompt": "In DSM-5-TR, how long after a death must it be, at minimum, before prolonged grief disorder can be diagnosed in an adult?", "min": 0, "max": 36, "unit": "months", "answer": [12, 12], "reveal": "At least 12 months in adults (6 months in children and adolescents). Long, painful grief before then is usually normal grief.", "clinician": "DSM-5-TR asks for 12 months in adults and 6 months in children and adolescents. ICD-11 asks for at least 6 months, judged against what is usual in the person's culture and religion."}
:::

### The rule in full
The centre of the disorder is [[yearning = a deep, painful longing for the person who died]].

:::define DSM-5-TR prolonged grief disorder
Grief after the death of a close person that stays intense and disabling for at least 12 months, 6 in children, beyond what the culture expects.
A. The death was at least **12 months** ago, or 6 months in children and adolescents.
B. Since then, **intense yearning** for the person, or **preoccupation** with them, or both. This has been there nearly every day for at least the last month.
C. **Three or more of eight**, nearly every day for at least the last month: a part of oneself has died, disbelief, avoiding reminders that the person is dead, intense emotional pain, trouble going back to people and activities, numbness, feeling that life is meaningless, intense loneliness.
D. It causes distress or gets in the way of life.
E. It **clearly goes beyond** what the person's culture or religion expects.
F. Another disorder, such as depression or PTSD, does not explain it better.
:::

### Culture sets the clock
Criterion E needs you to know how people around you mourn. Many Hindu families keep thirteen days of ritual. Many Muslim and Christian families mark the fortieth day. Every year there may be a shraddh or a barsi, the remembrance of the day of death.

These customs hold a person. They say when to weep, who will cook, and when to come back to the world. So ask the family, "How do people in your community usually mourn? Is this more than that?" A widow who wears white for years may be following her custom. She may also be ill. Only the question tells you.

### Grief, depression or PTSD?
All three may follow a death, and they can come together. Ask what the pain is about.

{rows}
| Feature | Prolonged grief | Depression | PTSD after a violent death |
|---|---|---|---|
| Core | Longing for the person | Low mood and no pleasure in anything | Fear, and pictures of how the death happened |
| Self-esteem | Usually kept | "I am worthless" | Blame about the event |
| Pleasure | Possible when not thinking of the loss | Lost nearly everywhere | Reduced |

:::safety Wanting to be with them
"I want to be with him" may be longing, or it may be a wish to die. Do not guess. Ask, "Do you ever think of ending your life to be with him?" Then act on the answer.
:::

### When the death was sudden or violent
After a murder, an accident or a suicide, two things tangle: longing for the person, and horror at how they died. A mother cannot remember her son's face, because the picture of the road comes first. The risk of PTSD, prolonged grief and depression is higher.

So ask about both, and treat both. The trauma part may need work before she can grieve. Remember also what goes on around her: police, a court case, reporters, gossip. After a suicide there is often guilt and silence as well, and [[support after a suicide -> suicide/3.5]] has its own methods.

What can anyone say at the door? "I am so sorry. I remember how he laughed." Use the name. Do not say, "At least you have another child."

### Treatment, and leaving ordinary grief alone
The best supported treatment is a talking therapy made for grief, such as **prolonged grief disorder therapy** or grief-focused CBT. The person works on accepting that the death is real, and tells the story of it. They return step by step to people and goals, and hold an imagined talk with the one who died. This works better than general supportive counselling.

Antidepressants help a depression that comes with the grief. They do little for the longing itself. Ordinary grief needs neither. It needs company and time.

:::widget decide
{"scene": "Mr D'Souza, 70, from Mangalore, lost his wife eight months ago. He cries daily, sets her plate at dinner and has stopped going to church. His son asks for 'something to stop the grief'.", "ask": "What is the most appropriate approach?", "choices": [{"label": "Diagnose prolonged grief disorder and start an antidepressant", "verdict": "harm", "outcome": "He feels labelled and the medicine does little for his longing.", "why": "At eight months this is too early for the DSM-5-TR diagnosis; antidepressants do not target grief itself."}, {"label": "Recognise that intense grief at eight months is often within normal limits; screen for depression and suicidal thoughts; offer support, encourage contact with his community and church; review later and consider grief-focused therapy if it persists and disables", "verdict": "best", "outcome": "He joins a widowers' group at church. By the anniversary he still misses her but has resumed daily life.", "why": "Respect normal grief, assess risk, support natural recovery, and treat only if it becomes prolonged and disabling."}, {"label": "Tell him to be strong and move on", "verdict": "harm", "outcome": "He withdraws further and stops talking about her.", "why": "Rushing grief and dismissing it isolates the person."}]}
:::

:::recall
1. State the DSM-5-TR time rule for prolonged grief disorder. || At least 12 months after the death in adults; 6 months in children.
2. Name the two core symptoms. || Intense yearning; preoccupation with the deceased.
3. How does grief differ from depression in self-esteem and pleasure? || Grief usually preserves self-esteem and allows moments of pleasure; depression brings worthlessness and global loss of pleasure.
:::

:::mcq
Q: Which treatment has the best evidence for prolonged grief disorder?
- Benzodiazepines for sleep during the first year
- Supportive counselling only, in a weekly group
- *Grief-focused therapy such as prolonged grief disorder therapy
- Antipsychotics at a low dose, taken at bedtime
> Therapy that targets grief itself has the best evidence. Benzodiazepines only sedate, and bring a risk of dependence. Supportive counselling alone is kinder than nothing, but works less well. Antipsychotics treat psychosis, and longing for a dead person is not psychosis.
:::

# Part III · Helping

## 3.1 In the first days: psychological first aid [core][beginner]
In 0.4 you learned three words: look, listen, link. Now you will use them as a trained helper, with a plan before and a way out after. Psychological first aid, or PFA, is what the World Health Organization recommends in the first days after a crisis.

### What PFA is, and what it is not
PFA is humane, supportive and practical help for people in serious distress soon after a crisis. Teachers, volunteers, police and nurses can give it after a short training.

It is **not therapy**. You do not treat symptoms or explore feelings. It is **not debriefing** either. Nobody is asked to go through the event. You will remember from 1.5 why that matters.

PFA is also not for everyone. Many people are coping with their family around them. Offer, and accept a "no".

### The four action principles
{rows}
| Principle | What you do |
|---|---|
| **Prepare** | Learn about the event, the services that exist, and the dangers of the place |
| **Look** | Check safety, urgent basic needs, and who is in serious distress |
| **Listen** | Come close with respect, ask about needs and worries, listen, help people feel calm |
| **Link** | Help with basic needs, give information, connect people with loved ones and services |

"Prepare" is the one that volunteers forget. If you do not know where the relief centre or the hospital is, you have nothing to link to. A helper who arrives without water, a torch or a phone number soon becomes one more person who needs help.

### How it sounds
You are in a school building used as a flood shelter. An old man sits by himself.

"Namaste. My name is Anu, I am a volunteer with the health team. May I sit here?" He nods. "Is there anything you need right now?" He says his tablets were washed away. "Which tablets? Let us find the doctor in the next room together." On the way he begins to talk about his house. You listen, and you do not dig.

What was the most useful thing here? The tablets. Emotional comfort came along with practical help, not before it.

:::widget sort
{"prompt": "Is each action part of PFA, or something to avoid?", "buckets": ["Part of PFA", "Avoid"], "items": [{"text": "Helping a mother find her missing child in the camp", "bucket": 0}, {"text": "Asking everyone to describe their feelings in a group the next morning", "bucket": 1, "why": "That is debriefing, not PFA."}, {"text": "Offering water, a blanket and a quiet place", "bucket": 0}, {"text": "Telling a survivor 'everything happens for a reason'", "bucket": 1}, {"text": "Giving accurate information about where relief is distributed", "bucket": 0}, {"text": "Promising that the government will rebuild every house", "bucket": 1, "why": "Never promise what you cannot guarantee."}]}
:::

### Who needs more than PFA
Some people need a professional **now**, not first aid.

:::safety Link at once to medical or mental health care
- A person who is seriously injured.
- A person so upset that they cannot look after themselves or their children.
- A person who may hurt themselves.
- A person who may hurt others.

Do not leave them alone while you arrange it. Call 112 in an emergency.
:::

Think also of people whose regular treatment has been cut off by the disaster: someone on lithium, on insulin, on medicines for epilepsy, or a person who drinks daily and has suddenly stopped. They may become seriously ill within days. Asking "Do you take any medicine every day?" can save a life.

### Before you leave
Say goodbye properly. Tell the person that you are going, who will be there next, and where to find help. Do not promise to come back if you cannot.

Then look after yourself. Eat, rest, and talk to a colleague about the day. What this work does to helpers, and how to protect yourself, comes in 3.4.

:::recall
1. Name the four PFA action principles. || Prepare, look, listen, link.
2. Name two groups who need more than PFA. || Seriously injured; unable to care for self or children; at risk of harming self or others.
:::

:::mcq
Q: PFA is best described as:
- A form of psychotherapy, given over eight to ten sessions
- *Humane, practical support after a crisis, paced by the person
- Mandatory debriefing, in which each person tells the story
- Medication for distress, given at the site by a doctor
> PFA is humane, practical support, given at the person's own pace. It is not a form of psychotherapy, because it does not treat symptoms. It is not mandatory debriefing, because nobody has to tell the story. It is not medication for distress.
:::

## 3.2 Treatment of PTSD [core][beginner]
First aid is for the first days. This section is for the person who is still ill after a month or after ten years. The message to carry into the room is hopeful: PTSD can be treated, even when it is old.

### Therapy that faces the memory comes first
Guidelines from different countries agree. The first choice for adults and for children is [[trauma-focused therapy = therapy that works directly with the trauma memory and its meaning]].

- **Trauma-focused CBT.** This is a family with three well-known members: cognitive processing therapy (CPT), prolonged exposure (PE), and cognitive therapy for PTSD.
- **EMDR**, eye movement desensitisation and reprocessing.
- **Narrative exposure therapy (NET)**, for people with many traumas, such as refugees.
- **Written exposure therapy (WET)**, five sessions of guided writing.
- **TF-CBT** with a caregiver, for children.

"Trauma-focused" is the important word. General counselling is kind, but it works less well for PTSD. What happens inside each therapy comes in 3.3.

### What change looks like
Patients often ask, "Will I forget it?" No. The memory stays. What changes is that it becomes a memory.

:::widget compare
{"title": "Before and after trauma-focused therapy", "a": {"label": "Before", "points": ["Nightmares most nights", "Cannot travel by car", "Believes 'It was my fault'", "Drinks to sleep"], "summary": "The memory feels current, the meaning is self-blame, and avoidance keeps both alive."}, "b": {"label": "After about twelve sessions", "points": ["Occasional bad dreams", "Travels by car, a little tense at first", "Believes 'The truck driver caused the crash; I could not have stopped it'", "Sleeps without alcohol"], "summary": "The memory feels like the past, and the meaning has changed. Some symptoms may remain."}, "caption": "Trauma-focused therapies help most people with PTSD, and their benefit tends to last longer than that of medicine alone."}
:::

Look at the third line on each side. The facts of the accident are the same. The meaning is not.

### When medicines help
Medicines are the second choice. Use them when therapy is not wanted, not available or not enough, or when there is a depression too. Two groups have the best evidence: SSRIs and [[venlafaxine = an antidepressant that acts on both serotonin and noradrenaline]]. An [[SSRI = a medicine that keeps more serotonin in the gap between nerve cells]] is often tried first. **Sertraline and paroxetine** have US approval for PTSD, and fluoxetine is also used.

Doses, blood checks and side effects are in [[SSRIs and SNRIs, profile by profile -> medicine-profiles/2.1]]. Three things are special in PTSD.

- **Start low.** A person who is already on edge feels the early jitteriness more. Sertraline, for example, may start at 25 mg.
- **Go high enough.** Full effect often needs a higher dose than in depression, sometimes up to fluoxetine 60 mg, step by step, by the prescriber.
- **Wait longer.** Guess how long.

:::widget guess
{"prompt": "When an SSRI is used for PTSD, how many weeks can it take for a response to show?", "min": 0, "max": 16, "unit": "weeks", "answer": [8, 12], "reveal": "Often up to 8 weeks, sometimes 12. People need to know this, or they stop too soon.", "clinician": "Most people who respond do so within 8 weeks, but it can take up to 12. After a good response the medicine is usually continued for 6 to 12 months or longer."}
:::

### Explaining the wait to the patient
A person who is not told about the wait stops in the third week. So say it on the first day: "This medicine works slowly. You may feel a little more restless at first. That usually passes. We will judge it after two to three months, not after two weeks."

In young people, and whenever a dose changes, ask about suicidal thoughts early, as [[using antidepressants well -> depression/4.3]] explains. Paroxetine is better avoided in pregnancy, and it is hard to stop suddenly. Venlafaxine can raise blood pressure.

:::widget link
{"home":"antidepressants/0.3","kind":"journey","title":"How a sertraline tablet reaches the brain","note":"The tablet arrives in hours. The change in fear and memory circuits takes 8 to 12 weeks, so the medicine is judged late."}
:::

### Why benzodiazepines are the wrong answer
Clonazepam, alprazolam and lorazepam calm a person within an hour. That is why they are given so often, and why they are a trap.

:::safety Avoid benzodiazepines for PTSD
They do **not** treat the core symptoms, and may make the outcome worse. They get in the way of the learning that therapy needs. And they can cause [[dependence = the body has adapted to a drug, so stopping it brings withdrawal]], in people who already have a higher risk of substance problems.

If someone has taken them for months, **never stop them suddenly**. Withdrawal can cause seizures. Lower the dose slowly, with a doctor.
:::

:::widget decide
{"scene": "Mr Singh, 45, a bus driver in Amritsar, developed PTSD after a crash in which a passenger died. His GP has prescribed clonazepam 1 mg twice daily for six months. He still has nightmares and avoids driving, and now needs the tablets to 'feel normal'.", "ask": "What is the best plan?", "choices": [{"label": "Increase clonazepam", "verdict": "harm", "outcome": "He becomes drowsier and more dependent; the PTSD persists.", "why": "Benzodiazepines do not treat PTSD and can impair recovery."}, {"label": "Offer trauma-focused therapy (for example CPT, PE or EMDR), start an SSRI if he wishes, and plan a slow clonazepam taper; address sleep with CBT for insomnia", "verdict": "best", "outcome": "Over months his nightmares lessen, he drives again, and the clonazepam is stopped.", "why": "First-line trauma-focused therapy plus evidence-based medicine, with safe benzodiazepine withdrawal."}, {"label": "Stop clonazepam immediately", "verdict": "harm", "outcome": "He has severe withdrawal, insomnia and agitation.", "why": "Abrupt withdrawal after long use is unsafe."}]}
:::

### Sleep and nightmares
Broken sleep keeps every other symptom alive, so treat it as a target of its own. For poor sleep, use CBT for insomnia. For a nightmare that keeps returning, use [[imagery rehearsal therapy = rewriting a nightmare while awake and practising the new version daily]]. The person writes the dream down, changes it in any way they like, and rehearses the new version for 10 to 20 minutes a day.

[[Prazosin = a blood pressure medicine that blocks the effect of noradrenaline, sometimes used for trauma nightmares]] is tried in some people. The evidence is mixed, as 4.2 explains. It starts at **1 mg at night** and is raised slowly, usually to between 3 and 15 mg. The first dose can drop the blood pressure and cause a fall, so the person should take it in bed and stand up slowly.

An antipsychotic such as risperidone or quetiapine is not a routine treatment for PTSD. It may be added when there are psychotic features, or by a specialist in severe illness that has not responded.

### When the first treatment is not enough
Some people are still ill after a full course. Before you change the treatment, check what may be holding it back.

1. Is the danger really over? A court case, or a violent neighbour, keeps the alarm on.
2. Was the therapy truly trauma-focused, and did the person stay to the end?
3. Was the medicine taken daily, at a full dose, for up to 12 weeks?
4. Is something else there: depression, alcohol, pain, poor breathing in sleep, a head injury, or a second trauma never mentioned?

Then try a **different** trauma-focused therapy, or combine therapy with medicine, or change the medicine. Failing with one therapy does not mean failing with all. Tell the person this, because they often conclude, "I am the one who cannot be helped."

:::recall
1. Name four first-line trauma-focused therapies for adults. || CPT, prolonged exposure, cognitive therapy for PTSD, EMDR (also NET and WET).
2. Which SSRIs have US approval for PTSD? || Sertraline and paroxetine.
3. Why avoid benzodiazepines in PTSD? || They do not treat core symptoms, may worsen outcomes and processing, and risk dependence.
:::

:::mcq
Q: Which statement about medicines in PTSD is correct?
- Benzodiazepines are first-line, since they calm the person quickly
- *SSRIs or venlafaxine help, often needing higher doses and up to 12 weeks
- Medicines work faster than in depression, often within one week
- No medicine helps PTSD, so therapy is the only choice there is
> SSRIs or venlafaxine help, but often need higher doses and up to 12 weeks. Benzodiazepines are not first-line, and are best avoided. Medicines do not work faster than in depression. If anything, they take longer. "No medicine helps" is too gloomy, though therapy still comes first.
:::

## 3.3 The trauma therapies in detail [core][beginner]
All the first-line therapies share one idea: go back to the memory safely, so that it can change. They differ in the door they use. One goes in through facing, one through thinking, one through storytelling.

### Prolonged exposure: facing it until it fades
In [[prolonged exposure = a therapy of facing the trauma memory and avoided safe situations, again and again]] the person learns by experience that the memory can be borne. It takes 8 to 15 sessions. There are two kinds of facing.

- **Imaginal exposure.** The person tells the memory aloud, in the present tense, several times. It is recorded, and they listen at home.
- **In vivo exposure**, which means in real life. Step by step they return to situations that are safe but avoided, such as the market or the bus.

Why does it work? Avoidance is rewarded by relief, as you saw in 0.3. This reward is called [[negative reinforcement = a behaviour grows because it makes something unpleasant stop]]. Exposure takes the reward away. See both paths here.

:::widget conditioning
{"kind": "relief", "title": "Why avoiding reminders keeps PTSD going", "caption": "Leaving the road brings instant relief, so the urge to leave grows. If the person stays, the fear comes, peaks and passes, and the urge weakens. Prolonged exposure helps people stay long enough to learn this.", "cue": "a loud horn", "event": "the fear", "response": "leaving the road"}
:::

### Cognitive processing therapy: finding the stuck point
[[Cognitive processing therapy = a 12-session therapy that finds and tests painful beliefs about the trauma]], or CPT, goes in through meaning. The person writes an [[impact statement = a page on why the person thinks the trauma happened and what it changed]]. In it the therapist and the person look for a [[stuck point = a belief about the trauma that keeps the person from recovering]].

Stuck points come in two forms.

- **Assimilation.** The person bends the event to fit an old belief. "Bad things happen only to careless people, so I was careless."
- **Over-accommodation.** The person stretches a new belief too far. "No man can ever be trusted."

The therapist does not argue. With [[Socratic questions = open questions that help a person test a belief for themselves]] and worksheets, the person tests the belief across five themes: safety, trust, power and control, esteem, and intimacy. A written account of the trauma is optional.

:::widget flow
{"title": "Cognitive processing therapy in outline", "layout": "chain", "nodes": [{"id": "edu", "label": "Education", "detail": "PTSD as 'stuck' natural recovery."}, {"id": "impact", "label": "Impact statement", "detail": "What the trauma means about self, others and the world."}, {"id": "stuck", "label": "Find stuck points", "detail": "Self-blame, over-generalised beliefs about safety, trust, power, esteem and intimacy."}, {"id": "challenge", "label": "Socratic questioning", "detail": "Worksheets to test and balance beliefs."}, {"id": "themes", "label": "Five themes", "detail": "Safety, trust, power and control, esteem, intimacy."}, {"id": "final", "label": "Final impact statement", "detail": "Compare old and new meanings."}]}
:::

### Working with Meera's belief
Watch how the questions work. The therapist never says, "You are wrong." Try to answer each step before you open it.

:::widget worked
{"title": "Finding a stuck point in CPT", "steps": [{"q": "Meera, 26, was assaulted by a colleague after a work party. She writes in her impact statement: 'It happened because I drank and wore that dress.' What kind of stuck point is this?", "a": "Self-blame (an assimilated belief): she has bent the event to fit a belief that bad things happen to people who 'invite' them."}, {"q": "A Socratic question?", "a": "'Who decided to assault you? Did other women at the party who drank and dressed up get assaulted? What would you say to a friend who told you this?'"}, {"q": "A more balanced belief?", "a": "'I went to a party, as people do. He chose to assault me. The responsibility is his.'"}, {"q": "A second stuck point she mentions: 'No man can be trusted.' What kind is it?", "a": "Over-accommodation: a belief stretched too far after the trauma. Work towards 'Some people are untrustworthy; I can learn to judge who is safe.'"}]}
:::

Which question changed the most? Usually it is, "What would you say to a friend?" People are far kinder and more accurate about a friend.

### Cognitive therapy and EMDR
**Cognitive therapy for PTSD** comes straight from the model of Ehlers and Clark in 1.3. It takes up to 12 sessions, with a few boosters. The aim is to lower the sense of current threat.

- **Update the hotspots.** A [[hotspot = the worst moment within a trauma memory]] is brought to mind together with what the person knows now. "I thought I would die. I am alive."
- **Then versus now.** The person learns to spot a trigger and name what is different today.
- **Drop safety behaviours**, and visit the site if it is safe.

In **EMDR** the person holds the memory in mind while following the therapist's finger, or taps from side to side. This is [[bilateral stimulation = eye movements, taps or sounds that alternate between left and right]]. Then a helpful belief is strengthened. It takes 6 to 12 sessions.

:::trap How EMDR works is debated
EMDR is effective. But when it was compared with and without the eye movements, the movements seemed to add little. One idea is that a second task keeps the mind busy, so the memory becomes less vivid. In an exam answer, say both: it works, and we are not sure why.
:::

### Narrative and written exposure
Some people have not one trauma but many. Which one do you treat? **Narrative exposure therapy** treats the whole life. The person lays a rope on the floor, with a flower for each good event and a stone for each terrible one. This lifeline of "flowers and stones" becomes the map. Over 4 to 12 sessions the person tells the story in order, with each stone put in its time and place. It is much used with refugees, and trained lay workers can give it.

**Written exposure therapy** is the shortest. In 5 sessions the person writes about the trauma for 30 minutes, following set instructions. In trials it did about as well as CPT, and fewer people dropped out.

### Helping the person choose
No first-line therapy is clearly the best for everyone, so the person's own wish counts. This table is a start for the talk.

{rows}
| Therapy | Sessions | May suit a person who |
|---|---|---|
| Prolonged exposure | 8 to 15 | is ready to face the memory and practise at home |
| CPT | 12 | is held by guilt or shame, and likes to write |
| Cognitive therapy for PTSD | Up to 12, plus boosters | feels in danger all the time |
| EMDR | 6 to 12 | does not want to tell the story in detail |
| Narrative exposure | 4 to 12 | has lived through many traumas |
| Written exposure | 5 | has little time, or lives far from a therapist |

Before starting any of them, check three things. Is the person safe now? Is there a high risk of suicide that must be treated first? Is heavy drinking or drug use being treated too? The answers do not always mean "wait", but they always need a plan.

:::recall
1. What are the two kinds of exposure in prolonged exposure therapy? || Imaginal (recounting the memory) and in vivo (approaching avoided safe situations).
2. What are stuck points in CPT? || Unhelpful beliefs about the trauma, such as self-blame or over-generalised mistrust.
3. What is a "flowers and stones" lifeline? || NET's timeline of positive and traumatic life events.
:::

:::mcq
Q: In cognitive processing therapy, "It happened because I didn't fight back" is an example of:
- An intrusion memory
- *A self-blame stuck point
- A safety behaviour
- A hallucination
> "Because I didn't fight back" puts the blame on herself, so it is a self-blame stuck point. An intrusion is an unwanted memory, not a belief. A safety behaviour is something a person does to feel safe, such as checking locks. A hallucination is perceiving something that is not there.
:::

## 3.4 Looking after the helper [core][beginner]
You have now read many painful stories in one topic. Perhaps you felt some of them. A person who listens to trauma every working day is affected by it, and this is a normal risk of the work, not a failure.

### Four ways the work can hurt
The words are often mixed up, and each points to a different remedy.

- **Vicarious traumatisation.** [[Vicarious traumatisation = a helper's own beliefs about safety and trust change after hearing many trauma stories]]. A counsellor who has heard many assault stories no longer lets her daughter go out.
- **Compassion fatigue.** [[Compassion fatigue = being so emotionally tired from caring that it becomes hard to feel for people]]. "Another one," she thinks, and feels guilty.
- **Burnout.** [[Burnout = exhaustion, cynicism and feeling less effective, mostly from the conditions of work]]. It can happen in a bank as well. It comes mainly from workload and organisation.
- **Moral injury.** [[Moral injury = deep distress from doing, or seeing, something that goes against one's own moral code]]. A nurse could not save patients because there was no oxygen.

Fear stands at the centre of PTSD. At the centre of moral injury stand guilt, shame and anger.

### Seeing it early
Helpers are good at hiding it. A colleague notices the sick days and the short temper. The rest lies under the surface.

:::widget layers
{"title": "What helpers show, and what lies beneath", "shape": "iceberg", "layers": [{"label": "Visible", "detail": "Tiredness, irritability, sick days, lateness."}, {"label": "Less visible", "detail": "Sleep problems, numbness, cynicism, avoiding certain cases."}, {"label": "Hidden", "detail": "Changed beliefs about safety and people, intrusive images from clients' stories, moral injury."}]}
:::

Ask yourself some honest questions once a month. Am I dreaming about patients? Am I avoiding certain cases? Do I drink more? Has the world begun to look like a bad place? One "yes" is not an illness. It is the time to talk to someone.

### What protects you
Some protection is in your own hands.

- Regular [[supervision = planned meetings with a senior colleague to talk through cases and their effect on you]], and colleagues you can talk to.
- Clear limits on graphic pictures and details. You rarely need them.
- Sleep, movement, friends, and a life outside work.
- Getting help early, without shame.

### When it is guilt and not fear
Moral injury needs something else than rest. The nurse without oxygen is not afraid. She thinks, "I let them die." Telling her "You did your best" too quickly closes the talk.

Let her say what happened and what she feels she should have done. Look together at what was truly in her power that night, and what was the fault of a system. Then ask what would help her to repair or to honour: speaking to a family, a ritual, or working to change the oxygen supply. If there are flashbacks and avoidance too, she may also have PTSD, and that needs its own treatment.

### What the organisation must do
Yoga after work does not repair a clinic where one person sees sixty patients a day. The strongest protection comes from the workplace. It means a caseload that a human being can manage, and different kinds of work in a week. It means supervision that really takes place. And it means leaders who say, "This is hard," instead of blaming the tired person.

So when a colleague is struggling, act on both levels: the person and the workload. See what you would say to Dr Fatima.

:::widget decide
{"scene": "Dr Fatima, 30, a psychologist in a Srinagar trauma clinic, has listened to many accounts of violence. Lately she checks her children's school route repeatedly, sleeps badly, feels numb with her husband and dreads Mondays. She tells you, 'I should be able to handle this. It's my job.'", "ask": "What is the most helpful response?", "choices": [{"label": "'Yes, toughen up; it comes with the job.'", "verdict": "harm", "outcome": "She hides her distress, makes mistakes and later leaves the profession.", "why": "Stigma about helper distress drives burnout and attrition."}, {"label": "'What you describe sounds like vicarious trauma, which is a known, normal risk of this work. Let's talk to your supervisor about caseload and support, and consider getting help for yourself.'", "verdict": "best", "outcome": "Her caseload is adjusted, she joins peer supervision and sees a therapist. She recovers and stays in the work.", "why": "Naming it, normalising it and acting at both personal and organisational levels protects the helper."}, {"label": "'Take a week off and you'll be fine.'", "verdict": "ok", "outcome": "She feels better briefly, but the symptoms return with the same caseload.", "why": "Rest helps but does not fix the underlying workload and support problems."}]}
:::

If a colleague ever speaks of not wanting to live, treat it as you would for a patient: ask directly, stay with them, and get help the same day. Health workers are not protected by their knowledge.

:::recall
1. Define vicarious traumatisation. || Changes in a helper's own beliefs and emotions from repeated exposure to others' trauma.
2. What is moral injury? || Distress from acting against, or witnessing violations of, one's moral code.
3. Name four protective strategies for helpers. || Supervision, peer support, manageable caseloads, limits on graphic exposure, self-care, organisational acknowledgement.
:::

:::mcq
Q: Which most reduces burnout in trauma services?
- Individual resilience training alone, given to each person every year
- *Supervision, manageable caseloads and an organisation that acknowledges stress
- Working longer hours to finish cases, so that none are left waiting
- Avoiding talking about cases, so that the stories are soon forgotten
> Supervision, a manageable caseload and an organisation that admits the stress work best, because burnout comes mostly from the workplace. Resilience training alone puts the whole burden on the person. Longer hours make burnout worse. Avoiding all talk about cases leaves the helper alone with them.
:::

## 3.5 Level check · Beginner [beginner]
Get 12 of the 15 right and the Advanced level opens.

:::mcq
Q: Exposure through TV news meets criterion A only when:
- It is very graphic
- It is watched repeatedly
- *It is work-related
- It involves a family member
> Media exposure counts only when it is part of the person's work. How graphic it is, how often it is watched, or whether a family member is involved does not change this. A family member's violent death counts by another route, learning about it.

Q: How many intrusion symptoms are needed for PTSD?
- *One
- Two
- Three
- Four
> One intrusion symptom is enough. Two is the number for thinking and mood, and for arousal. Three and four are not used for any cluster.

Q: How many negative cognition and mood symptoms are needed?
- One
- *Two
- Three
- Four
> Two of the seven are needed. One is the number for intrusion and for avoidance. Three and four are not used in the 1-1-2-2 rule.

Q: PTSD requires symptoms for:
- At least 3 days
- *More than 1 month
- At least 6 months
- At least 1 year
> More than 1 month is the rule. At least 3 days is where acute stress disorder begins. Six months is the mark for delayed expression. One year belongs to prolonged grief in adults.

Q: "With delayed expression" means full criteria were not met until at least:
- 1 month after the event
- 3 months after the event
- *6 months after the event
- 1 year after the event
> Six months after the event is the mark. One month is the ordinary duration rule for PTSD. Three months and 1 year are not used for this specifier.

Q: Acute stress disorder lasts:
- Up to 2 days
- *3 days to 1 month
- 1 to 6 months
- More than 6 months
> It runs from 3 days to 1 month. Up to 2 days is too early for any label. After 1 month, think of PTSD, so "1 to 6 months" and "more than 6 months" are both too late.

Q: Adjustment disorder begins within what time of the stressor?
- 1 week
- 1 month
- *3 months
- 6 months
> It begins within 3 months of the stressor. One week and 1 month are too short for DSM-5-TR. Six months is the time within which it ends once the stressor is over.

Q: Complex PTSD adds which three features to PTSD?
- Psychosis, mania and catatonia, each lasting a week or more
- *Affect dysregulation, negative self-concept, relationship difficulties
- Obsessions, compulsions and tics that take up most of the day
- Amnesia, fugue and identity change after the traumatic event
> Affect dysregulation, negative self-concept and relationship difficulties are the three. Psychosis, mania and catatonia belong to other illnesses. Obsessions, compulsions and tics point to OCD and tic disorders. Amnesia, fugue and identity change point to dissociative disorders.

Q: Prolonged grief disorder in an adult needs at least how long since the death (DSM-5-TR)?
- 2 months
- 6 months
- *12 months
- 24 months
> Twelve months is the DSM-5-TR rule for adults. Two months is ordinary early grief. Six months is the rule for children in DSM-5-TR, and the minimum in ICD-11. Twenty-four months is not used.

Q: One of the strongest post-trauma risk factors for PTSD is:
- High intelligence
- *Poor social support
- Being male, at any age
- Older age, above 60
> Poor social support after the event is one of the strongest risks. High intelligence does not raise it. Being male does not either, since PTSD is more common in women. Older age is not one of the strong factors.

Q: In Ehlers and Clark's model, PTSD persists because of:
- Low serotonin that does not return to normal after the event is over
- *A sense of current threat from negative appraisals and a poorly integrated memory
- A personality disorder that was there before the event took place
- Childhood temperament alone, whatever the event itself was like
> Negative appraisals and a poorly integrated memory create the sense of current threat. Low serotonin is not part of this model. A personality disorder is not needed for PTSD. Childhood temperament alone does not explain it.

Q: Single-session debriefing for everyone after a disaster is:
- Recommended, best done in the first 72 hours
- *Not recommended; it may increase PTSD in some
- Required by law in all government shelters
- The same as PFA, only shorter and in a group
> It is not recommended, because it does not prevent PTSD and may raise it in some. So "recommended" is wrong. No law requires it. It is not the same as PFA, which never asks people to go through the event.

Q: First-line treatment for PTSD in adults is:
- Benzodiazepines for a few months
- *Trauma-focused psychological therapy
- Antipsychotics at a low dose
- Rest and distraction at home
> Trauma-focused therapy comes first. Benzodiazepines are best avoided. Antipsychotics are kept for special cases. Rest and distraction are a form of avoidance when used alone.

Q: In CPT, "No man can ever be trusted" after an assault is an example of:
- Assimilation
- *Over-accommodation
- An intrusion memory
- Dissociation
> "No man can ever be trusted" is a belief stretched too far, which is over-accommodation. Assimilation would bend the event to fit an old belief, often as self-blame. An intrusion is an unwanted memory. Dissociation is feeling cut off or unreal.

Q: A disinhibited, overly familiar 3-year-old after institutional neglect most likely has:
- RAD
- *DSED
- Autism
- ADHD
> Overly familiar behaviour with strangers after neglect is DSED. RAD is the withdrawn picture. Autism does not need neglect and does not look like this. ADHD is impulsive everywhere, not only with strangers.
:::

# Part IV · Advanced: mechanisms and the evidence

## 4.1 The neurobiology of PTSD [core][advanced]
In Part I you explained PTSD with learning and meaning. Now look at the same story in the brain. The two do not compete. "She cannot unlearn the fear" and "her prefrontal brake is weak" describe one thing at two levels.

### An alarm with a weak brake
The [[amygdala = a small area deep in the brain that detects threat and sets off the alarm]] reacts too strongly in PTSD. It responds even to frightened faces shown so briefly that the person does not notice seeing them. So a trigger can work before the person knows it is there.

Normally the front of the brain calms it. The key areas are the [[ventromedial prefrontal cortex = the lower inner part of the frontal lobe, which helps calm fear that is no longer needed]], or vmPFC, and its neighbour, the rostral anterior cingulate. In PTSD both are often **under-active**. The [[insula = a brain area that senses the state of the body, such as heartbeat and breath]] is over-active, so a small jump in the pulse is felt as danger.

:::widget link
{"figure":"amygdala-fear","title":"The amygdala and fear","note":"Find the brake from the vmPFC to the amygdala. In PTSD this is the connection that works poorly.","with":{"focus":["vmpfc","brake"]}}
:::

### Fear is learned normally, but safety is not recalled
Extinction does not erase a fear. It adds a second memory, "this is safe now", which competes with the first. People with PTSD learn fear normally. In many studies they can also learn that something is safe. Their difficulty comes a day later: they do not **recall** the safety memory. This is weak [[extinction recall = remembering later that a feared cue was found to be safe]].

It fits the anatomy. The vmPFC is needed to bring the safety memory back, and the hippocampus is needed to know where it applies.

This also explains a common disappointment. A patient does well in Tuesday's session and is terrified again on Wednesday. She has not failed. The safety memory needs many repetitions, in many places, a point worked out in [[the learning science of exposure -> anxiety/4.3]].

### The hippocampus: damage or vulnerability?
The [[hippocampus = the brain area that ties an event to its place and time]] tells you that this bang is a firecracker in Diwali week, not a bomb. In PTSD it is smaller **on average**, and context is coded poorly. So fear spreads to safe places.

Did trauma shrink it, or was it small before? One famous study compared Vietnam veterans with their identical twins who had stayed at home. The twins of men with PTSD had **smaller hippocampi too**, though they had never seen combat. This suggests a **vulnerability that was there before**. Animal work shows that long stress can also harm hippocampal cells, so both may be true.

"On average" is important. The groups overlap widely, and no scan can diagnose PTSD in one person.

:::widget link
{"figure":"hippocampus","title":"Inside the hippocampus","note":"This is the area that supplies place and time. In PTSD it is a little smaller on average."}
:::

### The circuit in one picture
Tap each area, and say what it does in health and what is different in PTSD.

:::widget brainmap
{"title": "The PTSD circuit", "focus": ["amygdala", "prefrontal", "hippocampus", "hypothalamus"], "notes": {"amygdala": "Hyperresponsive to threat cues, even when they are not consciously seen.", "prefrontal": "Ventromedial prefrontal and rostral cingulate cortex under-active: weak recall of extinction, weak brake on the amygdala.", "hippocampus": "Smaller on average; poor coding of context, so fear spreads to safe settings. May be a pre-existing vulnerability.", "hypothalamus": "HPA axis: often normal or low cortisol with enhanced negative feedback; raised CRH."}}
:::

Here is Sakina once more, now in this language. Smoke reaches the amygdala. The hippocampus fails to add, "This is a kitchen in 2026." The vmPFC fails to add, "Smoke has been safe a thousand times." The insula reports a pounding heart. All she knows is that it is happening again.

### Noradrenaline: loud and lasting
[[Noradrenaline = the brain and body chemical of alertness and alarm]] is raised in PTSD. It drives startle, poor sleep and hyperarousal.

It also writes the memory. During the trauma it acts on [[beta receptors = one of the landing sites for noradrenaline and adrenaline]] in the amygdala and strengthens [[consolidation = the hours in which a new memory becomes stable]]. In laboratory studies a beta blocker, given around the time of learning, weakens the extra strength of emotional memories. Yohimbine, a substance that raises noradrenaline, can provoke flashbacks in some people with PTSD.

Hence two treatment ideas that you will meet in 4.2: propranolol to weaken the memory, and prazosin to quieten the night.

### Cortisol: a surprise
You would expect high cortisol in a stress disorder. In melancholic depression it is high. In PTSD the level at rest is often **normal or low**.

The [[HPA axis = the hormone chain from hypothalamus to pituitary to adrenal glands that releases cortisol]] has a brake: cortisol switches off its own release. In PTSD this **negative feedback is stronger than usual**. Give a small dose of [[dexamethasone = an artificial steroid used to test how well cortisol switches itself off]], and cortisol falls further than in healthy people. Meanwhile [[CRH = the hypothalamic hormone that starts the cortisol chain]] tends to be raised in the spinal fluid. The findings vary between studies, so read them as a tendency.

:::widget compare
{"title": "Stress hormones: melancholic depression and PTSD", "a": {"label": "Melancholic depression", "points": ["Cortisol high", "CRH raised", "Negative feedback weak: dexamethasone fails to suppress cortisol", "The brake on the stress system is worn"], "summary": "Depression: an overdriven axis with a weak brake."}, "b": {"label": "PTSD", "points": ["Cortisol normal or low at baseline", "CRH in spinal fluid raised", "Negative feedback strong: dexamethasone suppresses cortisol more than usual", "Noradrenaline high, driving startle and vivid memory"], "summary": "PTSD: a sensitised axis with an over-tight brake, plus a loud noradrenaline alarm."}, "caption": "Both conditions involve the stress system, but in opposite directions at the cortisol end. This is one reason they are treated as distinct disorders despite their overlap."}
:::

### What low cortisol may mean
Follow the chain and stop at the feedback step.

:::widget flow
{"title": "The stress hormone chain", "layout": "chain", "nodes": [{"id": "hyp", "label": "Hypothalamus", "detail": "Releases CRH, often raised in PTSD."}, {"id": "pit", "label": "Pituitary", "detail": "Releases ACTH."}, {"id": "adr", "label": "Adrenal glands", "detail": "Release cortisol (and adrenaline)."}, {"id": "fb", "label": "Feedback", "detail": "Cortisol switches the system off; in PTSD this feedback is unusually strong, so cortisol can be low."}, {"id": "na", "label": "Noradrenaline unopposed", "detail": "Strong emotional memory encoding and hyperarousal."}]}
:::

Cortisol helps to **end** the stress response. If it shuts off too early, noradrenaline goes on writing the memory with nothing to hold it back. Some studies found that low cortisol soon after a trauma predicts later PTSD. This led to trials of [[hydrocortisone = cortisol given as a medicine]] in the first hours, with mixed results.

:::deeper How are the stress hormones wired?
The hypothalamus releases CRH. CRH makes the pituitary release ACTH. ACTH makes the adrenal glands release cortisol. Cortisol then acts back on the pituitary, the hypothalamus and the hippocampus, and the chain slows down. In the dexamethasone test an artificial steroid imitates this signal. In melancholic depression the chain does not listen well, so cortisol stays high. In PTSD it listens too well. The whole chain is drawn in [[the hormone axes in depth -> brain/4.3]].
:::

### Two memory systems and one flashback
**Dual representation theory** was proposed by Brewin. It says that an event is stored in two ways at once.

{compare}
| Feature | Sensory-bound memory | Contextual memory |
|---|---|---|
| Holds | Images, sounds, smells, body feelings | Time, place, order, meaning |
| Comes back | By itself, set off by cues | When you choose to recall it |
| Feels | As if it is now | As the past |

Normally the two are tied together. Under terror the first is written strongly and the second poorly. A flashback is the first without the second. Therapy ties them together again, so the picture gets a date. This is what the Ehlers and Clark model in 1.3 calls a poorly integrated memory.

### Too little control, or too much
Most people with PTSD show emotional [[undermodulation = too little control over emotion, so that it floods the person]]. The frontal brake is weak and the amygdala is loud.

A smaller group shows the opposite, [[overmodulation = too much control over emotion, so that feeling is shut off]]. The frontal areas press down so hard on the limbic system, the emotional parts of the brain, that feeling disappears. The person is numb, outside their body, in an unreal world. This is the **dissociative subtype**, linked to early and repeated trauma.

In a session the first patient cries and shakes. The second reports the assault like a weather forecast. The second is not less ill. That person has fallen below the window of tolerance.

:::widget sort
{"prompt": "Which mechanism does each finding support?", "buckets": ["Amygdala-prefrontal imbalance", "HPA axis changes", "Pre-existing vulnerability", "Overmodulation"], "items": [{"text": "Stronger cortisol suppression after dexamethasone", "bucket": 1}, {"text": "Unexposed identical twins of people with PTSD also have smaller hippocampi", "bucket": 2}, {"text": "Reduced vmPFC activity during recall of extinction", "bucket": 0}, {"text": "Excessive prefrontal inhibition with numbing and depersonalisation", "bucket": 3}, {"text": "Hyperresponsive amygdala to masked fearful faces", "bucket": 0}]}
:::

### Genes, and what they can and cannot say
About 30 to 40% of the difference between people in PTSD risk is linked to genes, by twin studies. This is [[heritability = how much of the difference between people in a group is linked to genes]]. It is not one person's risk.

A genome-wide study published in 2024, with more than a million participants, found **95 risk loci**. A [[risk locus = a spot in the DNA where one version is slightly more common in people with an illness]] adds very little by itself. The genes nearby are involved in stress response, synapses and immunity, and many are shared with depression.

No gene test can tell who will get PTSD. And without a trauma, no gene causes it.

:::recall
1. Describe the cortisol pattern typical of PTSD. || Normal or low baseline cortisol with enhanced negative feedback; raised CSF CRH.
2. What did the Vietnam twin study suggest about the hippocampus? || Smaller hippocampi may be a pre-existing vulnerability.
3. Contrast undermodulation and overmodulation. || Typical PTSD: under-inhibited amygdala. Dissociative subtype: excessive prefrontal inhibition of limbic regions.
4. How many loci did the 2024 PTSD GWAS identify? || 95.
:::

:::mcq
Q: Compared with melancholic depression, PTSD is more often associated with:
- High baseline cortisol and reduced negative feedback
- *Normal or low baseline cortisol and enhanced negative feedback
- No HPA changes at all, at rest or after a stressor
- Raised parathyroid hormone with high blood calcium
> Normal or low cortisol at rest with stronger feedback is the pattern linked with PTSD. High cortisol with reduced feedback is the pattern of melancholic depression. "No HPA changes at all" does not fit the findings. Raised parathyroid hormone is a different system, and points to a gland problem.
:::

## 4.2 Pharmacology at depth, and what failed [core][advanced]
Knowing the circuit, researchers have tried to treat it with medicines. This section weighs the results honestly. The list of failures is as useful as the list of successes, because patients are still given many of the medicines on it.

### What works, and how much
SSRIs and venlafaxine have the most evidence. Sertraline and paroxetine have US approval. Fluoxetine and venlafaxine have positive trials.

But how much do they help? We measure this with an [[effect size = the difference between two groups in a standard unit, so that studies can be compared]], where 0.2 is small, 0.5 medium and 0.8 large.

:::widget guess
{"prompt": "How large is the average benefit of SSRIs over placebo in PTSD, as a standardised effect size (0.2 small, 0.5 medium, 0.8 large)?", "min": 0, "max": 1.5, "step": 0.05, "unit": "effect size", "answer": [0.2, 0.4], "reveal": "Small to modest: around 0.2 to 0.4. Trauma-focused psychological therapies show larger effects, which is why they come first."}
:::

Small does not mean useless. For some people the medicine is what makes therapy possible. It does mean that a tablet alone, with no offer of therapy, is second best. More on reading these numbers is in [[effect sizes, placebo and blinding -> frontiers/1.2]].

### Good ideas that failed
Each of these made sense on paper. Read the reason, then the result.

{rows}
| Approach | What the trials found |
|---|---|
| Risperidone added to an SSRI in long-lasting military PTSD | A large trial showed no meaningful benefit |
| Prazosin for nightmares | Small early trials were positive. A large trial in veterans in 2018 found no benefit over placebo |
| Benzodiazepines | No benefit for the core symptoms, and linked with worse outcomes |
| Propranolol after trauma, to prevent PTSD | Inconsistent |
| Hydrocortisone after trauma, to prevent PTSD | Mixed. Not routine care |
| Brexpiprazole with sertraline | The FDA, the US medicines regulator, did not approve it. It sent a complete response letter in September 2025 |

A [[complete response letter = a letter in which the US regulator says it will not approve a medicine in its present form]] is not a ban. It says that the evidence was not enough.

### Prazosin: a story worth knowing
At night noradrenaline should fall. In PTSD it stays high, and sleep is full of alarms. Prazosin blocks the [[alpha-1 receptor = a landing site for noradrenaline in blood vessels and brain]], so the signal does not get through.

:::widget receptor
{"receptor": "alpha-1", "title": "Prazosin at the alpha-1 receptor", "caption": "Prazosin is an antagonist at alpha-1 adrenergic receptors, blocking noradrenaline's effect on arousal during sleep; this is the rationale for its use in trauma nightmares, though trial results are mixed."}
:::

Small trials were promising, and it was widely prescribed. Then the large trial found no benefit. Why? Perhaps the early trials were too small to trust. Perhaps the large one left out the most unstable patients, who might have gained the most. Both ideas are reasonable, and neither is proven. So prazosin is still **used selectively**, with an honest explanation.

### Giving prazosin safely
The same receptor sits in blood vessels, and that is where the danger lies. Follow the tablet and stop at the blood.

:::widget journey
{"drug": "prazosin", "target": "alpha-1 adrenergic receptors in the brain and blood vessels", "routes": ["oral"], "notes": {"blood": "Also acts on blood vessels, so the first dose can drop blood pressure and cause fainting.", "target": "Blocks noradrenaline's arousing effect during sleep."}, "caption": "Why prazosin is started at 1 mg at night and raised slowly."}
:::

:::safety Prazosin
Start with 1 mg at night, taken in bed, and raise it slowly. Check the blood pressure lying and standing. Avoid it in people with low blood pressure, and take care with other medicines that lower it, including sildenafil. After a gap of some days, start again from 1 mg, because the first-dose fall can return.
:::

### Why a calming tablet can slow recovery
This is a favourite viva question, and a real conversation with patients. Try your own answer first.

:::widget reveal
{"prompt": "Why might a benzodiazepine taken just after exposure therapy sessions slow recovery from PTSD?", "answer": "Recovery depends on new learning: that the memory can be held without danger and that reminders are safe now. Benzodiazepines can impair memory consolidation and extinction learning, and act as a safety signal, so the person may credit the tablet rather than their own experience for coping."}
:::

So if a patient already takes a benzodiazepine, therapy need not wait until it has stopped. Plan a slow reduction with the person, and ask them not to take a dose just before or after a session.

### Treating what comes with it
Most people with PTSD have something else as well.

- **Depression.** An SSRI can cover both. First ask about past mania, because an antidepressant alone can worsen bipolar disorder.
- **Alcohol.** Treat both together. Naltrexone or acamprosate can be given beside trauma-focused therapy. Combined programmes exist, and complete abstinence is not always needed before trauma work begins. If someone drinks heavily every day, plan the withdrawal safely first, as in [[alcohol withdrawal -> substance/2.3]].
- **Voices or suspicion.** Voices that speak of the trauma can be part of PTSD or dissociation, and are not always schizophrenia. A low-dose antipsychotic may help when psychotic features are clear.
- **The body.** Years of high alarm, poor sleep, smoking and alcohol raise the risk of heart disease, diabetes and long-lasting pain. Check blood pressure, weight and sugar.

### Can PTSD be prevented?
What can be offered in the first weeks? Debriefing for all: no benefit, possible harm. Psychological first aid: recommended because it is humane and safe, although trials are few. Medicines: unproven.

One thing does work. **Trauma-focused CBT for people who already have acute stress disorder** or severe early symptoms lowers the number who later have PTSD. So the best plan is stepped: support everyone, watch, and treat early those who are clearly unwell.

:::recall
1. Which two SSRIs have US approval for PTSD? || Sertraline and paroxetine.
2. What did the large 2018 prazosin trial find? || No benefit over placebo for nightmares in veterans.
3. What happened to brexpiprazole plus sertraline for PTSD? || The FDA issued a complete response letter in 2025.
:::

:::mcq
Q: Which statement is best supported by evidence?
- Risperidone augmentation is highly effective in chronic PTSD
- *Trauma-focused therapy outperforms medicines on average
- Benzodiazepines prevent PTSD
- Prazosin has consistently strong evidence
> On average, trauma-focused therapy gives larger benefits than medicines. Adding risperidone gave no meaningful benefit in a large trial of long-lasting PTSD. Benzodiazepines do not prevent PTSD. Prazosin's evidence is mixed, because a large trial was negative.
:::

## 4.3 ICD-11, HiTOP and RDoC [core][advanced]
You learned the DSM-5-TR rules in Part I. Other maps draw the borders differently. This is not a detail. The same woman can have PTSD in one manual and not in the other.

### ICD-11 draws PTSD smaller
ICD-11 asks: what is special to PTSD, and not shared with depression or anxiety? It keeps **three core elements**, and all three must be present.

1. **Re-experiencing in the present.** Vivid memories, flashbacks or nightmares, with strong feelings or body sensations. The past must feel as if it is here.
2. **Avoidance** of reminders.
3. **A persistent sense of current threat**, seen as hypervigilance or exaggerated startle.

The symptoms last at least several weeks and disturb life. Guilt, loss of interest, amnesia and recklessness are not part of it. Check that you can tell the two lists apart.

:::widget sort
{"prompt": "Is each a core part of ICD-11 PTSD?", "buckets": ["Core ICD-11 PTSD", "Not part of ICD-11 PTSD"], "items": [{"text": "Flashbacks felt as happening now", "bucket": 0}, {"text": "Avoiding reminders", "bucket": 0}, {"text": "Hypervigilance or exaggerated startle", "bucket": 0, "why": "The persistent sense of current threat."}, {"text": "Inability to remember an important aspect of the trauma", "bucket": 1}, {"text": "Loss of interest in activities", "bucket": 1, "why": "In DSM cluster D, not ICD-11 PTSD."}, {"text": "Reckless behaviour", "bucket": 1}]}
:::

### Side by side with DSM-5-TR
:::widget compare
{"title": "PTSD in DSM-5-TR and ICD-11", "a": {"label": "DSM-5-TR", "points": ["20 symptoms in four clusters", "Includes negative thinking and mood (cluster D)", "Duration more than 1 month", "Dissociative subtype", "No complex PTSD"], "summary": "DSM-5-TR: broad, with mood and cognition symptoms included."}, "b": {"label": "ICD-11", "points": ["Three core elements only", "Re-experiencing in the present, avoidance, sense of current threat", "Mood and cognition symptoms left out", "Complex PTSD is a separate sibling diagnosis", "Acute stress reaction counted as a normal response"], "summary": "ICD-11: narrow core, with complex PTSD alongside."}, "caption": "The two systems pick out overlapping but different groups of people, so check which one a study used before comparing rates."}
:::

Which is better? The narrow version overlaps less with depression and is quicker to use. The broad version catches people whose main problem is guilt or numbness. Neither is the truth about nature. Each is a tool, made for a purpose.

### Its neighbours in ICD-11
Four neighbours differ from DSM-5-TR as well.

{rows}
| Condition | In ICD-11 |
|---|---|
| Complex PTSD | A separate diagnosis beside PTSD. A person gets one or the other, not both |
| Prolonged grief disorder | At least 6 months after the death, beyond cultural and religious norms. Longing or preoccupation, with intense emotional pain |
| Adjustment disorder | Preoccupation with the stressor and failure to adapt. Usually starts within a month and settles within 6 months |
| Acute stress reaction | A normal reaction, not a disorder. It usually begins to ease within days |

So a man who is dazed for three days after a blast has no disorder in ICD-11. He still deserves help. ICD-11 lists his reaction so that he can be given care without being called ill.

### Why the difference matters to you
Suppose one study says that 8 in 100 flood survivors have PTSD, and another says 14 in 100. Before you wonder what went wrong in the second village, look at which manual was used.

The two systems find overlapping but **different** people. Some meet DSM-5-TR and not ICD-11, and some the reverse. So write the system in your case sheet: "PTSD (DSM-5-TR)". In India this has a practical side, because government statistics use the ICD, while many books and trials use the DSM.

### HiTOP: PTSD as a neighbour of depression
[[HiTOP = a map of mental problems by how symptoms go together, instead of by separate diagnoses]] places PTSD in the **internalising spectrum**, the family of problems that are felt inside. Within it, PTSD sits in the **distress** group, near depression and generalised anxiety. Its re-living and avoidance also lean towards the **fear** group, near the phobias. Dissociation may be a dimension of its own.

What does this give the clinician? It predicts what you see daily: PTSD rarely comes alone, and depression is its most frequent companion. The map is explained in [[HiTOP and RDoC -> frontiers/3.3]].

### RDoC: from diagnosis to systems
[[RDoC = a research plan that studies basic systems such as threat or memory across all diagnoses]] does not ask who has PTSD. It asks which systems are disturbed.

- **Negative valence systems**: acute threat and sustained threat.
- **Arousal and regulatory systems**: sleep and alertness.
- **Cognitive systems**: memory and control of attention.

A researcher might measure [[fear-potentiated startle = a stronger startle while a person expects something bad]], or extinction recall, in anyone who has met trauma, whatever the diagnosis. One day this may tell us which patient needs which therapy. Today it is a tool for research, not for the clinic.

:::recall
1. Name the three core elements of ICD-11 PTSD. || Re-experiencing in the present; avoidance; persistent sense of current threat.
2. What is the ICD-11 time rule for prolonged grief disorder? || At least 6 months after the loss.
3. Where does HiTOP place PTSD? || Internalising spectrum, distress subfactor.
:::

:::mcq
Q: Compared with DSM-5-TR, ICD-11 PTSD:
- Adds more mood symptoms, so that more people meet the criteria for it
- *Is narrower, focusing on re-experiencing, avoidance and sense of current threat
- Requires 6 months of symptoms, with at least one from every cluster
- Includes complex PTSD within it, as the most severe of three grades
> ICD-11 PTSD is narrower, with re-experiencing, avoidance and a sense of current threat. It does not add mood symptoms. It leaves them out. It asks for at least several weeks, not 6 months. Complex PTSD is not inside it, but stands beside it as a separate diagnosis.
:::

## 4.4 Frontiers, and trauma in India [core][advanced]
Two questions remain. What is new, and can it be trusted? And how do we bring what already works to a country with many survivors and few therapists? The second question will matter more to most of your patients.

### New treatments as of December 2026
Read the second column with one question in mind: would you offer this tomorrow?

{rows}
| Treatment | Where it stands |
|---|---|
| MDMA-assisted therapy | Two large trials were positive. Not approved by the FDA. Not legal in India |
| Psilocybin | Small early studies only. The application that the FDA accepted in December 2026 is for depression |
| Ketamine | Repeated infusions gave quick relief in one trial, and other results are mixed. The effect fades. Not standard care |
| Stellate ganglion block | An injection of local anaesthetic in the neck. One trial against a sham injection was positive, others were mixed |
| Massed therapy | Exposure or CPT given daily for 1 to 3 weeks. Results like weekly therapy, with fewer dropouts |
| Digital therapy | Guided online trauma-focused CBT works for mild to moderate PTSD |

Look at the last two rows. The most useful news is not a new drug. It is a better way of delivering a therapy we already have. Written exposure therapy, five sessions, belongs here too.

### MDMA: why large effects were not enough
[[MDMA = the drug known as ecstasy, which raises serotonin and lowers fear for some hours]] was given two or three times, inside a long course of therapy. Two Phase 3 trials showed large improvements. In August 2024 the FDA still **declined** approval and asked for a further trial. Why?

:::widget reveal
{"prompt": "MDMA-assisted therapy produced large effects in trials. Why did the FDA still decline approval in 2024?", "answer": "Concerns included functional unblinding (most participants knew whether they had received MDMA, so expectations could drive results), incomplete data on adverse events such as abuse potential and cardiovascular effects, questions about therapist conduct in the trials, and how the therapy component would be standardised. Large effects do not settle these design problems, which is why a further trial or stronger data were requested."}
:::

[[Functional unblinding = people in a trial can feel whether they got the real drug, so the blinding fails]] is the key idea. If you know that you got the famous drug, hope alone can move your score.

### The story so far
In August 2026 the developer, once called Lykos and now Resilient Pharmaceuticals, was reported to have resubmitted its application. By November 2026 no decision had been announced.

:::widget timeline
{"prompt": "Order the steps in the story of MDMA-assisted therapy for PTSD so far.", "events": [{"label": "Small early trials report large benefit"}, {"label": "Two Phase 3 trials report positive results"}, {"label": "The developer applies to the FDA for approval"}, {"label": "The FDA declines approval and asks for a further trial"}, {"label": "The developer is reported to have resubmitted its application"}], "why": "Positive trials were not enough: blinding, safety data and how the therapy was delivered all came under question. This is a useful model of how evidence is judged before a treatment reaches patients."}
:::

If a patient asks, be honest and kind: "It is being studied. It is not approved, and it is not legal here. MDMA bought on the street is a different thing. It can be impure, and it is dangerous with some antidepressants. There is a treatment that works, and we can begin it now." The wider story is in [[psychedelic-assisted therapy -> frontiers/2.2]].

### Violence at home, and against children
India's National Family Health Survey of 2019 to 2021 asked women aged 18 to 49 about this. **Nearly 3 in 10** ever-married women had met physical or sexual violence from their husband. Most never seek help.

So it will come to your clinic under other names: headache, weakness, "tension", poor sleep. Ask every woman, alone and in private. If she says yes, believe her, ask about safety today, and offer the options without pushing her to leave. Leaving can be the most dangerous time, and needs a plan.

Child sexual abuse is badly under-reported. The POCSO Act of 2012 makes reporting mandatory for anyone who knows of it, and that includes you.

### Disasters, roads and caste
- **Disasters and conflict.** Cyclones, floods, earthquakes, landslides, communal violence and long conflict touch millions. In some places the danger is not over. Then being on guard is partly wise, and not only a symptom.
- **Road accidents.** India has among the highest numbers of road deaths in the world. Survivors and families fill the orthopaedic wards, and hardly anyone asks about nightmares.
- **Caste and discrimination.** Repeated humiliation and violence because of caste, religion, gender identity or sexuality can shape trauma, and also the trust in a clinic. A person who has been insulted at counters all her life watches your face as you read her surname.

### How distress is spoken
Many people will not say "I have flashbacks". They say, "Ghabrahat hoti hai" (I feel a frightened restlessness), "Dil doobta hai" (my heart sinks), or speak of heat, weakness, [[nazar = the evil eye, believed to bring harm through envy or a look]] or a spirit. Trauma may also show as [[trance and possession -> more-disorders/2.6]].

Two mistakes are possible. One is to miss PTSD behind the headache. The other is to call a shared custom an illness. Ask, "What do you think caused this? What do people in your family call it?" Then ask about the event, the sleep and the reminders.

### Task-sharing: when there are few specialists
[[Task-sharing = training and supervising non-specialists to give simple, proven treatments]] is the realistic answer to the gap. Trained lay counsellors can give PM+, a short problem-solving programme of the World Health Organization, and narrative exposure therapy. The word **supervised** carries the weight. A two-day training without supervision is not task-sharing.

After a disaster, help is built in layers. Everyone needs the base. Only a few need the top.

:::widget layers
{"title": "A stepped disaster mental health response", "shape": "pyramid", "layers": [{"label": "Specialist care", "detail": "Psychiatrist for complex cases, severe depression, psychosis, suicidality."}, {"label": "Focused psychological help", "detail": "Brief trauma-focused therapies by trained, supervised workers for persisting problems."}, {"label": "Community and family support", "detail": "PFA, reuniting families, restoring schools and livelihoods."}, {"label": "Basic services and security", "detail": "Safety, shelter, food, water, health care."}], "caption": "Everyone needs the base; only a minority need the top."}
:::

### Plan it for a district
You are asked to advise after a cyclone. Use all you have learned: most people recover, early mass therapy wastes the scarce specialists, and the few who stay ill must be found.

:::widget decide
{"scene": "A district hospital in Odisha after a cyclone has one psychiatrist and two counsellors for 200,000 affected people. Officials ask you to 'screen everyone and give them therapy'.", "ask": "Which plan is best?", "choices": [{"label": "Screen everyone in the first week and start trauma therapy for all who score high", "verdict": "harm", "outcome": "Many early high scorers would have recovered naturally; the team is overwhelmed and people with severe needs wait.", "why": "Early distress is common and often transient; blanket early therapy wastes scarce resources and may not help."}, {"label": "Organise PFA and practical support through community workers now; restore schools, livelihoods and routines; train local workers to identify people with persistent or severe distress after the first month; refer them for brief trauma-focused therapy and the psychiatrist for complex cases", "verdict": "best", "outcome": "Most people recover with support. Those with ongoing PTSD, depression or suicidal thoughts are identified and treated.", "why": "A stepped, community-based approach matches resources to need and follows the evidence."}, {"label": "Prescribe sleeping tablets to all who report poor sleep", "verdict": "harm", "outcome": "Benzodiazepine dependence rises; PTSD is not treated.", "why": "Mass sedation is not evidence-based and can harm."}]}
:::

Two more things belong in a good plan. People with an existing mental illness need their medicines from the first day. And the helpers themselves need rest and supervision, because many of them lost their homes too.

:::recall
1. What was the FDA's 2024 decision on MDMA-assisted therapy, and what happened in 2026? || It declined approval and asked for more data; in August 2026 the developer was reported to have resubmitted, with no decision announced.
2. What proportion of ever-married Indian women report spousal physical or sexual violence in NFHS-5? || Nearly 3 in 10.
3. Name two brief therapies suited to low-resource settings. || Written exposure therapy; narrative exposure therapy (also PM+).
:::

:::mcq
Q: The main methodological concern raised about MDMA-assisted therapy trials was:
- Too many participants from too many countries
- *Functional unblinding and incomplete safety data
- No outcome measures beyond the therapist's opinion
- Use of placebo in people who were severely ill
> Most participants could tell whether they had received MDMA, and the safety data were incomplete. Too many participants was not the problem. The trials did have outcome measures. The use of a placebo is a strength of a trial, but here it could not hide who got the drug.
:::
`;
