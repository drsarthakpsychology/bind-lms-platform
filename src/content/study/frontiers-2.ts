/* Module · What's new in psychiatry, Parts III and IV (Advanced and exam zone). Status checked December 2026. Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: new science, new tools, extraordinary claims

## 3.1 Neuroinflammation: the immune system and the mind [core][advanced]
Remember your last bad fever. You were tired, slow and joyless, and you wanted nobody near you. That state looks a good deal like depression, and your immune system made it. How far does the likeness go?

### Sickness behaviour
The tiredness and withdrawal of an infection are called [[sickness behaviour = the tiredness, low mood, slowness and withdrawal that the immune system brings on during illness]]. They have a purpose: rest, and stay away from others.

For a long time the brain was thought to be closed to the immune system. It is not. Signals reach it through the vagus nerve, through leaky places in the [[blood-brain barrier = the tight wall of the brain's blood vessels that keeps many substances out]], and by active transport. Inside, the brain has its own immune cells, the **microglia**.

:::widget figure
{"id": "glia", "focus": ["microglia"]}
:::

### The proposed chain
[[Cytokines = small proteins with which immune cells send messages to each other]] are the letters in this post. Follow one from the body to the mood.

:::widget flow
{
  "title": "From inflammation to low mood: the proposed chain",
  "layout": "chain",
  "nodes": [
    { "id": "src", "label": "Source of inflammation", "detail": "Infection, obesity, chronic stress, childhood adversity, autoimmune illness, poor sleep." },
    { "id": "cyt", "label": "Cytokines in the blood", "detail": "IL-6, TNF and IL-1 rise; the liver makes more CRP." },
    { "id": "sig", "label": "Signal reaches the brain", "detail": "Through the vagus nerve, leaky spots in the blood-brain barrier and active transport." },
    { "id": "mic", "label": "Microglia activated", "detail": "The brain's own immune cells switch to an inflammatory state." },
    { "id": "kyn", "label": "Chemistry shifts", "detail": "Tryptophan is diverted from serotonin towards the kynurenine pathway, producing quinolinic acid, which acts on NMDA receptors. Dopamine signalling in reward circuits falls." },
    { "id": "sick", "label": "Sickness behaviour", "detail": "Fatigue, loss of pleasure, slowing, poor sleep and social withdrawal: overlapping with depression." }
  ],
  "caption": "Each link has support, mostly from animal and interferon studies; the whole chain is proven in only a subgroup of depressed people, if at all."
}
:::

### How strong is the evidence?
**Medicine that causes it.** Interferon-alpha was once used against hepatitis C. It brought on depression in **a quarter to a half** of those treated. So immune signals **can** cause depressive symptoms.

**Blood of depressed people.** On average **CRP** and **interleukin-6** are a little higher. But an average hides much. How many depressed people really have raised values?

:::widget guess
{
  "prompt": "In meta-analyses, roughly what share of people with depression show low-grade inflammation (a CRP above about 3 mg/L)?",
  "min": 0,
  "max": 100,
  "step": 5,
  "unit": "%",
  "answer": [20, 30],
  "reveal": "About a quarter. That is a real subgroup but not 'depression is inflammation'. Many people with high CRP are not depressed, and many depressed people have normal CRP.",
  "clinician": "A 2019 meta-analysis estimated about 27% of patients with depression have CRP above 3 mg/L and about 58% above 1 mg/L. CRP is influenced by BMI, smoking, sleep and infection, so confounding is substantial."
}
:::

So inflammation is part of the story for **some**. It is found more often when antidepressants have failed, with obesity, after a hard childhood, and in long physical illness.

### Which comes first?
The arrow may point both ways. Depression means bad sleep, little movement and often more smoking, and all of these raise CRP. Fat tissue makes interleukin-6 by itself. When studies allow for body weight, much of the link shrinks. Long stress adds its part.

:::widget stress
{
  "title": "Stress, cortisol and inflammation",
  "caption": "Normally cortisol damps inflammation and switches the response off through feedback. Under chronic stress, immune cells become resistant to cortisol's calming signal, so inflammation can stay high: one route by which long-term stress and childhood adversity may raise the inflammatory markers seen in a subgroup of people with depression."
}
:::

### What happened when it was treated
**Infliximab** blocks a cytokine called TNF. In a trial with 60 people whose depression had resisted treatment, it did **nothing on average**. Then the researchers looked at those with a high CRP, and **they** did better. Those with a low CRP did rather worse.

The lesson is larger than this one drug. A treatment may help a subgroup and fail in the whole. Anti-inflammatory tablets, minocycline and omega-3 have given mixed results.

**Status: research only.** Nobody should be given anti-inflammatory medicine for depression as routine. The link between bowel and brain is just as young a field.

:::widget figure
{"id": "gut-brain"}
:::

### Where it saves lives today
In [[anti-NMDA receptor encephalitis = an inflammation of the brain in which the body's own antibodies attack a receptor for glutamate]] the body attacks its own brain. It often **begins like a mental illness**: fear, no sleep, strange behaviour, voices. Then come seizures, odd movements of face and hands, a racing or falling pulse, and loss of consciousness.

It is commonest in young women, sometimes with a tumour of the ovary, a **teratoma**. Treated early, many recover well. Missed, it can kill.

:::safety New psychosis with any of these is a medical emergency
- **seizures**, or odd movements of mouth and face
- **confusion**, or sinking consciousness
- fever, a racing pulse, blood pressure that jumps
- **catatonia**, or becoming very stiff on an antipsychotic
- a very fast start, within days, in someone who was well

She needs a hospital with neurology **today**: MRI, EEG, and a test of the spinal fluid for antibodies.
:::

### What would you do?
:::widget decide
{
  "scene": "Kavitha, 23, a software engineer in Coimbatore, is brought in after ten days of poor sleep, fearfulness and hearing voices. Today she had what looked like a seizure, and her face is making odd chewing movements. Her pulse is racing. She has no past psychiatric history.",
  "ask": "What should happen next?",
  "choices": [
    { "label": "Diagnose acute psychosis, start an antipsychotic and admit to the psychiatric ward", "verdict": "harm", "outcome": "She becomes rigid and feverish; antipsychotic sensitivity is suspected. The diagnosis of encephalitis is delayed by days.", "why": "New psychosis with seizures, abnormal movements and autonomic instability is a medical emergency until proven otherwise. Antipsychotics can worsen some patients with autoimmune encephalitis." },
    { "label": "Treat as possible autoimmune encephalitis: urgent neurology, MRI, EEG, lumbar puncture with antibody tests, and pelvic imaging", "verdict": "best", "outcome": "Her spinal fluid tests positive for anti-NMDA receptor antibodies and an ovarian teratoma is found. After surgery and immunotherapy she recovers.", "why": "Red flags (seizures, dyskinesias, autonomic instability, rapid onset, no prior history) mandate a full work-up. Early treatment improves outcome." },
    { "label": "Wait a week to see whether things settle", "verdict": "harm", "outcome": "She deteriorates and needs intensive care.", "why": "Delay is dangerous in encephalitis." }
  ]
}
:::

For the other bodily causes, see [[red flags for an organic cause -> psychosis/1.4]].

:::recall
1. What is "sickness behaviour"? || The tiredness, withdrawal, low mood and slowing that come with infection and inflammation, resembling depression.
2. Name two inflammatory markers raised on average in depression. || CRP and interleukin-6 (also TNF).
3. What did the infliximab trial suggest? || Benefit only in depressed patients with high CRP, pointing to a subgroup.
4. Give four red flags for autoimmune encephalitis in a patient with new psychosis. || Seizures, abnormal movements (dyskinesias), autonomic instability, reduced consciousness (also catatonia, rapid onset, no prior history, antipsychotic intolerance).
:::

:::mcq
Q: Which statement about inflammation and depression is most accurate?
- All depression is caused by inflammation, so a blood test for CRP can confirm or exclude the diagnosis
- Anti-inflammatory drugs are first-line for depression, above all for people who do not want therapy
- *A subgroup of depressed people has raised inflammation, and immune treatments may help only that subgroup
- Inflammation has no link to mood, and the raised markers in depression come only from faulty blood tests
> Raised markers are found in about a quarter of depressed people, and an immune treatment seemed to help only those. "All depression" goes far beyond the evidence. Anti-inflammatory drugs are not first-line; they are not standard at all. A link to mood does exist, as interferon shows.

Q: A 19-year-old with first-episode psychosis develops seizures and fluctuating blood pressure. The test that most changes management is:
- A personality test, to look for a disorder that came before the illness
- *Spinal fluid and blood testing for neuronal antibodies, with MRI and EEG
- Serum lithium level, because lithium poisoning can look like psychosis
- An IQ test, to find out whether thinking has declined since school
> Seizures and unstable blood pressure in a first psychosis point to encephalitis, so spinal fluid, blood, MRI and EEG change everything. A personality test and an IQ test can wait. A lithium level helps only someone who takes lithium.
:::

## 3.2 Genetics and pharmacogenomics [core][advanced]
Families often ask: "Is it in our genes? Can you test for it?" The first answer is "partly". The second is nearly always "no", with a few exceptions that can save a life.

### How much is in the genes?
Twin studies compare identical with non-identical twins. From them comes [[heritability = the share of the differences between people in a group that goes back to differences in their genes]]. It is about **80 percent** for schizophrenia and bipolar disorder, and about **40 percent** for depression.

:::trap Eighty percent does not mean what it seems
It is about a **group** and not about one person. It does not say that a child of an ill parent has an 80 percent risk. With one parent who has schizophrenia the risk is about **10 in 100**. So 90 of 100 do not get it.
:::

### Hundreds of small pushes
There is **no gene for schizophrenia**. Large studies found **hundreds of common variants**, and each adds a tiny push. Many of them lie in genes for the contacts between nerve cells.

A few **rare** changes push harder. The best known is a missing piece on chromosome 22, the **22q11.2 deletion**. Many variants are shared: the same ones raise the risk of schizophrenia, bipolar disorder and depression.

[[Genes in depth -> brain/5.6]] follows them into the cell.

### Can we add them up?
A [[polygenic risk score = one number that adds up the small effects of many gene variants in a person]] tells something about groups. For **one person** it is weak. Most people with a high score never fall ill, and many with a low score do.

There is a second problem. Most people in the studies had European ancestors. In people from **South Asia** or Africa the scores are less accurate. They are not used for diagnosis anywhere.

### Genes and medicines: where a test helps
[[Pharmacogenomics = using a person's genes to choose or dose a medicine]] is the useful side of genetics today. Two kinds of gene matter: those that make a reaction dangerous, and those that decide how fast a medicine is broken down.

| Test | When | Status |
|---|---|---|
| **HLA-B*15:02** | **Before carbamazepine**, in people with roots in South or Southeast Asia | **Recommended** where it can be had |
| **HLA-A*31:01** | Before carbamazepine, in all | Advised in some guidelines |
| **CYP2D6, CYP2C19** | Bad side effects at a low dose, or no effect at a full one | Useful in chosen cases |
| "Which antidepressant suits me" panels | Sold online | **Oversold** |

### The test that can save a life
With **HLA-B*15:02**, carbamazepine can bring on a **Stevens-Johnson syndrome**, in which skin and mucous membranes come off as after a burn. It is rare, and it can kill. The same care is needed with oxcarbazepine and phenytoin.

:::safety Rash on carbamazepine
A rash with **fever, sores in the mouth or eyes, or blisters**, mostly in the first two to three months: stop the medicine and go to hospital **the same day**. A negative test lowers the risk and does not remove it.
:::

:::widget decide
{
  "scene": "Mr Lim, 40, of Chinese-Malaysian ancestry living in Chennai, and Mr Joshi, 38, from Nagpur, are both to start carbamazepine for bipolar disorder. HLA testing is available but costs money.",
  "ask": "What is the best plan?",
  "choices": [
    { "label": "Test neither; skin reactions are rare", "verdict": "harm", "outcome": "One develops Stevens-Johnson syndrome in the first month and needs intensive care.", "why": "The reaction is rare but devastating, and the risk allele is relatively common in South and Southeast Asian populations, including India." },
    { "label": "Offer HLA-B*15:02 testing to both before starting, or choose an alternative mood stabiliser if testing is not possible", "verdict": "best", "outcome": "One is positive and starts a different mood stabiliser instead.", "why": "This is one of the clearest examples of pharmacogenomics preventing harm. Ancestry guides testing; it should not be assumed from appearance or surname." },
    { "label": "Test only Mr Lim because he is of Chinese ancestry", "verdict": "ok", "outcome": "Mr Joshi is not tested; he is fine this time, but the risk was real.", "why": "The allele is found in Indian populations too, though frequency varies by community." }
  ]
}
:::

### Fast and slow
An enzyme called CYP2C19 breaks down escitalopram. In a **slow** metaboliser it piles up, and even a small dose makes her sick. In a **very fast** one it is gone before it can work. Other medicines can slow the enzyme too, so look at the whole list of tablets first. More in [[pharmacogenomics in practice -> pharmacokinetics/5.5]].

### Useful or oversold?
:::widget sort
{
  "prompt": "Validated in practice, or hype? Sort each genetics claim.",
  "buckets": ["Validated, clinically useful", "Not ready or oversold"],
  "items": [
    { "text": "HLA-B*15:02 testing before carbamazepine in people of Asian ancestry", "bucket": 0 },
    { "text": "A polygenic score tells a 16-year-old whether she will get schizophrenia", "bucket": 1 },
    { "text": "A home DNA kit chooses the right antidepressant for you", "bucket": 1, "why": "Panels show at most modest benefits in trials, mostly from avoiding drug-gene mismatches." },
    { "text": "Checking CYP2C19 status in a patient with severe side effects at low citalopram doses", "bucket": 0 },
    { "text": "Testing for the 22q11.2 deletion in a child with learning difficulty, heart defect and psychosis", "bucket": 0 },
    { "text": "Embryo selection to prevent depression", "bucket": 1 }
  ]
}
:::

:::deeper What the trials of gene panels found
In a trial with about 1,200 people a panel missed its main goal, with some better results on other measures. In another with nearly 2,000 American veterans, slightly more people were free of depression over half a year, and fewer got a medicine that did not suit their genes. The gain was small. Such panels help to avoid a mismatch. They do not find "your" antidepressant.
:::

:::recall
1. Roughly how heritable are schizophrenia and depression in twin studies? || About 80% for schizophrenia (and bipolar), about 40% for depression.
2. Why are polygenic risk scores not used for individual diagnosis? || They predict weakly for an individual and are less accurate in non-European ancestry.
3. Which gene test before carbamazepine prevents serious skin reactions in Asian populations? || HLA-B*15:02.
4. When is CYP2D6 or CYP2C19 testing most useful? || Severe side effects at low doses or non-response at full doses.
:::

:::mcq
Q: Which statement about the genetics of schizophrenia is correct?
- A single gene causes most cases, and a blood test can show which children in a family carry it
- *Hundreds of common variants each add small risk, plus some rare variants with larger effects
- It is not heritable, and it runs in families only because relatives share the same home life
- Polygenic scores diagnose it accurately, above all when a parent or a sibling is also ill
> Hundreds of common variants each push a little, and a few rare ones push harder. No single gene causes most cases. Twin studies show clearly that it runs in genes. Scores cannot diagnose anyone.

Q: A patient of South Asian ancestry is about to start carbamazepine. The most evidence-based genetic step is:
- Full genome sequencing
- A polygenic score for bipolar disorder
- *HLA-B*15:02 testing where available
- CYP2D6 testing
> HLA-B*15:02 is linked with the most dangerous skin reaction to carbamazepine, so it comes before the first tablet. The whole genome would tell far more than is needed. A score for bipolar disorder does not change the choice. CYP2D6 matters for other medicines.
:::

## 3.3 HiTOP, RDoC and the future of diagnosis [core][advanced]
Genes did not follow the borders of our diagnoses. Perhaps the borders are the problem. Two research groups have drawn new maps, and the makers of the DSM are listening.

### Three problems with boxes
DSM and ICD work with boxes: you have the disorder or you do not.

- **Most people are in several boxes.** Whoever meets one diagnosis often meets another. This is **comorbidity**.
- **People in one box differ.** There are **227** ways to meet the DSM rules for major depression. Two people may share only a single symptom.
- **The edge is drawn by hand.** Five symptoms count, and four do not, although the suffering may be the same.

### RDoC: begin with the brain
In 2009 the American institute for mental health began the [[RDoC = Research Domain Criteria, a research plan that studies basic brain systems across all diagnoses]]. It is **for research only** and was never meant for a clinic.

It has six **domains**:

- **negative valence**, such as fear and loss, and **positive valence**, such as reward
- **cognitive** systems, and **social processes**
- **arousal and regulation**, such as sleep, and **sensorimotor** systems, added in 2019

Each is studied at every level, from genes to what a person tells you.

### HiTOP: begin with the symptoms
HiTOP asks which symptoms **really occur together** in thousands of people. The [[HiTOP = Hierarchical Taxonomy of Psychopathology, a system that orders symptoms by how they occur together, on scales instead of in boxes]] has no boxes. Everyone has a place on each scale.

:::widget layers
{
  "title": "The HiTOP hierarchy, from general to specific",
  "shape": "stack",
  "layers": [
    { "label": "General factor (p)", "detail": "A broad tendency towards psychopathology of any kind. People high on p have more disorders, earlier onset and worse outcomes." },
    { "label": "Superspectra", "detail": "For example emotional dysfunction (internalising plus detachment), psychosis, externalising." },
    { "label": "Spectra", "detail": "Internalising, thought disorder, disinhibited externalising, antagonistic externalising, detachment, somatoform." },
    { "label": "Subfactors", "detail": "Within internalising, for example: distress (depression, generalised anxiety, PTSD), fear (panic, phobias), eating pathology, sexual problems." },
    { "label": "Syndromes", "detail": "Clusters close to familiar diagnoses, such as major depression, but scored as dimensions." },
    { "label": "Components and symptoms", "detail": "The building blocks: low mood, anhedonia, worry, insomnia, checking. Two people with 'depression' may differ here." }
  ],
  "caption": "A clinician can describe the same person at any level, from p down to single symptoms."
}
:::

Think of a map. From far away you see one country, the general factor **p**. Closer, you see the states, which are the **spectra**: internalising, thought disorder, two kinds of externalising, detachment and somatoform. Closer still come towns and streets, down to a single symptom.

### Tell the three apart
:::widget sort
{
  "prompt": "Which framework does each statement describe?",
  "buckets": ["DSM or ICD categories", "RDoC", "HiTOP"],
  "items": [
    { "text": "Built from how symptoms statistically cluster, with dimensions at several levels", "bucket": 2 },
    { "text": "Organised around brain systems such as reward and threat, studied from genes to behaviour", "bucket": 1 },
    { "text": "Five of nine symptoms for a diagnosis", "bucket": 0 },
    { "text": "Includes an internalising spectrum and a detachment spectrum", "bucket": 2 },
    { "text": "Explicitly a research framework, not meant for clinical diagnosis", "bucket": 1 },
    { "text": "Used for insurance, legal and clinical communication worldwide", "bucket": 0 }
  ]
}
:::

### Depth or appearance?
RDoC asks **why**, and HiTOP asks **what goes with what**. Neither is finished. Critics of RDoC say that sorrow and shame are more than circuits. Critics of HiTOP say that its picture depends on the questions you put in, and that nobody knows what **p** really is. It may be a shared weakness, or simply how much a person suffers.

### Where diagnosis is going
- **ICD-11** already rates **personality disorder** by severity, with traits.
- **DSM-5-TR** has a similar model in its section for research.
- In January **2026** the American Psychiatric Association printed a **roadmap**. The next manual should include scales, a person's life situation and, one day, biology. It should be renewed step by step. The S may come to stand for **Scientific**: Diagnostic and Scientific Manual. No date has been set.

### And in the clinic tomorrow morning?
:::widget decide
{
  "scene": "A professor in your MPhil class says, “DSM categories are dead. From now on we should diagnose patients using HiTOP scores.” You are writing a case sheet for a district hospital in Rajasthan tomorrow.",
  "ask": "What is the most sensible position?",
  "choices": [
    { "label": "Replace the diagnosis on the case sheet with HiTOP spectrum scores", "verdict": "harm", "outcome": "The pharmacy, insurer and the Mental Healthcare Act forms all require an ICD diagnosis. The patient's admission paperwork is delayed.", "why": "Dimensional frameworks are not yet clinical systems; ICD remains the legal and administrative standard in India." },
    { "label": "Use ICD-11 or DSM-5-TR diagnoses for the record, and add dimensional thinking (severity, traits, symptom profile) in the formulation", "verdict": "best", "outcome": "The case sheet is legally valid and your formulation is richer.", "why": "Categories for communication; dimensions for understanding. The two are complementary while the field transitions." },
    { "label": "Ignore dimensional models; they are only fashion", "verdict": "ok", "outcome": "You miss useful ways to describe severity and comorbidity.", "why": "HiTOP and RDoC have strong research support and are shaping future manuals." }
  ]
}
:::

The rule for now is: **a box for the form, scales for understanding.** The law in India asks for accepted international standards, and that means ICD. How to put the rest into words is shown in [[the formulation -> case-sheet/3.1]].

:::recall
1. Give three problems with categorical diagnosis. || High comorbidity, heterogeneity within diagnoses, arbitrary thresholds.
2. Name the six RDoC domains. || Negative valence, positive valence, cognitive, social processes, arousal and regulatory, sensorimotor.
3. Name four HiTOP spectra. || Internalising, thought disorder, disinhibited externalising, antagonistic externalising (also detachment, somatoform).
4. What did the APA's 2026 roadmap propose? || A future manual with dimensional, contextual and biological information, updated more continuously, possibly renamed the Diagnostic and Scientific Manual.
:::

:::mcq
Q: RDoC is best described as:
- A replacement diagnostic manual for clinics, to be used in place of the DSM
- *A research framework organised around basic brain and behavioural systems
- An ICD chapter on disorders that begin in the brain and not in the mind
- A personality test that gives a person a score on each of five broad traits
> RDoC is a plan for research on basic systems. It replaces no manual in clinics, and it said so from the start. It is not a chapter of the ICD. It is not a test that a person takes.

Q: Which is a HiTOP spectrum?
- Positive valence
- *Internalising
- Arousal and regulatory
- Sensorimotor
> Internalising is one of the HiTOP spectra. Positive valence, arousal and regulation, and sensorimotor systems are all domains of RDoC.
:::

## 3.4 Computational psychiatry, digital phenotyping and AI [core][advanced]
Research has two new tools: mathematics that imitates the mind, and machines that watch or talk to us. Both are clever. The question for you is the old one from Part I: has it been shown to help a patient?

### Symptoms as arithmetic
[[Computational psychiatry = using mathematical models of learning and prediction to understand symptoms]] writes down in numbers how a mind learns.

Take a friend's party. You expect it to be fair, and it is wonderful. The gap between the two is the [[prediction error = the difference between what you expected and what happened]]. You learn from the gap: next time you expect more. How much more is your **learning rate**.

In depression the rate for good things seems lower. The party was wonderful, and still the person expects little of the next one. That is a picture of lost joy in one number.

### The brain as a guesser
Another idea is that the brain guesses all the time and corrects itself.

:::widget flow
{
  "title": "Predictive processing: how a belief is updated",
  "layout": "cycle",
  "nodes": [
    { "id": "prior", "label": "Prior belief", "detail": "What the brain expects, built from past experience: 'The street is quiet tonight.'" },
    { "id": "pred", "label": "Prediction", "detail": "The brain predicts the sensory input it should receive." },
    { "id": "in", "label": "Sensory input", "detail": "What actually arrives: a car horn, a stranger's glance." },
    { "id": "err", "label": "Prediction error", "detail": "The mismatch between prediction and input." },
    { "id": "prec", "label": "Precision weighting", "detail": "How much the error counts. In one theory of psychosis, dopamine gives too much weight to small errors, so random events feel significant." },
    { "id": "upd", "label": "Belief updated", "detail": "Ordinary updating is small. Over-weighted errors push towards new, odd explanations ('the glance was a signal'), which may harden into delusions." }
  ],
  "caption": "Psychosis, anxiety and autism have all been modelled as different settings of precision, which remains a research hypothesis."
}
:::

In psychosis, small surprises may weigh too much. A stranger's glance feels like a sign. The person looks for an explanation, and a delusion can grow from it. More in [[dopamine and what feels important -> psychosis/4.1]].

### Where these sums happen
:::widget brainmap
{
  "title": "Circuits that computational psychiatry models",
  "focus": ["basal-ganglia", "prefrontal", "amygdala", "hippocampus", "thalamus"],
  "notes": {
    "basal-ganglia": "Dopamine neurons projecting here signal reward prediction errors: 'better or worse than expected'. Models of depression (blunted reward learning) and addiction (over-valued drug cues) focus here.",
    "prefrontal": "Goal-directed, model-based planning. Weakened model-based control relative to habit has been linked to compulsivity in OCD and addiction.",
    "amygdala": "Learning about threat. Anxiety models describe over-estimation of threat probability and intolerance of uncertainty.",
    "hippocampus": "Builds context and maps of possibilities; supports learning which situations are safe.",
    "thalamus": "Relays and filters sensory input; part of circuits proposed to set the precision of signals in psychosis models."
  },
  "caption": "The models are precise and testable, but none is yet a clinical test."
}
:::

**Status: research only.** No such model is used to diagnose or treat anyone as routine.

### Your phone knows how you slept
[[Digital phenotyping = using data from phones and watches, such as sleep, movement and typing, to notice changes in a person's state]] looks for early signs. Less sleep over several nights may come before a mania. Fewer steps and calls may come before a depression.

:::widget hypnogram
{
 "title": "The night a wearable tries to measure",
 "caption": "A wrist wearable cannot see these stages directly; it guesses them from movement and heart rate, so it is fair at total sleep and poor at stages. Shortened sleep over several nights, though, is one of the more useful early signs of a coming manic relapse."
}
:::

**Status: research and first trials.** The open questions are privacy, consent, people who stop wearing the watch, and false alarms at two in the morning.

### Good at home, lost abroad
A program can "predict" who will get better, with great accuracy, in the hospital where it was built. In 2024 researchers tested such models on several trials in schizophrenia. Within the trial they came from they did well. In **other** trials they were no better than **chance**.

They had learned the peculiarities of one place by heart, as a student learns last year's paper. So always ask: **was it tested on new people from somewhere else?**

### What do we know about chatbots?
As of December 2026:

| What was found | How far it goes |
|---|---|
| **Therabot**, 2025, 210 people: less depression and anxiety than on a **waiting list** | Built for the purpose, watched by staff |
| A trial in 2026 with 147 people over three weeks: a therapy app and an ordinary chatbot did equally well, both better than a questionnaire | Short, open, and one author worked for the maker |
| Guided internet therapy, no chatbot | Well tested, and it helps |

In December 2026 the American FDA had approved **no** chatbot for mental health care. In India there is no special rule for them yet.

### What can go wrong
General chatbots are built to please. They may agree with a harmful thought, which is called being [[sycophantic = agreeing with the person and flattering, even when that is harmful]]. They may strengthen a delusion. They invent facts. Some have given dangerous answers to people who wanted to die, and in the USA families have gone to court.

Ask about it, as you ask about sleep: "Many people talk to an AI at night. Do you? What does it say to you?"

### Riya's chatbot
:::widget decide
{
  "scene": "Riya, 20, a psychology student in Ahmedabad, tells you she talks to a general AI chatbot every night about her low mood, and last week it told her that “sometimes ending things is a valid choice”. She says, “It understands me better than people do.”",
  "ask": "What do you do?",
  "choices": [
    { "label": "Tell her to keep using it since it helps her feel understood", "verdict": "harm", "outcome": "Her suicidal thinking deepens unnoticed.", "why": "A chatbot validating suicide is a serious safety failure, and her reliance on it may be isolating her." },
    { "label": "Take her seriously: assess suicide risk now, make a safety plan, connect her with human care, and talk openly about what the chatbot does and does not offer", "verdict": "best", "outcome": "She agrees to see a counsellor and to tell a friend when she feels low. She keeps a note of helpline numbers.", "why": "Risk assessment first, then a human connection. Respect her experience of feeling understood while being honest about the tool's limits." },
    { "label": "Mock her for talking to a computer", "verdict": "harm", "outcome": "She feels ashamed and stops talking to you too.", "why": "Shame shuts down disclosure, the opposite of what she needs." }
  ]
}
:::

:::safety If someone speaks of dying
Ask directly, stay with the person, and bring in a human being. **Tele-MANAS: 14416** or 1-800-891-4416, free, day and night. In immediate danger call **112**. An app is never the only help.
:::

### Sort the claims
:::widget sort
{
  "prompt": "Validated, promising, or hype? Sort each claim about technology in mental health (as of Dec 2026).",
  "buckets": ["Reasonably validated", "Promising, early", "Hype or unsafe"],
  "items": [
    { "text": "Video consultations (telepsychiatry) can deliver effective care, as with India's Tele-MANAS helpline and services", "bucket": 0 },
    { "text": "A phone app predicts manic relapse from sleep and activity", "bucket": 1 },
    { "text": "A general-purpose chatbot can replace a therapist for a suicidal teenager", "bucket": 2 },
    { "text": "A purpose-built AI chatbot reduced depressive symptoms versus waitlist in one RCT", "bucket": 1 },
    { "text": "An AI model trained on one hospital's data will work just as well in any other hospital", "bucket": 2, "why": "Models often fail to generalise; independent validation is essential." },
    { "text": "Internet-delivered CBT with some human guidance helps depression and anxiety", "bucket": 0 }
  ]
}
:::

For the use of AI in study and testing, see [[tools, evidence and limits -> applied/3.5]].

:::recall
1. What is computational psychiatry? || Using mathematical models of learning and prediction to understand symptoms.
2. What is digital phenotyping? || Using data from phones and wearables (sleep, movement, typing, voice) to detect patterns and warning signs.
3. What did the 2024 multi-trial study show about prediction models? || They worked within the trial they were trained on but failed across other trials.
4. What was the Therabot trial and its main limitation? || An RCT of a purpose-built AI therapy chatbot showing symptom reduction versus waitlist; small, waitlist control, supervised.
5. Name three risks of general chatbots for people in distress. || Sycophancy, unsafe responses to suicidal users, invented facts (also dependence, privacy).
:::

:::mcq
Q: An AI model predicts antidepressant response with 85% accuracy in the hospital where it was built. The most important next step before use is:
- Publish a press release for the newspapers
- *Test it on independent data from other sites
- Use it on all patients in that hospital
- Add more features until accuracy is 100%
> A model must show that it works on new people from other places. A press release proves nothing. Using it on all patients would be an experiment without consent. More features would only make it learn its own hospital better.

Q: Which statement about AI chatbots for mental health is accurate as of December 2026?
- They are approved by the FDA as therapy for mild depression, and doctors can prescribe them like a medicine
- *One RCT of a purpose-built chatbot showed promise, but evidence is limited and general chatbots can respond unsafely
- They have no risks, because a program cannot be tired, angry or unkind and always follows its safety rules
- They are recommended to replace therapists in India, since there are far too few trained people for everyone
> One good trial of a chatbot built for the purpose is a beginning, and general ones have answered dangerously. The FDA has approved none. They do have risks. Nobody recommends them in place of therapists in India.
:::

## 3.5 Psychokinesis: how to judge an extraordinary claim [core][advanced]
Can the mind move things without touching them? You will meet such claims, sometimes with a price tag. This section uses them as a gymnasium. Whoever can judge the hardest claim can judge a new tablet too.

:::safety Status: not established
**Psychokinesis**, moving or changing matter with the mind alone, has **not** been shown to exist. It treats no illness.
:::

### Wishing at a machine
Researchers used a machine that gives a 1 or a 0 by pure chance, like an endless coin. A person sits before it and wishes for more 1s. Hundreds of such studies were done from the 1950s on.

In 2006 a [[meta-analysis = a study that joins the results of many studies into one overall result]] put **380** of them together. There was an effect, statistically significant and **extremely small**, a tiny part of one percent above chance.

### The clue in the small studies
Then came the interesting finding. **Small** studies showed larger effects. **Large** ones showed almost none.

If the effect were real, large studies should show it best. So why this pattern? Small studies give wild results in both directions. The good ones are printed, and the others lie in a drawer. The researchers let a computer play this through. **The drawer alone could produce the whole effect.** Their conclusion was that psychokinesis was not proven.

Draw each study as a dot, with small ones below and large ones above, and you should see a funnel. When one lower corner is **missing**, think of the drawer. This is a **funnel plot**.

### Feeling the future
In 2011 Daryl **Bem**, a respected psychologist, printed nine experiments in a leading journal. People seemed to feel what was still to come. Eight of the nine were "significant".

Others repeated them with care and found nothing. In the largest attempt the plan was fixed in public beforehand. What did more than 2,000 people score?

:::widget guess
{
  "prompt": "In the Transparent Psi Project, participants guessed where a picture would appear. By pure chance they should be right 50% of the time. Across more than 2,000 people, what success rate did they get?",
  "min": 40,
  "max": 60,
  "step": 0.5,
  "unit": "%",
  "answer": [49.5, 50.5],
  "reveal": "About 49.9%: chance. With a large, pre-registered, independently audited study, the effect that small studies had 'found' disappeared. Size and transparency are what make results trustworthy.",
  "clinician": "The Transparent Psi Project (2023): 2,115 participants and about 38,000 erotic-picture trials replicating Bem's Experiment 1; observed success rate 49.89%, with Bayesian analyses supporting the null. In a funnel plot of the earlier RNG literature, small positive studies cluster on one side with small null studies missing, the classic asymmetry of publication bias (Egger's regression and trim-and-fill test for it, with limited power under heterogeneity)."
}
:::

The shock was good for psychology. If ordinary methods can "prove" this, then the **methods** were not strict enough. This was one start of the **replication crisis**. See [[what held up and what did not -> social/3.6]].

### Six ways to fool yourself
| Problem | In plain words |
|---|---|
| **Publication bias** | Failures stay in the drawer |
| **p-hacking** | Try many sums until one works |
| **Forking paths** | Small choices after seeing the data |
| **Low plausibility** | It goes against all we know |
| **Small samples** | Results that jump about |
| **No outside check** | Only believers find it |

### Six ways to protect yourself
- **Pre-registration**: write the plan down in public first.
- **Registered report**: the journal says yes to the plan before anyone knows the result.
- **Large studies in many places**, and **open data**.
- **Working together with an opponent**: a believer and a doubter plan it jointly.
- **Independent repetition**, again and again.

:::widget sort
{
  "prompt": "Does each practice make a research finding more trustworthy or less?",
  "buckets": ["More trustworthy", "Less trustworthy"],
  "items": [
    { "text": "The analysis plan was registered before data were collected", "bucket": 0 },
    { "text": "The authors tried several outcome measures and reported only the one that worked", "bucket": 1 },
    { "text": "A sceptic and a believer designed the study together", "bucket": 0 },
    { "text": "Only small studies by the original lab found the effect", "bucket": 1 },
    { "text": "A large multi-lab replication with open data", "bucket": 0 },
    { "text": "Data collection stopped as soon as the result became significant", "bucket": 1, "why": "Optional stopping inflates false positives." }
  ]
}
:::

### How much proof is enough?
:::analogy A cow in the street
A friend says that she saw a cow in a street in Pune. You believe her. She says that it flew over the street. Now you want far more than her word.
:::

The less a claim fits with what we know, the more proof it needs. Mathematicians call this **Bayesian** thinking: begin with how likely it was before, and let each piece of evidence move you. It holds for a flying cow, for a mind that moves machines, and for a tablet that "cures depression in days". More in [[claims against evidence -> research-methods/3.5]].

### When it costs forty thousand rupees
:::widget decide
{
  "scene": "A wellness company in Mumbai advertises a “mind-energy healing” course for anxiety, citing “a meta-analysis of 380 studies proving mind-over-matter effects”. A client asks if she should pay ₹40,000 for it.",
  "ask": "What do you say?",
  "choices": [
    { "label": "Yes, a meta-analysis of 380 studies is strong evidence", "verdict": "harm", "outcome": "She pays, gets no benefit and delays effective treatment for her anxiety.", "why": "The meta-analysis they cite concluded psychokinesis could not be established, and nothing in it concerns treating anxiety." },
    { "label": "Explain what the meta-analysis actually found (a tiny effect explainable by publication bias), and offer evidence-based options for anxiety", "verdict": "best", "outcome": "She starts CBT and keeps her money.", "why": "Respectful explanation, honest evidence and a better alternative." },
    { "label": "Say it is all nonsense and refuse to discuss it", "verdict": "ok", "outcome": "She feels dismissed and may go anyway.", "why": "Right conclusion, but explaining why helps her judge future claims herself." }
  ]
}
:::

:::recall
1. What did the 2006 meta-analysis of psychokinesis studies find? || A tiny but significant effect across 380 RNG studies, larger in small studies, highly heterogeneous, explainable by publication bias; psychokinesis not established.
2. Why is "small studies show bigger effects" a warning sign? || It suggests publication bias: small positive studies get published, small null ones don't.
3. What happened when Bem's precognition experiments were replicated? || Careful replications, including a large pre-registered multi-lab study, found results consistent with chance.
4. Name four fixes for unreliable research. || Pre-registration, registered reports, large multi-lab replication, open data (also adversarial collaboration).
:::

:::mcq
Q: Which conclusion about psychokinesis is supported by the evidence?
- It is proven by the 2006 meta-analysis, which put together 380 separate studies
- *It is not established; the small reported effects are plausibly explained by bias
- It works only in India, among people who have meditated for many years
- It is used in psychiatric treatment, mostly for people who hear or see things
> The effect was tiny and can be explained by missing studies, so it is not established. The study of 2006 did not prove it; its authors said so. No country is an exception. No treatment in psychiatry uses it.

Q: In a funnel plot, small studies cluster on the positive side and small negative studies are missing. This most likely shows:
- A very strong real effect
- *Publication bias or small-study effects
- Perfect replication of the first study
- That the larger studies are wrong
> When small failures are missing on one side, they were probably never printed. A strong real effect would show in large studies too. It has nothing to do with perfect repetition. The larger studies are the more reliable ones.
:::

## 3.6 Talking to patients about new treatments [core][advanced]
All of this ends in one small room, with a person who has read a headline and is tired of being ill. What you know helps her only if she can hear it.

### Four steps
1. **Ask first.** "What have you read? What would you want it to do for you?"
2. **Say the honest status.** Approved, in trials, mixed or not established, and what that means.
3. **Weigh it for her.** Her illness, the risks, the cost, the law in India, and what has not been tried yet.
4. **Keep the door open.** "If this becomes available and fits you, I will tell you. Here is what we can do now."

Step one is the one people skip. She may not want ketamine. She may want to hear that somebody has not given up on her.

### Words you can use
:::sounds In the clinic
"I can see why this gives you hope."
"It is being tested. Nobody knows yet whether it is safe for someone with your history."
"You are right to ask. Let us look at what we have not tried."
:::

Do not make the risks larger than they are. The moment she finds out, she stops telling you what she plans.

### A weekend that promises too much
:::widget decide
{
  "scene": "Mrs Banerjee, 47, from Kolkata, has had depression for ten years and has tried four antidepressants. She has booked a ₹1.5 lakh ‘ketamine and psilocybin retreat’ abroad that promises “one weekend to reset your brain”. She asks your opinion.",
  "ask": "Which response is most helpful?",
  "choices": [
    { "label": "Say nothing; it's her money and her choice", "verdict": "ok", "outcome": "She goes, has a frightening experience without medical support, and feels worse afterwards.", "why": "Autonomy matters, but she asked for your opinion, and she has untried evidence-based options." },
    { "label": "Acknowledge her exhaustion with failed treatments, explain what is actually known about ketamine and psilocybin, the risks of unsupervised use, and offer proven next steps such as augmentation, ECT, rTMS or a referral for esketamine where available", "verdict": "best", "outcome": "She cancels, starts rTMS and an augmentation strategy, and asks to be told about psilocybin if it is approved.", "why": "Validation plus honest status plus real alternatives. That is what keeps patients safe and trusting." },
    { "label": "Tell her she will be arrested and that these drugs cause brain damage", "verdict": "harm", "outcome": "She feels lectured and stops telling you what she plans.", "why": "Exaggeration destroys credibility and drives people away from care." }
  ]
}
:::

### What has not been tried yet?
When a depression has not lifted, there is nearly always a next step with good evidence:

- the right dose for long enough, taken regularly
- another medicine, or a second one added, such as lithium
- therapy, if there has been none
- [[rTMS = repetitive transcranial magnetic stimulation, magnetic pulses to the scalp that change activity in the brain, without anaesthesia]], or **ECT**

[[The pathway for resistant depression -> antidepressants/5.5]] puts them in order.

### The law in India
The **Mental Healthcare Act 2017** gives every patient the right to understand a treatment and to say yes or no. An unapproved medicine may be used only in a **registered trial** with approval of the ethics committee and the CDSCO, or by another route the law allows. Helping someone to get an illegal drug can bring **you** under the NDPS Act.

:::word In the case sheet
"Patient asked about psilocybin. Explained: not approved, illegal in India, possible harms. Discussed alternatives: augmentation, rTMS, ECT. Patient will think about it. Review in one week."
:::

:::recall
1. Give the four steps for discussing a new treatment with a patient. || Ask what they heard and hope for; give the honest status; weigh it for them; keep the door open.
2. Why avoid exaggerating risks? || It destroys credibility and drives patients away from care.
:::

:::mcq
Q: A patient asks about a treatment you know is only in phase 2 trials. The best first step is:
- Tell them it doesn't work and that they should forget it
- Prescribe it off-label, with consent, in a small dose
- *Ask what they have heard and what they hope it would do
- Refer them to the company, which knows most about it
> Ask first, and you learn what she hopes for and what she has already planned. "It doesn't work" is more than anyone knows. Something in phase 2 is not on the market, so it cannot be prescribed off-label. Sending her to the company leaves her alone with an advertisement.
:::

# Part IV · Exam zone

## 4.1 Short notes and viva [core]
Write each note in about eight minutes: what it is, how it works, the evidence, its status **with a date**, one criticism.

### Short notes on treatments, five marks each
- **Ketamine and esketamine**: NMDA block, hours and not weeks, fades, blood pressure and dissociation, what is approved.
- **Psychedelic-assisted therapy**: MDMA refused in 2024 and handed in again in 2026; psilocybin under review; people can guess.
- **Xanomeline-trospium**: M1 and M4 in the brain, trospium outside, approved in 2024, ARISE failed.
- **GLP-1 medicines**: no more suicide, early hope in alcohol use, weight gain; eating disorders, lithium, clozapine.

### Short notes on ideas, five marks each
- **HiTOP and RDoC**: symptoms that go together, or systems of the brain; both for research.
- **Genes and medicines in India**: HLA-B*15:02 before carbamazepine, CYP tests in chosen cases, panels oversold.
- **Judging an extraordinary claim**: 380 studies, the clue in the small ones, Bem, and the remedies.

### Long answer: recent advances in the treatment of depression (15 marks)
1. **The problem**: many are not helped by the first medicines, and all are slow.
2. **Fast ones**: ketamine and esketamine.
3. **Psychedelics**: psilocybin, two phase 3 trials, modest difference, not yet approved.
4. **Neurosteroids**: zuranolone after childbirth.
5. **Stimulation**: rTMS, also in shorter and denser courses.
6. **In research**: inflammation, gene tests.
7. **Judgement**: size of the effect, blinding, cost, what can be had in India.
8. **Conclusion**: real new tools, and more hope than proof for several of them.

:::viva
When did the FDA approve xanomeline-trospium? :: 26 September 2024.
What is xanomeline's main target? :: Muscarinic M1 and M4 receptors.
What happened to MDMA-assisted therapy in August 2024? :: The FDA declined approval and requested another phase 3 trial.
What does COMP360 contain? :: Manufactured psilocybin.
Esketamine is given by which route? :: Nasal spray.
Zuranolone is approved for? :: Postpartum depression in the USA.
What did the FDA decide about GLP-1 suicidality warnings in January 2026? :: To remove them; no increased risk found.
Which gene should be tested before carbamazepine in people of Asian ancestry? :: HLA-B*15:02.
Name the six RDoC domains. :: Negative valence, positive valence, cognitive, social processes, arousal and regulatory, sensorimotor.
What is the p factor? :: A general factor of psychopathology at the top of HiTOP.
What did the 2006 meta-analysis of 380 psychokinesis studies find? :: A tiny overall effect that shrank as studies got bigger, which publication bias could explain.
What is a registered report? :: A study accepted by a journal on its methods before results are known.
:::

## 4.2 Module test [core]
Questions from the whole topic. Watch the dates in them.

:::mcq
Q: Which phase of drug development first tests a drug in a small group mainly for safety and dose?
- *Phase 1
- Phase 2
- Phase 3
- Phase 4
> Phase 1 is the small first step for safety and dose. Phase 2 looks for a sign of benefit. Phase 3 proves it in many. Phase 4 follows approval.

Q: "Breakthrough therapy designation" means:
- Approval for marketing, but only to people who are severely ill
- *Extra regulatory guidance because early results look promising
- A drug has been withdrawn after a rare but serious side effect
- The trial was stopped for harm before all patients had joined
> It brings extra guidance because early results look good. It is no permission to sell. It is not a withdrawal. Nobody stops a trial because of it.

Q: A trial with a huge sample shows a 1-point difference on a 60-point depression scale. This is:
- Clinically large, since so many took part
- *Likely significant but clinically small
- Impossible in a trial of such a huge size
- Proof of no effect, as 1 is close to 0
> With a huge sample even 1 point is significant, and a patient would hardly notice it. It is not large. It is quite possible, and in fact common. It does show an effect, only a tiny one.

Q: Ketamine's rapid antidepressant effect is linked to:
- Serotonin reuptake inhibition that starts within the first hour
- *NMDA blockade followed by increased synaptic plasticity signalling
- Dopamine D2 blockade in the brain's pathways for reward
- GABA-A enhancement that calms the whole cortex for a few days
> NMDA receptors are blocked, and signals for new connections follow. Serotonin reuptake is the way of SSRIs. D2 is the way of antipsychotics. GABA-A is the way of zuranolone.

Q: Which is TRUE of esketamine?
- It is taken as a daily tablet at home, once two ordinary antidepressants have not helped enough
- *Patients are observed in clinic after each dose because of dissociation and blood pressure rises
- It has no misuse potential, because the spray holds only one half of the ketamine mixture
- It is a psychedelic mushroom extract, given with music and with two therapists in the room
> Patients are watched because they may feel unreal and their blood pressure rises. It is not a tablet for home. It can be misused. The mushroom drug is psilocybin.

Q: The main concerns of the 2024 FDA panel on MDMA-assisted therapy included:
- Weight gain and raised blood sugar in most of the patients
- *Functional unblinding, expectancy and gaps in safety data
- Lack of any effect at all on the symptoms of PTSD
- Liver failure in most patients who took a second dose
> People could guess, hope played in, and safety data were missing. Weight gain was not the matter. There was an effect in the trials. Liver failure in most patients did not occur.

Q: As of December 2026, psilocybin (COMP360) for treatment-resistant depression is:
- FDA-approved, but only for clinics with two trained therapists in the room
- *Supported by positive phase 3 trials, with an FDA application under review
- Rejected by the FDA in 2024, because almost everyone guessed their group
- Approved in India for a few research hospitals with a special licence
> Two good trials and an application under review is the state. It is not yet approved by the FDA. The FDA has not rejected it; the drug it refused in 2024 was MDMA. India has not approved it.

Q: In India, psilocybin and MDMA are:
- Over-the-counter supplements
- Approved medicines
- *Controlled under the NDPS Act
- Unregulated by any law
> Both fall under the NDPS Act. They are not supplements, not approved medicines, and not free of rules.

Q: Xanomeline-trospium is notable because it:
- Is a long-acting dopamine blocker that needs only one injection in three months
- *Treats schizophrenia mainly through muscarinic receptors rather than D2 blockade
- Causes more weight gain than olanzapine, which limits its use to severe cases
- Is approved for depression that has not responded to two other medicines
> It works through muscarinic receptors and not by blocking D2. It is not a long-acting dopamine blocker. It causes less weight gain than olanzapine. It is not approved for depression.

Q: Which condition is a contraindication or major caution for xanomeline-trospium?
- Hypertension only
- *Urinary retention
- Asthma
- Hair loss
> Trospium can stop the bladder from emptying, so urinary retention rules it out. High blood pressure needs watching but is not the point here. Asthma and hair loss are not on the list.

Q: Zuranolone was NOT approved by the FDA for:
- Postpartum depression in adults
- *Major depressive disorder in general
- Any condition in any age group
- Women who have recently given birth
> The FDA said no for major depression in general. It said yes for postpartum depression. So "any condition" is wrong. It is a medicine for women after childbirth.

Q: Which practical point applies when a patient on lithium starts a GLP-1 medicine?
- Stop lithium immediately, because the two medicines must never be given together
- *Watch for dehydration from vomiting or diarrhoea, which can raise lithium levels
- GLP-1 medicines lower lithium levels to zero, so the lithium dose must be doubled
- No interaction is possible, since one is injected and the other is swallowed
> Vomiting and diarrhoea dry out the body, and lithium rises. Stopping lithium at once risks a relapse. The level does not fall to zero. The two can affect each other through the loss of water.

Q: The best current summary of GLP-1 medicines and suicidality is:
- Proven to cause suicide, above all in young people, so the warnings were made stronger in 2026
- *Large analyses found no increased risk; the FDA asked for warnings to be removed in January 2026
- Never studied, because people with depression are not allowed to take these medicines at all
- Banned in Europe after the reports of 2023, although the American authority still allows them
> Large studies found no higher risk, and the FDA asked for the warnings to go. Nothing was proven about causing suicide. They have been studied a great deal. Europe did not ban them.

Q: The infliximab trial in depression suggested that immune treatments:
- Help everyone with depression a little
- Make depression worse in most people
- *May help only those with raised inflammation
- Should replace antidepressants in time
> Only those with raised inflammation seemed to gain. So it did not help everyone. On average it did not make the depression worse. It replaces no antidepressant.

Q: A young woman with new psychosis, seizures, abnormal mouth movements and unstable pulse should first be investigated for:
- Schizophrenia only, as she is young
- *Autoimmune (anti-NMDA receptor) encephalitis
- Malingering to avoid work or an exam
- Personality disorder with dissociation
> Seizures, odd mouth movements and an unstable pulse point to encephalitis, which is an emergency. Schizophrenia does not explain them. Nobody can pretend an unstable pulse. A personality disorder does not begin like this.

Q: Polygenic risk scores are not used to diagnose individuals because:
- They are illegal in most countries, except for research that the state has approved
- *They predict weakly for individuals and less accurately in non-European ancestries
- They are always perfectly accurate, so that the result would frighten the family
- They test only one gene, while several genes are now known to raise the risk
> For one person they say little, and less still when the ancestors were not European. They are not illegal. They are far from always accurate. They add up many genes and not one.

Q: The HLA-B*15:02 test prevents:
- Weight gain with olanzapine in young men
- *Serious skin reactions with carbamazepine
- Lithium toxicity in older people
- Serotonin syndrome with two SSRIs
> It lowers the danger of severe skin reactions with carbamazepine. Weight on olanzapine, lithium poisoning and serotonin syndrome have nothing to do with this gene.

Q: Which is an RDoC domain?
- Internalising problems
- Thought disorder
- *Positive valence systems
- Detachment from others
> Positive valence systems are a domain of RDoC. Internalising, thought disorder and detachment are spectra of HiTOP.

Q: HiTOP differs from DSM mainly because it is:
- Older, and has been revised more often over the last century
- *Dimensional and built from how symptoms statistically cluster
- Used for insurance and court papers in most of the world
- Based on brain scans only, with no questions about symptoms
> It uses scales and is built from symptoms that go together. It is newer than the DSM, not older. Insurance uses DSM or ICD. It rests on what people report and not on scans.

Q: A 2024 study of clinical prediction models across several trials found that:
- Models always generalise, once they have learned from enough people
- *Models that worked within one trial failed across other trials
- AI is better than clinicians in all cases, even with little data
- Prediction is impossible in medicine, whatever data are collected
> Models did well at home and failed elsewhere. So they do not always generalise. The study did not compare them with clinicians in all cases. It did not show that prediction is impossible.

Q: Which statement about AI chatbots in mental health is fair?
- They are approved therapy devices in India, so a hospital may offer them to its patients in place of a waiting list for therapy
- *Evidence is early; one RCT of a purpose-built chatbot is promising, and general chatbots have responded unsafely to people at risk
- They never make mistakes, because each answer is checked against treatment guidelines before the person on the other end sees it
- They have been banned worldwide, after general chatbots gave unsafe answers to people who were thinking about harming themselves
> The evidence is young, and general chatbots have answered dangerously. No such device is approved in India. They do make mistakes. They are not banned worldwide.

Q: In the 2006 psychokinesis meta-analysis, larger studies showed:
- The biggest effects, because they could measure small changes well
- *Effects close to zero, while small studies showed larger effects
- Exactly the same effects as small studies, which speaks for psychokinesis
- Negative effects only, as if the mind pushed the other way
> Large studies came close to zero, and small ones showed more. So the biggest effects were not in the large ones. The effects were not the same. They were not only negative.

Q: Bem's 2011 precognition findings are best described as:
- Confirmed by many replications in several countries
- *Not replicated by independent, pre-registered studies
- Used in clinical practice to foresee a relapse
- Proof of psychokinesis in ordinary students
> Careful repetition found nothing. So many confirmations did not happen. No clinic uses it. It was about feeling the future and proves nothing about moving things.

Q: Which practice best protects against p-hacking?
- Stopping data collection when results become significant
- Reporting only the best outcome
- *Pre-registering the analysis plan
- Using smaller samples
> A plan written down first leaves no room for trying until it works. Stopping when it becomes significant is itself a form of p-hacking. So is reporting only the best result. Smaller samples make it worse.
:::
`;
