/* Module · Psychological assessment and testing, Parts III and IV (Advanced level and exam zone). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: building, adapting, interpreting and reporting

## 3.1 Building a test, step by step [core][advanced]
Every test you have met was once a rough list on somebody's desk. When you know how a test is built, you know where it can go wrong, and what to ask before you trust it.

### Ten steps, one after another
A test is not finished when the questions are written. That is step 3 of 10. Tap through the chain once to see the whole road.

:::widget flow
{"title":"The ten steps of test construction","layout":"chain","nodes":[{"id":"1","label":"Define the construct"},{"id":"2","label":"Blueprint"},{"id":"3","label":"Write item pool","detail":"Two or three times the final number of items."},{"id":"4","label":"Expert review","detail":"Content validity and cultural fit."},{"id":"5","label":"Pilot","detail":"Try-out on a small similar group."},{"id":"6","label":"Item analysis","detail":"Difficulty, discrimination, item-total correlation, distractors."},{"id":"7","label":"Factor structure"},{"id":"8","label":"Reliability"},{"id":"9","label":"Validity"},{"id":"10","label":"Norms and manual"}]}
:::

We will follow one example: Sana, a scholar in Lucknow, wants a scale for exam anxiety in Indian college students.

### Steps 1 to 3: idea, plan, items
**Define the construct.** What exactly is exam anxiety? Sana decides on three parts: worry, body signs and avoidance. This step is skipped most often, and it spoils more tests than any other. If the idea is foggy, no statistics can clear it later.

**Make a blueprint.** A [[blueprint = a table that says how many items each part of the test will have]] stops one part from taking over. Sana plans 10 items for each of the three.

**Write too many items.** She writes 80 to end up with about 30. The best come from students' own words: "The night before, I read the same page five times."

### Steps 4 to 6: experts, pilot, item analysis
**Expert review.** Five psychologists judge each item. Does it belong? Is anything missing? Is it clear? This is where content validity comes from.

**Pilot.** Thirty students try the draft and say which words confuse them. A pilot is about understanding and time, not yet about numbers.

**Item analysis.** Now several hundred students answer. Items that everybody answers alike, or that do not go with the rest, are dropped. How this is counted is the next section, [[item analysis -> assessment/3.2]].

### Steps 7 to 10: structure, quality, norms
**Structure.** Factor analysis shows whether the items really fall into three groups. It should be done twice, on two different samples: first to find the pattern, then to test it. See [[factor analysis -> statistics/3.7]].

**Reliability and validity.** Is the score steady? Does it agree with other measures of anxiety, and not with unrelated things?

**Norms and manual.** The final test goes to a large group chosen to look like the whole population. This is [[standardisation = giving the final test under fixed conditions to a large typical group to make norms]]. The manual then tells others exactly how to give, score and read it.

### Which step is this?
:::widget sort
{"prompt":"Which step of test construction is this?","buckets":["Blueprint","Expert review","Pilot","Item analysis","Standardisation"],"items":[{"text":"A table showing 10 items each for worry, body symptoms and avoidance","bucket":0},{"text":"Five clinical psychologists rate whether each item fits exam anxiety in Indian students","bucket":1},{"text":"Thirty students try the draft and say two Hindi words are confusing","bucket":2},{"text":"Dropping items that almost everyone answers the same way","bucket":3},{"text":"Testing 2400 students across six states, balanced for sex, region and type of college","bucket":4}]}
:::

### Choosing the form of the question
Every form of question brings its own problem. Know it before you choose.

{rows}
| Form | Good for | Watch out for |
|---|---|---|
| **Multiple choice** | Ability and knowledge | Wrong options that nobody would pick; hints in the wording |
| **True or false** | Symptoms and traits | Guessing; saying "true" to everything |
| **Likert** (agree to disagree) | Attitudes, traits, symptoms | Always the middle, or always the ends |
| **Forced choice** | Making faking harder | Scores that cannot be compared between people |
| **Open answer** | Rich clinical material | Two scorers who do not agree |

### People do not only answer the question
They also answer in a style. A [[response bias = a habit of answering that has nothing to do with what the item asks]] can look exactly like a real result.

- **Social desirability**: answering to look good. Use neutral words.
- **Acquiescence**: agreeing with everything. Ask some items in the opposite direction.
- **Central tendency**: always choosing the middle.
- **Faking bad**: showing more illness than there is, perhaps for compensation. Add items that very few truly ill people endorse.
- **Halo effect**, in raters: one good impression colours every mark. Train raters with clear examples.

### Forty items, all in one direction
:::widget decide
{"scene":"An MPhil scholar in Lucknow is building a 'Family Stress Scale'. All 40 of her items are worded so that 'agree' means more stress, for example 'My family puts pressure on me'.","ask":"What is the main design flaw and the fix?","choices":[{"label":"No flaw; consistent wording makes it easier to answer","verdict":"harm","outcome":"People who tend to agree with everything get inflated stress scores; reliability looks high but validity suffers.","why":"All items keyed in one direction confound stress with acquiescence."},{"label":"Acquiescence bias; include reverse-keyed items such as 'My family respects my decisions', and check that they correlate negatively with the others","verdict":"best","outcome":"The revised scale separates agreeable responders from genuinely stressed ones.","why":"Balanced keying controls for acquiescence. Reverse items must be clear, not confusing double negatives."},{"label":"Make every item a double negative to force careful reading","verdict":"ok","outcome":"Many respondents misread items; errors rise.","why":"Double negatives add noise, especially in translation."}]}
:::

:::deeper What a modern test must also show
**The same meaning in every group.** Before you say that women are more anxious than men, show that the scale works in the same way in both. This is called **measurement invariance**. It is tested step by step: the same structure, the same strength of items, the same starting points.

**Patients helped to write it.** For clinical scales, people who have the problem should be asked whether the items miss anything.

**More proof for bigger decisions.** A scale that is good enough to compare two groups in a thesis may be far too weak to decide about one student.
:::

:::recall
1. List the ten steps of test construction. || Define construct; blueprint; item pool; expert review; pilot; item analysis; structure (factor analysis); reliability; validity; norms and manual.
2. What is a blueprint (table of specifications)? || A plan that sets how many items of which type cover each part of the construct.
3. How do you reduce acquiescence bias? || Mix positively and negatively keyed items.
4. Why include a lie or infrequency scale? || To detect socially desirable responding or exaggeration.
:::

:::mcq
Q: Experts rating whether items represent the full construct provide evidence of:
- Test-retest reliability
- *Content validity
- Predictive validity
- Norms
> Experts who check whether the items cover the construct give content validity. Test-retest reliability needs two dates. Predictive validity needs a later outcome. Norms need a large sample of ordinary people.

Q: A respondent chooses "neither agree nor disagree" for almost every item. This is:
- Acquiescence (yes)
- *Central tendency bias
- Faking bad on purpose
- Halo effect in rating
> Always choosing the middle is central tendency bias. Acquiescence is agreeing with everything. Faking bad on purpose is showing more illness than there is. The halo effect in rating belongs to raters, not to the person who answers.
:::

:::mcq
Q: Joseph has written 60 good items for a scale of homesickness. He wants to give it to 2,000 students at once and make norms. What is he leaving out?
- Nothing, because a large sample repairs weak items by itself
- *The expert review, the pilot and the analysis of the items
- Only the manual, which can be printed after the norms are done
- A second set of 60 items, so that two forms exist from the start
> Unclear or weak items must be found by review, pilot and item analysis before norms are made. A large sample repairs nothing, it only gives exact numbers about bad items. The manual does come last, but more than that is missing. A second set of items is useful sometimes and is not required.
:::

## 3.2 Item analysis and item response theory [core][advanced]
Sana has answers from several hundred students. Now each item has to earn its place. There is an older way to check it, and a newer one.

### How hard is the item?
The [[difficulty index = the share of people who get an item right, written as p]] is simply the share who answer correctly.

- p = 0.90 means that 90 in 100 get it right: an **easy** item.
- p = 0.20 means that 20 in 100 get it right: a **hard** item.

So a **high** p means **easy**. The name confuses everybody once.

Why not use easy items only? An item that everyone gets right tells you nothing about who knows more. To spread people out, most items should lie between about **0.3 and 0.7**. With multiple choice, aim a little higher, because some people guess correctly.

### Does it separate strong from weak?
A good item is passed by those who do well on the whole test and failed by those who do badly. The [[discrimination index = how much better the top group does on an item than the bottom group, written as D]] measures this.

1. Order the people by total score.
2. Take the **top 27 per cent** and the **bottom 27 per cent**.
3. **D = share correct in the top group minus share correct in the bottom group.**

| D | What to do |
|---|---|
| 0.40 or more | Very good, keep |
| 0.30 to 0.39 | Good, keep |
| 0.20 to 0.29 | Usable, try to improve |
| Below 0.20 | Weak, rewrite or drop |

A **negative** D means that weak people do better than strong ones. Something is wrong with the item: perhaps the key, perhaps a trick in the wording.

### Two more checks
The [[item-total correlation = how closely one item goes along with the total of the other items]] shows whether the item pulls in the same direction as the rest. For symptom scales, where nothing is right or wrong, this is the main check.

In multiple choice, look at the **wrong options** too. They are called distractors. Each should attract some weak candidates. An option that nobody picks does no work, so replace it.

### Analyse item 12 yourself
:::widget worked
{"title":"Analysing one item","steps":[{"q":"200 students take a 40-item test. For item 12, in the top 27 per cent (54 students), 45 answered correctly; in the bottom 27 per cent (54 students), 18 answered correctly. Overall, 110 of 200 got it right. What is the difficulty index?","a":"p = 110 out of 200 = 0.55. Moderate difficulty, in the useful range."},{"q":"What is the discrimination index?","a":"Upper: 45 out of 54 = 0.83. Lower: 18 out of 54 = 0.33. D = 0.83 minus 0.33 = 0.50. Excellent discrimination."},{"q":"Option C was chosen by 0 students in either group. What does that tell you?","a":"Option C is a non-functioning distractor. Replace it with a plausible wrong answer."}],"yourTurn":[{"q":"Item 27: upper group 20 out of 54 correct, lower group 26 out of 54 correct. Compute D and decide what to do.","a":"Upper 0.37, lower 0.48, D = minus 0.11. Negative discrimination: low scorers do better. Check the answer key and wording; revise or drop the item."}]}
:::

### The weak point of the old way
Give the same item to first-year students and to professors. For one group it is hard, for the other it is easy. So p and D describe the item **and the group together**. Change the group, and the numbers change.

The old way also gives one SEM for everyone. But a test for average students measures a very gifted one badly.

**Item response theory** (IRT) repairs both. It puts people and items on **one common scale**. Then it asks: how likely is a person at this level to get this item right? The person's level on the scale is called [[theta = a person's level of the ability or trait in item response theory]].

### One curve for every item
Draw the ability from left to right, and the chance of a right answer upwards. You get an S-shaped line, the **item characteristic curve**. At the far left almost nobody succeeds. At the far right almost everybody does. Three numbers describe the curve:

- **b, difficulty**: where the curve stands. It is the level at which the chance is 50 per cent. A harder item stands further right.
- **a, discrimination**: how **steep** the middle is. A steep curve separates people sharply at that level.
- **c, guessing**: the **floor** on the left. Even someone who knows nothing gets some multiple-choice items right.

When there is guessing, b marks the point halfway between the floor and 100 per cent.

### How high is the guessing floor?
:::widget guess
{"prompt":"In a four-option multiple-choice test analysed with a three-parameter IRT model, what would you expect the guessing parameter (c) to be for an item where weak candidates simply guess?","min":0,"max":100,"unit":"per cent chance at the lowest ability","answer":[20,25],"reveal":"About 25 per cent (one in four), sometimes a little lower because good distractors attract weak candidates. The c parameter sets the floor of the item curve.","clinician":"In practice c is often estimated somewhat below 1 over the number of options because attractive distractors pull low-ability examinees below chance. Three-parameter models need large samples (often over 1000) to estimate c stably; many test developers fix c or use two-parameter models instead."}
:::

### Three models
They differ only in how many of these numbers they allow to change from item to item.

| Model | Uses | Typical use |
|---|---|---|
| **One-parameter (Rasch)** | b only | Simple and strict; also works with fairly small samples |
| **Two-parameter** | b and a | Symptom and personality scales |
| **Three-parameter** | b, a and c | Multiple-choice exams with very many candidates |

For answers in steps, such as "never, sometimes, often", there are versions with several curves for each item.

### Old and new, side by side
:::widget flow
{"title":"Classical test theory or item response theory?","layout":"tree","nodes":[{"id":"r","label":"Two ways to model a test"},{"id":"c","label":"Classical test theory","parent":"r","detail":"Observed score = true score + error. Statistics such as p and D depend on the sample."},{"id":"i","label":"Item response theory","parent":"r","detail":"Models the chance of each answer from the person's trait level (theta)."},{"id":"c1","label":"One SEM for everyone","parent":"c"},{"id":"c2","label":"Simple, small samples","parent":"c"},{"id":"i1","label":"Precision varies by trait level","parent":"i","detail":"The information function shows where the test measures well."},{"id":"i2","label":"Adaptive testing and DIF","parent":"i","detail":"Needs large samples and model fit."}]}
:::

IRT is not always better. It needs large samples, one main ability behind the items, and a check that the model fits. For a small college study, the old way is honest and enough.

### What the new way makes possible
- **Knowing where a test is sharp.** A depression scale may measure severe depression well and mild depression poorly. The [[information function = a curve showing at which levels a test measures most exactly]] shows this.
- **Tests that adapt.** The computer gives a harder item after a right answer and an easier one after a wrong answer. This is [[computerised adaptive testing = a test in which the computer picks each next item from your earlier answers]]. It reaches an exact score with fewer items.
- **Fair comparison of forms.** Two different papers can be put on one scale.

### When an item is unfair to one group
Take two women who are equally depressed, one Hindi speaking and one Tamil speaking. If one of them is more likely to say yes to "My chest feels heavy", the item works differently in the two languages. This is [[differential item functioning = an item works differently for groups who have the same level of the trait]] (DIF).

Note the words "equally depressed". If one group is really more depressed, more yes answers are not DIF. They are simply true.

:::deeper What a thesis with Rasch analysis should report
Report how well each item fits the model, with the infit and outfit values. Report how well the scale separates people into levels, and whether any item shows DIF for sex, age or language.

Check two assumptions. **One dimension**: one main ability explains the answers. **Local independence**: once you know a person's level, one answer does not help to predict another. Two questions about the same reading passage often break this second rule.
:::

:::recall
1. Define the difficulty index and the discrimination index. || Difficulty (p): proportion answering correctly. Discrimination (D): proportion correct in the top 27 per cent minus proportion correct in the bottom 27 per cent.
2. What does a negative D suggest? || A faulty item (ambiguous or wrongly keyed): low scorers outperform high scorers.
3. What are the a, b and c parameters in IRT? || a: discrimination (slope); b: difficulty (location where success is 50 per cent); c: guessing (lower asymptote).
4. What is differential item functioning? || When people of equal trait level from different groups have different probabilities of answering an item, flagging possible bias.
5. What does computerised adaptive testing do? || Chooses each next item from previous responses to reach a precise score with fewer items.
:::

:::mcq
Q: An item answered correctly by 90 per cent of test-takers has a difficulty index of:
- 0.10
- *0.90
- 0.50
- Cannot be calculated
> p is the share who are right, so 90 per cent gives 0.90. 0.10 is the share who are wrong. 0.50 would mean half were right. It can be calculated from exactly this number.

Q: In IRT, a steep item characteristic curve indicates:
- High guessing
- *High discrimination
- Low difficulty
- Poor reliability
> A steep curve separates people sharply, so it means high discrimination. High guessing lifts the floor of the curve. Low difficulty moves the curve to the left. Poor reliability cannot be read from one curve.

Q: Rasch models estimate:
- Difficulty, discrimination and guessing
- *Difficulty only, with discrimination fixed
- Only reliability, one value for the test
- Only validity, one value for the test
> The Rasch model lets only difficulty change and keeps discrimination fixed. Difficulty, discrimination and guessing together belong to the three-parameter model. "Only reliability, one value for the test" and "only validity" are not item parameters: they describe a whole test.
:::

:::mcq
Q: In a nursing exam, 70 per cent of the weakest students and 40 per cent of the strongest get item 9 right. What should be done first?
- Keep it, because more than half of the students are right
- Keep it, because strong students need a hard item as well
- Give it double marks, because it surprises strong students
- *Check the key and the wording, because D is negative
> D is 0.40 minus 0.70, which is minus 0.30, so the key or the wording is probably wrong. That more than half are right only shows it is not too hard. A hard item is fine when strong students still do better, and here they do worse. Double marks would reward the wrong students.
:::

## 3.3 Calculations you must be able to do [core][advanced]
You have met all these ideas in words. Here are the numbers. Write the formula first, put in the values, and only then calculate. You will need nothing beyond a square root.

### From raw score to z, T and IQ
- **z = (raw score minus mean) divided by SD**
- **T = 50 + 10z**
- **IQ = 100 + 15z**

Always go through z. It says how many steps from the average the person stands, and the other scores only rename it.

:::example One score, four names
A raw score is 65. The mean is 50 and the SD is 10. So z = 15 divided by 10 = **1.5**. T = 50 + 15 = **65**. On an IQ scale it would be 100 + 22.5 = **122.5**. That is about the **93rd percentile**.
:::

:::widget link
{"home":"assessment/1.4","kind":"curve","title":"Check it on the normal curve","note":"Set z to 1.5 and read the percentile, about 93. Then set it to minus 1 and you get about 16."}
:::

### A longer test is a steadier test
One question about history can go wrong by luck. Fifty cannot all go wrong by luck. The **Spearman-Brown formula** says how much is gained:

**new reliability = (k times r) divided by (1 + (k minus 1) times r)**

Here r is the reliability now, and k is how many times longer the test becomes.

:::example From half a test to the whole
Two halves of a test correlate 0.60. Each half is only half the test, so k is 2. Then 2 times 0.60 = 1.20, divided by 1.60 = **0.75**.
:::

### Will the corrected value be higher?
:::widget reveal
{"prompt":"A test has a split-half reliability of 0.90 before correction. Will the Spearman-Brown corrected value be higher or lower, and why?","answer":"Higher, about 0.95. The halves are each only half as long as the full test, and longer tests (with similar items) are more reliable, so the correction estimates the full-length reliability upward."}
:::

### The size of the error
**SEM = SD times the square root of (1 minus reliability)**

With an SD of 15 and a reliability of 0.91, 1 minus 0.91 is 0.09. The square root is 0.3. So the SEM is 15 times 0.3 = **4.5**.

For a **95 per cent band**, go 1.96 SEMs to each side. In your head, use 2. Here it is about 9 points up and down. As reliability rises, the band gets narrower. With perfect reliability it would vanish.

### Try the band around an IQ of 82
:::widget worked
{"title":"SEM and a confidence band for an IQ","steps":[{"q":"A full scale IQ has SD 15 and reliability 0.96. What is the SEM?","a":"15 times the square root of 0.04 = 15 times 0.2 = 3."},{"q":"What is the 95 per cent band around a score of 82?","a":"82 plus or minus 1.96 times 3, about plus or minus 6: roughly 76 to 88."},{"q":"How would you report it?","a":"'Full scale IQ 82 (95 per cent confidence interval 76 to 88), in the low average range.'"}],"yourTurn":[{"q":"A subtest has SD 3 and reliability 0.75. Find the SEM and the 95 per cent band around a scaled score of 7.","a":"SEM = 3 times the square root of 0.25 = 1.5. Band about 7 plus or minus 3, so 4 to 10: wide, so single subtests must be read cautiously."}]}
:::

### One more name for internal consistency
When each item is only right or wrong, internal consistency is found with the **Kuder-Richardson formula 20** (KR-20). **Cronbach's alpha** is the general form of it, for items with several steps. Think of KR-20 as alpha for right and wrong answers. All the formulas stand together in [[reliability by the numbers -> statistics/3.6]].

### Two facts about validity numbers
**Square it.** A test correlates 0.50 with later marks. Then 0.50 squared = 0.25. It explains only **25 per cent** of the differences in marks. The other 75 per cent comes from other things. This keeps you modest about selection tests.

**It has a ceiling.** Validity cannot be higher than the **square root of the reliability**. With a reliability of 0.64, the ceiling is 0.80. A shaky ruler cannot measure truly, however good the idea behind it.

### Screening, in four small divisions
Draw the table with four boxes first. Then:

- **Sensitivity** = true positives divided by **all who have it**
- **Specificity** = true negatives divided by **all who do not have it**
- **PPV** = true positives divided by **all who test positive**
- **NPV** = true negatives divided by **all who test negative**

The top number is always the group that was sorted correctly. Only the bottom changes. If you forget what a word means, go back to [[cut-offs and base rates -> assessment/2.1]].

### All of it on one case
:::widget worked
{"title":"Four calculations, one case","steps":[{"q":"Ananya's raw score on an anxiety scale is 38. The norm mean is 30 and SD is 4. What is her z-score and T-score?","a":"z = (38 minus 30) divided by 4 = 2.0. T = 50 + 20 = 70."},{"q":"The scale's reliability is 0.84 and its T-score SD is 10. What is the SEM in T-score units, and the 95 per cent band?","a":"SEM = 10 times the square root of 0.16 = 10 times 0.4 = 4. The 95 per cent band is about 70 plus or minus 8, so roughly 62 to 78."},{"q":"The scale's validity against a clinical diagnosis is 0.60. How much of the variation in diagnosis does it explain?","a":"0.60 squared = 0.36, about 36 per cent."},{"q":"What is the maximum validity this scale could have, given its reliability?","a":"The square root of 0.84, about 0.92."}],"yourTurn":[{"q":"A 20-item test has reliability 0.70. What would its reliability be if you made it 40 items long with similar items?","a":"k = 2: (2 times 0.70) divided by (1 + 0.70) = 1.40 divided by 1.70 = about 0.82."},{"q":"In a study of 200 people, a screen gives 40 true positives, 10 false negatives, 30 false positives and 120 true negatives. Compute sensitivity, specificity and PPV.","a":"Sensitivity = 40 out of 50 = 80 per cent. Specificity = 120 out of 150 = 80 per cent. PPV = 40 out of 70 = about 57 per cent."}]}
:::

### Four more formulas for depth
{rows}
| What you want to know | How |
|---|---|
| How strong would the link be with perfect tests? (**correction for attenuation**) | Observed correlation divided by the square root of (reliability one times reliability two) |
| How far off is a prediction? (**standard error of estimate**) | SD of the outcome times the square root of (1 minus validity squared) |
| Do two scores really differ? (**standard error of the difference**) | Square root of (first SEM squared plus second SEM squared) |
| Has she really changed? (**reliable change index**) | Difference divided by the standard error of the difference; above 1.96 is more than chance |

:::example Is the change real?
The SEM of a scale is 3 each time. The error of the difference is the square root of (9 + 9), about 4.2. Leela falls from 30 to 20. 10 divided by 4.2 is about 2.4. That is above 1.96, so the change is more than wobble.
:::

:::deeper When is a selection test worth using?
Not only when its validity is high. Two more numbers matter. How many applicants would do well anyway? And how many can you choose?

If you must take 9 of every 10 applicants, even a very good test helps little. If you can take 1 in 10, a modest test helps a lot. The Taylor-Russell tables put these three numbers together.
:::

:::recall
1. Write the formulas for z, T and deviation IQ. || z = (X minus mean) divided by SD; T = 50 + 10z; IQ = 100 + 15z.
2. Write the Spearman-Brown formula. || New r = kr divided by (1 + (k minus 1)r).
3. Write the formula for the SEM. || SD times the square root of (1 minus reliability).
4. What is the ceiling on a test's validity? || The square root of its reliability.
5. What does squaring a validity coefficient give? || The proportion of criterion variance explained.
:::

:::mcq
Q: A test has SD 10 and reliability 0.96. Its SEM is:
- 0.4
- *2
- 4
- 9.6
> 1 minus 0.96 is 0.04, its square root is 0.2, and 10 times 0.2 is 2. 0.4 comes from forgetting the square root. 4 comes from misplacing it. 9.6 is the SD times the reliability.

Q: A split-half correlation of 0.50 corrected by Spearman-Brown becomes about:
- 0.25
- 0.50
- *0.67
- 1.00
> 2 times 0.50 is 1.0, and 1.0 divided by 1.5 is about 0.67. 0.25 is the square and has no use here. 0.50 is the value before correction. 1.00 would mean no error at all.

Q: A validity coefficient of 0.40 means the test explains about what share of criterion variance?
- 40 per cent
- *16 per cent
- 4 per cent
- 60 per cent
> 0.40 squared is 0.16, so 16 per cent. 40 per cent forgets to square. 4 per cent puts the decimal point wrongly. 60 per cent is just what is left from 40.
:::

:::mcq
Q: On a memory test the mean is 20 and the SD is 4. Bina scores 14. What is her T-score?
- 14, because the T-score is the raw score
- *35, because she is 1.5 SDs below the mean
- 40, because she is one SD below the mean
- 65, because she is 1.5 SDs from the mean
> z is (14 minus 20) divided by 4, which is minus 1.5, and 50 minus 15 is 35. The raw score is not a T-score. 40 would need a raw score of 16. 65 has the right distance but the wrong side, because she is below the mean.
:::

## 3.4 Adapting tests for India and testing fairly [core][advanced]
Most famous tests were made in rich countries, in English, for city people who went to school. India has 22 scheduled languages and very unequal schooling. So here the first question is often not "What is her score?" but "Is this test fair to her?"

### Three ways a test can be unfair
A test is [[biased = giving wrong results for a whole group, not just for one person]] when its errors all fall on the same people. Look at where the problem sits.

{rows}
| Bias | Where the problem sits | Example |
|---|---|---|
| **Construct bias** | The idea itself is different | Speaking up to elders: healthy in one family, rude in another |
| **Method bias** | The way of testing | A timed paper for someone who has never held a pen |
| **Item bias** | One item | A question about snow, or a word used only in one region |

You cannot repair the first with a better translation. The third can be repaired item by item.

### From English to Odia
Follow the chain. Notice that translation is only the second of seven boxes.

:::widget flow
{"title":"Adapting a test for an Indian language","layout":"chain","nodes":[{"id":"d","label":"Decide","detail":"Adapt an existing test or build a local one?"},{"id":"t","label":"Translate","detail":"Bilingual experts write the new version."},{"id":"b","label":"Back-translate","detail":"Different translators turn it back into the original; compare meanings."},{"id":"c","label":"Cultural review","detail":"Replace unfamiliar pictures, names, money and food."},{"id":"i","label":"Cognitive interviews","detail":"Ask people what they think each item means."},{"id":"p","label":"Pilot and DIF","detail":"Check item statistics and differential item functioning across groups."},{"id":"n","label":"Local norms","detail":"Reliability, validity and norms stratified by education and region."}],"caption":"A translation alone is not an adaptation."}
:::

### Why the middle steps matter
[[Back-translation = a second translator turns the text back into the first language, to check the meaning]] catches lost meaning. "I feel blue" may come back as "I feel the colour blue".

But a sentence can be correct and still not work. So next you ask ordinary people: "What does this question mean to you? How did you choose your answer?" This is [[cognitive interviewing = asking people to explain how they understood an item and chose their answer]]. A woman may say she has no "tension" and then tell you about burning in her head every night. She understood the word differently.

Last come numbers: do the items work alike in both groups, and what do ordinary local people score?

### Elders in Odisha
:::widget decide
{"scene":"A district hospital in Odisha wants to use a Western memory test with a picture of a fire hydrant and a list of English words, translated into Odia, to screen older adults for dementia. Most patients have had less than four years of schooling.","ask":"What is the best plan?","choices":[{"label":"Use it as translated, with the original cut-off","verdict":"harm","outcome":"Many healthy, unschooled elders 'fail' and are wrongly told they have dementia.","why":"Item content, method and norms are unsuitable; low education alone lowers scores."},{"label":"Use a tool designed or adapted for low-education Indian elders (for example the HMSE or an ICMR Neurocognitive Tool Box test in Odia if available), with education-adjusted norms, plus an informant interview on daily functioning","verdict":"best","outcome":"Screening becomes fairer and more accurate; the informant interview catches real decline.","why":"Culturally and educationally appropriate tools and functional history are essential for valid dementia screening in India."},{"label":"Lower the cut-off by a few points and use it anyway","verdict":"ok","outcome":"Fewer false positives, but item bias (the hydrant, English-origin words) remains.","why":"Adjusting the cut-off helps a little but does not fix construct, method and item bias."}]}
:::

### Old norms, new children
:::widget guess
{"prompt":"The Flynn effect describes a rise in raw IQ test performance across generations in many countries during the twentieth century. Roughly how many IQ points per decade?","min":0,"max":10,"unit":"IQ points per decade","answer":[3,3],"reveal":"About 3 points per decade. This means a test normed 30 years ago will overestimate a child's IQ today by around 9 points, which matters a great deal near the intellectual disability boundary. Many Indian tests in common use have old norms.","clinician":"Meta-analysis estimated gains of about 2.8 full-scale points per decade worldwide from 1909 to 2013, larger for fluid than crystallised measures, with slowing and some reversals in Scandinavian and other high-income countries since the 1990s. Data from India are sparse, but rising schooling and nutrition make norm obsolescence a real concern. Some US courts have accepted Flynn adjustments in capital cases; in Indian disability certification, report the norm date and interpret scores near the cut-off cautiously."}
:::

This matters most near an IQ of 70. A test with norms from 30 years ago can make a child look about 9 points brighter than she is. She may then lose help she has a right to.

### Indian tools for children
{rows}
| Tool | What it is for |
|---|---|
| **Binet-Kamat**, **MISIC** | Intelligence |
| **Indian Test of Intelligence** (NIEPID) | A newer Indian IQ test, about 3 to 18 years, normed in 12 states |
| **VSMS**, Indian version | Daily skills |
| **Developmental Screening Test** | Milestones in small children |
| **ISAA**, Indian Scale for Assessment of Autism | 40 items; how much autism affects the child |
| **NIMHANS SLD battery** | Reading, writing, spelling and arithmetic by class level |

NIEPID is the national institute for people with intellectual disabilities, in Secunderabad.

### Indian tools for adults
{rows}
| Tool | What it is for |
|---|---|
| **Bhatia's Battery** | Intelligence without much language |
| **IDEAS**, Indian Disability Evaluation and Assessment Scale | How much a mental illness disables a person |
| **PGI-BBD**, **NIMHANS** and **AIIMS** batteries | Thinking skills and the brain |
| **HMSE**, **ICMR Neurocognitive Tool Box** | Dementia, also in people with little schooling |
| **Indian TAT** (Uma Chowdhury) | Stories to Indian pictures |

The big batteries are described in [[the Indian batteries -> assessment/2.6]].

### Tools that the law names
Some scales open the door to a disability certificate, so mistakes cost a family dearly. These are the points in the national guidelines as revised in November 2026.

- **Autism**: first a diagnosis with a separate diagnostic tool. Then the **ISAA** score gives the percentage. Below 70 means no autism on this scale. A child under 6 gets a temporary certificate and is seen again at 6.
- **Specific learning disability**: difficulty for at least six months in spite of proper help, and an IQ of 85 or above. Then reading, writing and arithmetic are tested.
- **Mental illness**: **IDEAS** looks at self-care, relationships, communication and understanding, and work, and adds how long the illness has lasted.

IDEAS does not count symptoms. A man who still hears voices but works and cares for his children may score low. What the certificate opens is in [[rights and certificates -> ethics-law/3.2]].

### What to write when no test fits
Often there is no perfect test. Then be open about it. Choose the least unfair one, look harder at daily life, and write: "Norms for Santali speakers with no schooling are not available. The score is likely to underestimate her ability."

**Always name the norm group, its size and its year.** Many Indian versions exist only in a thesis, with a small group from one city.

:::deeper Three levels of "the same"
When may you compare a score in Hindi with a score in English? There are three levels.

1. **The same idea** exists in both groups.
2. **The same steps**: one point more means the same amount in both. Now you can compare changes.
3. **The same starting point** too. Only now can you compare averages between groups.

Most adapted tests are shown to reach the first level, and people then use them as if they had reached the third. International guidelines for adapting tests ask for evidence at each level, and for a written record of every change.
:::

:::recall
1. Name and define the three types of test bias. || Construct (the concept differs), method (the testing procedure disadvantages a group), item (specific items function differently).
2. List the main steps of adapting a test. || Decide; translate and back-translate; cultural review; cognitive interviewing; pilot and DIF analysis; reliability, validity and local norms.
3. What is ISAA used for? || Assessing autism severity, including for disability certification.
4. What does IDEAS assess? || Disability due to mental illness: self-care, interpersonal activities, communication and understanding, work, and duration of illness.
5. Why does the Flynn effect matter in India? || Old norms inflate IQ scores today, especially important near the intellectual disability cut-off.
:::

:::mcq
Q: Translating a test into Tamil and then having a different translator translate it back into English to check meaning is called:
- Test norming
- *Back-translation
- Item analysis (IRT)
- Test equating
> A second translator turns the text back, so it is back-translation. Test norming collects scores from a large group. Item analysis looks at single items by numbers. Test equating puts two forms on one scale.

Q: A timed computer test disadvantages elderly villagers who have never used a computer. This is:
- Construct bias
- *Method bias
- Item bias
- No bias
> The way of testing, a timed computer, causes the trouble, so it is method bias. Construct bias would mean that the idea itself differs. Item bias would sit in single questions. "No bias" is wrong, because a whole group is held back.

Q: Disability due to a mental illness for certification in India is commonly assessed with:
- ISAA
- *IDEAS
- MMPI-2
- PANSS
> IDEAS measures disability from mental illness. ISAA is for autism. MMPI-2 is a personality test. PANSS rates the symptoms of schizophrenia, not disability.
:::

:::mcq
Q: A Kannada depression scale contains "I feel butterflies in my stomach", translated word for word. Many villagers ask what it means. What should the team do?
- Keep it, because the translation follows the original exactly
- Lower the cut-off for villagers, so that the total comes out right
- Drop the whole scale, because depression is not known in villages
- *Replace it with words local people use, and test it again
> The words are right and the meaning is lost, so use a local expression and check it again. Following the original exactly is what caused the problem. A lower cut-off hides one bad item and disturbs all the others. Depression is known in villages, although people may use other words for it.
:::

## 3.5 Interpreting results: profiles, effort and thinking errors [core][advanced]
The scores are on your table. Now comes the part no computer does for you: deciding what they mean, and which of them you may believe.

### Read from the top down
Go through the layers in order. Never start with the interesting detail at the bottom.

:::widget layers
{"title":"Interpret from the top down","shape":"stack","layers":[{"label":"1. Was testing valid?","detail":"Understanding, cooperation, effort, hearing, vision, language, fatigue, medicines."},{"label":"2. Global scores","detail":"Full scale IQ or overall profile, with confidence intervals."},{"label":"3. Indexes and scales","detail":"Strengths and weaknesses, checked against base rates of normal variation."},{"label":"4. Subtests and items","detail":"Only as hypotheses."},{"label":"5. Integration","detail":"History, observation, interview and informants decide what the numbers mean."}],"caption":"Most errors in reports come from starting at layer 4."}
:::

The first layer decides everything. If Kiran had no glasses, had slept two hours or did not know the language well, you may have measured that, and not his ability. **If the testing was not valid, say so and stop.**

### Two scores differ. So what?
Kiran's verbal score is 108 and his speed score is 94. Ask three questions, in this order.

1. **Is it more than error?** The manual gives the smallest difference that counts.
2. **Is it unusual?** A difference can be real and still be common. Many healthy people have gaps of 15 points.
3. **Does it fit his life?** Did he become slow after a head injury, or was he always a careful worker?

Only when all three say yes should the gap carry weight in your report.

### One bad score out of twenty
:::widget reveal
{"prompt":"A healthy adult is given 20 different cognitive test scores. If 'impaired' is defined as below the 5th percentile on any single test, roughly how many impaired scores would you expect by chance alone?","answer":"About one (5 per cent of 20). In fact, studies show that a majority of healthy people have at least one low score across a large battery. A single low score is not evidence of brain dysfunction; look for consistent patterns that fit the history."}
:::

This is why the number of tests matters. The more you give, the more low scores luck will hand you. Believe a **pattern across several tests** that fits the story.

### Did the person really try?
A low score can come from low ability. It can also come from low effort, and there are two very different reasons for that.

- **Not on purpose**: pain, tiredness, depression, fear, "why should I try?"
- **On purpose**: [[malingering = showing false or exaggerated problems on purpose, to gain something]], for example in a claim for money.

You cannot see this on a face. Experienced clinicians guess wrongly often. So use tests made for it.

### How effort is tested
{rows}
| Method | How it works |
|---|---|
| **Performance validity test**, such as the Test of Memory Malingering | It looks hard but is easy, even for most people with a brain injury. A poor score points to poor effort |
| **Signs inside ordinary tests** | For example, a very short digit span in someone who chats without trouble |
| **Symptom validity scales**, as in the MMPI | They show whether he reports far more symptoms than ill people do |

:::trap Failing does not always mean faking
People with severe dementia or intellectual disability can fail an effort test honestly. So can someone in severe pain. Use more than one sign, and look at the whole person.
:::

### Worse than tossing a coin
On a test with two choices, a person who remembers nothing gets about half right, by luck. To score clearly **below** half, he must know the right answer and avoid it. This is the strongest single sign of wrong answers on purpose.

### Mr Tiwari's claim
:::widget decide
{"scene":"Mr Tiwari, 40, is claiming compensation after a minor road accident in Bhopal with no loss of consciousness and a normal CT scan. On testing he scores below chance on a two-choice recognition memory test (worse than if he had guessed randomly), yet he remembered the route to your office and your name.","ask":"What can you conclude and how should you report it?","choices":[{"label":"He has severe memory loss from the accident","verdict":"harm","outcome":"A false report supports an invalid claim and damages trust in psychological evidence.","why":"Below-chance performance cannot come from memory loss alone; it means he knew the right answers and avoided them."},{"label":"Report that his test performance is invalid for estimating ability because of below-chance responding, which indicates deliberate wrong answers, and that the results cannot support claims of memory impairment; describe facts, not insults","verdict":"best","outcome":"The court receives an honest, evidence-based report.","why":"Below-chance scores are strong evidence of intentional underperformance. Report objectively, avoid moral language, and let the decision-maker weigh it."},{"label":"Ignore the effort test and report the memory scores","verdict":"harm","outcome":"Your report is later discredited in cross-examination.","why":"Effort testing exists precisely to tell you whether ability scores can be trusted."}]}
:::

### Our own thinking errors
The person's effort is one risk. Our own mind is the other.

- [[Confirmation bias = noticing only what fits the idea you already have]]: you expect ADHD, so you see only restlessness. Ask yourself, "What would show that I am wrong?"
- **Reading too much into small gaps**: two subtests that differ by 2 points are the same, within error.
- **Forgetting the base rate**: rare conditions are rare, also in your clinic.
- **Seeing illness in difference**: a quiet village girl is not "withdrawn" because she lowers her eyes.

These are ordinary human shortcuts, explained in [[heuristics and biases -> thinking-language/2.4]].

### Sentences that fit everybody
"You are friendly, but sometimes you doubt yourself." Did you feel understood? So does nearly everyone. This is the **Barnum effect**: vague statements feel personal. Horoscopes live on it, and so do bad reports.

Test each sentence you write: **would it also be true of the next person in the waiting room?** If yes, delete it.

:::word Writing about poor effort
Not "He is faking." Write what you saw: "His score on a test of effort was below the level expected even with a brain injury. His memory scores can therefore not be taken as a measure of his ability."
:::

:::deeper How sure can one be about malingering?
Experts grade it as possible, probable or definite. For "definite", there must be a clear outside gain and scores clearly below chance, with no better explanation such as delirium or psychosis.

Many professional bodies now advise a check of effort in **every** neuropsychological assessment, not only in court cases. When a battery is large, about half or more of healthy adults have at least one very low score. This number depends on how many tests are given and on the person's general ability.
:::

:::recall
1. In what order should test results be interpreted? || Validity of testing, global scores, index or scale level, item or subtest level as hypotheses, then integrate with all other data.
2. What does below-chance performance on a forced-choice test indicate? || Deliberate selection of wrong answers, strong evidence of non-credible performance.
3. What is the Barnum effect? || Vague, general statements feel personally accurate to almost everyone.
4. Why should one low score in a large battery not be over-read? || Many healthy people show at least one low score by chance across many tests.
:::

:::mcq
Q: The Test of Memory Malingering is best described as a:
- Projective test in which the person tells a story about unclear pictures of accidents
- *Performance validity test that looks hard but is easy even for most brain-injured patients
- Personality inventory that finds people with a habit of breaking rules and telling lies
- Rating scale for depression that is used when low mood has made the memory slow and weak
> It looks hard and is easy, so a poor score shows poor effort: it is a performance validity test. A projective test asks the person for a story about unclear pictures. A personality inventory asks about traits, such as a habit of breaking rules. A rating scale for depression scores symptoms such as low mood.

Q: A report says "Mr X is a sensitive person who sometimes worries about what others think". This kind of statement is a problem because:
- It is too long for the summary part of a report
- *It is a Barnum statement that fits almost anyone
- It uses technical terms that a family cannot follow
- It violates confidentiality by naming his worries
> It would fit nearly everyone, so it is a Barnum statement. It is not too long for a report. It uses no technical terms. It violates no confidentiality, since naming such worries gives away nothing secret.
:::

:::mcq
Q: Uma, 34, is healthy and takes 22 short tests for a study. One attention score is at the 4th percentile, and everything else is average. What is the best reading?
- She has an attention disorder and should be referred for treatment
- She made no effort, so all of the 22 scores should be thrown away
- *One low score among many is expected by chance in healthy people
- She has early frontal damage that the other tests are too weak to find
> With 22 scores, about one below the 5th percentile is expected by luck. An attention disorder needs a pattern and trouble in daily life. The other average scores show that she did make an effort. Frontal damage would show in more than one test and in her life.
:::

## 3.6 The assessment process and writing the report [core][advanced]
All the skills so far now come together in one person's case. A good assessment begins with a question and ends with an answer that somebody can use.

### Nine steps
Tap through them. Only two of the nine, steps 5 and 6, are about giving and scoring tests.

:::widget flow
{"title":"The assessment process","layout":"chain","nodes":[{"id":"1","label":"Clarify the question"},{"id":"2","label":"Plan tests"},{"id":"3","label":"Consent"},{"id":"4","label":"Interview and history"},{"id":"5","label":"Administer"},{"id":"6","label":"Score and check"},{"id":"7","label":"Interpret and integrate"},{"id":"8","label":"Write the report"},{"id":"9","label":"Feedback","detail":"Plain language, strengths included, a clear plan."}],"caption":"Every heading of the report maps to one of these steps."}
:::

### Begin with the real question
A referral often says only "Please do IQ." That is not a question. Call the sender and ask: **"What will you decide with the result?"**

- "Should she get a disability certificate?"
- "Is it dementia or depression?"
- "Why does he fail in reading and not in arithmetic?"

Now you know which tests you need, and which you do not. More tests are not better. They tire the person and produce low scores by chance.

### Before the first test
**Consent.** Say in simple words why you are testing, what will happen, who will read the report, and when you cannot keep something secret. Then ask the person to tell it back to you.

**The story.** Take the history, also from someone who knows her well. A test shows today. Only the family can tell you what has changed. The questions are in [[the history -> interview-mse/1.5]].

**The room.** Glasses, hearing aid, water, a quiet place. Then follow the manual word for word. Note how she works: does she give up, check twice, ask for praise?

### Put the steps in order
:::widget timeline
{"prompt":"Put the steps of an assessment in order.","events":[{"label":"Clarify the referral question"},{"label":"Plan suitable tests"},{"label":"Take consent"},{"label":"Interview and history"},{"label":"Administer tests"},{"label":"Score and check"},{"label":"Interpret and integrate"},{"label":"Write the report"},{"label":"Give feedback"}],"why":"Every later step depends on the first: a clear question."}
:::

### The headings of a report
{rows}
| Heading | What stands there |
|---|---|
| **Identifying information** | Name, age, schooling, language, dates, who referred |
| **Reason for referral** | The question, made clear |
| **Sources** | Whom you spoke to, records, full names of the tests |
| **Background** | Only what matters for the question |
| **Behaviour in testing** | Cooperation, attention, mood, and anything that affects validity |

{rows}
| Heading | What stands there |
|---|---|
| **Results** | Scores with ranges, grouped by skill |
| **Interpretation** | What it all means together, strengths included |
| **Summary** | The answer to the question, in one paragraph |
| **Recommendations** | What to do, the most important first |
| **Signature** | Name, qualification, RCI registration number, date |

### Write for the person who will read it
A class teacher, a judge and a mother read your report. Few of them know what an index score is.

- **Describe, do not label.** Not "low frustration tolerance", but "She worked fast, and stopped trying when the puzzles became hard."
- **Give ranges**, not bare numbers.
- **Group by skill**, not test by test. The reader wants to know about memory, not about eleven tests.
- **Choose words with care.** Never "retarded", "abnormal child" or "faker". The child may read it one day.

### Recommendations that can be done
"Needs support" helps nobody. Who does what, how often, until when?

:::example From vague to useful
Weak: "Remedial help advised."
Better: "Phonics-based reading lessons, 30 minutes, three times a week, with a special educator. Extra time in exams. Review in six months."
:::

Keep to a handful. A family can carry out four things, not fifteen.

### Kabir's report, sentence by sentence
:::widget worked
{"title":"Turning results into a report paragraph","steps":[{"q":"Referral: Kabir, 11, Class 6, English-medium school in Pune; poor marks in English and Hindi. Results: MISIC full scale IQ 104 (average); verbal and performance IQs similar; reading two grades below class level on the NIMHANS SLD index; spelling errors; maths at grade level; good attention in testing. How would you open the interpretation?","a":"Kabir's overall intellectual ability is in the average range, with no significant difference between verbal and performance abilities. This means his difficulties at school are not explained by low general ability."},{"q":"Next: describe the specific finding.","a":"However, his reading and spelling are about two grade levels below his class, while his arithmetic is at grade level. He read slowly, guessed at unfamiliar words from the first letter, and made phonetic spelling errors."},{"q":"Then: integrate and answer the question.","a":"Together with a history of slow reading since Class 1, normal vision and hearing, and adequate schooling, this pattern is consistent with a specific learning disorder with impairment in reading and written expression."},{"q":"Finally: recommendations.","a":"1. Structured phonics-based remedial teaching, two to three sessions a week. 2. Extra time and, where allowed, a reader in exams. 3. Reduced copying load in class. 4. Review in one year. 5. Information on applying for certification and exam accommodations."}],"yourTurn":[{"q":"Rewrite this weak sentence: 'Patient is a low-functioning case with poor memory and is probably faking.'","a":"For example: 'Mrs S's scores on memory tests were in the low range. However, her performance on a test of effort was below expected levels, so these scores may underestimate her true memory ability and should be interpreted with caution.'"}]}
:::

### Telling the family
Begin with **their** question, not with your tests. Say one strength that is true. Explain the finding with an example from home. Then give the plan, and ask what they have understood.

:::sounds What parents ask
"Doctor sahab, dimaag kamzor hai kya?" (Is the child's mind weak?) Do not answer with a number. Say what he does well, what is hard for him, and what will help.
:::

### Riya's parents want a number
:::widget decide
{"scene":"After testing, the parents of 8-year-old Riya in Chandigarh ask, 'Just tell us her IQ number. Is she mentally retarded?' Her full scale IQ is 74 and adaptive functioning is in the low average range.","ask":"How should feedback go?","choices":[{"label":"Tell them 'IQ 74, borderline, nothing to do'","verdict":"harm","outcome":"The parents leave frightened and confused, and the number circulates among relatives.","why":"A bare number without meaning, range or a plan is unhelpful and can stigmatise."},{"label":"Explain in plain language what the tests showed, including strengths, that she does not have intellectual disability, that she learns more slowly in some areas, and give a concrete plan for school and home; offer a written summary","verdict":"best","outcome":"The parents feel informed and work with the school on specific supports.","why":"Good feedback answers the real question, uses respectful language, gives meaning and a plan."},{"label":"Refuse to share results with parents","verdict":"harm","outcome":"The family feels shut out; nothing changes for Riya.","why":"Parents of a child have a right to understandable feedback about their child's assessment."}]}
:::

### After the report
Keep the raw answers locked away, because they may be needed again. A person with mental illness has a legal right to privacy and, with some limits, to see her own records. See [[privacy and records -> ethics-law/2.5]].

If you find **danger** during testing, such as thoughts of suicide or a child being hurt, do not wait for the report. Act the same day.

:::deeper Can an assessment itself help?
Yes, a little. In **therapeutic assessment** the person first writes down her own questions: "Why do I break off every friendship?" The tests are chosen to answer them, and the results are discussed as a conversation. Studies show a modest benefit, even before any treatment begins.

Research also shows that most reports are too hard to read. They are written at the level of a university text, while many parents have finished only school. Shorter sentences help more than extra pages.
:::

:::recall
1. List the nine steps of the assessment process. || Clarify referral question; plan; consent; interview and history; administer; score; interpret and integrate; write; feedback.
2. Name the main report headings. || Identifying information, reason for referral, sources, background, behavioural observations, results, interpretation and integration, summary and impression, recommendations, signature with registration.
3. What makes a recommendation useful? || It is specific, practical, prioritised and tied to the findings.
4. Why report confidence intervals? || Every score has measurement error; intervals prevent over-precise conclusions.
:::

:::mcq
Q: The most important first step of any assessment is to:
- Choose the longest battery
- *Clarify the referral question
- Score the tests
- Write the recommendations
> The question decides which tests to give, so it must be made clear first. The longest battery only tires the person. Scoring the tests and writing the recommendations come much later.

Q: Which is the best way to describe behaviour in a report?
- "Child is hyperactive and oppositional, and his behaviour was poor all through the test"
- *"He left his seat four times in an hour and refused two tasks, saying they were boring"
- "Typical ADHD child who shows all the usual signs of the condition in the testing room"
- "Very naughty, and he does not listen to adults or do as he is told in the test"
> It says what he did, how often and in his own words, so any reader can picture it. "Hyperactive and oppositional" with "poor behaviour" is a label that does not say what happened. "Typical ADHD child with all the usual signs" is a label too. "Very naughty, does not listen to adults or do as he is told" is a judgement.
:::

:::mcq
Q: A psychiatrist sends Dev, 68, with a note that says only "IQ test please". What should you do first?
- *Ask the psychiatrist what decision the result is needed for
- Give the full IQ test, because the note asks for exactly that
- Give every memory test you have, so that nothing gets missed
- Send Dev back, because the note does not follow the rules
> You can choose the right tests only when you know what must be decided, perhaps dementia or fitness to manage money. The full IQ test may not answer that. Every memory test you have would tire him and give low scores by chance. Sending him back punishes Dev for a short note, when one phone call is enough.
:::

## 3.7 The ethics and law of testing [core][advanced]
A test score can open a school, close a job or decide a court case. So the rules here are not decoration. They protect the person in front of you, and also the test.

### What you owe to the person
- **Competence.** Use only tests you are trained in. In India, clinical diagnosis and certificates are the work of **RCI-registered** psychologists.
- **Consent.** Explain the purpose, the steps, and who sees the result. For a child, a parent consents and the child is asked too. The child's own yes is called [[assent = a child's own agreement, asked for beside the parent's consent]].
- **The right test** for this person, language and question, with norms that are not outdated.
- **Privacy.** Only those who need the result get it.
- **Feedback** in words she understands.
- **No misuse.** Never bend a result to fit what someone wants to hear.

The ideas behind these rules are in [[the four principles -> ethics-law/1.1]].

### What you owe to the test
A test works only while its questions are unknown. If the pictures go round on WhatsApp, the next child has seen them, and her score means nothing. So manuals, items and answer keys stay locked. This is [[test security = keeping test items, keys and manuals away from people who should not see them]].

It also means: never coach a client for a test, and never post "sample questions" from a real one.

### Ethical or not?
:::widget sort
{"prompt":"Ethical or unethical testing practice?","buckets":["Ethical","Unethical"],"items":[{"text":"Explaining the purpose and limits of confidentiality before testing","bucket":0},{"text":"Photocopying a test manual to share with friends","bucket":1},{"text":"Using a test normed in another country without saying so","bucket":1},{"text":"Giving feedback in plain language with strengths included","bucket":0},{"text":"Changing a score so a child gets a disability certificate","bucket":1},{"text":"Choosing a non-verbal test for a client with little schooling","bucket":0}]}
:::

### Results yes, materials no
Two things sound alike and are treated differently.

| Test data | Test materials |
|---|---|
| Her answers, scores and your notes | Cards, booklets, manuals, keys |
| About **her**; can be shared with her consent | Belong to **the test**; must be protected |
| Raw data go best to another qualified psychologist | Are not handed out |

So "I want to understand the result" is always answered. "Give me the cards" is not.

### A mother asks for the cards
:::widget decide
{"scene":"After her son's assessment in Jaipur, a mother asks you to give her the original Rorschach cards and the scoring booklet 'to check your work with a friend who studied psychology'.","ask":"What is the best response?","choices":[{"label":"Give her the cards and booklet; she is the parent","verdict":"harm","outcome":"The materials circulate; the test becomes invalid for future children and you breach copyright and professional rules.","why":"Test materials must be protected. Parents are entitled to understandable results, not the materials."},{"label":"Explain that test materials cannot be released, offer a detailed feedback meeting and a written report, and, with consent, share the raw data with another qualified psychologist if she wants a second opinion","verdict":"best","outcome":"She attends the feedback meeting, feels heard, and requests a second opinion through a registered psychologist.","why":"This separates test data (shareable appropriately) from test materials (protected) and respects her right to understand."},{"label":"Refuse to discuss the results at all","verdict":"harm","outcome":"She files a complaint and loses trust in the service.","why":"Refusing feedback breaches her right to understand her child's assessment."}]}
:::

### Four laws that touch testing
{rows}
| Law | What it means for you |
|---|---|
| **RCI Act 1992** | Practising as a clinical psychologist without registration is an offence |
| **Mental Healthcare Act 2017** | Section 23: information about a person with mental illness is private. Section 25: she may see her records |
| **RPwD Act 2016** | Disability certificates, with notified tools and authorities |
| **Digital Personal Data Protection Act 2023** | Personal data on phones and computers needs care and consent; its rules come into force in steps |

There are exceptions to privacy, above all when somebody is in danger. They are explained in [[duty to protect -> ethics-law/2.5]].

### When a court asks
A court may want to know whether a person can stand trial, which home is better for a child, or how much an accident has harmed someone.

First settle **your role**. If you are her therapist, you are on her side and you know only her view. An independent assessor owes honesty to the court. **Do not be both.** Say who asked for the report, and tell the person before you start that it will not stay secret.

Then stay within your evidence. "The tests do not answer this question" is a respectable sentence.

### A friend from HR
:::widget decide
{"scene":"A college friend who is now an HR manager in Gurugram asks you to send her the full scoring manual and answer key of a well-known personality test so her company can 'use it for hiring without paying'.","ask":"What should you do?","choices":[{"label":"Send it; it is for a friend","verdict":"harm","outcome":"The test is copied widely; candidates learn the 'right' answers; the test becomes useless and you face a professional complaint.","why":"This breaches test security, copyright and professional ethics, and harms candidates through improper use."},{"label":"Decline, explain test security and copyright, and suggest she consult a qualified occupational psychologist about valid, licensed selection tools","verdict":"best","outcome":"She is irritated but later hires a consultant; the company uses properly validated methods.","why":"Protecting test security and steering towards appropriate use is the professional duty."},{"label":"Send a few sample items only","verdict":"harm","outcome":"Still a breach; items circulate.","why":"Partial release is still a security breach."}]}
:::

### On a screen, from far away
A paper test does not stay the same when it moves to a tablet. You need [[equivalence = proof that two versions of a test give the same scores]] before you use the old norms.

When you test over video, check who else is in the room, whether the line is steady, and whether she can see and hear. Word tests travel well. Tests with blocks, pens or a stopwatch travel badly. Always write in the report how you tested.

### May AI write my report?
As of November 2026, some psychologists use AI tools for drafts and for scoring. Three rules keep you safe.

1. **No names, no recognisable story** goes into a tool without consent and secure handling.
2. **Check every line.** These tools can invent a score or a finding, and it will sound convincing.
3. **You sign, so you answer for it.** "The software wrote it" is no defence.

:::deeper Old tests and old results
Professional codes also warn against tests and scores that are out of date. Two cases come up again and again.

A new edition appears. You need not change on the first day, but you should be able to explain why you still use the old one.

A child brings a report from six years ago. Do not copy its IQ into a new certificate. Children change, and so do norms.
:::

:::recall
1. Name six ethical duties in testing. || Competence, informed consent, appropriate test choice, confidentiality, test security, fair interpretation (also feedback and no misuse).
2. Which Indian law protects the confidentiality of a person with mental illness? || The Mental Healthcare Act 2017, section 23.
3. Who should do clinical psychological assessment for diagnosis and certification in India? || RCI-registered clinical or rehabilitation psychologists.
4. What must be shown before replacing a paper test with a computer version? || Evidence of equivalence.
:::

:::mcq
Q: Posting the answer key of a standardised IQ test online mainly violates:
- Informed consent
- *Test security
- Beneficence only
- The right to feedback
> The answer key lets anyone learn the right answers, so test security is broken. Informed consent and the right to feedback concern the person being tested. "Beneficence only" is too narrow, because the test itself is spoilt for everyone.

Q: Under the Mental Healthcare Act 2017, a person with mental illness has the right to:
- Have their test results published for research without consent
- *Confidentiality of their information, with defined exceptions
- See the test results of other patients in the same ward
- Demand any test they like
> Section 23 protects her information, with exceptions such as danger to someone. Results may not be published for research without consent. She has no right to see other patients' results, because their privacy is protected too. Nor does it let anyone demand any test they like.
:::

:::mcq
Q: Nisha has been your therapy client for a year. Her lawyer now asks you for an independent report on her fitness as a mother. What is the best reply?
- Agree, because after a year you know her better than anyone
- Agree, if the lawyer promises that the report stays private
- *Decline this role, and suggest an assessor who is independent
- Refuse, and also stop her therapy because a court is involved
> Her therapist is on her side and cannot be an independent assessor, so somebody else should do it. Knowing her well is exactly why you are not neutral. A court report cannot stay private. There is no reason to stop her therapy, which she may need now more than before.
:::

# Part IV · Exam zone

## 4.1 Long answers and short notes [core]
You know the material. Now practise putting it on paper in an order that a reader can follow. Each skeleton below is a chain of headings, and each heading needs only two or three sentences.

### How to build any long answer
Start with a definition. Then go from the simple to the difficult, give an Indian example, say what is weak, and close with one sentence for the clinic. If there is a calculation, write the formula first and show every step. The method counts even when the sum slips.

### Reliability and validity
**Define reliability and validity. Describe their types and methods of estimation (15 marks).**

1. Two definitions, with one picture, such as the clock that is always fast.
2. True score plus error.
3. The five types of reliability, each with its method: test-retest, alternate forms, split-half with Spearman-Brown, internal consistency with KR-20 and alpha, inter-rater with kappa.
4. What changes reliability: length, a mixed or narrow group, the time gap, the testing conditions.
5. SEM and the range around a score.
6. Validity: content, criterion (concurrent and predictive), construct (convergent and discriminant).
7. The modern view: one validity, many kinds of evidence, always for one use.
8. The link: validity cannot be higher than the square root of reliability.

### Building a test
**Describe the steps of test construction with special reference to item analysis (15 marks).**

1. Construct, blueprint, item writing and item forms.
2. Expert review and pilot.
3. Item analysis, the heart of this answer: difficulty, discrimination with the 27 per cent groups, item-total correlation, wrong options. Work out one small example.
4. The IRT way: the item curve, a, b and c, information, DIF.
5. Factor analysis, reliability, validity.
6. Norms and manual.

### Projective techniques
**Critically evaluate projective techniques with reference to the Rorschach and TAT (15 marks).**

1. The projective hypothesis.
2. Rorschach: ten cards, two phases, four things scored, Exner and R-PAS.
3. TAT: 31 cards, need and press, the Indian TAT.
4. Other methods in two lines.
5. Evidence: what is supported (form quality, disturbed thinking) and what is not (most drawing signs).
6. Criticism: reliability, old norms, and whether they add anything to an interview.
7. Careful use: raise a hypothesis, then check it another way.

"Critically" means that points 5 and 6 carry the marks.

### Neuropsychological assessment
**Neuropsychological assessment: approaches and Indian batteries (10 to 15 marks).**

1. Aims: is there a problem, which skill, how bad, is it changing?
2. Bedside tests: MMSE, MoCA, HMSE, ACE-III.
3. Fixed and flexible approaches, with Halstead-Reitan and Luria-Nebraska.
4. Skills and their tests.
5. Indian batteries: PGI-BBD, PGI Memory Scale, NIMHANS, AIIMS, the ICMR tool box.
6. Schooling, language and effort.

### Writing a report in an exam
**Write a psychological assessment report for a given case (10 marks).**

Use the ten headings from [[writing the report -> assessment/3.6]]. Answer the referral question in the first line of the summary. Give scores with ranges. End with three or four recommendations that somebody could begin tomorrow.

### Short notes to practise
For each, write a definition, two or three facts, one example and one caution.

{lists}
| Measurement | Tests and scales |
|---|---|
| Standard error of measurement | Wechsler Adult Intelligence Scale |
| Norms and standard scores | Binet-Kamat test and MISIC |
| Sensitivity, specificity and predictive values | MMPI validity scales; 16PF |
| Item response theory | Rorschach scoring; Thematic Apperception Test |
| Differential item functioning | PANSS; Y-BOCS |
| Cultural adaptation of tests | PGI Battery of Brain Dysfunction |
| Malingering and effort testing | IDEAS and ISAA |

### Names that go together
Pairs like these are asked again and again. Cover the right side and say it aloud.

{compare}
| Test | People |
|---|---|
| Binet-Kamat | V. V. Kamat |
| MISIC | A. J. Malin |
| Bhatia's Battery | C. M. Bhatia |
| PGI-BBD | Pershad and Verma |
| PGI Memory Scale | Pershad and Wig |
| Indian TAT | Uma Chowdhury |

:::recall
1. What should a long answer on reliability include? || Definition, classical test theory, each type with method and coefficient, influencing factors, SEM, and the link to validity.
2. Name four Indian test developers and their tests. || Kamat (Binet-Kamat), Malin (MISIC), Bhatia (performance battery), Pershad and Verma (PGI-BBD); also Pershad and Wig (PGI Memory Scale), Uma Chowdhury (Indian TAT).
:::

## 4.2 Viva rapid-fire [core]
:::viva
Define a psychological test. :: An objective, standardised sample of behaviour compared with norms.
Reliability versus validity? :: Reliability is consistency; validity is whether score interpretations are justified for a purpose.
Which reliability uses Cronbach's alpha? :: Internal consistency.
What corrects split-half reliability? :: The Spearman-Brown formula.
Formula for SEM? :: SD times the square root of (1 minus reliability).
What is construct validity? :: Evidence that the test behaves as theory predicts, including convergent and discriminant evidence.
Mean and SD of a T-score? :: 50 and 10.
What percentage lies within one SD? :: About 68 per cent.
What is the difficulty index? :: The proportion answering an item correctly.
What is the discrimination index? :: Proportion correct in the upper group minus the lower group (often the top and bottom 27 per cent).
What is the b parameter in IRT? :: Item difficulty: the trait level at which success is 50 per cent.
What is DIF? :: Differential item functioning: an item works differently for groups at the same trait level.
Name the four WAIS-IV indices. :: Verbal Comprehension, Perceptual Reasoning, Working Memory, Processing Speed.
Who developed MISIC? :: A. J. Malin, Nagpur, adapting the WISC.
Who adapted the Binet scale for India? :: V. V. Kamat.
How many MMPI-2 items and clinical scales? :: 567 items; 10 clinical scales.
What does the K scale measure? :: Defensiveness.
How many Rorschach cards? :: Ten.
Who developed the TAT and the Indian TAT? :: Murray and Morgan; Uma Chowdhury.
PANSS structure? :: 30 items: 7 positive, 7 negative, 16 general.
Y-BOCS range? :: 0 to 40.
Name the subtests of PGI-BBD. :: PGI Memory Scale, Verbal Adult Intelligence Scale, Bhatia's short performance tests, Nahor-Benson, Bender-Gestalt.
What does ISAA assess? :: Autism, for severity and certification.
What does IDEAS assess? :: Disability due to mental illness for certification.
What is the Flynn effect? :: Rising raw IQ performance across generations, about 3 points per decade in the last century.
What is the Barnum effect? :: Vague statements that seem personally accurate to almost anyone.
:::

## 4.3 Module test [core]
Score 80% or more to complete the module.

:::mcq
Q: A test always gives the same wrong reading. It is:
- Valid and reliable
- *Reliable but not valid
- Valid but not reliable
- Neither, because reliability requires validity
> The reading is steady but wrong, so it is reliable and not valid. "Valid and reliable" would need the true value. "Valid but not reliable" cannot happen. Reliability does not require validity, so "neither" is wrong.

Q: Kappa is used to measure:
- Internal consistency of the items on one scale
- *Agreement between raters, corrected for chance
- Predictive validity over one year or more
- Item difficulty, corrected for guessing
> Kappa compares two raters and takes away the agreement that luck would give. Internal consistency of items uses alpha. Predictive validity uses a correlation with a later outcome. Item difficulty, corrected for guessing or not, is a share of right answers.

Q: A test correlates strongly with other measures of depression and weakly with measures of intelligence. This supports its:
- Face validity (how the test looks to people)
- *Construct validity (convergent and discriminant)
- Test-retest reliability over several weeks
- Content validity only (all topics are covered)
> Going along with related measures and not with unrelated ones is construct validity. Face validity is only how it looks to people. Test-retest reliability needs two dates some weeks apart. "Content validity only (all topics are covered)" would need experts who check the items.

Q: A raw score one SD below the mean equals a T-score of:
- 30
- *40
- 50
- 60
> One SD on the T scale is 10, so 50 minus 10 is 40. 30 is two SDs below. 50 is the mean. 60 is one SD above.

Q: An IQ of 130 is at about the:
- 50th percentile
- 84th percentile
- *98th percentile
- 99.9th percentile
> 130 is two SDs above the mean, about the 98th percentile. The 50th percentile is an IQ of 100. The 84th percentile is 115. The 99.9th percentile is about 145.

Q: The best measure of reliability for a test of items scored right or wrong is:
- Kappa
- *KR-20
- Validity coefficient
- PPV
> KR-20 is made for items that are right or wrong. Kappa is for two raters. A validity coefficient is not a reliability. PPV belongs to screening.

Q: The positive predictive value of a screening test is the probability that:
- A person with the disorder tests positive
- *A person who tests positive has the disorder
- A person without the disorder tests negative
- The test is reliable
> PPV starts with a positive test and asks who has the disorder. "A person with the disorder tests positive" is sensitivity. "A person without the disorder tests negative" is specificity. It does not say that the test is reliable.

Q: Doubling the length of a test with reliability 0.60 (with similar items) gives a reliability of about:
- 0.60
- *0.75
- 0.90
- 1.20
> 2 times 0.60 is 1.20, divided by 1.60 is 0.75. 0.60 is the value before. 0.90 is too high. 1.20 is impossible, because reliability never goes above 1.

Q: If a test's reliability is 0.49, its validity can be no higher than:
- 0.49
- *0.70
- 0.24
- 1.00
> The ceiling is the square root of 0.49, which is 0.70. 0.49 is the reliability itself. 0.24 is its square. 1.00 would need perfect reliability.

Q: An item with a discrimination index of minus 0.15 should be:
- Kept as excellent, since a minus sign shows a hard item
- *Checked for a wrong key or ambiguity, and revised or dropped
- Used only for the top group, where it works best
- Made easier, so that more people in both groups pass it
> Weak people do better than strong ones, so check the key and the wording. It is not excellent, and a minus sign does not mean a hard item. It does not work best in the top group, so using it only there repairs nothing. To make it easier, so that more people pass, does not explain the reversal.

Q: In IRT, the c parameter represents:
- Difficulty (the midpoint)
- Discrimination (the slope)
- *Guessing (the lower asymptote)
- Reliability of one item
> c is the floor of the curve, from guessing. Difficulty, the midpoint, is b. Discrimination, the slope, is a. Reliability is not an item parameter.

Q: Computerised adaptive testing is made possible mainly by:
- Classical test theory
- *Item response theory
- Projective theory
- Factor analysis alone
> IRT puts people and items on one scale, so the computer can choose the next item. Classical test theory cannot do this. Projective theory has nothing to do with it. Factor analysis alone only finds groups of items.

Q: Which WAIS-IV composite excludes working memory and processing speed?
- Full scale IQ
- *General Ability Index
- Processing Speed Index
- Working Memory Index
> The General Ability Index uses only verbal comprehension and perceptual reasoning. The full scale IQ uses all four. The Processing Speed Index and the Working Memory Index are the parts left out.

Q: The Binet-Kamat test gives:
- A T-score profile
- *A mental age and IQ
- A personality code type
- A disability rating for mental illness
> Tasks are arranged by age, so it gives a mental age and an IQ. A T-score profile and a personality code type come from the MMPI. A disability rating for mental illness comes from IDEAS.

Q: Which test is best for a quick non-verbal reasoning estimate in an adult with no schooling?
- WAIS-IV Vocabulary (or another verbal test read aloud in his own language)
- MMPI-2 (or a shorter inventory with items that can be read aloud)
- *Raven's Progressive Matrices (or a performance battery such as Bhatia's)
- BDI-II (or another self-report scale with only a few short questions)
> Raven's matrices and Bhatia's tasks need few words and no reading. WAIS-IV Vocabulary, even read aloud in his own language, depends on words and schooling. MMPI-2 is an inventory and does not measure reasoning, even if read aloud. BDI-II is a self-report scale for depression.

Q: The MMPI-2 code type 4-9 is classically associated with:
- Anxious depression with guilt
- *Impulsive, acting-out behaviour
- Somatic complaints with denial
- Thought disorder and withdrawal
> Scales 4 and 9 together suggest impulsive, rule-breaking behaviour. Anxious depression with guilt is 2-7. Somatic complaints with denial is 1-3. Thought disorder with withdrawal fits 6-8.

Q: The 16PF is based on:
- Empirical criterion keying
- *Factor analysis
- Projective hypothesis
- Psychoanalytic theory
> Cattell used factor analysis. Empirical criterion keying made the MMPI. The projective hypothesis is behind the Rorschach. Psychoanalytic theory did not produce the 16PF.

Q: In the Rorschach, "form quality" refers to:
- The number of responses given to all of the ten cards
- *How well the response fits the actual shape of the blot
- The colour of the card and the reaction to that colour
- The time taken from seeing the card to the first answer
> Form quality asks how well the answer fits the blot. The number of responses to the ten cards is another thing. The colour of the card and the time taken to the first answer are other things too.

Q: Murray's interpretation of TAT stories centres on:
- Determinants and location
- *Needs and press
- Id, ego and superego scores
- IQ indices
> Murray read the hero's needs and the press from outside. Determinants and location belong to the Rorschach. Id, ego and superego scores and IQ indices are not part of the TAT.

Q: PANSS general psychopathology has how many items?
- 7
- 10
- *16
- 30
> There are 16 general items. 7 is the number of positive items, and also of negative ones. 10 is the number of Y-BOCS items. 30 is the whole PANSS.

Q: A clinician wants to track a patient's OCD over exposure therapy. The best scale is:
- HAM-D
- PANSS
- *Y-BOCS
- YMRS
> Y-BOCS is made for OCD. HAM-D is for depression, PANSS for schizophrenia, and YMRS for mania.

Q: The NIMHANS Neuropsychological Battery provides norms stratified by:
- Religion and caste
- *Age and education
- Income only
- Mother tongue only
> Its norms are given by age and education, because both change the scores. Religion and caste are not used. "Income only" is wrong, and so is "mother tongue only".

Q: The AIIMS Comprehensive Neuropsychological Battery is notable for being:
- A projective test with Indian pictures and stories for all age groups
- *A Hindi battery with adult and child forms based on Luria's approach
- A rating scale for mania that a nurse can fill in on the ward
- An IQ test for infants based on their first words and their play
> It is in Hindi, has adult and child forms, and follows Luria. It is not a projective test with pictures and stories. It is not a rating scale for mania on the ward. It is not an IQ test for infants based on first words and play.

Q: Different chances of answering an item for Hindi and Tamil speakers of the same ability indicate:
- High test-retest reliability
- *Differential item functioning
- Good criterion validity
- Acquiescence in one group
> Same ability and different chances is the meaning of differential item functioning. High test-retest reliability is steadiness. Good criterion validity is agreement with a standard. Acquiescence in a group is saying yes to everything.

Q: Below-chance performance on a two-choice memory test suggests:
- Severe dementia with loss of nearly all new learning
- *Deliberate wrong answering (non-credible performance)
- Normal memory in a person who is tired or nervous
- Depression only, with slow thinking and low effort
> Guessing alone gives about half right, so scoring below that means avoiding right answers. In severe dementia with loss of new learning a person would guess and land near half. Normal memory, even in a tired person, would score high. Depression only, with slow thinking, would not push a score below chance.

Q: A good psychological report should:
- List every raw score without explanation, so that readers can judge for themselves
- *Answer the referral question in plain language with specific recommendations
- Use as many technical terms as possible, so that it stands up in a court of law
- Avoid mentioning strengths, since they weaken the case for giving extra help
> The report must answer the question in plain words and say what to do. To list every raw score without explanation helps nobody. As many technical terms as possible hide the meaning. Mentioning strengths belongs in every report and does not weaken the case for help.

Q: Sharing a test's items publicly violates:
- Informed consent
- *Test security
- The right to feedback
- Norm-referencing
> Items that are known no longer test anything, so test security is broken. Informed consent and the right to feedback concern the person. Norm-referencing is a way of scoring.

Q: Which Indian scale is used to certify autism severity?
- IDEAS
- *ISAA
- VSMS
- PGI-BBD
> ISAA is the Indian Scale for Assessment of Autism. IDEAS is for mental illness. VSMS is for daily skills. PGI-BBD is for brain dysfunction.
:::
`;
