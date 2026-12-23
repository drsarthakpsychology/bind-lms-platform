/* Module · statistics, Part IV (exam zone: Q&A bank, long answers and module test). Original text written for VIBHA School of Psychology. */
export const part3 = String.raw`
# Part IV · Exam zone

## 4.1 Q&A bank · Starting [core][starting]

:::qa For the scores 6, 8, 10, 10, 16, compute the mean, median, mode, range, sample variance and sample SD. Which average best represents the data? [starting]
### Short answer
All three averages are **10**. The range is 10, the variance 14 and the SD 3.74. Take the mean.

### Step 1: order and count
6, 8, 10, 10, 16; n = 5; ΣX = 50.

### Step 2: the three averages
- Mean = 50 ÷ 5 = **10**
- Median = the 3rd score = **10**
- Mode = **10** (it occurs twice)

### Step 3: range
16 − 6 = **10**

### Step 4: variance and SD
| X | X − M | (X − M)² |
|---|---|---|
| 6 | −4 | 16 |
| 8 | −2 | 4 |
| 10 | 0 | 0 |
| 10 | 0 | 0 |
| 16 | 6 | 36 |
| Total | 0 | **SS = 56** |

- Sample variance s² = 56 ÷ (5 − 1) = **14**
- Sample SD s = √14 = **3.74**

### Step 5: interpret
All three averages agree, so any would do. The mean is preferred, because it uses every score and later tests need it. Look at the last row. The single score of 16 brings 36 of the 56 points of SS. Squaring gives far-away scores a loud voice.
:::

:::qa Compute the mean and SD of the grouped empathy table (from 1.2) by the short (assumed-mean, step-deviation) method. [starting]
### The idea
Large midpoints are tiresome to multiply. So guess a mean, called the **assumed mean (AM)**. For each class count how many steps it lies above or below the guess (d′, said "d dash"). At the end, correct your guess.

### Step 1: set up
AM = 34.5 (midpoint of 30-39), i = 10.

| Class | f | d′ | fd′ | fd′² |
|---|---|---|---|---|
| 50-59 | 5 | +2 | 10 | 20 |
| 40-49 | 8 | +1 | 8 | 8 |
| 30-39 | 12 | 0 | 0 | 0 |
| 20-29 | 7 | −1 | −7 | 7 |
| 10-19 | 3 | −2 | −6 | 12 |
| Total | 35 | | **5** | **47** |

### Step 2: the mean
M = AM + (Σfd′ ÷ N) × i = 34.5 + (5 ÷ 35) × 10 = 34.5 + 1.43 = **35.93**, the same as the long method.

### Step 3: the SD
SD = i × √[Σfd′² ÷ N − (Σfd′ ÷ N)²]
= 10 × √[47 ÷ 35 − (5 ÷ 35)²]
= 10 × √[1.3429 − 0.0204]
= 10 × √1.3225 = 10 × 1.150 = **11.50**

### Why examiners like this method
With small numbers you make fewer slips, and many university papers in India still ask for it. This SD divides by N, so it describes these 35 people. It is not an estimate for a population.
:::

:::qa Show with numbers why adding a constant leaves the SD unchanged, but multiplying by a constant does not. [starting]
### Short answer
Adding moves everyone by the same step, so the distances between people stay. Multiplying stretches the distances too.

### Start
Take the scores 2, 4, 6. M = 4, the deviations are −2, 0, 2, and SS = 8. As a population, SD = √(8 ÷ 3) = 1.63.

### Add 10 to every score: 12, 14, 16
- M = 14 (the mean moves up by 10)
- Deviations: −2, 0, 2 (unchanged)
- SD = **1.63** (unchanged)

### Multiply every score by 3: 6, 12, 18
- M = 12 (three times the old mean)
- Deviations: −6, 0, 6 (three times larger)
- SS = 72; SD = √(72 ÷ 3) = **4.90** = 3 × 1.63
- Variance = 24 = 9 × 2.67 (multiplied by 3²)

### The rule
| Change to every score | Mean | SD | Variance |
|---|---|---|---|
| Add or subtract c | ± c | Same | Same |
| Multiply or divide by c | × or ÷ c | × or ÷ c | × or ÷ c² |

### Why it matters
Standard scores are made in just this way. For z you subtract the mean and divide by the SD. For T you then multiply by 10 and add 50. The numbers look new, but the **shape** of the distribution and each person's place in it stay the same.
:::

:::qa Why is the median often better than the mean for income or symptom-count data? Demonstrate. [starting]
### Short answer
Because one very rich household, or one patient with 60 attacks, can drag the mean away from everybody else. The median stays with the people in the middle.

### Example
Monthly incomes (₹ thousand) of five households in a village: 10, 12, 13, 15, 100.
- Mean = 150 ÷ 5 = **30**
- Median = **13**

### What happened
One household earns far more. The mean (30) is higher than four of the five incomes, so it represents nobody. The median (13) sits at the centre of the typical households.

### General rule
| Feature of data | Better average |
|---|---|
| Symmetrical, interval or ratio | Mean |
| Skewed (income, reaction times, number of panic attacks, length of hospital stay) | Median |
| Open-ended classes ("₹1 lakh and above") | Median |
| Nominal categories | Mode |

### Exam phrasing
"The mean is sensitive to extreme scores because every score enters its calculation; the median depends only on the order of scores, so it is resistant." Report both when they differ, with the interquartile range for spread.
:::

:::qa Are Likert-scale totals interval data? Should you use parametric tests on them? [starting]
### Short answer
One item is ordinal. A total of many items is usually **treated as** interval, and then parametric tests are accepted.

### Two positions
**The strict view**, after Stevens: one item is ordinal. The step from "neutral" to "agree" need not be as big as the step from "agree" to "strongly agree". So use medians and non-parametric tests.

**The practical view**, held by most researchers: a **total** of many items behaves much like an interval measure. When t-tests and ANOVA were tried out on such data, they made few extra errors, above all with fair-sized samples.

### A sensible rule
1. **Single items:** treat as ordinal; report frequencies or medians; use Mann-Whitney or Wilcoxon if testing.
2. **Multi-item scale totals** with good internal consistency: treat as approximately interval; use means, SDs and parametric tests, after checking the distribution.
3. When results matter and data are odd (strong skew, floor or ceiling effects), run both and report whether conclusions agree.

### Viva tip
Say "ordinal at the item level, treated as interval at the scale level". Then give the reason: adding many items evens out the unequal steps, and the tests forgive what is left.
:::

:::qa Twenty students score 12, 15, 17, 18, 21, 22, 22, 24, 25, 26, 27, 27, 28, 29, 31, 33, 34, 36, 38, 41 on a test. Build a grouped frequency table with a class width of 5, and find the modal class. [starting]
### Short answer
Seven classes of width 5, from 10-14 to 40-44. The fullest, the **modal class**, is 25-29.

### Step 1: range and classes
Range = 41 − 12 = 29. With i = 5, start at 10 (a multiple of 5 below the lowest score): 7 classes.

### Step 2: tally
| Class | Exact limits | Midpoint | f | cf |
|---|---|---|---|---|
| 40-44 | 39.5-44.5 | 42 | 1 | 20 |
| 35-39 | 34.5-39.5 | 37 | 2 | 19 |
| 30-34 | 29.5-34.5 | 32 | 3 | 17 |
| 25-29 | 24.5-29.5 | 27 | 6 | 14 |
| 20-24 | 19.5-24.5 | 22 | 4 | 8 |
| 15-19 | 14.5-19.5 | 17 | 3 | 4 |
| 10-14 | 9.5-14.5 | 12 | 1 | 1 |

### Step 3: check and read
- The f column adds to 20 and the top cf equals N: the tally is complete.
- The **modal class** is 25-29 (f = 6); the crude mode is its midpoint, 27.
- The distribution rises to a peak in the middle and tails off on both sides: roughly symmetrical.

### Why grouping costs something
Inside a class you no longer know who scored what. So a mean or a median from grouped data is an estimate. It pretends that the scores are spread evenly within each class.
:::

:::qa Find the percentile rank of a score of 45 in the empathy table from 1.2. [starting]
### Short answer
About the **75th** percentile. Count everyone in the classes below, and add the part of the class that lies under 45.

### The formula
PR = [cf below + ((X − L) ÷ i) × f] ÷ N × 100
where L is the exact lower limit of the class containing X, f its frequency, and cf below the cases under that class.

### Step 1: locate the class
45 falls in 40-49: L = 39.5, f = 8, cf below = 22, i = 10, N = 35.

### Step 2: the part of the class below 45
(45 − 39.5) ÷ 10 × 8 = 0.55 × 8 = 4.4 cases.

### Step 3: total below and percentage
22 + 4.4 = 26.4 cases. PR = 26.4 ÷ 35 × 100 = **75.4**.

### Interpret
A trainee with 45 did as well as or better than about 75% of the group. You can also go the other way and look for the score at a given percentile. Then use the median formula. For the 90th percentile, put 0.90 × N in the place of N/2.
:::

:::qa Compute the quartile deviation for the empathy table, given Q1 = 27.71. [starting]
### Step 1: find Q3
3N ÷ 4 = 26.25. Reading the cf column (3, 10, 22, 30, 35), the 26.25th case is in 40-49.
Q3 = 39.5 + [(26.25 − 22) ÷ 8] × 10 = 39.5 + 5.31 = **44.81**

### Step 2: quartile deviation
Q = (Q3 − Q1) ÷ 2 = (44.81 − 27.71) ÷ 2 = 17.10 ÷ 2 = **8.55**

### Step 3: compare with the SD
The SD of this table was 11.50. In a normal curve Q is about two thirds of the SD, more exactly 0.6745 × 11.50 = 7.76. Here Q is 8.55, not far from it. So the middle half of the trainees is spread a little wider than in a perfect bell.
:::

:::qa Two sections of a class have means of 60 (30 students) and 70 (20 students). What is the combined mean? Why is it not 65? [starting]
### Step by step
1. Total of section A = 30 × 60 = 1,800.
2. Total of section B = 20 × 70 = 1,400.
3. Combined total = 3,200; combined N = 50.
4. Combined mean = 3,200 ÷ 50 = **64**.

### Why not 65?
65 would be right if both sections were equally large. Section A has more students, so it pulls the result towards 60. This is a **weighted mean**: M = (n1M1 + n2M2) ÷ (n1 + n2).

### Where it matters
You need it when you join results from colleges of different size, or put the layers of a survey together again. Your semester grade average works in the same way: a course with more credits counts more.
:::

:::qa Compute the average deviation of 4, 8, 6, 5, 7, and compare it with the SD. Why do statisticians prefer the SD? [starting]
### Average deviation
Mean = 6. Absolute deviations: 2, 2, 0, 1, 1. Sum = 6. AD = 6 ÷ 5 = **1.2**.

### SD for comparison
Population SD = √(10 ÷ 5) = **1.41** (from section 1.4).

### Why the SD wins
| Point | AD | SD |
|---|---|---|
| Ease of understanding | Very easy | Harder |
| In later formulas | Dropping the signs makes trouble | Squares are easy to work with |
| Link to the normal curve | None | Defines the curve and its areas |
| Use in further statistics | Rare | Basis of z, t, F, r and regression |
| Sampling stability | Less stable | More stable across samples |

The SD is never smaller than the AD, because squaring gives extra weight to large deviations.
:::

:::qa A distribution has mean 40, median 46 and SD 12. Compute Pearson's coefficient of skewness and describe the shape. [starting]
### Short answer
Sk = −1.5: a strong **negative** skew, with the tail among the low scores.

### Step 1: the formula
Sk = 3(M − Md) ÷ SD

### Step 2: compute
Sk = 3(40 − 46) ÷ 12 = 3(−6) ÷ 12 = **−1.5**

### Step 3: interpret
- The sign is negative: a **long tail on the left** (low scores).
- The mean has been pulled below the median by a minority of low scorers.
- Values beyond about ±1 indicate marked skew.

### What it might mean in practice
Perhaps the test was easy, so most did well and a few failed badly. Or you measured how well healthy older people manage at home: nearly all score at the top. For such data report the median and the IQR, and think twice before you use a test that expects a bell.
:::

:::qa A student cycles to college at 40 km/h and back at 60 km/h. Which kind of mean gives the right average speed, and why? [starting]
### Short answer
The **harmonic mean**, 48 km/h. The student spends more time at the slow speed, so it counts more.

### The three means
| Mean | Formula | Here |
|---|---|---|
| Arithmetic | (a + b) ÷ 2 | 50 |
| Geometric | √(a × b) | 48.99 |
| Harmonic | 2 ÷ (1/a + 1/b) | **48** |

### Which is right
For **equal distances** travelled at different speeds, use the **harmonic mean**: 48 km/h.

### Why
Check it with an easy number and pretend that the way is 120 km. Going takes 3 hours and returning takes 2. That is 240 km in 5 hours, so 48 km/h. The student spends more **time** at 40 than at 60, so the average leans towards 40.

### When each mean is used
- Arithmetic: most scores.
- Geometric: growth rates and ratios (average yearly growth).
- Harmonic: rates over equal amounts (speed over equal distances, price per item over equal spending).
:::

:::qa What is sampling error, and how is it different from a mistake? Illustrate with an example. [starting]
### Definition
Sampling error is the **chance** difference between your sample and the whole population. Nobody did anything wrong. A part is simply never an exact copy of the whole.

### Example
A college has 1,000 students whose true mean sleep is 6.5 hours. Five random samples of 50 give means of 6.3, 6.6, 6.8, 6.4 and 6.5. None of these is a mistake; they vary by chance around 6.5.

### How it differs from other errors
| Error | Cause | Fixed by a bigger sample? |
|---|---|---|
| Sampling error | Chance selection | Yes, it shrinks with √n |
| Sampling bias | A flawed method (only hostel students) | No |
| Measurement error | Unreliable tool | No, use a better tool |
| Mistakes | Data entry errors | No, check the data |

### Why it matters for inference
Inferential statistics was made to measure this wobble. The standard error, the confidence interval and the p value all ask how far a result may wander by chance alone.
:::

## 4.2 Q&A bank · Beginner [core][beginner]

:::qa On an IQ test (mean 100, SD 15), what percentage of people score between 90 and 120? Show the z and area working. [beginner]
### Short answer
About **66%**. Turn both scores into z, look up the two areas and add them, because the scores lie on opposite sides of the mean.

### Step 1: convert both scores to z
- 90: z = (90 − 100) ÷ 15 = **−0.67**
- 120: z = (120 − 100) ÷ 15 = **+1.33**

### Step 2: read the table (area from the mean to z)
- z = 0.67: area = .2486
- z = 1.33: area = .4082

### Step 3: combine
The two scores are on **opposite sides** of the mean, so **add**: .2486 + .4082 = .6568, about **65.7%**.

### Step 4: check by percentiles
- 90 is at about the 25th percentile (50 − 24.9)
- 120 is at about the 91st percentile (50 + 40.8)
- 91 − 25 = about 66%

### Same side of the mean?
For 115 to 130: z = 1.00 (area .3413) and z = 2.00 (area .4772). **Subtract**: .4772 − .3413 = .1359, about 13.6%.
:::

:::qa A sample of 36 students on a stress-management course has a mean resilience score of 105. The population mean is 100 with SD 15. Is the course group different? Test at .05 and .01. [beginner]
### Short answer
z = 2.00. That is significant at .05 and not at .01.

### Step 1: hypotheses
- H0: μ = 100
- H1: μ is not 100 (two-tailed)

### Step 2: standard error
SE = σ ÷ √n = 15 ÷ √36 = 15 ÷ 6 = **2.5**

### Step 3: test statistic
z = (M − μ) ÷ SE = (105 − 100) ÷ 2.5 = **2.00**

### Step 4: decide
| α | Two-tailed critical z | Decision |
|---|---|---|
| .05 | 1.96 | 2.00 is beyond 1.96: **reject H0** |
| .01 | 2.58 | 2.00 is short of 2.58: **fail to reject H0** |

Exact two-tailed p = .046.

### Step 5: interpret honestly
The group lies above the population mean, and the evidence is moderate. The effect size is d = (105 − 100) ÷ 15 = 0.33, between small and medium. But there is no control group. So nobody knows whether the course **caused** it. Perhaps the more resilient students signed up. That is the threat called selection.
:::

:::qa In the previous problem, suppose the true effect is exactly 5 points. What is the power of the test, and how many students would give 80% power? [beginner]
### Short answer
Power is only about **52%**. For 80% you need **71 students**.

### Step 1: find the critical mean under H0
Two-tailed α = .05, so reject if M is above 100 + 1.96 × 2.5 = **104.9** (or below 95.1).

### Step 2: power is the chance of passing that line if the true mean is 105
z = (104.9 − 105) ÷ 2.5 = **−0.04**. The area above z = −0.04 is about .516. (The chance of falling below 95.1 is negligible.)

So **power is about 52%**. Even if the course truly adds 5 points, such a study finds it only about every second time. The risk of a miss, β, is about 48%.

### Step 3: sample size for 80% power
n = [(z for α/2 + z for power) × σ ÷ difference]²
= [(1.96 + 0.84) × 15 ÷ 5]²
= (2.80 × 3)² = 8.4² = **70.6**, so **71 students**.

### What this teaches
| Change | Effect on power |
|---|---|
| n from 36 to 71 | 52% to 80% |
| Larger true effect | Higher |
| α from .05 to .01 | Lower |
| Smaller σ (better measure, people who are more alike) | Higher |
:::

:::qa Compute Pearson's r and Spearman's rho for X = 1, 2, 3, 4, 5 and Y = 2, 4, 6, 8, 30. Why do they differ? [beginner]
### Short answer
r = **.83** and rho = **1.00**. Y always rises with X, but not in a straight line. Rho sees only the order, and r asks for the line.

### Pearson's r
| Sums | Value |
|---|---|
| ΣX | 15 |
| ΣY | 50 |
| ΣXY | 2 + 8 + 18 + 32 + 150 = 210 |
| ΣX² | 55 |
| ΣY² | 4 + 16 + 36 + 64 + 900 = 1,020 |

1. Numerator: 5 × 210 − 15 × 50 = 1,050 − 750 = 300
2. nΣX² − (ΣX)² = 275 − 225 = 50
3. nΣY² − (ΣY)² = 5,100 − 2,500 = 2,600
4. r = 300 ÷ √(50 × 2,600) = 300 ÷ √130,000 = 300 ÷ 360.6 = **.83**

### Spearman's rho
Ranks of X: 1, 2, 3, 4, 5. Ranks of Y: 1, 2, 3, 4, 5. Every d = 0, so Σd² = 0 and ρ = 1 − 0 = **1.00**.

### Why they differ
- Y goes up each time X goes up. Such a relation is called **monotonic**. The order fits perfectly, so rho is perfect.
- It is **not a straight line**. The first four points lie on one, and the last (5, 30) shoots far above it. Pearson's r notices that.

### Lesson
Always draw the scatter plot first. If the dots rise in a curve, or if one lies far away, report Spearman's rho and say why.
:::

:::qa Urban and rural patients (50 each) choose among medication only, therapy only, or both. Urban: 20, 15, 15. Rural: 10, 25, 15. Is treatment preference related to area? [beginner]
### Short answer
χ² = 5.83 with 2 df, just under the line of 5.99. So a link was **not** shown, though the pattern is worth a larger study.

### Step 1: totals
| | Medication | Therapy | Both | Total |
|---|---|---|---|---|
| Urban | 20 | 15 | 15 | 50 |
| Rural | 10 | 25 | 15 | 50 |
| Total | 30 | 40 | 30 | 100 |

### Step 2: expected frequencies (row × column ÷ N)
- Medication: 50 × 30 ÷ 100 = 15 for each row
- Therapy: 50 × 40 ÷ 100 = 20
- Both: 50 × 30 ÷ 100 = 15

### Step 3: chi-square, cell by cell
| Cell | O | E | (O − E)² ÷ E |
|---|---|---|---|
| Urban, medication | 20 | 15 | 25 ÷ 15 = 1.667 |
| Urban, therapy | 15 | 20 | 25 ÷ 20 = 1.250 |
| Urban, both | 15 | 15 | 0 |
| Rural, medication | 10 | 15 | 1.667 |
| Rural, therapy | 25 | 20 | 1.250 |
| Rural, both | 15 | 15 | 0 |
| Total | | | **χ² = 5.83** |

### Step 4: decide
df = (2 − 1)(3 − 1) = 2. Critical χ² at .05 = 5.99. 5.83 is just below it: **not significant** (p = .054).

### Step 5: interpret
In this sample urban patients chose medication more often and rural patients therapy. With 100 people the evidence is not strong enough at .05. The size of the link is Cramér's V = √(5.83 ÷ 100) = .24, between small and medium. A larger study might confirm it. So do not write "there is no difference". Write "no significant difference was found".
:::

:::qa Analyse the six clients' before and after anxiety scores (from 2.5) wrongly with an independent t-test, and compare with the paired t. What does this show? [beginner]
### Short answer
The wrong test gives t = 2.45, the right one 5.16, from the very same numbers. Comparing people with themselves removes a lot of noise.

### The data
Before: 20, 18, 25, 22, 17, 24 (M = 21, s² = 10.4). After: 15, 16, 19, 20, 14, 18 (M = 17, s² = 5.6).

### The wrong analysis: independent t
1. Pooled variance = (10.4 + 5.6) ÷ 2 = 8.0 (equal n)
2. SE = √[8.0 × (1/6 + 1/6)] = √2.667 = 1.633
3. t = (21 − 17) ÷ 1.633 = **2.45**, df = 10, p = .034

### The right analysis: paired t (from 2.5)
t = **5.16**, df = 5, p = .004

### Why the paired test is so much larger
- Clients differ a lot from each other (some anxious, some calm), and that **between-person variation** sits in the error term of the independent test.
- The paired test works on each person's **change**, so those stable differences cancel out. The SD of the differences (1.90) is much smaller than the SDs of the raw scores (3.2 and 2.4).

### Conclusion
The wrong test breaks the rule that scores must be independent, and it throws power away. Here both results are significant by luck of a large effect. With a smaller effect the independent test would often miss a real change.
:::

:::qa On an IQ test (mean 100, SD 15), what score marks the 90th percentile, and which stanine does an IQ of 91 fall in? [beginner]
### Short answer
The 90th percentile is an IQ of about **119**. An IQ of 91 falls in stanine **4**.

### Part 1: the 90th percentile
1. Find the z that has 90% of the curve below it: area from the mean = .40, so z = **1.28**.
2. Convert: X = M + z × SD = 100 + 1.28 × 15 = **119.2**.

### Part 2: the stanine for 91
1. z = (91 − 100) ÷ 15 = −0.60.
2. Stanine = 2z + 5 = −1.2 + 5 = 3.8, which rounds to **4**.
3. Check against the bands: stanine 4 covers z from −0.75 to −0.25, which includes −0.60.

### Why both conversions matter
Families are often given percentiles, and schools get stanines. If you can change one into the other, you can explain a report, and you will notice when a number in it cannot be right.
:::

:::qa Sixteen trainees rate their confidence (M = 52, s = 8). Does this differ from the known average of 48? Then build a 95% confidence interval. [beginner]
### Short answer
t = 2.00, and the line for 15 df is 2.13, so **no**, not significantly. The interval, 47.7 to 56.3, contains 48 and says the same.

### Why t, not z
The population SD is unknown (we only have s), and n is small, so use the **t distribution** with n − 1 df.

### Step 1: standard error
SE = s ÷ √n = 8 ÷ 4 = **2**

### Step 2: t
t = (52 − 48) ÷ 2 = **2.00**, df = 15

### Step 3: decide
Critical t (df 15, two-tailed .05) = **2.13**. 2.00 is short of it: **not significant**.

### Step 4: the 95% CI
52 ± 2.13 × 2 = 52 ± 4.26, so **47.74 to 56.26**.

### Step 5: the link between the two
The interval **includes 48**, and that is why the test was not significant. Here the two always agree: a 95% CI holds just those values that a two-tailed test at .05 would not reject.

With 1.96 in place of 2.13 the same data would have looked significant. A small sample needs the wider t.
:::

:::qa A correlation of r = .30 is found between sleep quality and mood in 50 students. Is it significant? Show the t test for r. [beginner]
### Short answer
Yes: t = 2.18 passes the line of 2.01. But the two share only 9% of their variance.

### The formula
t = r × √(n − 2) ÷ √(1 − r²), with df = n − 2

### Step by step
1. √(n − 2) = √48 = 6.93
2. √(1 − r²) = √(1 − .09) = √.91 = .954
3. t = .30 × 6.93 ÷ .954 = 2.08 ÷ .954 = **2.18**
4. Critical t (df 48, two-tailed .05) is about **2.01**

### Decision
2.18 exceeds 2.01, so r = .30 is **significant** at .05. r² = .09: 9% shared variance.

### The bigger lesson
With n = 500, r = .10 would also be significant, but it shares only 1% of variance. With n = 10, r = .60 would not be significant. Always read r alongside n.
:::

:::qa Two groups of unequal size are compared: Group 1 (n = 4): 10, 12, 14, 16. Group 2 (n = 6): 6, 8, 9, 10, 11, 10. Compute the independent t. [beginner]
### Short answer
t(8) = 2.92, p = .019. Group 1 is significantly higher.

### Step 1: means and sums of squares
- Group 1: M = 13; deviations −3, −1, 1, 3; SS1 = 9 + 1 + 1 + 9 = **20**
- Group 2: M = 9; deviations −3, −1, 0, 1, 2, 1; SS2 = 9 + 1 + 0 + 1 + 4 + 1 = **16**

### Step 2: pooled variance (weighted by df)
s²pooled = (SS1 + SS2) ÷ (n1 + n2 − 2) = 36 ÷ 8 = **4.5**

### Step 3: standard error of the difference
SE = √[4.5 × (1/4 + 1/6)] = √(4.5 × 0.4167) = √1.875 = **1.369**

### Step 4: t and decision
t = (13 − 9) ÷ 1.369 = **2.92**, df = 8. Critical t = 2.31: **significant** (p = .019).

### Note on unequal n
The larger group counts more in the pooled variance. That is fair as long as both variances are alike. If the smaller group has the much larger variance, the test gives too many false alarms. Then use Welch's t.
:::

:::qa Theory predicts that 50%, 30% and 20% of clients prefer individual, group and online counselling. In a sample of 100, the counts are 40, 35 and 25. Test the fit. [beginner]
### Short answer
χ² = 4.08 with 2 df, below 5.99. The counts are close enough to the theory.

### Step 1: expected frequencies from the theory
E = 50, 30 and 20.

### Step 2: chi-square
| Category | O | E | (O − E)² ÷ E |
|---|---|---|---|
| Individual | 40 | 50 | 100 ÷ 50 = 2.00 |
| Group | 35 | 30 | 25 ÷ 30 = 0.83 |
| Online | 25 | 20 | 25 ÷ 20 = 1.25 |
| Total | 100 | 100 | **4.08** |

### Step 3: decide
df = 3 − 1 = 2, and the critical χ² is 5.99. 4.08 is below it (p = .13). The data **do not contradict** the theory.

### Note
The expected pattern can be anything, not only equal shares. And here you hope for a result that is **not** significant. It does not prove the theory. Another theory might fit these 100 people just as well.
:::

:::qa For the help-seeking table (women 30 yes, 20 no; men 15 yes, 35 no), compute the odds ratio and explain how it differs from phi. [beginner]
### Short answer
The odds ratio is **3.5**. It compares the odds of two groups. Phi (.30) says how strongly the two variables go together.

### What are odds?
Odds are "yes" divided by "no". If 30 ask for help and 20 do not, the odds are 30 to 20, or 1.5. That is not the same as the probability, which is 30 out of 50, or .60.

### Step 1: odds in each group
- Women: 30 ÷ 20 = **1.5**
- Men: 15 ÷ 35 = **0.43**

### Step 2: odds ratio
OR = 1.5 ÷ 0.43 = (30 × 35) ÷ (20 × 15) = 1,050 ÷ 300 = **3.5**

Women's odds of seeking help are 3.5 times men's. Do not say "women are 3.5 times as likely". The probabilities are .60 and .30, so women are twice as likely.

### Step 3: compare with phi (.30)
| Index | Range | Meaning | Best for |
|---|---|---|---|
| Phi | −1 to +1 | A correlation between two dichotomies | Describing association strength |
| Odds ratio | 0 to infinity; 1 = no association | Ratio of odds | Epidemiology, logistic regression, case-control studies |

### Why the OR is popular
It also works in [[case-control studies -> research-methods/3.2]], where the researcher decides how many ill and healthy people to take, so that probabilities cannot be worked out. And it is the number that logistic regression reports.
:::

:::qa In mental health screening, explain Type I and Type II errors, and link them to sensitivity and specificity. [beginner]
### Short answer
A false positive is like a Type I error, a false negative like a Type II error. Sensitivity is the power of a screening test. Specificity is its ability to leave healthy people in peace.

### The screening table
| | Person truly has depression | Person does not |
|---|---|---|
| Screen positive | True positive | **False positive** (like a Type I error) |
| Screen negative | **False negative** (like a Type II error) | True negative |

### The terms
- **Sensitivity** = true positives ÷ all who have it (like power).
- **Specificity** = true negatives ÷ all who do not (like 1 − α).
- **Positive predictive value** = true positives ÷ all positives. It falls when the condition is rare, because then most alarms come from healthy people.

### The trade-off
Lower the cut-off of a questionnaire, and you catch more people who are ill. You also send more healthy people for a second talk. Which mistake is worse? To miss someone who is depressed and suicidal is far worse than one extra interview for a person who is well. So screening usually favours **sensitivity**.

No score replaces the question. Whatever the number says, ask about suicidal thoughts directly.

### Link to signal detection
Moving the cut-off means moving the **criterion**. It only trades one mistake for the other. A **better test** pulls the two groups apart (a larger d′), and then both mistakes become rarer. You know this from [[signal detection -> sensation-perception/2.2]].
:::

:::qa Compute Spearman's rho when there are ties: X = 10, 20, 20, 30, 40; Y = 1, 3, 2, 5, 4. [beginner]
### Short answer
Tied scores share the average of their places. Rho is **.875**.

### Step 1: rank, sharing tied ranks
- X, lowest first: 10 gets rank 1. The two 20s stand on places 2 and 3, so each gets **2.5**. Then 30 gets 4 and 40 gets 5.
- Y: the scores 1, 3, 2, 5, 4 are already their own ranks.

### Step 2: differences
| X rank | Y rank | d | d² |
|---|---|---|---|
| 1 | 1 | 0 | 0 |
| 2.5 | 3 | −0.5 | 0.25 |
| 2.5 | 2 | 0.5 | 0.25 |
| 4 | 5 | −1 | 1 |
| 5 | 4 | 1 | 1 |
| | | Σd² | **2.5** |

### Step 3: rho
ρ = 1 − (6 × 2.5) ÷ [5 × (25 − 1)] = 1 − 15 ÷ 120 = **.875**

### A note on ties
With ties the short formula is slightly off. The exact way is Pearson's r worked out on the ranks. Here it gives .872, so the difference hardly matters. With many ties use the exact way, or Kendall's tau.
:::

## 4.3 Q&A bank · Advanced [core][advanced]

:::qa Compute a full two-way ANOVA. Feedback (A1 none, A2 praise) is crossed with Task (B1 easy, B2 hard), with three students per cell. Scores: A1B1 4, 5, 6; A1B2 6, 7, 8; A2B1 5, 6, 7; A2B2 10, 11, 12. [advanced]
### Short answer
Feedback, task and their interaction are all significant. Praise helps a little on easy tasks and a lot on hard ones.

### Step 1: means
| | B1 easy | B2 hard | Row mean |
|---|---|---|---|
| A1 none | 5 | 7 | 6.0 |
| A2 praise | 6 | 11 | 8.5 |
| Column mean | 5.5 | 9.0 | Grand mean 7.25 |

### Step 2: SS total
Σ(X − 7.25)² across all 12 scores = **70.25**

### Step 3: SS for A (feedback)
Each row mean is based on 6 scores: 6 × [(6.0 − 7.25)² + (8.5 − 7.25)²] = 6 × (1.5625 + 1.5625) = **18.75**

### Step 4: SS for B (task)
6 × [(5.5 − 7.25)² + (9.0 − 7.25)²] = 6 × (3.0625 + 3.0625) = **36.75**

### Step 5: SS for the interaction
SS cells = 3 × [(5 − 7.25)² + (7 − 7.25)² + (6 − 7.25)² + (11 − 7.25)²] = 3 × (5.0625 + 0.0625 + 1.5625 + 14.0625) = 3 × 20.75 = 62.25
SS A × B = SS cells − SS A − SS B = 62.25 − 18.75 − 36.75 = **6.75**

### Step 6: SS within
Each cell's scores deviate from its mean by −1, 0, 1: SS = 2 per cell, 4 cells: **8.00**. Check: 18.75 + 36.75 + 6.75 + 8.00 = 70.25.

### Step 7: the summary table
| Source | SS | df | MS | F |
|---|---|---|---|---|
| Feedback (A) | 18.75 | 1 | 18.75 | 18.75 |
| Task (B) | 36.75 | 1 | 36.75 | 36.75 |
| A × B | 6.75 | 1 | 6.75 | 6.75 |
| Within | 8.00 | 8 | 1.00 | |
| Total | 70.25 | 11 | | |

Critical F(1, 8) at .05 = 5.32. **All three effects are significant.**

### Step 8: interpret
- The interaction comes first: praise adds 1 point on easy tasks (6 versus 5) but 4 points on hard tasks (11 versus 7).
- Partial η² for the interaction = 6.75 ÷ (6.75 + 8) = .46.
- So "praise helps" is true, and it is true mostly for hard tasks. The main effect of feedback averages two quite different stories.
:::

:::qa A researcher finds that childhood adversity predicts depression through rumination. Path a (adversity to rumination) = 0.40, SE 0.08; path b (rumination to depression, controlling adversity) = 0.50, SE 0.10. Test the indirect effect. [advanced]
### Short answer
The indirect effect is 0.20, and the Sobel test gives z = 3.54, so it is significant. Today you would test it by bootstrapping instead.

### Step 1: the indirect effect
ab = 0.40 × 0.50 = **0.20**: for each unit of adversity, depression rises by 0.20 units through rumination.

### Step 2: the Sobel test (the older method)
SE(ab) = √(b² × SEa² + a² × SEb²)
= √(0.25 × 0.0064 + 0.16 × 0.01)
= √(0.0016 + 0.0016) = √0.0032 = **0.0566**

z = 0.20 ÷ 0.0566 = **3.54**, p below .001.

### Step 3: the modern method
The Sobel test expects ab to wobble in the shape of a bell. It does not: a product of two numbers is usually **skewed**. So **bootstrap**. Draw thousands of new samples from your own data, work out ab each time, and keep the middle 95%. That is your confidence interval. If zero is not in it, the indirect effect is significant.

### Step 4: full or partial mediation?
Compare the total effect of adversity (c) with what is left when rumination is held constant (c′, the direct effect). If c′ is still significant, mediation is called partial. Many now leave this label out and simply report how large the indirect effect is, with its interval.

### Step 5: the limit
If everything was asked on one day, this is only a **pattern in numbers**. It cannot show that rumination came before depression. Perhaps depressed people ruminate more. Measure each variable at a later time than the one before, and the story becomes much more believable.
:::

:::qa Two predictors correlate with exam anxiety: sleep problems r = .50, perfectionism r = .40, and with each other r = .30. Compute the standardised betas and R². [advanced]
### Short answer
Sleep problems have a beta of **.42**, perfectionism **.27**. Together they explain **32%** of the variance.

### The formulas for two predictors
- β1 = (r_y1 − r_y2 × r_12) ÷ (1 − r_12²)
- β2 = (r_y2 − r_y1 × r_12) ÷ (1 − r_12²)
- R² = β1 × r_y1 + β2 × r_y2

### Step 1: the denominator
1 − .30² = 1 − .09 = .91

### Step 2: the betas
- Sleep: β1 = (.50 − .40 × .30) ÷ .91 = (.50 − .12) ÷ .91 = **.42**
- Perfectionism: β2 = (.40 − .50 × .30) ÷ .91 = (.40 − .15) ÷ .91 = **.27**

### Step 3: R²
R² = .418 × .50 + .275 × .40 = .209 + .110 = **.32**

### Step 4: interpret
- Together the predictors explain 32% of the variance in anxiety.
- Alone, sleep would explain .25 and perfectionism .16, in sum .41. Together they explain less, because they **overlap**. Perfectionists also sleep badly, and this shared part can be counted only once.
- For the same reason each beta is smaller than its simple r. If the two predictors went together at .90, nobody could tell their work apart. That is **multicollinearity**.
:::

:::qa A new anxiety scale correlates .40 with a job-performance rating. The scale's reliability is .80 and the rating's is .70. What would the correlation be if both were perfectly reliable? And how much longer must a test with α = .70 be to reach .85? [advanced]
### Short answer
With perfect measures the correlation would be about **.53**. To reach .85 the test must be about **2.4 times** as long.

### Part 1: correction for attenuation
r_true = r_xy ÷ √(r_xx × r_yy) = .40 ÷ √(.80 × .70) = .40 ÷ √.56 = .40 ÷ .748 = **.53**

So error in the measures has hidden a part of the real relation. This weakening is called **attenuation**. Use the corrected value only to think about theory. In real life you have the real, imperfect test, and it predicts with .40.

### Part 2: how much longer for α = .85?
Rearranged Spearman-Brown: k = r_new × (1 − r_old) ÷ [r_old × (1 − r_new)]
= .85 × .30 ÷ (.70 × .15) = .255 ÷ .105 = **2.43**

A 10-item scale would need 10 × 2.43 = 24.3, so 25 items of the same quality.

### Practical judgement
| Option | Cost | Benefit |
|---|---|---|
| Add items | Longer, more fatigue | Higher reliability |
| Improve items (clearer, better translated) | Development time | Higher reliability without extra length |
| Accept .70 | None | Fine for group research, not for decisions about individuals |
:::

:::qa An SPSS two-way ANOVA table reports SS effect = 24, SS error = 96, total SS = 200, with 3 groups for the effect and N = 60. Compute η², partial η² and ω² for the effect, and explain the difference. [advanced]
### Short answer
η² = .12, partial η² = .20, ω² = .10. The same effect, seen against three different backgrounds.

### The numbers you need
- df effect = 3 − 1 = 2
- Assume the error df = 54 (60 minus 6 cells in a 3 × 2 design), so MS error = 96 ÷ 54 = 1.78

### Step 1: eta squared
η² = SS effect ÷ SS total = 24 ÷ 200 = **.12**

### Step 2: partial eta squared
partial η² = SS effect ÷ (SS effect + SS error) = 24 ÷ (24 + 96) = **.20**

### Step 3: omega squared
ω² = (SS effect − df effect × MS error) ÷ (SS total + MS error) = (24 − 2 × 1.78) ÷ (200 + 1.78) = 20.44 ÷ 201.78 = **.10**

### What the differences mean
| Index | Compared with | Use and caution |
|---|---|---|
| η² | All the variance | The shares of all effects add up to 1 at most |
| Partial η² | This effect plus error | Printed by SPSS. Larger. Shares can add up to more than 1, so do not compare it across designs |
| ω² | All the variance, corrected | The fairest guess for the population, above all with few people |

Always state which one you report.
:::

:::qa How do you decide how many factors to keep in an exploratory factor analysis, and why is the eigenvalue-above-1 rule criticised? [advanced]
### Short answer
Run a **parallel analysis**, look at the scree plot, and choose the solution that also makes sense. The rule "eigenvalue above 1" usually keeps too many.

### The main methods
| Method | How it works | Strength | Weakness |
|---|---|---|---|
| Kaiser's rule | Keep factors with eigenvalue above 1 (each explains more than one item's worth of variance) | Simple; the SPSS default | Often keeps too many with many items; arbitrary cut |
| Scree test | Plot eigenvalues; keep those before the 'elbow' | Visual, intuitive | Subjective when there is no clear elbow |
| **Parallel analysis** | Compare eigenvalues with those from random data of the same size; keep factors whose eigenvalues are larger | Most accurate in simulation studies | Needs software (freely available) |
| Velicer's MAP test | Takes factors out until the items have little left in common | Good accuracy | Less familiar |
| Interpretability and theory | Are the factors meaningful, with at least three clean items each? | Keeps the solution useful | Can be abused to fit expectations |

### A sound procedure
1. Check KMO (at least .60) and Bartlett's test (significant).
2. Run parallel analysis and look at the scree plot.
3. Fit the candidate solutions (for example 2, 3 and 4 factors) with an oblique rotation.
4. Choose the solution that is statistically supported **and** interpretable, with simple structure.
5. Confirm it in a **new sample** with CFA.

### Why Kaiser's rule fails
With 40 items, an eigenvalue of 1.1 stands for only 2.75% of the variance (1.1 ÷ 40). Hardly a great hidden force. Worse, even pure random numbers give several eigenvalues above 1. The rule does not allow for this. Parallel analysis does, because it compares your data with just such random numbers.
:::

:::qa After the revision-methods ANOVA in 3.1 (means 5, 7, 10; MS within = 0.667; n = 4 per group; df within = 9), run Tukey's HSD. Which pairs differ? [advanced]
### Short answer
HSD = 1.61. All three pairs lie further apart than that, so **all three differ**.

### Step 1: the formula
HSD, the "honestly significant difference", is the smallest gap that counts. HSD = q × √(MS within ÷ n), where q comes from the studentised range table for k = 3 groups and df = 9 at .05: **q = 3.95**.

### Step 2: compute HSD
√(0.667 ÷ 4) = √0.1667 = 0.408. HSD = 3.95 × 0.408 = **1.61**

### Step 3: compare every pair
| Pair | Difference | Larger than 1.61? |
|---|---|---|
| Highlighting vs re-reading | 7 − 5 = 2 | Yes |
| Self-testing vs highlighting | 10 − 7 = 3 | Yes |
| Self-testing vs re-reading | 10 − 5 = 5 | Yes |

### Step 4: report
Self-testing is best, then highlighting with a summary, then re-reading. Tukey's test keeps the risk of even one false alarm at 5% for all three comparisons together.
:::

:::qa Four people rank three study conditions (1 = best). Ranks: P1 1, 2, 3; P2 1, 3, 2; P3 1, 2, 3; P4 2, 1, 3. Run a Friedman test. [advanced]
### Short answer
χ²F = 4.5 with 2 df, below 5.99: **not significant**.

### Step 1: rank sums per condition
- Condition A: 1 + 1 + 1 + 2 = **5**
- Condition B: 2 + 3 + 2 + 1 = **8**
- Condition C: 3 + 2 + 3 + 3 = **11**

### Step 2: the formula
χ²F = [12 ÷ (nk(k + 1))] × ΣR² − 3n(k + 1), with n = 4 people and k = 3 conditions.

### Step 3: compute
- 12 ÷ (4 × 3 × 4) = 12 ÷ 48 = 0.25
- ΣR² = 25 + 64 + 121 = 210
- χ²F = 0.25 × 210 − 3 × 4 × 4 = 52.5 − 48 = **4.5**

### Step 4: decide
df = k − 1 = 2, and the critical value is 5.99. Not significant (p = .105). Condition A looks like the favourite, but four people are too few to be sure. With so few people, special tables for small samples are more exact than chi-square.
:::

:::qa In a therapy trial, pre-test means were 20 (therapy) and 24 (control), grand mean 22; post-test means were 30 and 32. The pooled within-group slope of post on pre is 0.8. Compute ANCOVA-adjusted post-test means and explain what happened. [advanced]
### Short answer
Adjusted, therapy has **31.6** and control **30.4**. The order turns round, because the control group had started higher.

### The formula
Adjusted mean = observed post mean − b × (group's pre mean − grand pre mean)

### Step 1: therapy group
30 − 0.8 × (20 − 22) = 30 + 1.6 = **31.6**

### Step 2: control group
32 − 0.8 × (24 − 22) = 32 − 1.6 = **30.4**

### Step 3: interpret
| | Observed post | Adjusted post |
|---|---|---|
| Therapy | 30 | 31.6 |
| Control | 32 | 30.4 |

At the end the control group looked better, 32 against 30. But it had also **started** better, 24 against 20. ANCOVA asks: where would both groups have ended if both had started at 22? Then therapy is ahead.

### Caution
When chance made the groups, this adjustment adds power. When it did not, be careful. The groups may differ in things you never measured, and a shaky pre-test corrects too little. Two sensible analyses of the same data can then give opposite answers. This is known as **Lord's paradox**.
:::

:::qa A regression gives Ŷ = 2 + 0.5X + 0.3W + 0.4(X × W), where W (social support) is centred with SD 1. Compute the simple slopes of X (stress) at low and high support, and interpret. [advanced]
### Short answer
The slope of stress is **0.1** at low support and **0.9** at high support. So here support makes stress hit **harder**, which should make you check your signs.

### Step 1: the slope of X depends on W
Rearranging: Ŷ = (2 + 0.3W) + (0.5 + 0.4W)X. The slope of X is **0.5 + 0.4W**.

### Step 2: pick values of W
The custom is to take one SD below and one SD above the mean: W = −1 and W = +1.
- Low support (W = −1): slope = 0.5 − 0.4 = **0.1**
- Mean support (W = 0): slope = **0.5**
- High support (W = +1): slope = 0.5 + 0.4 = **0.9**

### Step 3: interpret
As written, stress goes with depression **more strongly** when support is high. That would be a surprise. If the number had been −0.4, the picture would turn round: a slope of 0.9 at low support and 0.1 at high support. Then support would protect. So always work out the slopes before you write the story.

### Reporting
Test each slope, and draw both lines. You can also say from which level of support on the slope is significant. This is the **Johnson-Neyman** method.
:::

:::qa In a logistic regression predicting relapse, B for "number of previous episodes" is 0.69 and the intercept is −2. Interpret B and predict the probability of relapse for a person with 2 previous episodes. [advanced]
### Short answer
Each earlier episode **doubles the odds**. With 2 earlier episodes the probability of relapse is about **.35**.

### Step 1: B as an odds ratio
Exp(B) = e^0.69 = **2.0**: each additional previous episode **doubles the odds** of relapse.

### Step 2: the logit for 2 episodes
The equation does not give a probability at once. It gives the **logit**, which is the logarithm of the odds.

logit = −2 + 0.69 × 2 = −2 + 1.38 = **−0.62**

### Step 3: convert the logit to a probability
p = 1 ÷ (1 + e^0.62) = 1 ÷ (1 + 1.86) = 1 ÷ 2.86 = **.35**

### Step 4: interpret carefully
| Episodes | Logit | Probability |
|---|---|---|
| 0 | −2.00 | .12 |
| 2 | −0.62 | .35 |
| 4 | 0.76 | .68 |

Doubling the odds does not double the probability. How much the probability rises depends on where you start. Report the odds ratio with its confidence interval. Then check the model: how many people does it place in the right group? The **Hosmer-Lemeshow test** also looks at the fit.

These numbers are made up for practice. They are not real risks to tell a patient.
:::

:::qa A criterion has SD 10 and correlates .60 with a predictor. Compute the standard error of estimate and a rough 95% band around a predicted score of 70. [advanced]
### Short answer
The standard error of estimate (SEE) is **8**, so the band runs from about **54 to 86**.

### Step 1: SEE
SEE = SDy × √(1 − r²) = 10 × √(1 − .36) = 10 × √.64 = 10 × 0.8 = **8**

### Step 2: the band
70 ± 1.96 × 8 = 70 ± 15.7, so about **54 to 86**.

### Step 3: interpret
A correlation of .60 is large in psychology. Still, for one person the prediction is wide open: the error is 80% of the SD you began with. So do not choose or refuse a person on the ground of one test alone.

### Note
With few people the true band is wider still, because the line itself is only a guess.
:::

:::qa In item analysis, 40 students make up the top 27% and 40 the bottom 27%. On an item, 32 of the top group and 12 of the bottom group are correct. Compute the difficulty and discrimination indices and judge the item. [advanced]
### Short answer
p = **.55**, of middle difficulty, and D = **.50**, very good. Keep the item.

### Step 1: difficulty index (p)
p = (U + L) ÷ (nU + nL) = (32 + 12) ÷ 80 = **.55**: 55% answered correctly, a medium-difficulty item.

### Step 2: discrimination index (D)
D = (U − L) ÷ n per group = (32 − 12) ÷ 40 = **.50**

### Step 3: judge
| Index | Rough guide | This item |
|---|---|---|
| p | .30 to .70 is ideal for most tests | Good |
| D | .40 or more: very good; .20 to .39: acceptable; below .20: revise; negative: discard | Very good |

### Why the 27% groups
Small groups at the very ends differ sharply but hold few people. Large groups hold many people and differ less. **Truman Kelley** showed that 27% at each end is the best middle way. Today a computer simply correlates each item with the total score, which is a point-biserial correlation.
:::

:::qa A five-item right-wrong test has item difficulty values (p) of .8, .6, .5, .4 and .7, and a total-score variance of 2.0. Compute KR-20. [advanced]
### Short answer
KR-20 = **.56**. That is low, and no surprise for five items.

### Step 1: pq for each item (q = 1 − p)
| Item | p | q | pq |
|---|---|---|---|
| 1 | .8 | .2 | .16 |
| 2 | .6 | .4 | .24 |
| 3 | .5 | .5 | .25 |
| 4 | .4 | .6 | .24 |
| 5 | .7 | .3 | .21 |
| | | Σpq | **1.10** |

### Step 2: KR-20
KR-20 = [k ÷ (k − 1)] × [1 − Σpq ÷ σ²] = (5 ÷ 4) × (1 − 1.10 ÷ 2.0) = 1.25 × 0.45 = **.56**

### Step 3: interpret
A test four times as long, with 20 items of the same kind, would reach about .84 by the Spearman-Brown formula. Look also at the pq column. It is largest, .25, when half the people pass. Items of middle difficulty separate people best.
:::

:::qa Four people are tested under three conditions: S1 3, 5, 6; S2 2, 4, 7; S3 4, 5, 8; S4 3, 6, 7. Compute a repeated-measures ANOVA and compare it with treating the data as independent groups. [advanced]
### Short answer
F(2, 6) = **36.0** as repeated measures, but only F(2, 9) = 24.0 if you wrongly treat them as separate groups.

### Step 1: means
Condition means: 3, 5, 7. Person means: 4.67, 4.33, 5.67, 5.33. Grand mean = 5. ΣX = 60, ΣX² = 338.

### Step 2: partition the SS
- SS total = 338 − 60² ÷ 12 = 338 − 300 = **38.00**
- SS conditions = 4 × [(3 − 5)² + (5 − 5)² + (7 − 5)²] = 4 × 8 = **32.00**
- SS subjects = 3 × [(4.67 − 5)² + (4.33 − 5)² + (5.67 − 5)² + (5.33 − 5)²] = **3.33**
- SS error = 38 − 32 − 3.33 = **2.67**

### Step 3: the table
| Source | SS | df | MS | F |
|---|---|---|---|---|
| Conditions | 32.00 | 2 | 16.00 | **36.0** |
| Subjects | 3.33 | 3 | 1.11 | |
| Error (conditions × subjects) | 2.67 | 6 | 0.44 | |
| Total | 38.00 | 11 | | |

Critical F(2, 6) = 5.14: significant.

### Step 4: the same data as independent groups
Now the 3.33 for differences between people falls into the error: 3.33 + 2.67 = 6.00 on 9 df. So MS = 0.67 and F(2, 9) = 24.0.

In the repeated-measures analysis these lasting differences between people are taken out, so the error is smaller and F is larger. That is the gift of a within-subjects design. Check sphericity before you trust the F.
:::

:::qa A study of 103 people finds r = .50. Build a 95% confidence interval for the population correlation using Fisher's z. [advanced]
### Short answer
From about **.34 to .63**.

### Why a transformation
r can never pass 1. So from .50 it has more room to fall than to climb, and its sampling distribution is skewed. You cannot simply add and subtract the same amount. Fisher's formula z′ = ½ ln[(1 + r) ÷ (1 − r)] stretches r into a number that behaves like a bell, with SE = 1 ÷ √(n − 3). Here ln is the natural logarithm, a key on your calculator.

### Step 1: transform
z′ for r = .50 is **0.549**.

### Step 2: standard error
SE = 1 ÷ √(103 − 3) = 1 ÷ 10 = **0.10**

### Step 3: interval in z′ units
0.549 ± 1.96 × 0.10 = 0.549 ± 0.196, so 0.353 to 0.745.

### Step 4: back-transform
r = (e^(2z′) − 1) ÷ (e^(2z′) + 1). So 0.353 becomes **.34**, and 0.745 becomes **.63**.

### Interpret
The true correlation probably lies between .34 and .63. The interval is **not symmetrical**: it reaches further down (.16) than up (.13). With the same method you can test whether two correlations from separate groups differ.
:::

## 4.4 Long answers, short notes and viva [core]

### Long answer skeletons (15 to 20 marks)
**1. Describe the normal probability curve, its properties and its uses in psychology.**
- Definition and equation idea (defined by μ and σ); bell shape; asymptotic; mean = median = mode.
- Area table: 68.26, 95.44, 99.72; ±1.96 and ±2.58.
- Skewness (Pearson's Sk) and kurtosis (Ku about .263; lepto, meso, platy) with sketches.
- Uses: standard scores (z, T, stanine, IQ), percentiles from z, norms, grading, ability grouping, testing hypotheses, confidence intervals, the CLT.
- A worked z example and a limitation (not all traits are normal: reaction times, incomes, symptom counts).

**2. What is analysis of variance? Explain its assumptions, computation and interpretation.**
- Why not multiple t-tests (familywise error).
- Partitioning SS: total = between + within; df; MS; F ratio and its logic.
- A small worked example with the summary table.
- Assumptions; Levene; Welch; post hoc tests (Tukey, Scheffé, Bonferroni, LSD, Dunnett).
- Effect sizes (η², ω²); extensions (factorial with interactions, repeated measures with sphericity, ANCOVA, MANOVA).

**3. Discuss correlation: its types, computation and interpretation.**
- Definition; scatter plots; direction and strength; r².
- Pearson computation (worked); significance with df n − 2.
- Spearman (worked) and the special correlations table (point-biserial, biserial, phi, tetrachoric, contingency, Kendall, eta).
- Partial, part and multiple correlation.
- What distorts r; correlation is not causation.

**4. Explain hypothesis testing, Type I and Type II errors, power and effect size.**
- Steps of testing; null and alternative; α; p, and what p is not.
- The 2 × 2 decision table; trade-off between α and β.
- Power and its determinants; a priori analysis (64 per group for d = .5).
- Effect sizes and benchmarks; significance versus importance; confidence intervals; one- versus two-tailed tests.

**5. When are non-parametric tests used? Describe any three.**
- Assumptions of parametric tests and when they fail; ordinal data; small samples; outliers.
- Mann-Whitney, Wilcoxon, Kruskal-Wallis, Friedman, chi-square, sign test (with a small worked example).
- Advantages (few assumptions) and limitations (less power, less suited to complex designs).

### Short notes (5 marks each): outline points
- **Standard error of the mean:** SD of sampling distribution; σ ÷ √n; CLT; CIs.
- **Degrees of freedom:** values free to vary; df for t, χ², F, r.
- **Point-biserial versus biserial r:** true versus artificial dichotomy; examples; item analysis.
- **Partial correlation:** formula; holding a variable constant; a worked number.
- **Chi-square assumptions:** independence, frequencies, expected at least 5, Fisher, Yates, McNemar.
- **Cohen's d:** formula, benchmarks, U3, conversion to r.
- **Spearman-Brown prophecy formula:** split-half correction; lengthening a test; worked number.
- **Cronbach's alpha:** formula; meaning; not unidimensionality; acceptable values.
- **Standard error of measurement:** formula; confidence band; use at cut-offs.
- **ANCOVA:** covariate; adjusted means; homogeneity of regression slopes.
- **Factor rotation:** simple structure; orthogonal versus oblique; varimax, oblimin, promax.
- **Mediation and moderation:** definitions, diagrams, testing (indirect effect, interaction term).

:::viva
Why do we divide by n − 1 for a sample variance? :: Because deviations from the sample mean are slightly smaller than from the population mean, so dividing by n underestimates the population variance. n − 1 (the degrees of freedom) corrects this bias.
Can a result be significant but unimportant? :: Yes. With a very large sample, a tiny effect gives a small p. That is why effect sizes, confidence intervals and clinical significance must be reported.
Why not use several t-tests instead of ANOVA? :: Each test has its own 5% Type I risk, so the chance of at least one false positive rises quickly (about 14% for three tests). ANOVA tests all means at once at the chosen alpha.
What would you do if your data were badly skewed? :: Check for errors and outliers, consider a transformation (log, square root), use a robust or non-parametric test, or bootstrap confidence intervals, and report what was done.
What is the difference between the SD and the standard error? :: The SD describes the spread of individual scores; the standard error describes the spread of a statistic (like the mean) across repeated samples. SE = SD ÷ √n.
Is Cronbach's alpha a measure of unidimensionality? :: No. A long test can have a high alpha even with several factors. Unidimensionality is checked with factor analysis.
:::

## 4.5 Module test [core]
A calculator is allowed. Aim for 24 or more right out of 30.

:::mcq
Q: Which scale of measurement has a true zero?
- Nominal
- *Ratio
- Ordinal
- Interval
> On a ratio scale zero means none, so you may say "twice as much". Nominal gives names only. Ordinal gives an order. Interval has equal steps, but its zero is only a mark on the scale.

Q: The mean of five scores is 12. Four of them are 10, 11, 13 and 14. The fifth is:
- 10
- 11
- *12
- 14
> Five scores with a mean of 12 add up to 60. The four known ones make 48, so 12 is missing. With 10 the sum would be 58. With 11 it would be 59. With 14 it would be 62.

Q: Which average is most appropriate for the distribution of family incomes in a district?
- Mean
- *Median
- Mode
- Midrange
> A few rich families pull the mean up, so the median shows the typical family better. The mean would be too high. The mode may sit on any common figure. The midrange, halfway between lowest and highest, depends only on the two most extreme families.

Q: A class of 30-39 has a frequency of 10; 15 cases lie below it; N = 50. The median is:
- 34.5
- 35
- *39.5
- 39
> Md = 29.5 + [(25 − 15) ÷ 10] × 10 = 39.5. You need 10 more people, and that uses up the whole class. The answer 34.5 is the midpoint. The answer 35 stops halfway. The answer 39 is the stated limit, not the exact one.

Q: The sample SD of 1, 3, 5 is:
- 1.63
- 4
- 3
- *2
> M = 3, SS = 4 + 0 + 4 = 8, s² = 8 ÷ 2 = 4, so s = 2. The answer 1.63 divides by n and not by n − 1. The answer 4 is the variance. The answer 3 is the mean.

Q: A z score of 0.5 corresponds to a T score of:
- 50.5
- *55
- 45
- 60
> T = 50 + 10 × 0.5 = 55. The answer 50.5 forgets to multiply by 10. The answer 45 would be z = −0.5. The answer 60 would be z = 1.

Q: About what percentage of a normal distribution lies more than 1.96 SD from the mean, in either direction?
- 1%
- *5%
- 2.5%
- 32%
> Each tail holds 2.5%, and both together hold 5%. The answer 1% belongs to 2.58 SD. The answer 2.5% counts one tail only. The answer 32% lies beyond 1 SD.

Q: Stanine scores have a mean and SD of:
- 50 and 10
- 5.5 and 2
- *5 and 2
- 100 and 15
> Stanine means standard nine, with a mean of 5 and an SD of 2. 50 and 10 belong to T scores. 5.5 and 2 belong to stens. 100 and 15 belong to the deviation IQ.

Q: The central limit theorem says that the distribution of sample means is approximately normal:
- Only if the population itself is normal
- Only for samples with fewer than thirty people in them
- Never, because each sample is different
- *For large samples, whatever the population's shape
> With large samples the means form a bell, whatever the population looks like. It is not needed that the population is normal. Fewer than thirty people is just when you may not count on it. Samples differ, and this is exactly what the theorem describes.

Q: Rejecting a true null hypothesis is a:
- Type II error
- *Type I error
- Correct rejection
- Power error
> The null was true and you rejected it, which is a false alarm: Type I error. A Type II error keeps a false null. A correct rejection needs a null that is false. Power error is not a term in use.

Q: Power is NOT increased by:
- A larger sample
- *A smaller alpha (for example .01 instead of .05)
- A larger true effect size in the population studied
- More reliable measures of the outcome
> A stricter alpha lets fewer real effects through, so power falls. A larger sample raises power. A larger true effect raises it. More reliable measures raise it too, since there is less noise.

Q: r = .60 between two tests means the shared variance is:
- 60%
- 40%
- 6%
- *36%
> Shared variance is r squared: .60 × .60 = .36. The answer 60% takes r itself for a percentage. The answer 40% is 100 minus 60. The answer 6% has a slip in the decimal point.

Q: The correlation between a true dichotomy and a continuous variable is:
- Biserial
- Tetrachoric (both split)
- *Point-biserial
- Phi
> Point-biserial is for one true dichotomy and one continuous variable. Biserial is for an artificial dichotomy. Tetrachoric is for two artificial ones. Phi is for two true ones.

Q: A partial correlation r12.3 is the relation between 1 and 2:
- Ignoring 3
- *With 3 held constant in both
- With 3 removed from variable 1 only
- Multiplied by 3
> In a partial correlation variable 3 is held constant in both. Ignoring 3 gives the ordinary correlation. Removing 3 from variable 1 only gives a part correlation. Nothing is multiplied by 3, since the number is only a name.

Q: Twenty students are tested before and after a workshop. The df for the paired t-test is:
- 38
- *19
- 20
- 18
> There are 20 pairs, so df = 20 − 1 = 19. The answer 38 is for two separate groups of 20. The answer 20 forgets to subtract. The answer 18 is n − 2, as for a correlation.

Q: Two independent groups of 25 give t = 2.10. Which statement is correct? (Critical t for 48 df, two-tailed .05, is about 2.01.)
- Not significant
- Significant at .001 and at .05
- The df are 50, not 48
- *Significant at .05, two-tailed
> 2.10 passes 2.01, so it is significant at .05, two-tailed. So "not significant" is wrong. At .001 the line lies near 3.5, so it is not significant there. The df are 25 + 25 − 2 = 48, not 50.

Q: In a chi-square test of independence with a 4 × 3 table, df =
- 12
- 7
- *6
- 11
> (4 − 1) × (3 − 1) = 6. The answer 12 counts the cells. The answer 7 adds rows and columns. The answer 11 is the number of cells minus one.

Q: Chi-square should NOT be used when:
- Data are frequencies
- Categories are mutually exclusive and exhaustive
- There are three categories
- *The same person contributes to several cells
> Each person may stand in one cell only, so it must not be used when the same person contributes to several cells. Data that are frequencies are just what it needs. Categories that exclude each other are required. Three categories are no problem.

Q: In one-way ANOVA, MS between = 24 and MS within = 6. F =
- 18
- *4
- 30
- 0.25
> F = 24 ÷ 6 = 4. The answer 18 subtracts. The answer 30 adds. The answer 0.25 divides the wrong way round.

Q: The post hoc test that controls error by dividing alpha by the number of comparisons is:
- Tukey
- *Bonferroni
- Scheffé
- Dunnett (versus control)
> Bonferroni divides alpha by the number of comparisons. Tukey uses its own table for all pairs. Scheffé uses a very strict limit for every possible comparison. Dunnett compares each group with one control.

Q: A 2 × 3 factorial ANOVA has how many df for the interaction?
- *2
- 6
- 5
- 1
> (2 − 1) × (3 − 1) = 2. The answer 6 counts the cells. The answer 5 is the number of cells minus one. The answer 1 is the df of the first factor.

Q: The assumption of sphericity applies to:
- Chi-square
- Independent t
- *Repeated-measures ANOVA
- Spearman's rank correlation
> Sphericity is about differences between conditions in the same people, so it belongs to repeated-measures ANOVA. Chi-square needs independent counts. The independent t needs similar variances in both groups. Spearman's rank correlation needs only ranks.

Q: The non-parametric equivalent of the paired t-test is the:
- Mann-Whitney U
- *Wilcoxon signed-rank test
- Kruskal-Wallis H test
- Friedman two-way ANOVA by ranks
> Two related measures, with ranks of the differences: Wilcoxon signed-rank test. Mann-Whitney U is the partner of the independent t. Kruskal-Wallis H is the partner of one-way ANOVA. Friedman is the partner of repeated-measures ANOVA.

Q: In a Mann-Whitney test, the obtained U must be:
- Greater than the critical value to be significant
- Exactly equal to n1 × n2
- *At or below the critical value to be significant
- Positive and above 10
> A small U means that the groups hardly overlap, so U must be at or below the critical value. Greater than the critical value is the rule for t and F. U equal to n1 × n2 is possible for the larger U and is not the rule. There is no fixed limit such as 10.

Q: Cohen's d of 0.8 is conventionally:
- Small
- Medium
- Trivial
- *Large
> By Cohen's labels 0.8 is large. Small is 0.2. Medium is 0.5. Trivial would be well below 0.2.

Q: In Ŷ = a + bX, b represents:
- The predicted value of Y when X is exactly zero
- *The change in predicted Y per unit of X
- The correlation between X and Y
- The error left over in each prediction of Y
> b is the slope: the change in predicted Y for each unit of X. The value of Y when X is zero is the intercept, a. The correlation is r, and it equals the slope only in standard scores. The error left over is the residual.

Q: A VIF of 15 for a predictor suggests:
- A strong effect
- Non-normal residuals in the model
- *Serious multicollinearity
- An outlier
> The VIF shows how much a predictor overlaps with the others, and 15 is far too much: serious multicollinearity. A strong effect is shown by beta. Non-normal residuals are seen in a graph. An outlier is found by looking at single cases.

Q: The split-half correlation of a test is .70. Its Spearman-Brown reliability is about:
- .70
- .76
- .91
- *.82
> 2 × .70 ÷ 1.70 = 1.40 ÷ 1.70 = .82. The answer .70 is the half test, not corrected. The answers .76 and .91 do not come from this formula: the first corrects too little, the second too much.

Q: An item loads .70 on one factor and .00 on the other. Its communality is:
- .70
- .30
- *.49
- 1.00
> Square and add along the row: .70² + 0² = .49. The answer .70 forgets to square. The answer .30 is 1 minus the loading. The answer 1.00 would mean that the factors explain the item fully.

Q: SPSS shows Sig. = .000 for an F test. The correct report is:
- p = .000
- p = 0
- *p < .001
- Not significant
> .000 only means smaller than .0005, so write p < .001. Writing p = .000 or p = 0 claims that chance is impossible, and it never is. Not significant is the opposite of what such a small p says.
:::
`;
