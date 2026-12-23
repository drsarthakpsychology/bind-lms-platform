/* Module · Substance use and addictive disorders, Part I (Starting level). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: use, harm and addiction in plain words

## 1.1 From use to addiction [core][starting]
Most people who drink, smoke or try a drug never become addicted. A few do, and it can cost them their work, their family and their life. This topic is about how that happens, and how people come back.

### Use runs along a line
A [[substance = anything a person takes to change how they feel, such as alcohol, tobacco, cannabis or heroin]] is not simply "safe" or "addictive". People stand at different points on one line, called a [[spectrum = a range with no sharp borders, from very mild to very severe]].

- **No use.** By choice, for health, faith or family.
- **Low-risk use.** Rare use with little harm: one drink at a wedding.
- **Risky use**, also called hazardous. Nothing bad has happened yet, but it could: heavy drinking on a Saturday, then driving home.
- **Harmful use.** Damage has begun: a sick liver, an injury, a mood that drinking makes worse.
- **Addiction.** The person has lost control over the use, it takes over life, and it goes on in spite of clear harm.

Your first job is to find where a person stands. Your second is to help them move one step towards less harm.

### Six people on the line
Look for two things in each person: has harm happened, and can they still stop? Mr Rao, for example, has a damaged liver but stops easily. That is harmful use, not addiction.

:::widget sort
{"prompt": "Where on the spectrum? Place each person.", "buckets": ["Low-risk use", "Risky use", "Harmful use", "Addiction"], "items": [{"text": "Anil drinks one or two beers at a friend's party a few times a year", "bucket": 0}, {"text": "Sneha drinks six or seven drinks at parties most weekends and then drives home", "bucket": 1, "why": "No harm has happened yet, but the risk is high."}, {"text": "Mr Rao's liver tests are raised and his doctor says alcohol is the cause, but he drinks only at weekends and can stop easily", "bucket": 2, "why": "Damage is happening, without loss of control."}, {"text": "Prakash has tried to stop drinking many times, starts shaking in the morning without a drink, and has lost his job and family over it", "bucket": 3}, {"text": "Nisha tried cannabis once at a college trip", "bucket": 0}, {"text": "Karan smokes ganja daily, cannot cut down despite trying, misses classes and feels restless and irritable when he runs out", "bucket": 3}]}
:::

### Four Cs that mark addiction
How do you tell addiction from heavy use? Not by the amount alone. Look for four Cs:

- **Craving**: a strong urge to use.
- **Control lost**: more than planned, or for longer, and failed attempts to cut down.
- **Compulsion**: use comes first, before work, family and old interests.
- **Consequences ignored**: the person carries on although it clearly harms them.

Prakash, 41, from Patna, says, "Every morning I decide not to drink. By evening I am at the shop." He is not lying in the morning. He means it. That gap between what a person decides and what they do is the heart of [[addiction = strong urges and lost control over a substance or habit, which goes on in spite of harm]].

### From pleasure to relief
At first a drink adds something: warmth, courage, a good evening. After months of daily drinking the reason changes. Now he drinks because without it his hands shake and he feels dread. The drink takes something bad away.

Relief is a very strong teacher. Whatever ends a bad feeling, we do again, sooner next time. This is the same loop as in [[relief that keeps fear alive -> anxiety/0.5]].

Choose what the man does with his shaking, and watch the urge.

:::widget conditioning
{"kind":"relief","title":"Why the morning drink gets stronger","caption":"Drinking ends the shakes for an hour, so the urge is stronger the next morning. In real life a person who drinks heavily every day should not simply wait it out alone: stopping suddenly can be dangerous, and medicine makes it safe.","cue":"waking up shaky","event":"the shakes","response":"drinking"}
:::

### How the steps follow each other
The steps below are common, not certain. Most people stop at the first or second step, and a person can also move back. So help makes sense at every step, not only at the last.

:::widget flow
{"title": "How use can turn into addiction", "layout": "chain", "nodes": [{"id": "a", "label": "First use", "detail": "Curiosity, friends, a celebration, or to cope with stress or pain."}, {"id": "b", "label": "Repeated use", "detail": "The substance reliably changes feelings; the brain marks it as important."}, {"id": "c", "label": "Risky use", "detail": "Bigger amounts, more often, in riskier ways."}, {"id": "d", "label": "Harm", "detail": "Health, money, work and relationships begin to suffer."}, {"id": "e", "label": "Loss of control", "detail": "Craving, failed attempts to stop, use despite harm."}, {"id": "f", "label": "Dependence", "detail": "Tolerance and withdrawal; use to avoid feeling ill."}], "caption": "Most people stop at the early steps. Help can begin at any step, and people can move back down the chain."}
:::

### Not a weak character
Addiction changes how the brain handles **reward** and **self-control**. Many people with addiction hate what they are doing and have tried again and again to stop.

:::analogy A car with failing brakes
In ordinary use a person drives with working brakes. In addiction the accelerator is pressed harder (craving) and the brakes are worn (control). The driver still matters and can learn to drive safely again. But "just use willpower" is like pressing a pedal that has come loose.
:::

Shame makes it worse. It pushes use into hiding, delays help and raises the risk of dying alone from an overdose. Yet people are not helpless. Many recover, most often with support.

:::safety Do not tell a daily heavy drinker to stop today
If a person drinks heavily every day, stopping suddenly can bring fits and dangerous confusion. The same is true of sleeping and calming tablets taken for a long time. Tell them to keep a doctor involved **before** they stop.
:::

### How the rulebooks name it
Doctors use two rulebooks. You will use the names in case sheets.

**DSM-5-TR** has one diagnosis, [[substance use disorder = the DSM name for a harmful pattern of use with at least two of eleven signs in a year]], graded mild, moderate or severe. You will count [[its eleven criteria -> substance/2.1]] later.

**ICD-11** has two steps. A [[harmful pattern of use = in ICD-11, use that has already damaged someone's health but is not yet dependence]] is the first. [[Dependence = in ICD-11, a strong inner drive to use, with weak control and use put before other things]] is the second. It also lists hazardous use, which is a risk and not an illness.

:::deeper Is addiction really a brain disease?
Some experts call addiction a brain disease, because brain circuits for reward, stress and control do change. Others point out that many people stop without treatment when life changes, for example after a marriage or a first child. That is not how most brain diseases behave.

Most clinicians hold both ideas. The changes in the brain are real, and so are choice, money, friends and hope. Treatment works on all of them.
:::

### How common drinking is in India
A large national survey asked people all over India. Guess before you look.

:::widget guess
{"prompt":"In India's national survey, out of every 100 people aged 10 to 75, about how many were current users of alcohol?","min":0,"max":50,"unit":"people","answer":[12,17],"reveal":"About 15 in 100, roughly 16 crore people. About a third of them, around 5 in every 100 Indians, were estimated to need help for harmful or dependent drinking. Use is far more common in men, and varies hugely by state.","clinician":"The survey put current alcohol use at 14.6% of people aged 10 to 75, about 16 crore. Harmful or dependent use was 5.2%, over 5.7 crore. States with the highest use included Chhattisgarh, Tripura, Punjab, Arunachal Pradesh and Goa. Far more men drink than women."}
:::

So in a clinic that sees forty people a day, several have a drinking problem that nobody has asked about.

:::recall
1. Name the five points on the substance use spectrum. || No use, low-risk use, risky use, harmful use, addiction.
2. What are the four Cs of addiction? || Craving, control lost, compulsion, consequences ignored.
3. Why is shaming people with addiction harmful? || It drives use underground, delays help and raises the risk of overdose.
4. About how many Indians aged 10 to 75 are current alcohol users? || About 15 in 100, roughly 16 crore.
:::

:::mcq
Q: Rekha drinks four or five pegs every Saturday, has never had problems, and can stop when she wants. She sometimes drives home. Her use is best described as:
- Low-risk
- *Risky (hazardous) use
- Addiction
- Harmful use with damage already present
> Risky use fits: she drinks a lot in one evening and drives, but nothing has gone wrong yet. It is not low-risk, because four or five pegs before driving can kill. Addiction does not fit, since she stops when she wants. Harmful use would need damage already present, and there is none.

Q: Which statement about addiction is most accurate?
- It is simply a lack of willpower, and a person who truly wants to stop can do so in a few days
- People with addiction never recover, because the brain changes it brings are always permanent
- *It involves changes in reward and control systems, and people can and do recover with help
- It only affects poor people, because stress and lack of work are its only causes
> Reward and control systems change, and people do recover with help. A lack of willpower does not explain it, since many people who truly want to stop cannot do so in a few days. "People with addiction never recover, because the brain changes it brings are always permanent" is false: many do, and the brain changes are not always permanent. It does not only affect poor people; stress and lack of work add risk, but it is found in every income group.
:::

:::mcq
Q: Joseph, 52, drinks only at weekends and stops easily for Lent every year. His doctor now finds liver damage caused by alcohol. Where on the line is he?
- Low-risk use, because he can stop whenever he likes
- Risky use, because damage could happen in the future
- Addiction, because his liver is already damaged by it
- *Harmful use, because damage is there but control is kept
> Harmful use fits: his liver is damaged and he can still stop. Low-risk use has little or no harm. Risky use means harm that has not happened yet. Addiction needs lost control, and damage alone does not show that.
:::

## 1.2 Reward, tolerance and withdrawal [core][starting]
You have seen what addiction looks like from the outside. Now look inside. Three ideas explain most of it: reward, tolerance and withdrawal.

### The brain's "do that again" signal
The brain has a [[reward system = the brain network that makes us repeat what helps us live, such as eating]]. It makes us return to food, water and people we love. Its main messenger is [[dopamine = a brain messenger that marks something as important and worth doing again]].

Dopamine rises when something is better than expected. It is less the feeling of pleasure than a note in the margin: "This matters. Do it again."

Every addictive substance raises dopamine here, often more and faster than anything natural. So the brain learns, very firmly, that this substance matters.

:::widget pathways
{"system":"dopamine","title":"The reward pathway that drugs hijack","caption":"Find the path that runs from deep in the midbrain to the nucleus accumbens. Every addictive drug raises dopamine here, by one route or another. Over time the brain turns its own signal down, so ordinary pleasures feel flat."}
:::

### The rest of life goes grey
:::analogy The highlighter pen
Think of dopamine as a highlighter on your to-do list. Food, friends and good marks each get a yellow line. A drug grabs the pen and colours the whole page. Everything linked to it now shines, and the rest of life looks dull.
:::

This explains something families find cruel. "He forgot his own daughter's birthday, but he never forgets the shop." It is not that he does not love her. The signal for the drug is louder than the signal for the birthday.

It also explains a strange sentence you will hear: "I don't even enjoy it any more." **Wanting** and **liking** are separate in the brain. In addiction the wanting grows while the liking fades.

### Four areas that change
Reward is only part of it. Tap each area. Notice how the stopping area at the front becomes weaker while habit and stress become louder.

:::widget brainmap
{"title": "The brain circuits addiction changes", "focus": ["basal-ganglia", "prefrontal", "amygdala", "hippocampus"], "notes": {"basal-ganglia": "Reward and habit. The nucleus accumbens marks substances as important; with repeated use, control shifts to habit circuits in the dorsal striatum.", "prefrontal": "Planning and stopping. Weaker control here makes it harder to resist urges, especially under stress.", "amygdala": "Stress and negative emotion. During withdrawal, stress systems here are overactive, so people use to stop feeling bad.", "hippocampus": "Memory of places, people and times linked with use, which become powerful triggers for craving."}, "caption": "Treatment aims at each circuit: medicines for reward and withdrawal, therapy for control and triggers."}
:::

### Tolerance: the same amount does less
The body adapts to what it gets every day. After a while the same amount has less effect, so the person takes more. This is [[tolerance = needing more of a substance to get the same effect]].

Ramesh once felt drunk after two pegs. Now he drinks half a bottle and walks straight. His family says, "He can hold his drink." In truth it is a warning sign.

**Tolerance can also fall.** After weeks without the drug, in prison, in hospital or after treatment, the body has forgotten. The old dose may now kill. Slide the curve and see why.

:::widget curve
{"kind":"dose-response","title":"Tolerance shifts the dose-response curve","caption":"With daily use the curve moves to the right: more is needed for the same effect. After weeks without use it moves back to the left. The old dose can then cause a deadly overdose.","show":"potency"}
:::

### Withdrawal: the opposite arrives
Take the substance away and the adapted body is out of balance. The person now feels the **opposite** of what the drug did. This is [[withdrawal = the unpleasant or dangerous symptoms that come when a regular substance is stopped or cut down]].

- **Alcohol and sleeping tablets** calm the brain. Without them come shaking, sweating, fear and no sleep. At worst there are fits and dangerous confusion.
- **Opioids**, the family of heroin and morphine, ease pain and slow the bowel. Without them come aches, diarrhoea, a runny nose and restlessness.

Many people go on using mainly to keep withdrawal away. Ask, "What happens if you miss a day?"

### Tell tolerance from withdrawal
Ask yourself one question about each person: do they need **more**, or do they feel ill **without** it? The first is tolerance and the second is withdrawal.

:::widget sort
{"prompt": "Tolerance, withdrawal or neither? Place each description.", "buckets": ["Tolerance", "Withdrawal", "Neither"], "items": [{"text": "Ramesh now needs half a bottle of whisky to feel what two pegs did five years ago", "bucket": 0}, {"text": "On waking, Suresh's hands shake and he feels sick and frightened until he has a drink", "bucket": 1}, {"text": "Fatima has yawning, runny nose, stomach cramps and goosebumps a day after her last heroin", "bucket": 1}, {"text": "Arjun's one cup of tea in the morning gives him the same lift it always has", "bucket": 2}, {"text": "Ravi uses three times as much 'brown sugar' as when he started to get any effect", "bucket": 0}, {"text": "Meena feels pleasantly relaxed after one glass of wine at dinner", "bucket": 2}]}
:::

### Three ways a medicine can fit the lock
Drugs act on [[receptors = tiny locks on nerve cells that a messenger or a medicine can fit into]]. Later you will meet medicines for heroin addiction, and they make sense only with this picture. A full key opens the lock fully. A partial key opens it halfway. A blocker sits in the lock and opens nothing.

:::widget receptor
{"receptor": "mu opioid", "title": "Agonist, partial agonist and antagonist at the opioid receptor", "caption": "Heroin and methadone are full agonists (maximum signal, so overdose can stop breathing). Buprenorphine is a partial agonist (a ceiling on its effect, safer in overdose, and it can push heroin off the receptor and cause withdrawal if given too early). Naloxone and naltrexone are antagonists (no signal; they block or reverse opioids)."}
:::

You will use this again in [[medicines for staying well -> substance/3.2]].

### Why an old street brings the craving back
Withdrawal passes in days. **Craving** can return for months or years. The brain has tied the drug to everything around it: the shop, the hour, an old friend, the sound of a bottle opening. Each of these is a [[cue = a sight, sound, place or time that the brain has linked with using]].

It is the same learning as when a bell comes to mean food, which is explained in [[learning what predicts what -> learning-memory/1.2]]. Pair the shop with alcohol, then show the shop alone.

:::widget conditioning
{"kind":"classical","title":"Why the old bar makes you crave","caption":"The theka is the liquor shop. After many pairings, the sight of it alone brings craving. This can last long after withdrawal ends, so a treatment plan must cover places, people and times of day.","cue":"sight of the theka","event":"alcohol","response":"craving"}
:::

### Craving months later is not failure
The brain's stop system is also weaker when a person is tired, stressed or upset. A cue at such a moment is hard to resist. So treatment teaches people to plan for triggers and to build a life that has better things in it. Meet Sunil.

:::widget decide
{"scene": "Sunil, 35, from Ludhiana, finished a hospital detox from alcohol three months ago. He tells you he was fine until he passed his old drinking spot on the way home from work. 'I didn't even want a drink until I saw the shop. Then my mouth went dry and it was all I could think about.' He did not drink, but he is scared.", "ask": "How do you respond?", "choices": [{"label": "Tell him that if he truly wanted to stop, cues would not bother him", "verdict": "harm", "outcome": "Sunil feels ashamed and does not mention his next craving. He relapses a month later.", "why": "Cue-triggered craving is a learned brain response, not weak motivation. Shame blocks honest talk about the warning signs."}, {"label": "Explain that cue-triggered craving is a normal part of recovery, praise him for not drinking, and plan together: a different route home, what to do when craving comes, who to call, and whether an anti-craving medicine would help", "verdict": "best", "outcome": "Sunil changes his route, uses 'urge surfing' when cravings come, and starts naltrexone. He stays abstinent.", "why": "Understanding craving as a learned response makes it manageable. Avoiding cues, coping plans and medicines all reduce relapse."}, {"label": "Reassure him that cravings stop completely after three months", "verdict": "ok", "outcome": "The next strong craving catches him off guard.", "why": "Cravings weaken over time but can return, especially with cues and stress. Preparing for them is better than false reassurance."}]}
:::

:::deeper How different drugs reach the same path
All addictive drugs raise dopamine in the nucleus accumbens, but each enters by its own door.

- **Alcohol** strengthens the brain's calming signal, weakens the exciting one and releases the body's own opioids.
- **Opioids** switch off the cells that normally hold dopamine back.
- **Nicotine** acts directly on the dopamine cells.
- **Cocaine** blocks the pump that clears dopamine away. **Amphetamines** run that pump backwards.

A well known model sees three stages that repeat: the high, the bad feeling when it wears off, and the longing for the next time. Each stage uses other circuits, which are drawn in [[biological theories of addiction -> brain/7.4]].
:::

:::recall
1. What does dopamine do in the reward system? || Marks things as important and worth repeating; addictive substances raise it strongly.
2. Define tolerance. || Needing more of a substance for the same effect, or getting less effect from the same amount.
3. Why is withdrawal often the opposite of the substance's effect? || The brain has adapted to the substance; removing it leaves the adaptations unopposed.
4. Why can relapse happen long after withdrawal ends? || Craving triggered by cues and stress can last months or years, and self-control systems are weaker.
:::

:::mcq
Q: A man who has been off heroin for a year feels intense craving when he visits the area where he used to buy it. This is best explained by:
- Withdrawal that has come back
- *Learned cue-triggered craving
- Early signs of a psychosis
- Tolerance that never fell
> The area is a learned cue, and cues can bring craving long after the last use. Withdrawal does not come back like this: it ended within days or weeks, not a year later. An early psychosis would show signs such as voices or false beliefs, and he has none. Tolerance fell long ago, and it does not cause craving.

Q: Withdrawal from alcohol is dangerous mainly because:
- Alcohol stimulates the brain, so stopping makes it too quiet, which can cause coma and slow breathing
- *Alcohol calms the brain, so stopping leaves it over-excited, which can cause fits and confusion
- Alcohol has no withdrawal of its own, so shaking and confusion always mean another serious illness
- Withdrawal causes constipation, which can end in a blocked bowel within a few days
> Alcohol calms the brain, so without it the brain is over-excited, and fits and confusion can follow. That "alcohol stimulates the brain" and stopping makes it too quiet is the wrong way round. "Alcohol has no withdrawal of its own" is false and dangerous. Constipation that can end in a blocked bowel comes from opioids, not from alcohol withdrawal.
:::

:::mcq
Q: Imran, 29, spent five months in jail without heroin. He tells you he will "have one last hit, the usual amount". Why is this so dangerous?
- *His tolerance has fallen, so the usual amount can stop his breathing
- His tolerance has risen, so the usual amount will have no effect
- His withdrawal will start again and will cause a deadly fit
- His craving is so strong that he will need a double amount
> After months without heroin his tolerance has fallen, and the old amount can be too much. His tolerance has not risen, because it grows only with regular use. Heroin withdrawal does not cause deadly fits in healthy adults. Strong craving may be there, but it is not what makes the usual amount deadly.
:::

## 1.3 The substances you will meet in India [core][starting]
You now know how a substance takes hold. Next you need its local names. If a man says "doda" and you do not know the word, you will miss an opioid problem sitting in front of you.

### Alcohol, from beer to hooch
After tobacco, alcohol is the most used substance in India. People drink beer, or whisky, rum and brandy made here. These are called [[IMFL = Indian-made foreign liquor, such as whisky, rum and brandy made in India]]. Many drink country liquor: desi daru, arrack, mahua or toddy.

Some states ban alcohol, among them Gujarat and Bihar. People there still drink, often something less safe, and they may be afraid to tell you.

:::safety Blurred sight after illegal liquor
Illegal liquor can contain [[methanol = a poisonous alcohol that can blind and kill]]. Half a day to a day after drinking come blurred or "snowy" vision, bad stomach pain, vomiting and fast breathing. Several people from one place may fall ill together. **This is an emergency. Send them to hospital at once, even if they can still walk.** Early treatment saves sight and life.
:::

### Tobacco, mostly without smoke
In India more people chew or rub tobacco than smoke it. Smokeless forms include **gutka**, **khaini**, **mawa**, **zarda**, paan with tobacco, and **gul** or mishri rubbed on the gums. Smoked forms are cigarettes, **bidis**, hookah and chillum.

In a national survey about 29 in 100 adults used tobacco: about 42 in 100 men and 14 in 100 women.

People often say, "I don't smoke, I only take a little gutka." But chewed tobacco causes mouth cancer, one of the commonest cancers in Indian men. Always ask about both.

### Cannabis in three forms
Cannabis is one plant with three products. They differ in strength.

- **Bhang**: the leaves, in thandai or sweets, linked with Holi and Shivratri. Some states sell it in licensed shops.
- **Ganja**: the dried flowering tops, smoked. Stronger.
- **Charas** (hashish): the resin, smoked, often in a chillum. Usually the strongest of the three.

A family may not count bhang as a drug at all, because it comes with a festival. Ask for it by name.

### Opioids: more than heroin
An [[opioid = a drug that acts like morphine: it eases pain, slows breathing and can cause addiction]] can come from a dealer, a field or a chemist.

- **Heroin**, called **smack** or **brown sugar**, is smoked from foil or injected.
- **Opium** (afeem) and **poppy husk** (doda, bhukki) are used in parts of Punjab, Rajasthan and Madhya Pradesh, for example by some truck drivers and farm workers.
- **Medicines**: codeine cough syrup, tramadol tablets, and injections of buprenorphine or pentazocine.

Injecting is most common in the north-east, Punjab, Delhi and some other cities. Shared needles spread HIV and hepatitis C.

### Why the route matters
The faster a drug reaches the brain, the stronger the rush and the stronger the learning. Injected or smoked heroin arrives in seconds. Compare the two routes below.

:::widget journey
{"drug": "heroin", "target": "mu opioid receptors in the brainstem breathing centres, the reward system and pain pathways", "routes": ["iv", "nasal"], "notes": {"vein": "Injected heroin reaches the brain within seconds, giving an intense rush. Speed of arrival is a key reason injected and smoked drugs are so addictive.", "bbb": "Heroin crosses the blood-brain barrier faster than morphine, then is converted to morphine inside the brain.", "target": "In the brainstem, mu receptors control breathing; too much signal there is what kills in overdose."}, "caption": "Compare the injected route with absorption through the nose or lungs. The faster a drug arrives, the stronger the reward and the greater the overdose risk."}
:::

### Tablets, glue and party drugs
Four more groups will come up.

- **Sedatives** without a prescription: alprazolam, nitrazepam, clonazepam.
- **Inhalants**: whitener, glue, petrol, thinner. Mostly children and young teenagers, often on the street. Even one session can stop the heart.
- **Stimulants**: methamphetamine tablets ("yaba"), mainly in the north-east, and cocaine or MDMA at city parties.
- **Newer drugs**: mephedrone, and laboratory-made cannabis.

Never assume it is only one. Many people mix, and alcohol with sedatives or opioids is a deadly mixture.

### Match the local name
Sort each name into its group. If one is new to you, say it aloud: you will have to say it naturally to a patient.

:::widget sort
{"prompt": "Which substance group? Place each local name or form.", "buckets": ["Alcohol", "Tobacco", "Cannabis", "Opioid"], "items": [{"text": "Mahua", "bucket": 0}, {"text": "Khaini", "bucket": 1}, {"text": "Charas", "bucket": 2}, {"text": "Brown sugar (smack)", "bucket": 3}, {"text": "Doda or bhukki (poppy husk)", "bucket": 3}, {"text": "Gul applied to the gums", "bucket": 1}, {"text": "Thandai with bhang at Holi", "bucket": 2}, {"text": "Codeine cough syrup taken by the bottle", "bucket": 3}, {"text": "Toddy", "bucket": 0}, {"text": "Bidi", "bucket": 1}]}
:::

### How many people need help for opioids
Alcohol is the larger problem in numbers. But opioids kill faster and spread infection. Guess how large the group is.

:::widget guess
{"prompt":"India's national survey estimated how many lakh people with opioid use disorder needing help? (Pick your best estimate.)","min":0,"max":200,"unit":"lakh people","answer":[50,70],"reveal":"About 60 lakh (6 million) people were estimated to need help for opioid use problems. Heroin was the most common opioid, overtaking traditional opium, and an estimated 8 to 9 lakh people inject drugs.","clinician":"In the national survey about 2 in 100 people had used an opioid recently, heroin most of all. About 60 lakh needed help. Around 8.5 lakh people inject drugs. For cannabis, nearly 3 in 100 had used it recently, bhang included, and about 72 lakh needed help. Inhalants were the one group used more by children than by adults."}
:::

:::deeper What lies behind these patterns
**Poppy husk** was once sold under state licences. Sale is now largely banned, but the habit has lasted, and withdrawal from it is opioid withdrawal like any other.

**Codeine syrup** moves through a large illegal market in the north and east. **Tramadol** was put under strict drug control in 2018 because of misuse.

**Mixed injections** of an opioid, an allergy medicine and a sedative are known in the north-east and Punjab. They damage veins and raise the risk of overdose.

**Long use of inhalants** can harm the white matter of the brain, the nerves and the kidneys.
:::

:::recall
1. Name three forms of cannabis used in India. || Bhang, ganja, charas.
2. What are the street names for heroin in India? || Smack, brown sugar.
3. What is the danger of illicit country liquor? || Methanol contamination causing blindness and death.
4. Which is more common in India: smoking or smokeless tobacco? || Smokeless tobacco.
5. Which group most often uses inhalants? || Children and young adolescents, especially in street situations.
:::

:::mcq
Q: A truck driver from Rajasthan describes daily use of 'doda' for many years. He feels achy, has diarrhoea and runny nose when he cannot get it. Which substance group is this?
- Cannabis
- Alcohol
- *Opioid
- Stimulant
> Doda is poppy husk, an opioid, and aches, diarrhoea and a runny nose are opioid withdrawal. Cannabis withdrawal brings irritability and poor sleep. Alcohol withdrawal brings shaking and sweating. A stimulant leaves a person exhausted and hungry when it stops.

Q: Several people from one village develop blurred vision and severe abdominal pain a day after drinking illicit liquor. The most likely cause is:
- Alcohol withdrawal
- *Methanol poisoning
- Wernicke's encephalopathy
- Cannabis intoxication
> Blurred vision and stomach pain in several people after illegal liquor means methanol poisoning, an emergency. Alcohol withdrawal brings shaking, not blurred sight in a whole group. Wernicke's encephalopathy comes from lack of a vitamin over weeks, in one person. Cannabis intoxication gives red eyes and hunger.
:::

:::mcq
Q: At a camp in Barmer, a farm worker says, "I take no drugs, only a little bhukki for the back pain, since my father's time." What should you do next?
- Write "no substance use", since he uses it for pain only
- Ask about cannabis, since bhukki is a local name for ganja
- *Ask how much and what happens without it, since it is an opioid
- Ask about liquor, since bhukki is a kind of country alcohol
> Bhukki is poppy husk, an opioid, so ask about the amount and about withdrawal. To write "no substance use" would hide a possible dependence, whatever the reason he began. It is not a name for ganja, which is cannabis. It is not a country alcohol either.
:::

## 1.4 Talking about substances: the non-judgemental history [core][starting]
You know the names now. But a person will use them with you only if it feels safe. How you ask decides what you hear.

### Why people hide it
Substance use may be a secret at home, a sin in the community or a crime in the state. A woman may fear losing her children. A young man may fear the police. So the first answer you get is often smaller than the truth.

:::sounds How people often answer
- "Bas thoda sa, social drinking." (Just a little.) Ask what "a little" is.
- "I only drink beer." Beer is alcohol too.
- "Roz nahi, sirf shaam ko." (Not daily, only in the evening.) This may mean every evening.
- "I can stop whenever I want." Ask when they last tried, and what happened.
:::

None of these is a lie to be caught. Each is a door. Walk through it with a kind, exact question.

### Five habits of a good history
1. **Ask everyone.** "I ask everyone about alcohol, tobacco and other drugs, because they affect health."
2. **Begin with the easy ones.** Tea and coffee, then tobacco, then alcohol, then other drugs.
3. **Use neutral words.** "How much do you drink on a usual day?" and never "Are you an alcoholic?"
4. **Guess high.** "Is it half a bottle or a full bottle?" It is easier to correct you downwards than to confess upwards.
5. **See the person alone** for some minutes. Do this with everyone, so nobody feels singled out.

These habits build on [[how to ask in any interview -> interview-mse/1.4]].

### What to find out
Follow the person's day and the facts come by themselves.

- **What and how**: which substance, how much, how often, since when, and by which route.
- **First use of the day**: a drink on waking is a strong clue to dependence.
- **Control**: attempts to stop, and what happened.
- **Without it**: shaking, sweating, fits, confusion, aches, diarrhoea.
- **Harm**: health, work, money, family, accidents, police.
- **What they want**: what they like about it, and what worries them.

Ask the "like" question first. It shows that you are not there to preach, and the worries then come more easily.

### Never leave out safety
Some questions feel awkward. Ask them anyway, in the same calm voice.

- "Have you ever had a fit, or seen things, when you stopped?"
- "Have you ever taken too much and passed out? Do you use alone?"
- "Do you inject? Have you shared a needle?"
- "Do you drive after drinking? Is anyone at home afraid?"
- "Have you had thoughts of ending your life?"

:::safety Suicidal thoughts are never yours alone
Alcohol and drugs raise the risk of suicide. If the person has **any** thoughts of suicide, tell a senior or the psychiatrist **the same day**, even if they seem better. If there is a plan or the means at hand, stay with them and call for help now. How to ask is in [[warning signs, and how to ask -> suicide/0.4]].
:::

### When the family answers for the patient
Relatives help, but they also silence. Watch what happens here, and choose.

:::widget decide
{"scene": "Mrs Kulkarni, 48, comes to a general clinic in Nashik with poor sleep and 'acidity'. Her husband is with her and does most of the talking. When you ask about alcohol, he laughs and says, 'She doesn't drink, she's a respectable lady.' She looks down at the floor.", "ask": "What do you do?", "choices": [{"label": "Accept the husband's answer and move on", "verdict": "ok", "outcome": "You treat her acidity. Six months later she is admitted with alcohol withdrawal seizures; she had been drinking secretly for years.", "why": "Women's drinking is often hidden because of stigma. Accepting a family member's answer can miss it."}, {"label": "Ask her husband to step out for a few minutes, as you do with all patients, and then ask her privately and gently, in plain words, about alcohol, sleeping tablets and other substances", "verdict": "best", "outcome": "Alone, she says she drinks a quarter bottle of brandy every night to sleep and has started to need a drink in the morning. You plan help together.", "why": "Seeing the person alone, routinely and without judgement, lets hidden use come out."}, {"label": "Ask her directly in front of her husband whether she is an alcoholic", "verdict": "harm", "outcome": "She denies it and does not return.", "why": "Labelling words and lack of privacy guarantee denial."}]}
:::

### Turning pegs into numbers
"One quarter" or "three pegs" tells you little until you turn it into a [[standard drink = in India, a drink that holds about 10 grams of pure alcohol]]. A 30 ml peg of whisky is about one. A large bottle of strong beer is about four.

To work it out, multiply the volume in ml by the strength, then by 0.79, the weight of 1 ml of alcohol. So 180 ml of whisky at 42.8% gives 180 times 0.428 times 0.79, about 61 g.

:::widget worked
{"title": "Measuring how much someone drinks", "steps": [{"q": "Kishore says he drinks 'one quarter of whisky' (a 180 ml bottle) every evening. Indian whisky is usually about 42.8% alcohol by volume. How many grams of pure alcohol is that?", "a": "Volume of alcohol is 180 ml times 0.428, which is about 77 ml. Alcohol weighs about 0.79 g per ml, so 77 times 0.79 is about 61 g of alcohol."}, {"q": "A standard drink in India is usually taken as 10 g of alcohol. How many standard drinks is his quarter?", "a": "About 6 standard drinks every evening."}, {"q": "What does this mean?", "a": "About 42 standard drinks a week. That is far above any low-risk limit and puts him at high risk of liver disease, high blood pressure, injuries and dependence. It is worth knowing whether he also drinks in the morning or has withdrawal."}], "yourTurn": [{"q": "Pooja drinks three 650 ml bottles of strong beer (8% alcohol) at a party. Roughly how many standard drinks is that?", "a": "Each bottle has about 650 times 0.08, which is 52 ml of alcohol, or about 41 g; three bottles is about 123 g, or about 12 standard drinks: heavy binge drinking."}]}
:::

No amount of alcohol is fully safe for health. Many services advise those who do drink to stay at or below 2 standard drinks a day, with at least two days a week without any.

### Short tests that help you ask
A [[screening test = a short set of questions that shows who needs a closer look]] does not make a diagnosis. It opens the talk. The one to know best is **AUDIT**: ten questions on drinking, with a score from 0 to 40. Look at what each band asks you to do.

| AUDIT score | Suggests | What to do |
|---|---|---|
| 0 to 7 | Low risk | Give simple information |
| 8 to 15 | Hazardous drinking | Give clear, brief advice |
| 16 to 19 | Harmful drinking | Brief counselling and follow-up |
| 20 and above | Possible dependence | Full assessment by a specialist |

**CAGE** has four questions: Cut down, Annoyed, Guilty, Eye-opener. The [[eye-opener = a drink on waking to stop the shakes or steady the nerves]] is the most telling. Two or more yes answers suggest a problem. **ASSIST** covers all substances. The **Fagerström** test measures nicotine dependence.

:::deeper What blood and urine can add
Tests support a history. They never replace it.

- **GGT**, a liver enzyme, rises with heavy drinking and falls within weeks of stopping.
- **MCV**, the size of the red cells, rises slowly and falls slowly.
- **AST more than twice ALT** suggests liver damage from alcohol.
- **CDT and PEth**, where a laboratory offers them, point to heavy drinking in recent weeks.
- A **urine drug screen** can be wrong in both directions. If a result has legal weight, a second, more exact method must confirm it.
:::

:::recall
1. Name five habits of a good substance history. || Ask everyone routinely, start with less sensitive substances, use neutral words, assume a higher amount, see the person alone.
2. Why is the first use of the day an important question? || Morning use (an "eye-opener") suggests withdrawal relief and dependence.
3. How many grams of alcohol are in an Indian standard drink? || About 10 g.
4. What AUDIT score suggests possible dependence? || 20 or more.
:::

:::mcq
Q: Which question is most likely to get an honest answer about heavy drinking?
- 'You don't drink much, do you? You don't look like a drinker.'
- 'Are you an alcoholic, or is it still under your control?'
- *'On a typical day, do you drink half a bottle or a full bottle?'
- 'Your wife says you drink too much. Is she right about that?'
> The bottle question treats heavy drinking as ordinary and lets him correct you downwards. "You don't drink much, do you?" tells him that he does not look like a drinker, so he says no. "Are you an alcoholic, or is it under control?" puts a label on him. "Your wife says you drink too much" sets him against her.

Q: An AUDIT score of 22 suggests:
- Low-risk drinking, needing no further step
- Hazardous drinking only, needing brief advice
- *Possible dependence, needing full assessment
- No drinking at all during the past year
> 20 or more points to possible dependence and needs a full assessment. Low-risk drinking, needing no further step, is 0 to 7. Hazardous drinking only, needing brief advice, is 8 to 15. "No drinking at all during the past year" would give a score near zero.
:::

:::mcq
Q: Meena, 34, tells you alone that she drinks every night and that lately she thinks, "It would be better not to wake up." She has no plan and says, "Please forget I said it." What do you do?
- Respect her wish, and ask about it again at the next visit
- *Ask gently for more, and tell your senior the same day
- Tell her husband first, so that he can remove the alcohol
- Finish the AUDIT, and note the thought in the file only
> Any thought of not wanting to live is asked about calmly and told to a senior the same day, even without a plan. To wait for the next visit may be too late. To tell her husband first breaks her trust, and he may be part of the trouble. A note in the file only leaves her alone with the risk.
:::

## 1.5 Level check · Starting [core][starting]
Twelve or more right out of fifteen opens the Beginner level.

:::mcq
Q: Drinking a lot at weekends and driving afterwards, with no harm yet, is:
- Low-risk (social) use
- *Risky (hazardous) use
- Addiction (dependence)
- Withdrawal
> Risky use means a high chance of harm that has not happened yet, and driving after a lot of alcohol is exactly that. Low-risk social use is rare and light. Addiction, or dependence, needs lost control. Withdrawal is what comes after stopping.

Q: Which is one of the four Cs of addiction?
- Calm
- *Craving
- Confidence
- Courage
> Craving is one of the four, with control lost, compulsion and consequences ignored. Calm, confidence and courage are feelings people may look for in a drink, but they do not mark addiction.

Q: Addictive substances all raise which chemical in the brain's reward system?
- Insulin
- *Dopamine
- Adrenaline only
- Melatonin
> Dopamine marks the substance as important. Insulin controls blood sugar. Adrenaline prepares the body for danger and is not the common path. Melatonin helps to set sleep time.

Q: Needing more of a substance to get the same effect is called:
- Withdrawal
- *Tolerance
- Craving
- Relapse
> Needing more for the same effect is tolerance. Withdrawal is feeling ill without it. Craving is the urge to use. Relapse is a return to use after stopping.

Q: Shaking, sweating and fear on waking, relieved by a drink, are signs of:
- Intoxication
- *Alcohol withdrawal
- Tolerance only
- Opioid overdose
> The body is missing alcohol, and a drink takes the shaking away: alcohol withdrawal. Intoxication comes with drinking, not on waking without it. Tolerance only means needing more. Opioid overdose makes a person hard to wake, with slow breathing.

Q: Runny nose, yawning, goosebumps and diarrhoea a day after stopping heroin are signs of:
- Alcohol withdrawal
- *Opioid withdrawal
- Cannabis intoxication
- Methanol poisoning
> These are the opposite of what opioids do, so this is opioid withdrawal. Alcohol withdrawal shows shaking and sweating. Cannabis intoxication shows red eyes and hunger. Methanol poisoning shows blurred vision and stomach pain.

Q: Why can craving return months after detox?
- The person is not trying, and family and friends are too kind to say so
- *Cues and stress trigger learned craving, and control systems are weaker
- Withdrawal lasts for years, and the shaking and sweating come and go
- Tolerance has increased, and the body asks for more than it did before
> Cues and stress wake up learned craving, and the brain's control is still weaker. "The person is not trying, and family and friends are too kind to say so" is blame, not an explanation. Withdrawal, with shaking and sweating, ends within days or weeks, not years. Tolerance falls after detox, so the body does not ask for more than before.

Q: Charas is a form of:
- Opioid
- Alcohol
- *Cannabis
- Tobacco
> Charas is the resin of the cannabis plant. An opioid would be heroin or doda. Alcohol would be mahua or toddy. Tobacco would be khaini or gutka.

Q: Brown sugar is a street name for:
- Methamphetamine
- *Heroin
- Cannabis
- Cocaine
> Brown sugar and smack are names for heroin. Methamphetamine is often sold as "yaba". Cannabis goes by bhang, ganja or charas. Cocaine is a white powder used mostly at city parties.

Q: In India, smokeless tobacco is:
- Rare outside the villages
- *More common than smoking
- Harmless, unlike smoking
- Illegal in every state
> More people chew or rub tobacco than smoke it. It is not rare outside the villages: gutka and khaini are found everywhere. It is not harmless, unlike what many think, because it causes mouth cancer. It is not illegal in every state, although many states ban gutka.

Q: A doctor asks about alcohol while the patient's husband answers for her. The best approach is:
- Accept the husband's answer, since he lives with her every day
- *See the patient alone for part of the interview, routinely
- Ask her in front of him, clearly, whether she is an alcoholic
- Skip the question now, and wait until she speaks about it herself
> Seeing every patient alone for some minutes lets her speak safely. The husband's answer, even if he lives with her every day, may hide the truth. To ask in front of him whether she is an alcoholic brings shame and a no. To skip the question and wait until she speaks leaves her without help.

Q: Which question is least helpful?
- 'How much do you drink on a typical day?'
- 'When did you last try to stop?'
- *'You're not an addict, are you?'
- 'What do you like about drinking?'
> "You're not an addict, are you?" carries a label and asks for a no. "How much do you drink on a typical day?" is neutral and exact. "When did you last try to stop?" tells you about control. "What do you like about drinking?" opens an honest talk.

Q: About how many grams of alcohol are in an Indian standard drink?
- 1 g
- *10 g
- 50 g
- 100 g
> An Indian standard drink holds about 10 g. 1 g is a sip. 50 g is about five drinks. 100 g is about ten drinks.

Q: An 'eye-opener' drink in the morning suggests:
- Low-risk use of quite a small amount
- *Withdrawal relief and possible dependence
- Social drinking with friends from work
- Cannabis use on the evening before
> A drink on waking treats the shakes of the night, so it suggests withdrawal and possible dependence. Low-risk use, even of quite a small amount, does not start in the morning. Social drinking with friends does not either. Cannabis use has nothing to do with this word.

Q: Which statement about recovery is true?
- People with addiction never recover, so the only aim is to limit the harm to the family
- *Many people recover, often with help, and relapse is a common part of the journey
- Recovery happens only in hospital, where the person is kept away from every cue for a year
- One relapse means treatment has failed, and the same treatment should not be offered again
> Many recover, often with help, and a relapse on the way is common. "People with addiction never recover, so the only aim is to limit the harm to the family" is false. Recovery does not happen only in hospital, away from every cue; most of it happens at home. One relapse does not mean that treatment has failed or should not be offered again, it means the plan needs a change.
:::

`;
