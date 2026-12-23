/* Module · Statistics for psychology, Parts III and IV (Advanced level and exam zone). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: ANOVA, models and measurement

## 3.1 One-way analysis of variance (ANOVA) [core][advanced]
You know how to compare two means. A study in Bhubaneswar compares **three** ways of revising: re-reading, highlighting, testing yourself. Three groups make three pairs. Why not simply run three t-tests?

### Why not many t-tests?
Each t-test carries a 5% risk of a false alarm. Buy more tickets, and you are more likely to win this unwanted prize. The risk over the whole set of tests is called the **familywise error rate**.

:::widget guess
{"prompt": "You compare 5 groups with t-tests on every pair (10 tests), each at α = .05. Roughly what is the chance of at least one false positive if no real differences exist?", "min": 0, "max": 100, "unit": "%", "answer": [38, 42], "reveal": "About 40%: the familywise error rate is 1 − (1 − .05)^10 = 1 − .95^10 = .40. With three groups (3 tests) it is already about 14%. ANOVA tests all the means in one test at α = .05."}
:::

**Analysis of variance (ANOVA)**, invented by **Ronald Fisher**, asks one question for all groups together: do the means differ more than chance would make them?

### The idea: two kinds of spread
It sounds odd to compare means by looking at variance. Picture three groups of dots.

- **Within** a group, people differ although they were treated alike. This is noise, called **error**.
- **Between** the groups, the means differ. This holds the same noise, plus the effect of the treatment, if there is one.

:::widget flow
{"title": "Partitioning the variance in one-way ANOVA", "layout": "tree", "nodes": [{"id": "t", "label": "Total variability (SS total)", "detail": "Every score's distance from the grand mean"}, {"id": "b", "label": "Between groups", "detail": "Treatment effect plus error", "parent": "t"}, {"id": "w", "label": "Within groups", "detail": "Error only", "parent": "t"}], "caption": "F compares the two branches: MS between divided by MS within."}
:::

**F = spread between groups ÷ spread within groups**

If the treatments do nothing, both parts are only noise, and F is about 1. The further F climbs above 1, the harder it is to believe in chance.

### From sums of squares to F
Three steps lead there.

1. Split the total **sum of squares (SS)**: SS total = SS between + SS within.
2. Divide each SS by its df. This gives a **mean square (MS)**, which is a variance. With k groups and N people: **df between = k − 1**, **df within = N − k**.
3. Divide: **F = MS between ÷ MS within**.

For work by hand, with T as the total of one group:

- SS total = ΣX² − (ΣX)² ÷ N
- SS between = Σ(T² ÷ n) − (ΣX)² ÷ N
- SS within = SS total − SS between

:::widget worked
{"title": "Computing F by hand", "steps": [{"q": "Twelve students in Bhubaneswar are randomly assigned to three revision methods: re-reading (4, 5, 6, 5), highlighting plus summary (7, 8, 6, 7) and self-testing (9, 10, 11, 10). Score = items recalled. Find the group totals, means and the grand mean.", "a": "Totals: 20, 28, 40. Means: 5, 7, 10. ΣX = 88, N = 12, grand mean = 88 ÷ 12 = 7.33."}, {"q": "Compute SS total using ΣX² − (ΣX)² ÷ N.", "a": "ΣX² = 16 + 25 + 36 + 25 + 49 + 64 + 36 + 49 + 81 + 100 + 121 + 100 = 702. (ΣX)² ÷ N = 7,744 ÷ 12 = 645.33. SS total = 702 − 645.33 = 56.67."}, {"q": "Compute SS between using Σ(T² ÷ n) − (ΣX)² ÷ N.", "a": "(400 + 784 + 1,600) ÷ 4 = 2,784 ÷ 4 = 696. SS between = 696 − 645.33 = 50.67."}, {"q": "Compute SS within, and check it directly.", "a": "SS within = 56.67 − 50.67 = 6.00. Check: re-reading deviations −1, 0, 1, 0 give SS 2; highlighting 0, 1, −1, 0 give 2; self-testing −1, 0, 1, 0 give 2. Total 6. Correct."}, {"q": "Fill in df, MS and F.", "a": "df between = 3 − 1 = 2; df within = 12 − 3 = 9. MS between = 50.67 ÷ 2 = 25.33. MS within = 6 ÷ 9 = 0.667. F = 25.33 ÷ 0.667 = 38.0."}, {"q": "Decide, and give the effect size. (Critical F for 2 and 9 df at .05 is 4.26.)", "a": "38.0 far exceeds 4.26: the methods differ. η² = SS between ÷ SS total = 50.67 ÷ 56.67 = .89 (in real studies, values this large are rare). APA: F(2, 9) = 38.00, p below .001, η² = .89. A post hoc test is needed to see which pairs differ."}], "yourTurn": [{"q": "An ANOVA on 4 groups of 10 gives SS between = 120 and SS within = 360. Fill in the table and find F.", "a": "df between = 3, df within = 36. MS between = 40; MS within = 10. F(3, 36) = 4.00. η² = 120 ÷ 480 = .25."}]}
:::

### The summary table
Every ANOVA is reported in this shape. If you know the df and two SS, you can fill in the rest yourself.

| Source | SS | df | MS | F |
|---|---|---|---|---|
| Between groups | 50.67 | 2 | 25.33 | 38.00 |
| Within groups (error) | 6.00 | 9 | 0.67 | |
| Total | 56.67 | 11 | | |

### Which groups differ?
A significant F says only that **at least one** mean differs. To find out which, you have two ways.

**Planned contrasts** are a few comparisons that you chose before the data. They have more power. **Post hoc tests** ("after this") compare all pairs and protect you against false alarms.

### The post hoc tests
- **Tukey's HSD**: all pairs, equal groups. The usual choice.
- **Bonferroni**: divide α by the number of comparisons, so .05 ÷ 3 = .0167.
- **Scheffé**: the strictest. It also allows one mean against the average of two.
- **Fisher's LSD**: the least strict, with most power and most false alarms.
- **Dunnett**: each group against one control group only.
- **Games-Howell**: when the variances differ.

### What ANOVA takes for granted
The same three as the t-test: scores that are independent, roughly normal within each group, and with **similar variances** (Levene's test). With equal group sizes, ANOVA forgives a good deal. If the variances clearly differ, use **Welch's F** or the **Brown-Forsythe** test.

:::recall
1. What is the formula for F? || F = MS between ÷ MS within.
2. Give the df for between and within groups. || k − 1 and N − k.
3. Why not run several t-tests instead of ANOVA? || The familywise Type I error rate inflates: 1 − (1 − α)^c.
4. Which post hoc test is most conservative? Least? || Scheffé; Fisher's LSD.
5. What does F close to 1 suggest? || The group means differ no more than chance (error) would predict.
:::

:::mcq
Q: In a one-way ANOVA with 4 groups and 40 participants, the df are:
- 4 and 40
- *3 and 36
- 3 and 39
- 4 and 36
> k − 1 = 4 − 1 = 3 and N − k = 40 − 4 = 36. The answer 4 and 40 forgets to subtract. The answer 3 and 39 gives the total df in place of the df within. The answer 4 and 36 uses the number of groups.

Q: SS between = 60, df between = 2, SS within = 270, df within = 27. F is:
- 2.22
- 0.22
- 4.5
- *3.0
> MS between = 60 ÷ 2 = 30 and MS within = 270 ÷ 27 = 10, so F = 3.0. The answer 0.22 divides the raw SS. The answer 2.22 divides the SS between by the wrong df. The answer 4.5 is 270 ÷ 60, upside down and without df.

Q: The post hoc test that compares each treatment group only with a single control group is:
- *Dunnett
- Tukey
- Scheffé
- LSD
> Dunnett compares each group with one control group. Tukey compares all pairs. Scheffé allows every comparison, also complex ones. LSD compares pairs with little protection.
:::

## 3.2 Factorial, repeated-measures and multivariate designs [core][advanced]
One-way ANOVA has one IV and separate groups. Real studies grow in three directions: more IVs, the same people several times, or more than one outcome. For each there is a member of the ANOVA family, and the logic of F stays the same.

### Find your member of the family
Start from your design, not from the name of a test.

:::widget flow
{"title": "The ANOVA family", "layout": "tree", "nodes": [{"id": "a", "label": "Comparing means with ANOVA", "detail": ""}, {"id": "one", "label": "One IV, separate groups", "detail": "One-way ANOVA", "parent": "a"}, {"id": "fac", "label": "Two or more IVs", "detail": "Factorial ANOVA: main effects and interactions", "parent": "a"}, {"id": "rm", "label": "Same people in every condition", "detail": "Repeated-measures ANOVA; check sphericity", "parent": "a"}, {"id": "mix", "label": "One between, one within factor", "detail": "Mixed ANOVA: group × time", "parent": "a"}, {"id": "anc", "label": "Plus a continuous covariate", "detail": "ANCOVA", "parent": "a"}, {"id": "man", "label": "Several correlated DVs", "detail": "MANOVA", "parent": "a"}]}
:::

### Two IVs: factorial ANOVA
A **two-way ANOVA** splits the spread into four parts: IV A, IV B, their **interaction** A × B, and the error within cells. Each of the first three gets its own F.

| Source | df |
|---|---|
| A (with a levels) | a − 1 |
| B (with b levels) | b − 1 |
| A × B | (a − 1)(b − 1) |
| Within | N − ab |

An interaction means that the effect of A depends on B. You know the picture from [[factorial designs -> research-methods/2.3]].

:::widget link
{"figure": "factorial-interaction", "title": "Parallel and crossing lines", "note": "Now ask what each picture does to the *F tests*: parallel lines give a small F for A × B, lines that spread or cross give a large one."}
:::

### Interaction first
If the interaction is significant, read it **before** the main effects. The main effect is an average, and here the average hides the story. Follow up with **simple effects**: the effect of A at each level of B.

:::widget worked
{"title": "Reading a two-way ANOVA", "steps": [{"q": "A study in Mumbai crosses Feedback (praise vs none) with Task difficulty (easy vs hard), 10 students per cell (N = 40). SS: Feedback 40, Difficulty 10, Interaction 30, Within 160. Find all the df.", "a": "Feedback 1, Difficulty 1, Interaction (1)(1) = 1, Within 40 − 4 = 36, Total 39."}, {"q": "Compute MS within and the three F ratios.", "a": "MS within = 160 ÷ 36 = 4.44. F Feedback = 40 ÷ 4.44 = 9.0. F Difficulty = 10 ÷ 4.44 = 2.25. F Interaction = 30 ÷ 4.44 = 6.75."}, {"q": "Critical F(1, 36) at .05 is 4.11. Which effects are significant?", "a": "Feedback (9.0) and the interaction (6.75) are; difficulty (2.25) is not."}, {"q": "How do you interpret the significant interaction before the main effect?", "a": "Praise helps more on one kind of task than the other; for example, a big benefit on hard tasks and little on easy ones. Test the simple effect of feedback at each difficulty level and draw the plot. The main effect of feedback is an average that hides this."}]}
:::

### The same people again: repeated measures
Patients rate their craving at the start, after one month and after three. In a **repeated-measures ANOVA** the lasting differences between people are taken out of the error, as in the paired t. So it has more power.

It asks for one thing more: **sphericity**. Take the differences between each pair of time points. Their variances should be equal. **Mauchly's test** checks it. If it fails, correct the df with **Greenhouse-Geisser** (stricter) or **Huynh-Feldt**.

### Group by time: the mixed ANOVA
Most therapy trials have two groups, each measured before and after. That is a **mixed (split-plot) ANOVA**: one factor between people, one within.

What do you look for? Not that everyone improved over time, and not that the groups differ on average. You want the therapy group to improve **more**. That is the **group × time interaction**.

### ANCOVA: starting from the same line
**ANCOVA** (analysis of covariance) adds a [[covariate = a continuous variable whose influence is removed in the analysis]], often the score at the start. It does two things.

- It **removes** the part of the error that the covariate explains, so power rises.
- It **adjusts** the group means, as if all had started from the same point.

It takes for granted that the covariate is measured reliably, and is related to the DV in a straight line. The line must have the same slope in every group. This is called **homogeneity of regression slopes**. And ANCOVA cannot repair groups that differed from the beginning in many ways. That needs random assignment.

### MANOVA: several outcomes at once
A programme may change anxiety, depression and stress, which hang together. **MANOVA** (multivariate ANOVA) tests them in one step. So it avoids the false alarms of three separate tests, and it can see a difference in the **combination**.

It gives four statistics. **Wilks' lambda** is the most used, and there **small** means a big difference. **Pillai's trace** is the most robust. The others are **Hotelling's trace** and **Roy's largest root**. **Box's M** checks whether the groups have similar variances and covariances. After a significant MANOVA, look at each outcome separately or use discriminant function analysis.

### Match design and analysis
Count the IVs, count the DVs, and ask whether the people are the same.

:::widget sort
{"prompt": "Which analysis fits each design?", "buckets": ["One-way ANOVA", "Factorial ANOVA", "Repeated-measures or mixed ANOVA", "ANCOVA or MANOVA"], "items": [{"text": "Compare stress across four hospital departments", "bucket": 0}, {"text": "Gender × type of school on achievement motivation", "bucket": 1}, {"text": "Same patients' craving at baseline, 1 month and 3 months", "bucket": 2}, {"text": "Compare two therapies on post-test depression, adjusting for pre-test depression", "bucket": 3, "why": "The pretest is a covariate: ANCOVA."}, {"text": "Therapy vs control, measured before, after and at follow-up", "bucket": 2, "why": "One between and one within factor: a mixed design."}, {"text": "Three teaching methods compared on reading, writing and comprehension scores together", "bucket": 3, "why": "Several correlated DVs: MANOVA."}]}
:::

:::recall
1. In a 3 × 4 ANOVA with 5 people per cell, what are the df for A, B, A × B and within? || 2, 3, 6 and 60 − 12 = 48.
2. What is sphericity, and what corrections are used if it fails? || Equal variances of all pairwise difference scores in repeated measures; Greenhouse-Geisser or Huynh-Feldt.
3. What two things does ANCOVA do to the DV? || Removes covariate-related error variance and adjusts group means for the covariate.
4. What is homogeneity of regression slopes? || The covariate-DV relation is the same in every group (an ANCOVA assumption).
5. Name the four MANOVA test statistics. Which is most robust? || Wilks' lambda, Pillai's trace, Hotelling's trace, Roy's largest root; Pillai's trace.
:::

:::mcq
Q: In a therapy trial (therapy vs control, measured pre and post), the key test of whether therapy worked is usually the:
- Main effect of group
- *Group × time interaction
- Main effect of time
- Mauchly test of sphericity
> Therapy should make scores change more over time than control does, which is the group × time interaction. The main effect of group mixes the scores before and after. The main effect of time shows that everyone changed, also without therapy. The Mauchly test checks an assumption and not the therapy.

Q: Mauchly's test is used to check:
- Homogeneity of variance between groups
- Normality
- *Sphericity in repeated measures
- Homogeneity of regression slopes
> Mauchly's test checks sphericity in repeated measures. Homogeneity of variance between groups is checked by Levene's test. Normality is checked with the Shapiro-Wilk test or a graph. Homogeneity of regression slopes is an assumption of ANCOVA.

Q: A researcher measures anxiety, depression and stress after three interventions and analyses them together. The analysis is:
- ANCOVA
- Two-way ANOVA
- Kruskal-Wallis
- *MANOVA
> Three outcomes are analysed together, so it is a MANOVA. ANCOVA would adjust one outcome for a covariate. A two-way ANOVA would have two IVs and one outcome. Kruskal-Wallis works with ranks of one outcome.
:::

## 3.3 Non-parametric tests [core][advanced]
The tests so far trust the numbers: equal steps, a rough bell. What if you have ten children, a rating from 1 to 5, and one score that lies miles away? Then you use tests that ask for less.

### The idea: use the order, not the numbers
**Non-parametric (distribution-free)** tests mostly turn scores into **ranks**. The wild score of 500 becomes simply "the highest". So outliers lose their power.

Use them when:

- the data are **ordinal**,
- the sample is **small and clearly not normal**,
- there are **outliers** that you cannot explain away.

The price: ranks throw information away. When the parametric test would have been allowed, the non-parametric one usually has **less power**.

There are two other ways out for skewed scores. You can **transform** them, for example by taking the logarithm, which pulls in a long tail. Or you can bootstrap the confidence interval. Whatever you do, first check that the odd score is not a typing error, and report what you did.

### Each test has a partner
{rows}
| Design | Parametric | Non-parametric partner |
|---|---|---|
| Two separate groups | Independent t | **Mann-Whitney U** |
| Same people twice | Paired t | **Wilcoxon signed-rank**, sign test |
| Three or more separate groups | One-way ANOVA | **Kruskal-Wallis H** |
| Same people three or more times | Repeated-measures ANOVA | **Friedman** |
| Two variables related | Pearson's r | **Spearman's rho**, Kendall's tau |

:::widget sort
{"prompt": "The data break the assumptions of the parametric test. Which non-parametric test should replace it?", "buckets": ["Mann-Whitney U", "Wilcoxon signed-rank", "Kruskal-Wallis", "Friedman", "Spearman's rho"], "items": [{"text": "Independent t: pain ratings in a yoga group and a control group", "bucket": 0}, {"text": "Paired t: the same patients' sleep ratings before and after treatment", "bucket": 1}, {"text": "One-way ANOVA: satisfaction ranks in three separate clinics", "bucket": 2}, {"text": "Repeated-measures ANOVA: the same students rated at three time points", "bucket": 3}, {"text": "Pearson r: merit rank and rank in a sports trial", "bucket": 4}]}
:::

### When you have names or counts
For categories there is no parametric test at all.

- Separate people: **chi-square**, or Fisher's exact test for small tables.
- The same people twice: **McNemar's test**. Three or more times: **Cochran's Q**.
- Does my sample fit a normal curve? **Kolmogorov-Smirnov** or **Shapiro-Wilk**.

One name can confuse you. The **Wilcoxon rank-sum** test is the same as Mann-Whitney, for separate groups. The Wilcoxon **signed-rank** test is for the same people twice.

### Mann-Whitney U by hand
Rank everybody together, as if there were no groups. If one method is better, its children collect the high ranks. **U** counts how much the two groups overlap. So a **small U** means a big difference, and it must be **at or below** the critical value. This is the opposite of t and F.

:::widget worked
{"title": "Mann-Whitney U by hand", "steps": [{"q": "Ten children rate enjoyment (0 to 25) after a lesson: new storytelling method 12, 15, 18, 20, 22; usual method 8, 10, 11, 14, 16. Rank all ten together (1 = lowest).", "a": "8 (1), 10 (2), 11 (3), 12 (4), 14 (5), 15 (6), 16 (7), 18 (8), 20 (9), 22 (10)."}, {"q": "Sum the ranks in each group.", "a": "New method: 4 + 6 + 8 + 9 + 10 = 37. Usual: 1 + 2 + 3 + 5 + 7 = 18. Check: the total must be N(N + 1) ÷ 2 = 55. It is."}, {"q": "Compute U for each group: U1 = n1n2 + n1(n1 + 1) ÷ 2 − R1.", "a": "U new = 25 + 15 − 37 = 3. U usual = 25 + 15 − 18 = 22. Check: U1 + U2 = n1n2 = 25."}, {"q": "U is the smaller value. Critical U for n1 = n2 = 5, two-tailed .05, is 2. Decide.", "a": "U = 3. For Mann-Whitney, the result is significant only if U is at or below the critical value. 3 is above 2, so it is not significant (exact p = .056). Unlike t or F, a smaller U means a bigger difference."}], "yourTurn": [{"q": "In a Mann-Whitney test, what would U = 0 mean?", "a": "Complete separation: every score in one group is higher than every score in the other."}]}
:::

### Wilcoxon and the sign test by hand
For the same people twice, take the differences and rank their **size**. Then add the ranks of those who went up and of those who went down. If nothing happened, the two sums are alike. **T** is the smaller sum, and again small is good.

:::widget worked
{"title": "Wilcoxon signed-rank and the sign test", "steps": [{"q": "Eight adolescents rate craving before and after a mindfulness module. Before: 10, 14, 9, 12, 15, 11, 13, 8. After: 7, 9, 10, 8, 9, 10, 7, 6. Find the differences (before − after).", "a": "3, 5, −1, 4, 6, 1, 6, 2."}, {"q": "Rank the absolute differences, giving ties the average rank.", "a": "|1| and |1| share ranks 1 and 2, so 1.5 each; 2 gets 3; 3 gets 4; 4 gets 5; 5 gets 6; the two 6s share 7 and 8, so 7.5 each."}, {"q": "Sum the ranks for positive and for negative differences.", "a": "Positive: 4 + 6 + 5 + 7.5 + 1.5 + 7.5 + 3 = 34.5. Negative (the one −1): 1.5. T = the smaller = 1.5."}, {"q": "Critical T for n = 8, two-tailed .05, is 3. Decide.", "a": "T = 1.5 is at or below 3: significant. Craving fell (exact p = .023)."}, {"q": "Now run the cruder sign test on the same data: count the signs only.", "a": "7 pluses and 1 minus. Under H0 each sign has probability 1/2. Two-tailed p = 2 × (1 + 8) ÷ 256 = .07: not significant. The sign test throws away the size of each difference, so it has less power than Wilcoxon."}]}
:::

### Kruskal-Wallis: three or more groups
Rank all people together, and add up the ranks (R) in each group. Then:

H = [12 ÷ (N(N + 1))] × Σ(R² ÷ n) − 3(N + 1)

Compare H with chi-square, df = k − 1. Three groups of four have rank sums of 11, 26 and 41. Then H = (12 ÷ 156) × 619.5 − 39 = **8.65**. The line for 2 df is 5.99, so the groups differ.

### Friedman: the same people three times or more
Here you rank **within each person**: which of the three was best for Anil, which for Bina? Then compare the rank sums of the conditions. If people have no common favourite, the sums are alike. It is tested against chi-square too, with df = k − 1.

:::recall
1. Name the non-parametric partner of the independent t, paired t, one-way ANOVA and repeated-measures ANOVA. || Mann-Whitney U, Wilcoxon signed-rank, Kruskal-Wallis, Friedman.
2. For Mann-Whitney and Wilcoxon, is a smaller or larger statistic more significant? || Smaller: significant if at or below the critical value.
3. Why is the sign test less powerful than the Wilcoxon test? || It uses only the direction of each difference, ignoring its size.
4. What distribution is Kruskal-Wallis H compared with? || Chi-square with k − 1 df.
:::

:::mcq
Q: Three wards rate patient satisfaction on a 1-to-5 ordinal scale, with small samples. The best test is:
- One-way ANOVA
- *Kruskal-Wallis H
- Friedman test
- Paired-samples t
> Three separate wards, ordinal ratings and few people: Kruskal-Wallis H. One-way ANOVA would need interval scores. The Friedman test is for the same people under all conditions. A paired-samples t is for two related sets.

Q: The same 15 patients rank three therapy styles in order of preference. Use the:
- *Friedman test
- Kruskal-Wallis test
- Mann-Whitney U
- Chi-square goodness of fit
> The same patients rank all three styles, so the data are related ranks: Friedman test. Kruskal-Wallis is for separate groups. Mann-Whitney U is for two separate groups. The chi-square goodness of fit is for counts.

Q: A main disadvantage of non-parametric tests is that they:
- Need data from a normal population
- Need at least interval-level data
- Cannot be used at all with samples of under thirty people
- *Have less power when parametric assumptions are met
> Ranks throw away information, so power is lower when the parametric test would have been allowed. They do not need a normal population. They do not need interval data, since an order is enough. They can be used with small samples, and that is one of their strengths.
:::

## 3.4 Effect size and power [core][advanced]
"The difference was significant." A mother in OPD would ask: how much better will my son be? The p value cannot tell her. It only says that chance alone is an unlikely explanation. The **effect size** says how large the difference is, and every report should give both.

### Three families of effect size
- **Differences**: **Cohen's d** says how many SDs lie between two means.
- **Relations**: **r** and **phi** say how strongly two variables go together.
- **Shares of variance**: **η²** ("eta squared") and **R²** say what part of all the differences is explained.

The **odds ratio** belongs to yes or no outcomes: 1 means no difference, 3 means three times the odds.

### Small, medium, large
{compare}
| Effect size | Small | Medium | Large |
|---|---|---|---|
| d | 0.2 | 0.5 | 0.8 |
| r, phi | .10 | .30 | .50 |
| η², partial η², ω² | .01 | .06 | .14 |
| f² (regression) | .02 | .15 | .35 |

:::widget sort
{"prompt": "Using Cohen's rough labels, is each effect small, medium or large?", "buckets": ["Small", "Medium", "Large"], "items": [{"text": "Cohen's d of 0.2", "bucket": 0}, {"text": "Cohen's d of 0.5", "bucket": 1}, {"text": "Cohen's d of 0.85", "bucket": 2}, {"text": "A correlation of .12", "bucket": 0}, {"text": "A correlation of .30", "bucket": 1}, {"text": "A correlation of .55", "bucket": 2}, {"text": "Eta squared of .15", "bucket": 2, "why": "For ANOVA, .01 is small, .06 medium and .14 large."}]}
:::

Cohen himself said that these labels are only for when you know nothing better. A d of 0.3 from a cheap school programme for a million children can matter more than a d of 1.0 in a laboratory.

### What d looks like in people
With d = 0.5, the average treated person does better than about **69%** of the untreated group. With d = 0 it would be 50%. So a "medium" effect still leaves the two groups mostly overlapping. This share is called Cohen's **U3**.

You can move between the measures.

- d from t: d = t × √(1/n1 + 1/n2)
- r from d, equal groups: r = d ÷ √(d² + 4)
- η² from F: (F × df between) ÷ (F × df between + df within)

:::widget worked
{"title": "From a result to its size", "steps": [{"q": "A trial in Chennai: CBT group (n = 30) M = 12, SD = 5; waiting list (n = 30) M = 18, SD = 6, on a depression scale. Compute Cohen's d.", "a": "Pooled SD (equal n) = √[(25 + 36) ÷ 2] = √30.5 = 5.52. d = (18 − 12) ÷ 5.52 = 1.09: a large effect (CBT lower on depression)."}, {"q": "Convert d to r.", "a": "r = 1.09 ÷ √(1.09² + 4) = 1.09 ÷ √5.19 = 1.09 ÷ 2.28 = .48."}, {"q": "The three-group ANOVA in 3.1 gave F(2, 9) = 38. Recover η².", "a": "η² = (38 × 2) ÷ (38 × 2 + 9) = 76 ÷ 85 = .89, matching the SS calculation."}, {"q": "Compute omega squared for the same ANOVA: ω² = (SS between − df between × MS within) ÷ (SS total + MS within).", "a": "(50.67 − 2 × 0.667) ÷ (56.67 + 0.667) = 49.33 ÷ 57.33 = .86. Slightly smaller than η², because η² overestimates the population effect, especially in small samples."}]}
:::

### Eta squared and its cousins
**η² = SS effect ÷ SS total.** With two or more IVs, SPSS prints **partial η²**, which is SS effect ÷ (SS effect + SS error). It leaves the other IVs out, so it is larger. Say which one you report.

Both are a little too generous in small samples. **ω²** ("omega squared") corrects for that.

### Power: four things tied together
**α, power, effect size and sample size** hang together. Fix three, and the fourth is decided. An **a priori** power analysis, done before the study, uses this to find the number of people. The free program **G*Power** does the sums.

:::widget link
{"home": "statistics/2.3", "kind": "curve", "n": 2, "note": "Read one curve as *no effect* and the other as *real effect*. Pull them apart, as a bigger effect or a bigger sample does. The hits, which are your power, rise while the false alarms stay the same."}
:::

### How many people do you need?
:::widget guess
{"prompt": "For an independent-samples t-test (two-tailed, α = .05, power .80) to detect a medium effect (d = 0.5), how many people do you need in EACH group?", "min": 10, "max": 200, "unit": "per group", "answer": [60, 68], "reveal": "About 64 per group (128 in all). For a large effect (d = 0.8) you need about 26 per group; for a small effect (d = 0.2), about 394 per group. Many student theses with 30 per group can only reliably detect large effects."}
:::

With 30 in each group, you can only count on finding an effect of about d = 0.74 or more. Most effects in psychology are smaller. So many student studies that "found nothing" never had a fair chance.

Which effect size do you put in? Take one from earlier studies, and be careful, because printed effects are often too large. Or ask what the **smallest effect that would matter** to a patient is.

### Power after the study tells you nothing
Some reports give the **observed power**, worked out from the result itself. It only repeats the p value in other words. If p is large, observed power is low, always. Give the confidence interval instead. It shows which effects are still possible.

### Significance is not importance
A big enough sample makes everything significant. A tiny sample hides even large effects.

:::trap Read p together with the effect
- 20,000 people and a d of only **0.05**: p is below .001. Real, and too small for anyone to notice.
- 12 people and a d of **0.9**: p is about .15. Perhaps a large effect that was missed.
:::

### Did this patient get better?
In OPD there is one more question. **Clinical significance** asks whether the person now lives in the normal range. **Neil Jacobson** and **Paula Truax** gave a way to check it for one person, the **reliable change index**. It asks whether the change is larger than the error of the test alone could make. That error is explained in [[the numbers of reliability -> statistics/3.6]].

:::recall
1. Give Cohen's benchmarks for d and for r. || d: 0.2, 0.5, 0.8. r: .10, .30, .50.
2. Write the formula for η². || SS effect ÷ SS total.
3. Name the four quantities linked in a power analysis. || Alpha, power, effect size and sample size.
4. About how many people per group are needed to detect d = 0.5 with power .80 at α = .05, two-tailed? || About 64 per group.
5. Why is post hoc observed power uninformative? || It is a direct transformation of the obtained p value, so it adds no new information.
:::

:::mcq
Q: Two groups have means of 50 and 56, with a pooled SD of 12. Cohen's d is:
- 0.2
- 0.8
- *0.5
- 6
> d = (56 − 50) ÷ 12 = 0.5. The answer 0.2 would be a difference of 2.4 points. The answer 0.8 would be a difference of 9.6 points. The answer 6 is the raw difference, not divided by the SD.

Q: η² = .14 in a one-way ANOVA means:
- 14% of the participants improved after the treatment ended
- The p value is .14, so it is not significant
- The effect is small by Cohen's guidelines
- *14% of the DV's variance is linked to group membership
> η² is a share of variance: 14% of the differences in the DV go with the group. It does not say that 14% of the participants improved. It is not a p value. By Cohen's guidelines .14 is large, not small.

Q: The main purpose of an a priori power analysis is to:
- Compute the p value after the data are in
- *Decide the sample size before collecting data
- Check that the data are normally distributed
- Choose the right post hoc test for the design
> A priori means before the study, and the result is the sample size. The p value comes from the data later. Whether data are normally distributed is checked with a graph or a test. The post hoc test is chosen by the design and the variances.

Q: A programme for 20,000 students lowers anxiety with p below .001 and d = 0.05. How would you explain this to the school board?
- The programme has a large effect, since p is so very small
- The programme has no effect at all, since d is below 0.2
- *There is probably a real effect, but it is a very tiny one
- There were too few students to say anything about an effect
> The small p says that chance alone is unlikely, and d says that the effect is tiny. A large effect is not shown by a small p, because the sample is huge. No effect at all is not right either, since a d of 0.05 is small and not zero. With 20,000 students there were more than enough.
:::

## 3.5 Regression, mediation and moderation [core][advanced]
A correlation says that study hours and marks go together. A student asks: "If I study seven hours a week, what will I get?" For that you need a line. **Regression** predicts one variable, the **criterion** or outcome, from one or more others, the **predictors**.

### The regression line
Draw the straight line that lies best among the dots:

**Ŷ = a + bX**

Ŷ, said "Y hat", is the predicted score.

- **b**, the **slope**: how much the prediction rises when X goes up by one. b = r × (SD of Y ÷ SD of X).
- **a**, the **intercept**: the prediction when X is 0. a = mean of Y − b × mean of X.

"Best" means that the squared misses are as small as possible in total. This is the method of **least squares**. A miss, Y − Ŷ, is called a **residual**.

:::widget worked
{"title": "Predicting marks from study hours", "steps": [{"q": "Use the five Indore students from 2.4: X (hours) 2, 4, 5, 6, 8; Y (marks) 50, 60, 70, 65, 85. We found nΣXY − ΣXΣY = 550 and nΣX² − (ΣX)² = 100. Compute the slope b.", "a": "b = 550 ÷ 100 = 5.5 marks per extra weekly hour."}, {"q": "Compute the intercept a.", "a": "Mx = 5, My = 66. a = 66 − 5.5 × 5 = 66 − 27.5 = 38.5."}, {"q": "Write the equation and predict marks for 7 hours.", "a": "Ŷ = 38.5 + 5.5X. For X = 7: 38.5 + 38.5 = 77."}, {"q": "Check b with the other formula. (SDx = 2.24, SDy = 12.94, r = .95.)", "a": "b = .95 × (12.94 ÷ 2.24) = .95 × 5.78 = 5.5. The same."}, {"q": "Why should you not use this line to predict marks for 20 hours a week?", "a": "That is far outside the data (extrapolation). The relation may flatten, and the equation would predict 148 marks out of 100."}]}
:::

### How wrong will the prediction be?
The usual size of a miss is the **standard error of estimate**: about SD of Y × √(1 − r²). With r = .60 it is still 80% of the original SD. For one single person, predictions stay rough.

Another fact follows from r being less than 1. Predictions always lie closer to the mean than the predictor did. Very tall fathers have tall sons, but usually less extreme ones. This is **regression towards the mean**, and it gave the method its name.

### Several predictors at once
**Multiple regression** uses more: Ŷ = a + b1X1 + b2X2, and so on.

- **R²** is the share of variance that all predictors explain together. **Adjusted R²** corrects it, because every added predictor raises R² a little by luck.
- **b** is the change for one unit of a predictor, **with the others held constant**.
- **β** ("beta") is the same in SDs. So you can compare predictors that were measured in hours and in points.

The whole model is tested with F, each single predictor with t = b ÷ its standard error.

### Which predictors go in, and when
- **Simultaneous (enter)**: all together.
- **Hierarchical**: in blocks, in an order given by theory. First age and gender, then stress, then coping. The gain, **ΔR²**, shows what each block adds.
- **Stepwise**: the computer picks by itself. It chases chance, and is widely criticised.

A rough rule for the number of people is at least 50 + 8 × the number of predictors.

### When predictors say the same thing
If two predictors measure nearly the same, the computer cannot tell whose work it is, and the b values jump about. This is **multicollinearity**. Check the **variance inflation factor (VIF)**: above 10 is a problem, and some say above 5. **Tolerance** is 1 ÷ VIF, so below .10 is a problem.

### When the outcome is yes or no
Will the patient relapse within a year? A straight line would soon predict 130% or minus 20%. **Logistic regression** is made for an outcome with two values. It gives **odds ratios**: 2 means that the odds double with each step of the predictor. **Discriminant function analysis** also predicts which group a person belongs to.

### Mediation: how does it work?
You know the words [[mediator and moderator -> research-methods/1.2]]. Here is how to test them. In **mediation**, X changes M, and M changes Y.

:::widget flow
{"title": "Mediation: X affects Y through M", "layout": "chain", "nodes": [{"id": "n0", "label": "Childhood adversity (X)", "detail": "Predictor"}, {"id": "n1", "label": "Rumination (M)", "detail": "Mediator"}, {"id": "n2", "label": "Depression (Y)", "detail": "Outcome"}], "edgeLabels": {"n0>n1": "path a", "n1>n2": "path b"}, "caption": "Indirect effect = a × b. Test it with a bootstrapped confidence interval."}
:::

The older way, by **Reuben Baron** and **David Kenny**, took four steps: X predicts Y, X predicts M, M predicts Y with X held constant, and the effect of X then shrinks. If it disappears, mediation is **full**. If it only shrinks, it is **partial**.

Today you test the **indirect effect, a × b**, directly. **Bootstrapping** draws thousands of new samples from your own data and gives a confidence interval. If it leaves out zero, there is mediation. **Andrew Hayes**' PROCESS tool does this. The **Sobel test** is older and has less power.

### Moderation: for whom, and when?
In **moderation**, the slope itself changes. Stress leads to depression, and more so in people with little support. Put a product of the two into the regression, the **interaction term X × W**. If it is significant, W moderates.

Before that, take the mean away from each predictor (**mean-centring**), so that the numbers are easy to read. Then draw the **simple slopes**: the line for low W and the line for high W.

:::widget sort
{"prompt": "Mediation or moderation?", "buckets": ["Mediation (how or why)", "Moderation (when or for whom)"], "items": [{"text": "Exercise lowers depression because it improves sleep", "bucket": 0}, {"text": "A school anti-bullying programme works for boys but not for girls", "bucket": 1}, {"text": "Discrimination raises distress through lowered self-esteem", "bucket": 0}, {"text": "Job demands predict burnout only when control over work is low", "bucket": 1, "why": "Karasek's demand-control idea is a moderation hypothesis."}, {"text": "Mindfulness reduces anxiety by reducing worry", "bucket": 0}, {"text": "The link between screen time and poor sleep is stronger in teenagers than adults", "bucket": 1}]}
:::

Both have the same limit. If everything was measured on one day, you cannot know what came first. Mediation is a story in time, so it needs data over time.

:::recall
1. Write the regression equation and the formulas for b and a. || Ŷ = a + bX; b = r(SDy ÷ SDx); a = My − bMx.
2. Unstandardised b versus standardised β. || b is in the original units; β is in SD units, so predictors can be compared.
3. What are tolerance and VIF used for? || Detecting multicollinearity among predictors.
4. How is mediation now tested? || By estimating the indirect effect a × b with a bootstrapped confidence interval.
5. How is moderation tested in regression? || By adding an interaction term (X × W), usually with centred predictors, then probing simple slopes.
:::

:::mcq
Q: In Ŷ = 20 + 3X, the predicted score for X = 5 is:
- 23
- 60
- 25
- *35
> 20 + 3 × 5 = 35. The answer 23 adds 3 only once. The answer 60 multiplies 20 by 3. The answer 25 adds 5 and forgets the slope.

Q: In hierarchical regression, the change in R² when a block is added tells you:
- How strongly the predictors in that block overlap
- Whether the intercept is significantly above zero
- *The extra variance explained by that block
- Whether the residuals are normally distributed
> ΔR² is the extra share of variance that this block explains, beyond the blocks before it. How strongly predictors overlap is shown by the VIF. The intercept has its own t-test. Whether residuals are normal is seen in a graph of the residuals.

Q: To predict whether a patient will relapse within a year (yes or no) from several predictors, use:
- *Logistic regression
- Simple linear regression
- MANOVA
- Spearman's rho
> The outcome has two values, relapse or not, so use logistic regression. Simple linear regression needs a continuous outcome and has one predictor. MANOVA compares groups on several outcomes. Spearman's rho relates two sets of ranks.
:::

## 3.6 Reliability by the numbers [core][advanced]
You know [[what reliability means -> assessment/1.2]]: the same answer again. Now you will compute it. These numbers decide whether you may trust one child's score enough to write it into a certificate.

### True score and error
In **classical test theory** each score has two parts: **X = T + E**, the observed score is the true score plus error. If you could test Anil a thousand times without tiring him, the average would be his true score.

**Reliability is the share of true differences in all differences.** A reliability of .90 means: 90% of the variance in the scores is real, 10% is error.

### Five ways to measure it
Each way catches a different kind of error, so a good test reports more than one.

{rows}
| Type | How | Coefficient | Error it catches |
|---|---|---|---|
| **Test-retest** | Same test twice | Pearson r, "stability" | Changes over time |
| **Parallel forms** | Two versions | Pearson r, "equivalence" | The choice of items |
| **Split-half** | Odd and even items compared | r, then Spearman-Brown | Items, in one sitting |
| **Internal consistency** | All items with each other | KR-20, KR-21, Cronbach's alpha | Items that do not belong |
| **Inter-rater** | Two raters | Kappa, or intraclass correlation (ICC) | Differences between raters |

### Spearman-Brown: longer is steadier
If you split a test, each half has only half the items, so the correlation comes out too low. The **Spearman-Brown** formula gives the value for the whole test:

**r of the full test = 2r ÷ (1 + r)**

For a test made k times longer: kr ÷ [1 + (k − 1)r]. Longer tests are more reliable, but each extra item adds less than the one before.

### Alpha, KR-20 and KR-21
These three ask whether the items pull in the same direction. All begin with k ÷ (k − 1), where k is the number of items.

- **Cronbach's α** = [k ÷ (k − 1)] × [1 − (sum of the item variances ÷ total variance)]. For any kind of item.
- **KR-20** is the same for right or wrong items. The variance of such an item is p × q: the share who pass times the share who fail.
- **KR-21** needs only the mean M and the variance σ² of the total: [k ÷ (k − 1)] × [1 − M(k − M) ÷ (kσ²)]. It treats all items as equally difficult. If they are not, it comes out too low.

### Kappa: agreement beyond luck
Two clinicians agree on 85 of 100 patients. That sounds good. But two people tossing coins would agree on about 50. **Cohen's kappa** takes the luck away:

**κ = (po − pe) ÷ (1 − pe)**

Here po is the agreement you found, and pe the agreement expected by chance. A common guide calls .61 to .80 substantial.

### The standard error of measurement
How far may one person's score lie from the true one? The **standard error of measurement (SEM)** answers in points:

**SEM = SD × √(1 − r)**

Never report a bare number. A score of 100 with an SEM of 4.5 is a band from about 91 to 109. This matters most near a line that decides something, such as an [[IQ of 70 -> child/2.1]]. A score of 72 does not prove that the child is above it.

:::widget worked
{"title": "Five reliability calculations", "steps": [{"q": "The odd and even halves of a 40-item attention test correlate .60. What is the reliability of the full test?", "a": "Spearman-Brown: 2(.60) ÷ (1 + .60) = 1.20 ÷ 1.60 = .75."}, {"q": "If the test (reliability .60) were made three times as long with similar items, what would its reliability be?", "a": "r = 3(.60) ÷ [1 + 2(.60)] = 1.80 ÷ 2.20 = .82. Longer tests are more reliable, with diminishing returns."}, {"q": "A 4-item scale has item variances .8, .9, 1.0 and 1.1, and a total-score variance of 9.6. Compute Cronbach's α.", "a": "Σ item variances = 3.8. α = (4 ÷ 3) × (1 − 3.8 ÷ 9.6) = 1.333 × (1 − .396) = 1.333 × .604 = .81."}, {"q": "A 20-item right-wrong test has M = 12 and variance = 16. Estimate KR-21.", "a": "KR-21 = (20 ÷ 19) × [1 − 12 × 8 ÷ (20 × 16)] = 1.053 × (1 − 96 ÷ 320) = 1.053 × .70 = .74."}, {"q": "Two clinicians in Ranchi independently judge 100 patients as depressed or not. Both yes 40; A yes, B no 10; A no, B yes 5; both no 45. Compute κ.", "a": "po = (40 + 45) ÷ 100 = .85. A said yes to 50, B to 45; A said no to 50, B to 55. pe = (50 × 45 + 50 × 55) ÷ 100² = (2,250 + 2,750) ÷ 10,000 = .50. κ = (.85 − .50) ÷ (1 − .50) = .70: substantial agreement (Landis and Koch: .61 to .80)."}, {"q": "An IQ test has SD = 15 and reliability .91. Find the SEM and the 95% band for an obtained IQ of 100.", "a": "SEM = 15 × √(1 − .91) = 15 × .30 = 4.5. 95% band = 100 ± 1.96 × 4.5 = 100 ± 8.8, so about 91 to 109. Report a band, not a single number, especially near cut-offs such as 70."}]}
:::

### What pushes reliability up or down
- **Length**: more good items, higher.
- **Range of people**: a mixed group gives higher values, a group of toppers lower ones.
- **Difficulty**: items that all pass or all fail add nothing.
- **Gap between two testings**: too short, and people remember. Too long, and they change.
- **Scoring**: clear rules help.

One trap is the **speed test**, where time runs out on easy items. Nearly everything tried is right, so odd and even halves match by themselves. The split-half value is falsely high. Use test-retest or parallel forms.

### How high is high enough?
About **.70** will do for research on groups, **.80** is good, and **.90** or more is needed to decide about one person. An alpha above .95 may only mean that you asked the same thing ten times.

And alpha does **not** show that a test measures only one thing. A long test with two topics can have a high alpha. To see how many things it measures, you need [[factor analysis -> statistics/3.7]].

:::recall
1. Write the Spearman-Brown formula for doubling a test. || r_full = 2r_half ÷ (1 + r_half).
2. Which internal-consistency formula is for right-wrong items, and which for any items? || KR-20 for dichotomous items; Cronbach's alpha for any items.
3. Give the formula for the SEM. || SEM = SD × √(1 − r).
4. Why are split-half coefficients misleading for speed tests? || Most people get every attempted item right, so odd and even halves match artificially.
5. What does kappa correct that percentage agreement does not? || Agreement expected by chance.
:::

:::mcq
Q: A half-test reliability of .50 corrected by Spearman-Brown gives:
- .50
- .25
- 1.0
- *.67
> 2 × .50 ÷ (1 + .50) = 1 ÷ 1.5 = .67. The answer .50 is the half test, not corrected. The answer .25 is .50 squared. The answer 1.0 forgets to divide by 1.5.

Q: A test has SD = 10 and reliability .84. The SEM is:
- 1.6
- 8.4
- 16
- *4
> SEM = 10 × √(1 − .84) = 10 × √.16 = 4. The answer 1.6 forgets the root. The answer 8.4 multiplies the SD by the reliability. The answer 16 is a slip with the decimal point.

Q: Restricting a test's norm group to only high scorers will usually make the reliability coefficient:
- Higher
- *Lower
- Unchanged
- Negative
> When everyone scores high, there are few true differences left, while the error stays the same: lower. It would be higher in a more mixed group. It would be unchanged only if the range stayed the same. A negative value is not to be expected from this.

Q: A boy in Nashik scores 72 on an IQ test with an SEM of 4.5, and a certificate needs a score of 70 or below. What is the best reading?
- He is above 70, so an intellectual disability is ruled out
- The test is not reliable, so its score should be thrown away
- He should be tested again on the same day, until it is clear
- *His true score may lie on either side, so look at daily life
> The band around 72 goes from about 63 to 81, so the score cannot decide alone, and daily functioning must be looked at. Nothing is ruled out by two points. An SEM of 4.5 is normal for a good test, so it need not be thrown away. Testing again on the same day mostly adds practice and tiredness.
:::

## 3.7 Factor analysis and structural equation modelling [core][advanced]
You give 40 questions on exam stress. Some answers travel together: whoever worries about marks also fears failing. Whoever has headaches also sleeps badly. Perhaps behind 40 questions there are only two things. **Factor analysis** finds such hidden things, called **factors** or **latent variables**, from the correlations between the items.

Theories were built in this way: the g factor of [[intelligence -> thinking-language/3.1]], the Big Five of personality, and nearly every scale you use.

### Exploring: EFA step by step
**Exploratory factor analysis (EFA)** is for when you do **not** know how many factors there are.

:::widget flow
{"title": "Running an exploratory factor analysis", "layout": "chain", "nodes": [{"id": "n0", "label": "Check suitability", "detail": "Sample size, KMO at least .60, Bartlett significant"}, {"id": "n1", "label": "Extract", "detail": "Principal axis or maximum likelihood"}, {"id": "n2", "label": "Decide how many", "detail": "Parallel analysis and scree plot"}, {"id": "n3", "label": "Rotate", "detail": "Oblique (oblimin, promax) or orthogonal (varimax)"}, {"id": "n4", "label": "Interpret and name", "detail": "Items loading about .40 or more"}, {"id": "n5", "label": "Confirm", "detail": "CFA in a new sample"}]}
:::

First check that the data are fit for it. You need enough people: at least 5 to 10 for each item, or 200 and more. The **KMO** value should be at least .60, and the closer to 1 the better. **Bartlett's test of sphericity** should be **significant**. It shows that the items are related at all.

### Factors or components?
You then **extract** the factors. True factor analysis (principal axis factoring, maximum likelihood) looks at the variance that items **share**. **Principal components analysis (PCA)** takes **all** the variance, also what belongs to one item alone. So PCA packs data into fewer numbers. Strictly, it is not a model of hidden causes, though many people use it as one.

### How many factors?
This is the hardest decision.

- **Kaiser's rule**: keep factors with an [[eigenvalue = the amount of variance, over all items, that one factor explains]] above 1. Easy, and it often keeps too many.
- **Scree test** (**Raymond Cattell**): draw the eigenvalues. Keep those before the line bends flat, at the elbow.
- **Parallel analysis** (**John Horn**): keep only the factors that beat those from random numbers. This is the most accurate.

### Rotation: turning until it makes sense
The first solution is hard to read, because every item loads a bit on everything. **Rotation** turns the axes. You want **simple structure**, an idea of **Louis Thurstone**: each item loads high on one factor and near zero on the rest.

- **Orthogonal** rotation keeps the factors unrelated: **varimax** is the usual one, then quartimax and equamax.
- **Oblique** rotation lets them be related: **direct oblimin** and **promax**. In psychology this is usually closer to the truth, since worry and headaches do go together.

Then look at the items with loadings of about .40 or more, and give the factor a **name**. The name is your interpretation. The computer only gives numbers.

### Loading, communality, eigenvalue
Picture a table with items as rows and factors as columns.

- A **loading** is how strongly an item goes with a factor.
- Go along a **row**, square the loadings and add: the **communality (h²)**. It is the share of that **item** which all the factors explain. The rest, 1 − h², is its **uniqueness**.
- Go down a **column**, square and add: the **eigenvalue** of that **factor**. Divide it by the number of items, and you have the percentage of variance it explains.

These simple sums hold when the factors are unrelated.

:::widget worked
{"title": "Eigenvalues and communalities from a loading matrix", "steps": [{"q": "A 4-item scale on exam stress gives these rotated loadings. Item 1 (worry about marks): F1 .80, F2 .10. Item 2 (fear of failing): F1 .75, F2 .20. Item 3 (headaches): F1 .15, F2 .70. Item 4 (poor sleep): F1 .05, F2 .85. Name the factors.", "a": "Items 1 and 2 load on F1: a cognitive 'worry' factor. Items 3 and 4 load on F2: a 'bodily symptoms' factor. Simple structure is achieved."}, {"q": "Compute the communality of item 1 and of item 4.", "a": "Item 1: .80² + .10² = .64 + .01 = .65. Item 4: .05² + .85² = .0025 + .7225 = .73. The two factors explain 65% and 73% of these items' variance."}, {"q": "Compute the eigenvalue of F1.", "a": ".80² + .75² + .15² + .05² = .64 + .5625 + .0225 + .0025 = 1.23."}, {"q": "What percentage of the total variance does F1 explain?", "a": "With 4 items, total variance = 4. 1.23 ÷ 4 = 31%. (F2: .01 + .04 + .49 + .7225 = 1.26, so 32%. Together about 63%.)"}]}
:::

### Testing a structure: CFA
A Hindi version of a depression scale should have the same two factors as the original. Now you **do** have an idea in advance, and you test it. This is **confirmatory factor analysis (CFA)**. You say which item belongs to which factor, and ask how well this fits the data.

:::widget compare
{"title": "Exploratory or confirmatory factor analysis?", "a": {"label": "Exploratory (EFA)", "points": ["No structure assumed in advance", "Every item may load on every factor", "Decide the number of factors from eigenvalues and the scree plot", "Used when building a new scale"], "summary": "EFA asks: what structure is in these data?"}, "b": {"label": "Confirmatory (CFA)", "points": ["The structure is stated in advance", "Each item is set to load on chosen factors only", "Judged by fit indices such as CFI and RMSEA", "Used to test a translated or adapted scale"], "summary": "CFA asks: does this structure fit? Good practice is EFA in one sample and CFA in a fresh one."}}
:::

### Does the model fit?
Several **fit indices** judge it, since no single one is enough.

{compare}
| Index | Good when |
|---|---|
| χ² | Not significant, but large samples almost always make it so |
| CFI, TLI | About .95 or higher |
| RMSEA | About .06 or lower, up to .08 acceptable |
| SRMR | About .08 or lower |

These are guides, not laws. A model can fit well and still be wrong, because another model may fit just as well.

### The same ruler for everyone
Women score higher than men on a depression scale. Are they more depressed, or do they read the items differently? For example, an item on crying may be easier for women to tick. **Measurement invariance** tests, in steps, whether the scale works in the same way in both groups. Without it, a comparison of two groups, or of Hindi and Tamil versions, can mislead.

### Structural equation modelling
**Structural equation modelling (SEM)** joins two things you know: factor analysis and regression. The **measurement model** says how items show the hidden variables. The **structural model** says how the hidden variables affect one another. **Path analysis** is the simpler form, with observed variables only.

SEM can test a whole chain at once, such as adversity, rumination, depression. It needs many people, often 200 or more, and a theory. The program will suggest changes that improve the fit, called modification indices. If you follow every hint, you fit your model to the noise. And arrows in a drawing are still not a proof of cause.

:::recall
1. EFA versus CFA. || EFA explores how many factors and which items load where; CFA tests a structure specified in advance.
2. What are communality and eigenvalue? || Communality: variance of one item explained by all factors (row sum of squared loadings). Eigenvalue: variance explained by one factor across items (column sum of squared loadings).
3. Name three ways to decide the number of factors. Which is most accurate? || Kaiser's eigenvalue-above-1 rule, the scree test and parallel analysis; parallel analysis.
4. Orthogonal versus oblique rotation, with an example of each. || Orthogonal keeps factors uncorrelated (varimax); oblique allows correlation (oblimin, promax).
5. What KMO and Bartlett results show the data suit factor analysis? || KMO at least .60 and a significant Bartlett's test.
6. Give the usual cut-offs for CFI, RMSEA and SRMR. || CFI about .95 or more; RMSEA about .06 or less; SRMR about .08 or less.
:::

:::mcq
Q: An item has loadings of .60 and .30 on two orthogonal factors. Its communality is:
- .90
- .36
- *.45
- .09
> Communality adds the squared loadings: .60² + .30² = .36 + .09 = .45. The answer .90 adds the loadings without squaring. The answer .36 counts the first factor only. The answer .09 counts the second factor only.

Q: The rotation that allows factors to correlate is:
- *Promax
- Varimax
- Quartimax
- Equamax
> Promax is an oblique rotation, so the factors may correlate. Varimax, quartimax and equamax are orthogonal and keep them unrelated.

Q: A researcher wants to test whether a Marathi version of a scale has the same three-factor structure as the English original. The right method is:
- PCA
- EFA with varimax rotation
- *Confirmatory factor analysis
- Multiple regression on the items
> The structure is known beforehand and is to be tested, so use confirmatory factor analysis. PCA only packs the data into fewer numbers. EFA with varimax would search for a structure as if none were known. Multiple regression predicts an outcome.
:::

## 3.8 Reading SPSS-style output and choosing the right test [core][advanced]
A computer does the sums in a second. It will also gladly do the **wrong** test and print it with three decimals. Two skills are left for you: choosing the test, and reading what comes out.

### Four questions that choose the test
1. **What is the outcome?** Counts, ranks or scores?
2. **How many groups or variables?**
3. **Same people or different people?**
4. **Do the scores meet the assumptions** of a parametric test?

:::widget flow
{"title": "Choosing the right test", "layout": "tree", "nodes": [{"id": "q", "label": "What is your aim?", "detail": "Start here"}, {"id": "diff", "label": "Compare groups or conditions", "detail": "", "parent": "q"}, {"id": "rel", "label": "Relate variables", "detail": "", "parent": "q"}, {"id": "cnt", "label": "Counts in categories", "detail": "", "parent": "q"}, {"id": "two", "label": "Two groups", "detail": "", "parent": "diff"}, {"id": "many", "label": "Three or more", "detail": "", "parent": "diff"}, {"id": "ti", "label": "Independent, interval: independent t", "detail": "Ordinal: Mann-Whitney U", "parent": "two"}, {"id": "tp", "label": "Related, interval: paired t", "detail": "Ordinal: Wilcoxon signed-rank", "parent": "two"}, {"id": "ai", "label": "Independent, interval: one-way ANOVA", "detail": "Ordinal: Kruskal-Wallis", "parent": "many"}, {"id": "ar", "label": "Related, interval: repeated-measures ANOVA", "detail": "Ordinal: Friedman", "parent": "many"}, {"id": "pr", "label": "Interval: Pearson r, regression", "detail": "Ordinal: Spearman, Kendall", "parent": "rel"}, {"id": "lg", "label": "Dichotomous outcome: logistic regression", "detail": "", "parent": "rel"}, {"id": "cs", "label": "Chi-square", "detail": "Fisher's exact if small; McNemar if related", "parent": "cnt"}], "caption": "The detail line gives the non-parametric partner."}
:::

### The same choice as a picture
Take a study you know, start at the top and follow the branches.

:::widget figure
{"id": "test-choice-tree"}
:::

### Reading a t-test
A yoga group (n = 30, M = 32.40, SD = 5.80) is compared with a control group (n = 30, M = 36.60, SD = 5.60). SPSS prints two rows. **Levene's test** tells you which one to read. Not significant: take "equal variances assumed". Significant: take "not assumed".

{rows}
| Row | t | df | Sig. (2-tailed) | Mean difference | 95% CI |
|---|---|---|---|---|---|
| Equal variances assumed (Levene F = 0.42, Sig. = .520) | −2.85 | 58 | .006 | −4.20 | −7.15 to −1.25 |
| Equal variances not assumed | −2.85 | 57.93 | .006 | −4.20 | −7.15 to −1.25 |

"Sig." is the p value. The minus sign only says which group came first.

:::widget worked
{"title": "Reading the t-test output", "steps": [{"q": "Which row do you read?", "a": "Levene's Sig. = .520, which is not significant, so the variances can be treated as equal: read the first row."}, {"q": "Is the difference significant?", "a": "Sig. (2-tailed) = .006, below .05: yes. The yoga group's anxiety was 4.2 points lower."}, {"q": "What does the CI tell you that p does not?", "a": "The true difference is plausibly between 1.25 and 7.15 points. It excludes zero (so significant) and shows the effect could be small or quite large."}, {"q": "Compute d and write the APA sentence.", "a": "Pooled SD about 5.70; d = 4.20 ÷ 5.70 = 0.74. 'The yoga group (M = 32.40, SD = 5.80) reported less anxiety than the control group (M = 36.60, SD = 5.60), t(58) = −2.85, p = .006, d = 0.74, 95% CI of the difference [−7.15, −1.25].'"}]}
:::

### Reading an ANOVA, and the famous .000
| Source | Sum of squares | df | Mean square | F | Sig. |
|---|---|---|---|---|---|
| Between groups | 50.667 | 2 | 25.333 | 38.000 | .000 |
| Within groups | 6.000 | 9 | .667 | | |
| Total | 56.667 | 11 | | | |

"Sig. = .000" does not mean zero. It means that p is smaller than the three decimals can show. **Never write p = .000. Write p < .001.** Then go to the post hoc table, which lists each pair with its difference and its Sig.

### Reading a regression
Exam anxiety is predicted from sleep and study hours. Model: R = .46, R² = .21, adjusted R² = .20, F(2, 117) = 15.55, Sig. = .000.

{rows}
| Predictor | B | Std. error | Beta | t | Sig. | VIF |
|---|---|---|---|---|---|---|
| (Constant) | 48.20 | 3.20 | | 15.06 | .000 | |
| Sleep hours | −2.40 | 0.51 | −.41 | −4.71 | .000 | 1.12 |
| Study hours | −0.35 | 0.28 | −.11 | −1.25 | .214 | 1.12 |

Read it in this order: R² for the whole, F for whether it is real, then Beta to compare the predictors, then VIF as a check.

:::widget worked
{"title": "Reading the regression output", "steps": [{"q": "How much of the variance in exam anxiety do the two predictors explain together, and is the model significant?", "a": "R² = .21, so 21%. The model F(2, 117) = 15.55 is significant (p below .001)."}, {"q": "Interpret the B for sleep hours.", "a": "Each extra hour of sleep predicts 2.40 points less anxiety, holding study hours constant. t = B ÷ SE = −2.40 ÷ 0.51 = −4.71, significant."}, {"q": "Which predictor matters more, and how do you know?", "a": "Sleep: its standardised Beta (−.41) is much larger than study hours' (−.11), and study hours are not significant (p = .214)."}, {"q": "Is multicollinearity a problem?", "a": "No. VIF = 1.12, far below 5 or 10."}, {"q": "Write the equation.", "a": "Predicted anxiety = 48.20 − 2.40 × sleep − 0.35 × study."}]}
:::

### Reading a correlation matrix
Each cell gives r, its Sig. and N. The table is a mirror of itself, and the diagonal is 1, because everything goes perfectly with itself.

Look at the **pattern**, not at single stars. With 20 variables there are 190 correlations. At .05, about 9 or 10 of them will be "significant" by chance alone.

### Choose the test for each study
Before you place a card, say the four answers to yourself: outcome, groups, same or different people, assumptions.

:::widget sort
{"prompt": "Choose the test for each study.", "buckets": ["t-test (independent or paired)", "ANOVA family", "Chi-square family", "Non-parametric rank test"], "items": [{"text": "Mean empathy scores of male and female nursing students", "bucket": 0}, {"text": "Whether smokers and non-smokers differ in the proportion who relapse to depression", "bucket": 2}, {"text": "Ranks given to five ward climates by the same 12 nurses", "bucket": 3, "why": "Related ranks across several conditions: Friedman."}, {"text": "Reaction time under three doses of caffeine, in three separate groups", "bucket": 1}, {"text": "Pain ratings (ordinal 1 to 5) before and after a procedure in 15 patients", "bucket": 3, "why": "Related, ordinal: Wilcoxon signed-rank."}, {"text": "Depression scores of the same patients before and after 12 sessions", "bucket": 0, "why": "Interval, two related measures: paired t."}, {"text": "Whether the same students pass or fail before and after a coaching course", "bucket": 2, "why": "Related dichotomous data: McNemar."}, {"text": "Anxiety by gender × type of college", "bucket": 1}]}
:::

:::recall
1. In SPSS t-test output, how do you choose which row to read? || By Levene's test: if not significant, read 'equal variances assumed'; if significant, read 'not assumed'.
2. How do you report Sig. = .000? || As p < .001, never p = .000.
3. In a regression table, which column shows the relative importance of predictors? || The standardised Beta column.
4. Name the four questions for choosing a test. || Level of measurement of the DV; number of groups or variables; independent or related; parametric assumptions met?
:::

:::mcq
Q: In an SPSS t-test, Levene's Sig. = .01. You should:
- Read the 'equal variances assumed' row only
- Use chi-square instead
- Ignore Levene's test
- *Read the 'equal variances not assumed' row
> A p of .01 means that the variances differ, so read the 'equal variances not assumed' row. The 'equal variances assumed' row would be right if Levene's test were not significant. Chi-square is for counts. Levene's test must not be ignored, since it decides the row.

Q: In a regression output, B = 0.80, SE = 0.20. The t value is:
- 0.16
- 1.0
- 0.25
- *4.0
> t = B ÷ SE = 0.80 ÷ 0.20 = 4.0. The answer 0.16 multiplies the two. The answer 1.0 adds them. The answer 0.25 divides the wrong way round.

Q: A study compares the proportion of men and women who prefer online therapy. The test is:
- Independent-samples t-test
- Pearson r
- Paired-samples t-test of the two sexes
- *Chi-square test of independence
> Gender and preference are both categories, and you have counts, so use the chi-square test of independence. An independent-samples t-test needs scores. Pearson r needs two continuous variables. A paired-samples t-test needs the same people twice.
:::
`;
