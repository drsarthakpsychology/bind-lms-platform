/* Module · Delirium and dementia, Parts III and IV (Advanced level and exam zone). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: testing, treatment and the frontier

## 3.1 Cognitive testing in depth: MMSE, MoCA and ACE-III [core][advanced]
A thermometer tells you there is fever. It does not tell you why. A thinking test is the same. It can **detect** a problem, **describe** its shape and **track** it over years, but it never makes a diagnosis alone.

Read every score together with the story, daily life and schooling.

### The three tests you will use most
Look at the total first, then at what each test is good for.

| Test | Total and time | Good at | Weak at |
|---|---|---|---|
| **MMSE** (Mini-Mental State Examination) | 30 points, 10 minutes | Following known dementia over time | Mild and planning problems |
| **MoCA** (Montreal Cognitive Assessment) | 30 points, 10 to 15 minutes | Mild and planning problems | People with little schooling |
| **ACE-III** (Addenbrooke's Cognitive Examination) | 100 points, 15 to 20 minutes | A profile of five areas | A busy clinic |

The MMSE and MoCA are protected by copyright, and the MoCA asks for training. Use the official form in the patient's own language. Never translate items yourself.

### What each point is made of
- **MMSE**: time 5, place 5, repeating three words 3, attention 5, recall 3, naming 2, repeating a sentence 1, a three-step command 3, reading 1, writing 1, copying 1.
- **MoCA**: drawing and planning 5, naming 3, attention 6, language 3, abstract thinking 2, delayed recall 5, orientation 6. Add **1 point** for 12 years of education or less.
- **ACE-III**: attention 18, memory 26, [[verbal fluency = saying as many words as possible of one kind in one minute]] 14, language 26, visuospatial 16.

Notice that the MMSE gives planning no points at all. A woman whose planning has collapsed can still score 29.

### What the numbers usually mean
- **MMSE**: 25 to 30 usually normal, 18 to 24 mild, 10 to 17 moderate, under 10 severe. In untreated Alzheimer's disease it falls by about 2 to 4 points a year.
- **MoCA**: **26 or more** is usually called normal. With little schooling that line is too high.
- **ACE-III**: **under 88** suggests a problem. **Under 82** points strongly to dementia.

These lines are guides. In Indian studies, people who never went to school needed an MMSE line of about 17 to 19, not 24.

### Why one line cannot fit everyone
Move the curve and watch who falls below the line.

:::widget curve
{"kind": "normal", "title": "Test scores, norms and cut-offs", "caption": "A score's meaning depends on the reference group: the same raw score can be normal for someone with little schooling and low for a graduate. Cut-offs trade sensitivity against specificity, so a score near the cut-off needs clinical judgement and an informant history."}
:::

Raise the line, and you catch more true cases but also frighten more healthy people. Lower it, and the reverse happens. This is the trade between [[sensitivity = how many of the people who have the problem the test finds]] and [[specificity = how many of the people without the problem the test clears]], explained in [[how good is a test? -> assessment/2.1]]. In a village where few people have dementia, most low scores will be false alarms.

### Six ways a score can fool you
- **Schooling.** Reading, writing, serial sevens and drawing a cube punish a person who never held a pencil.
- **Language.** "No ifs, ands or buts" has no Hindi twin.
- **Ears and eyes.** Check the hearing aid and the glasses first.
- **Mood and effort.** Depression pulls the score down.
- **The ceiling.** A retired professor can lose a lot and still score 29. Compare her with **her own** past.
- **Delirium.** A score taken now tells you nothing about dementia. Test again after recovery.

### Testing people with little schooling
The **Hindi Mental State Examination** (HMSE) was made for villagers in north India who could not read or write. It has 30 points and needs neither skill. There is also a basic form of the MoCA for people with little schooling. The ACE-III has been adapted into Hindi, Malayalam, Kannada, Telugu, Tamil, Bengali and other languages.

Add a relative's account, such as the IQCODE or the Everyday Abilities Scale for India. **What she can no longer do at home is often better evidence than any score.**

A very short choice is the **Mini-Cog**: three words to recall, and a clock to draw. It has 5 points, and under 3 means look further.

### What a drawn clock can tell you
Ask: "Draw a clock face, put in all the numbers, and set the hands to ten past eleven." It looks simple. She must remember the order, plan the circle, place the numbers in space, and turn "ten past" into the 2. Four skills are tested in one minute.

Before you open each label, say what went wrong: the plan, the space or the memory?

:::widget link
{"figure": "copy-and-clock", "title": "Copied shapes and drawn clocks", "note": "In early Alzheimer's disease the numbers and hands go to the wrong places. In frontal problems the plan fails. With little schooling, clumsy lines alone mean nothing.", "with": {"quiz": true}}
:::

### Reading a profile
The shape matters more than the total. Work through Mr Bose.

:::widget worked
{"title": "Reading an ACE-III profile", "steps": [{"q": "Mr Bose, 63, retired professor in Kolkata, scores 77 out of 100 on ACE-III. Attention 17 out of 18, memory 23 out of 26, fluency 4 out of 14, language 17 out of 26, visuospatial 16 out of 16. What stands out?", "a": "A total below 82 suggests significant impairment, but the profile matters more: very poor fluency and language with good attention, visuospatial skills and relatively preserved memory."}, {"q": "His wife says he has become apathetic, eats sweets constantly, and makes tactless remarks. What pattern does this suggest?", "a": "A frontotemporal pattern: poor verbal fluency (executive and language) with behavioural change, and relatively preserved memory and visuospatial skills, which are often impaired early in Alzheimer's disease."}, {"q": "How would an Alzheimer's profile typically look?", "a": "Low memory (especially delayed recall) and orientation, with relatively better fluency and language early on; visuospatial skills often decline as the disease advances."}, {"q": "What next?", "a": "MRI looking for frontal and anterior temporal atrophy, a careful behavioural history, and specialist assessment for behavioural variant frontotemporal dementia; avoid cholinesterase inhibitors, which do not help FTD."}], "yourTurn": [{"q": "Mrs Begum, 70, with four years of schooling, scores 20 on MMSE. She lost points on serial sevens, writing a sentence and copying pentagons, but recalled all three words and was fully oriented. She runs her household. What do you conclude?", "a": "Her errors are on education-dependent items, and memory, orientation and function are intact. This score probably does not indicate dementia. Use an education-appropriate test (for example HMSE) and an informant history before concluding anything."}]}
:::

### Which test would you choose?
Think of the person, the question and the time you have.

:::widget sort
{"prompt": "Which test would you choose? Place each situation.", "buckets": ["MMSE or HMSE", "MoCA", "ACE-III"], "items": [{"text": "A quick screen for an 80-year-old farmer who never went to school, using a version for low literacy", "bucket": 0, "why": "HMSE was designed for low literacy; standard MMSE and MoCA penalise unschooled people."}, {"text": "A graduate executive with subtle complaints of planning problems", "bucket": 1, "why": "MoCA picks up executive and mild deficits better than MMSE."}, {"text": "A memory clinic wanting a domain profile to tell Alzheimer's from frontotemporal dementia", "bucket": 2}, {"text": "Tracking a patient with known moderate Alzheimer's every six months in a busy clinic", "bucket": 0}, {"text": "A detailed baseline before starting anti-amyloid treatment in a specialist clinic", "bucket": 2}, {"text": "Screening someone with suspected mild cognitive impairment in an urban general clinic", "bucket": 1}]}
:::

:::deeper Longer batteries and the first studies
In the first ACE-III study, the 88 line found nearly everyone with dementia and wrongly caught about 4 in 100 without it. The 82 line wrongly caught almost nobody. Those were clinic patients in richer countries, so expect more errors here. The Mini-ACE has 30 points. For villages there are the CSI-D, the 10/66 battery and the Vellore instruments. For a full picture, specialist centres use long sets of tests, such as the NIMHANS battery.
:::

:::recall
1. What is the total score of MMSE, MoCA and ACE-III? || 30, 30 and 100.
2. Which test is better at detecting mild and executive deficits than MMSE? || MoCA.
3. Which ACE-III scores suggest impairment and dementia? || Below 88 suggests impairment; below 82 is highly specific for dementia.
4. Why is the HMSE useful in India? || It does not require reading or writing, so it suits people with little schooling.
5. Name five pitfalls in interpreting cognitive scores. || Education and literacy, language and translation, hearing and vision, mood and effort, ceiling effects, delirium.
:::

:::mcq
Q: A highly educated 66-year-old scores 29 on MMSE but her family describes clear decline in planning and finances. The best next step is:
- Reassure; MMSE is normal at 29, and a person with her education would notice any real problem before others do
- *Use a more sensitive test (MoCA or ACE-III), take a detailed informant history and compare with her previous level
- Diagnose dementia, because the family's description is enough when both planning and finances are affected
- Repeat MMSE in ten years, because one score cannot show decline and she is still too young for a brain disease
> **Reassure; MMSE is normal at 29, and a person with her education would notice any real problem before others do** ignores the family and the ceiling. **Use a more sensitive test** is right, with the family's account and her own past level. **Diagnose dementia, because the family's description is enough when both planning and finances are affected** jumps ahead of the evidence. **Repeat MMSE in ten years, because one score cannot show decline and she is still too young for a brain disease** loses the years when help matters most.

Q: On ACE-III, low verbal fluency and language with preserved memory and visuospatial scores, plus behavioural change, suggest:
- Alzheimer's disease
- *Frontotemporal dementia
- Delirium of slow onset
- Normal ageing at work
> **Alzheimer's disease** takes memory first, and hers is preserved. **Frontotemporal dementia** is right: words and fluency fall, behaviour changes, memory and space hold. **Delirium of slow onset** would lower attention. **Normal ageing at work** does not change behaviour.

Q: Kanta, 77, scores 14 on the MMSE while she has a high fever and is muddled. What do you write?
- "Moderate dementia, as her score lies between 10 and 17 points."
- *"Possible delirium. Score not valid for dementia; test after recovery."
- "Mild disorder, because fever always lowers a score by ten points."
- "Normal for her age, because every ill person has a low score."
> **"Moderate dementia"** reads the number and forgets the fever. **"Possible delirium"** is right: find the cause now and test her thinking later. **"Mild disorder"** invents a rule. **"Normal for her age"** misses an emergency.
:::

## 3.2 Medicines for dementia [core][advanced]
"Doctor, will this tablet bring my mother back?" The honest answer is no, and saying it kindly is part of the treatment. No medicine cures dementia today. Some **ease symptoms** for a time. A few **slow** early Alzheimer's disease a little. Others calm severe distress, and those come in [[behaviour in dementia -> neurocognitive/3.3]].

### Tablets that save acetylcholine
You saw in [[Alzheimer's disease -> neurocognitive/2.4]] that acetylcholine runs low. An enzyme called [[cholinesterase = the enzyme that breaks down acetylcholine in the gap between nerve cells]] breaks it down. **Cholinesterase inhibitors** block that enzyme, so the little that is left works longer.

There are three: **donepezil**, **rivastigmine** and **galantamine**.

On average the gain is **modest**, like turning the clock back by a few months. Some people gain clearly, others not at all. They suit Alzheimer's disease, **Lewy body dementia** and **Parkinson's disease dementia**, where they can also calm visions. They do **not** help frontotemporal dementia.

### Follow donepezil through the body
Watch two things: how long it stays, and where else it acts.

:::widget journey
{"drug": "donepezil", "target": "acetylcholinesterase at cholinergic synapses in the cortex and hippocampus", "routes": ["oral"], "notes": {"liver": "Broken down by CYP2D6 and CYP3A4; strong inhibitors can raise levels and side effects.", "target": "By blocking the enzyme that breaks down acetylcholine, donepezil boosts the signal from the surviving cholinergic neurons. It does not stop the disease.", "out": "A very long half-life (about three days) allows once-daily dosing; it takes a couple of weeks to reach a steady level."}, "caption": "Follow donepezil to its target. The same extra acetylcholine in the gut and heart explains nausea, diarrhoea and a slow pulse."}
:::

It takes about three days for the level to halve. So one tablet a day is enough, and one forgotten tablet does little harm: she takes the next one at the usual time, never two together. It also means that a side effect does not vanish the day she stops. It may need a week or two to fade.

### Side effects, and the pulse
More acetylcholine also reaches the gut and the heart.

- **Common**: nausea, vomiting, loose stools, poor appetite, weight loss, vivid dreams, muscle cramps.
- **Serious**: a **slow heart** and fainting.

:::safety Feel the pulse first
Before the first tablet, count the pulse. She needs an **ECG and a doctor's review** if it is under about 60, or if she has fainted or has heart disease. The same is true if she takes a medicine that slows the heart (beta-blockers, verapamil, digoxin). Take care with asthma and stomach ulcers. **Any fainting on the tablet needs a doctor the same day.**
:::

Tell the anaesthetist before any operation, because these tablets lengthen the effect of one muscle relaxant. And check the medicine list: an anticholinergic tablet works directly against them.

### Memantine, for the later stages
[[Glutamate = the brain's main exciting messenger, needed for learning but harmful in excess]] may leak all the time in a sick brain, like a radio hissing under the music. **Memantine** sits in the [[NMDA receptor = a gate for glutamate that helps the brain to learn]] and blocks the hiss, but lets go when a strong signal comes.

It is used in **moderate to severe** Alzheimer's disease, alone or together with a cholinesterase inhibitor. It is usually well tolerated. Dizziness, headache and constipation can occur.

:::widget receptor
{"receptor": "NMDA", "title": "Memantine at the NMDA receptor", "caption": "In Alzheimer's disease, a constant low-level leak of glutamate may add noise and damage. Memantine is a low-affinity antagonist: it blocks the channel during this background leak but lets go quickly when a strong, meaningful signal arrives. Compare the antagonist setting with the full agonist (glutamate itself)."}
:::

### Doses and brands
The doctor prescribes. You should recognise the names and know why the dose rises slowly: **slow steps mean less vomiting.**

| Medicine | Start | Step up | Target |
|---|---|---|---|
| **Donepezil** (Donep, Dopezil) | 5 mg at night | After 4 to 6 weeks | 10 mg at night |
| **Rivastigmine** capsule (Exelon, Rivamer) | 1.5 mg twice daily with food | Every 2 to 4 weeks | 3 to 6 mg twice daily |
| **Rivastigmine patch** | 4.6 mg in 24 hours | After 4 weeks | 9.5 mg in 24 hours |
| **Galantamine** (Galamer) | 4 mg twice daily | Every 4 weeks | 8 to 12 mg twice daily |
| **Memantine** (Admenta, Mentadem) | 5 mg daily | 5 mg each week | 20 mg daily |

- Vivid dreams on donepezil? It can move to the morning.
- The patch upsets the stomach less. **Take the old patch off first**, because two at once is an overdose. Change the place each day.
- Memantine stops at 10 mg a day when the kidneys are very weak.

### Which medicine, and when to stop
Check the diagnosis, the stage and the pulse, in that order.

:::widget sort
{"prompt": "Which medicine fits each situation best?", "buckets": ["Cholinesterase inhibitor", "Memantine", "Neither; think again"], "items": [{"text": "Mild Alzheimer's dementia, normal heart rate and ECG", "bucket": 0}, {"text": "Severe Alzheimer's disease, bedbound but agitated, already on donepezil", "bucket": 1, "why": "Memantine is licensed for moderate to severe disease and can be added."}, {"text": "Dementia with Lewy bodies with distressing visual hallucinations", "bucket": 0, "why": "Rivastigmine or donepezil are first choice."}, {"text": "Behavioural variant frontotemporal dementia", "bucket": 2, "why": "Cholinesterase inhibitors do not help FTD and may worsen behaviour."}, {"text": "Mild Alzheimer's with a heart rate of 46 and fainting spells", "bucket": 2, "why": "Cholinesterase inhibitors slow the heart; investigate first and seek cardiology advice."}, {"text": "Moderate Alzheimer's who could not tolerate any cholinesterase inhibitor", "bucket": 1}]}
:::

Agree at the start what would count as a gain: she joins the talk again, she dresses with less help. Look again after about three months, then every six months. If nothing is gained, the doctor may lower it slowly. Watch the next weeks, because some people get worse, and then it can be started again. In one trial in moderate to severe disease, going on with donepezil helped a little more than stopping.

:::deeper How large is the gain in numbers?
Over six months, cholinesterase inhibitors lift the MMSE by about 1 to 1.5 points more than a dummy tablet. On a longer 70-point scale (ADAS-Cog) the gain is about 2 to 3 points. Daily function improves a little. Memantine brings similar small gains, only in later stages. In the trial of stopping donepezil, those who stopped moved into nursing homes more often in the first year.
:::

### Antibodies that remove amyloid
**Lecanemab** and **donanemab** are [[antibodies = proteins that stick to one exact target so that the body clears it away]] given by drip. They wash amyloid out of the brain. They are only for **mild cognitive impairment or mild dementia due to Alzheimer's disease**, with amyloid proven. There they **slowed decline by about a quarter to a third** over 18 months.

"Slowed" is the exact word. Nobody got better. In the trial called CLARITY-AD, lecanemab slowed decline by **27%**. That was less than half a point on an 18-point scale, and people still argue whether a family would notice it.

### ARIA, the risk to know
[[ARIA = amyloid-related imaging abnormalities: brain swelling or small bleeds seen on MRI during antibody treatment]] is usually silent. Sometimes it is serious, and a few people have died. The risk is highest in people with **two copies of APOE e4**: with lecanemab, swelling appears in about 1 in 3 of them, against about 1 in 8 overall.

:::safety On an antibody drip, act on these at once
New **headache, confusion, blurred sight, unsteadiness or a fit** means an urgent MRI, and no further drip until a specialist decides. Blood thinners raise the danger of bleeding. In any emergency, tell the hospital first that the person is on this treatment, since clot-dissolving drugs may cause a fatal bleed.
:::

Now put the steps of treatment in order. Count how many come before treatment starts.

:::widget timeline
{"prompt": "Order the steps before and during anti-amyloid antibody treatment.", "events": [{"label": "Specialist confirms mild cognitive impairment or mild dementia"}, {"label": "Amyloid is confirmed by PET scan, spinal fluid or a validated blood test"}, {"label": "APOE e4 testing and a baseline MRI to judge ARIA risk"}, {"label": "Regular infusions begin"}, {"label": "Scheduled MRI scans check for brain swelling or small bleeds"}, {"label": "Review of benefit, side effects and whether to continue"}], "why": "These antibodies help only people at an early stage with proven amyloid, and they carry a real risk of ARIA. That is why so much checking comes before the first drip, and safety scans continue during treatment."}
:::

### Mr Rao wants the new injection
His son is ready to pay any price. What does he need first?

:::widget decide
{"scene": "Mr Rao, 68, a retired bank officer in Bengaluru, has mild cognitive impairment. His son has read about the new 'Alzheimer's injection' launched in India and wants him to start it at once, whatever the cost.", "ask": "What is the most responsible advice?", "choices": [{"label": "Arrange the infusion immediately without further tests", "verdict": "harm", "outcome": "After the third infusion he has a seizure and an MRI shows brain swelling. He turns out to carry two copies of APOE e4.", "why": "Anti-amyloid treatment needs confirmed amyloid, APOE testing, a baseline MRI, careful selection and MRI monitoring for ARIA."}, {"label": "Explain that these drugs are for early Alzheimer's with confirmed amyloid; discuss the modest benefit, the ARIA risk, the cost and monitoring; and refer to a specialist memory centre for assessment, amyloid testing, APOE status and MRI before any decision", "verdict": "best", "outcome": "Testing shows his amyloid is positive and he carries one copy of APOE e4. After a detailed discussion, the family decides to proceed with MRI monitoring at a specialist centre, with realistic expectations.", "why": "Shared decision-making with full information on benefit, risk, eligibility and monitoring is essential for anti-amyloid therapy."}, {"label": "Tell them it is useless and should never be used", "verdict": "ok", "outcome": "They seek it elsewhere without proper monitoring.", "why": "The benefit is modest but real in selected patients; a balanced explanation keeps the family in safe care."}]}
:::

### Where things stand, as of Nov 2026
- **India**: donanemab was approved and has been sold as **Lormalzi** since May 2026, for the early stage only. Cost, amyloid tests and MRI keep it to a few centres.
- **United States and European Union**: both antibodies are approved. In the EU, people with two copies of APOE e4 are left out.
- **England**: the public health service was first told not to pay, because the gain was small for the cost. After appeals, that advice was opened again.
- **Aducanumab**, the first of the kind, was withdrawn by its maker in 2024.

:::deeper The two antibodies in detail
**Lecanemab** (Leqembi): 10 mg per kg by drip every two weeks. Swelling appeared in about 12.6 in 100, and tiny bleeds in about 17 in 100. An injection under the skin for later treatment came in the United States in 2025.

**Donanemab**: a drip once a month, which can stop when scans show the amyloid has gone. It slowed decline by about 35% in people with low to medium tau. Swelling appeared in about 24 in 100, and three deaths were linked to it. A slower start lowers the risk.

Before treatment, MRI must show no more than four tiny bleeds, no old bleeding on the surface and no large stroke.
:::

:::recall
1. Name the three cholinesterase inhibitors. || Donepezil, rivastigmine, galantamine.
2. Which medicine is used for moderate to severe Alzheimer's disease and how does it work? || Memantine; it blocks excessive NMDA glutamate activity.
3. What is the main cardiac side effect of cholinesterase inhibitors? || Slow heart rate (bradycardia) and fainting.
4. Which patients are eligible for anti-amyloid antibodies? || People with MCI or mild dementia due to Alzheimer's disease with confirmed amyloid, after APOE testing and MRI.
5. What is ARIA and who is at highest risk? || Amyloid-related imaging abnormalities (brain swelling or microbleeds); APOE e4 homozygotes.
:::

:::mcq
Q: Which dementia does NOT respond to cholinesterase inhibitors?
- Alzheimer's disease, mild to moderate
- Dementia with Lewy bodies and visions
- Parkinson's disease dementia
- *Behavioural variant frontotemporal dementia
> **Alzheimer's disease, mild to moderate** responds modestly. **Dementia with Lewy bodies and visions** often responds well, visions included. **Parkinson's disease dementia** responds too. **Behavioural variant frontotemporal dementia** is right: no gain, and behaviour may worsen.

Q: In CLARITY-AD, lecanemab slowed decline on CDR-Sum of Boxes by about:
- 90% over 18 months
- *27% over 18 months
- 5% over 18 months
- None at 18 months
> **90% over 18 months** would be close to a cure, and no medicine does that. **27% over 18 months** is right: slower, not stopped. **5% over 18 months** is too low. **None at 18 months** is wrong, though the size of the gain is debated.

Q: Mohan, 75, began donepezil three weeks ago. Today he fainted in the kitchen, and his pulse is 44. What should happen?
- Raise the dose, because fainting shows that it has begun to work
- Give it in the morning, so that he can lie down after each tablet
- *Get him to a doctor today, as the tablet may be slowing his heart
- Add memantine, because it will bring the pulse up again safely
> **Raise the dose** could stop his heart for longer. **Give it in the morning** helps with vivid dreams, not with a slow heart. **Get him to a doctor today** is right: he needs an ECG, and the tablet probably has to stop. **Add memantine** does not treat a slow pulse.
:::
## 3.3 Behaviour, carers, capacity and the end of life [core][advanced]
Ask a daughter what broke her, and she will rarely say "She forgot my name." She will say "She hits me when I bathe her" or "She calls out all night." Most people with dementia have such symptoms at some time.

The group name is [[BPSD = behavioural and psychological symptoms of dementia, such as agitation, suspicion, visions, apathy and broken sleep]].

### Behaviour is a message
When words are gone, behaviour speaks. A man who pulls at his trousers may need the toilet. A woman who screams when she is turned may have a broken hip.

So ask "What is she telling us?" before "What can we give her?" Usual answers are **pain, a full bladder, constipation, infection, hunger, thirst, heat, noise, boredom, fear, or a new carer**.

If the behaviour began **suddenly**, think of delirium first and get her checked **today**.

### DICE, four steps to a plan
**DICE** turns that question into a method. Tap round it.

:::widget flow
{"title": "The DICE approach to behaviour in dementia", "layout": "cycle", "nodes": [{"id": "d", "label": "Describe", "detail": "What happens, when, where, with whom, what came before and after."}, {"id": "i", "label": "Investigate", "detail": "Pain, infection, constipation, medicines, hunger, toileting, boredom, noise, fear, carer approach."}, {"id": "c", "label": "Create", "detail": "A plan with the family: remove triggers, add meaningful activity, change approach, treat causes."}, {"id": "e", "label": "Evaluate", "detail": "Did it work? Keep a simple diary; adjust and repeat."}]}
:::

- **D**escribe: what happens, when, where, with whom, and what came just before.
- **I**nvestigate: her body, her fears and habits, the carer's approach, the room.
- **C**reate: a plan **with the family**. Remove the trigger, add something she likes, change the approach.
- **E**valuate: did it work? Keep a small diary for two weeks.

### Mrs Kapoor screams at bath time
The care home asks for "something to calm her". Look for the clue in her knee.

:::widget decide
{"scene": "Mrs Kapoor, 84, with moderate Alzheimer's disease, lives in a care home in Delhi. Lately she has screamed and hit out during morning bathing. The staff request 'something to calm her'. She has had little to drink, is constipated, and winces when her right knee is moved.", "ask": "What do you do first?", "choices": [{"label": "Start risperidone 1 mg twice daily", "verdict": "harm", "outcome": "She becomes drowsy, falls and fractures her hip.", "why": "Antipsychotics before looking for causes expose her to stroke, falls and death risks, and the pain remains untreated."}, {"label": "Use the DICE approach: examine and treat her knee pain and constipation, encourage fluids, change the bathing routine (warmer room, one familiar carer, sponge bath if she prefers, explaining each step), and review", "verdict": "best", "outcome": "Regular paracetamol for her arthritic knee, a laxative and a gentler bathing routine stop the screaming within days.", "why": "Pain and discomfort are common, treatable causes of agitation in dementia. Regular paracetamol alone has reduced agitation in trials."}, {"label": "Stop bathing her altogether", "verdict": "ok", "outcome": "The screaming stops, but she develops skin infections.", "why": "Avoidance removes one trigger but ignores her pain and her care needs."}]}
:::

### What changed when they looked
Read the left list, then the right. Nobody found a new medicine.

:::widget compare
{"title": "Before and after a behaviour plan", "a": {"label": "Before", "points": ["Shouts and pushes carers at bath time every evening", "Given haloperidol 'as needed', now sleepy and unsteady", "Has had two falls", "Daughter exhausted and thinking of a care home"], "summary": "The behaviour was treated as a problem to sedate."}, "b": {"label": "After DICE", "points": ["Constipation and knee pain found and treated", "Bath moved to late morning, with a female carer and warm room", "Antipsychotic stopped; no more falls", "Shouting much less; daughter coping with respite help"], "summary": "The behaviour was treated as communication: of pain, fear and an unsuitable routine."}, "caption": "Describe, Investigate, Create, Evaluate. Most behaviour in dementia has a cause that can be found."}
:::

### Antipsychotics: rarely, and for a short time
In older people with dementia these medicines have a heavy price. Deaths rise by about **1.6 to 1.7 times**, which is about **1 extra death for every 100 people** treated for 10 to 12 weeks. **Stroke** is about three times as common. Falls, sleepiness and stiffness are frequent.

:::safety Use one only if all of these are true
- There is severe distress or real danger.
- Causes were looked for and treated, and other care was tried.
- It is **not** Lewy body or Parkinson's disease dementia, unless a specialist decides.
- The family knows the risks and agrees.
- The dose is the lowest, and **a review date is written down**, 6 weeks away at most.
:::

In some countries **risperidone** is approved for this, for up to 6 weeks. It starts at 0.25 mg twice daily, with 0.5 mg twice daily as the usual dose and 1 mg twice daily as the limit. Try to stop it once things have been calm. The general risks are in [[side effects of antipsychotics -> antipsychotics/2.1]].

### What to do about mood, sleep and pain
- **Pain**: a trial of regular paracetamol is often the best "calming medicine". The usual limit is 3 g a day, and less if she is very thin or her liver is weak.
- **Low mood**: company, activity and pleasant events first. Antidepressants did little in trials of milder cases, but severe depression needs treatment.
- **Sleep**: daylight, walking, less sleep by day. Avoid benzodiazepines and other sleeping tablets, which bring falls and confusion.
- **Agitation**: music she loves, the same carer, work for her hands.

Good practice or poor? Ask of each one whether it looks for the reason.

:::widget sort
{"prompt": "Good practice or poor practice in managing behavioural symptoms? Place each.", "buckets": ["Good practice", "Poor practice"], "items": [{"text": "Checking for pain and constipation before any sedative", "bucket": 0}, {"text": "Long-term antipsychotic with no review date", "bucket": 1}, {"text": "Using familiar music during care tasks", "bucket": 0}, {"text": "Benzodiazepines nightly for wandering", "bucket": 1, "why": "Increase falls, confusion and dependence."}, {"text": "Treating depression in a withdrawn, tearful person with dementia", "bucket": 0}, {"text": "Arguing with a person who believes her jewellery was stolen", "bucket": 1, "why": "Reassure, help search, keep a spare set; arguing increases distress."}, {"text": "A trial of reducing an antipsychotic after three months of stability", "bucket": 0}]}
:::

:::deeper Other medicines that were tested
**Citalopram** calmed agitation, but at 30 mg it disturbed the heart rhythm and thinking. Regulators limit it to 20 mg a day in older people. **Mirtazapine** did not help agitation, and more deaths were seen in that group.

**Brexpiprazole** was approved in the United States in 2023 for agitation in Alzheimer's disease. It is not sold in India as of Nov 2026. **Quetiapine** has weak evidence. **Trazodone** 50 mg may help sleep a little. When people stayed on antipsychotics for long, more of them died than of those who stopped.
:::

### Can she decide this?
[[Capacity = being able to make one particular decision at the time it is needed]] is not one switch. She may not manage a property sale, and still know very well where she wants to live. So test **each decision by itself**, at her best time of day.

Ask four things. Can she **understand** the facts? **Hold** them long enough? **Weigh** them? **Tell** you her choice, in any way?

For treatment of mental illness, the Mental Healthcare Act 2017 has its own test (Section 4): she understands the information, **or** sees the likely result of her choice, **or** can communicate it. In good practice you check all three. More is in [[consent and capacity -> ethics-law/1.2]].

Help her first: glasses, a quiet room, short sentences, pictures. **An unwise choice is not proof that she cannot choose.**

### Papers to prepare early
- **Advance directive** (Section 5) and **nominated representative** (Section 14), for mental health care.
- **Will** and **power of attorney** for money and property, while capacity lasts. An ordinary power of attorney may lose its force when capacity is lost, so the family should ask a lawyer.
- **Living will** for the end of life. The Supreme Court accepted it in 2018 and made the steps simpler in 2023.
- With no papers, a court can appoint a **guardian**.

### The last stage
In late dementia she stops speaking, walking and swallowing safely. Chest infections and pressure sores come. This is a dying illness, and naming it allows good care.

**A feeding tube does not lengthen life here, and it does not prevent pneumonia.** She may pull at it and be tied for it. Small spoons, by hand, slowly, for as long as she enjoys them, are kinder and just as good.

Say to the family: "Feeding her by hand **is** feeding her. You are not letting her starve." Comfort, pain relief, clean skin, a familiar voice: this is [[palliative care = care that aims at comfort and dignity when an illness cannot be cured]]. More is in [[death, dying and grief -> lifespan/3.5]].

:::recall
1. What does DICE stand for? || Describe, Investigate, Create, Evaluate.
2. Name four common causes of agitation in dementia. || Pain, constipation, infection, hunger or thirst, needing the toilet, boredom, noise, fear, change of carer.
3. What risks do antipsychotics carry in dementia? || Stroke, death, falls, sedation and stiffness.
4. Why is capacity "decision-specific"? || A person may be able to make some decisions but not others; each important decision is assessed separately.
5. Do feeding tubes help in advanced dementia? || No; they do not prolong life or prevent pneumonia; careful hand feeding is preferred.
:::

:::mcq
Q: A man with dementia becomes agitated every afternoon. The first step is:
- Start haloperidol at a low dose before the afternoon, and raise it if he is not calm
- *Describe the pattern and look for causes such as pain, hunger, toileting or boredom
- Lock his room from lunch until dinner, so that he cannot hurt himself or anyone else
- Start a benzodiazepine at lunch, so that he sleeps through the most difficult hours
> **Start haloperidol at a low dose before the afternoon, and raise it if he is not calm** adds risks before anyone has looked. **Describe the pattern and look for causes** is right: the D and the I of DICE. **Lock his room from lunch until dinner, so that he cannot hurt himself or anyone else** adds fear. **Start a benzodiazepine at lunch, so that he sleeps through the most difficult hours** adds falls and confusion.

Q: Antipsychotics in older people with dementia are associated with:
- Improved survival
- *Increased risk of stroke and death
- Prevention of Alzheimer's progression
- Better memory
> **Improved survival** is the reverse of the truth. **Increased risk of stroke and death** is right. **Prevention of Alzheimer's progression** has never been shown. **Better memory** is wrong, since thinking may get worse.

Q: Noor, 82, has moderate dementia. Since yesterday she hits out and sees strangers. The family asks for a calming tablet. What do you say?
- "This is her dementia moving on, so a tablet is a sensible choice."
- *"This came on suddenly, so she must see a doctor today for a cause."
- "Keep a diary for two weeks, and then we will make a plan together."
- "Do not argue with her, and it should pass by itself in some days."
> **"This is her dementia moving on"** is wrong, because dementia does not change in a day. **"This came on suddenly"** is right: treat it as delirium until shown otherwise. **"Keep a diary for two weeks"** is good for a slow problem and dangerous here. **"Do not argue with her"** is kind advice, but it leaves the cause untreated.
:::

## 3.4 Delirium in depth [core][advanced]
You can already find a delirium and care for it. Now ask the harder question: how can a urine infection, far from the brain, make a woman see thieves in the room?

### Five ideas about why
No single theory explains every case. Think of them as five hands pushing the same person.

1. **Messengers out of balance.** Too little **acetylcholine**, so attention fails. Too much **dopamine**, so harmless things feel alarming.
2. **Inflammation.** Infection and surgery send alarm signals ([[cytokines = small proteins that immune cells use to signal inflammation]]) through the blood. They wake the brain's own immune cells, the [[microglia = the brain's own immune cells]].
3. **Stress hormones.** High cortisol disturbs attention and memory.
4. **Networks that lose their timing.** Areas that hold attention together stop working in step. The EEG turns slow.
5. **Little reserve.** An old or damaged brain has no spare strength.

Idea 1 explains why anticholinergic tablets cause delirium. Idea 2 explains why the brain need not be infected. In old age and dementia the microglia are already on edge, so they over-react.

### Which parts of the brain are disturbed
Tap each area. Notice that it is everywhere, and not one spot.

:::widget brainmap
{"title": "Brain systems disturbed in delirium", "focus": ["prefrontal", "thalamus", "brainstem", "hippocampus"], "notes": {"prefrontal": "Sustained attention and executive control fail first, the core of delirium.", "thalamus": "The relay that filters sensory information; disruption contributes to misperceptions and hallucinations.", "brainstem": "Arousal systems (including cholinergic and noradrenergic nuclei) set alertness; disturbance causes drowsiness or hyperalertness and sleep-wake reversal.", "hippocampus": "Memory formation is disrupted, so people often remember little of the episode."}, "caption": "Delirium is a whole-brain network failure rather than damage in one spot."}
:::

Compare this with a stroke. A stroke damages one spot, and one skill is lost. Delirium disturbs the working together of many areas, so many skills falter at once and come back at once. That is also why the brain scan is often normal. A normal scan does not mean there is no delirium.

### The switch that keeps us awake
Alertness comes from a net of cells in the brainstem. When it is disturbed, the patient is too sleepy or too awake, and day changes place with night.

:::widget link
{"figure": "ras", "title": "The system that keeps the brain awake", "note": "Follow the path from the brainstem up to the outer brain. In quiet delirium this drive is low. In loud delirium it runs wild.", "with": {"quiz": true}}
:::

This is why light matters so much on a ward. Daylight in the morning and darkness at night help the switch to find its rhythm again. A sleeping tablet pushes the switch down but does not repair the rhythm.

### Intensive care
Guess first.

:::widget guess
{"prompt": "In an intensive care unit, out of 100 older patients on a breathing machine, about how many develop delirium?", "min": 0, "max": 100, "unit": "patients", "answer": [50, 80], "reveal": "Between about 50 and 80. Delirium is common because many causes stack up at once: severe illness, sedatives, sleep loss, pain, infection and an unfamiliar, noisy room. Much of it is hypoactive, quiet and easily missed, which is why ICUs screen every patient routinely."}
:::

What helps is a set of small habits, remembered as **ABCDEF**:

- **A**ssess and treat pain.
- **B**oth: let the patient wake, and let the patient try to breathe alone, each day.
- **C**hoose sedation with care. Keep it light, and avoid benzodiazepines.
- **D**elirium: test for it every day.
- **E**arly movement.
- **F**amily at the bedside.

### Four other places where it hides
- **After an operation**, above all on the hip or heart. Good pain relief without too much opioid, no anticholinergic or benzodiazepine before the operation, early walking. Advice from a doctor for older people, given early, cut delirium after hip fracture by about a third.
- **On top of dementia.** Very common and easily missed. Only the family can say "This is not her usual."
- **In children.** A sick child in hospital is "not himself", cannot be comforted, or stares. **Believe the parents.** There is a test for children, the CAPD.
- **In the last days of life.** Very common, and treated for comfort.

### Mr Ahmed wants to die at home
Here the right answer is different from every case so far. Why?

:::widget decide
{"scene": "Mr Ahmed, 79, has advanced lung cancer and is in his last days at home in Lucknow. He has become restless, picking at the sheets and calling out for his late mother. His family is frightened. He has made it clear he wants to die at home and does not want further hospital tests.", "ask": "What is the best approach?", "choices": [{"label": "Admit him to hospital for a full delirium work-up including scans", "verdict": "harm", "outcome": "He dies in an emergency ward, frightened and away from his family.", "why": "At the end of life, investigation must fit the person's goals. Aggressive work-up here goes against his clear wishes."}, {"label": "Focus on comfort: check for simple reversible causes such as pain, a full bladder or constipation, keep the room calm with family present, explain to the family what is happening, and use medicine for distress if needed in line with palliative care practice", "verdict": "best", "outcome": "His bladder is relieved and pain controlled. With low-dose medicine for distress and his family beside him, he settles and dies peacefully at home.", "why": "Terminal delirium is managed for comfort and dignity, guided by the person's wishes, with family support."}, {"label": "Tell the family nothing can be done", "verdict": "harm", "outcome": "The family is distressed and he remains agitated for two days.", "why": "Much can be done to ease distress and support the family."}]}
:::

When someone is dying and distressed, a palliative doctor may use a small dose of haloperidol or midazolam. Deep sedation is a last step. It is agreed with the family and written down clearly.

### After delirium
Many people think it ends when the fever ends. Often it does not.

- Recovery may take **weeks or months**. Some people never return to their old level.
- It can **uncover** a dementia nobody had seen, or **speed up** a known one.
- In older people, the later risk of dementia is about **2 to 3 times** higher.
- Some remember it with terror. After intensive care, low mood and [[flashbacks and fear -> trauma/1.1]] are common.

So plan four things: tell the family, clean up the medicine list, test thinking again after a few months, and warn every hospital next time.

:::deeper Does delirium itself harm the brain?
During delirium the blood shows more neurofilament light, a protein that leaks from injured nerve cells. This suggests real damage, and not only a passing upset. After intensive care, some people have test scores like those after a moderate head injury. Yet the same weak brain may cause both the delirium and the later decline. Both are probably true, in different shares for different people.
:::

### Supported by evidence, or not?
:::widget sort
{"prompt": "Supported by evidence or not? Place each claim about delirium.", "buckets": ["Supported", "Not supported"], "items": [{"text": "Multicomponent non-drug programmes reduce the number of people who develop delirium", "bucket": 0}, {"text": "Haloperidol reduces the duration of delirium in intensive care", "bucket": 1, "why": "Large trials found no effect on duration or survival."}, {"text": "Delirium is associated with later cognitive decline", "bucket": 0}, {"text": "Benzodiazepines are the best treatment for delirium from infection", "bucket": 1}, {"text": "Anticholinergic medicines increase delirium risk", "bucket": 0}, {"text": "Delirium always clears completely within a day or two of treating the cause", "bucket": 1}]}
:::

:::recall
1. Name two neurotransmitter changes thought to underlie delirium. || Reduced acetylcholine and increased dopamine.
2. Why does an ageing or dementing brain get delirium more easily? || It has less reserve, and primed inflammatory responses.
3. Why are families vital in delirium superimposed on dementia? || They know the person's usual baseline and can notice acute change.
4. What should follow an episode of delirium? || A later cognitive review, because delirium can unmask or speed up dementia.
:::

:::mcq
Q: Which medicine type most often contributes to delirium in older people?
- Vitamin supplements
- *Anticholinergic medicines
- Paracetamol for pain
- Iron and calcium tablets
> **Vitamin supplements** rarely do this. **Anticholinergic medicines** is right: they lower the messenger that attention depends on. **Paracetamol for pain** at usual doses often helps, by easing pain. **Iron and calcium tablets** can cause constipation, but are not a leading cause.

Q: In terminal delirium at home, the main goal is:
- Full investigation in hospital to find every cause
- *Comfort and dignity in line with the person's wishes
- Restraints, so that drips and tubes stay in place
- No treatment at all, since nothing can help him now
> **Full investigation in hospital to find every cause** goes against his wishes and brings little. **Comfort and dignity in line with the person's wishes** is right. **Restraints, so that drips and tubes stay in place** add fear to the last days. **No treatment at all, since nothing can help him now** is wrong, because pain, a full bladder and terror can all be eased.

Q: Six weeks after a delirium, Vasant, 78, is home and calm, but his wife says "He is still not sharp." What is the best plan?
- Tell her that delirium clears in days, so she must be mistaken
- Diagnose dementia now, because six weeks is longer than expected
- *Explain that recovery can take months, and book a test of thinking
- Start haloperidol at a low dose until his thinking becomes sharp
> **Tell her that delirium clears in days** is untrue, and it dismisses the best witness. **Diagnose dementia now** is too early, since he may still recover. **Explain that recovery can take months** is right, and the test will show whether a dementia lies beneath. **Start haloperidol** does not sharpen thinking and carries risk.
:::

## 3.5 Biomarkers, prevention and the frontier [core][advanced]
A man of 45 watched his father forget him. He asks two questions: "Can I stop it?" and "Can you test me?" The honest answers are "Partly" and "Not yet, not usefully." This section gives you the reasons.

### Can dementia be prevented?
Partly. A large international commission counted the harm from things we can change. About **45 in 100 cases** worldwide are linked to **fourteen** of them.

- **Early life**: less schooling.
- **Middle life**: hearing loss, high LDL cholesterol, depression, head injury, inactivity, diabetes, smoking, high blood pressure, obesity, too much alcohol.
- **Later life**: loneliness, dirty air, untreated poor sight.

**Hearing loss** and **high LDL cholesterol** carried the largest shares, about 7 in 100 each.

"Linked to" is about whole populations. Nobody can promise one man that he will be safe, and nobody with dementia should be told that she caused it.

### Risk builds over a whole life
Tap from the bottom upwards. Which layer could a school change?

:::widget layers
{"title": "Dementia risk across the life course", "shape": "stack", "layers": [{"label": "Later life", "detail": "Social isolation, air pollution, untreated vision loss."}, {"label": "Mid-life", "detail": "Hearing loss, high LDL cholesterol, depression, head injury, inactivity, diabetes, smoking, high blood pressure, obesity, excess alcohol."}, {"label": "Early life", "detail": "Less education, the foundation of cognitive reserve."}], "caption": "About 45 in 100 cases worldwide are linked to these fourteen factors, so prevention starts in childhood and continues for life."}
:::

### Why one brain copes and another does not
After death, some people are found to have a brain full of plaques, and yet they had managed well to the end. The idea that explains it is [[cognitive reserve = the spare ability of the brain to work around damage, built by schooling, work and an active life]].

Think of a town with many roads. Close one, and the traffic goes round. A town with a single road stops.

Reserve delays the symptoms, not the disease. So when symptoms do appear in a highly educated person, the damage is already large, and decline may then be faster.

### What to advise in India
Low schooling, blood pressure, diabetes, hearing loss and dirty air weigh heavily here. So:

- Know your **blood pressure and sugar**, and treat them.
- **Test hearing**, and wear the aid.
- Walk, and keep meeting people.
- Stop tobacco, and cut alcohol.
- Wear a **helmet**.
- Keep girls in school. It protects their brains sixty years later.

In trials, sets of such habits improved thinking a little. Strong blood pressure control lowered the number of people with mild cognitive impairment.

Which of these can be changed?

:::widget sort
{"prompt": "Modifiable risk factor for dementia, or not? Place each.", "buckets": ["Modifiable risk factor", "Not modifiable"], "items": [{"text": "Untreated hearing loss in mid-life", "bucket": 0}, {"text": "Age", "bucket": 1}, {"text": "High blood pressure in mid-life", "bucket": 0}, {"text": "Carrying APOE e4", "bucket": 1}, {"text": "Living with heavy air pollution", "bucket": 0}, {"text": "Social isolation in later life", "bucket": 0}, {"text": "Having Down syndrome", "bucket": 1}, {"text": "Physical inactivity", "bucket": 0}]}
:::

### Seeing the disease before the symptoms
A [[biomarker = something measurable in the body that shows a disease process]] lets us see amyloid and tau in a living person.

- **PET scans** show them in the brain.
- **Spinal fluid** shows them through a needle in the lower back.
- **Blood tests** are the newest. The best single one is **p-tau217**, a form of tau that leaks into the blood.

Put the changes in order. The gap between the first and the last is the point.

:::widget timeline
{"prompt": "In Alzheimer's disease, changes appear in a typical order, beginning years before symptoms. Put them in order.", "events": [{"label": "Amyloid builds up in the brain"}, {"label": "Tau tangles spread from the memory regions"}, {"label": "Brain cells are lost and the hippocampus shrinks"}, {"label": "Subtle memory problems: mild cognitive impairment"}, {"label": "Dementia: loss of independence"}], "why": "Amyloid can be detected 15 to 20 years before dementia. Tau and neurodegeneration track symptoms more closely. This is why trials now aim to treat people earlier, and why a positive amyloid test in a person without symptoms does not mean they will develop dementia soon."}
:::

### Who should be tested
**People with symptoms, in a memory clinic**, when the answer would change the plan.

**Not healthy people.** Many who test positive never get dementia, no treatment is approved for them, and the news can harm mood, work and insurance. The result is also less exact in kidney disease and in ordinary clinics, and few studies have been done in India.

Any test needs a talk before it and a talk after it.

### Ravi, 45, asks for the test
He has no symptoms. What does he need from you?

:::widget decide
{"scene": "Ravi, 45, a software engineer in Hyderabad with no symptoms, wants a blood test for Alzheimer's because his father had it. He has read that the test is 'available now' and wants to know 'whether he will get it'.", "ask": "What is the most responsible advice?", "choices": [{"label": "Order the blood test and the APOE gene test immediately and tell him the result by message", "verdict": "harm", "outcome": "He is told he is amyloid-positive with one APOE e4 copy. He becomes severely anxious, though he may never develop dementia; no treatment is approved for people without symptoms.", "why": "Testing healthy people has uncertain meaning and no proven action. Results without counselling can cause harm."}, {"label": "Explain that these tests are designed for people with symptoms, that a positive result in a healthy person does not mean certain dementia and has no approved treatment, and focus on what he can do now: blood pressure, diabetes, hearing, exercise, sleep, alcohol and smoking; offer genetic counselling or a research study if he still wishes", "verdict": "best", "outcome": "He decides not to test now, starts regular exercise, and checks his blood pressure, which is high and is treated.", "why": "Balanced counselling avoids harm from uncertain predictive testing and channels concern into proven risk reduction."}, {"label": "Tell him dementia is entirely genetic so there is nothing he can do", "verdict": "harm", "outcome": "He feels hopeless and neglects his health.", "why": "Late-onset Alzheimer's is not entirely genetic, and much risk is modifiable."}]}
:::

### The frontier, as of Nov 2026
- **Semaglutide**, a diabetes and weight medicine, was tested as a tablet in two large trials, EVOKE and EVOKE+. It **did not slow** early Alzheimer's disease over two years.
- **Tau** is the next target, with antibodies and with drugs that lower its production.
- **Treating before symptoms**, in people with amyloid who feel well, is on trial.
- **Mixtures** of treatments are being tried, as in cancer.

A good question for every headline: did **people** live better, or did only the **scan** look better?

:::deeper The trials behind these lines
A hearing aid trial over three years found no clear gain for everyone. Among older adults at higher risk, decline was about 48% slower. A large American trial in 2025 found that a structured programme of exercise, food, company and check-ups helped thinking a little more than self-guided advice.

The first Alzheimer's blood test was cleared in the United States in 2025, for people aged 55 and over with symptoms. The semaglutide trials included about 3,800 people. Some blood markers moved, but the illness did not slow.
:::

### Dementia care in India today
The national ageing study known as LASI-DAD puts the number at about **88 lakh people aged 60 and over**, or 7.4 in 100. Most have no diagnosis.

Some help exists: the National Programme for Health Care of the Elderly, and memory clinics of the Alzheimer's and Related Disorders Society of India. As of Nov 2026 there is no separate national dementia plan. The world health body has asked every country for one, and has extended its own plan to 2031.

So the first line of care is you: hear the story, test fairly, look for what can be treated, and stay with the family.

:::recall
1. About what share of dementia worldwide is linked to modifiable risk factors? || About 45 in 100.
2. Name six of the fourteen modifiable risk factors. || Less education, hearing loss, high LDL, depression, head injury, inactivity, diabetes, smoking, hypertension, obesity, excess alcohol, isolation, air pollution, vision loss.
3. Which blood biomarker is most accurate for Alzheimer's changes? || Plasma p-tau217.
4. What did the EVOKE trials show? || Semaglutide did not slow progression of early Alzheimer's disease.
5. Who should have Alzheimer's blood biomarker tests? || People with cognitive symptoms in specialist care, not healthy people for screening.
:::

:::mcq
Q: As of Nov 2026, Alzheimer's blood biomarker tests are best used for:
- Screening healthy 40-year-olds who have a parent with dementia
- *Helping assess people with cognitive symptoms in specialist settings
- Diagnosing delirium in older people who come to the emergency room
- Choosing antipsychotics for people with agitation in dementia
> **Screening healthy 40-year-olds who have a parent with dementia** brings worry and no treatment. **Helping assess people with cognitive symptoms in specialist settings** is right. **Diagnosing delirium in older people who come to the emergency room** needs a bedside test of attention. **Choosing antipsychotics for people with agitation in dementia** has nothing to do with these tests.

Q: Which risk factor had one of the largest population attributable fractions in the 2024 international commission on dementia prevention?
- Left-handedness
- *Hearing loss
- Vegetarian diet
- Coffee drinking
> **Left-handedness** is not a risk. **Hearing loss** is right, together with high LDL cholesterol. **Vegetarian diet** is not on the list, though low B12 needs checking. **Coffee drinking** is not on the list either.

Q: Two women have the same amount of plaque. One, a teacher, has no symptoms. The other, who had no schooling, has dementia. What explains this best?
- The teacher's plaque must be of a harmless and different kind
- *The teacher has more reserve, so her brain works around the damage
- The second woman was tested badly, since plaque always gives symptoms
- The teacher is protected for life and will not need any follow-up
> **The teacher's plaque must be of a harmless kind** is a guess without support. **The teacher has more reserve** is right. **The second woman was tested badly** rests on a false rule, since plaque does not always give symptoms. **The teacher is protected for life** is wrong: reserve delays, and decline may then be fast.
:::
# Part IV · Exam zone

## 4.1 Long answers, short notes and viva [core]
You know the material. Now practise putting it in order. Write each plan from memory first, then compare. In an exam answer, one short case beats three extra lists.

### Delirium: definition, causes, features and care
1. **Definition**: the five criteria, with attention at the centre.
2. **How common**: about 1 in 4 older people on medical wards, more after hip surgery and in intensive care.
3. **Causes**: a weak brain meets a trigger. PINCH ME, I WATCH DEATH.
4. **Mechanism**: low acetylcholine, high dopamine, inflammation, little reserve.
5. **Features and kinds**: hyperactive, hypoactive, mixed.
6. **Assessment**: 4AT, CAM, the family's account, tests for the cause.
7. **What else it could be**: dementia, depression, psychosis, hidden seizures.
8. **Care**: treat causes, calm care, medicine last, benzodiazepines only for withdrawal. Prevention and follow-up.

### Delirium and dementia compared
Take one feature at a time and give both sides in the same sentence.

| Feature | Delirium | Dementia |
|---|---|---|
| Start | Hours to days | Months to years |
| Course | Up and down | Slowly worse |
| Attention | Poor from the start | Usually kept until late |
| Alertness | Drowsy or too alert | Clear until late |
| Visions | Common | Late, except in Lewy body dementia |
| Can it clear? | Often | Rarely |

End with the overlap: dementia is the biggest risk for delirium, so **a sudden change in dementia is delirium until shown otherwise**.

### The types of dementia and their care
1. **Mild and major** neurocognitive disorder: independence draws the line.
2. **Alzheimer's**: plaques, tangles, APOE e4, memory first.
3. **Vascular**: steps, slow thinking, treat the vessels.
4. **Lewy body and Parkinson's**: four core features, the one-year rule, the antipsychotic danger.
5. **Frontotemporal**: behaviour or language first.
6. **Others and reversible causes**: extra fluid, fast dementia with jerks, HIV, Huntington's, alcohol, B12, thyroid, a slow bleed.
7. **Testing and treatment**: MMSE, MoCA, ACE-III; cholinesterase inhibitors, memantine, antibodies.
8. **Life around it**: behaviour with DICE, carers, capacity, planning, prevention.

### Short notes to practise
Write each in about 150 words: what it is, how you use it, one caution.

- **Delirium**: CAM, 4AT, delirium on top of dementia.
- **Kinds of dementia**: Lewy body, frontotemporal, normal pressure hydrocephalus, pseudodementia.
- **Tests and medicines**: ACE-III, cholinesterase inhibitors, anti-amyloid antibodies and ARIA.
- **Care and prevention**: antipsychotics in dementia, risk factors we can change.

:::viva
Core feature of delirium? :: Disturbance of attention and awareness, with acute onset and fluctuation.
CAM required features? :: Acute onset with fluctuation, and inattention, plus disorganised thinking or altered consciousness.
4AT positive score? :: Four or more.
Most often missed delirium subtype? :: Hypoactive.
Benzodiazepines indicated in delirium? :: Only for alcohol or sedative withdrawal.
Avoid haloperidol in? :: Parkinson's disease and Lewy body dementia.
Commonest dementia? :: Alzheimer's disease.
Alzheimer's hallmark pathology? :: Amyloid plaques and tau neurofibrillary tangles.
Late-onset Alzheimer's risk gene? :: APOE e4.
DLB core features? :: Fluctuating cognition, visual hallucinations, REM sleep behaviour disorder, parkinsonism.
One-year rule? :: Parkinsonism at least a year before dementia means Parkinson's disease dementia.
bvFTD features? :: Disinhibition, apathy, loss of empathy, compulsions, hyperorality, executive deficits.
NPH triad? :: Gait disturbance, urinary incontinence, cognitive decline.
Rapid dementia with myoclonus? :: Creutzfeldt-Jakob disease.
MMSE total? :: 30.
MoCA normal cut-off? :: 26 or more (add 1 point for 12 years or less of education).
ACE-III cut-offs? :: 88 and 82 out of 100.
Donepezil dose? :: 5 mg at night, increasing to 10 mg after 4 to 6 weeks.
Memantine target dose? :: 20 mg daily.
Main cardiac side effect of cholinesterase inhibitors? :: Bradycardia.
ARIA highest risk? :: APOE e4 homozygotes.
Antipsychotic mortality risk in dementia? :: About 1.6 to 1.7 times higher.
Approach to BPSD? :: DICE: describe, investigate, create, evaluate.
Modifiable dementia risk share? :: About 45% (14 factors).
Dementia prevalence in older Indians? :: About 7.4% of people aged 60 and over (LASI-DAD).
:::

:::recall
1. Outline the long answer on delirium in eight headings. || Definition, epidemiology, risk factors, causes, pathophysiology, features and assessment, differential, management and prevention.
2. Give five differences between delirium and dementia. || Onset, course, attention, consciousness, reversibility (also hallucinations and causes).
:::
`;

export const test = String.raw`
## 4.5 Module test [core]
:::mcq
Q: Which cognitive domain includes planning and judgement?
- Language
- *Executive function
- Perceptual-motor skill
- Learning and memory
> **Language** is finding and understanding words. **Executive function** is right: plan, judge, stop yourself. **Perceptual-motor skill** is about space and copying. **Learning and memory** is storing and finding again.

Q: Normal ageing typically includes:
- Getting lost at home
- *Slower thinking speed
- Inability to manage money
- Visual hallucinations
> **Getting lost at home** needs an assessment. **Slower thinking speed** is right, and daily life goes on. **Inability to manage money** is lost independence. **Visual hallucinations** are never ordinary ageing.

Q: The key distinguishing feature of delirium is:
- Gradual decline over years that starts with recent memory
- *Acute disturbance of attention and awareness that fluctuates
- Personality change with loss of manners and of empathy
- Normal attention with a poor memory for recent events
> **Gradual decline over years that starts with recent memory** is dementia. **Acute disturbance of attention and awareness that fluctuates** is right. **Personality change with loss of manners and of empathy** first suggests frontotemporal dementia. **Normal attention with a poor memory for recent events** makes delirium unlikely.

Q: Which delirium subtype has the worst outlook and is most often missed?
- Hyperactive
- *Hypoactive
- Mixed
- Withdrawal
> **Hyperactive** delirium is loud, so it is found. **Hypoactive** is right: quiet, missed, and more dangerous. **Mixed** has loud hours that give it away. **Withdrawal** is a cause, not a level of activity.

Q: Which is a precipitating (not predisposing) factor for delirium?
- Dementia of long standing
- Being over 80 years of age
- *A new anticholinergic medicine
- Poor vision for many years
> **Dementia of long standing**, **Being over 80 years of age** and **Poor vision for many years** make the brain vulnerable, and were there before. **A new anticholinergic medicine** is right: it is the push that starts it.

Q: The first step in managing delirium is to:
- Sedate the person so that others can rest
- Restrain the arms so that drips stay in
- *Identify and treat the underlying causes
- Start a cholinesterase inhibitor
> **Sedate the person so that others can rest** silences the alarm. **Restrain the arms so that drips stay in** adds fear and injury. **Identify and treat the underlying causes** is right. **Start a cholinesterase inhibitor** has no place in treating delirium.

Q: Which is NOT a recommended non-drug measure in delirium?
- Glasses and hearing aids
- Family presence
- Early mobility
- *Physical restraints
> **Glasses and hearing aids**, **Family presence** and **Early mobility** all calm and orient. **Physical restraints** is right, since they raise fear, injury and confusion.

Q: In delirium from infection, benzodiazepines:
- Are first-line, because they act within minutes
- *Usually worsen confusion and should be avoided
- Shorten the illness by one or two days
- Prevent falls, because the person stays in bed
> **Are first-line, because they act within minutes** is true only in alcohol or sedative withdrawal. **Usually worsen confusion and should be avoided** is right. **Shorten the illness by one or two days** is the reverse of what happens. **Prevent falls, because the person stays in bed** is wrong; they cause them.

Q: Major neurocognitive disorder requires:
- Memory loss only, for a year or longer
- *Significant decline interfering with independence
- Onset before 65 in at least one relative
- Abnormal brain scan with loss of volume
> **Memory loss only, for a year or longer** is wrong, as any of the six areas counts. **Significant decline interfering with independence** is right. **Onset before 65 in at least one relative** can raise the risk, but no family history is required. **Abnormal brain scan with loss of volume** is not required.

Q: Plaques and tangles are made of:
- Alpha-synuclein and prion
- *Amyloid and tau
- Huntingtin and TDP-43
- Fat and calcium
> **Alpha-synuclein and prion** belong to Lewy body and Creutzfeldt-Jakob disease. **Amyloid and tau** is right: plaques outside, tangles inside. **Huntingtin and TDP-43** belong to Huntington's and many frontotemporal cases. **Fat and calcium** harden arteries.

Q: Which statement about APOE e4 is correct?
- It causes all Alzheimer's
- *It increases risk, more so with two copies
- It protects against Alzheimer's
- It is tested in all healthy adults
> **It causes all Alzheimer's** is wrong; many people with the disease do not carry it. **It increases risk, more so with two copies** is right. **It protects against Alzheimer's** describes the e2 form. **It is tested in all healthy adults** is wrong and not advised.

Q: A step-like decline after strokes with focal signs suggests:
- Alzheimer's disease
- *Vascular dementia
- Frontotemporal dementia
- Lewy body dementia
> **Alzheimer's disease** goes down smoothly. **Vascular dementia** is right: steps, strokes and signs on one side. **Frontotemporal dementia** starts with behaviour or language. **Lewy body dementia** swings up and down.

Q: Severe stiffness and confusion after a small dose of haloperidol in a man with hallucinations and parkinsonism suggests:
- Alzheimer's disease
- *Dementia with Lewy bodies
- Delirium tremens
- Vascular dementia after a stroke
> **Alzheimer's disease** does not explain the parkinsonism or so strong a reaction. **Dementia with Lewy bodies** is right, and the reaction can be fatal. **Delirium tremens** follows stopping alcohol. **Vascular dementia after a stroke** shows strokes, not calm visions.

Q: A 56-year-old with apathy, loss of empathy and sweet craving but good memory most likely has:
- Alzheimer's disease with an early onset
- *Behavioural variant frontotemporal dementia
- Normal pressure hydrocephalus
- Depression only, without a clear low mood
> **Alzheimer's disease with an early onset** would take memory first. **Behavioural variant frontotemporal dementia** is right. **Normal pressure hydrocephalus** starts with the walk. **Depression only, without a clear low mood** does not explain lost empathy and the new craving for sweets.

Q: Which is potentially reversible?
- Alzheimer's disease
- Huntington's disease
- *Chronic subdural haematoma
- Frontotemporal dementia
> **Alzheimer's disease**, **Huntington's disease** and **Frontotemporal dementia** cannot be reversed today. **Chronic subdural haematoma** is right: draining the blood can bring thinking back.

Q: Which test result should be checked in every person with new cognitive decline?
- Cardiac enzymes
- *Vitamin B12
- Serum amylase
- Uric acid
> **Cardiac enzymes** are for a suspected heart attack. **Vitamin B12** is right: often low, and treatable. **Serum amylase** is for the pancreas. **Uric acid** is for gout.

Q: An older woman answering 'I don't know' to many questions after her husband's death most likely has:
- Alzheimer's disease, early stage
- *Depression with cognitive symptoms
- Creutzfeldt-Jakob disease
- Delirium after a sudden loss
> **Alzheimer's disease, early stage** more often shows effort and near answers. **Depression with cognitive symptoms** is right: treat it, ask about suicide, then test again. **Creutzfeldt-Jakob disease** brings fast decline with jerks. **Delirium after a sudden loss** would show poor attention over hours or days.

Q: Which test is most affected by little schooling?
- An informant history taken from a son or daughter at home
- *Standard MMSE or MoCA items such as writing and serial sevens
- The HMSE, given in the language that the person speaks
- Observation of daily function by a nurse or a relative
> **An informant history taken from a son or daughter at home** needs no schooling. **Standard MMSE or MoCA items such as writing and serial sevens** is right. **The HMSE, given in the language that the person speaks** was made for people who cannot read. **Observation of daily function by a nurse or a relative** suits everyone.

Q: ACE-III gives a total out of:
- 30
- 50
- *100
- 18
> **30** is the total of the MMSE and the MoCA. **50** belongs to neither. **100** is right, over five areas. **18** is only the attention part of the ACE-III.

Q: Cholinesterase inhibitors are useful in all EXCEPT:
- Alzheimer's disease
- Dementia with Lewy bodies
- Parkinson's disease dementia
- *Frontotemporal dementia
> **Alzheimer's disease**, **Dementia with Lewy bodies** and **Parkinson's disease dementia** can all gain. **Frontotemporal dementia** is right: no gain, and behaviour may worsen.

Q: Before starting donepezil, which check is most important?
- Liver biopsy, if he has ever drunk alcohol
- *Pulse and, if slow or with heart disease, an ECG
- Chest X-ray, to look for an old lung infection
- Urine drug screen, on two separate days
> **Liver biopsy, if he has ever drunk alcohol** is never needed for this. **Pulse and, if slow or with heart disease, an ECG** is right, because the tablet slows the heart. **Chest X-ray, to look for an old lung infection** and **Urine drug screen, on two separate days** do not show that danger.

Q: Memantine is mainly used for:
- Mild cognitive impairment at any age
- *Moderate to severe Alzheimer's disease
- Delirium in older hospital patients
- Frontotemporal dementia
> **Mild cognitive impairment at any age** is not an approved use. **Moderate to severe Alzheimer's disease** is right: it damps the constant leak of glutamate. **Delirium in older hospital patients** needs its cause treated. **Frontotemporal dementia** does not gain from it.

Q: Anti-amyloid antibodies are suitable for:
- Severe dementia due to Alzheimer's disease in a care home resident
- *MCI or mild dementia due to Alzheimer's disease with confirmed amyloid
- Vascular dementia after two or more strokes, with a stepwise decline
- Any older person with forgetfulness who asks for the newest treatment
> **Severe dementia due to Alzheimer's disease in a care home resident** is too late for them. **MCI or mild dementia due to Alzheimer's disease with confirmed amyloid** is right. **Vascular dementia after two or more strokes, with a stepwise decline** is not caused by amyloid. **Any older person with forgetfulness who asks for the newest treatment** would face the risks without a reason.

Q: The best first response to agitation in a care home resident with dementia is:
- Antipsychotic at a low dose, reviewed after six weeks
- Benzodiazepine at night, so that others can sleep
- *Look for pain, constipation and other causes using DICE
- Restraint for a short time, with a nurse in the room
> **Antipsychotic at a low dose, reviewed after six weeks** raises the risk of stroke and death, so it comes late, if at all. **Benzodiazepine at night, so that others can sleep** brings falls. **Look for pain, constipation and other causes using DICE** is right. **Restraint for a short time, with a nurse in the room** adds fear.

Q: Feeding tubes in advanced dementia:
- Prevent pneumonia, because food no longer passes through the mouth and throat
- Prolong life by about a year when they are placed before weight loss begins
- *Do not improve survival or prevent aspiration; careful hand feeding is preferred
- Are always required once a person can no longer swallow a full meal safely
> **Prevent pneumonia, because food no longer passes through the mouth and throat** is a common belief, but saliva still goes down the wrong way. **Prolong life by about a year when they are placed before weight loss begins** has not been shown. **Do not improve survival or prevent aspiration** is right, so feed slowly by hand. **Are always required once a person can no longer swallow a full meal safely** is wrong; it is a decision about her comfort and wishes.

Q: Which is a modifiable risk factor for dementia?
- The APOE e4 gene
- Being over 65 years old
- *Untreated hearing loss
- Female sex
> **The APOE e4 gene**, **Being over 65 years old** and **Female sex** cannot be changed. **Untreated hearing loss** is right, and it carries one of the largest shares.

Q: As of Nov 2026, oral semaglutide in early Alzheimer's disease:
- Was approved for people with mild dementia
- *Did not slow decline in large phase 3 trials
- Reversed amyloid on scans within a year
- Is first-line in India for the early stage
> **Was approved for people with mild dementia** is wrong. **Did not slow decline in large phase 3 trials** is right: EVOKE and EVOKE+. **Reversed amyloid on scans within a year** was not shown. **Is first-line in India for the early stage** is wrong; it has no such use.
:::
`;
