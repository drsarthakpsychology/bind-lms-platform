/* Module · Statistics for psychology, Parts I and II (Starting and Beginner levels). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: describing data

## 1.1 What statistics is for [core][starting]
A psychologist in Delhi gives an anxiety scale to 200 college students. Now she has 200 numbers. Nobody can look at 200 numbers and see anything. **Statistics** is the set of tools that turns them into something you can say in one sentence, and tells you how far to trust it.

You need no love of maths for this. You need addition, division, a calculator, and the habit of asking what a number means.

### Two jobs: describe and infer
**Descriptive statistics** sum up the data you have. "The average score was 34. Scores went from 8 to 61."

**Inferential statistics** go further. They use a few people to say something about many, and they say how sure you may be. "Students in Delhi who sleep less are probably more anxious."

The first job is like describing the spoonful of dal that you tasted. The second is judging the whole pot.

:::widget sort
{"prompt": "Descriptive or inferential? Place each statement.", "buckets": ["Descriptive", "Inferential"], "items": [{"text": "The 200 students had a mean anxiety score of 34", "bucket": 0}, {"text": "Women in Delhi colleges are probably more anxious than men (p = .01)", "bucket": 1, "why": "It generalises from the sample to a population, with a probability attached."}, {"text": "Scores ranged from 8 to 61", "bucket": 0}, {"text": "We are 95% confident that the population mean lies between 32.1 and 35.9", "bucket": 1}, {"text": "Forty per cent of the sample were first-generation college students", "bucket": 0}, {"text": "Sleep hours predict anxiety in students generally (r = −.30, p below .001)", "bucket": 1}]}
:::

### Population and sample
The **population** is everyone you want to know about: all college students in Delhi. The **sample** is the people you really measured: those 200.

- A **parameter** describes the population. It is written with a Greek letter.
- A **statistic** describes the sample. It is written with a Latin letter.

| | In the population | In the sample |
|---|---|---|
| Mean (average) | μ, "mew" | M or X̄, "X-bar" |
| Standard deviation (spread) | σ, "sigma" | s or SD |
| Correlation (going together) | ρ, "rho" | r |

You almost never know the parameter. You work out the statistic and use it as your best guess. How to choose the people well is told in [[sampling -> research-methods/2.1]].

### Kinds of variable
A **variable** is anything that differs from person to person.

- **Qualitative (categorical)** variables are kinds: religion, diagnosis.
- **Quantitative** variables are amounts. **Discrete** ones come in separate steps, such as number of children. **Continuous** ones can take any value in a range, such as time or height.

:::widget flow
{"title": "Kinds of variable", "layout": "tree", "nodes": [{"id": "v", "label": "Variable", "detail": "Anything that takes different values"}, {"id": "ql", "label": "Qualitative (categorical)", "detail": "Kinds, not amounts", "parent": "v"}, {"id": "qn", "label": "Quantitative", "detail": "Amounts or counts", "parent": "v"}, {"id": "nom", "label": "Nominal", "detail": "No order: religion, diagnosis", "parent": "ql"}, {"id": "ord", "label": "Ordinal", "detail": "Ordered: rank, severity grade", "parent": "ql"}, {"id": "dis", "label": "Discrete", "detail": "Separate values: number of siblings", "parent": "qn"}, {"id": "con", "label": "Continuous", "detail": "Any value in a range: reaction time", "parent": "qn"}]}
:::

A score on a continuous variable is always rounded a little. If you write 24, the true value lies somewhere from 23.5 to 24.5. These two ends are the **exact (real) limits** of the score. You will need them soon.

### The scale decides the tool
You know the four [[scales of measurement -> research-methods/2.2]]. Each allows certain averages and forbids others. Nobody can work out the average mother tongue.

{rows}
| Scale | Example | Which average | Which spread |
|---|---|---|---|
| **Nominal** | Diagnosis, mother tongue | Mode | None |
| **Ordinal** | Merit rank, mild to severe | Median | Quartile deviation |
| **Interval** | IQ, totals on a scale | Mean | Standard deviation |
| **Ratio** | Reaction time, number of errors | Mean | Standard deviation |

The names in the last two columns are the subject of [[averages -> statistics/1.3]] and [[spread -> statistics/1.4]].

:::widget sort
{"prompt": "Which scale of measurement is each variable?", "buckets": ["Nominal", "Ordinal", "Interval", "Ratio"], "items": [{"text": "Diagnosis: depression, OCD or schizophrenia", "bucket": 0, "why": "Categories with no order."}, {"text": "Rank in the university merit list", "bucket": 1, "why": "Order, but the gaps between ranks are not equal."}, {"text": "Score on an IQ test", "bucket": 2, "why": "Equal intervals but no true zero: an IQ of 0 does not mean no intelligence."}, {"text": "Reaction time in milliseconds", "bucket": 3, "why": "Equal intervals and a true zero, so 400 ms is twice 200 ms."}, {"text": "Severity rated mild, moderate or severe", "bucket": 1, "why": "Ordered categories."}, {"text": "Temperature in degrees Celsius", "bucket": 2, "why": "Zero is not 'no heat', so 20 degrees is not twice as hot as 10."}, {"text": "Number of panic attacks in a month", "bucket": 3, "why": "A count with a true zero."}, {"text": "Mother tongue", "bucket": 0, "why": "Named categories."}]}
:::

### Two families of tests
Later you will meet many tests. They fall into two families.

- **Parametric tests** work with the scores themselves. They need interval or ratio data, and scores whose shape is roughly a bell. Pearson's r, the t-test and ANOVA belong here.
- **Non-parametric tests** work with ranks or with counts, so they ask for less. Chi-square, Spearman's rho and the Mann-Whitney U test belong here.

For now, remember only the question behind them: are my numbers real amounts, or only an order or a name?

### Symbols you will meet
Come back to this list whenever a letter puzzles you.

| Symbol | Read it as |
|---|---|
| X | any one score |
| N or n | how many: N for everyone, n for one group |
| Σ | "add up": ΣX is the sum of all the scores |
| s² | the variance, which is the SD squared |
| df | degrees of freedom |
| α | alpha, the risk of a false alarm that you accept, usually .05 |
| p | how surprising your data would be if nothing were going on |

:::recall
1. Descriptive versus inferential statistics in one line each. || Descriptive: summarise the data you have. Inferential: generalise from a sample to a population, with a stated degree of uncertainty.
2. What is a parameter? A statistic? || Parameter: a value describing a population (Greek letters). Statistic: a value describing a sample (Latin letters).
3. What are the exact limits of a score of 24 on a continuous variable? || 23.5 to 24.5.
4. Which average suits nominal, ordinal and interval data? || Mode, median and mean respectively.
:::

:::mcq
Q: σ stands for:
- *The population standard deviation
- The sample mean
- The standard deviation of one sample
- The sum of scores
> Greek letters stand for the population, and σ is its standard deviation. The sample mean is written M. The standard deviation of one sample is written s. The sum of scores is written ΣX.

Q: Which test needs at least interval-level data?
- *Pearson's r
- Chi-square
- Spearman's rho
- Mann-Whitney U
> Pearson's r works with the scores themselves, so it needs equal steps between them. Chi-square needs only counts. Spearman's rho needs only ranks. The Mann-Whitney U test needs only ranks too.
:::

## 1.2 Organising data: frequency distributions and graphs [core][starting]
You have the sheet with raw scores in front of you. The first step is always the same: put them in order, count them and draw them. Many mistakes show up here, before any formula.

### Counting: the frequency distribution
A **frequency distribution** shows how many people got each score. When there are many different scores, you put them into boxes of equal width, called **class intervals**, such as 10 to 19 and 20 to 29.

Here are 35 trainee counsellors who took an empathy test. Keep this table near you. You will use it again and again.

{compare}
| Class | f | Midpoint | cf |
|---|---|---|---|
| 50-59 | 5 | 54.5 | 35 |
| 40-49 | 8 | 44.5 | 30 |
| 30-39 | 12 | 34.5 | 22 |
| 20-29 | 7 | 24.5 | 10 |
| 10-19 | 3 | 14.5 | 3 |

The letter **f** means [[frequency = how many people fall in this class]]. So 12 trainees scored between 30 and 39.

### Limits, midpoint and running total
Look at the class 30 to 39.

- Its **stated limits** are 30 and 39. Its **exact limits** are 29.5 and 39.5, half a point lower and higher. So there is no gap to the next class.
- Its **midpoint** is the middle: (30 + 39) ÷ 2 = 34.5. We let it stand for everyone in the class.
- Its **cumulative frequency (cf)** is the running total from the bottom: 3 + 7 + 12 = 22. So 22 trainees scored 39 or less.

Divide the cf by N, times 100, and you have the **cumulative percentage**: 22 ÷ 35 × 100 = 63%.

### Building such a table yourself
First find the **range**: the highest score minus the lowest. Then choose a handy width, such as 2, 5 or 10. Large data sets usually get 10 to 20 classes, small ones fewer. Start the lowest class at a multiple of the width. Then count.

:::widget flow
{"title": "Building a grouped frequency table", "layout": "chain", "nodes": [{"id": "n0", "label": "Range", "detail": "Highest minus lowest"}, {"id": "n1", "label": "Choose classes", "detail": "About 10 to 20, with a convenient width"}, {"id": "n2", "label": "Set limits", "detail": "Stated and exact limits"}, {"id": "n3", "label": "Tally", "detail": "Count scores into classes"}, {"id": "n4", "label": "Cumulate", "detail": "Running totals and cumulative percentages"}]}
:::

### Which graph for which job?
Your eye finds in a second what a table hides. For the shape of scores, choose among these.

- **Bar chart**: for categories, such as diagnoses. The bars stand apart, because the categories are separate.
- **Histogram**: for continuous scores. The bars **touch**.
- **Frequency polygon**: join the midpoints with lines. Good for two groups in one picture.
- **Ogive**: the cumulative frequency drawn as a rising, S-shaped line. Plot it above the **upper exact limit** of each class. You can read the median and percentiles from it directly.

### Graphs for other jobs
- **Pie chart**: parts of a whole. Poor when there are many slices.
- **Stem-and-leaf plot**: keeps every score visible. In "3 | 4 7 8" the stem 3 and the leaves mean 34, 37 and 38.
- **Box plot**: a box around the middle half of the scores, a line at the median, and dots for [[outliers = scores that lie far away from all the others]]. Both of these come from **John Tukey**.
- **Scatter plot**: one dot for each person, for two variables at once.
- **Line graph**: change over time or across conditions.

:::widget sort
{"prompt": "Which graph fits each job best?", "buckets": ["Bar chart", "Histogram or polygon", "Ogive", "Scatter plot or box plot"], "items": [{"text": "Number of patients in each diagnostic category at a Lucknow OPD", "bucket": 0, "why": "Nominal categories: separate bars."}, {"text": "Distribution of reaction times of 300 participants", "bucket": 1}, {"text": "Reading off the score below which 75% of students fall", "bucket": 2, "why": "The ogive shows cumulative percentages, so percentiles can be read directly."}, {"text": "Do students who sleep more get higher marks?", "bucket": 3, "why": "Two quantitative variables: a scatter plot."}, {"text": "Comparing the score spread and outliers of three colleges at a glance", "bucket": 3, "why": "Side-by-side box plots."}, {"text": "Comparing two overlapping score distributions on one graph", "bucket": 1, "why": "Two frequency polygons can share one set of axes."}]}
:::

### The shape of a distribution
Draw the scores and look for the hill and the tail.

- **Symmetrical**: both sides alike. The bell-shaped normal curve is the famous one.
- **Skewed**: a long tail on one side. The **tail** gives the name. Tail to the right, among the high scores, is **positive** skew. Tail to the left is **negative** skew.
- **Bimodal**: two hills. Often two different groups were mixed.
- **Rectangular**: flat, all scores equally common.
- **J-shaped**: a steady climb to one end.

:::widget compare
{"title": "Positive or negative skew?", "a": {"label": "Positively skewed", "points": ["Long tail to the right", "Most scores low, a few very high", "Mean pulled above the median", "Examples: income, number of panic attacks, a very hard test"], "summary": "Order from the peak: mode, then median, then mean, towards the tail."}, "b": {"label": "Negatively skewed", "points": ["Long tail to the left", "Most scores high, a few very low", "Mean pulled below the median", "Examples: marks on an easy test, age at death in a rich country"], "summary": "The mean always moves towards the tail. With skewed data, report the median."}}
:::

:::recall
1. What are the exact limits and midpoint of the class 30-39? || Exact limits 29.5-39.5; midpoint 34.5.
2. Histogram versus bar chart. || A histogram is for continuous data and its bars touch; a bar chart is for categories and its bars are separate.
3. Against what do you plot an ogive? || Cumulative frequency (or percentage) against the upper exact limit of each class.
4. What does a bimodal distribution often suggest? || Two different groups mixed together.
:::

:::mcq
Q: Marks on a very easy test pile up near the top with a long tail of low scores. The distribution is:
- *Negatively skewed
- Positively skewed
- Rectangular
- Leptokurtic
> Most marks are high and the tail points to the low, left end, so it is negatively skewed. Positively skewed would have the tail among the high marks. Rectangular would be flat. Leptokurtic describes a tall narrow peak, not a tail on one side.

Q: The graph best suited to finding the median and quartiles directly is the:
- Bar chart
- *Ogive
- Pie chart
- Histogram
> The ogive shows cumulative percentages, so you read across from 50% for the median, and from 25% and 75% for the quartiles. A bar chart compares categories. A pie chart shows parts of a whole. A histogram shows the shape, and you would have to count from it.
:::

## 1.3 Central tendency: mean, median and mode [core][starting]
The table shows everything. But if someone asks "So how did they do?", you want one number. An **average** is one score that stands for all. There are three, and they can disagree.

### The three averages
- The **mean (M)**: add all scores and divide by how many there are. M = ΣX ÷ N.
- The **median (Md)**: put the scores in order and take the middle one. With an even number, take the average of the two in the middle. Half the people lie below it, so it is also the 50th percentile.
- The **mode (Mo)**: the score that comes most often. There can be more than one.

The mean uses every score. That is its strength, because it changes least from sample to sample. It is also its weakness: one wild score can drag it away. The median does not care how far away the last person is.

:::widget worked
{"title": "The three averages, and what skew does to them", "steps": [{"q": "Seven patients report the number of panic attacks in a month: 3, 5, 5, 6, 8, 9, 20. Find the mean.", "a": "ΣX = 3 + 5 + 5 + 6 + 8 + 9 + 20 = 56. M = 56 ÷ 7 = 8."}, {"q": "Find the median and the mode.", "a": "In order, the 4th of 7 scores is the middle one: median = 6. The most frequent score: mode = 5."}, {"q": "What does mean 8, median 6, mode 5 tell you about the shape?", "a": "Mean greater than median greater than mode: the distribution is positively skewed. The one patient with 20 attacks drags the mean up. For skewed data, report the median."}, {"q": "Replace 20 with 10. What changes?", "a": "ΣX = 46, M = 6.57. The median (6) and mode (5) do not change. The mean is the only average that feels every score."}], "yourTurn": [{"q": "Monthly incomes in a village sample are mostly ₹8,000 to ₹15,000, with two landowners earning ₹4 lakh. Which average best represents a typical household, and why?", "a": "The median. The two very high incomes pull the mean far above what most households earn; the median is unaffected by them."}]}
:::

### Two facts about the mean
Think of a plank on a brick, with one child sitting at each score. The mean is the point where the plank balances.

- So the distances to the left and to the right cancel. The **sum of the deviations from the mean is always zero**: Σ(X − M) = 0. A [[deviation = the distance of one score from the mean]] can be plus or minus.
- If you square the deviations and add them, the total is **smaller around the mean** than around any other number. This is the least-squares property. Regression will use it later.

### Skew pulls the averages apart
In a normal curve, all three averages sit at the same point. Pull out a tail on one side and the mean runs after it. The mode stays under the peak. The median stands in between.

- **Positive skew**: mean above median above mode.
- **Negative skew**: mean below median below mode.

:::widget layers
{"title": "Where the three averages sit in a positively skewed distribution", "shape": "stack", "layers": [{"label": "Mean (highest)", "detail": "Pulled toward the long right tail"}, {"label": "Median (middle)", "detail": "Half the scores either side"}, {"label": "Mode (lowest)", "detail": "Under the peak"}], "caption": "In negative skew the order flips. In a normal curve all three coincide."}
:::

So the order of the averages tells you the shape, even without a graph. If the mean is 40 and the median 46, some very low scores must be pulling.

### Which average when
- **Mean**: interval or ratio scores without a strong skew. You also need it for the SD, the t-test and ANOVA.
- **Median**: ordinal data, skewed data, extreme scores, or a last class that is open, such as "60 and above".
- **Mode**: nominal data, or the most typical category.

:::widget sort
{"prompt": "Which average is the best choice for each set of data?", "buckets": ["Mean", "Median", "Mode"], "items": [{"text": "Monthly income in a village where one landlord earns a hundred times more than everyone else", "bucket": 1, "why": "One extreme score drags the mean; the median resists it."}, {"text": "The most common mother tongue among students in a Mumbai college", "bucket": 2, "why": "Nominal data: only the mode makes sense."}, {"text": "IQ scores of 200 schoolchildren, roughly symmetrical, to be compared with a t-test", "bucket": 0, "why": "Interval data, symmetrical, and further statistics need the mean."}, {"text": "Age groups where the last class is '60 and above'", "bucket": 1, "why": "Open-ended classes: the mean cannot be found exactly."}, {"text": "Pain ratings of mild, moderate and severe", "bucket": 1, "why": "Ordinal data."}, {"text": "Reaction times in a lab task, symmetrical, no outliers", "bucket": 0, "why": "Ratio data with a symmetrical shape."}]}
:::

### The mean from a grouped table
Go back to the 35 trainees. The single scores are gone, so let each class be represented by its midpoint, x. Multiply it by the number of people in the class, add up, and divide.

Σfx = (3 × 14.5) + (7 × 24.5) + (12 × 34.5) + (8 × 44.5) + (5 × 54.5) = 1,257.5

M = 1,257.5 ÷ 35 = **35.93**

It is a close estimate and not the exact mean, because a midpoint only stands in for the real scores.

### The median from a grouped table
You look for the score with half the people below it. First find the class where that person sits. Then walk into the class just as far as you need.

**Md = L + [(N/2 − F) ÷ f] × i**

- **L** is the exact lower limit of that class.
- **F** is the number of people **below** the class.
- **f** is the number of people **in** it.
- **i** is the class width.

:::widget worked
{"title": "The median from a grouped table", "steps": [{"q": "N = 35. Which score position is the median?", "a": "N/2 = 17.5. We need the score with 17.5 cases below it."}, {"q": "Which class holds it?", "a": "Reading up the cf column: 3, 10, 22. The 17.5th case falls in the class whose cf passes 17.5, which is 30-39 (cf 22)."}, {"q": "Write down L, F, f and i.", "a": "L = 29.5 (exact lower limit), F = 10 (cases below the class), f = 12 (cases in the class), i = 10."}, {"q": "Compute the median.", "a": "Md = 29.5 + [(17.5 − 10) ÷ 12] × 10 = 29.5 + (7.5 ÷ 12) × 10 = 29.5 + 6.25 = 35.75."}, {"q": "Now the refined mode, and compare all three.", "a": "Mo = 29.5 + [(12 − 7) ÷ (24 − 7 − 8)] × 10 = 29.5 + (5 ÷ 9) × 10 = 35.06. Mean 35.93, median 35.75, mode 35.06: very close, so the distribution is nearly symmetrical, with a very slight positive skew."}], "yourTurn": [{"q": "In the same table, find Q1 (the 25th percentile) using the same formula with N/4 instead of N/2.", "a": "N/4 = 8.75. It falls in the class 20-29 (cf below = 3, f = 7, L = 19.5). Q1 = 19.5 + [(8.75 − 3) ÷ 7] × 10 = 19.5 + 8.21 = 27.71."}]}
:::

### The mode from a grouped table
The **crude mode** is the midpoint of the fullest class, here 34.5. A finer formula looks at the neighbours too and leans to the fuller side:

Mo = L + [(f1 − f0) ÷ (2f1 − f0 − f2)] × i

Here f1 is the frequency of the fullest class, f0 that of the class below it, and f2 that of the class above it.

When the skew is moderate, there is a rough shortcut, called the **empirical relation**: **Mo = 3Md − 2M**. With a median of 20 and a mean of 22, the mode is about 60 − 44 = 16.

:::recall
1. Which average is affected by extreme scores? || The mean.
2. Give the formula for the median from grouped data. || Md = L + [(N/2 − F) ÷ f] × i.
3. In a positively skewed distribution, what is the order of the three averages? || Mean, then median, then mode, from highest to lowest.
4. What is the sum of deviations from the mean? || Always zero.
5. State the empirical relation between the three averages. || Mode = 3 × median − 2 × mean (roughly, for moderate skew).
:::

:::mcq
Q: The most appropriate average for "preferred language of counselling" is the:
- Mean
- *Mode
- Median
- Geometric mean
> A language is a name without order, so only the mode makes sense. A mean would need amounts to add. A median would need an order. A geometric mean is for growth rates.

Q: In a distribution, the mean is 40 and the median is 46. The distribution is most likely:
- *Negatively skewed
- Positively skewed
- Normal
- Bimodal
> The mean lies below the median, so low scores are pulling it down: negatively skewed. In a positively skewed distribution the mean would lie above the median. In a normal one they would be equal. Bimodal means two peaks, and these two numbers do not show that.

Q: Using the empirical relation, if the median is 50 and the mean is 52, the mode is about:
- 54
- 51
- 48
- *46
> Mo = 3(50) − 2(52) = 150 − 104 = 46. The answer 54 lies on the wrong side, since the mode is further from the mean than the median is. The answer 51 is halfway between the two. The answer 48 takes away too little.
:::

## 1.4 Variability: how spread out the scores are [core][starting]
Two rivers have an average depth of one metre. One is a metre deep everywhere. The other is mostly shallow, with a hole of four metres. You would want to know which one you are about to cross. An average without its **spread** can mislead you badly.

:::widget compare
{"title": "Same average, different spread", "a": {"label": "Class A: SD 5", "points": ["Mean mark 60", "Most students between 55 and 65", "Almost everyone near the middle", "Teaching can be pitched at one level"], "summary": "A small SD: scores cluster tightly around the mean."}, "b": {"label": "Class B: SD 20", "points": ["Mean mark 60", "Marks from about 20 to 100", "Some students struggling, some far ahead", "One level of teaching will suit few"], "summary": "A large SD: the same mean hides very different students. Always report spread with the average."}}
:::

### Range and quartile deviation
The **range** is the highest score minus the lowest. It is quick, but it rests on only two people, and those are the two strangest ones.

The **quartiles** cut the ordered scores into four equal parts. Q1 has a quarter of the people below it, Q3 has three quarters. The distance between them is the **interquartile range (IQR)**, the home of the middle half. Half of that is the **quartile deviation**:

**Q = (Q3 − Q1) ÷ 2**

If Q1 is 30 and Q3 is 42, Q is 6. It goes together with the median, and extreme scores do not disturb it.

### The standard deviation: the idea
How far is a person from the average, on the whole? You could take each distance from the mean, forget the plus and minus signs, and average them. That is the **average deviation (AD)**. It is honest and simple, and hardly used, because later formulas cannot work with it.

Statistics squares the distances instead. Squaring also removes the minus signs. The average of the squared distances is the **variance**. Then you take the square root, to come back to the original units. That is the **standard deviation (SD)**.

Read an SD of 5 like this: scores usually lie about 5 points away from the mean.

### The standard deviation: the formulas
There are two versions, and they differ in one place.

- For a whole population: σ² = Σ(X − μ)² ÷ N
- For a sample, as an estimate of the population: **s² = Σ(X − M)² ÷ (n − 1)**

The SD is the square root of the variance. The top part, Σ(X − M)², comes back in many formulas. It is called the [[sum of squares = all squared distances from the mean, added up]], or SS.

:::widget worked
{"title": "Computing a standard deviation by hand", "steps": [{"q": "Five students rate their stress (0 to 10): 4, 8, 6, 5, 7. Find the mean.", "a": "ΣX = 30, n = 5, M = 6."}, {"q": "Find each deviation from the mean.", "a": "4 − 6 = −2; 8 − 6 = 2; 6 − 6 = 0; 5 − 6 = −1; 7 − 6 = 1. They sum to zero, as they always must."}, {"q": "Square and add them (the sum of squares, SS).", "a": "4 + 4 + 0 + 1 + 1 = 10. SS = 10."}, {"q": "Variance and SD, treating these five as the whole population.", "a": "σ² = 10 ÷ 5 = 2; σ = √2 = 1.41."}, {"q": "Variance and SD as a sample estimate of a larger population.", "a": "s² = 10 ÷ (5 − 1) = 2.5; s = √2.5 = 1.58. Inferential statistics use this version."}, {"q": "The same SS by the computational (raw-score) formula, SS = ΣX² − (ΣX)² ÷ n.", "a": "ΣX² = 16 + 64 + 36 + 25 + 49 = 190. (ΣX)² ÷ n = 900 ÷ 5 = 180. SS = 190 − 180 = 10. Same answer, and faster with a calculator."}], "yourTurn": [{"q": "Find the sample SD of 2, 4, 4, 6.", "a": "M = 4. Deviations −2, 0, 0, 2; SS = 4 + 0 + 0 + 4 = 8. s² = 8 ÷ 3 = 2.67; s = 1.63."}]}
:::

### Why n minus 1?
The scores of a sample lie closer to their own mean than to the true mean of the population. So the squared distances come out a little too small. Dividing by a slightly smaller number, n − 1, puts this right.

This n − 1 is the **degrees of freedom**: how many values are still free to vary. Take three scores with a mean of 10. Choose the first two as you like, say 8 and 9. The third has no freedom left. It must be 13.

SPSS, a common statistics program, and the "s" key on calculators use n − 1. With large samples the difference hardly matters.

### Comparing spread across different units
Is 12 marks more spread than 60 milliseconds? You cannot say, because the units differ. The **coefficient of variation** puts each SD in relation to its own mean:

**CV = (SD ÷ M) × 100**

The result is a percentage without units. Use it only for scores with a true zero.

:::widget worked
{"title": "Comparing spread with the coefficient of variation", "steps": [{"q": "In a Pune study, exam marks have M = 60, SD = 12, and reaction times have M = 400 ms, SD = 60 ms. Which is more variable?", "a": "You cannot compare 12 marks with 60 milliseconds directly; the units differ."}, {"q": "Compute both CVs.", "a": "Marks: (12 ÷ 60) × 100 = 20%. Reaction time: (60 ÷ 400) × 100 = 15%."}, {"q": "Conclusion?", "a": "Relative to their means, marks are more variable than reaction times."}]}
:::

### What happens when you change every score
A teacher adds 5 bonus marks to everybody. Everyone moves up together, so the mean rises by 5, and the distances between students stay the same. The SD does not change.

If instead she doubles every mark, the distances double too.

- **Add or subtract** a number: the mean moves, the SD and the variance stay.
- **Multiply or divide** by a number: the mean and the SD are multiplied by it, and the variance by its **square**.

:::widget worked
{"title": "What adding and multiplying do", "steps": [{"q": "Three scores: 4, 6 and 8. Find the mean and the SD (divide by N).", "a": "Mean 6. Deviations minus 2, 0 and plus 2; squared 4, 0, 4; sum 8; variance 8 divided by 3, about 2.67; SD about 1.63."}, {"q": "Add 10 to every score: 14, 16, 18. What happens?", "a": "The mean rises by 10 to 16. The deviations are unchanged, so the SD stays about 1.63."}, {"q": "Multiply the original scores by 2: 8, 12, 16. What happens?", "a": "The mean doubles to 12, the SD doubles to about 3.27, and the variance is multiplied by 4, to about 10.67."}, {"q": "So how is a z score turned into an IQ?", "a": "Multiply by 15 (SD becomes 15), then add 100 (mean becomes 100). A z of 1.2 becomes 118. The shape of the distribution does not change."}], "yourTurn": [{"q": "A test has mean 40 and SD 8. Every student gets 5 bonus marks. New mean and SD?", "a": "Mean 45, SD still 8."}]}
:::

This small rule is the secret behind every [[IQ and T score -> statistics/2.1]].

### Which spread goes with which average
| You report | Add |
|---|---|
| Mean | Standard deviation |
| Median | Quartile deviation or IQR |
| Mode of names | No spread: give the percentages |

The SD is the most used, because it is the most stable from sample to sample. But it is built on squares, so one extreme score can blow it up. When the data are skewed, take the median and the IQR.

:::recall
1. Which measure of variability pairs with the median? || The quartile deviation (or interquartile range).
2. Write the formula for the sample variance. || s² = Σ(X − M)² ÷ (n − 1).
3. If 5 is added to every score, what happens to the SD? || Nothing; it stays the same.
4. When is the coefficient of variation useful? || To compare variability across variables in different units, or groups with very different means.
5. What are degrees of freedom, in plain words? || The number of values free to vary once a statistic (like the mean) is fixed.
:::

:::mcq
Q: The middle 50% of scores lie between 25 and 45. The quartile deviation is:
- 20
- 35
- *10
- 5
> Q = (45 − 25) ÷ 2 = 10. The answer 20 is the interquartile range, before halving. The answer 35 is the middle between the two quartiles. The answer 5 has been halved twice.

Q: Every score in a set is multiplied by 3. The variance:
- Stays the same
- Is multiplied by 3
- Is divided by 3
- *Is multiplied by 9
> The SD is multiplied by 3, and the variance is the SD squared, so it is multiplied by 9. It stays the same only when you add a number to every score. Multiplied by 3 is true for the SD. Divided by 3 goes in the wrong direction.

Q: The measure of variability most affected by a single extreme score is the:
- Quartile deviation
- Standard deviation
- *Range
- Interquartile range
> The range is made of the two outermost scores, so one extreme score changes it completely. The standard deviation is affected too, but every other score counts as well. The quartile deviation and the interquartile range look only at the middle half.
:::

## 1.5 Level check · Starting [core][starting]
Twelve or more right out of fifteen (80%) opens the Beginner level. Keep paper and a calculator ready.

:::mcq
Q: A value that describes a whole population is a:
- Statistic
- Variable
- *Parameter
- Frequency
> A parameter describes the population. A statistic describes a sample. A variable is anything that differs between people. A frequency is a count.

Q: Which is a continuous variable?
- Number of siblings
- Religion
- *Reaction time
- Blood group
> Reaction time can take any value in a range, so it is continuous. The number of siblings comes in whole steps, so it is discrete. Religion and blood group are kinds, not amounts.

Q: The mean of 2, 4, 6, 8, 10 is:
- 5
- *6
- 7
- 30
> The scores add up to 30, and 30 ÷ 5 = 6. The answer 5 is the number of scores. The answer 7 is not the balance point, since the scores below it are further away in all. The answer 30 is the sum before dividing.

Q: The median of 7, 3, 9, 1, 5, 11 is:
- 5
- 7
- *6
- 9
> In order they are 1, 3, 5, 7, 9, 11. The two in the middle are 5 and 7, and their average is 6. The answers 5 and 7 take only one of the two. The answer 9 is what stands in the middle of the unordered list.

Q: For data with a few very extreme scores, the best average is the:
- *Median
- Mean
- Mode (most frequent)
- Range
> The median looks only at the order, so extreme scores do not move it. The mean is dragged towards them. The mode may sit far from the centre. The range is not an average at all.

Q: In a positively skewed distribution:
- Mean = median = mode
- The mode is greater than the mean
- The median is greater than the mean
- *The mean is greater than the median
> The tail of high scores pulls the mean up, above the median. All three are equal in a normal curve. The mode lies below the mean here, not above it. The median above the mean would mean a negative skew.

Q: The midpoint of the class 40-44 is:
- 40
- *42
- 44
- 41.5
> (40 + 44) ÷ 2 = 42. The answers 40 and 44 are the stated limits. The answer 41.5 begins from the exact lower limit and does not go up to the exact upper limit.

Q: The exact limits of the class 40-44 are:
- 40-44
- 40.5-43.5
- *39.5-44.5
- 39-45
> Half a point below 40 and half a point above 44 gives 39.5-44.5. The answer 40-44 gives the stated limits. The answer 40.5-43.5 goes inwards instead of outwards. The answer 39-45 goes a whole point too far.

Q: The SD of a set of scores that are all equal to 7 is:
- 7
- 1
- 49
- *0
> Nobody differs from the mean, so there is no spread and the SD is 0. The answer 7 is the mean. The answer 1 would need some difference between the scores. The answer 49 is the mean squared.

Q: A sample has SS = 36 and n = 10. The sample variance is:
- 3.6
- *4
- 6
- 2
> s² = 36 ÷ (10 − 1) = 4. The answer 3.6 divides by n and not by n − 1. The answer 6 is the square root of SS. The answer 2 is the standard deviation, the root of 4.

Q: Ten points are added to every student's score. The standard deviation:
- Increases by 10
- Doubles
- *Does not change
- Decreases by 10
> Everybody moves up together, so the distances and the standard deviation do not change. It is the mean that increases by 10. The SD doubles only if every score is doubled. Nothing here makes it smaller.

Q: Bars that touch each other are used in a:
- Bar chart
- Pie chart
- Line graph
- *Histogram
> A histogram shows continuous scores, so its bars touch. In a bar chart the bars stand apart. A pie chart has slices. A line graph has points joined by a line.

Q: The sum of deviations of scores from their mean is:
- The variance
- The SD
- N
- *Zero
> Distances above and below the mean cancel, so the sum is zero. The variance uses the squared distances. The SD is the root of the variance. N is only the number of scores.

Q: For ordinal data, the most suitable measure of variability is the:
- Standard deviation
- Variance
- *Quartile deviation
- Coefficient of variation
> The quartile deviation needs only an order, so it suits ordinal data, together with the median. The standard deviation and the variance need equal steps. The coefficient of variation needs a true zero.

Q: Group A: M = 50, SD = 5. Group B: M = 100, SD = 8. Which is relatively more variable?
- *Group A (CV 10% against 8%)
- Group B, because its SD is bigger
- They are equally variable
- It cannot be judged at all
> CV of A is 5 ÷ 50 = 10%, CV of B is 8 ÷ 100 = 8%, so Group A varies more in relation to its mean. Group B has the bigger SD, but also a mean twice as high. They are not equally variable. It can be judged, and the coefficient of variation is made for this.
:::

# Part II · Beginner: the normal curve, inference and the first tests

## 2.1 The normal curve and standard scores [core][beginner]
Measure the height of a thousand women in Pune and draw the result. Most stand near the middle, fewer to each side, and very few at the ends. You get a bell. Many things in psychology fall into nearly the same shape, and that shape lets you answer a question patients really ask: "Is my score normal?"

### The shape and its fixed parts
The **normal curve** is a symmetrical bell. The mean, the median and the mode all sit at its centre. Its ends come closer and closer to the ground and never touch it, so it is called **asymptotic**. If you know the mean and the SD, you can draw the whole curve.

The useful part is this. The share of people between two points is **always the same**:

- within 1 SD of the mean: about **68%** (68.26%),
- within 2 SD: about **95%** (95.44%),
- within 3 SD: almost all (99.72%).

Two exact limits come back later: 95% of people lie within **1.96 SD**, and 99% within **2.58 SD**.

:::widget guess
{"prompt": "On a Wechsler IQ scale (mean 100, SD 15), what percentage of people score between 85 and 115?", "min": 0, "max": 100, "unit": "%", "answer": [66, 70], "reveal": "About 68%: within one SD either side of the mean. Only about 2.3% score above 130 (two SDs up), and about 2.3% below 70."}
:::

### See the scales on one curve
Every scale below is the same curve with other numbers written under it. Find the mean first, then go one SD to the right on each line.

:::widget figure
{"id": "normal-curve-scales"}
:::

### The z score: how many SDs away?
Asha got 70 in maths and 80 in English. In which was she better? You cannot say until you know how the class did. The **z score** answers in one step: how many SDs is she above or below the mean?

**z = (X − M) ÷ SD**

Plus means above the mean, minus means below, and 0 is the mean itself. All z scores together have a mean of 0 and an SD of 1. So scores from different tests can stand side by side.

:::widget worked
{"title": "z scores, T scores and percentiles", "steps": [{"q": "Meera scores 65 on a reasoning test with mean 50 and SD 10. Find her z score.", "a": "z = (65 − 50) ÷ 10 = 1.5. She is one and a half SDs above the mean."}, {"q": "Convert to a T score, a deviation IQ-style score and a stanine.", "a": "T = 50 + 10(1.5) = 65. IQ-style = 100 + 15(1.5) = 122.5. Stanine = 2(1.5) + 5 = 8."}, {"q": "What percentage of the norm group scored below her? (Table area from the mean to z = 1.50 is .4332.)", "a": "Below the mean: 50%. Between the mean and her score: 43.32%. Total 93.32%, so about the 93rd percentile."}, {"q": "Rahul scored 42 on the same test. Find his z and percentile. (Area from the mean to z = 0.80 is .2881.)", "a": "z = (42 − 50) ÷ 10 = −0.8. Below the mean, so the area below him is 50 − 28.81 = 21.19%: about the 21st percentile. T = 42."}, {"q": "Asha gets 70 in maths (M 60, SD 5) and 80 in English (M 75, SD 10). In which subject did she do better compared with her class?", "a": "Maths z = (70 − 60) ÷ 5 = 2.0; English z = (80 − 75) ÷ 10 = 0.5. She did much better in maths, though her raw English mark is higher."}], "yourTurn": [{"q": "What raw score on the reasoning test (M 50, SD 10) marks the top 2.5% of people?", "a": "The top 2.5% starts at z = 1.96. X = M + z × SD = 50 + 1.96 × 10 = 69.6."}]}
:::

### Other standard scores
Nobody likes to tell a mother that her son scored minus 0.8. So test makers multiply z and add a number, to get friendly figures. The person's place stays the same.

{rows}
| Score | Mean | SD | From z | Where you meet it |
|---|---|---|---|---|
| **T score** | 50 | 10 | 50 + 10z | MMPI and other personality scales |
| **Deviation IQ** | 100 | 15 | 100 + 15z | Wechsler scales, Stanford-Binet 5 |
| **Stanine** | 5 | 2 | 5 + 2z, rounded, 1 to 9 | School testing |
| **Sten** | 5.5 | 2 | 5.5 + 2z, rounded, 1 to 10 | 16PF |
| **CEEB score** | 500 | 100 | 500 + 100z | Older college entrance tests |

Stanine means "standard nine". The nine bands hold about **4, 7, 12, 17, 20, 17, 12, 7 and 4%** of people. Sten means "standard ten". How such scores are used in a report is shown in [[scores and norms -> assessment/1.4]].

### Percentile ranks, and their trap
A **percentile rank** says what percentage of people score at or below you. It is the easiest number to explain to a family. "Out of 100 children of his age, about 84 score the same or lower."

The trap is that percentiles are only **ordinal**. In the crowded middle, one or two more right answers can lift you from the 50th to the 60th percentile. At the thin end, going from the 90th to the 99th takes many. So never add or average percentiles.

### Explore the curve
Move the marker and watch how the area on each side changes. Try z = 1, then z = 1.96.

:::widget curve
{"kind": "normal", "title": "Explore the normal curve"}
:::

### Reading a z table
A **z table** gives the area under the curve, which is the share of people. Most tables give the area **between the mean and z**. Each half of the curve holds 50%.

| z | Mean to z | Percentile |
|---|---|---|
| 0.50 | .1915 | 69 |
| 1.00 | .3413 | 84 |
| 1.50 | .4332 | 93 |
| 1.645 | .4500 | 95 |
| 1.96 | .4750 | 97.5 |
| 2.00 | .4772 | 98 |
| 2.58 | .4951 | 99.5 |

Always draw the bell first and shade what you want.

- **Above the mean**: add 50% to the area. For z = 1: 50 + 34.13 = 84.13%.
- **Below the mean**: take the area from 50%. For z = −1: 50 − 34.13 = 15.87%.
- **Between two scores on opposite sides**: add the two areas.
- **Between two scores on the same side**: subtract the smaller from the larger.

### When the curve is not normal: skewness and kurtosis
**Skewness** is lopsidedness. Pearson's coefficient puts a number on it: **Sk = 3(M − Md) ÷ SD**. Plus means a tail to the right, minus a tail to the left, zero means symmetrical.

**Kurtosis** is about peak and tails.

- **Leptokurtic**: tall, narrow peak and heavy tails.
- **Mesokurtic**: the normal curve.
- **Platykurtic**: flat, like a plateau.

An older measure uses percentiles: Ku = Q ÷ (P90 − P10). For a normal curve it is about **0.263**. Higher means platykurtic, lower means leptokurtic. Computer programs use another count, "excess kurtosis", in which normal is 0.

:::widget compare
{"title": "Leptokurtic or platykurtic?", "a": {"label": "Leptokurtic", "points": ["Tall, narrow peak", "Heavy tails: more extreme scores than normal", "Many people very close to the average, and a few far out", "Kurtosis above the normal value"], "summary": "Lepto means slender. Example: daily mood ratings in a stable group, with rare big swings."}, "b": {"label": "Platykurtic", "points": ["Flat, wide top", "Light tails", "Scores spread fairly evenly across the range", "Kurtosis below the normal value"], "summary": "Platy means flat, like a plateau. The normal curve itself is mesokurtic, in between."}}
:::

### Name the parts from memory
Now cover your notes and fill in the curve.

:::widget figure
{"id": "normal-curve-scales", "quiz": true}
:::

:::recall
1. What percentage of cases lies within one, two and three SDs of the mean? || About 68.26%, 95.44% and 99.72%.
2. Give the mean and SD of z, T, deviation IQ, stanine and sten. || z 0 and 1; T 50 and 10; IQ 100 and 15; stanine 5 and 2; sten 5.5 and 2.
3. Write the z score formula. || z = (X − M) ÷ SD.
4. Why are percentile ranks ordinal? || Equal percentile gaps do not correspond to equal raw-score gaps; near the middle they are close together, in the tails far apart.
5. What value of Ku indicates a normal curve? || About 0.263.
:::

:::mcq
Q: A T score of 30 corresponds to a z score of:
- −1
- −3
- *−2
- 3
> T = 50 + 10z, so 30 lies 20 points or two SDs below the mean: z = −2. A z of −1 would be a T of 40. A z of −3 would be a T of 20. A z of 3 would be a T of 80, on the other side.

Q: A deviation IQ of 130 is at about which percentile?
- *98th
- 84th
- 93rd
- 99.9th
> An IQ of 130 is z = 2, and 50 + 47.72 = about 98% lie at or below it. The 84th percentile belongs to z = 1, an IQ of 115. The 93rd belongs to z = 1.5. The 99.9th belongs to z = 3, an IQ of 145.

Q: A distribution with a tall, narrow peak and heavy tails is:
- Platykurtic
- Mesokurtic
- *Leptokurtic
- Negatively skewed
> A tall narrow peak with heavy tails is leptokurtic, and lepto means slender. Platykurtic is flat. Mesokurtic is the normal curve. Negatively skewed describes a tail on one side only.

Q: Stanine 5 contains about what percentage of a normal group?
- 4%
- 12%
- 17%
- *20%
> Stanine 5 is the band in the middle, where most people are: 20%. The outermost bands hold 4%. The bands 3 and 7 hold 12%. The bands 4 and 6 hold 17%.
:::

## 2.2 Probability, sampling distributions and confidence intervals [core][beginner]
You asked 100 students in Kochi and the mean was 72. Your friend asked another 100 and got 70.5. Who is right? Neither made a mistake. Samples wobble. This section shows how to measure the wobble. It is the bridge from describing to inferring.

### Probability in brief
**Probability** runs from 0 (impossible) to 1 (certain). Divide the outcomes you want by all equally likely outcomes. One face of a dice: 1 ÷ 6.

- **Either, or: add.** The chance of a 1 or a 6 is 1/6 + 1/6 = 1/3. This works when both cannot happen together.
- **Both: multiply.** The chance of two heads in two tosses is 1/2 × 1/2 = 1/4. This works when one does not influence the other.

When there are only two outcomes and a fixed number of tries, the counts follow the **binomial distribution**. Someone who only guesses in 20 true or false questions will usually get about 10 right, and rarely 17. With many tries this distribution looks like the normal curve.

### Imagine a thousand samples
Now a thought experiment. Draw 100 students, note their mean, and send them home. Draw another 100, and note the mean. Do it a thousand times. You now have a thousand **means**. Draw them, and you get the **sampling distribution of the mean**.

It is much narrower than the curve of single students. A single student can have a score of 95. A whole group of 100 students will hardly ever have a mean of 95, because high and low cancel.

:::widget curve
{"kind": "normal", "sample": true, "title": "The sampling distribution of the mean", "caption": "Make the sample bigger and watch the curve of means get narrower. Read the curve as the spread of means from many samples. 95% of sample means fall within 1.96 standard errors of the population mean, which is why M ± 1.96 SE gives a 95% interval."}
:::

### The standard error
How wide is this curve of means? Its SD has its own name, the **standard error (SE)**.

**SE = SD ÷ √n**

With an SD of 12 and 100 students, SE = 12 ÷ 10 = 1.2. So sample means usually lie about 1.2 points from the truth.

Do not mix the two up. The **SD** tells you how far **people** lie from the mean. The **SE** tells you how far **means of samples** lie from the true mean.

:::widget guess
{"prompt": "A survey with 100 people gives a standard error of 2 points. If the team surveys 400 people instead (same SD), what will the standard error be?", "min": 0, "max": 4, "step": 0.5, "unit": "points", "answer": [1, 1], "reveal": "1 point. SE = SD ÷ √n, so multiplying n by 4 multiplies √n by 2 and halves the SE. Precision rises with the square root of the sample size, which is why each extra gain in precision costs more."}
:::

### The central limit theorem
Three facts about the curve of means are together called the **central limit theorem**.

1. Its mean is the population mean, μ.
2. Its SD is σ ÷ √n, the standard error.
3. With large samples, about 30 or more, it is roughly normal, **even when the scores themselves are not**.

The third is the surprising one. Incomes are badly skewed. Yet the means of many large samples of incomes make a bell. If the skew is extreme, you need more than 30. This is why the normal curve appears all over statistics, even where the data are not normal at all.

### A confidence interval
Since you know how much means wobble, you can put a margin around yours. A **confidence interval (CI)** is a range of believable values for the population.

- **95% CI = M ± 1.96 × SE**
- **99% CI = M ± 2.58 × SE**

If you want to be surer, you must throw a wider net. If you want a narrower one, you must ask more people. With a small sample, use the t value in place of 1.96. You will meet t in [[t-tests -> statistics/2.5]].

:::widget worked
{"title": "Building a confidence interval", "steps": [{"q": "A well-being scale given to 100 nursing students in Kochi gives M = 72, SD = 12. Find the standard error.", "a": "SE = 12 ÷ √100 = 12 ÷ 10 = 1.2."}, {"q": "Build the 95% confidence interval.", "a": "72 ± 1.96 × 1.2 = 72 ± 2.35, so 69.65 to 74.35."}, {"q": "Build the 99% interval.", "a": "72 ± 2.58 × 1.2 = 72 ± 3.10, so 68.90 to 75.10. More confidence, wider range."}, {"q": "The state average on the scale is 68. What can you say?", "a": "68 lies outside both intervals, so these students' mean is significantly above 68 at the .05 and .01 levels (a two-tailed one-sample test would agree)."}], "yourTurn": [{"q": "With n = 400 and the same SD of 12 and mean 72, what is the 95% CI?", "a": "SE = 12 ÷ 20 = 0.6. CI = 72 ± 1.18, so 70.82 to 73.18: four times the sample halves the width."}]}
:::

### What 95% really means
The "95%" describes the **method**. If you repeated the study many times and built an interval each time, about 95 of every 100 intervals would catch the true mean. Yours is one of them. You hope that it is not one of the five.

:::widget reveal
{"prompt": "A report says: 'The 95 percent confidence interval for mean anxiety is 42 to 48, so there is a 95 percent chance the true mean lies between 42 and 48.' Is that right? Decide, then open.", "answer": "Not quite. The true mean is fixed; this particular interval either contains it or does not. The 95 percent describes the method: if the study were repeated many times, about 95 percent of intervals built this way would contain the true mean. In practice, say 'we are 95 percent confident the interval 42 to 48 contains the population mean', and note that a narrower interval means a more precise estimate."}
:::

:::trap What a 95% CI is not
It is **not** a 95% probability that the true mean lies in this one interval. The true mean is either in it or not. The 95% tells you how often the method succeeds in the long run.

It also does **not** say where 95% of the students lie. A CI is about the **mean**. Single students are spread much more widely.
:::

### How to write it
In a report say: "The mean was 72, 95% CI [69.6, 74.4]." Then add one plain sentence: "The true mean of such students is probably somewhere between 70 and 74."

A CI says more than a bare mean, because it shows how exact the number is. "Mean 72, CI 71 to 73" and "mean 72, CI 55 to 89" are the same average and very different knowledge.

:::recall
1. What is the standard error of the mean, and its formula? || The SD of the sampling distribution of means; SE = SD ÷ √n.
2. State the three points of the central limit theorem. || The mean of sample means equals μ; their SD is σ ÷ √n; their distribution is approximately normal for large samples whatever the population shape.
3. Give the formula for a 95% CI for a mean (large sample). || M ± 1.96 × SE.
4. How must n change to halve the standard error? || It must be multiplied by four.
:::

:::mcq
Q: SD = 20 and n = 25. The standard error of the mean is:
- *4
- 0.8
- 5
- 20
> SE = 20 ÷ √25 = 20 ÷ 5 = 4. The answer 0.8 divides by 25 and forgets the root. The answer 5 is only √25. The answer 20 is the SD itself.

Q: Which change makes a confidence interval narrower?
- Moving from 95% to 99% confidence
- A larger SD
- A smaller sample
- *A larger sample
> More people make the standard error smaller and so the interval narrower. Going from 95% to 99% confidence makes it wider. A larger SD makes it wider. A smaller sample makes it wider too.

Q: The probability of rolling two sixes with two dice is:
- 1/6
- 1/12
- 2/6
- *1/36
> Both must happen, so multiply: 1/6 × 1/6 = 1/36. The answer 1/6 is the chance for one dice. The answer 1/12 halves instead of multiplying by 1/6. The answer 2/6 adds the two, which is for "either, or".

Q: Two surveys both find a mean stress score of 60. The 95% confidence interval is 58 to 62 in the first and 45 to 75 in the second. What follows?
- The first found more stress than the second one did
- *The first gives a more exact estimate than the second
- In the first survey 95% of people scored from 58 to 62
- The second survey was wrong, as its interval is so wide
> A narrow interval means an exact estimate. The first did not find more stress, since both means are 60. The interval is about the mean, not about where 95% of people scored. The second survey was not wrong, it only knows less, perhaps because it asked fewer people.
:::

## 2.3 The logic of hypothesis testing [core][beginner]
Students who used a memory app recalled 14 words, the others 12. Is the app any good? Or is this only the wobble of samples that you have just met? **Hypothesis testing** gives a rule for deciding, and a price for being wrong.

### Think like a court
The accused is innocent until the evidence is strong. In statistics, the accused is the **null hypothesis (H0)**: nothing is going on, the app does nothing. You do not try to prove that the app works. You ask whether the data are too strange to have come from a world in which it does nothing.

If they are, you **reject** H0. If not, you **fail to reject** it. You never say that it was proved. A court too says "not guilty", and not "we know that he is innocent". The kinds of hypothesis were explained in [[hypotheses -> research-methods/1.3]].

### The steps
Before you see any data, choose how strict you want to be. This is **alpha (α)**, the significance level, usually .05. Then a formula turns your data into one number, the **test statistic**: z, t, F or χ². The further it lies from what H0 expects, the stronger the evidence.

:::widget flow
{"title": "Hypothesis testing, step by step", "layout": "chain", "nodes": [{"id": "n0", "label": "State H0 and H1", "detail": "No difference, and its opposite"}, {"id": "n1", "label": "Set α", "detail": "Usually .05, before the data"}, {"id": "n2", "label": "Compute the statistic", "detail": "z, t, F or χ²"}, {"id": "n3", "label": "Find p", "detail": "Or compare with the critical value"}, {"id": "n4", "label": "Decide", "detail": "Reject H0 if p is at or below α"}, {"id": "n5", "label": "Report the size", "detail": "Effect size and confidence interval"}]}
:::

### What p really is
The **p value** is the probability of getting results **at least as extreme as yours if the null hypothesis were true**.

Say p = .03. In a world where the app does nothing, you would see a difference this large, or larger, in about 3 of 100 studies. That is rare, so you doubt that you live in that world.

If p is at or below α, the result is called **statistically significant**. The word means "unlikely to be only chance". It does not mean important.

### What p is not
Even professors slip here. Each of these is **wrong**.

- "p is the chance that the null is true." No. p starts by assuming that it is true.
- "1 minus p is the chance that the result will come again." No.
- "A small p means a big effect." No. With 10,000 people even a tiny difference gives a small p.
- "p above .05 means that there is no effect." No. The study may have been too small to see it.

:::widget sort
{"prompt": "True or false?", "buckets": ["True", "False"], "items": [{"text": "p of .03 means there is a 3 percent chance the null hypothesis is true", "bucket": 1, "why": "p assumes the null is true; it cannot also give the probability that it is."}, {"text": "p of .03 means results this extreme would happen about 3 percent of the time if the null were true", "bucket": 0, "why": "That is exactly what p is."}, {"text": "p of .001 shows a bigger effect than p of .04", "bucket": 1, "why": "p depends on sample size too. Look at the effect size."}, {"text": "A non-significant result proves the therapy does not work", "bucket": 1, "why": "The study may lack power. Absence of evidence is not evidence of absence."}, {"text": "With 10,000 participants, a tiny, unimportant difference can be significant", "bucket": 0, "why": "Large samples detect trivial effects."}, {"text": "1 minus p is the chance that the finding will replicate", "bucket": 1, "why": "Replication depends on power and the true effect, not on 1 minus p."}]}
:::

### Two ways to be wrong
You decide without knowing the truth. So there are two possible mistakes.

- **Type I error**: you reject a null that is true. A **false alarm**. The app does nothing, and you sell it. Its probability is α.
- **Type II error**: you keep a null that is false. A **miss**. The app helps, and you throw it away. Its probability is called β, "beta".

:::widget figure
{"id": "error-types-grid"}
:::

The chance of finding an effect that is really there is **power**. It equals **1 − β**.

:::mnemonic Type I and Type II
Think of a court. H0 = "the accused is innocent". **Type I** = convicting an innocent person (crying wolf). **Type II** = letting a guilty person go (missing the wolf). The first is the "I"nnocent convicted.
:::

### You cannot lower both for free
Make α stricter, from .05 to .01, and you will have fewer false alarms and more misses. A smoke alarm works in the same way. Set it so that toast never wakes you, and one day it may sleep through a fire.

:::widget curve
{"kind": "sdt", "title": "Signal detection: the same trade-off as Type I and Type II errors", "caption": "Saying 'yes, an effect' more readily raises hits (power) but also false alarms (Type I errors). Pulling the distributions apart (a bigger d′, like a bigger effect or a bigger sample) raises hits without extra false alarms."}
:::

Which mistake is worse? In a screening for suicidal thoughts, a miss can cost a life, and a false alarm costs a conversation. So you accept more false alarms. The same reasoning is used for [[cut-off scores -> assessment/2.1]].

### How to raise power
Researchers aim for a power of at least **.80**. That means 80 chances in 100 to find an effect that exists. Power rises with:

- a **larger sample**, the usual way,
- a **larger effect**,
- a **larger α**, at the price of more false alarms,
- a **one-tailed test**, if the direction is right,
- **less noise**: reliable measures, or the same people in all conditions.

:::widget compare
{"title": "Type I and Type II errors", "a": {"label": "Type I: false positive", "points": ["You reject a null that is true", "'The app improves memory', when it does not", "Probability is alpha, usually .05", "Lower alpha to make it rarer"], "summary": "Crying wolf. The cost: useless treatments adopted, false findings published."}, "b": {"label": "Type II: false negative", "points": ["You keep a null that is false", "'The app does nothing', when it really helps", "Probability is beta; power is 1 minus beta", "Raise power with a bigger sample or a bigger effect"], "summary": "Missing the wolf. The cost: useful treatments abandoned. Lowering alpha to avoid Type I errors makes Type II errors more likely."}, "caption": "In a court: Type I convicts an innocent person; Type II lets a guilty one go."}
:::

### One tail or two
A **two-tailed** test looks for a difference in **both** directions. It gives 2.5% to each end of the curve, so z must pass **1.96**. A **one-tailed** test puts the whole 5% at one end, so z must pass only **1.645**.

The one-tailed test finds an effect more easily, but it is blind to the other side. If the app makes memory **worse**, you may not report it. Use it only if you had strong reasons for the direction, and chose it **before** the data.

:::widget curve
{"kind": "normal", "title": "Two-tailed p values on the curve", "caption": "Set z to 1.96: each tail holds 2.5%, so the two-tailed p is .05. Set z to 2.58 for p = .01. A one-tailed test puts all of α in one tail, so its critical z is only 1.645."}
:::

### The temptation after the data
Read what she found, and notice how reasonable each wrong choice sounds.

:::widget decide
{"scene": "A researcher in Jaipur tests a memory app on 40 students. The result is t(38) = 1.80. She had planned a two-tailed test at .05 (critical value 2.02). She notices that a one-tailed test (critical value 1.69) would be significant.", "ask": "What should she do?", "choices": [{"label": "Report the one-tailed result as significant, since the app was expected to help.", "verdict": "harm", "outcome": "Reviewers spot the switch; the claim is withdrawn.", "why": "Changing the test after seeing the data inflates the Type I error rate. It is a form of p-hacking."}, {"label": "Report the planned two-tailed test as not significant, give the effect size and confidence interval, and note the study may have been underpowered.", "verdict": "best", "outcome": "The honest report shows a possible small effect worth testing in a larger, preregistered study.", "why": "Analyses must follow the plan. Effect sizes and CIs show what the data can and cannot say."}, {"label": "Add 10 more students and test again, repeating until it is significant.", "verdict": "harm", "outcome": "The eventual p value is meaningless.", "why": "Optional stopping inflates false positives far above 5%."}]}
:::

### Degrees of freedom and critical values
The **critical value** is the line that your statistic must pass. For t it depends on the [[degrees of freedom = the number of values still free to vary, which grows with the sample]] (df). With few people the line lies further out, because small samples wobble more. These are the values for a two-tailed test at .05.

{compare}
| df | Critical t |
|---|---|
| 2 | 4.30 |
| 5 | 2.57 |
| 8 | 2.31 |
| 10 | 2.23 |
| 20 | 2.09 |
| 30 | 2.04 |
| 60 | 2.00 |

With endless df the line is 1.96, the same as for z.

:::recall
1. Define the p value in one sentence. || The probability of results at least as extreme as those observed if the null hypothesis were true.
2. What is a Type I error and its probability? || Rejecting a true null (false positive); probability α.
3. What is power, and its conventional target? || The probability of rejecting a false null (1 − β); usually at least .80.
4. Name five things that increase power. || Larger n, larger effect, larger α, a one-tailed test in the right direction, less error variance (reliable measures, within-subjects designs).
5. Critical z for a two-tailed and a one-tailed test at α = .05? || 1.96 and 1.645.
:::

:::mcq
Q: A drug that does not work is declared effective. This is a:
- Type II error
- *Type I error
- Correct decision
- Power failure
> The null was true, since the drug does not work, and it was rejected: a Type I error. A Type II error would be missing a drug that works. It is not a correct decision, since the claim is wrong. Power is about finding real effects, and here there is none.

Q: p = .03 means:
- *If H0 were true, results this extreme would occur about 3% of the time
- There is only a 3% chance that the null hypothesis is actually true
- There is a 97% chance that the same result will replicate in a new study
- The effect is large enough to matter in practice
> p starts from H0 and says how often such extreme results would then appear. It is not the chance that the null hypothesis is true. It does not say how likely the result is to replicate. It says nothing about whether the effect is large.

Q: Moving α from .05 to .01, with all else the same, will:
- Increase power, because the test becomes stricter
- Change Type I errors but have no effect on Type II errors
- Increase the rate of Type I errors
- *Decrease power and increase the Type II error rate
> A stricter line lets fewer effects through, so power falls and Type II errors rise. Power does not increase when the test becomes stricter. Type II errors are affected, not only Type I errors. Type I errors become fewer, not more.
:::

## 2.4 Correlation [core][beginner]
Do students who study more get higher marks? You are not comparing groups now. You want to know whether two things **go together**. A **correlation coefficient** says it in one number, from −1 to +1.

### Direction and strength
The **sign** gives the direction. Plus: when one goes up, the other goes up, such as study hours and marks. Minus: when one goes up, the other goes down, such as lost sleep and attention.

The **size** gives the strength. At 1 or −1 all the dots of a scatter plot lie on one straight line. Near 0 they form a cloud. So −.80 is a **strong** relation, stronger than +.30. A minus sign never means "weak".

**Jacob Cohen** gave rough labels: .10 is small, .30 medium, .50 large.

### Pearson's r: the idea
**Karl Pearson**'s **r** is for two variables that are both interval or ratio. The idea is simple. Turn each person's two scores into z scores. If people who are above the mean on one are also above it on the other, the products are positive and r is high. **r is the average product of the paired z scores.**

For work by hand there is a longer formula that uses raw scores:

r = [nΣXY − (ΣX)(ΣY)] ÷ √{[nΣX² − (ΣX)²] × [nΣY² − (ΣY)²]}

It looks frightening, but it needs only five sums.

:::widget worked
{"title": "Pearson's r by hand", "steps": [{"q": "Five students in Indore report weekly study hours (X) and test marks (Y): (2, 50), (4, 60), (5, 70), (6, 65), (8, 85). Find ΣX, ΣY, ΣXY, ΣX² and ΣY².", "a": "ΣX = 25; ΣY = 330; ΣXY = 100 + 240 + 350 + 390 + 680 = 1,760; ΣX² = 4 + 16 + 25 + 36 + 64 = 145; ΣY² = 2,500 + 3,600 + 4,900 + 4,225 + 7,225 = 22,450."}, {"q": "Compute the numerator, nΣXY − (ΣX)(ΣY).", "a": "5 × 1,760 − 25 × 330 = 8,800 − 8,250 = 550."}, {"q": "Compute the two bracket terms in the denominator.", "a": "nΣX² − (ΣX)² = 725 − 625 = 100. nΣY² − (ΣY)² = 112,250 − 108,900 = 3,350."}, {"q": "Compute r.", "a": "r = 550 ÷ √(100 × 3,350) = 550 ÷ √335,000 = 550 ÷ 578.8 = .95."}, {"q": "Is it significant, and how much variance is shared? (Critical r for df = n − 2 = 3, two-tailed .05, is .878.)", "a": ".95 is above .878, so it is significant at .05. r² = .90: 90% of the variance in marks is shared with study hours in this tiny sample. (Five people is far too few for real research.)"}], "yourTurn": [{"q": "If r = .40 between sleep quality and mood in 200 students, what proportion of variance in mood is shared with sleep quality? Does r = .40 mean 40% of mood is explained?", "a": "r² = .16, so 16% shared variance. No: r itself is not a percentage. And shared variance is not proof that sleep causes mood."}]}
:::

### How much is shared: r squared
Square r and you have the **coefficient of determination**: the share of variance that the two variables have in common.

:::widget guess
{"prompt": "Study hours and exam marks correlate at r of 0.6. What percentage of the variation in marks is shared with study hours?", "min": 0, "max": 100, "step": 1, "unit": "percent", "answer": [34, 38], "reveal": "36 percent. Square r to get the coefficient of determination: 0.6 times 0.6 is 0.36. So 64 percent of the variation in marks goes with other things. A correlation that sounds strong explains less than people expect.", "clinician": "This is why an r of .30 between a risk factor and an outcome, which sounds modest, explains only 9 percent of the variance, and yet can matter a great deal across a whole population."}
:::

The rest, 1 − r², is the **coefficient of non-determination**. Its square root is the **coefficient of alienation**, k = √(1 − r²).

Is r itself significant? Test it with **df = n − 2**. With 500 people even an r of .10 is significant, and it shares only 1% of the variance. So look at the size as well as at p.

### Correlation is not causation
You have met the two reasons. Perhaps B causes A, and not A causes B. Or a third thing causes both. Children with bigger feet read better. No one should pull their toes. Older children have bigger feet and also read better.

What a correlation gives you is a prediction and a question. To answer the question, you need a [[design that can show a cause -> research-methods/2.3]].

### What fools r
r sees only **straight lines**. Look at the scatter plot before you trust it.

:::widget curve
{"kind": "inverted-u", "title": "A strong relation that r misses", "caption": "Arousal and performance follow an inverted U: performance rises, peaks, then falls. Pearson's r for data like this can be near zero even though the relation is strong. Always plot first; use eta for curved relations."}
:::

- **Curved relations**: use **eta**, the correlation ratio, in place of r.
- **Restriction of range**: among selected people, all alike in ability, r shrinks.
- **Outliers**: one odd person can create a correlation or destroy it.
- **Mixed groups**: two groups with different averages can fake a relation, or hide one.
- **Unreliable measures**: noise makes r smaller. This is called [[attenuation = a correlation looking weaker than it is because the measures are unreliable]].

### Spearman's rho: for ranks
Two judges rank six trainees. Ranks are ordinal, so Pearson's r is not the right tool. **Charles Spearman**'s **rho (ρ)** compares the ranks. It also helps when scores are skewed or have outliers: turn them into ranks first.

**ρ = 1 − 6Σd² ÷ [n(n² − 1)]**

Here d is the difference between a person's two ranks. If both judges agree fully, every d is 0 and rho is 1. When two people tie, both get the average of the places they share.

:::widget worked
{"title": "Spearman's rho by hand", "steps": [{"q": "Two interviewers at a Hyderabad clinic score six trainees: Interviewer A: 85, 70, 90, 60, 75, 80. Interviewer B: 78, 65, 88, 70, 60, 82. Rank each set (1 = highest).", "a": "A ranks: 2, 5, 1, 6, 4, 3. B ranks: 3, 5, 1, 4, 6, 2."}, {"q": "Find each d (A rank − B rank) and Σd².", "a": "d = −1, 0, 0, 2, −2, 1. d² = 1, 0, 0, 4, 4, 1. Σd² = 10."}, {"q": "Compute rho.", "a": "ρ = 1 − (6 × 10) ÷ [6 × (36 − 1)] = 1 − 60 ÷ 210 = 1 − .286 = .71."}, {"q": "With n = 6 the two-tailed critical value at .05 is .886. Conclusion?", "a": ".71 is a strong positive agreement in this sample, but it does not reach significance with only six trainees. Small n, low power."}]}
:::

### The special correlations: what kind of variable?
Everything depends on what your two variables are. A variable with only two values is a **dichotomy**. There are two sorts.

- A **true** dichotomy is really two kinds: alive or dead, item right or wrong.
- An **artificial** dichotomy was cut out of something continuous: pass or fail, made from marks.

:::widget flow
{"title": "Choosing a correlation coefficient", "layout": "tree", "nodes": [{"id": "q", "label": "What are the two variables?", "detail": "Start here"}, {"id": "cc", "label": "Both continuous", "detail": "", "parent": "q"}, {"id": "rk", "label": "Both ranks or ordinal", "detail": "", "parent": "q"}, {"id": "dc", "label": "One dichotomy, one continuous", "detail": "", "parent": "q"}, {"id": "dd", "label": "Both dichotomies", "detail": "", "parent": "q"}, {"id": "pr", "label": "Pearson r", "detail": "Linear relation", "parent": "cc"}, {"id": "eta", "label": "Eta", "detail": "Curved relation", "parent": "cc"}, {"id": "sp", "label": "Spearman rho or Kendall tau", "detail": "Tau for small samples with ties", "parent": "rk"}, {"id": "pb", "label": "Point-biserial", "detail": "True dichotomy", "parent": "dc"}, {"id": "bs", "label": "Biserial", "detail": "Artificial dichotomy", "parent": "dc"}, {"id": "phi", "label": "Phi", "detail": "Both true", "parent": "dd"}, {"id": "tet", "label": "Tetrachoric", "detail": "Both artificial", "parent": "dd"}]}
:::

:::mnemonic Biserial or point-biserial?
**Point** = a real, natural point split (male or female, alive or dead). **Biserial** = a "made" split of something that is really continuous (pass or fail). Same logic for **phi** (both real) versus **tetrachoric** (both made).
:::

### The special correlations: the list
{rows}
| Coefficient | For which variables | Example |
|---|---|---|
| **Kendall's tau** | Two sets of ranks, few people or many ties | Two judges, six essays |
| **Point-biserial** | True dichotomy and continuous | Item right or wrong, and total score |
| **Biserial** | Artificial dichotomy and continuous | Pass or fail, and IQ |
| **Phi** | Two true dichotomies | Gender, and smoker or not |
| **Tetrachoric** | Two artificial dichotomies | Above or below the median on two tests |
| **Contingency coefficient (C)** | Two sets of names | Religion and preferred therapy |
| **Eta** | A curved relation | Arousal and performance |

:::widget sort
{"prompt": "Which correlation coefficient fits each pair?", "buckets": ["Point-biserial", "Biserial", "Phi", "Spearman or Kendall"], "items": [{"text": "Gender (male, female) and score on a stigma scale", "bucket": 0}, {"text": "Passed or failed the entrance (from marks) and hours of preparation", "bucket": 1, "why": "Pass or fail is an artificial split of continuous marks."}, {"text": "Gender and whether the person has ever used counselling (yes or no)", "bucket": 2}, {"text": "Ranks given by two coaches to 8 cricketers", "bucket": 3}, {"text": "Item answered right or wrong and total test score (item analysis)", "bucket": 0, "why": "Right or wrong is a true dichotomy at the item level, so item-total correlations are point-biserial."}, {"text": "Class rank and rank in a debate competition", "bucket": 3}]}
:::

### Taking a third variable out
Social media and anxiety go together. But lonely students use more social media **and** are more anxious. What is left when loneliness is held constant?

- **Partial correlation** (r12.3) takes variable 3 out of **both** 1 and 2.
- **Part (semi-partial) correlation** takes it out of only **one** of them.
- **Multiple correlation (R)** links one variable with the best combination of several others.

r12.3 = (r12 − r13 × r23) ÷ √[(1 − r13²)(1 − r23²)]

:::widget worked
{"title": "A partial correlation", "steps": [{"q": "In 300 students: social-media hours and anxiety r12 = .50; social-media hours and loneliness r13 = .60; anxiety and loneliness r23 = .70. Does social media relate to anxiety once loneliness is held constant?", "a": "Use r12.3 = (r12 − r13 × r23) ÷ √[(1 − r13²)(1 − r23²)]."}, {"q": "Numerator.", "a": ".50 − (.60 × .70) = .50 − .42 = .08."}, {"q": "Denominator.", "a": "√[(1 − .36)(1 − .49)] = √(.64 × .51) = √.3264 = .571."}, {"q": "Result and meaning.", "a": "r12.3 = .08 ÷ .571 = .14. Most of the link between social media and anxiety runs together with loneliness. Holding loneliness constant leaves only a small relation."}]}
:::

:::recall
1. What does r² tell you? || The proportion of variance the two variables share.
2. Write the formula for Spearman's rho. || ρ = 1 − 6Σd² ÷ [n(n² − 1)].
3. Point-biserial versus biserial. || Point-biserial: one true dichotomy. Biserial: one artificial dichotomy of a continuous variable.
4. Which correlation for two true dichotomies? Two artificial ones? || Phi; tetrachoric.
5. Name four things that distort Pearson's r. || Non-linearity, restriction of range, outliers, combining different groups (also unreliable measures).
6. Partial versus part correlation. || Partial removes the third variable from both variables; part removes it from only one.
:::

:::mcq
Q: The correlation between an IQ test and job performance is computed only among employees who were hired because of high IQ. The r will probably be:
- Inflated by restriction of range
- *Lowered by restriction of range
- Unchanged
- Exactly zero
> Everyone who was hired has a high IQ, so there is little difference left to go together with performance: r is lowered by restriction of range. It is not inflated by it. It would stay unchanged only if the range were the same. Exactly zero is unlikely, since some differences remain.

Q: r = −.80 between hours of sleep loss and attention score means:
- *A strong relation: more sleep loss, lower attention
- A weak relation, because the sign is negative
- 80% of the variation in attention scores is caused by sleep loss
- No relation, since negative values mean none
> The size .80 is strong, and the minus sign means that more loss goes with less attention. The sign does not make it weak. It does not say that 80% is caused by sleep loss: the shared variance is .64, and correlation is not cause. A negative value is a relation, not the lack of one.

Q: To correlate two variables that were each split at the median into high and low, use:
- Phi
- Point-biserial
- *Tetrachoric
- Kendall's tau
> Both variables were cut in two at the median, so both are artificial dichotomies: tetrachoric. Phi is for two true dichotomies. Point-biserial needs one true dichotomy and one continuous variable. Kendall's tau is for ranks.

Q: Arousal and performance show an inverted-U relation. Pearson's r is likely to be:
- Close to +1, because the relation is strong
- Close to −1, because performance falls at the end
- *Close to zero, despite a strong relation
- Undefined
> r looks for a straight line. In an inverted U the rise and the fall cancel, so r is close to zero. It is not close to +1, although the relation is strong. It is not close to −1, since performance falls only in the second half. It is not undefined, because it can be computed.
:::

## 2.5 t-tests [core][beginner]
You want to compare **two means**: therapy and waiting list, before and after. For this you use a **t-test**. It asks one question: is the difference large, compared with the wobble you must expect?

### The idea in one line
**t = the difference you found ÷ the standard error of that difference**

If the groups differ by 6 points, and such differences wobble by about 2 points, t is 3. Your result lies three wobbles away from "no difference". That is far.

Why t and not z? z needs the SD of the whole population, and you hardly ever know it. You use the SD of your sample, and that is a guess too. The t distribution has wider tails to allow for this. The statistician **William Gosset** worked it out in a brewery, and published it under the name "Student".

### Which of the three?
Are you comparing with a known number, with other people, or with the same people?

:::widget flow
{"title": "Which t-test?", "layout": "tree", "nodes": [{"id": "q", "label": "Comparing means", "detail": "Two means, or one mean against a value"}, {"id": "one", "label": "One sample against a known value", "detail": "One-sample t, df n − 1", "parent": "q"}, {"id": "two", "label": "Two sets of scores", "detail": "", "parent": "q"}, {"id": "ind", "label": "Different people", "detail": "Independent t, df n1 + n2 − 2; check Levene", "parent": "two"}, {"id": "rel", "label": "Same or matched people", "detail": "Paired t, df n − 1 pairs", "parent": "two"}]}
:::

- **One-sample t**: do these patients differ from an IQ of 100? df = n − 1.
- **Independent-samples t**: two separate groups. df = n1 + n2 − 2.
- **Paired (dependent) t**: the same people twice, or matched pairs such as twins or couples. df = number of pairs − 1.

### What the test takes for granted
1. The scores are interval or ratio.
2. The scores are independent. Nobody's score depends on another person's.
3. The population is roughly normal. With a fair number of people, t forgives a good deal here.
4. For two groups: the variances are similar. This is called **homogeneity of variance**.

**Levene's test** checks the fourth point. If it is significant, the variances differ. Then use **Welch's t**, which corrects the df. SPSS prints both versions, one row below the other.

### Two separate groups, by hand
First put the spread of both groups together. This is the **pooled variance**: (SS1 + SS2) ÷ (n1 + n2 − 2). From it comes the standard error of the difference: √[pooled variance × (1/n1 + 1/n2)]. Then divide the difference of the means by it.

:::widget worked
{"title": "Independent-samples t by hand", "steps": [{"q": "Ten students are randomly assigned: five learn a word list with a memory technique (recall 14, 12, 16, 15, 13) and five without (10, 11, 9, 13, 12). Find both means.", "a": "Technique: ΣX = 70, M1 = 14. Control: ΣX = 55, M2 = 11."}, {"q": "Find each group's sum of squares.", "a": "Technique deviations: 0, −2, 2, 1, −1; SS1 = 0 + 4 + 4 + 1 + 1 = 10. Control deviations: −1, 0, −2, 2, 1; SS2 = 1 + 0 + 4 + 4 + 1 = 10."}, {"q": "Pooled variance and the standard error of the difference.", "a": "s²pooled = (10 + 10) ÷ (5 + 5 − 2) = 20 ÷ 8 = 2.5. SE = √[2.5 × (1/5 + 1/5)] = √(2.5 × 0.4) = √1 = 1.0."}, {"q": "Compute t and the df.", "a": "t = (14 − 11) ÷ 1.0 = 3.0; df = 8."}, {"q": "Decide, and give the effect size. (Critical t for df 8, two-tailed .05, is 2.31.)", "a": "3.0 is beyond 2.31, so reject H0: the technique group recalled significantly more. Cohen's d = (M1 − M2) ÷ s pooled = 3 ÷ √2.5 = 3 ÷ 1.58 = 1.90, a very large effect. APA: t(8) = 3.00, p = .017, d = 1.90."}]}
:::

### How big is it? Cohen's d
t tells you that the difference is probably real. **Cohen's d** tells you how large it is, in SDs:

**d = (M1 − M2) ÷ pooled SD**

About 0.2 is small, 0.5 medium, 0.8 large. More on this in [[effect size and power -> statistics/3.4]]. Always report both t and d.

### The same people twice, by hand
Here you need no groups at all. Work out each person's **difference**, D, and test whether the average difference is far from zero.

**t = mean of D ÷ (SD of D ÷ √n)**

:::widget worked
{"title": "Paired t by hand", "steps": [{"q": "Six clients at a Bengaluru clinic rate anxiety before and after four sessions of relaxation training. Before: 20, 18, 25, 22, 17, 24. After: 15, 16, 19, 20, 14, 18. Find each difference (before − after).", "a": "D = 5, 2, 6, 2, 3, 6. ΣD = 24; MD = 4."}, {"q": "Find the SD of the differences.", "a": "Deviations from 4: 1, −2, 2, −2, −1, 2. Squares: 1, 4, 4, 4, 1, 4; SS = 18. sD = √(18 ÷ 5) = √3.6 = 1.90."}, {"q": "Standard error and t.", "a": "SE = 1.90 ÷ √6 = 1.90 ÷ 2.45 = 0.775. t = 4 ÷ 0.775 = 5.16, df = 5."}, {"q": "Decide. (Critical t for df 5, two-tailed .05, is 2.57.)", "a": "5.16 exceeds 2.57: anxiety fell significantly. But with no control group, history, regression and expectancy could explain the drop: a significant paired t is not proof the training caused it."}], "yourTurn": [{"q": "Why would analysing the before and after scores above with an independent t be wrong, and what would happen to the result?", "a": "The scores are not independent: the same people give both. The independent test leaves the large person-to-person differences in the error term, inflating the SE and usually shrinking t. The paired test removes them by working with differences."}]}
:::

The paired test is stronger for a good reason. Ravi is always more anxious than Sunita, before and after. This lasting difference between people drops out when each is compared with himself, and the noise goes with it.

### A warning about before and after
A significant paired t says that the scores changed. It does **not** say that your treatment changed them. Time, hope and [[regression towards the mean -> research-methods/2.4]] do it too. For that you need a control group.

:::recall
1. Name the three kinds of t-test and the df for each. || One-sample (n − 1), independent (n1 + n2 − 2), paired (n − 1, where n is the number of pairs).
2. What does Levene's test check, and what if it is significant? || Equality of variances; if significant, use Welch's t (the 'equal variances not assumed' row).
3. Why is the paired t more powerful than the independent t for the same people? || It removes individual differences from the error term.
4. Give the formula for Cohen's d for two independent groups. || d = (M1 − M2) ÷ pooled SD.
:::

:::mcq
Q: The scores of 20 husbands are compared with those of their own wives. The right test is:
- Independent-samples t
- *Paired t
- One-sample t
- Chi-square
> Each husband belongs to one wife, so the scores come in pairs: paired t. The independent-samples t would need two unrelated groups. The one-sample t compares one group with a known number. Chi-square is for counts, not for scores.

Q: An independent t-test with groups of 15 and 17 has df of:
- 32
- 31
- 16
- *30
> df = 15 + 17 − 2 = 30. The answer 32 forgets to subtract. The answer 31 subtracts only one. The answer 16 looks at one group alone.

Q: Levene's test gives p = .01. You should:
- Switch to the paired t-test instead
- *Read the 'equal variances not assumed' (Welch) row
- Abandon the analysis and collect a new, larger sample
- Use a one-tailed test
> A p of .01 says that the variances differ, so read the 'equal variances not assumed' (Welch) row. The paired t-test is for the same people, which has not changed. There is no need to abandon the analysis. A one-tailed test has nothing to do with variances.
:::

## 2.6 Chi-square [core][beginner]
So far you had scores. Often you have only **counts**: how many women asked for help, how many men. You cannot take the mean of "yes". For counts in categories you use **chi-square (χ²)**, said "kai square".

### Observed against expected
Sixty students choose a kind of counselling. If they had no favourite, you would expect 20 for each of the three. You find 30, 18 and 12. Is that too far from 20, 20, 20?

Chi-square adds up the surprise in each cell:

**χ² = Σ[(O − E)² ÷ E]**

O is what you **observed**, E is what you would **expect** if nothing were going on. The gap is squared, so minus signs disappear. It is divided by E, because a gap of 10 is a lot when you expected 5 and little when you expected 500.

:::widget worked
{"title": "Chi-square goodness of fit", "steps": [{"q": "Sixty students choose a counselling format: in person 30, online 18, group 12. Test whether the three are equally preferred. What are the expected frequencies?", "a": "If equally preferred, E = 60 ÷ 3 = 20 for each."}, {"q": "Compute χ².", "a": "(30 − 20)² ÷ 20 + (18 − 20)² ÷ 20 + (12 − 20)² ÷ 20 = 100/20 + 4/20 + 64/20 = 5 + 0.2 + 3.2 = 8.4."}, {"q": "df and decision. (Critical χ² for df 2 at .05 is 5.99.)", "a": "df = 3 − 1 = 2. 8.4 exceeds 5.99: preferences are not equal; in-person sessions are preferred."}]}
:::

### One variable: goodness of fit
This was a **goodness of fit** test: one variable, and an expected pattern. The pattern need not be equal shares. It can come from a theory or from a census. **df = number of categories − 1.**

If you know two of three counts and the total, you know the third. So only two are free.

### Two variables: test of independence
Is asking for help related to gender? Now you have a table with rows and columns, called a **contingency table**. The question is whether the two variables are independent.

What would you expect if gender did not matter? Women are half of the group, so half of the help-seekers should be women. As a rule:

**E = row total × column total ÷ N**

**df = (rows − 1) × (columns − 1)**

:::widget worked
{"title": "Chi-square test of independence (2 × 2)", "steps": [{"q": "Among 100 students in Guwahati: 50 women (30 sought help for distress, 20 did not) and 50 men (15 sought help, 35 did not). Find the row and column totals.", "a": "Rows: women 50, men 50. Columns: sought help 45, did not 55. N = 100."}, {"q": "Compute the four expected frequencies.", "a": "Women, sought: 50 × 45 ÷ 100 = 22.5. Women, not: 50 × 55 ÷ 100 = 27.5. Men, sought: 22.5. Men, not: 27.5."}, {"q": "Compute each (O − E)² ÷ E and sum.", "a": "(30 − 22.5)² ÷ 22.5 = 56.25 ÷ 22.5 = 2.50. (20 − 27.5)² ÷ 27.5 = 2.05. (15 − 22.5)² ÷ 22.5 = 2.50. (35 − 27.5)² ÷ 27.5 = 2.05. χ² = 9.09."}, {"q": "df, decision and effect size. (Critical χ² for df 1 at .05 is 3.84.)", "a": "df = (2 − 1)(2 − 1) = 1. 9.09 exceeds 3.84: help-seeking is related to gender. Effect size phi = √(χ² ÷ N) = √(9.09 ÷ 100) = .30, a medium association. APA: χ²(1, N = 100) = 9.09, p = .003, φ = .30."}], "yourTurn": [{"q": "In a 3 × 4 table, what are the df? And what effect size would you report instead of phi?", "a": "df = (3 − 1)(4 − 1) = 6. For tables bigger than 2 × 2, report Cramér's V = √[χ² ÷ (N × (k − 1))], where k is the smaller of the number of rows and columns."}]}
:::

### How strong is the link?
χ² grows with the number of people, so it does not tell you the strength. For a 2 × 2 table report **phi = √(χ² ÷ N)**. About .10 is small, .30 medium and .50 large. For bigger tables use **Cramér's V**.

Chi-square also does not say **where** the difference lies. Look at the cells. Which count is furthest from its expected one?

### Rules you must not break
- Each person is counted **once**, in one cell only.
- Use **counts**, never percentages or means.
- The **expected** counts should be at least 5 in most cells. A common rule: none below 1, and no more than a fifth of them below 5.

What if they are smaller? Join categories that belong together, or use **Fisher's exact test** for a small 2 × 2 table. The older **Yates' correction** for such tables is now thought to be too strict.

### The same people twice
Thirty students say yes or no before a talk, and again after it. Every student is now in the table twice, so ordinary chi-square is wrong. Use **McNemar's test**. It looks only at those who **changed** their answer.

:::widget flow
{"title": "Which chi-square?", "layout": "tree", "nodes": [{"id": "q", "label": "Counts in categories", "detail": "Nominal data"}, {"id": "one", "label": "One variable", "detail": "Goodness of fit, df k − 1", "parent": "q"}, {"id": "two", "label": "Two variables", "detail": "", "parent": "q"}, {"id": "ind", "label": "Independent people", "detail": "Test of independence, df (r − 1)(c − 1); Fisher's exact test if expected counts are small", "parent": "two"}, {"id": "rel", "label": "Same people twice", "detail": "McNemar test", "parent": "two"}]}
:::

:::recall
1. Give the chi-square formula. || χ² = Σ[(O − E)² ÷ E].
2. How do you compute an expected frequency in a contingency table? || Row total × column total ÷ N.
3. df for a goodness-of-fit test and for a test of independence? || k − 1; (rows − 1)(columns − 1).
4. What is the usual rule about expected frequencies? || They should be at least 5 in most cells; otherwise combine categories or use Fisher's exact test.
5. Which test for before-after yes/no data on the same people? || McNemar's test.
:::

:::mcq
Q: Chi-square is the right test when the data are:
- Means of two groups
- Ranks of two judges
- *Frequencies in categories
- Paired difference scores of the same people
> It compares observed counts with expected counts, so the data must be frequencies in categories. Means of two groups call for a t-test. Ranks of two judges call for Spearman's rho. Paired difference scores call for a paired t-test.

Q: A 2 × 3 contingency table has df of:
- *2
- 6
- 5
- 1
> (2 − 1) × (3 − 1) = 2. The answer 6 counts the cells. The answer 5 is the number of cells minus one. The answer 1 belongs to a 2 × 2 table.

Q: In a 2 × 2 table, row 1 total = 40, column 1 total = 30, N = 120. The expected frequency for cell (1, 1) is:
- 30
- 12
- 40
- *10
> E = 40 × 30 ÷ 120 = 10. The answer 30 is only the column total. The answer 40 is only the row total. The answer 12 comes from a wrong division.
:::

## 2.7 Level check · Beginner [core][beginner]
Twelve or more right out of fifteen (80%) opens the Advanced level. A calculator is allowed.

:::mcq
Q: A score of 58 on a test with M = 50, SD = 4 has a z score of:
- 0.5
- 1
- 8
- *2
> The score lies 8 points above the mean, and one SD is 4 points, so z = 2. The answer 0.5 divides the wrong way round. The answer 1 would be a score of 54. The answer 8 is the distance in points, not in SDs.

Q: A z score of −1 is at about which percentile?
- 34th
- 2nd
- *16th
- 50th
> Below the mean, take the area from 50: 50 − 34 = 16. The 34th is the area between the mean and z itself. The 2nd belongs to z = −2. The 50th is the mean.

Q: A sten scale has a mean and SD of:
- 5 and 2
- 50 and 10
- 100 and 15
- *5.5 and 2
> Sten has a mean of 5.5 and an SD of 2, since the middle of 1 to 10 is 5.5. A mean of 5 and an SD of 2 belong to stanines. 50 and 10 belong to T scores. 100 and 15 belong to the deviation IQ.

Q: The 95% confidence interval for a mean of 40 with SE = 2 is about:
- 38.0 to 42.0
- 34.1 to 45.9
- 39 to 41
- *36.1 to 43.9
> 40 ± 1.96 × 2 = 40 ± 3.92, so 36.1 to 43.9. The interval 38 to 42 uses one SE. The interval 34.1 to 45.9 uses about three SE. The interval 39 to 41 uses half an SE.

Q: Failing to detect a real effect is a:
- *Type II error
- Type I error
- Sampling bias
- Correct decision
> A real effect was missed, which is a Type II error. A Type I error would be a false alarm. Sampling bias is a fault in choosing people. It is not a correct decision, since the effect exists.

Q: Power equals:
- α
- *1 − β
- β
- 1 − α
> Power is the chance of finding a real effect: 1 − β. α is the risk of a false alarm. β is the risk of a miss. 1 − α is the chance of rightly keeping a true null.

Q: Which would most increase power?
- Lowering α to .001
- Using a less reliable measure
- *Increasing the sample size
- Switching to a two-tailed test
> More people make the standard error smaller, so a real effect stands out. Lowering α to .001 makes power fall. A less reliable measure adds noise. A two-tailed test has less power than a one-tailed test in the right direction.

Q: The critical z for a one-tailed test at α = .05 is:
- *1.645
- 1.96
- 2.326
- 1.00
> The whole 5% lies at one end, so the line is at 1.645. The value 1.96 is for a two-tailed test at .05. The value 2.326 is for a one-tailed test at .01. The value 1.00 leaves about 16% beyond it.

Q: For a sample of 27 people, the df to test the significance of r are:
- *25
- 27
- 26
- 24
> For r, df = n − 2 = 25. The answer 27 is the number of people. The answer 26 is n − 1, as in a one-sample t. The answer 24 subtracts three.

Q: Two judges rank 10 essays. The best index of their agreement in order is:
- Phi
- Point-biserial
- *Spearman's rho
- Chi-square
> Both judges give ranks, so use Spearman's rho. Phi is for two true dichotomies. Point-biserial is for one dichotomy and one continuous variable. Chi-square is for counts.

Q: n = 5 pairs, Σd² = 4. Spearman's rho is:
- *.80
- .60
- .70
- .90
> ρ = 1 − (6 × 4) ÷ (5 × 24) = 1 − 24 ÷ 120 = .80. The answer .60 would need a Σd² of 8. The answer .70 would need 6. The answer .90 would need 2.

Q: Before-after scores of 12 patients on a depression scale are best compared with a:
- *Paired t-test
- Independent t-test
- Chi-square test
- Point-biserial correlation
> The same patients are measured twice, so use a paired t-test. An independent t-test needs two separate groups. A chi-square test needs counts. A point-biserial correlation needs a dichotomy.

Q: An independent t-test with 12 people in each group has df of:
- 24
- 23
- *22
- 11
> df = 12 + 12 − 2 = 22. The answer 24 forgets to subtract. The answer 23 subtracts only one. The answer 11 is for one group, or for 12 pairs.

Q: In a chi-square test, an expected frequency is computed as:
- (O − E)² ÷ E
- Row total ÷ column total
- *Row total × column total ÷ N
- N ÷ number of cells, in every case
> If the variables are independent, a cell should hold row total × column total ÷ N. The expression (O − E)² ÷ E is the surprise in one cell. Row total ÷ column total has no meaning here. N ÷ number of cells is right only when all categories are expected to be equal.

Q: Correlating gender (male, female) with a continuous anxiety score needs:
- Biserial r
- *Point-biserial r
- Phi
- Tetrachoric r (two splits)
> Here gender is taken as a true dichotomy, and the score is continuous: point-biserial r. Biserial r is for an artificial dichotomy. Phi is for two true dichotomies. Tetrachoric r is for two artificial ones.
:::
`;
