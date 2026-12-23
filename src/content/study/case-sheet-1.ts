/* Module · Writing the case sheet and formulation, Parts I and II (Starting and Beginner levels). Original text written for VIBHA School of Psychology. */
export const part1 = String.raw`
# Part I · Starting: what a case record is for

## 1.1 What a case sheet does [core][starting]
A person comes to a clinic and tells you about the worst months of their life. Tomorrow you will remember half of it. The next doctor or psychologist will know none of it, unless you write it down.

### What a case sheet is
A **case sheet**, also called a [[case record = everything written down about one patient's illness and care]], is the written account of four things:

- the patient's story
- what you saw and heard
- how you understand it
- what you plan to do

It is not a form to fill. It is one person's story, told so clearly that a stranger could pick it up at 2 am and know what to do.

Picture that stranger. Ms P, 26, is in the ward and is very restless at night. The doctor on duty has never met her. If the case sheet says which medicine gave her a rash last year, she is safe. If nobody wrote it, she may be given the same medicine again.

This topic is about **writing**. How to ask the questions is taught in [[how the interview works -> interview-mse/1.4]]. How to observe a mind at work is taught in [[the mental state examination in depth -> mse-deep/1.1]]. Here you learn to turn both into a clear record.

### Five jobs of a good case sheet
One piece of writing does five jobs at once:

1. **Clinical care.** It guides the next decision, by you or by someone else.
2. **Communication.** The psychiatrist, the psychologist, the nurse and the social worker all work from the same picture.
3. **Continuity.** This means care that carries on without a break. The next clinician sees what was tried, what worked and what harmed.
4. **Legal record.** It shows what the patient was told, what they agreed to and why they were admitted. If it is not written, a court may take it that it did not happen.
5. **Teaching and research.** Good records train students. They also make an [[audit = a check of many records to see whether care was given as it should be]] possible.

:::analogy A relay race
Clinical care is a relay race. The case sheet is the baton. A smooth handover (clear, complete, readable) keeps the patient moving forward. A dropped baton (a missing allergy, an unrecorded suicide threat) can lose the race.
:::

### Where the record sits in care
Care goes round in a circle: you find out, you write, you plan, you treat, you look again. Writing is the step that lets the other steps join up. Tap each stage, and ask what would go wrong if the record were missing there.

:::widget flow
{
 "title": "The record in the cycle of care",
 "layout": "cycle",
 "nodes": [
  {
   "id": "a",
   "label": "Assess",
   "detail": "Interview, informants, examination, tests."
  },
  {
   "id": "r",
   "label": "Record",
   "detail": "Write it clearly, attributed, dated and signed."
  },
  {
   "id": "p",
   "label": "Plan",
   "detail": "The plan follows from what is written: formulation, diagnosis, risk."
  },
  {
   "id": "t",
   "label": "Treat",
   "detail": "Others act on the record when you are not there."
  },
  {
   "id": "v",
   "label": "Review",
   "detail": "Progress notes compare today with what was recorded before."
  }
 ],
 "caption": "If one turn of the cycle is missing from the record, the next clinician starts blind."
}
:::

### Write what is true and who said it
The first group of rules keeps the record **true**.

- **Accurate.** Write what was said and seen, not what you guessed.
- **Attributed.** To [[attribute = to write down who gave a piece of information]] is to say who told you: "per sister", "patient reports". Two people can give two different stories, and the reader must know whose story this is.
- **In the patient's own words.** Put the main complaints in quotation marks, with a translation if needed.
- **Specific.** Write numbers, dates and how often. "Wakes at 3 am most nights" tells far more than "poor sleep".
- **In time order.** Say what came first and what came next. The clinical word is [[chronological = arranged in the order in which things happened]].

Now try it. A father gives his opinion and his son gives his own words. Choose the line that keeps both, and keeps them apart.

:::widget decide
{
  "scene": "You are a trainee in a Pune OPD. A patient's father says his son is 'always lying in bed doing drama, mad like his uncle'. The patient says, 'I feel tired all the time and nothing matters.' You have one line to write.",
  "ask": "Which entry is best?",
  "choices": [
    { "label": "“Patient doing drama, lazy, family history of madness.”", "verdict": "harm", "outcome": "The next clinician reads the father's judgement as fact, and the patient later reads his own record and feels humiliated.", "why": "Unattributed, judgemental words become 'facts' in the record and harm care and trust." },
    { "label": "“Pt: ‘I feel tired all the time and nothing matters.’ Per father: stays in bed most of the day; father describes this as ‘drama’. Father reports a paternal uncle had a mental illness (details to be clarified).”", "verdict": "best", "outcome": "The record is accurate, attributed and useful. The uncle's illness is later found to be bipolar disorder, an important clue.", "why": "Patient's words in quotes, informant's account attributed, opinion separated from observation, and a lead to follow up." },
    { "label": "“Depression.”", "verdict": "ok", "outcome": "Short, but it skips the evidence, the informant and the family clue.", "why": "A label without evidence cannot be checked or revised." }
  ]
}
:::

### Write so that others can use it
The second group of rules keeps the record **useful and fair**.

- **Describe before you label.** Write "talks rapidly, hard to interrupt" first. Then add the clinical name for it, [[pressured speech]].
- **Write the relevant negatives.** A [[relevant negative = an important feature that you asked about and that is absent]] is something important that is **not** there: "no history of head injury, seizures or substance use". The reader now knows that you asked.
- **Be respectful.** Leave out "attention-seeking", "difficult" and "drama". They tell the reader what the writer felt, not what the patient did.
- **Date, time and sign** every entry, with your name and your post.
- **Keep it readable and private.** Store it safely, and share it only as the law allows.

Compare the two entries below, point by point.

:::widget compare
{
 "title": "A weak and a strong entry",
 "a": {
  "label": "Weak",
  "points": [
   "\"Pt attention-seeking, drama\"",
   "No source given",
   "No patient's words",
   "Undated, unsigned"
  ],
  "summary": "Judgement dressed as fact."
 },
 "b": {
  "label": "Strong",
  "points": [
   "Behaviour described: cut forearm after an argument",
   "Per mother, and the patient quoted",
   "Relevant negatives recorded",
   "Dated, timed, signed"
  ],
  "summary": "Accurate, attributed, defensible."
 }
}
:::

### What the law asks you to record
The [[Mental Healthcare Act 2017 = the Indian law on the care and the rights of people with mental illness]] (MHCA) turns several of these habits into duties. You will meet each one again. For now, know that these must be written:

- **Capacity.** Could the person understand, weigh and decide about their treatment (section 4)?
- **Their wishes.** An [[advance directive = a paper in which a person says how they want, or do not want, to be treated if they become unable to decide]], and the [[nominated representative = the person chosen to support the patient and speak for them when needed]], where they exist.
- **Admission.** What type it was and why, such as independent (section 86) or supported (section 89).
- **Restraint**, if it was ever used: the reason, the time and the checks.

The patient has a right to **confidentiality**, that is privacy (section 23), and a right to **see their own basic medical records** (section 25). So write each line as if the patient will read it. The rights themselves are explained in [[the MHCA in detail -> ethics-law/2.1]].

### How long records are kept
Rules for doctors in India ask that the records of inpatients are kept for at least **three years** from the start of treatment. When a patient or an authorised person asks for medical records, they are to be given within **72 hours**. These rules are under revision, so check the current version, and follow your hospital if it keeps records longer.

The MHCA rules add their own limit. After a written request, a mental health establishment must give the basic medical records within **15 days**. If it does not, the person can go to the Mental Health Review Board.

Psychologists have the same duty in spirit. Their professional code asks for records that let care continue and that protect privacy.

:::recall
1. Name the five jobs of a case sheet. || Clinical care, communication, continuity, legal record, teaching and research.
2. Why must you attribute information? || So readers know who said it and can judge its reliability; it separates fact from opinion.
3. What is a relevant negative? Give an example. || An important feature that is absent, such as "no history of head injury, seizures or substance use".
4. Which MHCA section gives a patient the right to access their records? || Section 25.
:::

:::mcq
Q: Which entry follows good practice?
- "Patient is attention-seeking; hurt herself after an argument to make her family feel guilty."
- *"Patient injured herself superficially after an argument; says, 'I wanted the pain inside to stop.'"
- "Typical borderline. Has hurt herself again after an argument and will surely do it again soon."
- "Drama queen. Hurt herself a little after an argument, nothing to worry about this time."
> The second line describes the act and quotes her, so a reader can judge for themselves. "Attention-seeking" is an opinion about her motive. "Typical borderline" is a label with no evidence. "Drama queen" is an insult, and small injuries still need a full check of suicide risk.

Q: "If it is not written, it did not happen" mainly reflects the case sheet's role as a:
- Teaching tool
- *Legal record
- Research database
- Billing document
> Legal record is right, because in court the notes are the evidence of what care was given. A teaching tool is a real use of records, but this saying is not about training. A research database is also a real use, but not the point here. A billing document is not one of the five jobs.
:::

## 1.2 The headings at a glance [core][starting]
You know why we write. Now see the whole page before you write any part of it. Most Indian training centres use nearly the same headings in nearly the same order.

### Five questions behind every heading
A case sheet has about eighteen headings. They become easy once you see that they answer only five questions:

1. **Who is this, and why now?**
2. **What is the story of this illness?**
3. **What was life like before it?**
4. **What do I find today?**
5. **What does it mean, and what shall we do?**

The order has a reason. You cannot explain a problem before you have described it. You cannot plan before you have explained it. Tap each layer to see which headings live there.

:::widget layers
{
 "title": "The case sheet in five layers",
 "shape": "stack",
 "layers": [
  {
   "label": "1. Who and why",
   "detail": "Identification data, informants, chief complaints."
  },
  {
   "label": "2. The story",
   "detail": "History of present illness."
  },
  {
   "label": "3. The background",
   "detail": "Past, treatment, substance, family, personal history, premorbid personality."
  },
  {
   "label": "4. What you found today",
   "detail": "Physical examination and MSE."
  },
  {
   "label": "5. What it means and what to do",
   "detail": "Summary, formulation, differential and provisional diagnosis, investigations, management, risk."
  }
 ],
 "caption": "Eighteen headings collapse into five questions. If you forget a heading in an exam, ask which layer it belongs to."
}
:::

### The headings that tell the story
The first ten headings are the **history**, which means everything that was reported to you. Look at how they move from the illness out to the whole life.

| Heading | What goes in it |
|---|---|
| **1. Identification data** | Name or initials, age, sex, marital status, education, work, language, area, who sent them |
| **2. Informants** | Who gave information, and how far you can rely on it |
| **3. Chief complaints** | The main problems, in their words, each with its duration |
| **4. History of present illness (HPI)** | This illness, from the last time the person was well to today |
| **5. Past history** | Earlier mental and physical illness |

:::mnemonic The order of the history: "I Can Hear Past Family Personal Problems"
**I**dentification and informants, **C**hief complaints, **H**istory of present illness, **P**ast (and treatment and substance), **F**amily, **P**ersonal, **P**remorbid personality.
:::

### The headings that give the background
The next five complete the history. They ask what the person brought into this illness.

| Heading | What goes in it |
|---|---|
| **6. Treatment history** | Medicines with dose, duration, effect and side effects; other treatment; healers; allergies |
| **7. Substance use history** | Each substance: since when, how much, last use, harm |
| **8. Family history** | A family tree, illness in relatives, how the family lives together |
| **9. Personal history** | Birth, childhood, school, work, relationships |
| **10. Premorbid personality** | What the person was like before the illness |

[[Premorbid = before the illness began]] is a word you will see often.

### The headings for findings, meaning and plan
The last eight move from today's findings to action.

| Heading | What goes in it |
|---|---|
| **11. Physical examination** | The body: pulse, blood pressure, weight, any signs |
| **12. Mental status examination (MSE)** | What you saw and heard today |
| **13. Summary** | One short paragraph that pulls it together |
| **14. Formulation** | Why this person, why this problem, why now |

| Heading | What goes in it |
|---|---|
| **15. Differential and provisional diagnosis** | Possible diagnoses in order, with reasons |
| **16. Investigations** | Which tests, and why |
| **17. Management plan** | Help for the body, the mind and the person's life |
| **18. Risk assessment** | Danger to self, to others and from others, with a safety plan |

Risk is written last here, but it is **never thought about last**. Ask about danger in the first meeting, and act at once if you find it. [[How to ask about suicide -> suicide/0.4]] teaches the words.

### History or MSE?
This is the line that students cross most often. The history is a **film**: what was reported about the past. The [[MSE = the mental state examination, a careful description of a person's mind and behaviour during today's meeting]] is a **photograph**: what you see and hear today.

Mr R says, "I have felt sad for three months." That is history. During the interview he speaks softly, looks down and cries twice. That is MSE.

:::trap History versus MSE
The commonest error in student case sheets is putting history into the MSE ("has been sad for 3 months" written under mood). The MSE is a **snapshot of now**. What the patient tells you about the past goes in the history; what you observe and elicit today goes in the MSE.
:::

Sort these pieces into their headings.

:::widget sort
{
  "prompt": "Where does each piece of information belong in the case sheet?",
  "buckets": ["History of present illness", "Family history", "Personal history", "Premorbid personality", "Mental status examination"],
  "items": [
    { "text": "“Sleeps about 4 hours a night since the illness began”", "bucket": 0 },
    { "text": "Maternal aunt treated for schizophrenia", "bucket": 1 },
    { "text": "Walked late; repeated Class 3", "bucket": 2 },
    { "text": "Before the illness: sociable, disciplined, loved cricket", "bucket": 3 },
    { "text": "Today: talks rapidly, hard to interrupt", "bucket": 4, "why": "The MSE records only what you see and hear now." },
    { "text": "Started hearing voices after his father's death five months ago", "bucket": 0 },
    { "text": "Married at 22, arranged marriage, two children", "bucket": 2 }
  ]
}
:::

### If you forget a heading
In a clinic or an exam, a heading can slip your mind. Do not panic. Go back to the five questions and ask which one is still without an answer. Then the missing heading comes back.

Practise that here: put each item in its layer, not under its exact heading.

:::widget sort
{
 "prompt": "Which layer of the case sheet does each item belong to?",
 "buckets": [
  "Who and why",
  "The story (HPI)",
  "Background",
  "Found today",
  "Meaning and plan"
 ],
 "items": [
  {
   "text": "Informants and their reliability",
   "bucket": 0
  },
  {
   "text": "Sleep reduced for two months",
   "bucket": 1
  },
  {
   "text": "Paternal uncle treated for depression",
   "bucket": 2
  },
  {
   "text": "Flight of ideas during the interview",
   "bucket": 3
  },
  {
   "text": "5P formulation",
   "bucket": 4
  },
  {
   "text": "Chief complaints with durations",
   "bucket": 0
  },
  {
   "text": "Repeated Class 7",
   "bucket": 2
  },
  {
   "text": "Provisional diagnosis with ICD-11 code",
   "bucket": 4
  }
 ]
}
:::

### When the order changes
Different places add or move headings, and the five questions stay the same.

- **Children:** birth and development in detail, school reports, parenting.
- **Older adults:** daily abilities such as bathing, cooking and handling money, also falls and a full list of medicines.
- **Illness that keeps coming back:** a [[life chart = a line drawn through the years that shows each episode, its treatment and the events around it]].
- **Inpatients:** legal status, which means the type of admission under the MHCA.

On a computer, one risk is new. **Copying forward** yesterday's note also copies yesterday's mistakes. Write the story and the formulation fresh, in your own sentences.

:::recall
1. List the 18 sections of the case sheet in order. || Identification; informants; chief complaints; HPI; past; treatment; substance; family; personal; premorbid personality; physical exam; MSE; summary; formulation; differential and provisional diagnosis; investigations; management; risk.
2. What separates the history from the MSE? || History is what was reported about the past; the MSE is what you observe and elicit now.
:::

:::mcq
Q: A patient's statement that he has felt hopeless for four months belongs in:
- The MSE under mood
- *The history of present illness
- Premorbid personality
- Family history, at the start
> He is telling you about the past four months, so it goes in the history of present illness. The MSE under mood holds what he says and shows today. Premorbid personality is about the time before the illness. Family history is about relatives.

Q: Information about a patient's school performance belongs in:
- HPI, first lines
- *Personal history
- MSE, cognition
- Formulation
> School belongs to the life story, which is personal history. The HPI covers only this illness. The MSE covers only today. The formulation explains facts and is not the place where they are first written.
:::

## 1.3 From patient's words to clinical language [core][starting]
Section by section, you will now fill those headings. First you need one skill that all of them use: turning everyday words into clinical words without losing the person.

### Keep their words, add yours
Nobody walks into an OPD and says "I have anhedonia". People say "my mind is not working", "gas goes up to my head", or "someone is doing jaadu-tona (black magic) on me".

You need both languages. **The patient's words** show what the experience is like and let the next reader check your thinking. **The clinical word** lets every clinician understand quickly and links the problem to treatment that works. So keep the first and add the second. Never replace one with the other.

### Quote, clarify, name
Three steps keep you safe:

1. **Quote.** Write the patient's words, with a translation.
2. **Clarify.** Ask until you know what they mean. Write what you found.
3. **Name.** Add the clinical term, only if it fits.

The middle step is the one people skip. Mrs Kaur says someone is "saying something" in her ear. Is it a voice, or a sound? Follow the three steps below and see where they lead.

:::widget flow
{
 "title": "Quote, clarify, name",
 "layout": "chain",
 "nodes": [
  {
   "id": "q",
   "label": "Quote",
   "detail": "\"Koi mere kaan mein kuch keh raha hai\" (someone is saying something in my ear)."
  },
  {
   "id": "c",
   "label": "Clarify",
   "detail": "Voice or sound? Inside or outside the head? When? What does it say? How real?"
  },
  {
   "id": "n",
   "label": "Name",
   "detail": "Only now add the term that fits: here, tinnitus, not a hallucination."
  }
 ],
 "edgeLabels": {
  "q>c": "ask",
  "c>n": "only if it fits"
 },
 "caption": "Skipping the middle box is how a ringing ear becomes a schizophrenia diagnosis."
}
:::

### Everyday words and their clinical names
Read each row from left to right, as the conversation would go. The clinical words come only in the last column.

{rows}
| Patient says | You clarify | Clinical description |
|---|---|---|
| "I can't sleep" | Falls asleep at 11 pm, wakes at 3 am, cannot sleep again | [[Early morning awakening]], also called terminal insomnia |
| "Dimaag kaam nahi karta" (my mind doesn't work) | Cannot follow a page; forgets why he entered a room | Poor concentration and attention; complaints about memory |
| "Ghabrahat hoti hai" (I get panicky) | Sudden racing heart and fear of dying, at its worst within minutes | [[Panic attacks = sudden waves of strong fear with body signs, which peak within minutes]] |
| "I keep checking" | Checks the gas knob 20 times, knows it is too much, cannot stop | [[Compulsions = acts a person feels driven to repeat, often to calm a fear]], with insight |

Notice what the middle column adds. "I can't sleep" could be three different sleep problems. The clock time tells you which.

### Harder experiences to put in words
Some experiences are strange to the person too, so go slowly.

{rows}
| Patient says | You clarify | Clinical description |
|---|---|---|
| "Voices talk about me" | Hears two men discussing her when she is alone | Third-person auditory [[hallucinations = seeing, hearing or feeling something that is not there, as if it were real]] |
| "My thoughts are not my own" | Feels that a neighbour puts thoughts into her head | [[Thought insertion = the experience that someone else is putting thoughts into one's mind]] |
| "Kamzori, dhaat jaata hai" (weakness, semen passes) | Worried that he loses semen in urine; tired and weak | Dhat syndrome: worry about semen loss, with tiredness |

The full family of these terms is in [[how thoughts can be disturbed -> interview-mse/2.4b]]. Practise a few more here.

:::widget sort
{
  "prompt": "Which clinical term fits each clarified description?",
  "buckets": ["Thought broadcasting", "Initial insomnia", "Anhedonia", "Delusion of persecution", "Visual hallucination"],
  "items": [
    { "text": "“Everyone on the bus can hear my thoughts as I think them.”", "bucket": 0 },
    { "text": "Lies awake for two hours every night before falling asleep", "bucket": 1 },
    { "text": "No longer enjoys music, food or meeting friends, though she used to", "bucket": 2 },
    { "text": "Firmly believes the neighbours are poisoning his water, despite tests showing it is clean", "bucket": 3 },
    { "text": "Sees small men running along the ward wall at night when no one is there", "bucket": 4 }
  ]
}
:::

### Show the evidence behind a label
A label alone asks the reader to trust you. A description lets the reader check.

:::trap Labels without evidence
"Patient is delusional" tells the reader nothing they can check. Write **what** the belief is, **how firmly** it is held, **what evidence** the patient gives, and **how it affects** behaviour. Then the reader can agree or disagree with the label.
:::

So for a fixed false belief, called a [[delusion = a firm false belief that does not change with evidence and does not fit the person's culture]], write it like this: "Believes his neighbours are poisoning the water. Fully certain. Says the water tastes bitter. A test was normal, but he says the laboratory was paid. Drinks only sealed bottles." Now the word "delusion" has earned its place.

### Name too early, and harm follows
A wrong word can follow a person for years, because later readers copy it. Use Mrs Kaur's case to feel how this happens. You have heard one sentence and have asked nothing yet.

:::widget decide
{
  "scene": "Mrs Kaur, 50, in Ludhiana, says: 'Mere sir pe bhaar rehta hai, aur kabhi kabhi lagta hai koi mere kaan mein kuch keh raha hai' (there is a weight on my head, and sometimes I feel someone is saying something in my ear). You have not yet asked anything further.",
  "ask": "What should you write at this stage?",
  "choices": [
    { "label": "“Auditory hallucinations, likely schizophrenia.”", "verdict": "harm", "outcome": "On clarifying later, she meant ringing in her ears (tinnitus) and a feeling of tension. The early label follows her for years.", "why": "Never label before clarifying. A misheard symptom becomes a misdiagnosis." },
    { "label": "Quote her words with translation, then clarify: is it a voice or a sound, inside or outside the head, when, what it says, how real it seems; record what you find", "verdict": "best", "outcome": "She describes a buzzing sound in both ears, worse at night, with heaviness of the head when worried. The record reads: 'Tinnitus and tension-type headache; no hallucinations'.", "why": "Quote, clarify, then name is the safe method." },
    { "label": "Leave it out as unclear", "verdict": "ok", "outcome": "A possibly important symptom is lost.", "why": "Record it with your uncertainty and plan to clarify." }
  ]
}
:::

### Ask how they explain it
Everyone has a theory about their own illness. It may be stress, gas, a planet, a spirit, or "my brain chemicals". This is the [[explanatory model = the patient's own idea of what the problem is, what caused it and what will help]]. Record it without argument, because it predicts which treatment the person will accept.

Useful questions:

- What do you call this problem?
- What do you think caused it, and why did it start now?
- What does it do to you?
- What are you most afraid of?
- What treatment do you hope for?

Also write **which language** you used, and whether someone interpreted. A symptom heard through a brother's translation is less certain than one heard directly. [[Culture and language in the interview -> interview-mse/2.12]] goes further.

:::recall
1. What are the three steps for writing symptoms? || Quote the patient's words, clarify what they mean, then name the clinical term if it fits.
2. Why should you never write only a label like "delusional"? || The reader cannot check it; describe the belief, conviction, evidence and impact.
3. What does "explanatory model" mean? || The patient's own understanding of what the problem is, its cause, and what treatment they expect.
:::

:::mcq
Q: A patient says "my mind is blank". The best next step before writing a clinical term is to:
- Write "thought block", since that is the usual term for a mind that stops suddenly
- Write "dementia", since a blank mind usually means that the memory is failing him
- *Clarify what he means: sudden stopping of thoughts, poor concentration, or emptiness of feeling
- Ignore it, since many people say this when they are tired and it rarely has meaning
> Clarify first, because "blank" can mean three different things. "Thought block" is a sudden stop in the flow of thought, and you do not know that yet. "Dementia" is a diagnosis made from a single phrase. To ignore it may lose an important symptom.
:::

## 1.4 Identification, informants and chief complaints [core][starting]
Now you can start the page. The first three headings answer the first question: who is this, who is telling me, and what brought them today?

### Identification data: who is this?
Write it as **one compact paragraph**. Each item earns its place, because it changes what you think of or what you can offer.

- **Age and sex** change which illnesses are likely. Hearing voices for the first time at 20 and at 65 have different usual causes.
- **Marital status, religion, education and work** show the person's world and who can help.
- **Socioeconomic status** shows what care they can afford and what strains they live with.
- **Area and language** show how far they travel and how best to talk.
- **Referral source** means who sent them.

:::example A compact identification paragraph
Ms P, 26, female, unmarried, Hindu, BCom graduate, works as an accounts assistant, lower-middle socioeconomic status (modified Kuppuswamy), from an urban area of Surat, Gujarati and Hindi speaking; brought by her parents to the psychiatry emergency on referral from a general practitioner.
:::

### Why note who sent them?
This small line is easy to skip. Think of an answer before you open it.

:::widget reveal
{
 "prompt": "Why does the case sheet record who referred the patient?",
 "answer": "The referral source tells you who is worried and why now. A patient brought by police, sent by an employer, referred by a GP or self-referred will have different concerns, expectations and levels of insight, and it often hints at risk (for example police involvement)."
}
:::

### Measuring social and economic position
"Poor" and "middle class" mean different things to different writers. So many Indian centres use the [[Kuppuswamy scale = an Indian scale that rates a family's social and economic level]]. It adds up points for three things about the family: the **education** and the **occupation** of its head, and the **monthly income** of the family.

It was made for towns and cities. For villages, some centres use the BG Prasad scale, which looks at income per person. Prices rise every year, so the income steps are updated. Use the latest table and write which one you used.

### Informants: who is telling the story?
An [[informant = a person, often a relative, who gives information about the patient]] tells you what the patient cannot or will not say. For each one, write their relationship and age, how long and how closely they know the patient, and two judgements:

- **Reliable:** you have no reason to doubt the account. It is consistent, and the person has no obvious motive to bend it.
- **Adequate:** they had enough contact to know. They live with the patient or see them often.

These are **two separate questions**. An honest sister in another country is reliable, but she did not see last week. The tree shows how each answer changes the way you use the account.

:::widget flow
{
 "title": "Judging an informant",
 "layout": "tree",
 "nodes": [
  {
   "id": "r",
   "label": "Each informant"
  },
  {
   "id": "rel",
   "label": "Reliable?",
   "parent": "r",
   "detail": "Consistent, no obvious motive to distort, not hostile, not unwell themselves."
  },
  {
   "id": "ad",
   "label": "Adequate?",
   "parent": "r",
   "detail": "Enough contact to know: lives with the patient, sees them often, knows them over years."
  },
  {
   "id": "rel1",
   "label": "Yes: weigh their account highly",
   "parent": "rel"
  },
  {
   "id": "rel2",
   "label": "Doubtful: record why and seek others",
   "parent": "rel",
   "detail": "For example a property dispute or a hostile relationship."
  },
  {
   "id": "ad1",
   "label": "Yes: use for recent events",
   "parent": "ad"
  },
  {
   "id": "ad2",
   "label": "No: use for distant history only",
   "parent": "ad",
   "detail": "A brother in another city may know childhood well but not last week."
  }
 ],
 "caption": "Write both judgements, with the reason, for every informant."
}
:::

### Judge five informants
Ask both questions about each person. Is there a reason to doubt them? Did they see enough?

:::widget sort
{
 "prompt": "Judge each informant.",
 "buckets": [
  "Reliable and adequate",
  "Reliable, not adequate",
  "Reliability in doubt"
 ],
 "items": [
  {
   "text": "Mother who lives with the patient and gives a consistent account",
   "bucket": 0
  },
  {
   "text": "A sister in another country who phones monthly",
   "bucket": 1
  },
  {
   "text": "A brother in a property dispute with the patient who says she is 'mad'",
   "bucket": 2,
   "why": "A conflict of interest is a reason to weigh the account carefully and seek others."
  },
  {
   "text": "A close friend who shares a room at the hostel",
   "bucket": 0
  },
  {
   "text": "A neighbour who met the patient twice",
   "bucket": 1
  }
 ]
}
:::

"Reliable" is a judgement about the information. It is not a judgement about anyone's character. If two people disagree, write **both** versions and who gave each.

:::example Writing an informant line
"Informants: (1) the patient: reliable but inadequate, as she lacks insight into recent behaviour; (2) mother, 52, homemaker, lives with the patient: reliable and adequate; (3) elder brother, 30, lives in Mumbai, visits monthly: reliable but inadequate for recent events."
:::

Sometimes the patient is alone, for example a person who lives on the street. Write that no informant was available, and plan how to find one. If someone was brought against their wish, write who brought them and what that person said. It becomes part of the legal reason for any admission.

### Chief complaints: what brought them today?
The [[chief complaints = the few main problems that brought the person, in their own words, each with how long it has lasted]] are the headline of the case sheet.

- Write each as a **short phrase with its duration**.
- Put them in **time order**: the one that began first comes first.
- Use the **patient's words**, with a translation.
- Write the **informant's** complaints separately if they differ.
- Keep to about three to six. The detail goes in the HPI.

Do not write a diagnosis here. "Paranoid schizophrenia for 2 months" is your idea. "Says people at the office are plotting against him, 2 months" is the complaint.

### Turn a messy story into three lines
People never speak in time order. In this example, find how long each problem has lasted, then line them up from longest to shortest.

:::widget worked
{
  "title": "Writing chief complaints from a messy interview",
  "steps": [
    { "q": "Mr R's wife says: 'For about 6 months he hasn't slept properly. For 2 months he says people at the office are plotting against him. For the last 10 days he hasn't gone to work and keeps the windows shut.' Mr R says, 'Nothing is wrong with me, they are trying to finish me.' How do you order the informant's complaints?", "a": "By onset: (1) decreased sleep, 6 months; (2) suspiciousness that colleagues are plotting against him, 2 months; (3) not going to work and keeping windows shut, 10 days." },
    { "q": "How do you record the patient's complaint?", "a": "Patient: “Nothing is wrong with me, they are trying to finish me.” (Denies illness; reports that colleagues are trying to harm him.)" },
    { "q": "What will you NOT put in chief complaints?", "a": "Interpretation (“paranoid schizophrenia”), lengthy detail, or MSE findings. Those belong elsewhere." }
  ],
  "yourTurn": [
    { "q": "Mrs D, 35, says: 'Bahut ghabrahat hoti hai' (I feel very panicky) for 1 year; 'Dil ki dhadkan tez' (heart races) episodes for 4 months; and since 1 month she 'cannot go to the market alone'. Write the chief complaints.", "a": "(1) “Bahut ghabrahat hoti hai” (feels very anxious and panicky), 1 year. (2) Episodes of racing heart, 4 months. (3) Unable to go to the market alone, 1 month." }
  ]
}
:::

Did you see that Mr R says nothing is wrong? You still write it. The gap between his account and his wife's is important information. You will use it when you describe [[insight, a person's understanding of their own illness -> interview-mse/2.7]].

:::recall
1. What does each item of identification data tell you? || Age and sex shape likely diagnoses; social items give context and resources; SES affects access; area and language affect support and communication; referral source tells you who is worried and why now.
2. Define reliable and adequate informants. || Reliable: no reason to doubt honesty or accuracy. Adequate: enough contact to know the facts.
3. How should chief complaints be ordered? || Chronologically by onset, each with its duration.
:::

:::mcq
Q: A brother who lives in another city and phones once a month is best described as an informant who is:
- Reliable and adequate for the whole of the illness
- *Possibly reliable but inadequate for recent events
- Unreliable and inadequate for any part of the history
- Not worth recording, as he lives in another city
> He is honest as far as you know, but a monthly call cannot show him last week, so he is possibly reliable but inadequate for recent events. Reliable and adequate would need close contact. Unreliable and inadequate assumes a dishonesty you have no reason to suspect. Not worth recording is wrong, because he may know the childhood well.

Q: Chief complaints should be written:
- In alphabetical order, so that they are easy to find
- In order of severity only, with the worst one first
- *In chronological order of onset, with durations
- As diagnoses, with the likely code next to each one
> Chronological order of onset, with durations, lets the reader see how the illness grew. Alphabetical order says nothing about the illness. In order of severity only, the start of the story is lost. As diagnoses, they would be your opinion and not the complaint.
:::

## 1.5 Level check · Starting [core][starting]
Score 80% or more to open the Beginner level.

:::mcq
Q: The main purpose of the case sheet is to:
- Fill hospital forms, so that the admission, the bed and the bill can be approved without any delay
- *Record the patient's story, findings, understanding and plan clearly for care, communication and legal purposes
- Impress examiners, who judge a trainee by the length and the neatness of the written case
- Replace the interview, so that the next clinician does not need to speak with the patient again
> The main purpose is a clear record of story, findings, understanding and plan. To fill hospital forms is office work. To impress examiners helps nobody at 2 am. It cannot replace the interview, because it is made from the interview.

Q: Writing "per mother" after a statement is an example of:
- A relevant negative
- *Attribution
- Formulation
- Chief complaint
> "Per mother" says who gave the information, which is attribution. A relevant negative is an important absent feature. Formulation explains why the problem arose. A chief complaint is a main problem with its duration.

Q: Which is a relevant negative?
- "Patient is sad on most days of the week"
- *"No history of head injury or seizures"
- "Mother is supportive and visits often"
- "Sleeps 4 hours and wakes up tired"
> "No history of head injury or seizures" names something important that is absent. "Patient is sad" is a finding that is present. "Mother is supportive" is a strength. "Sleeps 4 hours" is a symptom that is present.

Q: "Has been hearing voices for two months" belongs in the:
- MSE, under perception
- *History of present illness
- Premorbid personality
- Identification data
> Two months of voices is a reported past experience, so it goes in the history of present illness. The MSE is for what happens today. Premorbid personality is before the illness. Identification data is only who the person is.

Q: "Talks rapidly and is difficult to interrupt during the interview" belongs in the:
- HPI
- Personal history
- *MSE
- Family history
> You observed it in the interview, so it is MSE. The HPI is what was reported. Personal history is the life story. Family history is about relatives.

Q: The best way to record a key complaint is:
- Only the clinical term, so that every doctor reads it the same way
- *The patient's own words in quotes, with translation and clarification
- The informant's opinion only, since the patient may not be reliable
- Leave it out if unclear, and come back to it at the next visit
> The patient's own words, with translation and clarification, can be checked by any reader. Only the clinical term hides the evidence. The informant's opinion only leaves out the patient. To leave it out if unclear may lose an important symptom.

Q: Which section contains birth, milestones and schooling?
- Past history
- *Personal history
- Family history
- Premorbid personality
> Birth, milestones and school are the life story, so personal history. Past history is about earlier illness. Family history is about relatives. Premorbid personality is about the kind of person they were.

Q: The modified Kuppuswamy scale measures:
- Intelligence
- *Socioeconomic status
- Depression
- Informant reliability
> The Kuppuswamy scale rates socioeconomic status from education, occupation and income. Intelligence needs an IQ test. Depression needs a mood scale. Informant reliability is your own judgement and has no scale here.

Q: An informant who lives with the patient and sees them daily is:
- Reliable by definition
- *Adequate
- Inadequate
- Irrelevant
> Daily contact makes the informant adequate. Reliable by definition is wrong, because a person who sees everything may still have a reason to bend the story. Inadequate would mean too little contact. Irrelevant is wrong, because this is your best witness of recent events.

Q: A judgemental entry such as "attention-seeking" is harmful mainly because:
- It is too long to be read quickly in an emergency
- *It becomes a 'fact' that biases future care and damages trust
- It is in English, which the family may not be able to read
- It is a relevant negative placed under the wrong heading
> A judgement in the record is read as a 'fact' by the next clinician, and it hurts trust. That it is too long is not the problem. That it is in English is not the problem either. It is not a relevant negative, because it does not name an absent feature.

Q: The order of the history after identification is:
- Family, personal, chief complaints, HPI, premorbid
- *Chief complaints, HPI, past, family, personal, premorbid
- MSE, HPI, family, personal, chief complaints
- Formulation, diagnosis, history, then the MSE
> Complaints come first, then this illness, then the background: past, family, personal, premorbid. The order that starts with family puts background before the problem. The order that starts with MSE puts today before the story. The order that starts with formulation explains before it describes.

Q: A patient says "people are against me". Before writing "persecutory delusion", you should:
- Write it immediately, before he changes his account
- *Clarify the belief, its conviction, evidence and effect
- Ask the family to decide whether it is a delusion
- Start medicine first and see if the belief fades
> Clarify the belief, how sure he is, his evidence and its effect, because people may truly be against him. To write it immediately is a label without evidence. To ask the family to decide gives away your own task. To start medicine comes long after you know what the belief is.

Q: The explanatory model is:
- The doctor's diagnosis, explained to the patient in plain words
- *The patient's own understanding of the illness and its cause
- A statistical model of how likely the illness is to come back
- The MSE, written out in full sentences for the family to read
> It is the patient's own understanding of the illness and its cause. The doctor's diagnosis is the clinician's view. A statistical model is about numbers. The MSE is what you observe today.

Q: Every entry in the record should be:
- Unsigned to protect the clinician if a complaint is made
- *Dated, timed and signed with name and designation
- Written in pencil so that mistakes can be corrected
- Kept on a personal phone so that it is always at hand
> Date, time, signature, name and designation show who is responsible for the entry. An unsigned entry protects nobody. Pencil can be rubbed out. A personal phone is not a safe place for patient information.

Q: Which law gives patients the right to confidentiality of their mental health information?
- Rights of Persons with Disabilities Act 2016
- *Mental Healthcare Act 2017
- Narcotic Drugs Act 1985
- Child protection law (POCSO) 2012
> The Mental Healthcare Act 2017 gives this right in section 23. The Rights of Persons with Disabilities Act 2016 is about disability. The Narcotic Drugs Act 1985 is about drugs such as opium. The POCSO Act 2012 protects children from sexual offences.
:::

# Part II · Beginner: writing each part well

## 2.1 The history of present illness [core][beginner]
The chief complaints gave you the headline. The **history of present illness** (HPI) tells the story behind it. It is the longest part you will write, and the diagnosis rests on it more than on anything else.

### The question the HPI answers
The HPI answers one question: **what happened, in what order, and how did it change this person's life?**

:::analogy A film, not a photograph
The MSE is a photograph of today. The HPI is the film that led to it: scene by scene, in order, with what each scene did to the character.
:::

It is written as connected sentences, because an illness is a chain. The robbery came first, then the worry, then the lost sleep, then the lost work. A list cuts that chain into loose pieces.

:::trap Do not write a list
An HPI that reads "1. Low mood. 2. Poor sleep. 3. Poor appetite." is a list, not a history. Write connected prose that shows the sequence, the links, and how the illness developed.
:::

Tap through the shape of an HPI once. The parts below take it step by step.

:::widget flow
{
 "title": "The shape of an HPI",
 "layout": "chain",
 "nodes": [
  {
   "id": "w",
   "label": "Last well",
   "detail": "\"Apparently well until about six months ago.\""
  },
  {
   "id": "o",
   "label": "Onset and precipitant",
   "detail": "Abrupt, acute, subacute or insidious; temporally associated with an event."
  },
  {
   "id": "s",
   "label": "Symptoms in order",
   "detail": "Each with frequency, severity and how it changed."
  },
  {
   "id": "b",
   "label": "Biological functions",
   "detail": "Sleep, appetite, weight, energy, libido, menstruation."
  },
  {
   "id": "n",
   "label": "Relevant negatives",
   "detail": "Past highs, psychosis, substances, medical illness: asked, not assumed."
  },
  {
   "id": "r",
   "label": "Risk and impact",
   "detail": "Harm to self or others; work, family, self-care."
  },
  {
   "id": "h",
   "label": "Help sought",
   "detail": "Doctors, medicines, healers, temples, and their effect."
  }
 ]
}
:::

### Start from the last time they were well
Ask, "When were you last completely all right?" Then write: "The patient was apparently well until about six months ago." This fixes the starting point. "Apparently" is honest, because you were not there.

Next, say how it began. This is the **onset**:

- **Abrupt:** within hours to a day or two.
- **Acute:** within days to about two weeks.
- **Subacute:** over some weeks.
- **[[Insidious = beginning so slowly that nobody can name the day]]:** over months.

Different books draw these lines at slightly different places. So write the real time as well: "insidious, over about four months". Speed is a clue. Confusion that comes on within hours makes you look for a [[physical cause such as delirium -> neurocognitive/1.2]].

### Write triggers as "around the same time"
Something often happened just before. This is a [[precipitant = an event just before the illness that may have helped to start it]], such as a death, an exam or a childbirth.

Write it as a link **in time**, not as a cause: "The illness began about two weeks after a robbery at his shop", or "temporally associated with a robbery". Do not write "caused by". You do not know yet, and families often join two events only because they came close together. Sometimes the illness even came first: a man lost his job **because** he was already unwell.

Your ideas about cause have their own place later, in [[the formulation -> case-sheet/3.1]].

### Tell the symptoms in order
Now tell each symptom in the order it appeared: how often, how strong, and whether it is growing or fading. Say what the overall **course** has been:

- **continuous**, or **episodic**, which means it comes and goes with well periods between
- getting worse (**progressive**), staying the same (**static**), or improving

See how it reads: "At first he felt tense and slept poorly. Over the last two months he began to wake at 4 am, lost interest in his work and lost about 6 kg." The reader can see the illness growing.

Put Mr S's story in the order you would write it.

:::widget timeline
{
 "prompt": "Put Mr S's story in the order you would write his HPI.",
 "events": [
  {
   "label": "Apparently well until about five months ago"
  },
  {
   "label": "Robbery at his shop"
  },
  {
   "label": "Tense, sleeping poorly"
  },
  {
   "label": "Early morning waking, loss of interest, weight loss"
  },
  {
   "label": "Ideas of being a burden"
  },
  {
   "label": "Says the family would be better off without him"
  },
  {
   "label": "Stops opening the shop; brought for help"
  }
 ],
 "why": "An HPI is a story in time order, from the last well point to today."
}
:::

### Body rhythms and daily life
Two things show how deep an illness goes.

**Biological functions** are the body's daily rhythms: sleep, appetite, weight, energy, sexual desire, periods, bowels and bladder. Write numbers where you can: "sleeps 4 hours, used to sleep 7". Mood disorders often disturb them, and they are easy to compare at the next visit.

**Impact** is what the illness has taken from the person's life. Ask about work, study, family roles, friends and self-care such as bathing. "Has not opened the shop for 15 days" tells the reader more than "poor functioning".

Then write the **help already sought**: doctors, medicines, healers, temples or dargahs, and what each one changed. Many people try several doors before a mental health clinic. Record it without blame. It explains the delay.

### Always ask about danger
Risk belongs in every HPI, even when nobody mentions it. Ask about three directions: harm to **self**, harm to **others**, and harm **from others**, such as violence at home.

Asking about suicide does not put the idea into someone's head. Ask in plain words, starting gently. "Do you sometimes feel life is not worth living?" Then, "Have you thought of ending your life?" [[The full set of questions -> suicide/2.1]] is worth learning by heart.

:::safety If the answer is yes
Do not leave the person alone. Tell your senior now, not at the end of the clinic. Ask about any plan, whether they could carry it out, and what has stopped them so far. Write their exact words, the time, and whom you told.
:::

### Write what is not there
A clean HPI also says what is **absent**. Choose the negatives that would change the diagnosis.

In someone with low mood, ask about four things: past high moods, psychotic symptoms, alcohol or drugs, and physical illness. Then write: "No history of elevated mood, hearing voices, substance use or thyroid illness."

A negative counts **only if you asked**. The one most often missed is a past high mood. Many people remember it simply as "a good time". So ask the patient **and** someone at home.

:::widget decide
{
  "scene": "Ms G, 28, in Bengaluru, is brought with three months of low mood. In your HPI you have written every depressive symptom carefully. You have not asked about past periods of high mood, and her mother is waiting outside.",
  "ask": "What is the most important missing step before closing the HPI?",
  "choices": [
    { "label": "Nothing; the depression is well documented", "verdict": "harm", "outcome": "She is started on an antidepressant and becomes manic within a month. A past hypomanic episode had been missed.", "why": "In any depression, a history of past elevated mood must be asked of the patient and an informant, because bipolar depression is treated differently." },
    { "label": "Ask her and her mother about any past periods of unusually high mood, energy, reduced need for sleep or overspending, and record the answer as a positive finding or a relevant negative", "verdict": "best", "outcome": "Her mother describes a week last year when she slept two hours a night and spent her savings. The diagnosis becomes bipolar II disorder and the plan changes.", "why": "Relevant negatives are only negative after you have asked. Informants catch hypomania that patients often recall as 'feeling good'." },
    { "label": "Ask about her childhood instead", "verdict": "ok", "outcome": "Useful later, but the bipolar question was more urgent.", "why": "Personal history matters, but differential-shaping negatives come first." }
  ]
}
:::

### Draw a life chart when illness comes back
Some illnesses return again and again. Words become hard to follow, so draw a line. Time runs from left to right. The line goes up for high mood and down for low mood. Mark treatments and life events along it.

Patterns then show themselves: a low every winter, an episode after each childbirth, a high soon after an antidepressant was started. Ms G's mother helped to draw this one. Read it from left to right.

:::widget moodline
{
 "prompt": "Ms G's mother helped you draw a life chart of her mood over five years (0 is her usual self). What does it show?",
 "series": [
  0,
  -0.5,
  -2.4,
  -2.6,
  -1.2,
  0,
  1.8,
  2.1,
  0.5,
  0,
  -0.3,
  -2.5,
  -2.7
 ],
 "labels": [
  "Year 1",
  "Year 2",
  "Year 3",
  "Year 4",
  "Year 5"
 ],
 "options": [
  "Recurrent depression only",
  "Depressions with a hypomanic period in between",
  "Steady low mood throughout",
  "Ordinary ups and downs"
 ],
 "answer": 1,
 "why": "Two depressive episodes reach the major depression zone, with a period in the hypomania band between them that Ms G recalled only as 'feeling good'. A life chart from an informant can change the diagnosis to bipolar II and change treatment."
}
:::

This is why the highs matter so much: [[bipolar disorder is treated differently from depression -> bipolar/1.1]].

:::deeper What to add in a first psychosis
Record when the first clear psychotic symptom appeared and when treatment began. The time between them is the duration of untreated psychosis. A longer gap goes with a somewhat poorer outcome on average, though the two can be linked for more than one reason.

Record also the earlier months, when the person was changing but not yet clearly psychotic: pulling away from friends, falling marks, odd ideas, poor sleep. This early phase is called the prodrome. Families often noticed it, so ask them, "When did you first feel that something was different?"
:::

### Build an HPI from rough notes
Your notes will be messy. The work is to put them in order: last well, onset and event, symptoms, risk, impact, negatives, help. Try each step yourself before you open it.

:::widget worked
{
  "title": "Building an HPI from interview notes",
  "steps": [
    { "q": "Notes: Mr S, 34, Kanpur. Wife says he was fine until Diwali (about five months ago). His shop was robbed in October. Since then he's been 'tense', sleeping badly. For about two months he wakes at 4 am, has lost interest, eats little, lost 6 kg. For about one month he says 'I am a burden', and 10 days ago he said 'maybe the family is better off without me'. No high moods ever. Drinks occasionally at weddings. Took a tonic from a local doctor, no benefit. Missed the shop for 15 days. Write the opening and onset.", "a": "The patient was apparently well until about five months ago. The illness began insidiously, temporally associated with a robbery at his shop." },
    { "q": "Write the course and the symptoms in order.", "a": "Initially he felt tense and slept poorly. Over the last two months he developed early morning awakening (about 4 am), loss of interest in his work and family, reduced appetite with a weight loss of about 6 kg. For about a month he has expressed ideas of being a burden. The course has been gradually progressive." },
    { "q": "Write the risk, impact, negatives and help-seeking.", "a": "Ten days ago he told his wife the family would be 'better off without me' (passive death wish; details of plan and intent in the risk section). He has not opened his shop for 15 days. No history of elevated mood, psychotic symptoms, or regular substance use (drinks only socially). No medical illness reported. He took a tonic from a local practitioner without benefit." }
  ],
  "yourTurn": [
    { "q": "Notes for Ms T, 19, Kolkata: fine until her first-year exams four months ago; since then washes hands for 2 hours a day 'to remove germs', knows it is excessive; avoids touching doorknobs; marks have fallen; no low mood till last month, now feels sad and hopeless about 'never being normal'; sleep and appetite normal; no voices; mother took her to a priest, no benefit. Write a short HPI.", "a": "The patient was apparently well until about four months ago, when, temporally associated with first-year examinations, she developed insidious-onset, progressive excessive handwashing (about two hours a day) driven by fears of contamination, recognised by her as excessive, with avoidance of touching doorknobs. Academic performance has declined. For about a month she has felt sad and hopeless about recovery. Sleep and appetite are unchanged. No psychotic symptoms. Help sought from a priest without benefit." }
  ]
}
:::

:::recall
1. List ten elements of a complete HPI. || Last well, onset, precipitants, course, symptoms in order, biological functions, negatives, risk, impact, help sought.
2. How should precipitating events be written? || As temporal associations, not definite causes.
3. Which relevant negative must always be checked in depression? || Past periods of elevated mood (hypomania or mania), asked of the patient and an informant.
4. What is a life chart? || A timeline of episodes with treatments, events and functioning, for recurrent illness.
:::

:::mcq
Q: "The patient was apparently well until eight months ago" establishes:
- The precipitant, the event that set off the illness
- *The last time well, the starting point of the HPI
- The diagnosis, since eight months is long enough
- The premorbid personality, described as healthy
> "Apparently well until" marks the last time well, where the story starts. The precipitant is an event near the onset. The diagnosis comes much later. The premorbid personality describes what kind of person they were.

Q: Onset that develops gradually over months is called:
- Abrupt in type
- Acute in type
- *Insidious
- Episodic in type
> Insidious means slow, over months. Abrupt means within hours to a day or two. Acute means within days to about two weeks. Episodic describes a course that comes and goes, not an onset.
:::

## 2.2 Past, treatment and substance history [core][beginner]
The HPI told you about this illness. Now look back: has this happened before, what has been tried, and what else goes into this body?

### Past mental illness
For each earlier episode, write when it was, what the symptoms were, and what diagnosis was given. Then write the treatment, how long it lasted, how well it worked, and whether the person was admitted.

Then ask the question that students forget: **how well were they in between?** This is [[inter-episode functioning = how well a person lives and works between two episodes of illness]]. Two men have each had three episodes. One went back to his job each time. The other never worked again. The same count of episodes means two different illnesses and two different plans.

Record past self-harm and suicide attempts here too, with dates. A past attempt is one of the strongest [[signs of higher risk later -> suicide/1.2]].

### Past physical illness
The body and the mind share one person, so a physical illness matters in three ways:

- It can **look like** a mental illness. An underactive thyroid can look like depression. Epilepsy or a head injury can change behaviour.
- It can **limit treatment**. Heart disease changes which medicine is safe. Kidney and liver disease change the dose.
- Its **medicines** can affect the mind. Steroids and some tuberculosis medicines can do this.

Always ask about thyroid disease, diabetes, blood pressure, epilepsy, head injury, HIV, tuberculosis, heart, liver and kidney disease. Ask women about pregnancy and breastfeeding, because both change what can be given safely.

### Every past medicine, six facts
"Tried some tablets, no use" helps nobody. For each medicine write six facts. Each one answers a question for the next prescriber.

| Write | It answers |
|---|---|
| **Name and dose** | Was the dose high enough? |
| **Duration** | Was it taken long enough? |
| **Response** | Did it help fully, partly or not at all? |
| **Side effects** | What should we avoid next time? |
| **Adherence** | Was it really taken? |
| **Reason stopped** | Side effects, cost, felt better, or advice? |

[[Adherence = how closely a person takes the treatment as it was agreed]] is best asked without blame: "Many people miss some doses. How many did you miss last week?"

### Did the medicine fail, or was it never tried?
A medicine can only fail if it had a fair chance. That is an [[adequate trial = a treatment taken at a proper dose, for long enough, and regularly]]. It needs all three: **dose, duration and adherence**. Open each branch.

:::widget flow
{
 "title": "Was that a real trial of the medicine?",
 "layout": "tree",
 "nodes": [
  {
   "id": "t",
   "label": "A past medicine 'did not work'"
  },
  {
   "id": "d",
   "label": "Adequate dose?",
   "parent": "t",
   "detail": "Was it raised to a therapeutic dose, not left at the starting dose?"
  },
  {
   "id": "u",
   "label": "Adequate duration?",
   "parent": "t",
   "detail": "Long enough at that dose to judge."
  },
  {
   "id": "a",
   "label": "Taken regularly?",
   "parent": "t",
   "detail": "Ask, check pill counts, ask family, consider levels."
  },
  {
   "id": "x",
   "label": "All three yes: a true non-response",
   "parent": "a",
   "detail": "Counts towards treatment resistance."
  },
  {
   "id": "y",
   "label": "Any no: not an adequate trial",
   "parent": "u",
   "detail": "Record it as an inadequate trial, not a failure."
  }
 ],
 "caption": "Treatment resistance is a claim about adequate trials. The record must show dose, duration and adherence."
}
:::

How long is long enough? For most antidepressants, about **4 to 6 weeks** at a treating dose. For antipsychotics in schizophrenia, about **6 weeks**. These are the usual lines, and the prescriber decides for each person.

### Before you write "resistant"
[[Treatment-resistant = not better after at least two adequate trials of different medicines]] is a heavy label. It opens the door to stronger treatments, with more risk. So the record must prove it. Meet Mr K, who is sure that nothing works.

:::widget decide
{
  "scene": "Mr K, 40, in Indore, says he 'tried three antidepressants and none worked'. You are about to write 'treatment-resistant depression'.",
  "ask": "What must you check and record first?",
  "choices": [
    { "label": "Nothing more; three failures define resistance", "verdict": "harm", "outcome": "He is offered intensive treatment, but the previous trials had been very short and low-dose. An adequate trial of the first medicine later works.", "why": "Treatment resistance requires adequate dose, duration and adherence for each trial." },
    { "label": "For each medicine: name, dose, how long at that dose, whether taken regularly, side effects, and why it was stopped", "verdict": "best", "outcome": "Two medicines were taken for less than a month at starting doses; one was stopped because of nausea. He does not meet criteria for treatment resistance.", "why": "An adequate trial is defined by dose, duration and adherence. The record must show them." },
    { "label": "Ask only which medicine he liked best", "verdict": "ok", "outcome": "Some useful information, but adequacy is not established.", "why": "Preference matters, but you need the full treatment details." }
  ]
}
:::

The same care applies in schizophrenia. Two fair trials of different antipsychotics must have failed before [[clozapine is considered -> antipsychotics/3.1]].

### Other treatment, and allergies
Medicines are not the whole story. Also write:

- **ECT** ([[electroconvulsive therapy = a short, controlled seizure given under anaesthesia to treat severe illness]]): how many sessions, how well it worked, any memory trouble.
- **Psychotherapy:** what kind, how many sessions, what helped.
- **AYUSH, traditional and faith healing:** what was done or taken, and the effect.

:::safety Allergies come first
Write any allergy in large letters, often in red, in the treatment history **and** on the front page. Write what happened: "Rash and swollen lips after one tablet." If there is none, write "No known drug allergy". An empty space leaves the reader guessing.
:::

### Substance use: ask about each one
Do not ask, "Any bad habits?" Ask about each substance by name, in a calm voice. Many people do not count some of these as drugs: gutkha, bidi, bhang at festivals, doda post (poppy husk), cough syrup with codeine, or sleeping tablets from the chemist.

For **each** one, write:

- age at first use, and when it became regular
- how much, how often, and by what route
- the **last use**, with the time
- harm to health, work, family, or trouble with the law
- past attempts to stop, the longest time without it, and what helped
- how ready they feel to change now

:::example A precise substance entry
"Alcohol: started at 18 with friends; regular use from 25; for the last two years drinks about 360 ml of whisky (about 12 standard drinks) daily, starting at 11 am; morning tremor relieved by drinking; two episodes of withdrawal seizures last year; has tried to stop three times, longest abstinence two months after inpatient detoxification in 2025; last drink 8 pm yesterday. Tobacco: chews gutkha about 10 sachets daily for 15 years. No other substances."
:::

### Is it use, or dependence?
[[Dependence = a state in which a person has lost control over a substance and keeps needing it]] shows itself in a group of signs. Ask about each:

- **craving**, a strong urge to use
- **loss of control**, taking more or for longer than planned
- [[tolerance = needing more of a substance to get the same effect]]
- [[withdrawal = the body's unpleasant reaction when a substance is stopped or cut down]]
- the substance comes before work, family and other pleasures
- use goes on in spite of harm

:::safety Why the last drink matters
A person who drinks heavily every day should not stop suddenly without medical help. Shaking and sweating can begin within hours. Seizures and dangerous confusion can follow over the next few days, and can kill. Write the time of the last drink, and tell the doctor at once if there is shaking, confusion or a past seizure.
:::

More on both is in [[how use becomes addiction -> substance/1.1]] and [[alcohol withdrawal -> substance/2.3]].

### From pegs to standard drinks
"Two pegs" means different things in different homes. So write the **drink, the amount and the strength**, then change it to [[standard drinks = a way to compare drinks by the pure alcohol inside, often 10 grams each in India]]. In India a small peg is commonly 30 ml, a large peg 60 ml and a "quarter" 180 ml. Make a guess before you see the sum.

:::widget guess
{
  "prompt": "In India, a standard drink is often taken as about 10 grams of pure alcohol. Roughly how many standard drinks are in a 750 ml bottle of 42.8 per cent whisky (a common strength in India)?",
  "min": 5,
  "max": 50,
  "unit": "standard drinks",
  "answer": [24, 34],
  "reveal": "About 25 to 32. 750 ml times 0.428 is about 320 ml of pure alcohol, which weighs about 250 grams; at 10 grams per drink that is about 25. So 'half a bottle' a day is about a dozen standard drinks, well into heavy, harmful drinking.",
  "clinician": "Pure alcohol (ml) equals volume (ml) multiplied by ABV; grams equals ml multiplied by 0.789. Definitions of a standard drink vary (8 g in the UK unit, 10 g in WHO and many Indian studies, 14 g in the US). Record actual volumes and beverage type, then convert; patients often report 'pegs' (a large peg in India is commonly 60 ml and a small peg 30 ml) or 'quarters' (180 ml)."
}
:::

Short questionnaires such as **AUDIT**, for alcohol, and **ASSIST**, for all substances, help you measure how risky the use is.

:::recall
1. What six items should be recorded for each past medicine? || Name and dose, duration, response, side effects, adherence, reason stopped.
2. Where and how should allergies be recorded? || Prominently, often in red, in the treatment history and on the front page.
3. List the elements of a substance history for each substance. || Age at onset, current pattern and amount, dependence features, last use, complications, past attempts to stop and treatment, motivation now.
4. Why record last use of alcohol? || To anticipate and plan for withdrawal.
:::

:::mcq
Q: Before labelling depression as treatment-resistant, the record must show:
- That the patient dislikes medicines and often says so
- *Adequate dose, duration and adherence for each previous trial
- That three doctors have been seen in the last two years
- A brain scan that shows no response to the medicine
> Only dose, duration and adherence for each trial can show that the medicines had a fair chance. That the patient dislikes medicines may explain missed doses, but it proves nothing about failure. That three doctors have been seen says nothing about how the medicine was taken. A brain scan cannot show resistance.

Q: Which is the most important reason to record a patient's last drink?
- To calculate the bill
- *To predict when withdrawal may begin
- To judge morality
- To decide the diagnosis of schizophrenia
> The time of the last drink tells you when withdrawal may begin, so that it can be treated in time. To calculate the bill is not a clinical reason. To judge morality has no place in the record. The diagnosis of schizophrenia does not rest on the last drink.
:::

## 2.3 Family history and the genogram [core][beginner]
You have the person's own past. Now widen the picture to the people around them, because illness runs through families in more than one way.

### Three things a family tells you
1. **Shared risk.** Some illnesses are more common among relatives. Ask about mental illness, suicide, alcohol and drugs, epilepsy and intellectual disability. The clinical phrase is [[genetic loading = more illness among blood relatives, which raises a person's own chance]].
2. **The home.** Who is close, who fights, who decides, who criticises?
3. **Help.** Who can bring the medicine, sit with the patient at night, or pay for the bus?

Loading is **not fate**. Most people who have a relative with a mental illness never get that illness. Tell worried families this. More on it is in [[how we study genes and behaviour -> brain/4.5]].

### Ask in a way that finds the truth
"Any mental illness in the family?" nearly always gets "No". Families hide illness out of shame, or fear for a daughter's marriage. Some truly do not know the name for it.

So ask **specific** questions: "Has anyone been treated for nerves, sadness, fits or drinking? Has anyone stayed in a mental hospital? Did anyone die by suicide, or in a way that was never explained?" Ask more than one relative, and ask again at later visits.

:::widget decide
{
  "scene": "Ms N, 23, from Coimbatore, has a first episode of psychosis. Her mother says, 'Nobody in our family had any mental problem.' Later, her aunt mentions that the patient's grandfather 'went to Kilpauk hospital for a year' and a cousin 'took his own life'.",
  "ask": "How should the family history be recorded?",
  "choices": [
    { "label": "Write 'no family history of mental illness' as the mother said", "verdict": "harm", "outcome": "Important genetic loading and suicide risk are lost from the record.", "why": "Families often hide or forget illness because of stigma. Asking specific questions and several relatives matters." },
    { "label": "Record both accounts with attribution: mother denies; aunt reports grandfather's year-long psychiatric admission and a cousin's suicide; draw both in the genogram and plan to clarify diagnoses", "verdict": "best", "outcome": "Old records show the grandfather had schizophrenia. The team notes genetic loading and adds family psychoeducation.", "why": "Attributed, specific, with a plan to verify." },
    { "label": "Ask the mother why she lied", "verdict": "harm", "outcome": "She feels shamed; the alliance with the family breaks.", "why": "Hidden family illness is usually about stigma, not dishonesty. Respond with understanding." }
  ]
}
:::

### Draw the family: people and lines
A [[genogram = a family tree drawn with fixed symbols that shows people, relationships and illness]] shows in ten seconds what a page of words cannot.

For the people:

- **Square** for a male, **circle** for a female.
- **Diamond** when the sex is not known.
- **Arrow and double outline** for the patient. The patient is also called the [[index case = the person through whom the family came to notice, here the patient]].
- **Cross or diagonal line** through the shape for someone who has died. Write the age and cause beside it.

:::widget figure
{"id": "genogram-symbols"}
:::

### Draw the links between them
For the relationships:

- A **horizontal line** joins partners. Children hang below it, the oldest on the left.
- **One slash** across that line means separation. **Two slashes** mean divorce.
- A **double line** between partners means [[consanguinity = the two partners are related by blood, such as first cousins]]. It is common in some communities in India. It raises the chance of some inherited conditions in the children, so ask about it as a routine.
- A **dotted line** goes around everyone who lives in the same home.

Match the symbols before you draw your own.

:::widget sort
{
  "prompt": "Which genogram symbol shows each of these?",
  "buckets": ["Square", "Circle", "Cross or diagonal line through shape", "Double partner line", "Arrow with double outline"],
  "items": [
    { "text": "The patient's father", "bucket": 0 },
    { "text": "The patient's grandmother", "bucket": 1 },
    { "text": "A maternal uncle who died by suicide at 40", "bucket": 2 },
    { "text": "Parents who are first cousins", "bucket": 3 },
    { "text": "The patient herself", "bucket": 4 }
  ]
}
:::

### Show illness without relying on colour
Shade half or all of a shape to show an illness, add a key, and **write the diagnosis beside it**. Never use colour alone. Case sheets are photocopied in black and white, and some readers do not see colours well.

Now draw. Build Ms N's family, then look for the condition across the generations. Which side of the family does it come from?

:::widget genogram
{"title":"Draw and read Ms N's family","condition":"a psychotic illness","caption":"Explore Ms N's family and run the pattern finder."}
:::

### What to write beside the tree
The tree shows who. The words beside it show how the family lives.

- **Each ill relative:** what the illness was like, treatment and outcome. If you do not know the diagnosis, describe it: "stayed in hospital for a year, spoke to himself".
- **Family type:** nuclear, joint or extended, and who lives at home.
- **Relationships:** warmth, conflict, violence, and whom the patient is closest to.
- **Attitude to the illness:** supportive, frightened, blaming, or sure that it is a curse.

If a wife whispers that her husband hits her, do not write that where he can read it by chance. Ask your senior how to record it safely, and ask her, alone, whether she is safe tonight.

### When a tense home brings relapse
Three kinds of behaviour at home, taken together, are called [[expressed emotion = the level of criticism, hostility and over-involvement a family shows towards an ill member]]:

- **criticism:** "You are just lazy."
- **hostility:** "You have ruined this family."
- **over-involvement:** a mother who feeds her adult son by hand and never lets him go out

High expressed emotion goes with more **relapses** in schizophrenia. A [[relapse = the illness coming back after a time of being better]] is a cost to everyone. This does not mean that the family caused the illness. Caring is tiring, and criticism often comes from fear. The good news is that [[working with the family -> therapies/2.5]] lowers relapse.

In the notes, describe what you saw: "Mother answered every question for him and called him useless three times."

:::recall
1. What three kinds of information does family history provide? || Genetic loading, family environment, and resources.
2. What symbols show male, female, deceased and the patient in a genogram? || Square, circle, a cross or diagonal line through the shape, an arrow with a double outline.
3. What does a double partner line mean? || Consanguinity (a blood relationship between partners).
4. Why write the diagnosis beside shaded shapes? || So the meaning never depends on shading or colour alone.
:::

:::mcq
Q: In a genogram, two short slashes across the line joining a couple indicate:
- Consanguinity
- *Divorce
- Death
- Twins
> Two slashes mean divorce, and one slash means separation. Consanguinity is a double line between partners. Death is a cross or diagonal line through the person's shape. Twins are two lines that start from one point.

Q: High expressed emotion in a family is linked most consistently with:
- Better outcome in schizophrenia
- *Higher relapse rates in schizophrenia
- Higher IQ in the ill person
- Lower medication need over time
> Criticism, hostility and over-involvement at home go with higher relapse rates. Better outcome is the opposite of what is found. Higher IQ has no link with it. Lower medication need is also wrong, because relapse usually brings more treatment.
:::

## 2.4 Personal history and premorbid personality [core][beginner]
So far you know the illness and the family. These two headings show you the **person**: the life they lived, and who they were before all this began.

### Tell it as a life
Personal history follows the life from birth to today. Keep it in order, like stations on a railway line. Tap along the line to see what belongs at each stop.

:::widget flow
{
 "title": "The personal history as a life line",
 "layout": "chain",
 "nodes": [
  {
   "id": "b",
   "label": "Birth",
   "detail": "Pregnancy, delivery, cry, NICU."
  },
  {
   "id": "d",
   "label": "Development",
   "detail": "Milestones and delays."
  },
  {
   "id": "c",
   "label": "Childhood",
   "detail": "Temperament, fears, separations, adversity."
  },
  {
   "id": "s",
   "label": "School",
   "detail": "Medium, performance, failures, peers."
  },
  {
   "id": "w",
   "label": "Work",
   "detail": "Jobs, durations, reasons for change."
  },
  {
   "id": "m",
   "label": "Relationships and marriage",
   "detail": "Sexual and marital history, children; menstrual and obstetric history for women."
  },
  {
   "id": "n",
   "label": "Now",
   "detail": "Living situation, finances, supports, religion, forensic history, leisure."
  }
 ],
 "caption": "Tell it as a life, in order. Gaps (\"not known\") are written, not left blank."
}
:::

If a fact is missing, write **"not known"**. A blank could mean that you forgot to ask, that nobody knew, or that nothing happened. Adults often cannot tell you about their own birth, and that is all right.

### Early life: birth to school
Early years matter most when you see a child, or when you suspect that a difficulty has been there from the start.

{rows}
| Area | What to record |
|---|---|
| **Birth** | Mother's health in pregnancy; full term or early; delayed cry, fits, time in a newborn unit |
| **Development** | When they sat, walked, spoke and played with others; any delays |
| **Childhood** | Nature, fears, bedwetting, long separations, abuse or neglect |
| **School** | Medium of teaching, marks, failed years, friends, why they stopped |

Compare the ages of sitting, walking and talking with the [[usual milestones -> child/1.2]]. A man of 30 who walked late and repeated Class 3 twice may have a lifelong learning difficulty, not a new illness.

### Adult life: work, love and home
{rows}
| Area | What to record |
|---|---|
| **Work** | Jobs in order, how long each lasted, why they changed |
| **Menstrual and obstetric** | First period, cycle, changes before periods; pregnancies, losses, illness after birth; menopause |
| **Sexual and marital** | Marriage, its quality, children; sexual life and orientation, only as needed and with respect |
| **Home and money** | Who they live with, income, debts, who supports them |
| **Religion and culture** | Beliefs and practices that matter to them |
| **Forensic** | Arrests, court cases, violence |
| **Leisure** | What they enjoy, and whether that has changed |

[[Forensic = to do with crime, police and courts]] facts are written plainly, with no moral comment.

Record any mental illness **after childbirth** in detail. After one postpartum psychosis, or with bipolar disorder, the chance of a new episode after the next birth is high. The next pregnancy then needs a plan made early.

### Asking about sex, abuse and other private things
Some questions feel hard to ask. Three habits help: **privacy** first, then say that you **ask everyone**, then use **plain words**. Try it with Mr V.

:::widget decide
{
  "scene": "You are taking a personal history from Mr V, 45, a farmer from Wardha district, in front of his wife and adult son in a busy OPD. You need to ask about his sexual functioning because he has been on paroxetine for a year.",
  "ask": "How should you handle this?",
  "choices": [
    { "label": "Skip it; it is culturally inappropriate", "verdict": "harm", "outcome": "He stops his medicine because of sexual side effects nobody asked about; depression returns.", "why": "Sexual side effects are common and a leading cause of quiet non-adherence. Avoidance is not respect." },
    { "label": "Ask the family to step out briefly, explain that you ask everyone on this medicine, and ask in plain, respectful words; record findings factually", "verdict": "best", "outcome": "He admits to delayed ejaculation and low desire, relieved to be asked. A medicine change is planned.", "why": "Privacy, normalising and plain language make sensitive questions possible and clinically useful." },
    { "label": "Ask in front of the family", "verdict": "harm", "outcome": "He denies all problems out of embarrassment.", "why": "Without privacy the answer is unreliable and the patient is humiliated." }
  ]
}
:::

For past trauma, ask permission first: "Some people have been hurt in childhood. Is it all right if I ask about that?" Go only as deep as today's care needs. Write what was said, as a fact with its source.

:::safety If a child may be in danger
If you learn that a child is being or has been sexually abused, the law (POCSO) requires it to be reported to the police or the Special Juvenile Police Unit. Do not promise to keep it secret. Tell your senior the same day. [[What the law asks -> ethics-law/3.1]] explains the steps.
:::

### Who were they before the illness?
**Premorbid personality** is the person's usual self before they became ill. It matters for two reasons. It is the **target**: recovery means getting back to that self, not to some ideal. It also shows long-standing habits that may shape the illness.

:::trap Premorbid personality is not current behaviour
A man in a depressive episode may seem withdrawn and indecisive. If before the illness he was sociable and confident, write that. Premorbid personality tells you the **baseline** to aim for, and whether there is an underlying personality pattern that shapes the illness.
:::

Ask the patient **and** someone who has known them for years. Illness colours memory. A depressed woman may say, "I was always useless." Her sister says, "She ran the whole school function." So ask for examples from well times, and do not diagnose a [[personality disorder -> personality/1.1]] during an acute episode unless the pattern is clearly lifelong.

### The nine headings of personality
Go through these with an informant. An everyday question opens each one.

- **Social relations:** Many friends, or a few close ones?
- **Leisure:** What did he do on a free Sunday?
- **Predominant mood:** Usually cheerful, worried, moody?
- **Attitudes to self and others:** Confident or self-critical? Trusting or suspicious?

Then ask about five more:

- **Work and responsibility:** Careful, careless, a perfectionist?
- **Moral and religious standards:** How strict was he with himself?
- **Fantasy life:** Daydreams and ambitions?
- **Reaction to stress:** Did he talk, pray, withdraw, drink?
- **Habits:** Food, sleep, substances?

### From a sister's words to the page
Relatives speak in stories. Listen for the heading that each story belongs to. In the example, "made lists for everything" is about work and responsibility. "She would pray and clean the house" is her reaction to stress.

You will meet the word [[anankastic = orderly, careful and perfectionist by nature; another word for obsessional traits]], and the word [[hyperthymic = cheerful, full of energy and confident by nature]]. A **trait** is a lasting tendency. It is not an illness.

:::widget worked
{
  "title": "Writing premorbid personality from an informant",
  "steps": [
    { "q": "Sister's account of Ms A, 30, now admitted with a depressive episode: 'She was always the organised one, made lists for everything, got upset if anything went wrong, had two close friends from school, sang in a bhajan group, never drank. When stressed she would pray and clean the house.' Write the social and leisure part.", "a": "Social relations: a small, stable circle (two close childhood friends); well integrated in family. Leisure: active in a devotional singing group." },
    { "q": "Write mood, attitudes and work.", "a": "Predominant mood: generally stable, prone to worry when plans changed. Attitudes to self: high standards, self-critical. Work and responsibility: conscientious, orderly, list-making." },
    { "q": "Write stress response and habits.", "a": "Reaction to stress: prayer and household activity (adaptive coping). Habits: no substance use. Impression: anankastic (obsessional) traits without evidence of a personality disorder." }
  ],
  "yourTurn": [
    { "q": "Mother's account of Mr B, 22: 'Always the life of the party, many friends, changed jobs often because he got bored, spent money as soon as he got it, but never in trouble. When stressed, he went out with friends.' Write a brief premorbid personality.", "a": "Social: outgoing, wide circle of friends. Mood: generally cheerful, energetic. Work: restless, frequent job changes from boredom. Money: impulsive spending. Stress: seeks company. No forensic history. Impression: extraverted, hyperthymic traits; note in formulation as possibly relevant if a mood disorder is suspected." }
  ]
}
:::

:::recall
1. List the main areas of personal history. || Birth, development, childhood, schooling, work, menstrual and obstetric, sexual and marital, social circumstances, religion and culture, forensic, leisure.
2. Name the headings of premorbid personality. || Social relations, leisure, predominant mood, attitudes to self and others, work and responsibility, moral and religious standards, fantasy life, reaction to stress, habits.
3. Why get premorbid personality from an informant? || The patient's current illness colours their self-description; a long-standing informant gives the baseline.
:::

:::mcq
Q: Which belongs in personal history?
- Mother treated for depression
- *Repeated Class 7 after frequent absences
- Hearing voices for one month
- Today speaks slowly and softly
> School is part of the life story, so repeating Class 7 belongs in personal history. Mother treated for depression is family history. Hearing voices for one month is the present illness. Speaking slowly today is the MSE.

Q: A patient's usual way of coping with stress before the illness belongs under:
- HPI, first paragraph
- MSE, under insight
- *Premorbid personality
- Investigations
> A usual way of coping before the illness is a premorbid personality heading. The HPI tells how this illness developed. The MSE describes today. Investigations are tests.
:::

## 2.5 Physical examination, the MSE write-up and investigations [core][beginner]
The history is complete. Now you write what you **find**: in the body, in the mind today, and in the tests you choose.

### Why the body comes first
A mental symptom can come from a physical illness. A person with a mental illness can also have an untreated physical one. People with severe mental illness die on average about 10 to 20 years early, mostly from ordinary diseases of the heart and blood vessels, diabetes and infections. A blood pressure reading can matter as much as a kind word.

As a psychology student you may not examine the body yourself. You still read this part, you notice signs, and you tell the doctor.

:::example A relevant physical finding
"Fine tremor of outstretched hands, tachycardia 112 per minute, sweating, smell of alcohol; no jaundice; no flapping tremor; tandem gait unsteady." This one line changes the plan: it suggests alcohol withdrawal and possible cerebellar involvement.
:::

:::safety Send these to a doctor at once
New confusion, fever with stiffness, a fit, chest pain, breathing trouble, a very fast pulse, or a person who cannot be woken properly. These are medical emergencies until shown otherwise, even in someone with a known mental illness.
:::

### What to record from the body
- **Vital signs:** pulse, blood pressure, temperature and breathing rate.
- **Size:** weight, height, [[BMI = weight in kilograms divided by height in metres squared]] and waist.
- **General look:** pale or yellow skin, swelling of the thyroid in the neck, poor nutrition.
- **Signs of harm:** scars, fresh cuts, bruises, injection marks.
- **Body systems:** heart, lungs, abdomen.
- **Nerves and movement:** pupils, stiffness, reflexes, walking, tremor, unusual movements.

Bruises may mean that someone else is hurting the patient. Ask when the person is alone. Size matters for a different reason.

:::widget reveal
{
 "prompt": "Why should waist circumference, not just weight, be recorded before starting an antipsychotic?",
 "answer": "Waist size reflects abdominal fat, which predicts diabetes and heart disease better than weight alone. South Asians carry higher metabolic risk at lower BMI, so waist and fasting glucose or HbA1c and lipids give an earlier warning."
}
:::

### Write the MSE: today only
The MSE has **eight headings**. Say them until they come without effort.

:::widget flow
{
 "title": "The eight MSE headings, in order",
 "layout": "chain",
 "nodes": [
  {
   "id": "1",
   "label": "Appearance and behaviour"
  },
  {
   "id": "2",
   "label": "Speech"
  },
  {
   "id": "3",
   "label": "Mood and affect",
   "detail": "Mood in the patient's words; affect as you observe it."
  },
  {
   "id": "4",
   "label": "Thought",
   "detail": "Stream, form, content, possession."
  },
  {
   "id": "5",
   "label": "Perception"
  },
  {
   "id": "6",
   "label": "Cognition"
  },
  {
   "id": "7",
   "label": "Insight",
   "detail": "Describe and grade."
  },
  {
   "id": "8",
   "label": "Judgement",
   "detail": "Personal, social, test."
  }
 ],
 "caption": "A snapshot of now. Anything the patient tells you about the past belongs in the history instead."
}
:::

**Mood** is what the person says they feel, in their words. **Affect** is the feeling you see on the face and hear in the voice. "Mood: 'empty.' Affect: sad, hardly changes, fits what she says."

Keep each heading short, and describe before you name. A complete one can be as brief as this: "Speech: soft, slow, answers after long pauses, relevant."

### Small details that make an MSE strong
- **Name the test.** Not "memory normal", but "recalled 3 of 3 objects after 5 minutes".
- **Quote** any strange belief or voice. The words themselves are the evidence.
- **Do not write "NAD"** (nothing abnormal detected) for the whole mind. Write what you checked.
- **Describe insight, then grade it.** "Says he is unwell but blames the food" tells more than a number alone. The usual [[six grades of insight -> interview-mse/2.7]] run from full denial to true emotional insight.
- **Judgement** has three sides: how they manage their own affairs (personal), how they behave with others (social), and how they answer a made-up problem (test).

Model reports to copy from are in [[full MSE reports, worked -> mse-deep/3.4]].

### Investigations: a reason beside every test
A list of tests shows habit. A test with its reason shows thinking: "TSH: weight gain, always cold, low mood, to rule out low thyroid." If you cannot give a reason, do not order it.

| Test | Common reason |
|---|---|
| **Blood count** | Low blood, infection; before clozapine or carbamazepine |
| **Thyroid test** | Low mood, anxiety, high mood; before lithium |
| **Liver and kidney tests** | Alcohol; before lithium or valproate; choosing a dose |
| **Sugar and fats** | Before and during antipsychotics |
| **Sodium** | Confusion; older adults on an SSRI |
| **Vitamin B12, folate** | Low mood, poor memory, a diet without animal foods |

### Tests for special questions
| Test | Common reason |
|---|---|
| **ECG** (heart tracing) | Heart disease, older age, medicines that slow the heart's electrical recovery (long QT) |
| **Pregnancy test** | Any woman who could be pregnant, before many medicines |
| **Urine drug screen** | Sudden psychosis, suspected drug use |
| **HIV, syphilis tests** | Risk of infection, an unusual picture; with consent |
| **EEG** (brain wave tracing) | Possible seizures, or confusion with no clear cause |
| **CT or MRI** | First psychosis late in life, nerve signs, falling memory |
| **Psychological tests** | IQ, personality, memory, with a clear question |

Write a real question for a psychologist. "Please do IQ" is weak. "Is his school failure explained by intellectual disability?" is strong. For scans, it helps to know [[how we look inside the brain -> brain/1.7]].

:::widget sort
{
  "prompt": "Which investigation is most important for each case?",
  "buckets": ["Thyroid function", "Pregnancy test", "Sodium level", "Urine drug screen", "ECG"],
  "items": [
    { "text": "Woman, 24, with bipolar disorder before starting valproate", "bucket": 1 },
    { "text": "Man, 20, with sudden paranoia after a party weekend", "bucket": 3 },
    { "text": "Woman, 78, newly confused after starting escitalopram", "bucket": 2 },
    { "text": "Man, 55, with heart disease, before starting a high dose of citalopram", "bucket": 4 },
    { "text": "Woman, 40, slow, cold, low and gaining weight", "bucket": 0 }
  ]
}
:::

### Tests that keep a medicine safe
Some medicines need checks **before** the first tablet and again later. Write the plan and the dates. Tick what Ms P needs before lithium.

:::widget build
{
 "vignette": "Ms P, 26, is about to start lithium for bipolar disorder. You must record the baseline investigations in her case sheet.",
 "rule": "Tick the investigations that are essential before starting lithium. At least four, including kidney function and pregnancy status.",
 "symptoms": [
  {
   "label": "Kidney function and electrolytes",
   "present": true,
   "core": true,
   "why": "Lithium is cleared only by the kidneys."
  },
  {
   "label": "Thyroid function",
   "present": true,
   "why": "Lithium can cause hypothyroidism."
  },
  {
   "label": "Calcium",
   "present": true,
   "why": "Lithium can raise calcium through the parathyroid glands."
  },
  {
   "label": "Pregnancy test",
   "present": true,
   "core": true,
   "why": "Plan carefully if pregnant or planning pregnancy."
  },
  {
   "label": "ECG where indicated",
   "present": true,
   "why": "Baseline in older adults or with heart disease."
  },
  {
   "label": "Routine brain MRI",
   "present": false,
   "why": "Not needed without neurological or atypical features."
  }
 ],
 "need": 4,
 "needCore": true,
 "verdict": "Kidney function, thyroid, calcium and pregnancy status (with ECG where indicated) are the core baseline. Write each with its reason, then plan the first lithium level after about five days at a steady dose."
}
:::

- **Antipsychotics:** weight, waist, blood pressure, sugar and fats before starting, at about three months, then every year. Clozapine and olanzapine need more frequent checks.
- **Clozapine:** regular white blood cell counts, weekly at first, because it can lower them dangerously. Early in treatment the team also watches for inflammation of the heart muscle.

Lithium has its own list and its own danger signs, explained in [[lithium in depth -> bipolar/3.3]].

:::safety Valproate and pregnancy
Valproate can seriously harm an unborn baby. It should not be started in a girl or woman who could become pregnant, unless other treatments do not work or do not suit her. If a specialist does start it, the notes must show a pregnancy test, the talk about the risk, and reliable contraception. A woman already taking it should **not stop it suddenly on her own**. She needs the doctor soon.
:::

:::recall
1. Which physical measurements are essential before antipsychotics? || Weight, height, BMI, waist, blood pressure, plus fasting glucose and lipids.
2. Name the eight MSE headings. || Appearance and behaviour; speech; mood and affect; thought; perception; cognition; insight; judgement.
3. Why write a reason beside each investigation? || To show clinical reasoning and avoid unnecessary tests.
:::

:::mcq
Q: The most important baseline test in a 26-year-old woman before starting valproate is:
- EEG, with a letter to a neurologist about seizures
- *A pregnancy test, with counselling about contraception
- Urine drug screen, repeated each month of treatment
- Vitamin D, with advice about sunlight and her diet
> Valproate can badly harm an unborn baby, so a pregnancy test and a talk about contraception come first. An EEG is for possible seizures. A urine drug screen is for suspected drug use. Vitamin D has no link with this risk.

Q: In the case sheet, the MSE should describe:
- The whole illness history, from the first symptom to now
- *What is observed and elicited in today's interview
- The family's opinion of how the patient is behaving
- The diagnosis only, with its code and its severity
> The MSE is what you observe and elicit in today's interview. The whole illness history goes in the HPI. The family's opinion goes in the history, with their name on it. The diagnosis comes after the MSE and is not a part of it.
:::

## 2.6 Level check · Beginner [core][beginner]
Score 80% or more to open the Advanced level.

:::mcq
Q: The HPI should begin with:
- The diagnosis and its code
- *The last time the patient was well
- Family history of illness
- The MSE, starting with mood
> The HPI starts at the last time well, so the reader sees the whole illness. The diagnosis comes later. Family history has its own heading. The MSE describes only today.

Q: Precipitating events should be written as:
- Definite causes
- *Temporal associations
- Irrelevant events
- Part of the MSE
> "Temporal associations" says that two things came close in time. Definite causes claims something you do not know yet. Irrelevant is wrong, because a trigger can matter a great deal. Part of the MSE is wrong, because the event is in the past.

Q: Sleep, appetite, weight, energy and libido are grouped as:
- Premorbid personality
- *Biological functions
- Family history
- Cognitive functions
> These are the body's daily rhythms, called biological functions. Premorbid personality is about the person before illness. Family history is about relatives. Cognitive functions are thinking skills such as memory.

Q: The record of a past antidepressant trial must include:
- Only its name, because the usual dose can always be looked up later
- *Name, dose, duration, response, side effects, adherence and reason stopped
- Only its price, because cost is the usual reason that people stop it
- Only the prescriber's name, so that he can be asked if it is needed
> All seven facts together show whether the trial was fair. Only its name says nothing about dose or time. Only its price may explain why it was stopped, but no more. Only the prescriber's name says nothing about the effect.

Q: Where should a drug allergy be written?
- Only in the nursing notes, since nurses give the medicines
- *Prominently in treatment history and on the front of the record
- In the family history, since allergies often run in families
- Nowhere, unless the patient has had to be admitted for it
> An allergy must be seen by everyone, so it goes in the treatment history and on the front. Only in the nursing notes hides it from the prescriber. In the family history it would seem to be a relative's. Nowhere puts the patient's life at risk.

Q: Which is a dependence feature to record in substance history?
- Age of father when he began to drink
- *Withdrawal symptoms relieved by drinking
- School marks before the drinking began
- Religion, and its rules about alcohol
> Withdrawal that a drink relieves is a sign of dependence. Age of father is family data. School marks are personal history. Religion is identification data.

Q: In a genogram, a circle represents:
- A male
- *A female
- A deceased person
- The patient
> A circle is a female. A male is a square. A deceased person has a cross or diagonal line. The patient has an arrow and a double outline.

Q: Consanguinity is shown by:
- A dotted line around them
- *A double line between partners
- A cross over both partners
- Shading of both symbols
> A double line between partners shows that they are blood relatives. A dotted line shows who lives together. A cross shows a death. Shading shows an illness.

Q: Why should a genogram never rely on colour alone?
- Colours are expensive, and few clinics have a printer that can handle them
- *Copies and colour-blind readers lose the meaning; shapes and written labels must carry it
- It is illegal to use colour in a medical record that may go to a court
- Colour is too bright, and it draws the eye away from the text around it
> Copies are black and white and some readers do not see colours well, so shapes and words must carry the meaning. That colours are expensive is not the reason. It is not illegal to use colour. That it is too bright does not matter.

Q: Menarche and postpartum illness are recorded in:
- Family history (births and children)
- *Personal history (menstrual and obstetric)
- MSE (appearance and general health)
- Formulation (predisposing factors)
> Periods, pregnancy and illness after birth belong to the life story, which is personal history. Family history is about relatives. The MSE is about today. The formulation uses these facts but does not list them.

Q: Premorbid personality should ideally be obtained from:
- The patient alone during the acute illness
- *The patient and a long-standing informant
- Hospital records only
- A personality test only
> Illness colours how patients see their old self, so ask them and someone who has known them for years. The patient alone during the acute illness gives a coloured picture. Hospital records only show the ill times. A personality test only measures the present state.

Q: A tremor, tachycardia and sweating in a heavy drinker belong in the:
- *Physical examination
- Premorbid personality
- Chief complaints only
- Family history
> These are signs found on the body, so they go in the physical examination, and they suggest alcohol withdrawal. Premorbid personality is about character. Chief complaints are what the patient says. Family history is about relatives.

Q: Which investigation is especially important in an older adult newly confused on an SSRI?
- Fasting lipids
- *Serum sodium
- HIV test, repeated
- EEG first, then bloods
> SSRIs can lower sodium in older adults, and low sodium causes confusion. Lipids do not explain a new confusion. An HIV test may be needed later, but not first. EEG first would delay a quick blood test.

Q: Insight in the MSE should be recorded:
- As present or absent only
- *With a description and grade
- Only in the formulation
- Not at all, in most cases
> Insight comes in steps, so describe it and give a grade. As present or absent only loses the steps in between. Only in the formulation is the wrong place. Not at all leaves out something that guides treatment.

Q: "Before the illness she was sociable and confident" belongs in:
- *Premorbid personality
- MSE, under behaviour
- HPI, first paragraph
- Investigations
> It describes her usual self before the illness, so it is premorbid personality. The MSE is today. The HPI is this illness. Investigations are tests.
:::
`;
