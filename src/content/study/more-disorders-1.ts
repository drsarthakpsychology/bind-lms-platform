/* Module · Eating, sleep, body, dissociative, sexual and impulse disorders, Part I (Starting level). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: body, sleep, self and impulses in plain words

## 1.1 Eating, weight and the body [core][starting]
Food is more than fuel. It is festivals, family and comfort. So when a person's eating goes wrong, everyone at home notices, and often everyone argues about it.

An [[eating disorder = a mental illness in which eating, and thoughts about food or weight, cause serious harm]] is not a fashion, a phase or stubbornness. It is a serious illness of mind and body together. **Anorexia nervosa has one of the highest death rates of any mental illness.** It can also be treated, and early help works best.

### The four main eating disorders
Look for three things: is the weight too low, are there binges, and what is the person afraid of?

- **Anorexia nervosa**: she eats far too little and her weight is dangerously low, yet she is terrified of gaining. She may see a big body in the mirror when others see a very thin one.
- **Bulimia nervosa**: she has [[binges = eating a very large amount in a short time while feeling unable to stop]] again and again. Then she tries to undo them, for example by vomiting or fasting. Her weight is often normal, so nobody notices.
- **Binge-eating disorder**: he binges and feels ashamed, but does not regularly try to undo it. This is the commonest of the four.
- **ARFID** (avoidant/restrictive food intake disorder): the person eats very little or very few foods, but not because of weight. The reason is fear of choking, dislike of certain textures, or little interest in food.

The attempts to undo a binge have a name you will need: [[compensatory behaviour = anything done to prevent weight gain after eating, such as vomiting, fasting or too much exercise]].

### Which eating problem fits best?
For each person, ask first: is there a worry about weight or shape?

:::widget sort
{"prompt": "Which eating problem fits best? Place each person.", "buckets": ["Anorexia nervosa", "Bulimia nervosa", "Binge-eating disorder", "ARFID"], "items": [{"text": "A 16-year-old in Pune eats very little, is dangerously thin, exercises even when she is ill, and says she is 'still fat'", "bucket": 0}, {"text": "A 22-year-old of normal weight eats a very large amount in secret, feels unable to stop, then vomits, most nights", "bucket": 1}, {"text": "A 40-year-old man eats large amounts late at night, feels out of control and disgusted, but never vomits or fasts", "bucket": 2}, {"text": "A 10-year-old eats only white rice and plain biscuits because other foods 'feel wrong' in his mouth; he has no worries about weight", "bucket": 3}, {"text": "A 25-year-old has lost a lot of weight after choking on fish, and now avoids all solid food out of fear", "bucket": 3}, {"text": "A 19-year-old athlete keeps her weight very low and panics at the thought of gaining even a kilo", "bucket": 0}]}
:::

### A first decision tree
Tap each branch. Notice that weight is the first question, before binges.

:::widget flow
{"title": "Which eating disorder? A first decision tree", "layout": "tree", "nodes": [{"id": "r", "label": "Disturbed eating causing harm", "detail": "Start with weight, binges, compensation and the reason for avoiding food."}, {"id": "an", "label": "Significantly low weight with fear of gaining", "detail": "Anorexia nervosa (restricting, or binge-eating/purging type).", "parent": "r"}, {"id": "bn", "label": "Binges plus regular compensation, weight not low", "detail": "Bulimia nervosa.", "parent": "r"}, {"id": "bed", "label": "Binges with distress, no regular compensation", "detail": "Binge-eating disorder.", "parent": "r"}, {"id": "arf", "label": "Avoidance from fear, texture or low interest, no weight worry", "detail": "Avoidant/restrictive food intake disorder (ARFID).", "parent": "r"}], "caption": "Some people with anorexia also binge and vomit. Low weight is what separates them from people with bulimia."}
:::

### Danger signs you must not miss
A starving body fails quietly. The person may say she is fine, and even look full of energy.

:::safety Get medical help today
Send the person to a doctor the same day if there is **fainting, chest pain, a very slow or uneven heartbeat, confusion, marked weakness, or refusal of fluids**. Do the same for fast weight loss, or repeated vomiting with weakness or cramps.

Ask about suicide too. If she has thoughts of ending her life, tell your senior **the same day** and do not leave her alone while you do it.
:::

You do not need to be sure of the diagnosis. You only need to notice the danger and pass it on.

### How deadly is anorexia?
Make a guess before you look.

:::widget guess
{"prompt": "Over about how many years of follow-up, out of every 100 people with anorexia nervosa, have around 5 died?", "min": 1, "max": 50, "unit": "years", "answer": [8, 12], "reveal": "About a decade. Roughly 5 in 100 people with anorexia die per decade of illness, from starvation, heart rhythm problems or suicide. This is why marked weight loss in anorexia needs a medical check without delay, and not only talking therapy.", "clinician": "People with anorexia are about 5 to 6 times as likely to die as others of the same age. About one in five of these deaths is a suicide. In bulimia the risk is about double. There is real hope too: about half recover fully, about a third improve, and about a fifth stay ill for many years."}
:::

### Myths that delay help
Each of these sentences has kept somebody away from treatment.

- **"Only rich, thin girls get this."** Boys and men get it too, and people of every body size, income and country.
- **"You can see it."** Most people with bulimia or binge-eating disorder are not thin.
- **"She just needs to eat."** Fear stops her, as strongly as fear of heights stops someone at a cliff edge.
- **"It is a phase."** Without treatment it can last for years and harm the heart, bones, teeth and fertility.

Men are missed most often. A man may talk about muscle, not thinness, and hide the illness behind gym training and supplements.

### Ordinary dieting or anorexia?
Many people diet before a wedding. Compare the two lists line by line. The difference is whether the person can stop.

:::widget compare
{"title": "Ordinary dieting or anorexia nervosa?", "a": {"label": "Ordinary dieting", "points": ["Wants to lose a few kilos for a wedding", "Stops when the goal is reached, or gives up", "Weight stays in the healthy range", "Self-worth rests on many things", "Eats normally with family on festival days"], "summary": "Dieting: a choice the person can set aside."}, "b": {"label": "Anorexia nervosa", "points": ["Keeps restricting even when underweight", "Intense fear of gaining weight, which grows as weight falls", "Sees herself as fat despite being thin", "Self-worth depends almost entirely on weight and shape", "Hides food, avoids family meals, over-exercises"], "summary": "Anorexia: a serious illness in which the drive to lose weight takes over."}, "caption": "Anorexia has one of the highest death rates of any mental disorder. Early help makes recovery more likely."}
:::

### How it looks in India
Eating disorders are missed in India. Surveys in city schools and colleges find worrying attitudes to food in about 10 to 25 in 100 students. Social media, fitness culture and remarks about looks before marriage add pressure.

Some patients here never say "I am scared of being fat". They say "Gas ho jaati hai" (I get gas), "Bhookh nahi lagti" (I am not hungry), or that they are fasting. So look at the pattern: the weight falls, meals are avoided, and she becomes upset when the family tries to help.

Religious fasting by itself is not an illness. Ask what happens when the fast ends. Can she eat with everyone else?

### Five questions that open the topic
The [[SCOFF = a five-question screening test for eating disorders]] is short enough for any clinic. Two or more "yes" answers mean: look closer.

1. Do you make yourself **s**ick because you feel uncomfortably full?
2. Do you worry that you have lost **c**ontrol over how much you eat?
3. Have you recently lost more than **o**ne stone in three months? (A stone is an old British measure. In clinic, simply ask about fast weight loss.)
4. Do you believe you are **f**at when others say you are too thin?
5. Would you say that **f**ood dominates your life?

A screening test never makes a diagnosis. It tells you whom to assess properly.

:::deeper How common are these illnesses?
Over a lifetime, about 0.5 to 1 in 100 women have anorexia, and about a third as many men. Bulimia affects about 1 to 2 in 100, and binge-eating disorder about 1.5 to 3 in 100. Most begin in the teens or early adult years, and binge-eating disorder often later. Good community figures from India are still few.
:::

### Aditi and the cousin's wedding
Read the case and choose. Look for the danger signs you have just learnt.

:::widget decide
{"scene": "Aditi, 15, from Gurugram, has lost a lot of weight over six months. She avoids family meals and says she 'isn't hungry'. Her periods have stopped. She feels dizzy when standing and is always cold. Her parents think she is 'just dieting for her cousin's wedding'.", "ask": "What do you advise?", "choices": [{"label": "Reassure the parents that teenage dieting is normal and she will grow out of it", "verdict": "harm", "outcome": "Months later Aditi collapses at school with a very slow heart rate and is admitted to intensive care.", "why": "Marked weight loss, stopped periods, dizziness and feeling cold are signs of serious starvation. Delay is dangerous."}, {"label": "Explain gently that this looks like an eating disorder, arrange an urgent medical check (weight, height, heart rate, blood pressure on standing, temperature, blood tests and ECG), and refer to an eating disorder service with family involvement", "verdict": "best", "outcome": "Her heart rate is 44 and potassium is low. She is admitted briefly for safe refeeding, then starts family-based treatment as an outpatient.", "why": "Early recognition, medical risk assessment and family-based treatment give adolescents with anorexia the best chance of recovery."}, {"label": "Tell Aditi she must eat more, or she will be punished", "verdict": "harm", "outcome": "She hides food and starts vomiting secretly.", "why": "Threats increase secrecy and fear. Eating disorders need specialist treatment and support for the family."}]}
:::

[[Family-based treatment = a therapy in which parents take charge of a child's meals until the child is well again]] is the best supported treatment at her age. You will learn how it works in [[treating eating disorders -> more-disorders/3.1]].

:::recall
1. Name the four main eating disorders. || Anorexia nervosa, bulimia nervosa, binge-eating disorder, ARFID.
2. How does bulimia differ from binge-eating disorder? || Bulimia includes regular compensatory behaviour such as vomiting; binge-eating disorder does not.
3. What makes ARFID different from anorexia? || No fear of weight gain or body image disturbance; avoidance is due to fear, sensory dislike or low interest.
4. Why is anorexia a medical emergency? || It has one of the highest death rates of any mental illness, from starvation, heart problems and suicide.
5. A client with an eating disorder says she has thought of ending her life. What do you do? || Take it seriously, stay with her, ask more, and tell a senior the same day.
:::

:::mcq
Q: A woman of normal weight binges in secret and vomits afterwards several times a week. The most likely diagnosis is:
- Anorexia nervosa
- *Bulimia nervosa
- ARFID
- Binge-eating disorder
> **Bulimia nervosa** fits: binges, then vomiting, at a normal weight. **Anorexia nervosa** needs a very low weight, and hers is normal. **ARFID** has no binges and no worry about weight. **Binge-eating disorder** has binges, but no regular vomiting afterwards.

Q: Which statement is true?
- Eating disorders only affect girls who come from rich homes in large cities
- You can always tell from a person's weight whether they have one or not
- *Eating disorders occur in all genders, sizes and countries, including India
- They are a phase that passes without help once the school years are over
> **Eating disorders occur in all genders, sizes and countries, including India**: this is true. **Eating disorders only affect girls who come from rich homes in large cities** is false: boys and men have them too, and are missed more often. **You can always tell from a person's weight whether they have one or not** is false, because most people with bulimia have a normal weight. **They are a phase that passes without help once the school years are over** is false: untreated, they can last for years.

Q: Farah, 20, says she has "gas" and cannot eat. Her weight has fallen fast, and today she fainted in class. What comes first?
- Advise antacids and a follow-up visit next month
- *Arrange a medical check today and tell your senior
- Ask her to keep a food diary and return in a week
- Reassure her family that students often lose weight
> **Arrange a medical check today**: fast weight loss with fainting is a danger sign, whatever the cause turns out to be. **Advise antacids** treats the word "gas" and misses the pattern. **Ask her to keep a food diary** may be useful later, but a week is too long to wait. **Reassure her family** would delay help for someone who may be in danger.
:::

## 1.2 Sleep in plain words [core][starting]
Eating restores the body by day. Sleep restores it by night, and the brain is busy the whole time. It sorts memories, clears waste and settles feelings.

Poor sleep makes almost every illness worse, and many mental illnesses disturb sleep. So "How is your sleep?" is one of the most useful questions you will ever ask.

### Sleep comes in cycles
A night is not one long block. It is made of [[sleep cycles = rounds of light, deep and dreaming sleep, each lasting about 90 minutes]], and there are four or five of them.

- **Light sleep** (called N1 and N2): you drift off, then settle. About half the night.
- **Deep sleep** (N3): the hardest to wake from. The body repairs itself. Most of it comes in the first half of the night.
- **REM sleep** (from "rapid eye movement"): the eyes dart, dreams are vivid, and the body lies still. Most of it comes towards morning.

In REM sleep the muscles are switched off for a while, so you do not act out your dreams. Remember this. Several sleep problems are this switch working at the wrong time.

### Drag through a night
Move along the night. Watch deep sleep fade and dreaming grow.

:::widget hypnogram
{"title": "Drag through a night of sleep", "caption": "Notice deep N3 sleep in the first cycles and longer REM periods towards morning, with brief awakenings that are normal and mostly forgotten."}
:::

### What each stage does
Tap each layer to see its job.

:::widget layers
{"title": "A night of sleep", "shape": "stack", "layers": [{"label": "Awake", "detail": "Brief awakenings are normal; most are not remembered."}, {"label": "REM sleep", "detail": "Vivid dreams with muscle paralysis; longer periods towards morning. Emotional memory processing."}, {"label": "Light sleep (N1, N2)", "detail": "About half the night. Sleep spindles help consolidate learning."}, {"label": "Deep sleep (N3)", "detail": "Slow waves; mostly in the first half of the night; physical restoration and growth hormone release."}], "caption": "Through the night the brain cycles down to deep sleep and up to REM about every 90 minutes; deep sleep dominates early, REM dominates late."}
:::

### Put the first cycle in order
Try it from memory.

:::widget timeline
{"prompt": "Order the stages of a healthy first sleep cycle, from lying down to the first dream.", "events": [{"label": "Awake, drowsy, eyes closed"}, {"label": "N1: drifting off, easily woken"}, {"label": "N2: settled light sleep"}, {"label": "N3: deep, slow-wave sleep"}, {"label": "Back up to lighter N2"}, {"label": "REM sleep: the first, short dream period"}], "why": "A cycle lasts about 90 minutes and repeats four or five times. Early cycles hold more deep sleep; later ones hold longer REM periods, which is why vivid dreams come towards morning."}
:::

### What makes you sleepy
Two systems decide when you sleep.

**Sleep pressure** builds while you are awake. A chemical called [[adenosine = a substance that collects in the brain during waking hours and makes you sleepy]] collects, hour by hour. Sleep clears it. Tea and coffee work by blocking it, so you feel awake although the pressure is still there.

**The body clock** runs over about 24 hours and is set mainly by light. Its proper name is the [[circadian rhythm = the body's own daily clock, which sets the time for sleep, hormones and temperature]]. When it gets dark, the brain releases [[melatonin = a hormone released in darkness that tells the body it is night]].

:::analogy Two dials
Imagine two dials. One is sleep pressure, which fills up the longer you are awake, like a tank. The other is the body clock, which opens the "sleep gate" at night. Good sleep happens when the tank is full and the gate is open. Napping in the evening empties the tank; bright screens at night keep the gate closed.
:::

### See the two systems together
Follow the two lines through the day. You sleep best where pressure is high and the clock also says "night".

:::widget figure
{"id": "two-process-sleep"}
:::

### Where sleep lives in the brain
Sleep is not the brain switched off. Some centres keep you awake, others bring sleep, and they hold each other in check. The brain topic explains them in [[stress, sleep and the body clock -> brain/4.1]].

:::widget figure
{"id": "sleep-centres"}
:::

### How much sleep is enough?
Guess first.

:::widget guess
{"prompt": "How many hours of sleep do most adults need each night to feel and function well?", "min": 3, "max": 12, "unit": "hours", "answer": [7, 9], "reveal": "Most adults need about 7 to 9 hours. Teenagers need more, about 8 to 10, and their body clocks naturally shift later, which collides with early school and coaching timings. Older adults sleep more lightly but still need about 7 to 8 hours.", "clinician": "Expert groups advise at least 7 hours for adults, 8 to 10 for teenagers and about 9 to 12 for schoolchildren. People who sleep too little for years have more diabetes, high blood pressure, depression and accidents."}
:::

### The common sleep problems
You will learn each one properly later. For now, know the five families.

- **Insomnia**: you have the chance to sleep but cannot, and the next day suffers.
- **Too much sleepiness**: you doze off in the day. One cause is [[sleep apnoea = an illness in which breathing stops again and again during sleep]], with loud snoring. Another is [[narcolepsy = a brain illness with sudden attacks of sleep in the day]].
- **A shifted body clock**: a teenager cannot sleep before 2 a.m. and cannot wake for school. Once asleep, he sleeps well.
- **Odd events in sleep**: sleepwalking, night terrors, nightmares.
- **Restless legs**: an urge to move the legs in the evening.

:::safety Sleepy at the wheel
Someone who dozes while driving can die or kill someone today. Tell him not to drive until he has been checked, and tell your senior. It does not matter yet what the cause is.
:::

### Habits that protect sleep
Good habits feed both systems: they build pressure and steady the clock.

- Wake at the **same time** every day, Sundays too.
- Get **daylight** in the morning, and move in the day.
- No tea, coffee, cola or energy drinks after midday.
- Put screens away well before bed. Keep the room dark, quiet and cool.
- Use the bed for sleep and sex only. If sleep does not come, get up, do something calm, and return when sleepy.

Alcohol is a trap. It helps you drop off, then breaks up the second half of the night.

### Helps sleep or harms sleep?
:::widget sort
{"prompt": "Helps sleep or harms sleep? Place each habit.", "buckets": ["Helps sleep", "Harms sleep"], "items": [{"text": "Waking at the same time every day, even on Sundays", "bucket": 0}, {"text": "Two cups of strong coffee at 8 p.m. to finish an assignment", "bucket": 1}, {"text": "Scrolling reels in bed until 2 a.m.", "bucket": 1}, {"text": "A walk in the morning sunlight", "bucket": 0}, {"text": "A 'peg' of whisky to fall asleep", "bucket": 1, "why": "Alcohol may help you drop off but causes broken, poor-quality sleep later in the night."}, {"text": "Getting out of bed to read quietly when unable to sleep for a long time", "bucket": 0}, {"text": "A two-hour nap at 6 p.m.", "bucket": 1}]}
:::

### Asking about sleep in clinic
"I don't sleep" can mean many things. Ask: What time do you go to bed? When do you fall asleep? How often do you wake? When do you get up? How do you feel in the day? Does anyone hear you snore or stop breathing?

A [[sleep diary = a daily record of bedtime, sleep, waking and naps, kept for about two weeks]] is better than memory. Two short scales help as well:

- **Insomnia Severity Index**, 0 to 28: how bad the insomnia is.
- **Epworth Sleepiness Scale**, 0 to 24: how easily the person dozes off. Above 10 means too sleepy.

Remember life in India too: night shifts, long travel, coaching classes at dawn, heat, noise, and a whole family in one room.

:::deeper What a sleep study measures
In a [[polysomnography = a night in a sleep laboratory with brain waves, breathing, oxygen, muscles and heart recorded together]] the stages can be counted. A healthy adult has about 5% N1, 50% N2, 15 to 20% N3 and 20 to 25% REM. The first REM period comes after about 70 to 120 minutes. In depression it often comes earlier, and most antidepressants reduce REM sleep.
:::

:::recall
1. Name the three main types of sleep. || Light sleep (N1, N2), deep sleep (N3), REM sleep.
2. What two systems control sleep? || Sleep pressure (adenosine) and the body clock (circadian rhythm, set by light, with melatonin).
3. How many hours do most adults need? || About 7 to 9.
4. Name four good sleep habits. || Regular times, morning light, limiting caffeine and alcohol, screens off before bed, a dark quiet room, getting up if unable to sleep.
:::

:::mcq
Q: A 17-year-old cannot fall asleep before 2 a.m. and cannot wake for school, but sleeps well from 2 a.m. to 10 a.m. on holidays. The most likely problem is:
- Insomnia from depression, on school days only
- *A delayed body clock (delayed sleep phase)
- Narcolepsy that begins in the teenage years
- Sleep apnoea with a mild lack of oxygen
> **A delayed body clock (delayed sleep phase)** fits: he sleeps long and well, only at a later time. **Insomnia from depression, on school days only** does not fit: it would spoil his sleep on holidays too. **Narcolepsy that begins in the teenage years** brings sudden sleep attacks in the day, even after a full night. **Sleep apnoea with a mild lack of oxygen** gives snoring and sleep that does not refresh, at any hour.

Q: Alcohol at bedtime:
- Improves sleep quality if it is a small and regular amount
- *Helps falling asleep but fragments sleep later in the night
- Has no effect on sleep once the body has become used to it
- Treats insomnia as well as a sleeping tablet in most people
> **Helps falling asleep but fragments sleep later in the night** is what alcohol does. **Improves sleep quality if it is a small and regular amount** is wrong: sleep becomes lighter and more broken. **Has no effect on sleep once the body has become used to it** is wrong, as anyone who has woken at 3 a.m. after drinking knows. **Treats insomnia as well as a sleeping tablet in most people** is wrong: used nightly, it makes insomnia worse and can lead to dependence.

Q: Imran, 24, drinks strong tea at 9 p.m. and lies awake. What has the tea done?
- It has reset his body clock to a later time zone
- *It is blocking the chemical that builds sleep pressure
- It has stopped his brain from making any melatonin
- It has cleared away the sleep pressure of the day
> **It is blocking the chemical that builds sleep pressure**: caffeine sits where adenosine should act. **It has reset his body clock** is not the main effect: light is what sets the clock. **It has stopped his brain from making any melatonin** is too strong; darkness still releases it. **It has cleared away the sleep pressure** is wrong: the pressure is still there, only hidden, and only sleep clears it.
:::

## 1.3 When the body carries distress [core][starting]
You have seen how fear can change eating, and how worry can break sleep. The body can also carry distress more directly, as pain, weakness or fits.

Many people go from doctor to doctor with symptoms that tests do not explain. This is one of the commonest situations in medicine. How you speak in the first five minutes can decide whether the person gets better.

### Three ideas to start with
1. **The symptom is real.** She is not acting. The pain hurts and the leg does not move.
2. **Mind and body are one system.** Your stomach turns before an exam, and your face burns with shame. Stress, low mood and old fear change how nerves work and how strongly the body is felt.
3. **"Nothing is wrong" is the wrong message.** She hears: "He thinks I am lying." Then she looks for another doctor and another test.

:::word Two words that respect the patient
Write **functional symptom** or **persistent physical symptoms**. Avoid "hysterical", "pseudoseizure" and "it is all in the mind".
:::

### When to look for disease first
A calm explanation never replaces a proper examination. People with distress get strokes and infections too.

:::safety Send for medical care now
**New** weakness or numbness, especially on one side. Trouble speaking. A first fit, or a fit that does not stop. The worst headache of the person's life. Chest pain or trouble breathing. Fever with confusion. New trouble passing urine, or numbness around the seat, with back pain.

Do not decide by yourself that it is "only stress".
:::

### The conditions, in plain words
Two questions sort them: is it done on purpose, and if so, for what?

**Not on purpose:**
- **Somatic symptom disorder**: a body symptom, plus so much worry and effort around it that it takes over life.
- **Illness anxiety disorder**: few symptoms or none, but strong fear of having a serious disease.
- **Functional neurological disorder**, or FND: weakness, shaking, numbness or fits, because the nervous system is **working** wrongly without being damaged. An older name is conversion disorder.

**On purpose:**
- **Factitious disorder**: the person secretly fakes or causes illness, to be cared for as a patient. It is a mental disorder.
- **Malingering**: faking for a reward, such as money or leave from duty. It is not a mental disorder.

### Software, not hardware
This comparison helps patients more than any long explanation.

:::analogy Software, not hardware
In a stroke, part of the brain's "hardware" is damaged, and scans show it. In functional neurological disorder, the hardware is intact, but the "software" that sends and receives signals is running wrongly, so a limb won't move or a fit happens. Scans are normal, but the problem is real. And software problems can often be retrained.
:::

Try saying it to a friend in Hindi. "Machine theek hai, par signal galat ja raha hai." (The machine is fine, but the signal is going wrong.)

### Real symptoms or faking?
Students often mix up "no disease found" with "not true". Read both lists and note the word **control**.

:::widget compare
{"title": "Functional symptoms or faking?", "a": {"label": "Functional and somatic symptoms", "points": ["The symptom is real and not under conscious control", "A weak leg or seizure-like attacks without a structural cause", "The person is genuinely distressed and disabled", "Treatment explains the diagnosis and builds recovery"], "summary": "Functional: a genuine problem in how the nervous system works, not a pretence."}, "b": {"label": "Factitious disorder and malingering", "points": ["Symptoms are produced or exaggerated deliberately", "Factitious: to take on the sick role, without an obvious outside gain", "Malingering: for an outside reward, such as money or avoiding duty", "Malingering is not a mental disorder"], "summary": "Intentional: the person knowingly creates or exaggerates the symptom."}, "caption": "Most people with unexplained physical symptoms are not faking. Calling them liars damages trust and delays help."}
:::

### The words patients use
In many homes nobody says "I am depressed". The body says it. These sentences are the start of a conversation, not a mistake to correct.

:::sounds How distress is described through the body in Indian clinics
- "Kamzori hai, haath-pair mein jaan nahi." (Weakness, no strength in my hands and legs.)
- "Ghabrahat hoti hai, dil baith jaata hai." (Panicky feeling, my heart sinks.)
- "Sar bhaari rehta hai, gas chadhti hai." (My head feels heavy, gas rises up.)
- "Jalan hoti hai pure sharir mein." (Burning all over my body.)
- "Dhat jaata hai, isliye kamzori hai." (Semen is being lost, that's why I'm weak.)
:::

Ask what the word means to that person, and since when. Then ask about sleep, worry, sadness and home. For Dhat, see [[body symptoms in detail -> more-disorders/2.5]].

### How health worry feeds itself
Follow the circle once around. It is the same trap as in [[a panic attack -> anxiety/2.2]]: fear makes the body louder.

:::widget flow
{"title": "How health anxiety keeps itself going", "layout": "cycle", "nodes": [{"id": "a", "label": "A body sensation", "detail": "A headache, a lump, a skipped heartbeat."}, {"id": "b", "label": "Catastrophic thought", "detail": "'This must be a tumour.'"}, {"id": "c", "label": "Anxiety", "detail": "Fear makes the body more aroused, producing more sensations."}, {"id": "d", "label": "Checking and reassurance", "detail": "Searching online, examining the body, asking for tests: brief relief."}, {"id": "e", "label": "Doubt returns", "detail": "Relief fades; attention to the body increases, so more sensations are noticed."}], "caption": "CBT breaks the cycle by reducing checking and reassurance, testing beliefs and shifting attention."}
:::

Checking and asking for one more test feel good for an hour. That is why they are so hard to give up.

### Mrs Yadav wants one more scan
What would you say to her?

:::widget decide
{"scene": "Mrs Yadav, 38, from Lucknow, has visited five doctors in a year for headaches, burning feet and tiredness. Every test, including an MRI, has been normal. The last doctor told her, 'Nothing is wrong with you, it's just tension.' She is upset and asks you for 'one more scan to find the real problem'.", "ask": "What is the most helpful approach?", "choices": [{"label": "Order another MRI to reassure her", "verdict": "ok", "outcome": "The scan is normal. She feels relieved for a week, then the worry returns and she asks for another test.", "why": "Repeated tests give short-lived reassurance and can reinforce the belief that something is being missed."}, {"label": "Take her symptoms seriously, explain that they are real and can come from how the nervous system and stress interact, ask about mood, worries and life stresses, agree on regular scheduled visits rather than new tests, and offer treatment for any anxiety or depression", "verdict": "best", "outcome": "She talks about her husband's drinking and money worries. With regular visits, an antidepressant for her low mood and pain, and counselling, her symptoms ease and doctor visits fall.", "why": "Acknowledging real symptoms, explaining them positively, exploring psychosocial factors and offering a steady relationship with one clinician help most."}, {"label": "Tell her she is wasting doctors' time", "verdict": "harm", "outcome": "She goes to another doctor who orders unnecessary invasive tests.", "why": "Dismissal increases distress and drives repeated, sometimes harmful, investigations."}]}
:::

### The harm that care can do
Well-meant medicine can make things worse. The word is [[iatrogenic harm = harm caused by medical care itself]].

- Scan after scan keeps fear alive.
- An operation "to be safe" can leave real pain behind.
- Strong painkillers can bring dependence.
- "Nothing is wrong" ends trust.

What helps is simple and slow: one doctor, planned visits, an honest name for the problem, and care for the sadness or worry that goes with it.

:::deeper How common is this?
In clinics for the nerves, about a third of new patients have symptoms that are largely or wholly functional. In general practice they make up a large share of all visits. In India, fits of this kind are seen often in young women, many of whom live with family conflict and have little say in their own lives.
:::

:::recall
1. Are functional symptoms real? || Yes; they are genuinely experienced and often disabling.
2. What is functional neurological disorder? || Real neurological symptoms caused by altered nervous system function, not structural damage.
3. How does factitious disorder differ from malingering? || Factitious: deliberate faking without obvious outside reward; malingering: faking for an outside reward, and not a mental disorder.
4. Why is "nothing is wrong with you" unhelpful? || It leaves people feeling disbelieved and drives more tests and doctors.
:::

:::mcq
Q: A young woman has seizures with her eyes tightly closed, side-to-side head movements and full recall afterwards. Her EEG during an attack is normal. The most likely diagnosis is:
- Epilepsy of the frontal lobe
- *Functional (dissociative) seizures
- Malingering to get sick leave
- Syncope from standing too long
> **Functional (dissociative) seizures** fit all the signs, and the normal EEG **during** an attack settles it. **Epilepsy of the frontal lobe** usually has open eyes and little memory of the attack, and the EEG changes during a big fit. **Malingering to get sick leave** needs a reward and a decision to pretend, and nothing here points to that. **Syncope from standing too long**, a faint, is short and limp, with a drop in blood pressure.

Q: A man fakes back pain to obtain compensation after an accident. This is:
- Factitious disorder
- Somatic symptom disorder
- *Malingering
- Functional neurological disorder
> **Malingering** is right: he pretends, and he wants money. **Factitious disorder** has no outside reward; the person wants to be a patient. **Somatic symptom disorder** has a real symptom and real worry, with no faking. **Functional neurological disorder** is not done on purpose.

Q: Latha, 34, has had normal tests for burning feet and tiredness. Which sentence is the best start?
- "All your reports are normal, so there is nothing wrong with you now."
- "It is only tension, so please try to stop thinking about it so much."
- *"Your symptoms are real, and I would like to understand them with you."
- "Let us repeat every test once more, so that you can stop worrying."
> **"Your symptoms are real"** builds trust and opens the talk about her life. **"All your reports are normal"** sounds to her like "you are lying". **"It is only tension"** makes the problem small and asks for something she cannot do. **"Let us repeat every test"** calms her for a few days and then feeds the worry.
:::

## 1.4 Dissociation, sexuality, gender and impulses [core][starting]
So far the body has done the talking. This section covers four areas that people often do not talk about at all, from shame or fear of being judged. Your calm voice is the first treatment.

### When parts of the mind disconnect
Have you ever reached home and not remembered the road? Your body drove while your mind was elsewhere. That is mild [[dissociation = a break between things that normally go together, such as thoughts, memories, feelings and the sense of self]].

It becomes a disorder when it is strong, returns often and spoils life. It is often the mind's way of getting distance from something unbearable.

- **Depersonalisation**: "I am watching myself from outside."
- **Derealisation**: "The world looks like a film. Nothing feels real."
- **Dissociative amnesia**: an important part of the person's own life is gone from memory, usually after something terrible.
- **Dissociative identity disorder**: two or more separate identities, with gaps in memory. It is rare, and experts argue about it.

### Knowing that it is a feeling
In depersonalisation and derealisation, the person knows that it is only a feeling. Clinicians say [[reality testing = knowing the difference between what one feels or imagines and what is real]] is intact. In [[psychosis -> psychosis/0.1]] it is lost.

The picture goes from everyday dissociation to disorder. Read it from the bottom up.

:::widget layers
{"title": "From everyday dissociation to disorder", "shape": "stack", "layers": [{"label": "Dissociative identity disorder", "detail": "Two or more identity states with memory gaps. Rare and debated."}, {"label": "Dissociative amnesia and fugue", "detail": "Loss of important personal memories, sometimes with travel and loss of identity."}, {"label": "Possession trance or dissociative seizures", "detail": "Involuntary, distressing episodes outside accepted practice."}, {"label": "Depersonalisation and derealisation", "detail": "Feeling unreal or detached, with reality testing intact."}, {"label": "Everyday dissociation", "detail": "Daydreaming, absorption, driving on autopilot. Normal."}]}
:::

### Trance is not always an illness
**Trance and possession** need special care in India. A woman who enters a trance at a temple festival, as others there expect, is not ill. It may be a disorder when it comes unwanted, outside such a setting, and brings suffering. So ask the family what they make of it, and ask her how she feels about it.

### Talking about sexual health
Sexual problems are common and treatable, yet patients hardly ever bring them up. So you ask, politely and as a routine, and in private.

Common ones are low desire, trouble with erection, ejaculating too early, trouble reaching orgasm, and pain with sex. Many medicines cause them, above all antidepressants and antipsychotics.

You can say: "Many people on this medicine notice a change in their sex life. Has that happened to you?" With the word "many", he is no longer alone.

### Vikram wants to stop his tablets
He looks embarrassed. What do you do?

:::widget decide
{"scene": "Vikram, 32, has been taking sertraline for depression for three months and feels much better. At a follow-up in Jaipur, he seems hesitant and says he wants to stop the medicine. When asked gently why, he looks embarrassed.", "ask": "What do you do?", "choices": [{"label": "Tell him he must continue the medicine because it is working", "verdict": "ok", "outcome": "He agrees but stops it secretly, and his depression returns.", "why": "There is a reason he wants to stop. Not finding it out risks hidden non-adherence."}, {"label": "Normalise and ask directly: 'Some people notice changes in sexual function on this medicine, such as delayed ejaculation or low desire. Has anything like that happened?'", "verdict": "best", "outcome": "He admits to delayed ejaculation causing strain in his marriage. You discuss options, such as a dose adjustment or switching to an alternative with fewer sexual side effects, and he stays on treatment.", "why": "Sexual side effects are common, under-reported and a leading reason for stopping antidepressants. Asking directly and offering solutions keeps people well."}, {"label": "Let him stop at once", "verdict": "harm", "outcome": "He has discontinuation symptoms and relapses.", "why": "Stopping suddenly can cause discontinuation symptoms and relapse; the side effect can be managed."}]}
:::

### Gender identity is not an illness
[[Gender identity = a person's own inner sense of being a man, a woman, both, neither or another gender]] usually matches the sex written down at birth. For **transgender** people it does not. **Being transgender is not a mental illness.**

Some transgender people feel strong distress about the mismatch. That distress is called [[gender dysphoria = distress because one's gender identity does not match the sex assigned at birth]]. Much suffering also comes from outside: insults, violence, being thrown out of home.

In India, hijra and other communities have a long history. The Supreme Court recognised transgender people's rights in 2014. The law on certificates changed in 2026, and you will read about it in [[sexuality, gender and the law -> more-disorders/2.7]].

Who a person **is** and whom a person **loves** are two separate things. Neither needs a cure. Attempts to change them do harm.

### Urges that feel too strong
Some people feel an urge, a rising tension, and then relief when they give in. Afterwards comes shame. This is the pattern of the [[impulse control disorders = conditions in which a person repeatedly fails to resist an urge that harms them or others]].

- **Intermittent explosive disorder**: sudden rage, far too big for the trigger.
- **Kleptomania**: stealing things the person neither needs nor wants.
- **Pyromania**: setting fires out of fascination and for the relief it brings.

An explanation is not an excuse. If anyone at home is being hurt, their safety comes first.

### Myth or fact?
:::widget sort
{"prompt": "Myth or fact? Place each statement.", "buckets": ["Myth", "Fact"], "items": [{"text": "Being transgender is a mental illness", "bucket": 0, "why": "ICD-11 has moved gender incongruence out of the mental disorders chapter."}, {"text": "Antidepressants can cause sexual problems, which should be asked about", "bucket": 1}, {"text": "Feeling unreal briefly under extreme stress can happen to healthy people", "bucket": 1}, {"text": "Everyone who reports being possessed has a mental illness", "bucket": 0, "why": "Possession experiences within accepted religious practice, without distress, are not a disorder."}, {"text": "Sexual problems are rare and not worth asking about", "bucket": 0}, {"text": "Same-sex attraction can be 'cured' by therapy", "bucket": 0, "why": "Sexual orientation is not an illness. Conversion therapy is harmful and treated as professional misconduct in India."}, {"text": "Kleptomania involves stealing things the person does not need", "bucket": 1}]}
:::

### When silence hides danger
Shame keeps people alone, and being alone with shame is dangerous. Transgender people who are rejected, people after sexual violence, and people with sudden lost memory have a higher risk of suicide.

:::safety Ask, and do not keep it to yourself
Ask directly: "Have you had thoughts of ending your life?" Asking does not put the idea there. If the answer is yes, stay with the person and tell your senior **the same day**. How to ask is explained in [[warning signs, and how to ask -> suicide/0.4]].

If anyone under 18 tells you about sexual abuse, the law says it must be reported. Go to your senior at once.
:::

:::recall
1. What is dissociation? || A disconnection between thoughts, memories, feelings, actions and sense of self that normally go together.
2. What is the difference between depersonalisation and derealisation? || Depersonalisation: feeling detached from oneself; derealisation: feeling the world is unreal.
3. Is being transgender a mental illness? || No; distress from incongruence may be gender dysphoria.
4. Name three impulse control disorders. || Intermittent explosive disorder, kleptomania, pyromania.
:::

:::mcq
Q: A woman feels as if she is watching herself from outside her body and knows it is not really happening. This is:
- An early psychosis
- *Depersonalisation
- Derealisation
- Possession state
> **Depersonalisation** is right: she feels outside **herself**. **An early psychosis** is wrong, because she knows that it is not really happening. **Derealisation** is the feeling that the **world** is unreal. **Possession state** means that another being seems to take over, and she does not say that.

Q: Why should you ask about sexual function when prescribing an SSRI?
- It is not relevant to the treatment of depression, but the law asks for it to be recorded in the notes
- *Sexual side effects are common, rarely volunteered, and a leading reason for stopping treatment
- SSRIs improve sexual function in most people, so the answer shows whether the tablets are being taken
- Only women are affected, and they are less likely than men to stop their tablets because of it
> **Sexual side effects are common, rarely volunteered, and a leading reason for stopping treatment**, so you ask. **It is not relevant to the treatment of depression, but the law asks for it to be recorded in the notes** is wrong: many people stop their tablets for this reason. **SSRIs improve sexual function in most people, so the answer shows whether the tablets are being taken** is wrong; they often lower desire and delay orgasm. **Only women are affected, and they are less likely than men to stop their tablets because of it** is wrong: men have them just as much.

Q: Selvi enters a trance every year at her village festival, as others there do, and is well afterwards. How do you see this?
- It is a dissociative disorder, because she loses control of herself
- It is a psychotic illness, because she feels a goddess in her body
- It is malingering, because she gets the attention of the villagers
- *It is part of her religious life, because it is shared and harmless
> **It is part of her religious life** is right: accepted in her community, and she is well. **It is a dissociative disorder** would need unwanted episodes that bring suffering, and hers do not. **It is a psychotic illness** ignores that the experience is shared, expected and ends with the ritual. **It is malingering** needs faking for a reward, and nobody here is pretending.
:::

## 1.5 Level check · Starting [core][starting]
Twelve or more right out of fifteen opens the Beginner level.

:::mcq
Q: Which eating disorder has one of the highest death rates in psychiatry?
- Binge-eating disorder
- ARFID
- *Anorexia nervosa
- Pica
> **Anorexia nervosa** is right: about 5 in 100 die in each decade of illness, from starvation and from suicide. **Binge-eating disorder** harms health slowly, mainly through weight, diabetes and heart disease. **ARFID** can be serious, but its death rate is not known to be as high. **Pica**, eating things that are not food, is rarely fatal.

Q: Binges without regular compensatory behaviour describe:
- Bulimia nervosa
- *Binge-eating disorder
- Anorexia nervosa
- ARFID in a young adult
> **Binge-eating disorder** is right: binges and distress, without those attempts. **Bulimia nervosa** has binges **and** regular attempts to undo them. **Anorexia nervosa** is about very low weight. **ARFID in a young adult** has no binges.

Q: A child eats very few foods because of textures, with no concern about weight. This suggests:
- Anorexia nervosa
- *ARFID
- Bulimia nervosa
- Normal picky eating always
> **ARFID** fits: the texture is the problem, not the weight. **Anorexia nervosa** would show fear of weight gain. **Bulimia nervosa** needs binges. **Normal picky eating always** goes too far; when growth, health or daily life suffers, it is a disorder.

Q: Most adults need about how much sleep?
- 4 to 5 hours
- *7 to 9 hours
- 10 to 12 hours
- 3 hours
> **7 to 9 hours** is right for most adults. **4 to 5 hours** is too little for almost everyone. **10 to 12 hours** is what schoolchildren need. **3 hours** is dangerous if it goes on.

Q: Vivid dreaming mostly happens in:
- Deep sleep
- *REM sleep
- Light sleep only
- Waking
> **REM sleep** is right, and it is longest towards morning. **Deep sleep** is for repair, with few vivid dreams. **Light sleep only** is wrong. **Waking** is not sleep at all.

Q: Which habit harms sleep?
- Regular wake times
- Morning light
- *Late-evening caffeine
- A dark bedroom
> **Late-evening caffeine** is the harmful one: it blocks adenosine, the chemical of sleep pressure. **Regular wake times** steady the body clock. **Morning light** sets it. **A dark bedroom** helps melatonin.

Q: Loud snoring, pauses in breathing and daytime sleepiness suggest:
- Narcolepsy
- *Sleep apnoea
- Insomnia
- Restless legs
> **Sleep apnoea** fits all three signs. **Narcolepsy** gives sleep attacks, without the pauses in breathing. **Insomnia** is trouble sleeping, not loud snoring. **Restless legs** is an urge to move in the evening.

Q: Functional symptoms are best described as:
- Imaginary symptoms in a person under stress
- Always faked, to get care or to avoid work
- *Real symptoms from altered nervous system function
- Always caused by structural damage in the brain
> **Real symptoms from altered nervous system function** is right: software, not hardware. **Imaginary symptoms in a person under stress** is wrong: the person truly has them. **Always faked, to get care or to avoid work** is wrong, and it hurts patients. **Always caused by structural damage in the brain** is wrong, because the structure is intact.

Q: Faking illness for compensation is:
- Factitious disorder
- *Malingering
- Somatic symptom disorder
- Illness anxiety disorder
> **Malingering** is right: money is the goal. **Factitious disorder** has no outside reward. **Somatic symptom disorder** has no faking. **Illness anxiety disorder** is honest fear of disease.

Q: Faking or inducing illness without an obvious external reward is:
- *Factitious disorder
- Malingering
- Conversion disorder
- Hypochondriasis
> **Factitious disorder** is right: the person wants to be cared for as a patient. **Malingering** has an outside reward. **Conversion disorder**, the older name for functional neurological disorder, is not done on purpose. **Hypochondriasis** is fear of illness, not faking.

Q: A common Indian idiom of distress expressed through the body is:
- Hearing voices of the dead that speak in the mother tongue
- *'Kamzori' (weakness) and 'ghabrahat' (panicky feeling)
- Grandiosity, with talk of great powers from a family god
- Elation, with singing and dancing for several days and nights
> **'Kamzori' (weakness) and 'ghabrahat' (panicky feeling)** are heard every day in Indian clinics. **Hearing voices of the dead that speak in the mother tongue** is a symptom of psychosis, not a common way to speak of stress. **Grandiosity, with talk of great powers from a family god** and **elation, with singing and dancing for several days and nights** belong to mania.

Q: Feeling that the world is unreal, like a dream, is:
- Depersonalisation
- *Derealisation
- Delusion
- Hallucination
> **Derealisation** is right: the **world** seems unreal. **Depersonalisation** is feeling detached from **oneself**. **Delusion** is a fixed false belief, and here the person knows it is only a feeling. **Hallucination** is seeing or hearing something that is not there.

Q: Which statement is true?
- Transgender identity is a mental illness that needs treatment before any legal change of name
- *Gender dysphoria refers to distress about incongruence between gender identity and assigned sex
- Conversion therapy is recommended when a person is young and the family asks for it in writing
- Gender identity always matches assigned sex once a person has reached the age of eighteen
> **Gender dysphoria refers to distress about incongruence between gender identity and assigned sex** is right. **Transgender identity is a mental illness that needs treatment before any legal change of name** is false. **Conversion therapy is recommended when a person is young and the family asks for it in writing** is false: it does harm, and in India it is professional misconduct. **Gender identity always matches assigned sex once a person has reached the age of eighteen** is false.

Q: Kleptomania involves:
- Stealing for money, alone or with others, after careful planning
- *Stealing items not needed, with tension before and relief after
- Setting fires on purpose, with interest in flames and fire engines
- Explosive anger out of proportion to a small cause, then regret
> **Stealing items not needed, with tension before and relief after** is right. **Stealing for money, alone or with others, after careful planning** is ordinary theft. **Setting fires on purpose, with interest in flames and fire engines** is pyromania. **Explosive anger out of proportion to a small cause, then regret** is intermittent explosive disorder.

Q: A man stops his antidepressant because of embarrassing sexual side effects. The best approach is to:
- Ignore it, since talking about it may make other patients stop too
- *Ask directly and offer solutions such as dose change or switching
- Tell him to tolerate it, since his mood matters more than this does
- Stop all treatment until his sexual function is back to normal
> **Ask directly and offer solutions such as dose change or switching** keeps him well, and the doctor decides on the change. **Ignore it, since talking about it may make other patients stop too** loses the patient. **Tell him to tolerate it, since his mood matters more than this does** usually ends with tablets in the dustbin. **Stop all treatment until his sexual function is back to normal** risks a relapse.
:::
`;
