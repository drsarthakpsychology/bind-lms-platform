/* Module · What's new in psychiatry, Parts I and II (Starting and Beginner). Status checked December 2026. Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: how to read "new"

## 1.1 How a new treatment becomes real [core][starting]
"Breakthrough cure for depression!" You will read this line many times in your life. Most of the treatments behind such headlines never reach a patient. Some do, and change lives.

This topic shows you what is really new, and gives each thing an honest label as of **December 2026**. But first you need the road that every new medicine must travel.

### The road from idea to pharmacy
Each stop on the road asks a different question. A headline can come from any of them, and that is the trouble. Tap each stop.

:::widget flow
{
  "title": "The road every new medicine travels",
  "layout": "chain",
  "nodes": [
    { "id": "pre", "label": "Preclinical", "detail": "Cells and animals. Most candidates stop here: they do not work, or they are toxic." },
    { "id": "p1", "label": "Phase 1", "detail": "Tens of people. Safety, dose, how the body handles the drug." },
    { "id": "p2", "label": "Phase 2", "detail": "A few hundred patients, often against placebo. Is there a signal? The biggest drop-out point in psychiatry." },
    { "id": "p3", "label": "Phase 3", "detail": "Large confirmatory trials, usually two or more. Reliable benefit and enough safety data." },
    { "id": "rev", "label": "Regulatory review", "detail": "FDA, EMA, MHRA or, in India, the CDSCO weighs benefits against risks. It can approve, restrict or say 'not yet'." },
    { "id": "p4", "label": "Phase 4", "detail": "After approval: real-world use, rare harms, who benefits most. Some drugs gain warnings here; a few are withdrawn." }
  ],
  "edgeLabels": { "p2>p3": "most fail here", "p3>rev": "file submitted" },
  "caption": "Each step answers a different question, and a headline can come from any of them."
}
:::

### What each phase asks
| Stage | Who | Question |
|---|---|---|
| **Preclinical** | Cells and animals | Could it work? Is it poisonous? |
| **Phase 1** | Tens of people | Is it safe? What dose? |
| **Phase 2** | A few hundred patients | Is there a sign that it helps? |
| **Phase 3** | Many patients, usually two trials or more | Does it really help, and is it safe enough? |
| **Review** | The regulator | Is the good larger than the harm? |
| **Phase 4** | Everyday patients, after approval | Are there rare harms? |

Phase 1 is about safety. Phase 3 is about proof. **Phase 4** comes after approval and never really ends.

### How many arrive?
Think of all the medicines for mental illness that are tested in humans for the first time. How many will ever be approved?

:::widget guess
{
  "prompt": "Of all drugs for psychiatric conditions that enter phase 1 testing in humans, roughly what percentage eventually win approval?",
  "min": 0,
  "max": 60,
  "unit": "%",
  "answer": [4, 10],
  "reveal": "Only about one in fifteen. Psychiatry has one of the lowest success rates of any field, partly because placebo responses are large and our measures are noisy.",
  "clinician": "Industry analyses of clinical development success rates (for example a large analysis of development programmes from 2011 to 2020) put the likelihood of approval from phase 1 for psychiatric indications at roughly 6 to 8%, below the all-indication average of about 8%, with the largest attrition at phase 2."
}
:::

### Who says yes?
A [[regulator = the public authority that decides whether a medicine may be sold in a country]] reads all the evidence and decides. In the United States it is the **FDA**, in the European Union the **EMA**, in Britain the **MHRA**.

In India it is the **CDSCO**, headed by the Drugs Controller General. A yes in America is **not** a yes in India. So whenever you hear "approved", add two questions: **by whom**, and **for what?**

### Words that sound like a yes
:::define Topline results
The first short summary of a trial, given out by the company before the full study has been checked by others and printed.
:::

- **Breakthrough therapy designation**: early results look good, so the regulator gives extra advice. It is not approval.
- **Fast track, priority review, rolling submission**: the paper moves faster. Not approval.
- **Complete response letter**: a formal "not yet", with the reasons.

:::widget sort
{
  "prompt": "Which phrases mean the treatment is actually approved, and which do not?",
  "buckets": ["Approved for use", "Not approval"],
  "items": [
    { "text": "“Granted breakthrough therapy designation”", "bucket": 1 },
    { "text": "“The FDA approved the drug for adults with schizophrenia”", "bucket": 0 },
    { "text": "“Positive topline results from a phase 3 trial”", "bucket": 1, "why": "Positive results are a step towards approval, not approval." },
    { "text": "“The regulator issued a complete response letter”", "bucket": 1, "why": "That is a rejection with reasons." },
    { "text": "“Rolling submission accepted”", "bucket": 1 },
    { "text": "“Marketing authorisation granted by the EMA”", "bucket": 0 }
  ]
}
:::

### Five questions for any news
1. Was the trial **registered** before it began, with the same main question as in the report?
2. **Compared with what?** A dummy pill, another medicine, or nothing?
3. Could people **guess** which treatment they had?
4. **How big** is the difference?
5. Has anyone **independent** found the same?

Indian trials are listed in the public register CTRI, where anyone can look them up.

:::recall
1. Name the phases of drug development and the question each answers. || Phase 1 safety and dose; phase 2 signal of efficacy; phase 3 reliable efficacy and safety; phase 4 real-world and rare harms.
2. Which body approves new drugs in India? || The CDSCO, headed by the Drugs Controller General of India.
3. Give three phrases that sound like approval but are not. || Breakthrough therapy designation, fast track or priority review, positive topline results (also rolling submission).
:::

:::mcq
Q: A news report says a new depression drug "received breakthrough therapy designation". This means:
- It is now available in pharmacies, and any psychiatrist may prescribe it for severe depression
- *The regulator will give extra guidance because early results look promising; it is not approved
- It has passed phase 3, and only the final signature of the regulator on the papers is missing
- It is approved in India as well, because breakthrough status counts in all other countries
> Designation brings more advice from the regulator because early results look good. It is not in pharmacies, since nobody has approved it yet. It need not have passed phase 3, and often it has not. It says nothing at all about India.
:::

## 1.2 Reading the evidence: effect sizes, placebo and blinding [core][starting]
You know the road now. To judge what is found on the way, you need four ideas. With them you can read almost any medical headline.

### How big is the difference?
A result can be real and still too small to matter. In a very large trial even a tiny difference becomes [[statistically significant = unlikely to be only chance, which says nothing about how large or useful it is]].

So look at the size. On the MADRS, a depression scale from 0 to 60, a difference of 2 points between two groups is small. Six points is large for psychiatry.

**Cohen's d** measures size on one common ruler: about **0.2 is small, 0.5 medium, 0.8 large**. Antidepressants compared with a dummy pill come to about 0.3.

:::widget curve
{
 "kind": "normal",
 "second": 0.3,
 "title": "What an effect size of 0.3 looks like",
 "caption": "The curves still overlap almost completely: many people on placebo do better than many on the drug."
}
:::

### How many must be treated?
The [[number needed to treat = how many people must get the treatment for one more person to benefit]], or **NNT**, is the most honest number. If 40 of 100 people get better on the medicine and 30 of 100 on the dummy pill, then 10 more got better. You treated 100 for that, so the NNT is **10**.

A small NNT is good. For antidepressants it is roughly 6 to 9.

### People get better on a dummy pill too
A [[placebo = a dummy treatment that looks real and has no active medicine in it]] is not "nothing". How many people with depression improve clearly on it?

:::widget guess
{
  "prompt": "In typical antidepressant trials, roughly what percentage of people on placebo meet the 'response' threshold (about a halving of symptoms)?",
  "min": 0,
  "max": 80,
  "unit": "%",
  "answer": [30, 45],
  "reveal": "Roughly a third or more. That is why a single uncontrolled study claiming that most people improved tells you very little.",
  "clinician": "Placebo response rates in modern antidepressant RCTs commonly fall in the 30 to 40% range and have risen over decades; drug-placebo differences in response are usually around 10 to 15 percentage points (NNT roughly 6 to 9). A large 2018 network meta-analysis of 21 antidepressants found every one more effective than placebo, with modest differences between them."
}
:::

Why so many? Hope helps. So does being seen each week by someone who cares. And people join a trial when they feel worst, so many would have become better anyway.

A simple habit follows. When you hear "70 percent improved", ask: **compared with what?** Without a comparison the number tells you next to nothing.

:::widget decide
{
  "scene": "A headline reads: “New pill cures depression in days! 70% of patients improved.” The trial had 40 people, no placebo group, and was run by the company.",
  "ask": "What is the most accurate response?",
  "choices": [
    { "label": "Start recommending it; 70% is very high", "verdict": "harm", "outcome": "People pay for an unproven pill and delay treatments that work.", "why": "Without a placebo group, you cannot tell drug effect from placebo response and natural recovery, which can be as high in depression." },
    { "label": "Note it as an early, uncontrolled signal; wait for randomised, placebo-controlled trials and independent replication", "verdict": "best", "outcome": "Two years later the controlled trial shows a small difference. The early hype was mostly placebo.", "why": "Small, open, sponsor-run studies are where ideas start, not where they are proven." },
    { "label": "Dismiss it completely because a company ran it", "verdict": "ok", "outcome": "You are right to be cautious, but company trials are how most medicines reach patients.", "why": "Sponsorship is a reason for scrutiny, not automatic rejection. Judge the design." }
  ]
}
:::

### When everybody can guess
In a good trial nobody knows who got the real medicine. This is **blinding**. But some medicines betray themselves. After a strong psychedelic, the person knows. This is called [[functional unblinding = when the obvious effects of a drug let people guess that they got the real one]].

Then hope does part of the work, and the medicine looks better than it is. The people in the dummy group are disappointed, which makes the gap still wider.

### The studies you never see
Good news gets printed. Bad news often stays in a drawer. This is **publication bias**. Whoever reads only what is printed sees a treatment in too kind a light. Public registers help, because they show which trials were begun and never reported.

:::deeper More ways in which a result can mislead
**Surrogate outcomes**: a blood value improves and the person does not. **Outcome switching**: the trial set out to measure one thing and reports another. **Enrichment**: only people who already did well on the medicine enter the main part. **Short follow-up**: six weeks of data for an illness of many years.

There is also a "decline effect". First trials are small and look splendid. Later ones are larger and stricter, and the effect shrinks.
:::

:::recall
1. What is an NNT? || Number needed to treat: how many people must be treated for one extra person to benefit.
2. Give rough cut-offs for small, medium and large Cohen's d. || About 0.2, 0.5 and 0.8.
3. What is functional unblinding? || When obvious drug effects let participants or raters guess the treatment arm, inflating apparent benefit.
4. What is publication bias? || Positive studies are more likely to be published than negative ones, distorting the evidence.
:::

:::mcq
Q: A psilocybin trial reports that almost all participants correctly guessed whether they had received psilocybin or placebo. The main concern is:
- The dose was too low for anyone to feel a real difference between the two groups
- *Functional unblinding, which may inflate the measured benefit through expectancy
- The trial was too large, so that even a tiny difference would become significant
- Psilocybin is illegal in many countries, so the results cannot be used by doctors
> If people know what they got, hope and disappointment move the scores. The guessing says nothing about a low dose; a dose that everyone notices is hardly too low. A larger trial would not cure the problem. The law is another matter and does not change the result.

Q: A drug lowers depression scores by 1.5 points more than placebo on a 60-point scale, with a p-value well below 0.05 in a huge trial. The best summary is:
- A large, important effect for most of the patients
- *Statistically significant but clinically small
- Not significant, because 1.5 points is so little
- Proof of a cure, since the trial was so very large
> With very many people even 1.5 points on a scale of 60 becomes significant, but a patient would hardly notice it. So it is not a large effect. It is significant, because the p-value is far below 0.05. No trial of this kind proves a cure.

Q: In a trial, 50 of 100 people improve on a new medicine and 30 of 100 on placebo. How many must be treated for one more person to improve?
- 2, because half of those on the medicine improved
- *5, because twenty more in every hundred improved
- 20, because the difference was twenty people
- 80, because eighty people improved in both groups
> 50 minus 30 is 20 more in every 100, and 100 ÷ 20 is 5. The answer 2 forgets those who improve on placebo. The answer 20 is the difference itself and not the number needed. The answer 80 adds the two groups, which means nothing here.
:::

## 1.3 The frontier at a glance: a status board [core][starting]
Here is the whole topic on one page. Each new thing gets one of five labels. Read it once now, and come back when a headline makes you curious.

### Five honest labels
| Label | Meaning |
|---|---|
| **Approved** | A large regulator allows it for a stated use |
| **Promising, in late trials** | Good large trials, no approval yet |
| **Mixed** | Some good evidence, some failures, or a narrow use |
| **Research only** | Interesting, not for patients yet |
| **Not established** | The claim is far ahead of the evidence |

### New medicines, as of December 2026
| What | Status |
|---|---|
| Esketamine nasal spray, for depression that did not respond to other medicines | **Approved** in the USA, Europe and elsewhere |
| Ketamine by drip for depression | **Mixed**: works fast, used without a licence for it |
| Xanomeline-trospium for schizophrenia | **Approved** in the USA in 2024; failed as an add-on |
| Zuranolone for depression after childbirth | **Approved** in the USA (2023) and the EU (2025), only for this |
| GLP-1 medicines and the mind | **Mixed**: no sign of more suicide; early hope in alcohol use |

### Psychedelics, as of December 2026
| What | Status |
|---|---|
| Psilocybin for resistant depression | **Promising**: two good phase 3 trials. The FDA **accepted the application for review** in December 2026 |
| MDMA with therapy for PTSD | **Not approved**: refused in August 2024, handed in again in August 2026, no decision yet |
| LSD for anxiety | **Promising**: good phase 3 trials in 2026, reported by the company; not yet handed in |

None of these is approved in India, and all three are illegal there outside licensed research.

### New science and new tools
| What | Status |
|---|---|
| Treating inflammation in depression | **Research only** |
| Gene tests before a medicine | **Mixed**: a few matter, most panels are oversold |
| HiTOP and RDoC | **Research** maps that shape the next manuals |
| AI chatbots as therapy | **Mixed to unproven**, with real dangers |
| Psychokinesis | **Not established** |

### Can you label them?
:::widget sort
{
  "prompt": "Without looking back at the board, give each treatment its status.",
  "buckets": ["Approved", "Promising or mixed", "Not established"],
  "items": [
    { "text": "Esketamine nasal spray for treatment-resistant depression", "bucket": 0 },
    { "text": "Psilocybin (COMP360) for treatment-resistant depression", "bucket": 1 },
    { "text": "Moving objects with the mind (psychokinesis)", "bucket": 2 },
    { "text": "Xanomeline-trospium for schizophrenia (USA)", "bucket": 0 },
    { "text": "MDMA-assisted therapy for PTSD", "bucket": 1, "why": "Positive trials, but rejected by the FDA for now; more evidence needed. Not approved." },
    { "text": "Semaglutide for alcohol use disorder", "bucket": 1 },
    { "text": "Zuranolone for postpartum depression (USA)", "bucket": 0 }
  ]
}
:::

:::note This page grows old
Each label has a date. If you read this after the end of 2026, check the regulator's own website and not a news site.
:::

:::recall
1. Name the five status labels used in this module. || Approved; promising in late trials; mixed; research only; not established.
2. Which three newer treatments in this module are approved in the USA for psychiatric conditions? || Esketamine nasal spray (resistant depression), xanomeline-trospium (schizophrenia) and zuranolone (postpartum depression).
3. What is the status of psychokinesis? || Not established.
:::

:::mcq
Q: As of December 2026, which statement about MDMA-assisted therapy for PTSD is correct?
- It is approved by the FDA for PTSD, but only in special clinics
- *The FDA declined approval in August 2024 and asked for more evidence
- It was never tested in phase 3 trials, only in small early studies
- It is approved in India for soldiers and survivors of disasters
> The FDA declined in August 2024 and asked for more evidence. It has not approved it since, although the company applied again in 2026. Two phase 3 trials did take place, so "never tested" is wrong. India has not approved it, and it is a controlled drug there.
:::

## 1.4 Level check · Starting [core][starting]
Score 80 percent or more to open the Beginner level.

:::mcq
Q: Which trial phase first tests whether a drug works in a large number of patients reliably enough for approval?
- Phase 1
- Phase 2
- *Phase 3
- Phase 4
> Phase 3 tests in many patients whether it truly works. Phase 1 asks about safety and dose. Phase 2 looks for a first sign in a few hundred. Phase 4 comes after approval.

Q: Phase 4 studies mainly look for:
- The first safe dose in a few healthy volunteers
- *Real-world effects and rare harms after approval
- Animal toxicity, before any human takes the drug
- Breakthrough designation, to speed up the approval
> Phase 4 watches everyday use and finds rare harms. The first safe dose is found in phase 1. Animal studies come before phase 1. Breakthrough designation is given during development.

Q: In India, the body that approves new drugs is:
- The FDA
- The EMA
- *The CDSCO
- The Medical Council of India
> The CDSCO approves new drugs in India. The FDA is American and the EMA European. The Medical Council looked after doctors, not medicines, and has been replaced.

Q: A "complete response letter" from the FDA means:
- Final approval, once the last fee has been paid
- *The application is not approved yet, with reasons
- The drug is banned worldwide because of its harms
- Phase 1 can begin, since the animal data are good
> The letter means "not yet", and gives the reasons. It is the opposite of final approval. It bans nothing worldwide. Phase 1 lies years before it.

Q: "Topline results" are:
- Final peer-reviewed results, printed in full in a medical journal
- *A company's first summary of trial results, before full publication
- Results from animals, released before the first trial in people
- The regulator's decision, with the reasons for and against the drug
> Topline results are the company's own first summary. Final results are checked by other experts first. They come from people, not animals. The regulator's decision comes much later.

Q: A Cohen's d of about 0.3 is:
- Large
- *Small to modest
- Zero
- Impossible in psychiatry
> 0.3 lies between small and medium. Large would be about 0.8. Zero would be no difference at all. It is far from impossible, since antidepressants usually show about this much.

Q: An NNT of 8 means:
- 8% of people improve, and the other 92% stay as they were
- *Eight people must be treated for one extra person to benefit
- The drug works in 8 days in the average patient of the trial
- Eight trials were done before the drug was accepted as safe
> Eight people are treated for one more to benefit. It is not 8 percent. It says nothing about days. It does not count the trials.

Q: Why must new depression treatments be compared with placebo?
- Placebo is always harmful, so a good drug must prove that it harms less
- *Many people improve on placebo through hope, attention and natural recovery
- Regulators dislike active comparators and refuse trials that include them
- Placebo is a standard treatment that doctors give for mild depression
> Many improve on placebo through hope, care and natural recovery, so only the difference counts. Placebo is not harmful by itself. Regulators accept active comparators too. Placebo is not a treatment anyone should be sent home with.

Q: Functional unblinding is a particular problem for drugs that:
- Have no side effects that a patient or a rater could ever notice
- *Produce obvious subjective effects, such as psychedelics or ketamine
- Are given as injections, because people can see the needle go in
- Are cheap, because people expect little from a drug at a low price
> If a drug has effects you cannot miss, people guess that they got it. A drug without side effects is easier to hide. Injections can be given with salt water in both groups. The price does not matter here.

Q: Publication bias makes treatments look:
- Worse than they are
- *Better than they are
- Exactly as they are
- More dangerous
> Good results are printed more often, so the treatment looks better than it is. It would look worse only if failures were printed more. It is not shown exactly as it is. Danger is not what the bias adds; harms often stay hidden too.

Q: Which of these is approved in the USA for treatment-resistant depression?
- Psilocybin capsules
- MDMA-assisted therapy
- *Esketamine nasal spray
- Psychokinesis sessions
> Esketamine has been approved since 2019. Psilocybin is still under review. MDMA was refused. Psychokinesis is not a treatment.

Q: A small, open-label, company-run study with no control group reports that 80% of patients improved. The best conclusion is:
- The drug is proven, because 80% is far more than placebo reaches
- *It is an early signal that needs controlled, independent trials
- The drug is certainly useless, because the company ran the study
- It should be approved in India, where new treatments are needed
> Without a comparison we cannot tell medicine from hope and time, so it is only an early signal. It proves nothing yet. It may still turn out to be useful, so "certainly useless" is too strong. Nothing like this is ready for approval.

Q: The status of psychokinesis in this module is:
- Approved
- Promising
- *Not established
- Research only with strong evidence
> The claims go far beyond the evidence. Nobody has approved it. No good trials make it promising. It has no strong evidence, so "research only" with strong evidence is wrong.
:::

# Part II · Beginner: the new treatments

## 2.1 Ketamine and esketamine: fast-acting antidepressants [core][beginner]
Usual antidepressants need weeks. For someone who cannot bear another day, weeks are long. **Ketamine**, an old medicine for anaesthesia, can lift depression **within hours** in some people. That is new. What it cannot do is just as important.

### Another messenger
Usual antidepressants work on serotonin and noradrenaline. Ketamine works on [[glutamate = the main messenger with which nerve cells excite each other]]. It **blocks the NMDA receptor**, one of the gates that glutamate opens.

:::widget receptor
{
  "receptor": "NMDA",
  "title": "Ketamine at the NMDA receptor",
  "caption": "Ketamine acts as an antagonist here: it blocks the channel so glutamate cannot switch it on."
}
:::

### Why would blocking a gate help?
Nobody is quite sure. The leading idea is a chain. Blocking the gate first quiets the cells that act as brakes. A short burst of glutamate follows, and this starts signals for growth. New connections between nerve cells form within hours.

:::widget flow
{
  "title": "How ketamine is thought to lift mood fast",
  "layout": "chain",
  "nodes": [
    { "id": "block", "label": "NMDA receptors blocked", "detail": "Ketamine plugs the NMDA channel. One leading idea is that it acts first on NMDA receptors of calming (GABA) interneurons." },
    { "id": "dis", "label": "Brakes released", "detail": "With the interneurons quieter, the main glutamate neurons fire more: disinhibition." },
    { "id": "surge", "label": "Glutamate surge", "detail": "A brief burst of glutamate in the prefrontal cortex." },
    { "id": "ampa", "label": "AMPA receptors activated", "detail": "The glutamate acts on AMPA receptors, which are not blocked." },
    { "id": "bdnf", "label": "BDNF and mTOR signalling", "detail": "Growth signals switch on inside the neuron." },
    { "id": "syn", "label": "New synapses within hours", "detail": "Dendritic spines and connections lost in chronic stress begin to regrow. This may be why mood can lift in hours, and why the effect fades unless repeated." }
  ],
  "caption": "This is the leading hypothesis, not settled fact; other routes (including the opioid system) have been proposed."
}
:::

You will find the wider story in [[circuits, stress and new connections -> depression/5.2]].

### Two forms of one molecule
Ketamine is made of two mirror-image halves, like a left and a right hand. **Esketamine** is one of them. It is given as a **nasal spray** in a clinic. The whole mixture is usually given by drip.

:::widget journey
{
  "drug": "esketamine and ketamine",
  "target": "NMDA receptors on neurons in the prefrontal cortex and hippocampus",
  "routes": ["nasal", "iv"],
  "notes": {
    "nose": "Esketamine is sprayed into each nostril, under supervision in a clinic. It is absorbed through the nasal lining, skipping the gut and much of the liver's first pass.",
    "vein": "Racemic ketamine for depression is usually infused into a vein slowly over about 40 minutes, off-label, in a monitored setting.",
    "blood": "Levels rise within minutes. Blood pressure rises too, which is why it is checked before and after each dose.",
    "out": "Ketamine is broken down by the liver (mainly CYP3A4 and CYP2B6) to norketamine and other metabolites. Levels fall within hours, though the mood effect can outlast the drug for days."
  },
  "caption": "Switch between nasal and IV. Fast arrival explains both the quick effect and the need to observe the patient after each dose."
}
:::

### How fast, and for how long?
:::widget guess
{
  "prompt": "In trials of a single dose of ketamine for depression, how soon after the dose do symptoms start to improve in people who respond?",
  "min": 1,
  "max": 72,
  "unit": "hours",
  "answer": [2, 24],
  "reveal": "Within hours to a day. That speed is what made ketamine exciting. The catch: the effect of one dose usually fades within days, so repeated treatment is needed.",
  "clinician": "Antidepressant effects emerge within about 2 to 24 hours after an infusion (0.5 mg/kg over 40 minutes in most trials), peak around 24 hours, and commonly wane within about a week. Esketamine is given twice weekly during induction for the first month, then weekly or every other week."
}
:::

This is the point that patients miss. One dose is not a cure. The effect fades, so treatment goes on for weeks or months, with visits to the clinic each time.

### What is approved, as of December 2026
| Form | Status |
|---|---|
| **Esketamine spray**, USA | 2019: for [[treatment-resistant depression = depression that has not improved after at least two proper trials of antidepressants]], with a tablet |
| | 2020: for depression with urgent suicidal thoughts |
| | January 2025: also **alone**, without a tablet |
| **Ketamine by drip** | Not licensed for depression; used **off-label** in special centres, some in India |
| **Ketamine sent home by online clinics** | Poorly controlled and risky |

A first cheaper copy of the spray was approved in the USA in December 2026. In India the spray has been hard to get. Ask what is available now.

:::define Off-label
Using a licensed medicine for something that is not written in its licence.
:::

### Who watches the patient?
After each dose people may feel **detached and unreal**, which is called [[dissociation = feeling cut off from oneself or from what is around]]. They may be sleepy, dizzy or sick. **Blood pressure rises.**

:::safety After each dose
The person stays in the clinic under observation, for at least two hours under the American rules. Blood pressure is checked. **No driving until the next day**, after a night's sleep.
:::

Ketamine is also taken as a party drug. Heavy use for a long time damages the **bladder**, with pain and blood in the urine. Ask about it before treatment and during it.

### When someone asks for it today
Mr Rao's wish is easy to understand. What has to come first?

:::widget decide
{
  "scene": "Mr Rao, 52, from Visakhapatnam, has failed three antidepressants. He has read about ketamine and asks for an infusion “today, to fix it once and for all”. He drinks heavily most nights and has uncontrolled high blood pressure.",
  "ask": "What is the most appropriate response?",
  "choices": [
    { "label": "Arrange an infusion today; he has treatment-resistant depression", "verdict": "harm", "outcome": "His blood pressure spikes during the infusion, and the session has to be stopped.", "why": "Ketamine raises blood pressure and has misuse potential. Uncontrolled hypertension and heavy alcohol use need addressing first." },
    { "label": "Explain that ketamine can work fast but its effect fades without repeated sessions; treat the blood pressure and alcohol use, review the past trials, and consider all options including ECT", "verdict": "best", "outcome": "He agrees to start with alcohol treatment and blood pressure control; a ketamine or ECT referral stays on the table.", "why": "Rapid-acting does not mean 'one and done'. Safety screening and a full plan come first." },
    { "label": "Tell him ketamine is a street drug and never used in medicine", "verdict": "ok", "outcome": "He looks it up, finds that you are wrong, and loses trust.", "why": "Ketamine is a medical drug with a real evidence base; dismissing it is inaccurate." }
  ]
}
:::

### How good is the evidence?
Against salt water, the early effect of ketamine is large. Against a comparison drug that also makes people drowsy, it is smaller. So part of it is hope.

Esketamine's own trials were mixed. It was approved on one clearly good short trial and one that showed fewer relapses, and this was criticised. In a later trial it did better than adding quetiapine.

In 2023 ketamine did as well as ECT in outpatients whose depression was **not psychotic**. For severe or psychotic depression, or when life is in danger, **ECT is still the stronger choice**. See [[when the first treatment fails, and ECT -> depression/4.5]].

:::recall
1. Which receptor does ketamine block? || The NMDA glutamate receptor.
2. What is esketamine? || One mirror-image form of ketamine, given as a nasal spray.
3. Give three key side effects of ketamine or esketamine. || Dissociation, raised blood pressure, misuse potential (also sedation, nausea, bladder damage with heavy use).
4. What changed for esketamine in the USA in January 2025? || It was approved as a stand-alone treatment for treatment-resistant depression.
:::

:::mcq
Q: Which statement about ketamine for depression is correct?
- It acts on serotonin reuptake like an SSRI, and so it needs four to six weeks before it helps
- *It can act within hours, but the effect of one dose usually fades, so repeated treatment is needed
- It is licensed in India as an oral daily antidepressant, for use at home after two failed drugs
- It has no misuse potential, so people can keep a supply at home and take it when mood is low
> It can act within hours, and one dose fades within days. It works on glutamate and not on serotonin reuptake. It has no licence in India as a daily tablet for depression. It is misused as a party drug, so it does have that risk.

Q: Why must patients be observed after an esketamine dose?
- To check for weight gain, which starts after the first dose
- *Because of dissociation, sedation and raised blood pressure
- To take a blood level, which decides the size of the next dose
- Because it causes immediate mania in everyone
> People may feel unreal and sleepy, and their blood pressure rises. Weight does not change in two hours. No blood level is needed. Mania straight after a dose does not come in everyone, though a history of bipolar disorder must be asked for.
:::

## 2.2 Psychedelic-assisted therapy: MDMA and psilocybin [core][beginner]
Ketamine is given to change the brain's chemistry. With psychedelics the hope is larger: one strong experience, well prepared and cared for, might open a door that has been shut for years. Is it true? Look at the evidence with the four ideas from [[reading the evidence -> frontiers/1.2]].

### What the word means
A [[psychedelic = a drug that strongly changes perception, feeling and the sense of self for some hours]] is given **once or a few times**. A trained person prepares the patient, stays through the whole session, and helps afterwards to make sense of it. Drug and support are tested **together**. So it is hard to say which of them did the work.

### MDMA: feeling safe enough to look
**MDMA** pushes serotonin out of the nerve cells, and some noradrenaline and dopamine too. People feel close, safe and open. The idea for **PTSD** is that a person can then look at the trauma without being flooded.

:::widget release
{
 "transmitter": "serotonin",
 "title": "How MDMA floods the synapse",
 "caption": "Pick Amphetamine (pushes it out). MDMA is an amphetamine relative that acts mostly on the serotonin pump: it enters the nerve ending, empties the vesicles and runs the pump backwards, so a large burst of serotonin floods the gap without any signal, along with some noradrenaline and dopamine. The days of low mood some users feel afterwards fit with those stores having been emptied."
}
:::

### The MDMA story in five dates
Two phase 3 trials looked very good. Then the story turned.

1. **June 2024**: the FDA's outside experts vote clearly against. People could guess what they got, safety data were missing, and there were doubts about how the trials were run.
2. **August 2024**: the FDA **declines** and asks for another phase 3 trial.
3. **Soon after**: a journal withdraws three earlier papers. A case in which therapists had crossed a patient's boundaries becomes widely known.
4. **2025**: the company takes a new name.
5. **August 2026**: it applies again, **without** a new phase 3 trial. In December 2026 there was no decision.

In Australia, specially approved psychiatrists have been allowed to use it since July 2023.

### Psilocybin: the mushroom molecule
**Psilocybin** comes from certain mushrooms. The body turns it into psilocin, which acts on the **serotonin 2A receptor**.

:::widget receptor
{
  "receptor": "5-HT2A",
  "title": "Psilocin at the serotonin 2A receptor",
  "caption": "Psilocin is an agonist at 5-HT2A (partial or full, depending on the system measured). Pick the agonists and watch the signal. Antagonists here, such as some antipsychotics, block the psychedelic effect."
}
:::

### One day in the body
:::widget journey
{
  "drug": "psilocybin",
  "target": "serotonin 2A receptors on cortical neurons, especially in the prefrontal and visual cortex",
  "route": "oral",
  "notes": {
    "gut": "Psilocybin is a prodrug. In the gut and liver its phosphate group is removed, turning it into psilocin, the active form.",
    "liver": "Psilocin is broken down partly by liver enzymes (MAO and glucuronidation). Doses in trials were fixed, for example 25 mg of manufactured psilocybin.",
    "bbb": "Psilocin is small and fat-soluble enough to cross into the brain quickly. Effects start within about half an hour.",
    "out": "Psilocin is cleared within hours, so the acute experience ends the same day. Any lasting benefit is thought to come from what changes in the brain and in the person afterwards."
  },
  "caption": "The drug is gone within a day; the open question is why some effects last months."
}
:::

The drug is gone by night. If anything lasts for months, it must be something that changed in the brain or in the person.

### How long is a session?
:::widget guess
{
  "prompt": "A psilocybin dosing session in these trials is long. How long does the main drug experience typically last?",
  "min": 1,
  "max": 24,
  "unit": "hours",
  "answer": [4, 8],
  "reveal": "Around six hours, so a session takes most of a day, with trained staff present the whole time. That cost and staffing is a big practical barrier, especially in India.",
  "clinician": "Psilocybin effects begin within about 20 to 40 minutes, peak at 1 to 2 hours and resolve over about 6 hours; sessions are scheduled for a full day with two monitors in many protocols. MDMA sessions run about 8 hours, with a supplemental half-dose often given about 1.5 to 2 hours in."
}
:::

Two trained people for a whole day, for one patient: think of what that means for a district hospital.

### Psilocybin: the evidence so far
The medicine called **COMP360** is psilocybin made in a factory, always of the same strength. It is tested in depression that did not respond to other treatment.

- In 2022 a single larger dose did better than a very small one after three weeks. Some patients in **all** groups had suicidal thoughts or acts.
- Then **two phase 3 trials** reached their main goal, one with a single dose and one with two. The difference was about **3.6** and **3.8 points out of 60** on the depression scale. That is real, and it is modest.
- In December 2026 the FDA **accepted the application** and promised a quick review. A decision is due by **July 2027** at the latest. **It is not yet approved.**

LSD itself is coming the same way. In 2026 a company reported good phase 3 results in anxiety and in depression. Full reports are still to come.

### Weigh it yourself
:::widget sort
{
  "prompt": "Strength or weakness of the psychedelic evidence so far?",
  "buckets": ["Strength", "Weakness or open question"],
  "items": [
    { "text": "Randomised, placebo-controlled phase 3 trials exist for both MDMA and psilocybin", "bucket": 0 },
    { "text": "Most participants can guess whether they got the active drug", "bucket": 1 },
    { "text": "Effects after one or two sessions can last months for some people", "bucket": 0 },
    { "text": "It is hard to separate the effect of the drug from the effect of the intensive therapy and expectation", "bucket": 1 },
    { "text": "Trials mostly exclude people with psychosis, bipolar disorder or high suicide risk", "bucket": 1, "why": "So results may not apply to many real patients." },
    { "text": "In the psilocybin phase 3 trials the difference from control was modest, not dramatic", "bucket": 1, "why": "COMP005 showed a difference of about 3.6 points on the MADRS: real but modest." }
  ]
}
:::

### India: the law and the risks
:::safety Not a weekend adventure
In India psilocybin, MDMA and LSD fall under the **NDPS Act**. Having or selling them is a crime. Courts have disagreed about the mushroom itself, but people have been arrested for it. "Retreats" work without doctors and outside the law.

The risks are panic, dangerous acts while the drug works, and **psychosis or mania** in people who are prone to it. A person in this state can also be abused. Anyone with psychosis or bipolar disorder, in themselves or the close family, was kept out of the trials for this reason.
:::

If a client tells you about a plan like this, do not lecture. Ask what she hopes for. [[How to talk about new treatments -> frontiers/3.6]] gives you the steps.

:::recall
1. What does "psychedelic-assisted therapy" mean? || A drug given once or a few times under supervision, together with structured psychological support.
2. What did the FDA decide about MDMA for PTSD in August 2024? || It declined to approve and asked for another phase 3 trial.
3. Which receptor does psilocybin mainly act on? || The serotonin 2A receptor.
4. What is the status of COMP360 psilocybin as of December 2026? || Two positive phase 3 trials; the FDA accepted the application in December 2026 and must decide by July 2027; not yet approved.
5. What is the legal status of psilocybin and MDMA in India? || Controlled under the NDPS Act; illegal outside licensed research.
:::

:::mcq
Q: The main reason regulators worry about "functional unblinding" in psychedelic trials is that:
- The drugs are too cheap, so that companies have no reason to test them with enough care
- *Participants who know they got the drug may report more benefit because they expect it
- The trials were too large, so that even useless drugs would seem to help the patients
- Psychedelics have no subjective effects, so people cannot tell whether they took one
> Whoever knows that he got the drug expects more and reports more. The price is no worry for a trial. The trials were not too large, and size does not cure guessing. Psychedelics have very strong effects that everyone feels, and that is the problem.

Q: A student says, "Psilocybin is proven and approved; I'm going to a mushroom retreat in Himachal." The most accurate reply is:
- Correct, it is approved in India, but only for a retreat that is registered with the state and has a doctor among its staff
- *It is not approved in India, it is illegal under the NDPS Act, and trial results come from screened patients with medical supervision
- Retreats are safer than trials, because the mushrooms are natural, the setting is calm and nobody is given a placebo by chance
- It is approved for anxiety in all countries, so the only question is whether his low mood also comes with enough anxiety
> In India it is neither approved nor legal, and the people in trials were chosen with care and watched by a team. A retreat has no such care, so it is not safer. No country has approved it for anxiety, and certainly not all of them.
:::

## 2.3 New medicines: xanomeline-trospium and zuranolone [core][beginner]
From strong experiences back to quiet tablets. Two new ones deserve your attention, because each works in a way that no earlier medicine for its illness did.

### Seventy years of one idea
Since the 1950s every antipsychotic has worked mainly by **blocking the D2 receptor** for dopamine. It works. But dopamine is also needed for movement and for hormones. So stiffness, restlessness and high [[prolactin = the hormone that makes milk, which rises when dopamine is blocked]] often follow. See [[the dopamine pathways -> antipsychotics/1.1]].

**Xanomeline** takes another road. It switches on **muscarinic receptors**, M1 and M4, which belong to the messenger acetylcholine. That calms dopamine further up the line.

:::widget receptor
{
  "receptor": "M4",
  "title": "Xanomeline at the muscarinic M4 receptor",
  "caption": "Xanomeline acts as an agonist at M4 (and M1). Pick the agonist types. Trospium does the opposite (an antagonist) but only outside the brain."
}
:::

### Two drugs in one capsule
Alone, xanomeline makes people sick, because the gut and the sweat glands have the same receptors. So a second drug is added. **Trospium** blocks these receptors, but **only outside the brain**, since it cannot get in.

:::widget journey
{
  "drug": "xanomeline-trospium",
  "target": "muscarinic M4 and M1 receptors in the midbrain, striatum and cortex",
  "route": "oral",
  "notes": {
    "mouth": "One capsule holds two drugs. It is taken twice daily, at least an hour before or two hours after food, because food lowers absorption.",
    "gut": "Both drugs are absorbed. In the gut wall, the trospium starts blocking muscarinic receptors, which limits nausea, cramps and diarrhoea from xanomeline.",
    "blood": "In the body, xanomeline alone would stimulate muscarinic receptors in the gut, sweat glands, heart and salivary glands. Trospium blocks these peripheral receptors.",
    "bbb": "Here the two part ways. Xanomeline crosses into the brain. Trospium is a charged molecule and cannot cross, so it does not block xanomeline's effect in the brain.",
    "out": "Trospium is cleared mainly by the kidneys, so doses are adjusted in kidney disease; xanomeline is broken down by the liver."
  }
}
:::

### Calming dopamine without blocking it
Think of a tap and a plug. The old medicines put a plug in the basin, everywhere. The new one turns the tap down.

:::widget release
{
 "transmitter": "dopamine",
 "title": "Calming dopamine without blocking it",
 "caption": "Pick Receptor blocker (antagonist): this is how every antipsychotic for seventy years has worked, covering D2 receptors everywhere, including in the movement pathway and at the pituitary. Xanomeline works one step earlier. Stimulating M4 receptors on the circuits that drive dopamine neurons means less dopamine is released in the first place, mainly in the striatum, while the receptors themselves stay free."
}
:::

### What it gives, and what it costs
The FDA approved it on **26 September 2024** for adults with schizophrenia.

:::widget compare
{
 "title": "A D2 blocker and xanomeline-trospium",
 "a": {
  "label": "A typical D2-blocking antipsychotic",
  "points": [
   "Blocks D2 receptors directly, in every pathway",
   "Can cause stiffness, restlessness and tardive dyskinesia",
   "Raises prolactin (most of them)",
   "Weight gain and metabolic harm with many",
   "Once daily; food rarely matters"
  ],
  "summary": "Proven over decades, with movement and metabolic costs."
 },
 "b": {
  "label": "Xanomeline-trospium",
  "points": [
   "Stimulates M1 and M4 receptors; no direct D2 block",
   "Few movement side effects, no prolactin rise in trials",
   "Little weight gain in trials",
   "Nausea, vomiting, constipation, dry mouth, faster heart",
   "Twice daily, away from food; less long-term experience"
  ],
  "summary": "A new route with a different side-effect profile, still being tested over time."
 },
 "caption": "The mechanism changes which side effects you trade for benefit; it does not yet tell us whether the benefit is larger."
}
:::

It must **not** be used in people who **cannot empty the bladder**, whose **stomach empties too slowly**, who have moderate or severe **liver disease**, or untreated **narrow-angle glaucoma**. Liver blood tests are done before the start.

### Where it has not worked
- **ARISE**, 2025: added to another antipsychotic, it **missed its main goal**.
- A similar drug, **emraclidine**, failed in two trials in November 2024.
- In psychosis with Alzheimer's disease, results of the main trials were still awaited in December 2026.
- No large trial has yet compared it directly with an established antipsychotic.

A new way of working is a reason to test. It is not a reason to believe. In India it was not a usual option at the end of 2026.

### Should he switch?
:::widget decide
{
  "scene": "Dr Kapoor, a young psychiatrist in Delhi, reads that xanomeline-trospium has “no weight gain”. A 24-year-old patient with schizophrenia, well controlled on olanzapine but distressed by a 15 kg weight gain, asks to switch to it.",
  "ask": "What is the best response?",
  "choices": [
    { "label": "Stop olanzapine today and import the new drug", "verdict": "harm", "outcome": "Abrupt switch triggers relapse; the new drug's gut side effects make him stop it too.", "why": "Abrupt switching risks relapse and rebound, and an unlicensed import raises supply, cost and legal issues." },
    { "label": "Discuss evidence and availability honestly; first try proven weight strategies (lifestyle support, metformin, or switching to a lower-weight-gain licensed antipsychotic) while monitoring", "verdict": "best", "outcome": "He switches gradually to aripiprazole with metformin support, loses some weight and stays well.", "why": "Licensed, accessible options with good evidence come first. The new drug is promising but not the only answer." },
    { "label": "Tell him weight gain is the price of staying well", "verdict": "ok", "outcome": "He stops his medicine on his own a month later.", "why": "Ignoring a distressing side effect harms adherence. There are good options to try." }
  ]
}
:::

### Depression after childbirth, and a hormone that falls
In pregnancy the body makes much of a calming substance, **allopregnanolone**. After birth its level crashes within days. In some women this may help to bring on [[postpartum depression = a depressive illness that begins in pregnancy or in the months after childbirth]].

**Zuranolone** copies this substance. It strengthens the **GABA-A** receptor, which is the brain's brake.

:::widget receptor
{
 "receptor": "GABA-A",
 "title": "Zuranolone: turning up the brain's brake",
 "caption": "Pick Full agonist and imagine GABA itself opening the channel. Zuranolone is not a key in this lock: it binds a separate neurosteroid site and makes GABA's effect stronger, including at the receptors outside synapses that give a steady background calm. After childbirth, levels of the body's own neurosteroid allopregnanolone fall sharply; zuranolone briefly replaces that support."
}
:::

### A short course
:::widget guess
{
  "prompt": "Unlike usual antidepressants, zuranolone for postpartum depression is given as a short course. How many days?",
  "min": 1,
  "max": 90,
  "unit": "days",
  "answer": [14, 14],
  "reveal": "Fourteen days, once each evening. Benefit appeared within days in trials, which matters for a new mother. But it is a short course, and some women need further treatment afterwards.",
  "clinician": "Zuranolone 50 mg once daily in the evening with fat-containing food for 14 days (the regimen tested in the 2023 SKYLARK trial). Boxed warning for impaired ability to drive; avoid driving or hazardous activity for at least 12 hours after dosing. Its intravenous predecessor, brexanolone, required a continuous infusion of about 60 hours in a monitored setting. Breastfeeding data are limited; discuss with the patient."
}
:::

The FDA approved it in **August 2023** for postpartum depression. For depression in general it said **no**, because the effect was small and uneven. In the European Union it came in 2025. In November 2026 the American approval was widened to girls from 15 years.

:::safety Sleepy at the wheel
Zuranolone slows reactions, and the person may not notice it. **No driving for at least 12 hours** after a dose. Alcohol and sleeping tablets make it stronger. Who looks after the baby at night? Settle that before the first tablet. Whether to breastfeed meanwhile needs a talk with the doctor.
:::

It is not standard in India. Counselling, family help and the usual medicines are, and they work. Confusion, voices or strange beliefs after a birth are **an emergency**. See [[depression after childbirth and other special forms -> depression/1.4]].

:::recall
1. What is new about xanomeline-trospium's mechanism? || It stimulates muscarinic M1 and M4 receptors instead of blocking dopamine D2 receptors.
2. Why is trospium added? || It blocks muscarinic receptors outside the brain only, reducing peripheral side effects.
3. When did the FDA approve xanomeline-trospium? || 26 September 2024.
4. What happened in the ARISE trial? || As an add-on to other antipsychotics it missed its primary endpoint.
5. For what condition is zuranolone approved, and what was it not approved for? || Postpartum depression; not approved for major depressive disorder.
:::

:::mcq
Q: Which side effects are most typical of xanomeline-trospium?
- Weight gain and high prolactin
- Parkinsonism and tardive dyskinesia
- *Nausea, vomiting, constipation and dry mouth
- Agranulocytosis with a high fever
> The gut feels both drugs: nausea and vomiting from the one, constipation and a dry mouth from the other. Weight gain with high prolactin, and stiffness with tardive dyskinesia, are marks of D2 blockers. Agranulocytosis is the danger with clozapine.

Q: Zuranolone works mainly by:
- Blocking serotonin reuptake, as the older antidepressants do
- *Enhancing GABA-A receptor activity as a neuroactive steroid
- Blocking NMDA receptors, as ketamine does in a lower dose
- Stimulating dopamine release in the brain's reward pathway
> It makes GABA-A receptors answer more strongly. Blocking serotonin reuptake is what an SSRI does. Blocking NMDA receptors is what ketamine does. It does not stimulate dopamine.
:::

## 2.4 GLP-1 medicines and mental health [core][beginner]
Some new things in psychiatry were never made for psychiatry. **Semaglutide** and **liraglutide** were made for diabetes and are now taken for weight by millions. **Tirzepatide** acts on one more receptor. Because they reach the parts of the brain for hunger and reward, three questions arise.

### What they do in the brain
[[GLP-1 = a hormone from the gut that says "I have eaten enough"]] is copied by these medicines.

:::widget brainmap
{
  "title": "Where GLP-1 signals act in the brain",
  "focus": ["hypothalamus", "brainstem", "basal-ganglia", "amygdala"],
  "notes": {
    "hypothalamus": "Appetite and fullness centres. GLP-1 medicines increase the feeling of being full, which drives weight loss.",
    "brainstem": "The area that receives signals from the gut and controls nausea. GLP-1 receptors here explain both reduced eating and the common nausea.",
    "basal-ganglia": "Reward circuits (including the ventral striatum). In animals, GLP-1 agonists dampen the dopamine 'reward' from alcohol and drugs, the basis of the addiction trials.",
    "amygdala": "Emotion and stress circuits have GLP-1 receptors too, one reason researchers study effects on mood and anxiety."
  },
  "caption": "The same receptors that reduce appetite may reduce cravings, which is why psychiatry is interested."
}
:::

### The way into the body
:::widget journey
{
 "drug": "Semaglutide",
 "target": "GLP-1 receptors in the gut, pancreas, hypothalamus and brainstem",
 "route": "oral",
 "notes": {
  "gut": "Most people take it as a weekly injection under the skin. The tablet form needs an empty stomach and a little water, because food blocks absorption.",
  "blood": "It is built to resist breakdown and to bind albumin, so it lasts about a week in the blood.",
  "bbb": "It is a large molecule and crosses poorly, but reaches parts of the hypothalamus and brainstem where the barrier is naturally leaky.",
  "target": "Signals fullness and slows the stomach. In reward circuits it may dampen craving, which is what the addiction trials test."
 },
 "caption": "Follow it to the barrier. Its brain effects come mostly through the areas it can reach, and through signals from the gut and the vagus nerve."
}
:::

### First question: do they make people suicidal?
In **2023** reports from Iceland and other places frightened many. Then the large studies came.

- **April 2024**: the European safety committee finds **no sign that they are the cause**.
- **January 2026**: the FDA has looked at 91 trials with about 108,000 people, and at the records of more than two million. It finds **no higher risk**, and asks the makers to **remove** the warning.

What stays is good practice. Ask anyone who takes a medicine for weight how the mood is, and ask directly about suicidal thoughts. See [[how to ask -> suicide/2.1]].

### Second question: do they help with alcohol?
People noticed that not only food, but also drink called less loudly.

- In 2025 a small trial with 48 people found less craving and less drinking in a test.
- In April 2026 a trial with **108 people** found fewer **heavy-drinking days** than with placebo. All of them had both alcohol use disorder **and** obesity.

**Status: promising, and not yet a treatment for alcohol use disorder.** What does work today stands in [[medicines for staying well -> substance/3.2]].

### Third question: weight gain from antipsychotics
Here the evidence is better. In people on clozapine or olanzapine, liraglutide and semaglutide bring the weight down. Metformin is older, cheaper and usually comes first.

:::safety Clozapine and a slow gut
Clozapine slows the bowel, and GLP-1 medicines slow the stomach. Together they can lead to a **blocked bowel**, which can kill. Ask about constipation at every visit, and treat it early.
:::

### Which claims hold?
:::widget sort
{
  "prompt": "Sort these GLP-1 claims by how well the evidence supports them (as of Dec 2026).",
  "buckets": ["Supported", "Promising, not proven", "Not supported"],
  "items": [
    { "text": "GLP-1 medicines help weight loss in people on antipsychotics", "bucket": 0 },
    { "text": "Semaglutide reduces heavy drinking in people with obesity and alcohol use disorder", "bucket": 1, "why": "One positive randomised trial; replication needed." },
    { "text": "GLP-1 medicines cause suicidal behaviour", "bucket": 2, "why": "Large analyses found no increased risk; the FDA removed the warning in January 2026." },
    { "text": "Semaglutide cures depression", "bucket": 2 },
    { "text": "GLP-1 medicines might reduce cravings for other substances", "bucket": 1 }
  ]
}
:::

### Two groups that need special care
:::safety Eating disorders
These medicines are misused by people who are not overweight, also by people with **anorexia or bulimia**. Ask about eating, vomiting and fear of weight **before** the first dose. Be alert when a young person gets them online.
:::

:::safety Lithium
Vomiting, diarrhoea or eating and drinking very little dry the body out. Then the **lithium level rises**, and it can become poisonous. Check the level when the gut is upset, and tell the person to call.
:::

Since November 2026 the American labels also warn of a rare eye problem. **Sudden loss of sight in one eye** needs a doctor the same day.

:::widget decide
{
  "scene": "Ms D'Souza, 34, in Bengaluru, has bipolar disorder (stable on lithium) and obesity. Her physician wants to start semaglutide. She asks you, “I read it causes suicidal thoughts. Should I refuse?”",
  "ask": "What do you advise?",
  "choices": [
    { "label": "Refuse; it is too risky for anyone with a mental illness", "verdict": "ok", "outcome": "She stays at high cardiometabolic risk, which is a leading cause of early death in bipolar disorder.", "why": "Over-caution has costs. Current evidence does not show increased suicide risk." },
    { "label": "Explain that large reviews found no increased suicide risk; agree to monitor mood together, check fluid intake and lithium levels if vomiting or diarrhoea occur", "verdict": "best", "outcome": "She starts semaglutide, loses weight, and her lithium level is checked during a bout of nausea.", "why": "Balanced information plus practical safety: dehydration from gut side effects can raise lithium levels." },
    { "label": "Tell her mood will definitely improve with weight loss", "verdict": "ok", "outcome": "When her mood dips in winter she feels the medicine has failed.", "why": "Overpromising sets up disappointment; effects on mood are uncertain." }
  ]
}
:::

:::recall
1. Name three GLP-1 medicines. || Semaglutide, liraglutide, tirzepatide (dual agonist), also exenatide.
2. What did the FDA conclude in January 2026 about suicidality? || No increased risk; it asked for suicidality warnings to be removed from weight-loss product labels.
3. What did the April 2026 semaglutide trial in alcohol use disorder find? || Semaglutide reduced heavy-drinking days more than placebo in people with obesity and alcohol use disorder.
4. Why check lithium levels in a patient starting semaglutide? || Vomiting, diarrhoea or poor intake can cause dehydration and raise lithium levels.
:::

:::mcq
Q: Which statement best summarises GLP-1 medicines and alcohol use disorder as of December 2026?
- Approved as a first-line treatment in the USA and Europe, for people with and without obesity
- *Promising early randomised evidence, especially in people with obesity; not yet a standard treatment
- Proven to worsen drinking, because the lost pleasure in food is replaced by pleasure in alcohol
- Never studied in people, so all that is known about drinking comes from work with rats and mice
> Small early trials look good, most of all in people with obesity, but that is not yet a standard treatment. No regulator has approved them for alcohol use, so "first-line" is wrong. The trials found less drinking and not more. They have been studied, in several trials.

Q: Imran has schizophrenia, takes clozapine, and has begun semaglutide. At a visit he says that he has not passed stool for five days and his belly hurts. What comes first?
- Praise his weight loss and see him again next month
- Ask only about his mood, because of the old warning
- *Treat it as urgent, since both medicines slow the gut
- Double the semaglutide, so that he eats less food
> Both medicines slow the gut, and a blocked bowel on clozapine can kill, so he needs a doctor now. Waiting a month could cost his life. Asking about mood is right, but it does not help the belly. More semaglutide would slow the gut still further.
:::

## 2.5 Level check · Beginner [core][beginner]
Score 80 percent or more to open the Advanced level.

:::mcq
Q: Ketamine's antidepressant action is thought to start by blocking:
- Serotonin transporters
- Dopamine D2 receptors
- *NMDA glutamate receptors
- GABA-A receptors
> Ketamine begins by blocking NMDA receptors for glutamate. Serotonin transporters are blocked by SSRIs. D2 receptors are blocked by antipsychotics. GABA-A receptors are strengthened by zuranolone.

Q: A practical problem with single-dose ketamine for depression is that:
- It takes months to work in most people
- *The benefit usually fades within days
- It causes weight gain in most people
- It is unsafe in all adults past forty
> One dose fades within days, so it must be repeated. It works in hours and does not take months. Weight gain is not its problem. It is not unsafe in all adults, though some must not have it.

Q: Esketamine is:
- A new SSRI that works faster because it enters by the nose
- *One mirror-image form of ketamine, given as a nasal spray
- A psychedelic mushroom extract, given under supervision
- A long-acting injection of ketamine, given once a month
> Esketamine is one mirror form of ketamine, as a spray. An SSRI works on serotonin. A mushroom extract would be psilocybin. It is not a long-acting injection.

Q: Which is a recognised harm of long-term heavy recreational ketamine use?
- Hair loss that does not grow back
- *Bladder damage (ketamine cystitis)
- Hypothyroidism (a slow thyroid)
- Kidney stones only, without pain
> Heavy use damages the bladder. Hair loss and a slow thyroid are not typical. The kidneys can suffer later, but "kidney stones only" is not the picture.

Q: The FDA advisory panel on MDMA for PTSD in June 2024 raised concerns mainly about:
- The drug being too cheap for its maker to go on selling it
- *Unblinding, incomplete safety data and how the trials were run
- Lack of any phase 3 trials, since only phase 2 had been done
- Interactions with lithium, which many people with PTSD take
> People could guess, safety data were missing, and the conduct of the trials was in doubt. The price was not the matter. There were two phase 3 trials. Lithium was not the issue.

Q: Psilocybin acts mainly on:
- Dopamine D2 receptors
- *Serotonin 2A receptors
- Opioid receptors
- Muscarinic receptors
> Psilocybin acts on serotonin 2A receptors. D2 receptors are the target of antipsychotics. Opioid receptors are the target of morphine. Muscarinic receptors are the target of xanomeline.

Q: As of December 2026, COMP360 psilocybin is:
- Approved in the USA for depression that has not responded to two medicines
- Approved in India for use in a few government hospitals with trained teams
- *Supported by two positive phase 3 trials, with an FDA application under review
- Abandoned after failure in phase 3, when it did no better than a low dose
> Two good phase 3 trials and an application under review: that is the state. It is approved neither in the USA nor in India. It was not given up after a failure.

Q: Xanomeline is combined with trospium because trospium:
- Increases xanomeline's brain levels, so that a smaller dose works
- *Blocks muscarinic side effects outside the brain without entering it
- Blocks dopamine, so that the voices fade a little sooner
- Prevents weight gain, which xanomeline alone causes in most people
> Trospium stays outside the brain and blocks the side effects there. It does not raise xanomeline's level in the brain. It does not block dopamine. Weight was never the reason to add it.

Q: Which is NOT typical of xanomeline-trospium in trials?
- Nausea in the first few weeks
- Constipation at the usual doses
- *Marked weight gain and prolactin rise
- Dry mouth, mostly mild
> Marked weight gain and a rise in prolactin were not seen in the trials. Nausea, constipation and a dry mouth were common.

Q: The ARISE trial tested xanomeline-trospium as:
- A treatment for Alzheimer's disease with psychosis, and it worked
- *An add-on to existing antipsychotics, and it missed its main goal
- A treatment for depression that had not responded to an SSRI
- A long-acting injection, given once a month in place of capsules
> It was added to other antipsychotics and missed its goal. Trials in Alzheimer's disease are separate ones. It was not tested for depression there. It is a capsule and not an injection.

Q: Zuranolone is approved by the FDA for:
- Major depressive disorder
- Schizophrenia
- *Postpartum depression
- PTSD
> Postpartum depression is what it is approved for. For major depression in general the FDA said no. It has nothing to do with schizophrenia or PTSD.

Q: A warning attached to zuranolone concerns:
- Weight gain and raised blood sugar
- *Driving impairment and sleepiness
- Agranulocytosis and infections
- Hair loss and brittle nails
> It makes people sleepy and slows driving for at least 12 hours. Weight gain and hair loss are not the warning. Agranulocytosis belongs to clozapine.

Q: In January 2026 the FDA concluded that GLP-1 weight-loss medicines:
- Clearly increase suicide, and must carry a stronger warning on the pack
- *Do not increase suicidal behaviour, and asked for the warnings to be removed
- Should be banned for anyone who has ever had depression or an eating disorder
- Cure depression, and may be prescribed for it even without any obesity
> The FDA found no higher risk and asked for the warnings to go. So it did not find a clear increase. It did not ban them. It did not say that they cure depression.

Q: Before starting a GLP-1 medicine, a psychologically important history to take is:
- Left-handedness
- *Eating disorders
- Rare blood group
- Colour vision
> A person with an eating disorder may be harmed by a medicine that takes the hunger away. The hand one writes with, the blood group and colour vision make no difference.

Q: Semaglutide's effect on alcohol use disorder is best described as:
- Proven and first line for all drinkers
- *Promising in early randomised trials
- Harmful, because it increases craving
- Never studied in a randomised trial
> Early trials are promising, no more. It is not proven and not first line. It did no harm to drinking. It has been studied.
:::
`;
