/* Module · Exam prep, Parts III and IV (Advanced and exam zone). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: entrance-level questions and descriptive answers

## 3.1 Practice set D: psychopathology and diagnosis [core][advanced]
The sets so far asked what a word means. Clinical entrances ask something harder: which of two things that look alike is this? So learn these topics in pairs, and learn the one feature that separates each pair.

### Beliefs that carry a name
A [[delusion = a fixed false belief that the person holds against all evidence and that the culture does not share]] can have a very particular content. Some contents have the name of the doctor who described them.

| Name | What the person believes |
|---|---|
| **Capgras** | "My wife has been replaced by a double" |
| **Fregoli** | "That stranger is my persecutor in disguise" |
| **Cotard** | "I am dead, my organs have rotted" |
| **De Clérambault**, or erotomania | "The famous man loves me in secret" |
| **Othello** | "My wife is unfaithful", without grounds |
| **Ekbom** | "Insects are living under my skin" |

Capgras and Fregoli are mirror images. In Capgras a **familiar** face hides a stranger. In Fregoli a **stranger's** face hides someone familiar.

Such beliefs can be dangerous. A man who is sure of his wife's affair, or that a double is living in his house, may act on it. Ask what he plans to do. See [[risk to others -> suicide/3.3]].

### First-rank symptoms
Kurt Schneider listed symptoms which, he thought, point strongly to schizophrenia. They share one theme: the border between me and the world has broken.

- **Voices**: they argue about the person, comment on what he does, or speak his thoughts aloud.
- **Thoughts**: put in, taken out, or broadcast so that others can hear them.
- **Made** actions, feelings or impulses, as if someone else moved the body.
- **Delusional perception**: a real thing is seen normally, and a sudden, unrelated meaning is added. "The traffic light turned red, so I knew I was chosen."

They are also seen in mania and in brain disease, so they are a clue and not a proof. [[First-rank symptoms in depth -> interview-mse/4.2]] explains each.

:::widget sort
{
  "prompt": "First-rank symptom (Schneider) or not?",
  "buckets": ["First-rank symptom", "Not a first-rank symptom"],
  "items": [
    { "text": "Thought insertion", "bucket": 0 },
    { "text": "Voices arguing about the patient in the third person", "bucket": 0 },
    { "text": "Grandiose delusion", "bucket": 1 },
    { "text": "Delusional perception", "bucket": 0 },
    { "text": "Visual hallucinations", "bucket": 1 },
    { "text": "Made actions (passivity of will)", "bucket": 0 },
    { "text": "Flat affect", "bucket": 1, "why": "A negative symptom, important but not first-rank." }
  ]
}
:::

### From psychosis to a diagnosis
[[Psychosis = losing touch with what is real, with voices, fixed false beliefs or very disordered thinking]] is a symptom, not a diagnosis. Work through the causes in a fixed order. The body and substances always come first, because they may need treatment the same day.

:::widget flow
{
  "title": "Psychosis: a differential diagnosis tree",
  "layout": "tree",
  "nodes": [
    { "id": "p", "label": "Psychotic symptoms", "detail": "Delusions, hallucinations, disorganisation. First rule out causes that need urgent medical treatment." },
    { "id": "org", "label": "Medical or substance cause?", "parent": "p", "detail": "Delirium, epilepsy, encephalitis, thyroid disease, steroids, cannabis, stimulants, alcohol withdrawal. Clues: sudden onset, fluctuating awareness, visual hallucinations, abnormal signs." },
    { "id": "mood", "label": "Only during mood episodes?", "parent": "p", "detail": "Bipolar disorder or depression with psychotic features." },
    { "id": "sa", "label": "Mood episodes plus psychosis outside them", "parent": "mood", "detail": "Schizoaffective disorder: psychosis also occurs without a mood episode, and mood episodes are present for much of the illness." },
    { "id": "prim", "label": "Primary psychotic disorder", "parent": "p", "detail": "Decided mainly by duration and by the type of symptoms." },
    { "id": "brief", "label": "Short duration", "parent": "prim", "detail": "Brief psychotic disorder (DSM-5-TR) or acute and transient psychotic disorder (ICD-11)." },
    { "id": "scz", "label": "Longer duration, decline", "parent": "prim", "detail": "Schizophreniform or schizophrenia, by the DSM duration rules; ICD-11 uses a shorter duration for schizophrenia." },
    { "id": "del", "label": "Delusions only, functioning preserved", "parent": "prim", "detail": "Delusional disorder: non-bizarre or bizarre delusions without prominent hallucinations or decline." }
  ],
  "caption": "Entrance questions often test the duration rules and the difference between DSM-5-TR and ICD-11."
}
:::

**Duration** decides much of the rest. In DSM-5-TR, brief psychotic disorder lasts under one month, schizophreniform disorder from one to six months, and schizophrenia at least six. ICD-11 asks for one month of schizophrenia symptoms. See [[the duration ladder -> psychosis/1.3]].

### Highs, lows and the bipolar pair
In **bipolar I** there has been at least one **manic** episode. One is enough, and no depression is needed.

In **bipolar II** there has been at least one **hypomanic** and at least one **major depressive** episode, and never a manic one. [[Hypomania = a clear rise in mood and energy for some days that others notice, without breakdown of daily life or psychosis]] is the smaller sister of mania. If a true mania ever comes, the diagnosis changes to bipolar I.

Always ask a depressed person about past highs. [[Finding hypomania -> bipolar/1.3]] shows how.

### Personality disorder in the two manuals
DSM-5-TR lists **ten types** in three clusters. ICD-11 took another road. It first asks **how severe** the disorder is: mild, moderate or severe. Then you may add trait domains, and a borderline pattern.

The five ICD-11 domains are **negative affectivity, detachment, dissociality, disinhibition** and **anankastia**, which means rigid perfectionism.

:::trap The fifth domain
DSM-5-TR has an alternative model with five domains too. Four are close to the ICD-11 ones. The fifth is **psychoticism**, where ICD-11 has anankastia. Examiners love this swap.
:::

### Obsessions, and distress in the body
An obsession is **ego-dystonic**. This means that it feels foreign to the person's own values, although he knows that the thought is his own, and he tries to resist it. A delusion is different: he believes it and does not resist.

In [[functional neurological disorder = real weakness, seizures or loss of feeling that do not fit any known disease of the nerves]], the old name is conversion disorder. Textbooks connect it with **la belle indifférence**, an odd calm about the symptom. Do not rely on it. It is also seen in disease of the brain, and many people with this disorder are very worried.

**Dhat syndrome** is a pattern known in South Asia. A man is anxious and tired, has aches, and puts it down to losing semen. Depression or anxiety often lies beneath it.

In **Ganser syndrome** the person gives answers that are nearly right, such as "2 plus 2 is 5".

### Two more pairs that decide marks
**Delirium or dementia?** Delirium comes on in hours or days, attention goes up and down, and it is an emergency. Dementia comes on over months, and in the beginning the person is fully alert. See [[delirium in plain words -> neurocognitive/1.2]].

**Commonest or commonest inherited?** Down syndrome is the commonest genetic cause of [[intellectual disability = clearly lower thinking ability together with difficulty in daily living, starting in childhood]]. But most often it is not inherited: it happens by chance when the egg forms. **Fragile X** is the commonest cause that is passed down in families.

### How the manuals grew
Dates come up as "arrange in order". One turning point holds the list together: in 1980 DSM-III gave clear criteria, so that two doctors could reach the same diagnosis.

:::widget timeline
{
 "prompt": "Arrange these milestones in psychiatric classification in order.",
 "events": [
  {
   "label": "Kraepelin separates dementia praecox from manic-depressive illness",
   "when": "1899"
  },
  {
   "label": "The ICD first includes a chapter on mental disorders",
   "when": "1949"
  },
  {
   "label": "The first DSM is published",
   "when": "1952"
  },
  {
   "label": "DSM-III brings explicit criteria and multiple axes",
   "when": "1980"
  },
  {
   "label": "The clinical descriptions of ICD-10 are published",
   "when": "1992"
  },
  {
   "label": "DSM-IV",
   "when": "1994"
  },
  {
   "label": "DSM-5 drops the multiaxial system",
   "when": "2013"
  },
  {
   "label": "ICD-11 comes into effect",
   "when": "2022"
  }
 ],
 "why": "The big turning point for exams is DSM-III in 1980, the shift to explicit, reliable criteria. ICD-11 is the version now in force; India's records and insurance still use ICD-10 codes in many places."
}
:::

:::mcq
Q: Which of the following is a Schneiderian first-rank symptom?
- Persecutory delusion about neighbours or the police
- Flat affect with little change in face or voice
- *Voices giving a running commentary on the person's actions
- Visual hallucinations of small animals in the evening
> A running commentary is on Schneider's list. A persecutory delusion is common in psychosis but not first-rank. Flat affect is a negative symptom. Visual hallucinations should make you think of delirium or another bodily cause.

Q: Delusional perception is characterised by:
- A hallucination followed by a delusion that tries to explain it
- *A normal perception given a sudden, unrelated delusional meaning
- A misperception of a real object, such as a rope seen as a snake
- A belief arising from low mood, such as deserving a punishment
> The perception is real and normal, and the meaning is sudden and unrelated. A hallucination followed by a delusion has no real object. A misperception of a real object is an illusion. A belief that arises from low mood is a mood-congruent delusion.

Q: A woman believes a famous film actor is secretly in love with her and sends coded messages through his films. This is:
- Othello syndrome (morbid jealousy)
- *Erotomania (de Clérambault's syndrome)
- Capgras syndrome (a double)
- Fregoli syndrome (one person in disguise)
> She is sure that a man of higher status loves her, which is erotomania. Othello syndrome is jealousy about a partner. Capgras is about a double. Fregoli is about one person in many disguises.

Q: Belief that a familiar person has been replaced by an identical impostor is:
- *Capgras delusion
- Fregoli delusion
- Cotard's syndrome
- Ekbom's syndrome
> A familiar person replaced by a double is Capgras. Fregoli turns it round: strangers are a known person in disguise. In Cotard's syndrome the person believes he is dead or rotting. In Ekbom's he believes he is infested.

Q: According to DSM-5-TR, bipolar II disorder requires:
- At least one manic episode, with or without a major depressive episode before or after it
- *At least one hypomanic episode and at least one major depressive episode, and never a manic episode
- Only hypomanic episodes, two or more of them, and never any episode of major depression
- Mixed episodes only, in which signs of mania and of depression appear on the same day
> Bipolar II needs one hypomanic and one major depressive episode, and never a mania. One manic episode makes it bipolar I. Hypomanic episodes alone are not enough. Mixed episodes only is not a rule in the manual.

Q: Dhat syndrome is best described as:
- A form of psychosis in which a man holds a fixed false belief that his body is being destroyed
- *A culture-related syndrome of anxiety and somatic complaints attributed to loss of semen
- A neurological disorder of the nerves that control semen, with weakness as its main sign
- A personality disorder marked by lifelong worry about health, strength and sexual ability
> Dhat syndrome is worry and bodily complaints put down to loss of semen. The person has not lost touch with reality, so it is not a psychosis. No nerve disease is present. It is a pattern of distress and not a personality disorder.

Q: In ICD-11, personality disorder is classified by:
- Ten categorical types, each with its own list of criteria and a minimum number that must be met
- *Severity (mild, moderate, severe) with optional trait domain qualifiers and a borderline pattern specifier
- Clusters A, B and C only, which group the odd, the dramatic and the anxious patterns of personality
- Age of onset, with separate codes for patterns that begin in childhood, adolescence or adult life
> ICD-11 rates severity and then adds trait domains or a borderline pattern. Ten types and the clusters A, B and C belong to DSM-5-TR. Age of onset is not how it is classified.

Q: Which is NOT a trait domain in ICD-11 personality disorder?
- Negative affectivity
- Detachment
- Anankastia
- *Psychoticism
> Psychoticism belongs to the alternative model in DSM-5-TR. Negative affectivity, detachment and anankastia are all ICD-11 domains, with dissociality and disinhibition.

Q: La belle indifférence is classically associated with:
- Generalised anxiety disorder with constant worry
- *Functional neurological symptom (conversion) disorder
- Schizophrenia with marked negative symptoms
- Delirium with a sudden change in attention
> The odd calm is linked with functional neurological disorder, though it proves nothing. In generalised anxiety the person is worried. In schizophrenia the blunt look has another cause. In delirium attention itself is disturbed.

Q: Assertion (A): Obsessions are ego-dystonic. Reason (R): The person recognises the thoughts as products of their own mind and tries to resist them.
- A is false, R is true
- *Both A and R are true, and R explains A
- Both A and R are true, but R does not explain A
- Both are false
> Both are true, and the second explains the first: he knows the thought as his own and fights it, so it feels foreign to his values. The options that call A or both false are wrong. The option that denies the link misses that the resistance is what makes it ego-dystonic.

Q: The most common inherited (single-gene) cause of intellectual disability is:
- Down syndrome
- *Fragile X syndrome
- Phenylketonuria
- Rett syndrome
> Fragile X is passed down through one gene on the X chromosome. Down syndrome is commoner, but usually it is not inherited. Phenylketonuria is rare and can be treated by diet. Rett syndrome is rare and mostly a new change.

Q: Which feature best distinguishes delirium from dementia?
- Memory impairment that disturbs daily life
- *Acute onset with fluctuating attention and consciousness
- Older age, above all in the years past seventy-five
- Visual hallucinations of people or small animals
> A sudden start with attention that goes up and down points to delirium. Memory is poor in both. Older age raises the risk of both. Visual hallucinations are common in delirium, but they also occur in some dementias.

Q: Harish, 45, is sure that his neighbour, his milkman and a bus conductor are all one man, his former boss, who keeps changing his face to follow him. Which name fits?
- Capgras delusion, because the faces he knows are false
- Othello syndrome, because he suspects those around him
- *Fregoli delusion, because strangers hide one known person
- Ekbom syndrome, because he feels pursued day and night
> One known person behind many strange faces is Fregoli. In Capgras, someone close would be replaced by a double. Othello syndrome is about an unfaithful partner. Ekbom syndrome is about insects or parasites in the skin.
:::

## 3.2 Practice set E: assessment, therapies, ethics and law [core][advanced]
A diagnosis leads to three more questions. How do you measure it, how do you treat it, and what does the law allow? Much of this set is pairs: a scale and its illness, a therapy and its founder, a section and its right.

### The right scale for the illness
A [[rating scale = a list of symptoms, each given a number, that shows how severe an illness is]] does not make the diagnosis. It shows how bad things are, and whether treatment helps.

| Illness | Scale to name |
|---|---|
| Depression | HAM-D, scored by the clinician; PHQ-9, filled in by the person |
| Mania | YMRS |
| Schizophrenia | PANSS, BPRS |
| OCD | Y-BOCS |

[[Rating scales one by one -> assessment/2.5]] has their scores.

### Two tests of personality
The **MMPI-2** is a long questionnaire of true and false statements. It also watches **how** the person answers. The **F** scale counts answers that very few people give. A high F may mean exaggeration, careless answering or very great distress. **L** and **K** show the opposite, a person who makes himself look better.

The **TAT**, or Thematic Apperception Test, is by **Murray and Morgan**. The person tells a story about a picture. Murray looked in it for the person's needs, and for the **press**, his word for the pressures around him.

### Who began which therapy
Tap each family, and say the founder before the card opens.

:::widget flow
{
  "title": "The therapy family tree",
  "layout": "tree",
  "nodes": [
    { "id": "t", "label": "Psychological therapies", "detail": "Most exam questions pair a therapy with its founder and one key technique." },
    { "id": "beh", "label": "Behaviour therapy", "parent": "t", "detail": "Learning principles: systematic desensitisation (Wolpe), token economy (Ayllon and Azrin), exposure and response prevention." },
    { "id": "cog", "label": "Cognitive therapies", "parent": "t", "detail": "Thoughts shape feelings: cognitive therapy (Beck), REBT (Ellis), stress inoculation (Meichenbaum)." },
    { "id": "third", "label": "Third-wave therapies", "parent": "cog", "detail": "Changing the relationship to thoughts: DBT (Linehan), ACT (Hayes), mindfulness-based cognitive therapy." },
    { "id": "dyn", "label": "Psychodynamic", "parent": "t", "detail": "Unconscious conflict and relationships: psychoanalysis, brief dynamic therapies, MBT, TFP." },
    { "id": "hum", "label": "Humanistic and existential", "parent": "t", "detail": "Person-centred (Rogers), Gestalt (Perls), logotherapy (Frankl)." },
    { "id": "ipt", "label": "Interpersonal and systemic", "parent": "t", "detail": "IPT (Klerman and Weissman), family and couple therapies (Minuchin, Bowen), group therapy (Yalom's therapeutic factors)." },
    { "id": "mi", "label": "Motivational interviewing", "parent": "t", "detail": "Miller and Rollnick: resolving ambivalence about change." }
  ],
  "caption": "Cover the details and recall the founder for each."
}
:::

| Therapy | Founder | One thing to remember |
|---|---|---|
| Systematic desensitisation | **Wolpe** | Relaxation while climbing a ladder of fears |
| Token economy | **Ayllon and Azrin** | Tokens earned for useful behaviour on a ward |
| Stress inoculation | **Meichenbaum** | Practising coping in small doses |

### Ellis and Beck
Both said that thoughts shape feelings. Ellis put it in letters. **A** is the activating event, **B** the beliefs, **C** the consequences. Then **D** is disputing, and **E** the effective new belief. His point is the B. "My friend did not greet me" does not hurt by itself. "So I am worthless" does.

Beck described the **cognitive triad** of depression: a dark view of oneself, of the world and of the future. [[Cognitive behavioural therapy -> therapies/2.2]] shows both at work.

### The newer therapies and their lists
- **DBT**, by **Linehan**, teaches four skills: mindfulness, distress tolerance, emotion regulation and **interpersonal effectiveness**.
- **ACT**, by **Hayes**, has six processes: acceptance, **defusion**, the present moment, self-as-context, values and committed action. [[Defusion = seeing a thought as only a thought, and not as a fact you must obey]] is the one asked most.
- **IPT**, by **Klerman and Weissman**, works on four areas: grief, role disputes, role transitions and **interpersonal deficits**.
- **Motivational interviewing**, by **Miller and Rollnick**, helps a person who is in two minds about change.

### The Mental Healthcare Act in five numbers
| Section | What it gives |
|---|---|
| **5** | **Advance directive**: you write down how you want to be treated if you later cannot decide |
| **14** | **Nominated representative**: the person you choose to support you |
| **94** | Emergency treatment, for up to 72 hours |
| **95** | Treatments that are forbidden |
| **115** | A person who attempts suicide is presumed to be under severe stress, and is not to be tried or punished |

Section 115 also gives the government a duty to care for the person. For each right in full, see [[the Act and its rights -> ethics-law/2.1]].

### What the Act forbids
ECT itself is allowed. **ECT without anaesthesia and a muscle relaxant** is forbidden. This old form is called unmodified ECT. For **minors** ECT is forbidden too, unless the guardian consents and the Review Board gives permission. Also forbidden are sterilisation as a treatment, and chaining a person in any way.

:::widget decide
{
  "scene": "An entrance question asks: “Under the Mental Healthcare Act 2017, which of these is a prohibited treatment?” You narrow it to two options: ‘ECT under anaesthesia with muscle relaxants for an adult’ and ‘ECT without anaesthesia and muscle relaxants’.",
  "ask": "Which do you choose?",
  "choices": [
    { "label": "ECT under anaesthesia with muscle relaxants for an adult", "verdict": "harm", "outcome": "Wrong: modified ECT is permitted with consent and safeguards.", "why": "The Act prohibits unmodified ECT, not ECT itself." },
    { "label": "ECT without anaesthesia and muscle relaxants", "verdict": "best", "outcome": "Correct.", "why": "Unmodified ECT is prohibited; ECT for minors is also restricted, as are sterilisation as treatment and chaining." }
  ]
}
:::

### Two more laws
The **RCI Act 1992** set up the Rehabilitation Council of India. Clinical psychologists must be on its **Central Rehabilitation Register** before they practise.

The **Rights of Persons with Disabilities Act 2016** lists **21** disabilities. Mental illness, autism, intellectual disability and specific learning disabilities are among them. A certificate under it opens support in study and work.

Three laws, seven provisions. Which law is speaking?

:::widget sort
{
 "prompt": "Which law is it? Sort each provision.",
 "buckets": [
  "Mental Healthcare Act 2017",
  "Rights of Persons with Disabilities Act 2016",
  "Rehabilitation Council of India Act 1992"
 ],
 "items": [
  {
   "text": "A person can make an advance directive about future mental health treatment",
   "bucket": 0
  },
  {
   "text": "A nominated representative supports decisions during treatment",
   "bucket": 0
  },
  {
   "text": "A person who attempts suicide is presumed to be under severe stress, unless shown otherwise",
   "bucket": 0,
   "why": "Section 115."
  },
  {
   "text": "Mental illness is listed among the specified disabilities, with a certificate and reserved posts",
   "bucket": 1
  },
  {
   "text": "Clinical psychologists must be registered on the Central Rehabilitation Register",
   "bucket": 2
  },
  {
   "text": "Practising as a rehabilitation professional without registration is an offence",
   "bucket": 2
  },
  {
   "text": "The state must provide community-based mental health services close to home",
   "bucket": 0,
   "why": "Part of the right to access mental healthcare."
  }
 ]
}
:::

:::mcq
Q: On the MMPI-2, the F scale mainly detects:
- Defensiveness, shown by a guarded person who admits to hardly any problems at all
- *Infrequent responding, which may indicate over-reporting of symptoms or random answering
- Lying in a socially desirable direction, by claiming virtues that few people have
- Masculinity-femininity, meaning interests that differ from those usual for one's sex
> F counts rare answers, so a high score can mean exaggeration, random answers or great distress. Defensiveness shows on K. Presenting oneself as very good shows on L. Masculinity-femininity is a clinical scale of its own.

Q: The Thematic Apperception Test was developed by:
- Hermann Rorschach
- *Murray and Morgan
- David Wechsler
- Alfred Binet
> Murray and Morgan made the TAT, on Murray's idea of needs and press. Rorschach made the inkblots. Wechsler made the intelligence scales. Binet made the first practical intelligence test.

Q: Which scale is used to rate obsessive-compulsive symptoms?
- HAM-D
- *Y-BOCS
- PANSS
- YMRS
> The Y-BOCS rates obsessions and compulsions. The HAM-D is for depression. The PANSS is for schizophrenia. The YMRS is for mania.

Q: Systematic desensitisation was developed by:
- Skinner
- *Joseph Wolpe
- Aaron Beck
- Albert Ellis
> Wolpe joined relaxation with a ladder of fears. Skinner studied rewards. Beck began cognitive therapy. Ellis began REBT.

Q: In Ellis's ABC model, "B" stands for:
- Behaviour
- *Beliefs
- Barriers
- Body
> B stands for beliefs, which lie between the event and the feeling. Behaviour is part of the consequences. Barriers and body are not in the model.

Q: Dialectical behaviour therapy has four skills modules: mindfulness, distress tolerance, emotion regulation and:
- Cognitive restructuring
- *Interpersonal effectiveness
- Exposure to feared things
- Structured problem solving
> The fourth skill is interpersonal effectiveness: asking, refusing and keeping respect. Cognitive restructuring belongs to classical CBT. Exposure and problem solving may be used in DBT, but they are not among its four skills modules.

Q: Which is a core process of Acceptance and Commitment Therapy?
- Free association
- *Cognitive defusion
- Token economy
- Prolonged flooding
> Cognitive defusion means seeing a thought as a thought, and it is one of the six ACT processes. Free association is psychoanalytic. A token economy rewards behaviour. Flooding is a strong form of exposure.

Q: Interpersonal therapy focuses on four problem areas: grief, role disputes, role transitions and:
- Childhood trauma
- *Interpersonal deficits
- Cognitive distortions
- Family history
> The fourth area is interpersonal deficits, which means a life with few close ties. Childhood trauma is not one of the four. Cognitive distortions belong to CBT. Family history is part of assessment.

Q: Under the Mental Healthcare Act 2017, a person can appoint someone to support decisions about their mental health care. This person is the:
- Guardian
- *Nominated representative
- Mental Health Review Board member
- Psychiatric social worker
> The person chooses a nominated representative under section 14. A guardian is appointed by law for someone else. A Review Board member judges cases. A psychiatric social worker is a member of the treating team.

Q: Which section of the Mental Healthcare Act 2017 effectively decriminalised attempted suicide by presuming severe stress?
- Section 89
- Section 18
- *Section 115
- Section 102
> Section 115 presumes severe stress and forbids punishment. Section 89 is about supported admission. Section 18 is the right to care. Section 102 is about persons with mental illness brought before a magistrate.

Q: Under the MHCA 2017, which treatment is prohibited?
- Modified ECT for an adult, given under anaesthesia with consent
- *ECT without muscle relaxants and anaesthesia (unmodified ECT)
- Lithium for bipolar disorder, given with regular blood tests
- Psychotherapy given by a registered psychologist in a hospital
> ECT without a muscle relaxant and anaesthesia is forbidden. Modified ECT is allowed with consent and safeguards. Lithium and psychotherapy are ordinary treatments.

Q: The RCI Act 1992 makes it mandatory for practising clinical psychologists to be:
- Members of the American Psychological Association (APA)
- *Registered in the Central Rehabilitation Register
- Licensed by the state medical council of their state
- Holders of a PhD in clinical psychology
> Registration in the Central Rehabilitation Register is the legal condition. The APA is an American association. A state medical council registers doctors. A PhD is not required to practise.

Q: The Rights of Persons with Disabilities Act 2016 recognises how many specified disabilities?
- 7
- 14
- *21
- 30
> The Act of 2016 names 21. The older law of 1995 named 7. The figures 14 and 30 belong to no Indian disability law.

Q: Mr Iyer has bipolar disorder and is well now. He writes that, if he becomes manic again, he wants his sister to help with decisions and does not want one particular medicine. Which provisions is he using?
- Emergency treatment and supported admission
- *Advance directive and nominated representative
- The right to legal aid and access to his records
- Independent admission and discharge on request
> His wishes about treatment form an advance directive, and his sister is his nominated representative. Emergency treatment and supported admission are used by others when he is ill. Legal aid and records are real rights, but he is not using them here. Independent admission is about entering a hospital.
:::

## 3.3 Answer-writing frameworks for descriptive papers [core][advanced]
In an objective paper you find the answer. In a written paper you have to build it. Marks go to structure, correct facts, examples and judgement. Length alone earns nothing.

### Read the command word first
The first word of a question tells you what to do with your knowledge.

| Command word | What to do |
|---|---|
| **Define** | One or two exact lines |
| **Describe** | Say what it is, its parts, how it works |
| **Explain** | Say why and how it happens |
| **Discuss** | Give several sides, with evidence, and conclude |
| **Critically evaluate** | Strengths, weaknesses, evidence, your judgement |
| **Compare and contrast** | Likenesses **and** differences, point by point |

A **short note** asks for a small complete piece: definition, features, example, importance.

:::widget sort
{
  "prompt": "What does each question require? Sort by the main task.",
  "buckets": ["Describe or explain", "Discuss or evaluate", "Compare and contrast"],
  "items": [
    { "text": "“Describe Piaget's stages of cognitive development.”", "bucket": 0 },
    { "text": "“Critically evaluate Freud's contribution to modern psychology.”", "bucket": 1 },
    { "text": "“Differentiate between classical and operant conditioning.”", "bucket": 2 },
    { "text": "“Explain the biological basis of depression.”", "bucket": 0 },
    { "text": "“Discuss the role of culture in the expression of psychological distress in India.”", "bucket": 1 },
    { "text": "“Distinguish between reliability and validity with examples.”", "bucket": 2 }
  ]
}
:::

### The long answer frame
Use this for 10 to 15 marks. Five boxes, always in the same order. The command word changes how long each box is. It does not remove a box.

:::widget flow
{
  "title": "The long answer frame",
  "layout": "chain",
  "nodes": [
    { "id": "in", "label": "Introduction", "detail": "Define the key term in its standard form; one line on why it matters." },
    { "id": "body", "label": "Headed body sections", "detail": "One idea per paragraph: a point, the evidence or theory, and an example. An Indian example scores well." },
    { "id": "fig", "label": "Diagram or table", "detail": "A flow chart of a model or a comparison table where it fits. Examiners find points faster." },
    { "id": "eval", "label": "Evaluation", "detail": "Strengths, limitations, research support, cultural relevance. For 'critically evaluate', this is most of the answer." },
    { "id": "conc", "label": "Conclusion", "detail": "Answer the question directly in two or three lines. No new material." }
  ],
  "caption": "The command word decides how long each box is, not whether it appears."
}
:::

In the body, build each paragraph in three steps: **point, evidence, example**. "Conformity grows with the size of the group. In Asch's study one actor had little effect, and three had a large one. A new student in a hostel feels the same when the whole table says the food is good."

### The short note frame
For 5 marks, write four things: a definition, three or four key features, one example, and one line on why it matters or what is wrong with it. About one page is enough.

### The case vignette frame
A [[vignette = a short written description of a patient, used to test how you think]] tests your reasoning, so the examiner must be able to see it. Do not only name a disorder. Say why you rule the others out.

:::widget flow
{
  "title": "The case vignette frame",
  "layout": "chain",
  "nodes": [
    { "id": "s", "label": "Summarise", "detail": "The key features in clinical terms: age, sex, duration, main symptoms, function, risk." },
    { "id": "dx", "label": "Provisional diagnosis and differentials", "detail": "The criteria met, then two or three differentials with the reason each is less likely or how you would exclude it." },
    { "id": "f", "label": "Formulation", "detail": "The 5 Ps: presenting, predisposing, precipitating, perpetuating, protective." },
    { "id": "a", "label": "Assessment plan", "detail": "History, MSE, named tests or scales and why, investigations, risk assessment." },
    { "id": "m", "label": "Management", "detail": "Psychological, social and, if relevant, medical, with a risk and relapse plan." }
  ],
  "caption": "Examiners award marks for reasoning, so show why you rule things in and out."
}
:::

The five Ps in the third box are one of the most useful tools in this whole course. [[How to write a formulation -> case-sheet/3.1]] teaches them step by step.

### Give each question its fair time
Divide the time by the marks. First take away ten minutes for reading and checking.

In a paper of three hours and 100 marks you have 170 minutes, so about 1.7 minutes for each mark. A 15-mark question gets about **25 minutes**. A 5-mark note gets about 8.

An unfinished paper loses more than an imperfect answer. When the time for a question is over, leave space and go on.

### Evaluate, do not only describe
This is the commonest reason why good students get half marks. Read Aman's answer.

:::widget decide
{
  "scene": "In a semester exam, Aman gets the question: “Critically evaluate the cognitive model of depression. (15 marks)” He writes four pages describing Beck's cognitive triad, schemas and distortions in detail, and ends without any evaluation.",
  "ask": "How will this likely be marked, and what should he have done?",
  "choices": [
    { "label": "Full marks: the description was detailed and accurate", "verdict": "harm", "outcome": "He scores about half. The examiner writes: “No evaluation.”", "why": "“Critically evaluate” requires strengths, weaknesses and evidence. Description alone earns only part of the marks." },
    { "label": "He should have described the model briefly, then evaluated it: research support, limitations (causation versus correlation), effectiveness of CBT, cultural fit in India, and a conclusion", "verdict": "best", "outcome": "A balanced answer of the same length scores much higher.", "why": "The command word decides the structure. Spend about a third describing and two thirds evaluating." },
    { "label": "Write more pages next time", "verdict": "ok", "outcome": "Longer answers without the right structure still lose the evaluation marks.", "why": "Length is not the issue; matching the command word is." }
  ]
}
:::

:::word Openings that sound like judgement
"The strongest support comes from ...", "A limitation is that ...", "This has been questioned because ...", "On balance, the evidence suggests ...".
:::

### What examiners look for
Many examiners mark with a [[rubric = a table that says how many marks each quality of an answer can earn]]. The usual rows are correct knowledge, order, examples, critical thinking and clear language.

Help the person who marks the hundredth script of the day. Use headings. Name the key studies with their authors and, when you are sure of it, the year. Use Indian material where it fits, such as the National Mental Health Survey for figures, or an Indian version of a test.

:::recall
1. What is the difference between "describe" and "critically evaluate"? || Describe: what it is and how it works. Critically evaluate: strengths, weaknesses, evidence and a judgement.
2. Give the five parts of a long answer. || Introduction, headed body with point-evidence-example, diagram or table, evaluation, conclusion.
3. Give the five steps for a case vignette answer. || Summary, provisional diagnosis with differentials, 5P formulation, assessment plan, management.
4. How do you decide how long to spend on an answer? || Minutes per mark: total time (minus review time) divided by total marks, times the marks for the question.
:::

:::mcq
Q: A question says "Compare and contrast the psychoanalytic and humanistic approaches." The best structure is:
- Describe psychoanalysis fully, then humanism fully, and leave the comparing to the reader at the end
- *Point-by-point comparison of similarities and differences, ideally with a table, and a conclusion
- Only list differences, as many as you can find, because likenesses earn no marks in such answers
- Write about whichever approach you know better, in depth, and mention the other in the last line
> Comparing point by point shows likenesses and differences side by side, and a conclusion answers the question. Describing one approach and then the other leaves the comparing to the examiner. Only differences is half of the task. Writing about the approach you know better does not answer the question.
:::

## 3.4 Model answers, worked [core][advanced]
A frame is only useful once you have filled it yourself. Here are three filled ones. For each, read the question, think of your own line, and only then open the answer.

### A short note on reliability
Five marks, about eight minutes. Notice that the last line is a judgement and not one more fact.

:::widget worked
{
  "title": "Short note (5 marks): Reliability",
  "steps": [
    { "q": "Definition?", "a": "Reliability is the consistency of a measure: the extent to which a test gives the same results under consistent conditions." },
    { "q": "Key types (three or four)?", "a": "Test-retest (stability over time); parallel or alternate forms (equivalence); split-half and internal consistency (Cronbach's alpha, Kuder-Richardson); inter-rater (agreement between scorers, for example Cohen's kappa)." },
    { "q": "One example?", "a": "A depression questionnaire given to the same patients twice, a few days apart, with no treatment change, correlates 0.85: good test-retest reliability." },
    { "q": "Significance or criticism?", "a": "Reliability is necessary but not sufficient for validity; a test can be consistent yet measure the wrong thing. Standard error of measurement follows from reliability." }
  ]
}
:::

### A long answer on culture and distress
Fifteen marks. An [[idiom of distress = a way of showing suffering that people in one culture share and understand]] is the key term here, so it is defined in the introduction. Each section after that is one point, with evidence and an Indian example.

:::widget worked
{
  "title": "Long answer (15 marks): Discuss the role of culture in the expression of psychological distress, with reference to India",
  "steps": [
    { "q": "Introduction: define the key ideas.", "a": "Culture is the shared beliefs, values and practices of a group. It shapes how distress is felt, named, expressed and treated. Idioms of distress are culturally shared ways of expressing suffering." },
    { "q": "Section 1: somatic expression. Point, evidence, example?", "a": "Distress is often expressed through the body. Studies in primary care in India and elsewhere find that many people with depression present mainly with physical complaints. Example: “sir mein bhaari pan, haath-pair mein dard” (heaviness in the head, aches in the limbs) in a woman with depression." },
    { "q": "Section 2: culture-related syndromes and idioms.", "a": "Dhat syndrome (anxiety about semen loss), possession and trance states, “tension” as a common idiom. DSM-5-TR's cultural concepts of distress and the Cultural Formulation Interview help clinicians." },
    { "q": "Section 3: explanatory models and help-seeking.", "a": "Families may attribute illness to sorcery, karma or the evil eye and seek help from healers first; many use both healers and doctors. Kleinman's explanatory model questions help." },
    { "q": "Section 4: family and stigma.", "a": "The joint family can be a strong support and an important part of care, while stigma can delay help, especially for women. The National Mental Health Survey (2015 to 2016) reported large treatment gaps." },
    { "q": "Evaluation.", "a": "Strengths: culture-sensitive assessment improves engagement and accuracy. Limitations: the risk of stereotyping, since India is diverse; most measures were developed in the West and need adaptation and validation." },
    { "q": "Conclusion.", "a": "Culture shapes every stage of distress, from experience to recovery. Good practice in India asks about the person's own explanatory model and adapts assessment and treatment, without assuming that any one culture is uniform." }
  ],
  "yourTurn": [
    { "q": "Write an introduction and an evaluation paragraph for: “Critically evaluate Maslow's hierarchy of needs.” (10 marks)", "a": "Introduction: Maslow proposed that human motives form a hierarchy, from physiological and safety needs to belonging, esteem and self-actualisation, with higher needs becoming important as lower ones are reasonably met. Evaluation: it is intuitive and influential in education, counselling and management, and draws attention to growth needs. However, research gives limited support for a strict order (people pursue belonging or meaning even when basic needs are unmet), self-actualisation is hard to define and measure, and the model reflects individualistic Western values; in collectivist settings such as many Indian families, belonging and duty may rank differently. A large 2011 survey across many countries found the needs broadly universal but not strictly ordered." }
  ]
}
:::

"Discuss" asks for more than one side. In this answer that is the evaluation: thinking about culture helps, but it can turn into a stereotype. A student from Kohima and one from Kutch do not share one "Indian culture". See [[culture and language in the interview -> interview-mse/2.12]].

### A case of voices and fear
Ten marks. Watch the second step. The answer does not stop at schizophrenia. It says why it is not a delusional disorder, a mood disorder or the effect of a substance.

:::widget worked
{
  "title": "Case vignette (10 marks): A 24-year-old man in Lucknow for six months has believed his neighbours are poisoning his food, hears voices discussing him, and has stopped working. No substance use.",
  "steps": [
    { "q": "Summary in clinical terms?", "a": "A young man with persecutory delusions, third-person auditory hallucinations and social and occupational decline over six months, without substance use." },
    { "q": "Provisional diagnosis and differentials?", "a": "Provisional: schizophrenia (delusions and hallucinations with functional decline; duration criteria met). Differentials: schizoaffective disorder (ask about mood episodes), delusional disorder (less likely given hallucinations), substance or medication-induced psychosis (excluded by history, confirm with urine screen), psychosis due to a medical condition (check neurological signs, investigations)." },
    { "q": "5P formulation?", "a": "Presenting: persecutory delusions, voices, decline. Predisposing: family history to be asked, possible childhood adversity. Precipitating: possibly a job loss or stress before onset. Perpetuating: lack of insight, stigma, no treatment so far. Protective: supportive family, no substance use." },
    { "q": "Assessment plan?", "a": "Full history and MSE, PANSS or BPRS for severity, cognitive screen, physical examination and investigations, risk assessment (to self and to neighbours)." },
    { "q": "Management?", "a": "Antipsychotic medication (psychiatrist), psychoeducation for patient and family, family intervention, CBT for psychosis when engaged, social and vocational rehabilitation, and a crisis and relapse plan." }
  ]
}
:::

The case gives six months of illness. This matters, because in DSM-5-TR six months is the line between schizophreniform disorder and schizophrenia. Whenever a vignette gives you a duration, use it in your answer.

Now look at what earned marks in all three. Each has a clear order, a definition or summary at the start, reasons on the way, and a judgement at the end.

:::recall
1. What four parts make a 5-mark short note? || Definition, key features, an example, significance or criticism.
2. In a case vignette, why list differentials? || To show reasoning and that you have excluded alternatives such as substance-induced or medical causes.
:::

:::mcq
Q: In a 15-mark "discuss" answer, the section most often missing in weak scripts is:
- The introduction, which opens the whole answer
- *Evaluation of evidence and a reasoned conclusion
- Headings for the main parts of the answer
- Definitions of the key terms in the question
> "Discuss" asks you to weigh the evidence and come to a reasoned conclusion, and weak scripts stop before that. The introduction is seldom forgotten. Headings are often missing too, but they cost less. Most students do write the definitions.
:::

## 3.5 Interviews, and the final stretch [core][advanced]
Some institutes ask you to come and talk after the written test. There the panel already knows your marks. They want to see how you think, and what kind of colleague you would be.

### What the panel asks
- **Why clinical psychology?** Give one real moment, such as a placement or a person you met, and say what it taught you.
- **A short case.** They want a diagnosis, the others you considered, and a plan.
- **Your own research.** Its question, design, sample, analysis and one honest limit.
- **Ethics.** Secrets and their limits, two roles with one client, consent of minors, protecting someone in danger.
- **What is new.** The Mental Healthcare Act, changes in RCI training, therapy by video, AI in mental health.

### Think aloud
In a case discussion silence helps nobody. Say what you are thinking, in order. "First I want to be sure that this is not delirium, because it began yesterday." A wrong first idea with good reasons does better than a right name without any.

If you do not know, say so, and say how you would find out. That is what a safe clinician does.

### A question with no easy answer
Ethical questions test your balance. Going too far to either side loses the panel. Read this one, and decide before you look.

:::widget decide
{
  "scene": "In a clinical psychology interview, a panel member asks: “A 16-year-old client tells you she is self-harming and makes you promise not to tell her parents. What do you do?”",
  "ask": "Which answer shows the best understanding?",
  "choices": [
    { "label": "“I would keep the promise; confidentiality is absolute.”", "verdict": "harm", "outcome": "The panel probes and finds you have not considered safety or the law on minors.", "why": "Confidentiality has limits when there is serious risk of harm, and with minors the legal framework (including guardians' role) matters." },
    { "label": "“I'd explain the limits of confidentiality (ideally before this point), assess the risk carefully, involve her in deciding how and what to share with her parents, follow supervision and the law, and keep her safe.”", "verdict": "best", "outcome": "The panel nods; they ask a follow-up on how you would assess the risk.", "why": "This balances safety, autonomy, the therapeutic alliance, supervision and legal duties." },
    { "label": "“I'd call her parents immediately without telling her.”", "verdict": "ok", "outcome": "Safety is addressed, but you may lose her trust and miss the chance to involve her.", "why": "Disclosure may be needed, but doing it with her, where possible, protects the relationship." }
  ]
}
:::

The rule underneath: danger to life comes before secrecy, and the young person is part of the decision. [[Confidentiality and its limits -> ethics-law/1.3]] explains it.

### The last phase before the exam
Now you add nothing new. You make what you have firm. Follow the five steps.

:::widget flow
{
  "title": "The final stretch",
  "layout": "chain",
  "nodes": [
    { "id": "log", "label": "Error log only", "detail": "Revisit every recorded mistake and redo those questions. No new topics." },
    { "id": "mock", "label": "Two or three timed mocks", "detail": "Full papers in exam conditions, each reviewed fully. Check pacing and guessing decisions." },
    { "id": "lists", "label": "High-yield lists", "detail": "Confusable pairs, theorists and concepts, test names and authors, law sections." },
    { "id": "log2", "label": "Logistics", "detail": "Admit card, ID, centre route, reporting time, the official instructions." },
    { "id": "rest", "label": "Rest", "detail": "Sleep, food, short breaks. Anxiety is normal; slow breathing before you start." }
  ],
  "caption": "The last phase is about consolidating what you know, not adding more."
}
:::

### Look after yourself
Some worry before an exam is normal. It has become too much when it takes your sleep, your food or your mood for weeks. Then talk to someone you trust, or to a counsellor.

:::safety If you think of harming yourself
Tell someone today, a friend, a parent, a teacher or a doctor. In India you can call **Tele-MANAS on 14416**, free, day and night. In immediate danger call **112** or go to the nearest hospital. No exam is worth a life.
:::

:::recall
1. Name five areas commonly asked in clinical psychology interviews. || Motivation for clinical psychology, case discussion, your research, ethics, current topics.
2. What should you do in the final stretch before an exam? || Revisit the error log, take timed mocks, review high-yield lists, sort logistics, and rest.
:::

:::mcq
Q: In an interview case discussion, the best approach is to:
- Give a single diagnosis quickly and defend it firmly, because panels mark down people who seem unsure
- *Think aloud: summarise, give a provisional diagnosis with differentials, and outline assessment and management
- Refuse to answer without a full history, and explain that nothing can be said about a person not yet met
- Recite DSM criteria only, in the order of the manual, so that the panel sees how well you have learned them
> Thinking aloud shows the panel your reasoning, with a first diagnosis, the others and a plan. A single quick diagnosis hides how you got there. Refusing to answer avoids the task, though you may say what else you would ask. Reciting criteria shows memory and not judgement.
:::

# Part IV · Exam zone

## 4.1 High-yield rapid-fire [core]
:::viva
Who gave the PASS model of intelligence? :: J. P. Das and colleagues.
Who proposed the attenuation model of attention? :: Anne Treisman.
What does the episodic buffer do? :: Links working memory components with long-term memory (added by Baddeley in 2000).
Mean and SD of T-scores? :: 50 and 10.
Kruskal-Wallis is the non-parametric version of? :: One-way ANOVA.
Which MMPI-2 scale detects infrequent responding? :: The F scale.
Who developed systematic desensitisation? :: Joseph Wolpe.
Six core processes of ACT? :: Acceptance, defusion, present moment, self-as-context, values, committed action.
Four IPT problem areas? :: Grief, role disputes, role transitions, interpersonal deficits.
MHCA 2017 section on attempted suicide? :: Section 115.
Number of disabilities in the RPwD Act 2016? :: 21.
What is the fundamental attribution error? :: Over-attributing others' behaviour to personality rather than the situation.
:::

## 4.2 Module test [core]
Questions from the whole topic, mixed as in an entrance paper. Give yourself about one minute for each.

:::mcq
Q: Which school of psychology is most associated with Wundt and introspection?
- Functionalism
- *Structuralism
- Gestalt
- Behaviourism
> Wundt's laboratory in Leipzig, and Titchener after him, studied the elements of experience by introspection, which is structuralism. Functionalism asked what the mind is for. Gestalt studied wholes. Behaviourism threw introspection out.

Q: The Gestalt principle by which we see a broken circle as complete is:
- Proximity
- Similarity
- *Closure
- Continuity
> Closure fills the gap in the circle. Proximity groups things that are near. Similarity groups things that are alike. Continuity follows a smooth line.

Q: A child who learns to fear all white furry objects after being frightened by a white rat shows:
- Stimulus discrimination
- *Stimulus generalisation
- Extinction of the fear
- Spontaneous recovery
> The fear spread to things that look similar, which is stimulus generalisation. Discrimination would mean fearing the rat alone. Extinction is the fading of the fear. Spontaneous recovery is its return after a pause.

Q: Which reinforcement schedule produces behaviour most resistant to extinction?
- Fixed ratio
- Fixed interval
- *Variable ratio
- Continuous
> With variable ratio the next try may always be the lucky one, so people go on longest. Fixed ratio and fixed interval let you notice sooner that the reward has stopped. Continuous reward is unlearned fastest.

Q: Tulving distinguished episodic memory from:
- Procedural memory
- *Semantic memory
- Sensory memory
- Working memory
> Episodic memory holds your own events and semantic memory holds general knowledge. Procedural memory is for skills. Sensory memory lasts a moment. Working memory is what you hold in mind now.

Q: Ebbinghaus is best known for his work on:
- Attention and the limits of its span
- *Forgetting curves using nonsense syllables
- Intelligence testing in schoolchildren
- Emotion and its signs in the human face
> Ebbinghaus used meaningless syllables to draw the curve of forgetting. Attention, intelligence testing and emotion were studied by others.

Q: Guilford's structure-of-intellect model distinguished convergent thinking from:
- Fluid thinking
- *Divergent thinking
- Crystallised thinking
- Practical thinking
> Divergent thinking looks for many answers, and convergent for the one right answer. Fluid and crystallised are Cattell's terms. Practical is one of Sternberg's three.

Q: Maslow placed which need at the top of his hierarchy?
- Esteem and respect
- Belonging and love
- *Self-actualisation
- Safety and security
> Self-actualisation, becoming what one can be, is at the top. Esteem is just below it. Belonging is in the middle. Safety is second from the bottom.

Q: Lazarus's model holds that stress depends mainly on:
- The number of life events in the past year
- *Cognitive appraisal of demands and resources
- Hormone levels alone, above all cortisol
- Personality type A, with its hurry and anger
> Stress depends on how you judge the demand and your means to meet it. The number of life events is an older idea. Hormones are part of the reaction and not the cause in his model. Type A is a behaviour pattern.

Q: Erikson's crisis of adolescence is:
- Industry versus inferiority
- *Identity versus role confusion
- Intimacy versus isolation
- Generativity versus stagnation
> Identity or role confusion belongs to adolescence. Industry or inferiority is the school age. Intimacy or isolation is young adulthood. Generativity or stagnation is the middle of life.

Q: In Kohlberg's theory, morality based on universal ethical principles belongs to the:
- Pre-conventional level
- Conventional level
- *Post-conventional level
- Concrete operational stage
> Universal principles belong to the post-conventional level. The pre-conventional level looks at punishment and gain. The conventional level looks at approval and law. The concrete operational stage is Piaget's.

Q: Asch's line-judgement studies demonstrated:
- Obedience to a person in authority
- *Conformity to a unanimous majority
- Social loafing in shared group work
- Bystander apathy in an emergency
> Asch showed that people yield to a group that all agrees. Obedience to orders was Milgram's subject. Social loafing is working less in a group. Bystander apathy is not helping in an emergency.

Q: The correlation between two variables is minus 0.80. This means:
- No relationship between them
- A weak positive relationship
- *A strong negative relationship
- Causation of one by the other
> The size 0.80 is strong, and the minus sign means that one goes up as the other goes down. It is far from no relationship. It is not weak, and not positive. It does not show causation, because a correlation never does.

Q: Which test is appropriate for the association between two categorical variables?
- t-test
- ANOVA
- *Chi-square
- Pearson's r
> Two sets of categories need chi-square, which works on counts. The t-test and ANOVA compare averages. Pearson's r needs two sets of numbers.

Q: Content validity refers to:
- Prediction of future behaviour from the test scores
- *How well test items represent the domain to be measured
- Agreement between raters who score the same answers
- Stability over time when the same people are retested
> Content validity asks whether the items cover the subject. Prediction of the future is predictive validity. Agreement between raters and stability over time are kinds of reliability.

Q: A projective test using inkblots is the:
- TAT (Murray)
- *Rorschach
- MMPI (Hathaway)
- 16PF (Cattell)
> The Rorschach has ten inkblots. The TAT uses pictures of scenes. The MMPI and the 16PF are questionnaires.

Q: Which is a Schneiderian first-rank symptom?
- Grandiose delusion
- *Thought broadcasting
- Poverty of speech
- Catatonia
> In thought broadcasting the person feels that others can hear his thoughts, and it is on Schneider's list. A grandiose delusion, poverty of speech and catatonia are seen in psychosis, but they are not on the list.

Q: A man believes strangers are his persecutor in disguise. This is:
- Capgras delusion
- *Fregoli delusion
- Cotard's syndrome
- Erotomania
> Strangers who hide one known person make it Fregoli. In Capgras a loved person is replaced by a double. In Cotard's syndrome he would believe that he is dead. In erotomania he would believe that he is loved.

Q: Bipolar I disorder requires at least one:
- Hypomanic episode
- Major depressive episode
- *Manic episode
- Mixed episode with psychosis
> One manic episode is enough for bipolar I. Hypomanic episodes belong to bipolar II. A depressive episode is common but not needed. A mixed episode with psychosis is not the rule.

Q: Which therapy uses a "cognitive triad" of negative views of self, world and future?
- Ellis's rational therapy (REBT)
- *Beck's cognitive therapy
- Hayes's acceptance therapy (ACT)
- Freud's psychoanalysis
> The cognitive triad belongs to Beck's therapy. REBT is Ellis's, with its ABC. ACT works on how you relate to thoughts. Psychoanalysis looks for hidden conflict.

Q: The token economy in psychiatric wards was pioneered by:
- Joseph Wolpe
- *Ayllon and Azrin
- Albert Ellis
- Donald Meichenbaum
> Ayllon and Azrin ran the first token economy on a ward. Wolpe made systematic desensitisation. Ellis made REBT. Meichenbaum made stress inoculation.

Q: Motivational interviewing was developed by:
- Beck and Ellis
- *Miller and Rollnick
- Linehan
- Klerman and Weissman
> Miller and Rollnick wrote it for people who are in two minds. Beck and Ellis are cognitive. Linehan made DBT. Klerman and Weissman made IPT.

Q: Under the MHCA 2017, a document in which a person states how they wish to be treated if they lose capacity is an:
- Affidavit
- *Advance directive
- Nomination form
- Discharge plan
> An advance directive states the person's wishes before he loses capacity. An affidavit is a sworn statement for a court. A nomination form only names a person. A discharge plan is written by the hospital.

Q: The Rehabilitation Council of India was set up under the:
- Mental Healthcare Act 2017
- *RCI Act 1992
- RPwD Act 2016
- Indian Medical Council Act
> The RCI Act 1992 set up the council. The Mental Healthcare Act 2017 is about patients' rights. The RPwD Act 2016 is about persons with disabilities. The Indian Medical Council Act was about doctors.

Q: A student must choose between guessing and skipping in the master's entrance (+4, minus 1, four options) after eliminating one option. The expected value of guessing is about:
- Minus 0.5
- Zero
- *+0.67
- +4
> A third of 4 is 1.33, and two thirds of 1 is 0.67, which leaves +0.67. Minus 0.5 would need a much larger penalty. Zero would mean that ruling out an option gains nothing. +4 is one right answer and not the average.

Q: The most effective preparation strategy supported by learning research is:
- Rereading all notes several times in the last two weeks
- *Spaced self-testing with mixed questions and review of errors
- Highlighting key lines in the textbook and in your notes
- Cramming the night before, when the memory is still fresh
> Testing yourself, spacing, mixing and learning from errors all have good support. Rereading gives a feeling of knowing. Highlighting does little alone. Cramming fades within days.
:::
`;
