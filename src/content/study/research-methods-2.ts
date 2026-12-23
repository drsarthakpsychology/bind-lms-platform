/* Module · Research methods, Parts III and IV (Advanced level and exam zone). Original text written for VIBHA School of Psychology. */
export const part2 = String.raw`
# Part III · Advanced: qualitative, mixed, ethical and honest research

## 3.1 Paradigms and qualitative research [core][advanced]
A scale can tell you that a mother in Kochi has a stress score of 31. It cannot tell you what it was like when the doctor said "autism". For that you must listen. **Qualitative research** asks what something is like, what it means and how it happens. It works with words, pictures and actions, studies few people in depth, and treats the researcher as part of the instrument.

### Paradigm: the beliefs under the method
Two researchers can look at the same family and never agree on how to study it, because they start from different beliefs. Such a shared set of beliefs is a **paradigm**, a word made famous by **Thomas Kuhn**. Three questions open it up.

- **Ontology**: what is real? One reality, or many built by people?
- **Epistemology**: how can we know it? From outside, or by taking part and interpreting?
- **Methodology**: so how should we go about it?

Take a man who hears his dead father. Is the voice a symptom, a comfort or a visit? Your ontology is already in the way you put the question.

:::widget layers
{"title": "From beliefs to methods", "shape": "stack", "layers": [{"label": "Ontology", "detail": "What is real?"}, {"label": "Epistemology", "detail": "How can we know it?"}, {"label": "Methodology", "detail": "So, what strategy of inquiry?"}, {"label": "Methods", "detail": "The actual techniques: interviews, surveys, experiments"}], "caption": "Each layer follows from the one above it."}
:::

### Five paradigms
Read each row as an answer to the first two questions.

{rows}
| Paradigm | What is real, and how we know it | Typical methods |
|---|---|---|
| **Positivism** | One reality. Observe it from outside and verify | Experiments, surveys |
| **Post-positivism** | One reality, known only imperfectly. Try to falsify | Experiments, with humility about error |
| **Constructivism, interpretivism** | Many realities, built by people. Knowledge is made together | Interviews, phenomenology |
| **Critical theory** | Reality shaped by power and history. Research should free people | Participatory action research |
| **Pragmatism** | What works for the question at hand | Mixed methods |

Popper belongs to the second row. Feminist, Marxist, Dalit and decolonial approaches belong to the fourth. The history behind these words is told in [[paradigms and the crisis -> foundations/3.4]].

### Studying experience: phenomenology and IPA
**Phenomenology** describes the heart of a lived experience. **Edmund Husserl** asked the researcher to put his own assumptions aside first. This is **bracketing**, or **epoché**. If you believe that divorce is a tragedy, notice that belief and set it down before you listen.

**Interpretative phenomenological analysis (IPA)**, developed by **Jonathan Smith** in the 1990s, asks how particular people make sense of a big event in their lives. It is [[idiographic = looking closely at each single case before comparing cases]]. The group is small, often 3 to 10, and alike in what matters.

IPA has a **double hermeneutic**. The participant is making sense of her experience, and you are making sense of her making sense of it. Hermeneutics is the art of interpretation.

### Building a theory: grounded theory
Most studies test a theory. **Grounded theory** grows one from the data. **Barney Glaser** and **Anselm Strauss** founded it in the 1960s. Three habits mark it.

- **Constant comparison**: each new piece of data is compared with what you have.
- **Theoretical sampling**: the growing theory tells you whom to talk to next.
- **Theoretical saturation**: you stop when new data add nothing new to your categories.

You write **memos**, notes to yourself about your ideas, all the way through. In the version of Strauss and **Juliet Corbin** coding has three stages. **Kathy Charmaz** later wrote a constructivist version, which admits that the researcher helps to build the theory.

:::widget flow
{"title": "Grounded theory coding", "layout": "chain", "nodes": [{"id": "n0", "label": "Open coding", "detail": "Break data into concepts"}, {"id": "n1", "label": "Axial coding", "detail": "Relate categories to each other"}, {"id": "n2", "label": "Selective coding", "detail": "Choose a core category"}, {"id": "n3", "label": "Theory", "detail": "An explanatory model grounded in the data"}], "caption": "Constant comparison and theoretical sampling run through every stage until saturation."}
:::

### Studying talk and stories
Some approaches care less about what people went through and more about what their words **do**.

- **Discourse analysis**: how language builds a version of reality. A paper that writes "mental patient on the loose" has created a danger. **Jonathan Potter** and **Margaret Wetherell** developed it in psychology. A second branch follows **Michel Foucault** and asks about power.
- **Conversation analysis** (**Harvey Sacks**, **Emanuel Schegloff**, **Gail Jefferson**): the fine machinery of talk, such as turns, pauses and repairs.
- **Narrative analysis**: how people tell their lives as stories, with a plot and turning points. **Dan McAdams** studied the life story as part of personality.

### Studying a culture or a group
**Ethnography** means living with a community for a long time, joining in and keeping field notes. The aim is **thick description**, a phrase used by **Clifford Geertz**. You report not only that a boy closed one eye, but whether it was a twitch, a wink or a joke about winking.

It asks for two views. The **emic** view is the insider's, the **etic** view the outsider's. "Evil eye" is emic. "Culturally shaped explanation of illness" is etic.

A **focus group** brings 6 to 10 people together with a moderator. The talk between them is the data, not only what each one says. The danger is that one loud voice leads and the others agree.

### Which approach fits?
Look for the verb in the study: to live through, to explain a process, to construct with words, or to live among.

:::widget sort
{"prompt": "Which approach fits each study best?", "buckets": ["IPA or phenomenology", "Grounded theory", "Discourse analysis", "Ethnography"], "items": [{"text": "How six mothers in Kerala make sense of their child's autism diagnosis", "bucket": 0, "why": "Lived experience, small homogeneous sample, sense-making: IPA."}, {"text": "Developing a model of how young men in Delhi decide whether to seek help for depression", "bucket": 1, "why": "Building a process theory from data, with theoretical sampling."}, {"text": "How TV debates construct 'the mentally ill' as dangerous through their choice of words", "bucket": 2}, {"text": "A year living with a Gond village community to understand local healing practices", "bucket": 3}, {"text": "Interviewing participants until no new properties of 'stigma resistance' appear, then building a core category", "bucket": 1, "why": "Theoretical saturation and a core category: grounded theory."}, {"text": "How speakers in parliament use 'family values' to resist LGBTQ rights", "bucket": 2}]}
:::

### Thematic analysis in six phases
**Thematic analysis** finds patterns of meaning, called themes, across many interviews. It is the best first method for a student. **Virginia Braun** and **Victoria Clarke** set out six phases.

:::widget flow
{"title": "Braun and Clarke's six phases", "layout": "chain", "nodes": [{"id": "n0", "label": "Familiarise", "detail": "Transcribe, read and re-read, note ideas"}, {"id": "n1", "label": "Code", "detail": "Label meaningful features across all data"}, {"id": "n2", "label": "Generate themes", "detail": "Group codes into candidate themes"}, {"id": "n3", "label": "Review themes", "detail": "Check against extracts and the whole data set"}, {"id": "n4", "label": "Define and name", "detail": "A clear story for each theme"}, {"id": "n5", "label": "Write up", "detail": "Vivid extracts tied to the question"}], "caption": "In practice you move back and forth between phases."}
:::

A **theme** is not just a topic that came up often. "Family" is a topic. "Family as both shelter and judge" is a theme. It says something.

You can work upwards from the data (**inductive**) or with a theory in hand (**deductive**). You can stay with what was said (**semantic**) or look for the idea beneath it (**latent**). In their later **reflexive** version, your own interpretation is a resource and not a stain to be removed.

### Trustworthiness: quality without numbers
How do you know that a qualitative study is not just an opinion? **Yvonna Lincoln** and **Egon Guba** replaced reliability and validity by **trustworthiness**. It has four parts.

- **Credibility**: do the findings ring true? Take them back to the participants (**member checking**), stay long enough, look for cases that do not fit.
- **Transferability**: could they apply elsewhere? Give a thick description, so that readers can judge.
- **Dependability**: was the work steady? Keep an **audit trail**, a record of every decision.
- **Confirmability**: do they come from the data and not from your wishes? Keep a reflexive journal.

:::widget compare
{"title": "Quality in quantitative and qualitative research", "a": {"label": "Quantitative", "points": ["Internal validity", "External validity", "Reliability", "Objectivity"], "summary": "Quality means control, measurement and generalising to a population."}, "b": {"label": "Qualitative (trustworthiness)", "points": ["Credibility: member checks, triangulation", "Transferability: thick description", "Dependability: an audit trail", "Confirmability: reflexivity about the researcher's influence"], "summary": "Each criterion parallels a quantitative one, but fits work where meaning, not measurement, is the goal."}}
:::

### Triangulation and reflexivity
**Triangulation** means looking at one thing from several points. **Norman Denzin** named four kinds: **data** (other people, times, places), **investigator** (several researchers), **theory** (several lenses) and **methodological** (several methods).

**Reflexivity** means asking openly how your own position shapes the study. A psychologist from Mumbai who interviews tribal women in Jharkhand brings her class, her language and her notebook into the room. What will the women not tell her? She writes that down too. Checklists such as **COREQ** and **SRQR** list what a qualitative report must contain.

### When have you talked to enough people?
"We stopped at 12 because nothing new came" is written everywhere, and it is often wrong. In grounded theory, saturation is **theoretical**: the categories are full, and new data add no new property to them. It is not a feeling of having heard it all.

Braun and Clarke go further. In reflexive thematic analysis, themes are made by the analyst. They do not lie in the data waiting to run out, so saturation makes little sense there.

Another answer is **information power**, an idea of **Kirsti Malterud** and colleagues. You need fewer people when the aim is narrow, the participants know the matter well, a good theory supports you, the interviews go deep, and you study few cases closely.

:::recall
1. Define ontology and epistemology. || Ontology: the nature of reality. Epistemology: the nature of knowledge and how it can be gained.
2. What is the double hermeneutic in IPA? || The researcher is making sense of the participant making sense of their own experience.
3. Name the three coding stages of Strauss and Corbin's grounded theory. || Open, axial and selective coding.
4. List Braun and Clarke's six phases. || Familiarise, code, generate or search for themes, review, define and name, write up.
5. Give Lincoln and Guba's four criteria of trustworthiness. || Credibility, transferability, dependability and confirmability.
6. Name Denzin's four types of triangulation. || Data, investigator, theory and methodological.
:::

:::mcq
Q: Setting aside one's own assumptions to see an experience freshly is called:
- Theoretical sampling
- Member checking
- *Bracketing (epoché)
- Axial coding
> Setting assumptions aside is bracketing (epoché), Husserl's idea. Theoretical sampling chooses the next participants. Member checking takes the findings back to people. Axial coding relates categories to one another.

Q: Choosing the next participants specifically to develop an emerging category is:
- Snowball sampling
- *Theoretical sampling
- Quota sampling
- Convenience sampling
> The growing theory decides whom to ask next, which is theoretical sampling. Snowball sampling follows the contacts of participants. Quota sampling fills fixed numbers. Convenience sampling takes whoever is near.

Q: Sharing the findings with participants to check they ring true enhances:
- Dependability
- Transferability
- *Credibility
- Confirmability only
> Member checking shows whether the findings ring true, which is credibility. Dependability rests on an audit trail. Transferability rests on thick description. Confirmability rests on showing that findings come from the data, and it is not the main gain here.

Q: The paradigm behind most mixed-methods research is:
- Positivism
- Critical theory
- Phenomenology
- *Pragmatism
> Mixed methods use whatever answers the question, which is pragmatism. Positivism trusts measurement of one reality. Critical theory starts from power. Phenomenology is an approach to experience, not the paradigm behind mixing.
:::

## 3.2 Mixed methods, evaluation and the evidence pyramid [core][advanced]
Numbers tell you that an app worked for women and not for men. They do not tell you why. Interviews tell you why, and not for how many. So why choose? This section joins the two, and then asks a practical question: does a programme do any good, and how strong is the proof?

### Mixed methods must be mixed
**Mixed methods** research collects **and integrates** quantitative and qualitative data in one study. **John Creswell** made the main designs popular. Integration is the point. A survey and some interviews that never speak to each other are two studies in one cover.

A common way to integrate is a [[joint display = a table that puts numbers and quotations on the same question side by side]].

### The core designs
What comes first, and what is it for?

- **Convergent (parallel)**: both at the same time, then compared. A sleep survey in a hostel together with focus groups.
- **Explanatory sequential**: numbers first, then talk, to **explain** a surprise.
- **Exploratory sequential**: talk first, then numbers. Interviews about "tension" in Punjabi families, then a new scale tested on 500 people.
- **Embedded (nested)**: a small strand inside a big study of the other kind, such as interviews within a drug trial.

:::widget flow
{"title": "Three mixed-methods designs", "layout": "chain", "nodes": [{"id": "n0", "label": "Convergent", "detail": "QUAN and QUAL at once, then merged"}, {"id": "n1", "label": "Explanatory sequential", "detail": "QUAN first, then qual to explain it"}, {"id": "n2", "label": "Exploratory sequential", "detail": "QUAL first, then quan to build and test a tool"}]}
:::

**Janice Morse** gave a short way to write it. Capitals show the main strand, an arrow shows order, a plus sign shows "at the same time". So QUAN → qual is an explanatory design, and QUAL + quan is a convergent one that leans on words.

### A surprise in Bhopal
Read what the team found, and ask which kind of data could explain it.

:::widget decide
{"scene": "A team in Bhopal finds in a survey of 800 college students that, surprisingly, students who use the college counselling centre report **higher** distress than those who do not. They want to understand why.", "ask": "What is the best next design?", "choices": [{"label": "Explanatory sequential mixed methods: interview a purposive sample of centre users and non-users to explain the pattern.", "verdict": "best", "outcome": "Interviews show that distressed students seek help, and that some feel worse at first because sessions open up painful issues. Distress is a reason for use, not only a result.", "why": "Qualitative follow-up is designed to explain unexpected quantitative findings."}, {"label": "Conclude that the counselling centre makes students worse and close it.", "verdict": "harm", "outcome": "A useful service is lost because of a correlation.", "why": "Cross-sectional data cannot show direction: distress likely leads to use."}, {"label": "Run the same survey again with 1,600 students.", "verdict": "ok", "outcome": "The same correlation appears more precisely, but its meaning is still unclear.", "why": "A bigger sample reduces error, not the directionality problem."}]}
:::

### Evaluating a programme
Suppose a college starts a peer-support service. Is it worth the money? **Evaluation** judges the worth of a programme, so that someone can decide. **Michael Scriven** drew the basic line. **Formative** evaluation improves a programme while it runs. **Summative** evaluation judges it at the end. When the cook tastes the soup, it is formative. When the guest tastes it, it is summative.

The questions follow the life of the programme.

- **Needs assessment**: is there a need?
- **Process evaluation**: is it delivered as planned? This is called [[fidelity = how closely a programme is delivered the way it was designed]].
- **Outcome evaluation**: did the people in it change?
- **Impact evaluation**: did it cause wider and longer change?
- **Cost-effectiveness**: was there a cheaper way to the same good?

### Three frames for evaluation
- **CIPP** by **Daniel Stufflebeam**: **C**ontext, **I**nput, **P**rocess, **P**roduct.
- **Kirkpatrick's four levels** for training: did they like it (reaction), did they learn (learning), do they act on it (behaviour), did it change anything (results)?
- A **logic model** draws the chain from what you put in to what comes out.

:::widget flow
{"title": "A logic model", "layout": "chain", "nodes": [{"id": "n0", "label": "Inputs", "detail": "Trained staff, money, space"}, {"id": "n1", "label": "Activities", "detail": "Sessions, workshops"}, {"id": "n2", "label": "Outputs", "detail": "Sessions held, people reached"}, {"id": "n3", "label": "Outcomes", "detail": "Change in the people reached"}, {"id": "n4", "label": "Impact", "detail": "Longer-term, wider change"}], "caption": "Process evaluation checks the first three; outcome and impact evaluation check the last two."}
:::

Take **Tele-MANAS**, India's national tele-mental health helpline, started in 2022. "Two million calls answered" is an output. To know whether callers are helped, you need outcomes: distress before and after, and referrals that really happened.

### The evidence pyramid
Not all proof weighs the same. For the question "does this treatment work?" the usual order, from strongest to weakest, is this.

:::widget layers
{"title": "The evidence pyramid (for treatment questions)", "shape": "pyramid", "layers": [{"label": "Systematic reviews and meta-analyses", "detail": "Combine many trials"}, {"label": "Randomised controlled trials", "detail": "Random assignment controls confounding"}, {"label": "Cohort studies", "detail": "Follow exposed and unexposed people forward"}, {"label": "Case-control studies", "detail": "Start from cases, look back"}, {"label": "Cross-sectional surveys", "detail": "One point in time"}, {"label": "Case series and reports", "detail": "Descriptions of individual patients"}, {"label": "Expert opinion", "detail": "Least protected from bias"}], "caption": "Higher is stronger, provided the studies themselves are good."}
:::

A **cohort study** starts with people who are exposed and people who are not, and follows them forward. A **case-control study** starts with people who already have the illness and people who do not, and looks **back** for the exposure. Mixing them up is a classic mistake. Ask: where did the study begin, at the cause or at the result?

The order is only a guide. A careless trial is worse than a careful cohort study. And for other questions the order changes: to learn what an illness feels like, a good interview study stands at the top.

### What makes a trial trustworthy
In a **randomised controlled trial (RCT)** chance decides who gets the treatment. A good one is registered **before** the first person joins, in India with the **Clinical Trials Registry of India (CTRI)**. It is reported by the **CONSORT** checklist. Systematic reviews follow **PRISMA**.

Sometimes you cannot give half a clinic the new care. A **cluster RCT** assigns whole groups by chance. In the **MANAS** trial in Goa, led by **Vikram Patel**, primary-care clinics were assigned, to test whether trained lay counsellors could help people with common mental disorders. How such evidence reaches patients is told in [[how a new treatment becomes real -> frontiers/1.1]].

### Research on the internet
Online you can reach a thousand people by evening. Many also write more honestly about private things when nobody sees them.

There is a price.

- **Coverage**: people without internet or digital skills are missing.
- **Self-selection**: those who care about the topic come.
- **Bots and fake answers**: use attention checks, time stamps and questions that must agree with each other.
- **Identity**: you do not know who answered, or how old they are.
- **Distress**: someone may write at 2 a.m. that she wants to die. Who will read it, and when? Plan this before you begin.

A post that everyone can read is still written by someone who did not agree to be studied. In India the **Digital Personal Data Protection Act, 2023** sets rules for personal data.

:::recall
1. What separates mixed methods from simply doing two studies? || Deliberate integration of the quantitative and qualitative strands.
2. Explanatory versus exploratory sequential design. || Explanatory: QUAN first, then qual to explain it. Exploratory: QUAL first, then quan to build and test a measure or theory.
3. Name the four parts of the CIPP model. || Context, input, process, product.
4. Formative versus summative evaluation. || Formative improves a programme while it runs; summative judges its overall worth at the end.
5. What reporting guidelines go with RCTs and with systematic reviews? || CONSORT for RCTs; PRISMA for systematic reviews.
:::

:::mcq
Q: A researcher interviews traditional healers first, then uses the themes to write a questionnaire for 600 people. This is:
- Convergent design
- *Exploratory sequential design
- Explanatory sequential design
- Embedded design
> Qualitative work comes first and builds a questionnaire, so it is an exploratory sequential design. A convergent design would do both at the same time. An explanatory sequential design would start with numbers. An embedded design would hold one small strand inside a larger study.

Q: Checking whether counsellors deliver a school programme as the manual says is:
- *Process (fidelity) evaluation
- Impact evaluation
- Summative evaluation
- Needs assessment of the school
> It asks whether the programme is delivered as planned, which is process (fidelity) evaluation. Impact evaluation would look for wider change. Summative evaluation would judge the worth at the end. A needs assessment would come before the programme.

Q: A study starts with 200 people with schizophrenia and 200 without, and looks back at cannabis use in adolescence. This is a:
- Cohort study
- *Case-control study
- RCT
- Cross-sequential study
> It begins with the illness and looks back for the exposure, so it is a case-control study. A cohort study would begin with cannabis use and follow people forward. An RCT would assign cannabis by chance. A cross-sequential study would follow several age groups.
:::

## 3.3 Research ethics [core][advanced]
A study can be clever and still be wrong to do. Ethics is not the form at the end. It shapes the question, the design and every sentence of the report. You know the [[four principles of clinical ethics -> ethics-law/1.1]]. Research has its own story and its own rules.

### The first question: what if someone is in danger?
Ask people about their lives, and some will tell you things that cannot wait. So this comes before everything else.

:::safety Plan for risk before you collect anything
- Write down what you will do if a participant reports thoughts of suicide, abuse or danger to someone else. Say who acts, how fast, and whom they call.
- Tell people in the information sheet, before they start, that confidentiality ends where someone may be seriously harmed.
- Give helpline numbers to **everyone**, not only to those who score high. In India, Tele-MANAS answers day and night on 14416.
- Do not collect answers about suicide that nobody will read for a month.
:::

:::widget decide
{"scene": "Nikhil, an M.A. student in Varanasi, is surveying his own undergraduate students about cheating. One participant writes in an open answer that she has been thinking of ending her life.", "ask": "Two problems are in this scene. Which response handles both best?", "choices": [{"label": "Ignore it; the survey was anonymous and confidential.", "verdict": "harm", "outcome": "A student at risk gets no help.", "why": "Beneficence and the limits of confidentiality: risk of harm should be planned for in advance, with a protocol and helpline numbers in the information sheet."}, {"label": "Follow the risk protocol in his approved plan (supervisor informed, contact made through the counselling centre if the response is identifiable, helplines given to all), and recognise that surveying his own students risked coercion, so in future recruit through a neutral person and keep responses away from those who grade them.", "verdict": "best", "outcome": "The student is connected with the counselling centre. The ethics committee asks Nikhil to amend his recruitment.", "why": "It deals with immediate risk under a pre-planned protocol, and with the power relationship that compromises voluntary participation."}, {"label": "Email the whole class asking who wrote the answer.", "verdict": "harm", "outcome": "Confidentiality is broken and the student is exposed.", "why": "It violates privacy and could worsen risk."}]}
:::

### Why the rules exist
Nearly every rule was written after people were hurt.

- **Nazi doctors** tortured prisoners in "experiments". The **Nuremberg Code** (1947) followed: voluntary consent is "absolutely essential".
- The **Declaration of Helsinki** (1964) is the doctors' own code for research. It has been revised many times, most recently in 2024.
- In the **Tuskegee** study in the USA, from 1932 to 1972, poor Black men with syphilis were deceived and left without treatment, even after penicillin was known to cure it. The **Belmont Report** (1979) followed.

:::widget timeline
{"prompt": "Put these events in the history of research ethics in order.", "events": [{"label": "Little Albert is conditioned to fear and never deconditioned", "when": "1920"}, {"label": "The Tuskegee syphilis study begins", "when": "1932"}, {"label": "The Nuremberg Code: voluntary consent is essential", "when": "1947"}, {"label": "Milgram's obedience studies raise concern about stress and deception", "when": "1961 on"}, {"label": "The Declaration of Helsinki", "when": "1964"}, {"label": "Tuskegee is exposed and stopped", "when": "1972"}, {"label": "The Belmont Report: respect for persons, beneficence, justice", "when": "1979"}, {"label": "ICMR national ethical guidelines in India", "when": "2017"}], "why": "Nearly every rule was written in response to harm. Tuskegee ran for 40 years, through Nuremberg and Helsinki, which is why the Belmont Report and ethics committees followed."}
:::

### Psychology's own hard lessons
- **John Watson** and **Rosalie Rayner** (1920) taught a baby, "Little Albert", to be afraid, and never undid it.
- **Stanley Milgram** (from 1961) let people believe that they were giving a stranger painful shocks. Many were badly shaken. The study is told in [[obedience -> social/2.3]].
- **Philip Zimbardo**'s prison study (1971) was stopped early, when "guards" began to humiliate "prisoners". He was researcher and prison superintendent at once, so nobody neutral was watching.

From them come today's rules on deception, debriefing, the right to leave, and not mixing roles.

### The three Belmont principles
1. **Respect for persons**: people decide for themselves. Hence **informed consent**. Those who cannot fully decide get extra protection.
2. **Beneficence**: do no harm, make the good as large and the risk as small as you can.
3. **Justice**: share burdens and benefits fairly. Do not test on the poor and sell to the rich.

:::widget sort
{"prompt": "Which Belmont principle is most at stake in each case?", "buckets": ["Respect for persons", "Beneficence", "Justice"], "items": [{"text": "A patient with dementia is enrolled without anyone checking her capacity or asking a carer", "bucket": 0, "why": "Consent and protection for reduced autonomy."}, {"text": "A study exposes students to severe distress for a small gain in knowledge", "bucket": 1, "why": "Risks must be minimised and outweighed by benefits."}, {"text": "A new drug is tested only on poor patients in government hospitals, then sold at a price only private patients can pay", "bucket": 2, "why": "Burdens and benefits are unfairly shared."}, {"text": "Participants are not told they can leave the study at any time", "bucket": 0, "why": "Voluntariness is part of informed consent."}, {"text": "No plan exists to help a participant who reports suicidal thoughts", "bucket": 1, "why": "Do no harm, and plan for foreseeable risks."}]}
:::

### What informed consent must hold
Consent is a conversation, not a signature. People must hear:

- the purpose, what will happen and how long it takes,
- the risks, the benefits and the alternatives,
- how their words are kept private, and **the limits of that**,
- that it is **voluntary**, and that they may **leave at any time without any loss**,
- whom to contact, and what happens if they are harmed.

It must be in a language that they understand. For someone who cannot read, read it aloud with an **impartial witness** present, and take a thumb impression. For children you need **both**: the consent of a parent and the child's own **assent**, which is the child's own yes.

### The rules in India
- The **ICMR National Ethical Guidelines (2017)** are the main guide for research with human participants. A separate one covers children.
- An **Institutional Ethics Committee (IEC)** must approve the study **before** any data are collected. It has at least seven members. The chairperson comes from outside the institution, and there is a legal expert, a social scientist or ethicist, and an ordinary person from the community.
- Drug trials fall under the **New Drugs and Clinical Trials Rules, 2019**, and trials are registered with CTRI.

:::widget flow
{"title": "From proposal to publication: the ethics path", "layout": "chain", "nodes": [{"id": "n0", "label": "Protocol", "detail": "Design, risks, consent forms"}, {"id": "n1", "label": "Ethics committee", "detail": "Approval before any data"}, {"id": "n2", "label": "Trial registration", "detail": "CTRI for trials"}, {"id": "n3", "label": "Informed consent", "detail": "Voluntary, understood, right to withdraw"}, {"id": "n4", "label": "Data collection", "detail": "With a risk protocol"}, {"id": "n5", "label": "Debrief", "detail": "Especially after deception"}, {"id": "n6", "label": "Honest reporting", "detail": "No fabrication, falsification or plagiarism"}]}
:::

### Research with people who have a mental illness
**Section 99 of the Mental Healthcare Act, 2017** is the law here. The person must give **free and informed consent**. Having a diagnosis does not take this right away.

If someone is unable to consent, and does not resist taking part, research is possible only when all of this is true:

- the **State Mental Health Authority** has given permission,
- the **nominated representative** has consented,
- the study cannot be done with people who are able to consent,
- it serves the mental health needs of people like them.

The person can leave at any time. More on the Act stands in [[prohibited and regulated treatments and research -> ethics-law/2.4]].

### When may you deceive?
Sometimes the truth would spoil the study. If you say "I am testing whether you follow the group", nobody will. The APA Ethics Code (Standard 8 is about research) allows **deception** only if:

- the study has real value,
- there is no other way that works,
- it hides nothing about pain or severe distress, since that would change people's decision to take part,
- people are told the truth as early as possible, in the **debriefing**.

Standard 8 also asks for approval by an institution, no payment so large that it buys consent, humane care of animals, no invented data, no plagiarism, fair credit for authors, no duplicate publication, and sharing data so that others can check.

### Anonymous or confidential?
**Anonymous** means that nobody, not even you, can link an answer to a person. **Confidential** means that you could, and you promise not to tell. If you know the names, do not write "anonymous". Most clinical studies are confidential.

Some people find it hard to say no to you: children, prisoners, patients on your own ward, employees, people in a crisis, and **your own students**. Let a neutral person invite them, and keep their answers away from anyone who grades or treats them.

### Fabrication, falsification, plagiarism
The three gravest wrongs are called **FFP**.

- **Fabrication**: inventing data.
- **Falsification**: changing data, images or methods to fit.
- **Plagiarism**: using others' words or ideas without credit. Reusing your own published text without saying so is **self-plagiarism**.

Below these lie the grey habits, called questionable research practices.

- **p-hacking**: trying analyses until p falls below .05.
- **HARKing** (Hypothesising After the Results are Known): presenting a guess made afterwards as a prediction.
- **Salami slicing**: cutting one study into many thin papers.
- Leaving out people, measures or conditions that did not fit, without saying so.

### Plagiarism rules for a thesis in India
The University Grants Commission (UGC) set four levels in 2018. Quotations, references and common terms are not counted.

{rows}
| Similarity | Level | For a student's thesis |
|---|---|---|
| Up to 10% | 0 | Minor, no penalty |
| Above 10% to 40% | 1 | Submit a corrected version within six months |
| Above 40% to 60% | 2 | May not resubmit for one year |
| Above 60% | 3 | Registration is cancelled |

The core of the work must be wholly your own: abstract, hypotheses, observations, results and conclusions.

### Credit and journals
**Authorship** is for those who did a real share of the work. A **gift author** is named for his position. A **ghost author** did the work and is not named. Both are dishonest.

**Predatory journals** take your fee and print anything, with little or no peer review. In February 2025 the UGC ended its UGC-CARE list of approved journals and gave institutions points for judging a journal themselves. So look: who are the editors, is there real review, and would your guide send a paper there?

:::recall
1. What are the three Belmont principles? || Respect for persons, beneficence and justice.
2. Which Indian guidelines govern biomedical and health research with human participants? || The ICMR National Ethical Guidelines, 2017.
3. When does APA allow deception? || When justified by significant value, with no effective alternative, never about things like pain or severe distress that would affect willingness, and with debriefing as early as possible.
4. What does FFP stand for? || Fabrication, falsification and plagiarism.
5. Give the UGC 2018 similarity levels. || Up to 10% level 0; above 10 to 40% level 1; above 40 to 60% level 2; above 60% level 3.
6. Anonymity versus confidentiality. || Anonymity: no one can link data to a person. Confidentiality: the researcher can link, but protects it.
:::

:::mcq
Q: The principle that the burdens and benefits of research should be shared fairly is:
- Respect for persons
- Beneficence
- *Justice
- Fidelity
> Sharing burdens and benefits fairly is justice. Respect for persons is about consent. Beneficence is about doing good and avoiding harm. Fidelity, keeping promises, is not one of the three Belmont principles.

Q: For a study with 12-year-olds, the right approach is:
- Parental consent only
- *Parental consent plus the child's assent
- The child's assent only
- No consent, as children cannot legally decide anything
> A child cannot consent alone in law and still has a voice, so both are needed. Parental consent only leaves the child out. The child's assent only has no legal force. It is wrong that no consent is needed, since the parents decide and the child is asked.

Q: A researcher reuses large parts of his own published paper in a new article without citing it. This is:
- Fabrication
- Falsification
- Acceptable practice if the work is his own
- *Self-plagiarism (duplicate publication)
> Reusing his own published text without saying so is self-plagiarism. Fabrication would be inventing data. Falsification would be changing data. It is not acceptable merely because the work is his own, since readers are led to think that it is new.

Q: Running many analyses and reporting only the one that reaches significance is called:
- HARKing
- *p-hacking
- Salami slicing
- Ghost authorship
> Trying many analyses and showing only the one that worked is p-hacking. HARKing is inventing the hypothesis after seeing the result. Salami slicing is cutting one study into several papers. Ghost authorship is hiding who did the work.

Q: A woman on a psychiatric ward has schizophrenia. She understands the study, can explain it back and says no. Her brother, who is her nominated representative, says yes. The researcher should:
- *Leave her out, because she can decide and she refused
- Include her, because the brother has the legal right to decide
- Include her, because the study may help other patients later
- Ask the ward doctor to decide between the two of them
> She is able to decide, so her no is final, and a diagnosis does not change that. The brother has a say in research only when she cannot consent herself. A benefit for others does not replace consent. The ward doctor cannot consent in her place either.
:::

## 3.4 Writing it up: articles, theses and APA style [core][advanced]
A study that nobody can read might as well not exist. A good report answers four questions in order: why did you do it, what did you do, what did you find, and what does it mean?

### IMRaD: the four rooms of an article
**IMRaD** stands for **I**ntroduction, **M**ethod, **R**esults **a**nd **D**iscussion. Picture an hourglass: wide at the top, narrow in the middle, wide again at the end.

:::widget flow
{"title": "The shape of a research article", "layout": "chain", "nodes": [{"id": "n0", "label": "Introduction", "detail": "Broad to narrow: problem, literature, gap, hypotheses"}, {"id": "n1", "label": "Method", "detail": "Enough detail to repeat exactly"}, {"id": "n2", "label": "Results", "detail": "Findings without interpretation"}, {"id": "n3", "label": "Discussion", "detail": "Narrow to broad: meaning, limits, implications"}], "caption": "Think of an hourglass: wide, narrow, narrow, wide."}
:::

- The **Introduction** goes from the broad problem to the gap, and ends with your hypotheses.
- The **Method** says enough for someone else to repeat the study exactly: participants, design, tools with their reliability and validity, procedure, ethics and the plan for analysis.
- The **Results** state what came out, without explaining it.
- The **Discussion** says what it means, how it fits with earlier work, and what the **limitations** are.

### Around the four rooms
- The **title** is short and names the variables and the population.
- The **abstract** is the whole study in about 150 to 250 words: problem, participants, method, results, conclusion. Most readers read nothing else, so write it last and write it well.
- The **references** hold every source that you cited, and no others.
- The **appendices** hold tools, consent forms and extra tables.

A **thesis** has the same skeleton in chapters, with a full chapter for the review of literature and one for summary and conclusions. In front stand the certificate, the declaration, the acknowledgements and the contents.

### Citing in the text, APA 7
In psychology you follow the seventh edition of the APA style. In the text it uses **surname and year**.

- **One author**: the surname and the year in brackets.
- **Two authors**: both surnames, joined by an ampersand (&) in brackets, or by "and" in the sentence.
- **Three or more**: the first surname, then the Latin short form for "and others", from the very **first** time.
- **A direct quotation** also needs the page number.

### Building the reference list
Each entry answers: who, when, what, where.

- **Article**: Author, A. A., & Author, B. B. (Year). Title in sentence case. *Journal Name, volume*(issue), pages. Then the [[digital object identifier = a permanent web address for one article]].
- **Book**: Author, A. A. (Year). *Title of the book* (2nd ed.). Publisher. The publisher's city is no longer given.
- **Chapter**: Author, A. A. (Year). Title of chapter. In E. E. Editor (Ed.), *Title of book* (pages). Publisher.

The list is alphabetical by first surname, double-spaced, with a hanging indent. Up to 20 authors are all named. With 21 or more, give the first 19, three dots and the last one.

:::widget worked
{"title": "Fix this reference into APA 7", "steps": [{"q": "A student's draft lists an invented article like this: 'Kumar R, Iyer S, Das P and Mehta A. Exam anxiety in Indian adolescents, a cross-sectional study. Journal of Student Wellbeing 2022; 49(2): 101-110.' Start with the authors. How should they look?", "a": "Surname, then initials with full stops, commas between names, and an ampersand before the last: Kumar, R., Iyer, S., Das, P., & Mehta, A."}, {"q": "Next, the year and the article title.", "a": "The year in brackets, then the title in sentence case; the first word after a colon is capitalised: (2022). Exam anxiety in Indian adolescents: A cross-sectional study."}, {"q": "Next, the journal, volume, issue and pages.", "a": "Journal name and volume in italics; the issue in brackets, not italic; an en dash between pages: Journal of Student Wellbeing, 49(2), 101-110. If the article has a digital object identifier, it goes last, as a web address."}, {"q": "How is this four-author work cited in the text?", "a": "By the first surname, the Latin short form for 'and others', and the year, from the very first citation. In running text: 'Kumar and colleagues found …'."}], "yourTurn": [{"q": "You quote one sentence from a particular page of an invented 2019 book by two authors, Patel and Rao. What must the in-text citation contain?", "a": "Both surnames (joined by an ampersand inside brackets, or 'and' in running text), the year, and the page number (written with the abbreviation for page)."}]}
:::

### Numbers, symbols and other styles
Write zero to nine as words and 10 and above as numerals, except for statistics, ages and measurements. Put statistical letters in italics: *M*, *SD*, *t*, *F*, *p*. Leave out the zero before the point when the value can never pass 1: *p* = .03, *r* = .45.

You will meet other styles. **MLA** (humanities) gives author and page. **Chicago** often uses footnotes. **Harvard** gives author and date, close to APA. **Vancouver** numbers the sources in the order they are cited, and many medical journals in India use it.

### Reporting a result
One good sentence carries everything the reader needs.

"The yoga group (*M* = 32.4, *SD* = 6.1) reported lower anxiety than the control group (*M* = 38.9, *SD* = 7.0), *t*(58) = 3.83, *p* less than .001, *d* = 0.99, 95% CI [3.1, 9.9]."

It names the averages and their spread, the test with its [[degrees of freedom = how many values were free to vary, which tells the reader the size of the study]], the statistic, the exact p value, an effect size and a confidence interval. You will learn to [[read and write such lines -> statistics/3.8]] in statistics. APA's **Journal Article Reporting Standards (JARS)** list what each type of study must report.

### A discussion that does not overclaim
Start with the answer to your question, in one sentence. Say how it fits with earlier studies. Name the limitations that could truly change the result, and in which direction. End with what follows for practice and for the next study.

Match the verb to the design. A correlation "is linked to". An experiment "led to". Nothing in one study "proves".

:::recall
1. What does IMRaD stand for? || Introduction, Method, Results and Discussion.
2. In APA 7, how do you cite a work with three authors the first time? || The first author's surname, the Latin short form for 'and others', and the year: the short form is used from the very first citation.
3. What is left out of a book reference in APA 7 that was in APA 6? || The publisher's location.
4. Which section of an article must allow exact replication? || The Method section.
5. Name four things a good APA results sentence reports. || The test and df, the statistic, the exact p value, an effect size (and a confidence interval, with descriptive statistics).
:::

:::mcq
Q: In APA 7, a 2020 article by three authors is cited in the text:
- *First surname plus the Latin short form for 'and others', from the start
- With all three surnames every time
- With all three surnames the first time, then the short form after that
- With the first surname and the English words 'and others', every time it is cited
> APA 7 uses the short form from the first citation for three or more authors. Giving all three surnames every time is not APA 7. All three the first time and the short form later was the older rule. The short form is the Latin one, not the English words "and others".

Q: Limitations of the study are usually discussed in the:
- Method
- Results
- Abstract only
- *Discussion
> Limitations belong where the results are interpreted, in the Discussion. The Method says what was done. The Results give findings without comment. The abstract is too short to be the only place for them.

Q: The numbered referencing style used by many medical journals is:
- APA
- MLA
- *Vancouver
- Harvard (author-date)
> Vancouver numbers the references in the order they are cited. APA uses surname and year. MLA uses surname and page. Harvard uses author and date.
:::

## 3.5 Claims versus evidence: psychokinesis, replication and open science [core][advanced]
What should a scientist do with a startling claim, for example that the mind can move dice? This is **psychokinesis (PK)**. Do not sneer, and do not believe. **Test it with the strongest methods you have.** The history of these tests taught psychology something uncomfortable about itself.

### A short history of strange claims
**J. B. Rhine** at Duke University, in the 1930s, had people guess cards and throw dice, and reported scores above chance. Critics found cards that could be read from the back, poor shuffling, errors in recording and **selective reporting**. Most independent laboratories could not repeat the results.

The **PEAR** laboratory at Princeton worked from 1979 to 2007. People tried to influence machines that produce random numbers. Over millions of trials there was a tiny shift. When many such studies were later put together, the smallest studies showed the largest effects. That pattern points to missing failures, not to a force.

**Ganzfeld** studies tested telepathy in people who rested with their eyes and ears cut off from the world. The sceptic **Ray Hyman** and the parapsychologist **Charles Honorton** did something rare. They wrote down together which methods both would accept.

### The study that shook psychology
In 2011 **Daryl Bem** published nine experiments in a leading journal of social psychology. They claimed that people can feel events before they happen. Other teams tried and failed to repeat them.

The shock was not the claim. It was that Bem had used methods that were normal at the time. If normal methods can "prove" that people see the future, what else had they proved? This helped to start the **replication crisis**.

### How honest people get false results
- **Researcher degrees of freedom**: small free choices, such as when to stop collecting, which measures to report and whom to exclude. **Joseph Simmons**, **Leif Nelson** and **Uri Simonsohn** showed that such choices together can push the rate of false alarms from 5% to over 60%.
- **Publication bias**: journals print hits. Failures stay in the drawer. Rosenthal called this the **file-drawer problem**.
- **Low power**: in a small study only a large, lucky difference reaches significance. So the published effect is too big. This is the **winner's curse**.

Put together, they feed one another.

:::widget flow
{"title": "How the literature gets inflated", "layout": "cycle", "nodes": [{"id": "n0", "label": "Small studies", "detail": "Low power"}, {"id": "n1", "label": "Flexible analysis", "detail": "Many ways to reach p below .05"}, {"id": "n2", "label": "Only hits published", "detail": "Failures stay in the file drawer"}, {"id": "n3", "label": "Inflated effects", "detail": "The published record overstates the truth"}, {"id": "n4", "label": "New studies planned on them", "detail": "Underpowered again"}], "caption": "Open-science fixes break this loop at each step."}
:::

### Seeing the missing studies: the funnel plot
A **funnel plot** shows each study as a dot, with its effect on one axis and its size on the other. Big studies stand close together near the true effect. Small ones scatter evenly to both sides, so the picture looks like a funnel turned upside down.

If one lower corner is empty, the small studies with poor results are missing. Someone did them. Nobody printed them.

### How bad is it?
In 2015 the **Open Science Collaboration**, a large team, repeated 100 published psychology studies. About **36%** gave a significant result again, and the effects were on average about **half** as large. Ten years earlier **John Ioannidis** had warned that many published findings are false when studies are small, effects are small and choices are free.

This is bad news and good news. Science found its own mistake, which is what [[the method of science -> research-methods/1.1]] promises. Which famous findings held up is told in [[the replication crisis in social psychology -> social/3.6]].

### Why strange claims need more proof
"**Extraordinary claims require extraordinary evidence**", said **Carl Sagan**. This is plain logic. If a friend says that he saw a dog in the lane, you believe him. If he says that he saw a tiger, you ask for a photograph.

What you believed before the study counts. It is called the [[prior = how likely a claim was before the new evidence came in]]. One study with p = .04 can move you a little. It cannot overturn physics.

### The repairs: open science
- **Preregistration**: post the hypotheses, the sample size and the analysis plan publicly **before** the data exist, for example on OSF or AsPredicted, or on CTRI for trials.
- **Registered report**: the journal reviews the plan and accepts it **before** there are results. So it prints the study whatever comes out.
- **Open data and materials**: anyone can check.
- **Large samples and many laboratories together**.
- **Effect sizes and confidence intervals**, not only p values. An **equivalence test** can show that an effect is too small to matter.
- **Adversarial collaboration**: believers and doubters plan a study together and agree beforehand which result would count against each.

### Test the pendant
A company sells hope with one small study. Choose the test that could prove it wrong.

:::widget decide
{"scene": "A wellness company in Bengaluru claims its 'intention pendant' lets wearers improve exam scores by 15% through 'focused mental energy'. It shows testimonials and one study of 20 students who wore it and scored higher than last year.", "ask": "What study would give a fair test?", "choices": [{"label": "A preregistered, double-blind RCT: students randomly get the real pendant or an identical dummy; raters do not know who got which; sample size set by power analysis; outcome and analysis fixed in advance.", "verdict": "best", "outcome": "The real and dummy groups do not differ. Both improve slightly from last year (practice and maturation).", "why": "Randomisation, blinding, a placebo control and preregistration remove the alternative explanations the company's study left open."}, {"label": "Collect more testimonials from satisfied customers.", "verdict": "harm", "outcome": "Thousands of glowing reviews, no information about cause.", "why": "Testimonials suffer from selection, placebo effects and survivorship: unhappy buyers don't write in."}, {"label": "Repeat the same before-and-after study with 200 students.", "verdict": "ok", "outcome": "Scores rise again, but history, maturation and expectation still explain it.", "why": "A larger sample does not fix a design with no control group."}]}
:::

:::note Respect, not ridicule
Studying unusual claims carefully is good science. Parapsychology was among the first fields to use blind procedures, meta-analysis and preregistration (the Koestler Parapsychology Unit ran a study registry from 2012). The lesson for students is that **the methods that test a strange claim are the same methods that test an ordinary one**: if they let a strange claim through, they were too weak for ordinary claims too.
:::

:::recall
1. What did the Open Science Collaboration's 2015 replication project find? || About 36% of 100 studies replicated with significant results, with effects about half the original size.
2. What is the file-drawer problem? || Non-significant studies go unpublished, so the published literature overstates effects.
3. Preregistration versus a registered report. || Preregistration: the plan is posted publicly before data collection. Registered report: the journal reviews and accepts the plan before results exist.
4. Why do small studies that find effects tend to overestimate them? || Only large chance deviations reach significance in small samples, so the published ones are the inflated ones (winner's curse).
5. Name three researcher degrees of freedom. || When to stop data collection, which measures or conditions to report, which outliers to exclude (also covariates and subgroups).
:::

:::mcq
Q: A funnel plot of studies is lopsided, with small studies showing only large positive effects. This suggests:
- *Publication or small-study bias
- A very strong real effect that small studies detect best
- Perfect replication
- High inter-rater reliability
> Small studies with weak or opposite results are missing, which points to publication or small-study bias. A strong real effect would show in large studies too, and small ones do not detect it best. Perfect replication would show dots close together. Inter-rater reliability is about two raters, not about many studies.

Q: Proposing a hypothesis after seeing the data and presenting it as if predicted is:
- Preregistration
- Triangulation
- Member checking
- *HARKing
> Inventing the hypothesis afterwards and calling it a prediction is HARKing. Preregistration is the cure, since the plan is posted first. Triangulation uses several sources or methods. Member checking takes findings back to participants.

Q: Which practice most directly stops publication from depending on whether results are significant?
- Larger samples
- Open data
- *Registered reports
- Using one-tailed tests
> The journal accepts the plan before there are results, so a registered report breaks the link. Larger samples give better estimates, yet a null result may still be refused. Open data help others to check. One-tailed tests make significance easier to reach and solve nothing.
:::

## 3.6 Putting it together: critiquing a study [core][advanced]
You now have all the tools. In an exam, in a viva and before you change a treatment, the task is the same: here is a study, can I trust it? Do not hunt for mistakes at random. Ask the same five questions each time.

### Five questions for any study
1. **Question and measures**: is the problem clear? Are the variables well defined, and measured by tools that are reliable, valid and right for this culture?
2. **Sample**: who, chosen how, how many? Whom do they speak for?
3. **Design and internal validity**: could anything other than the IV explain the result? Walk through the threats.
4. **Analysis**: the right test, effect sizes, not twenty tests with one reported? Were the drop-outs counted?
5. **Ethics and reporting**: consent, harm, who paid, was it registered, is everything reported?

A fair critique also says what was done well, and which weakness matters most. Ten small faults may change nothing. One can sink the study.

### Two ideas you need for trials
**Intention-to-treat analysis** counts everyone in the group that chance gave them, whether or not they finished. Suppose 12 people leave the yoga group because it did not help. If you count only those who stayed, yoga looks wonderful. Counting everyone keeps the groups as fair as chance made them.

An **active control** gives the comparison group something that takes the same time and attention, such as health talks. A waiting list gives nothing. If therapy beats a waiting list, it may be the kindness, the hope or the cup of tea. If it beats an active control, there is something in the therapy itself. The same reasoning lies behind [[placebo and blinding -> frontiers/1.2]].

### Critique a real-looking trial
Take it slowly. Say each problem aloud before you open the answer.

:::widget worked
{"title": "Critique: a yoga trial for depression", "steps": [{"q": "A hospital in Rishikesh reports: '60 consecutive outpatients with depression chose either yoga (n = 35) or no yoga (n = 25). After 8 weeks, the yoga group's Hamilton scores fell more (p = .04). Raters knew group membership. 12 yoga and 2 control patients dropped out and were excluded. Conclusion: yoga cures depression.' Start with the design.", "a": "Participants chose their group: no random assignment, so this is a non-equivalent control group design (quasi-experimental). Selection is the main threat: motivated or less ill patients may have chosen yoga."}, {"q": "What about the measurement?", "a": "Raters knew the groups: experimenter expectancy threatens construct validity. A blind rater, and ideally a self-report measure as well, would help."}, {"q": "What about the drop-outs?", "a": "Differential attrition (12 of 35 versus 2 of 25), and drop-outs were excluded. If those who didn't improve left the yoga group, the remaining yoga patients look better. This needs intention-to-treat analysis."}, {"q": "What about the statistics and the conclusion?", "a": "p = .04 from a small sample with no effect size or confidence interval; we cannot judge the size of the benefit. 'Cures' overstates even a significant difference in symptom scores. Were other outcomes tested and not reported?"}, {"q": "Redesign it in one sentence.", "a": "A preregistered RCT with power-based sample size, random assignment by an outside person, an active control (for example, health education classes matched for time and attention), blind raters, intention-to-treat analysis, effect sizes with confidence intervals and follow-up after the course ends."}], "yourTurn": [{"q": "A survey of 300 Instagram users recruited through a fitness influencer's page finds that more time on Instagram goes with more body dissatisfaction (r = .35). The authors write that 'Instagram causes body dissatisfaction in Indian youth.' Name three problems.", "a": "Correlation cannot show direction (dissatisfied people may use it more) or rule out third variables (for example, existing eating concerns). The sample is non-probability and biased toward fitness-focused users, so it cannot represent 'Indian youth'. Self-reported screen time is often inaccurate, a measurement validity problem."}]}
:::

### From critique to better design
The best critique ends with a repair. For each weakness, name one change.

{compare}
| Weakness | Repair |
|---|---|
| People chose their own group | Random assignment by an outside person |
| Raters knew the group | Raters who are blind to it |
| Drop-outs were left out | Intention-to-treat analysis |
| Only a p value | Effect size with confidence interval |
| Waiting list as comparison | Active control |
| Many outcomes, one reported | Preregistration |

:::recall
1. Give the five questions for critiquing any study. || Constructs and measures; sample; design and internal validity; analysis; ethics and reporting.
2. What is intention-to-treat analysis? || Analysing everyone in the group they were randomised to, whether or not they completed treatment, so drop-out does not bias the comparison.
3. Why use an active control rather than a waiting list? || To control for attention, expectation and contact time, so the specific ingredient is tested.
:::

:::mcq
Q: In a therapy trial, more patients drop out of the treatment arm than the control arm, and the authors analyse only completers. The main problem is:
- Low reliability of the outcome scale
- Too much statistical power from the large control arm
- Cohort effects
- *Biased results from differential attrition
> More people left one arm and only those who stayed were counted, so the result is biased by differential attrition. A low reliability of the scale would blur both arms alike. Too much power is not a problem, and a larger arm does not bias a trial. Cohort effects come from being born in different times.

Q: A depression trial uses "health education classes of the same length" as the comparison condition. This is meant to control for:
- *Non-specific effects such as attention
- Sampling error
- Instrumentation
- Maturation of the patients only, over the trial period
> The classes give the same time, attention and hope without the therapy, so they control for non-specific effects. Sampling error is reduced by larger samples. Instrumentation is avoided by keeping the measure the same. Maturation is handled by any control group, so it is not the reason for this one.

Q: In a trial of an app, 20 of 60 people stop using it, and the authors want to leave these 20 out of the analysis. What would you advise?
- Leave them out, because they did not really get the treatment
- Replace them by 20 new people who promise to stay to the end
- Move them to the control group, since they had no treatment
- *Count all 60 in the app group, as chance had assigned them
> Intention-to-treat analysis keeps all 60 in the group that chance gave them, so the groups stay fair. Leaving them out keeps only those whom the app suited. Replacing them by people who promise to stay brings in a chosen group. Moving them to the control group destroys the random assignment.
:::
`;
