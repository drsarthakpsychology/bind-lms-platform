/* Module · research-methods, Part IV (exam zone: Q&A bank, long answers and module test). Original text written for VIBHA School of Psychology. */
export const part3 = String.raw`
# Part IV · Exam zone

## 4.1 Q&A bank · Starting [core][starting]

:::qa What is the difference between a concept, a construct and a variable? Operationalise "loneliness" in three different ways. [starting]
### Short answer
A **concept** is a general idea, as in daily talk. A **construct** is that idea after a scientist has defined it with care and tied it to a theory. A **variable** is anything that takes different values, because you measure it or change it.

### The three ideas side by side
| Term | What it is | Example |
|---|---|---|
| Concept | A general idea from daily life | Being alone, feeling cut off |
| Construct | A defined, theory-linked version | Loneliness: the distressing gap between the social relationships a person wants and those they have |
| Variable | Something that varies and is measured or manipulated | Score on a loneliness scale; minutes spent with others per day |

### Three operational definitions of loneliness
1. **Self-report:** the total score on a standardised loneliness questionnaire (for example a 20-item scale with established reliability), translated and back-translated for Gujarati speakers.
2. **Behavioural:** the number of face-to-face talks of at least 5 minutes in a week. The student notes them in a diary, or answers when the phone beeps ([[experience sampling = asking people about their life at several moments of an ordinary day]]).
3. **Informant:** a hostel warden's rating of how often the student eats alone. In a lab one could also measure cortisol, a stress hormone, in the saliva after the person has been left out of a game. This is only an indirect sign.

### Why several definitions?
- Each measure captures only part of the construct and has its own biases (self-report is open to social desirability; diaries to forgetting).
- If different measures agree, you can trust the construct more. This is called **converging operations**.
- If they disagree, you have learned something too. Being alone is not the same as feeling lonely.
:::

:::qa How do you turn a broad topic into a researchable question? Walk through it with an example. [starting]
### Short answer
Go from a wide topic to **named variables in a named group of people**. Say how you expect them to be related. Then run the **FINER** test: is the question **f**easible, **i**nteresting, **n**ovel, **e**thical and **r**elevant?

### Step by step
1. **Start with a topic:** "Mobile phones and students."
2. **Read and find a gap:** many studies link night-time phone use and poor sleep in Western teenagers; few look at Indian college students living in hostels, where lights-out rules differ.
3. **Pick the variables:** phone use after 11 p.m. (IV or predictor); sleep quality (DV); perhaps hostel versus home (moderator).
4. **Pick the population:** first-year undergraduates in Pune.
5. **Write the question:** "Is phone use after 11 p.m. associated with poorer sleep quality among first-year undergraduates in Pune, and is the link stronger in hostel residents than in day scholars?"
6. **Check it against FINER:**

| Test | Question to ask | Here |
|---|---|---|
| Feasible | Can I get participants, tools, time? | Yes: colleges, a sleep questionnaire, phone screen-time logs |
| Interesting | Does it matter to anyone? | Students, wardens, counsellors |
| Novel | Does it add something? | New population and a moderator |
| Ethical | Can it be done without harm? | Yes, with consent and privacy for screen-time data |
| Relevant | Will it change practice or theory? | Could inform hostel policy and sleep education |

7. **Turn it into hypotheses:** H1: More phone use after 11 p.m. predicts poorer sleep quality. H2: The relation is stronger in hostel residents.
:::

:::qa Why does statistics test the null hypothesis rather than the research hypothesis? [starting]
### Short answer
Because only the null hypothesis is **exact**. It says that the difference is zero, so we can work out how likely our data would be if that were true. The research hypothesis says only that there is "some" difference. How much? Without a number there is nothing to calculate from.

### The logic, step by step
1. Assume H0 is true: for example, the mean recall of the 8-hour and 4-hour sleep groups is the same in the population.
2. Under that assumption, statistics tells us how often a difference as large as ours would arise **by chance** alone.
3. This probability is called p. If it is small (at or below the limit α that you chose, usually .05), the data fit badly with H0. So we **reject** H0, and this **supports** H1.
4. If p is larger, we **fail to reject** H0. We do not "accept" it: the study may have been too small.

### A link to Popper
Popper said that we can never prove a general claim, but we can try to knock a claim down. Hypothesis testing does this with the claim "nothing is happening". If the data push hard enough, it falls.

### A caution for viva
Rejecting H0 says nothing about how **large** or how **important** the effect is. It also does not rule out a fault in the design. So always report the effect size and a confidence interval, and check the threats to validity.
:::

:::qa Compare basic, applied and action research. Can one study be more than one type? [starting]
### Comparison
| Feature | Basic | Applied | Action |
|---|---|---|---|
| Aim | Build general theory | Solve a practical problem | Improve one's own practice in one setting |
| Who does it | Academic researchers | Researchers, often with practitioners | Practitioners (teachers, counsellors, nurses) |
| Generalisation | Wide | Moderate | Local; little claim to generalise |
| Design | Often controlled experiments | Field studies, trials, evaluations | Repeated cycles: plan, act, observe, reflect |
| Example | How does sleep consolidate memory? | Does a sleep-hygiene app improve marks in Delhi colleges? | A hostel warden changes lights-out rules, watches attendance, adjusts |

### Can one study be more than one type?
Yes. The three names describe what a study is **for**, and one study can serve two purposes.
- A trial of a memory app (applied) can also test a theory of spaced practice (basic).
- An action research cycle can produce findings that others later test in a controlled applied study.
- Often a real problem pushes theory forward. Much of what we know about attention began with the question why radar watchers miss signals. This is called use-inspired basic research.
:::

:::qa How do you search the literature efficiently? Show a search strategy. [starting]
### Short answer
Cut the question into its main **ideas**. List other words for each idea. Join them with AND and OR, which are called **Boolean operators**. Search in the right databases, sort what you find in three rounds (title, abstract, full text), and write down what you did.

### Step by step for "night-time phone use and sleep in Indian students"
1. **Concepts:** phone use; sleep; students; India.
2. **Synonyms:**
   - phone use: smartphone, mobile phone, screen time, social media
   - sleep: sleep quality, insomnia, sleep duration
   - students: undergraduate, college, university
3. **Combine:**
   - **OR** within a concept (widens): smartphone OR "mobile phone" OR "screen time"
   - **AND** between concepts (narrows): (phone terms) AND (sleep terms) AND (student terms) AND India
   - **NOT** to exclude (use sparingly): NOT children
   - **Truncation** (sleep*) and **phrase marks** ("sleep quality")
4. **Databases:** PsycINFO and PubMed for journals, Google Scholar for breadth, Shodhganga for Indian theses.
5. **Screen:** titles, then abstracts, then full texts, against inclusion rules (age group, country, design, years).
6. **Record:** keep the exact search words, the dates and the numbers at each stage. In a systematic review they become the PRISMA flow diagram.
7. **Follow the trail:** look through the reference lists of the best papers, and see who cited them later.
8. **Organise:** keep the sources in a reference manager such as Zotero or Mendeley. Make a table with sample, design, measures, findings and limitations.

### What the review should produce
Not one summary after another, but a **synthesis**: the studies put together into one picture. What do they agree on? Where do they clash, and could different samples or tools explain it? What is missing? That last answer is the **gap** your study fills.
:::

:::qa How do you write a problem statement that convinces a reviewer the study is worth doing? Give a model paragraph. [starting]
### Short answer
Show the reader a gap that hurts someone, and then say that your study will fill it. A reviewer should be able to answer "so what?" after one paragraph.

### What a problem statement must do
1. Name the **problem** (what is wrong or unknown).
2. Show its **size or impact** (who is affected, how much).
3. Say what is **already known** and what is **missing**.
4. State **why filling the gap matters** (for theory, practice or policy).
5. End with the **purpose** of this study.

### A model paragraph
"Exam-related distress is common among Indian undergraduates and is linked to poor sleep, dropout and, at worst, suicide. Studies of sleep and distress have mostly sampled Western students living at home, while Indian students increasingly live in hostels with different routines and pressures. It is not known whether night-time phone use relates to sleep quality and distress in the same way in hostel residents. Answering this would guide hostel wellbeing policies and sleep education. This study therefore examines the relation between phone use after 11 p.m., sleep quality and distress among first-year hostel residents in Pune."

### Common faults
| Fault | Example |
|---|---|
| Too broad | "Students face many problems" |
| No gap | Summarises studies but never says what is missing |
| Solution disguised as a problem | "There is a lack of yoga classes" (assumes the answer) |
| No population | "People use phones too much" |
:::

:::qa Explain inductive and deductive reasoning in research using the "wheel of science". [starting]
### Short answer
**Deduction** goes down, from a theory to a case you can check. **Induction** goes up, from many observations to a theory. Research needs both, one after the other, and so it turns like a wheel.

### Two directions of reasoning
| | Deductive | Inductive |
|---|---|---|
| Direction | From theory to hypothesis to observation | From observation to pattern to theory |
| Typical in | Experiments and hypothesis testing | Exploratory, qualitative and grounded theory work |
| Conclusion | Follows necessarily if premises are true | Probable, open to revision |
| Example | Attachment theory predicts insecure students will report more loneliness; test it | Interviews show students describe "not fitting in" during the first term; build a model of belonging |

### The wheel of science
Research moves in a circle:
1. **Theory** suggests hypotheses (deduction).
2. Hypotheses guide **observations**.
3. Observations show a **pattern** that holds across cases (induction). It is called an empirical generalisation.
4. The pattern supports, changes or replaces the **theory**, and the wheel turns again.

### Why both matter
With deduction alone you never find anything new. With induction alone you never test what you found. The work on [[learned helplessness]] went round several times: dogs that gave up led to a theory, the theory led to studies with people, and these changed the theory.
:::

:::qa What is the difference between a constitutive (conceptual) definition and an operational definition? Give both for "self-esteem". [starting]
### Short answer
The first says what the word **means**. The second says what you will **do** to measure it. "Constitutive" is only a formal word for the first.

### The two kinds
| Kind | What it does | Self-esteem |
|---|---|---|
| **Constitutive** | Explains the construct with other ideas | "A person's overall judgement of their own worth" |
| **Operational** | Specifies the procedure used to measure or create it | "The total score on a 10-item self-esteem scale (range 10 to 40), completed in the person's first language" |

### Why you need both
- The constitutive definition tells readers **what you mean** and where the idea sits in theory.
- The operational definition tells them **exactly what you did**, so they can replicate it and judge validity.

### A check for validity
Put the two side by side and ask whether they fit. If self-esteem means overall self-worth, a scale about confidence in studies is a poor choice. It measures one corner of the idea.
:::

:::qa Identify the independent and dependent variables in five study descriptions. [starting]
### The descriptions and answers
| Study | IV | DV |
|---|---|---|
| 1. Patients get either 6 or 12 sessions of CBT; depression is measured at the end | Number of sessions (6 or 12) | Depression score |
| 2. Students read a passage in silence, with music or with traffic noise, and answer questions | Noise condition | Comprehension score |
| 3. Researchers compare reaction times of people who slept 4, 6 or 8 hours | Hours of sleep | Reaction time |
| 4. Parents in Bihar and Kerala are compared on attitudes to girls' education | State (an attribute IV) | Attitude score |
| 5. A study tests whether job autonomy predicts burnout among nurses | Job autonomy (a predictor) | Burnout |

### A quick rule
Ask: "What is changed, chosen or used to predict?" (IV) and "What is measured as the outcome?" (DV).

### The trap
In studies 3, 4 and 5 nobody **changed** the IV. The people already slept so long, lived in that state or had that job. Such studies can show that things go together, not that one causes the other. If study 3 had made people sleep 4, 6 or 8 hours, it would be an experiment. For studies like number 5, write "predictor" and "outcome" in place of IV and DV.
:::

:::qa How do you judge whether a source is trustworthy enough to use in your literature review? [starting]
### Short answer
Ask who says it, how they know it, and what they gain if you believe it. Five checks cover this.

### Five questions
| Question | What to check |
|---|---|
| Currency | When was it published? Is there newer work that changes the picture? |
| Relevance | Does it address your population, variables and question? |
| Authority | Who wrote it, with what expertise? Was it peer reviewed? |
| Accuracy | Are methods described? Are claims supported by data? Do other studies agree? |
| Purpose | Is it trying to inform, or to sell, persuade or campaign? |

### Red flags
- Claims of cures, or very large effects from tiny samples.
- No method section, or a method too vague to repeat.
- A journal that takes a fee and promises to accept your paper within days.
- Only the authors' own earlier work is cited.
- Newspaper or social media summaries without the original study.

### What to do with weaker sources
Reports by the government or an NGO, and theses, are called [[grey literature = useful writing that was not published by a journal or a publisher]]. In India much good practical work never reaches a journal. Use it, say what kind of source it is, and lean on it less.
:::

:::qa Distinguish aims, objectives, research questions and hypotheses, with one example of each for the same study. [starting]
### Short answer
The **aim** is where you want to go. The **objectives** are the steps. The **question** is what you ask. The **hypothesis** is the answer you expect.

### Example study: peer support and exam anxiety
| Element | What it is | Example |
|---|---|---|
| Aim | The broad purpose | To examine whether peer support helps first-year students manage exam anxiety |
| Objectives | Specific, measurable tasks | (1) To measure exam anxiety before and after an 8-week peer-support group. (2) To compare change with a waiting-list group. (3) To explore participants' experiences of the group |
| Research question | The question the study answers | Does participation in a peer-support group reduce exam anxiety compared with waiting? |
| Hypothesis | A testable prediction | Students in the peer-support group will show a greater reduction in anxiety scores than waiting-list students |

### How they fit together
Each step is narrower than the one before: aim, objectives, questions, hypotheses. A qualitative objective, like number 3, has a research question and usually no hypothesis, because you do not yet know what people will say.
:::

:::qa When would you choose a cross-sectional design rather than a longitudinal one? [starting]
### Short answer
Choose a cross-sectional design when you want a **photograph**: how things are now. Choose a longitudinal design when you need the **film**: how people change, and what came first.

### Comparison
| | Cross-sectional | Longitudinal |
|---|---|---|
| Measurement | Once | Repeatedly, same people |
| Time and cost | Low | High |
| What it shows | Prevalence, differences between groups, associations at one time | Change within people, temporal order, development |
| Main weaknesses | Cannot show direction; age and cohort mixed | Attrition, practice effects, slow, costly |

### Choose cross-sectional when
- You need **prevalence** (how many students have insomnia now).
- You are **exploring** associations to justify a larger study.
- Time and budget are short (a Master's dissertation).

### Choose longitudinal when
- The question is about **change** or **development** (how attention develops from 10 to 16).
- You need **temporal order** (does loneliness come before depression, or after?).
- You want to study **predictors of outcomes** (who relapses).

### A middle path
A **panel study** asks the same people two or three times within a year. A cross-sequential design follows several age groups for a short time. Both show some change without waiting ten years.
:::

:::qa Why does replication matter, and what is the difference between direct and conceptual replication? [starting]
### Why it matters
One study can be wrong in several ways. It can be luck, called a [[Type I error = finding an effect that does not really exist]]. It can work only in one laboratory. Or the researchers may have tried many analyses and shown the best one. If others repeat it and find the same, we can start to believe it.

### Two kinds
| | Direct (close) replication | Conceptual replication |
|---|---|---|
| What changes | As little as possible: same procedure, new sample | The operations change; the hypothesis stays |
| What it tests | Is the original result reliable? | Does the idea generalise across methods? |
| Example | Repeat a memory experiment exactly in Bengaluru | Test the same theory with a different memory task and an online sample |

### Why both are needed
When a conceptual replication fails, people blame the new method, and the old finding survives untested. A direct replication checks the finding itself. When both kinds succeed, the result is real and it also holds more widely.
:::

:::qa Compare quantitative and qualitative research at a first level: aims, data, samples and results. [starting]
### Short answer
Quantitative research counts and compares. Qualitative research listens and interprets. One gives width, the other depth.

### Side by side
| Feature | Quantitative | Qualitative |
|---|---|---|
| Typical question | How many? How much? Does X cause Y? | What is it like? What does it mean? How does it happen? |
| Data | Numbers from scales, tests, counts | Words, images, observations |
| Sample | Larger; often aiming to represent a population | Smaller; chosen for rich information |
| Tools | Questionnaires, experiments, standardised tests | Interviews, focus groups, observation, documents |
| Analysis | Statistics | Coding and interpretation |
| Result | Estimates, tests of hypotheses | Themes, models, rich descriptions |
| Researcher | Kept at a distance | Part of the process; reflects on own influence |

### The same topic, two ways
- **Quantitative:** a survey of 800 students finds that 32% report high exam anxiety, and anxiety correlates with poor sleep.
- **Qualitative:** interviews with 15 students show how family expectations and comparison on social media turn exams into tests of self-worth.

The two answer different questions. Many good studies combine them.
:::

## 4.2 Q&A bank · Beginner [core][beginner]

:::qa Explain the difference between random sampling and random assignment using a two-by-two table of possible studies. [beginner]
### Short answer
**Random sampling** decides **who is in the study** and supports **external validity** (generalisation). **Random assignment** decides **who gets which condition** and supports **internal validity** (causal inference).

### The four combinations
| | Random assignment: yes | Random assignment: no |
|---|---|---|
| **Random sampling: yes** | Ideal and rare: a randomised trial in a random sample of all Delhi colleges. Causal **and** generalisable | A national survey comparing smokers and non-smokers. Generalisable description, but no causal claim |
| **Random sampling: no** | Most lab experiments with volunteer students. Causal within the sample, generalisation uncertain | Comparing two convenient classes. Neither causal nor generalisable without strong arguments |

### Why students mix them up
Both use chance, so the words blur. Ask **when** chance is used. Before the study, to decide who comes in? That is sampling. Inside the study, to decide who gets what? That is assignment. A perfect experiment on a few rich, urban volunteers is well assigned and badly sampled.
:::

:::qa A one-group pretest-posttest study shows that a mindfulness course reduced exam anxiety. List the threats to internal validity and show how adding a randomised control group deals with each. [beginner]
### The design and its weakness
O X O: measure anxiety, run the course, measure again. Any change could come from things other than the course.

### Threat by threat
| Threat | How it could explain the drop | Does a randomised control group (R O X O / R O O) fix it? |
|---|---|---|
| History | Exams were postponed during the course | Yes: the control group experiences the same event |
| Maturation | Students settle into college over the term | Yes: both groups mature equally |
| Testing | Filling the anxiety scale twice lowers scores | Yes: both groups are tested twice |
| Instrumentation | A different, softer scale was used at post-test | Yes, if the same instrument is used for both groups (and it should be) |
| Statistical regression | Only very anxious students joined | Yes: both groups regress equally, since they come from the same pool |
| Selection | Cannot arise with a single group | Yes: chance makes the two groups equal on average |
| Attrition | The most anxious dropped out | Partly: compare drop-out rates and use intention-to-treat analysis |
| Expectancy and demand | Students expect to feel better | Only if the other group also gets something believable, such as a study-skills class of equal length, and raters do not know the group |

### The key lesson
A control group takes care of everything that happens to **both** groups. It cannot help with what happens to only **one** of them: more people leaving, more hope, or the treatment leaking across. Those need their own protection.
:::

:::qa How many orders are needed to counterbalance four conditions, and what are the options? [beginner]
### Short answer
All possible orders of four conditions are **24**. Usually a balanced Latin square with only 4 orders is enough.

### Complete counterbalancing
With k conditions, the number of possible orders is k! ("k factorial"): multiply k by every whole number below it.
1. For k = 3: 3 × 2 × 1 = 6 orders.
2. For k = 4: 4 × 3 × 2 × 1 = **24 orders**, so you need participants in multiples of 24.
3. For k = 5: 120 orders: impractical.

### Partial counterbalancing
- **Latin square:** k orders in which each condition appears **once in each position**. For four conditions A, B, C, D:

| Order | 1st | 2nd | 3rd | 4th |
|---|---|---|---|---|
| 1 | A | B | D | C |
| 2 | B | C | A | D |
| 3 | C | D | B | A |
| 4 | D | A | C | B |

Check it: every letter stands once in each column. This square is also **balanced**. Every condition comes **immediately before** every other one exactly once (A before B, B before D, and so on). So simple carry-over is spread evenly too.
- **Randomised orders:** each person gets a random order; works with large samples.
- **ABBA (reverse) counterbalancing:** for two conditions within each person; it balances **linear** practice effects only.

### When counterbalancing fails
Sometimes A changes B, but B does not change A. A drug taken in the first session may still be in the body when the placebo comes. This is **asymmetric** carry-over, and no order can balance it. Use different people for each condition, or leave a long [[wash-out period = a gap without treatment, so that the first effect can fade]].
:::

:::qa Design a single-case study to test whether a token system reduces classroom tantrums in a 7-year-old. How will you analyse it? [beginner]
### Step by step
1. **Define the behaviour operationally:** a tantrum is crying, shouting or throwing objects lasting at least 10 seconds; count each episode.
2. **Measure reliably:** the teacher counts tantrums each school day. On some days a second person counts too, to see whether they agree (aim for a [[kappa = agreement between two raters, with chance agreement taken away]] of about .80).
3. **Baseline (A):** record daily for at least 5 school days, until the data are **stable** (no clear trend down).
4. **Choose the design:** tantrums can safely return briefly, so an **ABAB** design is acceptable; if the school objects to withdrawal, use a **multiple baseline across settings** (classroom, then lunch, then the school bus).
5. **Intervention (B):** tokens for each tantrum-free period, exchanged for a chosen reward.
6. **Withdrawal (A) and reinstatement (B).**

### Visual analysis
| Feature | What to look for |
|---|---|
| Level | Average tantrums per day drops in B phases |
| Trend | No downward trend already present in baseline |
| Variability | Data become steadier in B |
| Immediacy | Change soon after each phase change |
| Overlap | Few B-phase points as high as any A-phase point |
| Consistency | The same pattern in both AB pairs |

### What makes the conclusion convincing
The behaviour changes **each time** the phase changes, and only then. Once could be luck. When it happens again and again in the same child, luck becomes a poor explanation.
:::

:::qa A college has 2,000 students. How many do you need for a survey estimating a percentage within plus or minus 5 points? Show the working, including the finite population correction. [beginner]
### Short answer
About **322** completed answers, so invite about **460** students if 7 in 10 usually reply.

### Step 1: as if the population had no end
n0 = z² × p × (1 − p) ÷ e²
- z = 1.96 for 95% confidence
- p = 0.5 (the most cautious guess, which gives the largest n)
- e = 0.05 (plus or minus 5 points)

n0 = 3.8416 × 0.25 ÷ 0.0025 = 0.9604 ÷ 0.0025 = **384**

### Step 2: the finite population correction
Asking 384 out of 2,000 is already a good part of the college, so you need a little less:
n = n0 ÷ [1 + (n0 − 1) ÷ N] = 384 ÷ [1 + 383 ÷ 2,000] = 384 ÷ 1.1915 = **about 322**

### Step 3: allow for non-response
If you expect a 70% response rate: 322 ÷ 0.70 = **about 460 invitations**.

### Step 4: check the sampling method
The formula is right only for **simple random sampling**. If you take whole classes, multiply by the **design effect**, because classmates resemble each other. And if your list leaves out all hostel students, no formula can save you.
:::

:::qa Explain the difference between reliability and validity using the target analogy, and list what you check before choosing a scale for your study. [beginner]
### The target analogy
| Pattern of shots | Reliability | Validity |
|---|---|---|
| Tight cluster on the bullseye | High | High |
| Tight cluster off-centre | High | Low (consistently wrong) |
| Scattered around the bullseye | Low | Low (on average near, but no single shot trustworthy) |
| Scattered everywhere | Low | Low |

The bullseye is the truth, and each shot is one measurement. Without a tight cluster you can never rely on a single shot. So reliability sets the limit for validity.

### Before choosing a scale, check
1. **Construct fit:** does its definition match yours?
2. **Reliability:** internal consistency (α about .70 or more for research), test-retest if the trait is stable.
3. **Validity evidence:** content, criterion (does it predict what it should?), construct (convergent and discriminant correlations, factor structure).
4. **Norms and population:** was it tested on people like yours, in age, language and culture? A cut-off from another country may not fit.
5. **Language:** is there a validated translation (Hindi, Tamil, Marathi), or will you need to adapt it?
6. **Practicality:** length, scoring, cost, licence.
7. **Response format:** suitable literacy level and response scale.
:::

:::qa Compare matching and random assignment as ways of making groups equivalent. When is matching useful? [beginner]
### Short answer
Random assignment lets **chance** make the groups alike, in everything. Matching makes them alike **by hand**, in a few things. With few people, combine the two.

### Comparison
| | Random assignment | Matching |
|---|---|---|
| How | Chance decides each person's group | Pair people on a variable, then split pairs across groups |
| Controls | All variables, known and unknown, on average | Only the matched variables |
| Needs | Enough people | A pretest or known characteristic; enough people to find pairs |
| Risk | In small samples chance can be unfair | Other variables may still differ |

### When matching helps
- **Small samples:** randomising 20 people may leave groups unequal on a key variable by chance.
- **One variable that matters a lot:** severity at the start colours every result. Matching on it removes noise and makes a real effect easier to see.
- **Best of both:** **matched randomisation** (or a randomised block design): form pairs or blocks, then randomly assign within each.

### The danger in quasi-experiments
Say you match patients and healthy people on age and schooling. They still differ in a hundred other ways. There is a second trap. To match a weak class with a strong one, you must take the best of the weak and the poorest of the strong. On the next test both slide back towards their own class average, and it looks like an effect.
:::

:::qa A 2 × 3 between-subjects factorial study needs 20 participants per cell. How many people in total? How would the number change in a fully within-subjects version? [beginner]
### Between-subjects
Cells = 2 × 3 = 6. Total = 6 × 20 = **120 people**, each in one condition.

### Fully within-subjects
Each person does all 6 conditions. With 20 results per cell you need only **20 people**. Each is compared with himself, so differences between people no longer add noise.

### Mixed design
If the first factor (2 levels) is between and the second (3 levels) is within: 2 groups × 20 = **40 people**, each doing all 3 levels.

### Choosing
| Consider | Favours between | Favours within |
|---|---|---|
| Carry-over or learning between conditions | Yes | |
| Limited participants | | Yes |
| Fatigue in long sessions | Yes | |
| Need for high power | | Yes |
| Condition reveals the hypothesis | Yes | |
:::

:::qa List practical ways to reduce demand characteristics and experimenter effects in a lab experiment. [beginner]
### Short answer
Hide what you hope for, from the participants **and** from the people who test them.

### Demand characteristics (from participants)
1. **Cover stories** that give a plausible, less revealing purpose (with debriefing).
2. **Between-subjects designs** so participants see only one condition.
3. **Unobtrusive measures** (behaviour, reaction times) instead of obvious questions.
4. **Ask at the end**: what did you think this study was about? Then check whether those who guessed right behaved differently.
5. **Anonymity**, reducing the wish to please or look good.

### Experimenter effects (from researchers)
1. **Blind the experimenter** to the hypothesis or the condition.
2. **Standardise**: scripts, recorded instructions, computer-delivered tasks.
3. **Use several experimenters** and check that results do not differ by experimenter.
4. **Automate scoring**, or use blind raters with clear criteria.
5. **Double-blind** procedures in drug and therapy trials.

### Why it matters
Both threaten **construct validity**: the effect might come from expectations rather than the variable you meant to study.
:::

:::qa How do you design an interview schedule for a semi-structured interview? [beginner]
### Short answer
Write a short guide of open questions that go from easy to sensitive. Add gentle follow-ups, and try it out on two or three people.

### Step by step
1. **Start from the research questions**: list the topics each one needs.
2. **Write open questions** for each topic: "Tell me about ...", "How did you ...", "What was that like?"
3. **Order them**: easy and descriptive first, sensitive later, a closing question ("Is there anything I have not asked that matters to you?").
4. **Add probes and prompts** under each question: "Can you give an example?", "What happened next?", "How did you feel then?"
5. **Avoid** leading questions, double-barrelled questions, jargon and "why" questions that sound accusing.
6. **Translate and back-translate** if interviewing in another language; check local idioms (for example "tension", "ghabrahat").
7. **Pilot** with two or three people; revise.
8. **Plan the setting**: privacy, whether family will be there, consent to record, and what you will do if the person becomes distressed or is in danger.

### A small example
Main question: "Can you tell me about the time you first felt you needed help for your mood?"
- Probe: "What made you think it was more than ordinary stress?"
- Probe: "Who did you talk to first?"
:::

:::qa Two observers code a child as on-task or off-task in 50 intervals. Both say on-task 30; A on and B off 5; A off and B on 5; both off 10. Compute percentage agreement and kappa. [beginner]
### Short answer
They agree in **80%** of the intervals, but kappa is only **.52**. Much of the agreement would have come by chance.

### Step 1: observed agreement
po = (30 + 10) ÷ 50 = **.80** (80%)

### Step 2: expected (chance) agreement
- A says on-task 35 times, B 35 times.
- A says off-task 15 times, B 15 times.
- pe = (35 × 35 + 15 × 15) ÷ 50² = (1,225 + 225) ÷ 2,500 = **.58**. So two people who guess with these habits would agree 58% of the time.

### Step 3: kappa
κ = (po − pe) ÷ (1 − pe) = (.80 − .58) ÷ (1 − .58) = .22 ÷ .42 = **.52**

### Step 4: interpret
Both observers say "on-task" most of the time, so they often agree without trying. A kappa of .52 is only **moderate**. Make the definitions clearer, practise together, and check again before you collect the real data.
:::

:::qa How does ex post facto research differ from an experiment? Use an example and list its main limitations. [beginner]
### Short answer
In an experiment the researcher **makes** the difference. In ex post facto research life has already made it, and the researcher only looks back.

### Example
A researcher compares adults who lost a parent before age 10 with those who did not. Who has more depression today?

### How it differs
| | Experiment | Ex post facto |
|---|---|---|
| IV | Manipulated by the researcher | Already happened; selected |
| Assignment | Random | Self-selected by life |
| Causal claim | Strong | Weak |
| When used | When manipulation is possible and ethical | When it is not: loss, trauma, disease, disaster |

### Limitations
1. **Self-selection**: the groups may differ in many other ways (poverty, family conflict, genetics).
2. **Reverse causation** is sometimes possible.
3. **No control over the IV's timing or strength.**
4. **Retrospective recall** may be biased by current mood.

### Strengthening it
- Match the groups on the most important differences, or adjust for them in the analysis.
- Use records written at the time in place of memory.
- Test other explanations one by one.
- Look for a "more leads to more" pattern: does an earlier loss go with a stronger effect?
:::

:::qa How do you read an interrupted time series? Use the example of a helpline launch and monthly emergency visits for self-harm. [beginner]
### Short answer
Ask what the line would have done **without** the event. Then see whether it left that path just when the event came.

### The design
Many monthly counts before the launch (O O O O O O) and many after it (O O O O O O).

### What to look for
| Change | Meaning |
|---|---|
| **Level** | A sudden drop right after the launch |
| **Slope** | The trend changes: rising before, flat or falling after |
| Delay | The change appears some months later (plausible if awareness grows slowly) |
| Seasonality | Regular yearly patterns that must not be mistaken for an effect |

### Threats and fixes
- **History**: another event at the same time (a new hospital, a policy, a pandemic). Fix: add a **comparison series** from a district without the helpline.
- **Instrumentation**: a change in how visits were recorded. Fix: check record-keeping.
- **Regression**: if the launch followed an unusual spike. Fix: use many pre-launch points.

### Analysis
A method called **segmented regression** draws one line before the event and one after, and compares their level and slope. Neighbouring months resemble each other, which is called **autocorrelation**. The analysis must allow for that.

### A caution
More visits after the launch need not be bad news. A helpline may bring people to care who used to stay at home.
:::

:::qa How should a scale developed in English be adapted for Marathi-speaking participants? [beginner]
### Short answer
Translating the words is the small part. You must show that the Marathi scale **means** the same thing and **works** the same way.

### Step by step
1. **Permission** from the scale's developers.
2. **Forward translation** by two independent bilingual translators, at least one familiar with psychology.
3. **Reconciliation**: compare and agree a single version.
4. **Back-translation** into English by translators who have not seen the original; compare meanings, not words.
5. **Expert committee review**: conceptual, item and semantic equivalence. Replace idioms that do not work ("feeling blue").
6. **Cognitive interviews**: ask 10 to 15 target participants what each item means to them in their own words.
7. **Pilot** and revise.
8. **Test the scale itself**: is it reliable, and do its items group together as in the original? If you want to compare Marathi and English speakers, you must also show [[measurement invariance = the scale measures the same thing in the same way in both groups]].
9. **Local norms** if scores will be interpreted against cut-offs.

### Kinds of equivalence
| Kind | Question |
|---|---|
| Conceptual | Does the construct exist and mean the same here? |
| Item | Is each item relevant and acceptable? |
| Semantic | Do the words carry the same meaning? |
| Operational | Is the format (self-report, Likert) suitable? |
| Measurement | Do the scores behave in the same way? |
:::

:::qa A researcher wants to study how attention control develops between ages 10 and 16 and whether smartphone use affects it. Choose a developmental design and justify it. [beginner]
### Short answer
A **cross-sequential design**: start with children of 10, 12 and 14, and follow each group for two years.

### Options considered
| Design | Fit |
|---|---|
| Cross-sectional (test 10-, 12-, 14- and 16-year-olds once) | Fast, but confounds age with cohort; today's 16-year-olds got phones later than today's 10-year-olds |
| Longitudinal (follow 10-year-olds for six years) | Shows individual change, but slow, costly, high attrition, and phones change over six years |
| **Cross-sequential** (start with cohorts aged 10, 12 and 14; follow each for two years) | Covers 10 to 16 in two years; separates age from cohort; measures within-person change |

### The choice
A **cross-sequential design** with three cohorts, tested yearly for two years, measuring attention (computerised tasks) and smartphone use (objective screen-time data, not just self-report).

### Analysis and cautions
- Draw a line of growth for each child, and compare the lines. This is done with growth-curve (multilevel) models.
- Nobody assigned the phones, so the study shows links, not causes. A useful question is whether phone use **this** year predicts attention **next** year, after allowing for attention this year.
- Children will leave, and children will get used to the tests. Start with more than you need, and use different versions of the tasks.
:::

## 4.3 Q&A bank · Advanced [core][advanced]

:::qa Compare grounded theory, interpretative phenomenological analysis and reflexive thematic analysis. How would you choose among them? [advanced]
### Short answer
Grounded theory **explains how** something happens. IPA stays close to **what it was like** for a few people. Thematic analysis shows **which meanings return** across many accounts.

### Comparison
| Feature | Grounded theory | IPA | Reflexive thematic analysis |
|---|---|---|---|
| Aim | Build an explanatory theory of a process | Understand how particular people make sense of a lived experience | Identify and interpret patterns of meaning across a data set |
| Philosophy | From post-positivist (classic) to constructivist | Experience plus interpretation, case by case | Open to several; you must state yours |
| Sampling | Purposive, then **theoretical** sampling | Small, purposive, **homogeneous** | Purposive; size by information power |
| When you analyse | While you collect, with **constant comparison** | After the interviews, one case at a time | After collection, across the whole set |
| Coding | Open, axial, selective; memos | Notes on each case, then themes of that case, then across cases | Codes, then themes, reviewed and named |
| End product | A core category and a model | Rich account of shared and unique experience with close reading of extracts | A set of themes answering the question |
| Typical question | How do young men in Delhi decide whether to seek help for depression? | What is it like for mothers to receive their child's autism diagnosis? | How do Indian college students talk about exam pressure? |

### How to choose
1. Is the question about a **process** you want to explain? Grounded theory.
2. Is it about the **meaning of one significant experience** for a small, similar group? IPA.
3. Is it about **patterns across many accounts**, perhaps for practice or policy? Reflexive thematic analysis.
4. Then look at what you can do. For grounded theory you must be able to go back for more people. For IPA you need long, deep interviews. Thematic analysis is the most forgiving for a first study.
:::

:::qa How is rigour established in qualitative research? Give concrete strategies at each stage of a study. [advanced]
### Short answer
Rigour is not a stamp at the end. You build **trustworthiness** (credibility, transferability, dependability, confirmability) into every stage. You also say openly who you are and what you decided.

### Stage by stage
| Stage | Strategy | What it protects |
|---|---|---|
| Design | State the paradigm and approach; justify sample size (information power) | The parts fit together |
| Sampling | Purposive with clear criteria; look for **cases that do not fit** | Credibility; no picking of favourites |
| Data collection | Prolonged engagement; pilot the interview guide; interview in the participant's language; field notes | Credibility |
| Analysis | Two people code a part and talk about differences; memos; an **audit trail** | Dependability, confirmability |
| Interpretation | **Triangulation**; showing findings to participants; a critical colleague | Credibility |
| Reporting | **Thick description**; extracts linked to claims; a reflexivity statement; reporting checklists | Transferability, transparency |

### Reflexivity in practice
Keep a journal with one question: how did my gender, caste, class, profession and language shape what I was told, and what I noticed?

A male psychologist who asks women in a Rajasthan village about violence at home will hear less than a local woman would. That is not a fault to hide. It is a fact to plan for and to report.
:::

:::qa Design a mixed-methods evaluation of a new college peer-support programme for students' mental health. [advanced]
### Purpose and design
Three questions: is it delivered well, does it help, and why? Numbers answer the first two and talk answers the third. So run both side by side (a **convergent** design) and compare with a similar college (a **quasi-experiment**). A short round of listening comes first.

### Step by step
1. **Needs assessment (qualitative first):** focus groups with students and counsellors to understand needs and acceptable language (for example how students describe "stress" and "tension").
2. **Logic model**, step by step:
   - inputs: trained peers, a room, supervision
   - activities: weekly groups, one-to-one listening
   - outputs: sessions held, students reached
   - outcomes: less distress, more help-seeking
   - impact: fewer crises, fewer students leaving college
3. **Process evaluation:** attendance logs, fidelity checklists, supervision notes.
4. **Outcome evaluation (quantitative):** scales of distress and well-being at the start, at the end of term and three months later. Use them in the programme college and in a similar college without it (non-equivalent control group). Compare the change, allowing for the scores at the start.
5. **Qualitative strand:** semi-structured interviews with a purposive sample of users, non-users and peer supporters; reflexive thematic analysis.
6. **Integration:** a joint display, a table with each number beside the words that explain it or speak against it.
7. **Ethics:** consent, the limits of confidentiality, and supervision for the peer supporters. Above all, a written plan for what a peer does at once when a student speaks of self-harm or suicide.

### What the integration might show
| Quantitative finding | Qualitative explanation |
|---|---|
| Distress fell more in the programme college | Students valued being heard by someone their own age |
| No change in help-seeking from counsellors | Peers worried that referring a friend would break trust |
| High drop-out among first-generation students | Group sessions were held at times when they travelled home |
:::

:::qa A researcher wants to use deception in a study of conformity among Indian students. Under what conditions is it acceptable, and what safeguards are needed? [advanced]
### Short answer
Only if the study is worth it, there is no honest way to do it, nothing about pain or danger is hidden, and everyone is told the truth soon after.

### Conditions for acceptable deception
1. The study has **significant scientific, educational or applied value**.
2. **No effective non-deceptive alternative** exists (for example, telling participants it is a conformity study would change their behaviour).
3. The deception does **not** concern anything that would make people unwilling to take part: physical pain, severe emotional distress, or risk to their safety or reputation.
4. Deception is **explained as early as feasible**, at the latest at the end of data collection.
5. Participants may **withdraw their data** after learning the truth.

### Safeguards
| Safeguard | In practice |
|---|---|
| Ethics committee approval | Tell the committee plainly that you will deceive, and ask for a full review |
| Consent | Consent to a broadly true description ("a study of group judgement"), with no false statements about risks |
| Confederates and scripts | Standardised so that no one is ridiculed |
| Debriefing | In person: say why it was needed, that most people go along with a group, and ask how they feel |
| Data withdrawal | Offer withdrawal after debriefing |
| Vulnerable students | Do not recruit the researcher's own students; avoid credit-for-participation pressure |
| Culture | Where harmony and respect for seniors count, being "caught" conforming can shame. Speak with care |

### Viva extension
**Deception** is telling people something false. **Incomplete disclosure** is not telling them your hypothesis. The second is common and usually acceptable. The first always needs a strong reason.
:::

:::qa Why do cluster randomised trials need larger samples? Work out the design effect for a school-based trial. [advanced]
### Short answer
Because people in one group resemble each other, each extra person from the same group tells you less that is new. Here 128 students become about 250.

### Why
Twenty students of one school share teachers, streets and gossip. Asking all 20 teaches you less than asking 20 students from 20 schools. How alike they are is given by the **intraclass correlation coefficient (ICC)**. It is 0 when classmates are no more alike than strangers.

### The design effect
DE = 1 + (m − 1) × ICC, where m is the average cluster size.

### Worked example
1. A trial of a programme against bullying has two groups. If students were assigned one by one, it would need **128 students** (64 in each group, for d = 0.5, power .80, α .05).
2. Each school contributes **m = 20** students; the ICC for the outcome is **0.05**.
3. DE = 1 + (20 − 1) × 0.05 = 1 + 0.95 = **1.95**.
4. Required sample = 128 × 1.95 = **about 250 students**, that is about **13 schools** (round up to 14 so that each arm has 7).
5. The analysis must know about the schools too, for example by a **multilevel model**, which treats students as sitting inside schools. If you forget this, the results look more certain than they are.

### Why use clusters at all?
Sometimes the treatment acts on a whole group, such as training for teachers. And sometimes the treatment would leak: students tell their benchmates what they learned. That leak is called **contamination**.
:::

:::qa What should a preregistration contain, and what does it not protect against? [advanced]
### Short answer
It should fix, before any data, everything you could later be tempted to change. It makes a study honest. It does not make a poor study good.

### Contents of a good preregistration
| Element | Example |
|---|---|
| Hypotheses | H1: Peer support lowers distress at term end compared with usual care |
| Design | Randomised, two arms, one between-subjects factor, pre and post |
| Sample size and rule | 128 participants, from a power analysis; stop at 128 |
| Measures | Exact scales, scoring, timing |
| Exclusions | Failed attention checks; fewer than two sessions attended (reported both ways) |
| Primary and secondary outcomes | Distress primary; help-seeking secondary |
| Analysis plan | ANCOVA with baseline as covariate; α .05 two-tailed; handling of missing data |
| Exploratory analyses | Labelled as exploratory |

### What it protects against
Readers can lay the plan beside the paper. So they would notice p-hacking and HARKing. They would also notice **optional stopping** (ending the study on the day p looks good) and **outcome switching** (reporting another result as the main one).

### What it does not protect against
- Poor measures, a confounded design or a wrong theory.
- Fraud. Someone who invents data can also invent a plan.
- Publication bias, unless the journal accepts the paper before it knows the results, as in a registered report.

Plans may change for good reasons. That is no sin, **if you report** what changed and why.
:::

:::qa Is psychology a science? Discuss with reference to positivism and interpretivism. [advanced]
### Short answer
Yes, if science means testing ideas against evidence. But its subject can think, answer back and change, so it needs more than one kind of method.

### The positivist answer: yes, if it follows scientific method
- Psychology studies observable behaviour and measurable processes.
- It uses hypotheses, controlled experiments, statistics and replication.
- Theories make falsifiable predictions (operant conditioning, signal detection, memory models).

### The interpretivist challenge
- Human action is **meaningful**: the same act (a raised hand) means different things in different contexts.
- People read theories about themselves and change. Tell a man that he is an introvert, and he may start to refuse invitations. Atoms do not do this. It is called a **looping effect**.
- To understand a person (in German, **Verstehen**) you must interpret, not only measure.

### Critical and post-positivist positions
- Post-positivism admits that what we see depends partly on what we expect, and that knowledge can always change. It still wants to test ideas against evidence.
- Critical approaches ask who holds the power. Who decides what counts as "normal"?

### A balanced conclusion
| Area | How scientific in the strict sense |
|---|---|
| Psychophysics, perception, learning, neuroscience | Highly: precise measurement and laws |
| Social, personality, clinical | Partly: results are likely, not certain, and depend on the setting |
| Meaning, identity, culture | Needs interpretive methods alongside measurement |

Psychology is best seen as a **plural science**: committed to evidence, using different methods for different kinds of question.
:::

:::qa How do you conduct and analyse a focus group? When should you not use one? [advanced]
### Short answer
Bring 6 to 10 similar people together, let them talk **to each other**, and study both what they say and how the talk moves. Do not use it for secrets.

### Running it
1. **People**: 6 to 10 who share something that matters (all women caregivers, all first-year students). Do not mix bosses and juniors, or the juniors fall silent.
2. **Number of groups**: usually 3 to 6 for each kind of person, until new groups add little.
3. **Moderator**: introduces, keeps time, encourages quiet members, manages dominant ones, probes. An **assistant** takes notes on who speaks and on non-verbal reactions.
4. **Topic guide**: 5 to 8 open questions, from general to specific.
5. **Ground rules**: confidentiality within the group, respect, no right or wrong answers.

### Analysing it
- Transcribe with speaker labels.
- Use thematic analysis, but also analyse **interaction**: where people agreed, disagreed, changed their minds, or joked. The group process is data.
- Say in how many groups a theme came up, and who spoke for it. A group is not one voice.

### When not to use one
| Situation | Why not |
|---|---|
| Very private topics (sexual abuse, suicide attempts) | It is unsafe to share, and nobody can promise that the others keep it secret |
| Need for individual life histories | Groups give shared views, not individual depth |
| Strong hierarchy among participants (staff and their managers) | Conformity and fear distort what is said |
| Very small, scattered populations | Hard to assemble |
:::

:::qa How do you justify sample size in a qualitative study? Contrast saturation with information power. [advanced]
### Short answer
Saturation asks whether **new people still add something**. Information power asks beforehand **how much each person can tell you**. For most student projects the second is easier to defend.

### Saturation
- It comes from grounded theory. You collect data until new data add no new property to your categories.
- It is often misused as "we stopped when we heard nothing new", with no word about how that was judged.

### Information power
The more each participant can tell you about your question, the fewer you need. Five things decide.

| What to look at | You need fewer people when |
|---|---|
| Aim | The aim is narrow |
| Sample specificity | Participants have very specific relevant experience |
| Established theory | The study uses an existing theory |
| Quality of dialogue | Interviews are rich and in depth |
| Analysis strategy | You study a few cases closely and do not compare many |

### Rough ranges by approach
| Approach | Typical size |
|---|---|
| IPA | 3 to 10 |
| Phenomenology | 5 to 25 |
| Thematic analysis (interviews) | 10 to 30 |
| Grounded theory | 20 to 30 or more, until theoretical saturation |
| Focus groups | 3 to 6 groups per segment |

### How to write it up
Name your approach. Give the range you plan and your reason. Say how you will decide to stop. Afterwards, report how you really decided.

The numbers in the table are habits of the field, not laws. Never let them replace your reason.
:::

:::qa A student says, "My family thinks I'm lazy, but they don't understand stress." Compare how thematic analysis and discourse analysis would treat this sentence. [advanced]
### Short answer
Thematic analysis asks **what the student went through**. Discourse analysis asks **what the student does with these words**.

### Thematic analysis
- Treats the sentence mainly as a **report of experience**.
- Codes might be: "family misunderstanding", "stress invalidated", "labelled as lazy".
- These join others into a theme such as **"Feeling misunderstood at home"**.
- Question asked: **what** is the participant's experience?

### Discourse analysis
- Treats the sentence as **action**: what is the speaker **doing** with these words?
- Notices "lazy" against "stress". Laziness is a fault of character. Stress is something that **happens to** you. By swapping the word, the speaker puts the blame down.
- Notices "they don't understand". The family is now the side that lacks knowledge, and the speaker the side that has it.
- Question asked: **how** do these words build a certain kind of person? And where do they come from? The language of psychology is spreading among young Indians, and here it is put to use.

### Why it matters
| | Thematic analysis | Discourse analysis |
|---|---|---|
| View of language | A window onto experience | A tool that builds reality |
| Unit of analysis | Patterns across participants | Fine detail of talk and text |
| Product | Themes | An account of what the talk achieves |
:::

:::qa What makes a randomised controlled trial rigorous? Explain allocation concealment, blinding, randomisation methods and intention-to-treat. [advanced]
### Short answer
Chance must decide, nobody may see the next card, those who judge must not know, and everyone must be counted at the end.

### Who gets what
| Element | What it means | What it prevents |
|---|---|---|
| **Random sequence** | Computer-generated, not alternation or birth dates | Selection by predictable patterns |
| **Block randomisation** | Chance works inside small blocks, for example of 4 | Groups of unequal size |
| **Stratified randomisation** | Chance works separately for mild and severe, or for each hospital | More severe patients in one group by bad luck |
| **Allocation concealment** | Whoever enrols a patient cannot know the next assignment (a central phone or web system, sealed opaque envelopes) | Steering sicker patients into one group |

### After that
| Element | What it means | What it prevents |
|---|---|---|
| **Blinding** | Patients, therapists, raters and analysts do not know the group, where possible | Hope that colours the results |
| **Intention-to-treat** | Everyone is counted in the group chance gave them | Bias when more people leave one group |
| **Registration beforehand** | The outcomes and the analysis are fixed | Changing the main outcome later |

### Concealment versus blinding
Students mix these up. **Concealment** works **before** the patient is assigned: the doctor cannot peek at the next envelope. It is always possible. **Blinding** works **after**: people do not know who got what. In a therapy trial patient and therapist always know. So a rater who does not know becomes essential.

### The flow diagram
The CONSORT diagram shows how many people were assessed, left out, assigned, lost and analysed in each group. One look tells you where people disappeared.
:::

:::qa Describe the steps of a systematic review and meta-analysis. What are fixed-effect and random-effects models, and what does I² tell you? [advanced]
### Short answer
A systematic review finds **all** the studies by a fixed plan. A meta-analysis then combines their numbers into one. I² tells you whether they agree well enough for that one number to mean something.

### Steps
1. **Question** in four parts, called **PICO**: population, intervention, comparison, outcome.
2. **Protocol** registered in advance.
3. **Search** several databases plus grey literature, with documented strings.
4. **Screen** titles, abstracts and full texts, by two reviewers independently.
5. **Extract data** and **assess risk of bias** in each study.
6. **Combine**: by meta-analysis if the studies are alike enough, otherwise in words.
7. **Assess certainty** of the evidence and **publication bias** (funnel plot).
8. **Report** with a flow diagram.

### Two models
| | Fixed-effect | Random-effects |
|---|---|---|
| Assumption | One true effect; studies differ only by chance | True effects vary between studies (different populations, doses) |
| Weighting | Heavily toward large studies | More even |
| Confidence interval | Narrower | Wider, more honest when studies differ |
| Use when | Studies are near-identical | Usually, in psychology |

### Heterogeneity and I²
**Heterogeneity** means that the studies differ in their results. Some of that is always chance. **I²** gives the share of the differences that goes beyond chance. A rough guide: 25% is low, 50% moderate, 75% high.

If it is high, one average can mislead, like the average of a hot and a cold tap. Look for the reason. Did therapy work better in younger people, or in longer courses? Comparing such groups is called **subgroup analysis**.
:::

:::qa What special procedures are needed for research with children, psychiatric inpatients and tribal communities in India? [advanced]
### Short answer
All three groups can find it hard to say no. So give extra time, extra protection, and someone beside the researcher who speaks for them.

### Children
- **Parental consent plus the child's assent**, in words that fit the age.
- Child-friendly information (pictures, simple words).
- Protection from coercion through teachers; a clear route to stop.
- Tell parents and child beforehand that sexual abuse of a child **must be reported** by law (the POCSO Act, 2012). You cannot promise to keep it secret.

### Psychiatric inpatients
- **Capacity** to consent assessed for this decision, at this time.
- The Mental Healthcare Act, 2017 asks for **free and informed consent**.
- If a person cannot consent and does not resist, three things are needed. The State Mental Health Authority permits it, the nominated representative consents, and the study cannot be done with people who are able to consent.
- The researcher should not be the treating doctor, where possible. Nobody should think that care depends on saying yes.
- Take extra care with privacy and distress.

### Tribal and marginalised communities
- **Community engagement** first: village elders, gram sabhas or community organisations, alongside individual consent.
- Consent in the local language, read aloud where literacy is low, with an impartial witness.
- **Benefit sharing** and feedback of results in a usable form.
- Do not only take data and leave. Avoid labels that shame, and work with people of the community as co-researchers where you can.

### Common to all
Ethics committee approval, minimal risk, a distress protocol, and the right to withdraw without loss of services.
:::

:::qa Under the UGC 2018 plagiarism regulations, classify three theses with 8%, 34% and 52% similarity, and state what happens to each. [advanced]
### Short answer
8% is fine, 34% must be corrected, and 52% costs a year.

### Classification
| Thesis | Similarity | Level | Consequence for a student |
|---|---|---|---|
| A | 8% | Level 0 (up to 10%) | Minor similarity; no penalty |
| B | 34% | Level 1 (above 10% to 40%) | Submit a revised script within six months |
| C | 52% | Level 2 (above 40% to 60%) | Debarred from submitting a revised script for one year |

Above 60% (Level 3): the registration for the programme is cancelled.

### What is excluded from similarity
Quoted work with credit, references and bibliography, common knowledge, generic terms and standard symbols, and properly acknowledged material.

### Zero tolerance in the core work
The abstract, summary, hypotheses, observations, results, conclusions and recommendations must be the researcher's own.

### Beyond the software
A low percentage does not prove that the work is original. The software misses ideas that were copied in other words, or translated from Hindi. Someone who knows the field must still read it.
:::

:::qa How do you write a strong discussion section without overclaiming? Give a short model. [advanced]
### Short answer
Say what you found, what it may mean and what could be wrong with it, in words no stronger than your design.

### Structure
1. **Restate the main finding** in plain words (not statistics).
2. **Relate it to the literature**: where it agrees, where it differs, and possible reasons.
3. **Interpret mechanisms** carefully: offer explanations, labelled as such.
4. **Limitations** honestly: design, sample, measures, analysis.
5. **Implications** for practice, policy and theory, proportionate to the evidence.
6. **Future research** that would address the limitations.
7. A short **conclusion**.

### Overclaiming to avoid
| Overclaim | Better |
|---|---|
| "Proves that yoga cures anxiety" | "Supports a modest reduction in anxiety after eight weeks" |
| "Instagram causes body dissatisfaction" | "Instagram use was associated with body dissatisfaction" |
| "Applies to all Indian youth" | "In urban college students in Pune" |
| "No effect of gender" | "No significant difference was detected; the study had limited power for small effects" |

### A model paragraph
"Students in the peer-support group reported a larger fall in exam anxiety than those on the waiting list. The effect was moderate. This fits earlier work which found that support protects people under stress, though most of that work was done in Western countries. Our students knew which group they were in and rated themselves, so hope may explain a part of the result. Colleges should wait for a trial with an active control and blind raters before they adopt the programme widely."
:::

:::qa Explain the trade-off between internal and external validity, and name designs that try to get both. [advanced]
### Short answer
The more tightly you control a study, the less it looks like life. Some designs bring the coin toss out of the lab and into real places, and so win a good part of both.

### The trade-off
| | Lab experiment | Field survey |
|---|---|---|
| Control | High | Low |
| Internal validity | High | Low |
| Realism | Low | High |
| External validity | Often limited | Often higher |

In the lab you remove the confounds and, with them, the noise, the family and the crowded bus. In the field you get these back, and the confounds too.

### Designs that bridge the gap
1. **Field experiments**: random assignment in real settings (schools, workplaces, apps).
2. **Pragmatic trials**: test an intervention under everyday conditions, with broad eligibility and usual-care comparison.
3. **Cluster randomised trials** in real organisations.
4. **Natural experiments and regression discontinuity**: real-world assignment that is "as good as random".
5. **Multi-site replications**: the same controlled study in many places and populations.
6. **Experience sampling**: people are asked many times a day in their own lives. The phone may also decide by chance when to send a tip, so that its effect can be tested.

### The principle
No single study can do everything. Knowledge grows from a **row** of studies. The lab shows how something works, and the field shows whether it matters.
:::

## 4.4 Long answers, short notes and viva [core]

### Long answer skeletons (15 to 20 marks)
**1. What is an experimental design? Describe the true experimental designs and the threats to internal validity they control.**
- Define an experiment: manipulation, control, random assignment; Kerlinger's MAXMINCON.
- Campbell and Stanley notation (R, O, X), with pre-experimental designs as the contrast.
- Posttest-only control group; pretest-posttest control group; Solomon four-group, each with its diagram, strengths and limits.
- Factorial designs: main effects and interactions, with a 2 × 2 example.
- Table of the eight threats and what controls each. Random assignment controls selection and its interactions. A control group controls history, maturation, testing, instrumentation and regression. The Solomon design also shows whether the pretest changed the effect of the treatment.
- Conclude with the internal-external validity trade-off.

**2. Discuss probability and non-probability sampling with examples. What decides sample size?**
- Population, frame, unit, parameter versus statistic; sampling error versus bias.
- Four or five probability methods, each with procedure, example, strength and limit. Then the same for four or five non-probability methods.
- When non-probability sampling is the right choice (qualitative work, hidden populations, pilots).
- Determinants of sample size: effect size, power, alpha, variability, design and cluster effects, attrition; a worked survey example (n of about 385).
- Indian example: NMHS multistage stratified cluster design.

**3. Compare quantitative and qualitative research. Describe any two qualitative approaches in detail.**
- Paradigms: positivism, post-positivism, constructivism, critical theory, pragmatism (ontology and epistemology).
- Contrast table: aims, sampling, data, analysis, role of the researcher, quality criteria.
- Two approaches in depth: for example, grounded theory (coding stages, constant comparison, theoretical sampling, saturation) and IPA (idiographic, double hermeneutic, homogeneous samples).
- Trustworthiness (Lincoln and Guba), triangulation (Denzin), reflexivity.
- Mixed methods as integration.

**4. Discuss ethical issues in psychological research with reference to Indian guidelines.**
- History: Nuremberg, Helsinki, Tuskegee, Milgram, Zimbardo.
- Belmont principles; APA Standard 8 (consent, deception, debriefing, credit).
- India: ICMR 2017, ethics committees, CTRI, MHCA 2017 Section 99, DPDP Act 2023.
- Special issues: vulnerable groups, language and literacy, family presence, community consent, online research.
- Integrity: FFP, UGC 2018 plagiarism levels, questionable practices, open science.

**5. What are single-subject designs? Describe their types and how data are analysed.**
- Why study one person: treatment is about this person, rare problems have few patients, and the therapist can show what the treatment did. Repeated measurement and a stable baseline.
- AB, ABA, ABAB, multiple baseline (three kinds), changing criterion, alternating treatments, each with a sketch.
- Visual analysis: level, trend, variability, immediacy, overlap.
- Strengths and limits; ethical problems of withdrawal.

### Short notes (5 marks each): outline points
- **Operational definition:** Bridgman; measured versus experimental; replicability; converging operations.
- **Hypothesis:** definition; characteristics; null versus alternative; directional versus non-directional; you never prove it.
- **Moderator and mediator:** Baron and Kenny; "when or for whom" versus "how"; one example each.
- **Solomon four-group design:** four groups diagram; controls pretest sensitisation; cost.
- **Hawthorne effect:** origin; reactivity; controls (habituation, placebo-attention controls).
- **Ex post facto research:** Kerlinger's definition; examples; self-selection; cannot prove cause.
- **Interrupted time-series design:** many observations before and after; level and slope; history threat; comparison series.
- **Cross-sequential design:** Schaie; separates age, cohort and time.
- **Thematic analysis:** Braun and Clarke's six phases; semantic versus latent; reflexive approach.
- **Triangulation:** Denzin's four types.
- **Informed consent:** elements; assent; literacy and language in India.
- **APA style referencing:** in-text rules; journal and book formats; digital object identifiers.
- **Replication crisis:** OSC 2015; causes; open-science remedies.

:::viva
What is the difference between random sampling and random assignment? :: Random sampling decides who enters the study and protects external validity. Random assignment decides who gets which condition and protects internal validity.
Can a correlational study ever suggest cause? :: It can make a causal explanation more or less plausible (temporal order in longitudinal data, ruling out measured confounders, dose-response), but without manipulation and random assignment it cannot establish cause.
Why is statistical regression a problem in clinical studies? :: Patients usually seek help when at their worst, so they tend to improve on retest anyway. Without a control group, this natural drift looks like a treatment effect.
How would you decide your sample size for an M.Phil or M.A. dissertation? :: By an a priori power analysis using the expected effect size from past studies, alpha .05 and power .80, adjusted for drop-out; for qualitative work, by information power and the approach (for example, 3 to 10 for IPA).
What is reflexivity, and why does it matter in India? :: The researcher's ongoing examination of how their own position shapes the research. Caste, class, gender, language and urban-rural differences strongly shape access, trust and what people say.
Is a meta-analysis always the best evidence? :: Only if the included studies are good and the search is complete. Combining biased or small studies, or missing unpublished ones, gives a precise but wrong answer (garbage in, garbage out).
:::

## 4.5 Module test [core]
Aim for 22 or more right out of 28.

:::mcq
Q: The scientific method differs from other ways of knowing mainly because it:
- *Has built-in ways of finding and fixing its own errors
- Relies on the most qualified experts
- Builds on common sense and tradition
- Reaches final conclusions that never need to be changed later
> Only science has built-in ways of finding and fixing its own errors, because anyone may repeat the test. Relying on qualified experts is the method of authority. Building on common sense and tradition is tenacity and the a priori way. Science never claims final conclusions.

Q: Which is NOT one of Kerlinger's criteria for a good research problem?
- It expresses a relation between variables
- *It has already been answered in the literature
- It is stated clearly as a question
- It implies the possibility of empirical testing
> A good problem fills a gap, so "already answered in the literature" is not one of the criteria. That it expresses a relation, is a clear question and can be tested are the three that Kerlinger named.

Q: Researchers find that stress raises blood pressure mainly by increasing cortisol. Cortisol is a:
- Moderator
- *Mediator
- Confounding variable
- Constant
> Cortisol stands in the middle of the chain between stress and blood pressure, so it is a mediator. A moderator would change how strongly stress acts. A confounding variable would be an outside factor mixed up with stress. A constant would not vary at all.

Q: "There will be no significant difference in recall between the music and silence groups" is a:
- Directional hypothesis
- *Null hypothesis
- Research hypothesis
- Descriptive hypothesis
> It says that there is no difference, so it is a null hypothesis. A directional hypothesis would say which group recalls more. A research hypothesis would state what the researcher expects. A descriptive hypothesis would be about one variable.

Q: A list of patients sorted by hospital ward, with every 10th patient chosen, produces a sample made up only of patients in bed 10 of each ward. This problem is:
- Snowballing
- Quota bias
- Coverage error in the hospital's patient list
- *Periodicity in systematic sampling
> The list has a pattern that repeats every ten names, and so does the choice: this is periodicity in systematic sampling. Snowballing means that participants bring others. Quota bias would come from filling numbers by convenience. Coverage error would mean that some patients are missing from the list.

Q: In disproportionate stratified sampling, small strata are oversampled so that:
- The sample becomes a non-probability sample
- Weighting of the results is never needed afterwards
- Sampling error rises
- *Subgroups have enough people to compare
> Small groups get extra people so that they can be compared with the others. It stays a probability sample, since chance still decides within each stratum. Weighting is needed afterwards for overall figures. Raising sampling error is not the purpose.

Q: A sample is chosen to include exactly 40 men and 60 women, with interviewers picking whoever is available. This is:
- Stratified random sampling
- Cluster sampling
- Systematic sampling
- *Quota sampling
> The numbers are fixed and people are taken by convenience, which is quota sampling. Stratified random sampling would choose the men and women by chance. Cluster sampling would choose whole groups. Systematic sampling would take every k-th person.

Q: Kerlinger's principle for designing experiments is:
- PICO
- CIPP model
- *MAXMINCON
- IMRaD
> MAXMINCON means maximise wanted variance, minimise error and control the rest. PICO helps to word a treatment question. The CIPP model is for evaluating programmes. IMRaD is the order of an article.

Q: Which design controls for the interaction of pretesting with the treatment?
- *Solomon four-group
- Pretest-posttest control group
- Static-group comparison
- Posttest-only control group
> The Solomon four-group design has groups with and without a pretest, so it shows whether the pretest changed the effect. A pretest-posttest control group cannot separate the two. A static-group comparison has no pretest and no random assignment. A posttest-only design avoids the pretest but cannot test its effect.

Q: A 2 × 2 graph shows two lines that cross. This indicates:
- No main effects
- A ceiling effect on the outcome measure
- Perfect reliability
- *A disordinal (crossover) interaction
> Lines that cross mean that the effect of one IV turns round at the other level: a disordinal (crossover) interaction. Main effects may still be present or absent. A ceiling effect would show as scores crowded at the top. Reliability cannot be read from such a graph.

Q: In a within-subjects study, performance improves on later conditions simply because of practice. The fix is:
- Random sampling
- A larger sample
- A one-tailed test in the predicted direction
- *Counterbalancing the order of conditions
> Counterbalancing spreads practice evenly over all conditions. Random sampling concerns who enters the study. A larger sample keeps the practice effect. A one-tailed test changes only how the result is judged.

Q: A memory study runs from January to June, and the participants (all aged 3) improve on every task. A likely explanation without any treatment is:
- History
- Instrumentation
- *Maturation
- Attrition
> Three-year-olds develop quickly in five months, which is maturation. History would need an outside event. Instrumentation would need a changed test. Attrition would need children leaving the study.

Q: In Rosenthal and Jacobson's classroom study, children labelled as likely to "bloom" gained more. This illustrates:
- The Hawthorne effect
- The John Henry effect
- *The expectancy (Pygmalion) effect
- Demand characteristics of participants
> The teachers' belief shaped the children's gains, which is the expectancy (Pygmalion) effect. The Hawthorne effect comes from being studied. The John Henry effect is a control group that tries harder. Demand characteristics are cues that participants pick up, and here the teachers held the belief.

Q: WEIRD samples mainly threaten:
- Internal validity
- *External (population) validity
- Statistical conclusion validity
- Inter-rater reliability
> WEIRD samples are a small and unusual part of humanity, so generalising to other people is at risk: external (population) validity. Internal validity asks about the cause within the study. Statistical conclusion validity asks whether there is a relation. Inter-rater reliability is about agreement between raters.

Q: Students below a cut-off on an entrance score get a bridge course; outcomes are compared just above and below the cut-off. This is a:
- Solomon design
- Case-control design
- *Regression discontinuity design
- Changing-criterion design with a cut-off
> A cut-off decides who gets the course, and people just above and below it are compared, so it is a regression discontinuity design. A Solomon design has four groups made by chance. A case-control design starts from an illness. A changing-criterion design moves a target for one person.

Q: The main advantage of the multiple-baseline design over ABAB is that it:
- Needs no baseline
- Uses random assignment of people to phases
- *Does not require withdrawing the treatment
- Uses large groups
> The staggered start shows the effect, so the treatment never has to be withdrawn. It does need a baseline, in fact several. It does not assign people to phases by chance. It does not need large groups.

Q: The problem of cross-sectional studies of ageing that Schaie's work exposed is:
- Attrition
- *Confounding of age with cohort
- Practice effects from repeated testing
- Observer drift
> Older people were born in another time, so age is mixed up with cohort. Attrition belongs to studies that follow people. Practice effects need repeated testing. Observer drift belongs to long observation.

Q: "Have you stopped skipping classes?" is a poor survey question because it:
- Is open-ended
- Uses a Likert format with too few points
- Is too short to be understood clearly
- *Assumes something that may not be true
> Yes and no both admit that the person used to skip classes, so it assumes something that may not be true. It is not open-ended, since it asks for yes or no. It does not use a Likert format. It is short, and that is not the fault.

Q: A researcher spends 18 months living in a fishing community in Odisha to understand its beliefs about illness. The approach is:
- *Ethnography
- Grounded theory
- Discourse analysis
- Narrative analysis
> Long life within a community is ethnography. Grounded theory would build a theory of a process, mostly from interviews. Discourse analysis would study how language is used. Narrative analysis would study life stories.

Q: In IPA, samples are usually:
- Large and random
- *Small, purposive and fairly homogeneous
- Stratified random samples by age and gender
- Made of experts only
> IPA looks closely at each case, so samples are small, purposive and fairly homogeneous. Large and random samples suit surveys. Stratified random samples suit estimates for a population. Experts are asked only if their experience is the question.

Q: Grounded theory data collection stops at:
- *Theoretical saturation
- 30 participants
- The end of the budget
- Statistical significance
> Collection stops at theoretical saturation, when new data add nothing to the categories. A fixed number such as 30 participants is not a reason. The end of the budget is a limit, not a rule of the method. Statistical significance belongs to number studies.

Q: "Thick description" in qualitative research mainly supports:
- Dependability
- *Transferability
- Credibility only
- Statistical power
> A thick description lets readers judge whether the findings fit their own setting, which is transferability. Dependability rests on an audit trail. Credibility rests on member checking and similar steps, so it is not the main gain. Statistical power belongs to number studies.

Q: A trial gives questionnaires, then interviews a few participants to understand puzzling results. The design is:
- Convergent
- *Explanatory sequential
- Exploratory sequential
- Ethnographic
> Numbers first and interviews to explain them make an explanatory sequential design. A convergent design does both at the same time. An exploratory sequential design starts with interviews. Ethnographic work means living with a community.

Q: The Belmont Report followed public outrage over:
- The Milgram experiments
- The Stanford prison study in the 1970s
- The Hawthorne studies
- *The Tuskegee syphilis study
> The anger about the Tuskegee syphilis study led to the Belmont Report. The Milgram experiments and the Stanford prison study fed the debate on ethics in psychology. The Hawthorne studies are about being observed at work.

Q: Under the UGC 2018 plagiarism regulations, similarity of 35% in a thesis falls in:
- Level 0
- *Level 1
- Level 2
- Level 3
> Above 10% and up to 40% is Level 1, and 35% lies there. Level 0 ends at 10%. Level 2 begins above 40%. Level 3 begins above 60%.

Q: In APA 7, the first surname plus the Latin short form for 'and others' is used from the first citation when a work has:
- *Three or more authors
- Two authors
- Six or more authors (as in earlier editions)
- Only one author
> Since APA 7 the short form is used at once for three or more authors. With two authors both are always named. Six or more was the rule in earlier editions. One author is named alone.

Q: Bem's 2011 precognition studies are important to research methods mainly because they:
- *Showed that standard methods could produce false positives
- Proved that precognition exists in most people
- Were the first large experiments on memory in social psychology
- Showed that qualitative methods are more valid
> Methods that were normal at the time gave an unbelievable result, so they could produce false positives. Precognition was not proved, since repeats failed. They were not the first large experiments on memory. They say nothing about qualitative methods.

Q: A preregistered study is one where:
- *Hypotheses, sample size and analysis are fixed publicly in advance
- Participants register online before they can take part
- The ethics committee registers the researcher's name and institution
- Raw results are posted online before any analysis is done
> Hypotheses, sample size and analysis are fixed publicly before the data. Participants who register online is another matter. An ethics committee approves a study, it does not preregister it. Posting raw results is open data and comes afterwards.
:::
`;
