import { qa } from "./suicide-qa";
/* Module · Suicide, self-harm and risk, Parts IV and V (Advanced; exam zone with Q&A bank). Original text written for VIBHA School of Psychology. Educational content: no method details by design. */
export const part3 = String.raw`
# Part IV · Advanced: prediction, mechanisms, interventions and policy

## 4.1 Why suicide cannot be predicted, and what to do instead [core][advanced]
You have been told not to trust the words "low risk". Here is the proof. It needs only simple counting, and once you have done it yourself you will not forget it.

### Rare events defeat good tests
How common something is in a group is its [[base rate = how common something is in a group, before any test is done]]. Suicide has a very low base rate, even among patients.

When something is rare, nearly everyone tested does **not** have it. So even a small share of mistakes among that large crowd becomes a big number of false alarms. They drown the few true ones. The same trap appears in [[cut-offs and base rates for any test -> assessment/2.1]].

Imagine a tool that is right 80 times in 100, both for people who will die by suicide and for people who will not. That sounds good. Guess what it is worth.

:::widget guess
{"prompt": "A risk tool correctly flags 80% of people who will die by suicide in the next year and correctly clears 80% of those who will not. In a group where 1 in 200 will die by suicide that year, what percentage of people flagged 'high risk' will actually die by suicide?", "min": 0, "max": 100, "step": 0.5, "unit": "%", "answer": [1.5, 2.5], "reveal": "Only about 2%. Out of 1,000 people, 5 will die by suicide; the tool flags 4 of them, but it also flags about 199 of the 995 who will not. So about 4 in 203 flagged people (2%) are true positives, and one of the 5 deaths was in the group labelled 'low risk'. Prediction fails; care must not depend on the label.", "clinician": "With prevalence p = 0.005, sensitivity 0.8 and specificity 0.8: positive predictive value = (0.8 × 0.005) / [(0.8 × 0.005) + (0.2 × 0.995)] which is about 0.004 / 0.203, roughly 2%. Many studies of real risk scales, taken together, and categories find similarly low values, and a substantial share of suicides occur among people classed as low risk."}
:::

### The same sum, in people
Take 1,000 people, of whom 5 will die by suicide this year.

- The tool flags 4 of those 5. It misses 1.
- It wrongly flags 20 in every 100 of the other 995. That is 199 people.
- So 203 people are called "high risk", and 4 of them are truly at risk of dying.

4 out of 203 is about **2 in 100**. This share is the [[positive predictive value = out of all the people a test flags, the share who really have the outcome]], or PPV. The 80 in 100 for those who will die is [[sensitivity = out of all who have the outcome, the share a test finds]]. The 80 in 100 for the rest is [[specificity = out of all who do not have the outcome, the share a test correctly clears]].

### Moving the line does not help
Could we fix it by being stricter? Move the cut-off and see. A strict line gives fewer false alarms but misses more of the people who will die. A loose line finds more of them and flags half the clinic.

There is no good place for the line, because the two groups overlap and one is tiny. The fault is not in the tool. It is in asking a tool to do something that the numbers do not allow.

:::widget curve
{"kind": "sdt", "title": "Where should a 'high-risk' line be drawn?", "common": 2, "groups": ["no attempt", "attempt"], "caption": "Here 2 people in 100 go on to make an attempt. Wherever the line stands, most of the people it flags are false alarms, and some who will attempt are missed. Care must not depend on the label."}
:::

### Why "low risk" is the more dangerous label
Being called "high risk" by mistake may bring extra care. Being called "low risk" by mistake can take care away. Many people who die by suicide had been rated low, simply because the low group is so large.

There is a trap in the reports here. A scale may boast that 99 in 100 of its "low-risk" group survive. But if nearly everyone survives anyway, a scale that did nothing would do as well. The [[negative predictive value = out of all the people a test clears, the share who truly do not have the outcome]] looks high only because suicide is rare.

:::widget decide
{"scene": "An emergency department in Pune requires every self-harm patient to be scored as 'low', 'medium' or 'high' risk, and only 'high-risk' patients are referred to psychiatry. Sameer, 27, scores 'low' because he has no past attempts and says he is fine now. He has just lost his job and drinks heavily.", "ask": "What would an evidence-based service do?", "choices": [{"label": "Follow the protocol and discharge him without referral", "verdict": "harm", "outcome": "He receives no follow-up. Two weeks later he presents again, more seriously.", "why": "A 'low' score does not mean low risk. Allocating care by score misses many people who go on to harm themselves."}, {"label": "Offer every self-harm patient a psychosocial assessment and a needs-based plan, regardless of score: for Sameer, a safety plan, help with alcohol and job loss, family involvement with consent, and early follow-up", "verdict": "best", "outcome": "He engages with an alcohol service and a counsellor. He does not re-present.", "why": "Assessment and care based on needs and formulation, not on a prediction score, is the recommended approach."}, {"label": "Admit everyone who self-harms", "verdict": "harm", "outcome": "Beds overflow; many patients feel coerced and avoid future help.", "why": "Blanket admission is neither feasible nor helpful; care should match needs."}]}
:::

### What to do instead
NICE's guideline on self-harm (2022) advises against using risk scales or global risk categories to predict suicide or to decide who receives care. In their place comes a **needs-based** approach, for **everyone** who comes with suicidal thoughts or self-harm:

1. Understand the state today, what drives it, and what protects.
2. Write a [[formulation -> suicide/2.2]].
3. Respond to what the person **needs**.
4. Plan for safety together.
5. Follow up, and look again.

The question changes from "Will this person die?" to "What does this person need, and who will do it by when?" The second question has an answer.

### Risk moves
M. David Rudd's [[fluid vulnerability theory = the idea that suicide risk has a steady base level and sudden rises on top of it]] explains one more reason. Each person has two levels.

- **Baseline risk** is fairly steady. It comes from history, temperament and past attempts.
- **Acute risk** rises and falls fast, with stress, drinking, lost sleep and agitation.

A person with several past attempts starts higher and climbs faster. So one assessment is a photograph, not a film. Ask again at each visit, after each blow, and before each discharge. Look at Arjun's year.

:::widget moodline
{"prompt": "Here is Arjun's suicidal thinking (lower is more severe) over a year. What does it show?", "series": [0, -0.5, -1, -2.8, -1, 0, 0, -0.4, -2.6, -0.8, 0, 0], "labels": ["Jan", "Jun", "Dec"], "options": ["Steady risk that never changes", "Brief, sharp crises separated by calmer periods", "Gradual, steady decline", "No suicidal thinking at all"], "answer": 1, "why": "Risk is a state that rises and falls, often fast, around triggers such as a break-up or an exam result. One assessment captures one moment. This is why safety plans, follow-up and re-assessment matter more than a one-time risk label."}
:::

:::recall
1. Why does a seemingly accurate risk tool produce mostly false positives? || Because suicide is rare; with a low base rate, positive predictive value is very low.
2. What does NICE advise instead of risk categories? || A needs-based psychosocial assessment, formulation and plan for everyone.
3. What does fluid vulnerability theory distinguish? || Baseline (stable) risk from acute (fluctuating) risk.
:::

:::mcq
Q: The main reason "low-risk" labels are dangerous is that:
- They are expensive, because each scale must be bought and scored by a trained person
- *Many suicides occur among people labelled low risk, so the label can falsely reassure
- They are illegal, because the law does not allow a clinic to record a level of risk
- They take too long, so the interview is over before the real questions can be asked
> Scales are usually cheap, quick and legal, so "expensive", "illegal" and "take too long" miss the point. Many suicides occur among people labelled low risk, so the label can falsely reassure the team and take care away.

Q: A new scale reports that 995 of every 1,000 people it calls "low risk" are alive a year later. In this clinic, 995 of every 1,000 patients are alive a year later. What does the report show?
- The scale is excellent at finding safe people
- *The scale has added nothing to what was already known
- The scale should decide who is discharged
- The scale has high sensitivity
> "Excellent" is wrong, because the figure is the same as for all patients. The scale has added nothing, since its low group does no better than anyone else. It should not decide discharge. Sensitivity is about finding those who die, and the report says nothing on that.
:::

## 4.2 Mechanisms: from brain to society [core][advanced]
The psychological models told a story of pain, traps and lost bonds. This page asks what lies below that story, in the body, and above it, in society. Nothing here predicts what one person will do. It explains why some people are more vulnerable than others.

### It runs in families, but not only through illness
Suicidal behaviour is more common in some families. Twin studies put its [[heritability = how much of the differences between people in a group is linked to differences in their genes]] at roughly 30 to 50%.

The interesting part is this. The family pattern is **partly separate** from the family pattern of mental illness. So something else is passed on besides depression. One candidate is [[impulsive aggression = a tendency to react to upset with sudden anger or action]]. Shared experience, such as growing up with loss, adds to it.

There is no "suicide gene". Many genes each add a tiny amount. If a son asks, "Will it happen to me too?", be honest. "Your risk is somewhat higher, and most people in your position never die this way. Let us talk about what protects you."

### Serotonin and sudden action
Serotonin helps the front of the brain to hold back an impulse. When it is broken down it leaves a waste product called [[5-HIAA = what is left when the body breaks down serotonin]]. This can be measured in the fluid around the brain and spinal cord, called [[CSF = the clear fluid around the brain and spinal cord]].

**Low CSF 5-HIAA**, a sign of less serotonin activity, has been linked to suicidal behaviour that is impulsive and violent. It appears across diagnoses, not only in depression. Studies of brain tissue after death also show changed serotonin receptors (5-HT1A and 5-HT2A) in the [[prefrontal cortex = the front part of the brain, which plans and holds back impulses]].

It is not a test for the clinic. The groups overlap far too much.

:::widget brainmap
{"title": "Brain systems linked to suicidal behaviour", "focus": ["prefrontal", "amygdala", "hypothalamus", "brainstem"], "notes": {"prefrontal": "Ventral prefrontal regions show altered serotonin receptor binding; linked to impulsive decision-making under distress.", "amygdala": "Heightened threat and emotional reactivity.", "hypothalamus": "HPA axis overactivity; non-suppression on the dexamethasone test in depression predicts later suicide.", "brainstem": "The raphe nuclei supply serotonin; low CSF 5-HIAA is associated with impulsive, violent attempts."}, "caption": "No brain measure predicts suicide in an individual; these findings explain vulnerability across groups."}
:::

### A stress system stuck on "on"
When we are threatened, the brain tells the adrenal glands to release cortisol. This chain is the [[HPA axis]]. Later it should switch itself off. In some people with depression it does not.

The old [[dexamethasone test = a test of whether cortisol switches off after a medicine that should lower it]] showed this. In depression, people whose cortisol was not switched off had a higher rate of suicide later on.

Childhood abuse can set the system to over-react for years. Part of this may work through [[epigenetic changes = marks on DNA that turn genes up or down without changing the genes themselves]], for example on the gene for the cortisol receptor. Raised signs of inflammation are also found in some people.

:::widget link
{"home":"depression/5.2","kind":"stress","title":"The stress chain and its off switch","note":"The step that matters here is the last one. When cortisol fails to switch the chain off, later suicide was more common in older studies."}
:::

### Vulnerability meets stress
Genes and childhood do not cause a suicide. They change how much load a person can carry before a crisis. This is the [[stress and vulnerability model = the idea that illness appears when stress goes beyond what a person can bear]].

It explains why the same exam failure is a bad week for one student and a danger to life for another, with nobody being "weak". It also shows two ways to help. We can lower the load, and we can raise what the person can bear, through sleep, treatment, skills and company.

:::widget link
{"figure":"stress-vulnerability","title":"Stress and vulnerability together","note":"Read the line as the point of crisis. A person with a hard childhood reaches it with less stress."}
:::

### How thinking narrows
In a crisis the mind itself works differently.

- **Problem-solving fails.** The person sees one way out where others see five.
- **[[Overgeneral memory = recalling the past in vague summaries instead of particular moments]].** Asked for a happy time, they say "I was never happy", not "Diwali at my aunt's house". Without particular memories it is hard to recall what helped before.
- **Attention sticks** to anything linked with death.
- **The [[suicidal mode = a linked set of thoughts, feelings, body signs and urges that switches on together]]** (Rudd and Beck) switches on fast once it has been used before.

**Entrapment** is one of the strongest states just before suicidal thoughts. It may be external ("I can't leave this house") or internal ("I can't get away from my own head"). This is why the plan is written when the mind is calm.

### The world outside the head
When a district loses its crop or a factory closes, suicides can rise, though nobody's genes have changed. Debt, unemployment, discrimination, violence against women, and how easily dangerous products can be bought all shape a country's numbers.

So do the remedies. Safer products, debt relief, work in schools and alcohol policy can prevent more deaths than treating one person at a time. A good clinician does both, and also asks each patient about loans, work and safety at home.

:::widget layers
{"title": "Levels of influence on suicide", "shape": "rings", "layers": [{"label": "Individual", "detail": "Genes, temperament, mental illness, hopelessness, entrapment."}, {"label": "Relationships", "detail": "Family conflict, violence, isolation, bereavement."}, {"label": "Community", "detail": "School and work pressure, ragging, discrimination, access to services."}, {"label": "Society", "detail": "Economic shocks, alcohol policy, means availability, media, law and stigma."}], "caption": "Prevention works at every ring, not only inside the clinic."}
:::

### Which level is it?
Every case has all the levels in it. Being able to say which level a fact belongs to helps you choose who can act on it: the doctor, the therapist, the family, or the government.

Take Anil again. His father's suicide sits partly at the level of biology. His feeling of being trapped is psychological. The lenders and the lost job are social. A plan that touches only one of the three leaves the other two at work.

:::widget sort
{"prompt": "At which level does each factor mainly act?", "buckets": ["Biological", "Psychological", "Social or structural"], "items": [{"text": "Low cerebrospinal fluid 5-HIAA with impulsive aggression", "bucket": 0}, {"text": "Overgeneral memory that blocks problem-solving", "bucket": 1}, {"text": "A sudden farm-debt crisis in a district", "bucket": 2}, {"text": "Entrapment after public humiliation", "bucket": 1}, {"text": "HPA axis changes after childhood abuse", "bucket": 0}, {"text": "Easy availability of highly hazardous pesticides", "bucket": 2}]}
:::

:::recall
1. What serotonin finding is linked to suicidal behaviour? || Reduced serotonergic function (low CSF 5-HIAA), especially with impulsive, violent attempts.
2. Name two cognitive processes linked to suicidality. || Problem-solving deficits; overgeneral memory; attentional bias; the suicidal mode; entrapment.
3. Roughly what is the heritability of suicidal behaviour? || About 30 to 50%, partly independent of mental disorders.
:::

:::mcq
Q: Which finding suggests that suicidal behaviour is not simply a consequence of depression?
- Suicide is common in depression, and more so when the depression is severe
- *Its familial transmission is partly independent of the transmission of mental disorders
- Antidepressants exist, and they help many people who have depression
- Depression is common, and it is seen in every country and age group
> Suicide being common in depression would fit the idea that depression is the whole cause. Its familial transmission being partly independent of mental disorders shows that something else is passed on too. That antidepressants exist, and that depression is common, says nothing about this.
:::

## 4.3 Interventions at depth [core][advanced]
In [[the treatments that lower suicide -> suicide/3.4]] you learned what works. Now look inside: what happens in the sessions, and why it helps. All of them share one move. They treat suicidal behaviour as **the problem itself**, not only as a sign of some other illness.

### DBT: accept and change
Marsha Linehan built **dialectical behaviour therapy** for people who were chronically suicidal. "Dialectical" means holding two opposite truths: *you are doing the best you can*, and *you need to do better*. The first is [[validation = showing a person that their feeling makes sense, given their life]]. The second is change.

There are four sets of skills:

1. **Mindfulness**: noticing without judging.
2. **Distress tolerance**: getting through a crisis without making it worse.
3. **Emotion regulation**: understanding and lowering strong feelings.
4. **Interpersonal effectiveness**: asking, refusing, and keeping self-respect.

Full DBT runs for about a year, with weekly individual therapy, a skills group, phone coaching between sessions, and a team that supports the therapists. See [[DBT in depth -> personality/3.2]].

### Chain analysis: finding the links
After any self-harm, a DBT therapist and the patient go back over it, link by link. This is a [[chain analysis = a step by step look at what led to one act and what came after it]]. It has six kinds of link.

It is not a punishment, and it is not a hunt for blame. It shows that the act did not "just happen". There were ten small moments, and at each one something different could have been done. A person who thought she had no control finds several places where she has some.

:::widget flow
{"title": "The links to look for", "layout": "chain", "nodes": [{"id": "vuln", "label": "Vulnerabilities", "detail": "What made that day harder? Sleep, food, illness, alcohol."}, {"id": "prompt", "label": "Prompting event", "detail": "What set it off? Look for one clear moment."}, {"id": "thought", "label": "Thoughts", "detail": "What went through the mind?"}, {"id": "emotion", "label": "Emotions and body", "detail": "What was felt, and where in the body?"}, {"id": "urge", "label": "Urge", "detail": "What did the person feel driven to do?"}, {"id": "behaviour", "label": "Target behaviour", "detail": "What was done. No details of how are needed."}, {"id": "conseq", "label": "Consequences", "detail": "What came straight after, and what came later?"}], "caption": "Each link is a place where a skill could be used instead."}
:::

### Meghna's Saturday night
Now follow one real-looking chain. Watch the consequences closely. The relief that comes first is what teaches the brain to repeat the act. The guilt that comes later is too late to teach anything, and it makes the next night more likely.

Then look at the last step. The skills are not placed at the end of the chain, where the urge is strongest. Most are placed early: sleep, food, and checking whether the thought is true.

:::widget worked
{"title": "A DBT chain analysis", "steps": [{"q": "Target behaviour?", "a": "Meghna, 22, harmed herself on Saturday night."}, {"q": "Vulnerability factors?", "a": "Slept three hours; skipped meals; had argued with her mother; had drunk alcohol at a party."}, {"q": "Prompting event?", "a": "Her boyfriend did not reply to messages for two hours."}, {"q": "Links in the chain?", "a": "Thought: 'He's leaving me, I'm unlovable.' Emotion: panic, then shame. Body: chest tight, heat. Urge: 'I need this feeling to stop.' Action: self-harm."}, {"q": "Consequences?", "a": "Short-term relief (reinforcing the behaviour); later guilt and hiding wounds."}, {"q": "Where could skills replace links?", "a": "Sleep and food (reduce vulnerability); check the facts (he was driving); TIPP skills for intense emotion (cold water on the face, paced breathing); reaching out to her sister; a plan for Saturday nights."}]}
:::

### Therapies built around the crisis
{rows}
| Therapy | What happens |
|---|---|
| CT-SP | About 10 sessions: the story of the crisis, its chain of thoughts, a safety plan, a hope kit, then practice |
| CAMS | Patient and therapist fill in one form side by side, name the "drivers" of suicide, and treat those until the danger passes |
| ASSIP | Three sessions: the person tells the story on video, both watch it, and together write what to do next time; then letters for two years |

A [[hope kit = a box or phone folder of things that remind a person why they want to live]] may hold photos, a letter, a prayer or a song. At the end of CT-SP, the person imagines a future crisis in detail and walks through what they will do. It is a rehearsal for living.

### Fast medicines, and their limits
- **Esketamine** nasal spray lowers depression within a day. But trials did not clearly show that suicidal thinking settled faster than with the comparison treatment.
- **Ketamine** by drip reduced suicidal thoughts quickly in trials, for days. It is not standard care.
- **ECT** gives rapid relief in severe depression with strong intent, and is under-used.

Both ketamine and esketamine need a clinic, a doctor, and watching afterwards. "Fast" does not mean "enough". The days after the effect fades need a plan.

:::widget journey
{"drug": "ketamine", "target": "NMDA glutamate receptors, triggering a burst of glutamate and new synapse growth", "routes": ["iv", "nasal"], "notes": {"vein": "Given as a slow infusion under medical supervision, reaching the brain within minutes.", "nose": "Esketamine, one form of ketamine, is sprayed into the nose and absorbed through the lining, partly bypassing the liver.", "target": "Blocks NMDA receptors on inhibitory neurons, releasing a glutamate surge that switches on growth signals (BDNF, mTOR).", "out": "Broken down within hours, but mood effects can last days. Effects on suicidal thinking often fade within days."}, "caption": "Fast relief has made ketamine an important research tool for suicidal crises. It is not yet a standard treatment for suicidality itself."}
:::

:::deeper How might ketamine work so fast?
Ketamine blocks the [[NMDA receptor = a docking point for glutamate, the brain's main "go" messenger]]. One leading idea is that it blocks these receptors first on nerve cells whose job is to calm others. With the brake released, a burst of glutamate follows. That burst switches on growth signals such as BDNF and mTOR, and new contacts form between cells within a day.

Not everyone agrees. Other findings point to its breakdown products or to other receptors. It is also hard to test, because people can usually tell whether they were given ketamine, and hope itself changes how they feel. The same debate is told in [[fast-acting treatments -> depression/5.3]].
:::

### Prescribing safely when someone is at risk
The psychiatrist chooses the medicine. You can make the choice safer, because you hear what the family says.

- **How safe the medicine is if too much is taken** is part of the choice. For a person at risk this can change which medicine comes first. Read [[choosing for the person in front of you -> antidepressants/3.3]].
- **Small supplies**, for example a week at a time, with a trusted person holding them, with consent.
- **All medicines at home**, also those of parents and grandparents.
- **Lithium**: levels checked on time, and supply kept small.
- **Sleep and agitation** treated soon, because they can change within days.
- **Alcohol** treated too, sometimes with medicines such as naltrexone or acamprosate, as in [[medicines for staying well -> substance/3.2]].

:::safety If someone may have taken too much
Treat it as an emergency even if they look well and say they are fine. Call 112 or go to the nearest hospital at once, and take the packets along. Do not wait for signs, and do not try home remedies.
:::

### Fixing the system, not only the session
Many deaths happen in the gaps between services. Someone leaves hospital on Friday, and the clinic opens on Monday.

- **[[Zero Suicide = a plan for whole health services in which every step for a suicidal person is checked and improved]]** treats each gap as a fault that can be repaired: ask everyone, make a plan, treat, follow up, learn.
- **Care transitions**: contact within days of leaving a ward or an emergency department, when risk peaks.
- **[[Gatekeeper training = teaching teachers, wardens, police and others to notice, ask and refer]]** widens the circle of people who can ask.

A call in the first days costs little. Somebody must own the list of whom to call. Without a name beside the task, it is not done.

:::recall
1. Name the four skill modules of DBT. || Mindfulness, distress tolerance, emotion regulation, interpersonal effectiveness.
2. What is a chain analysis? || A step-by-step analysis of the vulnerabilities, prompts, thoughts, emotions, urges, actions and consequences around a target behaviour.
3. Give three safe-prescribing steps for a person at risk. || Lower-toxicity choices; limited quantities; involve a trusted person; review medicines at home; treat insomnia and alcohol.
:::

:::mcq
Q: In ASSIP, the first session centres on:
- A risk score, worked out from a checklist and shared with the family
- *A video-recorded narrative of the suicidal crisis, reviewed together
- Medication review only, with the doses and side effects noted
- Family therapy, with everyone at home present in the same room
> A risk score is not part of ASSIP. A video-recorded narrative of the suicidal crisis, reviewed together, is where it begins. Medication review only and family therapy are other kinds of care, which may go on beside it.

Q: In Meghna's chain analysis, at which link would a skill most easily change the night?
- At the urge, when the feeling is strongest
- *At the start, when she had not slept or eaten
- After the act, when guilt arrives
- Only when her boyfriend replies
> At the urge a skill can still help, but it is hardest to use then. Sleep and food at the start are easier to change and weaken every later link. Guilt after the act comes too late to alter it. Waiting for his reply puts her safety in someone else's hands.
:::

## 4.4 Classification, policy and the research frontier [core][advanced]
You can now assess, explain and treat. The last questions are larger. Where does suicide sit in the rulebooks? What has India promised? And what does nobody know yet?

### Not a disorder, but it can be recorded
Suicidal behaviour is **not a mental disorder** in DSM-5-TR or ICD-11. It occurs in many disorders, and also in people who have none.

But if it is not written down, it disappears from the record. So DSM-5-TR added **codes** for **current** suicidal behaviour and for a **history** of it, and the same for non-suicidal self-injury. They stand beside any diagnosis, among the "other conditions that may be a focus of clinical attention".

Two proposed diagnoses, **suicidal behaviour disorder** and **NSSI disorder**, are still in the section for further study. ICD-11 records suicidal thoughts and behaviour as symptoms, and intentional self-harm through its codes for injuries and their causes.

### Two newer maps
Some researchers want maps built from how problems really group together, and not from separate boxes. You met them in [[newer frameworks -> depression/6.4]].

- **HiTOP** arranges symptoms by what occurs together. Suicidal **thoughts** sit with [[internalising = distress turned inward, such as low mood, fear and guilt]]. Suicidal **behaviour** and NSSI also lean towards [[disinhibited externalising = acting on impulse, with weak brakes]].
- **RDoC** starts from brain systems. It looks at suicide through loss and threat, a weaker pull of future rewards, control over thoughts, and arousal.

Both fit what you already know: what brings the thought is not the same as what brings the act.

### What India has put in place
{rows}
| Step | What it does |
|---|---|
| Mental Healthcare Act 2017, section 115 | Presumes severe stress; no trial or punishment; a duty of care on government |
| Bharatiya Nyaya Sanhita 2023 | Leaves out the general offence; section 226 covers only pressure on a public servant |
| National Suicide Prevention Strategy 2022 | Aims for 10% fewer suicide deaths by 2030 |
| Supreme Court guidelines, July 2025 | Bind educational institutions: counsellors, trained staff, crisis steps, action on ragging and discrimination |
| Rules on pesticides | Several highly hazardous products banned or restricted |

The strategy also asks for psychiatric outpatient services in every district and well-being lessons in schools.

### Why means restriction leads the evidence
Of all approaches, **means restriction** has the strongest evidence at the level of a whole population. When a country takes the most dangerous products out of easy reach, suicide deaths fall, and they are not simply replaced by others.

The reason is the one you met in the safety plan. A crisis is short, and distance buys time. What a family does with a locked box, a government can do with a rule.

The gap that remains in India is between paper and practice. Laws exist, but trained people, follow-up and help in small towns are still few. A district plan stands or falls on that.

### What computers can and cannot do
Programs that learn from thousands of health records can find **groups** at raised risk better than chance. But the base rate has not changed. Their positive predictive value stays low, so most people they flag are false alarms.

They may help a service to decide whom to **call first**. They must not decide who gets care, who is sent home, or who is called safe.

:::widget reveal
{"prompt": "If machine-learning models can identify groups at raised risk, why should they not decide individual care?", "answer": "Because the base rate stays low, even good models flag many people who will never act and miss some who will. Decisions about a person must rest on talking with them, understanding their situation and needs, and planning together. Models may help systems decide whom to contact proactively, but they cannot replace assessment, and they raise questions about privacy, consent and bias against groups under-represented in the data."}
:::

### What is still open, as of November 2026
- **How fast thoughts change.** Phones that ask a few questions several times a day show that suicidal thoughts can rise and fall **within hours**. This supports the idea that risk moves.
- **Apps.** Digital safety plans are used more and more. Their effect on symptoms is modest, and studies disagree.
- **Ketamine and esketamine.** The short-term effect is shown. Whether they prevent deaths is not known.
- **Lithium.** Long observation speaks strongly for it. One large trial in veterans did not show less suicidal behaviour, so the debate goes on.

"We do not know yet" is a proper answer to give a family. Follow it with what you do know, and with the next appointment.

:::recall
1. Is suicidal behaviour a mental disorder in DSM-5-TR? || No; DSM-5-TR provides codes for current and past suicidal behaviour and NSSI as conditions of clinical focus.
2. What is the target of India's National Suicide Prevention Strategy? || A 10% reduction in suicide mortality by 2030.
3. Which prevention approach has the strongest population-level evidence? || Means restriction.
:::

:::mcq
Q: Which statement about machine-learning suicide prediction is accurate as of late 2026?
- It reliably predicts individual suicides, so names can be flagged for admission
- *It identifies higher-risk groups but has low positive predictive value for individuals
- It replaces clinical assessment, because it reads far more records than any person can
- It has no research support at all, because no team has tested it on real health records
> "Reliably predicts individual suicides" is what the base rate makes impossible. It identifies higher-risk groups but has low positive predictive value for individuals, so it may guide outreach. It does not replace clinical assessment. "No research support at all" goes too far the other way.
:::

# Part V · Exam zone

## 5.1 Long answer and short notes [core]
Try each answer on paper first. Then compare it with the outline, and mark what you left out in red.

### A long answer: assessment and management
Build it in the order in which you would meet the patient: ask, understand, explain, act, follow up.

:::example Q. Discuss the assessment and management of a patient presenting with suicidal ideation. (15 marks)
1. **Introduction**: size of the problem in the world and in India; ambivalence; assessment guides care and does not predict.
2. **Asking**: privacy, direct questions, normalising, the step-by-step sequence, the four windows of the CASE approach.
3. **What to establish**: ideation, plan, access to means, preparation, intent, past attempts, reasons for living; mental state (hopelessness, psychosis, agitation, intoxication); stressors, supports, collateral.
4. **Risk and protective factors**: static and dynamic; a model (interpersonal theory or IMV) to explain why now.
5. **Formulation, not a risk category**: the base-rate problem; what NICE advises.
6. **Management**: do not leave a person in danger alone; safety plan (six steps); means safety; level of care, with admission under the Mental Healthcare Act; treat the illness (lithium, clozapine, antidepressants with monitoring, ECT); CT-SP, DBT or CAMS; help with real problems; follow-up within days.
7. **Law and ethics**: section 115 of the Mental Healthcare Act 2017; limits of confidentiality; clear notes.
8. **Special groups and postvention.**
:::

### A short note on section 115
A short note needs a definition, three or four exact points, and one line on why it matters. For a law, keep the exact words: *presumed*, *unless proved otherwise*, *severe stress*.

:::word Short note: section 115 of the Mental Healthcare Act 2017
Section 115 provides that, notwithstanding section 309 of the Indian Penal Code, any person who attempts suicide shall be presumed, unless proved otherwise, to have severe stress. Such a person shall not be tried and punished. The government has a duty to provide care, treatment and rehabilitation, to reduce the risk of recurrence. The section turns attempted suicide from a crime into a health need. The Bharatiya Nyaya Sanhita (2023, in force from July 2024) does not keep the general offence. It makes it an offence to attempt suicide to compel or restrain a public servant.
:::

### A short note on safety planning
Say who writes it, name all six steps in order, and end with how it differs from a contract.

:::word Short note: safety planning
A written plan made together with a person at risk, in their own words. It lists warning signs; ways to cope alone; people and places that distract; people to ask for help; professionals and services; and steps to make the surroundings safer. Reasons for living are often added. It differs from a no-suicide contract, which is not recommended. With follow-up calls after an emergency visit, it was linked with less suicidal behaviour in a large study.
:::

### A short note on the media
Name both effects, then give rules from each side: what to leave out, and what to put in.

:::word Short note: safe media reporting
Sensational, detailed or romantic reporting of a suicide can be followed by imitative suicides (the Werther effect). Stories of people who came through a suicidal crisis may protect (the Papageno effect). WHO guidance, adopted by the Press Council of India, advises against reporting methods or places, dramatic headlines, photographs, suicide notes and single causes. It recommends neutral language ("died by suicide"), information on where to get help, and stories of hope.
:::

## 5.2 Viva rapid-fire [core]
:::viva
Strongest risk factor for suicide? :: A previous suicide attempt.
Define NSSI. :: Deliberate self-injury without intent to die.
What is the gender paradox? :: Women have more ideation and attempts; men die by suicide more often.
Durkheim's four types? :: Egoistic, altruistic, anomic, fatalistic.
Shneidman's key concept? :: Psychache.
Joiner's interpersonal theory? :: Thwarted belongingness plus perceived burdensomeness, with acquired capability.
IMV model's central link? :: Entrapment after defeat or humiliation.
Three-step theory steps? :: Pain and hopelessness; pain exceeding connectedness; capability.
Why are risk scales not used for prediction? :: Low base rate gives low positive predictive value; many deaths occur in "low-risk" groups.
Six steps of a safety plan? :: Warning signs, internal coping, distraction, people to ask, professionals, safer environment.
Are no-suicide contracts recommended? :: No.
Which medicine is linked with fewer suicides in mood disorders? :: Lithium.
Which antipsychotic lowers suicidal behaviour in schizophrenia? :: Clozapine.
Name a therapy that halved repeat attempts after an attempt. :: Cognitive therapy for suicide prevention.
What is a chain analysis? :: A DBT method analysing the sequence leading to a target behaviour.
Section 115 of the Mental Healthcare Act? :: Presumption of severe stress; no trial or punishment; government duty of care.
Werther effect? :: Imitative suicides after sensational reporting.
Papageno effect? :: Protective effect of stories of coping.
When is risk highest after discharge? :: In the first weeks.
National Suicide Prevention Strategy target? :: 10% reduction in suicide mortality by 2030.
Serotonin marker linked to impulsive suicidal behaviour? :: Low CSF 5-HIAA.
What is postvention? :: Support after a suicide, which also prevents further suicides.
:::

${qa}
## 5.6 Module test [core]
Answer every question before looking back. Your best score is saved.

:::mcq
Q: A man says he wishes he would not wake up but has no plan or intent. This is:
- Active ideation with intent
- *Passive suicidal ideation
- NSSI
- An aborted attempt
> "Active ideation with intent" does not fit, because he has no plan or intent. A wish not to wake up is passive suicidal ideation. NSSI and an aborted attempt are acts, and he has done nothing. Explore it fully and follow up.

Q: Which is the strongest known risk factor for suicide?
- Male sex, at any age or income
- Unemployment for a long time
- *A previous suicide attempt
- Living in a city, away from family
> Male sex and unemployment raise risk a little across groups, and living in a city is not a strong factor. A previous suicide attempt is the strongest, though most people who attempt never die by suicide.

Q: Which statement about asking about suicide is supported by evidence?
- It plants the idea, above all in young people who are already low
- *It does not increase suicidal thoughts and may reduce distress
- It should be left to the family, who know the person much better
- It is unethical, unless the person has already spoken of it
> "It plants the idea" is the myth. Asking does not increase suicidal thoughts and may reduce distress. Leaving it to the family leaves risk unknown. It is not unethical; not asking is the greater fault.

Q: Perceived burdensomeness and thwarted belongingness belong to:
- Durkheim's theory of social ties
- Shneidman's theory of psychache
- *The interpersonal theory of suicide
- Beck's theory of hopelessness
> Durkheim wrote about society, Shneidman about psychache, and Beck about hopelessness. Burdensomeness and thwarted belongingness are the two beliefs in the interpersonal theory of suicide.

Q: In the IMV model, the move from ideation to action is governed by:
- Motivational factors only, such as defeat, humiliation and a feeling of being trapped
- *Volitional moderators such as access to means, impulsivity and exposure to suicide
- Durkheim's types, that is, how closely the person is tied to society and its rules
- Genetics alone, seen in the number of relatives who have died by suicide
> "Motivational factors only" explain how the thoughts form. Volitional moderators such as access to means, impulsivity and exposure to suicide govern the step to action. Durkheim's types are another theory. Genetics alone decides nothing.

Q: A risk tool with 80% sensitivity and specificity is used where suicide is rare. Its positive predictive value will be:
- About 80%, the same as its sensitivity
- About 50%, the same as a coin toss
- *Very low (a few per cent)
- 100%, because suicide is so rare
> "About 80%" confuses sensitivity with predictive value. "About 50%" and "100%" are far too high. When the outcome is rare, false alarms outnumber true ones, so the value is very low.

Q: NICE's 2022 self-harm guideline advises:
- Allocating care by risk score, so that those with high scores are seen first
- *Not using risk scales or categories to predict suicide or decide who receives care
- Discharging low-risk patients without assessment, to free staff for the others
- Admitting all self-harm patients to a psychiatric ward until their scores fall
> "Allocating care by risk score" and "discharging low-risk patients without assessment" are what the guideline warns against. It advises not using scales or categories to predict suicide or decide who receives care. "Admitting all" is neither needed nor helpful.

Q: Which is a dynamic risk factor?
- History of childhood abuse
- *Current intoxication and agitation
- Family history of suicide
- Male sex, noted in the file
> A history of childhood abuse, a family history of suicide and male sex cannot be changed. Current intoxication and agitation can, so they are targets for care today.

Q: The first step of the Stanley-Brown safety plan is:
- Contact professionals
- *Identify warning signs
- Remove means
- Sign a contract
> Contacting professionals is step five, and removing means is step six. Identifying warning signs comes first. Signing a contract is not a step at all.

Q: No-suicide contracts are:
- Recommended for everyone who has made an attempt
- *Not recommended; no evidence and possible harm
- Legally required before a person can be discharged
- The same as safety plans, only shorter and signed
> They are not "recommended" and not "legally required". There is no evidence for them and they may do harm. They are not "the same as safety plans", which say what to do in a crisis.

Q: Means safety is effective mainly because:
- Everyone substitutes another method after a short delay
- *Many crises are brief and the available method affects survival
- It replaces treatment for the illness behind the crisis
- It reduces depression directly, within a few days
> "Everyone substitutes another method" is a common belief that evidence does not support. Many crises are brief, so what is within reach matters. Means safety does not replace treatment, and it does not treat depression directly.

Q: Which intervention reduced repeat suicide attempts by about half after an attempt?
- Supportive counselling once a month
- *Cognitive therapy for suicide prevention
- Benzodiazepines for the first few weeks
- Hospital admission alone, without therapy
> Supportive counselling and hospital admission alone have not shown this. Benzodiazepines do not lower suicide. Cognitive therapy for suicide prevention cut repeat attempts by about half in a landmark trial.

Q: DBT was developed mainly for:
- Schizophrenia with voices that do not respond to medicine
- *Chronic suicidality and self-harm in borderline personality disorder
- OCD with checking rituals that take up most of the day
- Dementia with agitation that wears out the family
> DBT was not made for schizophrenia, OCD or dementia. It was developed for chronic suicidality and self-harm in borderline personality disorder, and is now used more widely.

Q: Clozapine reduces suicidal behaviour in:
- Depression that has not responded to treatment
- *Schizophrenia and schizoaffective disorder
- Anxiety disorders with frequent panic attacks
- Dementia with agitation in the evenings
> The trial evidence for clozapine is in schizophrenia and schizoaffective disorder. It is not used for this purpose in depression, anxiety disorders or dementia.

Q: Esketamine is approved in the US for:
- All anxiety disorders, in place of an SSRI, for long-term daily use
- *Depression with acute suicidal ideation or behaviour, with an oral antidepressant
- Schizophrenia with suicidal ideation, together with an antipsychotic
- Bipolar mania with agitation, when a quick effect is needed
> It is not approved for anxiety disorders, schizophrenia or mania. The approval is for depression with acute suicidal ideation or behaviour, together with an oral antidepressant.

Q: Under section 115 of the Mental Healthcare Act 2017, a person who attempts suicide:
- Must be prosecuted, though the court may reduce the sentence if there is illness
- *Is presumed to have severe stress, is not tried or punished, and must be offered care
- Is detained for six months in a mental health establishment, whatever the risk
- Must pay a fine to the state, and is then free to go home without any follow-up
> "Must be prosecuted", "detained for six months" and "must pay a fine" are all wrong. The person is presumed to have severe stress, is not tried or punished, and must be offered care.

Q: The Bharatiya Nyaya Sanhita makes it an offence to:
- Attempt suicide in any circumstance, whatever the reason
- *Attempt suicide to compel or restrain a public servant from duty
- Seek help after an attempt without telling the police
- Report suicide in the media, even with care and helplines
> "In any circumstance" is wrong, because the general offence was not kept. Section 226 covers attempting suicide to compel or restrain a public servant. Seeking help and reporting in the media are not this offence.

Q: Imitative suicides after sensational reporting are called:
- The Papageno effect
- *The Werther effect
- Contagion immunity
- Postvention
> The Papageno effect protects. The Werther effect is imitation after sensational reports. "Contagion immunity" is not a real term. Postvention is support after a suicide.

Q: Which is safe messaging?
- "Committed suicide" with the name of the school and the class
- Describing the method in detail, so that others can be warned
- *"Died by suicide" with information about getting help
- Publishing a suicide note, so that readers understand the reasons
> "Committed suicide" sounds like a crime. Describing the method and publishing a note can lead to imitation. "Died by suicide" with information about getting help is safe.

Q: Suicide risk after psychiatric discharge is highest:
- After a year or so
- *In the first weeks
- Never; it stays the same
- Only at night, on weekdays
> "After a year" is wrong, because risk has usually fallen by then. It is highest in the first weeks, so follow up within days. "Never" and "only at night" are wrong.

Q: Low cerebrospinal fluid 5-HIAA is most associated with:
- Planned, low-lethality attempts
- *Impulsive, violent suicidal behaviour
- Anxiety without any suicidality
- Dementia with loss of memory
> Low 5-HIAA is not linked mainly with planned attempts, anxiety or dementia. It is linked with impulsive, violent suicidal behaviour.

Q: Fluid vulnerability theory emphasises that:
- Risk is fixed for each person, so one good assessment is enough for life
- *Acute risk fluctuates around a baseline, so assessment must be repeated
- Only genes matter, so a family history tells you nearly all you need
- Prediction is easy, once the right scale is given on the first visit
> "Risk is fixed" is the opposite of the theory. Acute risk rises and falls around a baseline, so assessment must be repeated. It does not say that only genes matter, or that prediction is easy.

Q: In DSM-5-TR, suicidal behaviour is:
- A separate mental disorder with its own full set of diagnostic criteria
- *Coded as a condition of clinical focus (current or history), not a disorder
- Not mentioned at all, because the manual leaves it to the law
- A personality disorder, placed next to borderline personality disorder
> It is not a separate mental disorder and not a personality disorder. It is mentioned, as a coded condition of clinical focus, current or past.

Q: India's National Suicide Prevention Strategy (2022) aims to:
- Eliminate suicide by 2025 in every state
- *Reduce suicide mortality by 10% by 2030
- Criminalise attempts, to deter others
- Close psychiatric hospitals by 2030
> The aim is to reduce suicide mortality by 10% by 2030. It does not promise to eliminate suicide by 2025. It moves away from criminalising attempts, and it does not close hospitals.

Q: Which is the best response after a student's suicide in a coaching centre?
- A large memorial with photos and details, held in the main hall with all the batches present and the press invited
- Silence from the staff, with classes as usual and a request that nobody bring it up, so that students can forget sooner
- *Sensitive information, support for close friends and vulnerable students, safe messaging and clear help pathways
- Blaming the student's family in a public notice, so that the other parents know the centre was not at fault
> A large memorial with details can lead to imitation. Silence leaves distressed students alone. Sensitive information, support for close friends and vulnerable students, safe messaging and clear help pathways protect. Blaming the family adds harm.

Q: Which group has particularly high suicide risk in India?
- Retired civil servants with a pension
- *Young married women facing domestic violence
- People who exercise regularly each morning
- University professors with permanent posts
> Pensioned civil servants, people who exercise regularly and professors are not known as high-risk groups. Young married women facing domestic violence are.
:::
`;
