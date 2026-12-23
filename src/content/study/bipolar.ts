import { act } from "@/lib/study/activities";
import type { ModuleMeta } from "@/lib/study/types";
import { qaBank } from "./bipolar-qa";

export const meta: ModuleMeta = {
  id: "bipolar",
  num: 6,
  title: "Bipolar and related disorders",
  emoji: "🎢",
  tagline: "Highs, lows, the medicines that keep people well, and what research is finding",
  when: "Mood disorders",
  outcomes: [
    "Explain in plain words what mania is, how it differs from happiness, and why past highs matter in every depressed patient",
    "State the criteria for manic and hypomanic episodes, and tell bipolar I, bipolar II, cyclothymia, mixed features and rapid cycling apart",
    "Plan treatment for acute mania, bipolar depression and maintenance, including lithium dosing, monitoring and toxicity",
    "Work with families, use the Mental Healthcare Act 2017 safeguards, and build a relapse signature",
    "Explain how mood stabilisers work, and the honest evidence on new treatments, genetics, metabolism and new frameworks, with ICD-11 differences",
  ],
  writeTask:
    "On paper, from memory: the 7 manic symptoms (DIGFAST) with the duration and number rules for mania and hypomania, the definitions of bipolar I, II, cyclothymia, mixed features and rapid cycling, and a three-part treatment plan (acute mania, bipolar depression, maintenance) including lithium levels, monitoring, toxicity signs and the things that raise levels. Then check and correct in red.",
  activities: [
    act.lesson("mood-2", "Quiz: mania and bipolar", "Episode rules and specifiers."),
    act.scenarios("bipolar", "Patient case: the ₹2 lakh week", "A manic patient who feels better than ever."),
    act.lesson("ms-1", "Quiz: lithium", "Levels, toxicity and monitoring."),
    act.coach("pharmacology", "Coach: medicines", "Mood stabilisers and antipsychotics you confuse."),
  ],
  noteId: "bipolar",
};

export const text = String.raw`

# Part 0 · Starting: highs, lows and what "bipolar" means

## 0.1 Mood can go up as well as down [core][starting]
Healthy mood moves with life and then comes back to its usual level, as you saw in [[what mood is -> depression/0.1]]. Most people know that mood can sink too low. Fewer know that it can also rise too high, and that a high can be an illness too.

### Two poles of mood
In [[bipolar disorder = an illness with episodes of very high mood and, in most people, episodes of depression too]], a person has periods of illness at both ends of the mood scale. "Bi" means two and "polar" means ends, like the two ends of a magnet.

- The low end is [[depression = an illness in which mood, thinking, body and daily life all sink together and stay low]].
- The high end is [[mania = a severe high, with little sleep, racing ideas and risky actions, that seriously disrupts life]].
- A milder high is called [[hypomania = a milder, shorter high that others notice but that does not seriously disrupt life]]. "Hypo" means "under", so the word means "less than mania".

Start in the middle of the picture, at usual mood, and then read up and down. Notice that there is an ordinary step between "usual" and "ill" on the low side.

:::widget layers
{"title": "The mood scale, from top to bottom", "shape": "stack", "layers": [{"label": "Mania", "detail": "Very high or irritable for days, little sleep without tiredness, racing ideas, risky actions, sometimes false beliefs. Life is seriously disrupted."}, {"label": "Hypomania", "detail": "A milder, shorter high. Others notice the change, but life carries on and there are no false beliefs."}, {"label": "Usual mood", "detail": "The person's own normal: up with good news, down with bad, and back again."}, {"label": "Low patch", "detail": "Ordinary sadness or stress that passes."}, {"label": "Depression", "detail": "A long, wide, deep low that changes sleep, energy and thinking and stops the person living their life."}], "caption": "Bipolar disorder means episodes at the top as well as the bottom of this scale, with usual mood in between for many people."}
:::

### A high is not simply happiness
Think of the day you got good news. You were thrilled. Yet you still slept that night, you listened when a friend spoke, and by the next day you had calmed down.

In a manic high none of that happens. The person:

- needs very little sleep and does not feel tired,
- talks fast and has idea after idea,
- feels unusually important,
- does risky things they would never normally do,
- cannot calm down, even when others beg them to.

:::analogy The car with a stuck accelerator
Depression is a car with the handbrake on: everything is heavy and slow. Mania is a car with the accelerator jammed and the brakes failing. It is exciting at first, then dangerous. Treatment mends both pedals and keeps the car on the road.
:::

### Why "mood swings" is the wrong picture
People say "she's so bipolar" about someone who is cheerful at noon and cross by evening. That is not this illness. Four things make a bipolar [[episode = a stretch of illness with a beginning and an end, lasting days to months]] different:

- It **lasts**: days to months, not minutes or hours.
- It is a **change from the person's usual self**, and other people notice it.
- It changes **sleep, energy and activity**, not only feelings.
- It **ends**. Between episodes many people are their usual self again.

So when someone tells you about "mood swings", ask two things: how long does each one last, and what happens to your sleep?

### Reading a mood line
A line drawn over time shows this better than words. Zero is the person's usual mood. Look at how far the line goes, how long it stays there, and whether it comes back.

:::widget moodline
{"prompt": "Here is Kiran's mood over three years. Which description fits?", "series": [0, 0, 2.8, 3, 1, 0, 0, -2.4, -2.8, -2.5, -1, 0], "labels": ["Year 1", "Year 2", "Year 3"], "options": ["Ordinary ups and downs", "Depression only", "A very high period and, later, a very low period, with usual mood in between", "Changes every few hours"], "answer": 2, "why": "The line climbs into the mania zone, returns to the middle, and later drops into depression. Episodes at both poles, separated by periods of usual mood, is the classic bipolar picture."}
:::

:::recall
1. What does "bipolar" mean? || Illness at two poles: highs (mania or hypomania) and lows (depression).
2. How is a manic high different from ordinary happiness? || Little need for sleep without tiredness, fast talk, many ideas, grandiosity, risky actions, unable to calm down.
3. Give three ways bipolar episodes differ from everyday "mood swings". || Last days to months; a clear change noticed by others; come with sleep, energy and activity changes.
:::

:::mcq
Q: Anjali's mood changes several times a day depending on texts from her friends. This is best described as:
- Bipolar disorder with fast changes of mood
- *Ordinary reactions to events, not bipolar episodes
- Mania that comes and goes in one day
- Hypomania set off by the messages
> Ordinary reactions fit, because each change follows a text and passes within hours. Bipolar disorder means episodes of days to months with changed sleep, energy and activity. Mania and hypomania are both lasting highs of that kind, not several changes in one day.
:::

## 0.2 What mania looks like from the outside [core][starting]
A definition is easy to forget. A person is not. So before any more words about mania, meet someone who has it, and watch it grow day by day.

### Ravi's week
Ravi, 32, owns a shop in Indore. He is usually a quiet man.

One week his wife notices that he sleeps only two or three hours, yet he is up early, cheerful and full of plans. He talks so fast that customers cannot follow. He announces that he will open ten new shops and "become the richest man in Madhya Pradesh". He buys a car on loan, gives costly gifts to relatives and calls friends at 2 a.m.

When his brother questions him, he shouts. By the end of the week he says that God has chosen him for a special mission. He insists that he has never felt better.

Follow the week from box to box. The first box is the one to remember.

:::widget flow
{"title": "How Ravi's high unfolded", "layout": "chain", "nodes": [{"id": "a", "label": "Less sleep", "detail": "Two or three hours a night, but up early and not tired. Often the very first sign."}, {"id": "b", "label": "More energy and ideas", "detail": "Fast talk, endless plans, calls at 2 a.m."}, {"id": "c", "label": "Big self-image", "detail": "'Ten new shops', 'the richest man in Madhya Pradesh'."}, {"id": "d", "label": "Risky actions", "detail": "A car on loan, expensive gifts, quarrels when questioned."}, {"id": "e", "label": "Loss of touch with reality", "detail": "A fixed false belief: chosen by God for a mission."}, {"id": "f", "label": "The crash", "detail": "Often a slide into depression afterwards, with shame about what happened."}], "caption": "Acting at the first box, when sleep drops, prevents the most harm."}
:::

### Five things that make it an illness
Go back over the story and you will find five changes.

- **Sleep.** He sleeps very little and does not feel tired. This is often the **first** warning sign.
- **Speed.** His speech, his ideas and his body are all fast.
- **Self-image.** He feels special and powerful. The word is [[grandiosity]].
- **Risk.** He spends, borrows and quarrels, with no thought of what follows.
- **Insight.** He sees nothing wrong. [[Insight = a person's understanding that they are ill and may need help]] is often lost in mania.

The last one explains something you will see again and again: it is usually the family, and not the patient, who asks for help. Why would you see a doctor on the best day of your life?

### When a high loses touch with reality
Ravi's plan for ten shops was unwise. His belief that God had chosen him is something more. It is a [[delusion = a fixed false belief that proof does not change, and that others in the person's culture do not share]].

When beliefs or voices like this appear, the person has [[psychosis = losing touch with reality, for example through false beliefs or hearing voices]]. It can come with severe mania and it can come with other illnesses, which is why it has its own topic: [[what psychosis is -> psychosis/0.1]]. For now, remember one rule. **A high with delusions is always severe.**

### Why mania is dangerous
A few days of mania can empty a bank account, end a job and break a marriage. It can lead to road accidents, fights, unsafe sex and arrest. A person who does not sleep, eat or drink for days can collapse.

Then comes the other side. After the high there is often a crash into depression, with shame about what happened.

:::safety Get help the same day when
- the person has hardly slept for several nights and is getting faster,
- they are driving wildly, spending heavily, or threatening someone,
- they hear voices or hold frightening or grand false beliefs,
- they are not eating or drinking,
- they talk about death, or seem high and hopeless at the same time.

Take them to a hospital with a psychiatrist. In immediate danger call 112. Tele-MANAS, on 14416, gives free advice day and night.
:::

### Excitement or warning sign?
Try the difference on short stories. For each card ask about sleep first, then about risk.

:::widget sort
{"prompt": "Ordinary excitement or a warning sign of mania? Place each card.", "buckets": ["Ordinary excitement", "Warning sign of mania"], "items": [{"text": "Stays up late once before a wedding, tired the next day", "bucket": 0}, {"text": "Sleeps 3 hours a night for a week and feels full of energy", "bucket": 1, "why": "Less need for sleep without tiredness is a key sign."}, {"text": "Excited and talkative after getting a job offer", "bucket": 0}, {"text": "Takes a big loan to start five businesses overnight", "bucket": 1}, {"text": "Talks so fast that no one can get a word in, for days", "bucket": 1}, {"text": "Celebrates exam results with friends and calms down the next day", "bucket": 0}, {"text": "Believes he has special powers to heal people", "bucket": 1, "why": "A grandiose delusion: a sign of severe mania."}, {"text": "Dances at a sangeet, then sleeps well", "bucket": 0}]}
:::

### How it sounds
Listen for speed, for size, and for irritation when someone disagrees.

:::sounds How mania sounds
- "Doctor, I haven't felt this good in years! Main bahut bada business shuru karne wala hoon." (I am about to start a very big business.)
- "Neend ki zaroorat hi nahi, teen ghante kaafi hain." (I don't need sleep; three hours is enough.)
- Family: "Usne ek hafte mein do lakh kharch kar diye, sabko gifts de raha hai." (He spent two lakh in a week and is giving everyone gifts.)
- When contradicted: "Aap log meri baat samajhte hi nahi!" (You people don't understand me!)
:::

Notice the last line. A high is not always cheerful. Many people in mania are mainly irritable, and the cheerfulness can turn to anger in a second when someone says no.

:::recall
1. What is often the first warning sign of mania? || Sleeping much less without feeling tired.
2. Name the five features in Ravi's story. || Sleep, speed, self-image, risk, loss of insight.
3. Why do families, not patients, usually bring a manic person for help? || The person often has no insight and feels better than ever.
:::

:::mcq
Q: Which feature most suggests mania rather than ordinary happiness?
- Laughing at a joke long after everyone else has stopped
- *Needing only 2 to 3 hours of sleep for days without feeling tired
- Being excited about a holiday and packing two days early
- Talking a lot at a party and coming home after midnight
> Needing only 2 to 3 hours of sleep for days without tiredness is an early, central sign of mania. Laughing at a joke, being excited about a holiday and talking a lot at a party all fit the moment and pass.
:::

## 0.3 How it differs from depression, and why it matters [core][starting]
Ravi came for help during a high. Most people with bipolar disorder do not. They come when they are low, and at that moment they look exactly like someone with ordinary depression.

### Most of the illness is spent low
Over the years, people with bipolar disorder spend **more time depressed than high**. They also ask for help mainly when low, because a high feels good, or passes without anyone naming it.

So picture Sana, 24, in a clinic in Bhopal. She is tired and hopeless and has stopped going to work. Nothing in front of you says "bipolar". The clue lies in her past, and she will not mention it unless you ask.

Depression without any past highs has a name too: [[unipolar depression = depression in a person who has never had mania or hypomania]], meaning "one pole".

### Why the past changes the treatment
The two kinds of depression look alike, but they are treated differently.

- In **depression without highs**, an [[antidepressant = a medicine that treats depression, such as sertraline or escitalopram]] is one of the main treatments.
- In **bipolar depression**, an antidepressant on its own can tip the person into a high, or into rapid swings. Other medicines are used: [[mood stabilisers = medicines, such as lithium, that treat and prevent episodes of high or low mood]] and some antipsychotics.

You can read more about [[what a mood stabiliser is -> stabilisers/0.1]] in the medicines part of the course.

### The question everyone is asked
Every clinician who sees a depressed person therefore asks:

**"Have you ever had the opposite: a time of unusual energy, little sleep and big plans?"**

Then they ask the family, who often remember more. A "no" today is not a "no" for ever, because the first high can come years after the first depression.

:::widget flow
{"title": "Why every depressed person is asked about highs", "layout": "tree", "nodes": [{"id": "r", "label": "A person comes in depressed", "detail": "They usually come when low, because highs feel good or go unnoticed."}, {"id": "q", "parent": "r", "label": "Ever a time of unusual energy, little sleep and big plans?", "detail": "Ask the person and the family. Families often remember more."}, {"id": "y", "parent": "q", "label": "Yes", "detail": "Think bipolar depression. Different medicines are used; an antidepressant alone can tip the person into a high."}, {"id": "n", "parent": "q", "label": "No, and the family agrees", "detail": "Treat as depression, and keep asking at later visits, because a first high can come later."}], "caption": "One question changes the whole plan."}
:::

### Two kinds of high
Highs come in two strengths, and the difference matters for the diagnosis.

- **Mania** is severe. It lasts longer or needs hospital care, and it seriously disrupts life. It may include delusions.
- **Hypomania** is milder and shorter. Others notice the change, but life carries on and there are no delusions.

Ravi had mania. Now imagine that Sana once had five days of sleeping four hours, talking a lot and finishing a month's work. Her flatmates said, "You're on fire this week." Nobody was harmed. That is hypomania.

Before you open the answer, say your own reason aloud.

:::widget reveal
{"prompt": "Why might a person with bipolar II disorder be treated for 'recurrent depression' for years before anyone notices?", "answer": "Their highs are milder (hypomania). Hypomania can feel like being productive, confident and sociable, so they never mention it, and it rarely causes enough trouble to be brought to a doctor. Unless someone asks specifically, and asks the family, only the depressions are seen."}
:::

### A very good mood or mania?
The hardest line to draw is the one between a really good mood and the start of a manic episode. Compare the two row by row, and look for the change from the person's usual self.

:::widget compare
{"title": "A very good mood or a manic episode?", "a": {"label": "A very good mood", "points": ["Happy after good news, and it makes sense", "Sleeps as usual and feels rested", "Plans are exciting but realistic", "Friends enjoy their company", "Settles back in a day or two"], "summary": "A good mood: in proportion, and the person is still themselves."}, "b": {"label": "Mania", "points": ["High or irritable for no clear reason, lasting days", "Sleeps 2 or 3 hours and feels full of energy", "Grand plans: quits a job, spends savings, big loans", "Talks fast, jumps between ideas, will not be interrupted", "Family say 'this is not him'"], "summary": "Mania: a change from the usual self, with less need for sleep, risky actions and harm to life."}, "caption": "Families often notice first. The key clues are the drop in need for sleep and the change from the person's usual self."}
:::

:::recall
1. Do people with bipolar disorder spend more time high or low? || Low (depressed).
2. Why must you ask about past highs before treating depression? || An antidepressant alone can tip someone with bipolar disorder into a high or rapid swings.
3. How does hypomania differ from mania, in plain words? || Milder and shorter, noticed by others but not seriously disrupting life, no delusions.
:::

:::mcq
Q: A depressed student asks for an antidepressant. Which question is most important before prescribing?
- "Do you exercise or walk on most days of the week?"
- *"Have you ever had days of unusual energy, little sleep and big plans?"
- "Do you drink tea or coffee late in the evening?"
- "What are your marks this year, compared with last year?"
> Asking about days of unusual energy, little sleep and big plans can change both the diagnosis and the medicine. Exercise, tea and marks are fair things to talk about, but none of them makes an antidepressant unsafe.
:::

## 0.4 Myths, stigma and living well [core][starting]
You now know what the illness looks like at both ends. The next question is the one families ask first: "What will happen to my child's life?" The honest answer is more hopeful than most people expect.

### Who gets it
Bipolar disorder affects about **1 in 100 people**. The form with full mania affects men and women about equally. It usually begins in the **late teens or twenties**, just when people are studying, starting work or marrying.

It often runs in families, so [[genes = instructions passed from parents to children that shape the body and brain]] play a large part. Bad parenting does not cause it. Nor does weakness, or a bad deed in the past.

It is a long-term condition, a little like diabetes. It can come back. With treatment most people live full lives: they work, marry and raise families.

:::note A first high late in life
A first episode of mania after about the age of 50 is unusual. Doctors then look for another cause in the body, such as a medicine, a thyroid problem or a brain illness.
:::

### Two ideas that do harm
Some myths sound unkind, and some sound flattering. Both do damage.

- **"They can never work or marry."** Many people do both. Families who believe this myth hide the illness and stop treatment before a wedding, which is when relapse is most likely.
- **"It makes you a genius."** Some artists have had it, and hypomania can feel creative. Mania, though, usually wrecks the work rather than improving it.

:::widget sort
{"prompt": "Myth or fact? Place each statement.", "buckets": ["Myth", "Fact"], "items": [{"text": "Bipolar disorder means changing mood every few minutes", "bucket": 0, "why": "Episodes last days to months."}, {"text": "People with bipolar disorder cannot hold a job", "bucket": 0, "why": "Many work successfully, especially with good treatment."}, {"text": "Sleep loss can trigger a high", "bucket": 1}, {"text": "Bad parenting causes bipolar disorder", "bucket": 0, "why": "Genes play a strong role; stress and sleep loss trigger episodes."}, {"text": "It often runs in families", "bucket": 1}, {"text": "Stopping medicine once you feel well is safe", "bucket": 0, "why": "Stopping, especially suddenly, often brings relapse."}, {"text": "Lithium has been used for over 70 years", "bucket": 1}, {"text": "All creative geniuses have bipolar disorder", "bucket": 0, "why": "A romantic idea. Mania usually disrupts work rather than improving it."}]}
:::

### A salt that changed psychiatry
In 1949 an Australian psychiatrist, **John Cade**, reported that **lithium**, a simple salt, calmed people in mania. At that time there was very little to offer them. More than 70 years later lithium is still a first-choice treatment for preventing new episodes. It needs regular blood tests, and [[lithium -> stabilisers/1.1]] has a page of its own.

### Sleep can start a high
Losing sleep is not only a sign of a high. It can also start one. Follow the circle and look for the place where you could break it.

:::widget flow
{"title": "The sleep loop in mania", "layout": "cycle", "nodes": [{"id": "a", "label": "Less sleep", "detail": "A night shift, exam season, a wedding, a newborn baby."}, {"id": "b", "label": "Mood and energy rise", "detail": "In someone with bipolar disorder, lost sleep can push mood upwards."}, {"id": "c", "label": "Feels no need to sleep", "detail": "Ideas race and rest seems a waste of time."}, {"id": "d", "label": "Even less sleep", "detail": "So the high climbs further."}], "caption": "Protecting sleep is one of the simplest ways to break this loop early."}
:::

Think of what breaks sleep in ordinary life: night shifts, exams, a long journey, a wedding season, a new baby. None of these is dangerous for most of us. For someone with bipolar disorder each one is a reason to plan ahead.

### What keeps people well
Five things make the most difference.

- Taking medicines regularly, **even when well**. Stopping, above all suddenly, often brings the illness back.
- **Regular sleep** and a steady daily routine.
- Knowing one's own **early warning signs** and acting on them early.
- Avoiding alcohol, cannabis and other drugs.
- A family that understands the illness.

:::widget layers
{"title": "What keeps people well", "shape": "pyramid", "layers": [{"label": "Acting on early warning signs", "detail": "Knowing one's own first signs and having an agreed plan with family and clinic."}, {"label": "Regular medicines", "detail": "Taken even when well; stopping suddenly often brings relapse."}, {"label": "Avoiding alcohol and drugs", "detail": "Cannabis, alcohol and stimulants make episodes more likely."}, {"label": "Sleep and routine", "detail": "The base: regular bedtime, meals and daily rhythm. Sleep loss is a major trigger."}], "caption": "Build from the base up. Medicines work best on top of a steady routine."}
:::

### What you can do as a friend
You do not need to be a doctor to change how an episode ends. Arguing with someone who feels on top of the world rarely works, and joining in does harm. Stay calm, keep them company, and bring in a responsible adult the same day.

:::widget decide
{"scene": "Your hostel-mate Meghna has hardly slept for four nights. She is cleaning the room at 3 a.m., talking very fast about a startup that will 'change India', and has ordered things worth ₹40,000 online. She laughs off your worry: 'I've never felt better!'", "ask": "What do you do?", "choices": [{"label": "Join in the excitement; she seems happy, so it must be fine", "verdict": "harm", "outcome": "By the weekend she has maxed out her card, quarrelled with the warden and been brought to emergency by police.", "why": "No sleep for days, racing speech, grandiose plans and heavy spending are warning signs of mania, not happiness."}, {"label": "Stay calm and kind, avoid arguing about her plans, and tell the hostel warden or her family today so she can see a doctor quickly", "verdict": "best", "outcome": "Her parents come the next day and take her to a psychiatrist, who starts treatment early.", "why": "People in mania often lack insight. Calmly involving responsible adults early prevents harm."}, {"label": "Lecture her loudly that she is behaving like a mad person", "verdict": "harm", "outcome": "She becomes angry and locks herself in the room.", "why": "Arguing and labelling provoke irritability and close communication."}]}
:::

:::recall
1. About how many people have bipolar disorder? || About 1 in 100.
2. Who discovered lithium for mania, and when? || John Cade, 1949.
3. Name four things that keep people with bipolar disorder well. || Regular medicines, regular sleep and routine, knowing early warning signs, avoiding alcohol and drugs, family understanding.
:::

:::mcq
Q: Which statement about bipolar disorder is TRUE?
- It always causes violence when the mood is high
- *With treatment most people live full working lives
- It is caused by poor parenting in the early years
- Mood changes every few minutes through the day
> With treatment most people live full working lives. It does not always cause violence, and most people with it are never violent. Poor parenting does not cause it; genes and triggers do. Mood that changes every few minutes is not bipolar disorder, because episodes last days to months.
:::

## 0.5 Level check · Starting [starting]
Twelve or more right out of fifteen (80%) opens the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: "Bipolar" refers to:
- Two personalities living in one person
- *Illness at two poles of mood: highs and lows
- Being moody and hard to live with
- Two diagnoses at once, given together
> Illness at two poles of mood is the meaning: highs at one end, lows at the other. Two personalities is a different and mistaken idea. Being moody is ordinary. Two diagnoses at once is called comorbidity.

Q: Bipolar episodes usually last:
- Seconds
- A few minutes
- *Days to months
- Exactly one hour
> Episodes last days to months. Changes over seconds, a few minutes or exactly one hour are passing feelings, not episodes.

Q: The commonest early warning sign of mania is:
- Sleeping more than usual and waking up late
- *Needing much less sleep without feeling tired
- Loss of appetite only, with normal sleep
- Headache on most mornings of the week
> Needing much less sleep without feeling tired often comes first. Sleeping more is commoner in bipolar depression. Loss of appetite only and headache do not point to mania.

Q: Which is typical of mania?
- Slowed speech and long pauses
- *Grandiose plans and fast speech
- Loss of interest in all things
- Excess guilt over small things
> Grandiose plans and fast speech are typical of mania. Slowed speech, loss of interest and excess guilt all belong to depression.

Q: Why do families often bring a manic person to hospital?
- The person asks to go as soon as the mood begins to rise
- *The person often feels better than ever and sees nothing wrong
- Mania is never dangerous, but it disturbs the neighbours
- Mania only happens at night, when clinics are closed
> The person often feels better than ever and sees nothing wrong, so others must act. The person rarely asks to go. Mania can be very dangerous. It does not happen only at night.

Q: People with bipolar disorder spend more time:
- High
- *Low
- In hospital
- Asleep
> Low is right: over the years depression takes up far more time than highs do. Time spent high is shorter, and time in hospital is shorter still. Asleep is wrong, since sleep shrinks in a high.

Q: Why ask a depressed person about past highs?
- To make conversation and put the person at ease before the exam
- *Because an antidepressant alone can trigger a high in bipolar disorder
- To check their memory, which is often weak during depression
- Because highs are always dangerous and need admission at once
> An antidepressant alone can trigger a high in bipolar disorder, so the answer changes the treatment. It is not to make conversation or to check their memory. Highs are not always dangerous, but they always matter for the diagnosis.

Q: Hypomania differs from mania because it is:
- More severe, longer and more likely to need admission
- *Milder, shorter, without delusions or serious disruption
- Always followed by psychosis if it is not treated early
- The same thing, named differently in different manuals
> Hypomania is milder and shorter, without delusions or serious disruption. More severe describes mania. It is not always followed by psychosis. It is not the same thing as mania, because the rules differ.

Q: Who reported lithium's effect on mania in 1949?
- Sigmund Freud
- *John Cade
- Aaron Beck
- Emil Kraepelin
> John Cade, an Australian psychiatrist, reported it. Sigmund Freud founded psychoanalysis, Aaron Beck built cognitive therapy, and Emil Kraepelin described manic depressive illness decades earlier.

Q: Which is a common trigger of a high?
- Regular sleep
- *Sleep loss
- Taking medicines regularly
- A calm routine
> Sleep loss is a common trigger: night shifts, travel, exams or a new baby. Regular sleep, taking medicines regularly and a calm routine all protect.

Q: About how common is bipolar disorder?
- 1 in 5 people
- *About 1 in 100 people
- 1 in a million
- Only seen in artists
> About 1 in 100 people have it. 1 in 5 is far too many and 1 in a million far too few. It is not only seen in artists.

Q: Which is a myth?
- It runs in families, although no single gene causes it
- Sleep matters, and losing it can start a high
- *People with bipolar disorder can never work
- Lithium is a long-standing treatment that still works
> That people with bipolar disorder can never work is a myth, since many do. It does run in families, sleep does matter, and lithium is a long-standing treatment.

Q: Your friend hasn't slept for four nights and is spending heavily on a grand plan. The best action is to:
- Encourage the plan, since saying no will only make her more angry with you
- *Stay calm and get responsible adults involved so she sees a doctor soon
- Argue loudly until she sees that the plan makes no sense at all
- Ignore it, since a few nights of poor sleep will pass by themselves
> Staying calm and getting responsible adults involved brings early help. Encouraging the plan feeds the high. Arguing loudly provokes anger. Ignoring it lets the harm grow.

Q: Bipolar disorder usually begins:
- In early childhood, before school
- *In the late teens or twenties
- After 70, along with memory loss
- Only in middle age, after a loss
> The late teens or twenties is the usual time. Early childhood is rare. Onset after 70 should make you look for a medical cause. It does not begin only in middle age.

Q: Stopping mood-stabilising medicine as soon as you feel well is:
- Safe, as the illness has now gone
- *Risky, as relapse often follows
- Recommended, to avoid side effects
- Required by law after a year
> Relapse often follows, so stopping early is risky. It is not safe or recommended, and no law requires it.
:::

# Part I · The episodes

## 1.1 Mania [core][beginner]
You met Ravi's week in the Starting level: little sleep, fast speech, big plans, risk, no insight. Now you will learn the exact rules that turn a week like that into a diagnosis. They follow the same plan as [[the major depressive episode -> depression/1.2]]: a core change, a time rule, a count of symptoms, and exclusions.

### The core change: mood and energy together
Two things must rise together: **mood** and **energy**. A cheerful person who does no more than usual is not manic. Nor is a person who is busy because the shop is full at Diwali.

The mood can take three forms.

- **Elevated**: "on top of the world".
- [[Expansive = so open and enthusiastic that ordinary limits disappear, for example hugging strangers]]: he treats strangers as old friends and gives things away.
- **Irritable**: he snaps, and becomes furious when someone says no.

:::define Manic episode
A distinct period of abnormally and persistently elevated, expansive or irritable mood, with abnormally and persistently increased activity or energy. It lasts at least 7 days, most of the day, nearly every day, or any length of time if hospital admission is needed. This is criterion A.
:::

### How long it must last
Guess before you open the answer.

:::widget guess
{"prompt": "How many days must a manic episode last, at minimum, if the person is not admitted to hospital?", "min": 1, "max": 21, "unit": "days", "answer": [7, 7], "reveal": "At least 7 days, present most of the day, nearly every day. If the person needs hospital admission, any duration counts.", "clinician": "DSM-5-TR criterion A: a distinct period of abnormally and persistently elevated, expansive or irritable mood and abnormally and persistently increased activity or energy, lasting at least 1 week and present most of the day, nearly every day (or any duration if hospitalisation is necessary). ICD-11 also requires at least one week unless shortened by treatment."}
:::

Why does admission cancel the time rule? A man who climbs a tower to speak to God on day three is taken to hospital and treated. Treatment cuts the episode short. It would make no sense to say he was "not manic" because the doctors were quick.

### Seven symptoms, called DIGFAST
Besides the mood and energy change, the person needs **3 or more** of seven symptoms. If the mood is **only irritable**, they need **4**. Irritability is common in many conditions, so the rule asks for more proof.

Each symptom must be a clear change from the person's usual self. A lifelong chatterbox does not score for talking.

:::mnemonic DIGFAST
**D**istractibility · **I**nsomnia (less need for sleep) · **G**randiosity · **F**light of ideas · **A**ctivity increased · **S**peech pressured · **T**houghtlessness (risky behaviour).
:::

### The first four symptoms
These four are about the self, sleep and the stream of words.

{rows}
| Symptom | What it looks like |
|---|---|
| Inflated self-esteem or grandiosity | "I'll be the next prime minister." In severe mania, a grandiose delusion |
| Decreased need for sleep | Rested after 3 hours, and does not want more |
| More talkative, or pressure to keep talking | Hard to interrupt, even politely |
| Flight of ideas, or racing thoughts | Jumps from topic to topic through chance links or sounds |

:::trap Less need for sleep is not insomnia
A person with insomnia lies awake **wanting** to sleep and is tired the next day. A person in mania sleeps 3 hours and feels wonderful. Ask, "And how did you feel in the morning?"
:::

The book word for speech that cannot be stopped is [[pressured speech]]. How to tell [[flight of ideas]] from the loosened thinking of schizophrenia is taught in [[the stream and form of thought -> interview-mse/2.4]].

### The last three symptoms
These three are about attention and action.

{rows}
| Symptom | What it looks like |
|---|---|
| Distractibility | Attention is pulled away by small things in the room |
| More goal-directed activity, or restless movement without a goal | Many projects, cleaning at 3 a.m., socialising, more sexual activity |
| Risky activities with painful consequences | Spending sprees, foolish investments, unsafe sex, reckless driving |

[[Goal-directed activity = doing things that have an aim, such as work, study, social or sexual plans]] is usually started and left. Restless movement with no aim is called [[psychomotor agitation]].

### Severity and exclusions
Two more rules finish the diagnosis.

- **Criterion C, severity.** The episode causes [[marked impairment = serious trouble at work, at home or with other people]], **or** needs admission, **or** has psychotic features. One of the three is enough.
- **Criterion D, not something else.** It is not caused by a substance or a medical condition.

One point about antidepressants is asked again and again. Suppose a full manic episode starts while a person takes an antidepressant. If the full episode **goes on after the medicine's own effect has worn off**, it counts as mania, and so as bipolar I disorder.

:::widget flow
{"title": "The manic episode, criterion by criterion", "layout": "chain", "nodes": [{"id": "a", "label": "A: mood plus energy", "detail": "Abnormally elevated, expansive or irritable mood AND increased activity or energy, most of the day, nearly every day."}, {"id": "b", "label": "Duration", "detail": "At least 7 days, or any duration if hospital admission is needed."}, {"id": "c", "label": "B: three of seven", "detail": "DIGFAST symptoms; four if the mood is only irritable."}, {"id": "d", "label": "C: severity", "detail": "Marked impairment, or admission, or psychotic features."}, {"id": "e", "label": "D: not a substance or illness", "detail": "Not caused by a drug or medical condition. A full episode that outlasts an antidepressant's effect still counts."}], "edgeLabels": {"a>b": "for", "b>c": "with", "c>d": "and", "d>e": "and"}, "caption": "One manic episode that meets all five is enough for bipolar I."}
:::

### Try the count on Imran
Read the story once for the feel of it, and a second time with DIGFAST in your hand.

:::widget build
{"vignette": "Imran, 27, a sales executive in Kochi, is brought by his parents. For the past 9 days he has been 'on top of the world'. He sleeps two hours a night and says he doesn't need more. He talks non-stop and switches topics mid-sentence. He has booked flights to Dubai to 'close a billion-dollar deal' and spent his savings. He keeps getting distracted by the ceiling fan during the interview. His appetite is normal. He has not used any drugs (urine test negative). His boss has suspended him.", "rule": "Tick each B symptom present. Mania needs 3 or more (4 if mood is only irritable), with marked impairment.", "symptoms": [{"label": "Grandiosity", "present": true, "why": "A 'billion-dollar deal'."}, {"label": "Decreased need for sleep", "present": true}, {"label": "Pressured speech", "present": true}, {"label": "Flight of ideas or racing thoughts", "present": true, "why": "Switching topics mid-sentence."}, {"label": "Distractibility", "present": true, "why": "The ceiling fan."}, {"label": "More goal-directed activity", "present": true, "why": "The Dubai trip planning."}, {"label": "Risky spending or behaviour", "present": true}, {"label": "Increased appetite", "present": false, "why": "Not a mania criterion, and his appetite is normal."}], "need": 3, "needCore": false, "verdict": "Seven of seven B symptoms, over 7 days, with marked impairment (suspended at work), no substance cause. A manic episode: this is bipolar I disorder. Assess risk (money, driving, safety) and the need for admission."}
:::

In a case sheet: "Nine days of elevated mood with increased energy, grandiosity, decreased need for sleep, pressured speech, flight of ideas, distractibility and overspending. Marked occupational impairment. No substance use."

### Stages of mania [extra]
Mania often climbs. Three stages are described, and the third one is an emergency.

{rows}
| Stage | Picture |
|---|---|
| I | Euphoric, expansive, overactive and grandiose, but still organised |
| II | More intense, irritable and hostile, faster speech, flight of ideas, ideas turning into delusions |
| III | Desperate and panic-stricken, bizarre behaviour, speech that makes no sense, delusions, disorientation |

:::safety Stage III needs a hospital now
A person in stage III does not know the day or the place. This is called [[delirious mania = the most severe mania, with confusion and disorientation]]. It can look like delirium from an infection, a drug or a brain illness. They need emergency medical care, with fluids, temperature and blood tests checked the same hour.
:::

:::recall
1. State criterion A for a manic episode. || Elevated, expansive or irritable mood plus increased activity or energy, at least 7 days, most of the day, nearly every day (any duration if admitted).
2. How many B symptoms are needed, and when do you need one more? || Three; four if mood is only irritable.
3. Expand DIGFAST. || Distractibility, insomnia (less need for sleep), grandiosity, flight of ideas, activity, speech pressure, thoughtlessness.
4. How does decreased need for sleep differ from insomnia? || The person doesn't feel tired and doesn't want more sleep.
5. When does antidepressant-emergent mania count towards bipolar I? || When a full manic episode persists beyond the drug's effect.
:::

:::mcq
Q: A man has slept 2 hours a night for 5 days, talks fast and has spent his savings. He was admitted after fighting police. The episode counts as mania because:
- It lasted at least 4 days, which is the time that mania needs in every case
- *It led to admission, which makes any duration count, with marked impairment
- He has insomnia, which is one of the seven symptoms listed for mania
- He is irritable, which counts as much as a high mood and is enough alone
> Admission makes any duration count, and spending his savings and fighting show marked impairment. Lasting at least 4 days is the rule for hypomania. Insomnia is wrong, because he does not feel tired. Being irritable is a kind of mood, and is not enough alone.

Q: A woman's mood has been only irritable for 8 days. How many other manic symptoms are needed?
- Two
- Three
- *Four
- Five
> Four symptoms are needed when the mood is only irritable. Three is the number when mood is elevated or expansive. Two is never enough, and five is the number for a major depressive episode.
:::

## 1.2 Hypomania, mixed features and rapid cycling [core][beginner]
Once you know the rules for mania, three neighbours are easy to learn. Hypomania is the same picture at a lower strength. Mixed features means both poles at once. Rapid cycling means many episodes in a year.

### Hypomania: the same list, less harm
Ask Sana's flatmates about her five bright days. They saw less sleep, more talk and more ideas. They also saw her go to work and pay the rent. The symptoms come from the same DIGFAST list, with the same count. What differs is the time and the damage.

:::define Hypomanic episode
The same mood and energy change and the same symptoms as mania, lasting at least 4 days in a row, clearly different from the usual self and seen by others, but without marked impairment, admission or psychosis.
:::

:::widget guess
{"prompt": "How many consecutive days must hypomania last, at minimum?", "min": 1, "max": 14, "unit": "days", "answer": [4, 4], "reveal": "At least 4 consecutive days, most of the day, nearly every day. Shorter highs are recorded but do not meet the rule.", "clinician": "DSM-5-TR: at least 4 consecutive days. ICD-11 describes hypomania as lasting 'at least several days'."}
:::

"Seen by others" is part of the rule. A private feeling of being sharper than usual does not count.

### Mania and hypomania side by side
Read across each row. The first three rows decide which one it is. The last row shows what follows from it.

{compare}
| Feature | Mania | Hypomania |
|---|---|---|
| Shortest length | 7 days, or any if admitted | 4 days in a row |
| Impairment | Marked, or needs admission | Not marked; may seem productive |
| Psychosis | May be present | Never |
| Diagnosis it gives | Bipolar I | Bipolar II, with a major depressive episode |

:::trap Two things that turn hypomania into mania
If there are **psychotic features**, it is mania, whatever the length or the impairment. If the person **needed admission**, it is mania, even if it lasted less than 7 days.
:::

:::widget flow
{"title": "Mania or hypomania? A decision tree", "layout": "tree", "nodes": [{"id": "r", "label": "A distinct high period with three or more symptoms", "detail": "Work down the branches in order."}, {"id": "p", "parent": "r", "label": "Psychotic features?", "detail": "Yes: mania, whatever the length or impairment."}, {"id": "h", "parent": "r", "label": "Needed admission?", "detail": "Yes: mania, even if it lasted less than 7 days."}, {"id": "i", "parent": "r", "label": "Marked impairment, at least 7 days?", "detail": "Yes: mania."}, {"id": "o", "parent": "r", "label": "At least 4 days, observable change, no marked impairment?", "detail": "Hypomania."}, {"id": "s", "parent": "r", "label": "Shorter than 4 days?", "detail": "Sub-threshold. Record it: such spells can still matter for the future."}], "caption": "Psychosis and admission each upgrade a high to mania."}
:::

### Practise the line between them
For each card, ask three questions in order: any psychosis? any admission? any serious harm?

:::widget sort
{"prompt": "Mania or hypomania? Place each case.", "buckets": ["Mania", "Hypomania"], "items": [{"text": "5 days of high energy and little sleep; colleagues notice; she finishes a project early", "bucket": 1}, {"text": "3 days of elation, then admitted after climbing a temple tower to 'talk to God'", "bucket": 0, "why": "Admission makes any duration count; the belief is also psychotic."}, {"text": "10 days of grandiosity; sacked for abusing his manager", "bucket": 0, "why": "Marked impairment."}, {"text": "6 days of talkativeness and new ideas; family say 'not himself' but life carries on", "bucket": 1}, {"text": "4 days of high mood with a belief that he is a secret prince", "bucket": 0, "why": "Psychotic features always mean mania."}, {"text": "A week of feeling sharp and sociable, sleeping 5 hours, no harm done", "bucket": 1}]}
:::

What about a high of two or three days with no harm? It does not meet the rule. Write it down all the same, with its dates. Short highs in a person with depression can be an early sign of bipolar disorder.

### Mixed features: both poles at once
Sometimes a person has the energy of mania and the despair of depression on the same day. This is written as "with [[mixed features]]".

- A **manic or hypomanic** episode with mixed features has at least **3 depressive symptoms** on most days. Examples are marked sadness, loss of interest, slowing, tiredness, guilt and thoughts of death.
- A **depressive** episode with mixed features has at least **3 manic or hypomanic symptoms** on most days.

"Dimaag bhaag raha hai, par jeene ka mann nahi." (My mind is racing, but I don't want to live.) That sentence holds both poles.

:::safety Despair plus energy is dangerous
A person who feels hopeless **and** driven has a high risk of suicide. Ask directly about thoughts of ending their life, the same day, and do not leave them alone if the risk is present. The words to use are in the suicide topic.
:::

### Why mixed states change treatment
Mixed states respond less well to antidepressants, which can add fuel to the energy. They often respond less well to lithium too. So the word "mixed" in your notes is not decoration. It changes the plan, and it should send you to [[how to ask about suicide -> suicide/2.1]].

Look at the line for Sunita. Ask yourself whether you see many episodes, or one tangled one.

:::widget moodline
{"prompt": "Sunita rated her mood every day for twelve days during one episode. She describes 'racing thoughts and no sleep, but I feel hopeless and want to die'. What is this?", "series": [-2, 2, -2.5, 2.2, -2.2, 1.8, -2.6, 2, -2.4, 2.3, -2, 1.9], "labels": ["Day 1", "Day 4", "Day 8", "Day 12"], "options": ["Rapid cycling", "An episode with mixed features", "Cyclothymia", "Normal mood"], "answer": 1, "why": "High energy and despair tangled together within the same days of one episode is mixed features. Rapid cycling means separate episodes, at least 4 in a year. Mixed states carry high suicide risk: ask directly about safety."}
:::

### Rapid cycling: many episodes in one year
[[Rapid cycling]] means **at least 4 mood episodes in 12 months**. They can be manic, hypomanic or depressive. Each one must meet the full rules, including its length. Between them the person either recovers or switches to the opposite pole.

So "rapid" means four in a year, not four in a day. A mood that changes every few hours needs a different explanation.

:::widget moodline
{"prompt": "Arvind's mood across one year. What specifier applies?", "series": [0, 2.6, 0, -2.6, -0.2, 1.6, 0, -2.7, 0, 2.4, -0.3, -2.5], "labels": ["Jan", "Apr", "Jul", "Oct", "Dec"], "options": ["Mixed features", "Seasonal pattern", "Rapid cycling", "No specifier"], "answer": 2, "why": "Count the separate episodes: a mania, a depression, a hypomania, a depression, a mania, a depression. Well over 4 in 12 months, each separated by recovery or a switch. Check his thyroid and review any antidepressant."}
:::

It is commoner:

- in women,
- in bipolar II disorder,
- with [[hypothyroidism = a thyroid gland that makes too little hormone, causing tiredness, weight gain and slowness]],
- with antidepressant use.

The last two tell you what to do in clinic. Check the thyroid, and review any antidepressant with the doctor.

:::recall
1. Give the duration and impairment rules for hypomania. || At least 4 consecutive days; observable change; no marked impairment, no admission, no psychosis.
2. What happens to the diagnosis if a hypomanic patient becomes psychotic? || It becomes mania.
3. Define mixed features in a manic episode. || At least 3 depressive symptoms on most days of the episode.
4. Define rapid cycling and name three associations. || 4 or more episodes in 12 months; women, bipolar II, hypothyroidism, antidepressants.
:::

:::mcq
Q: A woman has four days of elevated mood, less need for sleep and more ideas. Colleagues notice; she works well and has no psychosis. Most likely:
- Mania
- *Hypomania
- Normal happiness
- Cyclothymia
> Hypomania fits: four days, a change others see, good functioning and no psychosis. Mania needs marked impairment, admission or psychosis. Normal happiness does not cut the need for sleep for days. Cyclothymia needs two years of ups and downs.

Q: During a depressive episode, a man also has racing thoughts, pressured speech and much less need for sleep on most days. This should be recorded as:
- Pure unipolar depression
- *Depression with mixed features
- Agitated depression only
- Generalised anxiety disorder
> Depression with mixed features fits, because three manic symptoms are present on most days. Pure unipolar depression ignores them. Agitated depression only describes restlessness, not less need for sleep. Generalised anxiety disorder is long-lasting worry with tiredness.
:::

## 1.3 Finding hypomania: the history that is often missed [core][beginner]
You can now recognise hypomania when you see it. The trouble is that you will almost never see it. You will meet the person months later, depressed, and you will have to find the high in their past.

### Why it stays hidden for years
**Hypomania feels good.** Nobody goes to a doctor to complain of a wonderful week. When the person is depressed, they may not even remember it, or they may say, "That was the real me."

So bipolar II disorder is often missed for **years**. It gets treated as recurrent depression, sometimes with antidepressants that make the course worse. Finding one hidden high can change all of that.

### Questions to ask every depressed person
Go from open to exact. Do not ask only, "Have you ever been manic?" The word means nothing to most people, or it frightens them.

- "Has there been a time, lasting a few days, when you felt the opposite of depressed: unusually happy, energetic or irritable?"
- "Did you need much less sleep, and still not feel tired?"
- "Did others say you were talking more, or were not your usual self?"
- "Did you start many projects, spend more, or do things out of character?"
- "Has an antidepressant ever made you feel wired, high or agitated?"

In Hindi you can ask, "Kabhi aisa hua ki kuch din neend kam chahiye thi, phir bhi energy bahut thi?" (Were there ever a few days when you needed little sleep and still had a lot of energy?)

### Ask the family
Then ask someone who lives with the person, with the person's permission. This is [[collateral history = information about a patient given by someone who knows them well]]. A sister or a roommate notices hypomania more often than the patient does.

A good opening is, "Has there been a time when you thought, this is not him?"

:::widget flow
{"title": "Hunting for hypomania, step by step", "layout": "chain", "nodes": [{"id": "a", "label": "Ask the patient openly", "detail": "'Has there been a time of a few days when you felt the opposite of depressed?'"}, {"id": "b", "label": "Ask specific questions", "detail": "Less need for sleep without tiredness, more talk, more projects, more spending, out-of-character actions."}, {"id": "c", "label": "Ask about antidepressants", "detail": "Did one ever make you feel 'wired', brilliant or agitated within days?"}, {"id": "d", "label": "Ask the family", "detail": "They notice hypomania more often than the patient."}, {"id": "e", "label": "Use a screen", "detail": "HCL-32 or MDQ to catch what questions missed."}, {"id": "f", "label": "Draw a life chart", "detail": "Put every episode on a timeline to see the pattern."}], "caption": "Hypomania feels good, so it is rarely offered. You have to look for it."}
:::

A [[life chart = a timeline of a person's episodes, sleep, medicines and life events]] is simple to draw: a line across the page, highs above it, lows below, with dates, medicines and events. The pattern often jumps out.

### Clues in the depression itself
Some depressions look more "bipolar" than others. None of these clues proves it. Each one should make you ask again.

{rows}
| Clue | Why it matters |
|---|---|
| Family history of bipolar disorder | The strongest clue |
| First episode before 25 | Bipolar depression tends to begin earlier |
| Many episodes that start and stop suddenly | A bipolar pattern |
| Oversleeping, overeating, heavy limbs ([[atypical features]]) | Commoner in bipolar depression |

### Clues from psychosis, childbirth and medicines
Four more clues come from special moments in the story.

{rows}
| Clue | Why it matters |
|---|---|
| Psychotic features in a young person | Often turns out to be bipolar disorder later |
| Onset soon after childbirth | The weeks after birth are a high-risk time for bipolar episodes |
| A high, agitation or loss of effect on an antidepressant | Suggests that the underlying illness may be bipolar |
| Mixed features during the depression | Manic symptoms are already showing |

The bodily clues are described more fully with [[the specifiers of depression -> depression/1.3]].

### Scales that help
A scale is a safety net. It catches what your questions missed, but it never makes the diagnosis by itself. Notice that the first two look back over a life, and the third measures today.

{rows}
| Scale | Use |
|---|---|
| Mood Disorder Questionnaire (MDQ) | Screens for manic or hypomanic symptoms at any time in life |
| Hypomania Checklist (HCL-32) | Screens for hypomania, and picks up bipolar II better |
| Young Mania Rating Scale (YMRS) | Measures how severe a current mania is; 11 items, rated by the clinician |

### What finding it changes
Pooja's story below has every trap in it. Before you choose, find the two words in her notes that should stop you.

:::widget decide
{"scene": "Pooja, 26, a nurse in Nagpur, has her third depressive episode. She asks for 'the same tablet as last time'. Her notes say escitalopram 'worked brilliantly within days, she felt amazing and was working double shifts', and that she then 'crashed'. Her mother is in the waiting room.", "ask": "What do you do next?", "choices": [{"label": "Restart escitalopram at the same dose, since it worked", "verdict": "harm", "outcome": "She becomes agitated, sleepless and irritable, then crashes again with suicidal thoughts.", "why": "A very fast 'brilliant' response with double shifts and a crash suggests antidepressant-induced hypomania. Restarting it alone risks the same switch."}, {"label": "Ask specifically about past highs, including that period on escitalopram, and invite her mother in to add what she noticed; screen with the HCL-32", "verdict": "best", "outcome": "Her mother describes two earlier spells of 5 to 6 days of little sleep, big plans and spending. You diagnose bipolar II and plan treatment for bipolar depression.", "why": "Targeted questions plus collateral history find hypomania that patients rarely report. This changes treatment."}, {"label": "Diagnose borderline personality disorder because her mood keeps changing", "verdict": "harm", "outcome": "She feels labelled and the bipolar disorder stays untreated.", "why": "Distinct episodes lasting days with sleep and energy change point to bipolar disorder, not personality."}]}
:::

:::recall
1. Why is bipolar II often missed? || Hypomania feels good, is rarely reported, and patients present when depressed.
2. Name six clues in a depressed patient that suggest bipolar disorder. || Early onset, many abrupt episodes, atypical features, psychotic features in youth, postpartum onset, family history, antidepressant-induced high, mixed features.
3. Which scales screen for hypomania, and which rates current mania? || MDQ and HCL-32; YMRS.
:::

:::mcq
Q: The most reliable way to find past hypomania in a depressed patient is to:
- Ask only "Have you ever been manic?" and note down the exact answer
- *Ask about specific periods of less sleep and more energy, and ask a family member
- Rely on a rating scale alone, since a score is not open to opinion
- Wait for a manic episode, since only that can settle the question
> Asking about specific periods of less sleep and more energy, and asking a family member, finds highs the patient never reports. Asking only "Have you ever been manic?" uses a word few people recognise. A rating scale alone misses cases and flags others wrongly. Waiting for a manic episode leaves the person on the wrong treatment.
:::

# Part II · The disorders

## 2.1 Bipolar I, bipolar II and cyclothymia [core][beginner]
An episode is a stretch of illness. A **disorder** is the pattern those episodes make over a life. So you collect the episodes first, and then ask one question: what is the highest high this person has ever reached?

### The highest high decides
Three main diagnoses cover most people. Read down the second column.

{rows}
| Disorder | Needs | Rule it breaks if present |
|---|---|---|
| Bipolar I | At least **one manic episode** | None. Depression is common but not required |
| Bipolar II | At least **one hypomanic** and **one major depressive** episode | Any manic episode, ever |
| Cyclothymic disorder | Years of small highs and lows | Any full manic, hypomanic or depressive episode |

One manic episode is enough for bipolar I, even if the person has never been depressed. And a person with bipolar II who has a mania at 40 now has bipolar I. The diagnosis can move up, never down.

:::widget flow
{"title": "Which bipolar diagnosis?", "layout": "tree", "nodes": [{"id": "r", "label": "A history of highs (and usually lows)", "detail": "Ask the questions in order."}, {"id": "s", "parent": "r", "label": "Caused by a drug or medical condition?", "detail": "Substance or medication-induced, or due to another medical condition. Think of these especially with first mania after 50."}, {"id": "m", "parent": "r", "label": "Ever a full manic episode?", "detail": "Bipolar I. Depression is common but not required."}, {"id": "h", "parent": "r", "label": "Hypomania plus a major depressive episode, never mania?", "detail": "Bipolar II."}, {"id": "c", "parent": "r", "label": "Two years of milder ups and downs, never full episodes?", "detail": "Cyclothymic disorder (one year in young people)."}], "caption": "The highest high ever reached decides the type."}
:::

### Bipolar II is not a milder illness
The highs of [[bipolar II disorder = at least one hypomanic and one major depressive episode, and never a manic one]] are smaller. The depressions are not. They are often long and frequent, and they take up a large part of life.

:::trap "Only" bipolar II
Suicide risk in bipolar II is high, as it is in bipolar I. Many people with it are treated for years for "recurrent depression". Never write "mild bipolar" in the notes. Assess risk as carefully as you would after a mania.
:::

Look at four years of Deepa's life. Count the lows, and then see how high the high goes.

:::widget moodline
{"prompt": "Deepa's mood over four years. Which diagnosis fits?", "series": [0, -2.5, -2.8, -1, 0, 1.5, 1.6, 0, -2.6, -2.9, -1, 0], "labels": ["Year 1", "Year 2", "Year 3", "Year 4"], "options": ["Bipolar I disorder", "Bipolar II disorder", "Cyclothymic disorder", "Major depressive disorder"], "answer": 1, "why": "Two major depressive episodes and one high that stays in the hypomania band, never reaching mania. Hypomania plus major depression, never mania, is bipolar II."}
:::

### Cyclothymia: small waves for years
[[Cyclothymia]], or cyclothymic disorder, is a sea that is never calm and never stormy. There are many periods of hypomanic symptoms and many of depressive symptoms, but none ever meets the rules for a full episode. The time rules are exact:

- at least **2 years** (1 year in children and teenagers),
- symptoms present at least **half the time**,
- never free of symptoms for **more than 2 months** in a row.

People may call such a person moody or unreliable. Some go on to develop bipolar I or II, so follow them over time.

:::widget moodline
{"prompt": "Farhan's mood over two years, rated monthly. Which diagnosis fits?", "series": [0.8, -1.2, 1, -1.4, 0.9, -1.1, 1.2, -1.3, 0.7, -1.2, 1, -1], "labels": ["Year 1", "Year 2"], "options": ["Bipolar I disorder", "Bipolar II disorder", "Cyclothymic disorder", "Normal mood"], "answer": 2, "why": "Many ups and downs, but none reaches the hypomania line or the major depression line, and he is rarely at his usual level. Two years of sub-threshold highs and lows is cyclothymia. Watch for progression to bipolar I or II."}
:::

### When something else causes the high
Sometimes a full high has a cause outside the usual illness. Then the cause is part of the name.

- **Substance or medication induced.** Steroids, stimulants and [[levodopa = a medicine for Parkinson's disease that raises dopamine in the brain]] can do it. So can an antidepressant, when the high does not outlast the medicine.
- **Due to another medical condition.** Examples are an overactive thyroid, Cushing's syndrome (too much of the hormone cortisol), multiple sclerosis, damage to the frontal lobe or the right side of the brain, HIV and neurosyphilis (syphilis in the brain).

:::safety First mania after 50
Search hard for a medical cause when the first ever mania comes after about 50. Examine the nervous system, review every medicine, send blood tests and ask for a brain scan.
:::

### Specifiers: the fine print
A [[specifier = an extra label that describes the shape of this episode, added after the diagnosis]] tells the next clinician what this episode is like. You already know two of them: mixed features and rapid cycling. The others are:

- anxious distress,
- melancholic or atypical features, for depressive episodes,
- psychotic features, either [[mood-congruent = matching the mood, such as special powers in mania or guilt in depression]] or not,
- catatonia (being stuck, mute or oddly postured),
- onset around childbirth,
- a seasonal pattern.

In a case sheet: "Bipolar I disorder, current episode manic, severe, with mood-congruent psychotic features."

:::note ICD-11 says
ICD-11 has the same three diagnoses. Two things differ. It keeps a **mixed episode** as a type of episode of its own, where DSM-5-TR adds a specifier. And for the energy part of mania it accepts increased activity **or the person's own feeling of increased energy**.
:::

:::recall
1. What is the minimum needed for bipolar I? || One manic episode.
2. What two episodes define bipolar II? || At least one hypomanic and one major depressive episode, never mania.
3. State the cyclothymia rules. || 2 years (1 in youth) of sub-threshold highs and lows, symptomatic at least half the time, never symptom-free over 2 months, never full episodes.
4. In whom must you hunt hard for a medical cause of mania? || First-onset mania after about 50.
5. How does ICD-11 treat mixed states differently from DSM-5-TR? || As a separate mixed episode, not a specifier.
:::

:::mcq
Q: A woman has had recurrent depressions and one clear episode of hypomania, never mania. Diagnosis:
- Bipolar I disorder
- *Bipolar II disorder
- Cyclothymia
- Recurrent depressive disorder
> Bipolar II disorder is hypomania plus major depression, never mania. Bipolar I disorder needs one manic episode. Cyclothymia is ruled out once a full episode has occurred. Recurrent depressive disorder is ruled out by the hypomania.
:::

## 2.2 Why it happens [core][beginner]
"Why him, doctor?" is the family's question. The honest answer has two halves: something he was born with, and something that happened. Neither half is anyone's fault.

### Genes carry most of the risk
Bipolar disorder is among the most [[heritable = the share of the differences between people in a population that comes from genes]] of the common psychiatric disorders, and the most heritable of the common mood disorders. Studies of twins put the figure at about 60 to 85%.

What does that mean for one family?

- Anyone's lifetime risk is about **1 in 100**.
- A parent, brother, sister or child of a person with it has a risk of about **5 to 10 in 100**. So 90 or more out of 100 will not get it.
- If one identical twin has it, the other has it in only about **40 to 70%** of pairs, although their genes are the same.

There is no "bipolar gene". Many genes each add a little, and many of them also raise the risk of schizophrenia and depression.

### Vulnerability and trigger
Genes load the dice, and life throws them. This is the same idea as in [[why depression happens -> depression/2.2]]. In the iceberg, the part you can see is the trigger. The larger part is under water.

:::widget layers
{"title": "Triggers sit on top of vulnerability", "shape": "iceberg", "layers": [{"label": "Triggers you can see", "detail": "Lost sleep, travel, exams, weddings, a newborn, stopping lithium, antidepressants, steroids, cannabis."}, {"label": "The body clock", "detail": "A daily rhythm that is easily knocked off course."}, {"label": "Reward drive", "detail": "Goals and successes can fire up drive very strongly."}, {"label": "Genes", "detail": "The most heritable of the common mood disorders, through many genes of small effect."}], "caption": "The trigger is the tip. Treatment protects the layers below as well: medicines, sleep, routine."}
:::

So "it was the wedding" and "it is in the family" can both be true.

### What happens in the brain
Four ideas are enough for now. Each has a full page later.

- **Dopamine.** [[Dopamine = a brain messenger that says "this matters, go and get it"]] is too active in mania. Medicines that raise it can start a high. Medicines that block it, the antipsychotics, treat one.
- **The body clock.** The daily rhythm of sleep and energy is easily knocked off course.
- **Signals inside the cell.** Lithium and valproate change message chains inside nerve cells, and seem to protect the cells.
- **Emotion and control.** The areas that react become louder, and the areas that brake become quieter.

:::widget brainmap
{"title": "Brain areas in bipolar disorder", "focus": ["prefrontal", "amygdala", "basal-ganglia", "hypothalamus", "hippocampus"], "notes": {"prefrontal": "The brakes and planning areas. During mood episodes they control emotional responses less well.", "amygdala": "Over-reactive to emotional faces and words, in highs and lows.", "basal-ganglia": "The striatum, a reward centre rich in dopamine. Too much dopamine drive fits the energy and goal-chasing of mania.", "hypothalamus": "Holds the body's master clock. Disturbed daily rhythms and sleep loss can trigger episodes.", "hippocampus": "Memory and stress regulation. Some studies find it larger in people taking lithium."}, "caption": "Tap each area to see its part in highs and lows."}
:::

### The clock in the brain
The body's master clock is a tiny group of cells deep in the brain, in the [[hypothalamus = a small area deep in the brain that runs sleep, hunger, temperature and hormones]]. It takes its time from morning light. In the figure, find the part marked SCN and note how near it sits to the nerves from the eyes.

:::widget figure
{"id": "sleep-centres", "focus": ["scn"]}
:::

When the clock slips, sleep slips, and in bipolar disorder mood follows. The way the clock works in everyone is explained in [[stress, sleep and the body clock -> brain/4.1]].

### How the night shrinks in mania
A healthy night runs through several rounds of deep sleep and dreaming. In mania the night is cut to a few hours, and the person does not miss the rest.

:::widget hypnogram
{"title": "Sleep in the mood swings", "caption": "Mania is the reverse problem: the night shrinks to a few hours without tiredness. Sleep loss can itself trigger mania, so protecting sleep is one of the most useful things a person with bipolar disorder can do."}
:::

This works both ways. The high cuts sleep, and lost sleep feeds the high.

### Triggers to ask about
In every history ask what happened in the weeks before. The common triggers are:

- **Lost sleep**: night shifts, long journeys, exams, a newborn, festivals and weddings.
- **Stress, bad or good**: a death, but also a promotion or a marriage.
- **Stopping medicine**, above all stopping lithium suddenly. The mania that follows is called [[rebound mania = a high that comes back quickly after a medicine, especially lithium, is stopped suddenly]].
- **Other substances**: antidepressants, steroids, stimulants, cannabis and alcohol.
- **Childbirth**: the first weeks carry a high risk.

:::widget reveal
{"prompt": "Why might a wedding season in India be a risky time for someone with bipolar disorder?", "answer": "Late nights and broken sleep, travel, heavy social stimulation, alcohol, irregular meals and missed doses all come together. Even happy stress counts. Planning ahead (protecting sleep, keeping doses, limiting alcohol, a family member watching for early signs) prevents relapse."}
:::

### Kindling: when episodes start by themselves
A damp log is hard to light. A log that has burned before catches from a spark. The [[kindling hypothesis]] says that mood episodes may work like this. Early ones usually follow stress. Later ones can begin on their own, as if the brain has become sensitised.

:::widget flow
{"title": "Kindling in bipolar disorder", "layout": "cycle", "nodes": [{"id": "a", "label": "Stress or sleep loss", "detail": "Early episodes usually follow a clear trigger."}, {"id": "b", "label": "An episode", "detail": "Mania or depression, with broken sleep and stress hormones high."}, {"id": "c", "label": "The brain is sensitised", "detail": "Each episode seems to leave mood systems more reactive."}, {"id": "d", "label": "Easier next time", "detail": "Smaller triggers are enough, and later episodes can begin with no trigger at all."}], "caption": "A reason to treat early and keep people well: fewer episodes may mean a gentler course. The evidence is mixed, and not everyone follows this pattern."}
:::

It is an idea, not a law. Many people never follow this pattern. Still, it is a good reason to treat early and to prevent the next episode.

:::recall
1. Which common mood disorder is most heritable? || Bipolar disorder.
2. What is the risk for a first-degree relative? || About 5 to 10%.
3. Name five triggers of a manic episode. || Sleep loss, stress (good or bad), stopping lithium, antidepressants, steroids, stimulants, cannabis, childbirth.
4. What is the kindling idea? || Early episodes are triggered by stress; later ones arise spontaneously.
:::

:::mcq
Q: Which statement about the genetics of bipolar disorder is TRUE?
- It is caused by one gene, which can now be found with a simple blood test
- *It is among the most heritable psychiatric disorders, with many genes involved
- Identical twins always share it, even when they have grown up in separate homes
- Family history is irrelevant to treatment, though it helps with the diagnosis
> It is among the most heritable psychiatric disorders, and many genes are involved. It is not caused by one gene. Identical twins do not always share it; about 40 to 70% do. Family history is far from irrelevant, since it guides both the diagnosis and the choice of medicine.
:::

## 2.3 Recognising it: the MSE and the differential [core][beginner]
You know the rules and the causes. Now the person is in front of you, walking around your room. Two jobs remain: to record what you see, and to ask what else it could be.

### What you see and hear first
In mania the [[MSE = the mental state examination, a planned description of a person's mind during the interview]] begins before anyone sits down. These headings come from watching and listening.

{rows}
| MSE heading | Typical findings in mania |
|---|---|
| Appearance | Bright or unsuitable clothes, heavy make-up; poor self-care when severe |
| Behaviour | Overactive, restless, too familiar; may turn hostile if contradicted |
| Speech | Pressured, loud, fast, hard to interrupt |
| Mood and affect | Elated, expansive or irritable; quick swings to tears or anger |

Those quick swings are called [[labile affect = feelings that change quickly and strongly within minutes]]. Acting without the usual social limits is [[disinhibition = saying or doing things that a person's usual self-control would stop]].

### What the person thinks
These headings need questions, and patience. Keep each question short, because a long one will be interrupted.

{rows}
| MSE heading | Typical findings in mania |
|---|---|
| Thought form | Flight of ideas, puns, words linked by sound |
| Thought content | Grandiose ideas or delusions: wealth, powers, a mission from God; ideas of being harmed if he is blocked |
| Perception | Voices in severe mania, usually matching the mood |
| Cognition | Distractible; knows the time and place, except in delirious mania |
| Insight | Often poor: "Nothing is wrong with me" |
| Judgement | Impaired: spending, sexual risk, leaving a job |

Linking words by sound is called [[clang association = joining words because they sound alike, not because of their meaning]]: "I'm the king, ring, bring me a thing."

:::word Writing it up
"Brightly dressed, overfamiliar, unable to sit for long. Speech pressured with flight of ideas and clang associations. Mood 'fantastic'; affect elated, labile, irritable when contradicted. Grandiose delusion of having a message from God. No hallucinations. Distractible; oriented. Insight grade 1; judgement impaired (spent ₹2 lakh this week)."
:::

Insight grade 1 means complete denial of illness. The other grades are in [[insight and judgement -> interview-mse/2.7]].

### Is it a substance, a medicine or the body?
Rule these out first, because each needs its own treatment.

{rows}
| Look-alike | What points to it |
|---|---|
| Stimulants, cannabis | Timing with use, a urine drug test, and it settles as the drug clears |
| Steroids, levodopa, antidepressants | The high began soon after the medicine was started or raised |
| [[Hyperthyroidism = an overactive thyroid gland, which speeds up the whole body]] | Weight loss, shaking hands, cannot bear heat; thyroid blood tests |
| Delirium or brain illness | Drowsy or confused on and off, weakness or fits, first onset late in life |

:::safety Confusion is a medical emergency
If a "manic" person is drowsy or does not know where they are, send them to emergency care first. Do the same for fever, a new severe headache, a fit or weakness on one side. Do not wait for a psychiatric opinion.
:::

### Is it another psychiatric condition?
Three conditions are often confused with bipolar disorder. Ask about **time**: does it come in episodes, last for hours, or never stop?

{rows}
| Look-alike | What points to it |
|---|---|
| Schizophrenia or schizoaffective disorder | Psychosis goes on even when mood is normal |
| ADHD | There since childhood, every day; no reduced need for sleep |
| Borderline personality disorder | Mood shifts within hours, after something in a relationship; long-lasting emptiness |

How these overlap with psychosis is worked out in [[the duration ladder -> psychosis/1.3]].

:::widget sort
{"prompt": "Bipolar disorder, borderline personality disorder or ADHD? Place each pattern.", "buckets": ["Bipolar disorder", "Borderline personality disorder", "ADHD"], "items": [{"text": "Distinct episodes of days to weeks, with less need for sleep", "bucket": 0}, {"text": "Mood shifts within hours after a fight with a partner", "bucket": 1}, {"text": "Restless and distractible every day since primary school", "bucket": 2}, {"text": "Chronic emptiness and intense fear of abandonment", "bucket": 1}, {"text": "Grandiose plans that are clearly different from his usual self", "bucket": 0}, {"text": "Impulsive and forgetful in every setting, with no clear 'episodes'", "bucket": 2}]}
:::

### The whole decision in order
Work from the most dangerous cause to the least. Only the last branch is a bipolar episode.

:::widget flow
{"title": "Differential diagnosis of a high", "layout": "tree", "nodes": [{"id": "r", "label": "Elevated or irritable mood with overactivity", "detail": "Rule out the look-alikes before calling it bipolar disorder."}, {"id": "s", "parent": "r", "label": "Substance?", "detail": "Stimulants, cannabis, alcohol withdrawal. Timing with use and a urine drug screen; it settles as the drug clears."}, {"id": "m", "parent": "r", "label": "Medicine?", "detail": "Steroids, levodopa, antidepressants. Timing with the medicine."}, {"id": "o", "parent": "r", "label": "Organic?", "detail": "Hyperthyroidism, brain lesions (especially right-sided or frontal), HIV, neurosyphilis, delirium. Think hard when onset is after 50 or there are neurological signs."}, {"id": "p", "parent": "r", "label": "Psychosis without mood episodes?", "detail": "Schizophrenia or schizoaffective disorder: psychosis persists between mood changes."}, {"id": "b", "parent": "r", "label": "Shifts over hours, tied to relationships?", "detail": "Borderline personality disorder: chronic emptiness, fear of abandonment, no decreased need for sleep."}, {"id": "a", "parent": "r", "label": "Lifelong, continuous restlessness?", "detail": "ADHD: present since childhood, not episodic, no decreased need for sleep."}, {"id": "bp", "parent": "r", "label": "None of these: a bipolar episode", "detail": "Distinct episodes of days or longer with sleep and energy change."}], "caption": "Episodes, sleep and energy separate bipolar disorder from most look-alikes."}
:::

### Tests to ask for
No blood test proves bipolar disorder. Tests look for other causes, and they make treatment safe.

- **For everyone**: thyroid function, urine drug screen, blood count, kidney and liver tests, calcium, glucose and an [[ECG = a tracing of the heart's electrical activity]]. Add a pregnancy test where it could be relevant.
- **Brain scan** if the first onset is late, if there are neurological signs, or if the picture is unusual.
- **Before lithium**: kidney function (eGFR), thyroid, calcium and weight.

:::recall
1. Give the MSE speech, thought form and insight findings in mania. || Pressured; flight of ideas, clang associations; poor insight.
2. How do you tell borderline mood instability from bipolar disorder? || Borderline shifts last hours and react to relationships; bipolar episodes last days or more with sleep and energy change.
3. How do you tell ADHD from mania? || ADHD is lifelong and continuous, without decreased need for sleep.
:::

:::mcq
Q: A 55-year-old with no psychiatric history becomes grandiose and disinhibited over a month, with new headaches. The priority is:
- Start lithium today, and check the level after one week of treatment
- *Look for a secondary cause with neurological examination and brain imaging
- Diagnose bipolar I, since the high has already lasted for one month
- Start an antidepressant, since headaches often mean a hidden depression
> Looking for a secondary cause comes first, because a first change at 55 with new headaches may be a tumour or another brain illness. Lithium can wait until the cause is known. Diagnosing bipolar I needs medical causes ruled out. An antidepressant treats nothing here and may worsen a high.
:::

## 2.4 Bipolar disorder in special groups [core][beginner]
The rules are the same for everyone, but the dangers are not. Four groups need extra care: women around childbirth, young people, older people, and people who also have another condition.

### Planning a pregnancy
Two risks have to be weighed together. Some medicines can harm the baby. Stopping medicines brings a **high risk of relapse**, which can also harm mother and baby. So the plan is made **before** conception, not in a panic after a positive test.

- **Avoid valproate** in anyone who could become pregnant. It causes birth defects and harms the child's later learning.
- Do not stop a medicine alone or suddenly. See the psychiatrist and the obstetrician.
- Start folic acid before conception.
- Plan the birth and the nights after it.

The medicines are compared in [[choosing a mood stabiliser -> stabilisers/1.6]].

:::widget flow
{"title": "Planning a pregnancy with bipolar disorder", "layout": "chain", "nodes": [{"id": "a", "label": "Before conception", "detail": "Review medicines, avoid valproate, start folic acid, discuss risks of medicines and of relapse honestly."}, {"id": "b", "label": "Pregnancy", "detail": "Monitor closely; lithium levels change as blood volume rises, so check them more often."}, {"id": "c", "label": "Birth plan", "detail": "A written plan shared with the obstetric team: who to call, which medicines, how sleep will be protected."}, {"id": "d", "label": "First days after delivery", "detail": "The highest-risk time. Protected sleep, early review, family alert to warning signs of postpartum psychosis."}, {"id": "e", "label": "First months", "detail": "Continued review, support with feeding decisions and medicines, and a relapse plan."}], "caption": "Planning before conception gives the safest choices for mother and baby."}
:::

### The weeks after birth
The **weeks after delivery** are the time of highest risk in a woman's life for a bipolar episode. Hormones fall, sleep is broken night after night, and medicines may have been stopped.

The most serious form is [[postpartum psychosis = a sudden, severe illness soon after childbirth, with confusion, mood changes and strange beliefs]]. It usually starts within days to two weeks.

:::safety Postpartum psychosis is an emergency
Sudden confusion, no sleep, quickly changing mood and strange beliefs about the baby need psychiatric care **the same day**. Do not leave the mother alone, and do not leave her alone with the baby. Do not call it "baby blues". Women with bipolar I, and above all those who have had it before, carry the highest risk.
:::

:::widget guess
{"prompt": "A woman has had one episode of postpartum psychosis. Out of 100 such women, about how many have another episode after a later delivery?", "min": 0, "max": 100, "step": 5, "unit": "in 100", "answer": [30, 50], "reveal": "About 30 to 50 in 100, with each later delivery. That is why pregnancy planning, a written birth plan, protected sleep after delivery and early review are essential. Postpartum psychotic episodes occur in about 1 in 500 to 1 in 1,000 deliveries overall, more often in first pregnancies.", "clinician": "DSM-5-TR: postpartum mood episodes with psychotic features occur in about 1 in 500 to 1 in 1,000 deliveries; recurrence risk with each subsequent delivery is 30 to 50% after one such episode. Risk is also raised with bipolar I and a family history of bipolar disorder. Plan prophylaxis (often lithium or an antipsychotic) with the woman and her obstetrician."}
:::

### Not the baby blues
Many new mothers are tearful and anxious around the third to fifth day. This is the baby blues: she knows who and where she is, she has no strange beliefs, and it passes within about two weeks with rest and support.

Ask the family three questions. Is she confused? Has she stopped sleeping even when the baby sleeps? Has she said anything strange about the baby? One "yes" is enough for an urgent visit.

### Children and teenagers
Mania in young people can look like irritability, explosive anger and sleep loss. Yet most irritable children do not have bipolar disorder, and overdiagnosis is a real risk. The best clue is time. Read across and look for the word "always".

{compare}
| Feature | Bipolar disorder | ADHD |
|---|---|---|
| Course | Comes in episodes | Always there since early childhood |
| Less need for sleep, grandiosity | In episodes | Absent |
| Euphoria | Present | Absent |
| Distractible and overactive | During episodes | All the time |

A child who is irritable nearly every day, with frequent outbursts, and no separate episodes, may have [[disruptive mood dysregulation disorder = a childhood condition of constant irritability with frequent severe temper outbursts]]. That is not bipolar disorder. It is explained in [[disruptive behaviour and mood dysregulation -> child/2.6]].

### Older adults
**New mania after 50** suggests a [[secondary mania = mania caused by a medicine or a medical illness]]. Think of a stroke, especially on the right side, a tumour, dementia, thyroid disease, steroids and other medicines. Order a brain scan.

Older people also need gentler doses. Their kidneys clear lithium more slowly, so a lower level may be enough, and poisoning can occur at levels that look normal on paper.

### Conditions that travel with it
Few people have bipolar disorder alone.

- **Alcohol and cannabis** use is very common. It brings more episodes, more mixed states and more suicide.
- **Anxiety disorders, ADHD and migraine** often occur too.
- **Metabolic syndrome** is common: [[metabolic syndrome = a cluster of large waist, high blood pressure, high sugar and unhealthy blood fats]].

Heart disease is a leading cause of early death in people with bipolar disorder. So weigh the person, check the blood pressure and ask about smoking. This is part of mood care, not an extra.

:::recall
1. What is the highest-risk time for a bipolar episode in women? || The period after childbirth.
2. Which mood stabiliser should be avoided in women who could become pregnant? || Valproate.
3. How do you tell bipolar disorder from ADHD in a child? || Bipolar is episodic with euphoria and less need for sleep; ADHD is continuous since early childhood.
4. What should new mania after 50 prompt? || A search for a secondary cause, with imaging.
:::

:::mcq
Q: Three days after delivery, a woman with a family history of bipolar disorder is confused, cannot sleep and believes her baby is evil. The best action is:
- Reassure her it's baby blues, which most mothers have in the first week
- *Urgent psychiatric care the same day: possible postpartum psychosis
- An SSRI and outpatient review in two weeks, with her mother to help at home
- Ask her to stop breastfeeding and review later, once she has slept well
> Same-day psychiatric care is right, because confusion, no sleep and a strange belief about the baby three days after birth suggest postpartum psychosis. Baby blues bring tears, not confusion or delusions. An SSRI with outpatient review is slow and could worsen a high. Stopping breastfeeding and reviewing later leaves mother and baby in danger.
:::

# Part III · Treatment

## 3.1 Acute mania [core][beginner]
You can now recognise mania and rule out its look-alikes. Treatment has two aims. First, stop the harm that is happening today. Then bring down the high itself.

### Why treat a high that would pass?
An untreated manic episode often lasts about three months and then ends. So a relative may ask, "Why not just wait?" Think of Ravi before you open the answer. What could he lose in three months?

:::widget reveal
{"prompt": "An untreated manic episode often settles on its own in time. So why treat at all?", "answer": "Because a lot of harm can happen during the episode: lost savings, jobs, relationships, reputation, legal trouble, injury, exhaustion and dehydration, and suicide during mixed or post-manic depressive states. Untreated mania often lasts months. Treatment shortens it and protects the person's life outside the illness."}
:::

### Safety comes before tablets
Begin with four questions, because the answers decide where the person is treated.

- Is he a danger to himself: not eating, not drinking, driving wildly, suicidal?
- Is he a danger to others: threats, fights, a baby in his care?
- What is happening to money and work?
- Can he understand and agree to treatment?

Admission is often needed. Suicide risk is easy to forget when someone is laughing, so ask about it every time.

### The steps in order
Safety and removing the trigger come before choosing a medicine.

:::widget flow
{"title": "The acute mania pathway", "layout": "chain", "nodes": [{"id": "a", "label": "Safety", "detail": "Risk to self, others, money and reputation. Admission is often needed."}, {"id": "b", "label": "Remove triggers", "detail": "Stop antidepressants and stimulants; reduce caffeine and alcohol."}, {"id": "c", "label": "Antimanic medicine", "detail": "An antipsychotic for fast control, lithium or valproate, or both in severe mania."}, {"id": "d", "label": "Short-term calm and sleep", "detail": "Lorazepam for agitation and sleep, tapered once settled."}, {"id": "e", "label": "ECT if needed", "detail": "Severe or treatment-resistant mania, or mania in pregnancy."}, {"id": "f", "label": "Low stimulation and family", "detail": "A quiet room, consistent limits, protected money and phone, and the family brought in."}], "caption": "The order matters: safety and removing the trigger come before choosing the medicine."}
:::

In words you can write in an exam answer:

1. **Safety**, and the decision about admission.
2. **Stop antidepressants** and stimulants.
3. **Start an antimanic medicine**.
4. **A short course of a benzodiazepine**, such as lorazepam, for agitation and sleep.
5. **ECT** if the mania is severe or does not respond, or for severe mania in pregnancy.
6. **Low stimulation, sleep and family** throughout.

### Choosing the antimanic medicine
An [[antimanic medicine = a medicine that brings down a manic episode]] comes from one of two groups.

- An **antipsychotic** works fastest, within days. It is the usual first choice when there is psychosis or agitation. Examples are olanzapine, risperidone, quetiapine, aripiprazole and haloperidol.
- A **mood stabiliser** is slower. **Lithium** suits a classic cheerful mania, and it is also the long-term plan. **Valproate** is often preferred for mixed states and rapid cycling, but not in anyone who could become pregnant.

In severe mania the two are combined: an antipsychotic **plus** lithium or valproate.

### Why blocking dopamine calms mania
In mania the dopamine signal shouts "this matters!" at everything. Antipsychotics cover the [[D2 receptor = one of the docking places on nerve cells where dopamine delivers its message]], so the shout gets quieter. Follow the pathway from the midbrain to the reward areas.

:::widget pathways
{"system": "dopamine", "caption": "Antipsychotics calm mania by blocking D2 receptors in the mesolimbic pathway, easing drive, grandiosity and psychosis."}
:::

### Partial agonists in mania
Aripiprazole and cariprazine work differently. They are [[partial agonists = medicines that switch a receptor on weakly while keeping the stronger natural messenger out]]. They turn the signal down to a middle level instead of switching it off.

:::widget receptor
{"receptor": "D2", "caption": "Aripiprazole and cariprazine are partial agonists at D2 receptors. Compare full agonist, partial agonist and antagonist. A partial agonist holds the signal at a middle level, so it calms excess dopamine in mania without shutting it off completely. This is also why low doses of aripiprazole may be too weak for mania."}
:::

### Doses that are special to mania
Mania usually needs larger amounts than other uses of the same medicine. The psychiatrist decides them. You need the ranges so that you can read a drug chart and notice when something looks wrong.

{rows}
| Medicine | Usual adult daily amount in mania |
|---|---|
| Olanzapine | 10 to 20 mg |
| Risperidone | 2 to 6 mg |
| Quetiapine | 400 to 800 mg |
| Aripiprazole | 15 to 30 mg; less may be too weak |
| Haloperidol | 5 to 15 mg, for a short time |
| Sodium valproate | About 1,000 to 2,000 mg, set by weight and blood level |

**Lithium** is not on the list, because it is set by a **blood level**, about 0.8 to 1.0 mmol/L in acute mania. Side effects and starting doses are with [[the antipsychotic medicines -> antipsychotics/1.2]].

### When there is danger right now
Calm talk comes first, then tablets, and an injection only if both have failed and someone may be hurt.

:::safety Rapid tranquillisation
Injections into a muscle may be lorazepam, or an antipsychotic such as haloperidol with a medicine that prevents muscle spasm. **Do not give injected olanzapine and injected lorazepam together**: breathing and blood pressure can fall dangerously. Afterwards check pulse, blood pressure, breathing, temperature and consciousness, again and again.
:::

The full method is in [[rapid tranquillisation -> antipsychotics/3.3]].

### Put it together for Gaurav
Before you choose, find the trigger in his story.

:::widget decide
{"scene": "Gaurav, 31, was started on sertraline by a GP for depression. He is now brought to emergency after five nights without sleep, shouting that he is 'the chosen one' and trying to withdraw all his family's savings. He is pacing and refuses tablets at first.", "ask": "What is the best first plan?", "choices": [{"label": "Increase the sertraline, since his depression has clearly lifted", "verdict": "harm", "outcome": "He becomes more agitated and runs out of the department.", "why": "This is mania. Antidepressants can drive it; raising the dose makes it worse."}, {"label": "Stop the sertraline, use calm de-escalation, offer an oral antipsychotic (with short-term lorazepam if needed), assess risk and admit", "verdict": "best", "outcome": "He accepts oral olanzapine after a calm conversation, sleeps that night, and is admitted. Lithium is planned for the longer term.", "why": "Remove the trigger, treat the mania quickly, try oral medicine first, and protect him and his family's money."}, {"label": "Give an injection straight away without trying to talk to him", "verdict": "ok", "outcome": "He is sedated, but feels assaulted and distrusts the team for months.", "why": "Rapid tranquillisation is sometimes needed for danger, but de-escalation and oral medicine come first when it is safe to try."}]}
:::

:::recall
1. Outline the treatment of acute mania in six steps. || Safety, stop antidepressants, antimanic medicine, short-term benzodiazepine, ECT if severe, low stimulation and sleep.
2. When is valproate preferred over lithium? || Mixed states and rapid cycling (and not in women who could become pregnant).
3. What is the first step for a patient who becomes manic on an antidepressant? || Stop the antidepressant.
:::

:::mcq
Q: A manic patient on an SSRI for depression is brought in. The first medicine change is to:
- Increase the SSRI, since the dose was too low to hold the mood
- *Stop the antidepressant and start an antimanic medicine
- Add a stimulant, since it calms people who are overactive
- Add a second antidepressant from another group of medicines
> Stopping the antidepressant and starting an antimanic medicine removes the trigger and treats the high. Increasing the SSRI, or adding a second antidepressant, can drive the mania further. A stimulant raises dopamine and makes mania worse.
:::

## 3.2 Bipolar depression [core][beginner]
Most of the illness is spent low, so this is the treatment people need for the longest time. It is also where the most common mistake is made: treating it like any other depression.

### Is this depression bipolar?
You collected the clues in [[finding hypomania -> bipolar/1.3]]. Here they are again, side by side. Read them in pairs, and remember that no single one proves anything.

:::widget compare
{"title": "Clues that a depression may be bipolar", "a": {"label": "More typical of unipolar depression", "points": ["First episode later in adult life", "No close relative with bipolar disorder", "Gradual onset", "Insomnia and poor appetite", "Responds steadily to an antidepressant"], "summary": "These features fit unipolar depression, though none rules bipolar out."}, "b": {"label": "Raise the suspicion of bipolar disorder", "points": ["First episode in the teens or early twenties", "A parent or sibling with bipolar disorder", "Sudden onset, oversleeping and overeating, heavy limbs", "Psychotic features, or onset after childbirth", "Became high, agitated or 'wired' on an antidepressant"], "summary": "These clues call for a careful search for past hypomania before an antidepressant is given alone."}, "caption": "Always ask the family about past highs. Many people with bipolar disorder spend years being treated for depression only."}
:::

### Why an antidepressant alone is risky
In bipolar disorder an antidepressant given **without** a mood stabiliser can bring on mania, a mixed state or rapid cycling. This change of pole is called a [[switch = a change from depression straight into hypomania or mania]]. It also often works less well than it does in unipolar depression.

:::trap Antidepressants alone in bipolar I
Do not use an antidepressant alone in bipolar I. If one is used at all, these are the safeguards:
- together with a mood stabiliser or a suitable antipsychotic,
- an SSRI or bupropion, rather than a [[tricyclic = an older group of antidepressants, such as amitriptyline]] or venlafaxine,
- not with mixed features or rapid cycling,
- stopped once the depression has resolved.
:::

In bipolar II some specialists do use an SSRI with close watching. The rule for you is the same: ask about highs at every visit.

### First check the simple things
Before adding anything, look for reasons the depression came now.

- Has she been taking the medicine she already has?
- Is she sleeping, or working nights?
- Is there alcohol or cannabis?
- Has the thyroid been checked, above all if she takes lithium?
- What has happened at home or at work?

And ask about suicide, directly, at every visit. Depression and mixed states are the times of highest risk.

### Medicines with good evidence now
These treat an episode that is already here.

{rows}
| Medicine | What to know |
|---|---|
| Quetiapine | Works in bipolar I and II; usually about 300 mg at night, less than in mania |
| Lurasidone | Bipolar I; kinder to weight and sugar; must be taken with a meal |
| Olanzapine with fluoxetine | Works as a pair; weight gain and sleepiness |
| Cariprazine | Newer; 1.5 to 3 mg a day; can cause [[akathisia = an unbearable inner restlessness, with an urge to keep moving]] |
| Lumateperone | Newer; 42 mg once a day; can cause sleepiness |

Notice that all five act on dopamine and serotonin, and none is an antidepressant alone. The newest ones are approved in the United States for this use. That does not mean they are easy to get in India, so check before you promise one.

### Medicines that prevent the next one
Two others are better at holding the ground than at winning it.

- **Lamotrigine** prevents depressive episodes better than it treats one. It has to be raised slowly, over weeks, because of a rare dangerous rash.
- **Lithium** helps an acute depression only modestly. It is still the long-term base, because it prevents episodes at both poles and is **linked with fewer suicides**.

**ECT**, or [[electroconvulsive therapy = a treatment given under anaesthesia in which a brief current causes a controlled seizure]], is used when the depression is severe or psychotic, when the person is not eating or drinking, or when medicines have failed. How it is given is in [[when the first treatment fails, and ECT -> depression/4.5]].

### The choice as a tree
Work through the first branch before the others. It is the one that saves lives.

:::widget flow
{"title": "Choosing treatment for bipolar depression", "layout": "tree", "nodes": [{"id": "r", "label": "A person with bipolar disorder is depressed", "detail": "First check adherence, sleep, alcohol, thyroid and recent stressors."}, {"id": "s", "parent": "r", "label": "Severe, psychotic, or not eating?", "detail": "Consider ECT and admission."}, {"id": "q", "parent": "r", "label": "Acute treatment with evidence", "detail": "Quetiapine (bipolar I and II), lurasidone, olanzapine with fluoxetine, cariprazine, lumateperone."}, {"id": "l", "parent": "r", "label": "Prevention of further depressions", "detail": "Lamotrigine (slow start) and lithium, which may also lower suicide risk."}, {"id": "a", "parent": "r", "label": "Antidepressant?", "detail": "Never alone in bipolar I. If used, add to a mood stabiliser, choose an SSRI or bupropion, avoid in mixed features or rapid cycling, stop after recovery."}, {"id": "p", "parent": "r", "label": "Alongside every option", "detail": "Psychoeducation, a sleep routine, social rhythm therapy, family work, CBT."}], "caption": "Bipolar depression is treated with its own set of medicines, not simply with antidepressants."}
:::

### Talking treatments belong beside the tablets
These are for everyone, whatever the medicine.

- [[Psychoeducation = structured teaching about the illness, its signs and its treatment, for the person and family]].
- **CBT** for the thinking and withdrawal of depression.
- **Interpersonal and social rhythm therapy**, which steadies sleep and daily routine.
- **Family-focused therapy**, which works on communication at home.

Now help Ritika, whose friend got better on sertraline.

:::widget decide
{"scene": "Ritika, 34, has bipolar II disorder and is on lamotrigine 200 mg. She has a moderate depressive episode. She is a bank officer in Pune and says her friend got better on sertraline. She has never had rapid cycling or mixed features.", "ask": "What do you do?", "choices": [{"label": "Stop lamotrigine and start sertraline alone", "verdict": "harm", "outcome": "A few weeks later she is sleepless, irritable and spending, then crashes again.", "why": "Removing the mood stabiliser and starting an antidepressant alone risks a switch and destabilises her course."}, {"label": "Check adherence and triggers, keep lamotrigine, and add an evidence-based option for bipolar depression such as quetiapine; consider an SSRI only as an add-on with close watch for switching; add psychoeducation and a sleep routine", "verdict": "best", "outcome": "She improves with quetiapine added at night and a sleep routine. No switch occurs.", "why": "Keep the stabiliser, add a treatment with evidence in bipolar depression, and use antidepressants, if at all, only as cautious add-ons."}, {"label": "Do nothing; bipolar depression always passes on its own", "verdict": "harm", "outcome": "She stays depressed for months, misses work, and her risk of suicide goes untreated.", "why": "Bipolar depressions are often long and carry high suicide risk. They need active treatment."}]}
:::

:::recall
1. Why avoid antidepressant monotherapy in bipolar I? || It can trigger mania, mixed states or rapid cycling, and works less well.
2. Name five evidence-based treatments for bipolar depression. || Quetiapine, lurasidone, olanzapine-fluoxetine, cariprazine, lumateperone (plus lamotrigine for prevention, lithium, ECT).
3. If an antidepressant is used in bipolar disorder, which kinds and with what safeguards? || An SSRI or bupropion, added to a mood stabiliser, not in mixed features or rapid cycling, stopped after recovery.
:::

:::mcq
Q: For acute bipolar depression, which option has the BEST evidence?
- Fluoxetine alone
- *Quetiapine
- Haloperidol
- Alprazolam
> Quetiapine has the best evidence here. Fluoxetine alone risks a switch and works less well. Haloperidol treats mania, not depression. Alprazolam calms for hours, does not treat the depression, and can cause dependence.
:::

## 3.3 Lithium in depth [core][beginner]
Lithium has come up at every step so far. It is the [[gold standard = the treatment that others are compared with]] for long-term care in bipolar disorder. It is also a medicine that can poison. You need to know both sides equally well.

### What lithium does for people
Three things make it special.

- It prevents **mania**.
- It prevents **depression**, though less strongly.
- People who take it die by suicide **less often**. One large trial did not show this, so [[how strong the effect is -> suicide/3.4]] is still debated.

The price is a [[narrow therapeutic range = the helpful blood level is close to the harmful one]]. That is why lithium is dosed by a **blood level** and not by a fixed number of tablets. In the picture, see where it works: inside the nerve cell, not on a receptor outside.

:::widget figure
{"id": "lithium-neuron"}
:::

### The journey ends at the kidneys
Lithium is a simple salt. The liver does nothing to it. Follow it to the last stop, because that is where nearly every danger begins.

:::widget journey
{"drug": "lithium", "target": "enzymes inside neurons (inositol monophosphatase and GSK-3) and the signalling pathways they control", "routes": ["oral"], "notes": {"gut": "Lithium is a simple salt, absorbed almost completely from the gut. Slow-release tablets smooth the peaks.", "liver": "Unusually, the liver does not break lithium down at all. There is no first pass and no CYP interactions. Everything depends on the kidneys.", "blood": "Lithium is not bound to proteins and spreads through body water. Its half-life is about a day in young adults and longer in older people, so steady state comes about 5 to 7 days after a change.", "bbb": "Lithium crosses into the brain slowly, so brain levels lag behind blood levels.", "out": "Removed almost entirely by the kidneys, which handle it like sodium. Dehydration, low salt, NSAIDs, ACE inhibitors and thiazides make the kidneys hold on to it, so levels rise."}, "caption": "Because only the kidneys clear lithium, anything that changes kidney handling of salt and water changes the level."}
:::

The kidneys treat lithium as if it were sodium, the main part of table salt. When the body is short of water or salt, the kidneys hold on to sodium, **and to lithium with it**.

### When to take the blood sample
Guess first.

:::widget guess
{"prompt": "How many hours after the last dose should a lithium blood sample be taken?", "min": 1, "max": 24, "unit": "hours", "answer": [12, 12], "reveal": "12 hours after the last dose. With night-time dosing, that means a morning sample before the next dose. A sample taken soon after a dose reads falsely high.", "clinician": "Take the level 12 hours post-dose, and about 5 to 7 days after starting or after any dose change, when steady state is reached. Repeat after each change until the target level is stable."}
:::

A sample taken four hours after a tablet reads falsely high. Always write the time of the last dose next to the result. The same rule is worked through in [[lithium -> stabilisers/1.1]].

### Why we wait five to seven days
After each change, the blood level climbs for several days before it settles. The settled level is called the [[steady state = the point at which the amount taken each day equals the amount leaving the body]]. A sample taken on day two tells you little.

:::widget curve
{"kind": "half-life", "halfLife": 24, "every": 24, "plan": "steady", "title": "Lithium: half-life and steady state", "caption": "The half-life here is 24 hours, close to lithium's in a young adult. Levels settle after about 4 to 5 half-lives, which is why the blood level is checked about 5 to 7 days after starting or changing the dose."}
:::

### What each level means
The psychiatrist chooses the target. You should be able to read a report. Start at the usual band, about 0.6 to 0.8, and read up and then down.

:::widget layers
{"title": "Lithium levels, from danger to too little", "shape": "stack", "layers": [{"label": "Above about 2.0 mmol/L", "detail": "Severe toxicity: confusion, seizures, coma, kidney failure. Emergency; dialysis may be needed."}, {"label": "About 1.5 to 2.0 mmol/L", "detail": "Toxicity is reliable here: coarse tremor, vomiting, diarrhoea, unsteadiness, slurred speech."}, {"label": "About 1.0 to 1.5 mmol/L", "detail": "Above the usual range. Side effects rise; older people can be toxic here."}, {"label": "About 0.8 to 1.0 mmol/L", "detail": "Acute mania, or maintenance after relapse at lower levels."}, {"label": "About 0.6 to 0.8 mmol/L", "detail": "The usual maintenance range for most adults."}, {"label": "About 0.4 to 0.6 mmol/L", "detail": "Often enough for older adults."}, {"label": "Below about 0.4 mmol/L", "detail": "Usually too low to protect against relapse."}], "caption": "The gap between helpful and harmful is narrow, which is why lithium is dosed by blood level."}
:::

- **Maintenance**, most adults: about **0.6 to 0.8 mmol/L**.
- **After a relapse at that level**, if lithium is well tolerated: 0.8 to 1.0.
- **Acute mania**: about 0.8 to 1.0, with close checks.
- **Older adults**: often 0.4 to 0.6.

### Tests before and during lithium
**Before the first tablet**: kidney function (eGFR), urea and [[electrolytes = salts in the blood, such as sodium and potassium]], thyroid, calcium, weight, an ECG if there is heart disease or risk, and a pregnancy test where relevant.

**Afterwards**, guess how often.

:::widget guess
{"prompt": "Once a patient is stable on lithium, how often should the lithium level, kidney function and thyroid function be checked?", "min": 1, "max": 24, "unit": "months", "answer": [3, 6], "reveal": "Every 3 to 6 months. Many guidelines check levels every 3 months in the first year, then every 6 months when stable, with kidney and thyroid tests every 6 months. Check more often in older people, those on interacting drugs, and those with kidney problems.", "clinician": "Typical schedule: level every 3 months for the first year, then every 6 months if stable (every 3 months if older, on interacting drugs, poor adherence, renal impairment, or last level 0.8 or above). eGFR, thyroid function and calcium every 6 months; weight regularly."}
:::

### The routine that keeps lithium safe
The same tests come back on a fixed rhythm. Missing them is how slow harm goes unseen.

:::widget flow
{"title": "Lithium monitoring, from first test to long-term", "layout": "chain", "nodes": [{"id": "a", "label": "Baseline", "detail": "Kidney function (eGFR), urea and electrolytes, thyroid, calcium, weight, ECG if heart risk, pregnancy test where relevant."}, {"id": "b", "label": "Start", "detail": "Usually at night, at a low dose in older people."}, {"id": "c", "label": "First level", "detail": "About 5 to 7 days after starting, 12 hours after the last dose."}, {"id": "d", "label": "Adjust", "detail": "Change the dose and recheck the level after each change until stable."}, {"id": "e", "label": "First year", "detail": "Levels about every 3 months; kidney, thyroid and calcium about every 6 months."}, {"id": "f", "label": "When stable", "detail": "Levels about every 6 months (3 if older, on interacting drugs or with kidney problems)."}], "caption": "A steady routine of tests is what makes lithium safe."}
:::

Give the person a small card with the dates and results. People who own their numbers miss fewer tests.

### Side effects to expect and to watch
Early effects are often mild and may pass. Late ones are silent, which is why the blood tests matter.

{lists}
| Common | Long term |
|---|---|
| Thirst and passing a lot of urine | Underactive thyroid (hypothyroidism), above all in women |
| Fine tremor of the hands | Slowly falling kidney function |
| Nausea and loose stools early on | High calcium, from overactive [[parathyroid glands = four tiny glands in the neck that control calcium]] |
| Weight gain, swollen feet | Acne, or psoriasis getting worse |
| Metallic taste | ECG changes, rarely a slow heart rhythm |

Passing very large amounts of urine can mean [[nephrogenic diabetes insipidus = kidneys that no longer save water, so the person passes litres of dilute urine]]. It has nothing to do with sugar. An underactive thyroid is treated with thyroxine, and lithium can usually go on.

### What pushes the level up
The dose stays the same and still the level climbs. Learn these causes by heart.

- **Losing water**: summer heat, fever, vomiting, diarrhoea, fasting without fluids.
- **Low salt** diets.
- **Pain medicines called NSAIDs**, such as ibuprofen and diclofenac. Paracetamol is the safer choice.
- **Blood pressure medicines**: ACE inhibitors, angiotensin receptor blockers and thiazide diuretics.
- **Weak kidneys**.

:::widget flow
{"title": "How lithium toxicity builds", "layout": "chain", "nodes": [{"id": "a", "label": "Something changes", "detail": "A hot summer, diarrhoea, fever, a new painkiller such as diclofenac, a blood pressure tablet, a crash diet."}, {"id": "b", "label": "Kidneys hold lithium", "detail": "When salt and water run low, the kidneys reabsorb sodium, and lithium with it."}, {"id": "c", "label": "Level climbs", "detail": "Without any change in dose."}, {"id": "d", "label": "Early signs", "detail": "Nausea, diarrhoea, coarse tremor, weakness, drowsiness."}, {"id": "e", "label": "Moderate", "detail": "Unsteadiness, slurred speech, confusion, twitching."}, {"id": "f", "label": "Severe", "detail": "Seizures, coma, kidney failure. Stop lithium, check the level, give fluids, consider dialysis."}], "caption": "Diarrhoea from toxicity causes more dehydration, which raises the level further: a dangerous spiral. Early action breaks it."}
:::

### Toxicity: signs and first actions
Poisoning appears reliably above about **1.5 mmol/L**. It can appear at lower levels, especially in older people. So **treat the person, not the number**.

{rows}
| Stage | Signs |
|---|---|
| Early | No appetite, nausea, vomiting, diarrhoea, **coarse tremor**, weak muscles, drowsiness |
| Moderate | Unsteady walk ([[ataxia = clumsy, unsteady movement, as if drunk]]), slurred speech, confusion, twitching |
| Severe, often above about 2 | Disorientation, seizures, coma, kidney failure, death |

:::safety Suspected lithium toxicity
Stop lithium and go to hospital **the same day**. There the team checks the level, kidney function, electrolytes and ECG, and gives saline into a vein. Levels are repeated, because slow-release tablets can keep raising them for hours. Charcoal does not hold lithium. [[Haemodialysis = cleaning the blood with a machine that does the work of the kidneys]] is needed for seizures, a falling level of consciousness or a dangerous heart rhythm, **whatever the level**. It is also needed above about 4 mmol/L when the kidneys are weak, and considered above about 5 in anyone.
:::

### Sick-day rules to teach
Teach these when the person is well, and give them in writing.

- Drink enough water, and more in the heat. Do not cut out salt.
- Vomiting, loose motions or fever: call the doctor **the same day**, and ask before taking the next dose.
- Shaking badly, very unsteady, confused or very drowsy: go to hospital **now**.
- No ibuprofen or diclofenac without asking.
- Tell every doctor and chemist, "I take lithium."

:::widget decide
{"scene": "Sheela, 52, has taken lithium for six years. During a hot May in Nagpur she had three days of diarrhoea and took diclofenac for knee pain. Her daughter calls: 'Mummy's hands are shaking a lot, she's vomiting, and she's walking like she's drunk.'", "ask": "What do you advise?", "choices": [{"label": "Reassure her that tremor is a normal lithium side effect and to continue as usual", "verdict": "harm", "outcome": "By night she is confused and has a seizure.", "why": "Coarse tremor with vomiting and unsteadiness is toxicity, not the usual fine tremor."}, {"label": "Stop lithium and diclofenac now and come to emergency today for an urgent lithium level, kidney function and electrolytes, with fluids", "verdict": "best", "outcome": "Her level is 2.1 mmol/L with raised creatinine. She is treated with intravenous fluids and recovers. Lithium is restarted later at a lower dose with clear sick-day rules.", "why": "Dehydration plus an NSAID raised her level. Toxicity is an emergency: stop lithium, measure the level, rehydrate, and consider dialysis if severe."}, {"label": "Ask her to take half her usual dose tonight and see how she is in the morning", "verdict": "harm", "outcome": "She keeps vomiting overnight and deteriorates.", "why": "Toxicity needs same-day assessment, not home adjustment."}]}
:::

### Stopping, and pregnancy
**Never stop lithium suddenly**, except in poisoning. A sudden stop can bring rebound mania. It is reduced over at least a month, and preferably about three.

In early pregnancy lithium slightly raises the risk of a heart defect in the baby. The risk for one baby is lower than people once believed. Levels tend to fall during pregnancy and **rise quickly after delivery**, so they are checked often and the birth is planned with the obstetrician.

:::recall
1. When is a lithium level taken? || 12 hours after the last dose, about 5 to 7 days after a change.
2. What is the usual maintenance range? || About 0.6 to 0.8 mmol/L (up to 1.0 if needed).
3. List five signs of lithium toxicity. || Coarse tremor, vomiting, diarrhoea, ataxia, slurred speech, confusion, seizures.
4. Give five things that raise lithium levels. || Dehydration, fever, NSAIDs, ACE inhibitors or ARBs, thiazides, low salt, kidney impairment.
5. Name three long-term effects of lithium. || Hypothyroidism, reduced kidney function or diabetes insipidus, hyperparathyroidism.
:::

:::mcq
Q: A woman stable on lithium develops fever and diarrhoea for 3 days and now has coarse tremor and unsteadiness. The most likely cause is:
- Relapse of mania after an infection
- *Lithium toxicity from dehydration
- A normal side effect of lithium
- Tardive dyskinesia from lithium
> Lithium toxicity from dehydration fits: fever and diarrhoea dry the body, and coarse tremor with unsteadiness follows. Relapse of mania does not cause tremor and ataxia. It is not a normal side effect, because the usual tremor is fine. Tardive dyskinesia is slow movement of the face and tongue after long antipsychotic use.

Q: Which medicine is safest for pain in a patient on lithium?
- Ibuprofen
- Diclofenac
- *Paracetamol
- Naproxen
> Paracetamol does not raise lithium. Ibuprofen, diclofenac and naproxen are all NSAIDs, which make the kidneys hold on to it.
:::

## 3.4 Other mood stabilisers and antipsychotics [core][beginner]
Lithium does not suit everyone. Some people cannot take it, and others keep relapsing on it. The other medicines each have one strong point and one danger. Learn them as pairs.

### Valproate: strong against mania, dangerous in pregnancy
**Valproate** works in acute mania, mixed states and rapid cycling, and it helps to prevent mania.

Common effects are weight gain, tremor, hair loss and, in women, [[polycystic ovaries = a hormone condition with irregular periods, acne and extra body hair]]. Rare but serious ones are liver injury, inflammation of the pancreas, low platelets (the cells that stop bleeding) and raised ammonia, which causes drowsiness and confusion.

:::safety Valproate and pregnancy
Valproate in pregnancy carries a high risk of birth defects, including of the spine, and of learning and developmental problems in the child. **Avoid it in women and girls who could become pregnant.** The only exception is when nothing else works and reliable contraception is in place, under a specialist. If a woman on valproate becomes pregnant, she needs her specialist urgently. She should not stop it on her own.
:::

### Lamotrigine: against depression, and slowly
**Lamotrigine** mainly prevents **depressive** relapses, so it is useful in bipolar II. It does little against mania.

Its danger is a rash. Rarely, this becomes [[Stevens-Johnson syndrome = a severe reaction in which skin and the lining of the mouth and eyes blister and peel]]. Starting slowly lowers the risk. The usual target is 200 mg a day, reached in small steps. Guess how long the climb takes.

:::widget guess
{"prompt": "Lamotrigine must be started slowly to reduce the risk of a serious rash. About how many weeks does it take to reach the usual 200 mg dose in a person not on interacting drugs?", "min": 1, "max": 16, "unit": "weeks", "answer": [5, 7], "reveal": "About 6 weeks. Rushing the dose raises the risk of a serious rash. Any new rash means stopping and seeing a doctor at once.", "clinician": "Standard monotherapy titration: 25 mg daily for 2 weeks, 50 mg daily for 2 weeks, 100 mg daily for 1 week, then 200 mg daily. With valproate (which roughly doubles lamotrigine levels) halve this: 25 mg on alternate days for 2 weeks, 25 mg daily for 2 weeks, then 50 mg, then 100 mg. With carbamazepine (an inducer) the schedule is roughly doubled. If more than about 5 days of doses are missed, restart the titration. Combined oral contraceptives lower lamotrigine levels. Indian brands: Lamitor, Lametec."}
:::

Two facts change the plan. **Valproate roughly doubles lamotrigine levels**, so the lamotrigine dose is halved. And if doses are missed for more than about five days, the slow start begins again. Teach every patient: "A new rash means stop, and see a doctor today."

### Carbamazepine: useful when others fail
**Carbamazepine** treats and prevents mania when the first choices have failed. It is a strong [[enzyme inducer = a substance that makes the liver break down medicines faster]]. It speeds up the breakdown of many medicines, contraceptive pills included, so they stop working. It even speeds up its own.

Watch for low sodium, low white blood cells and a severe rash. The rash is far more likely in people with a gene type called **HLA-B*15:02**, which is commoner in parts of Asia. Testing is advised before starting, where it is available. Carbamazepine can also harm an unborn baby. The mechanism is in [[how the liver handles medicines -> pharmacokinetics/1.3]].

### Antipsychotics for the long term
If an antipsychotic ended the episode, it is often continued to prevent the next one. Quetiapine also covers bipolar depression.

- **Olanzapine and quetiapine**: weight, diabetes and blood fats.
- **Aripiprazole**: akathisia.
- **Risperidone**: raised [[prolactin = the hormone that makes breast milk; too much stops periods and lowers sex drive]].

When someone often forgets tablets or decides against them, a [[long-acting injection = an antipsychotic given into a muscle every few weeks, which releases slowly]] of aripiprazole or risperidone can help. Its side effects are those of the tablets.

### Which strength belongs to which medicine?
Sort the cards. If you hesitate, ask what each medicine is best at, and what it is most dangerous for.

:::widget sort
{"prompt": "Which medicine fits each job best?", "buckets": ["Lithium", "Valproate", "Lamotrigine"], "items": [{"text": "Prevents depressive relapses more than manic ones", "bucket": 2}, {"text": "The best evidence for preventing suicide", "bucket": 0}, {"text": "Avoid in women who could become pregnant", "bucket": 1}, {"text": "Dosed by a level taken 12 hours after the last dose", "bucket": 0}, {"text": "Needs a slow start because of serious rash risk", "bucket": 2}, {"text": "Often chosen for mixed states and rapid cycling", "bucket": 1}, {"text": "Can cause hypothyroidism and kidney changes", "bucket": 0}, {"text": "Can raise ammonia and lower platelets", "bucket": 1}]}
:::

### Checks that keep these medicines safe
Each medicine has its own weak spot, and the tests look exactly there.

{rows}
| Medicine | Before | During |
|---|---|---|
| Valproate | Weight, liver tests, blood count with platelets, pregnancy | Liver tests and blood count early, then at intervals; weight |
| Carbamazepine | Blood count, liver tests, sodium, HLA-B*15:02 where available | Blood count, sodium, liver tests, levels |
| Lamotrigine | Skin, contraceptive use | Any rash; the combined pill lowers its level |
| Antipsychotics | Weight, waist, blood pressure, sugar, fats, ECG if needed | Weight often at first; sugar and fats at about 3 months, then yearly |

Doses and brand names are with [[choosing a mood stabiliser -> stabilisers/1.6]].

### Matching the medicine to the person
Start from the person's pattern of episodes, then look at their body, and then at their plans.

:::widget flow
{"title": "Which mood stabiliser?", "layout": "tree", "nodes": [{"id": "r", "label": "Long-term treatment is needed", "detail": "Consider the pattern of episodes, the person's body and their plans."}, {"id": "li", "parent": "r", "label": "Classic mania, family lithium response, suicide risk", "detail": "Lithium: best evidence for preventing relapse and suicide."}, {"id": "va", "parent": "r", "label": "Mixed states or rapid cycling, not able to become pregnant", "detail": "Valproate, with liver, blood count and weight checks."}, {"id": "la", "parent": "r", "label": "Mostly depressive relapses, bipolar II", "detail": "Lamotrigine, started slowly because of rash."}, {"id": "ap", "parent": "r", "label": "An antipsychotic controlled the episode", "detail": "Continue it (quetiapine, aripiprazole, olanzapine) with metabolic checks; long-acting injection if adherence is hard."}, {"id": "cb", "parent": "r", "label": "Others have failed", "detail": "Carbamazepine, after HLA-B*15:02 testing where available; many interactions."}], "caption": "Most people do best on the medicine that matches their pattern, with a plan they agreed to."}
:::

:::recall
1. Which mood stabiliser mainly prevents bipolar depression? || Lamotrigine.
2. Give four cautions with valproate. || Teratogenic, weight gain, liver injury, low platelets (also pancreatitis, ammonia, PCOS).
3. Why does carbamazepine cause many interactions? || It is a strong enzyme inducer, including of itself.
4. How does valproate change lamotrigine dosing? || It roughly doubles lamotrigine levels, so the dose is halved.
:::

:::mcq
Q: A woman of 24 with bipolar I is planning a family. Which mood stabiliser should usually be avoided?
- Olanzapine
- *Valproate
- Quetiapine
- Lamotrigine
> Valproate should be avoided, because of its high risk of birth defects and developmental problems. Olanzapine, quetiapine and lamotrigine are among the safer choices. Lithium is not listed here, but it also needs specialist advice before pregnancy.

Q: A man on carbamazepine says his partner's contraceptive pill failed while she was also on carbamazepine for epilepsy. The mechanism is:
- Carbamazepine blocks absorption of the pill in the gut
- *Enzyme induction speeds breakdown of the hormones
- It causes vomiting soon after the pill is taken
- It inhibits liver enzymes that clear the hormones
> Enzyme induction speeds the breakdown of the hormones, so the pill fails. Carbamazepine does not block absorption, and vomiting is not the mechanism. Inhibiting liver enzymes would raise hormone levels, not lower them.
:::

## 3.5 Ward care, family and the relapse signature [core][beginner]
Medicine brings the high down. People decide what is left of the person's life when it is over. This is the part of treatment where a psychologist, a nurse and a family can do most.

### A calm ward
Mania feeds on noise, crowds and argument, so take them away.

- **Low stimulation**: a quiet room, few visitors, limited phone use. Bring back sleep first.
- **Clear, calm limits**, the same from every member of staff.
- **Protection**: cards and phone for money, social media for reputation, and care for sexual safety.
- **No debate over grand ideas.** Turn to something practical: "Let's get your sleep back first."

Staff who say different things on different shifts will be played against each other, without any bad intention on the patient's side.

### Talk before medicine
[[De-escalation = calming an angry or agitated person with words, space and choices]] is a skill, and it works more often than beginners expect. The order matters, because every step gives the person a little control back.

:::widget flow
{"title": "De-escalation, before any medicine", "layout": "chain", "nodes": [{"id": "a", "label": "Safe space", "detail": "Keep a safe distance, open posture, calm low voice, an exit for both of you."}, {"id": "b", "label": "Listen and name it", "detail": "'You're frustrated that you can't leave.'"}, {"id": "c", "label": "Offer choices", "detail": "'Would you like to sit here or walk in the corridor?'"}, {"id": "d", "label": "Offer oral medicine", "detail": "Before any injection."}, {"id": "e", "label": "Rapid tranquillisation only if needed", "detail": "When there is danger and talking has failed; then monitor pulse, blood pressure, breathing and consciousness."}], "caption": "Each step gives the person more control, which lowers the chance of the next one being needed."}
:::

Read the five steps aloud until you can say them:

1. A safe distance, an open posture, a calm low voice.
2. Listen, and name the feeling.
3. Offer choices.
4. Offer **oral** medicine.
5. Rapid tranquillisation only if there is danger and talking has failed. Then monitor.

### Words that help
You do not have to agree with a grand plan, and you do not have to fight it. Go to what you both want.

:::sounds Talking to a person in mania
"I can see you've got lots of ideas and energy right now. I also notice you haven't slept for three nights. When people with your illness lose sleep like this, things can get out of control. What I want is to help you sleep tonight, and then we'll talk through your plans tomorrow."
:::

Notice the order: respect, a fact, a worry, a small next step.

### The law when he says no
Many people in mania do not believe they are ill, and some cannot weigh a decision about treatment. Always use the **least restrictive** option that is safe. In India the **Mental Healthcare Act 2017** gives a frame.

- While well, a person can write an [[advance directive = a written statement, made while well, of how a person wants or does not want to be treated]].
- They can also choose a [[nominated representative = a person chosen to support and speak for someone when they cannot decide for themselves]].
- [[Supported admission = admission under the Mental Healthcare Act of a person who needs very high support and cannot decide alone]] is possible in severe illness with serious risk. It needs independent examinations, has time limits and is reviewed by a Board.

Loss of insight is not the same as loss of capacity. Assess the decision itself. The steps are in [[admission and emergency treatment -> ethics-law/2.3]].

### When the family wants to stop the medicine
Families are often frightened of tablets, of kidneys and of marriage talk. Their fear is love in a hurry. Listen to it before you correct it.

:::widget decide
{"scene": "Arjun, 24, has had two manic episodes. He is now well on lithium. His parents in Lucknow want him to stop it: 'Tablets will spoil his kidneys and no one will marry him if they find out. We'll do a puja instead.' Arjun is unsure.", "ask": "How do you respond?", "choices": [{"label": "Tell the parents they are ignorant and that Arjun must obey medical advice", "verdict": "harm", "outcome": "The family leaves angry. Arjun stops lithium suddenly and relapses into mania within weeks.", "why": "Contempt drives families away. Abrupt lithium stopping also risks rebound mania."}, {"label": "Meet the family together: hear their fears, explain relapse risk and rebound mania, show how kidney and thyroid monitoring keeps lithium safe, say that prayer and medicine can go together, and agree a written relapse plan; respect Arjun's own decision as an adult with capacity", "verdict": "best", "outcome": "The parents agree to six-monthly blood tests and a trial of continued lithium. Arjun names his sister as his nominated representative and writes an advance directive.", "why": "Psychoeducation for the family, honest discussion of real risks and monitoring, and respecting the patient's autonomy keep him in care."}, {"label": "Agree to stop lithium immediately to keep the peace", "verdict": "harm", "outcome": "He becomes manic and loses his job.", "why": "Stopping abruptly after two manic episodes is very likely to cause relapse."}]}
:::

### The relapse signature
Most people have the same first signs each time. A [[relapse signature = a person's own early warning signs, in order, with an agreed action for each]] writes them down. The person and the family make it **when the person is well**. In the middle of a high it is too late to negotiate.

Watch how Ravi and his wife Neeta build theirs.

:::widget worked
{"title": "Building Ravi's relapse signature", "steps": [{"q": "Ravi, 32, has bipolar I. When well, he and his wife Neeta look back at his last two manic episodes. What were the earliest signs?", "a": "Sleeping 5 hours and feeling fine; making many plans; calling friends late at night."}, {"q": "What came next, in the middle stage?", "a": "Online shopping, irritability when questioned, talking fast."}, {"q": "What were the late signs?", "a": "Not sleeping at all; believing he would become a minister."}, {"q": "Now agree an action for each stage.", "a": "Early: keep routine, cut caffeine, tell Neeta, contact the clinic within days. Middle: Neeta holds the cards, same-week appointment, extra night-time medicine as agreed with the psychiatrist. Late: Neeta calls the team the same day; consider admission."}, {"q": "How is it kept useful?", "a": "A copy on the fridge and on both phones; reviewed after any episode and at regular check-ups; updated when triggers change (for example a new night-shift job)."}], "yourTurn": [{"q": "Meena's first sign before depression is sleeping 10 hours and stopping her morning walk. Write an action for that early stage.", "a": "For example: tell her sister, restart a daily walk with a friend, keep a fixed wake time, use her mood chart daily, and book a clinic review within days. If thoughts of death appear, contact the team the same day."}]}
:::

### Early, middle and late
The finished plan has a stage for each kind of sign, and the action grows with the stage.

:::widget flow
{"title": "A relapse signature, stage by stage", "layout": "chain", "nodes": [{"id": "a", "label": "Early signs", "detail": "Ravi: 5 hours of sleep and feeling fine, many plans, late-night calls. Action: routine, no caffeine, tell Neeta, clinic within days."}, {"id": "b", "label": "Middle signs", "detail": "Online shopping, irritability, fast talk. Action: Neeta holds the cards, same-week appointment, agreed extra night-time medicine."}, {"id": "c", "label": "Late signs", "detail": "No sleep at all, believes he will become a minister. Action: the team is called the same day; admission considered."}, {"id": "d", "label": "After the episode", "detail": "Review what happened, update the signature, change triggers such as a night-shift job."}], "caption": "The earlier the stage at which the plan is used, the smaller the damage."}
:::

### Can you hear the first sign?
Put Ravi's signs in the order they appeared. For most people sleep comes first.

:::widget timeline
{"prompt": "Ravi has learned his relapse signature. Order his early warning signs of mania, from first to last.", "events": [{"label": "Goes to bed later, wakes early, but feels fine"}, {"label": "Many new ideas; starts several projects at once"}, {"label": "Talks faster; friends say he is 'on fire'"}, {"label": "Irritable when interrupted; spends on things he does not need"}, {"label": "Barely sleeps, takes out a loan for a business plan"}], "why": "For most people the first sign is a change in sleep. Catching the signature early lets the person and family act at once: protect sleep, cut stimulation, contact the team and adjust medicine, before a full episode."}
:::

### The talking treatments
- **Psychoeducation**, alone or in a group, is one of the best tools for preventing relapse.
- **Mood charting** takes one minute a day and shows a change before it is felt.
- [[Interpersonal and social rhythm therapy = a therapy that steadies sleep, meals and daily routine and eases problems with people]], or IPSRT, protects the body clock.
- [[Family-focused therapy -> therapies/2.5]] is built on the methods of family work: clear talk and shared problem-solving.
- **CBT** helps with depression, and help with alcohol and cannabis is part of the plan.

### The whole person in three rings
A formulation puts it all on one page. Look for a strength in each ring, not only a risk.

:::widget layers
{"title": "A biopsychosocial formulation for bipolar disorder", "shape": "rings", "layers": [{"label": "Biological", "detail": "Strong family history, sleep loss on night shifts, cannabis use, stopping lithium suddenly."}, {"label": "Psychological", "detail": "Little insight during highs, shame after them, beliefs that medicine is 'for mad people', high reward drive."}, {"label": "Social", "detail": "Family conflict and fear of stigma at marriage time, money lost in a high, a supportive sister who can act as nominated representative."}], "caption": "Each ring holds both risks and strengths, and each needs its own part of the plan."}
:::

:::recall
1. Name four parts of ward management of mania. || Low stimulation, consistent limits, protecting money and reputation, restoring sleep.
2. List the five steps of de-escalation. || Safe distance and calm voice, listen and name the feeling, offer choices, offer oral medicine, rapid tranquillisation only if needed.
3. What is a relapse signature and who writes it? || Personal early warning signs with agreed actions, written by patient and family when well.
4. What two MHCA 2017 tools can a person set up while well? || A nominated representative and an advance directive.
:::

:::mcq
Q: Ravi's agreed early warning sign is sleeping 5 hours and feeling fine. When it happens, the plan should first be:
- Wait until he believes he is a minister, since one short night proves nothing by itself
- *Keep his routine, cut caffeine, tell his wife, and contact the clinic within days
- Stop all medicines for a few days, so that his natural sleep has a chance to come back
- Start an antidepressant early, so that the low which follows a high can be prevented
> Keeping his routine, cutting caffeine, telling his wife and contacting the clinic within days is the agreed early action. Waiting until he believes he is a minister means waiting for the late stage. Stopping all medicines or starting an antidepressant would both push him higher.
:::

## 3.6 Course and prognosis [core][beginner]
"Will it come back?" You will hear this question at the end of every first episode. It deserves a true answer and a hopeful one, and here both are possible.

### Will it come back?
Guess before you open it.

:::widget guess
{"prompt": "Out of 100 people who have one manic episode, about how many go on to have another mood episode?", "min": 0, "max": 100, "step": 5, "unit": "in 100", "answer": [85, 95], "reveal": "About 90 in 100. A first manic episode is almost never the last, which is why long-term treatment and a relapse plan are discussed from the start."}
:::

So a plan for the next episode is part of the treatment of the first. This does not mean that life is over. It means that long-term treatment is worth the trouble.

### The usual path through life
Bipolar disorder most often begins in the late teens or twenties. For bipolar I, men and women are affected equally. A common path starts with depression, and the right name comes years later.

:::widget timeline
{"prompt": "Put the common path of bipolar disorder in order.", "events": [{"label": "A first depressive episode in the teens or early twenties"}, {"label": "Treated as ordinary depression"}, {"label": "A first manic or hypomanic episode, sometimes after an antidepressant"}, {"label": "Diagnosis corrected to bipolar disorder"}, {"label": "Long-term mood stabiliser, psychoeducation and a relapse plan"}, {"label": "Episodes become fewer and further apart"}], "why": "Depression usually comes first, so the correct diagnosis is often delayed by years. Each untreated episode may make the next more likely, which is why early recognition and long-term treatment matter."}
:::

Untreated mania often lasts about **three months**. Depressions last longer, and they fill more of the illness over the years.

### Between the episodes
Many people return to their usual selves. Others are left with [[residual symptoms = milder symptoms that remain between full episodes]]: a little low, tired, slow to concentrate, short of confidence. Work and marriage can suffer even without a new episode.

So do not stop at "no mania". Ask, "Are you back at work? Do you sleep well? Do you see your friends?"

### What makes the future better or worse
You cannot change every item here. Several of them you can.

{lists}
| Better outcome | Worse outcome |
|---|---|
| Takes medicine regularly, understands the illness | Misses medicine, or stops lithium suddenly |
| Short episodes, later first episode | Rapid cycling, mixed states |
| Full recovery between episodes | Alcohol or cannabis use |
| Few psychotic features | Psychotic features, anxiety disorders as well |
| Good support at home | Poor work history, little support |

### The two causes of early death
Bipolar disorder shortens life on average, and the reasons can be treated.

:::safety Suicide risk stays high
The lifetime risk of suicide is estimated at **20 to 30 times** that of the general population. It is highest in depression and in mixed states, and in the weeks after leaving hospital. Ask at every visit, and make a safety plan with the person and the family.
:::

The other cause is the body. Heart disease, diabetes and obesity are commoner, partly from the illness and partly from the medicines. Check weight, blood pressure and sugar. How to build the plan is in [[safety planning -> suicide/3.1]].

### One line for a whole life
A life chart turns years of history into one picture. Draw mood across time, with highs above the line and lows below it. Write medicines, life events and admissions on top.

Read this example from left to right. The illness begins with depression, though in India a first episode of mania is also common. It shows its bipolar nature after an antidepressant. It relapses soon after lithium is stopped.

:::widget figure
{"id": "life-chart-bipolar"}
:::

Draw the chart **with** the person and the family. When they see for themselves what happened each time the medicine stopped, you need fewer arguments.

:::recall
1. What proportion of people with one manic episode have more? || About 90%.
2. How much higher is the lifetime suicide risk in bipolar disorder? || About 20 to 30 times.
3. Name four poor prognostic factors. || Poor adherence, rapid cycling, mixed states, substance use, psychotic features.
:::

:::mcq
Q: Which patient has the BEST outlook in bipolar disorder?
- Early onset with rapid cycling and cannabis use in the teenage years
- *Classic mania with full recovery between episodes and good adherence
- Mixed episodes with poor support and frequent changes of doctor
- Many episodes before treatment, with only a partial recovery after each
> Classic mania with full recovery between episodes and good adherence has the best outlook. Early onset with rapid cycling and cannabis use holds three bad signs. Mixed episodes with poor support raise relapse and suicide risk. Many episodes before treatment usually means a harder course.
:::

## 3.7 Level check · Beginner [beginner]
Twelve or more right out of fifteen (80%) opens the Advanced level.

:::mcq
Q: A manic episode requires a minimum duration of:
- 4 days, with or without admission
- *7 days, or any duration if admitted
- 14 days of raised mood
- 1 month, or less if treated
> 7 days is the rule, and admission makes any duration count. 4 days is the rule for hypomania. 14 days belongs to a major depressive episode. 1 month is not a mood episode rule.

Q: If mood is only irritable, how many B symptoms are needed for mania?
- Two
- Three
- *Four
- Five
> Four are needed when the mood is only irritable. Three is enough when it is elevated or expansive. Two is never enough. Five is the number for a major depressive episode.

Q: Which feature makes an episode mania rather than hypomania, whatever its length?
- Decreased need for sleep
- Overspending
- *Psychotic features
- Flight of ideas
> Psychotic features always mean mania. Decreased need for sleep, overspending and flight of ideas can appear in both.

Q: Bipolar II requires:
- One manic episode, with or without any depression before or after it
- *At least one hypomanic and one major depressive episode, never mania
- Two years of mild highs and lows that never reach a full episode
- Four episodes in a year, of any kind, with short gaps between them
> At least one hypomanic and one major depressive episode, never mania, defines bipolar II. One manic episode makes bipolar I. Two years of mild highs and lows is cyclothymia. Four episodes in a year is rapid cycling.

Q: Four or more mood episodes in 12 months is:
- Cyclothymia
- Mixed features
- *Rapid cycling
- Seasonal pattern
> Rapid cycling is four or more episodes in 12 months. Cyclothymia is two years of smaller waves. Mixed features means both poles in one episode. A seasonal pattern ties episodes to a time of year.

Q: The strongest clue to bipolarity in a depressed patient is:
- Poor appetite with weight loss
- *A family history of bipolar disorder
- Insomnia in the early morning
- A recent stressor, such as a loss
> A family history of bipolar disorder is the strongest clue. Poor appetite, insomnia and a recent stressor are common in any depression.

Q: In the MSE, "clang associations" are recorded under:
- Thought content
- *Thought form
- Perception
- Insight
> Thought form is right, because the words are linked by sound. Thought content is what the person believes. Perception holds voices and visions. Insight is about knowing one is ill.

Q: Mood shifts lasting hours, triggered by arguments, with chronic emptiness suggest:
- Bipolar I disorder with mania
- Rapid cycling in bipolar II
- *Borderline personality disorder
- Cyclothymia over two years
> Borderline personality disorder fits shifts of hours after arguments, with chronic emptiness. Bipolar I disorder and rapid cycling need full episodes lasting days or longer. Cyclothymia is not tied to arguments in this way.

Q: New mania in a 62-year-old should first prompt:
- Lithium at once, with a level after five days
- *A search for a medical or neurological cause
- An antidepressant to prevent the low that follows
- Discharge with advice to sleep well and rest
> A search for a medical or neurological cause comes first in late-onset mania. Lithium at once could miss a tumour or a stroke. An antidepressant may worsen the high. Discharge leaves the person at risk.

Q: The first step for a patient who becomes manic on sertraline is:
- Increase the sertraline to a dose that steadies the mood
- *Stop the sertraline and start an antimanic medicine
- Add a second antidepressant and review after one week
- Wait and watch, since such highs usually settle alone
> Stopping sertraline and starting an antimanic medicine removes the trigger and treats the high. Increasing the sertraline or adding a second antidepressant feeds it. Waiting and watching lets the harm grow.

Q: Which has good evidence for acute bipolar depression?
- Fluoxetine alone
- *Quetiapine
- Haloperidol
- Lorazepam
> Quetiapine has good evidence. Fluoxetine alone risks a switch. Haloperidol treats mania. Lorazepam only calms for a short time.

Q: Lithium levels are taken:
- *12 hours after the last dose
- 1 hour after the dose
- Only once a year or so
- At any time of the day
> 12 hours after the last dose is the rule. A sample 1 hour after the dose reads falsely high. Once a year is too rare. A sample at any time cannot be compared with the target range.

Q: A woman on lithium starts ibuprofen and develops vomiting, coarse tremor and unsteadiness. Most likely:
- Hypothyroidism
- *Lithium toxicity
- Neuroleptic malignant syndrome
- Serotonin syndrome
> Lithium toxicity fits, because ibuprofen raises the level. Hypothyroidism is slow and causes tiredness. Neuroleptic malignant syndrome brings high fever and stiff muscles after an antipsychotic. Serotonin syndrome follows serotonin medicines.

Q: Which mood stabiliser needs slow titration because of rash risk?
- Lithium
- Valproate
- *Lamotrigine
- Quetiapine
> Lamotrigine is started slowly because of rare but serious rashes. Lithium is guided by blood level. Valproate can be raised quickly. Quetiapine is raised over a few days for sleepiness and blood pressure, not rash.

Q: A relapse signature is:
- A blood test that shows a rise some weeks before the mood changes
- *The person's early warning signs with agreed actions, written when well
- A legal document for admission, signed by the family when the person is ill
- A list of side effects that tells the person when to stop the medicine
> It is the person's early warning signs with agreed actions, written when well. It is not a blood test, nor a list of side effects. A legal document for admission is a different thing, and so is an advance directive.
:::

# Part IV · Advanced: mechanisms

## 4.1 The biology in depth [core][advanced]
In [[why it happens -> bipolar/2.2]] you met four short ideas: dopamine, the clock, signals inside cells, and control over emotion. Here each one is opened up. Keep one question in mind throughout. A theory of bipolar disorder has to explain not one state but **two opposite ones, and the way back**.

### Dopamine: a balance that overshoots
The [[dopamine dysregulation hypothesis = the idea that dopamine signalling is raised in mania and lowered in bipolar depression]] is the simplest account. Three kinds of evidence support it.

- Stimulants and levodopa can bring on mania, and D2 blockers treat it.
- [[PET = a brain scan that uses a weak radioactive tracer to show chemistry]] studies suggest more available D2 and D3 receptors, and a more active dopamine system in the striatum, during mania.
- In depression, the findings tend to run the other way.

Why would it swing? Healthy cells adjust: when dopamine is high, they take receptors away, and when it is low, they add some. One idea is that in bipolar disorder this adjustment fails or overshoots. The correction for a high then prepares the next low.

The evidence is fair for mania and thinner for depression. Dopamine's normal routes are in [[dopamine pathways -> brain/2.6]].

### The clock inside every cell
The master clock sits in the [[suprachiasmatic nucleus = a tiny cell group in the hypothalamus that keeps the body's 24-hour time]], or SCN. Inside each of its cells runs a loop built from [[clock genes = genes whose products switch each other on and off in a cycle of about 24 hours]]: CLOCK, BMAL1, PER and CRY. CLOCK and BMAL1 switch on PER and CRY. PER and CRY build up and switch their own makers off. Then they decay, and the loop begins again.

Two findings tie the loop to mood.

- Mice with a changed **CLOCK** gene behave as if manic: overactive, sleeping less, taking risks. **Lithium reverses this.**
- **Lithium lengthens the clock's period**, partly by inhibiting GSK-3, an enzyme that also controls clock proteins.

### Two forces that make you sleepy
Sleep depends on two processes. One is the clock. The other is pressure, which builds with every hour awake. Look at the gap between the two curves: sleep comes when it is widest.

:::widget figure
{"id": "two-process-sleep"}
:::

In mania something breaks this rule. The hours awake pile up, and the person does not feel the pressure. How the two processes work in health is in [[sleep and circadian biology -> brain/6.2]].

### Daily life sets the clock
A clock has to be set. Light does most of it, and so do people: the school bus, lunch at one, the evening call home. Such a cue is a [[zeitgeber = a "time giver", a regular outside cue that sets the body clock]]. The **social zeitgeber** idea says that when daily routines break, the clock loses its cues, and in a vulnerable person mood follows.

:::widget flow
{"title": "The social zeitgeber model", "layout": "chain", "nodes": [{"id": "a", "label": "Life event", "detail": "A new baby, a night-shift job, long-distance travel, a wedding season."}, {"id": "b", "label": "Social rhythms break", "detail": "Bedtime, mealtimes, work and social contact lose their regular timing."}, {"id": "c", "label": "Body clock destabilises", "detail": "The time cues (zeitgebers) that set the circadian clock are lost; sleep and hormone rhythms drift."}, {"id": "d", "label": "Body symptoms", "detail": "Sleep loss and disturbed energy and appetite."}, {"id": "e", "label": "Episode", "detail": "In a vulnerable person, mania or depression follows."}], "caption": "This is the basis of interpersonal and social rhythm therapy (IPSRT): keep the rhythms, protect the clock."}
:::

Seasons matter as well. In many countries mania peaks in spring and summer, and depression in autumn and winter.

### Reward: success can start a climb
People with bipolar disorder, and people at risk of it, often show [[reward sensitivity = how strongly a person's drive rises when a reward is possible]] that is higher than usual. A goal in sight sets off more drive, and success sets off more goals.

:::widget flow
{"title": "The goal-attainment spiral", "layout": "cycle", "nodes": [{"id": "a", "label": "A success", "detail": "A promotion, a top result, a new relationship."}, {"id": "b", "label": "Strong reward drive", "detail": "In reward-sensitive people, success fires up wanting and goal-setting."}, {"id": "c", "label": "Bigger goals, more confidence", "detail": "New projects pile up; risks feel small."}, {"id": "d", "label": "Less sleep", "detail": "Late nights chasing the goals."}, {"id": "e", "label": "Rising mood", "detail": "Sleep loss and drive feed a climb towards hypomania or mania."}], "caption": "The mirror image happens with failure, which can precede depression. Planning around big events is real relapse prevention."}
:::

This explains an odd fact. A **promotion** or an exam result can come before a mania, while a failure can come before a depression.

### When the clock and reward meet
Real life pulls both levers at once. Say your answer aloud before you open this one.

:::widget reveal
{"prompt": "Put the circadian and reward ideas together. Why might an exam topper who stays up for three nights before a big result be at special risk, if she has bipolar disorder?", "answer": "Sleep loss directly destabilises the body clock and can trigger mania. A big goal-attainment event (a top result, a job offer) strongly activates the reward system, which in reward-sensitive people can push towards a high. Two triggers arrive together. Protecting sleep and planning around big events is real relapse prevention."}
:::

### Kindling and progression
The word kindling comes from epilepsy research. Small electrical pulses, each too weak to cause a seizure, were repeated in animals. In time the brain began to have seizures by itself. A sister idea is [[behavioural sensitisation = a growing response to the same dose of a stimulant when it is repeated]].

Applied to mood, the idea predicts that later episodes need less stress and come closer together. Some long studies do show more frequent episodes, and more trouble with memory and attention, after many episodes. Others do not, and people with a severe illness from the start may simply have more of everything.

What survives the debate is the advice: treat early, and keep people well.

### Inside the cell: signals and energy
Three lines of work look inside nerve cells.

- **Signalling.** Activity of [[protein kinase C = an enzyme inside cells that passes messages on from receptors]], GSK-3 and the inositol system is altered. These are the same places where lithium and valproate act.
- **Energy.** Some studies find more lactate and fewer high-energy phosphates in the brain. That suggests trouble in the [[mitochondria = the parts of a cell that turn food and oxygen into energy]].
- **Inflammation.** Markers rise in mania and in depression, and fall part of the way back between episodes.

None of these is a test for the illness. They overlap with depression, with schizophrenia and with plain poor sleep.

### Circuits: a loud alarm and a weak brake
In emotional tasks the amygdala reacts too strongly and the prefrontal cortex controls it too little. Tap the areas, and notice what is different from what you read earlier.

:::widget brainmap
{"title": "Circuits and clocks in bipolar disorder", "focus": ["prefrontal", "amygdala", "basal-ganglia", "hypothalamus", "hippocampus"], "notes": {"prefrontal": "Ventrolateral and dorsolateral prefrontal cortex show reduced top-down control during emotional tasks, in both highs and lows.", "amygdala": "Hyper-reactive to emotional stimuli; partly normalises with treatment.", "basal-ganglia": "Ventral striatum: heightened response when anticipating reward in people with, and at risk of, bipolar disorder. Raised D2/D3 function in mania on PET.", "hypothalamus": "Suprachiasmatic nucleus, the master clock. Lithium lengthens the circadian period, partly through GSK-3, which also regulates clock proteins.", "hippocampus": "Larger grey matter and hippocampal volumes in people taking lithium, consistent with a protective effect."}, "caption": "Imaging findings are averages across groups; they cannot yet diagnose or predict for one person."}
:::

Structure changes a little too. Scans show more small bright spots in the white matter, and some loss of grey matter in the cortex over repeated episodes. People who take **lithium** tend to have **larger** grey matter and hippocampal volumes than those who do not.

:::deeper Does lithium really protect the brain?
The larger volumes fit a protective effect, and laboratory work on cell survival points the same way. There are two cautions. People who stay on lithium may be those with a milder course. And lithium changes water in tissue, which can alter how a scan measures volume. Long studies that scan people before and after starting lithium help, but the question is not closed.
:::

:::recall
1. State the dopamine hypothesis of bipolar disorder. || Raised dopamine signalling in mania, reduced in depression.
2. What did CLOCK mutant mice show? || Mania-like behaviour that lithium reversed.
3. What is the social zeitgeber idea? || Daily social routines set the body clock; when they break, vulnerable people relapse.
4. Describe kindling. || Early episodes need stressors; later ones start more easily or spontaneously.
5. What imaging finding is linked to lithium use? || Larger grey matter and hippocampal volumes.
:::

:::mcq
Q: Which finding supports a circadian model of bipolar disorder?
- Mania only occurs in winter, when the days are short and dark
- *Sleep deprivation can trigger mania, and lithium lengthens the circadian period
- Lithium shortens sleep, and people who sleep less have fewer relapses
- Circadian genes play no role, although sleep is disturbed in most patients
> Sleep deprivation can trigger mania and lithium lengthens the circadian period, so both ends of the model have support. Mania does not only occur in winter; in many countries it peaks in spring and summer. Lithium shortening sleep is not the finding, and sleeping less raises the risk of relapse. Circadian genes do play a role, as the CLOCK mice show.
:::

## 4.2 How the mood stabilisers work [core][advanced]
If the trouble lies in clocks, reward and signals inside cells, where do the medicines take hold? The answer is surprising. The mood stabilisers have almost nothing in common.

### Three places to act
Some calm the electrical firing at the cell's surface. Some strengthen the brain's natural brake. Lithium works deep inside the cell.

:::widget figure
{"id": "mood-stabiliser-targets"}
:::

None of them does its main job in a day. The real work is to stop the **next** episode. That is why a person who feels well sees no reason to go on, and why stopping when well is a common road to relapse.

### Lithium and the inositol cycle
Many receptors pass on their message by splitting a fat in the cell wall. One of the pieces is recycled into [[inositol = a sugar-like substance that cells need to rebuild one of their signalling systems]]. Lithium blocks the recycling enzyme, [[inositol monophosphatase = the enzyme that frees inositol so that it can be used again]], or IMPase.

:::widget flow
{"title": "Lithium and inositol depletion", "layout": "chain", "nodes": [{"id": "a", "label": "Receptor fires", "detail": "Many receptors signal through phospholipase C, splitting PIP2 into IP3 and DAG."}, {"id": "b", "label": "IP3 is recycled", "detail": "IP3 is broken down step by step to inositol, which is needed to rebuild PIP2."}, {"id": "c", "label": "Lithium blocks IMPase", "detail": "Lithium inhibits inositol monophosphatase (and inositol polyphosphate phosphatase)."}, {"id": "d", "label": "Inositol runs short", "detail": "Especially in the busiest neurons, which recycle the most."}, {"id": "e", "label": "Overactive signalling damped", "detail": "Activity is reduced most where it is highest, sparing quieter cells."}], "caption": "This 'use-dependent' damping is one elegant explanation of how a simple ion can steady mood without sedating."}
:::

Think of a kitchen where the plates are no longer washed. A quiet kitchen notices nothing. A busy one runs out of plates within the hour. So lithium calms the busiest cells most.

### Lithium and GSK-3
Lithium's second target is [[GSK-3 = an enzyme inside cells that acts as a brake on cell growth and helps time the body clock]]. Lithium inhibits it in two ways: directly, by competing with magnesium, and indirectly, through an enzyme called Akt.

With this brake off, cells survive better, build connections more easily and keep steadier time. Lithium also:

- raises [[BDNF]] and the protective protein Bcl-2,
- lowers excitatory glutamate signalling,
- softens the message that follows when dopamine reaches D2 receptors.

:::deeper Which of lithium's targets matters most?
Nobody knows. The inositol idea is elegant, but simply lowering inositol by diet has shown weak and mixed effects. GSK-3 links survival, plasticity and the clock in one enzyme, yet other medicines that block it have not become mood stabilisers. Lithium may work because it touches several systems a little, all at once.
:::

### Test yourself on the neuron
You saw this figure when you first learned about lithium. Now the labels are hidden.

:::widget link
{"figure": "lithium-neuron", "title": "Lithium inside the nerve cell", "note": "Say each label aloud before you check it: the two enzymes, and what each one leads to.", "with": {"quiz": true}}
:::

### Why lithium makes people thirsty
The same ion that steadies mood gets into the kidney. There it stops the cells from answering [[antidiuretic hormone = the hormone that tells the kidneys to save water]].

:::widget flow
{"title": "Why lithium makes people thirsty", "layout": "chain", "nodes": [{"id": "a", "label": "Lithium enters the collecting duct", "detail": "It passes into kidney collecting duct cells through epithelial sodium channels (ENaC)."}, {"id": "b", "label": "GSK-3 and signalling change", "detail": "Inside the cell, lithium disturbs the signalling that responds to antidiuretic hormone (ADH)."}, {"id": "c", "label": "Fewer water channels", "detail": "Less aquaporin-2 reaches the cell surface."}, {"id": "d", "label": "ADH ignored", "detail": "The kidney cannot concentrate urine: nephrogenic diabetes insipidus."}, {"id": "e", "label": "Dilute urine, thirst", "detail": "Large volumes of dilute urine and drinking to keep up. Amiloride, which blocks ENaC, can help by keeping lithium out."}], "caption": "Knowing the mechanism explains the treatment: block the entry channel."}
:::

So 5 litres of water a day is not a "habit" to be scolded. Never tell such a person to drink less, because dehydration raises the lithium level. Check kidney function, sodium, calcium and glucose.

### Lithium and the glands of the neck
Lithium collects in the thyroid and slows the release of its hormone. It can also push the parathyroid glands to raise calcium. Find both in the figure.

:::widget figure
{"id": "endocrine", "focus": ["thyroid", "parathyroid"]}
:::

A low thyroid can look exactly like a bipolar depression, and it is linked with rapid cycling. So check the thyroid before you call a new depression a relapse.

### The anticonvulsants
These medicines were made for epilepsy. All three block [[voltage-gated sodium channels = gates in the nerve cell wall that open to start an electrical signal]], and calm cells that fire too fast. Look at what each does **besides** that.

{rows}
| Medicine | What it adds | Why it matters |
|---|---|---|
| Valproate | Raises GABA by slowing its breakdown; blocks [[histone deacetylase = an enzyme that packs DNA tightly, so genes are read less]]; lowers protein kinase C | Changing how genes are read is one route to birth defects |
| Lamotrigine | Less **glutamate** released | Fits its strength against depression and weakness against mania |
| Carbamazepine | Strongly speeds up the liver enzyme CYP3A4 | Explains its many interactions |

More on each is in [[channels, GABA and genes -> stabilisers/5.2]].

### Sort the mechanisms
Try to give the reason for each card, not only the place.

:::widget sort
{"prompt": "Match each mechanism to its medicine.", "buckets": ["Lithium", "Valproate", "Lamotrigine"], "items": [{"text": "Inhibits inositol monophosphatase", "bucket": 0}, {"text": "Inhibits GSK-3 by competing with magnesium", "bucket": 0}, {"text": "Inhibits histone deacetylase", "bucket": 1}, {"text": "Reduces glutamate release via sodium channels; little antimanic effect", "bucket": 2}, {"text": "Blocks the kidney's response to antidiuretic hormone", "bucket": 0}, {"text": "Inhibits the enzyme that breaks down GABA", "bucket": 1}]}
:::

### Antipsychotics in mania
In mania, D2 blockers and partial agonists quieten the reward pathway. Drive, grandiosity and psychosis settle. Compare the normal signal, the flood and the block.

:::widget release
{"transmitter": "dopamine", "title": "How antipsychotics calm mania", "caption": "Mania involves too much dopamine signalling in the reward pathway. Pick amphetamine to see the opposite: stimulants can trigger mania in people at risk."}
:::

Partial agonists leave some signal on. Compare them with a full blocker, and link what you see to movement and to restlessness.

### Antipsychotics in bipolar depression
Blocking D2 does not lift depression, so these medicines must do something more.

- **Quetiapine** is turned into [[norquetiapine = the active breakdown product of quetiapine, which blocks the recycling of noradrenaline]]. It blocks the noradrenaline transporter (NET). It is also a partial agonist at 5-HT1A, and it blocks 5-HT2A, 5-HT2C, alpha-2 and H1 receptors. The last helps sleep.
- **Lurasidone** blocks 5-HT7 and is a partial agonist at 5-HT1A.
- **Cariprazine** is a partial agonist that prefers **D3** receptors, which are linked to motivation.
- **Lumateperone** blocks 5-HT2A strongly, occupies few D2 receptors, and slows the serotonin transporter a little.

:::widget receptor
{"receptor": "D2", "title": "Partial agonism in bipolar disorder", "caption": "Cariprazine prefers D3 over D2, and both it and aripiprazole are partial agonists. Use the switch to compare a full antagonist (haloperidol-like) with a partial agonist. The partial agonist leaves some signal on, which fits fewer movement and prolactin effects, more akathisia, and possible benefits for mood and motivation through D3."}
:::

### Side effects you can predict
Once you know the receptor, you can guess the complaint.

{rows}
| Receptor action | Medicine | What the person notices |
|---|---|---|
| H1 and 5-HT2C blocked | Olanzapine, quetiapine | Hunger, weight gain; sleepiness from H1 |
| M1 blocked | Olanzapine, high-dose quetiapine | Dry mouth, constipation |
| D2 partly switched on | Aripiprazole, cariprazine | Restlessness, little rise in prolactin |
| D2 blocked at the pituitary | Risperidone | Missed periods, milk from the breast, sexual problems |

:::safety Two kinds of lithium tremor
A **fine** tremor of the outstretched hands is common. A lower dose or propranolol can help. A **coarse**, wide shaking, above all with vomiting or unsteadiness, means toxicity until proved otherwise. Stop lithium and send the person to hospital the same day.
:::

:::recall
1. Name two enzymes lithium inhibits. || Inositol monophosphatase and GSK-3.
2. How does lithium cause polyuria? || It blocks the collecting duct's response to ADH (nephrogenic diabetes insipidus).
3. Which mood stabiliser inhibits histone deacetylase? || Valproate.
4. How does norquetiapine contribute to quetiapine's antidepressant effect? || It inhibits the noradrenaline transporter.
5. What receptor does cariprazine prefer? || D3 (as a partial agonist).
:::

:::mcq
Q: Lamotrigine prevents bipolar depression more than mania. Its main mechanism is:
- D2 antagonism that lowers dopamine activity
- *Sodium channel block reducing glutamate release
- GSK-3 inhibition inside the nerve cell
- SERT inhibition that raises serotonin
> Sodium channel block that reduces glutamate release is lamotrigine's main action. D2 antagonism belongs to antipsychotics. GSK-3 inhibition belongs to lithium. SERT inhibition belongs to SSRIs.

Q: A woman on lithium for 10 years drinks 5 litres a day and passes large volumes of dilute urine. The mechanism is:
- Diabetes mellitus that began during lithium treatment
- *Lithium blocking the kidney's response to antidiuretic hormone
- Psychogenic polydipsia only, a habit of drinking too much
- Hypercalcaemia only, from overactive parathyroid glands
> Lithium blocking the kidney's response to antidiuretic hormone fits ten years of treatment and dilute urine. Diabetes mellitus puts sugar in the urine and needs a glucose test. Psychogenic polydipsia only is a guess that ignores the lithium. Hypercalcaemia only can add to thirst, so calcium is checked too.
:::

# Part V · Advanced: research frontiers

## 5.1 New and emerging treatments [core][advanced]
You know how today's medicines work and where they fail: weight, slow action, and too little help for depression. This is where new treatments are aimed. For each one, ask the same three questions. How big were the trials? How long did they last? Did they include people with **bipolar** disorder?

### A ladder of evidence
Here is the whole field on one ladder. "New" says nothing about the rung.

:::widget layers
{"title": "How strong is the evidence? A ladder for new treatments", "shape": "stack", "layers": [{"label": "Approved and widely used", "detail": "Cariprazine and lumateperone for bipolar depression (US). Lithium, the oldest, still has the strongest evidence."}, {"label": "Large randomised trials", "detail": "Quetiapine, lurasidone and others for bipolar depression."}, {"label": "Small randomised trials", "detail": "Ketamine for bipolar depression; midday bright light; blue-light-blocking glasses for mania."}, {"label": "Open or observational studies", "detail": "Lithium in drinking water and suicide rates; chronotherapy series."}, {"label": "Exclusion and warning", "detail": "Psychedelic trials exclude bipolar I; lithium with classic psychedelics may provoke seizures."}], "caption": "A new treatment should be judged by its rung, not by how new it is."}
:::

How a treatment climbs this ladder is explained in [[how a new treatment becomes real -> frontiers/1.1]].

### Newer medicines for bipolar depression
Two medicines joined quetiapine, lurasidone and olanzapine with fluoxetine in the United States.

- **Cariprazine** was approved for bipolar I depression in 2019.
- **Lumateperone** was approved for bipolar I and II depression in 2021.

They are not clearly stronger. Their gain is **choice**, above all for people who cannot live with the weight gain or sleepiness of the older ones.

### Ketamine: fast, but how lasting?
Small randomised trials show that [[ketamine]] into a vein can lift bipolar depression within hours to days. It was usually added to a mood stabiliser, and few people switched to a high.

Three cautions belong in the same breath:

- The trials are small and the follow-up is short.
- The effect often fades, and misuse is a real worry.
- **Esketamine**, the nasal form, was tested in trials that left out people with bipolar disorder. It is not approved for bipolar depression.

The science is shared with [[fast-acting treatments for depression -> depression/5.3]].

### Light as a medicine
If the clock is part of the illness, light should be part of the treatment.

- **Bright light at midday.** In a randomised trial, light given around **noon**, rather than in the morning, improved bipolar depression without setting off mania.
- **Blue-blocking glasses at night.** In a small randomised trial they reduced manic symptoms, on top of usual treatment.
- [[Chronotherapy = treatment that shifts or limits sleep under supervision to reset the body clock]]. One night without sleep, then an earlier sleep time and morning light, can lift depression fast in people protected by lithium.

:::safety Not a home remedy
Staying awake all night can **cause** mania. Sleep deprivation is used only in specialist centres, with a mood stabiliser and daily watching. Bright light needs medical advice too.
:::

### Psychedelics: a specific warning
Trials of [[psilocybin = the active substance in some mushrooms, which strongly changes perception and thought]] and MDMA leave out people with bipolar I disorder, because these drugs may set off mania or psychosis.

:::safety Lithium with psychedelics
Reports suggest that **lithium together with classic psychedelics** (psilocybin, LSD) may cause seizures. This combination should be avoided. If someone on lithium plans a "retreat", talk about it openly. Stopping lithium for the trip is not a safe answer, since that brings rebound mania.
:::

### The old medicine that is underused
Lithium has the strongest evidence for preventing relapse. It also has the best evidence of any mood stabiliser for lowering suicide, although one large trial in US veterans found no benefit. Even so, its use has fallen in many countries. The reasons are blood tests, fear of side effects, and the marketing of newer medicines. A tablet that nobody can patent has no salesman.

:::widget decide
{"scene": "Dr Sen, a junior resident, suggests starting a 22-year-old with first-episode mania on 'something modern instead of lithium, because lithium is old and needs too many blood tests'. The patient has classic euphoric mania, no kidney disease, and a grandmother who did well on lithium.", "ask": "As the senior, what do you say?", "choices": [{"label": "Agree; newer drugs are better and simpler", "verdict": "ok", "outcome": "The patient is treated with an atypical antipsychotic, gains 12 kg in a year and stops taking it.", "why": "Antipsychotics are reasonable options, but 'newer' does not mean better, and metabolic effects matter for a young person."}, {"label": "Explain that lithium has the strongest evidence for preventing relapse and suicide, that classic euphoric mania and a family history of lithium response predict good response, and that monitoring is manageable; discuss lithium with the patient and family", "verdict": "best", "outcome": "The patient chooses lithium after informed discussion. Monitoring is arranged, and he stays well.", "why": "Evidence, response predictors and shared decision-making, rather than habit or novelty, should drive the choice."}, {"label": "Insist on lithium without discussing side effects with the patient", "verdict": "harm", "outcome": "The patient stops it after feeling thirsty and shaky, without telling anyone.", "why": "Good evidence still needs informed consent and preparation for side effects."}]}
:::

:::deeper Lithium in drinking water
Water contains tiny natural traces of lithium, far below a medical dose. Some studies find fewer suicides where the traces are higher. They compare places, not people, so other differences between the places may explain the result, and the findings do not all agree. They do not justify adding lithium to water.
:::

:::recall
1. Name two newer US-approved treatments for bipolar depression. || Cariprazine and lumateperone.
2. What timing of bright light therapy helped bipolar depression without switching? || Midday light.
3. Why are people with bipolar I excluded from psychedelic trials? || Risk of triggering mania or psychosis.
4. Which combination with psychedelics may provoke seizures? || Lithium.
5. Give two reasons lithium is underused. || Monitoring burden, side effect fears, marketing of newer drugs.
:::

:::mcq
Q: A man with bipolar I, stable on lithium, plans to try psilocybin at a retreat. The most important specific risk to discuss is:
- Weight gain that adds to the weight gained on lithium
- *Mania or psychosis, and possible seizures with lithium
- Constipation, which can slow the loss of lithium
- Hair loss, which both of the medicines can cause
> Mania or psychosis is a risk of psilocybin in bipolar I, and lithium adds a possible risk of seizures. Weight gain, constipation and hair loss are not specific dangers of this combination.
:::

## 5.2 Genes, lithium response and pharmacogenomics [core][advanced]
Heritability of 60 to 85% was the promise. What has been found, and does any of it help the person in your clinic? The short answer: a great deal, and so far very little, with one important exception for the skin.

### What the largest study found
A [[genome-wide association study = a search across the whole genome for small gene differences that are commoner in people with a condition]] (GWAS) compares very large groups. The largest for bipolar disorder, published in 2025, included over 150,000 people with the condition from several ancestries. It found **298 regions** of the genome linked to risk.

Each region raises the risk by a tiny amount. Many of the genes work at [[synapses = the tiny gaps where nerve cells pass messages]], in ion channels and in calcium signalling. A much-studied example is **CACNA1C**, a calcium channel gene.

### The two types lean different ways
Bipolar disorder shares much of its genetic risk with schizophrenia and with depression. It is not shared equally:

- **Bipolar I** is genetically closer to **schizophrenia**.
- **Bipolar II** is genetically closer to **major depression**.

So the two types are not simply a strong and a weak form of one illness. The overlap with psychosis is followed up in [[genes, development and immunity -> psychosis/4.3]].

### From a population to one person
A [[polygenic score = one number that adds up the small effects of many gene differences]] can separate large groups. For one person it says almost nothing, because most people with a high score never become ill. Read the picture from top to bottom and watch the power of prediction fall.

:::widget layers
{"title": "What the genetics of bipolar disorder can and cannot tell you", "shape": "stack", "layers": [{"label": "Twin heritability", "detail": "About 60 to 85 percent: the highest of the common mood disorders."}, {"label": "GWAS loci", "detail": "298 risk regions in the largest study, including calcium channel genes such as CACNA1C."}, {"label": "Genetic overlap", "detail": "Bipolar I sits closer to schizophrenia; bipolar II closer to major depression."}, {"label": "Polygenic scores", "detail": "Useful in research; a higher schizophrenia or depression score predicts poorer lithium response in groups."}, {"label": "One patient", "detail": "No gene test can diagnose bipolar disorder or pick the right medicine yet."}], "caption": "From the population down to the person, predictive power falls at every step."}
:::

If a family asks for a "bipolar gene test", the honest answer today is that there is none.

### Who responds to lithium?
About lithium the clinic still beats the laboratory. A good response is more likely with:

- classic **euphoric** mania,
- full recovery between episodes,
- the order mania, then depression, then a well interval,
- a family history of bipolar disorder, **above all of lithium response**,
- a later start, no rapid cycling and no substance misuse.

International gene studies have found a few regions linked to response. They also show that a **higher genetic score for schizophrenia or depression predicts a poorer response**. That is true of groups, and is not yet a test. How to use the clinical list is in [[lithium in practice -> stabilisers/1.5]].

### Genes that change what you prescribe
[[Pharmacogenomics = using a person's genes to choose a medicine or its dose]] has a few results that matter. The first is the one to know by heart.

{rows}
| Gene | Medicine | Point |
|---|---|---|
| **HLA-B*15:02** | Carbamazepine; also oxcarbazepine and phenytoin | Strong link to life-threatening skin reactions |
| HLA-A*31:01 | Carbamazepine | Linked to several drug reactions; studied mostly in Europe and Japan |
| **POLG** | Valproate | In mitochondrial disease it can cause fatal liver failure; do not use |
| CYP2D6 | Aripiprazole, risperidone | People who break them down slowly need lower doses |

HLA-B*15:02 is carried by about 2 to 4% of Indians on average, and by more in some groups.

### Testing before carbamazepine
The skin reactions are Stevens-Johnson syndrome and its more severe form, [[toxic epidermal necrolysis = a life-threatening reaction in which large areas of skin peel away]]. Follow the tree, and notice what a positive test rules out besides carbamazepine.

:::widget flow
{"title": "Before carbamazepine: the HLA decision", "layout": "tree", "nodes": [{"id": "r", "label": "Carbamazepine is being considered", "detail": "Usually after lithium and valproate have not worked or are unsuitable."}, {"id": "a", "parent": "r", "label": "South or East Asian ancestry, including Indian?", "detail": "Test for HLA-B*15:02 where available."}, {"id": "p", "parent": "a", "label": "Positive", "detail": "High risk of Stevens-Johnson syndrome or toxic epidermal necrolysis. Choose another drug, and avoid oxcarbazepine and phenytoin too."}, {"id": "n", "parent": "a", "label": "Negative", "detail": "Start with monitoring: blood count, sodium, liver tests; warn about rash; check interactions (it induces CYP3A4)."}, {"id": "m", "parent": "r", "label": "Suspected mitochondrial disease?", "detail": "Not for carbamazepine, but before valproate: test POLG, because valproate can cause fatal liver failure."}], "caption": "Targeted testing, not blanket avoidance, is the evidence-based approach."}
:::

:::trap A negative test is not a promise
A negative HLA-B*15:02 lowers the risk. It does not remove it. Everyone who starts carbamazepine is still told: any rash, fever or mouth sores, stop and come the same day.
:::

### Decide for one patient
Two of these three answers are wrong in opposite directions.

:::widget decide
{"scene": "A 30-year-old man from Kolkata with bipolar I has not responded to lithium or valproate. The team considers carbamazepine. HLA testing is available at a city lab for a moderate cost, with results in a few days.", "ask": "What do you do?", "choices": [{"label": "Start carbamazepine straight away; the rash is rare", "verdict": "harm", "outcome": "He is exposed to a risk nobody checked. Had he carried HLA-B*15:02, he would have faced a high risk of a life-threatening skin reaction.", "why": "The reaction is rare overall but strongly linked to a gene that is present in a meaningful share of South Asians. Where testing is available, it is recommended before starting."}, {"label": "Test for HLA-B*15:02 first, explain why, and use a different option if positive", "verdict": "best", "outcome": "He is negative. Carbamazepine is started with monitoring of blood count, sodium and liver tests, and a warning about rash.", "why": "Targeted genetic testing prevents a rare but devastating reaction."}, {"label": "Never use carbamazepine in Indian patients", "verdict": "harm", "outcome": "A useful option is removed for the large majority who do not carry the allele.", "why": "Testing, not blanket avoidance, is the evidence-based approach."}]}
:::

:::recall
1. How many risk regions did the 2025 bipolar GWAS find? || 298.
2. Which bipolar type is genetically closer to schizophrenia? || Bipolar I.
3. Give four clinical predictors of a good lithium response. || Classic euphoric mania, full inter-episode recovery, mania-depression-interval pattern, family history of lithium response, no rapid cycling or substance misuse.
4. Why test POLG before valproate in suspected mitochondrial disease? || Valproate can cause fatal liver failure.
:::

:::mcq
Q: Before starting carbamazepine in a patient of Indian ancestry, which test is recommended where available?
- CYP2D6 genotype
- *HLA-B*15:02
- APOE4
- POLG
> HLA-B*15:02 is linked to Stevens-Johnson syndrome with carbamazepine. CYP2D6 genotype matters for aripiprazole and risperidone. APOE4 is linked to Alzheimer's disease. POLG matters before valproate.
:::

## 5.3 Metabolism, inflammation and GLP-1 medicines [core][advanced]
Heart disease shortens more lives in bipolar disorder than most families imagine. So the frontier is not only in the brain. It is also in the waist, the blood sugar and the immune system.

### The metabolic burden
People with bipolar disorder have more obesity, type 2 diabetes and heart disease than others, and die years earlier on average. Four causes add up: the illness itself, daily habits that low mood makes harder, poor access to physical care, and medicines. Among the medicines, olanzapine, quetiapine and valproate matter most.

Follow the loop, and look for the easiest place to break it.

:::widget flow
{"title": "The metabolic spiral", "layout": "cycle", "nodes": [{"id": "a", "label": "Medicines that raise appetite", "detail": "Olanzapine, quetiapine and valproate, through H1 and 5HT2C block and other routes."}, {"id": "b", "label": "Weight gain", "detail": "Often rapid in the first months."}, {"id": "c", "label": "Insulin resistance and inflammation", "detail": "Raised glucose, lipids and inflammatory markers."}, {"id": "d", "label": "Low energy and mood", "detail": "Tiredness and low self-esteem; less activity; risk of stopping medicines."}, {"id": "e", "label": "Less movement, more weight", "detail": "The loop tightens, and heart risk climbs."}], "caption": "Break it early: choose medicines with care, monitor weight from the start, encourage activity, and consider metformin when weight rises."}
:::

### What to do about weight
Act early, because the first months bring the fastest gain.

1. Weigh the person before the first dose, and often in the first weeks.
2. Choose a medicine with less weight gain where you can.
3. Help with food, sleep and movement in steps the family can keep.
4. If weight still climbs, **metformin**, a diabetes medicine, has good evidence for reducing weight gain from antipsychotics. The doctor checks the kidneys first.

"Moti ho gayi hoon, isliye dawa band kar di." (I got fat, so I stopped the medicine.) Ask about this before it happens. The mechanisms are in [[metabolic harm -> antipsychotics/5.6]].

### GLP-1 medicines and weight
[[GLP-1 receptor agonists = medicines that copy a gut hormone, lower blood sugar and reduce appetite]] include liraglutide, exenatide and semaglutide. In people taking antipsychotics they bring meaningful weight loss. Most of those trials were in schizophrenia, and fewer people in them had bipolar disorder.

:::safety GLP-1 medicines and lithium
These medicines often cause nausea and vomiting. Vomiting and poor drinking dry the body, and **lithium levels rise**. Plan extra lithium levels when one is started or raised. Repeated vomiting means calling the doctor the same day.
:::

### GLP-1 medicines and mood
Do they help or harm mood? **Nobody knows yet.** Reviews by regulators in the US and Europe in 2024 found no evidence that they cause suicidal thoughts. Studies that simply observe people with mood disorders give mixed results. There are no adequate trials of them as a treatment for mood.

A fair position is this: use them for weight or diabetes under medical care, and watch mood, eating and fluids. Do not offer them as mood stabilisers. The wider story is in [[GLP-1 medicines and mental health -> frontiers/2.4]].

### Inflammation: a clue about subgroups
In mania and in bipolar depression, markers such as [[CRP = a protein in the blood that rises with inflammation]], IL-6 and TNF-alpha are raised. They fall part of the way between episodes.

If inflammation mattered, calming it should help. Trials that added celecoxib, N-acetylcysteine, minocycline, aspirin or omega-3 fats are **mixed**. One trial is worth remembering. **Infliximab**, which blocks TNF, gave **no benefit overall** in bipolar depression. Among people with **childhood trauma** there was a possible benefit.

That hint needs its own trial. A result found by looking inside subgroups afterwards is often chance.

### Sort the evidence
Place each treatment where the evidence stands today, not where you hope it will be.

:::widget sort
{"prompt": "Evidence status in bipolar disorder, late 2026: place each treatment.", "buckets": ["Established", "Promising but limited", "Uncertain or avoid"], "items": [{"text": "Lithium for relapse and suicide prevention", "bucket": 0}, {"text": "Quetiapine for bipolar depression", "bucket": 0}, {"text": "Intravenous ketamine for bipolar depression", "bucket": 1, "why": "Small trials, short follow-up."}, {"text": "Midday bright light therapy for bipolar depression", "bucket": 1}, {"text": "Semaglutide as a mood treatment", "bucket": 2}, {"text": "Psilocybin in bipolar I", "bucket": 2, "why": "Excluded from trials; risk of mania and, with lithium, seizures."}, {"text": "Metformin for antipsychotic weight gain", "bucket": 0}, {"text": "Infliximab for all bipolar depression", "bucket": 2}]}
:::

:::recall
1. Which medicine has good evidence for antipsychotic-related weight gain? || Metformin.
2. What did 2024 US and EU reviews conclude about GLP-1 drugs and suicidality? || No evidence of a causal link.
3. Why watch lithium levels on a GLP-1 agonist? || Vomiting and dehydration can raise lithium levels.
4. What did the infliximab trial in bipolar depression find? || No overall benefit; possible benefit with childhood trauma.
:::

:::mcq
Q: A woman with bipolar disorder on lithium starts semaglutide and has repeated vomiting. The specific risk to check is:
- Hypothyroidism from the two medicines
- *Lithium toxicity from dehydration
- Serotonin syndrome from the vomiting
- Tardive dyskinesia after some weeks
> Lithium toxicity from dehydration is the risk, because repeated vomiting dries the body and the kidneys hold on to lithium. Hypothyroidism develops slowly and is not caused by vomiting. Serotonin syndrome follows serotonin medicines. Tardive dyskinesia follows long antipsychotic use.
:::

## 5.4 Beyond DSM: frameworks, computation and ICD-11 [core][advanced]
The genes said that bipolar I leans one way and bipolar II the other. That raises an uncomfortable question. Are our categories cut in the right places? Three groups of researchers answer it in different ways.

### RDoC: start from functions
[[RDoC = a research framework that studies basic brain and behaviour systems instead of diagnoses]] asks which systems are out of tune. In bipolar disorder three stand out:

- **Positive valence**: the pull of reward and goals is too strong.
- **Arousal and regulatory systems**: sleep and the daily clock.
- **Cognitive control**: attention, and stopping an impulse.

You have met all three already, in the biology. RDoC gives them one language. It is a tool for research and does not diagnose anyone.

### HiTOP: where does mania belong?
[[HiTOP = a model that arranges symptoms in a hierarchy of dimensions, from data on what occurs together]] sorts by statistics, and mania will not sit still. Manic symptoms fall partly with the **thought disorder** group, near psychosis. Bipolar depressions fall with [[internalising = the group of problems turned inward, such as depression and anxiety]].

This fits the genetics: bipolar I near schizophrenia, bipolar II near depression. Both frameworks are compared in [[HiTOP, RDoC and the future of diagnosis -> frontiers/3.3]].

### Models of a mood that snowballs
[[Computational psychiatry = using mathematical models of learning and decisions to explain symptoms]] offers a neat account of a high. After a reward, everyone raises their expectations a little. Suppose someone raises them **too much**. The next plan looks sure to succeed, so they try more, and mood climbs with each win. When reality fails to keep up, the fall is just as steep.

In the language of the models, the [[learning rate = how much one new result changes what a person expects next]] is too high.

### Can a phone see a relapse coming?
[[Digital phenotyping = using data from phones and sensors to follow a person's behaviour and mood]] uses sleep, movement, calls, typing speed and voice. In research it can pick up early signs of mania or depression. Other models use daily mood ratings to forecast the next episode.

Before you trust an alert, move the line and watch two numbers: the relapses it misses and the false alarms it sends.

:::widget curve
{"kind": "sdt", "groups": ["well", "relapse coming"], "title": "Digital alerts for early mania: hits versus false alarms", "caption": "Imagine a phone app that warns of a coming high from sleep, activity and typing speed. A sensitive setting catches most early relapses but sends many false alarms, which people learn to ignore. A strict setting is quieter but misses relapses. Every digital phenotyping tool has to choose a point on this trade-off, ideally with the patient."}
:::

Accuracy differs from person to person. It is not yet good enough to decide treatment. Privacy counts as well: who sees the data, and can the person say no?

### ICD-11 says: the episodes
Most rules agree. Read each row for the difference in how an **episode** is defined.

{compare}
| Topic | DSM-5-TR | ICD-11 |
|---|---|---|
| Mixed states | A "with mixed features" specifier | A separate **mixed episode** |
| Energy in mania | Increased activity or energy | Increased activity, or a feeling of more energy |
| Length of hypomania | At least 4 days in a row | "At least several days" |

### ICD-11 says: the disorders
Now the same for the **disorders** built from those episodes.

{compare}
| Topic | DSM-5-TR | ICD-11 |
|---|---|---|
| Bipolar I needs | One manic episode | One manic or mixed episode |
| Cyclothymia | At least 2 years | At least 2 years |
| Anxiety | "With anxious distress" | "Prominent anxiety symptoms" and "panic attacks" |

The older ICD-10 needed **two** episodes before the word bipolar could be used. You will still meet that in old files.

:::widget reveal
{"prompt": "A patient's notes from ten years ago, written under ICD-10, say 'single manic episode' rather than 'bipolar affective disorder'. Under ICD-11 or DSM-5-TR today, what would you call it, and why?", "answer": "Bipolar I disorder (bipolar type I in ICD-11). ICD-10 required at least two episodes before using the bipolar label, so a single manic episode was coded separately. Both current systems accept one manic episode as enough, because nearly everyone who has one goes on to have more."}
:::

:::recall
1. Which RDoC domains matter most in bipolar disorder? || Positive valence, arousal and regulatory (circadian), cognitive control.
2. Where does mania load in HiTOP models? || Partly with the thought disorder spectrum.
3. Give three ICD-11 differences from DSM-5-TR for bipolar disorders. || Mixed episode as a type; "several days" for hypomania; subjective energy allowed; anxiety qualifiers.
4. What is digital phenotyping? || Using smartphone and sensor data to detect mood changes.
:::

:::mcq
Q: Which statement about ICD-11 is TRUE?
- It removes bipolar II disorder
- *It keeps a separate mixed episode type
- It requires two manic episodes for bipolar I
- It has no cyclothymia
> ICD-11 keeps a separate mixed episode type, where DSM-5-TR uses a specifier. It does not remove bipolar II disorder; it has bipolar type II. One manic or mixed episode is enough for bipolar I, not two manic episodes. Cyclothymic disorder is included.
:::

# Part VI · Exam zone

## 6.1 Long answer and short notes [core]
A long answer earns marks for order. Give the definition first, then the picture, then the plan, and always include safety. The first box is a skeleton: say each line aloud and fill it in from memory.

### A long answer on mania
:::example Q. Describe the clinical features and management of a manic episode. (15 marks)
1. **Definition and criteria**: A, the seven symptoms (DIGFAST), C and D. Add the irritable-mood rule, the admission rule and mania that begins on an antidepressant.
2. **Clinical features** under MSE headings: appearance, behaviour, speech, mood and affect, thought form and content, perception, cognition, insight, judgement.
3. **Stages** of mania.
4. **Neighbours**: mania and hypomania in a small table; bipolar I, bipolar II and cyclothymia; mixed features and rapid cycling.
5. **Causes**: genes, dopamine, the body clock, kindling, triggers.
6. **Differential diagnosis**, with one distinguishing point for each.
7. **Investigations**: thyroid, drug screen, kidney function and calcium before lithium, ECG, brain imaging in late onset.
8. **Management now**: safety, stop antidepressants, antipsychotic, lithium or valproate, benzodiazepine, ECT.
9. **Management later**: lithium and its monitoring, psychoeducation, sleep, family, relapse signature, and the safeguards of the Mental Healthcare Act 2017.
10. **Course**: relapse, suicide risk, physical health. End with one ICD-11 difference.
:::

### Short note: hypomania
:::word Hypomania, ready to write
Hypomania is a distinct period of at least four days in a row of abnormally elevated, expansive or irritable mood with increased activity or energy. At least three manic symptoms are present, or four if the mood is only irritable. Others can see the change. It does not cause marked impairment or admission, and there are no psychotic features. With at least one major depressive episode and no mania ever, it defines bipolar II disorder. People often experience it as a productive time and do not report it. So ask families directly, and use the HCL-32.
:::

### Short note: lithium monitoring
:::word Lithium monitoring, ready to write
**Before starting**: eGFR, urea and electrolytes, thyroid function, calcium, weight, ECG where indicated and a pregnancy test where relevant. **Levels**: 12 hours after the last dose, about five to seven days after each change. **Targets**: usually 0.6 to 0.8 mmol/L for maintenance, up to 1.0 after a relapse; 0.8 to 1.0 in acute mania; lower in older adults. **Rhythm**: levels every three months in the first year, then about every six months when stable; kidney, thyroid and calcium every six months. **Toxicity**, reliably above 1.5 mmol/L but possible below it: coarse tremor, vomiting, diarrhoea, ataxia and confusion. **Raised by** dehydration, NSAIDs, ACE inhibitors and thiazides. Stop gradually, to avoid rebound mania.
:::

### Short note: mixed features
:::word Mixed features, ready to write
This is a specifier for an episode that holds symptoms of the opposite pole. A manic or hypomanic episode has at least three depressive symptoms on most days, or a depressive episode has at least three manic or hypomanic symptoms. Suicide risk is high, because despair meets energy. Antidepressants help little and may worsen the state, so they are avoided or stopped. Lithium often works less well. Valproate (not in anyone who could become pregnant) or an antipsychotic is preferred. ICD-11 codes a separate mixed episode instead.
:::

## 6.2 Viva rapid-fire [core]
:::viva
Minimum duration of a manic episode? :: Seven days, or any duration if admitted.
Minimum duration of hypomania? :: Four consecutive days.
How many manic symptoms are needed? :: Three, or four if mood is only irritable.
Expand DIGFAST. :: Distractibility, insomnia (less need for sleep), grandiosity, flight of ideas, activity, speech pressure, thoughtlessness.
What turns hypomania into mania? :: Marked impairment, admission or psychotic features.
Define bipolar II. :: At least one hypomanic and one major depressive episode, never mania.
Define cyclothymia. :: Two years of sub-threshold highs and lows, never full episodes.
Define rapid cycling. :: Four or more episodes in 12 months.
Why are mixed states dangerous? :: High suicide risk.
How long does untreated mania last? :: About three months.
First step in managing mania on an antidepressant? :: Stop the antidepressant.
Gold standard maintenance treatment? :: Lithium.
Mood stabiliser to avoid in women who may become pregnant? :: Valproate.
Drug that mainly prevents bipolar depression? :: Lamotrigine.
Usual lamotrigine target, and how is it reached? :: 200 mg a day, by the slow climb you guessed in 3.4.
How does valproate change lamotrigine dosing? :: Halve the lamotrigine schedule.
Lithium maintenance level? :: About 0.6 to 0.8 mmol/L, 12 hours after the last dose.
Three drugs that raise lithium levels? :: NSAIDs, ACE inhibitors, thiazides.
Sign that separates lithium toxicity from the usual tremor? :: Coarse tremor with vomiting, diarrhoea, ataxia or confusion.
What happens if lithium is stopped abruptly? :: Rebound mania.
Two enzymes lithium inhibits? :: Inositol monophosphatase and GSK-3.
Why does lithium cause polyuria? :: Nephrogenic diabetes insipidus.
Which mood disorder is most heritable? :: Bipolar disorder.
Risk for a first-degree relative? :: About 5 to 10%.
First-onset mania at 60: what must you exclude? :: A medical or neurological cause.
Why is bipolar II often missed? :: Hypomania feels good and is rarely reported.
Strongest clue to bipolarity in a depressed patient? :: Family history of bipolar disorder.
Screening questionnaire for hypomania? :: HCL-32 (or MDQ).
Scale for severity of current mania? :: YMRS.
Highest-risk time for relapse in women? :: After childbirth.
Best-evidence treatment for acute bipolar depression? :: Quetiapine (also lurasidone, olanzapine-fluoxetine).
Quetiapine's antidepressant metabolite? :: Norquetiapine, a NET inhibitor.
Gene to test before carbamazepine in Indians? :: HLA-B*15:02.
Medicine for antipsychotic weight gain with good evidence? :: Metformin.
Which psychedelic combination may cause seizures? :: Lithium with classic psychedelics.
How many risk regions in the 2025 bipolar GWAS? :: 298.
ICD-11 handling of mixed states? :: A separate mixed episode.
Two MHCA tools set up when well? :: Nominated representative and advance directive.
Personal early warning signs with actions? :: A relapse signature.
:::

## 6.3 Module test [core]
Answer every question before checking. Your best score is saved.

:::mcq
Q: A man has had elevated mood, little need for sleep, pressured speech and reckless spending for 5 days, and was admitted because of aggression. The episode is:
- Hypomanic, because it lasted less than the mania minimum
- *Manic, because admission was needed
- Cyclothymic
- Mixed
> Manic, because admission was needed: any duration counts then. It is not hypomanic, since the short length no longer matters. Cyclothymic means two years of small waves. Mixed needs depressive symptoms as well.

Q: A woman reports two depressive episodes and a 5-day period of high energy noticed by colleagues, without impairment. Diagnosis:
- Bipolar I
- *Bipolar II
- Cyclothymic disorder
- Major depressive disorder, recurrent
> Bipolar II fits: hypomania plus major depression, never mania. Bipolar I needs a manic episode. Cyclothymic disorder has no full episodes. Recurrent major depressive disorder is ruled out by the five high days.

Q: If a patient's mood is only irritable, how many additional manic symptoms are required?
- Two
- Three
- *Four
- Five
> Four are needed when the mood is only irritable. Three is enough when it is elevated or expansive. Two is too few, and five belongs to a major depressive episode.

Q: Which feature makes an episode mania rather than hypomania regardless of duration?
- Decreased need for sleep
- Overspending
- *Psychotic features
- Flight of ideas
> Psychotic features always mean mania. Decreased need for sleep, overspending and flight of ideas can occur in both.

Q: Racing thoughts and no sleep, alongside hopelessness and wanting to die, within the same days of one episode, is:
- Rapid cycling
- *Mixed features
- Cyclothymia
- Hypomania
> Mixed features means both poles within the same days of one episode, with high suicide risk. Rapid cycling means separate episodes. Cyclothymia is milder and lasts years. Hypomania alone does not bring hopelessness and a wish to die.

Q: Four or more mood episodes in a year is called:
- Cyclothymia
- Mixed features
- *Rapid cycling
- Ultradian cycling
> Rapid cycling is four or more episodes in a year. Cyclothymia has no full episodes. Mixed features describes one episode. Ultradian cycling means mood changes within a day, which is a different idea.

Q: The best way to find past hypomania in a depressed patient is to:
- Wait for a manic episode, since that alone can prove the diagnosis
- *Ask about specific periods of less sleep and more energy, and ask family
- Use a brain scan to look for the marks of earlier high periods
- Ask only "Have you been manic?" and accept the first answer given
> Asking about specific periods of less sleep and more energy, and asking family, finds what the patient does not report. Waiting for a manic episode loses years. No brain scan shows past hypomania. "Have you been manic?" is a word few people recognise.

Q: The first step for a patient who becomes manic on sertraline is:
- Increase the sertraline to a dose that steadies the mood
- Add a second antidepressant and review after one week
- *Stop the sertraline and start an antimanic medicine
- Wait and watch, since such highs usually settle alone
> Stopping the sertraline and starting an antimanic medicine removes the trigger and treats the mania. Increasing it or adding a second antidepressant feeds the high. Waiting and watching lets harm grow.

Q: Which maintenance treatment has the best evidence for reducing suicide in bipolar disorder?
- Valproate
- Lamotrigine
- *Lithium
- Clonazepam
> Lithium has the best evidence among mood stabilisers, although one large trial found no benefit. Valproate and lamotrigine have less evidence for this. Clonazepam only calms and does not prevent suicide.

Q: A woman of 24 with bipolar I is planning a family. Which mood stabiliser should usually be avoided?
- Olanzapine
- *Valproate
- Quetiapine
- Lamotrigine
> Valproate carries a high risk of birth defects and developmental problems. Olanzapine, quetiapine and lamotrigine are among the safer choices. Lithium is not listed here, but it also needs specialist advice before pregnancy.

Q: A patient on lithium develops diarrhoea, vomiting, coarse tremor and unsteadiness after starting ibuprofen. Most likely:
- Lithium-induced hypothyroidism
- *Lithium toxicity
- Neuroleptic malignant syndrome
- Serotonin syndrome
> Lithium toxicity fits, because ibuprofen raises the level. Lithium-induced hypothyroidism is slow. Neuroleptic malignant syndrome brings high fever and stiff muscles. Serotonin syndrome follows serotonin medicines.

Q: Lithium levels should be measured:
- *12 hours after the last dose
- 1 hour after the dose
- Only once a year or so
- At any time of day
> 12 hours after the last dose, and about 5 to 7 days after a change. A sample 1 hour after the dose reads falsely high. Once a year is too rare. A sample at any time of day cannot be compared with the target.

Q: The usual maintenance lithium level for most adults is about:
- 0.1 to 0.3 mmol/L
- *0.6 to 0.8 mmol/L
- 1.5 to 2.0 mmol/L
- 2.5 to 3.0 mmol/L
> 0.6 to 0.8 mmol/L is usual, up to 1.0 after a relapse. 0.1 to 0.3 is too low to protect. 1.5 to 2.0 is toxic. 2.5 to 3.0 is life-threatening.

Q: Which drug is used mainly to prevent depressive relapses in bipolar disorder?
- Haloperidol
- *Lamotrigine
- Lorazepam
- Fluoxetine alone
> Lamotrigine prevents depression more than mania. Haloperidol treats mania. Lorazepam only calms for a short time. Fluoxetine alone risks a switch.

Q: When valproate is added to lamotrigine, the lamotrigine dose should be:
- Doubled at once
- *Roughly halved
- Left unchanged
- Stopped for good
> Roughly halved, because valproate slows its breakdown and doubles the level. Doubling it would raise the risk of a serious rash, and so would leaving it unchanged. Stopping it is not necessary.

Q: Mood swings lasting hours, triggered by arguments, with chronic emptiness and fear of abandonment suggest:
- Bipolar I disorder with mania
- Rapid cycling in bipolar II
- *Borderline personality disorder
- Cyclothymia over two years
> Borderline personality disorder fits shifts of hours tied to relationships. Bipolar I disorder and rapid cycling need full episodes lasting days or longer. Cyclothymia is not tied to arguments and abandonment.

Q: A 62-year-old with no psychiatric history develops mania. What is most important?
- Start lithium at once, before any tests
- *Look for a medical or neurological cause
- Diagnose bipolar I and discharge
- Prescribe an antidepressant for a month
> Looking for a medical or neurological cause matters most at 62. Lithium at once could miss a stroke or a tumour. Diagnosing bipolar I and discharging is unsafe. An antidepressant may worsen the mania.

Q: Three days after delivery, a woman is confused, sleepless and believes her baby is evil. Best action:
- Reassure: baby blues, which pass within a week or two
- *Same-day psychiatric care for possible postpartum psychosis
- Outpatient SSRI, with the family watching her at home
- Review next month, if the sleep has not improved by then
> Same-day psychiatric care is right, because this may be postpartum psychosis. Baby blues do not bring confusion or delusions. An outpatient SSRI and a review next month both leave mother and baby in danger.

Q: For acute bipolar depression, which option has the best evidence?
- Fluoxetine alone
- *Quetiapine
- Haloperidol
- Alprazolam
> Quetiapine has the best evidence of these. Fluoxetine alone risks a switch. Haloperidol treats mania, not depression. Alprazolam only calms.

Q: Lithium's polyuria is caused by:
- High blood glucose, which pulls water out into the urine
- *Blocking the kidney's response to antidiuretic hormone
- Low calcium, which stops the kidney from holding on to water
- Excess thyroid hormone, which makes the kidney work faster
> Blocking the kidney's response to antidiuretic hormone causes it. High blood glucose is the cause in diabetes mellitus. Low calcium is wrong, as lithium tends to raise calcium. Excess thyroid hormone is wrong, as lithium tends to lower it.

Q: Which enzyme is inhibited by lithium?
- MAO-A
- *GSK-3
- CYP3A4
- Acetylcholinesterase
> GSK-3 is inhibited by lithium, and so is inositol monophosphatase. MAO-A is blocked by MAOIs. CYP3A4 is a liver enzyme that lithium does not touch. Acetylcholinesterase is blocked by dementia medicines such as donepezil.

Q: Before carbamazepine in a patient of Indian ancestry, test for:
- CYP2D6 type
- *HLA-B*15:02
- APOE4 gene
- MTHFR gene
> HLA-B*15:02 is linked to Stevens-Johnson syndrome. CYP2D6 matters for risperidone and aripiprazole. APOE4 is linked to Alzheimer's disease. MTHFR has no role in this decision.

Q: Which is TRUE about the genetics of bipolar disorder?
- One gene causes it, and it has now been found in most patients
- *Hundreds of risk regions; bipolar I is genetically closer to schizophrenia
- Identical twins always share it, whatever their life has been
- Genes play no role; family life explains why relatives share it
> Hundreds of risk regions were found, and bipolar I is genetically closer to schizophrenia. No single gene causes it. Identical twins do not always share it. Genes play a large part, so "no role" is wrong.

Q: A man with bipolar I on lithium wants to try psilocybin. A specific risk is:
- Weight gain, on top of the weight gained with lithium
- *Mania or psychosis, and possible seizures with lithium
- Low sodium, which can come on within a few hours
- Hair loss, which lithium alone can also cause
> Mania or psychosis is a risk of psilocybin in bipolar I, and lithium adds a possible risk of seizures. Weight gain, low sodium and hair loss are not the specific danger here.

Q: Which statement about GLP-1 agonists in bipolar disorder is best supported?
- They are mood stabilisers, and they are approved for the depressive phase
- They clearly cause mania, so they must never be used in bipolar disorder
- *They help weight; mood effects are uncertain; vomiting can raise lithium levels
- They replace lithium in people who have gained a lot of weight while on it
> They help weight, their mood effects are uncertain, and vomiting can raise lithium levels. They are not mood stabilisers, there is no proof that they clearly cause mania, and they do not replace lithium.

Q: In ICD-11, mixed states are coded as:
- A specifier only, as in DSM
- *A separate mixed episode
- Rapid cycling of moods
- Not recognised at all
> A separate mixed episode is the ICD-11 way. A specifier only is the DSM-5-TR way. Rapid cycling is something else. "Not recognised" is wrong.

Q: A 9-year-old has been restless, distractible and impulsive since age 3, without euphoria or episodes. Most likely:
- Bipolar I disorder
- *ADHD
- Cyclothymia
- Schizoaffective disorder
> ADHD is continuous since early childhood. Bipolar I disorder and cyclothymia come and go. Schizoaffective disorder needs psychosis.

Q: A family wants a stable patient to stop lithium suddenly. The main risk is:
- Weight gain
- *Rebound mania
- Hypothyroidism
- Kidney failure
> Rebound mania is the main risk of a sudden stop. Weight gain, hypothyroidism and kidney failure are not caused by stopping. If lithium must end, it is reduced over months.
:::

` + qaBank;
