/* Module · OCD and related disorders, Parts 0 and I (Starting level, OCD). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part 0 · Starting: OCD in plain words

## 0.1 Everyone has strange thoughts [core][starting]
You hold a friend's baby and think, "What if I dropped her?" You sit in a temple and a rude word pops into your mind. You did not choose these thoughts, and you did not like them.

They are [[intrusive thoughts = unwanted thoughts, images or urges that arrive uninvited]]. They are not wishes, and they are not plans. They are the brain's random noise, and they often land on what we care about most.

### How common these thoughts are
Most people have such thoughts and never tell anyone. Guess how many.

:::widget guess
{"prompt": "In a study of university students across 13 countries, out of every 100 people, how many reported having had at least one unwanted intrusive thought in the previous three months?", "min": 0, "max": 100, "unit": "in 100", "answer": [90, 97], "reveal": "About 94 in 100. Thoughts about harm, sex, religion, dirt or accidents are almost universal, and their content is much like the content of clinical obsessions. What makes OCD different is not having the thoughts, but how a person reacts to them."}
:::

This one fact is worth telling every person who comes with OCD. Many have carried a thought for years, believing that nobody else could think such a thing. Hearing "over 9 in 10 people have these" is often the first relief they get.

### Why some thoughts get stuck
Most people notice a strange thought, think "that was odd", and move on. With nothing to hold it, the thought fades.

A person who goes on to develop OCD gives the thought a meaning:

- "Having this thought means I am a bad person."
- "If I think it, it might happen."
- "I must get rid of it, or something terrible will happen, and it will be my fault."

Now the thought feels dangerous, so the mind keeps watch for it. A mind on watch finds the thought again and again. Try not to think of a white elephant for ten seconds, and you will see how this works.

:::analogy A spam email
Most people see a spam email, know it is junk, and delete it unopened. In OCD the person opens every one, reads it with care, worries that it is real, and asks friends for advice. The inbox fills with more spam.
:::

### The same thought on two paths
Follow one thought down both paths. The thought at the top is the same. Only the reaction differs.

:::widget flow
{"title": "Two paths for the same thought", "layout": "tree", "nodes": [{"id": "thought", "label": "Intrusive thought", "detail": "\"What if I pushed someone off the platform?\""}, {"id": "ignore", "label": "\"That's a weird thought\"", "detail": "Noticed and let go.", "parent": "thought"}, {"id": "fade", "label": "Thought fades", "detail": "It has no special meaning, so it passes.", "parent": "ignore"}, {"id": "meaning", "label": "\"Having this thought means I'm dangerous\"", "detail": "The thought is given meaning and importance.", "parent": "thought"}, {"id": "fight", "label": "Fighting the thought", "detail": "Pushing it away, checking, praying to cancel it.", "parent": "meaning"}, {"id": "stick", "label": "Thought returns more often", "detail": "Suppression and rituals make it stick.", "parent": "fight"}]}
:::

The left path costs nothing. The right path takes effort, and all that effort feeds the thought.

### Which reactions make it stick
Pushing a thought away, praying to cancel it, and asking others "Am I a good person?" have one thing in common. Each treats the thought as if it mattered. Sort these reactions.

:::widget sort
{"prompt": "Is each reaction to an intrusive thought more likely to let it fade, or make it stick?", "buckets": ["Lets it fade", "Makes it stick"], "items": [{"text": "\"That's a weird thought. Anyway...\"", "bucket": 0}, {"text": "\"Only a terrible person would think that. I must be evil.\"", "bucket": 1}, {"text": "Praying ten times to cancel the thought", "bucket": 1, "why": "A ritual to 'undo' the thought teaches the brain the thought was dangerous."}, {"text": "Noticing the thought and carrying on with what you were doing", "bucket": 0}, {"text": "Asking your mother again and again, 'Am I a good person?'", "bucket": 1}, {"text": "Trying hard never to think it again", "bucket": 1, "why": "Suppressing a thought tends to bring it back more often."}]}
:::

So the helpful reaction is a quiet one. Notice the thought, call it "just an intrusive thought", and go on with what you were doing.

### When a thought is not just noise
An intrusive thought of harm horrifies the person, and they do everything to prevent it. That horror shows that the thought goes against their values. The word for this is [[ego-dystonic = felt as foreign, unwanted and against one's own values]].

:::safety A wish to die is different
Someone who says "I want to die", feels hopeless, or is making a plan is not describing an intrusive thought. The same is true of someone who wants to hurt another person. Stay with them and get help now. Learn [[how to ask about suicide -> suicide/0.4]] first, and if you are unsure which it is, ask and tell a senior.
:::

A person can have both OCD and a wish to die. So ask, even when the thoughts sound like OCD.

:::recall
1. What is an intrusive thought? || An unwanted thought, image or urge that arrives uninvited; not a wish or plan.
2. Roughly how common are intrusive thoughts? || Almost universal: over 9 in 10 people report them.
3. What turns an ordinary intrusive thought into a problem? || The meaning given to it (bad, dangerous, my fault) and the efforts to get rid of it.
:::

:::mcq
Q: Sunil, a loving new father, has a sudden image of hurting his baby. He is horrified. What is the most accurate statement?
- He secretly wants to hurt the baby, perhaps because he is jealous of the time it takes from his wife
- He is dangerous and should be kept away from the baby until a doctor has said that he is safe
- *Unwanted harm thoughts are common and do not show intent; his horror shows the thought goes against his values
- He has schizophrenia, since a sudden image that he did not call up must have come from outside him
> A loving father can have such an image, as most new parents do. His horror shows it goes against his values. "He secretly wants to hurt the baby" is wrong, because an intrusive thought is not a wish. "He is dangerous and should be kept away" is wrong, because these thoughts are not a sign of intent. "He has schizophrenia" is wrong: he knows the image is his own and unwanted, and there are no voices or false beliefs.
:::

## 0.2 What OCD is [core][starting]
You have seen how an ordinary thought can get stuck. When the stuck thoughts and the efforts to undo them take over the day, we call it **obsessive-compulsive disorder (OCD)**.

It has two parts:

- [[Obsessions = thoughts, images or urges that keep coming back, are unwanted, and bring strong distress]] are the thoughts that will not leave. They bring fear, disgust, or a feeling that something is "not right".
- [[Compulsions = things a person feels driven to do, in action or in the head, to lower distress or prevent harm]] are what the person does about them. Washing, checking, counting, repeating, praying in a fixed way, and asking to be reassured are common ones.

An obsession is something that **comes to** the person. A compulsion is something the person **does**. A compulsion is also called a ritual.

### The OCD cycle
The two parts drive each other round in a circle. Follow it in one person.

:::widget flow
{"title": "The OCD cycle", "layout": "cycle", "nodes": [{"id": "obs", "label": "Obsession", "detail": "\"My hands are contaminated; my family could get ill.\""}, {"id": "anx", "label": "Anxiety or disgust", "detail": "Distress rises sharply."}, {"id": "comp", "label": "Compulsion", "detail": "Washing in a fixed way for 20 minutes."}, {"id": "relief", "label": "Short relief", "detail": "Distress falls for a while."}, {"id": "learn", "label": "The brain learns", "detail": "\"Washing was needed.\" The next obsession comes back stronger."}], "caption": "Exposure and response prevention breaks the loop between anxiety and compulsion."}
:::

1. **Obsession**: "My hands are contaminated. I might make my family ill."
2. **Anxiety**: strong fear and disgust.
3. **Compulsion**: she washes for 20 minutes in a fixed way.
4. **Relief**: the anxiety falls for a while.
5. **The brain learns**: "Washing saved us." So the next obsession comes back stronger.

### Why relief is the trap
Relief feels like proof that washing worked. In truth nothing bad was going to happen, but she never finds that out. She only learns that washing stops the fear.

When an act grows stronger because it takes something bad away, we call it [[negative reinforcement = an act becomes more likely because it removes something unpleasant]]. It is the same rule by which [[we learn from consequences -> learning-memory/1.3]]. In the picture, give in to the urge a few times. Then stay with the fear instead, and watch what happens to the urge.

:::widget conditioning
{"kind": "relief", "cue": "touching a door handle", "event": "fear of germs", "response": "washing hands", "title": "Why the compulsion gets stronger", "caption": "Each wash takes the fear away, so the next wash becomes more likely. When the person stays with the fear and does not wash, it falls by itself, and the urge weakens. Treatment uses exactly this."}
:::

### Liking order is not OCD
People say "I'm so OCD" when they like a tidy desk. Compare two people.

:::example Two people, two meanings
**Divya**, 24, from Pune, likes a neat desk and is slightly annoyed by a crooked pen. She enjoys her neatness and it costs her nothing. This is not OCD.

**Imtiaz**, 31, from Srinagar, washes for four hours a day after touching anything "unclean". His hands crack and bleed, and he has lost his job. He knows the washing makes no sense, but he cannot stop. This is OCD.
:::

Three questions separate them. Is it wanted? How much time does it take? What does it cost? Divya would answer "yes, little, nothing". Imtiaz would answer "no, hours, my job".

:::trap "I'm so OCD"
Real OCD is distressing and disabling. Using the word for neatness can make people with OCD feel unseen, and can stop them asking for help.
:::

### Why reassurance does not help
"Did I lock the door?" "Yes, you did." It is a kind answer, and it feels helpful. But it brings quick relief, just as a ritual does. So asking becomes another compulsion, called [[reassurance-seeking = asking others again and again to be told that everything is all right]]. Decide what you would do for Shalini.

:::widget decide
{"scene": "Your hostel roommate Shalini, 20, checks that the door is locked twenty times before sleeping and is late for every class because she goes back to check the gas. She asks you, 'Can you just tell me it's locked? Then I can sleep.'", "ask": "What is the most helpful way to respond over time?", "choices": [{"label": "Always reassure her: 'Yes, it's locked, I checked.'", "verdict": "ok", "outcome": "She sleeps that night. Within a month she asks you five times a night, and you both lose sleep.", "why": "Reassurance is kind but works like a compulsion. It brings brief relief and makes the need grow."}, {"label": "Mock her: 'Stop being so mental.'", "verdict": "harm", "outcome": "She feels ashamed and hides her checking. The problem gets worse in secret.", "why": "Shame makes people hide OCD and delays help."}, {"label": "Tell her you care, that the checking seems to be taking over, and encourage her to see the college counsellor; later, with her agreement, gently reduce how much reassurance you give", "verdict": "best", "outcome": "She sees a psychologist and starts treatment. Together you agree a plan to stop answering 'is it locked?' questions.", "why": "Caring support plus professional help, and slowly reducing reassurance, helps break the cycle."}]}
:::

You can be warm without answering the question: "I can see this is hard. I am here with you."

:::recall
1. Define obsessions and compulsions in plain words. || Obsessions: unwanted, repeated, distressing thoughts or images. Compulsions: actions or mental acts done to reduce the distress or prevent harm.
2. Describe the OCD cycle. || Obsession, anxiety, compulsion, relief; relief reinforces the compulsion and the obsession returns.
3. Why does reassurance often make OCD worse? || It works like a compulsion: brief relief, then a stronger need.
:::

:::mcq
Q: Which most suggests OCD rather than a neat personality?
- Enjoying a tidy room so much that she cleans it before she sits down to study
- Making a to-do list every day and feeling pleased when all of it is done
- *Spending three hours a day redoing tasks until they feel "just right", while wishing she could stop
- Liking books arranged by colour and putting them back when a friend moves them
> Three hours a day, redoing tasks and wishing she could stop: time lost and unwanted rituals point to OCD. Enjoying a tidy room is a preference, because it is wanted. Making a to-do list every day is ordinary planning. Liking books arranged by colour is a taste that costs nothing.
:::

## 0.3 What OCD is about [core][starting]
The cycle is the same in everyone with OCD, but what it is about differs. OCD can attach to almost anything. It often picks what the person cares about most: a mother's children, a believer's faith, a careful worker's duties.

### The common themes
Read each row across: the fear, then the ritual that answers it.

{rows}
| Theme | Typical obsession | Typical compulsion |
|---|---|---|
| Contamination | Germs, dirt, body fluids, chemicals, "impurity" | Washing, cleaning, avoiding touch |
| Harm and checking | "Did I leave the gas on? Did I hit someone with my car?" | Checking, going back over the route, asking for reassurance |
| Symmetry and "just right" | Things must be even, in order, or feel complete | Arranging, counting, repeating until it feels right |
| Forbidden thoughts | Unwanted sexual, violent or blasphemous thoughts | Praying, cancelling the thought, confessing |
| Doubt and responsibility | "If something goes wrong it will be my fault" | Checking, confessing, seeking certainty |

Most people have more than one theme, and the theme can change over the years.

### Tell the themes apart
Look at what the person fears, not only at what they do. Two people may both check. One fears a fire, the other wants a feeling of "just right".

:::widget sort
{"prompt": "Which OCD theme is each example?", "buckets": ["Contamination", "Harm and checking", "Symmetry", "Forbidden thoughts"], "items": [{"text": "Re-bathes three times if she touches a shoe", "bucket": 0}, {"text": "Drives back along the road to make sure he didn't hit anyone", "bucket": 1}, {"text": "Must place her slippers exactly parallel, or she cannot sleep", "bucket": 2}, {"text": "Horrified by an image of shouting abuse at a deity, so prays silently to cancel it", "bucket": 3}, {"text": "Checks the stove knobs ten times before leaving", "bucket": 1}, {"text": "Washes vegetables with soap for an hour", "bucket": 0}]}
:::

### Rituals in the head
Meena sits quietly in class. Nobody can see that she is repeating a prayer ten times to cancel a "bad" thought. This is a [[mental ritual = a compulsion done silently in the mind, such as counting, praying or going over events]].

Other mental rituals are counting, replacing a "bad" word with a "good" one, and going over an event again and again. Some people seem to have "only obsessions" because their rituals are silent. So always ask:

- "When the thought comes, do you do anything in your head to make it go away?"

### What lies below the surface
Families notice the washing. They rarely see the rest. The picture shows how much stays hidden.

:::widget layers
{"title": "What you can see, and what you can't", "shape": "iceberg", "layers": [{"label": "Visible rituals", "detail": "Washing, checking, arranging, repeating actions."}, {"label": "Reassurance-seeking", "detail": "Asking others again and again; often noticed only by family."}, {"label": "Mental rituals", "detail": "Counting, praying, cancelling 'bad' thoughts, reviewing events."}, {"label": "Avoidance", "detail": "Quietly steering clear of people, places and objects."}, {"label": "The obsessions", "detail": "The unwanted thoughts and doubts that drive everything above."}], "caption": "Much of OCD sits below the surface, which is why direct, kind questions matter."}
:::

One hidden part is [[avoidance = staying away from people, places or things that could bring the fear]]. A man who fears hitting someone may simply stop driving. He looks calm, but OCD now decides where he goes.

### OCD in Indian settings
OCD borrows its content from the life around it. Three patterns are common here:

- **Purity and pollution.** A person feels "impure" after touching certain things, people or places, or during periods. Long baths and repeated washing of clothes follow.
- [[Religious scrupulosity = OCD about sin, morality or doing religious acts wrongly]]. The person fears a mistake in prayer or puja, or fears offending God. The act is repeated until it feels perfect.
- **Family involvement.** In a joint family, many people may be pulled into the rituals.

:::note Religion is not the problem
Faith brings most people comfort. In scrupulosity the person is tormented, repeats far more than the faith asks, and finds no peace in it. Religious leaders often see this clearly and can be good partners in treatment.
:::

:::recall
1. Name four common OCD themes. || Contamination, harm and checking, symmetry, forbidden thoughts (also doubt and responsibility).
2. What is a mental ritual? || A compulsion done in the mind: counting, praying, cancelling thoughts, reviewing.
3. What is religious scrupulosity? || OCD about religious or moral matters: fear of sin or mistakes in ritual, with excessive repetition.
:::

:::mcq
Q: Meena repeats a short prayer silently every time she has an unwanted blasphemous thought. Her prayer is best called:
- A delusion about sin
- *A mental compulsion
- Normal faith at work
- A hallucination
> She prays silently to cancel an unwanted thought, so the prayer is a compulsion in the mind. "A delusion" is wrong, because a delusion is a fixed false belief, not an act. "Normal faith" is wrong, because the prayer is driven by fear and brings no comfort. "A hallucination" is wrong, because she does not hear or see anything that is not there.
:::

## 0.4 How OCD pulls in the family [core][starting]
Reassurance needs two people, so OCD rarely stays inside one person. Out of love, and to keep the peace, the family starts to do part of the rituals. This is called [[family accommodation = family members joining in rituals, giving reassurance or helping the person avoid]].

### What accommodation looks like
It often starts small, with one kind answer. Then it grows:

- answering the same question again and again
- washing their own hands or changing clothes when asked
- waiting while the rituals finish, or doing tasks for the person
- avoiding certain words, places or objects
- buying extra soap and sanitiser

Nobody in the family has done anything wrong. They did what stops the distress tonight. Families do not cause OCD.

### Why it keeps OCD going
Accommodation works like a ritual done by two people. It brings calm now, so the person never learns that the fear would have passed. OCD adds one more rule, and the family grows tired, angry and guilty.

:::widget flow
{"title": "How accommodation feeds OCD", "layout": "cycle", "nodes": [{"id": "demand", "label": "Request or distress", "detail": "\"Change your clothes before you come in!\""}, {"id": "accom", "label": "Family accommodates", "detail": "To keep the peace, the family complies."}, {"id": "calm", "label": "Short-term calm", "detail": "The person feels relief; the family avoids a scene."}, {"id": "grow", "label": "OCD grows", "detail": "The rule becomes fixed and new rules are added."}, {"id": "burden", "label": "Family burden", "detail": "Exhaustion, anger, guilt, and more distress at the next refusal."}]}
:::

### Why a sudden stop backfires
If accommodation feeds OCD, should the family refuse everything from tomorrow? Decide for Rajeev's parents.

:::widget decide
{"scene": "Rajeev, 16, from Lucknow, insists that his parents change clothes and wash for 15 minutes when they come home, or he screams and cries. His mother, Sunita, now does this every evening 'to keep the peace'. His father has started staying late at work.", "ask": "What advice is most helpful for the parents?", "choices": [{"label": "Keep doing whatever stops the screaming", "verdict": "harm", "outcome": "Within months Rajeev demands that relatives wash too, and stops visitors coming at all.", "why": "Accommodation brings short-term peace but feeds OCD, which keeps expanding."}, {"label": "Refuse all of his demands from tomorrow, without telling him", "verdict": "harm", "outcome": "Rajeev panics, breaks things and refuses to eat. The family is in crisis.", "why": "Abrupt withdrawal of accommodation without a plan or support is frightening and can backfire."}, {"label": "Get Rajeev assessed for OCD; with the therapist, plan gradual, agreed reductions in accommodation alongside his treatment, explained kindly to him", "verdict": "best", "outcome": "With ERP and a step-by-step family plan, the washing demands fade over weeks, and the father comes home on time.", "why": "Treatment plus planned, supportive reduction of accommodation is what works."}]}
:::

A sudden stop takes away the only way the person knows to feel safe, before they have learned another. So the change is planned with them, step by step, alongside treatment.

### Asking the family about it
Relatives seldom call it accommodation. They say, "We just adjust a little." So ask about an ordinary day, without blame:

- "What do you do differently at home because of these fears?"
- "How many times a day does he ask you the same question?"
- "What happens if you say no?"
- "What has this cost you, in sleep, work or visitors?"

The answers show you two things: how large OCD has become, and how tired the family is. Both belong in your notes.

:::safety When a refusal ends in violence or threats
Some families are hit, or hear "I will die if you don't wash". Take both seriously. Ask in private who is unsafe at home, and ask the person about suicide. Tell a senior the same day.
:::

### What to say instead
Compare two families. Both love their child. Only one of them is helping OCD to stay.

:::widget compare
{"title": "Two ways a family can respond", "a": {"label": "Accommodating", "points": ["Answers 'Are you sure it is clean?' every time", "Washes the clothes again when asked", "Keeps 'dirty' visitors away from the house", "Waits an hour while the rituals finish"], "summary": "Done out of love, but each act gives relief and keeps the OCD cycle turning."}, "b": {"label": "Supportive", "points": ["Says 'I can see this is hard, and I know you can handle the doubt'", "Agrees a plan with the therapist to cut help with rituals step by step", "Keeps visits and family routines going", "Praises each step of facing a fear"], "summary": "Warm and firm: the family stays close but stops doing the compulsions for the person."}, "caption": "The change is planned with the person and the therapist, never sudden."}
:::

Support means standing beside the person, not beside the OCD. The supportive family does not argue about whether the germs are real. Arguing is only a longer kind of reassurance. They name the feeling, trust the person to bear it, and stay near.

The family needs care too. Ask who is most tired, and who can take over for an evening. A rested mother can say a kind "no" far more easily than an exhausted one.

:::recall
1. What is family accommodation? || Family members taking part in or allowing rituals and avoidance (reassuring, washing, waiting, avoiding).
2. Why does accommodation matter? || It brings short-term peace but keeps OCD going and exhausts the family.
:::

:::mcq
Q: Which is an example of family accommodation?
- Encouraging the person to see a therapist and going along for the first visit
- *Answering "Are you sure the door is locked?" twenty times a night
- Learning about OCD from a good book and from the therapist's family sessions
- Praising the person for resisting a ritual, even when it was only a small one
> Answering "Are you sure the door is locked?" twenty times a night is taking part in a reassurance ritual. "Encouraging the person to see a therapist" is support, because it leads to treatment. "Learning about OCD" helps the family understand and feeds no ritual. "Praising the person for resisting a ritual" strengthens the resisting, not the ritual.
:::

## 0.5 What helps, and the related problems [core][starting]
If relief after the ritual keeps OCD going, then the way out is to meet the fear and leave the ritual out. That is the main treatment, and it works well.

### Facing the fear without the ritual
The treatment is called [[exposure and response prevention = facing what triggers the obsession, on purpose, and not doing the ritual]], or **ERP**. It has two parts:

- **Exposure**: the person faces what sets off the obsession, on purpose.
- **Response prevention**: they do **not** do the ritual.

They stay, and find out that the fear falls by itself and that they can bear it. The disaster does not come. It is hard work, so it goes step by step, from easier to harder. Nobody is forced or surprised. Put Meera's steps in order.

:::widget timeline
{"prompt": "Meera fears contamination. Order her exposure steps from easiest to hardest.", "events": [{"label": "Touch a door handle at home, then wait without washing"}, {"label": "Touch the bathroom door handle and wait"}, {"label": "Touch shoes worn outside, then touch her face"}, {"label": "Sit on a bench at the bus stand and eat a snack without washing"}, {"label": "Touch a public toilet door and hold her niece's hand without washing"}], "why": "Each step is followed by response prevention: no washing, no wiping, no mental undoing. She moves up only when a step has become manageable. The last step tackles her core fear: harming someone she loves."}
:::

### Medicines and family work
Some antidepressants also reduce obsessions and compulsions. They are the [[SSRIs = medicines that keep more serotonin in the gap between nerve cells]] and an older medicine, [[clomipramine = an older antidepressant that acts strongly on serotonin]]. In OCD they take longer to work than in depression, and the dose often needs to be higher. A doctor chooses and adjusts them.

The third part is family work, to reduce accommodation in planned steps. ERP, a medicine, or both can be used, together with the family.

:::sounds What you can tell a worried family
"This is a known illness, and it has good treatment. It will take weeks, not days. We will need your help, and we will show you how."
:::

### What to expect from treatment
In trials, about half to two thirds of people who do ERP improve clearly. For a first SSRI at a good dose, it is about half. Most people keep some symptoms, but the rituals shrink from hours to minutes, and life opens up again.

Two things make treatment fail early. One is stopping a medicine after two or three weeks because "nothing happened". The other is talking about the fears for months without ever practising. If a first treatment does not help enough, there are [[clear next steps -> ocd/1.7]].

### Helping someone take the first step
Many people hide OCD for years, out of shame. How you respond to the first telling matters. If a friend or patient tells you:

- **Do not look shocked.** Say, "Thank you for telling me. Many people have thoughts like these."
- **Name it as an illness.** "This sounds like OCD. It can be treated."
- **Help with the next step.** Offer to go along to a psychologist or psychiatrist. A government hospital psychiatry unit is one place to start. Tele MANAS, on 14416, is a free national helpline.

### Four related problems
Four other conditions share the pattern "I repeat it and cannot stop". They are grouped with OCD, but each has its own driving force.

{compare}
| Condition | In plain words |
|---|---|
| [[Body dysmorphic disorder = constant worry about a flaw in one's looks that others hardly see]] | "Part of me is ugly." Others see little or nothing wrong |
| [[Hoarding disorder = great difficulty throwing things away, until rooms cannot be used]] | "I might need it." The home fills up |
| [[Trichotillomania = pulling out one's own hair again and again, with hair loss and failed attempts to stop]] | Pulls out own hair and cannot stop |
| [[Excoriation disorder = picking one's skin again and again, causing wounds, with failed attempts to stop]] | Picks at skin until it is wounded and cannot stop |

### Which problem is it?
Ask what the person is trying to do. Prevent harm? Hide a flaw? Keep things? Or is it an urge in the hand?

:::widget sort
{"prompt": "Which condition does each description suggest?", "buckets": ["OCD", "Body dysmorphic disorder", "Hoarding disorder", "Trichotillomania"], "items": [{"text": "Is sure her nose is hideous, checks it in every mirror and avoids photos", "bucket": 1}, {"text": "Cannot throw away old newspapers; his flat is full to the ceiling", "bucket": 2}, {"text": "Pulls hairs from his eyebrows when stressed, leaving bare patches", "bucket": 3}, {"text": "Washes for hours after touching door handles", "bucket": 0}, {"text": "Keeps every plastic bag 'in case it is useful', and the kitchen is unusable", "bucket": 2}]}
:::

:::safety Body dysmorphic disorder is not vanity
People with it have a high risk of suicidal thoughts. Never laugh it off. Ask how bad it gets, and ask about suicide.
:::

:::recall
1. What are the two parts of ERP? || Exposure to triggers, and response prevention (not doing the ritual).
2. Name the four related conditions. || Body dysmorphic disorder, hoarding disorder, trichotillomania, excoriation disorder.
:::

:::mcq
Q: In ERP for contamination OCD, a person would most likely:
- Wash hands more carefully, with a fixed number of steps
- *Touch a "dirty" door handle and not wash for a planned time
- Avoid door handles until the fear has come down by itself
- Talk only about childhood and how the fear first began
> Touching a "dirty" door handle and waiting without washing has both parts: exposure and response prevention. "Wash hands more carefully" is doing the ritual better, which feeds OCD. "Avoid door handles" keeps the fear alive, because nothing new is learned. "Talk only about childhood" does not face the trigger or stop the ritual.
:::

## 0.6 Level check · Starting [starting]
Twelve or more right out of fifteen (80%) opens the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: Intrusive unwanted thoughts are:
- Rare and a sign of illness in most people
- *Very common in the general population
- Always signs of hidden wishes in the person
- Only found in OCD and never in healthy people
> Over 9 in 10 people report them, so "very common" is right. "Rare and a sign of illness" is wrong for the same reason. "Always signs of hidden wishes" is wrong, because the thoughts go against what the person wants. "Only found in OCD" is wrong: OCD differs in the reaction, not in having the thought.

Q: What makes an intrusive thought turn into an obsession?
- Its exact content, such as harm, sex or religion
- *The meaning given to it and attempts to get rid of it
- How intelligent the person is and how much they read
- Watching too much TV, above all news about crime
> The meaning, such as "I must be evil", and the fight against the thought make it stick. "Its exact content" is wrong, because people without OCD have the same content. "How intelligent the person is" has no link with it. "Watching too much TV" does not cause obsessions.

Q: A compulsion is best defined as:
- A pleasurable habit that the person repeats many times a day and would miss if it stopped
- *An action or mental act the person feels driven to do to reduce distress or prevent harm
- A delusion that makes the person repeat an act because a voice or a power has ordered it
- A personality trait, such as being careful, that has been there since the school years
> A compulsion is something the person feels driven to do, by hand or in the mind, to lower distress or prevent harm. "A pleasurable habit" is wrong, because compulsions are not enjoyed. "A delusion" is a fixed false belief, not an act. "A personality trait" is a lasting style, not a ritual.

Q: In the OCD cycle, what keeps the compulsions going?
- Punishment by the family at home
- *The relief that follows each ritual
- Boredom in the long evenings
- Sleep loss over many weeks
> Relief after the ritual rewards it, so it is repeated. "Punishment" makes behaviour rarer, not stronger. "Boredom" does not drive the cycle; fear does. "Sleep loss" may make things harder, but it is not the engine.

Q: A person who says "I'm so OCD" about liking neat shelves, with no distress, most likely:
- Has severe OCD but hides the distress
- *Does not have OCD; this is a preference
- Has hoarding disorder in an early stage
- Has schizophrenia with odd interests
> There is no distress and nothing is lost, so it is a preference. "Has severe OCD" is wrong, because OCD is unwanted and disabling. "Has hoarding disorder" is about not being able to discard things. "Has schizophrenia" would need signs such as voices or delusions.

Q: Which is a mental ritual?
- Washing hands seven times after touching a coin
- Checking the stove seven times before going out
- *Silently counting to seven to cancel a "bad" thought
- Arranging books until they all feel "just right"
> Counting to seven to cancel a thought happens in the mind, so it is a mental ritual. "Washing hands", "Checking the stove" and "Arranging books" can all be rituals, but others can see them.

Q: Fear of being "impure" after touching certain objects, with hours of bathing, is an example of:
- Symmetry OCD
- *Contamination OCD
- Hoarding of objects
- Trichotillomania
> The fear is of being made impure, so the theme is contamination. "Symmetry OCD" is about evenness and order. "Hoarding" is about not discarding. "Trichotillomania" is hair pulling.

Q: Religious scrupulosity is:
- Being very religious, with prayers several times a day and strict fasts
- *OCD focused on fear of sin or ritual mistakes, with excessive repetition
- A delusion about God that is not shared by others of the same faith
- A personality disorder in which rules matter more than people do
> Fear of sin or of mistakes in ritual, with repetition far beyond what the faith asks, is scrupulosity. "Being very religious" is wrong, because faith brings comfort and not torment. "A delusion" is wrong, because it is a pattern of doubt and ritual. "A personality disorder" is wrong, because it is a form of OCD.

Q: A mother answers her son's question "Are my hands clean?" thirty times a day. This is:
- Good parenting, which will calm the boy in time
- *Family accommodation, which can keep OCD going
- Exposure therapy, since the doubt is faced each time
- A cure, if she gives the same answer every time
> She is giving reassurance thirty times, so she has been drawn into the ritual. "Good parenting" shows her love, but the answers feed the doubt. "Exposure therapy" would mean facing the doubt without an answer. "A cure" is wrong, because the question keeps coming back.

Q: Why can suddenly refusing all accommodation backfire?
- It is illegal to refuse help to an ill person in the family
- *It can be frightening and cause crisis without a plan and treatment
- It cures OCD too fast, and the person cannot get used to it
- It has no effect, since the rituals do not depend on others
> A sudden refusal removes the person's only way to feel safe, before treatment has given another. "It is illegal" is wrong: no law is involved. "It cures OCD too fast" is wrong, because it does not cure. "It has no effect" is wrong, because it can cause a crisis.

Q: ERP stands for:
- Early Response Planning
- *Exposure and response prevention
- Emotional Release Practice
- Extended Relaxation Programme
> ERP is exposure and response prevention: face the trigger, leave out the ritual. "Early Response Planning", "Emotional Release Practice" and "Extended Relaxation Programme" are not treatments for OCD.

Q: Medicines that help OCD are mainly:
- Sleeping tablets, taken at night so that the mind can rest from the thoughts
- *SSRIs and clomipramine, often at higher doses and taking longer to work
- Painkillers, since the distress of an obsession is felt in the same areas as pain
- Antibiotics, taken as a full course until the unwanted thoughts have cleared
> SSRIs and clomipramine act strongly on serotonin and help OCD. "Sleeping tablets" do not touch obsessions. "Painkillers" have no role. "Antibiotics" treat infections, not OCD.

Q: Constant worry that one's nose is ugly, though others see nothing wrong, with mirror checking, suggests:
- OCD only, with checking
- *Body dysmorphic disorder
- Hoarding disorder
- Vanity in a young adult
> Worry about a flaw that others do not see, with mirror checking, is body dysmorphic disorder. "OCD only" is wrong, because the worry is about appearance alone. "Hoarding disorder" is about possessions. "Vanity" is wrong, because this is suffering and not pride.

Q: Great difficulty discarding things, so living areas become unusable, suggests:
- Collecting as a hobby
- *Hoarding disorder
- Trichotillomania
- Depression only
> Difficulty discarding, with rooms that cannot be used, is hoarding disorder. "Collecting as a hobby" is organised and enjoyed. "Trichotillomania" is hair pulling. "Depression only" can cause mess from low energy, but not a need to keep things.

Q: Repeatedly pulling out one's own hair, causing hair loss, with failed attempts to stop, is:
- Alopecia
- *Trichotillomania
- Excoriation disorder
- Body dysmorphic disorder
> Pulling one's own hair, with loss and failed attempts to stop, is trichotillomania. "Alopecia" means hair loss from a skin or body condition. "Excoriation disorder" is skin picking. "Body dysmorphic disorder" is worry about a flaw in looks.
:::

# Part I · OCD

## 1.1 Obsessions and compulsions [core][beginner]
In the Starting level you met obsessions and compulsions in plain words. Now you need the exact meanings, because the diagnosis stands on them. Every word in these two definitions was put there to keep a neighbour out.

### What counts as an obsession
Take Farah, who keeps thinking she left the gas on. Two things make this an obsession and not a worry she chose.

:::define Obsessions (DSM-5-TR)
1. Thoughts, urges or images that keep coming back and are felt, at least at some time in the illness, as **intrusive and unwanted**. In most people they cause marked anxiety or distress.
2. The person tries to ignore them, push them away, or [[neutralise = cancel or undo a thought with another thought or an action]] them.
:::

An obsession may be a **thought** ("Did I lock it?"), an **image** (the baby falling), or an **urge** ("I might shout in the temple"). Ask about all three. People who say no to thoughts often say yes to pictures.

### What counts as a compulsion
A compulsion can be seen, or it can be silent.

:::define Compulsions (DSM-5-TR)
1. Repeated **behaviours** (washing, ordering, checking) or **mental acts** (praying, counting, repeating words silently). The person feels **driven** to do them, in response to an obsession or because of rigid rules.
2. They aim to prevent or reduce distress, or to stop a feared event. But they are **not connected realistically** with what they are meant to prevent, or they are **clearly excessive**.
:::

Checking the gas once is realistic. Checking it twelve times is excessive. Tapping the door seven times so that father does not die has no realistic connection at all. Both kinds count.

### Four features to look for
These features are what you will write about in the case sheet:

- **It is unwanted.** The thought goes against the person's values. In a case sheet: ego-dystonic. This weakens when insight is poor.
- **It is the person's own thought.** "It comes from my mind, I don't know why."
- **The person resists.** They argue with the thought or delay the ritual. After many years some stop trying, so a lack of [[resistance = effort to fight the thought or hold back the ritual]] does not rule out OCD.
- **It may be about completeness.** Some people fear nothing in particular. They have a nagging sense that something is unfinished, a [["not just right" feeling = a sense that something is incomplete or uneven, without a clear fear]].

### Obsession, compulsion or neither
Not every repeated act is a compulsion. Ask two questions. What comes just before it? What is it for?

:::widget sort
{"prompt": "Obsession, compulsion, or neither?", "buckets": ["Obsession", "Compulsion", "Neither"], "items": [{"text": "An unwanted image of stabbing her husband that horrifies her", "bucket": 0}, {"text": "Repeating a mantra until the image goes away", "bucket": 1}, {"text": "Enjoys arranging his stamp collection on Sundays", "bucket": 2, "why": "Pleasurable and wanted: a hobby, not a compulsion."}, {"text": "The doubt 'Did I lock the car?' that keeps coming back", "bucket": 0}, {"text": "Checking the car door lock eight times", "bucket": 1}, {"text": "Sniffing, blinking and throat clearing that she feels 'has to come out', with no thought before it", "bucket": 2, "why": "These sound like tics: preceded by a physical urge rather than an obsession."}]}
:::

:::trap A compulsion without an obsession
Sometimes a compulsion follows a rigid rule, "I must step on every third tile", with no clear thought behind it. It still counts. And tics, habits, and the rocking of a child with autism are repeated but have a different drive.
:::

### Obsession or delusion
Both can sound strange. The difference is in how the person holds the idea. Move between the two.

:::widget compare
{"title": "Obsession or delusion?", "a": {"label": "Obsession", "points": ["Felt as intrusive and unwanted", "Doubted: 'I know this is probably silly'", "Resisted, or neutralised by a compulsion", "Usually no other psychotic signs"], "summary": "Obsession: an unwanted thought the person fights, usually knowing it is excessive."}, "b": {"label": "Delusion", "points": ["Felt as simply true", "Held with full conviction, whatever the evidence", "Not resisted; the person acts on it or argues for it", "Often comes with hallucinations or other psychotic signs"], "summary": "Delusion: a fixed false belief that the person does not see as a symptom."}, "caption": "The hard middle is OCD with absent insight. When the belief is the content of the obsession and there are no other psychotic signs, it is still OCD."}
:::

There is a second neighbour. In [[thought insertion = the belief that someone else has put a thought into one's mind]] the person says, "This is not my thought. They put it there." In an obsession the thought is hated, but it is **mine**. So ask, "Whose thought is it?" More on this is in [[delusions, overvalued ideas and obsessions -> mse-deep/2.2]].

### How to ask about it
Shame hides OCD, so open the door before you ask:

- "Many people get thoughts or pictures they don't want, and that upset them. Does this happen to you?"
- "Is there anything you feel you have to do again and again? Wash, check, count, pray?"
- "Do you do something in your mind to make a thought go away?"
- "What do you fear would happen if you didn't?"

:::word How to write it in the MSE
Thought content: recurrent intrusive doubts of having left the gas on, recognised as her own, considered excessive, and resisted. Associated checking up to twelve times, and reassurance-seeking by phone. No delusions elicited.
:::

:::recall
1. Give the two parts of the DSM-5-TR definition of obsessions. || Recurrent intrusive, unwanted, distressing thoughts, urges or images; attempts to ignore, suppress or neutralise them.
2. Give the two parts of the definition of compulsions. || Repetitive behaviours or mental acts the person feels driven to do; aimed at reducing distress or preventing harm but unrealistic or excessive.
3. How does an obsession differ from thought insertion? || The person recognises an obsession as their own thought.
:::

:::mcq
Q: Which feature best distinguishes an obsession from a delusion of thought insertion?
- The content is violent and shocks the person
- *The person knows the thought comes from their own mind
- It causes distress on most days of the week
- It recurs many times, even when resisted
> In an obsession the person knows the thought is their own, and in thought insertion they say it was put there. "The content is violent" does not separate them, because both can be violent. "It causes distress" is true of both. "It recurs" is true of both too.
:::

## 1.2 OCD: criteria and presentation [core][beginner]
You can now recognise an obsession and a compulsion. But almost everyone has an odd thought and a small ritual. The criteria decide when it has become an illness.

### The criteria
:::define DSM-5-TR OCD (summary)
A. Obsessions, compulsions, or both.

B. They **take up time** (for example, more than 1 hour a day), or cause clinically significant distress or impairment.

C. They are not due to a substance or a medical condition.

D. They are not better explained by another mental disorder.
:::

Criterion B is the line between a habit and an illness. Check it with one question: "On a usual day, how much time goes into these thoughts and these acts together?" Add up the minutes with the person. They are often surprised.

:::deeper What criterion D has in mind
Each neighbour has its own repeated thoughts. Worries about daily life suggest GAD. Thoughts only about looks suggest body dysmorphic disorder. Difficulty discarding suggests hoarding disorder. Guilty brooding suggests depression, and fixed false beliefs suggest psychosis. The full comparison is in [[causes and differential diagnosis -> ocd/1.3]].
:::

### How much time counts
Guess the number that the manual gives as its example.

:::widget guess
{"prompt": "DSM-5-TR gives an example of how much time OCD symptoms take to count as 'time-consuming'. How many hours a day?", "min": 0, "max": 8, "step": 0.5, "unit": "hours", "answer": [1, 1], "reveal": "More than 1 hour a day is the example given. Distress or impairment can also meet the rule, even with less time."}
:::

Note the "or". A student who loses only 40 minutes a day, but has left college because of it, meets criterion B.

### How sure is the person?
The next thing to record is [[insight = how far the person sees that their fear is part of an illness and probably not true]]. Ask: "If you did not wash, how likely is it, out of 100, that your family would fall ill?"

{compare}
| Insight | The person thinks the fear is |
|---|---|
| Good or fair | Definitely or probably not true, or may be true or not |
| Poor | Probably true |
| Absent, or delusional beliefs | Completely true |

:::widget layers
{"title": "The insight specifier", "shape": "stack", "layers": [{"label": "Good or fair insight", "detail": "\"My fear is probably not true.\""}, {"label": "Poor insight", "detail": "\"My fear is probably true.\""}, {"label": "Absent insight or delusional beliefs", "detail": "\"I am completely sure my fear is true.\" Still OCD if the content is OCD content."}], "caption": "Insight can shift with stress and over time; rate it at each visit."}
:::

Insight changes. In the clinic a man may say, "It is silly." With his hand on a dirty tap, he may be sure. So ask about both moments.

### When insight is absent
A man says, "If I don't wash fifty times, my family will die. I am certain." There are no voices, and he has no other strange beliefs. This is still OCD, written as **OCD with absent insight or delusional beliefs**. It is not a psychotic disorder, because the belief is the content of the OCD.

This matters for treatment. The main treatment stays that of OCD, an SSRI and ERP. An antipsychotic alone is not the answer. If there are voices, disorganised speech, or beliefs outside the OCD theme, then assess for [[psychosis -> psychosis/1.1]].

### OCD with tics
Ask every person about tics, now or in the past. A [[tic = a sudden, quick, repeated movement or sound, such as blinking or throat clearing]] in the history gives the second specifier, **tic-related**.

These people are more often male, and start younger. They have more symmetry and "just right" symptoms, and more relatives with OCD or tics. You will need this later, because an added medicine helps them more. Tics themselves are explained in [[learning disorders, tics and communication -> child/2.4]].

### Who gets it, and when
In one year about 1.2 in 100 adults in the US have OCD. Other countries find similar figures, about 1.1 to 1.8 in 100. In adults, slightly more women have it. In childhood, more boys do. Guess when it starts.

:::widget guess
{"prompt": "In large studies, what is the average age at which OCD begins?", "min": 5, "max": 50, "unit": "years", "answer": [17, 22], "reveal": "About 19 to 20 years, with a mean of about 19.5. A quarter of cases start by 14. Boys start earlier: nearly a quarter of males have it before age 10. A start after 35 is unusual."}
:::

:::safety A first start after 35
New OCD in later life is unusual. Look for a cause in the brain or body, and arrange a medical and neurological review before you call it ordinary OCD.
:::

Without treatment OCD usually lasts for years. It goes up and down, and it often rises with stress. In a smaller group it comes in episodes or slowly worsens. Many people wait years before they ask for help, mostly from shame. So the age at which it began and the age at the first visit are both worth writing down.

### Putting the criteria on a person
Read about Farah and tick what is present.

:::widget build
{"vignette": "Farah, 28, an IT analyst in Hyderabad, has been tormented for two years by doubts that she has left the gas or iron on and caused a fire. She checks every knob and switch twelve times before leaving, takes photos of them, and calls her mother from the bus to ask if she 'really' saw her switch them off. Leaving home takes ninety minutes; she has received two warnings at work for lateness. She knows the checking is excessive and calls it 'stupid', but feels unbearable anxiety if she does not do it. There is no substance use; she is not depressed. She has never had tics.", "rule": "Tick each feature present. OCD needs obsessions and/or compulsions that take time (for example over an hour a day) or cause distress or impairment, not better explained by another disorder.", "symptoms": [{"label": "Recurrent intrusive, unwanted doubts", "present": true, "core": true}, {"label": "Attempts to neutralise them", "present": true, "core": true, "why": "Checking, photos and calls all neutralise the doubts."}, {"label": "Repetitive checking driven by the doubts", "present": true}, {"label": "Reassurance-seeking", "present": true, "why": "Calling her mother is a reassurance compulsion."}, {"label": "Over an hour a day, or impairment", "present": true, "why": "Ninety minutes and warnings at work."}, {"label": "Insight good or fair", "present": true}, {"label": "Tic history", "present": false}], "need": 4, "needCore": true, "verdict": "OCD, with good or fair insight, not tic-related. Checking and reassurance-seeking dominate. Next: rate severity (Y-BOCS), screen for depression and suicidal thoughts, and ask about family accommodation."}
:::

### Rating how bad it is
Diagnosis says what it is. To see whether treatment works, you also need a number. The usual scale is the [[Y-BOCS = the Yale-Brown Obsessive Compulsive Scale, a clinician's rating of how severe OCD is]].

It starts with a checklist of symptoms. Then come 10 questions, five about obsessions and the same five about compulsions: time, interference with life, distress, resistance and control. Each is scored 0 to 4, so the total runs from 0 to 40.

{compare}
| Total score | Severity |
|---|---|
| 0 to 7 | Below the level of illness |
| 8 to 15 | Mild |
| 16 to 23 | Moderate |
| 24 to 31 | Severe |
| 32 to 40 | Extreme |

Studies usually call a fall of 25 to 35% or more a response. Children have their own version, the CY-BOCS. More scales are in [[rating scales -> assessment/2.5]].

### Always ask about suicide
OCD is not "only anxiety". Reviews find that nearly half of people with it have had suicidal thoughts at some time, and more than 1 in 10 have made an attempt. The risk is higher with depression.

:::safety Two different questions
Ask about unwanted thoughts of harm **and** about a wish to die. "Do you get thoughts of harming yourself that scare you and that you don't want?" is one. "Do you ever feel you want to die?" is the other. If the answer to the second is yes, do a full [[suicide assessment -> suicide/2.1]] the same day.
:::

:::recall
1. State criterion B for OCD. || Time-consuming (for example over an hour a day) or causing clinically significant distress or impairment.
2. Name the three insight specifiers. || Good or fair; poor; absent or delusional beliefs.
3. What is the tic-related specifier, and what is typical of that group? || Current or past tic disorder; more often male, earlier onset, symmetry symptoms.
4. Give the mean age of onset and the share starting by 14. || About 19.5 years; a quarter by 14.
:::

:::mcq
Q: A man is completely convinced that if he does not wash 50 times his family will die. He has no other psychotic symptoms. The best diagnosis is:
- Delusional disorder, persecutory type
- Schizophrenia with a single delusion
- *OCD with absent insight (delusional beliefs)
- GAD with severe worry about family
> The conviction is about an OCD fear, he washes to prevent it, and there are no other psychotic signs. So it is OCD, and the specifier records the insight. "Delusional disorder" is not used when the belief is the content of OCD. "Schizophrenia" needs other signs, such as voices or disorganised speech. "GAD" is worry about many everyday matters, without rituals.
:::

## 1.3 Causes and differential diagnosis [core][beginner]
"Why did I get this?" is the first question of nearly every patient. The honest answer has three parts: a tendency you are born with, a brain loop that does not switch off, and a habit of relief that keeps it all going.

### Born with a tendency
OCD runs in families. Twin studies suggest that about 40 to 50% of the difference between people in risk comes from genes. This share is called [[heritability = how much of the difference between people in a group is linked to their genes]], and it is higher when OCD starts in childhood. Close relatives also have more tics and related disorders.

Genes raise the chance and do not decide it. Most children of a parent with OCD never develop it. Bad parenting does not cause OCD either.

In a few children OCD starts almost overnight, sometimes after an infection. This is called PANS or PANDAS, and experts still argue about it. You will meet it in [[OCD in special groups -> ocd/1.6]].

### A loop that does not switch off
Your brain has a checking system. It notices "something is wrong", you act, and then it says "done". In OCD the "done" signal comes weakly or not at all.

Two areas at the front of the brain raise the signal. The [[orbitofrontal cortex = the area just above the eyes that weighs up what matters and what is a threat]] judges threat. The [[anterior cingulate = an area deep in the middle of the front of the brain that notices errors]] notices errors. They talk in a loop with deeper parts, the striatum and the thalamus. This loop is overactive in OCD.

:::widget link
{"figure":"prefrontal","title":"The front of the brain, part by part","note":"Find the inner orbitofrontal cortex and the anterior cingulate. In OCD both are too active.","with":{"focus":["mofc","acc"]}}
:::

The hopeful part: the loop settles partly after successful treatment, with a medicine **or** with therapy. The full circuit is in [[circuits, habits and genes -> ocd/3.1]].

### Serotonin, and what it does not prove
Medicines that act strongly on serotonin help OCD: the SSRIs and clomipramine. Antidepressants that act mainly on noradrenaline do not. So serotonin plays a part.

But a medicine that helps does not prove that something was missing. Paracetamol lowers fever, and fever is not a lack of paracetamol. So do not tell a patient, "You have low serotonin." Say, "This medicine calms the circuit that keeps sending the alarm."

### Relief keeps it alive
You met this in the Starting level. The obsession brings fear, the ritual removes it, and relief rewards the ritual. It is the same second step as in [[why phobias do not fade -> anxiety/1.2]]. There the person avoids. Here the person performs a ritual.

This part of the cause is the one we can change most. It is what ERP works on.

### The meaning given to the thought
Paul Salkovskis and others asked why the same intrusion passes in one person and sticks in another. The answer lies in a few beliefs:

- **Inflated responsibility**: "If anything goes wrong, it will be my fault."
- **Overestimating threat**: "Germs on this rail will surely make us ill."
- [[Thought-action fusion = believing that thinking something is as bad as doing it, or makes it more likely]]: "I thought it, so I might do it."
- **Need to control thoughts**: "I must not have such thoughts."
- **Perfectionism**, and [[intolerance of uncertainty = finding it unbearable not to know for sure]]: "I must be 100% certain."

:::widget flow
{"title": "The cognitive model of OCD", "layout": "chain", "nodes": [{"id": "intr", "label": "Normal intrusion", "detail": "An unwanted thought, image or urge."}, {"id": "appr", "label": "Appraisal", "detail": "Inflated responsibility, thought-action fusion, need for certainty."}, {"id": "dist", "label": "Distress", "detail": "Anxiety, guilt or disgust follow the appraisal."}, {"id": "neut", "label": "Neutralising", "detail": "Rituals, reassurance, avoidance, suppression."}, {"id": "maint", "label": "Maintenance", "detail": "No disconfirmation; the intrusion becomes more frequent and more important."}]}
:::

### Working with the meaning
Help Farah look at her thought. Which thinking errors do you see?

:::widget thoughtrecord
{"situation": "While bathing her baby, Farah has a sudden image of letting him slip under the water.", "thought": "Having this thought means I am a terrible mother who might really do it.", "emotion": "horrified", "traps": [{"label": "Thought-action fusion", "right": true, "why": "She treats a thought as if it were the same as the act, or made the act more likely."}, {"label": "Over-importance of thoughts", "right": true, "why": "She takes the mere presence of the thought as proof of who she is."}, {"label": "Fortune telling", "why": "Close, but the core error is the meaning given to having the thought."}, {"label": "Overgeneralising", "why": "She is not drawing a rule from one event."}], "forEvidence": ["The image felt very vivid.", "It keeps coming back."], "againstEvidence": ["Many new parents have unwanted thoughts of harm to their baby.", "She feels horror at the image, which shows it goes against her values.", "She has never harmed anyone, and takes great care of her son."], "balanced": "This is an intrusive thought, of the kind many new parents have. It upsets me because I love him. Thoughts are not actions, and I do not need to fight it."}
:::

:::trap Do not turn this into reassurance
Look at the evidence once, to understand the pattern. If she asks you to prove again and again that she is safe, you have joined the ritual.
:::

### Worry, brooding and false beliefs
Now the neighbours. In all of these the mind goes round and round. Ask what the thoughts are about, and what the person does with them.

{rows}
| Condition | How it differs from OCD |
|---|---|
| [[Generalised anxiety -> anxiety/2.1]] | Worry about real daily matters that seems reasonable, usually no rituals |
| Depression | Brooding on loss and failure that fits the mood, and feels true, not senseless |
| Psychosis | Beliefs and voices are not seen as products of one's own mind |
| Illness anxiety | One theme only: having a serious illness |

### Repeated acts with another drive
Here the act looks like a ritual, but the reason is different.

{rows}
| Condition | How it differs from OCD |
|---|---|
| Tics | Sudden and brief, after a physical urge and not a fear |
| Autism | Repetition usually comforts or pleases |
| Eating disorders | Rituals are about food and weight only |
| Body dysmorphic disorder | Checking is about looks only |

A person can have more than one of these. If tics and rituals are both present, write both.

### OCD and OCPD: the classic confusion
The names are nearly the same, but the problems are not. [[OCPD = obsessive-compulsive personality disorder, a lifelong style of perfectionism, order and control]] is a way of being. The person thinks it is right and wishes others were like that. This is [[ego-syntonic = felt as right and as part of oneself]].

:::widget compare
{"title": "OCD and OCPD side by side", "a": {"label": "OCD", "points": ["Specific obsessions and compulsions", "Ego-dystonic: unwanted and distressing", "The person wishes the symptoms would go", "Often fluctuates and worsens with stress", "Responds to ERP and SSRIs"], "summary": "OCD: unwanted thoughts and rituals that the person wants rid of."}, "b": {"label": "OCPD", "points": ["No true obsessions or compulsions", "Ego-syntonic: perfectionism feels right", "Others suffer more than the person does", "A lifelong, stable personality style", "Rigid about rules, lists, money and work"], "summary": "OCPD: a stable personality style of control and perfectionism that feels correct to the person."}, "caption": "The two can occur together, and roughly a quarter to a third of people with OCD also have OCPD."}
:::

One question often settles it: "If I could take this away tomorrow, would you want me to?" The person with OCD says yes. The person with OCPD says, "Take away what? Others should learn to work properly." OCPD is explained in [[cluster C in depth -> personality/2.5]].

### Test yourself on the pair
Listen for who suffers, and whether the person is proud of it.

:::widget sort
{"prompt": "OCD or OCPD?", "buckets": ["OCD", "OCPD"], "items": [{"text": "\"My way is the correct way. Others are sloppy.\"", "bucket": 1}, {"text": "\"I hate these thoughts. I know they make no sense.\"", "bucket": 0}, {"text": "Cannot delegate at work because nobody does it properly; has been like this all adult life", "bucket": 1}, {"text": "Checks the gas twenty times because of a terrifying doubt", "bucket": 0}, {"text": "Rigid about rules, money and lists, and proud of it", "bucket": 1}]}
:::

Onset helps too. OCD usually starts in the teens or early twenties and goes up and down. OCPD is there by early adulthood and stays steady. OCD responds to ERP and SSRIs. OCPD needs longer psychotherapy, and medicines help it less.

:::recall
1. Name three cognitive beliefs that make intrusions feel dangerous. || Inflated responsibility; overestimation of threat; overimportance of thoughts (thought-action fusion); need to control thoughts; perfectionism; intolerance of uncertainty.
2. What is thought-action fusion? || Believing that thinking something makes it more likely, or is morally as bad as doing it.
3. Give three differences between OCD and OCPD. || Ego-dystonic vs ego-syntonic; true obsessions and compulsions vs a personality pattern; the person suffers vs others suffer more.
:::

:::mcq
Q: A 40-year-old manager insists on perfect order, cannot delegate, and believes this is simply the right way to work. He has no intrusive thoughts. This most suggests:
- OCD with symmetry and ordering rituals
- *Obsessive-compulsive personality disorder
- GAD with constant worry about work
- Hoarding disorder at an early stage
> He is proud of his order, cannot delegate and has no intrusive thoughts, which fits OCPD. "OCD" needs obsessions or compulsions that the person does not want. "GAD" is worry about many things, not control. "Hoarding disorder" is about not being able to discard possessions.
:::

## 1.4 Treatment [core][beginner]
Every cause you have just met points to a treatment. Relief keeps OCD alive, so ERP removes the ritual. The loop is overactive, so a medicine calms it. The family feeds it, so the family learns another way.

### Where to start
How severe is it? What does the person want? Is a trained therapist within reach? These three questions decide the start.

- **Mild**: ERP, with family education.
- **Moderate**: ERP or an SSRI, by the person's choice, or both.
- **Severe**, or with marked depression: ERP **and** an SSRI together.

ERP is the most effective single treatment. In trials about half to two thirds of people respond, and gains tend to last after therapy ends.

:::safety Before the first tablet
Ask about suicide, past mania, pregnancy or breastfeeding, heart disease, fits, and all other medicines. High doses of an SSRI can tip a person with bipolar disorder into mania. In people under 25, watch closely for new suicidal thoughts in the first weeks.
:::

### Which medicines work
The first choice is an SSRI: fluoxetine, fluvoxamine, sertraline, paroxetine, escitalopram or citalopram. None is clearly better for OCD, so choose by side effects, other medicines, and past response. How they work is in [[SSRIs -> antidepressants/2.1]].

**Clomipramine** is a tricyclic that blocks serotonin reuptake strongly. It works at least as well, but it has more side effects and more danger, so it usually comes after one or two SSRIs.

:::widget link
{"figure":"ssri-synapse","title":"An SSRI at the synapse","note":"The pump is blocked within hours, yet in OCD the benefit takes weeks. The slow part is how the brain adapts afterwards."}
:::

### How long to wait
In OCD, patience is part of the prescription. Guess the wait.

:::widget guess
{"prompt": "When an SSRI is started for OCD, how many weeks can it take before a response clearly emerges?", "min": 0, "max": 20, "unit": "weeks", "answer": [10, 12], "reveal": "Often 10 to 12 weeks, longer than in depression, and doses usually need to be at the upper end. Some people notice a small change earlier. Call the medicine a failure only after a full trial."}
:::

Tell the patient this on the first day: "You may feel the side effects in the first week, and the benefit after two or three months." A person who knows this stays. A person who does not know it stops at week three.

### Higher doses than in depression
In depression, going far above the starting dose adds little. In OCD, response keeps rising with the dose. So the dose is raised step by step, every 2 to 4 weeks, as far as the person can tolerate.

These are usual adult doses in OCD, for learning only.

{compare}
| Medicine | Usual daily dose in OCD |
|---|---|
| Fluoxetine | 40 to 60 mg |
| Fluvoxamine | 100 to 300 mg |
| Sertraline | 150 to 200 mg |
| Paroxetine | 40 to 60 mg |
| Escitalopram | 20 mg |
| Clomipramine | 100 to 250 mg |

Starting doses, blood checks and brands are in [[SSRIs and SNRIs, profile by profile -> medicine-profiles/2.1]].

### What a full trial means
A fair trial is called an [[adequate trial = a medicine taken at a high enough dose for long enough to judge it]]. It lasts **at least 8 to 12 weeks**, with at least 6 of them at the highest dose the person can tolerate. Decide what Imtiaz needs.

:::widget decide
{"scene": "Imtiaz, 31, with contamination OCD (Y-BOCS 28), has taken sertraline 50 mg for three weeks with no change. His family asks to switch to 'a stronger medicine'.", "ask": "What is the best next step?", "choices": [{"label": "Switch to another SSRI now", "verdict": "harm", "outcome": "He goes through three medicines in three months without an adequate trial of any, and loses hope.", "why": "Three weeks at a low dose is not an adequate trial in OCD."}, {"label": "Explain that OCD needs higher doses and more time; increase sertraline step by step towards 150 to 200 mg, and start ERP", "verdict": "best", "outcome": "By three months his Y-BOCS falls to 15; ERP lets him touch door handles without washing.", "why": "Adequate dose and duration, combined with ERP, is the evidence-based approach."}, {"label": "Add alprazolam to calm him", "verdict": "harm", "outcome": "He feels calmer but washes just as much, and becomes reliant on the tablets.", "why": "Benzodiazepines do not treat OCD and can interfere with ERP."}]}
:::

Benzodiazepines such as alprazolam do not reduce obsessions or compulsions. They can also get in the way of ERP, because the person learns "the tablet kept me safe".

### More dose, more side effects
Benefit rises with the dose, and so does harm. Look for the stretch of the curve where benefit is high and harm is still low.

:::widget curve
{"kind": "dose-response", "show": "harm", "title": "Dose, benefit and harm", "caption": "In OCD the useful part of the curve lies further to the right than in depression, so side effects matter more. This is why the dose is raised in steps, with a check at each step."}
:::

### Dangers to know by heart
:::safety Medicines that need extra care
- **Clomipramine** can disturb the heart rhythm, cause fits at high doses, and is very dangerous in overdose. Do an ECG, and give small supplies when there is any suicide risk.
- **Fluvoxamine** can raise clozapine and theophylline to dangerous levels, and caffeine too. Check every other medicine.
- **Citalopram and escitalopram** can lengthen the QT interval on the ECG. Doses above the usual limit are for specialists, with ECGs.
- Never combine an SSRI or clomipramine with an MAOI. The result can be [[serotonin syndrome -> antidepressants/3.1]], an emergency.
:::

### Why fluvoxamine needs a second look
Follow fluvoxamine through the body and stop at the liver. That stop explains the warning above.

:::widget journey
{"drug": "fluvoxamine", "target": "serotonin transporters in orbitofrontal and striatal circuits", "routes": ["oral"], "notes": {"liver": "Fluvoxamine strongly inhibits the liver enzyme CYP1A2, raising levels of clozapine, caffeine and theophylline taken alongside it."}}
:::

If a person on clozapine has OCD, another SSRI is usually safer. The same enzyme is slowed by fluvoxamine and speeded up by smoking. The full story is in [[metabolism: the CYP family -> pharmacokinetics/1.3]].

### Missed doses
Real people forget tablets, and medicines differ in how much they forgive.

:::widget curve
{"kind": "half-life", "halfLife": 216, "every": 24, "plan": "miss", "title": "Why fluoxetine forgives missed doses", "caption": "Fluoxetine and its active breakdown product stay in the body for many days, so one missed dose hardly moves the level."}
:::

With paroxetine, which leaves fast, a missed dose can bring dizziness, nausea and "electric" feelings. Warn the person, so that they do not take it for a new illness. See [[discontinuation symptoms -> antidepressants/3.2]].

### How long to continue
When it works, go on for **at least a year**, then lower the dose slowly over months. In one analysis about 80% of those who stopped soon after responding relapsed within two years. Among those who continued, it was 25 to 40%. ERP lowers the risk, because the person takes a skill with them.

What does a good result look like? Compare Imtiaz before and after.

:::widget compare
{"title": "A year of treatment: before and after", "a": {"label": "Before", "points": ["Y-BOCS score of 28: severe", "Four hours a day lost to washing", "Hands cracked and bleeding", "Avoids the kitchen and public places"], "summary": "Severe OCD: rituals fill the day and life has shrunk."}, "b": {"label": "After ERP and an SSRI", "points": ["Y-BOCS score of 12: mild", "Under an hour a day of rituals, and easier to resist", "Hands have healed", "Back at work and cooking for the family"], "summary": "A good response: the score has fallen by more than a third. Some symptoms remain, and relapse prevention continues."}, "caption": "In OCD, a fall of 35 percent or more on the Y-BOCS counts as a response. Full freedom from symptoms is less common than good control."}
:::

:::recall
1. What are the first-line treatments for OCD? || ERP (CBT) and SSRIs or clomipramine; often combined.
2. How do SSRI doses and response times in OCD differ from depression? || Higher doses; slower response (often 10 to 12 weeks).
3. Why are noradrenergic antidepressants not used for OCD? || Only strongly serotonergic drugs are effective.
:::

:::mcq
Q: Which antidepressant has the strongest evidence among tricyclics for OCD?
- Amitriptyline
- Nortriptyline
- *Clomipramine
- Imipramine
> Clomipramine blocks serotonin reuptake strongly, which is what helps in OCD. "Amitriptyline" and "Imipramine" act on serotonin less selectively and have no good evidence in OCD. "Nortriptyline" acts mainly on noradrenaline, and noradrenaline medicines do not help OCD.
:::

## 1.5 ERP in practice: a worked case [core][beginner]
You know the idea: meet the fear, leave out the ritual. This section shows how it is done with one person, so that you can plan it and explain it.

:::example The case
**Lakshmi**, 34, a homemaker in Chennai, fears that germs from outside will make her children ill. She washes her hands about 60 times a day, and bathes for an hour after the market. Her husband must change clothes at the door. Vegetables are wiped with soap. Her hands are cracked. She cooks less and less, and guests no longer come.
:::

### Explain it before you start
ERP asks people to do what they fear most. They need a good reason. Show this picture and compare the lines.

:::widget figure
{"id": "ocd-ritual-vs-exposure"}
:::

With a ritual, anxiety drops fast, but the urge returns again and again. When she stays with the fear, it peaks, and then falls by itself. With practice the peak gets lower. Seeing this is often what makes a person willing to try.

:::sounds How to say it
"Right now, washing calms you in one minute, but the fear is back in ten. We will practise the slower way. It feels worse at first. Then the fear loses its grip."
:::

### Build the plan
The heart of the plan is a [[hierarchy = a list of feared situations, ordered from easier to harder, each with a distress score]]. Lakshmi gives each step a number from 0 (calm) to 100 (the worst fear). Work through the plan, then make one for Farah.

:::widget worked
{"title": "Building Lakshmi's ERP plan", "steps": [{"q": "Step 1: what does she fear, exactly?", "a": "That germs will make her children seriously ill, and it will be her fault. Rate belief and distress."}, {"q": "Step 2: list her triggers and rituals.", "a": "Triggers: shoes, door handles, market bags, money, outside clothes. Rituals: handwashing (60 times), bathing, making family change, soaping vegetables, asking 'Are the children safe?'"}, {"q": "Step 3: build the hierarchy (0 to 100).", "a": "Touch own shoe and wait 10 minutes before washing (30); touch the main door handle and carry on folding clothes without washing (50); handle money and then the children's toys (70); let her husband come in without changing (80); go to the market and hug the children on return without bathing (95)."}, {"q": "Step 4: how is each exposure done?", "a": "She touches the trigger, and then there is no washing, cleaning or reassurance for an agreed time, or ideally until the next normal wash (before food, after the toilet). She says her prediction first ('my children will fall ill') and later checks what really happened."}, {"q": "Step 5: what about the family?", "a": "With her consent, the husband and mother-in-law stop accommodating step by step. He stops changing at the door when she reaches that step. Nobody answers reassurance questions, but they reply kindly: 'I know it's hard. What would your therapist say?'"}, {"q": "Step 6: how do we know it's working?", "a": "Y-BOCS each month, a diary of washing, and her distress ratings during practice. Expect anxiety to rise first and to fall with practice."}], "yourTurn": [{"q": "Farah checks the gas twelve times. Write three steps of her ERP hierarchy.", "a": "For example: check the gas once and leave (40); leave without taking a photo of the knobs (65); leave and do not call her mother for reassurance (85)."}]}
:::

### One practice session
Each session has the same shape. Notice that the prediction comes **before** the exposure, so that there is something to test after it.

:::widget flow
{"title": "One ERP practice session", "layout": "chain", "nodes": [{"id": "plan", "label": "Choose the step", "detail": "From the agreed hierarchy, for example touching the main door handle (50)."}, {"id": "predict", "label": "Name the prediction", "detail": "\"My children will fall ill.\" Rate belief."}, {"id": "expose", "label": "Exposure", "detail": "Touch the handle, then carry on cooking."}, {"id": "prevent", "label": "Response prevention", "detail": "No washing, wiping or asking for reassurance."}, {"id": "ride", "label": "Stay with the feeling", "detail": "Notice anxiety rise and fall; no escape."}, {"id": "review", "label": "Review", "detail": "What happened versus what you predicted? What did you learn?"}]}
:::

Between sessions she practises daily at home. This homework does most of the work. A person who does ERP only in the clinic learns, "I am safe in the clinic."

### What the brain learns
For Lakshmi, a door handle has become a signal of danger. ERP teaches a second lesson about the same handle. Pair the two, then let the handle come alone.

:::widget conditioning
{"kind": "classical", "cue": "a door handle", "event": "thoughts of illness", "response": "fear and disgust", "title": "Fear of germs, learned and unlearned", "caption": "Touching the handle again and again, with no washing and no harm, builds a new learning: 'this is safe enough'. The old learning is not erased, so the fear can return under stress. Practice goes on after therapy ends."}
:::

This is called [[extinction = a learned reaction weakens when the signal comes many times without what it predicted]]. The modern way to understand it is in [[the learning science of exposure -> anxiety/4.3]].

### The part that does the work
**Response prevention is the active ingredient.** If Lakshmi touches the handle and washes ten minutes later, she learns only that washing saved her. Exposure without giving up the ritual rarely helps.

So look for the hidden rituals and small escapes:

- praying or counting silently during the exposure
- going over it later: "Did I touch his plate?"
- asking her husband, "It's fine, isn't it?"
- opening the door with her elbow, which is [[subtle avoidance = a small trick that lets the person face the fear without really facing it]]

Do not scold. Name it, write it on the list, and make it the next thing to give up.

### Keep it ordinary, safe and agreed
The goal is ordinary life, not dirt. Agree what normal washing is: before eating or cooking, after the toilet, and when hands look dirty. An exposure should carry no more risk than other people accept every day.

The person decides the pace. ERP is hard, so the therapist explains each step, does it alongside, and never tricks or forces. If a step is too hard, make it smaller. Do not swap it for a ritual.

:::safety When to slow down
Wait with ERP, or do it only with a specialist, when there is active suicidal intent, psychosis, or severe depression. Treat cracked and bleeding hands too.
:::

### When the fear cannot be faced in real life
How do you do exposure for "What if I harm my baby?" You never act it out. You use [[imaginal exposure = facing a feared thought by writing or reading its story again and again]]. She writes the feared story in detail and reads it daily, without cancelling it in her mind. In time it becomes only a story.

In real life she also returns to what she avoids, such as bathing the baby. That is safe, because the thought was never a plan. First make sure that it is OCD, as the next section shows.

:::recall
1. What is the active ingredient of ERP? || Response prevention: not doing the ritual.
2. Give two examples of hidden rituals. || Mental reviewing, counting, praying, reassurance-seeking, subtle avoidance.
3. What is imaginal exposure used for? || Feared thoughts or outcomes that cannot be faced in real life.
:::

:::mcq
Q: During ERP, Lakshmi uses her elbow instead of her hand to open doors. This is best understood as:
- Progress, since the door is being opened
- *Subtle avoidance that should be addressed
- A cure, since she no longer washes
- Appropriate hygiene in a public place
> Using the elbow lets her pass the door without facing the fear, so it is subtle avoidance, and it goes on the list. "Progress" is wrong, because the fear stays untested. "A cure" is wrong for the same reason. "Appropriate hygiene" is wrong, because hands on a door handle are part of ordinary life.
:::

## 1.6 OCD in special groups [core][beginner]
The cycle and the treatment stay the same at every age. What changes is how OCD looks, what else it could be, and what must be checked first.

### Children and teenagers
A child may not say, "I have a strange thought." You hear that he is slow, stubborn or always in the bathroom. Parents may notice:

- long baths and long bedtime routines
- homework rubbed out and written again and again
- the same question every night, which must get the same answer
- anger when a routine is broken

Young children may not see the ritual as excessive, so do not expect insight. Parents are often deep inside the rituals.

The first treatment is CBT with ERP, **with the family in the room**. If OCD is moderate to severe, or therapy alone is not enough, a child specialist may add sertraline, fluoxetine or fluvoxamine. Watch closely for new suicidal thoughts, most of all in the first weeks and after each change of dose.

### When it starts overnight
Kabir, 8, was well on Sunday. By Wednesday he washes for hours, refuses food, cannot sleep and wets the bed. Such a sudden start has a name, [[PANS = sudden, severe OCD or refusal of food in a child, with other new changes in mood, behaviour or body]]. When it follows a streptococcal throat infection it is called **PANDAS**.

The idea is that the body's defence against the germ may attack the brain by mistake. Experts do not agree on this. Do the following:

- have a paediatrician see the child soon, to look for infection and brain illness
- treat any infection that is found
- treat the OCD in the standard way, with CBT and ERP, and an SSRI if needed

:::safety A child who stops eating or drinking
Food or fluid refusal in a child is an emergency, whatever the cause. So are confusion, fits, or new weakness. Send the child to hospital the same day.
:::

### After childbirth
OCD often begins or worsens in pregnancy and in the weeks after birth. The mother has sudden images of harm coming to the baby, sometimes from her own hands. She is horrified. She stops bathing him, hides the knives, and tells no one, because she fears he will be taken away.

These thoughts are ego-dystonic. They are **not** linked to a higher risk of harming the child. Saying this clearly is treatment in itself. Decide what to do for Shreya.

:::widget decide
{"scene": "Shreya, 27, from Pune, six weeks after giving birth, tells you tearfully that she keeps getting images of her baby drowning in his bath. She is horrified, has stopped bathing him herself and has put all the knives away. She sleeps poorly but has no strange beliefs, voices or confusion.", "ask": "What is the most accurate response?", "choices": [{"label": "Arrange for the baby to be removed from her care", "verdict": "harm", "outcome": "She is devastated, stops breastfeeding and becomes severely depressed.", "why": "Unwanted harm thoughts that horrify her do not show intent or raise the risk. Removing the baby harms both."}, {"label": "Recognise probable perinatal OCD; explain that such thoughts are common, unwanted and not linked to acting on them; assess mood and rule out psychosis; offer CBT with ERP and consider an SSRI that suits breastfeeding", "verdict": "best", "outcome": "Relieved, she starts CBT. Gradually she bathes her son again with her husband nearby, then alone.", "why": "A clear explanation lowers shame, a careful assessment separates OCD from psychosis, and ERP works on the avoidance."}, {"label": "Tell her it's just baby blues and will pass", "verdict": "ok", "outcome": "She feels briefly better, then the thoughts and avoidance grow.", "why": "Baby blues settle within about two weeks of birth. This is OCD and needs treatment."}]}
:::

### Telling it from postpartum psychosis
A few mothers have something else, and there the danger is real. [[Postpartum psychosis = a sudden, severe illness after childbirth, with false beliefs, confusion or extreme mood]] usually starts within days to two weeks of birth. Look at how she holds the thought.

| | Perinatal OCD | Postpartum psychosis |
|---|---|---|
| The thought | Horrifies her, unwanted | May feel true or justified |
| Insight | "Why do I think this?" | Often lost |
| Other signs | Anxiety, avoidance, checking | Confusion, voices, very high or low mood |
| Risk to the baby | Not raised | Raised |

:::safety Postpartum psychosis is an emergency
If she has strange beliefs about the baby, hears voices, is confused, or hardly sleeps yet is full of energy, do not leave her alone with the baby. Get psychiatric help the same day. If you cannot tell which it is, treat it as urgent.
:::

More about mood after childbirth is in [[specifiers of depression -> depression/1.3]].

### Older adults
A man of 68 starts to hoard and count for the first time in his life. This is unusual, so think of the brain first. A stroke, [[frontotemporal dementia = a dementia that starts at the front of the brain and changes behaviour before memory]], or damage to the basal ganglia can look like OCD. Ask the family about new rudeness, loss of warmth, falls or memory trouble. Arrange a neurological review. See [[frontotemporal and other dementias -> neurocognitive/2.5]].

### What often comes along
Depression is the most common companion, often because OCD has taken so much. Also ask about other anxiety disorders, tics, eating disorders, body dysmorphic disorder and alcohol. Some people drink to quiet the thoughts.

When depression is severe, treat it at the same time. A person without hope cannot do ERP. And ask every patient about suicide, again at each review.

:::recall
1. What is PANS/PANDAS? || Sudden-onset paediatric OCD (or food restriction) with other neuropsychiatric symptoms, possibly post-infectious; contested.
2. How do perinatal harm obsessions differ from postpartum psychosis? || Obsessions are ego-dystonic and not linked to harm; psychosis involves delusions and real risk.
3. Why is late-onset OCD worrying? || It may reflect a neurological cause.
:::

:::mcq
Q: A mother has horrifying, unwanted images of harming her infant and avoids being alone with him. The most important point is:
- She is likely to harm him, since such images usually come before the act itself
- *These ego-dystonic obsessions are common and are not linked to increased risk of acting on them
- She has postpartum psychosis and needs to be admitted to a ward today without her baby
- She should stop all contact with the baby until the images have been gone for a month
> The images horrify her and she avoids being alone with him, so these are obsessions, and they do not raise the risk. "She is likely to harm him" is wrong, because she does everything to prevent it. "She has postpartum psychosis" would need delusions, voices or confusion. "She should stop all contact with the baby" feeds the avoidance and hurts both.
:::

## 1.7 When OCD does not get better [core][beginner]
You have given a treatment, and three months later the person is no better. This is common. Guess how common.

:::widget guess
{"prompt": "Out of 100 people with OCD who take a first SSRI at a good dose for long enough, about how many respond well?", "min": 0, "max": 100, "unit": "people", "answer": [40, 60], "reveal": "About half. Many of the rest respond to a second SSRI, to clomipramine, to ERP, or to an added medicine. A first failure is not the end of the road."}
:::

### Check before you add
Most "resistant" OCD has never had a full treatment. So first go back over five questions:

1. Is the **diagnosis** right? Think of tics, autism, psychosis, OCPD and depression.
2. Was the **dose** high enough, and the **time** long enough?
3. Was the medicine really **taken**? Ask, "Most people miss some doses. How many do you miss in a week?"
4. Was it **real ERP**, with response prevention and homework? "Counselling" is not ERP.
5. Is something **feeding** the OCD? Family accommodation, untreated depression, alcohol or other drugs.

### Try it on a real case
Mr Nair has had OCD for 20 years. His doctors call it "resistant", and the family is losing hope. Before you read the choices, ask yourself what he has never received.

:::widget decide
{"scene": "Mr Nair, 45, from Kochi, has had severe checking OCD for 20 years. He has taken fluoxetine 60 mg for a year and attended 'counselling' that involved talking about his childhood. His Y-BOCS is 30.", "ask": "What is the most important next step?", "choices": [{"label": "Refer for deep brain stimulation", "verdict": "harm", "outcome": "The surgical team declines: he has never had adequate psychological treatment.", "why": "Surgery is reserved for severe OCD that has failed adequate medication and adequate ERP."}, {"label": "Offer proper ERP with a trained therapist, consider augmentation with a low-dose antipsychotic or a switch to clomipramine, and check adherence and family accommodation", "verdict": "best", "outcome": "After structured ERP and aripiprazole augmentation, his Y-BOCS falls to 18 and he returns to work part-time.", "why": "He has never had evidence-based therapy; this is not true treatment resistance yet."}, {"label": "Accept that nothing more can be done", "verdict": "harm", "outcome": "He continues to suffer for years.", "why": "Many options remain."}]}
:::

### The treatment ladder
When the checks are done, climb one step at a time. The lowest step is where everyone begins.

:::widget layers
{"title": "The treatment ladder for OCD", "shape": "stack", "layers": [{"label": "Neurosurgery", "detail": "Deep brain stimulation or a small planned lesion, for severe OCD that nothing else has helped, with consent and Board approval."}, {"label": "Brain stimulation from outside", "detail": "Deep TMS."}, {"label": "Augmentation", "detail": "Low-dose risperidone or aripiprazole added to the SSRI. Weaker options: memantine or N-acetylcysteine."}, {"label": "Switch", "detail": "Another SSRI, or clomipramine."}, {"label": "Optimise", "detail": "Highest tolerated SSRI dose for long enough, and more intensive ERP."}, {"label": "First line", "detail": "ERP, an SSRI, or both, with family work."}], "caption": "Read it from the bottom up. At each step check diagnosis, dose, time, tablets taken and quality of therapy again."}
:::

### The next steps, in order
1. **Raise or switch.** Take the SSRI to the highest tolerated dose, or change to another SSRI or clomipramine.
2. **Do more ERP.** More sessions a week, sessions at home where the triggers are, or an intensive programme.
3. **Augment.** To [[augment = add a second medicine to make the first one work better]] an SSRI, a low dose of **risperidone** or **aripiprazole** has the best evidence.
4. **Weaker additions.** Memantine, N-acetylcysteine, topiramate and ondansetron have small or mixed trials.
5. **Specialist care.** For severe and lasting OCD: residential treatment, deep TMS, and rarely surgery.

In people who have had an SSRI but no ERP, adding ERP helps more than adding an antipsychotic. So step 2 is not optional.

### Adding an antipsychotic safely
About a third of people respond. It helps more when there are tics. Give it for 6 to 8 weeks, and **stop it if it has not helped**. Too many people stay on it for years with no benefit.

- Usual doses are small: risperidone 0.5 to 2 mg a day, or aripiprazole 5 to 15 mg a day.
- Check weight, waist, blood sugar and lipids before and during treatment.
- Ask about restlessness and stiffness. With risperidone also ask about periods, breast changes and sexual problems, which come from raised [[prolactin = a hormone for milk production that some antipsychotics raise]].

What to check and when is in [[managing side effects in practice -> antipsychotics/2.4]].

### Clomipramine in the difficult case
Clomipramine changes on its way through the liver. Follow the tablet, then the drip.

:::widget journey
{"drug": "clomipramine", "target": "serotonin transporters (parent drug) and noradrenaline transporters (metabolite)", "routes": ["oral", "iv"], "notes": {"liver": "Converted to desmethylclomipramine, which mainly blocks noradrenaline reuptake; fluvoxamine slows this conversion.", "vein": "Intravenous clomipramine bypasses first-pass metabolism; used in a few specialist centres for oral non-responders."}, "caption": "Why the route and the liver change how serotonergic clomipramine is."}
:::

:::safety Clomipramine together with an SSRI
Specialists sometimes combine them. Fluoxetine, paroxetine and fluvoxamine raise clomipramine levels, with a risk of fits, heart rhythm trouble and serotonin syndrome. It needs ECGs and blood levels, and is not a step for a beginner.
:::

:::recall
1. List five things to check before calling OCD treatment-resistant. || Diagnosis, dose, duration, adherence, quality of ERP (also accommodation and comorbidity).
2. Which augmenting drugs have the best evidence? || Low-dose risperidone or aripiprazole.
3. Roughly what share respond to antipsychotic augmentation? || About a third.
:::

:::mcq
Q: Antipsychotic augmentation in OCD is particularly helpful when:
- The patient has panic attacks
- *There is a comorbid tic disorder
- The patient has GAD
- The SSRI has been given for one week
> Tic-related OCD responds better when a low-dose antipsychotic is added. "The patient has panic attacks" does not predict a benefit. "The patient has GAD" does not either. "The SSRI has been given for one week" is far too early to add anything, because the trial has barely begun.
:::
`;
