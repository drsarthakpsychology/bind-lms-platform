import { act } from "@/lib/study/activities";
import type { ModuleMeta } from "@/lib/study/types";
import { qaBank } from "./depression-qa";

export const meta: ModuleMeta = {
  id: "depression",
  num: 5,
  title: "Depressive disorders",
  emoji: "🌧️",
  tagline: "From what mood is, to criteria and treatment, to receptors and research frontiers",
  when: "Mood disorders",
  outcomes: [
    "Explain in plain words how depression differs from sadness, and what a diagnosis is",
    "State the criteria for a major depressive episode and every other depressive diagnosis, with the main ICD-11 differences",
    "Run a first interview, record the MSE, ask about suicide safely, and write a 5 Ps formulation",
    "Plan stepped treatment, choose and monitor an antidepressant, and know when to use ECT",
    "Explain antidepressant action at the receptor level, and the honest evidence on ketamine, neurosteroids, psychedelics, inflammation, GLP-1 medicines, genetics and new frameworks",
  ],
  writeTask:
    "On paper, from memory: the 9 symptoms of a major depressive episode (SIG E CAPS plus mood) with the number and duration rules, melancholic versus atypical features, the criteria for persistent depressive disorder, a 5 Ps formulation for a patient you invent, and a stepped treatment plan with how long to continue. Then check and correct in red.",
  activities: [
    act.lesson("mood-1", "Quiz: depression", "Criteria, specifiers and red flags."),
    act.scenarios("depression", "Patient case: “Mann nahi lagta”", "A tricky first meeting where the wrong kind word does harm."),
    act.coach("disorders", "Coach: disorders", "Chai repeats the diagnoses you confuse."),
    act.lesson("ad-1", "Quiz: antidepressant classes and timing", "Links this module to the medicines module."),
  ],
  noteId: "depression",
};

export const text = String.raw`

# Part 0 · Starting: mood and depression in plain words

## 0.1 What mood is [core][starting]
Before you can say that someone's mood is ill, you need to know what mood is when it is well. Start with yourself.

### Emotions are short waves
Think of yesterday. You probably felt several things: a flash of irritation in traffic, a laugh with a friend, a dip of worry before an exam. Those are [[emotions = short waves of feeling that rise, peak and fade, often within minutes]]. Each one had a cause and passed. (What an emotion is made of is a story of its own: [[what an emotion is -> motivation-emotion/1.3]].)

Underneath the waves there is a slower layer, the background colour of your inner life over days. That slower layer is [[mood = the slower background feeling that lasts for days and colours everything you notice]]. When your mood is good, a missed bus is a small thing. When your mood is low, the same missed bus feels like proof that nothing goes right.

:::analogy Weather and climate
Emotions are the weather: a shower, a gust, a sunny hour. Mood is the climate of the season. One rainy afternoon does not change the season. In depression the season itself has changed, and it stays changed.
:::

### Healthy mood moves and comes back
Healthy mood is not a flat line. It rises with good news, falls with bad news, and then drifts back to your usual level. Two things tell you it is healthy:

- It **reacts**. Good things still lift you, at least a little.
- It **recovers**. After a setback you return to your usual self within days.

So a person who cries on Monday and laughs on Wednesday has a mood that works. The worry begins when mood stops reacting, or drops and does not come back.

Look at the line below. Ask two things: how far does it fall, and how long does it stay down?

:::widget moodline
{"prompt": "Here is one person's mood over a year, rated once a month (0 is their usual self). Which pattern is it?", "series": [0, 0.5, -0.5, 0, -1, -2.2, -2.6, -2.8, -2.4, -1.2, 0, 0.3], "labels": ["Jan", "Mar", "May", "Jul", "Sep", "Nov"], "options": ["Ordinary ups and downs", "A long low period that later lifts", "A very high period", "Highs and lows swapping every month"], "answer": 1, "why": "The line drops below the depression line and stays there for months, then recovers. Ordinary ups and downs stay near the middle and bounce back quickly. Nothing here goes high, so it is not mania."}
:::

### Mood lives in four places
Mood is more than a feeling. It shows up in four places at once, and a clinician looks for change in all four.

- **Feeling**: sad, empty, flat, irritable, or calm and content.
- **Thinking**: how you see yourself, other people and the future.
- **Body**: sleep, hunger, energy, and how fast you move.
- **Doing**: work, study, meeting people, looking after yourself.

The four are tied together. A bad night's sleep makes your thinking gloomier. Gloomy thinking keeps you at home. Staying at home leaves you with nothing to feel good about. This is why a low mood that lasts pulls the whole person down, not only the feelings.

Tap each layer to see what it holds.

:::widget layers
{"title": "Four places mood lives", "shape": "stack", "layers": [{"label": "Feeling", "detail": "What it is like inside: sad, empty, flat, irritable, or calm and content. This is the layer people usually mean by 'mood'."}, {"label": "Thinking", "detail": "How you see yourself, the world and the future. Low mood bends thoughts towards 'I'm useless', 'nothing works', 'it will never change'."}, {"label": "Body", "detail": "Sleep, appetite, energy and speed. In depression the body slows or becomes restless, and sleep and hunger change."}, {"label": "Doing", "detail": "Work, study, meeting people, looking after yourself. When mood stays low, this layer shrinks, and that shrinking keeps the low going."}], "caption": "A passing bad mood touches one or two layers. Depression changes all four together, for a long time."}
:::

### When all four change together
Now picture Farida, 19, from Surat. For a month she has felt empty. She thinks, "I am no use to anyone." She wakes before dawn and leaves her lunch. She has stopped going to college.

Feeling, thinking, body and doing have all changed, and they have stayed changed. That whole group of changes is what the word [[depression = an illness in which mood, thinking, body and daily life all sink together and stay low]] means in a clinic. Learn to look for the group. No single sign on its own, not even crying, tells you that someone has depression.

:::recall
1. What is the difference between an emotion and a mood? || An emotion is a short wave (minutes); mood is the slower background state over days.
2. Name the two signs of a healthy mood. || It reacts to life, and it recovers after setbacks.
3. Name the four places mood shows up. || Feeling, thinking, body, doing.
:::

:::mcq
Q: Priya gets angry when her brother teases her, then laughs at a film an hour later. This is best described as:
- A mood disorder in its early stage
- *Normal emotions changing with events
- Low mood that needs watching
- Mood swings that need treatment
> Normal emotions fit best, because each feeling was short and followed an event. A mood disorder or low mood would last and colour the whole day. Mood swings that need treatment are far bigger than anger and laughter in one evening.
:::

## 0.2 Sadness or depression? [core][starting]
Everyone knows sadness, and depression often begins with it. So the first skill is telling a painful but healthy mood from an ill one.

### What sadness is for
Sadness is a normal and useful emotion. It tells us that something we care about has been lost or hurt. It slows us down so that we can take stock, and it brings people closer to comfort us. Nobody needs to be "treated" for being sad after a loss.

The word depression is used loosely in daily talk: "I'm so depressed, my phone broke." In a clinic it means something exact. It is a low state that is **longer, wider and deeper** than sadness, and that **stops a person living their life**.

:::example Two students
**Riya**, 20, from Pune, fails a test. She cries that evening, tells her friend, sleeps badly for two nights, then plans a re-test. She still enjoys her cousin's wedding. That is sadness.

**Arjun**, 21, from Lucknow, has felt flat for over a month. He has stopped playing cricket, wakes at 4 a.m., barely eats, and cannot read a page. He tells his roommate, "Sab bekaar hai, main bhi." (Everything is useless, me too.) That pattern needs a professional assessment.
:::

### Four questions that separate them
Four questions separate Riya from Arjun. Read each row across and ask which side the person is on.

{compare}
| Question | Ordinary sadness | Depression |
|---|---|---|
| How long? | Hours to days, then it passes | Most of the day, nearly every day, for a long stretch |
| How wide? | About one thing; the rest of life feels normal | Everything feels grey, even things once loved |
| How deep? | The feelings only | The body too: sleep, hunger, energy, speed |
| Does it stop life? | Still studies, works and meets people | Work, study, self-care and relationships fall apart |

"Longer, wider, deeper, and it stops life" is worth learning by heart. The formal rules you will meet later are an exact version of the same four questions.

:::widget flow
{"title": "Four questions, in order", "layout": "chain", "nodes": [{"id": "a", "label": "How long?", "detail": "Ordinary sadness passes in hours or days. Depression is there most of the day, nearly every day, for a long stretch."}, {"id": "b", "label": "How wide?", "detail": "Sadness is about one thing. In depression, everything turns grey, even things the person used to love."}, {"id": "c", "label": "How deep?", "detail": "Sadness stays in the feelings. Depression reaches the body: sleep, appetite, energy and speed of movement."}, {"id": "d", "label": "Does it stop life?", "detail": "Sad people still study, work and meet friends. In depression these start to fall apart."}, {"id": "e", "label": "Talk to a professional", "detail": "If the answers point to 'long, wide, deep and stopping life', the kind next step is a proper assessment, not a label from a friend."}], "edgeLabels": {"a>b": "then", "b>c": "then", "c>d": "then", "d>e": "if yes to most"}, "caption": "Ask the questions in this order and you will rarely confuse a bad week with an illness."}
:::

### How people say it
People rarely walk in and say "I have depression". They say what they notice.

:::sounds How people describe it
- "Mann nahi lagta." (My heart isn't in anything.) They have lost interest.
- "Thakaan rehti hai, kuch karne ki himmat nahi." (I'm always tired, I have no strength to do anything.)
- "I don't feel sad exactly. I feel nothing." Emptiness is as common as sadness.
- "Body mein dard hai, neend nahi aati." (My body aches, I can't sleep.) Many people tell you about the body first.
:::

The case-sheet word for the first one is [[anhedonia]], the loss of joy and interest. Notice that a person can have it without feeling sad at all.

### The two changes in thinking
Two more clues point away from ordinary sadness.

- **Thinking turns against the self.** "I am a burden." "I deserve this." A sad person usually blames the event. A person with depression often blames themselves.
- **The future looks closed.** "Nothing will ever change." This is [[hopelessness = the belief that nothing will ever get better, whatever anyone does]].

:::safety When hopelessness speaks, ask
Words such as "my family would be better off without me" are a warning. Stay with the person, and ask kindly and directly whether they are having thoughts of ending their life. Asking does not put the idea there. Then bring in a trusted adult or a professional the same day. If there is immediate danger, do not leave them alone, and call 112. Tele-MANAS, on 14416, is a free government mental health line open day and night.
:::

Now try the difference on short stories.

:::widget sort
{"prompt": "Ordinary sadness or possible depression? Place each card.", "buckets": ["Ordinary sadness", "Possible depression"], "items": [{"text": "Cried after a breakup, still went to college the next day", "bucket": 0}, {"text": "Nothing has felt enjoyable for over a month, even favourite food", "bucket": 1, "why": "Loss of pleasure across life, lasting weeks, is a core sign."}, {"text": "Felt low on a rainy Sunday, better by Monday", "bucket": 0}, {"text": "Wakes at 4 a.m. daily and cannot get back to sleep", "bucket": 1, "why": "Body changes, nearly every day, point beyond sadness."}, {"text": "Missed her grandmother at Diwali and felt teary", "bucket": 0, "why": "Grief tied to reminders, coming in waves, is normal."}, {"text": "Says 'my family would be better off without me'", "bucket": 1, "why": "Self-blame plus a closed future. This also needs a gentle, direct question about safety."}, {"text": "Stopped bathing and eating, stays in bed most days", "bucket": 1}, {"text": "Disappointed about a lost match for an evening", "bucket": 0}]}
:::

### A reason does not rule it out
Kabir loses his job, and two months later he cannot eat, sleep or face his children. People around him say, "Of course he is low, he has a reason."

:::trap Sadness with a reason can still be depression
A trigger does not rule depression out. A job loss can start a real depressive illness. What matters is the pattern: how long, how wide, how deep, and how much it stops the person. Equally, having no reason does not make it "fake".
:::

A useful picture: rain can start a flood, but once the house is under water, knowing that it rained does not dry it. You treat the flood. How stress turns into illness in some people and not in others is explained in [[why depression happens -> depression/2.2]].

:::recall
1. What three words describe how depression differs from sadness? || Longer, wider, deeper (and it stops the person functioning).
2. Give two thinking changes common in depression. || Turning against the self (guilt, worthlessness) and a closed future (hopelessness).
3. Does a clear trigger rule out depression? || No. Judge the pattern, not whether there was a reason.
:::

:::mcq
Q: Which detail most suggests depression rather than ordinary sadness?
- She cried at a sad film, and was still quiet when she reached home that night
- She felt low after an argument with her mother, and skipped dinner that evening
- *Nothing has felt enjoyable for many weeks, and she has stopped meeting friends
- She was upset that her exam was postponed, and complained about it to her friends
> Crying at a sad film, feeling low after an argument and being upset about a postponed exam all pass and stay tied to one event. Losing enjoyment for many weeks and no longer meeting friends is wide, long, and stops normal life.

Q: Kabir, 45, lost his job a month ago. He now sleeps poorly, has lost weight, and feels worthless every day. His wife says, "It's natural, he has a reason." The best view is:
- She is right; a reason means it is not depression
- *A trigger does not rule out depression; he needs an assessment
- He should just find a new job, and the rest will settle
- It can only be depression if there is no reason for it
> A trigger does not rule out depression, and his poor sleep, weight loss and worthlessness every day need an assessment. "A reason means it is not depression" is the common mistake. A new job may help later but does not treat an illness. It is also wrong that depression needs to have no reason.
:::

## 0.3 What a diagnosis is, and what it is not [core][starting]
You can now see the difference between Riya and Arjun. To help Arjun, professionals also need a shared name for what he has. That name is a diagnosis.

### An agreed name for a pattern
A [[diagnosis = an agreed name for a pattern of experiences, with rules for when to use it]] is a name. Take a certain group of experiences, lasting a certain time and causing a certain amount of trouble. Clinicians across the world have agreed to call it "major depressive disorder".

Why bother with names?

- **Talking to each other.** A doctor in Chennai and one in Toronto mean the same thing.
- **Looking ahead.** The name carries knowledge of the usual course: how long it lasts, and whether it returns.
- **Choosing help.** Research tells us what works for each pattern.
- **Getting access.** Leave from work, insurance and services often ask for one.

### The two rulebooks
Two books hold the rules.

- [[DSM-5-TR = the diagnostic manual of the American Psychiatric Association, in its 2022 text revision]] comes from the American Psychiatric Association. It is used a great deal in teaching and research.
- [[ICD-11 = the World Health Organization's list of all diseases, including mental disorders]] comes from the World Health Organization. Health records in many countries, India included, are built on the ICD family.

They agree on most things. Where they differ on depression, a short "ICD-11 says" box tells you how.

### How the rules work
Each diagnosis has [[criteria = the written rules a pattern must meet before the name can be used]]. There are usually five kinds of rule:

1. A list of symptoms.
2. A minimum number of them.
3. A minimum length of time.
4. Real distress, or real trouble in daily life. The book word is [[impairment = trouble doing the things daily life needs, such as work, study or self-care]].
5. [[Exclusions = other causes that must be ruled out before the name is used]], such as a medicine or a thyroid problem.

Think of a pass mark. A student with 39 is hardly different from one with 40. Still, every examiner must draw the line in the same place. Criteria are like that. A person just below the line can still be in pain, and can still be helped.

Before you open the answer, say your own reason aloud.

:::widget reveal
{"prompt": "Why does a diagnosis of depression need a minimum length of time, and not just a list of symptoms?", "answer": "Because nearly everyone has a few bad days with poor sleep, low energy and sadness. A time rule separates a passing rough patch from an illness that has taken hold. Without it, half the population would be diagnosed after one hard week."}
:::

### How a diagnosis gets made
The order matters. The name comes last, after listening, counting and ruling out other causes.

:::widget flow
{"title": "How a diagnosis gets made", "layout": "chain", "nodes": [{"id": "a", "label": "Listen to the story", "detail": "The clinician hears what has changed, in the person's own words, and from the family where helpful."}, {"id": "b", "label": "Count the symptoms", "detail": "Which experiences from the agreed list are present, and are they new or clearly worse?"}, {"id": "c", "label": "Check the time rule", "detail": "Have they lasted long enough, most days? A rough few days does not count."}, {"id": "d", "label": "Check the impact", "detail": "Do they cause real distress or stop the person living their life?"}, {"id": "e", "label": "Rule out other causes", "detail": "A medicine, alcohol, a thyroid problem or another illness can look like depression. These are checked first."}, {"id": "f", "label": "Give the name", "detail": "Only now is the label used. It names the pattern. Explaining why it happened is a separate step."}], "caption": "No blood test or scan appears in this chain. Tests are used only to rule out body causes."}
:::

### What a diagnosis is not
- **Not a blood test.** It is made by careful interview and observation. Tests are done to look for causes in the body.
- **Not a cause.** "Depression" says what the pattern is. It does not say why it came. Explaining why is a separate piece of work called the [[formulation = a short explanation of why this person became ill in this way at this time]].
- **Not a judgement of character.** Depression is not laziness or weakness.
- **Not an identity.** Say "a person with depression", never "a depressive". Most people recover, and the word should not stay stuck to them.

### Who may make it
In India, psychiatrists and clinical psychologists registered with the Rehabilitation Council of India are trained to assess and diagnose mental disorders. As a student you learn the criteria in depth, but you do not diagnose friends or family. You can listen, notice, and help them reach a professional.

What does that sound like when someone you know is frightened?

:::widget decide
{"scene": "Your classmate Sana shows you her phone. She took an online quiz that says 'severe depression'. She looks scared and asks, 'So I have depression, right? You study psychology.'", "ask": "What do you say?", "choices": [{"label": "'Yes, that score means severe depression. You should start medicine.'", "verdict": "harm", "outcome": "Sana panics and searches for tablets online.", "why": "A screening quiz is not a diagnosis, and a student should never diagnose or suggest medicines."}, {"label": "'Those quizzes are rubbish. You're fine.'", "verdict": "harm", "outcome": "Sana feels dismissed and stops talking about it.", "why": "The quiz may be picking up real distress. Brushing it off closes the door."}, {"label": "'I can't diagnose you, but I'm glad you told me. How have you been feeling? A proper check with a professional would really help.'", "verdict": "best", "outcome": "Sana talks for twenty minutes, then agrees to book an appointment at the college counselling centre.", "why": "You took her seriously, stayed in your role, listened, and pointed her to someone who can assess her properly."}]}
:::

The same limit, and the reasons behind it, come back in [[boundaries and professional conduct -> ethics-law/1.4]].

:::recall
1. What is a diagnosis, in one line? || An agreed name for a pattern of experiences, with rules for when to use it.
2. Name the two main diagnostic systems. || DSM-5-TR (American Psychiatric Association) and ICD-11 (World Health Organization).
3. Give four parts of a typical set of criteria. || A symptom list, a minimum number, a minimum duration, real distress or impairment (plus exclusions).
4. Name three things a diagnosis is not. || Not a blood test, not a cause, not a judgement of character (and not an identity).
:::

:::mcq
Q: Which statement about a psychiatric diagnosis is TRUE?
- It is confirmed by a brain scan or a blood test
- *It names a pattern; finding the cause is a separate step
- It means the person has a weak personality or poor will
- It is permanent, so the person will always carry it
> It names a pattern, and finding the cause is a separate step. No brain scan confirms it; scans only look for other illnesses. It says nothing about a weak personality. It is not permanent, since most people with depression recover.
:::

## 0.4 How common it is, and who it touches [core][starting]
Arjun may feel that he is the only one. He is far from it, and knowing the numbers changes how you listen.

### How many people have it
Depression is among the most common health problems in the world. The World Health Organization's well-known estimate is about 280 million people living with it at any one time, and its more recent counts are higher still. It is also a leading cause of [[disability = years of life lived with less ability to work, study or take part]]. It touches students, farmers, homemakers, executives, children and grandparents.

Make a guess first. A wrong guess helps you remember the right number.

:::widget guess
{"prompt":"In a large US survey, out of every 100 adults, how many have major depression in a single year?","min":0,"max":30,"unit":"in 100","answer":[6,8],"reveal":"About 7 in 100 adults in one year. Rates among people aged 18 to 29 are about three times those in people over 60. Rates differ a lot between countries, partly because of how people describe distress and how surveys ask.","clinician":"The yearly figure of about 7% is for the US. It is roughly three times higher at 18 to 29 than at 60 and over, and it varies eight to nine times between regions of the world."}
:::

### Women, men and the gap
The numbers are not the same for women and men, and the reasons are both in the body and in life.

:::widget guess
{"prompt":"From the teenage years onwards, how many times more common is depression in women than in men?","min":1,"max":5,"step":0.5,"unit":"times","answer":[1.5,2.5],"reveal":"About twice as common. The gap opens in adolescence and is widest between puberty and menopause. Hormones, social pressure, violence and the work of caring all play a part."}
:::

Part of the gap may be hidden illness in men. A man is less likely to say "I feel low". He is more likely to drink, take risks or become irritable. So with a man who has changed, ask about anger and alcohol, and then ask about joy, sleep and hope.

### In India, the body speaks first
India's National Mental Health Survey found depression among the most common mental disorders, and found that **most people with it had received no treatment**. This is the [[treatment gap = the share of people with an illness who get no treatment for it]]. Stigma, cost, too few professionals and distance all widen it.

There is another reason. Many people do not think of what they feel as a health problem of the mind. They speak of aches, burning, weakness ("kamzori"), "gas", or a heavy head. They may call it "tension". The family may blame stress, nazar (the evil eye) or attitude.

A good clinician takes these words seriously, examines the body, and then gently asks about mood, interest, sleep and hope. The complaint is real, and it is also a door. There is more on this in [[how depression presents -> depression/3.1]].

### Who is at higher risk
Risk is a matter of load. Each of these adds some weight, and most people who fall ill carry more than one:

- A parent, brother or sister who has had depression.
- Loss, humiliation, debt, violence at home, or long years of caring for someone.
- Long-term illness of the body, such as diabetes, heart disease or pain.
- The months after childbirth.
- Being alone, with no one to confide in.

None of them makes depression certain. Many people carry a heavy load and stay well.

:::widget layers
{"title": "Risk sits in rings around a person", "shape": "rings", "layers": [{"label": "The person", "detail": "Genes from a parent with depression, a long-term illness such as diabetes or pain, the months after childbirth."}, {"label": "Family and home", "detail": "Loss of a loved one, conflict, violence at home, long caring duties, no one to confide in."}, {"label": "Community", "detail": "Stigma ('pagal'), debt, exam pressure, unemployment, being new to a city."}, {"label": "Society", "detail": "Poverty, discrimination, and too few trained professionals, which keeps the treatment gap wide."}], "caption": "Most people who become depressed have strain in more than one ring."}
:::

### Myths that keep people away from help
A myth is not harmless. "It is weakness" keeps a person silent for years. Sort these, and read the reason under each.

:::widget sort
{"prompt": "Myth or fact? Place each statement.", "buckets": ["Myth", "Fact"], "items": [{"text": "Depression is a sign of a weak character", "bucket": 0, "why": "It affects strong, successful people. It is an illness, not a flaw."}, {"text": "Talking about suicide puts the idea in someone's head", "bucket": 0, "why": "Asking directly and kindly does not increase risk. It often brings relief."}, {"text": "Many people with depression first complain of body pain", "bucket": 1}, {"text": "Antidepressants are addictive like sleeping pills", "bucket": 0, "why": "They do not cause craving or a need for higher doses, though stopping suddenly can cause unpleasant symptoms."}, {"text": "Most people with depression recover", "bucket": 1}, {"text": "Children cannot get depressed", "bucket": 0, "why": "They can. In children it often shows as irritability, school problems or stomach aches."}, {"text": "Depression can return after recovery", "bucket": 1, "why": "That is why treatment continues for some time after a person feels well."}, {"text": "If you have a good life, you can't be depressed", "bucket": 0}]}
:::

:::recall
1. Roughly how many people worldwide live with depression? || About 280 million (WHO estimate).
2. What is the treatment gap? || The large share of people with a disorder who get no treatment.
3. How is distress often described in Indian clinics? || Through the body: aches, weakness, gas, heaviness, "tension".
4. Name four groups at higher risk. || Family history, major loss or stress, chronic physical illness, after childbirth, isolation.
:::

:::mcq
Q: Ramesh, a 52-year-old farmer from Vidarbha, visits a clinic three times for "body pain and weakness". All tests are normal. What is the most useful next step for the doctor?
- Prescribe a stronger painkiller and a vitamin tonic
- Tell him nothing is wrong, since all the tests are normal
- *Ask gently about his mood, interest, sleep, worries and hope
- Refer him for a brain scan and more blood tests
> Asking about mood, interest, sleep, worries and hope opens the door, because body pain and weakness are a common way depression shows itself. A stronger painkiller treats a cause nobody has found. Telling him nothing is wrong ends the talk. A brain scan is not the next step when nothing points to the brain.
:::

## 0.5 What helps, and how to be a good first listener [core][starting]
Depression is common and heavy, so end this first level with the most important fact about it: **it is treatable, and most people recover**.

### The main kinds of help
Help works on the same four places where mood lives.

- **Talking therapies.** A trained therapist helps the person test harsh thoughts, rebuild the day, solve problems or mend relationships. For mild and moderate depression they work about as well as medicines.
- **Medicines.** [[Antidepressants = medicines that ease depression over weeks; they do not make a well person happy]] help most in moderate and severe depression.
- **Daily life.** Regular sleep, meals, movement, daylight and small pleasant tasks support recovery.
- **People.** One trusted person to talk to is among the strongest protections there is.
- **Hospital care and specialist treatments**, for the most severe or unsafe situations.

:::widget layers
{"title": "What helps, from the ground up", "shape": "pyramid", "layers": [{"label": "Hospital care and specialist treatments", "detail": "For the most severe or unsafe situations. Few people need this level."}, {"label": "Medicines", "detail": "Most useful in moderate and severe depression, alongside talking help."}, {"label": "Talking therapies", "detail": "A trained therapist helps with harsh thoughts, daily activity, problems and relationships."}, {"label": "Daily life and people", "detail": "Sleep, meals, movement, sunlight and a person to talk to. Everyone needs this base, whatever else they receive."}], "caption": "The wide base is for everyone; each level above is added when it is needed."}
:::

### Three myths about the medicines
Patients will ask you these, so have a plain answer ready.

- "They are happy pills." They do not lift the mood of a well person. They ease an illness.
- "They will change who I am." They do not change personality. People more often say, "I feel like myself again."
- "I will be addicted." They do not cause craving or a need for more and more, as some sleeping pills can. But they should be stopped slowly, with a doctor, because stopping suddenly can bring dizziness, poor sleep and other unpleasant feelings.

The full story is in [[what antidepressants are, and what they are not -> antidepressants/0.4]].

### Why doing less makes it worse
A person with low mood does less, and it feels like rest. Yet a life with less in it gives back less, and the mood sinks further. Follow the circle once.

:::widget flow
{"title":"Why doing less keeps low mood going","layout":"cycle","nodes":[{"id":"a","label":"Low mood","detail":"Everything feels heavy and pointless."},{"id":"b","label":"Do less","detail":"Skip college, stop calling friends, stay in bed. It feels like rest."},{"id":"c","label":"Fewer good moments","detail":"No laughter with friends, no small wins, no sunlight. Life gives back less."},{"id":"d","label":"Feel worse","detail":"With fewer good moments the mood sinks further, and doing anything feels even harder."}],"caption":"The circle can be broken anywhere. Small planned steps, such as a short walk or one phone call, are one of the simplest ways out."}
:::

So we do not wait for the mood to lift before acting. We start with an action small enough to do today. This idea grows into a full treatment, [[behaviour therapy in practice -> therapies/2.1]].

### Testing a harsh thought
Low mood also bends thinking. Karan sends five applications, hears nothing, and decides he is useless. Find the two errors in his thought, and see how a fairer thought is built from the facts.

:::widget thoughtrecord
{"situation": "Karan, 22, sends his CV to five companies and hears back from none.", "thought": "I am useless. Nobody will ever hire me.", "emotion": "hopeless", "traps": [{"label": "Labelling", "right": true, "why": "One disappointing setback has become a label for his whole self: 'useless'."}, {"label": "Fortune telling", "right": true, "why": "'Nobody will ever' predicts the future as if it were certain."}, {"label": "Mind reading", "why": "He is not guessing what a particular person thinks."}, {"label": "Personalising", "why": "Close, but the main errors are the label and the prediction."}], "forEvidence": ["No replies so far.", "Two friends already have jobs."], "againstEvidence": ["Companies often take a while to reply, and five is a small number.", "He did well in his internship and got a good reference.", "His friends applied to many more places before an offer."], "balanced": "Five applications with no reply yet is disappointing, not proof that I am useless. I can apply more widely and ask my mentor to look at my CV."}
:::

The balanced thought is not a cheerful one. It says the situation is disappointing. It only refuses to say more than the facts do.

### Being a good first listener
You do not have to fix anyone. You need to be safe, kind and clear.

1. **Make time.** Put the phone away. Sit at the same level.
2. **Listen more than you talk.** "Tell me more." "That sounds really hard."
3. **Don't rush to cheer them up.** "Sab theek ho jayega" (everything will be fine) can feel like a closed door.
4. **Ask about safety, directly.** "Sometimes when people feel this low, they think about ending their life. Has that happened to you?" Asking does not plant the idea.
5. **Point to help.** Offer to book the appointment, or to go along.
6. **Look after yourself.** You are not their therapist. If you are worried about someone's safety, tell a trusted adult or teacher. Never promise to keep it secret.

### A message late at night
Now use those steps when it is hardest, by text, with someone you love.

:::widget decide
{"scene": "Late at night your cousin Dev, 19, texts: 'I'm so tired of everything. Nothing is ever going to get better. What's even the point.'", "ask": "What is your best first reply?", "choices": [{"label": "'Don't think like that! You have so much to live for. Go to sleep, you'll feel better tomorrow.'", "verdict": "harm", "outcome": "Dev replies 'ok' and goes quiet. You have no idea if he is safe.", "why": "Cheering up and closing the chat shuts down the conversation at the moment he reached out."}, {"label": "'I'm really glad you told me. That sounds heavy. When you say what's the point, are you having thoughts of ending your life?'", "verdict": "best", "outcome": "Dev says he has had passing thoughts but no plan. You keep talking, and he agrees you will both tell his mother in the morning and see a doctor.", "why": "You thanked him, stayed with the feeling and asked directly about suicide. That opened a safe, honest conversation and a plan for help. If he had a plan or means at hand, you would get urgent help that night."}, {"label": "'Bro, everyone feels like that in exam season. Chill.'", "verdict": "ok", "outcome": "Dev sends a laughing emoji. The topic changes.", "why": "It is friendly, but it treats hopelessness as normal and misses the chance to ask about safety."}]}
:::

If the person has a plan, or the means to carry it out, that is an emergency. Someone stays with them, and help is called that night: 112 for immediate danger, or Tele-MANAS on 14416.

:::note This is a place to learn
This platform teaches you about mental health. It is not a help service. If you or someone you know is struggling, please talk to a doctor, a counsellor or a trusted adult.
:::

You will find how to ask, word by word, in [[warning signs, and how to ask -> suicide/0.4]].

:::recall
1. What is the most hopeful fact about depression? || It is treatable and most people recover.
2. Name three myths about antidepressants. || They are happy pills, they change personality, they are addictive like sleeping pills.
3. Give the six steps of being a good first listener. || Make time, listen, don't rush to cheer up, ask directly about safety, point to help, look after yourself.
:::

:::mcq
Q: A friend says she feels hopeless. Which question is most helpful to ask?
- "Why are you being so negative these days?"
- *"Are you having thoughts of ending your life?"
- "Have you tried yoga or a morning walk?"
- "Isn't everyone stressed at this time of year?"
> Asking whether she is having thoughts of ending her life is safe, kind, and tells you how urgent things are. "Why are you being so negative?" blames her. "Have you tried yoga?" jumps to advice. "Isn't everyone stressed?" makes her pain small.
:::

## 0.6 Level check · Starting [starting]
Twelve or more right out of fifteen (80%) opens the Beginner level. If you already know this, take it now to skip ahead.

:::mcq
Q: Which best describes mood?
- A short burst of feeling lasting minutes
- *A slower background state lasting days or longer
- A personality trait that never changes
- A thought about the future
> Mood is the slower background state, lasting days or longer. A short burst lasting minutes is an emotion. A trait that never changes is personality. A thought about the future is a thought, not a mood.

Q: Which is a sign of a healthy mood?
- It never changes, whatever happens around the person
- *It reacts to good and bad events and then recovers
- It stays high all the time, even after bad news
- It stays low after every setback, for weeks at a time
> Healthy mood reacts to events and then recovers. Mood that never changes, stays high all the time, or stays low after every setback has lost that movement.

Q: Mood shows up in feeling, thinking, doing and:
- Hair colour (greying, loss of shine)
- *The body (sleep, appetite, energy)
- Height (standing tall or stooping)
- Handwriting only (size, speed, slant)
> The body is the fourth place: sleep, appetite and energy change. Hair colour and height do not follow mood, and handwriting is only a small part of doing.

Q: Which feature most separates depression from ordinary sadness?
- Crying on most evenings of a bad week
- Having a reason that others can understand
- *A long, wide change that stops normal life
- Feeling upset after bad news from home
> A long, wide change that stops normal life is what separates them. Crying, having a reason, and feeling upset after bad news all happen in ordinary sadness too.

Q: "Mann nahi lagta" most often describes:
- Anger at small things
- *Loss of interest or pleasure
- Fear of going outside
- Excess energy at night
> Loss of interest or pleasure is what the phrase means: the heart is not in anything. It does not describe anger, fear or excess energy.

Q: A clear trigger, such as losing a job:
- Rules out depression, since the sadness makes sense
- *Can start a real depression; the pattern decides
- Means it is always grief, not an illness
- Means no treatment is needed, only time
> A trigger can start a real depression, and the pattern decides. It does not rule depression out, it does not make every low state grief, and it does not mean no treatment is needed.

Q: A diagnosis is best described as:
- A blood test result, read against a normal range
- *An agreed name for a pattern, with rules for its use
- The cause of an illness, found by careful testing
- A judgement about character and strength of will
> An agreed name for a pattern, with rules, is what a diagnosis is. It is not a blood test result, it does not give the cause, and it is no judgement about character.

Q: Which is the World Health Organization's diagnostic system?
- DSM-5-TR
- *ICD-11
- PHQ-9
- MSE
> ICD-11 is from the World Health Organization. DSM-5-TR is from the American Psychiatric Association. PHQ-9 is a questionnaire. MSE is the mental state examination.

Q: Why do diagnostic criteria include a minimum time?
- To delay treatment until the person has tried to manage alone
- *To separate a passing rough patch from an illness that has taken hold
- Because doctors are busy and cannot see everyone in the first week
- So that only adults are diagnosed, as children's moods change fast
> A minimum time separates a rough patch from an illness that has taken hold. It is not there to delay treatment, or because doctors are busy, and it applies to children as well as adults.

Q: In Indian clinics, depression is often first described as:
- Hearing voices when alone
- *Body pain, weakness or "gas"
- Excess happiness and talk
- Memory loss only, in the old
> Body pain, weakness or "gas" is a common first complaint. Hearing voices, excess happiness and memory loss alone point to other problems first.

Q: Which statement about antidepressants is TRUE?
- They make anyone euphoric, even people who are not depressed
- They change personality, so the person is no longer themselves
- *They are not addictive like sleeping pills, but should be stopped slowly
- They work the same day, so they can be taken only when needed
> They are not addictive like sleeping pills, but should be stopped slowly. They do not make anyone euphoric, they do not change personality, and they take weeks, so not the same day.

Q: Asking someone directly about suicidal thoughts:
- Plants the idea in someone who had not thought of it
- Should be avoided until the person is feeling better
- *Is safe and helps judge how urgent things are
- Is only for police or a doctor in an emergency
> Asking is safe and shows how urgent things are. It does not plant the idea, it should not be avoided, and it is a job for anyone who cares, not only police.

Q: Your friend's online quiz says "severe depression". The best response is to:
- Confirm the diagnosis, since the quiz and her mood agree
- Suggest a medicine that has helped someone you know
- *Listen, and encourage a proper assessment by a professional
- Tell her quizzes are meaningless and she should forget it
> Listening and encouraging a proper assessment keeps you in your role. Confirming the diagnosis or suggesting a medicine goes beyond it. Calling quizzes meaningless brushes off real distress.

Q: Depression is about how many times more common in women than men, from adolescence?
- The same
- *About twice
- Ten times
- It is only seen in men
> About twice as common in women, from the teenage years on. It is not the same in both, ten times is far too high, and men do get depression.

Q: The most hopeful fact about depression is that:
- It always goes away on its own if you wait
- *It is treatable and most people recover
- It only affects the rich, who can pay for care
- It never returns once a person has recovered
> It is treatable and most people recover. It does not always go away on its own, it does not affect only the rich, and it can return, so follow-up matters.
:::

# Part I · Diagnosis

## 1.1 The depressive disorders at a glance [core][beginner]
You know depression as a low that is longer, wider and deeper than sadness. Clinicians split it into a small family of disorders. This page is the family photograph. The next pages take each member in turn.

### What the whole family shares
Every depressive disorder has the same heart: **sad, empty or irritable mood, with changes in the body and in thinking, that clearly affect the person's life**.

The members differ in only three ways:

- **How long** it lasts.
- **When** it comes, for example with the monthly cycle.
- **What causes** it, for example a medicine or a thyroid illness.

So when you meet a low, empty person, first recognise the family. Then use time, timing and cause to find the member.

### The family, one by one
Read the last column. It holds the rule that makes each one different from the others.

{rows}
| Disorder | The core idea | The rule that decides |
|---|---|---|
| Major depressive disorder (MDD) | One or more full depressive episodes | At least 5 of 9 symptoms together, nearly every day, for a minimum time; never a high episode |
| Persistent depressive disorder | A long, often milder low | Low mood on most days for at least 2 years (1 year in children and teenagers) |
| Premenstrual dysphoric disorder (PMDD) | Severe mood symptoms tied to the menstrual cycle | At least 5 symptoms in the days before menses, easing soon after it starts |
| Disruptive mood dysregulation disorder (DMDD) | A child who is always irritable, with severe temper outbursts | Outbursts 3 or more times a week for 12 months or more, starting before age 10 |
| Substance or medication-induced | Caused by a drug, alcohol or a medicine | Begins during or soon after use or withdrawal |
| Due to another medical condition | Caused directly by a body illness | Evidence that the illness causes it, such as hypothyroidism or stroke |

You do not need to learn the numbers yet. Each one returns with its reasons.

### The bipolar question comes first
Look again at the row for MDD: "never a high episode". This small phrase matters more than any other on the page.

Some people have lows and also highs. A high is a time of unusual energy, little need for sleep, fast talk, big plans or risky spending. A severe one is called [[mania]]. A milder one is called [[hypomania]]. The full picture is in [[mania -> bipolar/1.1]].

:::safety Ask about past highs before you call it depression
A single past manic or hypomanic episode changes the diagnosis to a **bipolar disorder**. It also changes treatment. An antidepressant given alone can tip a person with bipolar disorder into mania. Ask the patient, and ask the family, because people often remember a high only as "a good time".
:::

Now place these short stories.

:::widget sort
{"prompt": "Which diagnosis fits best? Place each short story.", "buckets": ["Major depressive disorder", "Persistent depressive disorder", "Not a depressive disorder: think bipolar"], "items": [{"text": "Two clear episodes of severe low mood with good years in between, never any highs", "bucket": 0}, {"text": "'I've felt low and tired most days for as long as I can remember, at least three years'", "bucket": 1}, {"text": "Low mood now, and last year a week of no sleep, big plans and heavy spending", "bucket": 2, "why": "Any past mania or hypomania makes it bipolar."}, {"text": "First-ever episode: low mood, no interest, poor sleep, guilt for over a month", "bucket": 0}, {"text": "Mild, constant gloom and low self-esteem for 2 years, never fully well for long", "bucket": 1}, {"text": "Recurrent depressions plus a few days of feeling 'supercharged' that his wife noticed", "bucket": 2, "why": "Short highs that others notice may be hypomania. Ask carefully."}]}
:::

### A first sort, in order
Put it together as a path. The first "yes" usually decides, and the bipolar question stands at the top because it changes treatment the most.

:::widget flow
{"title": "Which depressive disorder? A first sort", "layout": "tree", "nodes": [{"id": "root", "label": "Low, empty or irritable mood that affects life", "detail": "Start here, then ask the questions below in order. The first 'yes' usually decides."}, {"id": "bp", "parent": "root", "label": "Ever a manic or hypomanic episode?", "detail": "Yes: this is a bipolar disorder, not a depressive disorder. Ask the patient and the family."}, {"id": "sec", "parent": "root", "label": "Caused by a substance, medicine or body illness?", "detail": "Yes: substance or medication-induced depressive disorder, or depressive disorder due to another medical condition."}, {"id": "pdd", "parent": "root", "label": "Low most days for years?", "detail": "Persistent depressive disorder, with or without full episodes on top."}, {"id": "pmdd", "parent": "root", "label": "Tied to the menstrual cycle?", "detail": "Premenstrual dysphoric disorder, confirmed with daily ratings over two cycles."}, {"id": "dmdd", "parent": "root", "label": "A child with constant irritability and frequent outbursts?", "detail": "Disruptive mood dysregulation disorder, onset before 10."}, {"id": "mdd", "parent": "root", "label": "None of these, and a full episode is present", "detail": "Major depressive disorder, single or recurrent."}], "caption": "The bipolar question always comes first, because it changes treatment the most."}
:::

More than one answer can be true. A man may have a low thyroid and a history of highs. The tree tells you what to ask, not when to stop thinking.

### Where ICD-11 differs
Both rulebooks describe the same people, but they draw some borders in different places.

:::note ICD-11 says
ICD-11 speaks of single episode depressive disorder, recurrent depressive disorder and [[dysthymic disorder = the ICD-11 name for a long, milder depression lasting two years or more]]. It also has **mixed depressive and anxiety disorder**, for people who have both kinds of symptoms but not enough of either to meet its own full diagnosis. DSM-5-TR has no such category.

ICD-11 has no DMDD. It records such children under oppositional defiant disorder "with chronic irritability-anger". It lists PMDD among gynaecological conditions, with a cross-reference to depression.
:::

:::recall
1. What do all depressive disorders share? || Sad, empty or irritable mood with body and thinking changes that impair life.
2. What single history finding changes the diagnosis to bipolar disorder? || Any past manic or hypomanic episode.
3. Name two categories ICD-11 handles differently from DSM-5-TR. || Mixed depressive and anxiety disorder (ICD-11 only); DMDD (absent in ICD-11); PMDD (gynaecology chapter).
:::

:::mcq
Q: A woman has had low mood most days for 3 years, with poor sleep and low self-esteem. She has never been high. Most likely:
- Major depressive disorder, single episode
- *Persistent depressive disorder
- Adjustment disorder
- Cyclothymia
> Persistent depressive disorder fits: low mood on most days for 2 years or more, with poor sleep and low self-esteem. Major depressive disorder, single episode, needs a full episode with more symptoms. Adjustment disorder follows a stressor and does not usually run for 3 years. Cyclothymia needs highs as well as lows.
:::

## 1.2 The major depressive episode [core][beginner]
Most of the family is built from one block, the [[major depressive episode = a period of at least two weeks with five or more of nine depressive symptoms, a clear change from before]]. Learn this block exactly, and the other diagnoses become easy.

### How long must it last?
You know already why there is a time rule: nearly everyone has a bad week. So where did the experts draw the line? Decide before you look.

:::widget guess
{"prompt":"How long must the symptoms last, at minimum, to count as a major depressive episode?","min":0,"max":8,"unit":"weeks","answer":[2,2],"reveal":"At least 2 weeks, most of the day, nearly every day. Shorter bad patches, however painful, do not meet the rule.","clinician":"Both DSM-5-TR and ICD-11 use the same minimum. The symptoms must fall in the same 2 weeks, and they must be a change from how the person was before."}
:::

Two words there do a lot of work. "Nearly every day" means a symptom on two days out of fourteen does not count. "A change" means that lifelong light sleep does not count either, unless it has clearly become worse.

### Criterion A: five of nine
The first rule is called [[criterion A = the symptom rule: which symptoms are needed, how many, and for how long]].

:::define Criterion A for a major depressive episode
**Five or more** of nine symptoms, present in the same 2 weeks, most of the day, nearly every day, and a **change** from the person's usual self. **At least one** must be depressed mood or loss of interest or pleasure.
:::

Why must one of those two be there? Because the other seven are found in many illnesses. Tuberculosis brings weight loss, tiredness and poor sleep. Only low mood or lost joy makes the group depression. These two are the **core symptoms**.

:::mnemonic SIG E CAPS, plus mood
Depressed mood, then **S**leep, **I**nterest, **G**uilt, **E**nergy, **C**oncentration, **A**ppetite, **P**sychomotor, **S**uicide. Nine in all, five needed, and mood or interest must be one of them.
:::

### The two core symptoms and the thinking symptoms
Start with what the person feels and thinks. The right side is what you will actually hear or see.

{rows}
| Symptom | What it looks like |
|---|---|
| Depressed mood | Sad, empty, hopeless, tearful. In children and teenagers it can be **irritable** mood |
| Much less interest or pleasure | "Mann nahi lagta." Stops hobbies, prayer, time with family |
| Worthlessness or excessive guilt | "I am a bad mother", with no reason for it; at the worst, a fixed false belief |
| Poor concentration or indecision | Marks fall; cannot finish a page or choose a vegetable |
| Repeated thoughts of death or suicide | From "I wish I would not wake up" to a plan or an attempt. More than fear of dying |

:::safety The last one is never just counted
If someone has thoughts of suicide, stop counting and ask more, the same day. How to ask, and what to do with the answer, is in [[suicide risk in depression -> depression/3.4]].
:::

### The body symptoms
Four of the nine are in the body. Families often notice these first.

{rows}
| Symptom | What it looks like |
|---|---|
| Weight or appetite change | Loss or gain: more than 5% of body weight in a month, or a changed appetite nearly every day |
| Sleeping too little or too much | Classically waking at 3 or 4 and lying awake |
| Slowed down or restless | Slow walk and speech, or pacing and hand-wringing. **Seen by others**, not only felt inside |
| Tiredness or loss of energy | "Kamzori", "no strength" |

The third has two case-sheet names: [[psychomotor retardation]] for the slowing and [[psychomotor agitation]] for the restlessness. "Psychomotor" simply means mind and movement together.

### The other four criteria
Having five symptoms is not yet a diagnosis. Four more rules must hold.

B. The symptoms cause real distress, or real trouble in daily life.

C. They are not caused by a substance or by another medical condition.

D. They are not better explained by a psychotic disorder, such as schizophrenia or schizoaffective disorder.

E. There has **never** been a manic or hypomanic episode.

Rules A, B and C make the **episode**. Rules D and E are added to call the illness major depressive disorder. That is why a person with bipolar disorder can also have a major depressive episode: E is what sends them to another diagnosis.

:::widget flow
{"title": "Criteria A to E, as a checklist", "layout": "chain", "nodes": [{"id": "a", "label": "A: five of nine", "detail": "At least five symptoms in the same period, nearly every day, including depressed mood or loss of interest."}, {"id": "b", "label": "B: it matters", "detail": "Clinically significant distress or trouble at work, study, home or with people."}, {"id": "c", "label": "C: not a substance or illness", "detail": "Not explained by alcohol, drugs, a medicine or a medical condition such as hypothyroidism."}, {"id": "d", "label": "D: not a psychotic disorder", "detail": "Not better explained by schizophrenia, schizoaffective disorder or a related condition."}, {"id": "e", "label": "E: never high", "detail": "No past manic or hypomanic episode. If there was one, think bipolar."}], "edgeLabels": {"a>b": "and", "b>c": "and", "c>d": "and", "d>e": "and"}, "caption": "All five links must hold. Most exam errors come from forgetting C and E."}
:::

### Counting symptoms without mistakes
Counting looks easy and goes wrong in the same few places.

- **New or clearly worse.** Lifelong poor sleep does not count unless it has worsened.
- **Clearly due to body illness? Leave it out.** Weight loss from uncontrolled diabetes is one example. But do not throw out everything in a physically ill person. Lean on mood, interest, guilt and hopelessness.
- **Voices and false beliefs are not among the nine.** They are recorded as "with psychotic features".
- **Passive thoughts count.** "I wish I wouldn't wake up" counts, as an active plan does.

Try it on Meera. Tick only what the story tells you.

:::widget build
{"vignette": "Meera, 34, a bank clerk in Ahmedabad, comes with her husband. For over a month she has felt 'heavy and sad' most of the day. She has stopped watching her favourite serials and no longer enjoys cooking for festivals. She wakes at 3 a.m. and cannot sleep again. She has lost 4 kg without trying. She says she is 'a useless mother'. She makes mistakes at work because she cannot focus. Her husband says she moves and speaks slowly. She denies any thoughts of death. Her thyroid test was normal last week. She has never had a period of unusual high mood.", "rule": "Tick every symptom present in the story. A major depressive episode needs 5 or more, including depressed mood or loss of interest.", "symptoms": [{"label": "Depressed mood", "present": true, "core": true}, {"label": "Loss of interest or pleasure", "present": true, "core": true, "why": "Serials and cooking no longer enjoyed."}, {"label": "Weight or appetite change", "present": true, "why": "4 kg lost without trying."}, {"label": "Sleep change", "present": true, "why": "Early waking at 3 a.m."}, {"label": "Psychomotor slowing or agitation", "present": true, "why": "Her husband observes it, which is what the rule needs."}, {"label": "Fatigue or loss of energy", "present": false, "why": "Not described. Don't assume it; ask."}, {"label": "Worthlessness or guilt", "present": true, "why": "'A useless mother.'"}, {"label": "Poor concentration", "present": true, "why": "Mistakes at work."}, {"label": "Thoughts of death or suicide", "present": false, "why": "She denies them. Keep asking at every visit."}], "need": 5, "needCore": true, "verdict": "Seven symptoms, both core ones present, lasting over a month, causing impairment, thyroid normal, and no past highs. Criteria for a major depressive episode are met. Next: specify severity and features (early waking and weight loss hint at melancholic features), and ask about risk again."}
:::

### Severity, course and recovery
Once the episode is clear, say how bad it is and which number it is.

- **Severity**: mild, moderate or severe. Judge by the number of symptoms, how strong they are, and how far life has stopped.
- **Course**: a single episode, or [[recurrent = more than one episode, with at least two months in a row without a full episode in between]].
- [[Remission = the symptoms of an episode have gone, or nearly gone]]: **partial** if some symptoms remain or the person has been well for under 2 months, **full** if there have been no significant symptoms for 2 months.

The two-month rule stops one long, uneven episode from being counted as three.

:::word The diagnosis line
"Major depressive disorder, recurrent episode, moderate, with anxious distress." Name first, then course, then severity, then any special features.
:::

:::note ICD-11 says
ICD-11 lists **ten** symptoms in three groups: feelings, thinking and behaviour, and body. The extra one is **hopelessness about the future**. At least five are needed, one of them depressed mood or loss of interest, over the same 2 weeks.
:::

:::recall
1. State criterion A for a major depressive episode exactly. || Five or more of nine symptoms in the same window, nearly every day, a change from before, at least one being depressed mood or loss of interest.
2. What does criterion E exclude? || Any past manic or hypomanic episode.
3. In children, what can replace depressed mood? || Irritable mood.
4. What separates a recurrent episode from a continuation of the last one? || At least 2 months in a row not meeting criteria between them.
5. Must psychomotor change be felt or observed? || Observed by others.
:::

:::mcq
Q: A man has had low mood, poor sleep, guilt and tiredness for 10 days after losing his job. His concentration is poor. Does he meet criteria for a major depressive episode?
- Yes, he has five symptoms already
- *Not yet: it has not lasted long enough
- Yes, any stressor counts as proof
- No, because there is a trigger for it
> Not yet, because 10 days is short of the 2 weeks needed. Having five symptoms is not enough without the time. A stressor does not make him meet criteria sooner. A trigger does not rule depression out either, so see him again in a few days.

Q: Which symptom does NOT count towards the nine?
- Early morning waking, two hours before the usual time
- Indecision about small things, like what to cook
- *Hearing a voice saying "you are a sinner"
- Passive death wishes, such as hoping not to wake up
> Hearing a voice is a psychotic symptom: it adds "with psychotic features" but is not one of the nine. Early morning waking counts under sleep. Indecision counts with poor concentration. Passive death wishes count with thoughts of death.
:::

## 1.3 Specifiers: the shape of this episode [core][beginner]
Meera wakes at 3 and cannot eat. Another woman with the same diagnosis sleeps twelve hours and eats all day. The same name, two different shapes.

### Why the shape matters
A [[specifier = a short label added to a diagnosis to describe the form it takes in this person]] describes the shape of an episode. You add it after the diagnosis: "with melancholic features", "with anxious distress".

The shape is worth knowing for three reasons.

- **Risk**: anxious distress goes with more suicidal behaviour.
- **Treatment**: psychotic features need more than an antidepressant.
- **What to ask next**: atypical features should make you ask about highs.

### Melancholic features: nothing gets through
In [[melancholic features]] the mood is cut off from life. Good news arrives and nothing moves. A wedding, a grandchild, a promotion: no lift, not even for a minute.

The rule has two halves.

- **One core sign**: loss of pleasure in all or almost all activities, **or** no lift even briefly when good things happen. That second sign is called loss of [[mood reactivity = the ability of mood to lift, at least for a while, when something good happens]].
- **Three or more** of the signs below.

The signs are: despair that feels different from ordinary sadness; worse in the **morning**; waking at least 2 hours early; clear slowing or restlessness; marked loss of appetite or weight; excessive guilt.

:::sounds How it sounds
"Subah 3-4 baje neend khul jaati hai, phir bas padha rehta hoon. Subah sabse bura lagta hai." (I wake at 3 or 4 and just lie there. Mornings are the worst.)
:::

It is commoner in people ill enough to be admitted and in depression with psychosis. It often responds well to antidepressants and to electroconvulsive therapy.

### Atypical features: the mood still answers
[[Atypical features]] are nearly the opposite. The mood still answers. A friend visits and she laughs, then she sinks again when the door closes. The body goes the other way too: more sleep, more food.

- **The core sign**: mood reactivity is kept.
- **Two or more** of these: clear gain in weight or appetite; sleeping too much; [[leaden paralysis = arms and legs that feel heavy, as if made of lead, for hours]]; and a long-standing sensitivity to rejection that damages work or relationships.

:::sounds How it sounds
"Bas sota rehta hoon, haath-pair bhaari lagte hain. Koi kuch keh de toh bahut bura lag jaata hai." (I just keep sleeping, my limbs feel heavy, and I'm crushed if anyone says anything.)
:::

:::trap "Atypical" does not mean rare
The name is historical. This pattern is common, more so in women and in **bipolar depression**. When you see it, ask about past highs. And do not say, "You laughed with your friend, so you can't be depressed."
:::

### Tell the two apart
Place each feature. Use one question: is the mood shut off, or does it still answer?

:::widget sort
{"prompt": "Melancholic or atypical? Place each feature.", "buckets": ["Melancholic features", "Atypical features"], "items": [{"text": "Wakes at 4 a.m., two hours before the alarm", "bucket": 0}, {"text": "Sleeps 11 hours and still naps", "bucket": 1}, {"text": "Brightens when her sister visits, then sinks again", "bucket": 1, "why": "Mood reactivity is the core of atypical features."}, {"text": "Nothing at all lifts his mood, not even his son's wedding", "bucket": 0, "why": "No reactivity is a melancholic core feature."}, {"text": "Arms and legs feel like lead for hours", "bucket": 1}, {"text": "Worst in the morning, slightly better by evening", "bucket": 0}, {"text": "Lost 6 kg; food tastes of nothing", "bucket": 0}, {"text": "Eating far more, gained 5 kg", "bucket": 1}, {"text": "Has always been crushed by any hint of rejection", "bucket": 1, "why": "A long-standing trait, present even when not depressed."}, {"text": "Feels guilty about things long past, out of proportion", "bucket": 0}]}
:::

### Four more labels that change what you do
{rows}
| Specifier | What it means | What it changes |
|---|---|---|
| With anxious distress | 2 or more of: keyed up; very restless; can't concentrate because of worry; fear that something awful will happen; fear of losing control | Higher suicide risk, longer illness, slower response. Watch closely |
| With mixed features | 3 or more manic or hypomanic symptoms on most days of the depression | A warning of bipolar disorder. Be careful with an antidepressant alone |
| With psychotic features | [[Delusions = fixed false beliefs that do not change with evidence and do not fit the person's culture]] or [[hallucinations = hearing, seeing or feeling something when nothing is there]] during the episode | Needs an antipsychotic with the antidepressant, or ECT |
| With catatonia | Odd stillness, silence, fixed postures or resisting for no reason, for most of the episode | A medical danger. Needs urgent treatment, first with a benzodiazepine, or with ECT |

### Beliefs that match the mood
Delusions in depression usually fit the mood: guilt, disease, death, deserved punishment, or [[nihilism = the belief that oneself, one's body or the world is dead, rotten or no longer exists]]. These are called [[mood-congruent = matching the mood: gloomy beliefs or voices in a depressed person]]. "I have ruined my family and must be punished" is one. A person who believes this may act on it, so treat suicide risk as high.

### Around childbirth
**With peripartum onset** means the episode began in pregnancy or soon after delivery. How long after does DSM-5-TR allow?

:::widget guess
{"prompt":"DSM-5-TR's 'peripartum onset' covers pregnancy plus how many weeks after delivery?","min":0,"max":52,"unit":"weeks","answer":[4,4],"reveal":"Pregnancy plus the first 4 weeks after delivery. Many clinicians and studies use a wider window, up to a year, because risk stays raised.","clinician":"ICD-11 speaks of mental disorders associated with pregnancy, childbirth or the puerperium when they begin within about 6 weeks after delivery. About half of the depressions called postnatal in fact begin before the birth, so ask in pregnancy too."}
:::

Three things can follow a birth, and they need very different answers.

- **Baby blues.** Very common. Sudden tears and mood swings in the first days, while the mother still functions. They settle by themselves, usually within two weeks. She needs rest and support.
- **Postpartum depression.** It lasts longer and stops her functioning. She needs assessment and treatment.

:::safety Postpartum psychosis is an emergency
Confusion, hardly any sleep, quickly changing mood, or strange beliefs about the baby, most often in the first two weeks. Do not leave mother and baby alone. Get psychiatric help the same day. With any low mother, ask gently about thoughts of harming herself or the baby.
:::

### When it returns with the seasons
**With seasonal pattern** means that episodes begin and end at the same times of year, over at least two years. Winter is the usual season. A yearly event, such as losing seasonal work each winter, must not be the real explanation.

:::widget moodline
{"prompt": "Tanvi, 27, a teacher in Shimla, rated her mood monthly for three years. What pattern do you see?", "series": [0, 0, -0.2, -2.4, -2.7, -2.5, -0.3, 0, 0, -2.5, -2.8, -2.4], "labels": ["Year 1", "Year 2", "Year 3"], "options": ["Random ups and downs", "Episodes that return at the same time each year", "Persistent depressive disorder", "Bipolar disorder"], "answer": 1, "why": "Each dip begins in the same months and lifts at the same time of year, with full recovery in between. If this repeats over at least two years, with no other explanation such as a yearly job loss, it fits a seasonal pattern. Light therapy is one option."}
:::

[[Light therapy = sitting near a very bright lamp for a set time each morning, as treatment]] can help winter depression. Ask about past highs before using it, because it too can set off mania.

:::recall
1. What is the core feature of melancholic depression? || Loss of pleasure in almost everything, or no mood reactivity.
2. Give the four associated features of atypical depression. || Weight or appetite gain, hypersomnia, leaden paralysis, rejection sensitivity.
3. How many manic symptoms make "with mixed features"? || Three or more, on most days of the episode.
4. Give five mood-congruent delusional themes. || Inadequacy, guilt, disease, death, nihilism, deserved punishment.
5. Why rate anxious distress? || It raises suicide risk and predicts slower response.
:::

:::mcq
Q: A depressed patient wakes at 4 a.m., feels worst in the morning, has lost weight, and nothing cheers him even briefly. This pattern is:
- Atypical features
- *Melancholic features
- Seasonal pattern
- Mixed features
> Melancholic features fit: early waking, worst mornings, weight loss and no lift even briefly. Atypical features would keep the lift and bring more sleep and appetite. A seasonal pattern is about the time of year. Mixed features need manic symptoms.

Q: A 24-year-old with depression sleeps 12 hours, eats more, feels her limbs are heavy, and brightens when friends visit. Which is TRUE?
- These are melancholic features, so the illness is severe
- *These are atypical features, and past highs should be asked about
- She cannot be depressed if her mood lifts with friends
- Tricyclics are the first choice, because she sleeps so much
> These are atypical features, and because they are commoner in bipolar depression, ask about past highs. They are not melancholic features, which bring early waking and weight loss. A mood that lifts for friends does not rule out depression. Tricyclics are not the first choice, since they are more dangerous in overdose and likelier to set off mania.
:::

## 1.4 Persistent, premenstrual, childhood and secondary depression; grief [core][beginner]
The rest of the family differs from the full episode by length, timing, age or cause. Grief comes last. It is not a depressive disorder, but you must be able to tell them apart.

### Persistent depressive disorder: the long grey
Mohan, 42, says, "I've never really been happy. That's just me." He goes to work, but he has not had one good month in years. This is [[persistent depressive disorder]].

:::define Persistent depressive disorder, the criteria
Low mood for most of the day, on more days than not, for **at least 2 years**, with **2 or more** of six symptoms. The six are: poor appetite or overeating; too little or too much sleep; low energy; low self-esteem; poor concentration or indecision; hopelessness. The person is never free of symptoms for more than 2 months at a time, and has never had a manic or hypomanic episode.

In children and teenagers the mood can be irritable, and the minimum is **1 year**.
:::

It often starts quietly, in the teens or early twenties, so the person takes an illness for a personality and never asks for help. Without treatment, many never fully recover. An antidepressant together with therapy improves the outlook.

### When a full episode lands on top
A person with the long grey can also fall into full episodes. This was once called [[double depression = a full depressive episode on top of a long, milder depression]]. Look at Mohan's line, and notice the level he returns to.

:::widget moodline
{"prompt": "Mohan, 42, says, 'I've never really been happy.' Here is his mood over six years. Which description fits?", "series": [-1.1, -1.2, -1.0, -2.7, -2.8, -1.2, -1.1, -1.3, -1.0, -2.6, -1.2, -1.1], "labels": ["Year 1", "Year 3", "Year 5"], "options": ["Recurrent major depression with full recovery", "Persistent low mood with full episodes on top", "Normal mood", "Cyclothymia"], "answer": 1, "why": "His baseline never returns to zero: a long, milder low (persistent depressive disorder). Twice it drops into a full major depressive episode, then comes back to the same grey baseline, not to wellness. This is the old 'double depression'. Treating only the full episodes leaves him at his grey baseline, which is still illness."}
:::

This is why you ask, "When you got better last time, were you fully well, or just less bad?"

:::word Writing it up
"Persistent depressive disorder, early onset, with intermittent major depressive episodes, with current episode, moderate."
:::

### Premenstrual dysphoric disorder
Many women notice mild changes before a period. In [[PMDD = premenstrual dysphoric disorder: severe mood symptoms in the days before most periods, which then clear]] the changes are severe enough to break relationships and work, and they follow the calendar.

- **Timing**: symptoms come in the last days before menses, in most cycles of the past year. They ease within a few days after it begins, and are minimal or gone in the week after.
- **Number**: at least 5 symptoms in all.
- **At least one** from mood: marked mood swings; irritability or anger; low mood or hopelessness; anxiety or tension.
- **The rest** from: less interest, poor concentration, low energy, cravings or changed appetite, changed sleep, feeling overwhelmed, and body symptoms such as breast tenderness, bloating or joint pain.

Memory is a poor guide here, because a bad week is easily blamed on the cycle. So the diagnosis is confirmed by **daily ratings over at least 2 cycles**. If she is low all month and only worse before periods, think of another depressive disorder.

### Disruptive mood dysregulation disorder
Some children are not sad so much as angry, all the time. [[DMDD = disruptive mood dysregulation disorder: a child with constant irritability and frequent severe outbursts]] names that group.

- Severe temper outbursts, far out of proportion, **3 or more times a week**, in at least 2 settings, such as home and school.
- Between outbursts the mood is irritable or angry most of the day, nearly every day.
- It has gone on for at least 12 months. It is first diagnosed between ages 6 and 18, and it began before 10.

Why was it created? Many irritable children were being called bipolar and given medicines for it. Yet when such children were followed up, they more often developed depression and anxiety. Bipolar highs come in episodes; this anger is constant. More is in [[disruptive behaviour and mood dysregulation -> child/2.6]].

### When a substance or an illness is the cause
Sometimes depression is the way another problem shows itself. If you miss that problem, no antidepressant will put it right. Go through the list with every patient.

{rows}
| Cause | Examples |
|---|---|
| Substances | Alcohol (heavy use and withdrawal), withdrawal from stimulants, cannabis, sedatives |
| Medicines | Corticosteroids, interferon, isotretinoin, some anti-epileptics, hormonal treatments, efavirenz (an HIV medicine) |
| Body illness | Hypothyroidism, Cushing's syndrome, stroke, Parkinson's disease, multiple sclerosis, pancreatic cancer, HIV, anaemia, vitamin B12 deficiency, chronic pain |

The clue is **time**. Did the low mood start soon after the new tablet, during the heavy drinking, or with the first tremor? A patient should never stop a needed medicine alone because of this list. Take the question to the doctor who prescribed it.

### Grief is not an illness
Grief is love continuing after a loss. It can bring tears, broken sleep and no appetite. Read across, and look for what stays alive in grief.

{compare}
| | Grief | Depression |
|---|---|---|
| Pain | Comes in **waves**, with reminders | There all the time |
| Pleasure | Still possible between waves | Lost across life |
| Self-esteem | Kept | Collapses: "I'm worthless" |
| Guilt | About the dead person: "I should have visited more" | About oneself, in general |
| Thoughts of death | Wishing to join the loved one | Feeling one does not deserve to live |

:::widget sort
{"prompt": "Grief or depression? Place each sign.", "buckets": ["Typical of grief", "Points to depression"], "items": [{"text": "Tears come when she sees her late husband's chair", "bucket": 0}, {"text": "Says 'I am worthless, I deserve nothing'", "bucket": 1}, {"text": "Laughs at old stories about her mother", "bucket": 0}, {"text": "Nothing at all is enjoyable, morning to night", "bucket": 1}, {"text": "Feels guilty she didn't take him to hospital sooner", "bucket": 0, "why": "Guilt focused on the loss is common in grief."}, {"text": "Slowed down, barely speaks, lost 7 kg", "bucket": 1, "why": "Marked slowing and weight loss suggest a depressive episode, even during grief."}]}
:::

Both can be present. A death can set off a real depressive episode, and that episode deserves treatment. For this reason DSM-5 removed the older rule that blocked the diagnosis soon after a death. Ask about suicide in grief too: "wishing to join him" may be longing, or it may be a plan.

### When grief does not soften
Grief usually loosens its grip slowly. In [[prolonged grief disorder]] it does not. There is daily yearning, or a mind filled with the dead person. With it come others, such as feeling that part of oneself has died, disbelief, avoiding reminders, intense pain, numbness or loneliness.

**DSM-5-TR** asks for at least 12 months after the death in adults, and 6 months in children. **ICD-11** sets the minimum at 6 months. Both ask you to judge against the mourning customs of the person's own culture and religion.

It has its own treatment, a therapy built around the loss, described in [[prolonged grief disorder -> trauma/2.4]].

:::recall
1. Give the full criteria for persistent depressive disorder. || Depressed mood most days for at least 2 years (1 in youth) plus 2 of 6 symptoms, never symptom-free over 2 months, never manic.
2. How is PMDD confirmed? || Daily ratings over at least 2 cycles.
3. State the age rules for DMDD. || First diagnosed 6 to 18; onset before 10.
4. Name six medical causes of depression. || Hypothyroidism, Cushing's, stroke, Parkinson's, MS, pancreatic cancer, HIV, anaemia, B12 deficiency.
5. Give three differences between grief and depression. || Waves vs pervasive; self-esteem kept vs lost; guilt about the deceased vs general worthlessness.
6. Minimum time for prolonged grief disorder in adults, in DSM-5-TR and ICD-11? || 12 months; 6 months.
:::

:::mcq
Q: A 9-year-old has severe temper outbursts four times a week and is irritable and angry between them, for over a year. Most likely:
- Bipolar disorder, with rapid cycling
- *Disruptive mood dysregulation disorder
- Persistent depressive disorder in a child
- Normal childhood, with a strong temper
> Disruptive mood dysregulation disorder fits: severe outbursts 3 or more times a week, and anger between them, for over a year. Bipolar disorder comes in episodes. Persistent depressive disorder is a low mood without such outbursts. Outbursts this severe are not part of normal childhood.

Q: Three months after her son's death, Mrs Iyer has waves of crying with reminders, laughs at family stories, and keeps her self-esteem. Best description:
- Major depressive episode
- Prolonged grief disorder
- *Normal grief
- Persistent depressive disorder
> Normal grief fits: waves with reminders, laughter in between, and self-esteem kept. A major depressive episode would be there all the time and take away joy. Prolonged grief disorder cannot be named at three months. Persistent depressive disorder needs two years.
:::

# Part II · Why it happens

## 2.1 The biology at a glance [core][beginner]
Patients ask, "Why me?" Families ask, "Is it a chemical imbalance?" You can now name a depressive episode. This page gives you a true and simple answer about where it comes from in the body.

### Vulnerability plus stress
No single cause explains depression. The most useful idea is **vulnerability plus stress**. [[Vulnerability = how easily a person falls ill when life puts a load on them]] comes from genes and early life. [[Stress = any load that asks more of a person than usual, such as loss, debt or illness]] comes from what happens now.

Think of two bridges. One was built strong, the other has old cracks. A light lorry breaks neither. A heavy lorry may break the cracked one and spare the strong one. Enough lorries will break even the strong one. So "He had less trouble than his brother, why did he fall ill?" has an answer: a different bridge.

:::widget layers
{"title": "Vulnerability plus stress", "shape": "iceberg", "layers": [{"label": "What everyone sees", "detail": "The episode: low mood, poor sleep, withdrawal. It usually begins after a stressor, such as a loss or a humiliation."}, {"label": "Current pressures", "detail": "Debt, conflict, caring duties, illness, no confidant. These lower the threshold."}, {"label": "Early experience", "detail": "Loss of a parent, neglect, abuse or a critical upbringing shape beliefs and tune the stress system."}, {"label": "Genes and biology", "detail": "Many small genetic effects, the stress-hormone system and brain plasticity set how much load a person can carry before an episode starts."}], "caption": "The trigger is only the visible tip; treatment works on the layers beneath as well."}
:::

This way of thinking is used for many illnesses, psychosis among them, as in [[the stress-vulnerability model -> psychosis/2.1]].

### What genes do and do not do
Genes make part of the bridge.

- A parent, brother, sister or child of a person with depression has about 2 to 3 times the usual risk.
- Studies of twins put [[heritability = how much of the difference between people in a group is linked to their genes]] at roughly a third to a half. So life matters at least as much.
- Hundreds of small gene differences each add a tiny amount. There is no "depression gene", and no gene test can diagnose it.

What do you say to a daughter who asks, "Will I get it, like my mother?" Tell her that her risk is somewhat higher than average, and that many children of people with depression never have it. Knowing the early signs helps her act early.

### The brain's messengers
Nerve cells pass messages across tiny gaps by releasing chemicals. If this is new, read [[the synapse -> antidepressants/0.2]] first. Three of these messengers matter most in the story of depression:

- [[Serotonin = a messenger chemical in the brain linked with mood, sleep, appetite and worry]]
- [[Noradrenaline = a messenger chemical linked with alertness and energy]]
- [[Dopamine = a messenger chemical linked with drive, movement and reward]]

Together they are called the [[monoamines = the family name for serotonin, noradrenaline and dopamine]]. Small groups of cells deep in the brain send them out widely, so a small change there can touch mood, sleep, hunger and energy at once.

:::widget link
{"figure":"serotonin-projections","title":"Where serotonin travels in the brain","note":"The cells that make serotonin sit in one small area, yet their fibres reach almost everywhere. That is why one illness can change so many things."}
:::

### The "low serotonin" idea and its limits
**The idea.** In the 1950s doctors noticed that medicines which raise the monoamines could lift depression. Reserpine, a blood pressure medicine which drains them, seemed to bring low mood. So perhaps depression is too little of these messengers. This is the [[monoamine hypothesis]].

**The problem.** The medicines raise the messengers within hours. Mood takes weeks. And nobody can measure a simple "chemical imbalance" in most people with depression.

Why the delay? Say your own answer first.

:::widget reveal
{"prompt": "If an SSRI raises serotonin in the synapse within hours, why doesn't mood lift the same day?", "answer": "Because mood depends on slower adaptations: receptors adjust, gene activity changes, growth factors such as BDNF rise, and brain connections are rebuilt. The chemistry is the first domino, not the whole effect. This is why patients are asked to keep going through the early days, when side effects may come before benefit."}
:::

:::analogy The signals and the road
The messengers are the traffic signals. The connections between nerve cells are the road. An antidepressant changes the signals within hours, but a repair crew needs weeks to rebuild a damaged road.
:::

So do not tell a patient, "You have low serotonin." Say, "Depression changes how the brain handles stress, sleep and thought. This medicine helps it recover over some weeks."

### How cells carry the message
Behind every one of these ideas is one event: a nerve cell fires and releases its messengers. Antidepressants do not make cells fire "more strongly". They change how often cells fire and how strongly the message is received.

:::widget link
{"home":"brain/2.1","kind":"actionpotential","title":"Make a neuron fire","note":"Try it once before you read on about medicines. A cell either fires or does not; what changes is how often."}
:::

### The brain's power to rebuild
The road crew has a name: [[neuroplasticity = the brain's ability to grow, trim and rewire its connections]]. It needs a growth substance called [[BDNF = a protein that helps nerve cells survive, grow and connect]].

- Long stress and depression lower BDNF.
- The [[hippocampus = a memory area deep in the brain that also helps to switch off the stress system]] is on average smaller in people with long or repeated depression.
- Antidepressants, electroconvulsive therapy and exercise all raise BDNF.

This gives patients an honest reason for hope. The brain in depression is not broken for good. It is a system that can rebuild, given time and help.

### The stress system that does not switch off
When you meet a threat, your brain starts a chain. The [[hypothalamus = a small control centre for hunger, sleep, temperature and hormones]] releases CRH. This tells the [[pituitary = a pea-sized gland under the brain that sends orders to other glands]] to release ACTH. That tells the [[adrenal glands = small glands on top of the kidneys that make stress hormones]] to release [[cortisol = the main stress hormone, which gives energy and alertness in the short term]]. The chain is called the [[HPA axis]].

Normally cortisol itself switches the chain off, as a full tank stops the pump. In many people with depression this switch is weak. Cortisol stays high for longer, sleep and appetite change, and over time the hippocampus may be harmed. Since the hippocampus helps to work the switch, the system can feed itself.

:::widget link
{"home":"brain/4.3","kind":"hpaloop","title":"Play the HPA axis through a day","note":"Switch it to long stress and watch the level that no longer comes down. That is the pattern found in many people with depression, not in all."}
:::

### Sleep, inflammation and circuits
Three more findings complete the picture.

- **Sleep.** In depression the first [[REM sleep = the stage of sleep with vivid dreams and quick eye movements]] comes sooner, there is more of it, and there is less deep sleep. This fits what patients say: "I slept, but I am not rested."
- **Inflammation.** Some people with depression, not all, have raised [[inflammatory markers = substances in the blood that rise when the body's defence system is active]]. And depression is common in illnesses with inflammation, such as rheumatoid arthritis.
- **Circuits.** Brain areas work in teams. In depression the alarm area is overactive, the "brake" areas at the front are underactive, and the reward response is weak, which fits the loss of joy.

:::widget brainmap
{"title": "Brain areas involved in mood", "focus": ["prefrontal", "amygdala", "hippocampus", "hypothalamus"], "notes": {"prefrontal": "The front of the brain acts like a brake and a planner. It is often underactive in depression, which fits poor concentration and difficulty stopping negative thoughts.", "amygdala": "The alarm centre. It reacts more strongly to sad or threatening faces and words in depression, feeding the negative bias.", "hippocampus": "A memory area that also helps switch off cortisol. It is smaller in people with long or repeated depression, possibly from stress hormones and lower BDNF.", "hypothalamus": "Controls sleep, appetite and the stress hormone axis. Changes here fit the body symptoms of depression."}, "caption": "No single area 'causes' depression; the trouble is in how they talk to each other."}
:::

### A night of sleep in depression
Early waking belongs above all to melancholic depression, which you met as [[the shape of an episode -> depression/1.3]].

:::widget link
{"home":"more-disorders/1.2","kind":"hypnogram","title":"Drag through a night of sleep","note":"Healthy sleep has its deep part early and its long dreams late. In depression the first dream sleep comes sooner and the deep part shrinks."}
:::

Put the page into one answer for a family: "Some people are born with a stress system that is easier to upset. Loss and strain upset it. Then sleep, hormones and brain connections change, and these keep the mood low. Treatment works on several of these together."

:::recall
1. What is the main problem with the simple monoamine idea? || Chemistry changes in hours, but mood improves much more slowly; no measurable "imbalance" in most people.
2. What is BDNF and what happens to it in depression? || A growth factor for neurons; it falls with stress and depression and rises with treatment.
3. Describe the HPA axis finding. || Overactive CRH, ACTH and cortisol, with poor switch-off.
4. Name two sleep changes in depression. || Shorter REM latency, more REM, less deep sleep.
:::

:::mcq
Q: Which finding argues AGAINST the idea that depression is just "low serotonin"?
- SSRIs help many people
- *Reuptake is blocked at once, but mood takes much longer to improve
- Tryptophan depletion can trigger relapse in some recovered patients
- Serotonin is involved in mood
> Mood takes much longer to improve than reuptake takes to be blocked, so something slower must happen in between. That SSRIs help many people, that tryptophan depletion can trigger relapse, and that serotonin is involved in mood all support a role for serotonin.
:::

## 2.2 Psychological and social causes [core][beginner]
Biology explains why the bridge has cracks. It does not explain what the person tells themselves at 3 a.m., or why it began after the wedding was called off. For that you need thought, behaviour and life.

### How a person comes to think this way
Aaron Beck noticed that his patients with depression kept saying three kinds of things. They were harsh about themselves, about the world, and about the future.

:::define The cognitive triad
Negative views of the **self** ("I am a failure"), the **world** ("nothing works out") and the **future** ("it will always be like this").
:::

Where do such thoughts come from? His model runs like this. A child praised only for top marks forms a quiet [[core belief = a deep idea about oneself or the world, formed early and rarely spoken]]: "I am only acceptable if I succeed." It does no harm while things go well. Then a failure fits the belief like a key in a lock, and [[negative automatic thoughts = quick gloomy thoughts that pop up by themselves and feel like facts]] pour out.

:::widget flow
{"title": "Beck's cognitive model, step by step", "layout": "chain", "nodes": [{"id": "a", "label": "Early experience", "detail": "For example, a parent who praised only top marks."}, {"id": "b", "label": "Core belief", "detail": "A deep, quiet belief forms: 'I am only acceptable if I succeed.'"}, {"id": "c", "label": "Rules for living", "detail": "'If I fail, people will reject me.' These rules keep the person safe while things go well."}, {"id": "d", "label": "Critical incident", "detail": "A failure that fits the belief: a lost job, a failed interview."}, {"id": "e", "label": "Negative automatic thoughts", "detail": "Quick, believable thoughts pop up: 'I'm useless', 'everyone is laughing at me'. They follow the triad: self, world, future."}, {"id": "f", "label": "Symptoms", "detail": "Low mood, withdrawal, poor sleep and poor concentration follow, and these seem to prove the thoughts true."}], "caption": "The early stages can lie quiet for years. CBT works mostly on the last three boxes first, then on the rules and beliefs."}
:::

### Thinking errors
These thoughts bend the facts in predictable ways. The bends are called [[thinking errors = regular ways in which thoughts twist the facts, also called cognitive distortions]]. A person does not choose them. Low mood makes them easy.

{compare}
| Thinking error | Example |
|---|---|
| All-or-nothing | "If I don't top, I've failed completely." |
| Overgeneralising | "I failed one test, so I fail at everything." |
| Mental filter | Remembers one criticism from a day of praise |
| Catastrophising | "My boss frowned; I'll be fired." |
| Personalising | "My parents fight because of me." |
| Should statements | "I should never feel this way." |
| Mind reading | "Everyone thinks I'm useless." |

:::widget sort
{"prompt": "Name the thinking error in each thought.", "buckets": ["All-or-nothing", "Mind reading", "Catastrophising"], "items": [{"text": "'Unless I get 100% I'm a total failure.'", "bucket": 0}, {"text": "'My friends didn't reply fast. They must hate me now.'", "bucket": 1}, {"text": "'This headache is surely a brain tumour.'", "bucket": 2}, {"text": "'If the marriage proposal falls through, my life is over.'", "bucket": 2}, {"text": "'The teacher looked at me. She thinks I'm stupid.'", "bucket": 1}, {"text": "'Either I'm the perfect daughter or I'm worthless.'", "bucket": 0}]}
:::

Naming the error is the first step of [[cognitive behavioural therapy -> therapies/2.2]]. It lets the person say, "That is catastrophising," and step back from the thought.

### When life stops giving back
The second model looks at what the person does. Peter Lewinsohn's idea is simple. We keep doing things that bring something good: a laugh, praise, a finished job. In low mood a person withdraws. Then the good things stop coming, and with no reward even the wish to do them fades.

Try it with one ordinary action, calling a friend.

:::widget conditioning
{"kind":"operant","title":"When the rewards dry up","event":"a laugh together","response":"calling a friend","caption":"When nothing good follows, the behaviour fades. In depression, staying at home removes the good moments, so the wish to call fades too. Planned small activities put them back."}
:::

This gives a treatment that surprises patients: **act first, and mood follows**. It is called [[behavioural activation = a therapy that plans small, valued activities so that good moments return and mood can lift]]. The learning behind it is told in [[learning from consequences -> learning-memory/1.3]].

### Learned helplessness
Martin Seligman saw that animals which could not escape something unpleasant later stopped trying, even when escape became easy. They had learned that nothing they do matters. This is [[learned helplessness]].

Many people in hard situations never lose hope. So the idea was improved: what counts is how a person **explains** a bad event. The explanation that leads towards depression has three parts.

- **Internal**: "It's me."
- **Stable**: "It will always be so."
- **Global**: "It spoils everything."

Compare two students who fail. "The paper was hard and I slept badly" leaves the future open. "I'm stupid" closes it, because it is internal, stable and global at once.

### How depression keeps itself going
What starts a depression and what keeps it going are often different. A job loss may start it. Months later the person has a new job and is still ill. Follow the wheel to see why.

:::widget flow
{"title": "The depressive maintenance cycle", "layout": "cycle", "nodes": [{"id": "a", "label": "Negative thoughts (the triad)", "detail": "'I'm a failure, nothing works, it will always be like this.'"}, {"id": "b", "label": "Low mood", "detail": "The thoughts feel like facts, so mood drops further."}, {"id": "c", "label": "Rumination", "detail": "Going over 'why me, why did I fail' again and again. It feels like problem-solving but solves nothing and deepens the low."}, {"id": "d", "label": "Withdrawal and avoidance", "detail": "Staying in the room, not answering calls, skipping classes. This feels protective."}, {"id": "e", "label": "Fewer rewards, less evidence against", "detail": "No good moments, no chance to see that friends care. The beliefs go unchallenged and seem confirmed."}], "caption": "CBT challenges the thoughts, rumination-focused work interrupts the brooding, and behavioural activation breaks the withdrawal. Any break slows the whole wheel."}
:::

[[Rumination = going over the same painful thoughts again and again without reaching a solution]] deserves special care, because it feels useful. Ask, "When you think it over at night, do you reach an answer, or do you go round?" Going round is rumination.

### Loss, anger and early bonds
Two older ideas still help you listen.

Freud wrote about [[melancholia = an old word for severe depression]] and compared it with mourning. In mourning, the world has become empty. In melancholia, the self has. He thought that anger at a lost loved person, which could not be spoken, is turned inwards and becomes self-blame. It cannot be tested easily, but listen for it: "She left us, and it is my fault."

[[Attachment theory = the idea that early bonds with carers shape how safe we feel with others later]] adds that losing a parent early, or never feeling safe with one, leaves a person more easily hurt by later losses. See [[attachment -> lifespan/2.4]].

### The world around the person
Depression does not fall evenly on people. It follows load.

- **Life events**, above all **loss and humiliation**, often come before an episode.
- **Childhood adversity**: losing a parent, abuse, neglect.
- **Lasting strain**: poverty, debt, unemployment, violence at home, isolation, discrimination.
- **No one to confide in.**

The last one comes from a famous study. George Brown and Tirril Harris, working with women in London, found four things that raised vulnerability: three or more young children at home, no confiding relationship, no work outside the home, and early loss of the mother. These did not cause depression alone. They made a bad event far more likely to end in it.

### The same load in Indian lives
In India you will often hear of academic pressure, unemployment, farm debt, dowry harassment, migration, and years of caring for an ill relative. Notice them, but do not assume them. The person in front of you may have lost something you have not thought of.

:::safety Ask about violence, and ask alone
If violence at home is possible, never ask about it in front of the family. See the person alone, believe what you hear, ask whether they are safe tonight, and bring in your supervisor. In India, the women's helpline is 181, and 112 is the number for immediate danger.
:::

Causes in the world also point to help in the world: a debt relief office, a hostel warden, a women's support centre. Therapy for the mind should not stand in place of them.

:::recall
1. State Beck's cognitive triad. || Negative views of self, world and future.
2. Name four thinking errors with an example each. || All-or-nothing, overgeneralising, catastrophising, personalising, mind reading.
3. Describe learned helplessness and its reformulation. || Uncontrollable events teach that action is useless; internal, stable, global explanations.
4. List four social risk factors. || Loss or humiliation events, childhood adversity, poverty or debt, no confidant, violence at home.
:::

:::mcq
Q: A student fails one test and says, "I'm useless, I'll fail everything, my future is ruined." In Beck's triad these thoughts are about:
- The self only, as useless
- *The self, the world and the future
- Others only, as unkind to her
- The past, and what went wrong
> The self, the world and the future all appear: "I'm useless", "I'll fail everything", "my future is ruined". The self only misses two of the three. Others only does not fit, since she speaks of herself. The past is not part of the triad.
:::

# Part III · Recognising it

## 3.1 How depression presents [core][beginner]
You know the nine symptoms and the reasons behind them. But patients do not arrive as a list. They arrive as a stomach ache, a quarrel, a failed exam, a forgotten gas stove. Here you learn to see depression in the form it really takes.

### Five places to look
At the start you learned four places where mood lives. In the clinic we add a fifth, for the most severe illness.

{rows}
| Where | What you may find |
|---|---|
| Feeling | Sadness, emptiness, irritability, anxiety, crying easily or being unable to cry |
| Thinking | Poor concentration, indecision, worthlessness, guilt, hopelessness, rumination, thoughts of suicide |
| Body | Early waking, less appetite and weight, low energy, less sexual interest, constipation, worse in the morning |
| Behaviour | Withdrawal, poor self-care, slow movement and speech, falling work |
| Psychosis (severe only) | False beliefs of guilt, poverty, disease or rotting inside; voices that accuse |

Being unable to cry often surprises students. "I want to cry and nothing comes" can be a sign of a deeper depression than tears.

### When the body speaks first
In Indian clinics many people describe the body first: aches, headache, burning feet, "gas", weakness, a heavy head. This is called a [[somatic presentation]]. The pain is real. Depression changes sleep, muscles and how the brain handles pain.

There are also good reasons not to mention mood. People fear the word "pagal" (mad). Families may ask for "a tonic". Distress may be named "tension", or blamed on nazar or a quarrel.

So examine the body, take the pain seriously, and then build a bridge: "When a body hurts this long, it often affects sleep and mood too. How have yours been?"

:::sounds What patients say
- "Bas tension hai, neend nahi aati." (It's only tension, I can't sleep.) Ask what the tension is.
- "Poore body mein dard rehta hai, kamzori lagti hai." (My whole body aches, I feel weak.) Ask about interest and mood too.
- "Main sab pe bojh hoon." (I'm a burden on everyone.) Worthlessness, and a warning about suicide.
- "Kya fayda jeene ka?" (What's the point of living?) Ask directly about thoughts of suicide.
:::

### Words that belong to a culture
Some distress has its own local name. A young man may worry that he is losing strength through semen, and call it [[dhat = a South Asian way of describing weakness and worry, blamed on losing semen]]. An older woman may say her heart is sinking, "dil doobta hai". Low mood is often underneath.

Do not argue with the word, and do not stop at it either. Ask what they fear, and then ask about sleep, interest, energy and hope. The skill of asking what an illness means to the person is taught in [[culture, language and literacy -> interview-mse/2.12]].

### Children, mothers and men
The same illness looks different at different ages and in different lives.

- **Children**: irritability, refusing school, falling marks, stomach aches, boredom.
- **Teenagers**: anger, substance use, self-harm, long hours alone with the phone.
- **After childbirth**: low mood, fear about the baby, guilt about being "a bad mother". Always ask gently about thoughts of harming herself or the baby.
- **Men**: irritability, anger, overwork, or drinking, more than spoken sadness.

One question works for all of them: **"What has changed?"** A quiet child who was always quiet is not a worry. A noisy child who has gone quiet is.

### Older adults: depression that looks like dementia
In older people depression often shows as body complaints, worry, restlessness or poor memory. When depression makes memory look as poor as in dementia, it is called [[depressive pseudodementia = memory trouble caused by depression, which improves when the depression is treated]]. Read across for the difference.

{compare}
| Clue | Pseudodementia | Dementia |
|---|---|---|
| Start | Fairly quick, can be dated | Slow and gradual |
| Effort | Little: "I don't know" | Tries hard, near-miss answers |
| Complaint | Complains loudly of memory loss | Often unaware, or hides it |
| Mood | Low mood comes first | Mood changes later |
| Treatment | Improves with antidepressants | Progresses |

:::trap Better memory is not the end of the story
A first depression in late life can also be an early sign of a dementia that comes years later. So treat, test the memory again, and keep following up.
:::

### What would you check first?
Here is that situation in one patient. Give your two answers aloud before you open it.

:::widget reveal
{"prompt": "A 66-year-old retired teacher in Kolkata is brought for 'forgetfulness' that began a few months after her husband died. She answers most memory questions with 'I don't know, I'm useless now.' What two things would you check first?", "answer": "Her mood (sadness, loss of interest, sleep, appetite, guilt, hopelessness, suicidal thoughts), because this sounds like depression with poor effort; and her physical health (thyroid, B12, blood count, sodium, medicines), because body causes are common at this age. Treating the depression and then re-testing memory is the fairest test of what is going on."}
:::

More on this fork in the road is in [[reversible causes, and depression versus dementia -> neurocognitive/2.6]].

### Ask about sleep in detail
"Do you sleep well?" gets a nod. Ask instead: "When do you go to bed? How long until you sleep? When do you wake? How do you feel then?" The answers can show you the type of depression.

:::widget compare
{"title":"Healthy sleep and depressed sleep","a":{"label":"Healthy sleep","points":["Falls asleep within about half an hour","Wakes once or twice briefly, then drifts off again","Wakes near the usual time","Feels reasonably rested"],"summary":"Restful sleep that sets the person up for the day."},"b":{"label":"Sleep in depression","points":["May lie awake worrying, or fall asleep and then wake at 3 or 4 a.m.","Cannot get back to sleep; mood is worst in the early morning","Some sleep far too much and still feel tired (atypical pattern)","Feels unrefreshed whatever the hours"],"summary":"Disturbed sleep is one of the commonest symptoms. Early waking points to melancholic depression; oversleeping to the atypical type."},"caption":"Ask about sleep in detail: when they go to bed, how long to fall asleep, when they wake, and how they feel on waking."}
:::

:::recall
1. List the five domains of depressive features with an example each. || Emotional, cognitive, biological, behavioural, psychotic.
2. How does depression often first present in Indian primary care? || With body symptoms: aches, weakness, gas, headache.
3. Give four differences between pseudodementia and dementia. || Onset, effort, complaints, mood first, response to treatment.
4. How may depression show in men? || Irritability, anger, overwork, drinking.
:::

:::mcq
Q: A 60-year-old man in an Indian clinic complains only of "gas", body aches and weakness. Tests are normal. He has stopped going to the temple and no longer plays with his grandson. The likely missed diagnosis is:
- Somatic symptom disorder only
- *Depression presenting with physical complaints
- Hypochondriasis, a fear of serious disease
- Malingering to gain the family's attention
> Depression presenting with physical complaints fits, because he has lost interest in the temple and in his grandson. Somatic symptom disorder only would leave out this loss of joy. Hypochondriasis means fear of a serious disease, which he does not describe. Malingering means pretending for some gain, and nothing suggests it.
:::

## 3.2 The first interview and the MSE [core][beginner]
Now you sit across from the person. The first meeting decides whether they come back. Aim for **safety, trust and enough information to act**, in that order.

### Eight steps for a first interview
The steps have a logic: open wide, then narrow, then open again to the person's life.

:::widget flow
{"title": "The first interview, in eight moves", "layout": "chain", "nodes": [{"id": "a", "label": "Welcome and frame", "detail": "Who you are, how long you have, confidentiality and its one limit: safety."}, {"id": "b", "label": "Open question", "detail": "'What brings you here today?' Then listen without interrupting for a few minutes."}, {"id": "c", "label": "Focus", "detail": "The nine symptoms, how long, and what they have done to work, study, family and self-care."}, {"id": "d", "label": "Risk", "detail": "Suicidal thoughts, plans, past attempts; risk to children; self-neglect."}, {"id": "e", "label": "Highs", "detail": "Any time of unusual energy, little sleep and big plans? Ask the family too."}, {"id": "f", "label": "Other causes", "detail": "Alcohol, drugs, medicines, thyroid and other body illness."}, {"id": "g", "label": "Their world", "detail": "Stressors, supports, beliefs about the cause, hopes for treatment."}, {"id": "h", "label": "Close", "detail": "Summarise, explain, agree the next step and a date to meet again."}], "caption": "Safety, trust and enough information to act, in that order."}
:::

In words you can use:

- **1. Welcome and frame.** "I'm Asha, a trainee psychologist. We have forty minutes. What you say stays between us, unless I'm worried about someone's safety."
- **2. Open question.** "What brings you here today?" Then stay quiet for a few minutes.
- **3. Focus.** The nine symptoms, how long, and what has stopped.
- **4. Risk.** Suicidal thoughts, plans, past attempts; risk to children or others; not eating or drinking.

### The second half: highs, causes, life
The first four steps told you what is wrong and how safe the person is. The next four tell you why, and what happens now.

- **5. Highs.** "Was there ever a time you felt the opposite: full of energy, needing little sleep, full of plans?" Ask the family too.
- **6. Other causes.** Alcohol and drugs, medicines, body illness, signs of thyroid trouble.
- **7. The person's world.** Strains, supports, what they think caused this, what they hope for.
- **8. Close.** Sum up in simple words, give a first explanation, agree one next step and a date.

Do not skip step 8 when time is short. A person who leaves with a date is far more likely to come back. The craft of asking is in [[how to actually ask -> interview-mse/1.4]].

### See the person alone
In India, a relative often comes in with the patient, and often answers for her. The family's story is precious. But some things are never said in front of them.

:::widget decide
{"scene": "Fatima, 28, sits with her mother-in-law in the outpatient clinic in Hyderabad. The mother-in-law says, 'She just lies in bed. She needs a tonic.' Fatima looks down and says nothing. You have twenty minutes.", "ask": "How do you begin?", "choices": [{"label": "Ask the mother-in-law to describe everything, then write a prescription for a tonic", "verdict": "harm", "outcome": "Fatima never speaks. You miss her story, and any risk.", "why": "The patient's own account is essential, and a tonic treats nothing."}, {"label": "Thank them both, then ask the mother-in-law to wait outside for a while so you can speak to Fatima alone first, and invite her back later", "verdict": "best", "outcome": "Alone, Fatima says she has felt hopeless for months, cannot sleep, and has been hit by her husband. With her consent, you plan safety and treatment, then involve the family in what she agrees to share.", "why": "A private conversation lets the person speak freely about mood, risk and things like violence at home. Bringing the family back respects their role."}, {"label": "Ask Fatima a rapid list of yes-or-no symptom questions in front of her mother-in-law", "verdict": "ok", "outcome": "She says 'yes' to sadness and 'no' to everything else. You are not sure what is true.", "why": "Checklists in front of family miss sensitive answers. Open questions and privacy come first."}]}
:::

### What you see: appearance, behaviour, speech
While you talk, you also observe. The record of what you see and hear is the [[mental state examination = a structured record of how a person looks, speaks, feels, thinks and understands at this meeting, or MSE]]. These headings can be filled in before you ask a single symptom question.

{rows}
| Heading | Typical in depression |
|---|---|
| Appearance | Untidy, thinner, sad face, little eye contact; when severe, unwashed and dry-mouthed |
| Behaviour | Slowed, or restless with hand-wringing; when very severe, still and silent ([[stupor = a state of hardly moving or speaking while awake]]) |
| Speech | Slow, quiet, flat in tone, long pauses before answers, few words |
| Mood | In the person's own words: "empty", "nothing feels good" |
| Affect | What you see: depressed, narrow range; may not lift at all, or lift briefly |

Mood is what they report and [[affect = the feeling you can see on a person's face and in their manner]] is what you observe. The pause before an answer has a name too, [[increased reaction time = a longer than usual gap between your question and the answer]], and it is written under speech.

### What you ask: thought, senses, understanding
{rows}
| Heading | Typical in depression |
|---|---|
| Thought | Hopelessness, guilt, worthlessness, rumination, suicidal ideas; when severe, delusions of guilt, poverty, disease or nihilism |
| Perception | Usually normal; in psychotic depression, voices that accuse |
| Cognition | Poor attention and concentration; memory complaints; usually knows time, place and person |
| Insight | Often partial: "It's weakness", or "It's only my stomach" |
| Judgement | Often intact; may fail when severe or psychotic |

:::word Writing it up
"Poorly groomed, psychomotor retardation. Speech low in volume, with increased reaction time. Mood 'very low' (2 out of 10); affect depressed, restricted, non-reactive. Thought: hopelessness and guilt; passive death wishes, no plan or intent. No perceptual abnormality. Attention reduced. Insight grade 4."
:::

Grades of insight are explained in [[insight and judgement -> interview-mse/2.7]].

### Rating scales
A scale turns "a bit better" into a number you can follow. It supports your judgement and never replaces it.

{rows}
| Scale | Who fills it in, and what for |
|---|---|
| PHQ-9 | Patient. Screening and follow-up. Nine items, total 0 to 27 |
| HAM-D | Clinician. Severity, in research and clinics |
| BDI-II | Patient. Severity |
| Geriatric Depression Scale | Patient. Older adults; few body items |
| EPDS (Edinburgh) | Patient. Pregnancy and after childbirth |
| HADS | Patient. People with a body illness; leaves out body symptoms |

On the [[PHQ-9]], scores of 5, 10, 15 and 20 mark the start of mild, moderate, moderately severe and severe.

:::safety Read item 9 every time
Item 9 asks about thoughts of death or self-harm. Any answer above zero needs a talk about suicide **before the person leaves**, whatever the total is.
:::

### What a cut-off can and cannot tell you
A screening test uses a [[cut-off = the score at which we decide to look closer]]. For the PHQ-9 it is often 10. Move the line and watch what you gain and what you lose.

:::widget curve
{"kind":"sdt","title":"Screening with a cut-off: the trade-off","caption":"A higher cut-off gives fewer false alarms and misses more people. A lower one does the opposite. A screen only says 'look closer'; the interview makes the diagnosis.","common":10,"groups":["no depression","depression"]}
:::

### Tests of the body
No blood test shows depression. Tests look for causes that imitate it, and prepare for safe treatment.

- **Usually**: blood count, thyroid function, glucose, kidney and liver tests, sodium.
- **When the story suggests it**: vitamin B12 and folate; HIV and syphilis tests; an ECG before some medicines or in heart disease.
- **Brain imaging**: if there are neurological signs, a first onset late in life, or an unusual picture.

:::recall
1. List the eight steps of a first interview. || Frame, open question, focus, risk, highs, other causes, the person's world, close.
2. Why see the patient alone? || To hear their own account, including risk and sensitive issues like violence.
3. Give MSE findings in depression for speech, affect and thought. || Slow, quiet, increased reaction time; depressed, restricted; hopeless, guilty, suicidal themes.
4. What is the PHQ-9 range and its cut-offs? || 0 to 27; 5, 10, 15, 20.
:::

:::mcq
Q: In the MSE, "the patient took several seconds before answering each question" is recorded under:
- Thought content (slowed ideas)
- *Speech (increased reaction time)
- Perception (delayed response)
- Insight (partial awareness)
> Speech is right: the gap before an answer is increased reaction time, a sign of psychomotor retardation. Thought content is what the person thinks about. Perception is about the senses, such as hearing voices. Insight is the person's understanding of being ill.

Q: Which scale is designed to avoid body symptoms in medically ill patients?
- PHQ-9
- HAM-D
- *HADS
- YMRS
> HADS leaves out symptoms that the body illness itself could cause. PHQ-9 and HAM-D both count sleep, appetite and tiredness. YMRS measures mania, not depression.
:::

## 3.3 Differential diagnosis and the body [core][beginner]
The interview tells you that someone has a depressive picture. The next question is, "What else could look like this?" That list of possible answers is the [[differential diagnosis = the list of conditions that could explain the same picture]].

### Three questions for every patient
Three causes are checked in every single patient, because each one changes the treatment.

1. **Bipolar?** Any past high? If so, an antidepressant alone may do harm.
2. **Body?** Thyroid, anaemia, B12, stroke, a medicine?
3. **Substance?** Alcohol or drugs, now or just stopped?

Only after these three do you compare depression with its neighbours.

:::widget flow
{"title": "Differential diagnosis tree", "layout": "tree", "nodes": [{"id": "root", "label": "A person presents with a depressive syndrome", "detail": "Work down the branches. More than one can be true at once."}, {"id": "bp", "parent": "root", "label": "Bipolar?", "detail": "Any past mania or hypomania, a bipolar family history, very early onset, atypical or psychotic features, onset after childbirth, or a 'too good' response to an antidepressant."}, {"id": "bp1", "parent": "bp", "label": "Yes: bipolar depression", "detail": "Avoid an antidepressant alone; use treatments for bipolar depression."}, {"id": "org", "parent": "root", "label": "Organic (a body cause)?", "detail": "Thyroid, anaemia, B12, stroke, Parkinson's disease, cancer, HIV, steroids, interferon, efavirenz. Look for body signs and order the basic tests."}, {"id": "org1", "parent": "org", "label": "Yes: depressive disorder due to another medical condition", "detail": "Treat the cause, and treat the mood too if it persists."}, {"id": "sub", "parent": "root", "label": "Substance?", "detail": "Did it start during heavy drinking, drug use or withdrawal? Does it improve after some weeks of abstinence?"}, {"id": "sub1", "parent": "sub", "label": "Yes: substance-induced depressive disorder", "detail": "Treat the substance use; reassess mood after abstinence."}, {"id": "oth", "parent": "root", "label": "Another psychiatric picture?", "detail": "Grief, adjustment disorder, persistent depressive disorder, negative symptoms of schizophrenia, dementia, anxiety disorders."}, {"id": "uni", "parent": "root", "label": "None of these: unipolar depression", "detail": "Major depressive disorder. Still recheck at every review, because highs and medical causes can appear later."}], "caption": "Bipolar, organic and substance causes are checked in every patient because each changes treatment."}
:::

### Clues that point to bipolar disorder
Many people with bipolar disorder meet you first during a low. They will not mention a high unless you ask, and they may not think of it as illness.

Suspect it when you find one or more of these:

- Depression that began very early in life, or has come back many times.
- Atypical or psychotic features.
- A start soon after childbirth.
- Bipolar disorder in the family.
- A "too good, too fast" response to an antidepressant.

None of these proves it. Each of them means: ask again, and ask the family. How to ask is in [[finding hypomania -> bipolar/1.3]].

### Telling it from its neighbours
{rows}
| Condition | The clue that separates it |
|---|---|
| Adjustment disorder | A clear stressor, and symptoms short of a full episode |
| Normal grief | Pain in waves; self-esteem kept |
| Persistent depressive disorder | Milder, but there for years |
| Schizophrenia, [[negative symptoms = loss of drive, speech and expression in schizophrenia]] | Empty of feeling, not sad; a history of psychosis |
| Dementia | Slow start; memory fails before mood |
| Anxiety disorders | Fear and worry lead, low mood follows; often both are present |
| Substance use | Tied in time to alcohol or drugs; often lifts after some weeks without |

The hardest pair is an empty face in depression and an empty face in schizophrenia. Ask what it is like inside. "It hurts" or "I feel guilty" points to depression. "Nothing. It's fine" points the other way.

### When a body illness imitates depression
Slowness, weight gain, tiredness and low mood can all come from a thyroid gland that makes too little hormone. Read this scene as if you were the doctor.

:::widget decide
{"scene": "Mrs Kaur, 47, from Amritsar, has felt low and tired for months. She has gained weight, feels cold, her skin is dry and she is constipated. She asks you to 'just start the depression tablet'.", "ask": "What do you do first?", "choices": [{"label": "Start an SSRI today and review later", "verdict": "ok", "outcome": "Three months on she is no better. A thyroid test then shows severe hypothyroidism.", "why": "An antidepressant is not wrong for depression, but here the body clues point to a treatable cause that should be checked first or at the same time."}, {"label": "Explain that her symptoms might have a body cause, check thyroid function and blood count today, and arrange early review", "verdict": "best", "outcome": "Her TSH is very high. Thyroxine is started, and her mood improves as her thyroid recovers. You keep monitoring her mood.", "why": "Cold intolerance, dry skin, weight gain and constipation suggest hypothyroidism, which mimics and worsens depression."}, {"label": "Tell her it's just stress and to rest", "verdict": "harm", "outcome": "She stops seeking help. Her thyroid illness and her low mood both worsen.", "why": "It dismisses real symptoms and misses a medical cause."}]}
:::

### When body illness and depression live together
Depression is two to three times more common in people with long-term body illness. It also makes the illness worse. The person hurts more, moves less, forgets tablets, and has a higher risk of dying. So treating the mood is part of treating the heart.

:::trap Don't count only body symptoms
A person with cancer may be tired, thin and awake at night from the cancer. Lean on the **psychological symptoms**: hopelessness, worthlessness, guilt, loss of interest, thoughts of suicide.
:::

"Of course she is low, she has cancer" is the same mistake as "of course he is low, he lost his job". A reason does not remove the need for help.

### Illness by illness: heart, sugar and brain
{rows}
| Illness | What to know |
|---|---|
| Heart disease | Depression raises the risk of another heart event. **Sertraline** is well studied after a heart attack. Tricyclics are avoided |
| Diabetes | Depression worsens sugar control. Mirtazapine and some antipsychotics add weight |
| Stroke | Depression is common in the first year and slows recovery. Antidepressants can help |
| Parkinson's disease | Low mood and anxiety may come years before the shaking |

After a stroke or heart attack, the choice of medicine belongs with the treating doctors, because SSRIs can add to bleeding risk when taken with blood thinners. See [[choosing an antidepressant -> antidepressants/3.3]].

### Illness by illness: thyroid, cancer, infection, pain
{rows}
| Illness | What to know |
|---|---|
| Hypothyroidism | Imitates depression. Always check thyroid function |
| Cancer | Separate depression from ordinary sadness and from effects of treatment |
| HIV and tuberculosis | Depression makes people miss tablets. **Efavirenz** (HIV) and some tuberculosis medicines, such as cycloserine, can themselves affect mood |
| Long-term pain | Each worsens the other. Duloxetine or low-dose amitriptyline may help the pain |

If low mood begins soon after such a medicine is started, tell the prescribing doctor quickly. The patient must not stop it alone.

:::recall
1. Name six differential diagnoses of depression. || Bipolar depression, adjustment disorder, grief, persistent depressive disorder, negative symptoms of schizophrenia, dementia, anxiety, substance use, medical causes.
2. Which antidepressant is well studied after a heart attack? || Sertraline.
3. Why are body symptoms less useful in the medically ill? || The illness itself causes them.
4. Which HIV medicine can affect mood? || Efavirenz.
:::

:::mcq
Q: A man has been low since his heart attack 2 months ago. The usual best antidepressant choice is:
- Amitriptyline
- *Sertraline
- Lithium
- Dosulepin (dothiepin)
> Sertraline is well studied after a heart attack. Amitriptyline and dosulepin are tricyclics, which can disturb the heart rhythm and are avoided in heart disease. Lithium is a mood stabiliser, not a first antidepressant.
:::

## 3.4 Suicide risk in depression [core][beginner]
Depression is the illness most often present in people who die by suicide. Most people with depression never attempt it. You cannot tell which person is which by looking. So you ask, at every assessment, and again at follow-up.

### Why asking is safe
Students fear that the question will plant the idea. It does not. The thought is either there already, and then your question brings relief, or it is not there, and then the person says so.

Before you ask, show that you have heard the pain: "You have been carrying this for months." Then ask in a calm, ordinary voice. If your voice says that the subject is terrible, the person will protect you from the answer.

:::sounds A bridge into the question
"Itni takleef mein kabhi kabhi log sochte hain ki jeene ka kya fayda. Aapko aisa khayal aaya hai?" (In this much pain, people sometimes wonder what the point of living is. Have you had such a thought?)
:::

### Seven questions, from general to specific
Each question opens the next. If the answer is yes, go one step deeper.

1. "How do you see the future?"
2. "Do you sometimes feel life is not worth living?"
3. "Have you had thoughts of ending your life?"
4. "Have you thought about how you would do it?"
5. "Have you made any preparations, or done anything to act on it?"
6. "What has stopped you so far?"
7. "Have you ever tried before?"

The words for what you find: a [[passive death wish = wishing to be dead or not to wake up, without a thought of doing anything]] at question 2; [[active suicidal thoughts = thoughts of doing something to end one's own life]] at 3; a plan at 4; [[intent = how much the person means to act on the thought]] and preparation at 5.

:::widget link
{"home":"suicide/2.1","kind":"flow","title":"The asking sequence","note":"If you hear a plan together with intent or means, stop collecting history and start keeping the person safe."}
:::

### Vikram has ten minutes left
The question often has to be asked when you are tired and the clock is against you.

:::widget decide
{"scene": "Vikram, 38, a software engineer in Bengaluru, has a moderate depressive episode. He has just said, 'Honestly, sometimes I wonder what the point is.' You feel uneasy. There are ten minutes left.", "ask": "What do you do?", "choices": [{"label": "Move on quickly to medicines, so as not to upset him", "verdict": "harm", "outcome": "You never learn that he has thought of a way to end his life and has the means at home.", "why": "Avoiding the topic leaves risk unknown. Asking does not increase risk."}, {"label": "Say, 'Thank you for telling me. When you say what's the point, have you had thoughts of ending your life?' and then ask about plans, means, past attempts and what keeps him going", "verdict": "best", "outcome": "He admits to thoughts and to having the means at home, but says his daughter keeps him going. Together you agree a safety plan; with his consent his wife takes the means away, and you arrange review within days.", "why": "A direct, calm question, followed by plan, means and protective factors, lets you judge urgency and act on it."}, {"label": "Tell him firmly that suicide is a sin and he must not think like that", "verdict": "harm", "outcome": "He feels judged and says he was 'only joking'.", "why": "Moral judgement shuts the conversation and hides risk."}]}
:::

### What raises risk
No sign, and no number of signs, can tell you who will die. These make you ask more and stay closer.

{lists}
| About the person | About now |
|---|---|
| A past suicide attempt (the strongest single factor) | Hopelessness |
| Alcohol or drug use | Agitation, severe anxiety, sleeplessness |
| Long-term pain or illness | Voices or delusions |
| Living alone | Recent loss, humiliation, debt or legal trouble |
| Male sex, for death by suicide; female sex, for attempts | Means within easy reach |

Two times need special care: the **weeks after leaving hospital**, and **early recovery**. In early recovery, energy may come back before mood does. The person who had no strength to act now has it, while the hopelessness is still there. So see people more often, not less, in the first weeks of treatment.

### What holds a person
Ask about these as carefully as about risk, because your plan will be built from them.

- Reasons for living, such as children or a promise.
- Family or friends who listen.
- Faith, or moral objections to suicide.
- Being engaged in treatment, and having solved problems before.
- Having no access to means.

But do not be calmed too easily. "She would never, she has children" has been said about many mothers who died.

### From answers to an explanation
It is tempting to end with one word: low, moderate or high risk. **Do not base care on such a word.** These labels do not predict who will die, and they do not tell the next person what to do. "Low" can also make a tired team relax about someone in real danger. The reason is explained in [[why suicide cannot be predicted -> suicide/4.1]].

Write a [[risk formulation = a short account of why this person is suicidal now, what protects them, and the plan]] instead. For Vikram: "Thoughts of ending his life for two weeks, since a poor review at work, stronger when he is alone in the evening. He has thought of a way and has the means at home. His daughter keeps him going. Being alone or drinking would make it worse." Now the plan almost writes itself. The method is in [[what to establish -> suicide/2.2]].

### Match care to the person's needs
**Whatever you find, a trainee tells the supervisor or psychiatrist the same day**, even when the person seems better.

Everyone who has suicidal thoughts gets a written safety plan, treatment for the depression and an early date to meet again. What you add depends on what this person needs to be safe **now**.

- **Thoughts, no plan or intent, and people around who help**: care at home, with close follow-up.
- **Severe distress, but able to work with you**: daily contact, someone at home, and family involved with consent.
- **Cannot stay safe, means to act, has just made an attempt, or is psychotic or very agitated**: a psychiatrist today, and hospital is considered.

### When you must act this minute
:::safety Do not leave the person alone
If there is a plan with intent, or means within reach and steps already taken, **do not leave the person alone**. Call the psychiatrist or emergency services now. When life is in danger, safety comes before confidentiality: tell those who must know, and tell the person that you are doing so.
:::

Write down what you asked, what was said, whom you told, and when. Needs change, so ask again at every visit. More is in [[level of care -> suicide/3.1]].

### Making the surroundings safer
Many suicidal crises are short. Distance between a person and the means gives time for the urge to pass and for someone to come. This is why [[means restriction = making the ways to end one's life harder to reach]] saves lives, at home and in the laws of a country.

Ask in general terms: "Is there anything at home that worries you on your worst nights? Who could keep it for you?" Agree who will lock it away or remove it. Ask a relative to hold medicines and give a few days' supply. At the next contact, check that it was done.

### A safety plan in the person's own words
A [[safety plan = a short written list of steps the person will take when suicidal thoughts come]] is written together, on one page or in the phone. It is not a promise "not to do anything". Such promises do not protect.

1. My warning signs.
2. Things I can do on my own to cope.
3. People and places that take my mind off it.
4. People I can ask for help.
5. Professionals and services I can contact.
6. Making my surroundings safe.

Under step 1 Vikram wrote, "Sitting in the car after work, not going in." That is a good warning sign, because only he could have written it. The full method is in [[safety planning, step by step -> suicide/3.1]].

:::safety Help in India
Tele-MANAS, the national tele-mental health service, answers free on **14416**, day and night. In an emergency call **112** or go to the nearest hospital. This platform is for learning, not a help service.
:::

:::recall
1. List the seven questions that move from general to specific. || Future, life worth living, thoughts of ending life, how, preparations, what stops you, past attempts.
2. What is the strongest single risk factor for suicide? || A past suicide attempt.
3. Why is early recovery a risky time? || Energy returns before mood, so the person can act on suicidal plans.
4. Name the six parts of a safety plan. || Warning signs, coping alone, distracting people and places, people to ask, professionals, making surroundings safe.
:::

:::mcq
Q: Which statement about asking about suicide is TRUE?
- It plants the idea in the patient's mind
- It should wait until the second visit, when trust is built
- *Asking directly and calmly is safe and may bring relief
- Only psychiatrists may ask, because others are not trained
> Asking directly and calmly is safe and may bring relief. It does not plant the idea in the patient's mind. Waiting until the second visit can be too late. It is not only for psychiatrists: everyone who assesses a person asks.

Q: A depressed man has a plan to end his life, has the means at home, and says he cannot see any future. The best action is:
- Start an SSRI today, ask the family to be kind to him, and review in a month
- Give him a safety plan and send him home alone, with a phone number to call
- *Urgent specialist assessment, keep him safe and not alone, remove means, consider admission
- Tell his employer, so that he can have some days off work and be watched there
> Urgent assessment, company and removing the means are needed today, because plan, intent and means are all there. An SSRI and review in a month leaves him in danger for weeks. A safety plan and home alone leaves him alone with the means. Telling his employer breaks trust and protects nobody.
:::

## 3.5 Putting it together: the formulation [core][beginner]
You have a diagnosis, a risk assessment and a life story. Now they must become one thought. A diagnosis says **what**. A formulation says **why this person, why now, and what will help**.

### The 5 Ps
The commonest frame has five headings, all beginning with P.

{rows}
| P | The question it answers | Example |
|---|---|---|
| Presenting | What is happening now? | A moderate depressive episode, early waking, guilt |
| [[Predisposing = what made the person easier to hurt, long before the illness]] | What made this person vulnerable? | Mother had depression; strict, critical upbringing |
| [[Precipitating = what set the illness off now]] | What triggered it now? | Failed promotion; father's stroke |
| [[Perpetuating = what keeps the illness going]] | What keeps it going? | Withdrawal, rumination, alcohol, no one to confide in |
| [[Protective = the strengths and supports that help the person]] | What strengths can we use? | Close sister, faith, stable job, did well with treatment before |

A fire is a good way to remember them. Predisposing is dry wood. Precipitating is the match. Perpetuating is the wind. Protective is the water you have near.

### The treatment plan in disguise
Of the five, **perpetuating** is the most useful. You cannot change a mother's illness or undo a lost promotion. You can change what blows on the fire today.

So read each perpetuating factor as an instruction:

- Withdrawal: plan small activities.
- Rumination at night: work on thoughts, and a sleep routine.
- Alcohol every evening: talk about drinking, and offer help.
- No one to confide in: bring in the sister.

Then look at protective factors and ask, "Which of these can carry part of the plan?"

### Ananya, step by step
Answer each question before you open it.

:::widget worked
{"title": "Formulating Ananya's depression", "steps": [{"q": "Ananya, 22, a final-year engineering student in Chennai, has had low mood, no interest, poor sleep, guilt and poor focus for over a month after failing a placement interview. Her father, a strict man, says she has 'shamed the family'. Her grandmother had 'nervous breakdowns'. She stays in her hostel room scrolling at night, skips meals, and has stopped calling her best friend. She sings in a choir and has a supportive aunt. What is the presenting problem?", "a": "A major depressive episode, probably moderate, without psychotic features. Risk must be asked about and recorded."}, {"q": "List the predisposing factors (biological, psychological, social).", "a": "Biological: family history (grandmother). Psychological: likely perfectionistic, approval-seeking beliefs ('I must succeed to be accepted') from a critical upbringing. Social: high-pressure academic setting."}, {"q": "What precipitated it?", "a": "Failing the placement interview, plus her father's shaming response."}, {"q": "What keeps it going?", "a": "Social withdrawal, rumination at night, phone use and late sleep, skipped meals, loss of choir and friendship (fewer rewards), and the belief 'I am a failure'."}, {"q": "What protects her?", "a": "Her aunt, her best friend, singing, her intelligence and her past achievements."}, {"q": "Turn the perpetuating factors into a plan.", "a": "Behavioural activation (choir, calls to her friend, meals), a sleep routine with the phone out of the room, CBT for 'I am a failure', a family session to help her father respond differently, a safety plan, and an antidepressant if moderate symptoms persist or worsen."}], "yourTurn": [{"q": "Raju, 55, a farmer from Karnataka, is depressed after crop failure and a loan he cannot repay. He drinks every night and has stopped going to the panchayat. Name one perpetuating factor and the matching intervention.", "a": "For example: nightly drinking (worsens mood and sleep, raises suicide risk) matched with brief alcohol intervention; or withdrawal from the panchayat matched with activity scheduling; or debt matched with problem-solving and linking to debt relief or a social worker. Also ask directly about thoughts of suicide, and make the home safer with his family."}]}
:::

### Cross the Ps with body, mind and world
To check that you have not forgotten a side, sort the same facts again as **biological, psychological and social**. Here is Ananya's.

{rows}
| Side | What belongs there |
|---|---|
| Biological | A grandmother with "nervous breakdowns"; broken sleep; skipped meals |
| Psychological | The belief that she must succeed to be accepted; rumination at night; "I am a failure" |
| Social | A failed placement interview; a father who says she shamed the family; a supportive aunt; a choir she no longer attends |

If one row is empty, that is usually a question you have not asked. This view of illness has its own page, [[the biopsychosocial model -> applied/1.2]].

### Writing it down
A formulation is a short paragraph, not a list. It should sound like an explanation that the patient would recognise.

:::word A formulation in four sentences
"Ananya, 22, presents with a first depressive episode of moderate severity after failing a placement interview, a failure her father met with shame. A family history and a strict, critical upbringing, which taught her that she is accepted only when she succeeds, made her vulnerable. Withdrawal from friends and choir, rumination, late nights and missed meals keep it going. Her aunt, her best friend and her love of singing are strengths on which the plan can be built."
:::

:::word The diagnosis line
"Major depressive disorder, single episode, moderate, with anxious distress. Passive death wishes, no plan or intent; safety plan agreed. Insight grade 4."
:::

Share it with her in plain words and ask, "Does this fit? What have I missed?" Her corrections make it better, and being understood is already a part of treatment. A filled-in example is in [[the summary and the formulation -> case-sheet/3.1]].

:::recall
1. What are the 5 Ps? || Presenting, predisposing, precipitating, perpetuating, protective.
2. Which column of the formulation becomes the treatment plan? || Perpetuating factors.
3. What three headings cross the 5 Ps? || Biological, psychological, social.
:::

:::mcq
Q: In a formulation, "spends all day in bed avoiding friends" is best placed as a:
- Predisposing factor
- Precipitating factor
- *Perpetuating factor
- Protective factor
> Perpetuating factor is right: staying in bed and avoiding friends keeps the depression going, and it points to behavioural activation. A predisposing factor would lie long before the illness. A precipitating factor would be the trigger. A protective factor would help her.
:::

# Part IV · Treating it

## 4.1 Stepped care [core][beginner]
Your formulation told you what keeps this person ill. Treatment works on exactly those things. The first decision is how much treatment, and how soon.

### Match the step to the person
[[Stepped care = starting with the lightest treatment likely to work, and moving up when it is not enough]] keeps two mistakes away. One is giving a person with a mild low a strong treatment they do not need. The other is giving a person who has stopped eating a leaflet.

Everyone gets step 1. After that, people **enter at the step their severity and risk call for**. Nobody with severe illness has to climb up from the bottom.

:::widget flow
{"title": "The stepped-care pathway", "layout": "chain", "nodes": [{"id": "a", "label": "Step 1: everyone", "detail": "Assessment, a plain explanation, a safety plan, sleep and activity advice, and a date to review."}, {"id": "b", "label": "Step 2: mild", "detail": "Guided self-help, behavioural activation, problem-solving, group exercise or brief CBT."}, {"id": "c", "label": "Step 3: moderate to severe", "detail": "An antidepressant (usually an SSRI) plus a psychological therapy."}, {"id": "d", "label": "Step 4: severe, psychotic or high risk", "detail": "Specialist care; antidepressant plus antipsychotic, or ECT; admission if unsafe."}], "edgeLabels": {"a>b": "if mild", "b>c": "if not improving or more severe", "c>d": "if severe, psychotic or unsafe"}, "caption": "People enter at the step their severity and risk call for, and move up if they do not improve."}
:::

### What each step looks like
- **Step 1** is more than politeness. Explaining the illness, agreeing a safety plan, simple advice on sleep and activity, and a date to return already help many people.
- **Step 2, mild.** Guided self-help, behavioural activation, problem-solving, group exercise or brief CBT.
- **Step 3, moderate to severe.** An antidepressant, usually an [[SSRI = selective serotonin reuptake inhibitor: a medicine that keeps more serotonin in the gap between nerve cells]], **plus** a psychological therapy.
- **Step 4, severe or unsafe.** Psychosis, immediate danger from suicide, refusing food and fluids, or catatonia. Specialist care the same day. The options are an antidepressant with an antipsychotic, or [[electroconvulsive therapy = a brief, controlled seizure given under anaesthesia to treat severe illness, or ECT]].

Why not a tablet for everyone? In mild depression, medicines do little better than dummy tablets, while side effects are just as real. They are still reasonable in three cases: the person prefers them, has had moderate or severe episodes before, or the mild symptoms will not go.

### Neha's plan
:::widget worked
{"title": "A stepped treatment plan", "steps": [{"q": "Neha, 29, a teacher in Jaipur, has a first episode: low mood, poor sleep, guilt and poor focus for over a month. PHQ-9 is 16. She has passive death wishes, no plan, strong family support and no past highs. Thyroid tests are normal. Where does she sit in stepped care?", "a": "Step 3: moderately severe depression. Offer an antidepressant plus a psychological therapy, with a safety plan."}, {"q": "Which antidepressant would you suggest first, and why?", "a": "An SSRI such as sertraline or escitalopram: effective, well tolerated, safer in overdose than tricyclics. Choose with her, considering side effects she wants to avoid, other medicines, and any plans for pregnancy."}, {"q": "What do you tell her about the first days and when to come back?", "a": "Side effects such as nausea or restlessness can come before benefit and usually ease. Some improvement is often visible early; full effect builds over a longer stretch. Review soon, earlier if young or at risk, and return at once if suicidal thoughts worsen."}, {"q": "What psychological help do you add?", "a": "Behavioural activation or CBT, weekly if possible; in a busy public clinic, a trained lay counsellor programme or group work. Involve her husband with her consent."}, {"q": "At review there is no improvement at all despite taking it daily at a good dose. What now?", "a": "Recheck the diagnosis (including past highs), adherence, alcohol and stressors. Then raise the dose, or switch. Keep the therapy going."}, {"q": "She recovers fully. How long does treatment continue?", "a": "Continue the same dose for several months after full remission, then taper slowly with a plan for early warning signs."}], "yourTurn": [{"q": "Suresh, 63, has severe depression with delusions that he has ruined his family and has stopped eating and drinking for three days. Where is he in stepped care, and what are the options?", "a": "Step 4: severe psychotic depression with food and fluid refusal. Urgent specialist care and admission; ECT is the fastest and most effective option; alternatively an antidepressant plus an antipsychotic. Monitor hydration, kidney function and physical health."}]}
:::

### Not eating or drinking is an emergency
Suresh, at the end of that exercise, had taken nothing for three days. Remember him.

:::safety When depression stops a person eating and drinking
Severe depression can kill without suicide, through loss of water and salts, kidney failure or infection. A person who is refusing fluids, is mute or hardly moving, or believes they do not deserve food needs a hospital **today**. Do not wait for a tablet to work.
:::

### When the family has other plans
In India the family is usually part of treatment. Many hold beliefs about cause, such as karma, nazar or spirit possession, and trust a temple, a dargah or a healer. If you fight the belief, you lose the patient. If you respect the belief and are clear about the danger, you often keep both.

:::widget decide
{"scene": "Lakshmi, 41, from a village near Madurai, has severe depression. She has barely eaten in a week, is slowed and says she should be punished. Her husband and brother say they will take her to a temple healer and refuse medicines and ECT. 'Doctors only give sleeping pills,' says her brother.", "ask": "What is your best approach?", "choices": [{"label": "Tell them they are superstitious and that you will call the police if they leave", "verdict": "harm", "outcome": "The family takes her away angrily. She is admitted elsewhere a week later, severely dehydrated.", "why": "Threats and contempt destroy trust and push the family away from care."}, {"label": "Accept the refusal, discharge her and ask them to come back if things get worse", "verdict": "harm", "outcome": "Lakshmi's food and fluid refusal continues at home.", "why": "She is at serious physical risk. Simply discharging her ignores your duty of care."}, {"label": "Listen to their beliefs, explain in plain words that her illness is treatable and that refusing food is dangerous, suggest that prayers and treatment can go together, and if she lacks capacity and is at risk, use supported admission under the Mental Healthcare Act 2017 with the family involved", "verdict": "best", "outcome": "The family agrees to admission if they can visit the temple on Sunday. She improves with treatment, and they become allies.", "why": "Respecting beliefs while being clear about risk usually wins cooperation. The Act allows supported admission when a person with severe illness cannot make the decision and is at risk, with safeguards."}]}
:::

### What the law allows
The [[Mental Healthcare Act 2017 = the Indian law on the rights, admission and treatment of people with mental illness]] starts from the view that a person can decide for themselves. Illness alone does not remove that right.

[[Capacity = being able to understand the information, weigh it, and make and communicate a decision]] is judged for this decision, at this time. A **supported admission** without the person's own consent needs all of these:

- a severe mental illness;
- recent danger to themselves or others, or being unable to care for themselves to the point of harm;
- a need for so much support that nothing less restrictive will do.

The [[nominated representative = the person chosen to support a patient and speak for them under the Act]] applies for it, and qualified professionals must assess the person independently.

The steps and time limits are in [[admission and emergency treatment -> ethics-law/2.3]].

:::recall
1. Outline the four steps of stepped care. || Assess and explain; mild: self-help, BA, CBT; moderate-severe: antidepressant plus therapy; severe or psychotic: specialist, antipsychotic or ECT, admission.
2. When might an antidepressant be used in mild depression? || Patient preference, past moderate or severe episodes, or persisting symptoms.
3. How do you handle a family that refuses treatment? || Listen, respect beliefs, explain risk plainly, combine approaches, and use legal safeguards if risk is high and capacity lacking.
:::

:::mcq
Q: A woman with mild depression for a month, no risk, asks for "the strongest tablet". In stepped care the best first step is:
- High-dose antidepressant plus a benzodiazepine for sleep
- *Guided self-help or behavioural activation, with review
- ECT, since it works faster than any tablet can
- Admission for two weeks, so that she can be observed
> Guided self-help or behavioural activation, with review, is the right step for mild depression without risk. A high-dose antidepressant plus a benzodiazepine brings side effects and dependence for little gain. ECT and admission belong to severe or unsafe illness.
:::

## 4.2 Antidepressants: the medicines [core][beginner]
At step 3 you will meet these medicines every day. A psychologist does not prescribe them, but patients will ask you about them, and you must know what they do.

### The one idea behind most of them
Remember the nerve cell that releases serotonin into a tiny gap. Normally a [[reuptake pump = a protein that pulls a messenger back into the cell that released it]] clears it away in moments. Most antidepressants block such a pump, so the messenger stays longer.

:::widget link
{"home":"antidepressants/2.1","kind":"release","title":"What an SSRI changes at the synapse","note":"The change in the gap is fast. The change in mood is slow, because receptors and circuits need time to adapt."}
:::

A second group blocks an enzyme, a third acts directly on receptors. All of them lead to the same slow repair described in [[the biology at a glance -> depression/2.1]].

### The first group: the usual choices
{rows}
| Class | Examples | In short |
|---|---|---|
| SSRIs | Sertraline, escitalopram, fluoxetine, paroxetine, citalopram, fluvoxamine | Block the serotonin pump |
| [[SNRIs = medicines that block both the serotonin and the noradrenaline pump]] | Venlafaxine, desvenlafaxine, duloxetine | Block two pumps; some also help pain |
| NaSSA | Mirtazapine | Lifts a brake on both messengers; blocks histamine, so people feel sleepy and hungry |
| NDRI | Bupropion | Blocks the noradrenaline and dopamine pumps |

The names are only descriptions. NaSSA stands for noradrenergic and specific serotonergic antidepressant, and NDRI for noradrenaline and dopamine reuptake inhibitor.

### The second group: newer and older
{rows}
| Class | Examples | In short |
|---|---|---|
| Multimodal | Vortioxetine | Blocks the serotonin pump and acts on several serotonin receptors |
| Melatonin agonist | Agomelatine | Acts on melatonin receptors, the body's night signal; blocks 5HT2C. Liver tests are needed |
| [[Tricyclics = older antidepressants that block two pumps and many other receptors, or TCAs]] | Amitriptyline, imipramine, clomipramine, nortriptyline | Work well, but with more side effects |
| [[MAOIs = monoamine oxidase inhibitors: medicines that stop the enzyme which breaks monoamines down]] | Phenelzine, tranylcypromine, moclobemide | Need care with food and other medicines |

:::safety Tricyclics are dangerous in overdose
They can stop the heart's normal rhythm and cause seizures. So they are not a first choice for anyone at risk of suicide, and only small amounts should be kept at home.
:::

### Which one first?
For most people the answer is an **SSRI**. They work, people tolerate them, and they are much safer in overdose. After that, let the person choose with you.

{rows}
| If this matters | Think of | But remember |
|---|---|---|
| Heart disease, pregnancy or breastfeeding | Sertraline | Decide together with the other doctors |
| Poor sleep and poor appetite | Mirtazapine | Weight gain |
| Sexual side effects or sleepiness are a worry | Bupropion | Not in epilepsy or eating disorders: it lowers the [[seizure threshold = how easily the brain can be pushed into a fit]] |
| Pain is a big part | Duloxetine | Not in liver disease or heavy drinking |

Also ask: what helped you before? What helped your brother or mother? What can you afford every month? Doses are kept with each medicine, in [[SSRIs -> antidepressants/2.1]] and the pages after it.

### When does it start to work?
Patients are often told, "Nothing will happen for a month." Is that right?

:::widget guess
{"prompt":"In people who will respond to an antidepressant, by when does some improvement usually start to show?","min":0,"max":8,"unit":"weeks","answer":[1,2],"reveal":"Usually within the first 1 to 2 weeks; full benefit builds over several more. The old idea that 'nothing happens for a month' is a myth. If there is no improvement at all after 3 to 4 weeks at a good dose, that medicine is unlikely to work at that dose, so the plan should change.","clinician":"The fastest rate of improvement is in weeks 1 and 2. Partial improvement at week 4 can still become a full response, so continue. No improvement at all by week 3 to 4 means that the prescriber should raise the dose or switch."}
:::

This changes what you do. See the person in the first two weeks, and measure. A small early lift, such as sleeping an hour longer, is a good sign. Show it to the patient, who often cannot see it.

### How one tablet travels
A tablet of sertraline has to pass the gut and the liver before it reaches the brain. Some is lost on the way.

:::widget link
{"home":"antidepressants/0.3","kind":"journey","title":"The journey of a sertraline tablet","note":"About one day passes before the level in the blood halves, so one tablet a day is enough, and the level becomes steady after about a week."}
:::

### Rohan and the forgotten highs
Before any antidepressant, one question must be asked. See what happens with it, and without it.

:::widget decide
{"scene": "Rohan, 23, a call-centre worker in Gurugram, has had low mood, oversleeping and heavy limbs for over a month. He asks for fluoxetine 'like my friend got'. On careful questioning, he recalls a few days two years ago when he slept three hours a night, felt brilliant, talked non-stop and spent his savings on a bike. His mother says that 'it happened once more after that'. His uncle takes lithium.", "ask": "What is your plan?", "choices": [{"label": "Start fluoxetine 20 mg alone, as he requests", "verdict": "harm", "outcome": "Soon after, Rohan stops sleeping, becomes irritable and runs up debt. He is admitted with a manic episode.", "why": "Past hypomanic episodes plus a family history of bipolar disorder mean this is probably bipolar depression. An antidepressant alone can trigger mania, mixed states or rapid cycling."}, {"label": "Explain that his past highs change the picture, treat as bipolar depression (for example quetiapine, lurasidone, lamotrigine or lithium), start a mood chart and involve his mother", "verdict": "best", "outcome": "Rohan's mood steadies over the following weeks without a switch. He learns his early warning signs.", "why": "Antidepressant monotherapy is avoided in bipolar disorder. Evidence-based treatments for bipolar depression are used instead, with psychoeducation."}, {"label": "Refuse any treatment until a manic episode is seen", "verdict": "harm", "outcome": "Rohan stays depressed and stops attending.", "why": "The history already gives the answer. Waiting leaves a depressed young man untreated."}]}
:::

Bipolar depression has its own medicines, described in [[bipolar depression -> bipolar/3.2]].

:::recall
1. Name eight classes of antidepressant with an example each. || SSRI, SNRI, NaSSA, NDRI, multimodal, melatonin agonist, TCA, MAOI.
2. Which antidepressant would you pick for poor sleep and appetite? || Mirtazapine.
3. Which antidepressant avoids sexual side effects but lowers the seizure threshold? || Bupropion.
4. What does no improvement at all after a fair trial at a good dose mean? || That drug at that dose is unlikely to work: raise the dose or switch.
5. Why ask about past highs before an antidepressant? || Bipolar depression treated with an antidepressant alone can switch into mania.
:::

:::mcq
Q: A young man with depression has a past episode of a week of no sleep, grandiosity and overspending. Which plan is safest?
- Fluoxetine alone at a high dose, as he is low now
- *Treat as bipolar depression and avoid antidepressant monotherapy
- Amitriptyline alone at night, to bring back his sleep
- No treatment until he is seen manic by a doctor
> Treating it as bipolar depression without an antidepressant alone is safest, because a week of no sleep, grandiosity and overspending was a high. Fluoxetine alone or amitriptyline alone can set off mania. No treatment until he is seen manic leaves him ill and at risk.

Q: Which antidepressant is best avoided when someone has thoughts of suicide?
- Sertraline
- Mirtazapine
- *Amitriptyline
- Escitalopram
> Amitriptyline is a tricyclic: in overdose it disturbs the heart rhythm and can cause seizures and death. Sertraline, mirtazapine and escitalopram are much safer, though no overdose is harmless and every one needs hospital.
:::

## 4.3 Using antidepressants well [core][beginner]
Many treatments fail not because the medicine was wrong, but because nobody explained it. This page is about the talk before the first tablet, the dangers to know, and the way out at the end.

### What to tell every patient at the start
- **How it helps.** It is **not addictive** and does not change who you are.
- **Side effects often come first.** Nausea, loose stools, headache, restlessness or changed sleep. They usually fade in one to two weeks.
- **Take it every day**, on good days too, and do not stop suddenly.
- **Alcohol** worsens both depression and sleep.
- **When to come back, and whom to call.** Give a date and a number.

A person who has been warned about nausea says, "It's working through." A person who has not been warned says, "This tablet is poison," and stops on day three.

### Watch closely in the first weeks
:::safety Under 25, and early in treatment
In children, teenagers and adults under 25, antidepressants can slightly raise suicidal thoughts in the first weeks. Everyone needs early review, and young people sooner, usually within a week. Tell the patient and family to call **the same day** for new or stronger suicidal thoughts, great restlessness, or a sudden odd "high" with little need for sleep.
:::

This is not a reason to leave a severe depression untreated, which is the greater danger. It is a reason to see the person early.

### Ask about sex, because they will not tell you
Low desire and delayed orgasm are common with SSRIs and SNRIs, and rarely mentioned. Many people simply stop the tablets. So ask as you would about sleep: "These medicines often affect sex life. Has that happened to you?" There are answers: waiting, a lower dose, or a change of medicine. All of these go through the prescriber.

### A second pump: what SNRIs add
An SNRI blocks the noradrenaline pump as well, more so at higher doses. That can add energy and pain relief. It can also add sweating, a fast pulse and raised blood pressure, so blood pressure is checked.

:::widget link
{"home":"antidepressants/2.2","kind":"synapse","title":"Two pumps blocked","note":"Compare this with an SSRI: here a second messenger builds up too."}
:::

And why not simply give more and more? For most SSRIs the benefit levels off at ordinary doses, while side effects keep rising.

:::deeper Why more is not always better
The curve that links dose to effect has two parts. **Potency** is how much medicine is needed for an effect. **Efficacy** is how high the effect can go.

An SSRI blocks about four fifths of the serotonin pumps at an ordinary dose. Doubling the dose can block only a little more, so the curve is nearly flat there. The side effects come from the same pumps in the gut and from other receptors, and they keep growing. You can move this curve yourself in [[receptors, doses and the shape of a response -> pharmacokinetics/0.4]].
:::

### Serotonin syndrome: learn this one by heart
Too much serotonin at once is a medical emergency called [[serotonin syndrome]]. It usually follows a new combination: an SSRI with an MAOI, tramadol, linezolid (an antibiotic), pethidine, or St John's wort (a herbal remedy). It starts within hours, mostly within a day.

Look for three groups of signs:

- **Mind**: confusion, agitation.
- **Body's automatic systems**: sweating, fever, fast heart, diarrhoea.
- **Muscles**: tremor, overactive reflexes, and [[clonus = quick rhythmic jerks of a muscle when it is stretched, best seen at the ankle]]. **Clonus is the key sign.**

:::safety What to do
Stop the serotonin medicines and send the person to **emergency care now**. Do not wait for all the signs. In hospital, specialists may use cyproheptadine, which blocks serotonin. How it differs from a similar emergency caused by antipsychotics is in [[serotonin syndrome and NMS -> antidepressants/3.1]].
:::

### Five more risks, and who needs care
{rows}
| Risk | Who | What to do |
|---|---|---|
| Low sodium | Older adults; people on water tablets. Signs: confusion, falls, headache | Check sodium before and early on; test the same day if signs appear |
| Bleeding | With painkillers such as ibuprofen, aspirin or blood thinners | Avoid the mix, or add a medicine to protect the stomach |
| Heart rhythm ([[QT prolongation = a slower electrical reset of the heart, which can lead to a dangerous rhythm]]) | Citalopram and escitalopram, more at higher doses; tricyclics | ECG if there is heart disease; respect the maximum dose |
| Switch to mania | Bipolar disorder | Ask about past highs; no antidepressant alone |
| Falls | Older adults on tricyclics or mirtazapine | Lowest dose that works |

### Medicines that do not mix
- **MAOIs** and other antidepressants: never together without a specialist, and with a gap of weeks when changing. The gap is longest after fluoxetine, which leaves the body slowly. MAOIs also need a diet: old cheese and fermented foods contain [[tyramine = a substance in aged and fermented foods that can push blood pressure dangerously high with an MAOI]].
- **Fluoxetine and paroxetine** block a liver enzyme called CYP2D6. They raise levels of tricyclics, some antipsychotics and metoprolol. They also stop **tamoxifen**, a breast cancer medicine, from being switched on, so they are avoided with it.
- **Fluvoxamine** blocks CYP1A2, and raises clozapine, olanzapine, theophylline and caffeine.
- **Tramadol** with an SSRI: serotonin syndrome and seizures.

Ask every patient about **all** tablets, including painkillers bought without a prescription and herbal remedies.

:::deeper Smaller interactions
Sertraline, citalopram and escitalopram have fewer interactions than the others. Omeprazole, a stomach medicine, blocks CYP2C19 and can raise citalopram and escitalopram. Lithium with an SSRI is a common and useful combination, but it can rarely cause serotonin toxicity, so it is watched. Why enzymes differ between people is explained in [[genes and pharmacogenomics -> depression/6.3]].
:::

### Pregnancy and breastfeeding
A pregnant woman with depression faces two risks, from the medicine and from the illness. Untreated depression can mean poor eating, no check-ups, and suicide. So "stop everything" is not safe advice.

- She must not stop suddenly on her own. She needs an early talk with her doctor.
- **Sertraline** is often preferred. **Paroxetine** is avoided in the first three months because of concern about the baby's heart.
- SSRIs late in pregnancy carry a small risk that the newborn is jittery for some days. There is also a very small risk of a lung circulation problem, persistent pulmonary hypertension.
- Sertraline and paroxetine pass least into breast milk.

The decision is made with the woman, her obstetrician and a psychiatrist.

### How long to continue
Your patient says, "I'm well now, can I stop?" What do you answer?

:::widget guess
{"prompt":"After a first depressive episode has fully remitted, for how many months should the antidepressant usually continue at the same dose?","min":0,"max":24,"unit":"months","answer":[6,12],"reveal":"At least 6 months, and often up to a year, after full remission. People with recurrent episodes (two or more, or residual symptoms, or high risk) often continue for 2 years or longer, sometimes for many years.","clinician":"After a single episode, guidelines ask for at least 6 to 9 months after remission; for people at high risk of another episode, at least 2 years. Stopping in the first months of treatment very often brings the symptoms back."}
:::

Explain it with a plaster cast. The pain in a broken arm goes long before the bone is strong. If you cut the cast off on the first good day, the arm breaks again.

### Stopping slowly
Stopping suddenly can bring unpleasant symptoms within days. This is the [[discontinuation syndrome]].

:::mnemonic FINISH
**F**lu-like feelings, **I**nsomnia, **N**ausea, **I**mbalance (dizziness), **S**ensory disturbances ("electric shocks", "brain zaps"), **H**yperarousal (anxiety, irritability).
:::

It is worst with **paroxetine and venlafaxine**, which leave the body fast, and least with **fluoxetine**, which leaves slowly.

:::widget link
{"home":"antidepressants/3.2","kind":"curve","title":"The level after the last tablet","note":"Here fluoxetine is stopped. The level drifts down over weeks. With paroxetine the same fall takes days.","with":{"halfLife":216,"every":24,"plan":"stop","title":"Fluoxetine after the last tablet","caption":"The level falls slowly, so the brain has time to adapt."}}
:::

So the dose is lowered in steps over weeks or months, and **the last steps are the smallest**. At low doses even a small cut frees many pumps at once.

### Discontinuation or relapse?
The two are easily confused, and the mistake keeps people on tablets for years.

{compare}
| Clue | Discontinuation | Relapse |
|---|---|---|
| When | Within days | After weeks or months |
| What | Dizziness, "zaps", nausea | Low mood, lost interest |
| On restarting | Settles in a few days | Takes weeks to lift |

If symptoms are hard to bear, the prescriber goes back to the last dose and then comes down more slowly.

:::recall
1. Expand FINISH. || Flu-like, insomnia, nausea, imbalance, sensory disturbances, hyperarousal.
2. Which antidepressants cause the worst discontinuation symptoms, and the least? || Paroxetine and venlafaxine; fluoxetine.
3. Give the three groups of serotonin syndrome signs. || Mental (confusion, agitation), autonomic (sweating, fever, fast heart), neuromuscular (clonus, overactive reflexes).
4. Which SSRIs carry a dose-related QT risk? || Citalopram and escitalopram.
5. Why avoid fluoxetine or paroxetine with tamoxifen? || CYP2D6 inhibition reduces tamoxifen's activation.
:::

:::mcq
Q: A 72-year-old woman started on sertraline becomes confused and falls. The first test to check is:
- Serum lithium
- *Serum sodium
- EEG
- Serum calcium
> Serum sodium comes first, because SSRIs can lower it, most of all in older adults, and confusion with falls is the typical picture. Serum lithium matters only if she takes lithium. EEG looks at seizures and calcium at other illnesses; they may follow later.

Q: A man on escitalopram is prescribed tramadol for back pain. Two days later he is agitated, sweating, with clonus and a fever. Most likely:
- Neuroleptic malignant syndrome
- *Serotonin syndrome
- Discontinuation syndrome
- Anxiety attack
> Serotonin syndrome fits: two medicines that raise serotonin, then agitation, sweating, fever and clonus. Neuroleptic malignant syndrome follows antipsychotics and brings stiffness, not clonus. Discontinuation syndrome follows stopping a medicine. An anxiety attack does not cause fever or clonus.
:::

## 4.4 Psychological therapies [core][beginner]
Medicines are one half of step 3. The other half is talk that follows a method. For mild to moderate depression, talking therapies work about as well as medicines. For moderate to severe depression, both together work best. And what a person learns in therapy can protect them after it ends.

### One method for each thing that keeps depression going
Look back at the wheel of thoughts, withdrawal and rumination. Each therapy pushes on a different place.

{rows}
| Therapy | What it changes | Usual length |
|---|---|---|
| Cognitive behavioural therapy (CBT) | Harsh thoughts and the beliefs under them | About 12 to 20 sessions |
| Behavioural activation (BA) | Withdrawal | Fewer sessions; trained non-specialists can give it |
| Interpersonal therapy (IPT) | Trouble in relationships and roles | About 12 to 16 sessions |
| Problem-solving therapy | Being stuck with real problems | Brief |
| Mindfulness-based cognitive therapy (MBCT) | Being carried away by thoughts | A group course; prevents relapse after 3 or more episodes |
| Psychodynamic therapy | Patterns repeated since early relationships | Brief or long |

### CBT: testing a thought
CBT does not teach people to "think positive". It teaches them to treat a thought as a guess, and to check it. Meena, 61, is sure that nobody cares about her. Find the errors, weigh the evidence, and see the balanced thought.

:::widget thoughtrecord
{"situation": "Meena's daughter-in-law forgot to call on Meena's birthday.", "thought": "Nobody in this family cares about me. I have always been a burden to everyone.", "emotion": "sad", "traps": [{"label": "Overgeneralising", "right": true, "why": "One missed call becomes 'nobody' and 'always'."}, {"label": "Mental filter", "right": true, "why": "She sees the missed call and filters out the other calls and gifts she received."}, {"label": "Catastrophising", "why": "She is not predicting a disaster."}, {"label": "Should statements", "why": "There is no rule about how things must be."}], "forEvidence": ["Her daughter-in-law did not call.", "She has felt lonely since moving to the city."], "againstEvidence": ["Her son and grandson called in the morning and brought sweets.", "Her daughter-in-law is working night shifts this month.", "Her grandson asks for her help with homework every evening."], "balanced": "I am hurt that she did not call, and I can tell her so. My son and grandson clearly care. Feeling like a burden is a symptom of my depression, not a fact."}
:::

Talking is only half of it. In a [[behavioural experiment = a small planned test of whether a gloomy prediction comes true]] the person tries the thought out in life: "I predict that nobody will reply if I message three friends." Then they send the messages and count.

### Behavioural activation: act first
The person says, "I'll go for a walk when I feel better." Behavioural activation turns this round: "Walk ten minutes tomorrow at seven, and write down your mood before and after."

1. Keep a diary of activities and mood for a week.
2. Find what lifts the mood a little, and what the person values.
3. Plan small steps with a day and a time.
4. Look for what is being avoided, and make the first step smaller.
5. Review, and build up.

"Small" is the whole art. For someone who stays in bed, the step may be to sit on the balcony with tea.

### Interpersonal therapy: mood and people
[[Interpersonal therapy = a time-limited therapy that links low mood to problems with people and roles]] looks for the place where life with others hurts. It works on one of four areas:

- **Grief**: a death that has not been mourned.
- **Role disputes**: a lasting quarrel, for example with a mother-in-law.
- **Role transitions**: a change such as marriage, migration, a baby or retirement.
- **Interpersonal deficits**: few or poor relationships over a long time.

In practice you ask, "What was happening with the people around you when this began?" The full method is in [[interpersonal psychotherapy -> therapies/2.4]].

### Which therapy is this?
Listen to one sentence from each session. Is it testing a thought, planning an action, or working on a relationship?

:::widget sort
{"prompt": "Which therapy is this session most like?", "buckets": ["CBT", "Behavioural activation", "Interpersonal therapy"], "items": [{"text": "'What's the evidence for and against the thought that you're a failure?'", "bucket": 0}, {"text": "'Let's plan two small things you used to enjoy for tomorrow, and rate your mood after.'", "bucket": 1}, {"text": "'Your low mood started when you moved cities for marriage. Let's look at this role change.'", "bucket": 2}, {"text": "'Let's test the prediction that your friends will ignore you if you message them.'", "bucket": 0, "why": "A behavioural experiment tests a belief: classic CBT."}, {"text": "'You've been avoiding the gym. What's the smallest first step?'", "bucket": 1}, {"text": "'You and your mother-in-law keep clashing over the same issue. Let's map that dispute.'", "bucket": 2}]}
:::

### Good therapy without a specialist
India has far too few psychologists for everyone who needs therapy. Several programmes have shown another way: teach a clear, simple therapy to people from the community, and supervise them well.

- The **Healthy Activity Program**, developed by Sangath in Goa, trains lay counsellors to give behavioural activation in primary care. In a large trial more people recovered from moderately severe to severe depression, at low cost.
- The **Thinking Healthy Programme**, from Pakistan, lets community health workers help depressed mothers with a CBT-based method. It has been adapted in India.
- The **Friendship Bench**, from Zimbabwe, uses trained grandmothers on park benches to give problem-solving therapy.

This is called [[task-sharing = training people who are not specialists to give a clear treatment under supervision]]. It does not mean that anyone may do therapy. It works because of training, a manual, supervision, and a clear way to refer people at risk.

:::recall
1. Name the four problem areas of IPT. || Grief, role disputes, role transitions, interpersonal deficits.
2. What is the core idea of behavioural activation? || Act first, mood follows; schedule rewarding activity and reduce avoidance.
3. Who benefits most from MBCT? || People with three or more past episodes, to prevent relapse.
4. What is the Healthy Activity Program? || A behavioural activation programme delivered by lay counsellors in primary care, developed by Sangath in Goa.
:::

:::mcq
Q: A new mother in a village is depressed after childbirth. There is no psychologist nearby. Which approach has the best evidence?
- Wait until a psychiatrist visits the district hospital
- *A CBT-based programme delivered by trained community health workers
- High-dose tricyclic, started by the nearest chemist
- Advice to rest only, with the baby cared for by others
> A CBT-based programme given by trained community health workers fits, as the Thinking Healthy Programme showed. Waiting until a psychiatrist visits leaves mother and baby without help. A high-dose tricyclic is unsafe and not needed first. Advice to rest only makes withdrawal worse.
:::

## 4.5 When the first treatment fails, and ECT [core][beginner]
Not everyone gets well on the first try. If you expect this and plan for it, a failed first treatment is a step. If you do not, it feels to the patient like proof that nothing will ever help.

### How often does it happen?
:::widget guess
{"prompt":"Out of every 100 people starting their first antidepressant, about how many do not respond to it?","min":0,"max":100,"step":5,"unit":"in 100","answer":[25,40],"reveal":"About a third. That is why a clear plan for 'what next' matters from day one. The large STAR*D study showed that each further step helps some more people, but with smaller gains, and no single next step clearly beat the others.","clinician":"In the STAR*D study, fewer people recovered at each further step, and later analysis of the same data suggests that the total first reported was too hopeful. No single way of switching or adding was clearly better than the others."}
:::

So on day one, say: "If this one does not suit you, we have several others. We will find out within weeks."

### Before you change anything
Most "failures" are something else. Go through these two steps first.

1. **Optimise.** Was the dose high enough, taken every day, for long enough? Ask kindly: "Many people miss some tablets. How many did you miss last week?"
2. **Recheck.** Is it bipolar disorder? Psychosis? Alcohol? Thyroid? Is violence or debt still going on? A tablet cannot treat a beating.

Only when both are clear does the medicine itself count as failed.

:::widget flow
{"title": "When the first treatment fails", "layout": "chain", "nodes": [{"id": "a", "label": "Optimise", "detail": "A therapeutic dose, taken every day, for a fair trial. Many 'failures' are really low doses or missed tablets."}, {"id": "b", "label": "Recheck", "detail": "Is it bipolar? Psychotic? Alcohol? Thyroid? Ongoing abuse or debt? A personality factor?"}, {"id": "c", "label": "Switch", "detail": "To another SSRI, or another class: an SNRI, mirtazapine, bupropion or vortioxetine."}, {"id": "d", "label": "Augment", "detail": "Add lithium, an atypical antipsychotic such as aripiprazole or quetiapine, or thyroid hormone."}, {"id": "e", "label": "Combine", "detail": "Two antidepressants with different actions, such as an SSRI with mirtazapine."}, {"id": "f", "label": "Treatment-resistant care", "detail": "After at least two adequate trials: ECT, esketamine where available, rTMS, specialist combinations."}], "caption": "Keep the psychological therapy going at every step. No single next step has been shown to beat the others."}
:::

### Switch, add or combine
- **Switch** when there was no benefit at all, or bad side effects: to another SSRI or to another class.
- [[Augment = add a second medicine that is not itself an antidepressant, to strengthen the first]] when there was some benefit you do not want to lose: with lithium, with an antipsychotic such as aripiprazole or quetiapine, or with thyroid hormone (T3).
- **Combine** two antidepressants that work differently, for example an SSRI with mirtazapine.

Each has its price. Lithium needs blood tests and may lower suicide. Aripiprazole can cause [[akathisia = a tormenting inner restlessness, with an urge to keep moving]], which itself raises distress and suicide risk, so ask about it. Quetiapine brings sleepiness and weight. Doses and checks are in [[treatment-resistant depression -> antidepressants/5.5]].

Through all of this, **keep the therapy going**.

### Why a small dose of an antipsychotic can help
Aripiprazole is given here not for psychosis but for mood. It is a [[partial agonist = a medicine that switches a receptor on, but only partly]] at dopamine receptors. Where dopamine is low it raises the signal a little; where it is high it calms it.

:::widget link
{"home":"brain/5.1","kind":"receptor","title":"The D2 receptor","note":"Switch between full agonist, partial agonist and blocker, and watch the signal. The partial agonist settles in the middle."}
:::

Psychotic depression is different. There the antipsychotic is a main treatment, together with an antidepressant, or the person has ECT.

### Treatment-resistant depression
:::define Treatment-resistant depression
Depression that has not responded to **at least two** adequate antidepressant trials. Adequate means a good enough dose, for long enough, really taken.
:::

It is a poor name, because it sounds as if the patient resists. Say, "The usual medicines have not been enough, so we go to the next group." That group holds ECT, magnetic stimulation (rTMS), esketamine nasal spray where it is available, and specialist combinations. Esketamine is explained in [[fast-acting treatments -> depression/5.3]].

### ECT: what it is, and whom it helps
ECT is among the most effective treatments for severe depression, and among the most feared, because of old films. In modern ECT the person is asleep under a short anaesthetic. A muscle relaxant, **succinylcholine**, keeps the body almost still. A brief current then causes a controlled seizure in the brain, aiming for about 25 seconds or more on the [[EEG = a recording of the brain's electrical activity]].

Think of it first when waiting is dangerous:

- Severe depression with psychosis.
- Strong intent to die by suicide.
- Refusing food and fluids.
- Catatonia or stupor.

Also when several treatments have failed, when ECT helped before, and in severe depression in pregnancy when medicines are risky.

### One session, step by step
A usual course is 2 or 3 sessions a week, 6 to 12 in all. Some people begin to improve after only a few.

:::widget flow
{"title": "One ECT session, step by step", "layout": "chain", "nodes": [{"id": "a", "label": "Consent and checks", "detail": "Informed consent (or the legal process if capacity is lacking), fasting, a physical check, and any medicines that raise seizure threshold reviewed."}, {"id": "b", "label": "Anaesthesia", "detail": "A short general anaesthetic: the person is fully asleep."}, {"id": "c", "label": "Muscle relaxant", "detail": "Succinylcholine relaxes the muscles so the body hardly moves. Oxygen is given."}, {"id": "d", "label": "Brief stimulus", "detail": "A short electrical pulse through electrodes, placed on both sides or on the right side only."}, {"id": "e", "label": "Controlled seizure", "detail": "A seizure of about 25 seconds or more on the EEG. Heart and oxygen are monitored throughout."}, {"id": "f", "label": "Recovery", "detail": "Waking within minutes; some confusion and headache for a while. The next session is usually two or three days later."}], "caption": "The Mental Healthcare Act 2017 forbids ECT without anaesthesia and a muscle relaxant."}
:::

### Where the electrodes go
**Bilateral** ECT, with an electrode on each side, works fastest and most strongly, but disturbs memory more. **Right unilateral** ECT, on one side at a higher dose, disturbs memory less.

:::widget brainslicer
{"title":"Where ECT electrodes and the rTMS coil go","start":"ect","caption":"Compare bitemporal, bifrontal and right unilateral ECT, then the rTMS coil. Which placement would you choose for a frail 70-year-old worried about memory, and what dose does it need?"}
:::

### Side effects, risks and the law
- **Common**: headache, muscle aches and confusion for a short while.
- **Memory**: people lose memories from around the time of treatment. Most of this recovers, but some gaps can stay. Say so before consent.
- **No absolute contraindications.** The main relative ones are raised pressure inside the skull, a recent heart attack or stroke, and a high anaesthetic risk.
- **Afterwards**: relapse is common unless medicines or spaced-out ECT continue.

:::safety Indian law on ECT
The Mental Healthcare Act 2017 **prohibits ECT without a muscle relaxant and anaesthesia**. For a minor, ECT is allowed only with the guardian's informed consent **and** prior permission of the Mental Health Review Board.
:::

### Explaining ECT to a family
:::sounds In plain words
"ECT today is not like the old films. Your mother will be fully asleep, and a medicine relaxes her muscles so her body hardly moves. A small current causes a brief, controlled seizure in the brain for less than a minute. Most people wake within minutes, a little confused for a while. She may forget some things from these weeks. It is one of the most effective treatments we have for depression as severe as hers."
:::

Then ask what they have heard about it. The fear you do not hear is the one that makes them leave.

### Magnets and other stimulation
{rows}
| Method | What it is | Where it stands |
|---|---|---|
| [[rTMS = repeated magnetic pulses given through a coil on the scalp, while the person is awake]] | A coil over the **left dorsolateral prefrontal cortex**, the planning area behind the left forehead; daily sessions | Used when medicines have not helped; scalp pain, headache; seizures are rare |
| tDCS | A weak current through pads on the scalp | Mostly research, some clinical use |
| Vagus nerve stimulation | An implanted device | Long-lasting resistant depression, in specialist centres |
| Deep brain stimulation | Electrodes inside the brain | Research only |

:::widget link
{"figure":"tms","title":"How rTMS is given","note":"No anaesthetic, no planned seizure. The person sits in a chair, awake, and can go home alone."}
:::

:::recall
1. List the six steps when the first treatment fails. || Optimise, recheck, switch, augment, combine, treat as TRD.
2. Define treatment-resistant depression. || Failure of at least 2 adequate antidepressant trials.
3. Give five indications for ECT. || Psychotic depression, high suicide risk, refusing food and fluids, catatonia, treatment resistance (also pregnancy, past response).
4. Which muscle relaxant is used in ECT, and what seizure length is aimed for? || Succinylcholine; about 25 seconds or more.
5. Where is the rTMS coil placed for depression? || Left dorsolateral prefrontal cortex.
:::

:::mcq
Q: A 70-year-old has stopped eating and drinking, believes her intestines have rotted, and is losing weight fast. The most appropriate treatment is:
- Wait for an SSRI to work, with fluids by mouth if she agrees
- *ECT, given life-threatening refusal and psychotic features
- A benzodiazepine only, so that she is calm enough to eat
- Psychotherapy only, aimed at her belief about her intestines
> ECT is right, because refusing food and fluids is a danger to life and she has psychotic features. Waiting for an SSRI to work takes weeks she does not have. A benzodiazepine only calms and does not treat this. Psychotherapy only cannot reach someone this ill.

Q: Compared with bilateral ECT, right unilateral ECT:
- Works faster in severe illness
- *Has fewer memory side effects
- Needs no anaesthesia at all
- Is banned in older adults
> Fewer memory side effects is the advantage of right unilateral ECT. It does not work faster; bilateral does. It needs anaesthesia like all ECT. It is not banned in older adults, who are often helped by it.
:::

## 4.6 Course and prognosis [core][beginner]
"Will I get well? Will it come back?" Every patient asks this, aloud or not. You can answer honestly and still give hope.

### How long, and how often
- An episode without treatment lasts about **6 to 13 months**. Most treated episodes last about **3 months**.
- Depression tends to **come back**. About half of people have another episode after the first, and the risk rises with every episode.
- Persistent depressive disorder often lasts for years, and about a quarter never recover fully.

Say it like this: "Most people get well, and treatment makes it much quicker. It can return, so we will learn your early signs and make a plan, as people do with asthma."

### Almost well is not well
[[Residual symptoms = symptoms that stay after most of an episode has gone, such as poor sleep or tiredness]] are among the strongest warnings that depression will return. The patient is back at work and says, "I'm okay." But she still sleeps badly and has not laughed for a month. That is the moment when treatment is often stopped, and the wrong moment.

So the aim is **full remission**, not improvement. Read this line with that in mind.

:::widget moodline
{"prompt": "Read Sushma's mood over five years. What does the line tell you about planning her treatment?", "series": [0, -2.6, -2.8, -1.2, -1, -1.1, -2.7, -2.9, -1.3, -1.1, -2.8, -1.2], "labels": ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5"], "options": ["She recovers fully each time; stop treatment after each episode", "Recurrent episodes with incomplete recovery in between; treat to full remission and continue long term", "This is bipolar disorder", "This is normal mood variation"], "answer": 1, "why": "Each episode is followed by a partial lift that never reaches her usual self, then another drop. Residual symptoms drive relapse. Aim for full remission, consider longer-term medicine and relapse-prevention therapy such as MBCT. No highs, so not bipolar."}
:::

### What makes the outlook better or worse
{lists}
| Better outlook | Worse outlook |
|---|---|
| Mild episode, no psychosis | Severe or psychotic episode |
| Full recovery between episodes | Residual symptoms |
| Good support, stable family | Poor support, lasting stress |
| Good functioning before | Early start, long course |
| Few episodes so far | Many episodes; anxiety, substance use or personality disorder as well |

Some of these can be changed. Support, alcohol, lasting stress and residual symptoms all belong in the plan.

### Why each episode may make the next one easier
The first episode often follows a great loss. The fifth may follow nothing at all. One explanation is the [[kindling hypothesis]]: each episode leaves the stress system easier to set off, like a path worn deeper into grass each time someone walks on it.

:::widget link
{"home":"bipolar/2.2","kind":"flow","title":"Kindling: how each episode eases the next","note":"The idea was first used for epilepsy, then for bipolar disorder. In depression it fits many people but not all, and the evidence is mixed."}
:::

### A life chart shows the pattern
Draw a line of the person's mood over the years, and write life events beside it. This is a [[life chart = a drawing of mood episodes over the years, with life events marked]]. In the picture, look for three things: full recovery after the first episode, only partial recovery after the second, and a third with no clear trigger.

:::widget figure
{"id": "life-chart-depression"}
:::

### Preventing the next one
After repeated episodes, the talk turns from "getting well" to "staying well".

1. Continue the medicine long enough: 2 years or more when the risk is high.
2. Offer a therapy that prevents relapse, such as [[mindfulness-based cognitive therapy -> therapies/3.3]] or CBT.
3. Write down the person's own early signs. "I stop answering my sister's calls."
4. Agree who will notice, and what they will do in the first week.
5. Ask about suicide again whenever symptoms return.

:::recall
1. How long does an untreated episode last, and a treated one? || About 6 to 13 months; about 3 months.
2. What is the single strongest predictor of relapse after an episode? || Residual symptoms (incomplete remission).
3. Name four good and four poor prognostic factors. || See the table.
:::

:::mcq
Q: Which feature predicts a WORSE course of depression?
- Acute onset with a clear stressor
- Good social support from family and friends
- *Residual symptoms after the episode improves
- A first episode with full recovery
> Residual symptoms after the episode predict relapse most strongly. An acute onset with a clear stressor, good social support, and a first episode with full recovery all point to a better course.
:::

## 4.7 Level check · Beginner [beginner]
Twelve or more right out of fifteen (80%) opens the Advanced level.

:::mcq
Q: Criterion A of a major depressive episode requires:
- Three of nine symptoms, present on most days for one month
- *Five of nine, including depressed mood or loss of interest
- Depressed mood alone, if it is there every day for two weeks
- Five of nine, any combination, as long as they are present
> Five of nine, with depressed mood or loss of interest among them. Three of nine is too few. Depressed mood alone is one symptom. Five of nine in any combination misses the rule about the two core symptoms.

Q: Which finding in the history converts a depressive diagnosis to bipolar disorder?
- A family history of depression
- *A past hypomanic episode
- Atypical features alone
- Anxiety
> A past hypomanic episode makes it a bipolar disorder. A family history of depression, atypical features alone, and anxiety do not change the diagnosis, though atypical features should make you ask about highs.

Q: Mood reactivity, hypersomnia, weight gain and leaden paralysis describe:
- Melancholic features
- *Atypical features
- Catatonia
- Seasonal pattern
> Atypical features fit, with mood reactivity as the core sign. Melancholic features bring early waking, weight loss and no lift. Catatonia is about movement and speech. A seasonal pattern is about the time of year.

Q: "With mixed features" in a depressive episode means:
- Anxiety and depression together, both on most days
- *Three or more manic or hypomanic symptoms on most days
- Psychotic and non-psychotic symptoms in one episode
- Mood swings within a day, worse in the morning
> Three or more manic or hypomanic symptoms on most days is the rule, and a warning of bipolar disorder. Anxiety and depression together is anxious distress. Psychotic symptoms have their own label. Mood swings within a day do not count.

Q: Persistent depressive disorder in an adult requires depressed mood more days than not for at least:
- 6 months
- 1 year
- *2 years
- 5 years
> Two years is the rule for adults. One year is for children and teenagers. 6 months is too short, and 5 years is more than is needed.

Q: Grief differs from depression mainly because in grief:
- *Pain comes in waves and self-esteem is kept
- Self-esteem collapses and guilt is wide
- Anhedonia is pervasive and never lifts
- Psychosis is common and lasts for months
> In grief, pain comes in waves and self-esteem is kept. Collapsed self-esteem and anhedonia that is always there point to depression. Psychosis is not common in grief.

Q: In the MSE of a depressed man, "long pauses before answering" belongs under:
- Thought
- *Speech
- Perception
- Cognition
> Speech is right: a long pause is increased reaction time, a sign of slowing. Thought is about content and flow of ideas, perception about the senses, and cognition about attention and memory.

Q: Before diagnosing depression in a woman with weight gain, cold intolerance and dry skin, check:
- Lithium level
- *Thyroid function
- EEG
- Urine drug screen only
> Thyroid function, because weight gain, cold intolerance and dry skin suggest hypothyroidism, which imitates depression. A lithium level is only for people on lithium. An EEG looks for seizures. A urine drug screen only would miss the thyroid.

Q: The strongest single risk factor for suicide is:
- Female sex, at any age
- *A previous suicide attempt
- Living in a large city
- Being a student in a hostel
> A previous suicide attempt is the strongest single factor, so ask about it every time. Female sex goes with more attempts but fewer deaths. Living in a city and being a student are not strong factors alone.

Q: In a 5 Ps formulation, nightly drinking that worsens mood is a:
- Predisposing factor
- Precipitating factor
- *Perpetuating factor
- Protective factor
> A perpetuating factor, because the drinking keeps the depression going and is a target for treatment. Predisposing factors came long before, precipitating factors started it, and protective factors help.

Q: A moderate first episode with no risk is best treated with:
- ECT, twice a week for six weeks
- *An SSRI plus a psychological therapy
- A benzodiazepine for six months
- Lithium alone, with blood tests
> An SSRI plus a psychological therapy is step 3. ECT is for severe or dangerous illness. A benzodiazepine does not treat depression and can cause dependence. Lithium alone is not a first treatment.

Q: If there is no improvement at all after a fair trial of an antidepressant at a good dose, you should:
- Continue unchanged for a year, since the medicine may still work
- *Recheck diagnosis and adherence, then raise the dose or switch
- Stop all treatment, since medicine clearly does not suit the person
- Add a benzodiazepine long term, to be taken with the antidepressant
> Recheck diagnosis and adherence, then raise the dose or switch. Continuing unchanged for a year wastes time. Stopping all treatment abandons the person. A long-term benzodiazepine brings dependence, not recovery.

Q: Clonus, fever, sweating and agitation after adding tramadol to an SSRI suggest:
- Neuroleptic malignant syndrome
- *Serotonin syndrome
- Discontinuation symptoms
- Lithium toxicity
> Serotonin syndrome, and clonus is the key sign. Neuroleptic malignant syndrome follows antipsychotics and causes stiffness. Discontinuation symptoms follow stopping. Lithium toxicity needs lithium.

Q: Treatment-resistant depression usually means failure of:
- One week of treatment at a low dose
- *At least two adequate antidepressant trials
- Psychotherapy alone, after a few sessions
- Any single medicine, at any dose
> At least two adequate antidepressant trials, with enough dose and time. One week of treatment proves nothing. Failure of psychotherapy alone, or of any single medicine, does not meet the usual meaning.

Q: The main relative contraindication to ECT is:
- Pregnancy at any stage
- Old age, above 70 years
- *Raised intracranial pressure
- Psychotic depression
> Raised intracranial pressure, because the seizure raises it further. Pregnancy and old age are not barriers, and psychotic depression is one of the best reasons to give ECT.
:::

# Part V · Advanced: mechanisms

## 5.1 Inside the synapse: receptor-level pharmacology [core][advanced]
You know that an SSRI blocks the serotonin pump, that side effects come first, and that benefit comes later. Now you will see why. Once you know which [[receptor = a protein on a cell that a messenger or medicine fits into and switches on or off]] a medicine touches, you can predict most of what it will do to a patient.

### Refresh the picture
Name the parts before you read on. If any of them is new, go back to [[the synapse -> antidepressants/0.2]].

:::widget figure
{"id": "synapse", "quiz": true}
:::

Two words are used all the time from here. An [[agonist = a substance that switches a receptor on]] turns a receptor on. An [[antagonist = a substance that sits on a receptor and blocks it]] keeps it from being turned on.

### Why an SSRI takes time
Serotonin cells have their bodies in the [[raphe nuclei = small groups of serotonin cells in the brainstem]] and their endings far away in the cortex. The delay comes from what happens at the cell body.

1. The SSRI blocks the pump, called **SERT**, within hours. Serotonin rises first around the **cell body**.
2. There it meets [[autoreceptors = receptors by which a cell senses its own messenger and slows itself down]] of the **5HT1A** type. They work as a brake, so the cell fires **less**. At the far endings the net gain is small.
3. Over days to weeks these autoreceptors become less sensitive and fewer. The brake wears off, and firing and release climb.
4. Receiving cells adapt too, for example with fewer 5HT2A receptors. Genes are read differently, and more **BDNF** is made.

:::widget link
{"home":"brain/5.1","kind":"flow","title":"Why an SSRI takes time: the autoreceptor story","note":"Side effects use the fast steps. Benefit needs the slow ones. That gap is what you explain to a patient in the first week."}
:::

### Taking the brake off by hand
If the 5HT1A brake causes the delay, a medicine that blocks this brake should remove it. Has that been tried, and did it work? Think before you open this.

:::widget reveal
{"prompt": "Why might adding pindolol (a beta-blocker that also blocks 5HT1A autoreceptors) to an SSRI speed up response, at least in theory?", "answer": "Blocking the 5HT1A autoreceptor removes the brake on raphe firing straight away, instead of waiting for it to desensitise. Studies were mixed, partly because standard pindolol doses may not occupy enough autoreceptors, but the idea shows how the delay is thought to work. Vilazodone and vortioxetine were designed with 5HT1A activity partly for this reason."}
:::

:::deeper How sure are we of this story?
The autoreceptor changes are well shown in animals and fit the timing.

Yet some improvement is already visible in the first two weeks, sooner than the simple story allows. A second idea adds to it: within hours, an antidepressant makes people notice positive faces and words a little more. Mood would then follow slowly, as life is seen in a less gloomy light and new learning builds up. Both may be true. Neither proves that depression begins with too little serotonin.
:::

### Why side effects come first
Serotonin rises everywhere at once, and it also reaches receptors that have nothing to do with mood.

- **5HT3** in the gut and brainstem: nausea, vomiting, loose stools.
- **5HT2C**: early anxiety and restlessness.
- **5HT2A**: poor sleep, and part of the sexual side effects. Serotonin also holds dopamine back, which adds to these.

Most of these fade as the receptors become less sensitive. Sexual side effects often do not fade, which is why you go on asking about them.

### Where the pathways run
Whether an effect is wanted or not depends on where in the brain the messenger rises. Tap each area, and link it to a symptom.

:::widget brainmap
{"title": "Where the monoamine pathways run", "focus": ["brainstem", "prefrontal", "hippocampus", "basal-ganglia", "hypothalamus"], "notes": {"brainstem": "The raphe nuclei (serotonin) and locus coeruleus (noradrenaline) sit here and send fibres across the whole brain. The SSRI story begins with raphe autoreceptors.", "prefrontal": "Receives serotonin, noradrenaline and dopamine. Few dopamine transporters here, so NET also clears dopamine; blocking NET raises prefrontal dopamine.", "hippocampus": "Serotonin and noradrenaline support neurogenesis and plasticity here; chronic stress and cortisol work against them.", "basal-ganglia": "The ventral striatum (nucleus accumbens) receives dopamine from the ventral tegmental area. Blunted reward responses here fit anhedonia.", "hypothalamus": "Serotonin and noradrenaline tune sleep, appetite and the HPA axis, the body symptoms of depression."}, "caption": "Antidepressant side effects and benefits both depend on which pathway a drug touches."}
:::

One detail here is worth learning. In the prefrontal cortex there are few dopamine pumps. The **noradrenaline pump (NET)** clears dopamine there as well. So a medicine that blocks NET raises **both** messengers in that area.

### Receptors of the newer medicines
Read each row as a small prediction: this receptor, so that effect.

{rows}
| Medicine | Key actions | What follows |
|---|---|---|
| SNRIs | Block SERT and NET; venlafaxine blocks NET only at higher doses | Energy, pain relief through pathways down the spinal cord; sweating, higher blood pressure, fast pulse |
| Mirtazapine | Blocks **alpha-2**, the brake on noradrenaline and serotonin release; blocks 5HT2A, 5HT2C and 5HT3; strongly blocks histamine **H1** | Better sleep and appetite, weight gain; little nausea (5HT3); few sexual effects (5HT2A) |
| Bupropion | Weakly blocks NET and the dopamine pump (DAT) | Activating; no sexual side effects; seizure risk rises with dose |
| Trazodone | Strongly blocks 5HT2A; weak on SERT; blocks H1 and alpha-1 | Low dose for sleep, high dose for depression; dizziness on standing |
| Vortioxetine | Blocks SERT; agonist at 5HT1A; partial agonist at 5HT1B; blocks 5HT1D, 5HT3 and 5HT7 | Possible help with thinking; nausea still common |
| Agomelatine | Agonist at melatonin MT1 and MT2; blocks 5HT2C, which raises dopamine and noradrenaline at the front | Helps the body clock; few sexual effects; liver tests needed |

:::safety Trazodone and priapism
Trazodone can rarely cause [[priapism = a painful erection that does not go away]]. After four hours it can cause lasting damage. Tell male patients before they start: go to an emergency department at once.
:::

### Tricyclics: one medicine, many receptors
A tricyclic blocks the same two pumps as an SNRI. Then it blocks a good deal more.

- **H1** (histamine): sleepy, hungry, weight gain.
- **M1** (muscarinic, for the messenger acetylcholine): dry mouth, constipation, blurred vision, trouble passing urine, confusion.
- **Alpha-1**: dizziness on standing, falls.
- **Sodium channels in the heart and brain**: in overdose, blocked conduction, dangerous rhythms and seizures.

Which block causes which effect?

:::widget sort
{"prompt": "A tricyclic blocks several unwanted receptors. Which block causes each side effect?", "buckets": ["Histamine H1 block", "Muscarinic M1 block", "Alpha-1 block"], "items": [{"text": "Daytime sleepiness", "bucket": 0}, {"text": "Weight gain", "bucket": 0}, {"text": "Dry mouth", "bucket": 1}, {"text": "Constipation", "bucket": 1}, {"text": "Blurred vision and urinary retention", "bucket": 1}, {"text": "Dizziness on standing up", "bucket": 2}, {"text": "Confusion in an older adult", "bucket": 1, "why": "Anticholinergic load is a common cause of delirium in the elderly."}, {"text": "Falls from low blood pressure", "bucket": 2}]}
:::

The first three also explain why a tricyclic is a poor choice for a frail older person. The fourth explains why an overdose is always an emergency, even if the person looks well.

:::widget link
{"figure":"tca-synapse","title":"A tricyclic at the synapse","note":"Two pumps blocked, as with an SNRI. The trouble comes from the other receptors on the list."}
:::

### MAOIs: stopping the clean-up enzyme
Inside the nerve ending the enzyme [[monoamine oxidase = the enzyme that breaks down serotonin, noradrenaline and dopamine, MAO for short]] clears away spare messengers. MAOIs stop it, so all three build up.

The same enzyme, MAO-A, also guards the gut. It destroys **tyramine** from aged cheese, cured meat and fermented food. When it is blocked, tyramine gets into the blood and drives noradrenaline out of nerve endings.

:::safety The cheese reaction
Sudden severe headache, pounding heart and very high blood pressure after a meal, in a person on an MAOI, is an emergency. Moclobemide is reversible, so it lets go of the enzyme when tyramine arrives and needs fewer food limits.
:::

### From receptor to choice
Now turn it round. Start from the patient, and find the receptor you want to touch or to leave alone.

{rows}
| The patient's problem | What the receptors suggest |
|---|---|
| Cannot sleep or eat | H1 and 5HT2 blockers: mirtazapine, or low-dose trazodone at night |
| Tired, sleepy, worried about sex life | Bupropion, alone or added to an SSRI |
| Pain | An SNRI such as duloxetine, or a low-dose tricyclic |
| Older, with falls or poor memory | Avoid strong M1, H1 and alpha-1 blockers |
| Sexual side effects on an SSRI | Lower dose; change to mirtazapine, bupropion, vortioxetine or agomelatine; sildenafil can help erections |

This is reasoning, not a prescription. The person's past response, other illnesses and wishes still decide. The fuller profiles are in [[binding profiles -> antidepressants/5.1]].

:::recall
1. Why does SSRI benefit lag behind SERT blockade? || 5HT1A autoreceptors first brake raphe firing, then desensitise over time; downstream adaptations follow.
2. Which receptor causes early SSRI nausea? || 5HT3.
3. Why does NET inhibition raise dopamine in the prefrontal cortex? || There are few dopamine transporters there, so NET clears dopamine too.
4. Give mirtazapine's four key receptor actions. || Alpha-2 antagonism; 5HT2A, 5HT2C, 5HT3 antagonism; H1 antagonism.
5. Why are tricyclics cardiotoxic in overdose? || Sodium channel blockade.
:::

:::mcq
Q: Why does mirtazapine cause little nausea compared with an SSRI?
- It does not raise serotonin
- *It blocks 5HT3 receptors
- It is given at night
- It blocks the serotonin pump
> Blocking 5HT3 receptors is the reason, since these receptors cause serotonin's nausea. It does raise serotonin, by lifting the alpha-2 brake. Being given at night does not remove nausea. Blocking the serotonin pump is what an SSRI does.

Q: A man on phenelzine eats aged cheese at a wedding and develops a severe headache and very high blood pressure. The mechanism is:
- Serotonin syndrome from too much serotonin in the blood
- *Tyramine is not broken down in the gut, releasing noradrenaline
- Anticholinergic toxicity from the medicine and the heat
- Lithium toxicity from too little water and too much salt
> Tyramine was not broken down in the gut and released noradrenaline, which raised the blood pressure. Serotonin syndrome brings clonus and fever after a second serotonin medicine. Anticholinergic toxicity brings dry skin and confusion. Lithium toxicity brings tremor and unsteadiness, and he takes no lithium.
:::

## 5.2 Circuits, stress and plasticity [core][advanced]
Receptors are where medicines act. Symptoms come from something larger: groups of brain areas that work together. A stressed body can weaken them, and treatment can strengthen them again.

### Two kinds of brake on cortisol
You met the chain from CRH to ACTH to cortisol in [[the biology at a glance -> depression/2.1]]. How does the brain know when to stop? It reads cortisol with two kinds of receptor.

- [[Mineralocorticoid receptors = receptors that bind cortisol very easily and set the resting level]] bind cortisol tightly. They are busy even at rest and keep the basic tone.
- [[Glucocorticoid receptors = receptors that bind cortisol only when there is a lot of it, and then switch the system off]] bind it loosely. They fill only when cortisol is high, and they do most of the braking, in the hippocampus, hypothalamus and pituitary.

In many people with severe, melancholic or psychotic depression, this second brake is weak.

### Testing the brake
[[Dexamethasone = a strong man-made form of cortisol]] should fool the brain into thinking there is plenty of cortisol, so the body stops making its own. This is the **dexamethasone suppression test**. In many severely depressed people, cortisol does **not** fall.

Why is it not used to diagnose depression? Because many people with depression have a normal result, and people with other illnesses or simple weight loss may have an abnormal one. It remains a research tool.

:::widget stress
{"title": "The stress system in depression", "caption": "In many people with melancholic depression the last step is the problem: cortisol stays high and the brake fails, so dexamethasone does not suppress cortisol as it should. Lasting high cortisol is linked to reduced BDNF and a smaller hippocampus, and many of these changes reverse with recovery."}
:::

### How early hurt can last
Early neglect or abuse can set the stress system for life. Part of this happens through [[epigenetic changes = chemical tags on genes that change how strongly they are read, without changing the genes]]. One such tag can sit on the gene for the glucocorticoid receptor, so that fewer brakes are made.

This joins biology and life story. "What happened to you" becomes part of "how your body answers stress today". It is a tendency, not a fate. Safe relationships and treatment also change the brain.

### From stress to lost connections, and back
Three words carry this part. **BDNF** is the growth substance. **TrkB** is the receptor it acts on. [[Dendritic spines = tiny bumps on nerve cell branches where most connections are made]] are the places where cells connect. Follow what stress does to them, and what treatment does.

:::widget flow
{"title": "The neurotrophic story, from stress to repair", "layout": "chain", "nodes": [{"id": "a", "label": "Chronic stress", "detail": "Long-running cortisol and excess glutamate signalling."}, {"id": "b", "label": "BDNF falls", "detail": "Less brain-derived neurotrophic factor acting on TrkB receptors."}, {"id": "c", "label": "Spines and dendrites shrink", "detail": "Fewer synaptic spines in the prefrontal cortex and hippocampus; less neurogenesis in the hippocampus."}, {"id": "d", "label": "Circuits weaken", "detail": "Prefrontal control over the amygdala and reward circuits loosens. Rumination and negative bias grow."}, {"id": "e", "label": "Treatments raise BDNF", "detail": "Antidepressants slowly, ECT and exercise over a course, ketamine within hours via mTOR."}, {"id": "f", "label": "Spines regrow", "detail": "Connections are rebuilt, and new learning (for example in therapy) can take hold."}], "caption": "This model links stress, slow antidepressant action and fast-acting treatments in one line. It is supported mainly by animal and post-mortem work, with indirect human evidence."}
:::

:::widget link
{"figure":"hippocampus","title":"Where new nerve cells may form","note":"Look for the dentate gyrus. In animals, long stress slows the birth of new cells here, and antidepressants bring it back. How much this happens in adult humans is still argued.","with":{"focus":["dg"]}}
:::

### Five circuits and their symptoms
A [[circuit = a set of brain areas that work together on one job]] links the scan to the symptom.

{rows}
| Circuit | In depression | What the person feels |
|---|---|---|
| Reward: [[ventral striatum = a deep area that responds to rewards and to hoping for them]], with dopamine from the ventral tegmental area (VTA) | Weak response, even to the hope of reward | No joy, no drive |
| Threat: amygdala | Too strong for sad or angry faces | Anxiety, a gloomy bias |
| Control: dorsolateral prefrontal cortex | Underactive | Cannot concentrate or stop a thought |
| Subgenual cingulate, also called area 25 | Overactive | Sadness, turning inwards |
| [[Default mode network = areas that are active when we rest and think about ourselves]] | Connected too tightly | Rumination |

### The same circuits on the brain
Put the five circuits in their places. As you tap, say for each area: too active or too quiet, and which symptom follows. Remember that some people with severe depression show none of these changes.

:::widget link
{"home":"depression/2.1","kind":"brainmap","title":"The circuits on the brain","note":"The same map with the advanced notes: which part is too active, which is too quiet, and where each treatment aims.","with":{"title":"Circuits of depression","focus":["prefrontal","amygdala","basal-ganglia","hippocampus","thalamus"],"notes":{"prefrontal":"Dorsolateral part: underactive control, the target of rTMS. Subgenual part (area 25): overactive, the target of deep brain stimulation trials.","amygdala":"Responds too strongly to negative faces and words. This bias can shift within hours of a first antidepressant dose, before mood changes.","basal-ganglia":"Ventral striatum: a weak response to reward and to the hope of it, the circuit of anhedonia.","hippocampus":"Smaller on average with long or repeated episodes. Linked to memory complaints and to the cortisol brake.","thalamus":"A relay in the loops between cortex and deeper areas. Findings vary between studies."},"caption":"These are averages of groups, with small effects. No scan can yet diagnose depression in one person."}}
:::

### Aiming treatment at a circuit
If a circuit is wrong, can we correct it directly? rTMS tries this from outside, on the left dorsolateral prefrontal cortex.

:::widget link
{"figure":"prefrontal","title":"The two prefrontal targets","note":"Compare the depth. The dorsolateral part lies near the skull, where a coil can reach. Area 25 lies deep in the middle, where only an electrode can.","with":{"focus":["sgacc","dlpfc"]}}
:::

### Deep brain stimulation: a lesson in evidence
Deep brain stimulation, with electrodes placed inside the brain, went for area 25. The first small studies had no comparison group, and the results looked wonderful. Then came the controlled trials. What would you expect, and why?

:::widget reveal
{"prompt": "Deep brain stimulation trials targeted area 25 because it was overactive in depression and normalised with recovery. Why did later large trials disappoint, and what is being tried now?", "answer": "Early open studies looked dramatic, but larger controlled trials did not separate clearly from sham stimulation in the planned time. Possible reasons: wrong patients, imprecise targeting, and too short a blinded phase. Newer work uses each person's own brain-wiring scans (tractography) to place electrodes, and 'closed-loop' devices that stimulate only when a mood-related brain signal appears. It is still experimental."}
:::

### Sleep and the body clock
Early, plentiful REM sleep is thought to come from a weaker monoamine brake on the cells that start REM. Most SSRIs, SNRIs, tricyclics and MAOIs reduce REM. But mirtazapine and bupropion hardly do, and still work. So lowering REM is not **how** antidepressants help.

Stranger still, staying awake for **one night** lifts mood within a day in about half of people with depression. After the next sleep, most sink again. [[Triple chronotherapy = one night awake, then earlier bedtimes and bright morning light, to hold the gain]] tries to keep the benefit. Bright light alone helps winter depression, and perhaps other depression too. The clock itself is explained in [[stress, sleep and the body clock -> brain/4.1]].

:::safety Not a home remedy
Lost sleep can set off mania in a person with bipolar disorder. It is done only under supervision, after asking about past highs.
:::


:::recall
1. What does the dexamethasone suppression test show in many severely depressed people? || Cortisol fails to fall: weak HPA negative feedback.
2. What is TrkB? || The receptor for BDNF.
3. Which circuit is linked to anhedonia? || The reward circuit: ventral striatum and dopamine from the VTA.
4. What happens to mood after one night of sleep deprivation, and then after recovery sleep? || Often lifts within a day, then usually relapses.
:::

:::mcq
Q: Rumination in depression is most linked to overconnectivity of which network?
- The motor network
- *The default mode network
- The visual network
- The cerebellar network
> The default mode network is active when we think about ourselves, so tight links there fit rumination. The motor network moves the body, the visual network handles sight, and the cerebellar network mainly tunes movement and timing.
:::

## 5.3 Fast-acting treatments: ketamine, esketamine and neurosteroids [core][advanced]
For sixty years every antidepressant worked through monoamines and took weeks. Then an old anaesthetic lifted mood within hours. That changed what people thought possible, and it also brought new risks.

### Ketamine and the glutamate burst
[[Glutamate = the brain's main "go" messenger]] is the most common messenger in the brain. One of its receptors is **NMDA**, and ketamine blocks it. How can blocking a "go" receptor help?

The leading idea has six steps. Ketamine blocks NMDA receptors mostly on [[interneurons = small nerve cells that calm their neighbours]]. The calming cells go quiet. The main cells are then free, and release a **burst of glutamate**. This acts on another receptor, **AMPA**. BDNF is released, and a growth switch in the cell called **mTOR** turns on. New spines grow within hours.

:::widget link
{"home":"antidepressants/5.4","kind":"flow","title":"Ketamine: from a blocked channel to new synapses","note":"In step one, ask which cell is being blocked. If the block fell mostly on the main cells, the effect would be the opposite."}
:::

This is a leading model, not the only one. Others point to the substances ketamine turns into, or to NMDA receptors that are active at rest.

:::widget link
{"figure":"nmda-receptor","title":"The NMDA receptor","note":"Ketamine sits inside the channel itself, so it blocks only channels that have opened."}
:::

### How fast, and for how long?
:::widget guess
{"prompt": "After a single intravenous ketamine infusion for depression, when does improvement typically begin?", "min": 0, "max": 72, "unit": "hours", "answer": [2, 24], "reveal": "Within hours, often by the next day. That speed is why ketamine changed thinking about depression. The catch: the effect usually fades within days, so repeated doses are needed, raising questions about safety, dependence and cost.", "clinician": "Typical research dose is 0.5 mg/kg intravenously over 40 minutes. Effects appear within hours and peak around 24 hours. Esketamine nasal spray is dosed in the clinic (commonly 56 or 84 mg), with at least 2 hours of observation for dissociation, sedation and raised blood pressure."}
:::

So there are two honest sentences for a patient. "It can help within a day, and it may also ease suicidal thoughts." And: "From a single dose, the benefit usually fades within days." The hard part is keeping people well, not lifting them once.

### Esketamine: what is approved
Ketamine is a mix of two mirror-image forms. **Esketamine** is one of them, the S-form, given as a nasal spray. In the US it was approved in three steps.

{rows}
| Year | Approved for |
|---|---|
| 2019 | Treatment-resistant depression, together with an oral antidepressant |
| 2020 | Major depression with acute suicidal thoughts or behaviour, together with an oral antidepressant |
| 2025 | Treatment-resistant depression, on its own |

The 2020 approval was for depressive symptoms. It has **not** been shown that esketamine prevents suicide. Approval and availability elsewhere, India included, differ and change, so check the present position.

### Why the nose, and why two hours?
Swallowed ketamine is mostly broken down by the liver before it reaches the brain. Compare the two routes.

:::widget journey
{"drug": "esketamine", "target": "NMDA glutamate receptors, especially on inhibitory interneurons in the prefrontal cortex", "routes": ["nasal", "iv"], "notes": {"nose": "Esketamine is sprayed into each nostril in a certified clinic. It skips the gut and much of the liver's first pass, which is why a nasal dose works at all: swallowed ketamine is heavily broken down by the liver.", "vein": "Research and off-label ketamine is given as a slow intravenous infusion over about 40 minutes.", "blood": "Levels peak within minutes to an hour. Dissociation and a rise in blood pressure track the peak, so the person is observed for at least two hours.", "out": "Cleared by liver enzymes to norketamine and other metabolites, some of which may add to the antidepressant effect."}, "caption": "Switch between the nasal and intravenous routes. Fast entry explains the fast effect, and also why monitoring after each dose is essential."}
:::

:::safety Risks, and why it is given in a clinic
- [[Dissociation = feeling cut off from one's body or surroundings, as if in a dream]], sleepiness and a rise in blood pressure, highest in the first hour or so. The person is watched for **at least two hours** and does not drive until the next day.
- Misuse and dependence.
- Damage to the bladder with heavy, repeated use.
:::

### Ishaan and the lozenges
Private centres now sell "ketamine therapy" for use at home. What do you say to a patient who has lost hope in ordinary treatment?

:::widget decide
{"scene": "Ishaan, 35, has treatment-resistant depression after three adequate trials. He has read about 'ketamine therapy' at a private wellness centre in Mumbai that offers home-use lozenges and a package of six sessions.", "ask": "What do you advise?", "choices": [{"label": "Tell him ketamine is a party drug and dangerous, end of discussion", "verdict": "ok", "outcome": "He goes to the centre anyway without telling you.", "why": "His concern is real and the evidence for ketamine in TRD is real. Dismissing it loses the chance to guide him safely."}, {"label": "Discuss the evidence honestly: rapid but often short-lived benefit; risks of dissociation, blood pressure rise and misuse; that it should be given under medical monitoring, not at home; and compare it with other TRD options such as ECT, lithium augmentation, rTMS or esketamine where legally available", "verdict": "best", "outcome": "Ishaan chooses lithium augmentation first and agrees to talk again before trying any ketamine-based treatment.", "why": "Informed choice, safety and the full menu of options. Unsupervised home use removes the monitoring that makes it safer."}, {"label": "Encourage the home lozenges because they are convenient", "verdict": "harm", "outcome": "He takes extra doses on bad days and becomes dependent.", "why": "Unmonitored, unregulated ketamine raises the risk of misuse and harm."}]}
:::

### Neurosteroids: calm after birth
[[Neurosteroids = steroid substances that act directly on receptors in the brain]] tell a different story. **Allopregnanolone** is one the body makes itself. It rises in pregnancy and falls sharply after birth. In some women the brain seems not to adjust to this fall.

It strengthens the effect of [[GABA = the brain's main calming messenger]] at the GABA-A receptor, as a [[positive allosteric modulator = a substance that does not switch a receptor on by itself but makes the natural messenger work better]]. Benzodiazepines do this only at receptors inside the synapse. Neurosteroids also reach receptors **outside** it, which give a steady background calm.

- **Brexanolone**, given by vein over 60 hours in hospital, was approved in the US in 2019 for postpartum depression.
- **Zuranolone**, a capsule, followed in August 2023. In the US it may now be given from **age 15**. For general major depression it was **not** approved.

### A two-week course
How long must zuranolone be taken?

:::widget guess
{"prompt": "Zuranolone for postpartum depression is taken once daily for a short fixed course. How many days?", "min": 1, "max": 60, "unit": "days", "answer": [14, 14], "reveal": "Fourteen days, taken in the evening with food. Improvement was seen within days in trials. It carries a boxed warning about impaired driving.", "clinician": "US label: 50 mg once daily in the evening with fat-containing food for 14 days. Boxed warning: do not drive or use machinery for at least 12 hours after each dose. Side effects include sleepiness, dizziness and confusion. Use in breastfeeding needs individual discussion. Check current approvals in your country."}
:::

Compare this with an SSRI, taken for many months. A short course is attractive for a new mother. But she must not drive for at least 12 hours after a dose, and she may be too drowsy to look after a baby alone at night. So plan who will help. Feeding is discussed with her doctor.

### Two other newcomers
- **Dextromethorphan with bupropion** (US, 2022). Dextromethorphan blocks NMDA receptors and acts on sigma-1 receptors. Alone it is broken down too fast. Bupropion blocks the enzyme CYP2D6, so its level holds. In trials it worked sooner than expected of an ordinary antidepressant.
- **Gepirone** (US, 2023). A 5HT1A agonist, with fewer sexual side effects.

Each is one more choice, not a cure. How new treatments earn their place is the subject of [[how a new treatment becomes real -> frontiers/1.1]].

:::recall
1. Describe the glutamate burst model of ketamine. || NMDA block on inhibitory interneurons, glutamate burst, AMPA activation, BDNF, mTOR, rapid spine growth.
2. Give the three US approvals of esketamine in order. || TRD with an oral antidepressant (2019); MDD with acute suicidality (2020); monotherapy for TRD (2025).
3. How do neurosteroids differ from benzodiazepines at GABA-A receptors? || They also act on extrasynaptic, benzodiazepine-insensitive receptors.
4. What is zuranolone approved for, and what is its main warning? || Postpartum depression; impaired driving.
:::

:::mcq
Q: Ketamine's rapid antidepressant effect is thought to begin with blockade of:
- SERT, the serotonin pump
- Dopamine D2 receptors
- *NMDA glutamate receptors
- MAO-A, the enzyme
> NMDA glutamate receptors are blocked first, and the glutamate burst follows. SERT is the target of SSRIs, dopamine D2 receptors of antipsychotics, and MAO-A of MAOIs.

Q: Which statement about zuranolone is TRUE as of late 2026?
- *It is FDA-approved for postpartum depression as a short oral course
- It is approved worldwide for all depression, at any age
- It is an SSRI that is taken only after childbirth
- It is given by 60-hour infusion in a hospital
> It is FDA-approved for postpartum depression as a short oral course. It is not approved worldwide for all depression. It is a neurosteroid and not an SSRI. The 60-hour infusion is brexanolone.
:::

# Part VI · Advanced: research frontiers

## 6.1 Psychedelics: claims and evidence [core][advanced]
Ketamine showed that fast change is possible. Now patients ask about mushrooms. They have read that these "cure" depression. Your task is to know what has been shown, what is hoped, and what is dangerous.

### How they act
**Classic psychedelics** are psilocybin (from certain mushrooms), LSD and DMT. They are agonists at the **5HT2A** receptor. For some hours the usual patterns of brain activity break up. One model says that fixed beliefs loosen, among them "I am worthless". In animals, spines grow quickly.

**MDMA** is different. It makes nerve cells pour out serotonin and noradrenaline by running the pumps backwards, and the bonding hormone oxytocin rises. It has been studied mostly for post-traumatic stress disorder, not for depression.

### Psilocybin: where the evidence stands
As of late 2026, **no classic psychedelic is approved by the US FDA**.

For treatment-resistant depression, one company has gone furthest. In a large mid-stage trial, a single 25 mg dose with psychological support beat a tiny 1 mg dose at three weeks, but not clearly at twelve. Suicidal thoughts, behaviour or self-harm were reported **in every dose group**, a signal that must be watched. The company then reported that two large final-stage trials met their main goals. The FDA accepted the application in December 2026 and must decide by July 2027.

"Met its main goal" is not the same as "cures". Ask how large the difference was, how long it lasted, and who was left out.

### MDMA, Australia and India
- **MDMA with therapy for PTSD**: in August 2024 the FDA declined to approve it and asked for one more final-stage trial. It was sent in again in August 2026, with no decision yet.
- **Australia**: since July 2023, specially authorised psychiatrists may prescribe psilocybin for treatment-resistant depression and MDMA for PTSD.
- **India**: both are controlled under the [[NDPS Act = the Indian law that controls narcotic and psychotropic substances]], with no approved medical use. Possessing them is a crime.

### The ladder of evidence
A treatment climbs from stories to small open studies, then to controlled trials, then to large trials, then to approval. Hype lives on the two lowest rungs.

:::widget link
{"home":"bipolar/5.1","kind":"layers","title":"How strong is the evidence? A ladder","note":"Place psilocybin on it yourself: large trials reported, approval not yet reached."}
:::

### Why these trials are hard to judge
- **Blinding fails.** [[Blinding = keeping people from knowing which treatment they received]] hardly works, since a person who sees the walls breathe knows. Those who got the tiny dose are disappointed, which makes the real dose look better.
- **Expectation.** People who join such trials often hope strongly for a change.
- **Therapy is mixed in.** The dose comes with hours of support. Which part helped?
- **Selected people.** Those with psychosis or bipolar disorder, in themselves or often in the family, are kept out. So results do not apply to them.

These problems are taken apart in [[reading the evidence -> frontiers/1.2]].

### Tara and the mushroom retreat
:::safety Who is in most danger
A person with psychosis or bipolar disorder, or with a close relative who has either, can be pushed into psychosis or mania. Fear, raised blood pressure, and abuse by a guide while the person cannot protect themselves are further dangers.
:::

:::widget decide
{"scene": "Tara, 30, a designer in Goa with recurrent depression, tells you she has booked a 'mushroom ceremony' retreat next month. 'Studies say it cures depression,' she says. Her aunt has bipolar disorder.", "ask": "What is your best response?", "choices": [{"label": "Agree; the research is very positive, so she should go", "verdict": "harm", "outcome": "At the retreat she has a frightening experience, does not sleep for days, and becomes manic.", "why": "Trials exclude people with a family history of bipolar disorder for this reason. Retreat settings are unregulated, doses vary, and the substance is illegal in India."}, {"label": "Explain honestly: promising trials in tightly controlled settings, not approved, illegal in India; her family history raises the risk of mania or psychosis; and offer to review her current treatment and evidence-based options", "verdict": "best", "outcome": "Tara cancels and asks about a therapy she has not tried, and about joining a regulated clinical trial in future if one becomes available to her.", "why": "Respect her hope, give accurate evidence and specific risks, and keep her in care."}, {"label": "Refuse to discuss it and say you'll stop seeing her if she goes", "verdict": "ok", "outcome": "She goes anyway and stops attending.", "why": "Ultimatums push people away from care when they most need accurate advice."}]}
:::

:::recall
1. What receptor do classic psychedelics act on? || 5HT2A, as agonists.
2. What did the FDA decide on MDMA-assisted therapy in August 2024? || A complete response letter declining approval and requesting another phase 3 trial.
3. Is any classic psychedelic FDA-approved as of late 2026? || No; the FDA accepted a psilocybin application in December 2026 and must decide by July 2027.
4. Give three reasons psychedelic trial results are hard to judge. || Failed blinding, expectancy and hype, therapy confound (and selected participants).
:::

:::mcq
Q: Which statement about psychedelic medicine is accurate as of late 2026?
- Psilocybin is FDA-approved for depression that resists treatment
- MDMA is FDA-approved for PTSD when given along with therapy
- *No classic psychedelic is FDA-approved; psilocybin for TRD is under review
- Psychedelics are legal medicines in India if a psychiatrist prescribes
> No classic psychedelic is FDA-approved, and psilocybin for treatment-resistant depression is under review. MDMA for PTSD was declined in 2024. Psychedelics are not legal medicines in India; they are controlled under the NDPS Act.
:::

## 6.2 Inflammation, metabolism and GLP-1 medicines [core][advanced]
When you have a fever you lie down, eat little, see nobody and enjoy nothing. That looks very like depression. Could the body's defence system be part of the illness in some people?

### Sickness behaviour
Being withdrawn during an infection is called [[sickness behaviour = the tiredness, withdrawal and loss of interest that come with an infection]]. It saves energy for healing. It is caused by [[cytokines = messenger substances of the immune system]], such as IL-6 and TNF-alpha, which reach the brain.

A natural experiment showed how strong this is. People with hepatitis C were once treated with a cytokine, interferon-alpha. A large share of them became depressed, many without any history of depression.

### Who has inflammation?
About **a quarter** of people with depression have low-grade inflammation, for example a blood level of [[CRP = C-reactive protein, a blood marker that rises with inflammation]] above 3 mg/L. It is commoner with obesity, a hard childhood, or depression that does not respond to treatment.

So three quarters do not have it. "Depression is an inflammatory disease" is wrong as a general statement. "Inflammation plays a part in some people" is right.

### From cytokine to low mood
Serotonin is made from [[tryptophan = a building block from food, used to make serotonin]]. Cytokines switch on an enzyme, **IDO**, which sends tryptophan down another road, the [[kynurenine pathway = the chemical route that breaks down tryptophan into other substances instead of serotonin]]. At its end stands quinolinic acid, which overstimulates NMDA receptors. Cytokines also weaken dopamine in the reward circuit, which fits tiredness and lost joy.

:::widget link
{"home":"frontiers/3.1","kind":"flow","title":"From inflammation to mood","note":"Notice that the path ends at the same NMDA receptor that ketamine blocks."}
:::

### Does treating inflammation help?
Infliximab, which blocks TNF-alpha, did **not** help people with depression as a whole. Looking closer, those with a **high CRP** seemed to benefit. Trials of celecoxib, minocycline and omega-3 have mixed results.

So anti-inflammatory treatment is **not** standard care for depression. The research question is whether a blood test could one day pick out the people it would help.

:::trap A subgroup found afterwards is a clue, not a proof
If you search the data for a group that did well, you will often find one by chance. A new trial must choose that group **before** it starts.
:::

### Weight, sugar and the gut
Depression with atypical features often comes together with obesity and [[insulin resistance = when the body stops responding well to insulin, so blood sugar rises]]. Each can feed the other. So measure weight, waist and sugar, and make movement a real part of treatment.

The gut's bacteria also differ on average in depression. But low mood changes what people eat, so which came first is unclear. Trials of probiotics are small and mixed.

:::widget link
{"figure":"gut-brain","title":"How the gut and brain talk","note":"There are several routes: nerves, hormones, immune messengers. A route that exists does not prove that a treatment works."}
:::

### GLP-1 medicines and mood
[[GLP-1 medicines = medicines for diabetes and weight that copy a gut hormone and lower appetite]], such as semaglutide, liraglutide and tirzepatide, also act in brain areas for reward and appetite.

**Are they a danger?** After reports of suicidal thoughts, US and European regulators looked closely. In 2024 both found **no evidence that the medicines cause them**. In January 2026 the FDA asked for the suicide warning to be removed from the weight-loss products.

**Do they help mood?** Most large studies are neutral or suggest less depression; at least one found more. All these studies only observe. People who get these medicines differ from people who do not, so cause cannot be read from them.

**In practice**: they are not antidepressants. Ask about mood when one is started, as with any big change. See [[GLP-1 medicines and mental health -> frontiers/2.4]].

### Sort the claims
Patients will bring you all of these. Which are approved in the US, which are promising, and which are uncertain?

:::widget sort
{"prompt": "Evidence status as of late 2026: place each treatment for depression.", "buckets": ["Approved for a depression use (US)", "Promising, not approved", "Uncertain or mixed"], "items": [{"text": "Esketamine nasal spray for treatment-resistant depression", "bucket": 0}, {"text": "Zuranolone for postpartum depression", "bucket": 0}, {"text": "Psilocybin with psychological support for TRD", "bucket": 1, "why": "Positive phase 3 results reported; the FDA accepted the application in December 2026."}, {"text": "Semaglutide as a treatment for depression", "bucket": 2, "why": "Observational data only, pointing in different directions."}, {"text": "Anti-inflammatory drugs for everyone with depression", "bucket": 2, "why": "Benefit seems limited to a high-inflammation subgroup, if any."}, {"text": "Accelerated, scan-guided rTMS for TRD", "bucket": 0, "why": "An accelerated, connectivity-targeted protocol received US clearance in 2022 as a device."}, {"text": "Probiotics for depression", "bucket": 2}, {"text": "Dextromethorphan with bupropion", "bucket": 0}]}
:::

:::recall
1. Roughly what share of depressed people have low-grade inflammation? || About a quarter (CRP above 3 mg/L).
2. Describe the kynurenine pathway link. || Cytokines push tryptophan via IDO to kynurenine and quinolinic acid instead of serotonin.
3. Who benefited from infliximab in depression trials? || Only the subgroup with high CRP.
4. What did US and EU regulators conclude about GLP-1 drugs and suicidality in 2024? || No evidence of a causal link.
:::

:::mcq
Q: Which statement about GLP-1 agonists and mood is best supported in late 2026?
- They are approved antidepressants for people who also have obesity
- They clearly cause suicide, and regulators have asked for their withdrawal
- *Evidence is observational and mixed; regulators found no causal link with suicidality
- They have no brain effects, because they act only on the gut and pancreas
> The evidence is observational and mixed, and regulators found no causal link with suicidality. They are not approved antidepressants. It is wrong that they clearly cause suicide. They do have brain effects, on appetite and reward.
:::

## 6.3 Genes and pharmacogenomics [core][advanced]
Two questions about genes come up in clinic. "Did I inherit this?" And, "Can a gene test find my medicine?" The answers are different, and both are more modest than the advertisements.

### What the genetics shows
- **Twins.** Heritability of major depression is about **35 to 40%**, lower than in bipolar disorder or schizophrenia. It describes a population. It does not mean that 40% of your illness is genes.
- **Measured variants.** Common variants, added together, explain under 10%. The gap between the two numbers is called [[missing heritability = the part of inherited risk that measured gene variants do not yet explain]].
- **Whole-genome studies.** With hundreds of thousands of people with depression, they have found **hundreds of variants**, each with a tiny effect. Many lie in genes for synapses and for nerve cell growth.

:::widget layers
{"title": "How much do genes tell us? From strongest to weakest", "shape": "stack", "layers": [{"label": "Twin heritability", "detail": "About 35 to 40 percent of variation in risk, across a population, not in any one person."}, {"label": "SNP heritability", "detail": "Common variants measured on chips explain less, under 10 percent: the 'missing heritability'."}, {"label": "GWAS loci", "detail": "Hundreds of risk variants, each with a tiny effect, many in synapse and neurodevelopment genes."}, {"label": "Polygenic risk score", "detail": "Adds the variants up. Useful for research groups, too weak for an individual."}, {"label": "Predicting one patient", "detail": "Not possible today. No gene test can diagnose depression or tell you who will get it."}], "caption": "Read top to bottom: each step moves from populations towards the person, and the predictive power drops at every step."}
:::

### Why famous single genes failed
For years one story was in every book: people with a short form of the serotonin transporter gene became depressed after stress, and others did not. In very large samples, this **did not hold up**. Nor did most other such [[candidate genes = genes chosen for study because they seemed likely to matter]].

The early studies were small, and small studies find false patterns easily. So when you hear "the gene for" anything in psychiatry, be careful. The general lesson is in [[the replication crisis -> social/3.6]].

A [[polygenic risk score = one number that adds up the tiny effects of very many gene variants]] is better science, but still too weak to diagnose or predict anything for one person.

### Genes that change how a medicine is handled
Here genes are of more use. [[Pharmacogenomics = the study of how genes change a person's response to medicines]] looks mainly at liver enzymes. If your enzyme is slow, a normal dose builds up. If it is very fast, the medicine is gone before it works. These enzymes are explained from the beginning in [[metabolism and the CYP family -> pharmacokinetics/1.3]].

{rows}
| Gene | Medicines | What it can mean |
|---|---|---|
| **CYP2D6** | Paroxetine, fluvoxamine, vortioxetine, tricyclics, many antipsychotics | Very fast: may have no effect. Slow: more side effects |
| **CYP2C19** | Citalopram, escitalopram, sertraline, amitriptyline | Slow: lower dose or another medicine. Very fast: perhaps another medicine |
| **HLA-B*15:02** (an immune gene) | Carbamazepine; also oxcarbazepine and phenytoin | Danger of a severe skin reaction |

Slow forms of CYP2C19 are commoner in South and East Asian people than in Europeans, so this matters in India.

:::safety Carbamazepine and the skin
People who carry **HLA-B*15:02** can develop [[Stevens-Johnson syndrome = a rare, life-threatening reaction in which skin and mouth blister and peel]]. About 2 to 4% of Indians carry it on average, more in some groups. Test before starting where possible. Any rash, fever or mouth sores in the first weeks: stop the medicine and go to hospital the same day.
:::

### Does testing help patients?
Expert groups publish advice on doses for each gene result. Yet in trials, choosing medicines by a gene test improved recovery only **a little**, if at all.

That makes sense. The test shows how the **body handles the medicine**. It says nothing about whether this person's **depression** will respond. It can help after several failures or bad side effects. It is not a routine first step.

What would you tell someone who wants to pay for one?

:::widget decide
{"scene": "Mr Desai, 50, a businessman, asks for a 'DNA test' that his friend paid ₹25,000 for, which 'tells you the perfect antidepressant'. This is his first episode, moderate in severity, and he has never taken an antidepressant.", "ask": "How do you respond?", "choices": [{"label": "Order the test and wait for the result before any treatment", "verdict": "ok", "outcome": "Treatment is delayed. The report says most SSRIs are 'use as directed'.", "why": "The test does not pick a 'perfect' drug, and waiting delays care. It is more useful after repeated failures or side effects."}, {"label": "Explain that the test can show how his body processes some medicines but cannot predict the right drug, that benefit in trials is small, and start an evidence-based first treatment now; keep testing as an option if two medicines fail or cause marked side effects", "verdict": "best", "outcome": "He starts sertraline and therapy, and improves. He keeps the money.", "why": "Honest about limits, no delay, and a clear place for testing if it becomes useful."}, {"label": "Tell him gene tests are fraud", "verdict": "harm", "outcome": "He loses trust and goes to the friend's private lab and clinic.", "why": "The science of drug metabolism is real; overstatement in either direction misleads."}]}
:::

:::recall
1. What is the twin heritability of major depression? || About 35 to 40%.
2. Why should candidate gene stories be treated with caution? || Most did not replicate in large studies.
3. Which enzyme handles citalopram, escitalopram and sertraline? || CYP2C19.
4. What is HLA-B*15:02 linked to, and in whom should you think of it? || Carbamazepine-induced Stevens-Johnson syndrome; people of South and East Asian ancestry, including Indians.
:::

:::mcq
Q: Which statement about pharmacogenomic testing in depression is most accurate?
- It identifies the single best antidepressant, so every patient should have it first
- *It shows how some drugs are metabolised; trial benefit is small, so it is used selectively
- It diagnoses depression by finding the genes that cause it, before symptoms appear
- It is useless in all cases, because genes have no effect on how drugs are broken down
> It shows how some drugs are metabolised, and because the benefit in trials is small, it is used selectively. It does not identify the single best antidepressant, and it does not diagnose depression. It is not useless in all cases, since it can help after repeated failures or side effects.
:::

## 6.4 Beyond DSM: RDoC, HiTOP and computational psychiatry [core][advanced]
You have learned the DSM criteria with care. Now learn where they are weak. A good clinician can use a tool well and still see its limits.

### What is wrong with nine symptoms and a line
- **Two people with the same diagnosis can be very different.** Five of nine symptoms can be chosen in many ways. Two people with MDD may share only one symptom.
- **Overlap is normal.** Many people with depression also meet criteria for an anxiety disorder. If these were truly separate illnesses, that should be rare.
- **The line is drawn by agreement.** Depressive symptoms spread smoothly through the population. Nature has no gap at "five".

:::widget link
{"home":"statistics/2.1","kind":"curve","title":"A smooth curve and a cut-off","note":"Imagine that this is the number of depressive symptoms in a whole city. Wherever you place the line, the people just on either side of it are almost alike."}
:::

Two frameworks try to do better, from opposite ends.

### RDoC: start from functions
[[RDoC = Research Domain Criteria, a US research framework that studies functions of mind and brain across diagnoses]] was begun around 2010 by the US National Institute of Mental Health. It is for **research**, not for diagnosing patients. It asks, "Which function is disturbed?" There are six domains:

1. **Negative valence**: fear, threat, loss.
2. **Positive valence**: reward, wanting, learning from reward.
3. **Cognitive systems**: attention, memory, control.
4. **Social processes**: attachment, understanding others.
5. **Arousal and regulatory systems**: sleep, energy, body clock.
6. **Sensorimotor systems**: movement.

Each is studied at many levels, from genes to circuits to what the person reports. Depression in this language is a weak reward system, a strong response to loss, and disturbed sleep and arousal.

### HiTOP: start from symptoms
[[HiTOP = Hierarchical Taxonomy of Psychopathology, a map of mental illness built from how symptoms group together]] gathers symptoms from very large samples and lets statistics show which go together. The result is a tree.

At the top is a general tendency to mental illness, called **p**. Below it are broad [[spectra = wide families of related symptoms]]: internalising, thought disorder, disinhibited externalising, antagonistic externalising, detachment and somatoform. Depression sits in **internalising**, in a branch called **distress**, together with generalised anxiety and PTSD. Next to it is **fear**, with panic and phobias.

:::widget link
{"home":"frontiers/3.3","kind":"layers","title":"The HiTOP hierarchy","note":"Follow the branch from the general factor down to low mood. Generalised anxiety leaves it only at the very end, which is why the two so often come together."}
:::

### Which framework is speaking?
:::widget sort
{"prompt": "Which framework does each statement describe?", "buckets": ["DSM-5-TR", "RDoC", "HiTOP"], "items": [{"text": "Five of nine symptoms for a minimum period makes the diagnosis", "bucket": 0}, {"text": "A research grid of functional domains studied from genes to behaviour", "bucket": 1}, {"text": "Depression and GAD sit together in a 'distress' subfactor", "bucket": 2}, {"text": "Positive valence systems, such as reward learning", "bucket": 1}, {"text": "Built from statistical clustering of symptoms into dimensions", "bucket": 2}, {"text": "Categories with clear thresholds, used for clinical records and exams", "bucket": 0}]}
:::

### Computational psychiatry: mathematics of the mind
[[Computational psychiatry = using mathematical models of learning and decisions to study mental illness]] tries to measure what cannot be seen.

- **Reinforcement learning.** In a game with rewards, a model estimates how much a person changes their expectation after each win. In anhedonia, this learning is weak. "Nothing is fun" becomes "wins do not teach".
- **Predictive processing.** The brain always guesses what comes next. In depression, the gloomy guess is held too firmly, and good news does not change it. Notice how close this is to Beck.

### Can a computer choose the treatment?
[[Machine learning = computer programs that find patterns in data and use them to predict]] has been used to predict who will respond to which treatment. Results are modest. Worse, a model that does well on the trial it was built from often **fails on new patients**. It has learned the quirks of one sample. This is called [[overfitting = when a model learns the chance details of its own data and so fails on new data]].

Phones can also record movement, sleep, typing and speech, which is called [[digital phenotyping -> frontiers/3.4]]. It may show a relapse early. It also raises hard questions. Who sees the data? Did the person truly agree? Does the tool work as well for a farmer speaking Gujarati as for the students it was tested on?

So what do you use tomorrow in clinic? DSM or ICD for the name, the formulation for the person, and these frameworks for thinking.

:::recall
1. What are the six RDoC domains? || Negative valence, positive valence, cognitive, social processes, arousal and regulatory, sensorimotor.
2. Where does depression sit in HiTOP? || Internalising spectrum, distress subfactor (with GAD and PTSD).
3. What is a common weakness of machine-learning response predictors? || They often fail to generalise to new samples.
4. Which RDoC process is blunted in anhedonia? || Reward anticipation and learning (positive valence).
:::

:::mcq
Q: Why does HiTOP help explain the high comorbidity of depression and anxiety?
- It treats them as the same disease with two different names
- *It shows they share a common internalising, distress dimension
- It removes anxiety as a diagnosis and keeps only depression
- It relies on brain scans that look alike in the two conditions
> It shows that they share a common internalising, distress dimension, so they often come together. It does not treat them as the same disease. It does not remove anxiety as a diagnosis. It relies on symptoms from large samples, not on brain scans.
:::

## 6.5 ICD-11 says: where the rulebooks differ [core][advanced]
You have met the differences one by one. Here they stand together, because in India you may write ICD in the hospital file and DSM in a dissertation, on the same day.

### The episode itself
{rows}
| Topic | DSM-5-TR | ICD-11 |
|---|---|---|
| Symptoms | 9 | 10, in three clusters; hopelessness is added |
| Needed | 5, one of them low mood or lost interest | 5, one of them low mood or lost interest |
| Shortest time | 2 weeks | 2 weeks |
| Severity | Mild, moderate, severe | Mild, moderate, severe; psychotic symptoms can be recorded with moderate or severe |
| After childbirth | Begins in pregnancy or within 4 weeks of delivery | Begins within about 6 weeks of delivery |

### The rest of the family
{rows}
| Topic | DSM-5-TR | ICD-11 |
|---|---|---|
| Long, low mood | Persistent depressive disorder | Dysthymic disorder |
| Anxiety and depression, both below threshold | No such diagnosis | Mixed depressive and anxiety disorder |
| The always irritable child | DMDD, a depressive disorder | Oppositional defiant disorder "with chronic irritability-anger" |
| PMDD | A depressive disorder | Among gynaecological conditions, cross-listed |
| Prolonged grief, adults | At least 12 months | At least 6 months, judged against the culture |

### Does it matter for a real person?
It can. Work out this case before you open it.

:::widget reveal
{"prompt": "A woman in a district hospital in India is diagnosed with a depressive episode using ICD-11. Her MA dissertation supervisor asks her to use DSM-5-TR. Which part of her symptom count might change?", "answer": "Hopelessness. ICD-11 counts it as a separate symptom among ten, so a person with four DSM symptoms plus hopelessness could meet the ICD-11 threshold of five but fall one short in DSM-5-TR. Always state which system you used."}
:::

It matters with grief too. A widow eight months after her loss, still yearning every day, may meet ICD-11 for prolonged grief disorder but not DSM-5-TR. Her pain is the same in both books. So always write **which system you used**, and let her need, not the book, decide whether you help.

### Why they differ
DSM is written mainly for precise use in research and specialist clinics, so it counts exactly. ICD must work in every country, from a village health centre to a university hospital, so it gives descriptions and leaves more to clinical judgement. Neither is "the right one". Knowing both teaches you that the borders are drawn by people, for a purpose.

:::recall
1. Name four differences between ICD-11 and DSM-5-TR for depressive disorders. || Ten symptoms with hopelessness; mixed depressive and anxiety disorder; no DMDD; PMDD placement; prolonged grief 6 months.
:::

:::mcq
Q: Which diagnosis exists in ICD-11 but not in DSM-5-TR?
- Persistent depressive disorder
- *Mixed depressive and anxiety disorder
- Disruptive mood dysregulation disorder
- Premenstrual dysphoric disorder
> Mixed depressive and anxiety disorder is only in ICD-11. Persistent depressive disorder is a DSM-5-TR name; ICD-11 says dysthymic disorder. Disruptive mood dysregulation disorder is in DSM-5-TR and not in ICD-11. Premenstrual dysphoric disorder is in both, in different chapters.
:::

# Part VII · Exam zone

## 7.1 Long answer and short notes [core]
A good written answer shows how you think, not how much you remember. Give each heading a sentence of reasoning and one short clinical example.

### A long answer, planned
:::example Q. Describe the clinical features, diagnosis and management of major depressive disorder. (15 marks)
1. **Definition**, and where MDD stands among the depressive disorders.
2. **How common**: about twice as common in women from adolescence; a large treatment gap in India.
3. **Causes**: genes; the monoamine idea and its limits; BDNF and plasticity; HPA axis; inflammation in some. Beck's triad, loss of reward, learned helplessness. Life events and social load.
4. **Clinical features** by area, with Indian presentations and special groups.
5. **Criteria A to E** with the nine symptoms, and specifiers. Contrast melancholic and atypical in a small table.
6. **MSE** findings under each heading.
7. **Differential diagnosis**, bipolar depression and body causes first; investigations and rating scales.
8. **Management**: suicide assessment and safety plan; stepped care; choosing and continuing an antidepressant; therapies; what to do when treatment fails; indications for ECT.
9. **Course and prognosis**. Add one ICD-11 difference.
:::

What loses marks most often? Leaving out suicide, forgetting to ask about past highs, and writing a list of medicines without saying who gets which.

### Short note: melancholic depression
:::word A model answer
Melancholic features are a specifier of a major depressive episode. There is loss of pleasure in all or almost all activities, or no lift in mood when good things happen. At least three of these are also present: a distinct quality of depressed mood, worse mornings, waking at least two hours early, marked psychomotor change, marked loss of appetite or weight, and excessive guilt.

It is commoner in inpatients and with psychotic features, and often responds well to biological treatment, including ECT. Example: a 55-year-old man wakes at 3 a.m., is worst in the morning, has lost 6 kg and is sure he has ruined his family.
:::

### Short note: persistent depressive disorder
:::word A model answer
Depressed mood for most of the day, more days than not, for at least two years; one year in children and teenagers, in whom mood may be irritable. At least two of these are present: poor appetite or overeating, sleep change, low energy, low self-esteem, poor concentration, hopelessness. The person is never free of symptoms for more than two months, and has never had a manic or hypomanic episode.

It often starts quietly before 25. Major depressive episodes may come on top, once called double depression. Treatment is an antidepressant with psychological therapy, and it improves the outlook.
:::

### Short note: ketamine and esketamine
:::word A model answer
Ketamine blocks NMDA glutamate receptors. A small dose by vein can reduce depression and suicidal thoughts within hours. The leading model is a glutamate burst, AMPA activation, BDNF release and mTOR signalling, with rapid growth of synapses. The effect of one dose usually fades within days.

Esketamine nasal spray is approved in the US for treatment-resistant depression, with an oral antidepressant and since 2025 also alone. It is also approved for major depression with acute suicidal thoughts or behaviour. It is given in certified clinics with at least two hours of watching for dissociation, sleepiness and raised blood pressure. Risks include misuse and dependence. It has not been shown to prevent suicide.
:::

## 7.2 Viva rapid-fire [core]
:::viva
How many symptoms are needed for a major depressive episode? :: Five of nine, one being depressed mood or loss of interest.
Minimum duration of a major depressive episode? :: 2 weeks, most of the day, nearly every day.
What finding rules out MDD? :: Any past manic or hypomanic episode.
What replaces depressed mood in children? :: Irritable mood.
What is anhedonia? :: Loss of interest or pleasure in previously enjoyable activities.
Duration for persistent depressive disorder? :: At least 2 years in adults, 1 year in children and adolescents.
What is double depression? :: Major depressive episodes on top of persistent depressive disorder.
Core of melancholic features? :: Loss of pleasure in nearly everything or lack of mood reactivity.
Associated features of atypical depression? :: Weight or appetite gain, hypersomnia, leaden paralysis, rejection sensitivity.
How many symptoms define anxious distress? :: Two of five.
How many manic symptoms define mixed features? :: Three.
Peripartum onset window in DSM-5-TR? :: Pregnancy or the first 4 weeks after delivery.
How do baby blues differ from postpartum depression? :: Common, mild, no loss of function, usually settle within two weeks. Longer than two weeks needs an assessment.
Age rules for DMDD? :: Diagnosed between 6 and 18; onset before 10.
How is PMDD confirmed? :: Daily prospective ratings over at least 2 cycles.
Prolonged grief disorder duration in DSM-5-TR and ICD-11? :: 12 months; 6 months.
Why do antidepressants take time to work? :: Autoreceptors must first become less sensitive, then connections are rebuilt.
When does early improvement usually appear? :: In the first 1 to 2 weeks in people who will respond; full benefit builds later.
What is Beck's cognitive triad? :: Negative views of self, world and future.
What is learned helplessness? :: Learning from uncontrollable events that action is pointless.
Name the 5 Ps. :: Presenting, predisposing, precipitating, perpetuating, protective.
Strongest single suicide risk factor? :: A previous attempt.
How long to continue after a first episode remits? :: At least 6 months, often up to a year.
Define treatment-resistant depression. :: Failure of at least two adequate antidepressant trials.
Three augmentation options? :: Lithium, an atypical antipsychotic, thyroid hormone.
Fastest, most effective treatment for psychotic depression? :: ECT.
Muscle relaxant in ECT? :: Succinylcholine.
Placement with fewest memory effects? :: Right unilateral.
Main relative contraindication to ECT? :: Raised intracranial pressure.
rTMS target for depression? :: Left dorsolateral prefrontal cortex.
Receptor behind early SSRI nausea? :: 5HT3.
Mirtazapine's sedating action? :: H1 antagonism.
Why are TCAs avoided when there is suicide risk? :: Cardiac sodium channel blockade.
MAOI plus aged cheese? :: Tyramine hypertensive crisis.
Ketamine's primary target? :: NMDA receptor.
Zuranolone indication? :: Postpartum depression (US).
Is any classic psychedelic FDA-approved? :: No, as of late 2026; the FDA has accepted an application for psilocybin and must decide by July 2027.
Which enzyme handles escitalopram? :: CYP2C19.
Gene to test before carbamazepine in Indians? :: HLA-B*15:02.
ICD-11 symptom added to the depressive episode list? :: Hopelessness.
Where does depression sit in HiTOP? :: Internalising spectrum, distress subfactor.
:::

## 7.3 Module test [core]
Answer every question before checking. Your best score is saved.

:::mcq
Q: A 30-year-old woman has had low mood, loss of interest, poor sleep, low energy and poor concentration for 10 days. What is missing for a major depressive episode?
- Five symptoms
- *Enough duration
- Psychomotor change
- A trigger
> Enough duration is missing: ten days is less than two weeks. Five symptoms are there, both core ones among them. Psychomotor change is not required. A trigger is never needed.

Q: Which history finding most changes the treatment of a depressed patient?
- Family history of depression in a parent and a sister
- *A past week of elation, little sleep and overspending
- Poor appetite with some loss of weight this month
- A recent breakup after a relationship of three years
> A past week of elation, little sleep and overspending suggests bipolar disorder, where an antidepressant alone can do harm. A family history of depression, poor appetite and a recent breakup are useful, but they do not change the treatment so much.

Q: Early waking, morning worsening, weight loss and excessive guilt suggest:
- Atypical features
- *Melancholic features
- Anxious distress
- Seasonal pattern
> Melancholic features, all four of them. Atypical features bring more sleep and more appetite. Anxious distress is about tension and fear. A seasonal pattern is about the time of year.

Q: Hypersomnia, weight gain, heavy limbs and mood that brightens with good news suggest:
- Melancholic features
- *Atypical features
- Mixed features
- Catatonia
> Atypical features, because mood still brightens and the body goes towards more sleep and weight. Melancholic features are nearly the opposite. Mixed features need manic symptoms. Catatonia is stillness, silence or odd postures.

Q: A depressed woman also has racing thoughts, pressured speech and more energy on most days. Specify:
- With anxious distress
- *With mixed features
- With catatonia
- With seasonal pattern
> With mixed features: three or more manic symptoms on most days, and a warning of bipolar disorder. Anxious distress is tension and worry. Catatonia is about movement. A seasonal pattern is about timing in the year.

Q: A 9-year-old has severe temper outbursts four times a week and is irritable between them for over a year. The most likely diagnosis is:
- Bipolar I disorder with short cycles
- *Disruptive mood dysregulation disorder
- Persistent depressive disorder
- ADHD, hyperactive and impulsive type
> Disruptive mood dysregulation disorder: frequent outbursts with irritability between them, for over a year. Bipolar I disorder comes in episodes. Persistent depressive disorder has no such outbursts. ADHD is inattention and overactivity.

Q: Which is NOT part of Beck's cognitive triad?
- The self
- The world
- The future
- *The past
> The past is not in the triad. The self, the world and the future are its three parts.

Q: A 70-year-old with low mood answers memory questions with "I don't know" and complains loudly of forgetfulness that began after a bereavement. Most likely:
- Alzheimer's disease
- *Depressive pseudodementia
- Delirium after an infection
- Vascular dementia after a stroke
> Depressive pseudodementia: a start that can be dated, "I don't know" answers and loud complaints. Alzheimer's disease starts slowly and is often denied. Delirium comes in hours to days with clouded attention. Vascular dementia often worsens in steps, with signs of stroke.

Q: In the MSE, a "depressed, restricted and non-reactive" description belongs to:
- Mood
- *Affect
- Thought content
- Insight
> Affect is what you observe. Mood is what the patient reports. Thought content is what they think about. Insight is their understanding of the illness.

Q: The best first step when a depressed patient says "What's the point?" is to:
- Change the subject to something she used to enjoy
- *Ask directly about suicidal thoughts, plans and means
- Prescribe a sedative so that she can sleep tonight
- Call the police, since the words suggest danger
> Ask directly about suicidal thoughts, plans and means: it is safe and shows what is needed. Changing the subject closes the door. A sedative does not answer the question. Calling the police is not the first step for words like these.

Q: Which is a protective factor against suicide?
- Living alone, with quiet and time to think
- Alcohol use at weekends, with friends
- *Strong reasons for living, such as children
- Recent discharge from a psychiatric ward
> Strong reasons for living, such as children, protect, though they never guarantee safety. Living alone, alcohol use and recent discharge all raise concern.

Q: A man on escitalopram starts tramadol and develops clonus, fever and agitation. The likely cause is:
- Neuroleptic malignant syndrome
- *Serotonin syndrome
- Lithium toxicity
- Discontinuation
> Serotonin syndrome: two medicines that raise serotonin, with clonus as the key sign. Neuroleptic malignant syndrome follows antipsychotics. Lithium toxicity needs lithium. Discontinuation follows stopping a medicine.

Q: A 75-year-old on sertraline becomes confused and unsteady. Check first:
- Calcium
- *Sodium
- Lithium
- Ammonia
> Sodium first, since SSRIs can lower it in older adults. Calcium and ammonia may follow later. Lithium matters only if she takes it.

Q: Which antidepressant is a good choice when insomnia and poor appetite dominate?
- Bupropion
- Fluoxetine
- *Mirtazapine
- Venlafaxine
> Mirtazapine helps sleep and appetite through H1 and 5HT2C block. Bupropion and fluoxetine can disturb sleep and lower appetite. Venlafaxine is activating and can cause nausea.

Q: Fluoxetine should be avoided with tamoxifen because it:
- Causes bleeding when the two are taken together
- *Inhibits CYP2D6, reducing tamoxifen's activation
- Causes low sodium, which tamoxifen then worsens
- Prolongs QT, which adds to tamoxifen's effect
> It inhibits CYP2D6, so less tamoxifen is turned into its active form. Causing bleeding and causing low sodium are real SSRI risks, but not the reason here. Prolonging QT is mainly a citalopram and escitalopram concern.

Q: After a first episode fully remits, the antidepressant should usually continue for:
- 1 month, then stop if still well
- 2 months, then use only when low
- *At least 6 months, often up to a year
- Lifelong, even with no further episode
> At least 6 months, often up to a year, protects against relapse. 1 month and 2 months are too short. Lifelong treatment is not usual after a first episode.

Q: Which is the fastest, most effective treatment for severe depression with delusions of guilt and refusal to eat?
- Higher-dose SSRI
- CBT
- *ECT
- Benzodiazepines
> ECT is fastest when someone with delusions refuses to eat. A higher-dose SSRI takes weeks. CBT needs a person who can take part. Benzodiazepines calm but do not treat this.

Q: The Healthy Activity Program in India is an example of:
- ECT in rural areas given by visiting hospital teams
- *Behavioural activation delivered by trained lay counsellors
- A new antidepressant made for low-income countries
- A screening scale used by village health workers
> Behavioural activation delivered by trained lay counsellors. It is not ECT, not a new antidepressant and not a screening scale.

Q: Which therapy focuses on grief, role disputes, role transitions and interpersonal deficits?
- CBT
- *Interpersonal therapy
- Behavioural activation
- MBCT
> Interpersonal therapy works on these four areas. CBT works on thoughts, behavioural activation on withdrawal, and MBCT on being carried away by thoughts.

Q: SSRI benefit lags behind SERT blockade mainly because:
- The drug is absorbed slowly and takes weeks to reach and block the pump
- *5HT1A autoreceptors must desensitise and downstream plasticity must develop
- The medicine must first be turned into a hormone, which the body does slowly
- The dose is too low at first, and only the later, higher dose has any effect
> 5HT1A autoreceptors must become less sensitive and plasticity must develop. Slow absorption is wrong, since the pump is blocked within hours. The medicine is not turned into a hormone. A dose that is too low is a different problem.

Q: Dry mouth, constipation and urinary retention from a tricyclic come from blocking:
- H1 receptors
- *Muscarinic receptors
- Alpha-1 receptors
- 5HT3 receptors
> Muscarinic receptors: the classic dry, slowed body. H1 receptors cause sleepiness and weight gain. Alpha-1 receptors cause dizziness on standing. 5HT3 receptors are linked with nausea.

Q: Ketamine's antidepressant action begins at:
- SERT, the serotonin pump
- MAO-A, the enzyme
- *The NMDA receptor
- The D2 receptor
> The NMDA receptor is blocked first, then come the glutamate burst, AMPA, BDNF and mTOR. SERT is the SSRI target, MAO-A the MAOI target, and the D2 receptor the antipsychotic target.

Q: Zuranolone is approved in the US for:
- All major depression
- *Postpartum depression
- Bipolar depression
- Insomnia
> Postpartum depression, as a short oral course with a warning about driving. It was not approved for all major depression, for bipolar depression or for insomnia.

Q: Which statement about psychedelics is accurate as of late 2026?
- Psilocybin is FDA-approved for depression, and any family doctor can now prescribe it
- *No classic psychedelic is FDA-approved; MDMA therapy received a complete response letter in 2024
- MDMA is approved for depression, but only when it is given together with talking therapy
- Psychedelics are legal medicines in India, if they are given inside a psychiatric hospital
> No classic psychedelic is FDA-approved, and MDMA therapy received a complete response letter in 2024. A psilocybin application is under review, so it is not approved. MDMA is not approved for depression. Psychedelics are controlled and not legal medicines in India.

Q: In depression trials, the anti-inflammatory infliximab helped:
- Everyone who was given it
- No one at all in the trial
- *Only those with raised CRP
- Only those with psychosis
> Only those with raised CRP seemed to benefit. It did not help everyone, but "no one at all" is also wrong. Psychosis was not the deciding feature.

Q: Which is TRUE about pharmacogenomic testing for antidepressants?
- It diagnoses depression from a sample of saliva or blood
- It picks the perfect drug, so no second trial is needed
- *It informs dosing for some drugs; benefit in trials is small
- It replaces clinical judgement when choosing a medicine
> It informs dosing for some drugs, and the benefit in trials is small. It does not diagnose depression, does not pick the perfect drug, and does not replace clinical judgement.

Q: In HiTOP, depression is grouped most closely with:
- Schizophrenia and related illnesses in a psychosis group
- *Generalised anxiety disorder and PTSD in a distress subfactor
- ADHD and other conditions that begin in early childhood
- Antisocial personality disorder and substance use problems
> Generalised anxiety disorder and PTSD share the distress subfactor with depression. Schizophrenia belongs to thought disorder. ADHD and antisocial personality disorder belong mainly to the externalising side.

Q: Which symptom does ICD-11 list separately that DSM-5-TR does not?
- Insomnia
- Excessive guilt
- *Hopelessness
- Fatigue
> Hopelessness is the tenth symptom in ICD-11. Insomnia, guilt and fatigue are in both lists.

Q: Which is a relative contraindication to ECT?
- Pregnancy at any stage
- Old age, above 70 years
- *Raised intracranial pressure
- Psychotic depression
> Raised intracranial pressure, because the seizure raises it further. Pregnancy and old age are not barriers. Psychotic depression is a strong reason for ECT.
:::
` + qaBank;
